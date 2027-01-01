"""第二章の手元・状態・順序を本編で照合。TMPDIR に比較用の同寸画像と数値を出力する。"""
import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--before', type=Path, help='比較元の本編ルート')
parser.add_argument('--size', default='1600x900')
parser.add_argument('--only', default='', help='撮影名をコンマ区切り。関連する連続場面も撮影する')
args = parser.parse_args()
root = args.before or Path(__file__).resolve().parents[1]
folder = Path(os.environ['TMPDIR']) / args.size
folder.mkdir(exist_ok=True, parents=True)
width, height = map(int, args.size.split('x'))
report, errors = {}, []


def wanted(*names):
    return not args.only or any(n in args.only.split(',') for n in names)


def land(step, place, *flags):
    p.evaluate("""async ([step,place,flags])=>{
      const H=HV,S=Ch2.carry(H.newState());
      S.step=step;S.phase=Ch2.part(step).ph;S.place=place;
      S.exp=2050;S.words=H.WORD_ORDER.slice();S.tags=Ch2.TAGS.slice();
      const after=k=>Ch2.order(step)>Ch2.order(k);
      Object.assign(S.f,{sel:1,tagbook:1,lanternScene:1,['in_'+step]:1});
      if(after('o1c'))S.f.doorOpen=1;
      if(after('o2c'))S.f.took=1;
      if(after('m1'))S.f.stars=[{light:1},{light:1,fly:1},{light:0}];
      if(after('j6'))S.f.f_kagami=1;
      if(step==='xx')Object.assign(S.f,{cleared:1,white_pupilB:1,dawn:1});
      for(const k of flags)S.f[k]=1;
      H.auto=true;H.speed=48;H.opts.calm=H.opts.fast=0;
      H.ui.closeCard();H.ui.clearSpell();H.chapters.select(S);H.S=S;
      H.$('#toast').replaceChildren();H.$('#log').replaceChildren();
      await H.play.enter(place,{fresh:true,noTitle:true,quick:true,noStory:true});
      H.stage.resize();H.ui.refresh();H.auto=false;H.ui.ff=false;H.speed=1;
    }""", [step,place,flags])
    p.wait_for_timeout(270)


def shot(name, freeze=True):
    if freeze:
        p.evaluate("""()=>{const g=HV.stage;window.resumeDraw=g.draw;g.t=5.2;g.snap();g.draw(0);g.draw=()=>{};}""")
    p.screenshot(path=folder/(name+'.jpg'), type='jpeg', quality=95)
    if freeze:
        p.evaluate('()=>{HV.stage.draw=resumeDraw}')
    print(name,flush=True)


def next_line():
    p.evaluate('()=>HV.ui._next?.()')


def wait_line():
    p.wait_for_function("!HV.$('#talk').hidden && HV.ui._next && !HV.$('#talk p s:not(.v)')")


def talk(key, source, phrase, pause=230):
    p.evaluate("""([src,phrase])=>{
      const row=Ch2.flow(src,HV.winter.world()).find(s=>s.includes(phrase));
      if(!row)throw Error(phrase);
      HV.hold(()=>HV.winter.scene([row]));
    }""", [p.evaluate(source),phrase])
    wait_line()
    p.wait_for_timeout(pause)
    shot(key)
    if key.startswith('face-'):
        report[key]=p.evaluate("""()=>{
          const c=HV.$('#talk canvas').getContext('2d');
          const a=c.getImageData(64,64,192,192).data;
          let count=0;for(let i=3;i<a.length;i+=4)if(a[i]>64)count++;
          return count;
        }""")
        if not args.before:
            assert report[key]>17000,report
    for _ in range(6):
        next_line()
        if p.evaluate("!HV.busy()"):
            break
    p.wait_for_function('!HV.busy()')


def letters():
    land('xx','hill')
    for key,src in [('letter','Ch2.readOf(HV.winter.world(),"broletter").t'),
                    ('memo','Ch2.memo[5](HV.winter.world())')]:
        p.evaluate("()=>{HV.hold(()=>HV.ui.show(()=>HV.ui.line('','normal',"+src+")))}")
        wait_line()
        p.wait_for_timeout(180)
        shot(key+'-open')
        pages=[]
        for i in range(8):
            rest=p.evaluate("""()=>{const paper=HV.$('#talk .lines');
                return [paper.scrollTop,paper.scrollHeight-paper.scrollTop-paper.clientHeight]}""")
            pages.append(rest)
            if rest[1]<=1 or args.before:
                shot(key+'-end')
            if width<1200:
                p.locator('#talk .tb').tap()
            else:
                p.keyboard.press('Enter')
            p.wait_for_timeout(80)
            if not p.evaluate("HV.busy()"):
                break
        report[key]=pages
        assert args.before or (pages[-1][1]<=1 and not p.evaluate('HV.busy()')),pages


def bells():
    for swap in [False,True]:
        land('q1','tw3')
        report['swap' if swap else 'water']=rows=p.evaluate("""async swap=>{
          const H=HV,bells=[1,2,3,4,5].map(i=>H.world.get('bell'+i)),notes=[];
          if(swap)for(const i of [0,2]){
            const a=bells[i],b=bells[i+1];
            [a.x,b.x]=[b.x,a.x];[a.y,b.y]=[b.y,a.y];
          }else bells.slice(0,4).forEach((b,i)=>b.s.level=i);
          const original=H.audio.se;H.audio.se=k=>{
            if(k.startsWith('bell'))queueMicrotask(()=>notes.push([k,bells.find(b=>b.s.ring)?.x]));
            original(k);
          };
          H.opts.fast=+swap;
          await H.winter.cue('bells4');await H.winter.cue('lotta_fifth');
          H.audio.se=original;return notes;
        }""",swap)
        assert args.before or [a[1] for a in rows]==[520,700,880,1060,1250],rows


def combat():
    p.add_script_tag(path=str(Path(__file__).with_name('auto53battle.js').resolve()))
    for key in ['katappo','tsurara','karasu','snowball']:
        step,place=p.evaluate("id=>[Ch2.parts().find(q=>q.fight===id)?.id||'xx',Ch2.fights[id].at]",key)
        land(step,place,'inkMira','watchTip','selAsk')
        p.evaluate("""id=>{
          const H=HV;H.speed=25;H.auto=true;window.labels=[];window.result='';
          const X=H.fx;window.originalText=X.text;
          X.text=(x,y,w,...rest)=>{
            if(String(w).includes('おだやかに'))labels.push([x,y,w]);
            originalText(x,y,w,...rest);
          };
          H.hold(()=>H.winterFight.start(id)).then(r=>window.result=r);
        }""",key)
        for turn in range(1,4 if key=='snowball' else 2):
            p.wait_for_function("k=>HV.world.fighting&&HV.bt?.turn===k&&!HV.busy()",arg=turn)
            if key!='snowball' or turn==3:
                p.evaluate("()=>{HV.auto=false;HV.speed=1;HV.ui.ff=false}")
            print(key,turn,p.evaluate("auto53battle()"),flush=True)
        if key=='snowball':
            wait_line()
            report[key]=p.evaluate("()=>[HV.$('#talk p').innerText,!!HV.bt?.showEnding]")
        else:
            p.wait_for_function('labels.length||result||HV.bt?.turn===2')
            report[key]=p.evaluate("labels")
        p.wait_for_timeout(210)
        shot('battle-'+key,False)
        print(report[key],flush=True)
        p.evaluate("()=>{HV.fx.text=originalText;HV.auto=true;HV.speed=40;HV.ui._next?.()}")
        p.wait_for_function("result || HV.bt?.turn===2 && !HV.busy()")
        if not args.before:
            if key=='snowball':
                assert report[key][1],report
            else:
                count=4 if key=='tsurara' else 2
                assert len(report[key])==1 and report[key][0][2].endswith('×'+str(count)),report


def controls():
    land('xx','hill')
    p.evaluate("""()=>{const H=HV;
      H.hold(()=>H.ui.show(()=>H.ui.line('','normal',Ch2.readOf(H.winter.world(),'broletter').t)));
    }""")
    wait_line()
    p.locator('#talk .lines').hover()
    p.mouse.wheel(0,800)
    p.wait_for_function("()=>{const e=HV.$('#talk .lines');return e.scrollTop>0 && e.scrollHeight-e.clientHeight-e.scrollTop<2}")
    p.keyboard.press('Enter')
    p.wait_for_function('!HV.busy()')
    p.evaluate("""()=>{HV.ui.toast('検証用','gold victory',2500)}""")
    victory=p.locator('#toast .winter-win')
    victory.wait_for()
    p.evaluate("()=>{HV.hold(()=>HV.ui.show(()=>HV.ui.line('fin','happy','確認')))}")
    wait_line()
    victory.wait_for(state='hidden')
    next_line()
    victory.click()
    victory.wait_for(state='detached')
    report['controls']='手動スクロール、戦果の一時非表示・再表示・クリック消去を確認'


def senders():
    land('w1','lounge')
    report['opening']=p.evaluate("""()=>{
      const H=HV,st=H.story,seen=st.dark('lounge');
      delete H.S.f.in_w1;
      const fresh=st.dark('lounge');
      H.S.f.in_w1=1;return [fresh,seen]
    }""")
    if not args.before:
        assert report['opening']==[True,False]
    for step,place,author in [('w1','lounge','ティルダの手紙'),('q4','landing','五層の戸')]:
        land(step,place)
        p.evaluate("""author=>{
          const row=Ch2.flow(Ch2.part(HV.S.step).outro,HV.winter.world()).find(s=>s.includes(author));
          HV.hold(()=>HV.winter.scene([row]));
        }""",author)
        wait_line()
        p.wait_for_timeout(210)
        report[step]=p.locator('#talk .nm').is_visible()
        shot('sender-'+step)
        assert args.before or report[step]
        next_line()
        p.wait_for_function('!HV.busy()')


def checks():
    if args.only=='sender':
        senders()
        return
    if args.only=='controls':
        controls()
        return
    if args.only=='battle':
        combat()
        return
    if wanted('face'):
        land('x2','class','awake','white_pupilB')
        for who,phrase in [('nils','スープ、頼'),('lotta','オー……ケ'),('fin','会いに行こう'),('morten','砂丘にね'),('odile','医務室')]:
            talk('face-'+who,"Ch2.part('x2').outro",phrase)
        p.evaluate("async()=>{HV.speed=25;await HV.winter.cue('seat');HV.speed=1}")
        p.evaluate("""()=>{HV.S.step='xx';HV.S.phase='after';HV.S.f.cleared=1;HV.winter.sync();HV.ui.refresh()}""")
        p.wait_for_timeout(410)
        coords="""()=>['nils','pupilB'].map(id=>{
          const b=HV.stage.box(HV.world.get(id));return [b.x,b.y,HV.stage.pick(b.x,b.y-b.h*.5,1)?.id];
        })"""
        report['through']=p.evaluate(coords)
        shot('through')
        land('xx','class')
        report['fresh']=p.evaluate(coords)
        shot('fresh')
        if not args.before:
            assert report['through']==report['fresh'],report
    if wanted('letter'):
        letters()
    if wanted('bells'):
        bells()
    if wanted('supper'):
        land('j3','town')
        talk('bread',"Ch2.part('j3').outro",'半分こ',850)
        land('xx','hall','q_crown','m_star','back_lostcrown')
        talk('crown','Ch2.sides.crown.end','星を つけた',840)
    if wanted('kids'):
        land('xx','court','q_hide','hide6')
        talk('six','Ch2.sides.hide.on[0].txt','六人が いっせい',640)
        p.evaluate("()=>{HV.world.ents.filter(e=>/^hk/.test(e.id)).forEach(e=>e.s.hid=0)}")
        p.wait_for_timeout(380)
        talk('peek','Ch2.sides.hide.end','左の目だけ')
        land('xx','town','q_kittens')
        for i,phrase in enumerate(['屋根の雪が','空の樽','樽の中の コイシ','はしごの てっぺん']):
            talk('kit'+str(i),'Ch2.sides.kittens.on['+str([0,1,2,4][i])+'].txt',phrase,400)
        talk('paws','Ch2.sides.kittens.end','フィンの帳面',980)
    if wanted('props'):
        land('w1','lounge')
        p.evaluate("HV.world.get('frostpane').s.ice=0")
        p.wait_for_timeout(840)
        shot('frost-pane')
        land('o2c','tw1')
        p.evaluate("async()=>{HV.speed=4;await HV.winter.cue('basket');HV.speed=1}")
        p.wait_for_timeout(250)
        shot('basket')
        land('xx','town','q_snow')
        p.evaluate("Object.assign(HV.world.get('snowwork').s,{stone:1,hard:1,light:1})")
        p.wait_for_timeout(340)
        shot('statue')
        p.evaluate("()=>{const o=HV.world.get('snowwork');o.size=o.size0+1}")
        p.wait_for_timeout(550)
        shot('sculpture')
        land('xx','home','q_homework','q_homework2')
        p.evaluate("Object.assign(HV.world.get('taggedpot').s,{wet:0,ice:0})")
        shot('paper')
        land('xx','hill','q_korobi')
        shot('hill')
        talk('roll','Ch2.sides.korobi.on[0].txt','ころがりだした',1350)
        land('q1','tw2')
        shot('open-door')
        land('q1','court')
        shot('prints')
    if wanted('toast'):
        land('j3','town')
        report['notice']=p.evaluate("""async()=>{
          const H=HV,U=H.ui;
          const count=()=>H.$('#toast').querySelectorAll('.tst:not([hidden])').length;
          let during;
          await H.hold(()=>U.show(async()=>{
            U.say('nils','確認');U.toast('検証用','gold');
            const q=U.line('fin','happy','確認');
            await H.wait(380);during=[count(),H.$('#bubs').children.length];
            U._next();await q;
          }));
          await H.wait(240);return [during,count()];
        }""")
        assert args.before or report['notice']==[[0,0],1],report
        if not args.before:
            land('j6b','tw6')
            report['defer']=p.evaluate("""async()=>{
              const H=HV,U=H.ui;
              let sound=0;
              const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
              const read=()=>[...H.$('#toast').querySelectorAll('.tst:not([hidden])')].map(d=>d.textContent);
              const before=H.S.exp;
              H.gain(1,1);
              U.toast('戦果','gold victory');U.toast('成長','gold level',4600,()=>sound++);
              const results=[];
              for(const s of ['j6b','j7','j7b','x2','xx']){
                H.S.step=s;await frame();results.push(read());
              }
              H.$('#toast .winter-win').click();await frame();results.push(read());
              H.S.step='x2';await frame();results.push(read());
              H.S.step='xx';await frame();results.push(read());
              return [H.S.exp-before,sound,results];
            }""")
            assert report['defer']==[1,1,[[],[],[],[],['戦果'],['成長'],[],['成長']]],report

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    p=browser.new_page(viewport=dict(width=width,height=height),has_touch=width<1200)
    p.set_default_timeout(12000)
    p.on('pageerror',lambda e:errors.append(e.stack[:600]))
    p.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
    p.on('requestfailed',lambda r:errors.append(r.url))
    p.goto((root/'index.html').resolve().as_uri())
    p.evaluate("""async()=>{
      const H=HV;H.auto=true;H.autoPick=0;H.noSave=true;H.speed=32;H.opts.bgm=H.opts.se=0;
      await H.begin({...H.newState(),phase:'free',step:'zz',place:'class',f:{sel:1,tower7:1}});
      await document.fonts.ready;
    }""")
    try:
        checks()
    finally:
        report['errors']=errors[:5]
        print(report)
        (folder/('visual511'+('-'+args.only if args.only else '')+'.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
        browser.close()
    assert not errors
