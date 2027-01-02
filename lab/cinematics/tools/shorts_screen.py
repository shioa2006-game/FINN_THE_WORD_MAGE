"""ショートムービーの画面を、クリック・キー・ドラッグで実際に操作して調べる。

  python lab/cinematics/tools/shorts_screen.py [--shots 保存先]

テスト専用のブラウザを使い、置いておいた記録が最後まで変わらないことも確かめる。
"""
import argparse
import re
import struct
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from shorts import ROOT, serve

SIZES = [(1920, 1080), (1600, 900), (1366, 768), (1280, 720), (1024, 768), (844, 390), (820, 1180), (390, 844)]
# 画面の外へはみ出した操作部品と、横スクロールを探す。
OUTSIDE = """()=>{
  const bad=[...document.querySelectorAll('header *,.transport button,.transport select,.transport input,#name,#scene')].filter(e=>{
    if(!e.offsetWidth)return false;
    const r=e.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5;
  }).map(e=>e.id||e.textContent.slice(0,12));
  return [document.documentElement.scrollWidth>innerWidth+1,bad];
}"""
STAGE = "document.querySelector('#stage iframe').contentWindow"
RECORD = {'beyond9_ck': '{"試験":"触らない"}', 'finn-save': '1', 'finn-settings': '{"bgm":0}'}


class Screen:
    def __init__(self, page, url):
        self.p, self.url, self.done = page, url, []

    def go(self, query=''):
        self.p.goto(self.url+'lab/cinematics/shorts.html'+query)
        self.ready()

    def ready(self, t=None):
        """依頼した時刻まで進み、読み込みの知らせが消えるまで待つ。"""
        self.p.wait_for_function("""t=>{
          const J=document.querySelector('#stage iframe')?.contentWindow.Projector;
          const id=document.querySelector('#tags code')?.textContent;
          return J?.entry?.id===id&&(t===null||Math.abs(J.time-t)<.009)&&document.querySelector('#play').dataset.active==='play'
            &&document.querySelector('#frame').getAttribute('aria-busy')==='false';
        }""", arg=t, timeout=15000)

    def time(self):
        return self.p.evaluate(STAGE+'.Projector.time')

    def id(self):
        return self.p.text_content('#tags code')

    def ok(self, name, flag, detail=''):
        self.done.append((name, bool(flag), detail))
        print('○' if flag else '×', name, detail if not flag else '')


def png(path):
    return struct.unpack('>II', Path(path).read_bytes()[16:24])


def check(s, shots):
    p, ok = s.p, s.ok
    # ---- 個別URL・一覧 ----
    s.go('?id=2-o1c-press&t=0.8')
    ok('個別URLが作品と時刻を開く', s.id() == '2-o1c-press' and abs(s.time()-.8) < .01, [s.id(), s.time()])
    before = p.evaluate("JSON.stringify(Object.entries(localStorage).sort())")
    total = p.evaluate('Shorts.list.length')
    ok('全作品が一覧に並ぶ', p.locator('.thumb').count() == total, total)
    p.select_option('#chapter', '1')
    one = p.locator('.thumb').count()
    p.select_option('#chapter', '2')
    two = p.locator('.thumb').count()
    ok('章で絞り込める', 0 < one < total and one+two == total, [one, two])
    p.select_option('#kind', 'window')
    ok('映しかたで絞り込める', 0 < p.locator('.thumb').count() < two)
    p.fill('#find', 'スープ')
    ok('言葉でさがせる', 0 < p.locator('.thumb').count() < 8, p.locator('.thumb').count())
    p.fill('#find', 'どこにもない言葉')
    ok('見つからない時の知らせ', 'ありません' in p.inner_text('#cuts'))
    p.fill('#find', '')
    p.select_option('#kind', '')
    p.select_option('#chapter', '')
    order = p.evaluate("[...document.querySelectorAll('.thumb')].map(b=>b.dataset.id)")
    ok('物語の順に並ぶ', order == p.evaluate('Shorts.list.map(e=>e.id)'))
    p.evaluate("document.querySelector('#cuts').scrollTop=0")
    # ---- 再生・停止・くりかえし ----
    p.keyboard.press('Home')
    p.wait_for_function(STAGE+'.Projector.time>.5')
    p.keyboard.press('Space')
    p.wait_for_timeout(150)
    held = s.time()
    p.wait_for_timeout(300)
    ok('一時停止で絵が止まる', s.time() == held and .4 < held < 3, held)
    p.click('#glass')
    p.wait_for_function("document.querySelector('#play').dataset.active==='play'&&"+STAGE+'.Projector.time>3.39', timeout=20000)
    ok('画面のタップで続きから終わりまで映す', abs(s.time()-3.4) < .01, s.time())
    p.click('#loop')
    p.click('#play')
    p.evaluate("()=>{window.turns=0;let last=0;const J="+STAGE+".Projector,f=()=>{if(J.time<last-.5)turns++;last=J.time;requestAnimationFrame(f);};f();}")
    p.wait_for_function('turns>=2', timeout=30000)
    ok('自動でくりかえす', p.get_attribute('#loop', 'aria-pressed') == 'true')
    p.click('#loop')
    p.click('#play')
    s.ready()
    # ---- 速度 ----
    ways = []
    for speed in ('.25', '2'):
        p.select_option('#speed', speed)
        p.click('[data-state="0"]')
        s.ready(0)
        p.click('#play')
        p.wait_for_function(STAGE+'.Projector.time>.1')
        a, t = s.time(), time.monotonic()
        p.wait_for_timeout(600)
        b, u = s.time(), time.monotonic()
        ways.append((b-a)/(u-t))
        p.click('#play')
        s.ready()
    p.select_option('#speed', '1')
    ok('速度を変えられる', .18 < ways[0] < .32 and ways[1] > 1.3, ways)
    # ---- シーク・コマ送り・状態 ----
    box = p.locator('#time').bounding_box()
    p.mouse.click(box['x']+box['width']*.5, box['y']+box['height']/2)
    s.ready()
    ok('シークバーの位置へ移る', 1.5 < s.time() < 1.9, s.time())
    p.mouse.click(box['x']+box['width']*.2, box['y']+box['height']/2)
    s.ready()
    ok('シークバーで戻れる', .55 < s.time() < .8, s.time())
    a = s.time()
    p.click('#forward')
    p.keyboard.press('.')
    s.ready(a+2/60)
    p.click('#back')
    s.ready(a+1/60)
    ok('1コマずつ進み、戻る', abs(s.time()-a-1/60) < .002, [a, s.time()])
    seen = []
    for key in '123':
        p.keyboard.press(key)
        p.wait_for_timeout(60)
        s.ready()
        seen.append(round(s.time(), 2))
    ok('開始・中間・終了を見られる', seen == [0, .8, 3.4], seen)
    # ---- 拡大・移動 ----
    p.keyboard.press('2')
    s.ready(.8)
    frame = p.locator('#frame').bounding_box()
    cx, cy = frame['x']+frame['width']*.35, frame['y']+frame['height']*.5
    p.mouse.move(cx, cy)
    for _ in range(4):
        p.mouse.wheel(0, -200)
    lens = p.evaluate(STAGE+'.Projector.lens')
    ok('ホイールで拡大する', lens['z'] > 2 and lens['x'] > .1, lens)
    p.mouse.down()
    p.mouse.move(cx+80, cy+30, steps=4)
    p.mouse.up()
    moved = p.evaluate(STAGE+'.Projector.lens')
    ok('ドラッグで移動する', moved['x'] > lens['x']+.03, [lens, moved])
    if shots:
        p.screenshot(path=shots/'zoom.png')
    p.mouse.dblclick(cx, cy)
    ok('ダブルクリックで戻る', p.evaluate(STAGE+'.Projector.lens.z') == 1)
    # ---- 映しかた ----
    p.keyboard.press('v')
    p.wait_for_timeout(100)
    p.click('#settings')
    p.select_option('#size', '844x390')
    p.click('#close')
    view = p.evaluate('()=>{const w='+STAGE+';return [w.innerWidth,w.innerHeight,w.HV.stage.view.w,w.document.body.classList.contains("solo"),w.document.querySelector("#talk p").textContent]}')
    ok('本編相当をスマホの大きさで映す', view[:4] == [844, 390, 844, False] and '手形' in view[4], view)
    if shots:
        p.screenshot(path=shots/'phone.png')
    # ---- PNG ----
    with p.expect_download() as d:
        p.click('#download')
    play = png(d.value.path())
    name = d.value.suggested_filename
    p.click('[data-mode="art"]')
    with p.expect_download() as d:
        p.keyboard.press('p')
    art = png(d.value.path())
    if shots:
        d.value.save_as(shots/d.value.suggested_filename)
    ok('PNGを書き出す', art == (3200, 1800) and play[0] >= 844 and name == '2-o1c-press-800-play.png', [art, play, name])
    # ---- 前後・台詞・場所 ----
    p.keyboard.press('ArrowRight')
    nxt = order[order.index('2-o1c-press')+1]
    p.wait_for_timeout(100)
    ok('次の作品へ', s.id() == nxt and ('id='+nxt) in p.url, [s.id(), p.url])
    p.click('#prev')
    p.wait_for_timeout(100)
    ok('前の作品へ戻る', s.id() == '2-o1c-press')
    p.keyboard.press('3')
    s.ready(3.4)
    ok('関連する台詞を示す', '三つの手形' in p.inner_text('#lines'), p.inner_text('#lines'))
    p.click('#lines li:not(.before) button')
    s.ready(0)
    ok('台詞の時刻へ移る', s.time() == 0)
    p.click('#source summary')
    p.wait_for_function("document.querySelector('#source dd')")
    source = p.inner_text('#source')
    ok('コードの行番号を示す', re.search(r'js/ch2-acting\.js:\d+', source) and '見つかりません' not in source, source)
    p.click('#source summary')
    # ---- 描き直し・URL・鑑賞 ----
    p.keyboard.press('2')
    s.ready(.8)
    p.evaluate("document.querySelector('#stage iframe').dataset.old=1")
    p.keyboard.press('r')
    p.wait_for_function("document.querySelector('#stage iframe:not([data-old])')")
    s.ready(.8)
    ok('同じ時刻のまま描き直す', s.id() == '2-o1c-press' and abs(s.time()-.8) < .01)
    p.click('#share')
    link = p.evaluate('navigator.clipboard.readText()')
    ok('時刻つきのURLを写す', link.endswith('?id=2-o1c-press&t=0.800'), link)
    p.click('#watch')
    p.wait_for_timeout(300)
    wide = p.locator('#frame').bounding_box()
    watching = not p.locator('header').is_visible() and wide['width'] > 1550
    p.keyboard.press('Escape')
    ok('鑑賞モードに入り、戻る', watching and p.locator('header').is_visible(), wide)
    # ---- 素早い選びなおし ----
    for i in (3, 20, 40, 60):
        p.evaluate("i=>document.querySelectorAll('.thumb')[i].click()", i)
        p.wait_for_timeout(40)
    p.wait_for_function("id=>"+STAGE+".Projector.entry?.id===id", arg=order[60], timeout=30000)
    ok('続けて選ぶと最後の一つを映す', s.id() == order[60])
    # ---- 音 ----
    s.go('?id=2-q1-bells&play=0')
    p.click('#sound')
    p.evaluate("()=>{const A="+STAGE+".HV.audio;window.rung=JSON.stringify(A.count);}")
    p.click('#again')
    p.wait_for_function(STAGE+'.Projector.time>1.5')
    rung = p.evaluate("()=>{const a=JSON.parse(rung),b="+STAGE+".HV.audio.count;return [1,2,3,4].map(i=>(b['bell'+i]||0)-(a['bell'+i]||0));}")
    ok('効果音が絵と一度ずつ鳴る', rung == [1, 1, 1, 1], rung)
    # ---- 画面の大きさ ----
    s.go('?id=2-j2-cheek&t=1.2')
    for w, h in SIZES:
        p.set_viewport_size({'width': w, 'height': h})
        p.wait_for_timeout(120)
        over, bad = p.evaluate(OUTSIDE)
        ok(f'{w}×{h} に収まる', not over and not bad, [over, bad])
        if shots:
            p.screenshot(path=shots/f'{w}x{h}.png')
    p.set_viewport_size({'width': 1600, 'height': 900})
    # 回想直後のショートを単独で開いた時、長編の字幕だけは舞台に出さず会話ログへ一度ずつ渡す。
    s.go('?id=2-j7-call&t=1.91')
    memory = p.evaluate("""()=>{const w=document.querySelector('#stage iframe').contentWindow;
      const C=w.Ch2,lines=C.lines(C.part('j7').intro).map(C.parse);
      const i=lines.findIndex(q=>q.cmd==='movie'&&q.a[0]==='founders');
      if(i<0)return false;
      return +lines[i].a[1]>0 && lines.slice(i+1,i+1+Number(lines[i].a[1])).every(({text})=>
        !w.Projector.lines.some(l=>l.text===text) && w.HV.ui.history.filter(l=>l[1]===text).length===1);
    }""")
    ok('長編⑥の字幕をショートで再演しない', memory)
    # ---- 通常ムービーとの行き来・記録 ----
    p.click('.reels a:first-child')
    p.wait_for_function('window.studio?.ready')
    normal = p.evaluate('studio.entry.id')
    p.click('.reels a:last-child')
    s.ready()
    ok('通常とショートを行き来する', normal == 'departure' and 'shorts.html' in p.url, [normal, p.url])
    after = p.evaluate("JSON.stringify(Object.entries(localStorage).sort())")
    ok('本編の記録と設定を変えない', after == before and '触らない' in after, [before, after])
    p.goto((ROOT/'lab/cinematics/shorts.html').as_uri())
    ok('直接開いた時は配信を案内する', '配信' in p.inner_text('#status'))


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('--shots', type=Path, help='確認用の画面を残すフォルダー')
    o = a.parse_args()
    if o.shots:
        o.shots.mkdir(parents=True, exist_ok=True)
    server, url = serve()
    errors = []
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as b:
        c = b.new_context(viewport={'width': 1600, 'height': 900}, permissions=['clipboard-read', 'clipboard-write'])
        p = c.new_page()
        p.on('pageerror', lambda e: errors.append(e.stack))
        p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        p.goto(url+'lab/cinematics/index.html')
        p.evaluate('r=>{for(const k in r)localStorage.setItem(k,r[k]);}', RECORD)
        s = Screen(p, url)
        check(s, o.shots)
    server.shutdown()
    errors = [e for e in errors if 'file://' not in e]
    s.ok('エラーが出ない', not errors, errors[:5])
    bad = [d for d in s.done if not d[1]]
    print(f'{len(s.done)}項目　問題 {len(bad)}件')
    raise SystemExit(bool(bad))


if __name__ == '__main__':
    main()
