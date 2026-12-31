"""作画の機械検査。全種 × 番号 × 姿 × 共通の変化で、エラー・範囲のはみ出し・からの絵・負荷を調べる。
さらに、本編の法則で全部の言葉（とその裏がえし）をかけ、出てくる姿がすべて登録ずみかを見る。
  python -B tools/art_check.py [結果.json]"""
import json, re, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOM = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(ROOM / 'tools')); from serve import local, ARGS
sys.stdout.reconfigure(encoding='utf-8')
JS = r'''async ([part, parts]) => {
  const A = ObjectArt, W = A.tower, KS = W.kinds.filter((k, i) => i % parts === part), C = Ch2, H = HV, L = H.laws, out = { n: 0, bad: [], over: [], empty: [], cost: [], words: 0, unknown: [] }, M = 70;
  const cv = document.createElement('canvas'), c = cv.getContext('2d', { willReadFrequently: true });
  const COMMON = ['ice', 'burnt', 'stone', 'wet', 'hurt', 'aglow', 'awake', 'pale', 'hurt+ice', 'hurt+burnt', 'stone+hurt', 'stone+ice', 'aglow+hurt'];
  const test = (id, seed, state, ex) => {
    const T = A.kinds[id], o = { state, role: 'target', lod: 2, mag: 1, ...ex }; let b; out.n++; const tag = `${id}:${seed}@${state}${ex ? ' ' + JSON.stringify(ex) : ''}`;
    try {
      b = T.box(T.shape(seed, o), o); const w = Math.ceil(b.x1 - b.x0) + M * 2, h = Math.ceil(b.y1 - b.y0) + M * 2; cv.width = w; cv.height = h; c.save(); c.translate(M - b.x0, M - b.y0); const t0 = performance.now(); A.paint(c, id, seed, o); const t1 = performance.now(); for (let i = 0; i < 4; i++) A.live(c, id, seed, { ...o, t: 1.3 + i * .7 }); const t2 = performance.now(); if (o.dark && A.lights(id, seed, o).some(l => !(l.r > 0))) throw Error('灯りの半径'); c.restore();
      const d = c.getImageData(0, 0, w, h).data; let inside = 0, far = 0, m = [0, 0, 0, 0]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = d[(y * w + x) * 4 + 3]; if (a < 40) continue; const dx = Math.max(M - x, x - (w - M)), dy = Math.max(M - y, y - (h - M)), q = Math.max(dx, dy); if (q > 6) { far++; m[0] = Math.max(m[0], M - x); m[1] = Math.max(m[1], x - (w - M)); m[2] = Math.max(m[2], M - y); m[3] = Math.max(m[3], y - (h - M)); } else inside++; }
      if (far > 12) out.over.push([tag, far, '左' + m[0] + ' 右' + m[1] + ' 上' + m[2] + ' 下' + m[3]]); if (inside < 60 ) out.empty.push(tag); out.cost.push([tag, +(t1 - t0).toFixed(2), +((t2 - t1) / 4).toFixed(3)]);
    } catch (e) { c.restore(); out.bad.push(tag + ' … ' + String(e.stack || e).slice(0, 240)); }
  };
  A.bank.enter('検査');
  for (const id of KS) { A.bank.tick(); for (const seed of A.kinds[id].seeds || [1]) { const own = Object.keys(A.kinds[id].states); for (const s of own) { test(id, seed, s); if (seed === (A.kinds[id].seeds || [1])[0] || id !== 'snowman') { for (const k of COMMON) test(id, seed, s === 'normal' ? k : s + '+' + k); test(id, seed, s, { dark: true }); test(id, seed, s, { small: true }); test(id, seed, s, { lod: 1 }); test(id, seed, s, { mag: 2 }); test(id, seed, s, { calm: true }); } } } await new Promise(r => setTimeout(r)); }
  // 言葉をかける
  const KNOWN = new Set(['normal', 'ice', 'burnt', 'stone', 'wet', 'hurt', 'aglow', 'awake', 'pale', 'warm', 'native']), WD = H.WORD_ORDER.filter(w => !['non', 'mira'].includes(w)), toks = WD.flatMap(w => [{ w }, { w, neg: true }]);
  for (const id of KS) for (const a of toks) for (const b of [null, ...toks]) { const e = SceneStage.make(id, id, 0, 0, {}); if (C.lost[id]) e.s.hid = 0; for (const t of [a, b]) if (t) { try { C.special(e, t, {}) || L.apply(e, t, {}); } catch (x) { out.bad.push(`言葉 ${id} ${JSON.stringify([a, b])} ${x}`); } } const v = SceneStage.view(e, { reveal: 1 }), miss = v.state.split('+').filter(s => !KNOWN.has(s) && !A.kinds[id].states[s]); out.words++; if (miss.length) out.unknown.push(id + ' ' + miss.join(',') + ' ← ' + a.w + (a.neg ? '-' : '') + (b ? ' ' + b.w + (b.neg ? '-' : '') : '')); const key = id + '@' + v.state; if (!test.seen.has(key)) { test.seen.add(key); test(id, 1, v.state); } }
  return out;
}'''.replace("A.bank.enter('検査');", "test.seen = new Set(); A.bank.enter('検査');")
def run(url, i, n):
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=ARGS); pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:300])); pg.goto(url + 'index.html#book/tags'); pg.wait_for_function('() => window.Studio && Studio.read'); pg.set_default_timeout(120000); r = pg.evaluate(JS, [i, n]); m = pg.evaluate('() => Object.keys(ObjectArt.matter.MAT)'); b.close(); return r, err, m
N = 4 # 種類を四つに分けて、同時に調べる
with local() as url, ThreadPoolExecutor(N) as ex: got = list(ex.map(lambda i: run(url, i, N), range(N)))
r = {k: sum((g[0][k] for g in got[1:]), got[0][0][k]) for k in got[0][0]}; err = [e for g in got for e in g[1]]
mat = {m for f in (ROOM / 'art').glob('*.js') for m in re.findall(r"\bS\('([a-zA-Z]+)'\)", f.read_text(encoding='utf-8'))}; lost = sorted(mat - set(got[0][2])); print('材質の名', len(mat), '種、ないもの', lost)
print(f"絵 {r['n']} 通り、言葉の組み合わせ {r['words']} 通り"); print('エラー', len(r['bad']) + len(err), *(r['bad'][:12] + err[:4]), sep='\n  '); print('はみ出し', len(r['over'])); worst = {}
for t, n, m in r['over']: k = t.split(':')[0]; worst.setdefault(k, []).append((n, t, m))
for k, l in worst.items(): l.sort(reverse=True); print('  ', k, len(l), l[0])
print('からの絵', len(r['empty']), r['empty'][:8]); u = sorted(set(x.split(' ← ')[0] for x in r['unknown'])); print('登録のない姿', len(u), u[:20]); c = sorted(r['cost'], key=lambda x: -x[1]); lv = sorted(r['cost'], key=lambda x: -x[2]); print('はじめて描く時 重い順', c[:8]); print('毎コマの動き 重い順', lv[:8]); m = sorted(x[1] for x in c); print('はじめて描く 中央値', m[len(m) // 2], 'ms')
if len(sys.argv) > 1: Path(sys.argv[1]).write_text(json.dumps(r, ensure_ascii=False, indent=0), encoding='utf-8')
