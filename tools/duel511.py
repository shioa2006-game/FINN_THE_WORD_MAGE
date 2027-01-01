# 統合版の紙と大鏡。全対戦の検査と同じ入口を使い、実際の一手と台詞で絵を止める。
# python -B tools/duel511.py --size 1366x768
import argparse
import ast
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser()
parser.add_argument('--size', default='1366x768')
parser.add_argument('--out', type=Path, default=ROOT/'tmp/phase5-11-c/duel')
parser.add_argument('--fast', action='store_true')
parser.add_argument('--calm', action='store_true', help='演出軽減で撮影する')
parser.add_argument('--light', action='store_true', help='鏡にルミ、サナ・アミを返させる経路だけを撮る')
args = parser.parse_args()
width, height = map(int, args.size.split('x'))
out = args.out / (args.size + ('-fast' if args.fast else '') + ('-calm' if args.calm else ''))
out.mkdir(parents=True, exist_ok=True)

# play53battle.py 本体の起動を避け、テスト用の初期条件と手番待ちの定数だけを共有する。
source = ast.parse((ROOT/'tools/play53battle.py').read_text(encoding='utf-8-sig'))
fixture = {n.targets[0].id: ast.literal_eval(n.value) for n in source.body
           if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name)
           and n.targets[0].id in ('START', 'READY')}
ready = '()=>window.cut||(' + fixture['READY'] + ')()'

# 絵の進行は通常または短縮表示。経路の途中だけを加速し、詠唱・反射・結果は変更しない。
install = """async ([fast,calm])=>{
 const H=HV;
 H.noSave=true; H.auto=true; H.speed=100; H.opts.fast=fast; H.opts.calm=calm;
 const s=H.newState();
 s.step='zz'; s.phase='free'; s.place='court'; s.words=Ch2.MUST.slice();
 await H.begin(s);
 const line=H.ui.line, reflect=H.winterFight.reflected, wait=H.wait;
 window.shown=new Set();
 function stop(key){
   if(!key || shown.has(key))return false;
   shown.add(key); window.cut=key; window.cutAt=H.stage.t; H.speed=1; H.auto=false;
   return true;
 }
 H.ui.line=(who,m,txt,o)=>{
   const key=H.bt?.reading?'read':H.bt?.holdHands?'name':
     txt.includes('石の手が、とまった')?'open':txt.includes('しわだらけ')?'folds':
     txt.includes('ひびは、端から')?'cracks':null;
   const take=stop(key), p=line(who,m,txt,o);
   if(take && H.$('#talk p s:not(.v)')) H.ui._next();
   return p;
 };
 let next;
 H.winterFight.reflected=(b,u)=>{
   reflect(b,u);
   if(window.soft && u.m.glad.length) next=u.m.done?'clear':'return';
 };
 H.wait=async ms=>{
   if(next){
     const key=next; next=null;
     if(stop(key)) await new Promise(res=>window.resume=res);
   }
   return wait(ms);
 };
}"""


def shot(key):
    page.screenshot(path=out/(key+'.jpg'), quality=96)
    print('撮影', key, flush=True)


def play(battle, route):
    page.evaluate('s=>window.soft=s', route == 'peace')
    page.evaluate(fixture['START'], [battle, args.light, False, False])
    for i in range(75):
        page.wait_for_function(ready)
        assert not errors, errors
        key, result = page.evaluate('()=>[window.cut,window.result]')
        if key:
            if key == 'cracks':
                shot(key)
                page.wait_for_function('()=>HV.stage.t-window.cutAt>2')
                shot('closed')
            else:
                page.wait_for_function('()=>HV.stage.t-window.cutAt>.9')
                shot(key)
            page.evaluate("""()=>{
              HV.speed=100; HV.auto=true; window.cut=null;
              if(window.resume){resume(); window.resume=null;}
              else HV.ui._next();
            }""")
        elif result:
            assert result == 'win', result
            assert page.evaluate("k=>!!HV.F('c_'+k)", battle) == (route == 'peace')
            return
        else:
            if not i and battle == 'kagami' and route == 'peace':
                if args.light:
                    page.click('[data-s="party"]')
                    page.click('[data-i="watch"]')
                shot('mist')
            if args.light:
                # 比較では反射待ちの番に攻撃せず、炎やニルによる姿の変化を避ける。
                page.evaluate("""()=>{
                  const H=HV, u=H.world.get('kagami1');
                  H.ui.clearSpell();
                  if(u.intent.mirror!=='copy'){ H.fight.side('breath'); return; }
                  H.sp.who={id:u.id};
                  H.sp.fx=H.bt.turn===1?['lumi']:['sana','ami'];
                  H.ui.refresh(); H.play.cast();
                }""")
            else:
                page.evaluate('hands=>auto53battle(hands)', route)
        page.wait_for_timeout(35)
    raise RuntimeError('手数超過 '+battle)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    print('Edge', browser.version, args.size, flush=True)
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width <= 1180)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e.stack)))
    page.on('requestfailed', lambda r: errors.append(r.url))
    try:
        page.goto((ROOT/'index.html').as_uri())
        page.add_script_tag(path=str(ROOT/'tools/auto53battle.js'))
        page.wait_for_timeout(400)
        page.evaluate(install, [args.fast, args.calm])
        if args.light:
            play('kagami', 'peace')
            needed = {'return', 'clear'}
        else:
            for mode in ('peace', 'right'):
                for name in ('yubikiri', 'kagami'):
                    play(name, mode)
            needed = set('read name open folds cracks return clear'.split())
        missing = needed - set(page.evaluate('[...shown]'))
        assert not missing, missing
        assert not errors, errors
        print('ルミの反射を確認' if args.light else '両対戦とも非攻撃・攻撃決着、撮影完了')
    finally:
        browser.close()
