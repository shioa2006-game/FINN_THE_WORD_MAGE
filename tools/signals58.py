"""実走記録から点呼・三層・西口・七層を再現し、旧版は同じ操作で差を記録する。"""
import argparse
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
import world512 as world

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root/'lab/visual-phase5-3-a2/tools'))
from room import local

args = argparse.ArgumentParser()
args.add_argument('records', type=Path, help='winter56.py の出力先')
args.add_argument('--before', action='store_true')
args.add_argument('--url', default='/')
args.add_argument('--size', default='1363x936')
args.add_argument('--only', nargs='+', choices=['tower','west','bell','roll','sleeve'])
args.add_argument('--video', action='store_true')
opts = args.parse_args()
out = Path(os.environ['TMPDIR'])
width, height = map(int, opts.size.split('x'))
touch = width <= 1180
old = opts.before
errors = []


def log(*items):
    print(*items, flush=True)


def run(code, a=None):
    return p.evaluate("""async a=>{
        const H=HV, B=H.winter, C=Ch2, w=B.world(), G=H.stage, U=H.ui, W=H.world, g=W.get;
        const cast=async(who,fx,to,letter)=>{
          if(typeof who==='string')who={id:who};
          const sp={who,fx:fx.split(' '),to:typeof to==='string'?{id:to}:to,letter};
          const T=H.winterMagic.remote(who)?H.winterMagic.targets(who):H.laws.targets(w.ents,who);
          if(!T.length)throw Error('該当なし '+JSON.stringify(sp));
          await B.cast(sp,T,H.lang.read(sp.fx).list);
        };
    """ + code + '}', a)


def start(step, reload=False):
    if not reload:
        data = json.loads((opts.records/(step+'.json')).read_text(encoding='utf8'))
        p.evaluate('rows=>{HV.store.close?.();localStorage.clear();Object.assign(localStorage,rows)}',data)
    p.reload()
    run("""H.auto=1;H.speed=80;H.autoPick=0;H.opts.fast=1;H.opts.bgm=H.opts.se=0;
           const r=H.store.title(), s=r.now||r; await H.begin(s.state,s);
           window.seen58=[];
           for(const [obj,name] of [[U,'line'],[U,'say'],[U,'log'],[H.fx,'ev'],[H.audio,'se']]){
             const fn=obj[name];obj[name]=function(...xs){
               seen58.push([name,...xs.map(x=>typeof x==='string'?x:x?.id||null)]);
               return fn.apply(this,xs);
             };
           }""")
    idle()
    assert run("return w.step")==step
    assert not errors, errors[:3]


def idle():
    p.wait_for_function('!HV.busy()&&!HV.world.fighting', timeout=15000)


def shot(name):
    p.screenshot(path=out/(name+'.jpg'), type='jpeg', quality=88)


def tap(sel):
    el=p.locator(sel).first
    if touch:
        el.tap(timeout=4500)
    else:
        el.click(timeout=4500)


def tower():
    if old:
        start('j7')
        shot('tower-before')
        return
    start('w5')
    # 同じ場面に戻っても高さをリセットせず、押せる状態を保つ。画面サイズ別にも確認できる。
    def verify(step, lamp, light, up):
        actual=run("""const e=g(a); if(!e) throw Error('対象なし '+a);
            const b=G.box(e), q=G.screen(b.x,b.y-b.h/2);
            return [w.step,C.lanternLit(e),!!e.s.up,q.x>=0&&q.x<G.view.w&&q.y>0&&q.y<G.view.h-G.ph];""",lamp)
        assert actual==[step,light,up,True],(lamp,actual)
    def spell(lamp, words):
        world.stage(p,lamp,touch)
        assert run('return U.cardOf?.id')==lamp
        for word in words.split():
            tap('.tile[data-w='+word+']')
        assert not p.locator('#panel .cast').get_attribute('data-no'), (lamp,words)
        tap('#panel .cast')
        idle()
    verify('w5','marketLamp',False,False)
    shot('market-dark')
    spell('marketLamp','ruf')
    verify('w5','marketLamp',False,True)
    start('w5',reload=True)
    verify('w5','marketLamp',False,True)
    run("""if(!C.openNow(w,'class'))throw Error('教室に行けない');
        await H.play.enter('class'); await H.play.enter('lounge');""")
    verify('w5','marketLamp',False,True)
    spell('marketLamp','ig')
    verify('w5c','marketLamp',True,True)
    shot('market-up')
    spell('marketLamp','non ig')
    start('w5c',reload=True)
    verify('w5c','marketLamp',False,True)
    spell('marketLamp','ig non ruf')
    verify('w5d','marketLamp',True,False)
    shot('market-down')
    start('j7')
    verify('j7','towerLamp',True,False)
    shot('tower-call')
    for words in ('non ig','ak','nil'):
        spell('lampwindow',words)
    spell('towerLamp','non ig')
    spell('towerLamp','ruf')
    assert run("return C.lanternLit(g('lampwindow')) && !w.F('answered')")
    verify('j7','towerLamp',False,True)
    start('j7',reload=True)
    verify('j7','towerLamp',False,True)
    assert run("return C.lanternLit(g('lampwindow'))")
    shot('tower-guide')
    spell('towerLamp','ig')
    assert run("return w.step==='y2'&&!!w.F('answered')")
    start('xx')
    run("await H.play.enter('tw7')")
    assert run("return !!g('watchChair') && !!g('towerLamp') && C.lanternLit(g('lampwindow'))")
    spell('lampwindow','non lumi' if run("return H.S.words.includes('lumi')") else 'non ig')
    assert run("return C.lanternLit(g('lampwindow')) && !g('lampwindow').s.up")
    run("await H.play.enter('lounge')")
    assert run("return w.step==='xx' && !!g('marketLamp') && !!w.F('answered')")
    run("await H.play.enter('tw7')")
    assert run("return w.step==='xx' && C.lanternLit(g('lampwindow')) && !!w.F('cleared')")
    shot('tower-revisit')
    log('談話室と塔の窓、暗いままの浮上・途中保存・再訪・再点火・道の灯りの保護 OK')


def bell():
    start('q1')
    def click_bell(n,x=0,y=.49):
        xy=run("""const b=G.box(w.g('bell'+a[0]));return G.screen(b.x+b.w*a[1],b.y-b.h*a[2])""",[n,x,y])
        (p.touchscreen.tap if touch else p.mouse.click)(xy['x'],xy['y'])
    def chosen():
        return run("return [H.sp.who?.id,H.$('#panel .who').innerText,U.targets().map(e=>e.id)]")
    def select(n):
        run("U.closeCard();U.clearSpell();U.refresh()")
        click_bell(n)
        assert chosen()[0]=='bell'+str(n),chosen()
    for x,y in [(0,.49),(.39,.25)]:
        select(2)
        click_bell(3,x,y)
        log('盤面 二→三',x,chosen())
        assert chosen()[0]=='bell3'
    run("U.closeCard()")
    shot('bell3')
    tap('[data-s=pick]')
    tap('button[data-pick]:has-text("二の鐘")')
    assert chosen()[0]=='bell2'
    run("U.closeCard()")
    tap('[data-s=pick]')
    tap('button[data-pick]:has-text("三の鐘")')
    assert chosen()[0]=='bell3'
    # 二への呪文を確定した後、鳴っている間に次の三を選ぶ。
    for x,y in [(0,.49),(.39,.25)]:
        if x:
            start('q1')
        select(2)
        run("""U.closeCard();H.speed=1;H.opts.fast=0;window.pending58=cast('bell2','ak')""")
        p.wait_for_function('HV.world.get("bell2").s.ring===1',timeout=5000)
        click_bell(3,x,y)
        run("await pending58;H.speed=80;H.opts.fast=1")
        idle()
        log('二が鳴る間の切替',x,chosen())
        if not old:
            assert chosen()[0]=='bell3' and '三の鐘' in chosen()[1] and chosen()[2]==['bell3']
    shot('bell-next')
    if old:
        select(3)
    run("U.closeCard()")
    tap('.tile[data-w=non]')
    tap('.tile[data-w=ak]')
    tap('#panel .cast')
    idle()
    assert run("return w.s('bell2').level===1 && w.s('bell3').level===2")
    lines=run("""seen58.length=0;await cast('bell2','nil');return seen58.filter(x=>x[0]==='line')""")
    log('隠した後',lines)
    if not old:
        assert '影だけ' in str(lines)
    assert run("""seen58.length=0;await cast('bell2','non nil');
        return !w.s('bell2').hid && seen58.some(x=>String(x).includes('耳で'))""")
    p.add_script_tag(path=root/'tools/auto53battle.js')
    run("window.watch58=setInterval(()=>{if(W.fighting)auto53battle()},75)")
    assert run("""await cast('bell1','non ak');
                await Promise.race([cast('bell4','ak'),new Promise((r,f)=>setTimeout(()=>f(Error('鐘の後の戦闘待ち')),30000))]);
                clearInterval(watch58);return w.step==='q2'""")


def west():
    start('j2')
    def wick():
        return run("""const q=w.g('westPole');return [q.s.wet,q.s.fire,B.examine(q,H.play.info(q)).text]""")
    log('ぬれた芯',wick())
    shot('west-wet')
    for i in [1,2]:
        run("await cast('westPole','ig')")
        log('イグ',i,wick())
        shot('west-'+str(i))
        if not old:
            assert wick()[:2]==[0,i-1]
        if i==1:
            start('j2',reload=True)
    light="k=>cast(k,'lumi')" if run("return H.S.words.includes('lumi')") else "k=>cast('handLamp','mira',k,'lumi')"
    log('矢印の点灯',light)
    run("await ("+light+")('arrowFar');U.clearSpell();U.closeCard();U.refresh()")
    assert run("return !w.F('passed2')&&w.F('blocked')")
    shot('arrow-lit')
    run("H.speed=a?1:.28;H.opts.fast=0;window.pending58=cast('arrowFar','ig')",old)
    if not old:
        p.wait_for_function("HV.world.get('arrowFar').replacing!=null",timeout=14000)
        for ms,stage in [(120,'drip'),(412,'gap'),(734,'mount')]:
            p.wait_for_function("ms=>performance.now()-HV.world.get('arrowFar').replacing>ms",arg=ms/.28,timeout=5200)
            shot('arrow-'+stage)
    run("await pending58;H.speed=80;H.opts.fast=1")
    shot('arrow-spare')
    log('予備',run("return [w.s('arrowFar').spare,w.s('arrowFar').ice,w.s('arrowFar').light]"))
    if not old:
        start('j2',reload=True)
        assert run("return w.s('arrowFar').spare && w.s('arrowFar').ice && !w.s('arrowFar').light")
        assert run("""await cast('handLamp','mira','arrowFar','lumi');
        H.speed=1;H.opts.fast=0;
        await cast('arrowFar','ig');H.speed=80;H.opts.fast=1;return w.s('arrowFar').ice&&!w.s('arrowFar').light""")
        assert run("const light="+light+""";await light('arrowNear');await light('arrowFar');
            return w.F('passed1')&&!w.F('passed2')""")
        assert run("await cast('arrowFar','ruf');return w.F('passed2')&&w.step==='j3'")
        start('j2')
        assert run("""await cast('arrowFar','ig');await cast('roadSnow','ig');
            await cast('handLamp','mira','arrowFar','lumi');
            await cast('handLamp','mira','arrowNear','lumi');
            return w.F('passed1')&&w.F('passed2')&&w.step==='j3'""")
        log('予備再交換・浮遊・除雪・二台通過 OK')


def sleeve():
    for step in ['w4','j4']:
        start(step)
        assert run("return !!w.g('nils')")
        run("""const e=w.g('nils');e.s.hid=0;G.snap();U.closeCard();""")
        shot('nils-'+step)
        if not old:
            run("H.speed=1;H.opts.fast=0;await B.cue('sleeve')")
            p.wait_for_timeout(740)
            shot('nils-'+step+'-wrist')
            run("await B.cue('sleeveEnd')")
            assert run("return !w.g('nils').winterPose")
            assert not errors,errors[:3]
    log('空欄の袖と署名前の手首 OK')


def roll():
    for step in ['x2','xx']:
        start(step)
        tap('[data-k=map]')
        opened=bool(p.locator('#over.on .mapw').count())
        if opened:
            tap('#over.on .x')
        log('地図',step,opened)
        if not old:
            assert opened==(step=='xx')
        msg=run("""seen58.length=0;await cast('pupilB','ami');return seen58.slice(-7)""")
        log('直接アミ',msg)
        shot('roll-'+step)
        if old:
            continue
        assert all(x[0]!='ev' and x[1]!='ng' for x in msg)
        assert ('一枚目' if step=='x2' else '静かに') in str(msg)
        assert run("""const saved=JSON.stringify(w.s('pupilB'));
             await cast({ids:['fin','pupilB']},'ruf');
             return w.s('fin').up && JSON.stringify(w.s('pupilB'))===saved && w.step===a""",step)
        start(step,reload=True)
        if step=='x2':
            assert run("""await cast({name:'pupilB'},'ami');
               return w.F('white_pupilB')&&w.step==='xx'&&seen58.filter(x=>String(x).includes('白くなった札')).length===1""")
            start('xx',reload=True)
            assert run("return !seen58.some(x=>String(x).includes('白くなった札'))")
        else:
            tap('[data-k=map]')
            tap('[data-p=court]')
            idle()
            assert run("return w.place==='court'")
    log('点呼・午後・再開 完了')


with local() as base, sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    p=browser.new_page(viewport={'width':width,'height':height},has_touch=touch,
                       record_video_dir=out if opts.video else None,
                       record_video_size={'width':width,'height':height} if opts.video else None)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.on('requestfailed',lambda r:errors.append(r.url))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.goto(urljoin(base,opts.url))
    try:
        assert p.locator('meta[name=version]').get_attribute('content')==('0.6.1' if old else '0.8.5')
        for case in opts.only or ['tower','bell','west','roll','sleeve']:
            globals()[case]()
        assert not errors, errors[:4]
        log('完了',opts.size,'エラーなし')
    except Exception:
        log('停止',errors[:4],run("return [w.step,w.place,H.lock,H.sp.who]"))
        shot('error')
        raise
    finally:
        p.context.close()
        browser.close()
