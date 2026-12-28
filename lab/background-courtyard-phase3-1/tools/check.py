"""中庭の受け入れ検査。公開版も専用の一時ブラウザーだけで開く。"""
import argparse
from contextlib import nullcontext
from hashlib import sha256
from playwright.sync_api import sync_playwright
from bench import serve, ROOT, launch
from export import fingerprint


def check(browser, home, remote):
    page = browser.new_page(viewport=dict(width=1280, height=720), has_touch=True)
    errors, files = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append((r.status, r.url)) if r.status >= 400 else files.append(r.url))
    page.on('requestfailed', lambda r: errors.append((r.url, r.failure)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    # 本編データを入れず、アクセスそのものを数える。
    page.add_init_script("""window.storageCalls=[];
        for(const key of ['getItem','setItem','removeItem','clear']){
          const fn=Storage.prototype[key];
          Storage.prototype[key]=function(...args){storageCalls.push(key);return fn.apply(this,args)};
        }""")
    ev = page.evaluate

    def ready():
        page.wait_for_function("document.querySelector('#busy').hidden && !document.querySelector('#tabs').inert")
        assert not errors, errors

    def visit(url):
        res = page.goto(url, timeout=60000)
        assert res.status == 200, res.status
        ev("lab.ready")
        ready()

    def tab(key):
        page.click('[data-id="' + key + '"]')
        ready()
        assert ev('lab.s.mode') == key, key

    def tap(x, y):
        a = page.locator('#view').bounding_box()
        page.touchscreen.tap(a['x']+x*a['width']/1600, a['y']+y*a['height']/900)

    def untouched():
        assert ev('!localStorage.length && !storageCalls.length')

    visit(home)
    assert ev("lab.s.mode==='D' && lab.paint().moving===3 && lab.s.size===145")
    assert not any(x.endswith(('reference.png', 'academy.webp')) for x in files)
    print('D / scripts', ev('document.scripts.length'), 'initial responses', len(files), flush=True)
    tab('A')
    assert any(x.endswith('reference.png') for x in files)
    tab('B')
    for mode in ['ref', 'old', 'none']:
        page.select_option('#compare', mode)
        ready()
        if mode == 'none':
            break
        page.locator('#split').press('Home')
        page.locator('#split').press('End')
        assert ev('lab.s.split') == 100
        page.locator('#split').press('Home')
    page.select_option('#way','C')
    ready()
    assert any(x.endswith('academy.webp') for x in files)
    assert not ev('lab.metrics.fallback')
    # 層を変えても共通の拡大率・位置・境目が保たれることを確認。
    page.select_option('#compare','ref')
    ready()
    box=page.locator('#stage').bounding_box()
    x,y=box['x']+box['width']*.5,box['y']+box['height']*.5
    page.locator('#split').press('Home')
    page.evaluate("document.getElementById('split').value=50;document.getElementById('split').dispatchEvent(new Event('input'))")
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+80,y,steps=3)
    page.mouse.up()
    assert ev("lab.s.split>54")
    page.locator('#zoom').press('End')
    page.mouse.move(x+110,y)
    page.mouse.down()
    page.mouse.move(x+142,y+25,steps=3)
    page.mouse.up()
    assert ev("lab.s.zoom===4 && lab.s.dx>0 && lab.s.dy>0")
    page.click('#home')
    assert ev("lab.s.zoom===1 && lab.s.dx===0 && lab.s.dy===0")
    tab('C')
    assert len(ev('lab.paint().targets.map(v=>v.id)')) == 10
    page.select_option('#way','B')
    ready()
    tab('D')
    for n in (3, 6, 9):
        ev("n=>lab.apply({count:n,t:.4,play:false})", n)
        hit = ev("""()=>{const r=lab.paint();return [r.moving, r.targets.filter(
          p=>Crew.pick(p.x,p.y-p.h/2,.43)===p.id).length]}""")
        assert hit == [3 if n==3 else 4,n+10], hit
    ev("lab.apply({count:3,action:'relay'})")
    page.click('#restart')
    page.click('#next')
    assert abs(ev("lab.s.t")-1/60) < 1e-8
    page.click('#prev')
    assert ev('lab.s.t') == 0
    page.select_option('#speed','4')
    page.click('#play')
    page.wait_for_function('lab.s.t>.15')
    page.click('#play')
    assert ev('!lab.s.play')
    tab('F')
    assert ev('lab.paint(4).speaker') == 'lotta'
    tab('G')
    ev('lab.seek(13.58)')
    assert ev("lab.paint().moving===3")
    page.click('#restart')
    assert ev('lab.s.t===0')
    print('A-G / comparison, sizes, motion, C image OK', flush=True)
    tab('E')
    page.click('#full')
    ready()
    ev("lab.seek(.4)")
    tap(1443,784)
    ready()
    assert ev("lab.s.mode==='H' && lab.s.fx.history.length===1")
    ev('lab.seek(3.5)')
    assert ev("lab.paint().targets.find(v=>v.id==='stone').e.s.up") == 1
    page.click('#exit')
    ready()
    tab('H')
    page.set_viewport_size(dict(width=844,height=390))
    page.wait_for_timeout(320)
    ready()
    page.click('#full')
    ready()
    for key in ('rock','stone','lotta'):
        tap(*ev("id=>{const p=lab.paint().targets.find(v=>v.id===id);return [p.x,p.y-p.h/2]}",key))
    assert ev('lab.s.selected') == ['rock','stone','lotta'], ev('lab.s.selected')
    tap(1443,784)
    ready()
    ev("lab.seek(3.4)")
    assert ev("lab.paint().results.length===3 && !Crew.cast({...lab.s,t:.3})")
    page.click('#exit')
    ready()
    page.select_option('#spell','land')
    page.click('#castNow')
    ready()
    ev('lab.seek(6)')
    test = """()=>[1,2.1,2.1,5.5,3,9].map(t=>lab.paint(t).targets.find(o=>o.id==='lotta').e.s.up)"""
    assert ev(test) == [0,1,1,0,1,0]
    untouched()
    saved = ev('lab.url()')
    # OS のクリップボードに書き込まず、コピー処理に渡す値だけを取得する。
    ev("Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.savedText=s}})")
    page.click('#link')
    assert ev("window.savedText") == saved
    visit(saved)
    assert ev('!lab.s.play && lab.s.t===9 && lab.s.fx.history.length===2')
    assert ev(test) == [0,1,1,0,1,0]
    with page.expect_download() as data:
        page.click('#png')
    assert data.value.suggested_filename.endswith('.png')
    page.click('#reset')
    ready()
    assert ev('!lab.s.fx.history.length && lab.s.t===0')
    for label,key,prop in [('凍結','puddle','ice'),('開花','bush','flower'),('着火','tree','fire'),('石を拡大','stone','size')]:
        page.get_by_role('button',name=label,exact=True).click()
        ready()
        page.click('#castNow')
        ready()
        assert ev("""([id,prop])=>{lab.seek(lab.s.fx.history.at(-1).at+3.4);
          const e=lab.paint().targets.find(v=>v.id===id).e;return prop==='size'?e.size>e.size0:!!e.s[prop]}""",[key,prop]), key
    print('E-H / touch, spells, replay, URL, PNG OK',flush=True)
    page.click('[data-id="I"]')
    page.click('#warn [value="cancel"]')
    assert ev("lab.s.mode==='H'")
    page.click('[data-id="I"]')
    page.click('#warn [value="open"]')
    page.wait_for_function("lab.s.mode==='I'")
    ready()
    assert ev("lab.s.story==='shadows' && lab.s.dusk")
    ev("lab.seek(0)")
    def sky():
        return ev("""()=>{const cv=lab.canvas;
          return cv.getContext('2d').getImageData(cv.width*.5,cv.height*156/900,1,1).data.toString()}""")
    empty = sky()
    page.select_option('#story','rise')
    ready()
    ev('lab.seek(0)')
    assert sky()==empty
    ev('lab.seek(6.5)')
    unlit = sky()
    assert unlit != empty
    page.select_option('#story','lit')
    ready()
    ev('lab.seek(1)')
    assert sky()!=unlit
    tab('J')
    assert ev('!lab.s.dusk')
    page.click('#run')
    page.wait_for_function('!!lab.report',timeout=60000)
    assert ev("lab.report.split(' fps').length===6 && lab.s.mode==='J'"), ev("lab.report")
    if not remote:
        tab('E')
        for w,h in [(390,844),(844,390),(1024,768),(1280,720),(1920,1080),(2560,1440)]:
            page.set_viewport_size(dict(width=w,height=h))
            page.wait_for_timeout(330)
            ready()
            assert ev("document.documentElement.scrollWidth<=innerWidth+1"), w
            page.click('#full')
            ready()
            assert ev("""()=>{const a=lab.canvas.getBoundingClientRect();return a.x>=-1&&a.y>=-1&&
                a.right<=innerWidth+1&&a.bottom<=innerHeight+1&&Math.abs(a.width/a.height-16/9)<.002}"""),w
            page.click('#exit')
            ready()
    untouched()
    assert not errors,errors
    print('I-J / gated scene, light, performance, storage OK / errors 0',flush=True)
    page.close()
    if not remote:
        # 意図的な欠損は通常の通信検査から分ける。本番には送らない。
        fail=browser.new_page()
        fail.route('**/academy.webp',lambda route: route.abort())
        fail.goto(home+'?mode=B&way=C&play=0')
        fail.evaluate("lab.ready")
        assert fail.evaluate("lab.metrics.fallback && lab.metrics.mid>0 && lab.metrics.bytes>0")
        fail.close()
        print('local / missing image fallback OK',flush=True)


if __name__=='__main__':
    opts=argparse.ArgumentParser()
    opts.add_argument('--url')
    url=opts.parse_args().url
    assert (ROOT/'docs/mid.sha256').read_text().splitlines()==[
        fingerprint(),sha256((ROOT/'academy.webp').read_bytes()).hexdigest()]
    with (nullcontext(url) if url else serve()) as address, sync_playwright() as pw:
        b=launch(pw)
        try:
            check(b,address,bool(url))
        finally:
            b.close()
