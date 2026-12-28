"""背景に対する見分けやすさを測る。
  python -B tools/see.py              すべて（素材ごとに分けて同時に測る。約40秒）
  python -B tools/see.py bush rock    一部だけ（表示のみ）
素材がある絵とない絵の差から輪郭を求め、輪郭の内側8画素と外側8画素の明るさ（L*）と色の差（ΔE76）を比べる。
「素材側」は背景を同じにして版だけを変えた差、「背景側」は同じ素材を別の場所に置いた差から読む。"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from lab import lab, ROOT

JS = r'''async ([place, kind, seed, x, y, time, ver, q]) => {
  const W = ObjectArt.stage, w = 1600 * q, h = 900 * q, mk = items => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }); c.scale(q, q); c.imageSmoothingQuality = 'high'; W.scene(c, { id: place, time, items, t: 0, lod: 2, q, fresh: true }); return c.getImageData(0, 0, w, h).data; };
  const it = { kind, seed, x, y, ver, k: W.KINDS[kind].k, state: 'normal', still: true }, a = mk([]), b = mk([it]), r = W.rect(it, 0), n = w * h, m = new Uint8Array(n), foot = Math.floor((y - 3) * q);
  for (let i = 0; i < n; i++) { if (i / w > foot) break; const d = Math.abs(a[i * 4] - b[i * 4]) + Math.abs(a[i * 4 + 1] - b[i * 4 + 1]) + Math.abs(a[i * 4 + 2] - b[i * 4 + 2]); if (d > 24) m[i] = 1; }
  // 影だけの画素を外す：登録寸法の少し外まで
  const x0 = Math.floor((r.x - 14) * q), x1 = Math.ceil((r.x + r.w + 14) * q), y0 = Math.max(0, Math.floor((r.y - 22) * q));
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, f = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  const lab = i => { const R = lin(b[i * 4]), G = lin(b[i * 4 + 1]), B = lin(b[i * 4 + 2]), X = f((.4124 * R + .3576 * G + .1805 * B) / .95047), Y = f(.2126 * R + .7152 * G + .0722 * B), Z = f((.0193 * R + .1192 * G + .9505 * B) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
  const band = Math.round(8 * q / 1.5), inn = [], out = [], line = []; const at = (X, Y) => X < x0 || X > x1 || Y < y0 || Y > foot ? 0 : m[Y * w + X];
  for (let Y = y0 - band; Y < foot - 4 * q; Y++) for (let X = x0 - band; X <= x1 + band; X++) { if (Y < 0) continue; const s = at(X, Y); let near = 99; for (let dy = -band; dy <= band; dy += 2) for (let dx = -band; dx <= band; dx += 2) if (at(X + dx, Y + dy) !== s) near = Math.min(near, Math.hypot(dx, dy)); if (near > band) continue; (s ? (near < 2.4 * q ? line : inn) : out).push(lab(Y * w + X)); }
  const mean = l => [0, 1, 2].map(k => l.reduce((p, v) => p + v[k], 0) / Math.max(1, l.length)), I = mean(inn), O = mean(out), E = mean(line), sd = Math.sqrt(inn.reduce((p, v) => p + (v[0] - I[0]) ** 2, 0) / inn.length);
  return { inL: I[0], outL: O[0], lineL: E[0], dL: Math.abs(I[0] - O[0]), dE: Math.hypot(I[0] - O[0], I[1] - O[1], I[2] - O[2]), edge: Math.abs(E[0] - O[0]), sd, n: inn.length }; }'''

SPOTS = {
    'bush': [('hill', 2, 730, 470), ('forest', 2, 500, 500), ('forest', 4, 1160, 530), ('village', 3, 565, 470)],
    'rock': [('forest', 1, 820, 520), ('hill', 2, 1450, 588)],
    'stone': [('hill', 1, 800, 590), ('class', 1, 780, 600)],
    'log': [('forest', 1, 1020, 598)],
    'signpost': [('hill', 1, 880, 470)], 'cart': [('village', 1, 1300, 480)], 'crate': [('village', 1, 905, 512)], 'pot': [('class', 1, 640, 560)], 'chair': [('class', 1, 1330, 560)],
}

def measure(kind):
    """1種類を測る。画面を分けて開くので、種類どうしは同時に走らせてよい"""
    out = []
    with lab() as page:
        for place, seed, x, y in SPOTS[kind]:
            for time in ('day', 'dusk', 'night'):
                for ver in ('now', 'b', 'd') if kind in ('bush', 'rock', 'stone', 'log') else ('now', 'd'):
                    r = page.evaluate(JS, [place, kind, seed, x, y, time, ver, 1])
                    out.append(dict(kind=kind, place=place, seed=seed, time=time, ver=ver, **{k: round(v, 2) for k, v in r.items()}))
    return out


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    kinds = sys.argv[1:] or list(SPOTS)
    with ThreadPoolExecutor(3) as pool:
        out = [r for rows in pool.map(measure, kinds) for r in rows]
    for r in out:
        print(f"{r['kind']:9}{r['place']:8}{r['time']:6}{r['ver']:4} 内L {r['inL']:5.1f} 外L {r['outL']:5.1f} 線L {r['lineL']:5.1f}  明るさの差 {r['dL']:5.1f}  色の差 {r['dE']:5.1f}  線と背景 {r['edge']:5.1f}  内側のむら {r['sd']:4.1f}")
    if not sys.argv[1:]:
        (ROOT / 'docs').mkdir(exist_ok=True)
        (ROOT / 'docs' / 'visibility.json').write_text(json.dumps(out, ensure_ascii=False, indent=0), encoding='utf-8')
