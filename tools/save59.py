"""章ごとの記録を、実際の画面の操作だけで通す。入力は v0.6.3 の実物の記録と書き出しファイル。

引数に検査の名前（move again reset file fail）を渡すと、その分だけを行う。別々のプロセスで並べて走らせてよい。
"""
from pathlib import Path
import json
import sys
import tempfile
from playwright.sync_api import sync_playwright
from backup51 import confirm
from save51 import open_page, CONT, NEW

PRE = 'opw.beyond9.finn.'
SAVES = Path(__file__).parent/'fixtures/saves/v063'
OLD = json.loads((SAVES/'storage.json').read_text(encoding='utf8'))
FILE = (SAVES/'file.json').read_bytes()
NOW, AUTUMN = OLD[PRE+'a.now'], OLD[PRE+'a.ch1']
OUT = Path(tempfile.gettempdir())
BLOCK = """key=>{ window.put=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){ if(key==='*'||k.endsWith(key))throw Error('容量不足'); return put.call(this,k,v); }; }"""
FREE = "()=>{ Storage.prototype.setItem=window.put; }"


def own(p):
    """新しい形の記録だけ。旧版の鍵は、入れた時のまま変わらないことを毎回たしかめる。"""
    rows = p.evaluate("Object.fromEntries(Object.entries(localStorage))")
    assert {k:v for k,v in rows.items() if k in OLD} in (OLD,{}), '旧版の記録が変わった'
    return {k[len(PRE):]:v for k,v in rows.items() if k.startswith(PRE) and k not in OLD and k != PRE+'opt'}


def seed(p):
    p.evaluate("d=>{localStorage.clear();Object.assign(localStorage,d)}",OLD)
    p.reload()
    p.locator('.ttl').wait_for()


def over(p):
    return p.locator('#over.on').inner_text()


def close(p):
    p.locator('#over.on .opts [data-x]').tap()


def chapters(p):
    p.locator('[data-g=chapters]').tap()
    p.locator('.chapter-list').wait_for()


def playing(p, ch):
    p.wait_for_function("ch=>!document.querySelector('.ttl') && !HV.busy() && HV.world.place && HV.S.ch===ch",arg=ch)


def leave(p):
    """設定の「タイトルへ」。遊んでいる章は、ここで保存される。"""
    p.evaluate("HV.book.opt()")
    p.locator('#over.on [data-t]').tap()
    p.locator('.ttl').wait_for()


def pick(p, data):
    p.locator('[data-g=data]').tap()
    with p.expect_file_chooser() as fc:
        p.locator('[data-record=import]').tap()
    fc.value.set_files(dict(name='finn.json',mimeType='application/json',buffer=data))
    p.locator('#over.on .opts [data-y]').wait_for()


def move(p):
    """旧版からの移行、両章の自由探索、行き来、読みなおし。"""
    seed(p)
    a = own(p)
    assert a['ch2']==NOW and a['ch1']==AUTUMN and a['last']=='2', a.keys()
    assert json.loads(a['col'])==json.loads(OLD[PRE+'a.col'])
    assert p.locator('.ttl nav button').all_inner_texts()==['つづきから','章をえらぶ','セーブデータ管理','設定']
    assert '第二章' in p.locator('.ttl').inner_text() and 'まえの冒険' not in p.locator('body').inner_text()
    p.reload()
    assert own(p)==a, '二度目に開いて変わった'
    chapters(p)
    cards = p.locator('.chapter-card').all_inner_texts()
    assert len(cards)==3 and all('クリア' in c and 'Lv' in c for c in cards[:2]) and '書かれていません' in cards[2],cards
    assert not p.locator('.chapter-card').nth(2).locator('button').count()
    # おわった秋を歩き、得たものが秋にだけ残る。
    p.locator('[data-resume="1"]').tap()
    playing(p,1)
    if p.locator('[data-flow=walk]').count():
        p.locator('[data-flow=walk]').tap()
    p.evaluate("()=>{ HV.S.coin+=7; HV.save(); }")
    coin = p.evaluate("HV.S.coin")
    p.reload()
    b = own(p)
    assert json.loads(b['ch1'])['coin']==coin and b['ch2']==NOW and b['last']=='1'
    assert '第一章' in p.locator('.ttl').inner_text()
    p.locator(CONT).tap()
    playing(p,1)
    assert p.evaluate("HV.S.coin")==coin and not p.locator('[data-flow=walk]').count()
    p.locator('#where.past').tap()
    p.locator('[data-flow=back]').tap()
    playing(p,2)
    s = json.loads(NOW)
    assert p.evaluate("[HV.S.step,HV.S.exp,HV.S.coin,HV.S.words.length]")==[s['step'],s['exp'],s['coin'],len(s['words'])]
    leave(p)
    c = own(p)
    assert c['last']=='2' and json.loads(c['ch1'])['coin']==coin
    print('move: v0.6.3 からの移行、両章の自由探索と読みなおし、秋⇔冬 OK')


def again(p):
    """第二章をはじめから。秋の「今」を引きつぎ、第一章は残る。"""
    seed(p)
    chapters(p)
    p.locator('[data-resume="1"]').tap()
    playing(p,1)
    if p.locator('[data-flow=walk]').count():
        p.locator('[data-flow=walk]').tap()
    # 冬へ進んだあとに秋で育った分。成長、持ちもの、装備、収集、直した世界。
    grown = p.evaluate("""()=>{ const H=HV,s=H.S;
      s.exp+=200; s.coin+=50; s.items.drop+=3;
      const gear=Object.keys(H.gear.EQ).find(k=>H.gear.EQ[k].slot==='charm'&&!s.bag.includes(k));
      s.bag.push(gear); s.eq.charm=gear;
      const shade=Ch2.SHADES.find(k=>!s.shade[k]); if(shade)s.shade[shade]=1;
      const rec=H.laws.REC.map(r=>r[0]).find(k=>!s.rec[k]); if(rec)s.rec[rec]=1;
      s.white.pond='ak'; s.side.duel=2; s.f.duelN=(s.f.duelN||0)+2;
      H.save(); return {exp:s.exp,coin:s.coin,drop:s.items.drop,gear,bag:s.bag,shade:Object.keys(s.shade),white:Object.keys(s.white),
        words:s.words,rec,duel:s.f.duelN}; }""")
    leave(p)
    before = own(p)
    chapters(p)
    p.locator('[data-start="2"]').tap()
    text = over(p)
    gone,keep = text.split('のこる記録')
    assert '消える記録' in gone and '第二章' in gone.split('消える記録')[1].split('もとには')[0] and '第一章' in keep and '引きついで' in keep,text
    assert '第一章' not in gone.split('消える記録')[1].split('もとには')[0],text
    p.screenshot(path=str(OUT/'again.png'))
    close(p)
    assert own(p)==before, '取り消したのに変わった'
    chapters(p)
    p.locator('[data-start="2"]').tap()
    confirm(p)
    playing(p,2)
    s = p.evaluate("HV.S")
    assert s['step']=='w1' and s['exp']==grown['exp'] and s['coin']==grown['coin'] and s['items']['drop']==grown['drop'],s
    assert s['eq']['charm']==grown['gear'] and grown['gear'] in s['bag'] and not s['tags']
    old = s['f']['ch1']
    assert set(grown['shade'])==set(old['shade']) and 'pond' in old['white'] and old['side']['duel']==2 and old['duelN']==grown['duel'],old
    leave(p)
    after = own(p)
    assert after['ch1']==before['ch1'] and after['ch1.bak']==before['ch1'] and after['last']=='2'
    col,was = json.loads(after['col']),json.loads(before['col'])
    marks = lambda c: {(k,i) for k,q in c.items() for i,v in q.items() if (v['ch'] if isinstance(v,dict) else v)==1}
    assert marks(was)<=marks(col) and ('rec',grown['rec']) in marks(col)
    assert not col['vials'] and not col['mirages'] and not col['lost'],col
    p.reload()
    p.locator(CONT).tap()
    playing(p,2)
    assert p.evaluate("[HV.S.exp,HV.S.step]")==[grown['exp'],'w1']
    print('again: 第二章の再プレイ。秋の最新の成長・装備・収集・直した世界を継承、第一章は不変 OK')


def reset(p):
    """第一章をはじめから。すべての章が消え、旧版の鍵からも戻ってこない。"""
    seed(p)
    before = own(p)
    chapters(p)
    p.locator('[data-start="1"]').tap()
    text = over(p)
    assert all(t in text for t in ['消える記録','第一章','第二章','コレクションも 消えます']) and 'のこる記録' not in text,text
    p.screenshot(path=str(OUT/'reset.png'))
    close(p)
    assert own(p)==before
    chapters(p)
    p.locator('[data-start="1"]').tap()
    confirm(p)
    playing(p,1)
    assert p.evaluate("[HV.S.exp,HV.S.coin,HV.S.words.length]")==p.evaluate("(s=>[s.exp,s.coin,s.words.length])(HV.newState())")
    leave(p)
    for _ in range(2):
        a = own(p)
        assert set(a)=={'ch1','ch1.bak','col','last'} and a['last']=='1',a.keys()
        p.reload()
        p.locator(CONT).wait_for()
    chapters(p)
    card = p.locator('[data-chapter="2"]')
    assert 'クリアすると ひらきます' in card.inner_text() and not card.locator('button').count()
    assert not p.locator('[data-col]').count()
    print('reset: 第一章から全消去、再読込後も戻らず、第二章は閉じる OK')


def file(p):
    """v0.6.3 の書き出しファイルを読み、新しい形で書き出して、もう一度読む。"""
    p.evaluate("localStorage.clear()")
    p.reload()
    assert p.locator('.ttl nav button').all_inner_texts()[0]=='はじめから'
    pick(p,FILE)
    text = over(p)
    assert '第一章' in text and '第二章' in text and '消えて' not in text,text
    confirm(p)
    p.locator(CONT).wait_for()
    close(p)
    a = own(p)
    assert a['ch2']==NOW and a['ch1']==AUTUMN and a['last']=='2'
    # 遊んでいる間の設定から、全部の章を書き出す。
    p.locator(CONT).tap()
    playing(p,2)
    p.evaluate("()=>{ HV.S.coin+=1; HV.book.opt(); }")
    with p.expect_download() as dl:
        p.locator('#over.on [data-record=export]').tap()
    data = dl.value.path().read_bytes()
    rows = json.loads(data)['rows']
    assert set(rows)=={'ch1','ch2','col','last'} and rows['ch1']==AUTUMN and json.loads(rows['ch2'])['coin']==json.loads(NOW)['coin']+1
    close(p)
    leave(p)
    # いまの記録がある時は、上書きする相手も見せる。
    chapters(p)
    p.locator('[data-start="1"]').tap()
    confirm(p)
    playing(p,1)
    leave(p)
    before = own(p)
    pick(p,data)
    text = over(p)
    top,now = text.split('いまの記録',1)
    assert '第二章' in top and '第二章' not in now and '第一章' in now and 'すべて 消えて' in now,text
    p.screenshot(path=str(OUT/'import.png'))
    close(p)
    assert own(p)==before
    pick(p,data)
    confirm(p)
    p.get_by_text('読みこみました',exact=False).wait_for()
    close(p)
    a = own(p)
    assert {k:a[k] for k in rows}==rows
    chapters(p)
    p.locator('[data-resume="1"]').tap()
    playing(p,1)
    assert p.evaluate("HV.S.exp")==json.loads(AUTUMN)['exp']
    print('file: v0.6.3 のファイル読込、プレイ中の書き出し、上書き確認、全章の復元 OK')


def fail(p):
    """書けない時。どの操作も、いまの記録を変えない。"""
    seed(p)
    a = own(p)
    # 第二章のはじめから、第一章のはじめから、読みこみ。
    for key in ['.ch2','.last']:
        for n in (2,1):
            if key=='.ch2' and n==1: continue
            p.evaluate("()=>HV.title()")
            chapters(p)
            p.locator(f'[data-start="{n}"]').tap()
            p.evaluate(BLOCK,key)
            confirm(p)
            if key=='.last' and n==2:
                # last は変わらないので書かれない。成功してよい組は、もとへ戻して続ける。
                p.evaluate(FREE)
                playing(p,2)
                leave(p)
                seed(p)
                assert own(p)==a
                continue
            p.get_by_text('のこせませんでした',exact=False).wait_for()
            p.evaluate(FREE)
            b = own(p)
            assert b==a,(key,n,[k for k in {**a,**b} if a.get(k)!=b.get(k)])
            close(p)
    other = json.loads(FILE)
    other['rows'] = {'now':other['rows']['ch1']}
    pick(p,json.dumps(other).encode())
    p.evaluate(BLOCK,'.last')
    confirm(p)
    p.get_by_text('のこせませんでした',exact=False).wait_for()
    p.evaluate(FREE)
    assert own(p)==a
    close(p)
    # 遊んでいる途中で書けなくなる。知らせが出て、手もとの分はファイルに書き出せる。
    p.locator(CONT).tap()
    playing(p,2)
    a = own(p)
    p.evaluate(BLOCK,'*')
    assert p.evaluate("()=>{ HV.S.coin+=3; return HV.save(); }")=='failed'
    assert own(p)==a
    p.evaluate("HV.ui.closeCard(); HV.book.opt()")
    with p.expect_download() as dl:
        p.locator('#over.on [data-record=export]').tap()
    rows = json.loads(dl.value.path().read_bytes())['rows']
    assert json.loads(rows['ch2'])['coin']==json.loads(a['ch2'])['coin']+3 and rows['ch1']==a['ch1']
    p.evaluate(FREE)
    assert p.evaluate("HV.save()")=='ok'
    # 移すところで書けない。旧版の記録のまま、読んで遊べる。書けるようになれば移しおえる。
    leave(p)
    p.evaluate("d=>{localStorage.clear();Object.assign(localStorage,d)}",OLD)
    p.add_init_script("if(sessionStorage.block)("+BLOCK+")('*')")
    p.evaluate("sessionStorage.block=1")
    p.reload()
    assert own(p)=={} and 'うつせません' in p.locator('.ttl .m').inner_text()
    p.locator(CONT).tap()
    playing(p,2)
    assert own(p)=={} and p.evaluate("HV.S.exp")==json.loads(NOW)['exp']
    p.evaluate(FREE)
    assert p.evaluate("()=>{ HV.S.coin+=5; return HV.save(); }")=='ok'
    b = own(p)
    assert json.loads(b['ch2'])['coin']==json.loads(NOW)['coin']+5 and b['ch1']==AUTUMN and b['last']=='2'
    # 本文が壊れた時は、控えから続けられる。秋には響かない。
    p.evaluate("()=>{ sessionStorage.clear(); localStorage.setItem('opw.beyond9.finn.ch2','{'); }")
    p.reload()
    p.locator('[data-g=recover]').tap()
    playing(p,2)
    c = own(p)
    assert json.loads(c['ch2'])['exp']==json.loads(NOW)['exp'] and c['ch1']==AUTUMN
    print('fail: 再開始・全消去・読込・遊ぶ途中・移行の書込失敗、破損からの復旧 OK')


if __name__=='__main__':
    parts = dict(move=move,again=again,reset=reset,file=file,fail=fail)
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        for name in sys.argv[1:] or parts:
            with browser.new_context(viewport=dict(width=1366,height=768),has_touch=True,accept_downloads=True) as ctx:
                errors = []
                ctx.on('weberror',lambda e: errors.append(e.error.stack))
                p = open_page(ctx)
                p.set_default_timeout(20000)
                parts[name](p)
                assert not errors,errors
