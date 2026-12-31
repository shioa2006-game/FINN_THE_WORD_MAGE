"""制作室の動作検査。全オブジェクト・全言葉ボタン・全場面（進みぐあい × 背景の姿）・全資料・せまい画面・動きをおさえる設定。
  python -B tools/studio_check.py [--url 公開先]"""
import sys
from concurrent.futures import ThreadPoolExecutor
from contextlib import nullcontext
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).parent)); from serve import local, ARGS
sys.stdout.reconfigure(encoding='utf-8'); a = sys.argv[1:]; url = a[a.index('--url') + 1] if '--url' in a else None
WAIT = '() => window.Studio && Studio.read && document.querySelector("#tname").textContent !== undefined'
THINGS = '''async () => { const W = ObjectArt.tower, bad = []; let n = 0, w = 0; Studio.now.run = false; for (const id of W.kinds) { location.hash = '#things/' + id; await new Promise(r => setTimeout(r)); if (document.querySelector('#tid').textContent !== id) Studio.thing(id); const s = document.querySelector('#states').children.length; if (s < 2) bad.push(id + ' 姿なし'); for (const q of ['#states button', '#words button', '#seeds button']) for (let i = 0; i < document.querySelectorAll(q).length; i++) { const b = document.querySelectorAll(q)[i]; if (b.disabled || b.textContent === 'ノン') continue; b.click(); n++; if (q[1] === 'w' && b.textContent !== 'もとに もどす') { w++; const t = document.querySelector('#said').textContent; if (!t || /undefined|null|NaN|\\{/.test(t)) bad.push(id + ' ' + b.textContent + ' … ' + t); } } } Object.keys(Ch2.places).forEach(k => { if (!Ch2.places[k].name && !(HV.scenes[k] || {}).name) bad.push('場所の名がない ' + k); }); return { kinds: W.kinds.length, clicks: n, words: w, bad }; }'''
BOOK = '''() => { const bad = []; let n = 0, len = 0; for (const id of Object.keys(Studio.pages)) { Studio.read(id); const t = document.querySelector('#page').innerText; n++; len += t.length; const m = t.match(/.{0,24}(undefined|NaN|\\[object|=>|function).{0,24}/); if (m) bad.push(id + ' … ' + m[0]); if (t.length < 60) bad.push(id + ' みじかい ' + t.length); } return { pages: n, chars: len, bad }; }'''
SCENES = '''async ([part, parts]) => { const S = SceneStage, C = Ch2, c = document.createElement('canvas').getContext('2d'); c.canvas.width = 1600; c.canvas.height = 900; const bad = [], slow = []; let n = 0; const ids = S.backdrop.filter(g => C.places[g.id]).filter((g, i) => i % parts === part); for (const g of ids) { const seen = new Set(); for (const act of g.actions) { await S.ready(g.id, act); for (const p of C.parts()) { const w = S.world(p.id); if (!C.openNow(w, g.id)) continue; let l; try { l = S.ents(g.id, w); const key = act + l.map(e => e.id).join(); if (seen.has(key)) continue; seen.add(key); S.draw(c, g.id, act, 1.3, l, { calm: true }); const t0 = performance.now(); for (let i = 0; i < 3; i++) S.draw(c, g.id, act, 1.4 + i * .05, l, {}); c.getImageData(0, 0, 1, 1); slow.push([(performance.now() - t0) / 3, g.id + ':' + act + '/' + p.id]); n++; const lost = l.filter(e => (C.things[e.kind] || !HV.things[e.kind]) && !ObjectArt.kinds[S.type(e)] && !S.prop(e) && !S.people(e) && !['fin', 'lotta', 'nils'].includes(e.kind)).map(e => e.kind); if (lost.length) bad.push(g.id + '/' + p.id + ' 絵のない物 ' + [...new Set(lost)]); } catch (e) { bad.push(g.id + ':' + act + '/' + p.id + ' ' + e); } } } await new Promise(r => setTimeout(r)); } slow.sort((a, b) => b[0] - a[0]); return { places: ids.map(g => g.id), n, bad: [...new Set(bad)], slow: slow.slice(0, 3).map(([t, k]) => k + ' ' + t.toFixed(1) + 'ms') }; }'''
def job(base, what):
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=ARGS); err = []; w, h, rm = (390, 844, 'reduce') if what == 'narrow' else (1440, 900, 'no-preference'); pg = b.new_page(viewport={'width': w, 'height': h}, reduced_motion=rm); pg.set_default_timeout(150000)
        pg.on('pageerror', lambda e: err.append(str(e)[:400])); pg.on('console', lambda m: err.append(m.text[:200]) if m.type == 'error' else None); pg.on('response', lambda r: err.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        pg.goto(base + 'index.html#' + ('book/s-w1' if what != 'things' else 'things/towerdoor')); pg.wait_for_function(WAIT); r = None
        if what == 'things': r = pg.evaluate(THINGS)
        elif what == 'book': r = pg.evaluate(BOOK)
        elif what == 'narrow':
            r = {'over': []}
            for q in ['things/seventea', 'things/icefall', 'scenes/town', 'book/tags', 'book/fights', 'book/reacts', 'book/s-j6']:
                pg.goto(base + 'index.html#' + q); pg.wait_for_timeout(500); x = pg.evaluate('() => document.documentElement.scrollWidth - innerWidth')
                if x > 1: r['over'].append(f'{q} +{x}')
            r['still'] = pg.evaluate('() => !Studio.now.run && !Studio.scene.run'); r['saved'] = pg.evaluate('() => Object.keys(localStorage).length')
        else: r = pg.evaluate(SCENES, [int(what[1:]), 3])
        b.close(); return what, r, err
with (nullcontext(url) if url else local()) as base, ThreadPoolExecutor(3) as ex:
    failed = False
    for what, r, err in ex.map(lambda k: job(base, k), ['things', 'book', 'narrow', 's0', 's1', 's2']):
        print(what, {k: v for k, v in r.items() if k != 'bad'})
        if r.get('bad'):
            print('   気になる所', len(r['bad']), *r['bad'][:14], sep='\n     ')
            failed = True
        if err:
            print('   エラー', len(err), err[:3])
            failed = True
        if what == 'narrow' and (r['over'] or not r['still'] or r['saved']):
            failed = True
    if failed:
        raise SystemExit(1)
