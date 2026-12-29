"""第一章の標準経路を再生し、舞台の対象を画面上で直接選べるか確かめる。

python -B tools/route4.py
python -B tools/route4.py --touch --width 1024 --height 768

候補は描画位置と当たり判定を参照して決める。舞台への入力は Edge の
マウスまたはタッチ。札、地図、会話送り等には既存テストと同じ補助を使う。
"""
import argparse
import ast
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tmp' / 'route4'
OUT.mkdir(parents=True, exist_ok=True)
os.environ['TMP'] = os.environ['TEMP'] = os.environ['TMPDIR'] = str(OUT)
from playwright.sync_api import sync_playwright


def scripts():
    # play.py のルート定義だけを読む。スクリプト本体の実行や進行用記録の共有を避ける。
    plan = ast.parse((ROOT/'tools/play.py').read_text(encoding='utf8'))
    route = next(ast.literal_eval(s.value) for s in plan.body
                 if isinstance(s, ast.Assign) and getattr(s.targets[0], 'id', None) == 'MAIN')
    bot = (ROOT/'tools/bot.js').read_text(encoding='utf8')
    # 「！」の優先動作も本編どおり。既存の補助コードによる目印の一時解除を外す。
    bot = bot.replace("if (m === '!') e.mark = ''; ", "").replace("e.mark = m; ", "")
    bot = bot.replace('9000', '22000').replace('20000', '50000')
    if 'e.mark =' in bot or 'HV.onStage(' not in bot:
        raise ValueError('bot.js の対象選択手順を再確認してください')
    return route, bot.replace('HV.onStage(', 'await clickWorld(')


PICK = """
window.result4={};
const record4=result4;
const stage4=HV.stage, view4=document.querySelector('#view');
// 本編の click リスナと同じ時刻、同じ位置、同じ指幅で選択結果を再照合する。
view4.addEventListener('click',ev=>{
  const p=stage4.pt(ev), e=stage4.pick(p.x,p.y,ev.pointerType==='mouse'?6:14);
  const target=HV.world.get(record4.request?.id);
  record4.actual={id:e?.id,trusted:ev.isTrusted,type:ev.pointerType,
    at:stage4.t,b:target&&stage4.box(target),p};
},true);
async function clickWorld(e){
 const s=record4, G=stage4;
 if (!e) throw Error('対象なし');
 for(let pass=0;pass<8;pass++){
  await new Promise(r=>requestAnimationFrame(r));
  const b=G.box(e), sign=HV.ui.sign?.(e), points=[];
  // 中央、左右、上下、しるし、最後に周囲の格子点。実際に押すのは見つかった一点だけ。
  for(const y of [.5,.33,.67,.82,.16,.04,.96])for(const x of [0,-.23,.23,-.42,.42]){
    points.push([b.x+b.w*x,b.y-b.h*y]);
  }
  if(sign)points.push([sign.x,sign.y]);
  if(e.s.hid)points.push([b.x,e.y]);
  if(pass===7)for(let y=40;y<680;y+=19)for(let x=12;x<1594;x+=21){
    if(Math.abs(b.x-x)<Math.max(240,2*b.w)&&Math.abs(b.y-y)<Math.max(280,2*b.h))points.push([x,y]);
  }
  const reason={};
  // 40倍速の戦闘では座標取得から押下までにカメラが動く。
  // 透明部の判定余白だけに掛かる点は、実体を押せる点がない場合に使う。
  for(const padded of [false,true])for(let i=0;i<points.length;i++){
    const pos=G.screen(...points[i]),x=Math.round(pos.x),y=Math.round(pos.y);
    const p=G.pt({offsetX:x,offsetY:y}), node=document.elementFromPoint(x,y);
    const a=node===view4 ? G.pick(p.x,p.y,s.touch?14:6) : null;
    if(a!==e){
      const why=node!==view4?'dom:'+(node?.id||node?.className||'-') : a?.id || 'none';
      reason[why]=(reason[why]||0)+1;
      continue;
    }
    if(!padded&&G.pick(p.x,p.y,0)!==e)continue;
    s.actual=null;
    s.request={step:HV.S.step,id:e.id,room:HV.world.place,x,y,i,pass,mark:e.mark,reason,
      at:G.t,b,p,padded};
    await new Promise(r=>{s.done=r});
    if (!s.actual?.trusted || s.actual.id!==e.id || s.actual.type!==(s.touch?'touch':'mouse')){
      throw Error('押下先の相違 '+JSON.stringify([e.id,s.actual]));
    }
    return;
  }
  if(pass===7)throw Error('画面上の点が見つかりません '+JSON.stringify({id:e.id,b,sign,reason}));
  await new Promise(r=>setTimeout(r,70));
 }
}
"""

STEP = """code=>{
 const s=result4;
 s.complete=false;
 (async()=>{
   const B=BOT, where=HV.story.cur().at || HV.world.place;
   await B.go(where);await B.idle();
   await eval('(async()=>{'+code+'})()');
   await B.idle();
 })().then(()=>s.complete=true,err=>s.error=String(err.stack));
}"""


def run_step(page, code, press, clicks):
    page.evaluate(STEP, code.replace('HV.onStage(', 'await clickWorld('))
    while True:
        page.wait_for_function('()=>result4.request||result4.complete||result4.error', timeout=55000)
        req = page.evaluate('()=>result4.request')
        if req:
            press(req['x'], req['y'])
            req['actual'] = page.evaluate('()=>{const s=result4;s.request=null;s.done();return s.actual}')
            clicks.append(req)
            if req['i'] or req['pass'] or req['actual'].get('id') != req['id']:
                print('位置調整', req, flush=True)
            continue
        error = page.evaluate('()=>result4.error')
        if error:
            raise AssertionError(error)
        return


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--width', type=int, default=1280)
    parser.add_argument('--height', type=int, default=720)
    parser.add_argument('--touch', action='store_true')
    args = parser.parse_args()
    if args.width <= args.height:
        parser.error('この検査は横画面用です')
    out = OUT / f'{args.width}x{args.height}-{"touch" if args.touch else "mouse"}'
    out.mkdir(exist_ok=True)
    route, bot = scripts()
    clicks, errors = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge', headless=True)
        page = browser.new_page(viewport={'width':args.width,'height':args.height}, has_touch=args.touch)
        press = page.touchscreen.tap if args.touch else page.mouse.click
        page.on('pageerror', lambda err: errors.append(err.stack or str(err)))
        page.goto((ROOT/'index.html').as_uri())
        page.add_script_tag(content=PICK)
        page.add_script_tag(content=bot)
        page.evaluate("touch=>{HV.speed=40;HV.auto=1;HV.autoPick=0;result4.touch=touch}", args.touch)
        try:
            page.locator('[data-g=new]').click()
            page.wait_for_timeout(550)
            page.evaluate('()=>BOT.idle()')
            for _ in range(len(route)+1):
                step = page.evaluate('()=>HV.S.step')
                if step == 'zz':
                    break
                run_step(page, route[step], press, clicks)
                nxt = page.evaluate('()=>HV.S.step')
                print(step, '->', nxt, len(clicks), flush=True)
                if step == nxt:
                    raise AssertionError('段が進まない '+step)
            assert not errors and step == 'zz' and clicks, errors
            centers = sum(c['i']==0 and c['pass']==0 for c in clicks)
            print('OK', browser.version, '押下', len(clicks), '初回中心', centers)
        finally:
            end = page.evaluate("()=>[HV.S.step,HV.S.casts,HV.S.wins,HV.S.calms,HV.S.words.length]")
            print('終了', end, 'エラー', errors[:2])
            page.screenshot(path=out/'last.jpg', type='jpeg', quality=89)
            (out/'clicks.json').write_text(json.dumps(clicks,ensure_ascii=False,indent=2), encoding='utf8')
            browser.close()


if __name__=='__main__':
    main()
