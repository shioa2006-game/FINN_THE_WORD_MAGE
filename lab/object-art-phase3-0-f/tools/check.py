"""3.0-F の自動検査。
  python -B tools/check.py              すべて（組ごとに分けて同時に実行。1分ほど）
  python -B tools/check.py desk laws    一部だけ
組：old（直す前の素材が変わらない） same（番号と絵の対応・保存） form（端切れ・欠け） laws（本編の法則） state（状態の見分け・岩のひび）
    light（夜・小さい表示） scale（縮尺・街灯・台帳） reach（選ぶ形） look desk size（画面） swap（3.2.1 への差し替え） guide（統合ガイドの手順）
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
const A = ObjectArt, W = A.stage, V = A.view, KINDS = V.KINDS;
// 1点を紙に描き、画素を返す。m は絵の範囲の外側に取る余白
const make = (kind, seed, o = {}, q = 1, m = 30) => { const T = A.kinds[kind], G = T.shape(seed, {}), b = T.reach && o.up ? T.reach : T.box(G, o), cv = document.createElement('canvas'), w = Math.ceil((b.x1 - b.x0 + m * 2) * q), h = Math.ceil((b.y1 - b.y0 + m * 2) * q); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.scale(q, q); g.translate(m - b.x0, m - b.y0); A.paint(g, kind, seed, { cache: false, shadow: false, lod: 2, role: 'target', ...o }); const d = g.getImageData(0, 0, w, h).data; cv.width = 0; return { d, w, h, x: b.x0 - m, y: b.y0 - m, q }; };
const hash = p => { let v = 2166136261; for (let i = 0; i < p.d.length; i++) { v ^= p.d[i]; v = Math.imul(v, 16777619); } return v >>> 0; };
const optOf = (kind, st) => { const f = W.flags(kind, st), r = A.resolve(kind, f.s, f); return { state: r.state, up: r.up }; };
const lum = (d, i) => (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) * d[i + 3] / 255 + 235 * (1 - d[i + 3] / 255); // 生成りの紙に置いたときの明るさ
// 見える差（0〜255）。色の差に透け具合を掛ける。ほぼ透明な画素の1段階の丸めを、大きな違いと数えないため
const visible = (p, q) => { let e = 0; for (let i = 0; i < p.length; i += 4) { const a = p[i + 3], b = q[i + 3]; e = Math.max(e, Math.abs(a - b)); for (let j = 0; j < 3; j++) e = Math.max(e, Math.abs(p[i + j] * a - q[i + j] * b) / 255); } return e; };
// 同じ絵とみなすか。ブラウザーの丸めは、見える差で最大3、画素の0.2%ほど（20回に1回くらい、大きい絵だけに出る）。別の番号や状態なら、はるかに大きく違う
const alike = (p, q) => { if (p.length !== q.length || visible(p, q) > 4) return false; let n = 0; for (let i = 0; i < p.length; i += 4) { const a = p[i + 3], b = q[i + 3]; if (Math.max(Math.abs(a - b), ...[0, 1, 2].map(j => Math.abs(p[i + j] * a - q[i + j] * b) / 255)) > 1.5) n++; } return n / (p.length / 4) < .005; };
const run = (list, f) => { const bad = []; let n = 0; for (const a of list) { n++; const r = f(a); if (r) bad.push(r); } return { n, bad }; };
'''


def ask(page, body, arg=None):
    return page.evaluate('async (arg) => {' + LIB + body + '}', arg)


def old():
    """直す前の素材と受け渡しが、3.0-E の研究室と同じ画素のまま残っているか。選択の形も同じか"""
    code = r'''() => { const A = ObjectArt, KINDS = Object.keys(A.stage.KINDS).filter(k => k !== 'tree'), go = () => { const h = {}; for (const kind of KINDS) for (const s of [{}, { ice: 1, wet: 1 }, { wet: 1 }, { burnt: 1 }, { fire: 1 }, { stone: 1 }, { hurt: 1 }, { flower: 1 }, { light: 1 }, { up: 1 }]) { const r = A.resolve(kind, s, {}), T = A.kinds[window.PREV ? 'prev:' + kind : kind], b = T.box(T.shape(1, {}), {}), cv = document.createElement('canvas'); cv.width = Math.ceil(b.x1 - b.x0 + 40); cv.height = Math.ceil(b.y1 - b.y0 + 40); const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(20 - b.x0, 20 - b.y0); const o = { state: r.state, up: r.up, lod: 2, cache: false }; A.paint(c, kind, 1, o); const d = c.getImageData(0, 0, cv.width, cv.height).data; let v = 2166136261; for (let i = 0; i < d.length; i++) { v ^= d[i]; v = Math.imul(v, 16777619); } h[kind + JSON.stringify(s)] = (v >>> 0) + JSON.stringify([r.state, r.rest, r.veil]); cv.width = 0; } return h; }; return window.PREV ? A.stage.asPrev(go) : go(); }'''
    touch = '''() => { const A = ObjectArt; return Object.keys(A.stage.KINDS).filter(k => k !== 'tree').map(k => { const q = A.touch(k, 1, { state: 'normal' }); return k + JSON.stringify(q); }); }'''
    with lab(args=SOFT, url=(ROOT.parent / 'object-art-phase3-0-e' / 'index.html').as_uri()) as page:
        a, ta = page.evaluate(code), page.evaluate(touch)
    with lab(args=SOFT) as page:
        page.evaluate("window.PREV = 'prev:'")
        b, tb = page.evaluate(code), page.evaluate('() => ObjectArt.stage.asPrev(' + touch + ')')
    diff = [k for k in a if a[k] != b.get(k)]
    same = sum(x == y for x, y in zip(ta, tb))
    return [('直す前の28種類は、3.0-E の研究室と同じ画素・同じ状態の対応になる', len(a) >= 270 and not diff, f'{len(a)}通り 違い{diff[:4]}'), ('A.touch の呼び方と戻り値の項目が変わらない', len(ta) == len(tb) and all(set(re.findall(r'"(\w+)":', x)) == set(re.findall(r'"(\w+)":', y)) for x, y in zip(ta, tb)), f'{same}/{len(ta)}種類は値も同じ')]


def same(part):
    out = []
    with lab(args=SOFT) as page:
        r = ask(page, r'''const ks = KINDS.filter((_, i) => i % 2 === arg), sts = ['normal', 'ice', 'hurt', 'light', 'wet']; const at = (k, s, st, o) => hash(make(k, s, { ...optOf(k, W.STATES[k][st] ? st : 'normal'), ...o }));
          const a = {}, bad = [], pic = (k, s, st) => make(k, s, optOf(k, W.STATES[k][st] ? st : 'normal')).d; let n = 0; for (const k of ks) for (const st of sts) for (const s of [1, 7]) a[k + st + s] = pic(k, s, st); for (const st of sts.slice().reverse()) for (const k of ks.slice().reverse()) for (const s of [7, 1]) { n++; const p = a[k + st + s], q = pic(k, s, st); if (!alike(p, q)) bad.push(k + st + s + ' ' + visible(p, q).toFixed(1)); } // 対照：番号か状態が違う絵を、同じと見なさないこと
          const blind = ks.filter(k => alike(a[k + 'normal1'], a[k + 'ice1']) || !A.kinds[k].unique && alike(a[k + 'normal1'], a[k + 'normal7']));
          // 保存した絵と、保存しない絵が同じか。夜・小表示の札が鍵に入るか
          let m = 0, worst = 0; const cache = []; for (const k of ks) for (const f of [{}, { dark: 1 }, { small: 1 }, { dark: 1, small: 1 }]) { m++; A.bank.clear(); A.bank.tick(); const x = make(k, 3, { ...f, cache: true }), y = make(k, 3, { ...f, cache: true }), z = make(k, 3, f); let e = 0; for (let i = 0; i < z.d.length; i += 4) if (z.d[i + 3] !== y.d[i + 3] && Math.abs(z.d[i + 3] - y.d[i + 3]) > 6 || Math.max(Math.abs(z.d[i] - y.d[i]), Math.abs(z.d[i + 1] - y.d[i + 1]), Math.abs(z.d[i + 2] - y.d[i + 2])) * z.d[i + 3] > 6 * 255) e++; e /= z.d.length / 4; worst = Math.max(worst, e); if (!alike(x.d, y.d) || e > .003) /* 縁の丸めで、数画素だけ違う。3.0-D・3.0-E から同じ */ cache.push(k + JSON.stringify(f) + e.toFixed(4)); }
          const keys = []; for (const k of ks) { const h = [{}, { dark: 1 }, { small: 1 }].map(f => { A.bank.clear(); return hash(make(k, 3, { ...f, cache: true })); }); if (new Set(h).size !== (['rlamp', 'candle'].includes(k) && h[0] === h[1] ? 2 : 3)) keys.push(k); }
          return { n, bad, m, cache, keys, worst, blind };''', part)
        out.append((f'同じ番号・同じ状態なら、描く順番によらず同じ絵（{part + 1}/2）', r['n'] > 100 and not r['bad'] and not r['blind'], [r['n'], r['bad'][:4], r['blind']]))
        out.append((f'保存した絵と直接描いた絵がずれない（{part + 1}/2）', r['m'] > 40 and not r['cache'], [r['m'], round(r['worst'], 5), r['cache'][:4]]))
        out.append((f'夜・小さい表示の絵が、ふだんの絵と取り違えられない（{part + 1}/2）', not r['keys'], r['keys']))
        if part == 0:
            r = ask(page, r'''// 形の指定と、夜・小さい表示を一緒に渡したとき、形が変わらないか。輪郭の外枠で比べる
              const bad = [], edge = p => { let x0 = 1e9, x1 = -1, y0 = 1e9; for (let i = 3; i < p.d.length; i += 4) if (p.d[i] > 200) { const x = (i >> 2) % p.w, y = (i >> 2) / p.w | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); } return [x0 + p.x, x1 + p.x, y0 + p.y]; }; let n = 0;
              for (const [k, form] of [['candle', 'used'], ['candle', 'short'], ['dict', 'table'], ['trunk', 'plain'], ['tree', 'tall'], ['tree', 'slim'], ['tree', undefined], ['bush', undefined]]) for (const f of [{ dark: 1 }, { small: 1 }, { dark: 1, small: 1 }]) { n++; const a = edge(make(k, 2, { form })), b = edge(make(k, 2, { form, ...f })); if (a.some((v, i) => Math.abs(v - b[i]) > 3)) bad.push(k + form + JSON.stringify(f) + a + '/' + b); } return { n, bad };''')
            out.append(('形の指定と、夜・小さい表示の指定がぶつからない', r['n'] == 24 and not r['bad'], [r['n'], r['bad'][:3]]))
        out.append((f'エラーなし（{part + 1}/2）', not page.errors, page.errors[:2]))
    return out


def form(part):
    """端切れと、絵の欠け。竜の骨の上半分が消えた不具合を、二度と通さないための検査"""
    with lab(args=SOFT) as page:
        r = ask(page, r'''const ks = KINDS.filter((_, i) => i % 3 === arg), edge = [], lost = [], spill = []; let n = 0;
          for (const k of ks) { const base = {}; for (const st of Object.keys(W.STATES[k])) for (const s of [1, 2, 5]) { n++; const o = optOf(k, st); if (/shade|gone/.test(o.state)) continue; const p = make(k, s, { ...o, small: 1, dark: 1 }, 1, 14), T = A.kinds[k], b = T.reach && o.up ? T.reach : T.box(T.shape(s, {}), o); let e = 0, y0 = 1e9, y1 = -1e9, area = 0;
            // 絵の範囲(box)より外に、はっきりした画素が無いか。端の丸め1.5は許す
            for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const v = p.d[(y * p.w + x) * 4 + 3]; if (v < 40) continue; const X = x + .5 + p.x, Y = y + .5 + p.y; if (v > 90 && (X < b.x0 - 1.5 || X > b.x1 + 1.5 || Y < b.y0 - 1.5 || Y > b.y1 + 1.5)) e++; if (v > 200) { area++; y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } }
            if (e > 3) edge.push([k, st, s, e].join(' ')); if (st === 'normal') base[s] = [y1 - y0, area]; else if (/hurt|ice|light|wet|burnt|stone/.test(st) && !o.up && base[s] && (y1 - y0 < base[s][0] * .72 || area < base[s][1] * .72)) if (!(st === 'burnt' && ['pot', 'bush'].includes(k)) && k !== 'flowerbed') /* 焼けた草木は、もともと葉が落ちる */ lost.push([k, st, s, (y1 - y0).toFixed(0) + '/' + base[s][0].toFixed(0), (area / base[s][1]).toFixed(2)].join(' ')); } }
          return { n, edge, lost };''', part)
        return [(f'どの状態の絵も、決めた範囲からはみ出さない（{part + 1}/3）', r['n'] > 200 and not r['edge'], [r['n'], r['edge'][:6]]), (f'状態が変わっても、体の一部が消えない（{part + 1}/3）', not r['lost'] and not page.errors, [r['lost'][:6], page.errors[:2]])]


def laws(part):
    """本編の法則に、言葉をいろいろな順番で渡す。描けない状態・二重に描かれる状態・元へ戻らない状態が無いか"""
    with lab(args=SOFT) as page:
        r = ask(page, r'''const words = ['ig', 'ak', 'ruf', 'gran', 'lumi', 'sil', 'tera', 'sana', 'nil', 'fil'], all = words.flatMap(w => [w, w + '-']), ks = KINDS.filter((_, i) => i % 2 === arg), bad = [], twice = [], seen = new Set(), used = new Set(); let n = 0, R = 7 + arg; const next = m => (R = (R * 48271) % 2147483647) % m;
          for (const k of ks) for (let i = 0; i < 150; i++) { const len = 1 + i % 4, w = Array.from({ length: len }, () => all[next(all.length)]).join(' '); let f; try { f = W.cast(k, w); } catch (e) { continue; } if (!f || f.bad) continue; n++; const r = A.resolve(k, f.s, f), st = r.state.split('+'), v = r.rest || {}, key = k + r.state + !!r.up; st.forEach(q => used.add(q)); const dup = ['ice', 'hurt', 'light', 'stone', 'burnt'].filter(q => v[q]); if (dup.length && !(k === 'tree')) twice.push(k + ' ' + w + ' ' + dup); if (seen.has(key)) continue; seen.add(key); try { const p = make(k, 1, { state: r.state, up: r.up }, .5, 8); let s = 0; for (let j = 3; j < p.d.length; j += 4) s += p.d[j]; if (!s) bad.push(k + ' ' + r.state + ' 何も描かれない'); } catch (e) { bad.push(k + ' ' + r.state + ' ' + e.message); } }
          // 状態を重ねて全部消したとき、最初の絵に戻るか
          const back = []; for (const k of ks) { const a = hash(make(k, 1, optOf(k, 'normal'))); for (const st of ['ice', 'hurt', 'light']) { if (!W.STATES[k][st]) continue; make(k, 1, optOf(k, st)); } if (hash(make(k, 1, optOf(k, 'normal'))) !== a) back.push(k); }
          return { n, kinds: seen.size, bad, twice: [...new Set(twice)], used: [...used].sort(), back };''', part)
        return [(f'本編の法則で起きる姿を全部描ける（{part + 1}/2）', r['n'] > 600 and not r['bad'] and not page.errors, [r['n'], f"{r['kinds']}通りの姿", r['bad'][:4], page.errors[:2]]), (f'素材が描いた状態を、共通の演出へ二重に渡さない（{part + 1}/2）', not r['twice'], r['twice'][:4]), (f'状態を消すと、もとの絵に戻る（{part + 1}/2）', not r['back'], r['back'])]


def state(part):
    """状態の見分け。色を使わずに比べる"""
    with lab(args=SOFT) as page:
        if part == 0:
            r = ask(page, r'''// 岩の中央部で「暗い細い所」が占める割合。通常の岩と、割れた岩の間に開きがあるか
              const dark = (s, o) => { const p = make('rock', s, o, 1.5, 6); let n = 0, m = 0; for (let y = 6; y < p.h - 6; y++) for (let x = 8; x < p.w - 8; x++) { const i = (y * p.w + x) * 4; if (p.d[i + 3] < 250 || p.y + y / p.q > -12) continue; const e = [[-6, 0], [6, 0], [0, -6], [0, 6]].every(([u, v]) => p.d[((y + v) * p.w + x + u) * 4 + 3] > 250); if (!e) continue; m++; if (lum(p.d, i) < 52) n++; } return n / m * 100; };
              const of = (st, form) => { const a = []; for (let s = 1; s <= 60; s++) a.push(dark(s, { state: st, form })); return a; }, plain = of('normal'), back = of('normal', 'deep'), hurt = of('hurt'), prev = W.asPrev(() => { const a = []; for (let s = 1; s <= 60; s++) { const T = A.kinds['prev:rock']; a.push(dark2(s, T)); } return a; });
              function dark2(s, T) { const o = A.kinds.rock; A.kinds.rock = T; try { return dark(s, { state: 'normal' }); } finally { A.kinds.rock = o; } }
              const top = a => +Math.max(...a).toFixed(2), low = a => +Math.min(...a).toFixed(2); return { plain: top(plain), prev: top(prev), prevMany: prev.filter(v => v > low(hurt) * .5).length, back: top(back), hurt: low(hurt), mean: +(hurt.reduce((a, b) => a + b) / 60).toFixed(2) };''')
            return [('通常の岩60体のどれにも、魔法のひびほど暗い割れ目が無い', r['plain'] < r['hurt'] * .5, r), ('背景用の岩には、深い割れ目を残している', r['back'] > r['plain'] * 2, r['back'])]
        r = ask(page, r'''// 38%の大きさ・色なしで、通常との明るさの差。8画素四方の窓をずらし、いちばん変わった所の平均を取る。小さくても、1か所がはっきり変われば分かる
          const grey = (k, o) => { const p = make(k, 1, { ...o, small: 1 }, .38 * W.rateOf(k, 'f'), 14), a = []; for (let i = 0; i < p.d.length; i += 4) a.push(lum(p.d, i)); return { a, w: p.w, h: p.h }; }, low = [], rows = {}; let n = 0; for (const k of KINDS) { const base = grey(k, {}); for (const st of ['hurt', 'ice', 'light', 'burnt', 'stone', 'hot']) { if (!W.STATES[k][st]) continue; const o = optOf(k, st); if (o.up) continue; n++; const q = grey(k, o); let d = 0; for (let y = 0; y < q.h - 8; y += 2) for (let x = 0; x < q.w - 8; x += 2) { let m = 0; for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) { const i = (y + v) * q.w + x + u; m += Math.abs(q.a[i] - base.a[i]); } d = Math.max(d, m / 64); } (rows[st] ||= []).push(d); if (d < 28) low.push(`${k} ${st} ${d.toFixed(1)}`); } } const mid = {}; for (const k in rows) { const a = rows[k].sort((x, y) => x - y); mid[k] = [a[0], a[a.length >> 1]].map(v => +v.toFixed(1)); } return { n, low, mid };''')
        i = ask(page, r'''// 凍結しても、もとの模様が残るか。通常の絵と凍結の絵の明暗の並びの似かたを、直す前と比べる
          const like = (k, prev) => { const go = () => { const kk = prev ? 'prev:' + k : k, T = A.kinds[kk], f = W.flags(k, 'ice'), G = T.shape(1, {}), b = T.box(G), pic = st => { const cv = document.createElement('canvas'); cv.width = b.x1 - b.x0; cv.height = b.y1 - b.y0; const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(-b.x0, -b.y0); T.draw(c, G, { state: st, lod: 2, shadow: false, role: 'target' }); return c.getImageData(0, 0, cv.width, cv.height).data; }, r = A.resolve(k, { ice: 1, wet: 1 }, {}), x = pic('normal'), y = pic(r.state), u = [], v = []; for (let i = 0; i < x.length; i += 4) if (x[i + 3] > 240 && y[i + 3] > 240) { u.push(x[i] - x[i + 2]); v.push(y[i] - y[i + 2]); } const m = a => a.reduce((p, q) => p + q, 0) / a.length, mu = m(u), mv = m(v); let a = 0, p = 0, q = 0; u.forEach((e, i) => { a += (e - mu) * (v[i] - mv); p += (e - mu) ** 2; q += (v[i] - mv) ** 2; }); return a / Math.sqrt(p * q || 1); }; return prev ? W.asPrev(go) : go(); };
          const made = ['crate', 'barrel', 'chair', 'signpost', 'ladder', 'broom', 'cart', 'trunk', 'basket', 'book', 'bookpile', 'dict'], a = made.map(k => like(k, true)), b = made.map(k => like(k, false)), m = q => +(q.reduce((x, y) => x + y) / q.length).toFixed(2); return { before: m(a), after: m(b), low: made.filter((k, i) => b[i] < .55) };''')
        return [('色を使わず、38%の大きさでも、状態ごとに通常と明るさ・形が違う', r['n'] > 90 and not r['low'], r), ('凍っても、木・革・紙の色の並びが残る', not i['low'], i)]


def light():
    with lab(args=SOFT) as page:
        r = ask(page, r'''// 夜の町で、物ごとの平均の明るさが昼の何割か。前景（左下の樽・右下の草）は描く順番で比べる
          const shot = (time, front, ver = 'f') => { const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900; const c = cv.getContext('2d', { willReadFrequently: true }), s = V.base({ tab: 'light', place: 'town', time, lit: 'none', still: true }); W.scene(c, { id: 'town', time, items: V.sceneItems(s, ver), t: 0, lod: 2, q: 1, fresh: true, front }); return c; }, mean = (c, [x, y, w, h]) => { const d = c.getImageData(x, y, w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; return n / (d.length / 4); };
          const day = shot('day', 'after'), now = shot('night', 'after'), fix = shot('night', 'lit'), box = { 木箱: [300, 505, 60, 55], 樽: [400, 500, 62, 65], 岩: [680, 590, 90, 55], しげみ: [1150, 560, 60, 45], 道しるべ: [1345, 455, 90, 60], 石畳: [560, 760, 300, 80], '前景の樽': [4, 670, 80, 80], '前景の草': [1480, 640, 100, 80] }, out = {}; for (const k in box) out[k] = [mean(now, box[k]) / mean(day, box[k]), mean(fix, box[k]) / mean(day, box[k])].map(v => +v.toFixed(2)); return out;''')
        mine = {k: v for k, v in r.items() if not k.startswith('前景')}
        e = ask(page, r'''// 輪郭から内側2画素までのうち、地面といちばん差のある所。地面の色ごとに、直す前と比べる
          const edge = (kind, bg, prev, z, night) => { const it = { kind, state: 'normal', ver: prev ? 'prev' : 'f', seed: 1, k: W.rateOf(kind, 'f'), still: true, flat: true, x: 0, y: 0 }, cv = document.createElement('canvas'); cv.width = 160; cv.height = 140; const c = cv.getContext('2d', { willReadFrequently: true }), body = () => { c.save(); c.translate(80, 120); c.scale(z, z); W.draw(c, it, 0, { lod: 2, dark: night }); c.restore(); }; W.look.small = prev ? false : 'auto'; W.look.ratio = 1; body(); const a = c.getImageData(0, 0, 160, 140).data; c.fillStyle = bg; c.fillRect(0, 0, 160, 140); body(); if (night) { c.globalCompositeOperation = 'multiply'; c.fillStyle = W.ambient('town', 'night'); c.fillRect(0, 0, 160, 140); } const d = c.getImageData(0, 0, 160, 140).data, L = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, out = L(0); let n = 0, m = 0; for (let y = 2; y < 116; y++) for (let x = 2; x < 158; x++) { const i = (y * 160 + x) * 4; if (a[i + 3] < 150 || [a[i - 1], a[i + 7], a[i - 640 + 3]].every(v => v > 60)) continue; m++; let v = Math.abs(L(i) - out); const s = a[i - 1] < 60 ? 4 : a[i + 7] < 60 ? -4 : 640; for (const q of [i + s, i + s * 2]) if (a[q + 3] > 200) v = Math.max(v, Math.abs(L(q) - out)); n += v; } return n / m; };
          const ks = ['bush', 'log', 'signpost', 'rock', 'stone', 'crate', 'candle', 'broom'], bg = { 生成り: ['#f7f1e2'], 草地: ['#6f9a52'], 石畳: ['#a8a295'], 木の床: ['#9a6b48'], 夜の石畳: ['#a8a295', true] }, out = {}; for (const n in bg) { const m = p => ks.map(k => edge(k, bg[n][0], p, .38, bg[n][1])).reduce((a, b) => a + b) / ks.length; out[n] = [m(true), m(false)].map(v => +v.toFixed(1)); } return out;''')
        return [('夜は、今回の素材が背景の石畳と同じ割合で暗くなる', all(abs(v[0] - r['石畳'][0]) < .16 for v in mine.values()), r), ('前景だけが明るく残るのは描く順番のためで、順番を変えると直る', r['前景の樽'][0] > .9 and r['前景の樽'][1] < .65 and r['前景の草'][0] > .9 and r['前景の草'][1] < .65, [r['前景の樽'], r['前景の草']]),
                ('38%の大きさで、どの地面でも輪郭の明暗差が直す前より弱くならない', all(v[1] >= v[0] * .98 for v in e.values()), e), ('エラーなし', not page.errors, page.errors[:2])]


def scale():
    with lab(args=SOFT) as page:
        r = ask(page, r'''const bad = []; let n = 0; for (const k in A.CONTACT) A.CONTACT[k].forEach((q, i) => { n++; const v = A.contactOf(k, i); if (v < q.body[0] || v > q.body[1]) bad.push(`${k} ${q.part} ${v.toFixed(3)}`); }); const old = A.CONTACT.chair[0], o = A.contactOf('chair', 0, 1.34); const fit = A.SCHOOL.filter(k => Math.abs(A.SCALE[k].k - A.fit(k, 274)) > .002), none = KINDS.filter(k => !A.CONTACT[k] && !['bush', 'rock', 'stone', 'log', 'flowerbed', 'dragonbone'].includes(k)); return { n, bad, fit, none, chair: [o, A.contactOf('chair', 0), old.body], ks: KINDS.filter(k => !A.SCALE[k]) };''')
        p = ask(page, r'''const now = W.poles('now'), both = W.poles('both'), sign = W.poles('sign'), gap = l => Math.min(...l.slice(1).map((q, i) => q.x - l[i].x)); return { now: W.hides(now), sign: W.hides(sign), both: W.hides(both), xs: both.map(q => q.x), moved: both.map(q => q.moved), gap: gap(both), order: both.every((q, i) => !i || q.x > both[i - 1].x), k: now.every((q, i) => q.k === both[i].k) };''')
        d = ask(page, r'''const L = A.LEDGER, ids = L.map(q => q.id), done = L.filter(q => q.work === 'done'), bad = []; if (new Set(ids).size !== ids.length) bad.push('重複'); done.forEach(q => { if (!A.kinds[q.base]) bad.push(q.id + ' 素材が無い'); }); L.filter(q => q.work === 'new').forEach(q => { if (A.kinds[q.id]) bad.push(q.id + ' もうある'); }); L.forEach(q => { if (!A.ROLE[q.id] && !A.ROLE[q.base]) bad.push(q.id + ' 分類が無い'); if (!HV.things[q.id] && q.id !== 'lamp') bad.push(q.id + ' 本編の登録に無い'); }); return { n: L.length, done: done.length, bases: new Set(done.map(q => q.base)).size, derive: L.filter(q => q.work === 'derive').length, fresh: L.filter(q => q.work === 'new').length, bad };''')
        return [('ふれる所の高さが、全部ねらいの範囲に入る', r['n'] >= 25 and not r['bad'] and not r['none'], [r['n'], r['bad'], r['none']]), ('推奨倍率が全種類にあり、3.0-E の12種は A.fit と同じ', not r['ks'] and not r['fit'], [r['ks'], r['fit']]), ('いすの座面は、1.34倍では低く、1.54倍でひざの高さになる', r['chair'][0] < r['chair'][2][0] <= r['chair'][1], r['chair']),
                ('街灯の提案で、3つの看板が1つも隠れない。並び順と大きさは同じ', p['both'] == [0, 0, 0] and p['now'][0] > 0 and p['order'] and p['k'] and p['gap'] >= 112, p), ('台帳58件の進み具合に、重複と食い違いが無い', d['n'] == 58 and not d['bad'] and d['done'] + d['derive'] + d['fresh'] == 58, d)]


def reach():
    with lab(args=SOFT) as page:
        r = ask(page, r'''const bad = [], off = []; let n = 0; for (const k of KINDS) for (const st of ['normal', 'hurt', 'ice', 'big']) { if (!W.STATES[k][st]) continue; for (const s of [1, 4]) { n++; const o = optOf(k, st), q = A.reach(k, s, { state: o.state, up: o.up }), m = A.body(k, s, { state: o.state, up: o.up }); if (q.outline.length < 4 || q.outline.length > 160) bad.push(k + st + q.outline.length); if (q.simple.length > q.outline.length) bad.push(k + ' 簡略'); const i = Math.round((q.hit[1] - m.y) * m.scale) * m.w + Math.round((q.hit[0] - m.x) * m.scale); if (!m.alpha[i] && !m.alpha[i + 1] && !m.alpha[i - 1] && !m.alpha[i + m.w] && !m.alpha[i - m.w]) off.push(`${k} ${st} ${q.hit}`);
            // 輪郭の中と、本体の面との一致
            let a = 0, e = 0; const r2 = Math.round(2 * m.scale), on = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && m.alpha[y * m.w + x] > 0; for (let y = 0; y < m.h; y += 2) for (let x = 0; x < m.w; x += 2) { const v = on(x, y); if ([[r2, 0], [-r2, 0], [0, r2], [0, -r2]].some(([i, j]) => on(x + i, y + j) !== v)) continue; /* 縁から2単位は、線を簡略にしたぶんのずれ */ const h = A.reaching(q, m.x + (x + .5) / m.scale, m.y + (y + .5) / m.scale, 0), z = !!h && (h.how === 'solid' || h.how === 'clear'); if (v) a++; if (v !== z) e++; } if (e / a > .04) bad.push(`${k} ${st} ${s} 食い違い${(e / a * 100).toFixed(1)}%`); } } const H = k => A.reach(k, 1, { state: 'normal' }).holes.length; return { n, bad, off, holes: { はしご: H('ladder'), いす: H('chair'), 茶わん: H('teacup'), かご: H('basket'), 井戸: H('well'), 樽の山: H('barrels') } };''')
        t = ask(page, r'''const o = {}; for (const k in V.TRIALS) { o[V.TRIALS[k]] = {}; for (const h in W.HOWS) { const a = V.audit({ trial: k, how: h }); o[V.TRIALS[k]][h] = [a.wrong, a.worst, a.blank].map(v => +(v * 100).toFixed(1)); } } return o;''')
        s = ask(page, r'''// 影・湯気・炎が入らないか。本体の面が、直す前の全部の不透明部より広がらないか
          const b = A.body('teacup', 1, { state: 'normal' }), top = (() => { for (let i = 0; i < b.alpha.length; i++) if (b.alpha[i]) return b.y + Math.floor(i / b.w) / b.scale; })(), c = A.body('chair', 1, { state: 'normal' }), at = (m, x, y) => m.alpha[Math.round((y - m.y) * m.scale) * m.w + Math.round((x - m.x) * m.scale)] > 0, g = A.body('bowl', 1, { state: 'normal' }), g2 = A.body('bowl', 1, { state: 'normal' }, { glass: false }), P = A.toStage ? A.reach('chair', 1, { state: 'normal' }, { x: 500, y: 600, k: 2 }) : null; return { steam: top, under: at(c, -4, 1), seat: at(c, 0, -50), glass: [at(g, 0, -30), at(g2, 0, -30)], stage: [P.ground, P.hit] };''')
        return [('輪郭・すき間・命中点が、全種類の本体と合う', r['n'] > 150 and not r['bad'] and not r['off'], [r['n'], r['bad'][:5], r['off'][:5]]), ('はしご・いす・取っ手などのすき間を拾う', all(v > 0 for v in r['holes'].values()), r['holes']), ('湯気と足もとの影は本体に入らず、硝子の中は入れる・抜くを選べる', s['steam'] > -33 and not s['under'] and s['seat'] and s['glass'] == [True, False], s),
                ('6場面とも、見えている物と違う物を選ぶ割合が、現在の本編より小さい', all(v['reach'][0] < v['now'][0] and v['reach'][0] < 4 for v in t.values()), t), ('奥の物も、見えている所の8割以上で選べる', all(v['reach'][1] >= 80 for v in t.values()), {k: v['reach'][1] for k, v in t.items()})]


def tabs():
    """12の画面と、ボタンの読みやすさ"""
    with lab(clean=False, args=SOFT) as page:
        names = page.evaluate('Object.keys(lab.TABS)')
        r = page.evaluate(r'''async () => { const lum = v => { const q = v.map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return q[0] * .2126 + q[1] * .7152 + q[2] * .0722; }, rgb = t => t.match(/[\d.]+/g).map(Number), bad = new Set(); let n = 0;
          for (const t of Object.keys(lab.TABS)) { lab.change('tab', t); await new Promise(r => setTimeout(r, 350));
            for (const b of document.querySelectorAll('button')) { const s = getComputedStyle(b); if (!b.offsetParent || b.disabled || !b.textContent.trim() || s.backgroundImage !== 'none') continue; const g = rgb(s.backgroundColor); if (g.length > 3 && g[3] < 1) continue; const p = lum(rgb(s.color)), q = lum(g), v = (Math.max(p, q) + .05) / (Math.min(p, q) + .05); n++; if (v < 4.5) bad.add(t + ' ' + b.textContent.trim() + ' ' + v.toFixed(1)); } }
          return { n, bad: [...bad] }; }''')
        return [('12の画面がエラーなく開く', len(names) == 12 and not page.errors, page.errors[:3]), ('ボタンの文字が地の色から読み取れる', r['n'] > 40 and not r['bad'], r)]


def look(part):
    """選べる条件の組み合わせ"""
    with lab(clean=False, args=SOFT) as page:
        r = page.evaluate(r'''arg => { const V = ObjectArt.view, bad = [], all = [], t = o => all.push(o); for (const kind of V.KINDS) for (const ver of ['f', 'prev', 'both']) t({ tab: 'state', kind, ver }); for (const kind of V.KINDS) t({ tab: 'reach', kind }); for (const mat in V.MATS) t({ tab: 'ice', mat, ver: 'both' }); for (const group in V.GROUPS) for (const pct of [100, 130, 145]) t({ tab: 'scale', group, pct }); t({ tab: 'scale', group: 'hand', by: 'motion' }); for (const rock of ['step', 'pair', 'stone']) t({ tab: 'rock', rock, first: 40 }); for (const st of ['normal', 'ice', 'hurt', 'light', 'wet']) for (const bg of ['paper', 'grass', 'night']) t({ tab: 'small', st, bg, ring: true, crowd: st === 'ice' });
          let n = 0; all.forEach((o, i) => { if (i % 3 !== arg) return; n++; try { lab.render(o); } catch (e) { bad.push(JSON.stringify(o) + e.message); } }); return { n, bad }; }''', part)
        return [(f'素材・材質・縮尺・小さい表示の組み合わせがエラーなく描ける（{part + 1}/3）', r['n'] > 45 and not r['bad'] and not page.errors, [r['n'], r['bad'][:3], page.errors[:2]])]


def link():
    """コピーしたURL。灯りのにじみは±2（255段階）ゆれるので、それを超える違いだけを数える"""
    out = []
    keep = "() => { lab.paint(); const c = document.getElementById('picture'); return c.toDataURL(); }"
    diff = "async a => { const im = new Image(); im.src = a; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); lab.paint(); const p = document.getElementById('picture'); if (p.width !== c.width || p.height !== c.height) return 999; const x = g.getImageData(0, 0, c.width, c.height).data; g.clearRect(0, 0, c.width, c.height); g.drawImage(p, 0, 0); const y = g.getImageData(0, 0, c.width, c.height).data; let e = 0; for (let i = 0; i < x.length; i++) e = Math.max(e, Math.abs(x[i] - y[i])); return e; }"
    with lab(clean=False, args=SOFT) as page:
        cases = [{'tab': 'rock', 'rock': 'pair', 'first': 21}, {'tab': 'ice', 'mat': 'paper', 'ver': 'both', 'bg': 'wood'}, {'tab': 'state', 'kind': 'rlamp', 'no': {'rlamp': 4}}, {'tab': 'mix', 'mix': 'thaw'}, {'tab': 'scale', 'group': 'hand', 'by': 'motion', 'pct': 130}, {'tab': 'light', 'place': 'hill', 'time': 'dusk', 'lit': 'magic', 'front': 'lit', 'ver': 'both'}, {'tab': 'lamp', 'plan': 'sign', 'cover': True, 'time': 'night', 'lit': 'lamp'}, {'tab': 'small', 'bg': 'night', 'st': 'ice', 'ring': True}, {'tab': 'reach', 'kind': 'cart', 'trial': 'cart', 'how': 'touch'}, {'tab': 'role', 'grey': True}]
        miss = []
        for c in cases:
            page.evaluate('o => lab.render(o)', c); page.wait_for_timeout(80); a, q = page.evaluate(keep), page.evaluate('lab.query()')
            page.goto((ROOT / 'index.html').as_uri() + '?' + q + '&still=1'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(300); e = page.evaluate(diff, a)
            if e > 2:
                miss.append(f"{c['tab']} {q} 差{e}")
        out.append(('コピーしたURLから同じ画面を再現できる', not miss, miss))
        page.goto((ROOT / 'index.html').as_uri() + '?tab=%3Cscript%3E&kind=__proto__&st=x&no=trunk.-3,zz.4&trial=x&pct=7&z=NaN&lod=99'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(100)
        out.append(('壊れたURLでも既定の画面で開く', not page.errors and page.evaluate("lab.s.tab") == 'all', page.errors[:2]))
    return out


def desk():
    out = []
    with lab(clean=False, args=SOFT) as page:
        r = page.evaluate(r'''async () => { const start = { tab: 'light', place: 'town' }; lab.render(start); await new Promise(r => setTimeout(r, 60)); const shot = () => { lab.paint(); return document.getElementById('picture').toDataURL(); }, a = shot(); let R = 11; const next = n => (R = (R * 48271) % 2147483647) % n, S = { time: ['day', 'dusk', 'night'], place: ['village', 'court', 'hill', 'town'], ver: ['f', 'prev', 'both'], lit: ['none', 'lamp', 'magic'], front: ['after', 'lit'], lod: [0, 1, 2] }, ks = Object.keys(S); for (let i = 0; i < 30; i++) { const k = ks[next(ks.length)]; lab.change(k, String(S[k][next(S[k].length)])); if (i % 2) lab.paint(); } lab.render(start); return a === shot(); }''')
        out.append(('続けて操作したあと、元の条件に戻すと同じ画面になる', r and not page.errors, page.errors[:2]))
        r = page.evaluate('Object.keys(localStorage).length + Object.keys(sessionStorage).length')
        out.append(('本編の保存データに触れていない（保存領域が空のまま）', r == 0, r))
        page.locator('#tabs button', has_text='一覧').click(); page.wait_for_timeout(80)
        box = page.evaluate("(() => { const p = lab.projection, h = p.hit.find(q => q.kind === 'crate'), r = document.getElementById('picture').getBoundingClientRect(); return [r.x + p.ox + (h.x + h.w / 2) * p.k, r.y + p.oy + (h.y + h.h / 2) * p.k]; })()")
        page.mouse.click(*box); page.wait_for_timeout(80); a = page.evaluate('[lab.s.tab, lab.s.kind]')
        page.locator('#views button', has_text='並べる').click(); page.keyboard.press('ArrowRight'); page.wait_for_timeout(60); b = page.evaluate('[lab.s.ver, lab.s.no.crate]')
        out.append(('一覧の木箱を押すと状態の画面に移り、新旧の並べ替えと番号送りができる', a == ['state', 'crate'] and b == ['both', 2], [a, b]))
        page.keyboard.press('h'); a = page.evaluate("document.body.classList.contains('clean')"); page.keyboard.press('Escape'); b = page.evaluate("document.body.classList.contains('clean')")
        with page.expect_download() as d:
            page.locator('#png').click()
        out.append(('操作欄の表示・非表示とPNG保存', a and not b and d.value.suggested_filename.endswith('.png'), d.value.suggested_filename))
        out.append(('操作検査を通してエラーなし', not page.errors, page.errors[:3]))
    return out


def size(w, h, s, touch):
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


PARTS = ('studio', 'break', 'nature', 'frost', 'craft', 'glow', 'state', 'catalog', 'reach')


def swap(mode):
    """3.2.1 の研究室へ、この版を足して動かす。相手のファイルは書き換えず、通信の途中で読み込みだけを差しこむ"""
    top, name = ROOT.parents[1], 'background-interaction-phase3-2-1'

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=str(top), **k)
        def log_message(self, *a): pass

    class Server(http.server.ThreadingHTTPServer):
        request_queue_size = 128  # 既定の5では、同時に多くのファイルを読むと接続をこぼす
    html = (top / 'lab' / name / 'index.html').read_text(encoding='utf-8'); key = '<script src="../object-art-phase3-0-e/art/link.js"></script>'
    html2 = html.replace(key, key + ''.join(f'<script src="../{ROOT.name}/art/{n}.js"></script>' for n in PARTS) + "<script>window.__drawn={};{const p=ObjectArt.paint;ObjectArt.paint=(c,k,s,o)=>{__drawn[k+' '+(o&&o.state)]=1;return p(c,k,s,o)}}</script>")
    srv = Server(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(channel='msedge', args=ARGS); page = b.new_page(viewport={'width': 1280, 'height': 800}); errors = []
            page.on('pageerror', lambda e: errors.append(str(e)[:200])); page.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None); page.on('requestfailed', lambda r: errors.append(f'読み込み失敗 {r.url[-60:]} {r.failure}'))
            page.route(re.compile(rf'/{name}/(\?|$)'), lambda r: r.fulfill(body=html2, content_type='text/html; charset=utf-8')); page.goto(f'http://127.0.0.1:{srv.server_port}/lab/{name}/?{mode}'); page.wait_for_timeout(5000)
            r = page.evaluate('[window.ObjectArt && ObjectArt.releaseF, Object.keys(window.__drawn || {}).length, Object.keys(window.__drawn || {}).slice(0, 6)]')
            if OUTSHOT:
                page.screenshot(path=f'{OUTSHOT}-{re.sub("[^a-z0-9A-Z]", "", mode)}.png')
            b.close()
            return [(f'3.2.1 の研究室（{mode}）に足して動かしても、エラーが出ない', html2 != html and r[0] == '3.0-F' and r[1] > 0 and not errors, [r, errors[:3]])]
    finally:
        srv.shutdown()


def guide():
    """統合ガイドに書いた順番と呼び方だけで動くか。ガイドの文章から読み込み欄を取り出し、本編の core.js と pen.js のあとに読む"""
    text = (ROOT / 'INTEGRATION_GUIDE.md').read_text(encoding='utf-8'); tags = re.findall(r'<script src="(lab/[^"]+)"></script>', text); top = ROOT.parents[1]; errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=ARGS); page = b.new_page(); page.on('pageerror', lambda e: errors.append(str(e)[:200]))
        for f in ['js/core.js', 'js/pen.js', *tags]:
            page.add_script_tag(path=str(top / f))
        r = page.evaluate(r'''() => { const A = ObjectArt, c = document.createElement('canvas').getContext('2d'), bad = []; c.canvas.width = c.canvas.height = 700; A.bank.enter('試し'); A.bank.tick(); let n = 0; for (const kind of Object.keys(A.SCALE)) for (const s of [{}, { up: 1 }, { ice: 1, wet: 1 }, { wet: 1 }, { stone: 1 }, { hurt: 1 }, { light: 1 }, { burnt: 1 }, { fire: 1 }]) { const r = A.resolve(kind, s, { pale: false }), o = { state: r.state, up: r.up, role: 'target', lod: 2, mag: 1, dark: true, small: A.isSmall(.5) }; c.save(); c.clearRect(0, 0, 700, 700); c.translate(350, 600); c.scale(A.scaleOf(kind, 265), A.scaleOf(kind, 265)); A.paint(c, kind, 1, o); A.live(c, kind, 1, { ...o, t: 1 }); A.glow(c, kind, 1, o); c.restore(); n++; if (!c.getImageData(250, 200, 200, 410).data.some((v, i) => i % 4 === 3 && v > 200)) bad.push(kind + r.state); if (kind !== 'tree') { const q = A.reach(kind, 1, o, { x: 350, y: 600, k: 1 }); if (!q.hit || !A.body(kind, 1, o).alpha.length) bad.push(kind); } } return { n, bad, kinds: Object.keys(A.SCALE).length }; }'''); b.close()
    return [('統合ガイドの読み込み順と呼び方だけで、全素材を描ける', len(tags) == 30 + len(PARTS) and not errors and not r['bad'], f"{len(tags)}ファイル {r} {errors[:2]}")]


OUTSHOT = None
JOBS = {'desk': [tabs, link, desk], 'look': [lambda i=i: look(i) for i in range(3)], 'swap': [lambda: swap('room=class&mode=D'), lambda: swap('room=library&mode=G')], 'light': [light], 'reach': [reach], 'state': [lambda: state(0), lambda: state(1)], 'old': [old], 'guide': [guide], 'scale': [scale], 'same': [lambda i=i: same(i) for i in range(2)], 'laws': [lambda i=i: laws(i) for i in range(2)], 'form': [lambda i=i: form(i) for i in range(3)],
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
