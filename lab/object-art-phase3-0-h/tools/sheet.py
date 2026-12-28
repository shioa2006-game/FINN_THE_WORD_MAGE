"""素材の下見表。1枚に、選んだ種類の状態を並べる。左端は本編の今の絵。
  python -B tools/sheet.py 出力.png 種類[,種類…] [状態,…|all] [--k 倍率] [--night] [--seeds] [--who]"""
import json, sys
from lab import lab
sys.stdout.reconfigure(encoding='utf-8')
JS = r"""async o => { const A = ObjectArt, W = A.stage, P = HV.pen, cells = [];
 for (const kind of o.kinds) { const all = Object.keys(W.STATES[kind]), want = o.states ? o.states.filter(s => all.includes(s)) : all; if (o.now) cells.push({ kind, state: 'normal', ver: 'now' }); if (o.seeds) A.kinds[kind].seeds.forEach(s => cells.push({ kind, state: 'normal', seed: s })); else want.forEach(state => cells.push({ kind, state })); }
 const dim = k => { const b = A.kinds[k].box(A.kinds[k].shape(1)); return b; }, k = o.k, cw = Math.max(...o.kinds.map(q => { const b = dim(q); return Math.max(-b.x0, b.x1) * 2 })) * k * 1.12 + 14, ch = Math.max(...o.kinds.map(q => { const b = dim(q); return -b.y0 })) * k * 1.2 + 46, n = Math.max(1, Math.floor(1580 / cw)), rows = Math.ceil(cells.length / n), cv = document.createElement('canvas'); cv.width = Math.min(cells.length, n) * cw; cv.height = rows * ch; const c = cv.getContext('2d'); c.fillStyle = o.night ? '#2f3568' : o.bg || '#f4ecda'; c.fillRect(0, 0, cv.width, cv.height); const log = [];
 cells.forEach((q, i) => { const x = (i % n + .5) * cw, y = (Math.floor(i / n) + 1) * ch - 30, it = { ...q, ver: q.ver || 'f', x: 0, y: 0, k: 1, flat: 1, still: true, lift: .14, seed: q.seed || 1, form: o.form }, t0 = performance.now(); c.save(); c.translate(x, y); c.scale(k, k); W.shadow(c, it, 0); W.draw(c, it, 0, { cache: false, lod: o.lod }); c.restore(); if (q.ver !== 'now') A.lights(q.kind, 1, W.options(it, {}, 0)).forEach(l => P.glow(c, x + l.x * k, y + l.y * k, l.r * k * .8, l.col, l.al * .5)); log.push([q.kind, q.state, q.ver || '', Math.round(performance.now() - t0)].join(' ')); c.fillStyle = o.night ? '#fff' : '#3a3450'; c.font = '600 13px sans-serif'; c.textAlign = 'center'; c.fillText((q.ver === 'now' ? '本編の今 ' : '') + W.NAMES[q.kind] + ' ' + (q.seed ? q.seed : W.STATES[q.kind][q.state][0]), x, y + 24); });
 return [cv.toDataURL('image/png'), log.join('　')]; }"""
a = sys.argv[1:]; flag = {x for x in a if x.startswith('--')}; k = float(a[a.index('--k') + 1]) if '--k' in a else 2; pos = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or a[i - 1] not in ('--k', '--form', '--bg', '--lod'))]
get = lambda n, d=None: a[a.index(n) + 1] if n in a else d
import base64
with lab(clean=False) as p:
    r = p.evaluate(JS, {'kinds': pos[1].split(','), 'states': None if len(pos) < 3 or pos[2] == 'all' else pos[2].split(','), 'k': k, 'night': '--night' in flag, 'seeds': '--seeds' in flag, 'now': '--now' in flag, 'form': get('--form'), 'bg': get('--bg'), 'lod': int(get('--lod', 2))})
    open(pos[0], 'wb').write(base64.b64decode(r[0].split(',')[1])); print(r[1][:1500]); print('\n'.join(p.errors[:6]) or 'エラーなし')
