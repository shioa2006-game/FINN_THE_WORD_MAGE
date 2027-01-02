"""制作室の「本編相当」と、手を加えていない本編の画面を見くらべる。

  python lab/cinematics/tools/shorts_compare.py --out tmp/照合 [管理ID…]

本編の index.html を専用のブラウザで開き、制作室と同じ記録から同じ台本を実時間で流す。
その作品の終わり（--poster または --all-posters なら見どころ）の時刻で両方の画面を写し、絵の違う画素の割合と、台詞・会話窓の位置を比べる。
雪・灯りの揺れ・呼吸は時計が違えば一致しない。大きく違うものは --out の画像を目で確かめる。
"""
import argparse
import base64
import io
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw
from playwright.sync_api import sync_playwright
from shorts import catalog, page_scripts, serve

SIZE = {'width': 1600, 'height': 900}
BEGIN = """async()=>{
  const H=HV;H.noSave=true;H.movie.show=async()=>({reason:'skip'});H.speed=30;H.auto=true;
  await H.begin({...H.newState(),phase:'free',step:'zz',place:'class',f:{sel:1,tower7:1}});
  await document.fonts.ready;
}"""
# 合図を見張るだけで、本編の関数には手を加えず元の引数のまま渡す。
GAME = """async([id,saved,text,until])=>{
  const H=HV,C=window.Ch2,B=H.winter,W=H.world,U=H.ui,e=Shorts.get(id),r=e.run,want=e.start,s=JSON.parse(saved);
  const nap=ms=>new Promise(f=>setTimeout(f,ms));
  U.closeCard();U.clearSpell();H.chapters.select(s);H.S=s;
  for(const k of ['#toast','#log'])H.$(k).replaceChildren();
  H.speed=30;H.auto=true;
  await H.play.enter(e.place,{fresh:true,noTitle:true,quick:true,noStory:true});
  if(e.chapter===2)B.sync();
  await e.fixture?.stage?.(H,C);
  H.stage.resize();U.refresh();
  // 遊ぶ人と同じく、場面が見えてから台本を流す。初回の読み込みが重い間は絵が進まない。
  for(let smooth=0,last=performance.now();smooth<20;){
    const now=await new Promise(requestAnimationFrame);smooth=now-last<60?smooth+1:0;last=now;
  }
  let begun,said=0;const start=new Promise(f=>{begun=f;});
  const go=()=>{if(begun){H.speed=1;H.auto=false;const f=begun;begun=null;f();}};
  const line=U.line,cue=B.cue,title=U.title,act=H.castArt.cue,rope=H.illustrations.rope;
  U.line=(k,m,t,o)=>{
    if(want.line&&t.includes(want.line))go();
    if(!begun||want.top)said++;
    const p=line(k,m,t,o);
    return want.after&&t.includes(want.after)?p.then(v=>{go();return v;}):p;
  };
  B.cue=k=>{if(want.cue===k)go();return cue(k);};
  U.title=(...a)=>{if(want.title===a[1])go();return title(...a);};
  H.castArt.cue=(q,a,...z)=>{if(want.call==='cast:'+a)go();return act(q,a,...z);};
  H.illustrations.rope=()=>{if(want.call==='rope')go();return rope();};
  const script=()=>{
    if(r.side)return r.on===undefined?C.sides[r.side][r.part||'end']:C.sides[r.side].on[r.on].txt;
    if(r.secret)return C.secrets[r.secret].txt;
    return C.part(e.step)[r.part];
  };
  let run;
  if(r.call)run=()=>r.call(H,C,async()=>go(),t=>B.run(t));
  else if(r.act)run=()=>B.act(r.act,W.get(r.who)||{id:r.who});
  else if(r.cue)run=()=>H.hold(()=>U.show(()=>B.cue(r.cue)));
  else if(e.chapter===1)run=()=>H.hold(()=>U.show(()=>H.story.steps.find(q=>q.id===e.step)[r.part]({})));
  else run=()=>H.hold(()=>U.show(async()=>{
    if(r.gift)B.showGift={id:r.gift,start:H.stage.t};
    try{await B.run(script());}finally{B.showGift=null;}
  }));
  if(want.top&&!r.call)setTimeout(go);
  run().catch(x=>{window.oops=x.stack;});
  await Promise.race([start,nap(20000).then(()=>{throw Error('始まりの合図まで進めません '+(window.oops||''));})]);
  // 制作室と同じ間合いで、読み終えた台詞を送る。
  const from=performance.now();let turned=0,nextAt=0;
  while(performance.now()-from<until*1000){
    // 台詞のない「間」も送れる場面がある。試写と同じく、合図のあとに始まった台詞だけを数える。
    if(turned<(e.lines||1)-1&&said>turned&&U._next&&!H.$('#talk p s:not(.v)')){
      // 読むための待ち時間の途中に見どころが来たら、次の台詞へ送る前に撮る。
      if(!nextAt)nextAt=performance.now()+(e.read||.7)*1000;
      if(performance.now()>=nextAt){turned++;nextAt=0;U._next();}
    }
    await nap(20);
  }
  // 実時間の本編は、混んだ機械では少し遅れる。同じ台詞が出るまで一秒だけ待つ。
  const late=performance.now();
  while(SHOT(id).text!==text&&performance.now()-late<1000)await nap(20);
  const shot=SHOT(id);
  U.line=line;B.cue=cue;U.title=title;H.castArt.cue=act;H.illustrations.rope=rope;
  return shot;
}"""
SHOT = """()=>{window.SHOT=id=>{
  const q=s=>document.querySelector(s),box=s=>{const r=q(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round);};
  const talk=q('#talk'),on=getComputedStyle(talk).visibility!=='hidden'&&talk.offsetWidth>0;
  return {view:q(Shorts.get(id).canvas||'#view').toDataURL('image/png').split(',')[1],text:on?q('#talk p').textContent:'',talk:on?box('#talk p'):null,
    name:on?q('#talk .speaker .nm').textContent:'',canvas:box('#view')};
};}"""
LAB = """async([id,until])=>{
  const J=Projector;J.mode='play';
  await J.open(Shorts.get(id));await J.seek(until);
  return SHOT(id);
}"""


def picture(shot):
    return Image.open(io.BytesIO(base64.b64decode(shot['view']))).convert('RGB').resize((800, 450), Image.LANCZOS)


def work(url, ids, out, when):
    rows = []
    with sync_playwright() as p, p.chromium.launch(channel='msedge') as b:
        lab = b.new_page(viewport=SIZE)
        lab.goto(url+'lab/cinematics/shorts/stage.html')
        for name in page_scripts():
            lab.add_script_tag(url='/lab/cinematics/'+name)
        lab.evaluate('Projector.boot()')
        lab.evaluate(SHOT)
        game = b.new_page(viewport=SIZE)
        for key in ids:
            try:
                # 前の場面の続きが残らないよう、本編は作品ごとに開きなおす。
                game.goto(url+'index.html')
                for name in page_scripts():
                    game.add_script_tag(url='/lab/cinematics/'+name)
                game.evaluate(BEGIN)
                game.evaluate(SHOT)
                here = lab.evaluate(LAB, [key, when[key]])
                saved = lab.evaluate('id=>JSON.stringify(Projector.record(Shorts.get(id)))', key)
                there = game.evaluate(GAME, [key, saved, here['text'], when[key]])
            except Exception as e:
                rows.append({'id': key, 'failed': str(e)[:300]})
                continue
            a, c = picture(here), picture(there)
            d = ImageChops.difference(a, c).convert('L').point(lambda v: 255 if v > 24 else 0)
            far = d.histogram()[255]/(800*450)
            same = {k: here[k] == there[k] for k in ('text', 'talk', 'name', 'canvas')}
            rows.append({'id': key, 'far': far, 'same': same, 'box': d.getbbox(), 'text': [here['text'], there['text']], 'talk': [here['talk'], there['talk']], 'name': [here['name'], there['name']], 'sec': when[key]})
            sheet = Image.new('RGB', (1600, 470), '#111')
            sheet.paste(a, (0, 0))
            sheet.paste(c, (800, 0))
            ImageDraw.Draw(sheet).text((6, 454), f'{key}   lab | game   diff {far:.2%}', fill='#fff')
            sheet.save(out/(key+'.jpg'), quality=86)
    return rows


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('ids', nargs='*')
    a.add_argument('--out', type=Path, required=True)
    a.add_argument('--part', type=int, choices=[0, 1], help='全作品を二手に分けた片方だけを調べる')
    shots = a.add_mutually_exclusive_group()
    shots.add_argument('--poster', action='store_true', help='金枠の挿絵を、見どころの時刻で比べる')
    shots.add_argument('--all-posters', action='store_true', help='舞台の芝居も含めて全作品の見どころを比べる')
    a.add_argument('--windows', type=int, default=6)
    o = a.parse_args()
    o.out.mkdir(parents=True, exist_ok=True)
    server, url = serve()
    try:
        entries = catalog(url)
        known = [e['id'] for e in entries if not o.poster or e['kind'] != 'stage']
        if o.part is not None:
            known = known[o.part::2]
        # 重ねて開く地図は、閉じる直前を比べる。
        when = {e['id']: e['poster'] if o.poster or o.all_posters else e['dur']-(.2 if e['canvas'] else 0) for e in entries}
        size = {e['id']: e['dur'] for e in entries}
        ids = sorted(o.ids or known, key=size.get, reverse=True)
        n = max(1, min(o.windows, len(ids)))
        with ThreadPoolExecutor(n) as pool:
            rows = [r for part in pool.map(lambda k: work(url, ids[k::n], o.out, when), range(n)) for r in part]
    finally:
        server.shutdown()
    rows.sort(key=lambda r: r.get('far', 9), reverse=True)
    bad = 0
    for r in rows:
        if r.get('failed'):
            bad += 1
            print('×', r['id'], r['failed'])
            continue
        off = [k for k, v in r['same'].items() if not v]
        bad += bool(off)
        print('×' if off else '○', r['id'], f"{r['far']:.2%}", r['box'], off and [r['name'], r['text'], r['talk']] or '')
    (o.out/f'report{"" if o.part is None else o.part}.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1), 'utf-8')
    print(f'{len(rows)}作品を本編と照合　話者・台詞・会話窓・画面の違い・失敗 {bad}件')
    raise SystemExit(bool(bad))


if __name__ == '__main__':
    main()
