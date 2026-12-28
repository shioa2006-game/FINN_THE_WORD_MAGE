"""3.0-G の自動検査。
  python -B tools/check.py              すべて（組ごとに分けて同時に実行。1分ほど）
  python -B tools/check.py desk place   一部だけ
組：keep（これまでの28種が変わらない） same form laws state scale（3.0-F と同じ検査を、今回の3種を足した31種に行う）
    unit（今回の3種だけの決めごと） reach（選ぶ形） place（本編の置き場所） desk size（画面） guide（統合の手順） swap（3.2.1 への差し込み）
1項目でも通らなければ終了コード1で終わる。模擬の検証であり、見た目の良し悪しは判定しない。"""
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from lab import lab, shared, ROOT, BASE, sync_playwright, ARGS

F = shared(); SOFT = F.SOFT; DIFF = "async a => { const im = new Image(); im.src = a; await im.decode(); const read = s => { const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(s, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; }; lab.paint(); const x = read(im), y = read(document.getElementById('picture')); if (x.length !== y.length) return 1; let n = 0; for (let i = 0; i < x.length; i += 4) if (Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])) > 2) n++; return n / (x.length / 4); }"  # 違う画素の割合
TOP = ROOT.parents[1]; NEW = ['pumpkin', 'roofkite', 'oldlamp']


def ask(page, body, arg=None):
    return F.ask(page, 'const NEW = A.UNIT1;' + body, arg)


def keep():
    """これまでの28種が、3.0-F の研究室と同じ画素・同じ選択の形・同じ倍率のままか"""
    code = r'''() => { const A = ObjectArt, W = A.stage, h = {}; for (const k of Object.keys(A.SCALE)) { if (['pumpkin', 'roofkite', 'oldlamp', 'tree'].includes(k)) continue; const T = A.kinds[k]; for (const st of Object.keys(W.STATES[k])) { const f = W.flags(k, st), r = A.resolve(k, f.s, f), o = { state: r.state, up: r.up, lod: 2, cache: false }, b = T.reach && r.up ? T.reach : T.box(T.shape(1, {}), o), cv = document.createElement('canvas'); cv.width = Math.ceil(b.x1 - b.x0 + 40); cv.height = Math.ceil(b.y1 - b.y0 + 40); const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(20 - b.x0, 20 - b.y0); A.paint(c, k, 1, o); const d = c.getImageData(0, 0, cv.width, cv.height).data; let v = 2166136261; for (let i = 0; i < d.length; i++) { v ^= d[i]; v = Math.imul(v, 16777619); } h[k + ' ' + st] = (v >>> 0) + JSON.stringify([r.state, r.rest, r.veil, A.lights(k, 1, o)]); cv.width = 0; } h[k + ' 倍率'] = A.scaleOf(k) + JSON.stringify([A.CONTACT[k], A.ROLE[k], A.reach(k, 1, { state: 'normal' }).outline]); } return h; }'''
    pic = r'''keys => keys.map(key => { const A = ObjectArt, W = A.stage, [k, st] = key.split(' '), T = A.kinds[k], f = W.flags(k, st), r = A.resolve(k, f.s, f), o = { state: r.state, up: r.up, lod: 2, cache: false }, b = T.reach && r.up ? T.reach : T.box(T.shape(1, {}), o), cv = document.createElement('canvas'); cv.width = Math.ceil(b.x1 - b.x0 + 40); cv.height = Math.ceil(b.y1 - b.y0 + 40); const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(20 - b.x0, 20 - b.y0); A.paint(c, k, 1, o); return Array.from(c.getImageData(0, 0, cv.width, cv.height).data); })'''
    old = (BASE / 'index.html').as_uri()
    with lab(args=SOFT, url=old) as page:
        a = page.evaluate(code)
    with lab(args=SOFT) as page:
        b = page.evaluate(code); diff = [k for k in a if a[k] != b.get(k)]; look = [k for k in diff if '倍率' not in k and a[k][a[k].index('['):] == b.get(k, '[')[b.get(k, '[').index('['):]]; mine = page.evaluate(pic, look[:40])
    # 画素の並びだけが違うものは、ブラウザーの丸め（3.0-F の alike と同じ基準）か本当の違いかを、絵を取り寄せて確かめる
    real = [k for k in diff if k not in look]
    if look:
        with lab(args=SOFT, url=old) as page:
            ok = F.ask(page, 'return arg[0].map((p, i) => alike(p, arg[1][i]));', [page.evaluate(pic, look[:40]), mine]); real += [k for k, v in zip(look, ok) if not v]
    return [('これまでの28種の絵・状態の対応・光・倍率・選ぶ形が、3.0-F のまま変わらない', len(a) > 250 and set(a) == set(b) and not real and len(look) <= 40, f'{len(a)}通り　違い{real[:5]}　丸めだけの差{len(look)}')]


def unit():
    with lab(args=SOFT) as page:
        r = ask(page, r'''const px = (k, o, q = 1) => make(k, 1, o, q, 14), diff = (p, q) => { let n = 0, m = 0; for (let i = 3; i < p.d.length; i += 4) { if (p.d[i] < 40 && q.d[i] < 40) continue; m++; if (Math.abs(lum(p.d, i - 3) - lum(q.d, i - 3)) > 18) n++; } return n / m; }, out = {};
          // 番号で絵が変わらない（物語に一つだけの物）
          out.one = NEW.filter(k => !A.kinds[k].unique || !alike(make(k, 1, {}).d, make(k, 9, {}).d));
          // 引っかかった姿・空の姿・地面の姿が、はっきり違う。空の姿は村の凧と同じ絵
          const solid = p => { let n = 0; for (let i = 3; i < p.d.length; i += 4) if (p.d[i] > 200) n++; return n; }, sky = A.kinds.kite; out.kite = { up: !alike(px('roofkite', { up: false }).d, px('roofkite', { form: 'land' }).d), area: [px('roofkite', {}), px('roofkite', { up: true }), px('roofkite', { form: 'land' })].map(solid) };
          const same = (() => { const pic = k => { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 240; const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(100, 150); A.paint(c, k, 1, { state: 'normal', up: true, lod: 2, cache: false }); return c.getImageData(0, 0, 200, 240).data; }; return alike(pic('kite'), pic('roofkite')); })(); out.sky = same;
          // 灯り：点灯・消灯・まぶしい・火・失った姿が、硝子の所の明るさか色で分かれる
          const glass = st => { const o = optOf('oldlamp', st), p = make('oldlamp', 1, o, 1, 14); let r = 0, g = 0, b = 0, n = 0; for (let y = -36; y < -18; y++) for (let x = -12; x < 12; x++) { const i = (Math.round(y - p.y) * p.w + Math.round(x - p.x)) * 4; r += p.d[i]; g += p.d[i + 1]; b += p.d[i + 2]; n++; } return [r, g, b].map(v => Math.round(v / n)); }; out.lamp = Object.fromEntries(['pale', 'normal', 'off', 'dazzle', 'fire'].map(k => [k, glass(k)]));
          out.lights = Object.fromEntries(['pale', 'normal', 'off', 'dazzle', 'fire', 'stone'].map(st => [st, A.lights('oldlamp', 1, optOf('oldlamp', st)).map(l => +(l.al * l.r).toFixed(0))[0] || 0]));
          // 古いランプと読書ランプが、輪郭だけで分かれるか（鎖）
          const w = k => { const m = A.body(k, 1, { state: 'off' }); let n = 0; for (const v of m.alpha) if (v) n++; return [Math.round(m.w / m.scale), n / m.scale ** 2]; }; out.shape = [w('rlamp'), w('oldlamp')].map(v => v.map(Math.round));
          // カボチャ：花の有無、枯れて葉が落ちる、大きさの登録
          out.flower = +diff(px('pumpkin', {}), px('pumpkin', optOf('pumpkin', 'bloom'))).toFixed(3); const b = A.kinds.pumpkin.box(A.kinds.pumpkin.shape(1)), dim = W.dim({ kind: 'pumpkin' }), q = A.reach('pumpkin', 1, { state: 'normal' }).outline, ext = i => Math.round(Math.max(...q.map(p => p[i])) - Math.min(...q.map(p => p[i]))); out.size = [dim, [ext(0), ext(1)]]; void b;
          // 割れた姿は氷と重なっても残る
          out.both = ['roofkite', 'pumpkin'].map(k => +diff(px(k, optOf(k, 'ice')), px(k, optOf(k, 'icehurt'))).toFixed(3)); return out;''')
        L = r['lamp']; far = lambda a, b: sum(abs(x - y) for x, y in zip(L[a], L[b]))
        pairs = {f'{a}/{b}': far(a, b) for a, b in (('pale', 'off'), ('normal', 'off'), ('normal', 'dazzle'), ('normal', 'fire'), ('pale', 'normal'))}
        return [('3種とも、番号を変えても同じ絵（物語に一つだけの物）', not r['one'], r['one']), ('屋根の凧は、引っかかった姿と地面の姿が別で、空の姿は村の凧と同じ', r['kite']['up'] and r['sky'], [r['kite'], r['sky']]),
                ('古いランプの点灯・消灯・まぶしい・火・失った姿が、硝子の色で見分けられる', all(v >= 40 for v in pairs.values()), pairs), ('光の強さは まぶしい＞点灯＞0 で、消灯・失った姿・石の姿は光らない', r['lights']['dazzle'] > r['lights']['normal'] > 0 and r['lights']['fire'] > 0 and not (r['lights']['off'] or r['lights']['pale'] or r['lights']['stone']), r['lights']),
                ('古いランプは、鎖のぶん読書ランプと輪郭が違う', r['shape'][1][0] >= r['shape'][0][0] + 15, r['shape']), ('カボチャの花が、面積の3%以上で見える', r['flower'] > .03, r['flower']), ('カボチャの本体が、登録寸法132×104の1割増し以内に収まる', all(v <= d * 1.1 for d, v in zip(*r['size'])), r['size']), ('割れた姿が、凍っても消えない', all(v > .015 for v in r['both']), r['both']), ('エラーなし', not page.errors, page.errors[:2])]


def reach():
    with lab(args=SOFT) as page:
        r = ask(page, r'''const bad = [], off = [], rows = {}; let n = 0; for (const k of NEW) for (const st of Object.keys(W.STATES[k])) { const o = optOf(k, st); if (/shade|gone/.test(o.state) || W.flags(k, st).s.hid) continue; n++; const q = A.reach(k, 1, o), m = A.body(k, 1, o); rows[k + ' ' + st] = [q.outline.length, q.simple.length, q.holes.length]; if (q.outline.length < 4 || q.outline.length > 160 || q.simple.length > q.outline.length) bad.push(k + st + q.outline.length); const i = Math.round((q.hit[1] - m.y) * m.scale) * m.w + Math.round((q.hit[0] - m.x) * m.scale); if (![0, 1, -1, m.w, -m.w].some(j => m.alpha[i + j])) off.push(`${k} ${st} ${q.hit}`);
            let a = 0, e = 0; const r2 = Math.round(2 * m.scale), on = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && m.alpha[y * m.w + x] > 0; for (let y = 0; y < m.h; y += 2) for (let x = 0; x < m.w; x += 2) { const v = on(x, y); if ([[r2, 0], [-r2, 0], [0, r2], [0, -r2]].some(([i, j]) => on(x + i, y + j) !== v)) continue; const h = A.reaching(q, m.x + (x + .5) / m.scale, m.y + (y + .5) / m.scale, 0), z = !!h && (h.how === 'solid' || h.how === 'clear'); if (v) a++; if (v !== z) e++; } if (e / a > .04) bad.push(`${k} ${st} 食い違い${(e / a * 100).toFixed(1)}%`); }
          const tip = A.reach('roofkite', 1, { state: 'normal' }), low = Math.max(...tip.outline.concat(...tip.parts).map(p => p[1])); return { n, bad, off, tail: low, rows };''')
        return [('3種の全部の状態で、輪郭と命中点が本体に合う', r['n'] >= 35 and not r['bad'] and not r['off'], [r['n'], r['bad'][:4], r['off'][:4]]), ('屋根の凧は、尾の先まで選べる', r['tail'] > 30, r['tail'])]


def place():
    """本編の js/places.js と同じ場所に置いているか。糸のからむ所に、本当に軒があるか"""
    text = (TOP / 'js' / 'places.js').read_text(encoding='utf-8'); real = {k: [int(v) for v in re.search(rf"T\('{k}', '\w+', (\d+), (\d+)", text).groups()] for k in NEW}
    with lab(args=SOFT) as page:
        r = page.evaluate(r'''() => { const A = ObjectArt, W = A.stage, V = A.view, out = {}; for (const spot in V.SPOTS) V.scene(V.base({ tab: 'place', spot }), 'f').items.forEach(q => { if (q.kind) out[q.kind] = [q.x, q.y, q.state, q.k]; }); const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900; const c = cv.getContext('2d', { willReadFrequently: true }); W.scene(c, { id: 'town', time: 'day', items: [], t: 0, lod: 2, q: 1, bg: true, fresh: true }); const k = out.roofkite[3] * .84, [sx, sy] = A.anchors('roofkite', 1, {}).snag, x = Math.round(1105 + sx * k), y = Math.round(344 + sy * k), beam = []; for (let i = -14; i <= 14; i++) beam.push([...c.getImageData(x, y + i, 1, 1).data].slice(0, 3)); return { out, at: [x, y], beam }; }''')
        brown = [i - 14 for i, (a, b, c) in enumerate(r['beam']) if a > b + 25 and b > c and a < 190]
        return [('3種とも、本編と同じ場所に置いて比べている', all(r['out'][k][:2] == real[k] for k in NEW), {k: [r['out'][k][:2], real[k]] for k in NEW}), ('古いランプは、本編と同じく光の言葉を失った姿で始まる', r['out']['oldlamp'][2] == 'pale' and "lost: ['lumi']" in text[text.index("'oldlamp'"):][:120], r['out']['oldlamp']), ('糸のからむ高さに、背景の軒の梁がある', 0 in brown and len(brown) >= 4, [r['at'], brown]), ('エラーなし', not page.errors, page.errors[:2])]


def desk():
    out = []; keep = "() => { lab.paint(); return document.getElementById('picture').toDataURL(); }"
    with lab(clean=False, args=SOFT) as page:
        r = page.evaluate(r'''async () => { const V = ObjectArt.view, bad = [], lum = v => { const q = v.map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return q[0] * .2126 + q[1] * .7152 + q[2] * .0722; }, rgb = t => t.match(/[\d.]+/g).map(Number), pale = new Set(); let n = 0, m = 0;
          const all = []; for (const kind of V.NEW) for (const ver of ['f', 'now', 'both']) for (const bg in V.BGS) all.push({ tab: 'state', kind, ver, bg }); for (const spot in V.SPOTS) for (const time in V.TIMES) for (const after of [false, true]) all.push({ tab: 'place', spot, time, after, ver: 'both' }); for (const pct in V.PCT) for (const ver of ['f', 'now']) all.push({ tab: 'scale', pct: +pct, ver }); for (const st of ['normal', 'ice', 'hurt', 'light', 'burnt', 'up']) { all.push({ tab: 'small', st, ring: true, bg: 'night' }, { tab: 'reach', st }); } for (const ver of ['f', 'now', 'both']) all.push({ tab: 'all', ver });
          for (const o of all) { n++; try { lab.render(o); } catch (e) { bad.push(JSON.stringify(o) + e.message); } }
          for (const t of Object.keys(lab.TABS)) { lab.change('tab', t); await new Promise(r => setTimeout(r, 250)); for (const b of document.querySelectorAll('button')) { const s = getComputedStyle(b); if (!b.offsetParent || b.disabled || !b.textContent.trim() || s.backgroundImage !== 'none') continue; const g = rgb(s.backgroundColor); if (g.length > 3 && g[3] < 1) continue; const p = lum(rgb(s.color)), q = lum(g), v = (Math.max(p, q) + .05) / (Math.min(p, q) + .05); m++; if (v < 4.5) pale.add(t + ' ' + b.textContent.trim()); } } return { n, bad, m, pale: [...pale], tabs: Object.keys(lab.TABS).length }; }''')
        out += [('選べる条件の組み合わせが、エラーなく描ける', r['n'] > 80 and not r['bad'] and not page.errors, [r['n'], r['bad'][:3], page.errors[:2]]), ('6つの画面で、ボタンの文字が地の色から読み取れる', r['tabs'] == 6 and r['m'] > 25 and not r['pale'], [r['tabs'], r['m'], r['pale']])]
        page.evaluate("lab.render({ tab: 'all' })"); page.wait_for_timeout(80); box = page.evaluate("(() => { const p = lab.projection, h = p.hit.find(q => q.kind === 'pumpkin'), r = document.getElementById('picture').getBoundingClientRect(); return [r.x + p.ox + (h.x + h.w / 2) * p.k, r.y + p.oy + (h.y + h.h / 2) * p.k]; })()")
        page.mouse.click(*box); page.wait_for_timeout(80); a = page.evaluate('[lab.s.tab, lab.s.kind]'); page.locator('#views button', has_text='並べる').click(); page.wait_for_timeout(60); b = page.evaluate('lab.s.ver'); out.append(('一覧のカボチャを押すと状態の画面に移り、本編の今と並べられる', a == ['state', 'pumpkin'] and b == 'both', [a, b]))
        page.keyboard.press('h'); a = page.evaluate("document.body.classList.contains('clean')"); page.keyboard.press('Escape'); b = page.evaluate("document.body.classList.contains('clean')")
        with page.expect_download() as d:
            page.locator('#png').click()
        out.append(('操作欄の表示・非表示とPNG保存', a and not b and d.value.suggested_filename.endswith('.png'), d.value.suggested_filename)); r = page.evaluate('Object.keys(localStorage).length + Object.keys(sessionStorage).length'); out.append(('本編の保存データに触れていない（保存領域が空のまま）', r == 0, r)); miss = []
        for c in ({'tab': 'state', 'kind': 'oldlamp', 'ver': 'both', 'bg': 'wood'}, {'tab': 'place', 'spot': 'pumpkin', 'time': 'dusk', 'after': True}, {'tab': 'small', 'bg': 'night', 'st': 'ice', 'ring': True}, {'tab': 'scale', 'pct': 130, 'grey': True}, {'tab': 'reach', 'st': 'hurt'}):
            page.evaluate('o => lab.render(o)', c); page.wait_for_timeout(60); a, q = page.evaluate(keep), page.evaluate('lab.query()'); page.goto((ROOT / 'index.html').as_uri() + '?' + q + '&still=1'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(250)
            # 「本編の今」の着色は 3.0-D の作業用の紙を使い回すので、前に大きい絵を描くと、縁の数百画素（0.02%ほど）だけ丸めが変わる
            e = page.evaluate(DIFF, a); far = page.evaluate("o => { lab.render(o); }", {**c, 'grey': not c.get('grey')}) or page.evaluate(DIFF, a)
            if e > .0005 or far < .01:  # far は対照。条件が違う画面を、同じと見なさないこと
                miss.append([q, e, far])
        out.append(('コピーしたURLから同じ画面を再現できる', not miss, miss)); page.goto((ROOT / 'index.html').as_uri() + '?tab=%3Cscript%3E&kind=__proto__&spot=x&st=x&pct=7&z=NaN&lod=99'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(100); out.append(('壊れたURLでも既定の画面で開く', not page.errors and page.evaluate('lab.s.tab') == 'all', page.errors[:2]))
    return out


def guide():
    """README の読み込み順だけで、本編の core.js と pen.js のあとに動くか"""
    text = (ROOT / 'README.md').read_text(encoding='utf-8'); mine = re.findall(r'<script src="(lab/[^"]+)"></script>', text); tags = re.findall(r'<script src="(lab/[^"]+)"></script>', (BASE / 'INTEGRATION_GUIDE.md').read_text(encoding='utf-8')); cut = next(i for i, t in enumerate(tags) if t.endswith('/studio.js')); errors = []
    body, last = mine[:3], mine[3:]
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=ARGS); page = b.new_page(); page.on('pageerror', lambda e: errors.append(str(e)[:200]))
        for f in ['js/core.js', 'js/pen.js', *tags[:cut], *body, *tags[cut:], *last]:
            page.add_script_tag(path=str(TOP / f))
        r = page.evaluate(r'''() => { const A = ObjectArt, c = document.createElement('canvas').getContext('2d'), bad = []; c.canvas.width = c.canvas.height = 700; A.bank.enter('試し'); A.bank.tick(); let n = 0; for (const kind of Object.keys(A.SCALE)) for (const s of [{}, { up: 1 }, { ice: 1, wet: 1 }, { stone: 1 }, { hurt: 1 }, { light: 1 }, { burnt: 1 }, { fire: 1 }]) { const r = A.resolve(kind, s, { pale: false }), o = { state: r.state, up: r.up, role: 'target', lod: 2, mag: 1, dark: true, small: A.isSmall(.5) }; c.save(); c.clearRect(0, 0, 700, 700); c.translate(350, 600); c.scale(A.scaleOf(kind, 265), A.scaleOf(kind, 265)); A.paint(c, kind, 1, o); A.live(c, kind, 1, { ...o, t: 1 }); A.glow(c, kind, 1, o); c.restore(); n++; if (!c.getImageData(250, 200, 200, 410).data.some((v, i) => i % 4 === 3 && v > 200)) bad.push(kind + r.state); } return { n, bad, kinds: Object.keys(A.SCALE).length }; }'''); b.close()
    return [('README の読み込み順だけで、3種を足した全素材を描ける', len(mine) == 4 and r['kinds'] == 32 and not errors and not r['bad'], [mine, r, errors[:2]])]


def swap():
    """3.2.1 の研究室へ、この版まで足して動かす。相手のファイルは書き換えない"""
    F.ROOT, F.PARTS = BASE, tuple(['../../' + ROOT.name + '/art/' + n for n in NEW]) + F.PARTS + ('../../' + ROOT.name + '/art/join',); return F.swap('room=library&mode=G')


JOBS = {'desk': [desk], 'swap': [swap], 'unit': [unit], 'reach': [reach], 'place': [place], 'keep': [keep], 'guide': [guide], 'scale': [F.scale], 'state': [lambda: F.state(0), lambda: F.state(1)], 'same': [lambda i=i: F.same(i) for i in range(2)], 'laws': [lambda i=i: F.laws(i) for i in range(2)], 'form': [lambda i=i: F.form(i) for i in range(3)],
        'size': [lambda a=a: F.size(*a) for a in ((1920, 1080, 1, False), (1280, 720, 1, False), (390, 844, 3, True), (844, 390, 2, True))]}

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); args = [a for a in sys.argv[1:] if not a.startswith('--')]; t0 = time.time(); ok = True; n = 0

    def go(job):
        try:
            return job()
        except Exception as e:  # 検査そのものの失敗も、不合格として出す
            return [('検査の途中で止まった', False, str(e)[:500])]
    with ThreadPoolExecutor(max(2, min(6, (os.cpu_count() or 4) // 2))) as pool:  # 計算機を使い切らない数に抑える
        for rows in pool.map(go, [j for k in (args or JOBS) for j in JOBS[k]]):
            for name, good, note in rows:
                ok &= bool(good); n += 1; print('○' if good else '×', name, note, flush=True)
    print(f'{n}項目　{time.time() - t0:.0f}秒　' + ('すべて通過' if ok else '不合格あり')); sys.exit(0 if ok else 1)
