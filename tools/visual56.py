"""第二章の実画面で、物語の姿と押せる位置を確認する。保存は切り、場面のみ設定する。"""
from pathlib import Path
from urllib.parse import urljoin
import os
import sys
import json
import argparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'lab/visual-phase5-3-a2/tools'))
from room import local

opts = argparse.ArgumentParser()
opts.add_argument('--size',default='1366x768')
opts.add_argument('--steps',default='')
opts.add_argument('--cuts',action='store_true')
opts.add_argument('--bench',action='store_true')
args = opts.parse_args()
w,h=map(int,args.size.split('x'))
out=Path(os.environ['TMPDIR'])/args.size
out.mkdir(exist_ok=True,parents=True)
steps="""w1.lounge w2.court w2.court:f_snowball w3.class w3b.class:lift w3c.class:return w4.lounge w4.lounge:found w5.lounge
w5b.lounge:+marketLamp w5c.lounge:+marketLamp:^marketLamp w5d.lounge:+marketLamp
o1b.hall o1c.court o2.tw1 o2c.tw1 o3b.tw2:f_mogomogo o4.lounge m1.class m1.class:+star1:^star1 q1.tw3 q2.tw4 q2.tw4:village_lit q4.landing
e1.town e1.lounge e1b.west e1c.lounge j1.town j1b.tw5 j2.west j2.west:passed1:+arrowFar j2.west:passed2:snowclear:^arrowFar
j2.west:passed1:passed2:~family:~maren_run
j3.town j3b.court j4.court:hiding j4.court j5.tw5 j5b.tw6 j6b.tw7 j6b.tw7:trace j6b.tw7:mirror3
j7.tw7:master j7.tw7:master:answered:^towerLamp j7b.tw7:answered:~shift j7b.tw7:answered:dawn
y1.town y2.home x1.lounge:answered:+marketLamp:^marketLamp x1.tw7 x1b.lounge x2.class:awake x2.class:awake:white_pupilB:~seat xx.class xx.class:q_reading2
xx.hall xx.library:q_libra xx.town xx.court xx.lake xx.home xx.tw7""".split()
cuts={'e1b.west':['letters'],'j1b.tw5':['blizzard'],'j2.west':['low'],
      'o4.lounge':['soup','tune'],'q2.tw4:village_lit':['meal'],'x1b.lounge':['writeArm'],
      'x2.class:awake':['awake','bleach'],'j4.court':['chest'],'j5b.tw6':['clasp'],
      'j7.tw7:master':['wick'],'x1.tw7':['sea']}
init="""async ()=>{
  const H=HV;
  H.noSave=true;H.speed=30;H.auto=true;H.autoPick=0;
  await H.begin({...H.newState(),phase:'free',step:'zz',place:'class',f:{sel:1,tower7:1}});
  await document.fonts.ready;
}"""
load="""async ([id,place,flags])=>{
  const H=HV,s=Ch2.carry(H.newState());
  s.exp=2050;s.words=H.WORD_ORDER.slice();s.tags=Ch2.TAGS.slice();
  s.step=id;s.phase=Ch2.part(id).ph;s.place=place;
  const after=k=>Ch2.order(id)>Ch2.order(k);
  s.f.sel=1;s.f['in_'+id]=1;
  if(after('w3c'))s.f.tagbook=1;
  if(after('w4'))s.f.lanternScene=1;
  if(after('o1c'))s.f.doorOpen=1;
  if(after('o2c'))s.f.took=1;
  if(after('m1'))s.f.stars=[{light:1},{light:1,fly:1},{light:0}];
  if(after('j1b'))s.f.f_yubikiri=1;
  if(after('j6'))s.f.f_kagami=1;
  if(after('j7b'))s.f.dawn=1;
  if(id==='xx')Object.assign(s.f,{cleared:1,white_pupilB:1});
  for(const f of flags)if(!/^[+^~]/.test(f))s.f[f]=1;
  H.ui.closeCard();H.ui.clearSpell();H.chapters.select(s);H.S=s;
  H.$('#toast').replaceChildren();H.$('#log').replaceChildren();
  await H.play.enter(place,{fresh:true,noTitle:true,quick:true,noStory:true});
  H.stage.resize();H.ui.refresh();H.auto=false;H.ui.ff=false;
  for(const f of flags){
    if(f.startsWith('+'))H.world.get(f.slice(1)).s.light=1;
    if(f.startsWith('^'))H.world.get(f.slice(1)).s.up=1;
    if(f.startsWith('~'))await H.winter.cue(f.slice(1));
    if(f==='trace'){H.sp.who={name:'nils'};H.sp.to={id:'greatmirror'};H.sp.fx=['mira'];H.sp.letter='name';H.ui.refresh();}
    if(f==='lift')H.world.ents.filter(e=>e.d.owner==='pupilA').forEach(e=>e.s.up=1);
    if(f==='return')H.world.ents.filter(e=>e.d.dest).forEach(e=>{[e.x,e.y]=e.d.dest;e.s.up=e.s.wet=0;e.s.returned=1;});
  }
}"""
freeze="""cut=>{
  const H=HV,G=H.stage,W=H.world;
  const base=G.draw,t=G.t;G.snap();G.t=5.2;base(0);G.draw=()=>{};
  window.unpause=()=>{G.t=t;G.draw=base;};
  if(cut){
    const g=H.$('#view').getContext('2d');
    g.save();g.setTransform(G.matrix);H.winter.art.cut(g,cut,.59);g.restore();return [];
  }
  let missed=[];
  for(let e of W.ents)if(!e.gone&&!e.noPick){
    let b=G.box(e),found=false;
    for(let p of [[b.x,b.y],[b.x-10,b.y+2],[b.x+10,b.y+2]]){
      if(e.s.hid&&G.pick(...p,0)===e)found=true;
    }
    if(!e.s.hid)loop:for(let i of [0,2,-2,4,-4,1,-1,3,-3])for(let j of [5,7,3,1,9,6,4,2,8]){
      let x=b.x+b.w*i/10,y=b.y-b.h*j/10, pt=G.screen(x,y);
      if(pt.y<G.view.h-G.ph&&pt.y>66&&G.pick(x,y,0)===e){found=true;break loop;}
    }
    if(!found)missed.push(e.id);
  }
  return missed;
}"""
bench="""async ()=>{
  const speed=HV.speed;HV.speed=1;
  const times=[];
  for(let i=0;i<31;i++)times.push(await new Promise(requestAnimationFrame));
  HV.speed=speed;
  return Math.round(300000/(times.at(-1)-times[0]))/10;
}"""
def capture(spec,cut=None):
    missed=p.evaluate(freeze,cut)
    p.screenshot(path=out/(spec.replace(':','-')+'.jpg'),type='jpeg',quality=92)
    p.evaluate('unpause()')
    return missed
with local() as url, sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    p=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<1200)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:700]))
    p.on('requestfailed',lambda req:errors.append(req.url))
    p.on('response',lambda res:errors.append(res.url) if res.status>=400 else None)
    p.goto(urljoin(url,'/'))
    p.evaluate(init)
    log={}
    for spec in (args.steps.split(',') if args.steps else steps):
        name,*flags=spec.split(':')
        step,place=name.split('.')
        p.evaluate(load,[step,place,flags])
        p.wait_for_timeout(350)
        log[spec]={'missed':capture(spec)}
        if args.bench:log[spec]['fps']=p.evaluate(bench)
        print(spec,log[spec],flush=True)
        if args.cuts:
            for cut in cuts.get(spec,[]):
                capture('cut-'+cut,cut)
    browser.close()
    print('errors',errors[:4])
    (out/'log.json').write_text(json.dumps({'scenes':log,'errors':errors},ensure_ascii=False,indent=2),encoding='utf8')
    assert not errors and not any(x['missed'] for x in log.values())
