"""描画負荷の計測。26種の1点ずつの生成時間、大型の物、状態の切り替え、画像の保持と解放、本編と同じ背景での場面の描画時間。結果は docs/bench.json へ。
  python -B tools/bench.py             1分ほど
  python -B tools/bench.py --judge     保存した結果が基準に収まるかだけを見る
ほかの検査や撮影と同時に動かさないこと。「実機」はこの計算機の GPU 付き Edge（画面なし）、「模擬」は JS を4倍遅くした値。
模擬は GPU の遅さを再現しない。どちらも、ほかの機種の性能を保証しない。"""
import json
import platform
import sys
import time
from lab import lab, ROOT
import bundle

# 生成：保存する前の、1回描く時間。GPU の処理待ちを含めるため、描いたあと1画素だけ読む。大きさは本編の画面（1600×900 を 1920×1080 で見たとき）と同じ
MAKE = r'''n => { const A = ObjectArt, W = A.stage, out = [], cv = document.createElement('canvas'); cv.width = 1000; cv.height = 900; const g = cv.getContext('2d'), go = (kind, st, extra) => { const f = W.flags(kind, st), r = A.resolve(kind, f.s, f), k = A.scaleOf(kind) * 1.2 * W.GROW ** (f.grown || 0) * (extra?.small ? .38 : 1), a = []; /* 小さい表示は、実際に使う 38% の大きさで */ for (let i = 0; i < n; i++) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1000, 900); g.setTransform(k, 0, 0, k, 500, 800); const t = performance.now(); A.paint(g, kind, 1, { state: r.state, up: r.up, lod: 2, cache: false, role: 'target', ...extra }); g.getImageData(0, 0, 1, 1); a.push(performance.now() - t); } a.sort((x, y) => x - y); return +a[n >> 1].toFixed(2); };
  for (const kind of A.UNITS_H) { go(kind, 'normal'); const row = { kind }; for (const st of ['normal', 'ice', 'hurt', 'light', 'stone', 'burnt', 'big']) if (W.STATES[kind][st]) row[st] = go(kind, st); row.lite = go(kind, 'normal', { lod: 0 }); row.small = go(kind, 'normal', { small: 1 }); A.reach.clear(); const t = performance.now(); A.reach(kind, 1, { state: 'normal' }); row.outline = +(performance.now() - t).toFixed(1); const u = performance.now(), m = A.body(kind, 1, { state: 'normal' }); row.mask = +(performance.now() - u).toFixed(1); row.maskKB = Math.round(m.alpha.byteLength / 1024); out.push(row); } return out; }'''
# 保存した画像の再利用：26種を並べて繰り返し描く。連続して状態を変える。場面を移ったときの解放
BANK = r'''() => { const A = ObjectArt, W = A.stage, cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; const g = cv.getContext('2d'), look = () => { g.getImageData(0, 0, 1, 1); }, all = st => { A.bank.tick(); A.UNITS_H.forEach((k, i) => { const f = W.flags(k, W.STATES[k][st] ? st : 'normal'), r = A.resolve(k, f.s, f); g.setTransform(1.2, 0, 0, 1.2, 120 + i % 9 * 200, 300 + (i / 9 | 0) * 330); A.paint(g, k, 1, { state: r.state, up: r.up, lod: 2, role: 'target', cache: true }); }); look(); }, time = f => { const t = performance.now(); f(); return +(performance.now() - t).toFixed(2); }, MB = () => +(A.bank.bytes / 1048576).toFixed(1), out = {}; A.bank.clear(); A.bank.enter('計測A'); out.first = time(() => all('normal')); for (let i = 0; i < 4; i++) all('normal'); const a = []; for (let i = 0; i < 40; i++) a.push(time(() => all('normal'))); a.sort((x, y) => x - y); out.again = a[20]; out.MB = MB();
  const sts = ['wet', 'ice', 'hurt', 'light', 'stone', 'fire', 'burnt', 'up', 'big', 'normal'], b = []; for (let n = 0; n < 6; n++) for (const s of sts) b.push(time(() => all(s))); out.change = { median: b.slice().sort((x, y) => x - y)[b.length >> 1], max: Math.max(...b), MB: MB() }; out.meter = { ...A.bank.meter, ms: Math.round(A.bank.meter.ms) }; out.limitMB = +(A.bank.limit.pixels * 4 / 1048576).toFixed(1); { const jobs = ['ice', 'hurt', 'burnt'].map(s => { const f = W.flags('hedge', s), r = A.resolve('hedge', f.s, f); return ['hedge', 1, { state: r.state, up: r.up, lod: 2, role: 'target' }]; }), k = 1.2 * A.scaleOf('hedge'), t = []; A.bank.clear(); for (let more = true; more;) t.push(time(() => { more = A.warm(jobs, k); })); const before = A.bank.meter.misses; g.setTransform(k, 0, 0, k, 900, 900); t.push(time(() => { jobs.forEach(j => A.paint(g, j[0], j[1], { ...j[2], cache: true })); look(); })); out.warm = { ms: t, extra: A.bank.meter.misses - before }; for (const s of sts) all(s); } A.bank.enter('計測B'); A.bank.tick(); out.left = MB(); A.bank.clear(); out.clear = A.bank.bytes; A.studio.clear(); out.studio = A.studio.bytes; return out; }'''
SCENE = r'''async ([spot, ver, n]) => { const A = ObjectArt, W = A.stage, V = A.view, cv = window.__b || (window.__b = document.body.appendChild(Object.assign(document.createElement('canvas'), { width: 1920, height: 1080, style: 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99' }))), c = cv.getContext('2d'), a = [], gap = []; const q = V.scene(V.base({ tab: 'place', spot, after: true }), ver); let last = 0; W.look.small = 'auto'; for (let i = 0; i < n + 12; i++) { const now = await new Promise(requestAnimationFrame), t0 = performance.now(); A.bank.tick(); A.bank.enter(spot + ver); c.setTransform(1.2, 0, 0, 1.2, 0, 0); W.scene(c, { ...q, items: q.items.filter(i => i.kind).map(it => ({ ...it, still: false })), t: i / 60, lod: 2, q: 1.2 }); if (i >= 12) { a.push(performance.now() - t0); gap.push(now - last); } last = now; } const s = v => { v.sort((x, y) => x - y); return [v[v.length >> 1], v[Math.floor(v.length * .95)]].map(x => +x.toFixed(2)); }; return { js: s(a), gap: s(gap) }; }'''

# 初めて描くときの基準（ミリ秒、この計算機）。大型は、葉ととげが多いので別にする。理由は TECHNICAL_NOTES.md の4節
LIMIT = {'small': (8, 25), 'large': (33, 66)}; LARGE = ('hedge', 'bigtree')


def judge(data):
    over = [f"{r['kind']} {s} {r[s]}" for r in data['real']['make'] for s in ('normal', 'ice', 'hurt', 'light', 'stone', 'burnt', 'big', 'small') if s in r and r[s] > LIMIT['large' if r['kind'] in LARGE else 'small'][s != 'normal']]; print('基準を超えた物：', over or 'なし'); return over


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); t0 = time.time(); data = {}
    if '--judge' in sys.argv:
        sys.exit(bool(judge(json.loads((ROOT / 'docs' / 'bench.json').read_text(encoding='utf-8')))))
    with lab(1920, 1080, query='?tab=reach') as page:  # 選択の画面は動かないので、計測に混ざらない
        data['env'] = {'edge': page.browser_version, 'os': platform.platform(), 'gpu': page.evaluate("(() => { const g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '不明'; })()")}; print(data['env'])
        cdp = page.context.new_cdp_session(page)
        for name, rate in (('real', 1), ('slow', 4)):
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': rate}); print('実機' if rate == 1 else '模擬（JS を4倍遅く）'); data[name] = {'make': page.evaluate(MAKE, 7 if rate == 1 else 3), 'bank': page.evaluate(BANK), 'scene': {}}
            for r in data[name]['make']:
                print('  ', r)
            print('  保存', data[name]['bank'])
            for spot in ('greenhouse', 'forest', 'ruin1', 'town') if rate == 1 else ('greenhouse', 'forest'):
                for ver in ('now', 'f'):
                    r = page.evaluate(SCENE, [spot, ver, 70 if rate == 1 else 24]); data[name]['scene'][f'{spot} {ver}'] = r; print('  ', spot, '本編の今' if ver == 'now' else '3.0-H', r)
        if page.errors:
            print('エラー', page.errors[:3]); sys.exit(1)
    data['code'] = {f.name: f.stat().st_size for f in sorted((ROOT / 'art').glob('*.js'))}; data['kit'] = bundle.OUT.stat().st_size; print('ファイル', data['code'], '一式', data['kit'], f'{time.time() - t0:.0f}秒')
    (ROOT / 'docs' / 'bench.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n'); judge(data)
