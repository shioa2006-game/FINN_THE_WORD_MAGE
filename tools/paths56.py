"""winter56.py の通し試験が残した実走記録を分岐させ、名ざし・窓・写しの誤答と再開を確認。"""
import json
import sys
import world512 as world
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
records = Path(sys.argv[1])
out = Path(os.environ['TMPDIR'])
errors = []


def start(step, /, **changes):
    data = json.loads((records / (step + '.json')).read_text(encoding='utf8'))
    p.evaluate("""([data,x])=>{
      const pre='opw.beyond9.finn.', a=pre+(data[pre+'ch2']?'ch2':'a.now'), s=JSON.parse(data[a]);
      Object.assign(s.f,x.flags||{});
      if(x.step)Object.assign(s,{step:x.step,place:x.place,phase:Ch2.part(x.step).ph});
      data[a]=JSON.stringify(s);
      HV.store.close?.();localStorage.clear();Object.assign(localStorage,data);
    }""", [data,changes])
    p.reload()
    p.evaluate("""async()=>{
      const H=HV, B=H.winter, S=H.store, C=Ch2;
      H.auto=1;H.autoPick=0;H.speed=100;H.opts.fast=1;
      const r=S.title().now;
      await H.begin(r.state,r);
      window.w=B.world();
      window.cast=async(id,fx,to,letter)=>{
        const who=typeof id==='string'?{id}:id, sp={who,fx:fx.split(' '),to:typeof to==='string'?{id:to}:to,letter};
        const T=H.winterMagic.remote(who)?H.winterMagic.targets(who):H.laws.targets(w.ents,who);
        if(!T.length)throw Error('該当なし '+JSON.stringify(sp));
        await B.cast(sp,T,H.lang.read(sp.fx).list);
      };
      window.ok=(x,m)=>{if(!x)throw Error(w.step+' '+m);};
    }""")
    assert p.evaluate("HV.S.step") == changes.get('step',step)


def check(code):
    p.evaluate('async()=>{const H=HV,C=Ch2,B=H.winter,S=H.store;'+code+'}')
    assert not errors,errors


def tap(sel):
    p.locator(sel).first.tap(timeout=10000)


def touch(k):
    q=p.evaluate("""k=>{
      const G=HV.stage;G.snap();G.draw(0);
      const e=HV.world.get(k),b=G.box(e);
      for(const i of [0,2,-2,4,-4])for(const j of [5,7,3,9,1]){
        const x=b.x+b.w*i/10,y=b.y-b.h*j/10,pt=G.screen(x,y);
        if(pt.y>66&&pt.y<G.view.h-G.ph&&G.pick(x,y,14)===e)return [pt.x,pt.y];
      }
      throw Error('選べない '+k);
    }""",k)
    p.touchscreen.tap(*q)


def tower_map():
    start('m1')
    assert p.evaluate("HV.F('towermap')")
    tap('[data-k=map]')
    for _ in range(2):
        tap('[data-p=tower]')
        assert p.locator('[data-p=tw1]').is_visible()
        assert p.locator('[data-p=tw2]').is_visible()
        tap('[data-mode=region]')
    print('二層の後、地図から名の塔の断面図を再閲覧 OK')


def screen():
    start('m1')
    touch('readLamp')
    tap('.tile[data-w=mira]')
    if p.locator('[data-letter=lumi]').count():tap('[data-letter=lumi]')
    touch('star1')
    tap('#panel .cast')
    p.wait_for_function("HV.F('starLit')&&!HV.busy()",timeout=9000)
    start('q2')
    touch('everflame')
    tap('.tile[data-w=mira]')
    tap('[data-letter=lumi]')
    tap('[data-condition]')
    tap('[data-cond=non]')
    tap('[data-cond=ig]')
    tap('[data-accept]')
    check("""ok(H.winterMagic.destinations().filter(e=>e.d.house).length===9,'九軒');""")
    p.screenshot(path=out/'nine.png')
    start('j6b')
    tap('[data-names=who]')
    tap('[data-tag=nils]')
    tap('.tile[data-w=mira]')
    tap('[data-letter=name]')
    touch('greatmirror')
    p.screenshot(path=out/'mirror.png')
    tap('#panel .cast')
    p.wait_for_function("HV.S.step==='j7'&&!HV.busy()",timeout=16000)
    start('j4')
    check("""const ids=w.ents.filter(e=>H.laws.has(e,'ami')).map(e=>e.id);
      ok(['fin','lotta','nils'].every(k=>ids.includes(k)),'仲間');
      ok(H.laws.targets(w.ents,{sel:['ami','nil']}).some(e=>e.id==='nils'),'足跡');
      await cast('nils','non nil');
      ok(C.letters(H,w.g('nils'),1).includes('nil'),'胸の札');""")
    print('画面タップで星、条件指定、ニルスの名を鏡へ。三人のアミと胸のニルも確認',flush=True)


def choices():
    # 達成時の問いで即終了しても、授業の報酬は一度。選び直す経路は通し試験で扱う。
    start('w3c')
    tap('[data-names=who]')
    tap('[data-owner=axel]')
    tap('.tile[data-w=ruf]')
    with world.manual(p):
        tap('#panel .cast')
        world.answer(p,True,True)
    p.wait_for_function('!HV.busy()')
    check("""ok(w.step==='w4' && w.F('lessonDone') && w.F('tagbook') && S.title().now.state.step==='w4','即時終了');""")
    start('o1c')
    # 表示済みの通知を調査中だけ隠し、閉じたら同じ一件を再表示する。
    p.evaluate("HV.ui.toast('表示の検査','test-notice',3500)")
    notice=p.locator('#toast .test-notice')
    notice.wait_for(state='visible',timeout=12000)
    world.card(p,'towerdoor','doorOpen',True)
    assert not notice.is_visible()
    tap('#card [data-a=x]')
    notice.wait_for(state='visible',timeout=3000)
    assert notice.count()==1 and p.evaluate("w.step==='o1c'&&!w.F('doorOpen')")
    start('y2')
    for who in ['greta','yorn','einar','tilda']:
        world.choose(p,'y2',True,advance=False,who=who)
        p.wait_for_function('!HV.busy()')
        assert p.evaluate("id=>w.step==='y2'&&!w.F('leaveHome')&&w.n('t_'+id)>0",who)
    check("""ok(w.F('q_homework') && !w.F('q_homework2'),'ティルダの依頼');""")
    world.choose(p,'y2',True,advance=True,who='greta')
    p.wait_for_function('!HV.busy()')
    assert p.evaluate("w.step==='x1' && !!w.F('leaveHome')")
    print('調査中の知らせの保留と復帰、家族4人の会話、ティルダの依頼、母との帰校 OK',flush=True)
    # 複数選択や魔法で姿を隠した状態を持ち越しても、しるべから元の操作に戻れる。
    start('x1')
    if p.evaluate('Ch2.night(w)'):
        tap(world.card(p,'fireplace','rest',True))
        p.wait_for_function('!HV.busy()')
    tap('[data-k=multi]')
    check("""ok(H.ui.multi && H.story.hints()[0].includes('調べる'),'複数の案内');""")
    tap('[data-k=multi]')
    check("""await cast('pupilB','nil');ok(w.s('pupilB').hid,'隠れた');""")
    world.choose(p,'x1',True,advance=True)
    p.wait_for_function('!HV.busy()')
    check("""ok(w.step==='x1b' && w.s('pupilB').hid && H.story.hints()[0].includes('ノン・ニル'),'影からの復帰');
      await cast('pupilB','non nil');ok(!w.s('pupilB').hid,'姿が戻る');""")
    world.choose(p,'x1b',True,advance=True)
    tap('#over.on [data-tag="pupilB"]')
    p.wait_for_function('!HV.busy()')
    assert p.evaluate("w.step==='x2' && !!w.F('wroteArm')")
    print('授業で即終了、複数選択の案内、前夜に隠れたオーケを戻して代筆 OK',flush=True)


def paths():
    start('w3c')
    tap('[data-names=who]')
    tap('[data-owner=axel]')
    tap('.tile[data-w=vel]')
    tap('[data-names=to]')
    tap('[data-tag=lotta]')
    tap('#panel .cast')
    p.wait_for_function('!HV.busy()')
    check("""const clothes=C.clothes(w,'axel');
      ok(clothes.length===3 && !clothes.some(e=>e.s.returned),'誤配');
      await cast({owner:'axel'},'non ak');
      await cast({owner:'axel'},'ig');
      ok(!clothes.some(e=>e.s.fire),'先生の消火');
      await cast({owner:'lotta'},'vel',{name:'lotta'});
      ok(!w.F('lessonDone') && w.g('morten').mark==='!' && w.F('sorted') && C.clothes(w,'lotta').every(e=>e.s.returned && e.x===e.d.dest[0]),'配達');""")
    p.screenshot(path=out/'delivery.png')
    p.evaluate('HV.ui.clearSpell();HV.ui.refresh()')
    tap('.tile[data-w=ruf]')
    world.stage(p,'morten',True)
    check("""ok(!H.busy() && H.ui.targets().some(e=>e.id==='morten'),'！があっても魔法の指定を優先');""")
    start('w4')
    check("""await cast('laundry','ruf');
      ok(w.F('found')&&!w.F('okeReply')&&w.g('pupilB')&&!C.lesson(w),'毛布に魔法');
      await cast({name:'pupilB'},'ak');
      ok(w.step==='w4'&&w.F('okeReply')&&H.S.tags.join()==='pupilB','一枚目');
      ok(['fin','lotta'].every(id=>w.g(id).mark==='!')&&w.g('nils').mark!=='!','ふたりの番');""")
    # 「！」の人も、魔法を選んでいる途中は相手の指定を優先する
    p.evaluate('HV.ui.clearSpell();HV.ui.refresh()')
    tap('.tile[data-w=ruf]')
    world.stage(p,'lotta',True)
    check("""ok(!H.busy() && H.ui.targets().some(e=>e.id==='lotta') && !w.has('lotta'),'！があっても魔法の指定を優先');""")
    p.evaluate('HV.ui.clearSpell();HV.ui.refresh()')
    for who in ['lotta','fin','nils']:
        tap(world.card(p,who,'signature',True))
        p.wait_for_function('!HV.busy()')
    check("""ok(w.step==='w5'&&H.S.tags.join()==='pupilB,lotta,fin'&&w.F('nilsBlank'),'名札の依頼');""")
    print('授業の本人・持ち物・宛先、誤配・消火・正しい着地点、毛布に魔法、三人への名札の依頼 OK',flush=True)
    for vial,to in [('vialbread','pupilB'),('vialseven','lotta'),('vialsea','fin')]:
        start('o3',step='o3b',place='tw2',flags={'f_mogomogo':1})
        check("""for(const id of ['pupilB','lotta','fin']){
          if(id===TO)continue;
          await cast(VIAL,'vel',{name:id});
          ok(!w.F('voice_sent') && w.g(VIAL),'宛先ちがい');
        }
        await cast(VIAL,'vel',{name:TO});
        ok(w.F('voice_sent') && w.F('towermap') && w.step==='m1','宛先');""".replace('VIAL',repr(vial)).replace('TO',repr(to)))
    print('二層の小びん3本×宛先3人 OK',flush=True)
    start('m1')
    check("""await cast('star1','ig');
      ok(!w.s('star1').light&&w.s('star1').burnt,'火');
      await cast('lotta','ruf');await cast('lotta','mira','star1','ruf');
      await cast('lotta','non ruf');ok(w.s('star1').up&&!w.s('lotta').up,'高さ');
      await cast('readLamp','mira','star2','lumi');
      B.clock+=100;C.fade(H,w);
      ok(w.s('readLamp').light && w.s('star2').light,'光');""")
    start('q2')
    check("""await cast('everflame','mira','house1','ig');
      ok(w.s('house1').burnt&&!w.s('house1').light,'屋根');
      await cast('everflame','mira','basin','lumi');
      for(const id of C.HOMES.slice(0,8)){
        await cast('everflame','mira',id,'lumi');
        B.clock+=80;C.fade(H,w);
        ok(w.s(id).light&&!w.s('basin').light,'光の保持');
      }
      ok(C.HOMES.filter(k=>w.s(k).light).length===8,'一軒ずつ');""")
    print('星の高さ、火の写し、模型で80秒ずつの時間経過と通常の写しの消滅 OK',flush=True)
    start('j2')
    check("""await cast('westPole','ig');
      ok(!w.s('westPole').fire&&!w.s('westPole').wet,'乾いた芯');
      await cast('westPole','ig');
      ok(w.s('westPole').fire && C.arrowsLit(w)===0,'街灯');
      await cast('westPole','mira','arrow1','ig');
      await cast('arrow2','ig');
      await cast('arrow2','non ak');
      ok(['arrow1','arrow2'].every(k=>w.s(k).ice&&w.s(k).spare)&&C.arrowsLit(w)===0,'予備');
      await cast('handLamp','vel','arrow3');
      ok(C.arrowsLit(w)===1&&!w.s('arrow3').light,'台のランプ');
      await cast('handLamp','mira','arrow1','lumi');
      B.clock+=100;C.fade(H,w);ok(w.s('arrow1').light&&C.arrowsLit(w)===2,'光の保持');
      await cast('arrow1','mira','arrow2','lumi');
      await cast('arrow2','mira','arrow4','lumi');
      ok(w.step==='j3'&&w.F('passed1')&&w.F('passed2'),'運んだ灯りと写しで四つ');""")
    print('西口の街灯・予備・別の光源の移動 OK',flush=True)
    # 浮かせてから点火しても、返事を一回だけ受け取り「下ろす」へ進む。
    for initial in ('ruf ig','ig ruf','ruf'):
        start('w5')
        check("""const cues=[], cue=B.cue;
          B.cue=(name,...a)=>{cues.push(name);return cue(name,...a)};
          const lamp=()=>w.g('marketLamp');
          await cast('marketLamp',INITIAL);
          if(INITIAL==='ruf'){
            ok(w.step==='w5'&&lamp().s.up&&!C.lanternLit(lamp()),'暗いまま浮上');
            await cast('marketLamp','ig');
          }
          ok(w.step==='w5c'&&C.lanternLit(lamp())&&lamp().s.up,'点灯と浮上');
          ok(cues.filter(k=>k==='replyUp').length===1,'最初の応答');
          await cast('marketLamp','non ig');
          await cast('marketLamp','non ruf');
          ok(w.step==='w5c'&&!C.lanternLit(lamp())&&!lamp().s.up,'暗いまま着地');
          await cast('marketLamp','ig');
          ok(w.step==='w5d'&&S.read(2).state.step==='w5d','着地後に再点火');
          ok(cues.filter(k=>k==='replyDown').length===1,'二度目の応答');
          await cast('marketLamp','non ruf');
          ok(w.step==='w5d' && lamp().s.heavy,'重くする');
          await cast('marketLamp','ruf ruf');
          ok(cues.filter(k=>k==='replyAgain').length===1 && w.F('ok_w5d'),'重さの解除と再浮上');
          ok(H.records.parse(H.records.file(true)),'合図を終えた記録の書き出し');
        """.replace('INITIAL',repr(initial)))
    start('j7')
    check("""const guide=w.g('lampwindow'), lamp=w.g('towerLamp');
      ok(C.lanternLit(guide)&&C.lanternLit(lamp)&&!lamp.s.up,'窓辺の二つの灯り');
      for(const fx of ['ruf','non lumi','non ig','nil','ak']){
        await cast('lampwindow',fx);
        ok(w.step==='j7'&&C.lanternLit(guide)&&!guide.s.up&&!w.F('answered'),'道の灯りの保護 '+fx);
      }
      await cast('towerLamp','non ig ruf');
      ok(w.step==='j7'&&!C.lanternLit(lamp)&&lamp.s.up,'暗いランタンは返事にならない');
      await cast('towerLamp','ig');
      ok(w.F('answered') && w.step==='y2','空中で再点火');""")
    print('複合・逆順・暗いままの着地と再点火、重さ解除、道の灯りの保護、塔での再点火 OK',flush=True)


with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
    p = browser.new_page(viewport={'width':1024,'height':768},has_touch=True)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto((root/'index.html').as_uri())
    try:
        tower_map()
        choices()
        screen()
        paths()
    except Exception:
        print(p.evaluate("[HV.S.step, HV.S.place, document.querySelector('#panel').innerText.slice(0,200)]"),errors)
        p.screenshot(path=out/'error.png')
        raise
