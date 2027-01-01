"""第一章クリアの固定資料から名の塔の章末へ。専用Edgeで実際の本編を操作する。"""
import argparse
import json
import os
import sys
import time
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
import world512 as world
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'lab/visual-phase5-3-a2/tools'))
from room import local
OUT = Path(os.environ['TMPDIR'])
opts=argparse.ArgumentParser()
opts.add_argument('--url')
opts.add_argument('--size',default='1366x768')
opts.add_argument('--full', action='store_true')
opts.add_argument('--save',type=Path,help='第一章の実走で出力したクリア記録')
opts.add_argument('--from-step')
opts.add_argument('--stop')
opts.add_argument('--shots',action='store_true')
opts.add_argument('--recheck',action='store_true',help='九つの選択とランタンの各段階で保存から再開する')
opts.add_argument('--mail-sock',action='store_true',help='靴下の札を閉じた後、かごの代わりにヴェルで届ける')
opts.add_argument('--hands',choices=['peace','half','left'],help='石の手と大鏡の決着。省けば十語は peace、十五語は left')
args=opts.parse_args()
hands=args.hands or ('left' if args.full else 'peace')
a,b=map(int,args.size.split('x'))
errors=[]
replies=[]
expected_cues=['towerWindow','waveWindow','replyUp','replyDown','replyAgain','dormCall','waveWindow','dormJoy','welcomeLight']
def report(e):
    if str(e) not in errors:
        errors.append(str(e))
        print('ERROR',str(e),str(e.stack)[:420],flush=True)
def hit(s):
    n=p.locator(s).first
    n.wait_for(timeout=9000)
    if a<=1180: n.tap()
    else: n.click()
def shot(k):
    p.screenshot(path=OUT/(k+'.png'))
def ready():
    p.wait_for_function('HV.S.ch===2 && !HV.busy() && !HV.world.fighting')
def init():
    p.evaluate("HV.auto=1;HV.speed=80;HV.autoPick=0;HV.opts.fast=1")
    p.add_script_tag(path=ROOT/'tools/auto53battle.js')
    p.evaluate("""([hands,cues]) => {
      window.moves=[]; window.changed=[];
      window.replies=[];
      const cue=HV.winter.cue;
      HV.winter.cue=(key,...xs)=>{
        if(cues.includes(key))replies.push(key);
        return cue(key,...xs);
      };
      const prev=HV.ui.refresh;
      HV.ui.refresh=function(...a){if(HV.S.ch===2 && changed.at(-1)!==HV.S.step) changed.push(HV.S.step);return prev(...a)};
      window.watch=setInterval(()=>{
        if(HV.world.fighting){const a=auto53battle(hands);if(a)moves.push(a);}
      },75);
    }""",[hands,expected_cues])
def step():
    return p.evaluate("HV.S.step")
def cold():
    data=json.loads((ROOT/'tools/fixtures/saves/v021/main_free.json').read_text(encoding='utf8'))
    if args.save:
        data=json.loads(args.save.read_text(encoding='utf8'))
        assert len(data['words'])==(15 if args.full else 10) and data['step']=='zz'
    elif not args.full:
        data['words']=p.evaluate("Ch2.MUST")
        data['exp']=515
        data['bag']=['mebae','seifuku','hiuchi','kazakiri','inazuma','ring']
        data['eq']['robe']='seifuku'
        data['shade']={}
        data['white']={}
        data['rec']={}
        data['side']={}
    if args.from_step:
        data=json.loads((OUT/(args.from_step+'.json')).read_text(encoding='utf8'))
        p.evaluate("s=>{for(let k in s)localStorage[k]=s[k]}",data)
    else:
        p.evaluate("s=>localStorage.setItem(HV.SAVE_KEY,JSON.stringify(s))",data)
    p.reload()
    init()
    hit('[data-g=cont]')
    if not args.from_step:
        p.wait_for_function("HV.S.step==='zz' && !HV.busy()")
        assert p.evaluate('HV.flow.ready()')
        hit('#where');hit('[data-flow=review]');hit('[data-flow=advance]')
    ready()
def refresh():
    k=step()
    replies.extend(p.evaluate('window.replies'))
    p.reload()
    init()
    hit('[data-g=cont]');ready()
    assert step()==k
def select(id):
    p.evaluate("""k=>{HV.ui.clearSpell();const e=HV.world.get(k);if(!e)throw Error('いない '+k);HV.onStage(e)}""",id)
def act(id,key='talk'):
    select(id)
    hit('[data-a="'+key+'"]')
def go(id):
    if p.evaluate("HV.world.place")==id:return
    hit('[data-k=map]')
    if id.startswith('tw') or id=='landing':hit('[data-p=tower]')
    hit('[data-p="'+id+'"]')

def cast(who,fx,to=None,letter=None):
    p.evaluate("""([who,fx,to,letter])=>{
        HV.ui.clearSpell();const Q=HV.sp;
        Object.assign(Q,{who:typeof who==='string'?{id:who}:Array.isArray(who)?{sel:who}:who,fx:fx.split(' '),to,letter});
        HV.ui.refresh();HV.play.preview();
        if(letter){Q.letter=letter; Q.to=to;HV.ui.refresh()}
        const b=document.querySelector('#panel .cast');if(b.dataset.no) throw Error(b.dataset.no+JSON.stringify(HV.ui.spell()))
    }""",[who,fx,to,letter])
    hit('#panel .cast')
def named(id,word='ruf'):
    p.evaluate('HV.ui.clearSpell();HV.ui.refresh()')
    hit('.who [data-names=who]')
    hit('[data-tag="'+id+'"]')
    hit('.tile[data-w="'+word+'"]')
    hit('#panel .cast')

def confirm(k, *, advance=True, who=None):
    before=world.progress(p,k)
    take=(lambda:shot(k+'-choice')) if args.shots and not advance else None
    world.choose(p,k,a<=1180,advance=advance,who=who,shot=take)
    if not advance:
        ready()
        assert world.progress(p,k)==before,(k,before,world.progress(p,k))
        if args.recheck:
            refresh()
            assert world.progress(p,k)==before,(k,'再開',before,world.progress(p,k))
            print('再開確認',k,flush=True)

def choose(k,other=None):
    confirm(k,advance=False,who=other)
    confirm(k)

def group(id,lesson=False):
    p.evaluate('HV.ui.clearSpell();HV.ui.refresh()')
    hit('.who [data-names=who]')
    hit('[data-owner="'+id+'"]')
    assert p.evaluate('HV.ui.targets().length')==3
    hit('.tile[data-w=ruf]')
    if lesson:
        with world.manual(p):
            hit('#panel .cast')
            world.answer(p,False,a<=1180,(lambda:shot('w3c-first')) if args.shots else None)
    else:
        hit('#panel .cast')
    ready()
def copy(src,dst):
    cast(src,'mira',dst,'lumi')
    ready()

def lantern(k):
    # 物を直接押し、字を一枚ずつ置く。魔法の対象や灯りの状態は書き換えない。
    lamp='towerLamp' if k=='j7' else 'marketLamp'
    def state():
        return p.evaluate("""id=>{
          const e=HV.world.get(id);
          if(!e)throw Error('見つからない '+id+' '+HV.S.step);
          return [!!Ch2.lanternLit(e),!!e.s.up];
        }""",lamp)
    expected=[k!='w5',k in ('w5c','x1')]
    assert state()==expected,(k,lamp,state())
    if args.recheck:
        refresh()
        assert state()==expected,(k,'再開',state())
        print('再開確認',k,lamp,expected,flush=True)
    if k=='x1':
        return
    world.stage(p,lamp,a<=1180)
    assert p.evaluate('HV.ui.cardOf?.id')==lamp
    words={'w5':'lumi' if args.full else 'ig','w5c':'non ruf'}.get(k,'ruf')
    for word in words.split():
        hit('.tile[data-w="'+word+'"]')
    assert not p.locator('#panel .cast').get_attribute('data-no'),(k,words)
    hit('#panel .cast')

def play():
    for _ in range(70):
        k=step()
        room=p.evaluate('HV.world.place')
        print(round(time.time()-start,2),k,room,p.evaluate("[HV.S.words.length,HV.S.exp,HV.S.tags.length,HV.store.read().state?.step]"),flush=True)
        if args.stop==k:break
        assert p.evaluate("HV.store.read().state?.step===HV.S.step")
        assert not p.locator('#fade.on').count(), '操作復帰後の暗転 '+k
        (OUT/(k+'.json')).write_text(json.dumps(p.evaluate('Object.assign({},localStorage)')),encoding='utf8')
        if args.shots:
            p.locator('.victory').first.evaluate_all('a=>a.forEach(b=>b.click())')
            shot(k+'-'+room)
        if k=='xx':
            # 再読込だけで暗転が解消される不具合も検出する。先に実ボタンで開閉。
            hit('[data-k=map]')
            hit('#over.on .x')
            act('pupilB','sit');ready()
            refresh()
            assert p.evaluate('!!HV.records.parse(HV.records.file(true))')
            assert p.evaluate("HV.F('white_pupilB')&&HV.S.f.stars.length===3&&HV.S.f.answered&&HV.S.f.cleared")
            if not args.from_step:
                assert replies==expected_cues,replies
                print('ランタンの応答順',replies,flush=True)
                calm=p.evaluate("['yubikiri','kagami'].map(k=>!!HV.F('c_'+k))")
                assert calm==[hands!='left',hands=='peace'],calm
            act('pupilB','sit');ready()
            go('tw7');ready()
            assert p.evaluate("!!HV.world.get('watchChair')")
            go('tw1');ready()
            if p.evaluate("HV.world.ents.some(e=>e.s.hid)"):
                cast(['nil'],'non nil');ready()
                assert p.evaluate("Ch2.shadeDone(HV.winter.world()) && HV.S.bag.includes('seven')")
            go('lounge');ready()
            for key in ['word','mono','beast','rec','gear','log']:
                p.evaluate("key=>HV.book.open(key)",key)
                hit('#over.on .x')
            break
        target=p.evaluate("HV.story.cur().at||''")
        if target and target!=room:
            go(target)
        elif k=='w1': cast('frostpane','non ak' if args.full else 'ig')
        elif k=='w3':named('pupilA')
        elif k=='w3b':group('pupilA')
        elif k=='w3c':
            if not p.evaluate("HV.F('sorted')"):
                group('axel',lesson=True)
            assert step()==k and p.evaluate("!!HV.F('sorted')&&!HV.F('lessonDone')")
            if args.full:
                cast(['ak'],'non ak');ready()
                cast({'owner':'axel'}, 'vel',{'name':'axel'});ready()
                assert p.evaluate("Ch2.clothes(HV.winter.world(),'axel').every(e=>e.s.returned)")
            choose(k)
        elif k=='w4':
            if args.full:act('laundry','blanket');ready()
            named('pupilB');ready()
            for id in ['lotta','fin','nils'] if args.full else ['fin','lotta','nils']:act(id,'signature');ready()
            assert p.evaluate("HV.F('nilsBlank')&&!HV.S.tags.includes('nils')")
        elif k in ('w5','w5b','w5c','w5d','j7'):lantern(k)
        elif k=='o1c':choose(k)
        elif k=='o2':cast(['nil'],'non nil')
        elif k=='o2c':
            confirm(k,advance=False)
            if args.mail_sock:cast('lostsock','vel',{'name':'pupilB'})
            else:confirm(k)
        elif k=='o3b':cast('vialbread','vel',{'name':'pupilB'})
        elif k=='m1':
            assert p.evaluate('HV.knows("mira") && HV.S.sight.mira.length===3')
            # 習いたての一冊。字が定着したら、場面はそのまま星へ続く
            if p.evaluate("Ch2.pale(HV.winter.world())"):
                if args.full:cast('pale2','lumi');ready()
                assert not p.evaluate("HV.F('pale2')")
                copy('readLamp','pale2')
                assert p.evaluate("HV.F('pale2')") and step()==k
                shot('m1-book')
                refresh()
            if args.full:cast('star1','lumi');ready()
            else:copy('readLamp','star1')
            cast('featherPen','mira','star2','ruf');ready()
            choose(k,'star3')
        elif k=='q1':
            if args.full:
                cast('bell1','vel','bell2');ready()
                cast('bell3','vel','bell4')
            else:
                for n in range(1,5):
                    cast('bell'+str(n),'non ak' if n%2 else 'ak');ready()
        elif k=='q2':
            if args.full:cast(['non','ig'],'lumi')
            else:
                copy('everflame','house1')
                refresh()
                assert p.evaluate("!!HV.world.get('house1').s.light")
                copy('everflame',{'sel':['non','ig']})
        elif k=='q4':cast('oldmirror','non mira')
        elif k=='j2':
            if args.full:
                cast('roadSnow','ig');ready()
                cast('arrowFar','lumi');ready()
                assert p.evaluate("HV.F('passed2')&&!HV.F('passed1')")
                refresh()
                cast('arrowNear','lumi')
            else:
                copy('handLamp','arrowNear')
                go('court');ready();refresh();go('west');ready()
                copy('handLamp','arrowFar')
                assert p.evaluate("HV.F('passed1')&&HV.F('blocked')&&!HV.F('passed2')")
                cast('arrowFar','ruf')
        elif k=='j3':cast('giftStar','ruf')
        elif k=='j3b':
            go('tw5');ready()
            assert step()==k
            go('court');ready();choose(k,'lotta')
        elif k=='j4':
            assert p.evaluate("HV.laws.targets(HV.world.ents,{sel:['ami','nil']}).some(e=>e.id==='nils')")
            cast('nils' if args.full else ['ami','nil'],'non nil')
        elif k=='j5':cast(['nil'],'non nil')
        elif k=='j5b':choose(k)
        elif k=='j6b':cast({'name':'nils'},'mira','greatmirror','name')
        elif k=='y2':
            if args.full:act('yorn','spoon');ready()
            choose(k)
        elif k=='x1':
            lantern(k)
            choose(k)
        elif k=='x1b':
            # 閉じても、ほかの札でも、書かずに選び直せる
            choose(k);hit('#over.on .x');ready()
            assert step()==k and not p.evaluate("HV.F('wroteArm')")
            confirm(k);shot('x1b-tags');hit('#over.on [data-tag="lotta"]');ready()
            assert step()==k and not p.evaluate("HV.F('wroteArm')")
            if args.recheck:
                refresh()
                assert step()==k and not p.evaluate("HV.F('wroteArm')")
            confirm(k);hit('#over.on [data-tag="pupilB"]')
        elif k=='x2':named('pupilB','ami')
        else:raise AssertionError(k)
        ready()
        assert not errors,errors
        assert k!=step() or room!=p.evaluate('HV.world.place'),k
    else:raise AssertionError('進行停止')
with local() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    p=browser.new_page(viewport={'width':a,'height':b},has_touch=a<=1180)
    p.set_default_timeout(150000)
    p.on('pageerror',report)
    p.on('console',lambda m: print('console',m.text[:200]) if m.type=='error' else None)
    p.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    start=time.time()
    p.goto(args.url or urljoin(url,'../../'))
    print('読込',p.evaluate("document.querySelector('[name=version]').content"),round(time.time()-start,3),flush=True)
    try:
        cold()
        play()
        assert not errors,errors
        print('完了',step(),p.evaluate("[!!HV.S.f.answered,HV.S.exp,HV.S.words.length,HV.S.tags,HV.S.f.white_pupilB]"),flush=True)
    except Exception:
        print('停止',p.evaluate("[HV.S.step,HV.lock,HV.world.place,window.moves?.slice(-3),HV.ui.spell(),document.querySelector('#over.on')?.innerText.slice(0,110),document.querySelector('#log').innerText]"),errors,flush=True)
        shot('stop')
        raise
    finally:
        browser.close()
