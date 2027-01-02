"""第二章の舞台と台詞に伴う手元を保存無効の専用Edgeで確認する。実行条件は docs/phase5-11-c/stage.md。"""
import argparse
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

options = argparse.ArgumentParser()
options.add_argument('--before', type=Path, help='修正前の本編ルート')
options.add_argument('--url', help='公開ルート。省略時はローカルの本編')
options.add_argument('--size', default='1600x900')
options.add_argument('--fast', action='store_true')
options.add_argument('--calm', action='store_true', help='演出軽減を有効にし、挿絵の時計を固定しない')
options.add_argument('--only', default='', help='対象の進行ID。複数はカンマで区切る')
args = options.parse_args()
root = args.before or Path(__file__).resolve().parents[1]
folder = Path(os.environ['TMPDIR']) / ('before' if args.before else 'after') / args.size
folder.mkdir(exist_ok=True, parents=True)
width, height = map(int, args.size.split('x'))
errors, log = [], {}


def selected(key):
    return not args.only or key in args.only.split(',')


def land(step, place, *flags):
    page.evaluate("""async ([step,place,flags,fast,calm])=>{
      const H=HV,s=Ch2.carry(H.newState());
      s.step=step;s.phase=Ch2.part(step).ph;s.place=place;
      s.exp=2050;s.words=H.WORD_ORDER.slice();s.tags=Ch2.TAGS.slice();
      Object.assign(s.f,{sel:1,tagbook:1,lanternScene:1,['in_'+step]:1});
      for(const f of flags)s.f[f]=1;
      H.ui.closeCard();H.ui.clearSpell();H.chapters.select(s);H.S=s;
      H.$('#toast').replaceChildren();H.$('#log').replaceChildren();
      H.auto=true;H.speed=40;
      await H.play.enter(place,{fresh:true,noTitle:true,quick:true,noStory:true});
      H.stage.resize();H.ui.refresh();H.auto=false;H.ui.ff=false;H.speed=1;
      H.opts.fast=+fast;H.opts.calm=+calm;
    }""", [step, place, flags, args.fast, args.calm])
    page.wait_for_timeout(260)


def capture(name):
    log[name] = page.evaluate("""()=>{
      const H=HV,G=H.stage;
      const old=G.draw,prev=G.t;
      G.snap();G.t=5.2;G.draw(0);G.draw=()=>{};
      window.resume=()=>{G.draw=old;G.t=prev;};
      return Object.fromEntries(H.world.ents.filter(e=>!e.gone).map(e=>{
        const a=G.box(e);
        return [e.id,[a.x,a.y].map(Math.round)];
      }));
    }""")
    page.screenshot(path=folder / ('stage-' + name + '.jpg'), type='jpeg', quality=95)
    page.evaluate('resume()')
    print(name,flush=True)


def dialogue(name, source, phrase, u=.62, previous=False, insert=True, cue=None):
    """本編の一行をそのまま送り、挿絵の時計だけを同じ進行率に固定する。"""
    page.evaluate("""([source,phrase,u,previous,cue])=>{
      const H=HV,B=H.winter,A=B.art;
      const lines=Ch2.flow(source,B.world()),index=lines.findIndex(q=>q.includes(phrase));
      if(index<0)throw new Error(phrase);
      const save=A.beat;
      if(save&&!H.opts.calm)A.beat=()=>()=>u;
      if(previous)B.stageLine?.(Ch2.parse(lines[index-1]));
      if(cue&&lines[index-1]!=='@cue '+cue)throw new Error(cue+' '+lines[index-1]);
      H.hold(()=>B.scene(lines.slice(index-(cue?1:0),index+1)));
      A.beat=save;
    }""", [page.evaluate(source), phrase, u, previous, cue])
    page.wait_for_function("!HV.$('#talk').hidden && HV.ui._next && !HV.$('#talk p s:not(.v)')")
    if not args.before:
        assert page.evaluate("!!HV.illustrations.lineFrame")==insert, name
    capture(name)
    page.evaluate('()=>HV.ui._next?.()')
    page.wait_for_function('!HV.busy()')
    assert not page.evaluate('!!HV.illustrations.lineFrame'), name


def motion(name, cue, u):
    """合図の途中で一枚。移動距離に対する進行率を各版でそろえ、終点まで待つ。"""
    page.evaluate("""([cue,u])=>{
      const H=HV,B=H.winter,A=B.art;
      const save=A.beat;
      let fixed=true;
      if(save&&!H.opts.calm)A.beat=ms=>{
        const clock=save(ms);
        return ()=>fixed?u:clock();
      };
      window.motionPromise=B.cue(cue);
      A.beat=save;
      if(!H.opts.calm)for(const e of H.world.ents)if(e._tw)e._tw.a=e._tw.d*u;
      window.unfreezeMotion=()=>{fixed=false;return window.motionPromise};
    }""", [cue, u])
    capture(name)
    page.evaluate('unfreezeMotion()')


def tests():
    if not args.before and args.only=='popup':
        # 一覧の各作品に座標を持たせず、共通の最大枠と操作欄の関係を検査する。
        land('j3','town')
        for w,h in [(1600,900),(1366,768),(1024,768),(844,390),(667,375),(568,320),(390,844)]:
            page.set_viewport_size(dict(width=w,height=h))
            page.evaluate('HV.ui.talkOpen();HV.stage.resize()')
            page.wait_for_timeout(150)
            geometry = page.evaluate("""()=>{
              const H=HV,G=H.stage,c=H.$('#view'),g=c.getContext('2d'),{w,h,port}=G.view;
              const f=w/c.width;
              let m;
              g.save();g.setTransform(2,0,0,2,55,70);
              H.illustrations.window(g,1,()=>{m=g.getTransform()});
              g.restore();
              const x=m.e*f,y=m.f*f,dx=425*m.a*f,dy=214*m.d*f;
              const safe=[...document.querySelectorAll('#talk .tbt button')].every(b=>{
                const r=b.getBoundingClientRect();
                const left=port?r.top:r.left,bottom=port?innerWidth-r.left:r.bottom;
                return left>x+dx||bottom<y-dy;
              });
              return {x,y,dx,dy,safe,centered:Math.abs(x-w/2)<1&&Math.abs(y-(h-G.ph)/2)<1,
                fits:x>dx&&y>dy&&x+dx<w&&y+dy<h-G.ph};
            }""")
            print(w,h,geometry,flush=True)
            assert geometry['safe'] and geometry['centered'] and geometry['fits']
        return
    if not args.before and selected('winter'):
        # 本編の合図と地の文を連続で走らせる。作画の時計は固定しない。
        for key,step,place,phrase in [('061','j2','west','頬の雪'),('063','j3','town','半分こ'),('067','j4','court','自分で名前')]:
            land(step,place,'doorOpen','passed1','passed2')
            if step=='j2':
                page.evaluate("""async()=>{
                  const H=HV;H.speed=30;
                  try{await H.winter.cue('family');}finally{H.speed=1;}
                }""")
            page.evaluate("""([key,step,phrase])=>{
              const H=HV,B=H.winter,A=B.art;
              if(step==='j4')H.world.get('nils').s.hid=0;
              const lines=Ch2.flow(Ch2.part(step).outro,B.world());
              const i=lines.findIndex(s=>s.includes(phrase));
              if(i<0||step==='j4'&&lines[i-1]!=='@cue nils_tag')throw Error(phrase);
              window.framesSeen=[];
              const draw=A.hands.draw;
              A.hands.draw=function(g,id,t){
                if(this.cuts[id].key===key)framesSeen.push(t);
                return draw.call(this,g,id,t);
              };
              window.restoreHands=()=>{A.hands.draw=draw;};
              H.hold(()=>B.scene(lines.slice(step==='j4'?i-1:i,i+1)));
            }""",[key,step,phrase])
            progress = 1 if args.calm else {'061':.22,'063':.29,'067':.38}[key]
            page.wait_for_function("v=>framesSeen.at(-1)>=v", arg=progress)
            capture(key+'-action')
            page.wait_for_function("!HV.$('#talk').hidden && HV.ui._next && !HV.$('#talk p s:not(.v)')")
            assert phrase in page.locator('#talk').inner_text().replace(' ','').replace('\n','')
            page.wait_for_function('framesSeen.at(-1)===1')
            capture(key+'-line')
            times = page.evaluate('framesSeen')
            assert all(x<=y for x,y in zip(times,times[1:]))
            assert min(times)==1 if args.calm else min(times)<.32
            page.evaluate('()=>{restoreHands();HV.ui._next?.()}')
            page.wait_for_function('!HV.busy()')
            assert not page.evaluate('!!HV.illustrations.lineFrame')
    if selected('j2'):
        # 西口での判定後の合図をどちらの順番でも試す。
        for first, second in [('cart','sleigh'), ('sleigh','cart')]:
            land('j2','west')
            if not args.before:
                page.evaluate("Ch2.ARROWS.forEach(id=>HV.world.get(id).s.light=1);HV.ui.refresh()")
            for cue in [first,second]:
                page.evaluate("""async name=>{
                  const B=HV.winter;
                  await B.cue(name);B.set(name==='cart'?'passed1':'passed2');B.sync();
                }""", cue)
                if cue == first:
                    capture('first-' + first)
            capture('stop-' + first)
            motion('jump-' + first,'family',.275)
            capture('family-' + first)
            if first == 'cart':
                dialogue('cheek', "Ch2.part('j2').outro", '頬の雪', .43)
            motion('run-' + first,'maren_run',.61)
            capture('maren-' + first)
        assert log['maren-cart']==log['maren-sleigh']
    if selected('j7b'):
        land('j7b','tw7','answered')
        capture('chair-before')
        motion('pull','shift',.42)
        capture('chair-after')
        dialogue('uncover',"Ch2.part('j7b').intro",'ふたを取り',.6)
        if not args.before:
            assert log['chair-after']['watchChair'][0]==log['chair-after']['kagebito'][0]
    if selected('j3b'):
        land('j3b','court','doorOpen')
        dialogue('scroll',"Ch2.part('j3b').intro",'古い紙')
    if selected('j5b'):
        land('j5b','tw6','doorOpen')
        alpha = page.evaluate("""()=>{
          const A=HV.winter.art,c=document.createElement('canvas');
          c.width=1600;c.height=900;
          const g=c.getContext('2d');
          A.cut(g,'clasp',1);
          const data=g.getImageData(0,0,c.width,c.height).data;
          let remaining=0;
          for(let i=3;i<data.length;i+=4)if(data[i])remaining++;
          const original=A.cut;
          A.cut=(g,id,t)=>original(g,id,.984);
          window.closeCurtain=HV.winter.cue('clasp').finally(()=>{A.cut=original});
          return remaining;
        }""")
        capture('clasp')
        page.evaluate('window.closeCurtain')
        print('clasp alpha>0',alpha)
        if not args.before:
            assert alpha == 0
    if selected('x1b'):
        land('x1b','lounge','wroteArm')
        # 選択後の最初の台詞は統合前後で異なる。
        phrase=page.evaluate("Ch2.part('x1b').outro.includes('くっきり')?'くっきり':'最後の線'")
        dialogue('model',"Ch2.part('x1b').outro",phrase,cue='writeArm')
        if not args.before:
            dialogue('last-stroke',"Ch2.part('x1b').outro",'最後の線')
    if selected('x2'):
        land('x2','class')
        arm=page.evaluate("Ch2.part('x2').intro.includes('@cue bareArm')")
        assert args.before or arm
        dialogue('shoulder',"Ch2.part('x2').intro",'肩をゆすった',insert=False,cue='awake')
        if arm:
            dialogue('bare-arm',"Ch2.part('x2').intro",'自分の腕',cue='bareArm')
            dialogue('forgot',"Ch2.part('x2').intro",'だれだっけ',insert=False)
        land('x2','class','awake','white_pupilB')
        page.evaluate("()=>HV.winter.cue('tag_white')")
        dialogue('white', "Ch2.part('x2').outro", '白くなった札', 1)
        dialogue('principal', "Ch2.part('x2').outro", '医務室', 1, False, False)
        page.evaluate("()=>HV.winter.cue('seat')")
        dialogue('finger', "Ch2.part('x2').outro", 'オーケの指', .47, cue='finger' if arm else None)
    if selected('xx'):
        land('xx','class','awake','white_pupilB','cleared')
        page.evaluate("()=>{HV.winter.act('sit',HV.world.get('pupilB'))}")
        page.wait_for_function("HV.ui._next && HV.$('#talk p').textContent.includes('あいてる') && !HV.$('#talk p s:not(.v)')")
        page.evaluate('()=>HV.ui._next?.()')
        page.wait_for_function("HV.ui._next && HV.$('#talk p').textContent.includes('湯気') && !HV.$('#talk p s:not(.v)')")
        # 本編の「そばに座る」から出した絵そのものを別画布にも描き、人物と蓋のない器を検査。
        seats=page.evaluate("""()=>{
          const H=HV,A=H.winter.art,people=[],bowls=[];
          const draw=WinterPeople.draw,plate=A.plateOfSoup;
          if(!H.illustrations.lineFrame)return null;
          try {
            WinterPeople.draw=(g,id,...rest)=>{people.push(id);return draw(g,id,...rest)};
            A.plateOfSoup=(g,x,y,z,t,lid,i)=>{bowls.push([i,!!lid]);plate(g,x,y,z,t,lid,i)};
            H.illustrations.lineFrame(H.pen.canvas(1600,900).getContext('2d'));
          } finally {WinterPeople.draw=draw;A.plateOfSoup=plate;}
          return [people,bowls];
        }""")
        print('beside', seats)
        if not args.before:
            assert seats==[['lotta','fin','nils','pupilB'],[[i,False] for i in range(4)]]
        capture('soup')
        page.evaluate('()=>HV.ui._next?.()')
        page.wait_for_function('!HV.busy()')
    if selected('j4'):
        land('j4','court','doorOpen')
        page.evaluate("()=>HV.winter.cue('sleeve')")
        dialogue('blank', "Ch2.part('j4').intro", '空欄', .64)
        page.evaluate("()=>{HV.winter.set('hiding');HV.world.get('nils').s.hid=1;return HV.winter.cue('sleeveEnd')}")
        dialogue('footsteps',"Ch2.part('j4').intro",'二歩',1,False,False)
    if selected('o1c'):
        land('o1c','court','doorOpen')
        dialogue('three-hands', "Ch2.part('o1c').outro", '手形', .37)
        dialogue('one-hand', "Ch2.part('o1c').outro", '手形', .92)
    if selected('o4'):
        land('o4','lounge')
        dialogue('hammer', "Ch2.part('o4').intro", '……はい。', .53, True)
        page.evaluate("()=>HV.winter.cue('tune')")
        capture('four-bowls')
        dialogue('fifth-bowl', "Ch2.part('o4').intro", '余分に出した', 1, False, False)
    if selected('y2'):
        land('y2','home','took','q_homework','q_homework2')
        page.evaluate('Object.assign(HV.world.get("taggedpot").s,{wet:0,ice:0})')
        for name,text in [('spoon','親指で 花びら'),('hold','スプーンごと')]:
            dialogue(name,'Ch2.secrets.spoon.txt',text)
        dialogue('curl','Ch2.sides.homework.end','紙の両はし',.18)
        for name,text in [('label','紙の両はし'),('faces','似顔絵')]:
            dialogue(name,'Ch2.sides.homework.end',text,.87)
    if selected('q2'):
        land('q2','tw4','village_lit')
        dialogue('crow',"Ch2.part('q2').outro",'カラス',1)
    if selected('w1'):
        land('w1','lounge')
        capture('morning')
    if selected('atlas'):
        for name,step,place in [('day','j1b','tw5'),('night','j5b','tw6')]:
            land(step,place,'towermap','tower_tw1','tower_tw2','tower_tw3','tower_tw4','tower_tw5')
            page.evaluate("()=>{window.atlasDone=HV.winter.atlas('tower','visited')}")
            capture('atlas-' + name)
            page.evaluate('window.atlasDone')


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', args=['--disable-gpu'])
    page = browser.new_page(viewport=dict(width=width,height=height),has_touch=width<1200)
    page.set_default_timeout(22000)
    page.on('pageerror',lambda e: errors.append(e.stack[:500]))
    page.on('console',lambda m: errors.append(m.text[:300]) if m.type=='error' else None)
    page.on('requestfailed',lambda r: errors.append(r.url))
    page.goto(args.url or (root/'index.html').resolve().as_uri(),timeout=60000)
    page.evaluate("""async ()=>{
      const H=HV;H.noSave=true;H.auto=true;H.autoPick=0;H.speed=40;H.opts.bgm=H.opts.se=0;
      await H.begin({...H.newState(),phase:'free',step:'zz',place:'class',f:{sel:1,tower7:1}});
      await document.fonts.ready;
    }""")
    try:
        tests()
    finally:
        print(errors[:4])
        (folder/'stage.json').write_text(json.dumps(dict(positions=log,errors=errors),ensure_ascii=False,indent=2),encoding='utf-8')
        browser.close()
    assert not errors
