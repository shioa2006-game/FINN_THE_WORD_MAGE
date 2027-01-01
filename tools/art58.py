"""両章の挿絵と冬の配置を、専用の Edge で同時刻・同寸法の本編から記録する。"""
import argparse
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root/'lab/visual-phase5-3-a2/tools'))
from room import local

parser = argparse.ArgumentParser()
parser.add_argument('--before', help='旧版の index.html があるローカル配信内のパス。末尾に /')
parser.add_argument('--size', default='1363x936')
parser.add_argument('--reel', action='store_true', help='白い札と荷崩れの再生を動画で保存')
parser.add_argument('--only', default='', help='撮影名をコンマ区切りで指定')
args = parser.parse_args()
width, height = map(int, args.size.split('x'))
folder = Path(os.environ['TMPDIR']) / ('before' if args.before else 'after') / args.size
folder.mkdir(parents=True, exist_ok=True)
errors = []
log = {}

start = """async () => {
  const H=HV;
  H.noSave=true;H.auto=true;H.speed=40;H.autoPick=0;H.opts.bgm=H.opts.se=0;
  await H.begin({...H.newState(),phase:'free',step:'zz',place:'class',f:{sel:1,tower7:1}});
  await document.fonts.ready;
}"""
load = """async ([id,room,flags])=>{
  const H=HV, autumn=id==='v2', s=autumn?H.newState():Ch2.carry(H.newState());
  s.step=id;s.phase=autumn?'village':Ch2.part(id).ph;s.place=room;
  if(autumn)s.words=['ruf'];
  else{
    s.exp=2050;s.words=H.WORD_ORDER.slice();s.tags=Ch2.TAGS.slice();
    const after=k=>Ch2.order(id)>Ch2.order(k);
    if(!after('o1c'))s.words=s.words.filter(k=>k!=='mira');
    s.f.sel=s.f['in_'+id]=1;
    if(after('w3c'))s.f.tagbook=1;
    if(after('w4'))s.f.lanternScene=1;
    if(after('o1c'))s.f.doorOpen=1;
    if(after('o2c'))s.f.took=1;
    if(after('m1'))s.f.stars=[{light:1},{light:0,fly:1},{light:1}];
    if(after('j1b'))s.f.f_yubikiri=1;
    if(after('j6'))s.f.f_kagami=1;
    if(after('j7b'))s.f.dawn=1;
    if(id==='xx')Object.assign(s.f,{cleared:1,white_pupilB:1});
  }
  for(const f of flags)s.f[f]=1;
  if(flags.includes('fresh'))delete s.f['in_'+id];
  H.ui.closeCard();H.ui.clearSpell();H.chapters.select(s);H.S=s;
  H.$('#toast').replaceChildren();H.$('#log').replaceChildren();
  H.speed=40;H.opts.calm=H.opts.fast=0;
  await H.play.enter(room,{fresh:true,noTitle:true,quick:true,noStory:true});
  H.stage.resize();H.ui.refresh();H.auto=false;H.ui.ff=false;H.speed=1;
}"""
freeze = """([cut,u])=>{
  const H=HV,G=H.stage,W=H.world;
  const base=G.draw,t=G.t;G.snap();G.t=5.2;base(0);G.draw=()=>{};
  window.unpause=()=>{G.t=t;G.draw=base;};
  if(cut){
    const g=H.$('#view').getContext('2d');
    g.save();g.setTransform(G.matrix);H.winter.art.cut(g,cut,u);g.restore();
  }
  const positions={};
  for(const e of W.ents)if(!e.gone){
    const b=G.box(e);positions[e.id]=[b.x,b.y,b.w,b.h].map(Math.round);
  }
  return positions;
}"""
timed = """mode=>{
  const H=HV,G=H.stage,A=H.winter.art;
  H.opts.fast=+(mode==='fast');H.opts.calm=+(mode==='calm');
  const t0=performance.now(),frames=window.frames58=[];
  const orig=A.cut;
  A.cut=function(g,id,u,...etc){
    if(id==='bleach')frames.push([Math.round(performance.now()-t0),+u.toFixed(3),!H.$('#talk').hidden]);
    return orig(g,id,u,...etc);
  };
  window.unwatch=()=>{A.cut=orig;};
  H.winter.cast({who:{name:'pupilB'},fx:['ami']},[H.world.get('pupilB')],[{w:'ami'}]);
}"""


def start_page(video=False):
    kw = {'record_video_dir': str(folder), 'record_video_size': {'width': width, 'height': height}} if video else {}
    page = browser.new_page(viewport={'width':width,'height':height},has_touch=width<1200,**kw)
    page.on('pageerror', lambda e: errors.append(e.stack[:700]))
    page.on('console', lambda m: errors.append(m.text[:300]) if m.type=='error' else None)
    page.on('response', lambda r: errors.append(r.url) if r.status>=400 else None)
    page.goto(url)
    page.evaluate(start)
    return page


def land(p, step, room, *flags):
    p.evaluate(load, [step, room, flags])
    p.wait_for_timeout(380)


def still(p, name):
    p.screenshot(path=folder/(name+'.jpg'),type='jpeg',quality=95)


def advance(p):
    p.evaluate('() => HV.ui._next()')


def line(p, words):
    p.wait_for_function("""t=>!HV.$('#talk').hidden&&HV.$('#talk p').textContent.includes(t)
      &&!HV.$('#talk p s:not(.v)')""",arg=words,timeout=13000)


def white(p, name, mode):
    land(p,'x2','class','awake')
    p.evaluate(timed,mode)
    if mode=='ff':
        p.wait_for_function("""()=>{
          if(HV.$('#talk').hidden||!HV.$('#talk p').textContent.includes('白くなった札'))return false;
          HV.$('#talk [data-t=ff]').click();return HV.ui.ff;
        }""",timeout=13000)
        rec=p.wait_for_function("""()=>{
          if(!HV.ui.ff||!HV.$('#talk p').textContent.includes('医務室'))return false;
          HV.ui.ff=false;return frames58.slice();
        }""",timeout=5000).json_value()
    else:
        line(p,'白くなった札')
        p.wait_for_timeout(280)
        still(p,name)
        rec=p.evaluate('() => {const rows=frames58.slice(); HV.ui._next(); return rows;}')
    assert rec and p.evaluate("!!HV.F('white_pupilB')")
    hold=[f for f in rec if f[2]]
    line(p,'医務室')
    assert len(p.evaluate('() => frames58'))==len(rec)
    p.evaluate('unwatch()')
    log[name]=dict(frames=len(rec),start=rec[0],end=rec[-1],hold=len(hold),
                   held_ms=hold[-1][0]-hold[0][0] if hold else 0)
    print(name,log[name],flush=True)
    if not args.before:
        assert hold and rec[-1][1]==1


def rope(p, name, mode):
    land(p,'v2','village')
    p.evaluate("""m=>{
      const H=HV;H.opts.fast=+(m==='fast');H.opts.calm=+(m==='calm');
      H.hold(()=>H.ui.show(()=>H.story.cur().intro()));
    }""",mode)
    for text in ['ルフ','言うた','書いてあった']:
        line(p,text)
        advance(p)
    line(p,'綱の切れる')
    p.wait_for_timeout(450)
    still(p,name)
    advance(p)
    line(p,'あ……')
    p.wait_for_timeout(490)
    still(p,name+'-fall')
    advance(p)
    line(p,'ティルダ！！')
    advance(p)
    line(p,'六つの樽')
    advance(p)
    line(p,'声なら')
    advance(p)
    p.wait_for_function('!HV.busy()')
    log[name]=p.evaluate("""()=>{
      const H=HV,G=H.stage,e=H.world.get('barrels'),b=G.body(e);
      return {x:e.x,y:e.y,hang:e.hang,pick:G.pick(b.cx,b.cy,6)?.id};
    }""")
    assert log[name]['pick']=='barrels'
    print(name,log[name],flush=True)


def wanted(k):
    return not args.only or k in args.only.split(',')


def dusk(p):
    land(p,'o1c','court','fresh')
    still(p,'dusk-0')
    p.evaluate("""()=>{
      const H=HV;
      H.hold(()=>H.ui.show(()=>H.story.cur().intro()));
    }""")
    if not args.before:
        p.wait_for_function('HV.winter.art.dusk?.u>.34')
        still(p,'dusk-1')
    line(p,'日暮れ')
    still(p,'dusk-2')
    assert p.evaluate("!!HV.world.get('towerdoor')&&!HV.world.get('icefountain')&&!HV.winter.art.dusk")
    advance(p)
    line(p,'……名前を')
    assert p.evaluate("HV.world.get('odile').x===1100")


def dialogue(p, scene, part, phrase, cue):
    """実際の台本から合図とその次の一行を使い、台詞・絵・人の重なりを見る。"""
    p.evaluate("""([id,part,phrase,cue])=>{
      const H=HV,B=H.winter,rows=Ch2.flow(Ch2.part(id)[part],B.world());
      const i=rows.findIndex(r=>r.includes(phrase));
      if(i<0)throw Error(id+' '+phrase);
      if(id==='j3')H.world.get('giftStar').s.light=1;
      const slice=rows.slice(i-(cue?1:0),i+1);
      if(cue&&slice[0]!=='@cue '+cue)throw Error(JSON.stringify(slice));
      H.hold(()=>B.scene(slice));
    }""",[scene,part,phrase,cue])
    line(p,phrase)
    still(p,scene+'-'+(cue or 'dialogue'))
    if not args.before:
        assert p.evaluate('!!HV.illustrations.lineFrame')==(bool(cue) and cue!='awake')
    advance(p)
    p.wait_for_function('!HV.busy()&&!HV.illustrations?.lineFrame')


def rooms(p):
    for route,name in [('character-art-phase2-7/?mode=old&id=pupilA','liv'),
                       ('character-motion-phase2-11/?mode=solo&id=odile&action=speech&t=2.4&play=0','odile'),
                       ('visual-phase5-3-a2/#people/odile/speech','winter-odile')]:
        p.goto(urljoin(url,'lab/'+route))
        p.wait_for_timeout(1200)
        still(p,name)


with local() as host, sync_playwright() as pw:
    url=urljoin(host,args.before or '/')
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    p=start_page()
    scenes=[
        ('w3','class',[]),('w5','lounge',[]),
        ('w2','court',['f_snowball']),('w4','lounge',[]),('o1c','court',[]),
        ('o4','lounge',[]),('m1','court',[]),('j3','town',[]),
        ('j3b','court',[]),('x1b','lounge',[]),('x2','class',['awake']),
        ('xx','court',[]),('xx','library',[])]
    cuts={'w4':['firstTag'],'o4':['soup','tune'],'x1b':['writeArm'],'x2':['awake','bleach']}
    lines={'w4':[('intro','最後の線','firstTag')], 'o4':[('intro','ハンマー',None),('intro','腕の名前','soup')],
           'x1b':[('outro','最後の線','writeArm')], 'x2':[('intro','肩をゆすった','awake')],
           'j3':[('outro','ニルスにも',None)]}
    if p.evaluate("Ch2.part('x2').intro.includes('@cue bareArm')"):
        lines['x2'].append(('intro','自分の腕','bareArm'))
    if p.evaluate("Ch2.part('x1b').outro.includes('くっきり')"):
        lines['x1b']=[('outro','くっきり','writeArm')]
    for step, room, flags in scenes:
        name=step+'-'+room
        if not wanted(name):
            continue
        land(p,step,room,*flags)
        for cut in ['']+cuts.get(step,[]):
            if args.before and cut=='firstTag':
                continue
            if cut:
                p.evaluate('()=>{HV.ui.cine=1;HV.ui.talkClose()}')
                p.wait_for_timeout(305)
            for u in ([.19,.53,.83] if cut in ('writeArm','bleach') else [.81]):
                key=name if not cut else cut+str(round(u*100))
                log[key]=p.evaluate(freeze,[cut,u])
                still(p,key)
                p.evaluate('unpause()')
        p.evaluate('()=>{HV.ui.cine=0;HV.ui.talkClose()}')
        if name in ['w2-court','o1c-court','m1-court']:
            key=p.evaluate("""()=>{
              const G=HV.stage, W=HV.world;
              const result={day:!!W.get('icefountain'),night:!!W.get('towerdoor'),hit:G.pick(800,427,6)?.id};
              return result;
            }""")
            print(name,key,flush=True)
            assert key['day']!=key['night'] and key['night']==(step=='o1c')
            assert key['hit']=={'w2':'icefountain','o1c':'towerdoor','m1':'m_star'}[step]
            log[name+'-pick']=key
        for part,phrase,cue in lines.get(step,[]):
            if cue=='awake':
                p.evaluate('delete HV.S.f.awake')
            if args.before and cue=='firstTag':
                cue=None
            dialogue(p,step,part,phrase,cue)
    if not args.before and wanted('rooms'):
        rooms(p)
    p.close()
    if wanted('dusk'):
        p=start_page()
        dusk(p)
        p.close()
    for key, test in [('rope',rope),('white',white)]:
        for mode in (['normal','fast','calm','ff'] if key=='white' else ['normal','fast','calm']):
            name=key+'-'+mode
            if not wanted(name):
                continue
            p=start_page(args.reel)
            try:
                test(p,name,mode)
            finally:
                p.close()
                if args.reel:
                    Path(p.video.path()).replace(folder/(name+'.webm'))
    browser.close()
    print(errors[:3])
    name='result-partial.json' if args.only else 'result.json'
    (folder/name).write_text(json.dumps(dict(log=log,errors=errors),ensure_ascii=False,indent=2),encoding='utf8')
    assert not errors
