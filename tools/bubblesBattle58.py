"""両章の実戦でニルスの助言、ロッタの返事、フィンの詠唱を続け、吹き出し・予告・HPを測る。"""
import argparse
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'lab/visual-phase5-3-a2/tools'))
from room import local

parser = argparse.ArgumentParser()
parser.add_argument('--before', action='store_true', help='旧版での重なりを記録')
parser.add_argument('--url', help='ルート相対パスまたはURL')
parser.add_argument('--size', nargs='+', default=['1363x936', '1366x768', '1024x768', '820x1180'])
parser.add_argument('--only', choices=['dake','tsurara'])
parser.add_argument('--shots', action='store_true')
args = parser.parse_args()
out = Path(os.environ['TMPDIR']) / ('battle-before' if args.before else 'battle-after')
out.mkdir(exist_ok=True)
site = args.url or ('/tmp/phase5-8-b/main-baseline/v062/' if args.before else '/')
results = []

# 実際の戦闘に切り替えるところから通常速度。三人の台詞、表示期間、仲間の行動は本編任せ。
START = """async id=>{
  const H=HV, C=Ch2;
  H.noSave=true; H.auto=true; H.speed=100;
  const a=H.newState();
  Object.assign(a,{step:'zz',phase:'free',place:'court',words:C.MUST.slice()});
  await H.begin(a);
  const second=id==='tsurara', s=second?C.carry(a):H.newState();
  if(second){
    const p=C.parts().find(q=>q.fight===id);
    Object.assign(s,{step:p.id,phase:p.ph,place:C.fights[id].at,exp:800,words:C.MUST.concat('mira')});
    Object.assign(s.f,{tagbook:1,inkMira:1,vitaOpen:1});
    s.tags=['pupilB','lotta','fin'];
  }else{
    Object.assign(s,{step:'f1',phase:'forest',place:'forest',exp:230,words:C.MUST.slice()});
  }
  Object.assign(s.f,{watchTip:1,selAsk:1,ami:1});
  H.world.place=''; H.world.scene=null; H.chapters.select(s); H.S=s;
  await H.play.enter(s.place,{fresh:true,noTitle:true,quick:true,noStory:true});
  H.speed=1; H.auto=false;
  H.hold(()=>second?H.winterFight.start(id):H.play.battle(id));
}"""

# 座標は縦画面でも #app の論理CSS座標。HPと行動予告は描画時の実測を使う。
MEASURE = """()=>{
  const H=HV, G=H.stage, v=G.view;
  const rect=node=>{
    const q=node.getBoundingClientRect();
    return v.port?[q.top,v.h-q.right,q.bottom,v.h-q.left]:[q.left,q.top,q.right,q.bottom];
  };
  const visible=q=>q[2]>q[0]&&q[3]>q[1];
  const stage=(x,y,w,h)=>{
    const a=G.screen(x,y), b=G.screen(x+w,y+h);
    return [a.x,a.y,b.x,b.y];
  };
  const area=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*
    Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
  const all=sel=>Array.from(document.querySelectorAll(sel));
  const shown=d=>d.offsetWidth&&getComputedStyle(d).visibility==='visible'&&Number(getComputedStyle(d).opacity)>0;
  const messages=all('#bubs .bub').filter(shown).map(e=>{
    const box=rect(e), walk=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
    let clip=false;
    for(let t=walk.nextNode();t;t=walk.nextNode()){
      const range=document.createRange();range.selectNodeContents(t);
      const [x,y,r,b]=rect(range);
      if(visible([x,y,r,b]) && (x<box[0]-1||y<box[1]-1||r>box[2]+1||b>box[3]+1))clip=true;
    }
    const tail=getComputedStyle(e,'::after');
    if(tail.display!=='none'&&tail.content!=='none')box[3]+=10;
    const speaker=e.dataset.speaker||'', tag=getComputedStyle(e,'::before');
    return {text:e.innerText,box,clip,speaker,tag:tag.content!=='none'&&tag.display!=='none'};
  }).filter(m=>visible(m.box));
  const labels={},faces={},ui={},hits=[];
  const rows=all('#hud:not(.away) :is(#where,#tools,#winterAction),#log .ln,#toast .tst,#panel:not(.away),#card:not([hidden])').filter(shown);
  for(const [i,e] of rows.entries())if(visible(rect(e)))ui[(e.id||e.className)+i]=rect(e);
  for(const e of H.bt.ents.filter(e=>e.max&&!e.gone)){
    const l=H.fight.labelBox(e), b=G.box(e);
    if(l)labels[e.id]=stage(l.x-l.half,l.top,l.half*2,l.y-l.top);
    if(!e.s.hid)faces[e.id]=stage(b.x-b.w/2,b.y-.91*b.h,b.w,b.h*.29);
  }
  const avoid=(i,k,box)=>{
    const n=area(messages[i].box,box);
    if(n>0)hits.push([i,k,Math.round(n*100)/100]);
  };
  for(const [i,m] of messages.entries()){
    for(let j=0;j<i;j++)avoid(i,'bubble '+j,messages[j].box);
    for(const [kind,blocks] of Object.entries({labels,faces,ui}))
      for(const [k,box] of Object.entries(blocks))avoid(i,kind+' '+k,box);
    const [x,y,r,b]=m.box;
    if(m.clip||x<0||y<0||r>v.w||b>v.h)hits.push([i,'clip']);
  }
  return {messages,labels,faces,ui,hits};
}"""

WATCH = """()=>{
  const U=HV.ui, frame=U.frame, measure="""+MEASURE+""";
  const stats=window.battleStats={frames:{},collisions:{},first:{}};
  U.frame=(...a)=>{
    frame(...a);
    if(!HV.world.fighting||!HV.bt||!document.querySelector('#bubs .bub'))return;
    const sample=measure(), n=sample.messages.length;
    if(!n)return;
    stats.frames[n]=(stats.frames[n]||0)+1;
    const causes=new Set(sample.hits.map(row=>row[1].split(' ')[0]));
    for(const cause of causes){
      stats.collisions[cause]=(stats.collisions[cause]||0)+1;
      if(!stats.first[cause])stats.first[cause]=sample;
    }
  };
}"""


def run(browser, url, size, key):
    width, height = map(int, size.split('x'))
    touch = width <= 1180
    p = browser.new_page(viewport={'width':width,'height':height}, has_touch=touch)
    p.set_default_timeout(16000)
    errors = []
    p.on('pageerror',lambda e:errors.append(str(e.stack)))
    p.on('requestfailed',lambda r:errors.append(r.url))
    p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)

    def tap(sel):
        elem = p.locator(sel).first
        if touch:
            elem.tap()
        else:
            elem.click()

    def record(n):
        p.wait_for_function("n=>document.querySelectorAll('#bubs .bub').length===n",arg=n,timeout=2400)
        p.evaluate("()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())))")
        q = p.evaluate(MEASURE)
        q.update(size=size, key=key, count=n)
        results.append(q)
        print(size,key,n,q['hits'],flush=True)
        if args.shots:
            p.screenshot(path=out/f'{size}-{key}-{n}.png')
        assert len(q['messages'])==n, q
        assert len(q['labels'])==(7 if key=='tsurara' else 6), q
        assert len(q['faces'])==len(q['labels']), q
        words=''.join(m['text'] for m in q['messages'])
        assert ('四ひき' if key=='tsurara' else 'まぶしくて') in words, q
        assert 'わかった' in words, q
        if n==3:
            assert 'サナ' in words, q
        if not args.before:
            for m in q['messages']:
                who='ロッタ' if 'わかった' in m['text'] else 'フィン' if 'サナ' in m['text'] else 'ニルス'
                assert m['tag'] and m['speaker']==who,m

    try:
        p.goto(url)
        p.wait_for_function('()=>window.HV?.begin && document.fonts.status==="loaded"')
        p.evaluate(START,key)
        p.evaluate(WATCH)
        p.wait_for_function('()=>HV.world.fighting && HV.bt?.turn===1 && !HV.busy()')
        tap('#panel [data-s="party"]')
        tap('#over [data-i="watch"]')
        record(2)
        p.evaluate("""()=>{
          const H=HV;
          Object.assign(H.sp,{who:{id:'fin'},fx:['sana','sana','sana'],to:null});
          H.ui.refresh();H.play.preview();
        }""")
        tap('#panel .cast')
        record(3)
        p.wait_for_function('()=>HV.bt.turn>=2')
        stats=p.evaluate('window.battleStats')
        results[-1]['stats']=stats
        print('フレーム',stats['frames'],'衝突',stats['collisions'],flush=True)
        assert all(str(n) in stats['frames'] for n in (1,2,3)),stats
        assert not errors,errors
    except Exception:
        p.screenshot(path=out/'error.png')
        print(errors,p.evaluate('()=>[HV.S?.step,HV.lock,HV.bt?.turn,document.body.innerText.slice(-600)]'))
        raise
    finally:
        p.close()


with local() as local_url, sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    print('Edge',browser.version,site,flush=True)
    try:
        for size in args.size:
            for key in ([args.only] if args.only else ['dake','tsurara']):
                run(browser,urljoin(local_url,site),size,key)
    finally:
        browser.close()
        (out/'battle.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
bad = [q for q in results if q['hits']]
if args.before:
    assert all(any(hit[1].startswith('bubble ') for hit in q['hits']) for q in results),'旧版で衝突が再現しなかった'
else:
    assert not bad,[(q['key'],q['size'],q['count'],q['hits']) for q in bad]
    assert not any(q.get('stats',{}).get('collisions') for q in results),'戦闘中に一時的な衝突あり。battle.json を参照'
print('場面数',len(results),'重なりのある場面',len(bad))
