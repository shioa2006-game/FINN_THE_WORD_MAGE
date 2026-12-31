# v0.5.x の旧第二章専用。v0.6.2 の手順は docs/phase5-8/BATTLE-TESTS.md を参照。
"""D-2 舞台の見比べ。状態は専用のブラウザ内だけに用意し、本編の詠唱・台詞・描画・選択を使う。"""
import argparse
import os
from pathlib import Path
import sys
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'lab/visual-phase5-3-a2/tools'))
import room

args = argparse.ArgumentParser()
args.add_argument('--root', type=Path, default=ROOT)
args.add_argument('--before', action='store_true')
args.add_argument('--bench', action='store_true')
args.add_argument('--size',default='1363x936,1024x768,820x1180')
args.add_argument('--only',default='court,bed,bells,staff,mirror,gloves')
opt = args.parse_args()
room.ROOT = opt.root.resolve()
dest = Path(os.environ['TMPDIR'])/('before' if opt.before else 'after')
dest.mkdir(parents=True,exist_ok=True)

START = """async () => {
  const H=HV; H.noSave=true; H.speed=30; H.auto=true; H.autoPick=0;
  await H.begin({...H.newState(),phase:'free',step:'zz',place:'class',f:{sel:1,tower7:1}});
  await document.fonts.ready;
  window.loadRoom=async (id,place)=>{
    const s=Ch2.carry(H.newState());
    s.exp=2050;s.words=H.WORD_ORDER.slice();s.tags=Ch2.TAGS.slice();s.slots=['pupilB'];
    s.step=id;s.phase=Ch2.scenes.find(z=>z.parts.some(k=>k.id===id)).ph;s.place=place;
    Object.assign(s.f,{tagbook:1,took:1,sel:1,help_oke:1,in_m2:1,q_reel2:1});
    if(id==='j6b')s.f.f_kagami=1;
    if(id==='xx')s.f.cleared=1;
    s.f['in_'+id]=1;
    H.ui.closeCard(); H.ui.clearSpell(); H.chapters.select(s);H.S=s;
    H.$('#toast').replaceChildren(); H.$('#log').replaceChildren();
    await H.play.enter(place,{fresh:true,noTitle:true,quick:true,noStory:true});
    H.stage.resize(); H.ui.refresh(); H.auto=false; H.ui.ff=false;
  };
}"""

# 同じカメラで、同じ時刻に描き直す。ゲーム画面の時計以外の状態は変更しない。
FREEZE = """() => {
 const G=HV.stage;
 const base=G.draw, t=G.t;
 G.snap();G.t=5.2;base(0);G.draw=()=>{};
 window.unpause=()=>{G.t=t;G.draw=base;};
}"""
HIT = """id=>{
 const H=HV,G=H.stage,e=H.world.get(id),b=G.body(e), p=G.screen(b.cx,b.cy);
 const r=H.$('#view').getBoundingClientRect();
 const pt=G.view.port?[r.right-p.y,r.top+p.x]:[r.left+p.x,r.top+p.y];
 return [G.pick(b.cx,b.cy,14)?.id,pt,b.cx,b.cy];
}"""
def capture(key):
    p.evaluate(FREEZE)
    p.screenshot(path=dest/(key+'-'+size+'.jpg'),type='jpeg',quality=91)
    p.evaluate("unpause()")

def stage(k,where):
    p.evaluate("a=>loadRoom(...a)",[k,where])
    p.wait_for_timeout(450)

def tap(key):
    picked,point,x,y=p.evaluate(HIT,key)
    print(size,key,round(x),round(y),picked,flush=True)
    if not opt.before:
        assert picked==key
        if width<=1180:p.touchscreen.tap(*point)
        else:p.mouse.click(*point)
        p.wait_for_function("key=>HV.sp.who?.id===key",arg=key,timeout=2400)
        p.evaluate("HV.ui.closeCard();HV.ui.clearSpell();HV.ui.refresh()")

def reachable(key):
    assert p.evaluate("""id=>{
      const G=HV.stage,e=HV.world.get(id),b=G.box(e);
      for(let i=-4;i<=4;i++)for(let j=1;j<=9;j++)
        if(G.pick(b.x+b.w*i/10,b.y-b.h*j/10,0)===e)return true;
      return false;
    }""",key),key

def line(txt):
    p.wait_for_function("txt=>!HV.$('#talk').hidden && HV.$('#talk p').textContent.includes(txt)",arg=txt)
    p.wait_for_timeout(650)

def advance():
    p.locator('#talk').click(position={'x':40,'y':120})

def cast(id,fx):
    p.evaluate("([id,fx])=>{HV.ui.clearSpell();Object.assign(HV.sp,{who:{id},fx});HV.ui.refresh()}",[id,fx])
    p.locator('#panel .cast').click()

def gallery():
    cases=opt.only.split(',')
    if 'court' in cases:
        stage('xx','court')
        capture('court')
        for k in ['brun','pupilA','hidekids']:tap(k)
        if not opt.before:
            reachable('sm2')
            reachable('m_star')
            p.evaluate("HV.S.f.q_hide=1; HV.world.build('court'); HV.ui.refresh()")
            p.evaluate("HV.world.ents.filter(e=>e.kind==='hidekids').forEach(e=>e.s.hid=0)")
            p.wait_for_timeout(400)
            capture('found')
            tap('pupilA')
            reachable('m_star')
        stage('m2','court')
        capture('training')
    if 'bed' in cases:
        stage('x1','lounge')
        capture('bed')
        tap('bed')
        tap('nils')
        if not opt.before:
            x,y=p.evaluate(HIT,'bed')[1]
            if width<=1180:p.touchscreen.tap(x,y)
            else:p.mouse.click(x,y)
            p.wait_for_selector('[data-a=bed]')
    if 'bells' in cases:
        stage('q1','tw3')
        capture('bells')
        for i in range(1,6):tap('bell'+str(i))
        cast('bell1',['non','ak'])
        line('がたがた')
        assert p.evaluate("HV.world.get('bell1').s.level===0")
        capture('water')
        advance()
        p.wait_for_function("!HV.busy()")
    if 'staff' in cases:
        stage('q4','landing')
        capture('old')
        cast('oldmirror',['non','mira'])
        line('鏡の前に、杖が')
        capture('staff')
        advance()
        line('持ち手の')
        capture('staff2')
        p.evaluate('HV.auto=true')
        advance()
        p.wait_for_function("HV.S.bag.includes('kage')&&!HV.busy()")
        capture('given')
    if 'mirror' in cases:
        stage('j6b','tw7')
        capture('two')
        p.evaluate("""()=>{const H=HV;
          Object.assign(H.sp,{who:{name:'nils'},fx:['mira']}); H.ui.refresh();
          Object.assign(H.sp,{letter:'name',to:'greatmirror'}); H.ui.refresh();
        }""")
        p.locator('#panel .cast').click()
        line('銀の髪の')
        capture('three')
        advance()
        line('三人、ならんで')
        p.wait_for_timeout(1600)
        capture('three2')
        p.evaluate('HV.auto=true')
        advance()
        p.wait_for_function("HV.S.step==='j7'&&!HV.busy()")
        if not opt.before:
            p.evaluate("HV.S.f.dawn=1;HV.world.get('greatmirror').s.dawn=1;HV.ui.refresh()")
            p.wait_for_timeout(500)
            capture('dawn')
    if 'gloves' in cases:
        stage('o2b','tw1')
        p.evaluate("HV.auto=true;void HV.winterFight.start('katappo')")
        p.wait_for_function('HV.world.fighting&&!HV.busy()&&HV.bt')
        p.wait_for_timeout(650)
        capture('gloves')
        print(size,p.evaluate("HV.world.ents.filter(e=>e.kind==='katappo').map(e=>[e.id,e.no,e.flip,e.x,e.y])"),flush=True)

# 差分を持つ三か所で入室後、まだ読んでいない絵に切り替える。
BENCH = """async ([id,step,flag]) => {
 const H=HV, B=H.winter, g=WinterGrounds, times=[], observed=[];
 const old=B.background, view=g.draw;
 const use=g.prepare;
 let ready=0, count=0, target, swapped=0;
 g.prepare=(...a)=>{const q=use(...a); if(a[1]===target){count++;q.then(()=>ready=performance.now());}return q;};
 g.draw=(c,k,t,s,o)=>{observed.push([s,!!ready]); if(s===target&&!swapped)swapped=performance.now();return view(c,k,t,s,o);};
 B.background=(...a)=>{const t=performance.now();const r=old(...a);times.push(performance.now()-t);return r;};
 const start=performance.now();
 if(flag)H.S.f[flag]=1;
 H.S.step=step;
 H.S.phase=Ch2.scenes.find(z=>z.parts.some(k=>k.id===step)).ph;
 // B03 の統合後にも夜景から朝の絵へ切り替わる負荷を再現する。夜間の進行判定は別検査。
 if(id==='town' && Ch2.view(B.world(),id)==='festival')H.S.f.dawn=1;
 target=Ch2.view(B.world(),id);
 while(performance.now()-start<1500 && (!swapped || times.length<8))await new Promise(requestAnimationFrame);
 g.prepare=use; g.draw=view; B.background=old;
 return {id,target,ms:+Math.max(...times).toFixed(2),count,early:observed.some(([s,r])=>s===target&&!r),
   swapped:!!swapped,oldFrames:observed.filter(([s])=>s!==target).length};
}"""
# 読み込みを手動で遅らせる。待機中に元の絵へ戻っても、遅着した夜景は表示しない。
RACE = """async () => {
 const g=WinterGrounds, load=g.prepare, draw=g.draw, seen=[];
 const outside=await load('court','night');
 let release;
 const delayed=new Promise(resolve=>release=()=>resolve(outside));
 const frames=async n=>{for(let j=0;j<n;j++)await new Promise(requestAnimationFrame)};
 g.prepare=()=>delayed;
 g.draw=(c,id,t,style,opts)=>{seen.push(style);return draw(c,id,t,style,opts);};
 try{
   const first=HV.S.phase;
   HV.S.step='o1';HV.S.phase='night1';await frames(4);
   HV.S.step='w2';HV.S.phase=first;await frames(2);release();await frames(3);
   if(seen.length<6 || seen.some(s=>s!=='day'))throw Error('遅着で上書き '+seen);
   HV.S.step='o1';HV.S.phase='night1';await frames(4);
   if(seen.at(-1)!=='night')throw Error('再要求失敗 '+seen);
   return seen.length;
 }finally{g.prepare=load;g.draw=draw;}
}"""
def bench():
    for key,where,to,flag in [('j4','town','j5',''),('w2','court','o1',''),
                              ('y1','lake','y1b',''),('y2c','home','y2d',''),('q2d','tw4','q2d','village_lit')]:
        p.evaluate('WinterGrounds.clear()')
        stage(key,where)
        r=p.evaluate(BENCH,[where,to,flag])
        print(size,r,flush=True)
        if not opt.before:
            assert r['swapped'] and not r['early'] and r['count']==1
    capture('lit')
    if not opt.before:
        stage('w2','court')
        print(size,'取消・遅着・再要求',p.evaluate(RACE),flush=True)

with room.local() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    print(browser.version,dest)
    for size in opt.size.split(','):
        width,height=map(int,size.split('x'))
        p=browser.new_page(viewport={'width':width,'height':height},has_touch=width<=1180)
        p.set_default_timeout(12500)
        errors=[]
        p.on('pageerror',lambda e:errors.append(e.stack[:350]))
        p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        try:
            p.goto(urljoin(url,'../../'))
            p.evaluate(START)
            if opt.bench:bench()
            else:gallery()
            assert not errors,errors[:3]
        except Exception:
            p.screenshot(path=dest/('stop-'+size+'.jpg'))
            print(p.evaluate("[HV.S.step, HV.lock,HV.sp.who,HV.$('#talk p')?.textContent,HV.$('#log').innerText]"),errors[:2])
            raise
        finally:p.context.close()
    browser.close()
