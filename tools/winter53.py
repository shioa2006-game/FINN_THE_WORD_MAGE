# v0.5.x の旧第二章専用。v0.6.2 の手順は docs/phase5-8/BATTLE-TESTS.md を参照。
"""第一章クリアの固定資料から名の塔の章末へ。専用Edgeで実際の本編を操作する。"""
import argparse
import json
import os
import sys
import time
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'lab/visual-phase5-3-a2/tools'))
from room import local
OUT = Path(os.environ['TMPDIR'])
opts=argparse.ArgumentParser()
opts.add_argument('--url')
opts.add_argument('--size',default='1366x768')
opts.add_argument('--full', action='store_true')
opts.add_argument('--alt',action='store_true',help='冬至の灯り・断面・羅針盤の別解')
opts.add_argument('--from-step')
opts.add_argument('--stop')
opts.add_argument('--shots',action='store_true')
args=opts.parse_args()
a,b=map(int,args.size.split('x'))
errors=[]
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
    p.evaluate("""() => {
      window.moves=[]; window.changed=[];
      const prev=HV.ui.refresh;
      HV.ui.refresh=function(...a){if(HV.S.ch===2 && changed.at(-1)!==HV.S.step) changed.push(HV.S.step);return prev(...a)};
      window.watch=setInterval(()=>{
        if(HV.world.fighting){const a=auto53battle();if(a)moves.push(a);}
      },75);
    }""")
def step():
    return p.evaluate("HV.S.step")
def cold():
    data=json.loads((ROOT/'tools/fixtures/saves/v021/main_free.json').read_text(encoding='utf8'))
    if not args.full:
        data['words']=p.evaluate("Ch2.MUST")
        data['exp']=515
        data['bag']=['mebae','seifuku','hiuchi','kazakiri','inazuma','ring']
        data['eq']['robe']='seifuku'
        data['shade']={}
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
        hit('#where');hit('[data-flow=review]');hit('[data-flow=advance]')
    ready()
def refresh():
    k=step()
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
    if id=='tw5' and step()=='j1':hit('[data-ascent]')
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
def distant(id,word):
    if not p.locator('.winterAtlas').count():hit('[data-k=map]')
    hit('[data-p="'+id+'"]');ready()
    for w in word.split():hit('.tile[data-w="'+w+'"]')
    hit('#panel .cast')
def play():
    for _ in range(90):
        k=step()
        room=p.evaluate('HV.world.place')
        print(round(time.time()-start,2),k,room,p.evaluate("[HV.S.words.length,HV.S.exp,HV.S.tags.length,HV.store.read().state?.step]"),flush=True)
        if args.stop==k:break
        (OUT/(k+'.json')).write_text(json.dumps(p.evaluate('Object.assign({},localStorage)')),encoding='utf8')
        if args.shots:shot(k+'-'+room)
        if k=='xx':
            refresh()
            go('tw1');ready()
            if p.evaluate("HV.world.ents.some(e=>e.s.hid)"):
                cast(['nil'],'non nil');ready()
                assert p.evaluate("Ch2.shadeDone(HV.winter.world()) && HV.S.bag.includes('seven')")
            cast('granstone','ruf');ready()
            go('lounge');ready()
            for key in ['word','mono','beast','rec','gear','log']:
                p.evaluate("key=>HV.book.open(key)",key)
                hit('#over.on .x')
            break
        target=p.evaluate("HV.story.cur().at||''")
        if target and target!=room:
            if target=='home' and room!='village':go('village')
            else:go(target)
        elif k=='w1': select('snowdoor');hit('.tile[data-w=ig]');hit('#panel .cast')
        elif k=='w3':cast(['sil'],'ruf')
        elif k=='w3b':named('johanna')
        elif k=='w4':named('pupilB')
        elif k=='w4b':
            go('court');ready();act('pupilA');ready();act('pupilC')
        elif k=='w4c':act('morten')
        elif k=='o1':
            for n in ['fin','lotta']:
                act('towerdoor','door');hit('[data-offer='+n+']');ready()
        elif k=='o1b':
            p.evaluate('HV.autoPick=1');act('towerdoor','door');ready();p.evaluate('HV.autoPick=0')
        elif k=='o2':cast(['nil'],'non nil')
        elif k=='o2c':cast('lostsock','vel',{'name':'pupilB'})
        elif k=='o3':cast('vialbread','vel',{'name':'morten'})
        elif k=='o4':go('court')
        elif k=='m1':act('pupilB')
        elif k=='m1b':
            go('hall');ready();hit('#where');hit('[data-basket]');hit('[data-clue=lostcrown]');ready();act('odile')
        elif k=='q1':
            for i in range(1,5):
                cast('bell'+str(i),'non ak' if i%2 else 'ak');ready()
                if i==2:refresh()
        elif k=='q2':cast('house1','ig')
        elif k=='q2b':
            select('basin');hit('[data-a=read]');hit('[data-i="0"]')
        elif k=='q2c':cast('everflame','mira','house1','lumi')
        elif k=='q2d':
            refresh()
            cast('everflame','mira',{'sel':['non','ig']},'lumi')
        elif k=='q4':cast('oldmirror','non mira')
        elif k=='j1':act('halfpaper','paper')
        elif k=='j2':distant('town','lumi' if args.alt and args.full else 'ig')
        elif k=='j3':act('maren');ready();act('yorn')
        elif k=='j3b':act('feastseat','seat')
        elif k=='j5':
            if args.alt:distant('gap','non nil')
            else:named('room','ig')
        elif k=='j5b':act('guestbook','paper')
        elif k=='j6b':cast({'name':'nils'},'mira','greatmirror','name')
        elif k=='j7':act('kagebito')
        elif k=='j7b':select('lampwindow')
        elif k=='y1':distant('compass','non nil' if args.alt else 'vel')
        elif k=='y1b':cast('wintercart','vel','icehole')
        elif k=='y2':select('taggedpot')
        elif k=='y2b':select('wallclock')
        elif k=='y2c':act('yorn','show');hit('[data-show=lostspoon]')
        elif k=='y2d':act('einar')
        elif k=='x1':go('lounge');ready();act('bed','bed')
        elif k=='x2':
            hit('[data-tag=pupilB]');hit('.tile[data-w=ruf]');hit('#panel .cast');ready();named('pupilB','ami')
        else:raise AssertionError(k)
        # 地図または名札帳が台本から開いた時だけ、選択が終わるまで演出を保留する
        p.wait_for_function("""()=>(!HV.busy()&&!HV.world.fighting)||(['j2','y1','x2'].includes(HV.S.step)&&document.querySelector('#over.on [data-p],#over.on [data-tag]'))""")
        assert not errors,errors
        assert k!=step() or room!=p.evaluate('HV.world.place'),k
    else:raise AssertionError('進行停止')
with local() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    p=browser.new_page(viewport={'width':a,'height':b},has_touch=a<=1180)
    p.set_default_timeout(120000)
    p.on('pageerror',report)
    p.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    start=time.time()
    p.goto(args.url or urljoin(url,'../../'))
    print('読込',p.evaluate("document.querySelector('[name=version]').content"),round(time.time()-start,3),flush=True)
    try:
        cold()
        play()
        assert not errors,errors
        print('完了',step(),p.evaluate("HV.S.f"),flush=True)
    except Exception:
        print('停止',p.evaluate("[HV.S.step,HV.lock,HV.world.place,window.moves?.slice(-3),HV.ui.spell(),document.querySelector('#over.on')?.innerText.slice(0,110),document.querySelector('#log').innerText]"),errors,flush=True)
        shot('stop')
        raise
    finally:
        browser.close()
