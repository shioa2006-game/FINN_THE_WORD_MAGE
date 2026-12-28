"""描画負荷の計測。3種の1点ずつの生成時間と、本編と同じ場所に置いた場面の描画時間。結果は docs/bench.json へ。
  python -B tools/bench.py     1分ほど。模擬は1コマが長いので24コマ
ほかの検査や撮影と同時に動かさないこと。「実機」はこの計算機の GPU 付き Edge（画面なし）、「模擬」は JS を4倍遅くした値。
模擬は GPU の遅さを再現しない。どちらも、ほかの機種の性能を保証しない。"""
import json
import platform
import sys
import time
from lab import lab, ROOT

# 生成：画像として保存する前の、1回描く時間。GPU の処理待ちを含めるため、描いたあと1画素だけ読む
MAKE = r'''() => { const A = ObjectArt, W = A.stage, out = []; const cv = document.createElement('canvas'); cv.width = 520; cv.height = 460; const g = cv.getContext('2d'); const go = (kind, st, extra) => { const f = W.flags(kind, st), r = A.resolve(kind, f.s, f), a = []; for (let i = 0; i < 9; i++) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 520, 460); g.setTransform(2, 0, 0, 2, 240, 330); const t = performance.now(); A.paint(g, kind, 1, { state: r.state, up: r.up, lod: 2, cache: false, role: 'target', ...extra }); g.getImageData(0, 0, 1, 1); a.push(performance.now() - t); } a.shift(); a.sort((x, y) => x - y); return +a[4].toFixed(2); };
  for (const kind of [...A.UNIT1, 'kite', 'rlamp', 'cart']) { go(kind, 'normal'); const row = { kind }; for (const st of ['normal', 'ice', 'hurt', 'light', 'stone']) if (W.STATES[kind][st]) row[st] = go(kind, st); row.small = go(kind, 'normal', { small: 1 }); row.dark = go(kind, 'normal', { dark: 1 }); row.reach = (() => { const t = performance.now(); for (let i = 0; i < 20; i++) A.reaching(A.reach(kind, 1, { state: 'normal' }), i, -20, 0); return +((performance.now() - t) / 20).toFixed(3); })(); out.push(row); } return out; }'''
SCENE = r'''async ([spot, ver, n]) => { const A = ObjectArt, W = A.stage, V = A.view, cv = window.__b || (window.__b = document.body.appendChild(Object.assign(document.createElement('canvas'), { width: 1920, height: 1080, style: 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99' }))), c = cv.getContext('2d'), a = [], gap = []; const q = V.scene(V.base({ tab: 'place', spot, time: 'night', after: true }), ver); let last = 0; W.look.small = 'auto'; W.look.dark = true; for (let i = 0; i < n + 12; i++) { const now = await new Promise(requestAnimationFrame), t0 = performance.now(); A.bank.tick(); A.bank.enter(spot + ver); c.setTransform(1.2, 0, 0, 1.2, 0, 0); W.scene(c, { id: q.id, time: q.time, items: q.items.filter(i => i.kind).map(it => ({ ...it, still: false })), t: i / 60, lod: 2, q: 1.2, bg: true, front: 'after' }); if (i >= 12) { a.push(performance.now() - t0); gap.push(now - last); } last = now; } const s = v => { v.sort((x, y) => x - y); return [v[v.length >> 1], v[Math.floor(v.length * .95)]].map(x => +x.toFixed(2)); }; return { js: s(a), gap: s(gap) }; }'''

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); t0 = time.time(); data = {}
    with lab(1920, 1080, query='?tab=reach') as page:  # 選択の画面は動かないので、計測に混ざらない
        data['env'] = {'edge': page.browser_version, 'os': platform.platform(), 'gpu': page.evaluate("(() => { const g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '不明'; })()")}; print(data['env'])
        cdp = page.context.new_cdp_session(page)
        for name, rate in (('real', 1), ('slow', 4)):
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': rate}); print('実機' if rate == 1 else '模擬（JS を4倍遅く）'); data[name] = {'make': page.evaluate(MAKE), 'scene': {}}
            for r in data[name]['make']:
                print('  ', r)
            for spot in ('kite', 'pumpkin', 'lamp'):
                for ver in ('now', 'f'):
                    r = page.evaluate(SCENE, [spot, ver, 90 if rate == 1 else 24]); data[name]['scene'][f'{spot} {ver}'] = r; print('  ', spot, '本編の今' if ver == 'now' else '3.0-G', r)
        if page.errors:
            print('エラー', page.errors[:3]); sys.exit(1)
    data['code'] = {f.name: f.stat().st_size for f in sorted((ROOT / 'art').glob('*.js'))}; print('ファイル', data['code'], f'{time.time() - t0:.0f}秒')
    (ROOT / 'docs' / 'bench.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')
