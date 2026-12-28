"""学院の道具と研究室の自動検査。
  python -B tools/check.py              すべて（組ごとに分けて同時に実行。1分ほど）
  python -B tools/check.py desk laws    一部だけ
組：sweep（番号と状態を広く振る） laws（本編の法則） back（魔法をかけて戻す） bank（保存） same（番号と絵の対応）
    form（範囲・接地・影・反転） story（物語の品） touch（輪郭・接続点・選びやすさ） live（動く物どうしのずれ）
    old（3.0-D の素材が変わらない） desk（操作・URL） size（画面の寸法） swap（3.1・3.2 の研究室への差し替え） guide（統合ガイドの手順）
1項目でも通らなければ終了コード1で終わる。模擬の検証であり、見た目の良し悪しは判定しない。"""
import http.server
import os
import re
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from lab import lab, ROOT, sync_playwright, ARGS

SOFT = ['--disable-accelerated-2d-canvas']  # GPU描画は毎回±1ほど揺れるので、同一性を調べる組はソフトウェア描画で開く

LIB = r'''
const A = ObjectArt, W = A.stage, KINDS = A.SCHOOL, MADE = KINDS;
const optOf = (kind, st) => W.options({ kind, state: st, seed: 1, x: 0, y: 0, flat: true, still: true, ver: 'e' });
// 1点を紙に描き、画素を返す。m は絵の範囲の外側に取る余白
const make = (kind, seed, o = {}, q = 1, m = 50, flip) => { const b = A.bounds(kind, seed), cv = document.createElement('canvas'); cv.width = Math.ceil((b.w + m * 2) * q); cv.height = Math.ceil((b.h + m * 2) * q); const g = cv.getContext('2d', { willReadFrequently: true }); g.scale(q, q); g.translate(m - b.x, m - b.y); if (flip) { g.translate(b.x * 2 + b.w, 0); g.scale(-1, 1); } A.paint(g, kind, seed, { cache: false, ...o }); return { d: g.getImageData(0, 0, cv.width, cv.height).data, w: cv.width, h: cv.height, b, m, q }; };
// 不透明度を掛けた色で比べる。違いが見える画素の割合を返す
const diff = (a, b, t = 24) => { if (a.d.length !== b.d.length) return 1; let n = 0; for (let i = 0; i < a.d.length; i += 4) { const p = a.d[i + 3] / 255, q = b.d[i + 3] / 255; if (Math.abs(a.d[i] * p - b.d[i] * q) + Math.abs(a.d[i + 1] * p - b.d[i + 1] * q) + Math.abs(a.d[i + 2] * p - b.d[i + 2] * q) + Math.abs(a.d[i + 3] - b.d[i + 3]) > t) n++; } return n / (a.d.length / 4); };
const ink = (a, t = 40) => { let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let i = 3; i < a.d.length; i += 4) if (a.d[i] > t) { const p = i >> 2, x = p % a.w, y = p / a.w | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0: x0 / a.q - a.m + a.b.x, x1: x1 / a.q - a.m + a.b.x, y0: y0 / a.q - a.m + a.b.y, y1: y1 / a.q - a.m + a.b.y }; };
'''
run = lambda page, body, arg=None: page.evaluate('async (arg) => {' + LIB + body + '}', arg)


def sweep(half):
    r"""番号と状態を広く振って描く。止まる・数値が壊れることがないか"""
    out = []
    with lab() as page:
        r = run(page, r'''const bad = []; let n = 0; const g = document.createElement('canvas').getContext('2d');
          for (const kind of KINDS.filter((k, i) => i % 3 === arg)) { const sts = Object.keys(W.STATES[kind]); for (let seed = 1; seed <= 60; seed++) { const b = A.bounds(kind, seed); if (![b.x, b.y, b.w, b.h].every(Number.isFinite)) bad.push(kind + seed + ' 範囲'); const st = seed <= 6 ? sts : [sts[seed % sts.length]]; for (const s of st) for (const lod of seed <= 2 ? [0, 1, 2] : [2]) { n++; try { A.paint(g, kind, seed, { ...optOf(kind, s), lod, cache: false }); A.live(g, kind, seed, { ...optOf(kind, s), t: 1 }); } catch (e) { bad.push(kind + seed + s + ' ' + e.message); } } } }
          return { n, bad: bad.slice(0, 8), count: bad.length };''', half)
        out.append((f'番号・状態・画質を振っても描画が止まらない（{half + 1}/3）', r['count'] == 0 and not page.errors, f"{r['n']}通り {r['bad']} {page.errors[:2]}"))
    return out


def laws(half):
    """本編の法則で起こりうる状態を総当たりし、素材の旗と共通演出の旗が重ならないかを見る"""
    out = []
    with lab() as page:
        r = run(page, r'''const L = HV.laws, words = ['ig', 'ak', 'ruf', 'gran', 'lumi', 'sana', 'tera', 'sil', 'nil', 'vita', 'tor', 'ami', 'som'].flatMap(w => [{ w }, { w, neg: true }]);
          const bad = [], g = document.createElement('canvas').getContext('2d'); let seen = 0, steps = 0; const skins = new Set();
          for (const kind of KINDS.filter((k, i) => i % 2 === arg)) { const start = L.make({ ...HV.things[kind], kind, id: kind }), q = [[start, 0]], done = new Set(); const id = e => JSON.stringify([e.s, e.size]);
            while (q.length) { const [e, n] = q.pop(), key = id(e); if (done.has(key)) continue; done.add(key); seen++;
              const s = Object.fromEntries(Object.entries(e.s).filter(([, v]) => v)), r = A.resolve(kind, s, {}), has = r.state.split('+'); skins.add(kind + ':' + r.state);
              // 素材が描いた姿を、共通演出がもう一度描かないこと
              const twice = { stone: 'stone', burnt: 'burnt', ice: 'ice', bloom: 'flower', lit: 'fire', shine: 'light', dazzle: 'light', hurt: 'hurt', boil: 'fire', spin: 'move', awake: 'born', life: 'born' }; for (const k in twice) if (A.kinds[kind].crafted && has.includes(k) && (r.rest[twice[k]] || r.veil[twice[k]])) bad.push(kind + ' ' + r.state + ' 二重 ' + k);
              // 旗がどこかへ消えていないこと（描かれない状態がない）
              const shown = { stone: 'stone', burnt: 'burnt|fire', ice: 'ice', fire: 'lit|hot|fire|boil', hurt: 'hurt', flower: 'bloom', born: 'awake|life', move: 'spin', light: 'shine|dazzle', wet: 'ice|stone|boil|normal' }; for (const k in shown) if (s[k] && !r.rest[k] && !r.veil[k] && !(k === 'wet' && kind === 'bowl' && !/empty/.test(r.state)) && !new RegExp('(^|\\+)(' + shown[k] + ')(\\+|$)').test(r.state)) { if (!(k === 'flower' && /burnt|stone|ice/.test(r.state))) bad.push(kind + ' ' + JSON.stringify(s) + ' → ' + r.state + ' で ' + k + ' が消えた'); }
              if (n < 3) for (const tok of words) { steps++; const d = { ...e, s: { ...e.s }, lost: e.lost.slice() }; L.apply(d, tok, {}); q.push([d, n + 1]); } } }
          for (const k of skins) { const [kind, state] = k.split(':'); try { A.paint(g, kind, 1, { state, cache: false, lod: 2 }); } catch (e) { bad.push(k + e.message); } }
          return { seen, steps, skins: skins.size, bad: [...new Set(bad)].slice(0, 10), count: bad.length };''', half)
        out.append((f'法則で3手以内に起こる状態を、もれなく・二重にならずに描ける（{half + 1}/2）', r['count'] == 0, f"{r['seen']}状態 {r['skins']}種の姿 {r['bad']}"))
    return out


def back(part):
    """状態を変えて戻す。落ちて壊れるなど法則どおり元に戻らないものは、同じ旗から直接描いた絵と比べる"""
    out = []
    with lab(args=SOFT) as page:
        r = run(page, r'''const L = HV.laws, bad = [], key = e => JSON.stringify([Object.entries(e.s).filter(q => q[1]), e.size, e.lost]), g = (kind, e, cache) => { const s = Object.fromEntries(Object.entries(e.s).filter(([, v]) => v)), r = A.resolve(kind, s, {}); return make(kind, 1, { state: r.state, up: r.up, cache, mag: 1.46 ** (e.size - e.size0) }); };
          const trips = [['ruf', 'ruf-'], ['gran', 'gran-'], ['gran-', 'gran'], ['ig', 'ig-'], ['ak', 'ak-'], ['lumi', 'lumi-'], ['nil', 'nil-'], ['sana-', 'sana'], ['ak', 'ig-', 'ak-'], ['tera', 'tera-'], ['sil', 'sil-'], ['vita', 'vita-'], ['vel', 'vel-']]; let n = 0, home = 0;
          for (const kind of MADE.filter((k, i) => i % 2 === arg)) for (const trip of trips) { const e = L.make({ ...HV.things[kind], kind, id: kind }), k0 = key(e), first = g(kind, e, true); for (let k = 0; k < 3; k++) trip.forEach(w => { L.apply(e, { w: w.replace('-', ''), neg: w.endsWith('-') }, {}); g(kind, e, true); }); n++; const now = g(kind, e, true), d = diff(g(kind, e, false), now); if (d > .006) bad.push(kind + ' ' + trip.join('→') + ' 古い絵 ' + d.toFixed(4)); if (key(e) === k0) { home++; const q = diff(first, now, 0); if (q > 0) bad.push(kind + ' ' + trip.join('→') + ' 戻らない ' + q.toFixed(4)); } }
          return { n, home, bad };''', part)
        out.append((f'魔法を3回くり返しても古い絵が残らず、法則で元に戻るものは同じ画素に戻る（{part + 1}/2）', not r['bad'] and r['home'] > 20, f"{r['n']}通り、うち元へ戻る{r['home']}通り {r['bad'][:6]}"))
    return out


def bank():
    """B′の保存"""
    out = []
    with lab(args=SOFT) as page:
        r = run(page, r'''const res = { eq: 0, stale: 0 }; const list = KINDS.flatMap(k => Object.keys(W.STATES[k]).slice(0, 6).map(s => [k, s])); const c0 = document.createElement('canvas').getContext('2d');
          for (const kind of KINDS) { A.bank.clear(); const o = optOf(kind, 'normal'), a = make(kind, 2, o), b = make(kind, 2, { ...o, cache: true }); res.eq = Math.max(res.eq, diff(a, b)); }
          // 状態・画質・役割を飛び移りながら、直接描いた絵と比べる
          A.bank.clear(); let R = 7; const next = n => (R = (R * 48271) % 2147483647) % n; for (let i = 0; i < 90; i++) { const [kind, st] = list[next(list.length)], o = { ...optOf(kind, st), lod: next(3), role: next(2) ? 'target' : 'scenery' }; A.bank.tick(); res.stale = Math.max(res.stale, diff(make(kind, 1, { ...o, cache: true }), make(kind, 1, o))); }
          // 番号を次々に変えて上限を試す。直前の2フレームで使った画像は捨てない
          A.bank.clear(); let top = 0, lost = 0; const cv = document.createElement('canvas').getContext('2d'); cv.scale(2, 2); for (let f = 0; f < 120; f++) { A.bank.tick(); A.paint(cv, 'trunk', 1, {}); const h = A.bank.meter.misses; A.paint(cv, 'trunk', 1, {}); if (A.bank.meter.misses !== h) lost++; for (let i = 0; i < 3; i++) A.paint(cv, MADE[(f + i) % MADE.length], 1 + f, {}); top = Math.max(top, A.bank.pixels); }
          res.top = top; res.limit = A.bank.limit.pixels; res.lost = lost; res.evicted = A.bank.meter.evicted; const before = A.bank.pixels; A.bank.enter('検査'); res.kept = A.bank.pixels; res.before = before; A.bank.clear(); res.after = [A.bank.size, A.bank.pixels]; return res;''')
        out.append(('保存した画像と直接描いた絵が一致', r['eq'] < .006, f"違う画素の割合 最大{r['eq']:.5f}"))
        out.append(('状態・画質・役割を行き来しても、前の絵が残らない', r['stale'] < .006, f"最大{r['stale']:.5f}"))
        out.append(('保存の上限を守り、使用中の画像は捨てない', r['top'] <= r['limit'] and r['lost'] == 0 and r['evicted'] > 0, f"最大{r['top'] / 1e6:.1f}／{r['limit'] / 1e6:.0f}百万画素 解放{r['evicted']}枚"))
        out.append(('場面を移ると不要な画像を減らし、消去すると0に戻る', r['kept'] <= r['limit'] / 2 + 1 and r['after'] == [0, 0], f"{r['before'] / 1e6:.1f}→{r['kept'] / 1e6:.1f}百万画素"))
    return out


def same():
    """同じ番号は同じ絵、違う番号は違う絵"""
    out = []
    with lab(args=SOFT) as page:
        code = r'''const h = {}; for (const k of KINDS) for (let s = 1; s <= 6; s++) { const { d } = make(k, s, optOf(k, 'normal')); let v = 2166136261; for (let i = 0; i < d.length; i += 3) { v ^= d[i]; v = Math.imul(v, 16777619); } h[k + s] = v >>> 0; } return h;'''
        first = run(page, code)
        page.reload(); page.wait_for_function('() => window.lab')
        again = run(page, code)
        out.append(('読み込み直しても、同じ番号は同じ絵', first == again, f'{len(first)}点 違い{[k for k in first if first[k] != again[k]][:6]}'))
        story = page.evaluate("ObjectArt.SCHOOL.filter(k => ObjectArt.kinds[k].unique)"); free = {k: v for k, v in first.items() if k[:-1] not in story}
        twin = [k for k in free if list(free.values()).count(free[k]) > 1]
        out.append((f'番号が違えば、違う絵（1〜6番。物語の品 {len(story)}点を除く）', not twin and len(story) == 4, [twin, story]))
        out.append(('物語の品は、番号を変えても同じ絵', all(len({first[k + str(i)] for i in range(1, 7)}) == 1 for k in story), story))
    return out


def form(half):
    """範囲・接地・影・左右反転"""
    out = []
    with lab() as page:
        r = run(page, r'''const over = [], foot = [], shadow = [], flip = [], gone = [];
          for (const kind of KINDS.filter((k, i) => i % 3 === arg)) {
            for (const st of Object.keys(W.STATES[kind])) for (let seed = 1; seed <= (st === 'normal' ? 12 : 4); seed++) { const o = optOf(kind, st), a = make(kind, seed, o), i = ink(a, 8), b = a.b; if (i.x0 < b.x - 1.5 || i.y0 < b.y - 1.5 || i.x1 > b.x + b.w + 1.5 || i.y1 > b.y + b.h + 1.5) over.push([kind, st, seed, [b.x - i.x0, b.y - i.y0, i.x1 - b.x - b.w, i.y1 - b.y - b.h].map(v => +v.toFixed(1)).join()]); }
            for (let seed = 1; seed <= 12; seed++) { const i = ink(make(kind, seed, { ...optOf(kind, 'normal'), shadow: false, grass: false }), 120); if (i.y1 < -4 || i.y1 > 11) foot.push([kind, seed, +i.y1.toFixed(1)]); }
            // 素材が描く影は足もとのきわだけ。上のほうの画素は、影の有無で変わらない
            { const o = optOf(kind, 'normal'), a = make(kind, 1, { ...o, shadow: false }), b = make(kind, 1, o); let top = 1e9; for (let i = 3; i < a.d.length; i += 4) if (Math.abs(a.d[i] - b.d[i]) > 12) { top = Math.min(top, ((i >> 2) / a.w | 0) - a.m + a.b.y); } if (top < -30) shadow.push([kind, top]); }
            { const a = make(kind, 1, { ...optOf(kind, 'normal') }), b = make(kind, 1, { ...optOf(kind, 'normal') }, 1, 50, true); let n = 0; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const p = a.d[(y * a.w + x) * 4 + 3], q = b.d[(y * a.w + a.w - 1 - x) * 4 + 3]; if (Math.abs(p - q) > 90) n++; } if (n / a.w / a.h > .012) flip.push([kind, +(n / a.w / a.h).toFixed(4)]); }
          } return { over: over.slice(0, 10), nOver: over.length, foot, shadow, flip };''', half)
        n = f'（{half + 1}/3）'
        out.append(('絵が宣言した範囲からはみ出さない' + n, r['nOver'] == 0, r['over']))
        out.append(('足もとが接地点にそろう' + n, not r['foot'], r['foot'][:8]))
        out.append(('素材の影は足もとだけ（広い影は本編が1回描く）' + n, not r['shadow'], r['shadow']))
        out.append(('左右を反転しても形がずれない' + n, not r['flip'], r['flip']))
    return out


def story():
    """物語の品：消えない印、白紙と字、命の動き"""
    out = []
    with lab(args=SOFT) as page:
        r = run(page, r"""const res = {}, at = (kind, o, x, y) => { const a = make(kind, 1, { lod: 2, ...o }, 2); const i = ((Math.round((y - a.b.y + a.m) * 2)) * a.w + Math.round((x - a.b.x + a.m) * 2)) * 4; return [...a.d.slice(i, i + 4)]; };
          const w = A.anchors('globe').scar; res.scar = [1, 5, 40].map(s => { const p = A.anchors('globe', s).scar; return [p, at('globe', { state: 'normal' }, ...p)]; }); res.white = at('globe', { state: 'normal' }, w[0], w[1]);
          const base = make('dict', 1, { state: 'normal' }), blank = make('dict', 1, { state: 'blank' }), cv = document.createElement('canvas'); cv.width = base.w; cv.height = base.h; const g = cv.getContext('2d', { willReadFrequently: true }); g.translate(base.m - base.b.x, base.m - base.b.y);
          A.paint(g, 'dict', 1, { state: 'blank', cache: false }); A.live(g, 'dict', 1, { state: 'blank', ink: 1, cache: false, t: 0 }); res.ink = diff(base, { ...base, d: g.getImageData(0, 0, cv.width, cv.height).data }, 90); res.gone = diff(base, blank);
          // 骨格：目を覚ます前と動きの終わりが、眠っている絵とつながる
          const pose = since => { g.setTransform(1, 0, 0, 1, 0, 0); cv.width = 420; cv.height = 420; g.translate(210, 300); A.paint(g, 'dragonbone', 1, { state: 'life', cache: false }); A.live(g, 'dragonbone', 1, { state: 'life', since, t: since, lod: 2 }); return { d: g.getImageData(0, 0, 420, 420).data, w: 420, h: 420 }; }; g.setTransform(1, 0, 0, 1, 0, 0); cv.width = 420; cv.height = 420; g.translate(210, 300); A.paint(g, 'dragonbone', 1, { state: 'normal', cache: false }); const still = { d: g.getImageData(0, 0, 420, 420).data, w: 420, h: 420 };
          res.wake = diff(still, pose(0)); res.move = diff(still, pose(1.5)); let jump = 0, prev = pose(0); for (let i = 1; i <= 60; i++) { const n = pose(i / 15); jump = Math.max(jump, diff(prev, n)); prev = n; } res.jump = jump; return res;""")
        out.append(('地球儀の白いところが、どの番号でも同じ場所に白く残る', all(q[0] == r['scar'][0][0] and min(q[1][:3]) > 190 for q in r['scar']), r['scar']))
        out.append(('大辞典：白紙に字をすべて戻すと、はじめの絵と同じになる', r['ink'] < .004 and r['gone'] > .01, f"戻した差{r['ink']:.4f} 消した差{r['gone']:.4f}"))
        out.append(('竜の骨：眠った姿から動きだし、途中で飛ばない', r['wake'] < .012 and r['move'] > .02 and r['jump'] < .06, f"始まりの差{r['wake']:.4f} 動いた差{r['move']:.4f} 1/15秒の最大差{r['jump']:.4f}"))
    return out


def touch():
    """輪郭・接続点・座標の変換・選びやすさ"""
    out = []
    with lab() as page:
        r = run(page, r"""const V = A.view, bad = [], off = [], trip = []; let n = 0, most = 0, worst = 0; const T0 = performance.now();
          for (const kind of KINDS) for (const st of Object.keys(W.STATES[kind])) { const o = optOf(kind, st); const q = A.touch(kind, 1, { state: o.state, up: o.up }); n++; most = Math.max(most, q.outline.length); if (q.outline.length < 6 || q.area < 300) bad.push([kind, st, q.outline.length, q.area]);
            const a = make(kind, 1, { ...o, shadow: false }), i = ink(a, 120), xs = q.outline.map(p => p[0]), ys = q.outline.map(p => p[1]); if (Math.abs(Math.max(...ys) - i.y1) > 4 && !['kite', 'dragonbone', 'candle', 'globe'].includes(kind)) off.push([kind, st, Math.max(...ys), +i.y1.toFixed(1)]); }
          res0 = performance.now() - T0;
          for (const kind of KINDS) { const p = { x: 700, y: 520, k: 1.7, flip: true, h: 60, r: .12 }; for (const v of [[0, 0], [30, -40], [-22, -70]]) { const b = A.fromStage(kind, A.toStage(kind, v, p), p); worst = Math.max(worst, Math.hypot(b[0] - v[0], b[1] - v[1])); }
            // 舞台の絵に重ねた点が、式で求めた場所と一致するか。同じ変換を Canvas に掛けて比べる
            const it = { kind, seed: 1, state: 'up' in W.STATES[kind] ? 'up' : 'normal', k: 1.3, x: 500, y: 600, ver: 'e', flat: true }, c = document.createElement('canvas').getContext('2d'); let m = null; const keep = A.paint; A.paint = g => { m = g.getTransform(); }; W.draw(c, it, 2, {}); A.paint = keep; const pl = W.placeOf(it, 2); for (const v of [[0, 0], [30, -40]]) { const s = A.toStage(kind, v, pl), d = Math.hypot(m.a * v[0] + m.c * v[1] + m.e - s[0], m.b * v[0] + m.d * v[1] + m.f - s[1]); if (d > .6) trip.push([kind, +d.toFixed(2)]); }
            for (const [name, v] of Object.entries(A.anchors(kind))) { const list = typeof v[0] === 'number' ? [v] : v, b = A.bounds(kind, 1); for (const [x, y] of list) if (!(x > b.x - 14 && x < b.x + b.w + 14 && y > b.y - 14 && y < b.y + b.h + 14)) off.push([kind, name, x, y]); } }
          return { n, most, bad, off, worst, trip, ms: res0 }; var res0;""")
        out.append(('全状態で輪郭を取り出せる', not r['bad'] and r['most'] <= 110, f"{r['n']}通り 最大{r['most']}点 合計{r['ms']:.0f}ms {r['bad'][:4]}"))
        out.append(('輪郭の下端と接続点が、絵の範囲と合っている', not r['off'], r['off'][:6]))
        out.append(('素材と舞台の座標変換が、実際の描画と一致する', r['worst'] < 1e-6 and not r['trip'], [r['worst'], r['trip'][:4]]))
        r = run(page, r"""const V = A.view, res = {}; for (const trial of ['bowl', 'pot', 'ladder']) { const items = V.trialItems({ trial }).map(q => ({ ...q, flat: true, still: true })); for (const how of ['now', 'shape']) { const n = items.map(() => [0, 0]); items.forEach((it, i) => { const o = W.touchOf(it), xs = o.outline.map(p => p[0]), ys = o.outline.map(p => p[1]); for (let y = Math.min(...ys); y < Math.max(...ys); y += 3) for (let x = Math.min(...xs); x < Math.max(...xs); x += 3) { const q = A.touching(o, x, y, 0); if (!q || q.how === 'near') continue; if (items.some((u, j) => j !== i && (u.z ?? u.y) > (it.z ?? it.y) && (A.touching(W.touchOf(u), x, y, 0) || {}).how === 'solid')) continue; n[i][1]++; if (W.pick(items, x, y, how) === i) n[i][0]++; } }); res[trial + ' ' + how] = Object.fromEntries(items.map((it, i) => [it.name, Math.round(n[i][0] / n[i][1] * 100)])); } } return res;""")
        good = all(min(v.values()) >= (45 if 'bowl' in k else 90) for k, v in r.items() if k.endswith('shape'))
        out.append(('大きくなった物の奥でも、見えている所を押せば選べる（見える範囲のうち選べる割合・%）', good, r))
    return out


def live():
    """動く物。複数のろうそくの足並み、回転、影の二重"""
    out = []
    with lab(args=SOFT) as page:
        r = run(page, r"""const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); g.canvas.width = g.canvas.height = 240; const shot = (kind, seed, o) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 240, 240); g.translate(120, 200); A.live(g, kind, seed, { lod: 2, ...o }); return { d: g.getImageData(0, 0, 240, 240).data }; };
          const hs = (seed, n = 90) => Array.from({ length: n }, (_, i) => { const l = A.lights('candle', seed, { state: 'lit', t: i / 15 })[0]; return l.a ?? l.r; }), corr = (a, b) => { const m = v => v.reduce((x, y) => x + y) / v.length, p = m(a), q = m(b); let s = 0, u = 0, v = 0; a.forEach((x, i) => { s += (x - p) * (b[i] - q); u += (x - p) ** 2; v += (b[i] - q) ** 2; }); return s / Math.sqrt(u * v || 1); };
          const rows = [1, 2, 3, 4, 5, 6].map(s => hs(s)); let top = -1; for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) top = Math.max(top, corr(rows[i], rows[j])); const span = rows.map(v => +(Math.max(...v) - Math.min(...v)).toFixed(3));
          const quiet = KINDS.filter(k => { const o = optOf(k, 'normal'); return diff(shot(k, 1, { ...o, t: .4 }), shot(k, 1, { ...o, t: 1.3 })) > 0; }), spin = diff(shot('globe', 1, { state: 'spin', t: 0 }), shot('globe', 1, { state: 'spin', t: .5 })), same = diff(shot('globe', 1, { state: 'spin', turn: 1, t: 0 }), shot('globe', 1, { state: 'spin', turn: 1, t: 3 }));
          const smoke = [.2, .9, 2, 9].map(out => { const d = shot('candle', 1, { state: 'normal', out, t: 1 }).d; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 8; return n; }); return { top, span, quiet, spin, same, smoke };""")
        out.append(('ろうそく6本の炎が、同じ動きにならない', r['top'] < .8 and min(r['span']) > .01, f"いちばん似た2本の相関{r['top']:.2f} 振れ幅{r['span']}"))
        out.append(('消えた直後だけ煙が出て、消える', r['smoke'][1] > 20 and r['smoke'][3] == 0, r['smoke']))
        out.append(('地球儀は回るあいだだけ動き、角度を止められる', r['spin'] > .002 and r['same'] == 0 and 'globe' not in r['quiet'], [r['spin'], r['same'], 'ふだんから動く物', r['quiet']]))
    return out


def old():
    """3.0-E を読み込んでも、3.0-D の研究室の15種類が1画素も変わらない"""
    code = r"""() => { const A = ObjectArt, W = A.stage, h = {}; for (const kind of ['tree', 'bush', 'stone', 'rock', 'log', 'crate', 'barrel', 'chair', 'well', 'pole', 'signpost', 'cart', 'bookpile', 'teacup', 'pot']) for (const s of [{}, { ice: 1, wet: 1 }, { burnt: 1 }, { fire: 1 }, { stone: 1 }, { hurt: 1 }, { born: 1 }, { flower: 1 }, { light: 1 }, { up: 1 }]) { const r = A.resolve(kind, s, {}), b = A.bounds(kind, 1), cv = document.createElement('canvas'); cv.width = Math.ceil(b.w + 40); cv.height = Math.ceil(b.h + 40); const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(20 - b.x, 20 - b.y); const o = { state: r.state, up: r.up, lod: 2, cache: false }; A.paint(c, kind, 1, o); A.live(c, kind, 1, { ...o, t: 1 }); const d = c.getImageData(0, 0, cv.width, cv.height).data; let v = 2166136261; for (let i = 0; i < d.length; i++) { v ^= d[i]; v = Math.imul(v, 16777619); } h[kind + JSON.stringify(s)] = (v >>> 0) + JSON.stringify([r.state, r.rest, r.veil]); } return h; }"""
    with lab(args=SOFT, url=(ROOT.parent / 'object-art-phase3-0-d' / 'index.html').as_uri()) as page:
        a = page.evaluate(code)
    with lab(args=SOFT) as page:
        b = page.evaluate(code)
    return [('3.0-E を足しても、3.0-D の15種類は同じ画素・同じ状態の対応になる', a == b and len(a) == 150, f'{len(a)}通り 違い{[k for k in a if a[k] != b.get(k)][:5]}')]


def look():
    """画面の切り替えと URL"""
    out = []
    with lab(clean=False, args=SOFT) as page:
        tabs = page.evaluate('Object.keys(lab.TABS)')
        for t in tabs:
            page.evaluate('t => lab.change("tab", t)', t)
            page.wait_for_timeout(60)
        out.append(('9つの画面がエラーなく開く', len(tabs) == 9 and not page.errors, page.errors[:3]))
        # 文字と地の明るさの差（WCAG の計算）。地が画像や段調のボタンは除く
        r = page.evaluate(r'''async () => { const lum = v => { const q = v.map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return q[0] * .2126 + q[1] * .7152 + q[2] * .0722; }, rgb = t => t.match(/[\d.]+/g).map(Number), bad = new Set(); let n = 0;
          for (const t of Object.keys(lab.TABS)) { lab.change('tab', t); await new Promise(r => setTimeout(r, 350));
            for (const b of document.querySelectorAll('button')) { const s = getComputedStyle(b); if (!b.offsetParent || b.disabled || !b.textContent.trim() || s.backgroundImage !== 'none') continue; const g = rgb(s.backgroundColor); if (g.length > 3 && g[3] < 1) continue; const p = lum(rgb(s.color)), q = lum(g), v = (Math.max(p, q) + .05) / (Math.min(p, q) + .05); n++; if (v < 4.5) bad.add(t + ' ' + b.textContent.trim() + ' ' + v.toFixed(1)); } }
          return { n, bad: [...bad] }; }''')
        out.append(('ボタンの文字が地の色から読み取れる', r['n'] > 40 and not r['bad'], r))
        page.evaluate("lab.render({tab:'magic'})")
        r = page.evaluate(r'''() => { const bad = []; for (const kind of ObjectArt.SCHOOL) for (const tab of ['one', 'versus', 'kin', 'magic', 'touch']) { try { lab.render({ tab, kind }); } catch (e) { bad.push(tab + kind + e.message); } } return bad; }''')
        out.append(('全素材の個別・新旧・個体差・魔法・選択が開く', not r and not page.errors, r[:3]))
        grab = "() => { lab.paint(); return document.getElementById('picture').toDataURL(); }"
        cases = [{'tab': 'one', 'kind': 'candle', 'st': 'fire', 'no': {'candle': 4}, 'time': 'dusk'}, {'tab': 'versus', 'kind': 'rlamp', 'st': 'off', 'time': 'night'}, {'tab': 'kin', 'kind': 'basket', 'list': 'run', 'first': 13}, {'tab': 'people', 'duo': 5, 'pct': 130, 'grow': 'all'}, {'tab': 'people', 'duo': 12}, {'tab': 'scene', 'place': 'library', 'plan': 'more', 'mg': {'bowl1': 'ice', 'dict1': 'normal'}, 'at': {'trunk1': {'x': 700, 'y': 660}}, 'time': 'night', 'guide': True}, {'tab': 'touch', 'kind': 'trunk', 'trial': 'pot', 'how': 'now'}, {'tab': 'magic', 'kind': 'bowl', 'comp': True}]
        miss = []
        for c in cases:
            page.evaluate('o => lab.render(o)', c); page.wait_for_timeout(80)
            a = page.evaluate(grab); q = page.evaluate('lab.query()')
            page.goto((ROOT / 'index.html').as_uri() + '?' + q + '&still=1'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(120)
            if page.evaluate(grab) != a:
                miss.append(c['tab'] + ' ' + q)
        out.append(('コピーしたURLから同じ画面を再現できる', not miss, miss))
        page.goto((ROOT / 'index.html').as_uri() + '?tab=%3Cscript%3E&kind=__proto__&st=x&no=trunk.-3,zz.4&at=q.1.2&mg=bowl1.nope&trial=x&duo=99&z=NaN&lod=99'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(100)
        out.append(('壊れたURLでも既定の画面で開く', not page.errors and page.evaluate("lab.s.tab") == 'all', page.errors[:2]))
    return out


def desk():
    """操作と保存、登録寸法"""
    out = []
    with lab(clean=False, args=SOFT) as page:
        # 使い回す人物の絵が、先に描いた大きさに左右されないか。同じ絵を使う近い大きさを先に描いてから比べる
        r = page.evaluate(r'''() => { const W = ObjectArt.stage, cv = document.createElement('canvas'); cv.width = 260; cv.height = 420; const g = cv.getContext('2d', { willReadFrequently: true }), at = h => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 260, 420); g.setTransform(1.3, 0, 0, 1.3, 130, 400); W.who(g, 'fin', 0, 0, h, false, 2); return g.getImageData(0, 0, 260, 420).data; };
          let n = 0, bad = 0; for (let h = 120; h < 270; h += 11.7) for (const d of [.31, -.47]) { W.clearCast(); const a = at(h); W.clearCast(); at(h + d); const b = at(h); n++; if (a.some((v, i) => v !== b[i])) bad++; } W.clearCast(); lab.paint(); return { n, bad }; }''')
        out.append(('人物の見本が、先に描いた大きさに左右されない', r['n'] >= 20 and not r['bad'], r))
        r = page.evaluate(r'''() => { const A = ObjectArt, bad = []; for (const kind of A.SCHOOL) { const d = HV.things[kind], s = A.size(kind); if (d.w !== s[0] || d.h !== s[1]) bad.push([kind, d.w, d.h, s]); if (!A.FIT[kind] || !A.FIT[kind].why) bad.push(kind + ' 倍率'); } return bad; }''')
        out.append(('登録寸法が本編と同じで、推奨倍率と理由がある', not r, r))
        r = page.evaluate(r'''async () => { lab.render({ tab: 'scene', place: 'court' }); await new Promise(r => setTimeout(r, 60)); const shot = () => { lab.paint(); return document.getElementById('picture').toDataURL(); }, a = shot(); let R = 11; const next = n => (R = (R * 48271) % 2147483647) % n, W = ObjectArt.stage, bs = ['time', 'place', 'plan', 'ver', 'pct', 'grow', 'lod']; const V = { time: ['day', 'dusk', 'night'], place: ['village', 'court', 'class', 'library'], plan: ['main', 'more'], ver: ['e', 'temp', 'now'], grow: ['who', 'all'], pct: [100, 130], lod: [0, 1, 2] };
          for (let i = 0; i < 30; i++) { const k = bs[next(bs.length)]; lab.change(k, String(V[k][next(V[k].length)])); if (i % 2) lab.paint(); } lab.render({ tab: 'scene', place: 'court' }); return a === shot(); }''')
        out.append(('続けて操作したあと、元の条件に戻すと同じ画面になる', r and not page.errors, page.errors[:2]))
        r = page.evaluate('Object.keys(localStorage).length + Object.keys(sessionStorage).length')
        out.append(('本編の保存データに触れていない（保存領域が空のまま）', r == 0, r))
        page.evaluate("lab.render({tab:'scene',place:'library'})"); page.wait_for_timeout(80)
        box = page.evaluate("(() => { const p = lab.projection, h = p.hit.find(q => q.it.id === 'bowl1'), r = document.getElementById('picture').getBoundingClientRect(); return [r.x + p.ox + (h.x + h.w / 2) * p.k, r.y + p.oy + (h.y + h.h * .7) * p.k]; })()")
        page.mouse.click(*box); page.wait_for_timeout(60); pick = page.evaluate('lab.s.pick')
        page.locator('button[data-key="mg"][data-value="bowl1.ice"]').click(); page.mouse.move(*box); page.mouse.down(); page.mouse.move(box[0] + 40, box[1] + 10, steps=3); page.mouse.up(); page.wait_for_timeout(60)
        r = page.evaluate('[lab.s.mg.bowl1, !!lab.s.at.bowl1]')
        out.append(('水鉢を押して選び、凍らせ、ドラッグで動かせる', pick == 'bowl1' and r == ['ice', True], [pick, r]))
        page.keyboard.press('h'); a = page.evaluate("document.body.classList.contains('clean')"); page.keyboard.press('Escape'); b = page.evaluate("document.body.classList.contains('clean')")
        with page.expect_download() as d:
            page.locator('#png').click()
        out.append(('操作欄の表示・非表示とPNG保存', a and not b and d.value.suggested_filename.endswith('.png'), d.value.suggested_filename))
        r = page.evaluate("(() => { const s = lab.sprite('basket', 2, {seed:1}), d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data; let edge = 0; for (let x = 0; x < s.width; x++) edge += d[x * 4 + 3] + d[((s.height - 1) * s.width + x) * 4 + 3]; return [s.width, s.height, d[3], edge]; })()")
        out.append(('1点だけの透過PNGが、端で切れない', r[2] == 0 and r[3] == 0, r))
        out.append(('操作検査を通してエラーなし', not page.errors, page.errors[:3]))
    return out


def size(w, h, s, touch):
    """画面の寸法"""
    out, wide = [], "document.getElementById('picture').width"
    with lab(w, h, clean=False, scale=s, touch=touch) as page:
        # 読み込み直後は表示面への反映が1秒ほど遅れることがあるので、落ち着いてから寸法を変える
        page.wait_for_timeout(1200); over = page.evaluate('document.documentElement.scrollWidth - innerWidth'); a = page.evaluate(wide)
        page.set_viewport_size({'width': max(360, w - 200) if w > 400 else 360, 'height': h})
        try:
            page.wait_for_function(f'a => {wide} !== a', arg=a, timeout=5000)
        except Exception:
            pass  # 変わらなければ、下の比較で不合格になる
        page.wait_for_timeout(100); b = page.evaluate(wide)
        blank = page.evaluate("(() => { const c = document.getElementById('picture'), d = c.getContext('2d').getImageData(0, c.height / 2, c.width, 1).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(d[i] + ',' + d[i + 1]); return s.size; })()")
        out.append((f'{w}×{h}（倍率{s}）：横にはみ出さず、寸法を変えても描き直す', over <= 0 and a != b and blank > 20 and not page.errors, [over, a, b, page.errors[:2]]))
    return out


def swap(place):
    """3.1・3.2 の研究室の物を、この版に差し替えて動かす。相手のファイルは書き換えず、通信の途中で差しこむ"""
    top = ROOT.parents[1]

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=str(top), **k)
        def log_message(self, *a): pass
    class Server(http.server.ThreadingHTTPServer):
        request_queue_size = 128  # 既定の5では、同時に多くのファイルを読むと接続をこぼす
    name = {'3.1': 'background-courtyard-phase3-1', '3.2': 'background-interior-phase3-2'}[place]; html = (top / 'lab' / name / 'index.html').read_text(encoding='utf-8')
    tag = lambda d, ns: ''.join(f'<script src="../{d}/art/{n}.js"></script>' for n in ns); new = tag('object-art-phase3-0-e', ('stuff', 'kite', 'basket', 'trunk', 'flowerbed', 'broom', 'globe', 'dragon', 'dict', 'lamp', 'bowl', 'ladder', 'candle', 'link'))
    # 本編の絵の入口を、この版へ向ける。状態の旗はそのまま resolve へ渡す
    shim = "<script>(() => { const A = ObjectArt, D = HV.propArt; window.__drawn = {}; const go = (c, kind, e, t) => { const r = A.resolve(kind, e.s || {}, { pale: !!e.pale || (kind === 'dict' && !!(e.lostC || (e.e && e.e.lostC))) }); const o = { state: r.state, up: r.up, lod: 2, role: 'target' }; A.paint(c, kind, 1, o); A.live(c, kind, 1, { ...o, t }); }; const paint = A.paint; A.paint = (c, k, ...x) => { if (A.SCHOOL.includes(k)) __drawn[k] = (__drawn[k] || 0) + 1; return paint(c, k, ...x); }; for (const k of A.SCHOOL) D[k] = (c, e) => go(c, k, e, e.t || 0); if (window.IndoorProps) { const item = IndoorProps.item; IndoorProps.item = (c, it, t, ...x) => A.SCHOOL.includes(it.kind) ? go(c, it.kind, it.e || {}, t) : item(c, it, t, ...x); } })();</script>"
    if place == '3.1':
        key = '<script src="../object-art/art/compose.js"></script>'; html2 = html.replace(key, key + tag('object-art-phase3-0-d', ('matter', 'tree', 'log', 'bush', 'stone', 'timber', 'town', 'study', 'bank')) + new).replace('<script src="actors.js"></script>', shim + '<script src="actors.js"></script>')  # 中庭は object-render-bench の source.js が A.paint を置き換えるので、数える仕掛けはその後
    else:
        key = '<script src="../object-art-phase3-0-d/art/bank.js"></script>'; k2 = '<script src="props.js"></script>'; html2 = html.replace(key, key + new).replace(k2, k2 + shim) if k2 in html else html
    srv = Server(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start(); out = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(channel='msedge', args=ARGS); page = b.new_page(viewport={'width': 1280, 'height': 800}); errors = []
            page.on('pageerror', lambda e: errors.append(str(e)[:200])); page.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None); page.on('requestfailed', lambda r: errors.append(f'読み込み失敗 {r.url[-60:]} {r.failure}'))
            page.route(re.compile(rf'/{name}/(\?|$)'), lambda r: r.fulfill(body=html2, content_type='text/html; charset=utf-8')); page.goto(f'http://127.0.0.1:{srv.server_port}/lab/{name}/' + ('?mode=D' if place == '3.1' else '')); page.wait_for_timeout(6000); r = page.evaluate('[window.ObjectArt && ObjectArt.releaseE, window.__drawn]')
            if OUTSHOT:
                page.screenshot(path=f'{OUTSHOT}-{place}.png')
            out.append((f'{place} の研究室の物を差し替えて動かしても、エラーが出ない', html2 != html and r[0] == '3.0-E' and bool(r[1]) and not errors, [r, errors[:3]])); b.close()
    finally:
        srv.shutdown()
    return out


def guide():
    """統合ガイドに書いた順番と呼び方だけで動くか。ガイドの文章から読み込み欄を取り出し、本編の core.js と pen.js のあとに読む"""
    text = (ROOT / 'INTEGRATION_GUIDE.md').read_text(encoding='utf-8'); tags = re.findall(r'<script src="(lab/[^"]+)"></script>', text); top = ROOT.parents[1]; errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=ARGS); page = b.new_page(); page.on('pageerror', lambda e: errors.append(str(e)[:200]))
        for f in ['js/core.js', 'js/pen.js', *tags]:
            page.add_script_tag(path=str(top / f))
        r = page.evaluate(r'''() => { const A = ObjectArt, c = document.createElement('canvas').getContext('2d'), bad = []; c.canvas.width = c.canvas.height = 700; A.bank.enter('試し'); A.bank.tick(); let n = 0; for (const kind of Object.keys(A.kinds).filter(k => k !== 'dictink')) for (const s of [{}, { up: 1 }, { ice: 1, wet: 1 }, { stone: 1 }, { burnt: 1 }, { fire: 1 }]) { const r = A.resolve(kind, s, { pale: false }), o = { state: r.state, up: r.up, role: 'target', lod: 2, mag: 1 }; c.save(); c.clearRect(0, 0, 700, 700); c.translate(350, 600); c.scale(1.34, 1.34); A.paint(c, kind, 1, o); A.live(c, kind, 1, { ...o, t: 1 }); A.glow(c, kind, 1, o); c.restore(); n++; if (!c.getImageData(250, 300, 200, 310).data.some((v, i) => i % 4 === 3 && v > 200)) bad.push(kind + r.state); } return { n, bad, kinds: Object.keys(A.kinds).length }; }'''); b.close()
    return [('統合ガイドの読み込み順と呼び方だけで、全素材を描ける', len(tags) == 30 and not errors and not r['bad'], f"{len(tags)}ファイル {r} {errors[:2]}")]


OUTSHOT = None
JOBS = {'desk': [look, desk], 'swap': [lambda: swap('3.2'), lambda: swap('3.1')], 'guide': [guide], 'bank': [bank], 'same': [same], 'story': [story], 'touch': [touch], 'live': [live], 'old': [old], 'sweep': [lambda i=i: sweep(i) for i in range(3)], 'laws': [lambda i=i: laws(i) for i in range(2)], 'back': [lambda i=i: back(i) for i in range(2)], 'form': [lambda i=i: form(i) for i in range(3)],
        'size': [lambda a=a: size(*a) for a in ((1920, 1080, 1, False), (1280, 720, 1, False), (390, 844, 3, True), (844, 390, 2, True))]}

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); args = [a for a in sys.argv[1:] if not a.startswith('--')]
    OUTSHOT = next((a[7:] for a in sys.argv[1:] if a.startswith('--shot=')), None); t0 = time.time(); ok = True; n = 0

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
