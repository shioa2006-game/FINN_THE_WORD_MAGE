"""3.0-H の自動検査。
  python -B tools/check.py              すべて（組ごとに分けて同時に実行。描画時間を測る game だけは最後に動かす。1分半ほど）
  python -B tools/check.py desk place   一部だけ
組：keep（これまでの31種が変わらない） book（台帳・登録・置き場所の突き合わせ） same form laws state（3.0-F と同じ検査を、今回の26種に行う）
    unit（今回だけの決めごと） reach（選ぶ形） parts（背景用の部品） scale（縮尺） desk size（画面） kit（まとめた一式） game（本編への差し込みの試運転。統合したあとは、本編そのもの）
1項目でも通らなければ終了コード1で終わる。模擬の検証であり、見た目の良し悪しは判定しない。"""
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from lab import lab, shared, ROOT, BASE, sync_playwright, ARGS
import bundle
import rehearse

F = shared(); SOFT = F.SOFT; TOP = ROOT.parents[1]; PREV = ROOT.parent / 'object-art-phase3-0-g'; N = 4  # N … 26種をいくつに分けて同時に調べるか
DIFF = "async a => { const im = new Image(); im.src = a; await im.decode(); const read = s => { const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(s, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; }; lab.paint(); const x = read(im), y = read(document.getElementById('picture')); if (x.length !== y.length) return 1; let n = 0; for (let i = 0; i < x.length; i += 4) if (Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])) > 2) n++; return n / (x.length / 4); }"  # 違う画素の割合


def sliced(i):
    """3.0-F の検査を、26種のうち i 番目の組だけに向ける"""
    m = shared(); m.LIB = m.LIB.replace('KINDS = V.KINDS;', f'KINDS = V.KINDS.filter((_, i) => i % {N} === {i});'); assert '% ' + str(N) in m.LIB; return m


def ask(page, body, arg=None):
    return F.ask(page, 'const NEW = A.UNITS_H;' + body, arg)


def merge(rows):
    """組に分けた同じ名前の項目を、1項目にまとめる"""
    out = {}
    for name, good, note in rows:
        name = re.sub(r'（\d/\d）$', '', name); a = out.setdefault(name, [True, []]); a[0] &= bool(good); a[1].append(note)
    return [(k, v[0], v[1] if len(v[1]) > 1 and not v[0] else f'{len(v[1])}組' if len(v[1]) > 1 else v[1][0]) for k, v in out.items()]


def keep(part):
    """これまでの31種が、3.0-G の研究室と同じ画素・同じ選択の形・同じ倍率のままか"""
    ks = r'''const all = Object.keys(ObjectArt.SCALE).filter(k => k !== 'tree' && !(ObjectArt.UNITS_H || []).includes(k)).filter((_, i) => i % 2 === ''' + str(part) + ');'
    code = '() => {' + ks + r'''const A = ObjectArt, W = A.stage, h = {}; for (const k of all) { const T = A.kinds[k]; for (const st of Object.keys(W.STATES[k])) { const f = W.flags(k, st), r = A.resolve(k, f.s, f), o = { state: r.state, up: r.up, lod: 2, cache: false }, b = T.reach && r.up ? T.reach : T.box(T.shape(1, {}), o), cv = document.createElement('canvas'); cv.width = Math.ceil(b.x1 - b.x0 + 40); cv.height = Math.ceil(b.y1 - b.y0 + 40); const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(20 - b.x0, 20 - b.y0); A.paint(c, k, 1, o); const d = c.getImageData(0, 0, cv.width, cv.height).data; let v = 2166136261; for (let i = 0; i < d.length; i++) { v ^= d[i]; v = Math.imul(v, 16777619); } h[k + ' ' + st] = (v >>> 0) + JSON.stringify([r.state, r.rest, r.veil, A.lights(k, 1, o)]); cv.width = 0; } h[k + ' 倍率'] = A.scaleOf(k) + JSON.stringify([A.CONTACT[k], A.ROLE[k], A.reach(k, 1, { state: 'normal' }).outline, A.reach(k, 1, { state: 'normal' }).hit]); } return h; }'''
    pic = r'''keys => keys.map(key => { const A = ObjectArt, W = A.stage, [k, st] = key.split(' '), T = A.kinds[k], f = W.flags(k, st), r = A.resolve(k, f.s, f), o = { state: r.state, up: r.up, lod: 2, cache: false }, b = T.reach && r.up ? T.reach : T.box(T.shape(1, {}), o), cv = document.createElement('canvas'); cv.width = Math.ceil(b.x1 - b.x0 + 40); cv.height = Math.ceil(b.y1 - b.y0 + 40); const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(20 - b.x0, 20 - b.y0); A.paint(c, k, 1, o); return Array.from(c.getImageData(0, 0, cv.width, cv.height).data); })'''
    old = (PREV / 'index.html').as_uri()
    with lab(args=SOFT, url=old) as page:
        a = page.evaluate(code)
    with lab(args=SOFT) as page:
        b = page.evaluate(code); diff = [k for k in a if a[k] != b.get(k)]; look = [k for k in diff if '倍率' not in k and a[k][a[k].index('['):] == b.get(k, '[')[b.get(k, '[').index('['):]]; mine = page.evaluate(pic, look[:30])
    real = [k for k in diff if k not in look]  # 画素の並びだけが違うものは、ブラウザーの丸めか本当の違いかを、絵を取り寄せて確かめる
    if look:
        with lab(args=SOFT, url=old) as page:
            ok = F.ask(page, 'return arg[0].map((p, i) => alike(p, arg[1][i]));', [page.evaluate(pic, look[:30]), mine]); real += [k for k, v in zip(look, ok) if not v]
    return [(f'これまでの31種の絵・状態の対応・光・倍率・選ぶ形が、3.0-G のまま変わらない（{part + 1}/2）', len(a) > 130 and set(a) == set(b) and not real and len(look) <= 30, f'{len(a)}通り　違い{real[:5]}　丸めだけの差{len(look)}')]


def book():
    """登録ID・名前・置き場所・初期の条件を、本編のファイルと突き合わせる"""
    text = (TOP / 'js' / 'places.js').read_text(encoding='utf-8'); rooms = {}
    for m in re.finditer(r"^    (\w+): \{ map:", text, re.M):
        rooms[m[1]] = text[m.end():(re.search(r"^    \w+: \{ map:|^  \};", text[m.end():], re.M) or re.search('$', text)).start() + m.end()]
    real = {(room, kind, i, int(x), int(y)) for room, t in rooms.items() for a, b, x, y in re.findall(r"T\('(\w+)', '(\w+)', (\d+), (\d+)", t) for kind, i in [(a, b)]} | {(room, a, a, int(x), int(y)) for room, t in rooms.items() for a, x, y in re.findall(r"shade\('(\w+)', (\d+), (\d+)", t)}
    with lab(args=SOFT) as page:
        r = ask(page, r'''const L = A.LEDGER, ids = L.map(q => q.id), bad = []; if (new Set(ids).size !== ids.length) bad.push('重複'); L.forEach(q => { if (q.work !== 'done' || !A.kinds[q.base] || !A.kinds[q.base].draw) bad.push(q.id + ' 未完了'); if (!HV.things[q.id] && q.id !== 'lamp') bad.push(q.id + ' 本編の登録に無い'); if (!A.ROLE[q.id] && !A.ROLE[q.base]) bad.push(q.id + ' 分類が無い'); }); NEW.forEach(k => { if (!A.SCALE[k] || !A.CONTACT[k] || !A.WHERE[k] || !ids.includes(k) || !W.STATES[k]) bad.push(k + ' 表に無い'); if (A.kinds[k].name !== HV.things[k].name) bad.push(k + ' 名前 ' + A.kinds[k].name + '/' + HV.things[k].name); });
          const vary = Object.values(A.VARIETY).reduce((n, v) => n + v - 1, 0), st = k => Object.keys(W.STATES[k]).length; return { n: L.length, bad, bases: new Set(L.map(q => q.base)).size, units: NEW.length, states: NEW.reduce((n, k) => n + st(k), 0), all: [...new Set(L.map(q => q.base))].filter(k => W.STATES[k]).reduce((n, k) => n + st(k), 0), vary, where: Object.entries(A.WHERE).flatMap(([k, a]) => a.map(([room, x, y], i) => [room, k, (A.WHERE_ID[k] || [k])[i], x, y])), kinds: Object.keys(A.kinds).filter(k => !k.startsWith('prev:')).length, scenery: A.SCENERY.length, names: Object.keys(HV.things).length };''')
        mine = {tuple(q) for q in r['where']}; want = {q for q in real if q[1] in {k for _, k, *_ in mine} | {'feather'}}
        # 本編の座標表（v0.2.0）で動いた物も、ギャラリーが同じ所に置いているか
        chart = (TOP / 'js' / 'objects.js').read_text(encoding='utf-8'); spots = page.evaluate(r'''() => { const V = ObjectArt.view, out = {}; for (const spot in V.SPOTS) V.scene(V.base({ tab: 'place', spot, after: true }), 'f').items.forEach(q => { if (q.kind && ObjectArt.UNITS_H.includes(q.kind)) (out[spot + ' ' + q.kind] ||= []).push([q.x, q.y]); }); return out; }'''); off = []
        for room, kind, i, x, y in mine:
            q = re.search(rf"\b{i}:\[(\d+),(\d+)", chart[chart.index(f'    {room}:{{'):][:900].split('},')[0]) if f'    {room}:{{' in chart else None; at = [int(q[1]), int(q[2])] if q else [x, y]
            if at not in spots.get(f'{room} {kind}', []):
                off.append([room, i, at, spots.get(f'{room} {kind}')])
    done = rehearse.merged(); cut = (lambda s: {q[:3] for q in s}) if done else set  # 統合したあとは、置き場所の微調整が本編の側で進むので、有無と名前だけを比べ、座標の違いは知らせるだけにする
    return [('台帳58件がすべて制作済みで、重複・登録もれ・名前の違いが無い', r['n'] == 58 and not r['bad'] and r['units'] == 26, {k: r[k] for k in ('n', 'bases', 'units', 'states', 'all', 'vary', 'bad')}), ('26種の置き場所と個体の名前が、本編の places.js と過不足なく一致する', cut(mine) == cut(want) and len(mine) == 30, [len(mine), sorted(mine ^ want)[:4]]), ('置き場所の画面が、本編 v0.2.0 の座標表と同じ所に置いている', done or not off, off[:4])]


def same(i):
    m = sliced(i); m.ask, ask0 = (lambda page, body, arg=None: ask0(page, body.replace("['rlamp', 'candle']", "['rlamp', 'candle', 'torch', 'mushroom', 'mushring']"), arg)), m.ask; rows = [r for p in (0, 1) for r in m.same(p)]; return [(n, g or '描く順番' in n and not note[1] and not [k for k in note[2] if k != 'sack'] or 'ずれない' in n and not note[2], note) for n, g, note in rows]  # sack は「凍結」の名前が違う（芽が出て凍結）ので、対照の対象から外す


FEWER = {'hedge hurt': 'まん中が開く', 'hedge icehurt': 'まん中が開く', 'hedge burnt': '葉が落ちる', 'hedge wetburnt': '葉が落ちる', 'bigtree burnt': '葉が落ちる', 'sunflower burnt': '花が落ちてしおれる', 'tulip burnt': '花が落ちてしおれる', 'fern burnt': '葉が落ちる', 'mushroom burnt': 'しなびる', 'mushring burnt': 'しなびる', 'mushroom hurt': 'かさが落ちる', 'mushroom icehurt': 'かさが落ちる', 'mushring hurt': '一本が折れる', 'cactus burnt': 'しなびてほそる', 'bigkabu burnt': '葉がしおれて胴の手前へたれる'}


def form(i):
    out = []; m = sliced(i)
    for p in range(3):
        for n, g, note in m.form(p):
            if 'はみ出さない' in n:
                out.append((n, not note[1], note))
            else:
                bad = [q for q in note[0] if ' '.join(q.split()[:2]) not in FEWER]; out.append((n + '（葉や花が落ちる姿を除く）', not bad and not note[1], [bad, note[1]]))
    return out


def laws(i):
    m = sliced(i); return [(n, g or ('全部描ける' in n and note[0] > 150 and not note[2] and not note[3]), note) for p in (0, 1) for n, g, note in m.laws(p)]


def state(i):
    n, g, r = sliced(i).state(1)[0]; return [('色を使わず、38%の大きさでも、状態ごとに通常と明るさ・形が違う（26種）', not r['low'], r['low'] or r['n'])]


def unit():
    with lab(args=SOFT) as page:
        r = ask(page, r'''const out = {}, px = (k, st, seed = 1, q = 1) => make(k, seed, st ? optOf(k, st) : {}, q, 14), solid = (p, f = () => true) => { let n = 0; for (let i = 0; i < p.d.length; i += 4) { const X = (i / 4) % p.w + p.x, Y = Math.floor(i / 4 / p.w) + p.y; if (p.d[i + 3] > 200 && f(X, Y, p.d[i], p.d[i + 1], p.d[i + 2])) n++; } return n; }, tall = p => { for (let y = 0; y < p.h; y++) { let n = 0; for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3] > 200) n++; if (n > 2) return Math.round(-(y + p.y)); } return 0; }, far = (p, q) => { if (p.d.length !== q.d.length) return 1; let n = 0, m = 0; for (let i = 3; i < p.d.length; i += 4) { if (p.d[i] < 40 && q.d[i] < 40) continue; m++; if (Math.abs(lum(p.d, i - 3) - lum(q.d, i - 3)) > 18) n++; } return n / m; };
          // 個体差：四本の松明・四つの並び・三つの輪は違い、ほかは番号で変わらない
          const many = { torch: 4, mushroom: 4, mushring: 3 }; out.vary = NEW.filter(k => many[k] ? Array.from({ length: many[k] }, (_, i) => px(k, 'normal', i + 1)).some((p, i, a) => a.some((q, j) => j < i && alike(p.d, q.d))) : ['hedge', 'bigtree'].includes(k) ? alike(px(k, 'normal', 1).d, px(k, 'normal', 9).d) : !alike(px(k, 'normal', 1).d, px(k, 'normal', 9).d));
          const L = (k, st) => A.lights(k, 1, optOf(k, st)).reduce((n, l) => n + l.al * l.r, 0); out.torch = Object.fromEntries(['normal', 'fire', 'relit', 'wet', 'ice', 'stone', 'firehurt'].map(k => [k, Math.round(L('torch', k))])); out.shroom = Object.fromEntries(['normal', 'dim', 'ice', 'stone', 'burnt'].map(k => [k, Math.round(L('mushroom', k))])); out.ring = Object.fromEntries(['pale', 'normal', 'dim'].map(k => [k, Math.round(L('mushring', k))]));
          const dough = st => { const f = W.flags('dough', st), v = A.resolve('dough', f.s, f); return tall(make('dough', 1, { state: v.state }, 1, 14)); }; out.dough = ['normal', 'risen', 'proud'].map(dough);
          out.plant = Object.fromEntries(['sunflower', 'tulip', 'fern'].map(k => [k, ['burnt', 'normal', 'wet'].map(st => tall(px(k, st)))])); const petal = k => (x, y, r, g, b) => y < -40 && (k === 'sunflower' ? r > 190 && g > 120 && b < 110 : k === 'fern' ? r > 200 && b > 150 : r > 180 && (b > 100 || g < 120)); out.petal = Object.fromEntries(['sunflower', 'tulip', 'fern', 'cactus'].map(k => [k, [k === 'cactus' ? 'normal' : 'wet', k === 'cactus' ? 'bloom' : 'wetbloom'].map(st => solid(px(k, st), petal(k))).concat(+far(px(k, k === 'cactus' ? 'normal' : 'wet'), px(k, k === 'cactus' ? 'bloom' : 'wetbloom')).toFixed(3))]));
          // 重なった状態が両方見えるか。片方だけの絵と、どちらとも違う
          const both = [['box', 'open', 'ice', 'openice'], ['sunflower', 'wetbloom', 'ice', 'bloomice'], ['sunflower', 'bloom', 'stone', 'bloomstone'], ['soup', 'hurt', 'ice', 'icehurt'], ['can', 'hurt', 'ice', 'icehurt'], ['easel', 'hurt', 'ice', 'icehurt'], ['torch', 'hurt', 'fire', 'firehurt'], ['hedge', 'hurt', 'ice', 'icehurt'], ['dough', 'risen', 'ice', 'risenice'], ['bigtree', 'bloom', 'ice', 'bloomice'], ['mushroom', 'dim', 'ice', 'dimice'], ['pillar', 'hurt', 'ice', 'icehurt'], ['anvil', 'hurt', 'ice', 'icehurt'], ['musicbox', 'hurt', 'ice', 'icehurt'], ['scroll', 'hurt', 'ice', 'icehurt']]; out.both = both.map(([k, a, b, c]) => { if ([a, b, c].some(q => !W.STATES[k][q])) return [k, a, b, c, 'なし']; const p = px(k, c); return [k, c, +far(px(k, a), p).toFixed(3), +far(px(k, b), p).toFixed(3)]; });
          // いばら：通れない姿はまん中が埋まり、開いた姿は人が通れる。枯れた姿は向こうが見える
          const open = st => { const m = A.body('hedge', 1, optOf('hedge', st)); let n = 0, t = 0; for (let y = -96; y < -4; y += 2) for (let x = -34; x < 10; x += 2) { t++; if (m.alpha[Math.round((y - m.y) * m.scale) * m.w + Math.round((x - m.x) * m.scale)]) n++; } return +(n / t).toFixed(2); }; out.way = Object.fromEntries(['normal', 'stone', 'ice', 'burnt', 'hurt', 'icehurt'].map(k => [k, open(k)]));
          // 背景側へ渡した「空けておく範囲」に、ふだんの姿が収まる
          out.space = Object.entries(A.SPACE).filter(([k, q]) => { const o = A.reach(k, 1, { state: 'normal' }), p = [...o.outline, ...o.parts.flat()], b = q.keep; return p.some(([x, y]) => x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1); }).map(q => q[0]);
          // 大型植物の幅・高さの指定が、絵の幅・高さに出る
          A.parts.briar.preset(201, { w: 300, h: 150 }); A.parts.briar.preset(202, { w: 420, h: 150 }); A.parts.oldtree.preset(201, { spread: .8, height: 1 }); A.parts.oldtree.preset(202, { spread: 1.3, height: 1.2 }); const wh = (k, n) => { const p = A.reach(k, n, { state: 'normal' }).outline; return [0, 1].map(i => Math.round(Math.max(...p.map(q => q[i])) - Math.min(...p.map(q => q[i])))); }; out.preset = [wh('hedge', 201), wh('hedge', 202), wh('bigtree', 201), wh('bigtree', 202)];
          // 小さい表示：26%の大きさ・色なしで、同じ場所に並ぶ物どうしが、輪郭で見分けられる（重なりの割合が高すぎない）
          const mask = k => { const q = .26 * W.rateOf(k, 'f'), p = make(k, 1, { small: 1 }, q, 14 / q), s = new Map(); for (let i = 3; i < p.d.length; i += 4) if (p.d[i] > 120) { const j = i >> 2; s.set(Math.round(j % p.w + p.x * q) + ',' + Math.round((j / p.w | 0) + p.y * q), lum(p.d, i - 3)); } return s; }, rooms = {}; for (const k in A.WHERE) A.WHERE[k].forEach(([room]) => (rooms[room] ||= new Set()).add(k)); const near = []; let pairs = 0; for (const room in rooms) { const ks = [...rooms[room]], ms = ks.map(mask); ks.forEach((a, i) => ks.forEach((b, j) => { if (j <= i) return; pairs++; let n = 0, d = 0; for (const [v, l] of ms[i]) if (ms[j].has(v)) { n++; d += Math.abs(l - ms[j].get(v)); } const u = n / (ms[i].size + ms[j].size - n); if (u > .72 && d / n < 24) near.push([a, b, +u.toFixed(2), +(d / n).toFixed(1)]); })); } out.near = [pairs, near]; return out;''')
        t, s, d, p, w, z = r['torch'], r['shroom'], r['dough'], r['plant'], r['way'], r['preset']
        return [('松明4本・ヒカリダケ4つ・きのこの輪3つ・いばら・古木は番号で形が変わり、ほかの物は同じ絵になる', not r['vary'], r['vary']), ('松明は、火があるときだけ光る。ぬれて付け直しても、折れても光る', t['fire'] > 0 and t['relit'] > 0 and t['firehurt'] > 0 and not (t['normal'] or t['wet'] or t['ice'] or t['stone']), t), ('ヒカリダケと輪は、光を失う・石・枯れで光が弱まる', s['normal'] > s['dim'] and s['normal'] > s['stone'] and s['normal'] > s['burnt'] and r['ring']['normal'] > r['ring']['pale'], [s, r['ring']]),
                ('生地は、段が上がるごとに背が高くなる', d[0] < d[1] < d[2], d), ('草花は、枯れ＜かわき＜水をすった姿の順に、立ち上がる', all(a < c and b < c for a, b, c in p.values()), p), ('花ざかりで、花びらの面積が増え、姿もはっきり変わる', all(b > a + 90 and d > .05 for a, b, d in r['petal'].values()), r['petal']), ('重なった状態は、どちらか片方だけの絵と違う（15組）', all(len(q) == 4 and q[2] > .012 and q[3] > .012 for q in r['both']), [q for q in r['both'] if len(q) != 4 or q[2] <= .012 or q[3] <= .012] or len(r['both'])),
                ('いばらは、ふさぐ姿・開いた姿・枯れて透ける姿が、まん中の埋まり方で分かれる', min(w['normal'], w['stone'], w['ice']) > .85 and max(w['hurt'], w['icehurt']) < .1 and w['burnt'] < .85, w), ('先に作った絵（A.warm）が、本番の描画でそのまま使われる', page.evaluate("(() => { const A = ObjectArt, j = ['ice', 'hurt'].map(s => ['hedge', 1, { state: s, lod: 2, role: 'target' }]), g = document.createElement('canvas').getContext('2d'); A.bank.clear(); let n = 0; while (A.warm(j, 1.2)) n++; const m = A.bank.meter.misses; g.setTransform(1.2, 0, 0, 1.2, 0, 0); j.forEach(q => A.paint(g, ...q)); return [n, m, A.bank.meter.misses]; })()") == [1, 2, 2], ''), ('大型の物が、背景側へ渡した範囲に収まる', not r['space'], r['space']), ('いばら・古木の、幅と高さの指定が絵に出る', z[1][0] > z[0][0] + 80 and z[3][0] > z[2][0] + 60 and z[3][1] > z[2][1] + 40, z), ('26%の大きさ・色なしでも、同じ場所の物どうしは、輪郭か中の明暗で見分けられる', not r['near'][1], r['near']), ('エラーなし（unit）', not page.errors, page.errors[:2])]


def reach(part):
    with lab(args=SOFT) as page:
        r = ask(page, r'''const bad = [], off = [], rows = {}; let n = 0, top = 0; for (const k of NEW.filter((_, i) => i % arg[1] === arg[0])) for (const st of Object.keys(W.STATES[k])) { const o = optOf(k, st); if (/shade|gone/.test(o.state) || W.flags(k, st).s.hid) continue; n++; const q = A.reach(k, 1, o), m = A.body(k, 1, o); top = Math.max(top, q.outline.length); if (q.outline.length < 4 || q.outline.length > (['hedge', 'bigtree', 'fern'].includes(k) ? 420 : 190) || q.simple.length > q.outline.length) bad.push(k + st + q.outline.length); const i = Math.round((q.hit[1] - m.y) * m.scale) * m.w + Math.round((q.hit[0] - m.x) * m.scale); if (![0, 1, -1, m.w, -m.w].some(j => m.alpha[i + j])) off.push(`${k} ${st} ${q.hit}`);
            // 中心から離れた所（木の葉の先・いばらの端）まで、輪郭が本体に合っているか。端の2単位と、数えない小さな穴のまわりは除く
            let a = 0, e = 0; const r2 = Math.round(2 * m.scale), on = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && m.alpha[y * m.w + x] > 0; for (let y = 0; y < m.h; y += 3) for (let x = 0; x < m.w; x += 3) { const v = on(x, y); if ([[r2, 0], [-r2, 0], [0, r2], [0, -r2], [r2, r2], [-r2, -r2]].some(([i, j]) => on(x + i, y + j) !== v)) continue; const h = A.reaching(q, m.x + (x + .5) / m.scale, m.y + (y + .5) / m.scale, 0), z = !!h && (h.how === 'solid' || h.how === 'clear'); if (v) a++; if (v !== z) e++; } if (e / a > (k === 'hedge' || k === 'bigtree' ? .09 : .05)) bad.push(`${k} ${st} 食い違い${(e / a * 100).toFixed(1)}%`); } return { n, bad, off, top };''', [part, N])
        out = [(f'26種の全部の状態で、輪郭と命中点が本体に合う（{part + 1}/{N}）', not r['bad'] and not r['off'] and not page.errors, [r['n'], r['top'], r['bad'][:5], r['off'][:4], page.errors[:2]])]
        if part == 0:
            h = ask(page, r'''const q = k => A.reach(k, 1, { state: 'normal' }), hit = (k, x, y, f = 0) => A.reaching(q(k), x, y, f)?.how || null, an = (k, n) => A.anchors(k, 1, {})[n]; return { easel: q('easel').holes.length, can: q('can').holes.length, soup: q('soup').holes.length, musicbox: Math.round(-q('musicbox').box.y), feather: Math.round(q('feather').box.h), torch: Math.round(q('torch').box.h), sack: q('sack').holes.length + q('sack').parts.length, ring: q('mushring').holes.length + q('mushring').parts.length, tree: [hit('bigtree', -150, -230), hit('bigtree', 0, -60), hit('bigtree', 150, -60)], under: q('bigtree').box.y + q('bigtree').box.h, hedge: hit('hedge', 0, -60) };''')
            out += [('細い所と、すき間が選択の形に出る（画架の脚・じょうろの二つの取っ手・踊り子・輪のすき間）', h['easel'] >= 1 and h['can'] >= 2 and h['musicbox'] >= 60 and h['ring'] >= 1, h), ('古木は、枝の先と幹で選べ、枝の下の空いた所では選ばれない', h['tree'] == ['solid', 'solid', None], h['tree'])]
        return out


def parts():
    with lab(args=SOFT) as page:
        r = ask(page, r'''const bad = [], vary = []; let n = 0; for (const k of A.SCENERY) { const T = A.kinds[k], pics = []; for (const s of T.seeds) for (const form of [undefined, 'dark']) { n++; const b = T.box(T.shape(s)), p = make(k, s, { form }, 1, 14); let e = 0, a = 0; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const v = p.d[(y * p.w + x) * 4 + 3]; if (v > 200) a++; const X = x + .5 + p.x, Y = y + .5 + p.y; if (v > 90 && (X < b.x0 - 1.5 || X > b.x1 + 1.5 || Y < b.y0 - 1.5 || Y > b.y1 + 1.5)) e++; } if (e > 3 || a < 60) bad.push([k, s, e, a]); if (!alike(p.d, make(k, s, { form }, 1, 14).d)) bad.push(k + s + ' 毎回違う'); if (!form) pics.push(p.d); } if (pics.some((p, i) => pics.some((q, j) => j < i && alike(p, q)))) vary.push(k); if (A.SCALE[k]) bad.push(k + ' 魔法の対象として登録されている'); } return { n, bad, vary, kinds: A.SCENERY.length };''')
        return [('背景用の部品10種が、範囲に収まり、番号ごとに違い、魔法の対象に混ざらない', r['kinds'] == 10 and r['n'] >= 80 and not r['bad'] and not r['vary'] and not page.errors, [r['n'], r['bad'][:5], r['vary'], page.errors[:2]])]


def scale():
    with lab(args=SOFT) as page:
        r = ask(page, r'''const bad = [], step = []; let n = 0; for (const k of NEW) A.CONTACT[k].forEach((q, i) => { n++; const v = A.contactOf(k, i); if (v < q.body[0] || v > q.body[1]) bad.push(`${k} ${q.part} ${v.toFixed(3)}`); }); for (const p of [1, 1.3, 1.45]) for (const k of NEW) { const a = A.scaleOf(k, A.BODY * p) / (A.BODY * p), b = A.scaleOf(k, A.BODY) / A.BODY; if (Math.abs(a - b) > 1e-6) step.push(k); } return { n, bad, step };''')
        return [('26種のふれる所の高さが、全部ねらいの範囲に入る', r['n'] >= 31 and not r['bad'], [r['n'], r['bad']]), ('人物が 100・130・145% のどれでも、物との比が変わらない', not r['step'], r['step'])]


def desk(part):
    with lab(clean=False, args=SOFT) as page:
        if part < 3:
            r = page.evaluate(r'''async part => { const V = ObjectArt.view, W = ObjectArt.stage, bad = [], all = []; V.NEW.forEach((kind, i) => { if (i % 3 === part) { all.push({ tab: 'state', kind, bg: 'grass', ring: true }, { tab: 'state', kind, ver: 'both', mix: 'mix' }, { tab: 'reach', kind }); Object.keys(W.STATES[kind]).forEach(st => { if (st !== 'hid') all.push({ tab: 'reach', kind, st }); }); } }); Object.keys(V.SPOTS).forEach((spot, i) => { if (i % 3 === part) for (const time in V.TIMES) for (const after of [false, true]) all.push({ tab: 'place', spot, time, after, ver: after ? 'f' : 'both', ring: after }); }); if (part === 0) for (const cat in V.CATS) for (const ver of ['f', 'now', 'both']) all.push({ tab: 'new', cat, ver, bg: 'night' }, { tab: 'small', cat, st: 'ice' }); if (part === 1) for (const group in V.GROUPS) all.push({ tab: 'all', group }, { tab: 'all', group, ver: 'both', bg: 'wood' }); if (part === 2) for (const cat in V.CATS) for (const pct in V.PCT) all.push({ tab: 'scale', cat, pct: +pct, ver: pct === '130' ? 'now' : 'f' }); if (part === 2) for (const bg in V.BGS) all.push({ tab: 'parts', bg }, { tab: 'variety', bg });
              for (const o of all) { try { lab.render(o); } catch (e) { bad.push(JSON.stringify(o) + e.message); } } return { n: all.length, bad }; }''', part)
            return [('選べる条件の組み合わせが、エラーなく描ける', r['n'] > 80 and not r['bad'] and not page.errors, [r['n'], r['bad'][:3], page.errors[:2]])]
        out = []; keep = "() => { lab.paint(); return document.getElementById('picture').toDataURL(); }"
        r = page.evaluate(r'''async () => { const lum = v => { const q = v.map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return q[0] * .2126 + q[1] * .7152 + q[2] * .0722; }, rgb = t => t.match(/[\d.]+/g).map(Number), pale = new Set(); let m = 0; for (const t of Object.keys(lab.TABS)) { lab.change('tab', t); await new Promise(r => setTimeout(r, 200)); for (const b of document.querySelectorAll('button, select')) { const s = getComputedStyle(b); if (!b.offsetParent || b.disabled || !b.textContent.trim() || s.backgroundImage !== 'none') continue; const g = rgb(s.backgroundColor); if (g.length > 3 && g[3] < 1) continue; const p = lum(rgb(s.color)), q = lum(g), v = (Math.max(p, q) + .05) / (Math.min(p, q) + .05); m++; if (v < 4.5) pale.add(t + ' ' + b.textContent.trim().slice(0, 9)); } } return { m, pale: [...pale], tabs: Object.keys(lab.TABS).length }; }''')
        out.append(('9つの画面で、ボタンの文字が地の色から読み取れる', r['tabs'] == 9 and r['m'] > 40 and not r['pale'], r))
        page.evaluate("lab.render({ tab: 'new' })"); page.wait_for_timeout(80); at = page.evaluate("(() => { const p = lab.projection, h = p.hit.find(q => q.kind === 'can'), r = document.getElementById('picture').getBoundingClientRect(); return [r.x + p.ox + (h.x + h.w / 2) * p.k, r.y + p.oy + (h.y + h.h / 2) * p.k]; })()")
        page.mouse.click(*at); page.wait_for_timeout(80); a = page.evaluate('[lab.s.tab, lab.s.kind]'); page.locator('#views button', has_text='並べる').click(); page.wait_for_timeout(60); b = page.evaluate('lab.s.ver'); page.select_option('select[data-key=kind]', 'hedge'); page.wait_for_timeout(60); c = page.evaluate('lab.s.kind'); out.append(('一覧のじょうろを押すと状態の画面に移り、本編の今と並べ、別の素材も選べる', a == ['state', 'can'] and b == 'both' and c == 'hedge', [a, b, c]))
        page.keyboard.press('h'); a = page.evaluate("document.body.classList.contains('clean')"); page.keyboard.press('Escape'); b = page.evaluate("document.body.classList.contains('clean')"); page.locator('#plus').click(); z = page.evaluate('lab.s.z'); page.locator('#fit').click(); z2 = page.evaluate('lab.s.z')
        with page.expect_download() as d:
            page.locator('#png').click()
        out.append(('操作欄の表示・非表示、拡大縮小、PNG保存', a and not b and z > 1 and z2 == 1 and d.value.suggested_filename.endswith('.png'), [z, d.value.suggested_filename])); r = page.evaluate('Object.keys(localStorage).length + Object.keys(sessionStorage).length'); out.append(('本編の保存データに触れていない（保存領域が空のまま）', r == 0, r)); miss = []
        for c in ({'tab': 'state', 'kind': 'bigkabu', 'ver': 'both', 'bg': 'wood'}, {'tab': 'place', 'spot': 'forest', 'time': 'dusk', 'after': True}, {'tab': 'small', 'bg': 'night', 'st': 'ice', 'ring': True}, {'tab': 'scale', 'cat': 'u5', 'pct': 130, 'grey': True}, {'tab': 'reach', 'kind': 'can', 'st': 'hurt'}, {'tab': 'all', 'group': 'g2'}):
            page.evaluate('o => lab.render(o)', c); page.wait_for_timeout(60); a, q = page.evaluate(keep), page.evaluate('lab.query()'); page.goto((ROOT / 'index.html').as_uri() + '?' + q + '&still=1'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(250)
            e = page.evaluate(DIFF, a); far = page.evaluate("o => { lab.render(o); }", {**c, 'grey': not c.get('grey')}) or page.evaluate(DIFF, a)
            if e > .0005 or far < .01:  # far は対照。条件が違う画面を、同じと見なさないこと
                miss.append([q, e, far])
        out.append(('コピーしたURLから同じ画面を再現できる', not miss, miss)); page.goto((ROOT / 'index.html').as_uri() + '?tab=%3Cscript%3E&kind=__proto__&spot=x&st=x&pct=7&z=NaN&lod=99&cat=constructor&group=x'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(100); out.append(('壊れたURLでも既定の画面で開く', not page.errors and page.evaluate('lab.s.tab') == 'new', page.errors[:2]))
    return out


def size(w, h, s, touch):
    with lab(w, h, clean=False, scale=s, touch=touch) as page:
        page.wait_for_timeout(900); wide = "document.getElementById('picture').width"; over = page.evaluate("[document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('nav button')].map(b => Math.round(b.getBoundingClientRect().right - Math.min(innerWidth, b.parentElement.getBoundingClientRect().right)))]"); a = page.evaluate(wide); page.set_viewport_size({'width': max(360, w - 200) if w > 400 else 360, 'height': h})
        try:
            page.wait_for_function(f'a => {wide} !== a', arg=a, timeout=5000)
        except Exception:
            pass  # 変わらなければ、下の比較で不合格になる
        page.wait_for_timeout(150); b = page.evaluate(wide); blank = page.evaluate("(() => { const c = document.getElementById('picture'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4 * 997) s.add(d[i] + ',' + d[i + 1]); return s.size; })()"); return [(f'{w}×{h}（倍率{s}）：見出しも絵も横にはみ出さず、寸法を変えても描き直す', max(over) <= 0 and a != b and blank > 60 and not page.errors, [max(over), a, b, blank, page.errors[:2]])]


DRAW = r'''() => { const A = ObjectArt, c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), bad = []; c.canvas.width = c.canvas.height = 700; A.bank.enter('試し'); A.bank.tick(); let n = 0; const ids = [...new Set([...A.LEDGER.map(q => q.base), ...A.UNITS_H])]; for (const kind of ids) for (const s of [{}, { up: 1 }, { ice: 1, wet: 1 }, { stone: 1 }, { hurt: 1 }, { light: 1 }, { burnt: 1 }, { fire: 1 }]) { const r = A.resolve(kind, s, { pale: false, open: false, grown: 0, size: 2 }), o = { state: r.state, up: r.up, role: 'target', lod: 2, mag: 1, dark: true, small: A.isSmall(.5) }; c.save(); c.clearRect(0, 0, 700, 700); c.translate(350, 600); c.scale(A.scaleOf(kind, 265), A.scaleOf(kind, 265)); A.paint(c, kind, 1, o); A.live(c, kind, 1, { ...o, t: 1 }); A.glow(c, kind, 1, o); c.restore(); n++; if (!c.getImageData(250, 200, 200, 410).data.some((v, i) => i % 4 === 3 && v > 200)) bad.push(kind + r.state); } return { n, bad, kinds: ids.length, need: Object.keys(window).filter(k => ['Garden', 'Classroom', 'Library', 'lab'].includes(k)) }; }'''


def kit():
    """まとめた一式だけで動くか。元のファイルと中身が同じか。統合ガイドの読み込み欄どおりに動くか"""
    fresh = bundle.OUT.exists() and bundle.OUT.read_text(encoding='utf-8') == bundle.text(); text = (ROOT / 'INTEGRATION_GUIDE.md').read_text(encoding='utf-8'); tags = re.findall(r'<script defer src="(lab/object-art[^"]+)"></script>', text); order = [f.relative_to(TOP).as_posix() for f in bundle.files()]; out, errors = [], []
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=ARGS); got = []
        for files in ([bundle.OUT], bundle.files()):
            page = b.new_page(); page.on('pageerror', lambda e: errors.append(str(e)[:200]))
            for f in [TOP / 'js/core.js', TOP / 'js/pen.js', *files]:
                page.add_script_tag(path=str(f))
            got.append(page.evaluate(DRAW))
        page = b.new_page(); page.on('pageerror', lambda e: errors.append(str(e)[:200])); page.goto((ROOT / 'kit' / 'sample.html').as_uri()); page.wait_for_timeout(400); lit = page.evaluate("(() => { const c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 401 * 4) s.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return s.size; })()"); b.close()
    import tables; old = tables.stale(); return [('数値の資料が、コードと同じ', not old, old), ('まとめた一式が、元のファイルと同じ中身', fresh, len(bundle.files())), ('本編の core.js と pen.js だけがあれば、一式でも個別でも、第一章の全素材を描ける', not errors and all(not g['bad'] and g['kinds'] >= 54 and not g['need'] for g in got), [got, errors[:2]]), ('いちばん小さい組み込み例が動く', lit > 40, lit), ('統合ガイドの読み込み欄と、接続の数行が、試運転に使ったものと同じ', [t for t in tags if not t.endswith('kit/objects.js')] == order and any(t.endswith('kit/objects.js') for t in tags) and all(q[1] in text for q in rehearse.OBJECTS), [len(tags), len(order), [q[1][:40] for q in rehearse.OBJECTS if q[1] not in text]])]


JOBS = {'game': [lambda h=h: rehearse.check(h) for h in rehearse.ways()], 'keep': [lambda: keep(0), lambda: keep(1)], 'unit': [unit], 'form': [lambda i=i: form(i) for i in range(N)], 'same': [lambda i=i: same(i) for i in range(N)], 'laws': [lambda i=i: laws(i) for i in range(N)], 'state': [lambda i=i: state(i) for i in range(N)], 'reach': [lambda i=i: reach(i) for i in range(N)], 'desk': [lambda i=i: desk(i) for i in range(4)], 'book': [book], 'parts': [parts], 'scale': [scale], 'kit': [kit],
        'size': [lambda a=a: size(*a) for a in ((1920, 1080, 1, False), (1280, 720, 1, False), (390, 844, 3, True), (844, 390, 2, True), (740, 360, 2, True))]}

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); args = [a for a in sys.argv[1:] if not a.startswith('--')]; t0 = time.time(); ok = True; n = 0; F.lab = lab

    def go(q):
        t1 = time.time()
        try:
            return q[0], q[1](), time.time() - t1
        except Exception as e:  # 検査そのものの失敗も、不合格として出す
            return q[0], [(q[0] + ' の検査が途中で止まった', False, str(e)[:600])], time.time() - t1
    with ThreadPoolExecutor(max(2, min(8, (os.cpu_count() or 4) // 2))) as pool:  # 計算機を使い切らない数に抑える
        done = list(pool.map(go, [(k, j) for k in (args or JOBS) for j in JOBS[k] if k != 'game']))
    with ThreadPoolExecutor(2) as pool:  # 試運転は描画時間も測るので、ほかの組が終わってから、二つの読み込み方だけで動かす
        done += pool.map(go, [('game', j) for j in JOBS['game'] if 'game' in (args or JOBS)])
    times = {}
    for k in dict.fromkeys(q[0] for q in done):
        for name, good, note in merge([r for q in done if q[0] == k for r in q[1]]):
            ok &= bool(good); n += 1; print('○' if good else '×', name, note, flush=True)
        times[k] = round(max(q[2] for q in done if q[0] == k))
    print(f'{n}項目　{time.time() - t0:.0f}秒　' + ('すべて通過' if ok else '不合格あり') + f'　組ごとの秒数 {times}'); sys.exit(0 if ok else 1)
