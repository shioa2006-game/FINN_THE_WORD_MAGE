"""実走記録から点呼・三層・西口・七層を再現し、旧版は同じ操作で差を記録する。"""
import argparse
import io
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin
from PIL import Image
from playwright.sync_api import sync_playwright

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


def start(step, reload=False, signal=None):
    if not reload:
        data = json.loads((opts.records/(step+'.json')).read_text(encoding='utf8'))
        key = next(k for k in ('opw.beyond9.finn.ch2','opw.beyond9.finn.a.now') if k in data)
        if signal:
            s = json.loads(data[key])
            s['f']['signal'] = signal
            data[key] = json.dumps(s)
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
    start('j7',signal=6)
    # 固定カメラ。左右の床に対する独立の期待値を使う。HUD と光源の間を採る。
    pts=run("""G.snap();U.closeCard();H.$('#toast').replaceChildren();
        return [649,824,999].map(x=>[G.screen(x,603),G.screen(x+43,603),G.screen(x,613),G.screen(x-23,602)])""")
    def project(n, label, shadow=0):
        run("""for(const [i,k] of C.lamps.entries()){
                 const s=w.s(k);s.light=+(!!(a[0]&(1<<i)));s.fire=s.hid=0;
               }
               B.art.shadow=a[1]?{x:a[1]}:null;G.draw(0)""", [n,shadow])
        img=Image.open(io.BytesIO(p.screenshot())).convert('RGB')
        shot(label)
        def lit(pos):
            x,y=map(round,[pos['x'],pos['y']])
            return sum(1 for r,g,b in img.crop((x-1,y-1,x+2,y+2)).getdata()
                       if r>227 and g>194)>4
        return [''.join('1' if lit(q) else '0' for q in spots) for spots in pts]
    floor=[project(n,'floor-'+str(n)) for n in range(8)]
    shadow=[project(7,'shadow-'+str(i),x) for i,x in enumerate([649,824,999])]
    log('七層・床 左星/中央月/右丸',floor,'遮り',shadow)
    if not old:
        for n,row in enumerate(floor):
            assert [v!='0000' for v in row]==[bool(n&bit) for bit in (4,2,1)],(n,row)
        assert floor[4][0][1]=='0' and floor[1][2][1]=='1', '星の両脇と丸の幅'
        for i,row in enumerate(shadow):
            assert [v=='0000' for v in row]==[i==j for j in range(3)]
    # 発光させる命令と、床の固定状態での比較は分ける。
    counts=run("""B.art.shadow=null;const ns=[];
      for(const word of ['ig','lumi','ruf']){
        let correct=0;
        for(let n=1;n<8;n++){
          B.set('signal',n);
          for(let mask=0;mask<8;mask++){
            for(const [i,id] of C.lamps.entries())C.cast(H,w,{who:{id},fx:mask&(1<<i)?word:'non '+word});
            if(C.lights(w)===mask && !!C.part('j7').test(w)===(n===mask))correct++;
          }
        }
        ns.push(correct);
      }
      return ns;""")
    log('合図 7通り×8状態 イグ・ルミ・ルフ',counts)
    if not old:
        assert counts==[56,56,56]
    start('j7',signal=6)
    line=run("""await cast('lampRound','non ig');return seen58.filter(x=>x[0]==='line')""")
    log('全消灯の返答',line)
    if not old:
        assert '暗い' in str(line)
    run("await cast('lampStar','ig')")
    shot('star-ig')
    start('j7',reload=True)
    if not old:
        assert run("return C.lights(w)===4 && !!w.s('lampStar').fire")
        run("await cast('lampRound','ig');await cast('lampMoon','ig')")
        assert run("return w.step==='j7' && C.lights(w)===7")
        run("""const line=U.line;U.line=async function(...xs){
            if(xs.some(x=>String(x).includes('両手を振った'))){
                await new Promise(ok=>{window.resume58=ok});
            }
            return line.apply(this,xs);
        };window.solution58=cast('lampRound','non ig')""")
        p.wait_for_function("!!window.resume58",timeout=7000)
        assert run("return C.lights(w)===6 && w.F('answered')")
        shot('answered')
        run('resume58();await solution58')
        assert run("return w.F('answered')&&w.step==='y2'")
        # 各印の直後。ロッタの返事だけでなく寮のオーケの手まで進める。
        for mask in range(1,8):
            start('j7',signal=mask)
            assert run("""await cast({ids:C.lamps.filter((k,i)=>a&(1<<i))},'ig');
               return w.F('answered')&&w.step==='y2' && seen58.some(x=>String(x).includes('両手を振った'))""", mask)
        start('j7',signal=6)
        assert run("""await cast('lampStar',H.S.words.includes('lumi')?'lumi':'ig');await cast('lampStar','mira','lampRound','lumi');
            return C.lights(w)===5""")
        assert run("await cast('lampRound','non mira');return C.lights(w)===4")
        assert run("await cast('lampMoon',H.S.words.includes('lumi')?'lumi':'ruf');return !!w.F('answered')")
        log('既存記録・余分な光の消灯・7通りの返事・ミラとノン ミラ OK')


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
               return w.F('white_pupilB')&&w.step==='xx'&&seen58.filter(x=>String(x).includes('握りしめた')).length===1""")
            start('xx',reload=True)
            assert run("return !seen58.some(x=>String(x).includes('握りしめた'))")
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
        assert p.locator('meta[name=version]').get_attribute('content')==('0.6.1' if old else '0.7.0')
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
