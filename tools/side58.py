"""Phase 5.8　winter56.py の各保存から授業・ミラ・昼夜を分岐検査。保存は Edge の使い捨て領域だけ。"""
import argparse
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright
import world512 as world

root = Path(__file__).resolve().parents[1]
opt = argparse.ArgumentParser()
opt.add_argument('records', type=Path, help='winter56.py が出力した一経路ぶんの保存記録')
opt.add_argument('--before', type=Path, help='比較する v0.6.1 のルート。旧挙動の再現を検査')
opt.add_argument('--url', help='検査する本編の URL。既定ではルートの index.html を開く')
opt.add_argument('--size', default='1180x820')
opt.add_argument('--mouse', action='store_true')
opt.add_argument('--shots', action='store_true')
opt.add_argument('--only', nargs='+', choices=['lesson','stars','model','mirror','free'])
args = opt.parse_args()
url = args.url or ((args.before or root).resolve()/'index.html').as_uri()
width,height = map(int,args.size.split('x'))
out = Path(os.environ['TMPDIR'])
errors, inputs = [], []


def record(step):
    return json.loads((args.records/(step+'.json')).read_text(encoding='utf8'))


# 冬の記録。v0.6.3 までの実走記録は a.now に入っている。
first = record('m1')
full = len(json.loads(first.get('opw.beyond9.finn.ch2') or first['opw.beyond9.finn.a.now'])['words'])==16
prefix = ('before' if args.before else 'after') + ('15' if full else '10') + '-' + args.size + '-'


def shot(k,force=False):
    if args.shots or force:
        p.wait_for_timeout(170)
        p.screenshot(path=out/(prefix+k+'.png'))


def reload(step):
    p.reload()
    p.add_script_tag(path=root/'tools/auto53battle.js')
    p.evaluate("""async()=>{
      const H=HV, B=H.winter;
      H.auto=1; H.autoPick=0; H.speed=90; H.opts.fast=1;
      window.w=B.world();
      window.texts=[]; window.cues=[]; window.turns=[];
      const line=H.ui.line, cue=B.cue;
      H.ui.line=(who,m,t,o)=>{
        texts.push(t);
        if(window.pauseAt && t.includes(window.pauseAt)){
          H.auto=0;window.paused=1;window.pauseAt='';
        }
        return line(who,m,t,o);
      };
      B.cue=(k,...rest)=>{
        if(k==='mirror3')window.mirrorDim=!!w.s('greatmirror').dim;
        cues.push(k);
        return cue(k,...rest);
      };
      const title=H.store.title(), r=title.now||title;
      await H.begin(r.state,r);
      window.playAction=async(id,key)=>{
        const e=w.g(id);
        if(H.busy()||!e||!B.acts(e).some(b=>b.a===key))throw Error('選べない '+id+' '+key);
        await B.act(key,e);
      };
      window.fightAuto=setInterval(()=>{
        if(H.world.fighting){const a=auto53battle();if(a)turns.push(a);}
      },65);
    }""")
    assert p.evaluate('HV.S.step')==step,step
    ready()
    inputs.clear()


def start(step):
    p.evaluate('v=>{HV.store.close?.();localStorage.clear();Object.assign(localStorage,v)}',record(step))
    reload(step)


def ready():
    p.wait_for_function("HV.S.ch===2&&!HV.busy()&&!HV.world.fighting",timeout=40000)
    assert not errors,errors
    assert p.evaluate("HV.store.read().state?.step===HV.S.step")


def tap(sel):
    b=p.locator(sel).first
    if args.mouse:
        b.click(timeout=6000)
    else:
        b.tap(timeout=6000)
    inputs.append(sel)


def touch(k):
    world.stage(p,k,not args.mouse)
    inputs.append(k)


def word(k):
    tap('.tile[data-w='+k+']')


def cast(label,pause='',image='',expected=None):
    issue = p.locator('#panel .cast').get_attribute('data-no')
    assert not issue,(issue,inputs)
    begin=p.evaluate('texts.length')
    freeze=bool(pause and args.shots)
    if freeze:
        p.evaluate('s=>{window.pauseAt=s}',pause)
    tap('#panel .cast')
    if freeze:
        p.wait_for_function("window.paused&&document.querySelector('#talk s.v')&&!document.querySelector('#talk s:not(.v)')",timeout=7500)
        shot(image)
        p.evaluate("HV.auto=1;window.paused=0;HV.ui._next()")
    ready()
    if pause:
        assert p.evaluate('([i,t])=>texts.slice(i).some(s=>s.includes(t))',[begin,pause]),(label,pause)
    print(label,len(inputs),'操作',','.join(inputs),flush=True)
    if expected is not None:
        assert len(inputs)==expected
    inputs.clear()


def lesson():
    start('w3b')
    touch('pupilA')
    word('ruf')
    cast('本人に直接')
    assert p.evaluate("w.s('pupilA').up&&w.step==='w3b'")
    if not args.before:
        assert 'また わたし' in p.evaluate('texts.at(-1)')
    for n,k in enumerate(['pupilAL','pupilAR','pupilAHat'],1):
        touch(k)
        word('ruf')
        pause='帽子も' if args.before else '三つとも'
        cast('個別'+str(n),pause if n==3 else '','individual')
        assert p.evaluate("w.step==='w3b' && Ch2.clothes(w,'pupilA').filter(e=>e.s.up).length") == n
        line=p.evaluate("texts.at(-1)")
        if args.before:
            assert '帽子も' in line
        else:
            assert ['一つ','二つ','三つとも'][n-1] in line,line
    tap('.who [data-names=who]')
    tap('[data-owner=pupilA]')
    assert p.evaluate("HV.ui.targets().map(e=>e.id).sort()")==['pupilAHat','pupilAL','pupilAR']
    word('ruf')
    cast('三つ浮いたあと札で一括')
    assert p.evaluate("w.step==='w3c'")


def source(k,letter='lumi'):
    touch(k)
    word('mira')
    if p.locator('[data-letter]').count():
        tap('[data-letter='+letter+']')
    assert p.evaluate('HV.sp.letter')==letter


def stars():
    start('m1')
    source('readLamp')
    assert p.evaluate("HV.sp.focus==='to'")
    shot('single')
    touch('star1')
    cast('読書ランプから一つへ',expected=4)
    assert p.evaluate("w.s('star1').light && w.s('readLamp').light && !w.s('star2').light && !!w.F('starLit')")
    tap('[data-names=who]')
    if args.before:
        assert not p.locator('[data-owner]').count()
        return
    shot('tags')
    tap('[data-owner=fin]')
    assert p.evaluate("HV.ui.targets().map(e=>e.id).sort()")==['star1','star2','star3']
    word('ruf')
    shot('three')
    cast('星をまとめて浮かせる')
    assert p.evaluate("Ch2.stars.every(id=>w.s(id).up) && !w.s('fin').up")
    source('star1')
    tap('[data-names=to]')
    tap('[data-owner=fin]')
    assert p.evaluate("HV.winterMagic.destinations().map(e=>e.id).sort()")==['star2','star3']
    cast('手本の星を除く')
    assert p.evaluate("Ch2.stars.every(id=>w.s(id).light)")
    start('m1')
    source('readLamp')
    tap('[data-names=to]')
    tap('[data-owner=fin]')
    assert p.evaluate("HV.winterMagic.destinations().map(e=>e.id).sort()")==['star1','star2','star3']
    shot('three-to')
    cast('ランプから預かり物の三つへ',expected=5)
    assert p.evaluate("Ch2.stars.every(id=>w.s(id).light)&&w.s('readLamp').light")
    if p.evaluate("!!w.g('pale2')&&!w.F('pale2')"):
        # 星を先に光らせても、借りた本へ字を返すまでは仕上げられない
        touch('star2')
        assert p.evaluate("HV.ui.cardOf?.id==='star2'")
        assert not p.locator('#card [data-a=stars]').count()
        tap('#card [data-a=x]')
        inputs.clear()
        source('readLamp')
        touch('pale2')
        cast('うすれた本へ同じ字を写す','写しても 消えない','book',4)
        assert p.evaluate("!!w.F('pale2')&&w.s('readLamp').light&&w.step==='m1'")
    world.choose(p,'m1',not args.mouse,advance=False,who='star2',shot=lambda:shot('stars-card'))
    ready()
    assert p.evaluate("w.step==='m1' && !w.F('stars')")
    reload('m1')
    assert p.evaluate("Ch2.stars.every(id=>w.s(id).light)")
    world.choose(p,'m1',not args.mouse,advance=True,who='star3')
    ready()
    assert p.evaluate("w.step==='q1'&&w.F('stars').every(q=>q.light)")


def mass():
    tap('[data-condition]')
    tap('[data-cond=non]')
    tap('[data-cond=ig]')
    tap('[data-accept]')


def lit(n):
    assert p.evaluate("Ch2.HOMES.filter(id=>w.s(id).light).length")==n
    assert p.evaluate("Ch2.HOMES.every(id=>!w.g(id).copies?.lumi)")


def finished():
    assert p.evaluate("!!w.F('village_lit')&&!!w.F('f_karasu')&&w.step==='q4'")
    assert p.evaluate("cues.filter(k=>k==='village_lit').length")==1


def model():
    direct='写しが薄れても' if args.before else '一軒目'
    if full:
        start('q2')
        for i in range(1,10):
            touch('house'+str(i))
            word('lumi')
            cast('ルミのみ '+str(i),direct if i==1 else '','first-lumi',3)
            if i<9:
                lit(i)
        assert p.evaluate("texts.filter(t=>t.includes('写しが薄れても')).length")==int(bool(args.before))
        finished()
        start('q2')
        touch('house1')
        word('lumi')
        cast('直接から写す 一軒目',expected=3)
        reload('q2')
        lit(1)
        source('house1')
        mass()
        assert p.evaluate("HV.winterMagic.destinations().filter(e=>e.d.house).length")==8
        shot('house-to-eight')
        cast('その一軒から残りへ','' if args.before else '写しが薄れても','copied-after-lumi',7)
        assert p.evaluate("texts.filter(t=>t.includes('写しが薄れても')).length")==int(not args.before)
        finished()
    start('q2')
    source('everflame')
    shot('two')
    touch('house1')
    cast('ミラから一軒へ','写しが薄れても','first-copy',5)
    lit(1)
    reload('q2')
    lit(1)
    source('house1')
    mass()
    cast('再開して一軒から八軒へ',expected=7)
    assert not p.evaluate("texts.some(t=>t.includes('写しが薄れても'))")
    finished()
    start('q2')
    source('everflame')
    mass()
    assert p.evaluate("HV.winterMagic.destinations().filter(e=>e.d.house).length")==9
    shot('nine')
    cast('九軒を一度に',expected=8)
    assert p.evaluate("texts.filter(t=>t.includes('写しが薄れても')).length")==1
    finished()
    start('q2')
    source('everflame','ig')
    tap('[data-select]')
    tap('[data-letter=lumi]')
    touch('house2')
    cast('火から光に選び直し',expected=7)
    lit(1)
    assert p.evaluate("!!w.s('house2').light && !w.s('house2').burnt")


def mirror():
    start('j6b')
    shot('mirror-two')
    touch('greatmirror')
    word('ami')
    cast('直接アミ','ぼくの字で' if args.before else 'ハート','mirror-heart',3)
    assert p.evaluate("w.step==='j6b'&&!w.F('mirror3')")
    touch('nils')
    word('mira')
    assert sorted(p.locator('[data-letter]').evaluate_all('bb=>bb.map(b=>b.dataset.letter)'))==['ami','nil']
    shot('nils')
    tap('[data-letter=ami]')
    touch('greatmirror')
    cast('本人のアミを写す','ぼくの字で' if args.before else '気持ちは','mirror-feeling',5)
    assert p.evaluate("w.step==='j6b'&&!w.F('mirror3')&&!!w.s('greatmirror').pal")
    source('nils','nil')
    touch('greatmirror')
    cast('本人のニルを写す',expected=5)
    assert p.evaluate("w.step==='j6b'&&!w.F('mirror3')&&!w.s('greatmirror').hid")
    for k in ['fin','nils']:
        tap('[data-names=who]')
        tap('[data-tag='+k+']')
        word('mira')
        tap('[data-letter=name]')
        touch('greatmirror')
        cast(k+'の名前を写す','寝ぐせ' if k=='nils' else '','mirror-three',6)
        if k=='fin':
            assert p.evaluate("w.step==='j6b'&&!w.F('mirror3')")
    assert p.evaluate("w.step==='j7'&&!!w.F('mirror3')&&cues.filter(k=>k==='mirror3').length===1")
    if full:
        start('j6b')
        touch('greatmirror')
        word('non')
        word('lumi')
        cast('大鏡を暗くする',expected=4)
        assert p.evaluate("!!w.s('greatmirror').dim")
        tap('[data-names=who]')
        tap('[data-tag=nils]')
        word('mira')
        tap('[data-letter=name]')
        touch('greatmirror')
        cast('暗い鏡へ名を写す','寝ぐせ','mirror-dark',6)
        assert p.evaluate("w.step==='j7'&&!!w.F('mirror3')")
        assert p.evaluate('window.mirrorDim') is bool(args.before)


def go(place):
    p.evaluate("""async place=>{
      if(!HV.places[place]?.open())throw Error('行けない '+place);
      if(place!==w.place)await HV.play.enter(place);
    }""",place)
    ready()
    assert p.evaluate('w.place')==place


def act(id,key):
    p.evaluate('([id,key])=>playAction(id,key)',[id,key])
    ready()


def actions(id):
    return p.evaluate('id=>HV.winter.acts(w.g(id)).map(a=>a.a)',id)


def hide():
    if args.before:
        p.evaluate("HV.story.talk(w.g('hidekids'))")
    else:
        ready()
        touch('hidekids')
        if p.locator('[data-a=talk]').is_visible():
            tap('[data-a=talk]')
        inputs.clear()
    ready()
    assert p.evaluate("w.has('hidekids')&&!!w.F('q_hide')&&!!w.g('hk7')")


def rest():
    go('lounge')
    touch('fireplace')
    prev=p.evaluate("Ch2.night(w)")
    label=p.locator('[data-a=rest]').inner_text(timeout=4000)
    if p.evaluate("w.step==='x1'") and not args.before:
        assert ('昼' if prev else '夜') in label,label
        shot('hearth-'+str(int(prev)))
    else:
        assert '少し' in label,label
    tap('[data-a=rest]')
    ready()
    inputs.clear()


def court(step,night):
    go('court')
    assert p.evaluate('w.step')==step
    assert p.evaluate("Ch2.night(w)") is night
    assert p.evaluate("!!w.g('towerdoor')") is night
    for k in ['axel','brun','hidekids','icefountain']:
        assert p.evaluate("k=>!!w.g(k)",k) is not night,(step,k)
    if not night:
        assert ('fight_brun2' in actions('brun'))==(step in ('x1','xx'))
        assert 'fight_axel2' not in actions('axel')
        assert p.evaluate("Ch2.sideAt(w,'hidekids')")== 'hide'
    shot(step+('-night' if night else '-day'))


def free():
    for step in ['m1','e1','xx']:
        start(step)
        assert p.evaluate("Ch2.FREE.includes(w.ph)")
        if step=='xx':
            assert p.evaluate("!!w.F('white_pupilB')&&!!w.F('cleared')")
            # 出発前に「もう少し支度をする」で話すと、章末でも話しかけた回数は引き継がれる。
            # 先頭の台詞に固定せず、その回数から一巡して章末専用の全行に戻れるか確認する。
            lines,n=p.evaluate("""()=>[Ch2.talk.lotta.find(([x])=>x==='step=xx')[1]
              .map(x=>x.split('|')[1]), w.n('t_lotta')]""")
            assert any('オーケ' in s for s in lines)
            for i in range(len(lines)):
                touch('lotta')
                tap('#card [data-a=talk]')
                ready()
                assert p.evaluate("texts.at(-1)")==lines[(n+i)%len(lines)]
        rest()
        assert p.evaluate("!Ch2.night(w)")
        court(step,False)
        hide()
        go('hill')
        if step=='xx':
            assert 'fight_fubuki' in actions('fubuki')
        else:
            assert p.evaluate("!w.g('fubuki')")
        assert 'fight_korobi' in actions('korobi')
        go('forest')
        assert 'fight_usagi3' in actions('u1')
        print(step,'昼・かくれんぼの開始、任意戦の入口 OK',flush=True)
    start('x1')
    day=p.evaluate("w.F('day')")
    assert p.evaluate("Ch2.night(w)")
    if not args.before:
        assert p.evaluate("w.F('answered') && Ch2.lanternLit(w.g('marketLamp')) && !!w.s('marketLamp').up")
        touch('marketLamp')
        word('non')
        word('ruf')
        cast('帰寮後にランタンを下ろす')
        assert not p.evaluate("!!w.s('marketLamp').up")
    court('x1',True)
    go('tw7')
    assert 'sea' in actions('watchChair')
    act('watchChair','sea')
    assert p.evaluate("!!w.F('sea')")
    rest()
    if args.before:
        court('x1',True)
        print('暖炉のあとも夜、決闘・けいこ・かくれんぼの三人なし',flush=True)
        return
    assert p.evaluate("!Ch2.night(w)")
    reload('x1')
    assert p.evaluate("!Ch2.night(w)&&w.place==='lounge'&&!!w.F('sea')&&!!w.g('pupilB')")
    shot('rest-day')
    go('tw7')
    assert 'sea' not in actions('watchChair')
    rest()
    assert p.evaluate("Ch2.night(w)")
    reload('x1')
    assert p.evaluate("Ch2.night(w)&&w.place==='lounge'&&Ch2.lanternLit(w.g('marketLamp'))&&!w.s('marketLamp').up")
    assert p.evaluate("!!w.F('answered')") and p.evaluate("w.F('day')")==day
    go('tw7')
    assert 'sea' in actions('watchChair')
    rest()
    court('x1',False)
    for i,place in enumerate(['court','lounge','library','hall','class'],1):
        go(place)
        act('memo'+str(i),'memo')
    go('court')
    p.evaluate("HV.story.talk(w.g('axel'))")
    assert p.evaluate("w.F('duel2_open')&&!!w.F('q_memo2')")
    for key,who,reward in [('axel2','axel','toji'),('brun2','brun','ringo')]:
        before=p.evaluate("r=>HV.S.items[r]||0",reward)
        # 勝利でレベルが上がると、会話が終わるまで次の対戦を選べない。
        ready()
        touch(who)
        tap('[data-a=fight_'+key+']')
        inputs.clear()
        ready()
        assert p.evaluate("k=>w.F('f_'+k)&&!!w.F('w_'+k)",key),key
        assert p.evaluate("r=>HV.S.items[r]",reward)==before+3
        assert 'fight_'+key not in actions(who)
        print('勝利と報酬',key,flush=True)
    assert p.evaluate("w.has('brun')&&w.step==='x1'")
    hide()
    tap('[data-names=who]')
    tap('[data-tag=hidekids]')
    word('ruf')
    cast('六人を呼ぶ')
    p.evaluate("""async()=>{
      const H=HV;
      H.ui.clearSpell();Object.assign(H.sp,{who:{sel:['nil']},fx:['non','nil']});H.ui.refresh();
      await H.play.cast();
    }""")
    ready()
    assert p.evaluate("!!w.F('q_hide2') && !!w.F('kage_friend')")
    go('lounge')
    assert p.evaluate("!Ch2.night(w)")
    world.choose(p,'x1',not args.mouse,advance=False,shot=lambda:shot('last-day'))
    ready()
    reload('x1')
    assert p.evaluate("!w.F('lastDay')&&!Ch2.night(w)&&w.has('brun')&&!!w.F('q_hide2')")
    assert 'rest' in actions('fireplace')
    world.choose(p,'x1',not args.mouse,advance=True)
    ready()
    assert p.evaluate("w.step==='x1b'&&Ch2.night(w)&&!Ch2.canRest(w)")
    rest()
    reload('x1b')
    assert p.evaluate("Ch2.night(w)&&w.has('brun')&&!!w.F('q_hide2')")
    shot('fixed-night')
    print('昼夜の往復・再開・夜の塔・名札・かくれんぼ・点呼前夜 OK',flush=True)

with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
    p=browser.new_page(viewport={'width':width,'height':height},has_touch=not args.mouse)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url)
    print(prefix, 'マウス' if args.mouse else 'タッチ', flush=True)
    try:
        for k in (args.only or ['lesson','stars','model','mirror','free']):
            globals()[k]()
            assert not errors,errors
            print(k,'OK',flush=True)
    except Exception:
        print(p.evaluate("[HV.S.step,HV.world.place,document.querySelector('#panel').innerText.slice(0,160),window.texts?.slice(-2)]"),inputs,errors)
        shot('error',True)
        raise
