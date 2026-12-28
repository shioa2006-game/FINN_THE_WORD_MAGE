"""描画負荷の計測。直す前（3.0-D・3.0-E の素材）と 3.0-F を、同じ条件で並べて測る。結果は docs/bench.json へ。
  python -B tools/bench.py          すべて（1分ほど）
  python -B tools/bench.py quick    町の2条件だけ（表示のみ）
ほかの検査や撮影と同時に動かさないこと。計測どうしが影響し合うので、条件は1つずつ順に測る。
「実機」はこの計算機の GPU 付き Edge（画面なし）での実測、「模擬」は同じ計算機で JS を4倍遅くした値。
模擬は GPU の遅さを再現しない。どちらも、ほかの機種の性能を保証しない。"""
import json
import platform
import sys
import time
from lab import lab, ROOT

BASE = {'lod': 2, 'cache': True, 'n': 28, 'res': '1920×1080'}
RUNS = [('ソルベリの町（昼）', {'task': 'town'}), ('ソルベリの町（夜・灯り）', {'task': 'night'}), ('28種類を1つずつ', {'task': 'ware'}), ('全部を凍らせる', {'task': 'ice'}), ('状態を0.5秒ごとに変える', {'task': 'change'}), ('岩を60個体', {'task': 'rocks', 'n': 60}), ('小さく100点', {'task': 'small', 'n': 100}), ('町を3倍に拡大', {'task': 'zoom'})]
SLOW = [RUNS[0], RUNS[1], RUNS[4]]
MEASURE = '''async ([o, frames]) => { const cv = window.__bench || (window.__bench = document.body.appendChild(Object.assign(document.createElement('canvas'), { style: 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99' }))); return ObjectArt.bench.measure(cv, o, frames, 10); }'''
# 1点の生成。最初の1回は準備の時間が混ざるので、先に捨てる
MAKE = '''() => { const A = ObjectArt, B = A.bench, W = A.stage, out = []; for (const kind of A.view.KINDS) for (const ver of ['prev', 'f']) { B.make(kind, { n: 1, ver }); for (const st of ['normal', 'ice', 'hurt']) if (W.STATES[kind][st]) out.push(B.make(kind, { n: 5, st, ver })); if (ver === 'f') for (const form of ['dark', 'small', 'dark+small']) out.push({ ...B.make(kind, { n: 5, form }), st: form }); } return out; }'''
REACH = '() => { const A = ObjectArt, B = A.bench; B.reach(20); const r = B.reach(600), t = performance.now(); let n = 0, b = 0; for (const k of A.view.KINDS) { const m = A.body(k, 2, { state: "normal" }); n++; b += m.alpha.length; } return { ...r, body: (performance.now() - t) / n, bodyKib: b / n / 1024 }; }'


def frames(page, runs, count):
    out = []
    for name, o in runs:
        for ver in ('prev', 'f'):
            r = page.evaluate(MEASURE, [{**BASE, **o, 'ver': ver}, count]); r['name'] = name; out.append(r)
            print(f"  {name:14} {'直す前' if ver == 'prev' else '3.0-F '} {r['n']:3}点 JS 中央{r['js']['mid']:6.2f} 95%{r['js']['p95']:6.2f}  間隔95%{r['gap']['p95']:6.2f}  {r['fps']:5.1f}fps  初回{r['first']:6.1f}  画像{r['images']:3}枚 {r['mib']:5.1f}MiB 下描き{r['pads']:4.1f}  生成{r['misses']} 追い出し{r['evicted']}", flush=True)
    return out


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); quick = 'quick' in sys.argv; t0 = time.time(); data = {}
    with lab(1920, 1080, query='?tab=bench') as page:  # ほかの画面は裏で動き続け、数値に混ざる。計測の画面だけは止まっている
        data['env'] = {'edge': page.browser_version, 'os': platform.platform(), 'gpu': page.evaluate("(() => { const g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '不明'; })()")}
        print(data['env']); print('実機（この計算機）'); data['real'] = frames(page, RUNS[:2] if quick else RUNS, 90)
        if not quick:
            data['make'] = page.evaluate(MAKE); mid = {}
            for r in data['make']:
                mid.setdefault((r['st'], r['ver']), []).append(r)
            print('1点の生成（全種類の中央値 / いちばん遅い種類）')
            for (st, ver), rows in mid.items():
                rows.sort(key=lambda r: r['draw']); print(f"  {st:10} {ver:5} {rows[len(rows) // 2]['draw']:6.2f}ms / {rows[-1]['draw']:6.2f}ms {rows[-1]['kind']}  {len(rows)}種")
            data['reach'] = page.evaluate(REACH); print('選ぶ形', data['reach'])
            cdp = page.context.new_cdp_session(page); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); print('模擬（JS を4倍遅く）'); data['slow'] = frames(page, SLOW, 60)
        if page.errors:
            print('エラー', page.errors[:3]); sys.exit(1)
    data['code'] = {d: sum(f.stat().st_size for f in (ROOT / d).glob('*.js')) for d in ('art', 'gallery')}; print('ファイル', data['code'], f'{time.time() - t0:.0f}秒')
    if not quick:
        (ROOT / 'docs').mkdir(exist_ok=True); (ROOT / 'docs' / 'bench.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8', newline='\n')
