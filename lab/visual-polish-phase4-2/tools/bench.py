"""描画時間。新しい絵と現行版を、同じ計算機・同じ画面（1920×1080相当）で比べる。結果は docs/bench.json へ。1分ほど。
  python -B tools/bench.py
ほかの検査や撮影と同時に動かさない。「模擬」は JavaScript を4倍遅くした値で、GPU の遅さは再現しない。どちらも、ほかの機種の性能を保証しない。
  first … 場面を作って最初の1コマを描くまで（背景と静止画を作る時間をふくむ）　js / js95 … そのあと連続して描く1コマの JavaScript（中央値・95%）
  gap / gap95 … コマの間隔。60分の1秒＝16.7ms　turns … 状態が変わる間の JavaScript。worst がいちばん重い1コマ"""
import json
import platform
import sys
import time

import bundle
from lab import ROOT, lab

ROOMS = [('court', []), ('court', [('fountain', 'ak -ig'), ('fin', 'ak -ig'), ('lion', 'ak -ig')]), ('hill', [('pond', 'ak'), ('windmill', 'vel')]), ('gorge', []), ('gorge', [('river', '-ig'), ('bridge', 'gran')]), ('gorge', [('bridge', 'sil sil')]), ('village', []), ('town', [('forge', 'ig')]), ('lounge', []), ('hall', []), ('ruin2', [])]
# 実際の表示と同じく、画面の書きかえに合わせて1コマずつ描く。js … 1コマを描く JavaScript の時間、gap … コマの間隔（GPU が間に合わなければ 16.7ms より延びる）
RUN = r'''async ([room, casts, n]) => { const H = HV, out = {}, raf = () => new Promise(requestAnimationFrame), end = () => Lab.view.getContext('2d').getImageData(0, 0, 1, 1), q = (a, k) => +a.sort((x, y) => x - y)[Math.min(a.length - 1, a.length * k | 0)].toFixed(1);
  for (const m of ['old', 'new']) { Swap42.set(m); Lab.scene('class', { step: 'zz' }); ObjectArt.reach.clear?.(); ObjectArt.bank?.clear?.(); let t = performance.now(); Lab.scene(room, { step: 'zz' }); casts.forEach(([i, w]) => Lab.apply(i, w)); Lab.draw(1 / 60); const first = performance.now() - t; for (let i = 0; i < 6; i++) { await raf(); Lab.draw(.3); }
    const js = [], gap = []; let last = await raf(); for (let i = 0; i < n; i++) { t = performance.now(); Lab.draw(1 / 60); js.push(performance.now() - t); const now = await raf(); gap.push(now - last); last = now; } out[m] = { first: +first.toFixed(0), js: q(js, .5), js95: q(js, .95), gap: q(gap, .5), gap95: q(gap, .95) }; } return out; }'''
TURN = r'''async list => { const raf = () => new Promise(requestAnimationFrame), out = {}; for (const [room, id, w] of list) { Swap42.set('new'); Lab.scene(room, { step: 'zz' }); for (let i = 0; i < 6; i++) { await raf(); Lab.draw(.2); } Lab.apply(id, w); let worst = 0, sum = 0; for (let i = 0; i < 40; i++) { const t = performance.now(); Lab.draw(1 / 30); const d = performance.now() - t; worst = Math.max(worst, d); sum += d; await raf(); } out[`${id} ${w}`] = { worst: +worst.toFixed(1), mean: +(sum / 40).toFixed(1) }; } return out; }'''
TURNS = [('court', 'fountain', 'ak'), ('court', 'fountain', 'ak -ig'), ('court', 'cpd', '-ig'), ('hill', 'pond', 'ak'), ('hill', 'windmill', 'vel'), ('gorge', 'river', '-ig'), ('gorge', 'river', '-ak'), ('gorge', 'river', 'tera'), ('gorge', 'bridge', 'gran'), ('gorge', 'bridge', 'sil sil'), ('gorge', 'slab', 'gran'), ('town', 'forge', 'ig')]

if __name__ == '__main__':
    t0 = time.time(); data = dict(date=time.strftime('%Y-%m-%d'), os=platform.platform(), screen='1920x1080', scenes={}, slow={})
    with lab(view='1920x1080', dpr=1, size=(1960, 1200)) as (page, err):
        data['browser'] = page.context.browser.version
        data['gpu'] = page.evaluate("()=>{const g=document.createElement('canvas').getContext('webgl'),e=g&&g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'不明'}")
        page.evaluate(RUN, ['library', [], 10])
        cdp = page.context.new_cdp_session(page)
        for key, rate, n in (('scenes', 1, 60), ('slow', 4, 20)):
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': rate}); print('実機' if rate == 1 else '模擬（4倍遅く）')
            for room, casts in ROOMS:
                name = room + ''.join(f' {i}:{w}' for i, w in casts); r = page.evaluate(RUN, [room, casts, n]); data[key][name] = r; print(f'  {name:46} 現行 {r["old"]}  制作 {r["new"]}', flush=True)
        cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1}); data['turns'] = page.evaluate(TURN, TURNS); print('変わる瞬間', data['turns'])
        assert not err, err
    data['kitKB'] = round(bundle.OUT.stat().st_size / 1024); (ROOT / 'docs').mkdir(exist_ok=True); (ROOT / 'docs' / 'bench.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')
    bad = [k for k, r in data['scenes'].items() if r['new']['gap95'] > max(18, r['old']['gap95'] + 1)]; print(f'{time.time() - t0:.0f}秒', '60コマ毎秒を保てない場面：', bad or 'なし'); sys.exit(bool(bad))
