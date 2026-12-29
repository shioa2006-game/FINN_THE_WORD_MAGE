"""Phase 4.2 の自動検査。
  python -B tools/check.py             すべて（組に分けて同時に。1分ほど）
  python -B tools/check.py pick calm   一部だけ
組：states（全状態を描けて、見分けがつく） edge（描いた範囲が切れない） pick（選択と着弾。PCとタッチ） back（解除・再表示）
    calm（動きをおさえる） old（統合前の側が、制作物を読まない本編と同じ画素） others（対象外の物と部屋が変わらない）
    frost（氷塊の対象と、二重に重ならないこと） small（スマートフォンの縦・横） kit（まとめた1ファイル）
1つでも通らなければ終了コード1。模擬の検証で、見た目の良し悪しは判定しない。描画時間は tools/bench.py"""
import base64
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import bundle
from lab import ROOT, lab

# 部屋・個体・かける言葉の並び。言葉は本編の法則（js/laws.js）どおりに働く
WORDS = ['', 'ak', '-ak', '-ig', 'ak -ig', '-ig ig', 'ig', '-vel', 'vel', 'tera', 'tera ig', 'gran', 'gran gran', '-gran', 'ruf', 'ruf -ig', 'ruf-', '-ruf', 'sil', 'sil sil', 'sil vel sil', 'sil -ig', 'sil tera', 'lumi', '-lumi', 'vita', 'nil', '-sana', 'sana']
SPOTS = [('court', 'fountain'), ('court', 'cpd'), ('hill', 'pond'), ('hill', 'windmill'), ('town', 'forge'), ('lounge', 'fireplace'), ('hall', 'hooks'), ('village', 'fluff'), ('village', 'bubble'), ('ruin2', 'nest'), ('gorge', 'slab'), ('gorge', 'bridge'), ('gorge', 'river')]
JS = r'''
window.K = (() => {
  const { H, A, W, G } = Lab, V = A.vivid;
  const reset = (room, id, words, still) => { Lab.scene(room, { step: 'zz' }); if (!W.get(id)) Lab.scene(room); if (!W.get(id)) return null; words && Lab.apply(id, words); if (!still) Lab.frames(9, .28); return W.get(id); }; // 0.28秒ずつ進め、浮く・縮む・塗り替わる途中を終わらせる
  const pix = (x, y, w, h) => { const [a, b, p, q] = Lab.rect(x, y, w, h).map(Math.round), c = document.createElement('canvas'); c.width = p; c.height = q; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(Lab.view, a, b, p, q, 0, 0, p, q); return g.getImageData(0, 0, p, q).data; };
  const diff = (a, b, tol = 2) => { let n = 0, m = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d > tol) n++; if (d > m) m = d; } return { n, m, rate: n / (a.length / 4) }; };
  const area = id => { if (id === 'river' || id === 'bridge') return [600, 300, 600, 560]; const e = W.get(id), b = G.box(e); return [Math.max(0, b.x - b.w * .8), Math.max(0, b.y - b.h * 1.3), b.w * 1.6, b.h * 1.6]; };
  return { H, A, W, G, V, reset, pix, diff, area };
})();
'''


def ask(page, body, arg=None):
    page.evaluate(JS)
    return page.evaluate('async arg => {const {H,A,W,G,V,reset,pix,diff,area}=K;' + body + '}', arg)


def states(part):
    with lab(dpr=1) as (page, err):
        r = ask(page, r'''const bad = [], looks = {}, same = []; let n = 0;
          for (const [room, id] of arg.spots) { const seen = new Map(); for (const w of arg.words) { const e = reset(room, id, w); if (!e) { bad.push(id + ' がいない'); break; } n++; const owned = H.objects.owns(e), v = owned && H.objects.info(e), key = owned ? v.o.state + (v.o.up ? '+up' : '') + '/' + e.size : id === 'river' ? V.gorge.riverState(e.s) + (e.s.vine || e.s.plant ? '+plant' : '') + (e.s.flower ? '+bloom' : '') : V.gorge.form(e) + (e.s.ice ? '+ice' : '') + (e.s.hid ? '+hid' : '') + (e.s.flower ? '+bloom' : ''); if (e.s.hid && owned) continue; if (seen.has(key)) continue; const d = pix(...area(id)); for (const [k, q] of seen) if (diff(d, q, 14).rate < .0006) same.push(`${id}: ${k} と ${key}`); seen.set(key, d); } looks[id] = [...seen.keys()]; }
          return { n, looks, bad, same };''', dict(spots=SPOTS[part::4], words=WORDS))
        total = sum(len(v) for v in r['looks'].values())
        return [('全部の状態を例外なく描け、ちがう状態は画面でもちがって見える', not r['bad'] and not r['same'] and not err, f"{r['n']}通りの言葉 → {total}姿 " + str(r['bad'] + r['same'][:6] + err[:3] or '')), ('__looks', True, r['looks'])]


def edge():
    with lab(dpr=1) as (page, err):
        r = ask(page, r'''const bad = []; let n = 0; const P = 40, Q = 1;
          for (const [room, id] of arg.spots) { if (id === 'river' || id === 'bridge') continue; const seen = new Set(); for (const w of arg.words) { const e = reset(room, id, w, 1); if (!e || e.s.hid) continue; const v = H.objects.info(e), key = v.o.state + v.o.up; if (seen.has(key)) continue; seen.add(key); n++; const T = A.kinds[v.k], g = T.shape(v.seed), b = T.box(g, v.o), cv = document.createElement('canvas'); cv.width = b.x1 - b.x0 + P * 2; cv.height = b.y1 - b.y0 + P * 2; const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(P - b.x0, P - b.y0); T.draw(c, g, { ...v.o, cache: false, shadow: undefined }); const d = c.getImageData(0, 0, cv.width, cv.height).data; let out = 0, far = [0, 0, 0, 0]; for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if ((x < P - 1 || y < P - 1 || x > cv.width - P || y > cv.height - P) && d[(y * cv.width + x) * 4 + 3] > 10) { out++; far = [Math.max(far[0], P - x), Math.max(far[1], P - y), Math.max(far[2], x - cv.width + P), Math.max(far[3], y - cv.height + P)]; } if (out) bad.push(`${id} ${key} 左上右下へ${far}`); } }
          return { n, bad };''', dict(spots=SPOTS, words=WORDS))
        return [('静止画の範囲（box）から絵がはみ出さない＝切れない', not r['bad'] and not err, f"{r['n']}姿 {r['bad'][:8] + err[:2]}")]


def pick(part):
    """着弾点を押す・触れる。前に別の物が重なる所は、その物が選ばれてよい"""
    with lab(dpr=1, touch=part % 2 == 1) as (page, err):
        r = ask(page, r'''const bad = [], off = [], front = []; let n = 0;
          for (const [room, id] of arg.spots) for (const w of arg.words) { const e = reset(room, id, w); if (!e) continue; n++; let p; if (id === 'river') p = { x: 905, y: 640 }; else if (id === 'bridge') p = e.s.hid ? null : { x: 690, y: 500 }; else { const h = H.objects.impact(e); p = { x: h.cx, y: h.cy }; } if (!p) continue; if (e.s.hid) continue;
            // 着弾点が、選ぶ形の上にあるか
            if (H.objects.owns(e)) { const m = H.objects.mask(e), v = H.objects.info(e), k = e._k, P = H.objects.pos(e), q = e._inverse.transformPoint(p), X = Math.round((q.x - m.x) * m.scale), Y = Math.round((q.y - m.y) * m.scale); let hit = 0; for (let dy = -4; dy < 5; dy++) for (let dx = -4; dx < 5; dx++) { const i = (Y + dy) * m.w + X + dx; if (X + dx >= 0 && X + dx < m.w && m.alpha[i] > 0) hit = 1; } if (!hit) off.push(`${id} [${w}] ${v.o.state}`); }
            const got = G.pick(p.x, p.y, arg.finger); if (got !== e) { if (got && (got.y > e.y || got.d.person)) front.push(`${id}→${got.id}`); else bad.push(`${id} [${w}] → ${got?.id}`); } }
          return { n, bad, off, front: [...new Set(front)] };''', dict(spots=SPOTS[part // 2::3], words=WORDS, finger=22 if part % 2 else 6))
        kind = 'タッチ模擬' if part % 2 else 'PC'
        return [(f'着弾点が選ぶ形の上にあり、そこを押すとその物が選ばれる（{kind}）', not r['bad'] and not r['off'] and not err, f"{r['n']}通り {r['bad'][:6] + r['off'][:6] + err[:2]} 手前の物が選ばれる所 {r['front']}")]


def blank():
    """何もない所を選ばない。鉤の跡、水たまりの外、風車の羽根の外、川岸"""
    with lab(dpr=1) as (page, err):
        r = ask(page, r'''const t = (room, id, w, x, y) => { reset(room, id, w); return G.pick(x, y, 6)?.id || null; };
          return { puddle: t('court', 'cpd', '', 1125, 560), pond: t('hill', 'pond', 'ak', 640, 455), bank: t('gorge', 'river', '', 640, 700), under: t('gorge', 'bridge', 'gran', 905, 640), spanOff: t('gorge', 'bridge', '', 905, 465), spanOn: t('gorge', 'bridge', 'gran', 905, 465), hid: t('gorge', 'bridge', 'nil', 905, 465), vine: t('gorge', 'bridge', 'sil', 905, 510) };''')
        ok = r['puddle'] != 'cpd' and r['pond'] != 'pond' and r['bank'] is None and r['under'] == 'river' and r['spanOff'] == 'river' and r['spanOn'] == 'bridge' and r['hid'] == 'river' and r['vine'] == 'bridge'
        return [('絵のない所では選ばれず、橋を伸ばした所・消した所で選ぶ物が入れ替わる', ok and not err, r)]


def back():
    """言葉をかけてから元にもどすと、同じ時刻では元と同じ画素になる。部屋を作り直しても同じ"""
    with lab(dpr=1) as (page, err):
        r = ask(page, r'''const bad = []; let n = 0; const at = (room, id) => { G.t = 40; if (V.shift.reset) V.shift.reset(); const e = W.get(id); for (const q of W.ents) { delete q._h; delete q._k; q._r = 0; q._sq = 0; } const all = W.ents; W.ents = all.filter(q => q.id === id || ['river', 'bridge', 'slab'].includes(q.id)); G.draw(0); G.t = 40; G.draw(0); const d = pix(...area(id)); W.ents = all; return d; }; // まばたきする人物・生き物は、比べる絵から外す
          const plain = () => { H.fx.clear(); H.opts.calm = 1; }; for (const [room, id] of arg.spots) for (const w of ['ak -ig', 'gran', 'sil sil', '-ak', 'tera', 'ig']) { const e = reset(room, id, ''); if (!e) continue; plain(); const keep = W.snap(), a = at(room, id); Lab.apply(id, w); H.opts.calm = 0; Lab.frames(12, .05); W.back(keep); Lab.frames(30, .05); plain(); const b = at(room, id), d = diff(a, b, 3); n++; if (d.rate > .0002) { const [X, Y, Wd] = area(id), wide = Math.round(Lab.rect(X, Y, Wd, 10)[2]), z = wide / Wd, xs = [], ys = []; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 3) { xs.push(i / 4 % wide); ys.push(i / 4 / wide | 0); } const f = v => [Math.min(...v), Math.max(...v)]; bad.push(`${id} [${w}] ${(d.rate * 100).toFixed(2)}% x${f(xs).map(v => (X + v / z) | 0)} y${f(ys).map(v => (Y + v / z) | 0)}`); } H.opts.calm = 0; }
          return { n, bad };''', dict(spots=SPOTS))
        return [('変化させてからもどすと、元の絵に完全にもどる（ひとつ前にもどす・再表示）', not r['bad'] and not err, f"{r['n']}通り {r['bad'][:8] + err[:2]}")]


def calm():
    with lab(dpr=1) as (page, err):
        r = ask(page, r'''const bad = [], still = []; let n = 0; for (const [room, id] of arg.spots) for (const w of ['', 'ak', 'ig', 'vel', 'ak -ig', 'sil sil', '-ak']) { const e = reset(room, id, w); if (!e || id === 'slab' && 0) continue; const b = id === 'river' || id === 'bridge', v = !b && H.objects.info(e), c = document.createElement('canvas'); c.width = c.height = 700; const g = c.getContext('2d', { willReadFrequently: true }), shot = t => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 700, 700); if (b) { g.translate(-560, -290); V.gorge.live(g, { river: W.get('river'), bridge: W.get('bridge'), slab: W.get('slab') }, t, { calm: V.calm() }); } else { g.translate(350, 520); A.live(g, v.k, v.seed, { ...v.o, t, since: 9 }); } return g.getImageData(0, 0, 700, 700).data; }; H.opts.calm = 1; n++; shot(2); const d = diff(shot(3), shot(4.37), 4); if (d.n > 12) bad.push(`${id} [${w}] ${d.n}画素`); H.opts.calm = 0; if (w === '' && !diff(shot(3), shot(4.37), 2).n) still.push(id); }
          return { n, bad, still };''', dict(spots=SPOTS))
        return [('「動きをおさえる」では、同じ絵のまま止まる', not r['bad'] and not err, f"{r['n']}通り {r['bad'][:8] + err[:2]}　ふだんの姿で動かない物（白化・静物）: {r['still']}")]


def old():
    """切り替えの「統合前」の側が、制作物を読まない素の本編と同じ画素か。比較の土台が正しいことの確認"""
    code = r'''() => { const out = []; for (const [room, id, w] of [['court', 'fountain', ''], ['court', 'cpd', '-ig'], ['hill', 'pond', ''], ['gorge', 'river', '-ig'], ['gorge', 'bridge', 'gran'], ['gorge', 'bridge', 'nil'], ['town', 'forge', 'ig'], ['lounge', 'fireplace', ''], ['village', 'bubble', '']]) { LabSeed(); Lab.scene(room, { step: 'zz' }); if (typeof Swap42 !== 'undefined') Swap42.set('old'); Lab.apply(id, w); Lab.frames(20, .05); HV.fx.clear(); Lab.draw(0); const c = document.createElement('canvas'); c.width = 400; c.height = 225; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(Lab.view, 0, 0, 400, 225); let v = ''; for (const n of g.getImageData(0, 0, 400, 225).data) v += String.fromCharCode(n); out.push(btoa(v)); } return out; }'''
    got = []
    for plain in (False, True, True):
        with lab(dpr=1, plain=plain, seeded=True) as (page, err):
            got.append([base64.b64decode(v) for v in page.evaluate(code)]); assert not err, err
    gap = lambda p, q: [sum(abs(a - b) > 16 for a, b in zip(x, y)) for x, y in zip(p, q)]
    worst, noise = gap(got[0], got[1]), gap(got[1], got[2])  # noise … 素の本編どうしでも出る差（談話室の灯りの揺れ）
    return [('比較画面の「統合前」が、制作物を読まない本編と同じ絵', all(w <= n + 20 for w, n in zip(worst, noise)), f'{len(worst)}場面 16/255をこえてちがう値の数 {worst}　素の本編どうし {noise}（36万値のうち）')]


def others():
    with lab(dpr=1) as (page, err):
        r = ask(page, r'''const bad = [], n = []; for (const room of ['library', 'greenhouse', 'forest', 'class', 'ruin1']) { const p = []; for (const m of ['old', 'new']) { Swap42.set(m); Lab.scene(room, { step: 'zz' }); Lab.frames(20, .05); H.fx.clear(); Lab.draw(0); p.push(pix(0, 0, 1600, 900)); } const d = diff(...p, 4); n.push(room); if (d.n) bad.push(`${room} ${d.n}画素 最大${d.m}`); } Swap42.set('new'); return { bad, n };''')
        return [('対象の物がない部屋は、統合後も変わらない（4/255までの丸めは同じと見る）', not r['bad'] and not err, [r['n'], r['bad'], err[:2]])]


def frost():
    with lab(dpr=1) as (page, err):
        r = ask(page, r'''const real = V.block4, doubled = [], missing = [], names = new Set(); let calls = [], n = 0; const wrap = (c, o, ...a) => { calls.push(o.kind); return real(c, o, ...a); };
          V.block4 = wrap; for (const room of Object.keys(Lab.ROOMS)) { Lab.scene(room, { step: 'zz' }); for (const e of W.ents) { if (e.s.hid) continue; e.s.ice = 1; e.s.wet = 1; e.s.fire = 0; } calls = []; Lab.frames(2, .05); for (const e of W.ents) { if (e.s.hid || !e.s.ice) continue; n++; const got = calls.includes(e.kind); if (H.objects.owns(e)) { if (got) doubled.push(e.kind); } else if (e.kind === 'river' || e.kind === 'bridge') { if (got) doubled.push(e.kind); } else if (!got) missing.push(e.kind); else names.add(e.kind); } } V.block4 = real;
          return { n, doubled: [...new Set(doubled)], missing: [...new Set(missing)], names: [...names] };''')
        return [('凍った人物・生き物だけが氷塊に入り、刷新済みの物・川・橋には重ならない', not r['doubled'] and not r['missing'] and not err and len(r['names']) > 15, f"{r['n']}体 氷塊 {len(r['names'])}種 二重 {r['doubled']} もれ {r['missing']} {err[:2]}")]


def small():
    out = []
    for name, view, dpr in (('縦 390×844', '390x844', 3), ('横 740×360', '740x360', 3), ('横 844×390', '844x390', 3)):
        with lab(view=view, dpr=dpr, touch=True) as (page, err):
            r = ask(page, r'''const bad = []; for (const [room, id] of arg) for (const w of ['', 'ak -ig', 'gran']) { const e = reset(room, id, w); if (!e) continue; const b = id === 'river' ? { x: 905, y: 640 } : id === 'bridge' ? { x: 690, y: 500 } : (q => ({ x: q.cx, y: q.cy }))(H.objects.impact(e)), g = G.pick(b.x, b.y, 26); if (!g) bad.push(`${id} [${w}]`); } return bad;''', SPOTS)
            out.append((f'スマートフォンの{name}（模擬）でも、例外なく描けて選べる', not r and not err, [r[:6], err[:2]]))
    return out


def kit():
    same = bundle.OUT.exists() and bundle.OUT.read_text(encoding='utf-8') == bundle.text()
    text = bundle.text(); banned = re.findall(r'new Image\(|\bfetch\(|localStorage|XMLHttpRequest|https?://', text)
    return [('kit/vivid.js が art/ と一致し、画像・通信・保存を使わない', same and not banned, [f'{len(text.encode()) // 1024}KB', banned])]


GROUPS = {'states': [(states, i) for i in range(4)], 'edge': [(edge,)], 'pick': [(pick, i) for i in range(6)], 'blank': [(blank,)], 'back': [(back,)], 'calm': [(calm,)], 'old': [(old,)], 'others': [(others,)], 'frost': [(frost,)], 'small': [(small,)], 'kit': [(kit,)]}

if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if a in GROUPS] or list(GROUPS); t0 = time.time(); ok = True
    with ThreadPoolExecutor(6) as pool:
        jobs = [(k, pool.submit(f, *a)) for k in want for f, *a in GROUPS[k]]
        for k, j in jobs:
            try:
                rows = j.result()
            except Exception as e:  # 検査そのものが落ちたときも、残りを続ける
                rows = [(k + ' の検査が止まった', False, ' '.join(str(e).split())[:700])]
            for name, good, note in rows:
                if name == '__looks':
                    continue
                ok &= bool(good); print('○' if good else '×', name, note, flush=True)
    print(f'{time.time() - t0:.0f}秒', 'すべて通過' if ok else '不合格あり'); sys.exit(0 if ok else 1)
