"""素材と画面の自動検査。
  python -B tools/check.py              すべて（組ごとに分けて同時に実行。1分ほど）
  python -B tools/check.py desk laws    一部だけ
組：sweep（番号と状態を広く振る） laws（本編の法則） back（魔法をかけて戻す） bank（保存） same（番号と絵の対応）
    form（範囲・接地・影・反転） tree（葉と枝） desk（操作・URL） size（画面の寸法） court（中庭の研究室への差し替え）
    guide（統合ガイドの手順）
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
const A = ObjectArt, W = A.stage, KINDS = Object.keys(W.KINDS), MADE = KINDS.filter(k => A.kinds[k].crafted);
const optOf = (kind, st) => W.options({ kind, state: st, seed: 1, x: 0, y: 0, flat: true, still: true, ver: 'd' });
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
          for (const kind of KINDS.filter((k, i) => i % 3 === arg)) { const sts = Object.keys(W.STATES[kind]), big = kind === 'tree'; for (let seed = 1; seed <= (big ? 60 : 60); seed++) { const b = A.bounds(kind, seed); if (![b.x, b.y, b.w, b.h].every(Number.isFinite)) bad.push(kind + seed + ' 範囲'); const st = seed <= 6 ? sts : [sts[seed % sts.length]]; for (const s of st) for (const lod of seed <= 2 ? [0, 1, 2] : [2]) { n++; try { A.paint(g, kind, seed, { ...optOf(kind, s), lod, cache: false }); A.live(g, kind, seed, { ...optOf(kind, s), t: 1 }); } catch (e) { bad.push(kind + seed + s + ' ' + e.message); } } } }
          return { n, bad: bad.slice(0, 8), count: bad.length };''', half)
        out.append((f'番号・状態・画質を振っても描画が止まらない（{half + 1}/3）', r['count'] == 0 and not page.errors, f"{r['n']}通り {r['bad']} {page.errors[:2]}"))
    return out


def laws(half):
    """本編の法則で起こりうる状態を総当たりし、素材の旗と共通演出の旗が重ならないかを見る"""
    out = []
    with lab() as page:
        r = run(page, r'''const L = HV.laws, words = ['ig', 'ak', 'ruf', 'gran', 'lumi', 'sana', 'tera', 'sil', 'nil', 'vita', 'tor', 'ami', 'som'].flatMap(w => [{ w }, { w, neg: true }]);
          const bad = [], g = document.createElement('canvas').getContext('2d'); let seen = 0, steps = 0; const skins = new Set();
          for (const kind of KINDS.filter((k, i) => k !== 'tree' && i % 2 === arg)) { const start = L.make({ ...HV.things[kind], kind, id: kind }), q = [[start, 0]], done = new Set(); const id = e => JSON.stringify([e.s, e.size]);
            while (q.length) { const [e, n] = q.pop(), key = id(e); if (done.has(key)) continue; done.add(key); seen++;
              const s = Object.fromEntries(Object.entries(e.s).filter(([, v]) => v)), r = A.resolve(kind, s, {}), has = r.state.split('+'); skins.add(kind + ':' + r.state);
              // 素材が描いた姿を、共通演出がもう一度描かないこと
              const twice = { stone: 'stone', burnt: 'burnt', ice: 'ice', bloom: 'flower', lit: 'fire', shine: 'light', hurt: 'hurt' }; for (const k in twice) if (A.kinds[kind].crafted && has.includes(k) && (r.rest[twice[k]] || r.veil[twice[k]])) bad.push(kind + ' ' + r.state + ' 二重 ' + k);
              // 旗がどこかへ消えていないこと（描かれない状態がない）
              const shown = { stone: 'stone', burnt: 'burnt|fire', ice: 'ice', fire: 'lit|hot|fire', hurt: 'hurt', flower: 'bloom' }; for (const k in shown) if (s[k] && !r.rest[k] && !r.veil[k] && !new RegExp('(^|\\+)(' + shown[k] + ')(\\+|$)').test(r.state) && !(k === 'stone' && /tera/.test(HV.things[kind].tags || '')) && !(k === 'hurt' && kind === 'well')) { if (!(k === 'flower' && /burnt|stone|ice/.test(r.state))) bad.push(kind + ' ' + JSON.stringify(s) + ' → ' + r.state + ' で ' + k + ' が消えた'); }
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
          const trips = [['ruf', 'ruf-'], ['gran', 'gran-'], ['gran-', 'gran'], ['ig', 'ig-'], ['ak', 'ak-'], ['lumi', 'lumi-'], ['nil', 'nil-'], ['sana-', 'sana'], ['ak', 'ig-', 'ak-'], ['tera', 'tera-'], ['sil', 'sil-']]; let n = 0, home = 0;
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
          A.bank.clear(); let top = 0, lost = 0; const cv = document.createElement('canvas').getContext('2d'); cv.scale(2, 2); for (let f = 0; f < 120; f++) { A.bank.tick(); A.paint(cv, 'well', 1, {}); const h = A.bank.meter.misses; A.paint(cv, 'well', 1, {}); if (A.bank.meter.misses !== h) lost++; for (let i = 0; i < 3; i++) A.paint(cv, MADE[(f + i) % MADE.length], 1 + f, {}); top = Math.max(top, A.bank.pixels); }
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
        twin = [k for k in first if list(first.values()).count(first[k]) > 1]
        out.append(('番号が違えば、違う絵（1〜6番）', not twin, twin))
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


def tree():
    """広葉樹：葉の群れが枝につながっているか。45・15・81番を含む"""
    out = []
    with lab() as page:
        r = run(page, r'''const T = A.kinds.tree, O = A.old.tree, res = { new: [], old: [], pick: {} }; for (let s = 1; s <= 300; s++) { const n = T.audit(T.shape(s)), o = T.audit(O.shape(s)); if (n.groups !== 1 || n.bare || n.loose) res.new.push([s, n.groups, n.bare, n.loose]); if (o.groups !== 1 || o.bare || o.loose) res.old.push(s); if ([45, 15, 81].includes(s)) res.pick[s] = [o.groups, n.groups]; } return res;''')
        out.append(('広葉樹1〜300番：葉の群れが一つにつながり、枝が通っている', not r['new'], f"3.0-Dの該当{len(r['new'])}件 {r['new'][:4]}　3.0-Bは{len(r['old'])}件　45・15・81番の群れの数（旧→新） {r['pick']}"))
    return out


def desk():
    """操作・URL・新旧の倍率"""
    out = []
    with lab(clean=False, args=SOFT) as page:
        tabs = page.evaluate('Object.keys(lab.TABS)')
        for t in tabs:
            page.evaluate('t => lab.change("tab", t)', t)
            page.wait_for_timeout(60)
        out.append(('9つの画面がエラーなく開く', len(tabs) == 9 and not page.errors, page.errors[:3]))
        page.evaluate("lab.render({tab:'magic'})")
        r = page.evaluate(r'''() => { const bad = []; for (const kind of Object.keys(ObjectArt.stage.KINDS)) for (const tab of ['one', 'versus', 'kin', 'magic']) { try { lab.render({ tab, kind }); } catch (e) { bad.push(tab + kind + e.message); } } return bad; }''')
        out.append(('全素材の個別・新旧・個体差・魔法が開く', not r and not page.errors, r[:3]))
        grab = "() => { lab.paint(); return document.getElementById('picture').toDataURL(); }"
        cases = [{'tab': 'one', 'kind': 'pot', 'st': 'bloom', 'no': {'pot': 4}, 'time': 'dusk'}, {'tab': 'versus', 'kind': 'pole', 'st': 'lit', 'time': 'night'}, {'tab': 'kin', 'kind': 'tree', 'was': True}, {'tab': 'people', 'duo': 4, 'pct': 130, 'grow': 'all'}, {'tab': 'scene', 'place': 'town', 'plan': 'more', 'mg': {'pole2': 'lit', 'well1': 'ice'}, 'at': {'crate1': {'x': 700, 'y': 560}}, 'time': 'night', 'guide': True}, {'tab': 'matter', 'stuff': 'glass', 'z': 1.5, 'dx': .1}]
        miss = []
        for c in cases:
            page.evaluate('o => lab.render(o)', c); page.wait_for_timeout(80)
            a = page.evaluate(grab); q = page.evaluate('lab.query()')
            page.goto((ROOT / 'index.html').as_uri() + '?' + q + '&still=1'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(120)
            if page.evaluate(grab) != a:
                miss.append(c['tab'] + ' ' + q)
        out.append(('コピーしたURLから同じ画面を再現できる', not miss, miss))
        page.goto((ROOT / 'index.html').as_uri() + '?tab=%3Cscript%3E&kind=__proto__&st=x&no=well.-3,zz.4&at=q.1.2&mg=well1.nope&z=NaN&lod=99'); page.wait_for_function('() => window.lab'); page.wait_for_timeout(100)
        out.append(('壊れたURLでも既定の画面で開く', not page.errors and page.evaluate("lab.s.tab") == 'all', page.errors[:2]))
        r = page.evaluate(r'''() => { const W = ObjectArt.stage, bad = []; for (const kind in W.KINDS) { const a = W.rect({ kind, ver: 'now', k: 1.2, x: 500, y: 500, still: true }, 0), b = W.rect({ kind, ver: 'd', k: 1.2, x: 500, y: 500, still: true }, 0); if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(kind); const d = HV.things[kind]; if (d && (d.w !== ObjectArt.size(kind)[0] || d.h !== ObjectArt.size(kind)[1])) bad.push(kind + ' 登録寸法'); } return bad; }''')
        out.append(('新旧で同じ接地点・同じ倍率・同じ登録寸法になる', not r, r))
        r = page.evaluate(r'''async () => { lab.render({ tab: 'scene', place: 'village' }); await new Promise(r => setTimeout(r, 60)); const shot = () => { lab.paint(); return document.getElementById('picture').toDataURL(); }, a = shot(); let R = 11; const next = n => (R = (R * 48271) % 2147483647) % n, W = ObjectArt.stage, bs = ['time', 'place', 'plan', 'ver', 'rate', 'pct', 'lod']; const V = { time: ['day', 'dusk', 'night'], place: ['village', 'town', 'class'], plan: ['main', 'more'], ver: ['d', 'now'], rate: ['new', 'now'], pct: [100, 130], lod: [0, 1, 2] };
          for (let i = 0; i < 40; i++) { const k = bs[next(bs.length)]; lab.change(k, String(V[k][next(V[k].length)])); if (i % 2) lab.paint(); } lab.render({ tab: 'scene', place: 'village' }); return a === shot(); }''')
        out.append(('続けて操作したあと、元の条件に戻すと同じ画面になる', r and not page.errors, page.errors[:2]))
        r = page.evaluate('Object.keys(localStorage).length + Object.keys(sessionStorage).length')
        out.append(('本編の保存データに触れていない（保存領域が空のまま）', r == 0, r))
        page.evaluate("lab.render({tab:'scene',place:'town'})"); page.wait_for_timeout(80)
        box = page.evaluate("(() => { const p = lab.projection, h = p.hit.find(q => q.it.id === 'well1'), r = document.getElementById('picture').getBoundingClientRect(); return [r.x + p.ox + (h.x + h.w / 2) * p.k, r.y + p.oy + (h.y + h.h * .7) * p.k]; })()")
        page.mouse.click(*box); page.wait_for_timeout(60); pick = page.evaluate('lab.s.pick')
        page.locator('button[data-key="mg"][data-value="well1.ice"]').click(); page.mouse.move(*box); page.mouse.down(); page.mouse.move(box[0] + 40, box[1] + 10, steps=3); page.mouse.up(); page.wait_for_timeout(60)
        r = page.evaluate('[lab.s.mg.well1, !!lab.s.at.well1]')
        out.append(('井戸を押して選び、凍らせ、ドラッグで動かせる', pick == 'well1' and r == ['ice', True], [pick, r]))
        page.keyboard.press('h'); a = page.evaluate("document.body.classList.contains('clean')"); page.keyboard.press('Escape'); b = page.evaluate("document.body.classList.contains('clean')")
        with page.expect_download() as d:
            page.locator('#png').click()
        out.append(('操作欄の表示・非表示とPNG保存', a and not b and d.value.suggested_filename.endswith('.png'), d.value.suggested_filename))
        r = page.evaluate("(() => { const s = lab.sprite('teacup', 2, {seed:1}), d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data; let edge = 0; for (let x = 0; x < s.width; x++) edge += d[x * 4 + 3] + d[((s.height - 1) * s.width + x) * 4 + 3]; return [s.width, s.height, d[3], edge]; })()")
        out.append(('1点だけの透過PNGが、端で切れない', r[2] == 0 and r[3] == 0, r))
        out.append(('操作検査を通してエラーなし', not page.errors, page.errors[:3]))
    return out


def look():
    """画面の見やすさと、見本の人物"""
    out = []
    with lab(clean=False, args=SOFT) as page:
        # 文字と地の明るさの差（WCAG の計算）。地が画像や段調のボタンは除く
        r = page.evaluate(r'''async () => { const lum = v => { const q = v.map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return q[0] * .2126 + q[1] * .7152 + q[2] * .0722; }, rgb = t => t.match(/[\d.]+/g).map(Number), bad = new Set(); let n = 0;
          for (const t of Object.keys(lab.TABS)) { lab.change('tab', t); await new Promise(r => setTimeout(r, 350));
            for (const b of document.querySelectorAll('button')) { const s = getComputedStyle(b); if (!b.offsetParent || b.disabled || !b.textContent.trim() || s.backgroundImage !== 'none') continue; const g = rgb(s.backgroundColor); if (g.length > 3 && g[3] < 1) continue; const p = lum(rgb(s.color)), q = lum(g), v = (Math.max(p, q) + .05) / (Math.min(p, q) + .05); n++; if (v < 4.5) bad.add(t + ' ' + b.textContent.trim() + ' ' + v.toFixed(1)); } }
          return { n, bad: [...bad] }; }''')
        out.append(('ボタンの文字が地の色から読み取れる', r['n'] > 40 and not r['bad'], r))
        # 使い回す人物の絵が、先に描いた大きさに左右されないか。同じ絵を使う近い大きさを先に描いてから比べる
        r = page.evaluate(r'''() => { const W = ObjectArt.stage, cv = document.createElement('canvas'); cv.width = 260; cv.height = 420; const g = cv.getContext('2d', { willReadFrequently: true }), at = h => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 260, 420); g.setTransform(1.3, 0, 0, 1.3, 130, 400); W.who(g, 'fin', 0, 0, h, false, 2); return g.getImageData(0, 0, 260, 420).data; };
          let n = 0, bad = 0; for (let h = 120; h < 270; h += 11.7) for (const d of [.31, -.47]) { W.clearCast(); const a = at(h); W.clearCast(); at(h + d); const b = at(h); n++; if (a.some((v, i) => v !== b[i])) bad++; } W.clearCast(); lab.paint(); return { n, bad }; }''')
        out.append(('人物の見本が、先に描いた大きさに左右されない', r['n'] >= 20 and not r['bad'], r))
        out.append(('見やすさの検査を通してエラーなし', not page.errors, page.errors[:3]))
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


def court():
    """Astra の中庭の研究室の自然物を、この版に差し替えて動かす。中庭のファイルは書き換えず、通信の途中で差しこむ"""
    top = ROOT.parents[1]

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=str(top), **k)
        def log_message(self, *a): pass
    class Server(http.server.ThreadingHTTPServer):
        request_queue_size = 128  # 既定の5では、同時に多くのファイルを読むと接続をこぼす
    srv = Server(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f'http://127.0.0.1:{srv.server_port}/lab/background-courtyard-phase3-1/'
    out, extra = [], ''.join(f'<script src="../object-art-phase3-0-d/art/{n}.js"></script>' for n in ('matter', 'tree', 'log', 'bush', 'stone', 'timber', 'town', 'study', 'bank'))
    html = (top / 'lab/background-courtyard-phase3-1/index.html').read_text(encoding='utf-8'); key = '<script src="../object-art/art/compose.js"></script>'
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(channel='msedge', args=ARGS); page = b.new_page(viewport={'width': 1280, 'height': 800}); errors = []
            page.on('pageerror', lambda e: errors.append(str(e)[:200])); page.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None); page.on('requestfailed', lambda r: errors.append(f'読み込み失敗 {r.url[-60:]} {r.failure}'))
            page.route('**/background-courtyard-phase3-1/', lambda r: r.fulfill(body=html.replace(key, key + extra), content_type='text/html; charset=utf-8'))
            page.goto(base); page.wait_for_timeout(5000); r = page.evaluate("[window.ObjectArt && ObjectArt.release, !!(ObjectArt.bank && ObjectArt.bank.enter)]")
            for k in 'EFGH':
                page.keyboard.press(k.lower()); page.wait_for_timeout(300)
            page.screenshot(path=str(OUTSHOT)) if OUTSHOT else None
            out.append(('中庭の研究室へ差し替えて読み込んでも、エラーが出ない', key in html and r[0] == '3.0-D' and not errors, [key in html, r, errors[:3]])); b.close()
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
        r = page.evaluate(r'''() => { const A = ObjectArt, c = document.createElement('canvas').getContext('2d'), bad = []; c.canvas.width = c.canvas.height = 700; A.bank.enter('試し'); A.bank.tick(); let n = 0; for (const kind in A.kinds) for (const s of [{}, { up: 1 }, { ice: 1, wet: 1 }, { stone: 1 }, { burnt: 1 }, { fire: 1 }]) { const r = A.resolve(kind, s, { pale: false }), o = { state: r.state, up: r.up, role: 'target', lod: 2, mag: 1 }; c.save(); c.clearRect(0, 0, 700, 700); c.translate(350, 600); c.scale(1.34, 1.34); A.paint(c, kind, 1, o); A.live(c, kind, 1, { ...o, t: 1 }); A.glow(c, kind, 1, o); c.restore(); n++; if (!c.getImageData(250, 300, 200, 310).data.some((v, i) => i % 4 === 3 && v > 200)) bad.push(kind + r.state); } return { n, bad, kinds: Object.keys(A.kinds).length }; }'''); b.close()
    return [('統合ガイドの読み込み順と呼び方だけで、全素材を描ける', len(tags) == 16 and not errors and not r['bad'], f"{len(tags)}ファイル {r} {errors[:2]}")]


OUTSHOT = None
JOBS = {'desk': [desk, look], 'court': [court], 'guide': [guide], 'bank': [bank], 'same': [same], 'sweep': [lambda i=i: sweep(i) for i in range(3)], 'laws': [lambda i=i: laws(i) for i in range(2)], 'back': [lambda i=i: back(i) for i in range(2)], 'form': [lambda i=i: form(i) for i in range(3)], 'tree': [tree],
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
