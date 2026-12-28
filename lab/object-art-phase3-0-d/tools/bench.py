"""描画負荷の計測。結果は docs/bench.json へ。
  python -B tools/bench.py          すべて（1分ほど）
  python -B tools/bench.py quick    代表の数条件だけ（表示のみ）
ほかの検査や撮影と同時に動かさないこと。計測どうしが影響し合うので、条件は1つずつ順に測る。
「実機」はこの計算機の GPU 付き Edge（画面なし）での実測、「模擬」は同じ計算機で JS を4倍遅くした値。
模擬は GPU の遅さを再現しない。どちらも、ほかの機種の性能を保証しない。"""
import json
import platform
import sys
import time
from lab import lab, ROOT

BASE = {'ver': 'd', 'lod': 2, 'cache': True, 'who': True, 'n': 40, 'res': '1920×1080'}
RUNS = [
    ('町（人物＋素材）', {'task': 'town'}), ('町・本編の絵', {'task': 'town', 'ver': 'now'}), ('町・人物なし', {'task': 'town', 'who': False}),
    ('町・Standard', {'task': 'town', 'lod': 1}), ('町・Light', {'task': 'town', 'lod': 0}), ('町・保存なし', {'task': 'town', 'cache': False}),
    ('町・1280×720', {'task': 'town', 'res': '1280×720'}), ('町・2560×1440', {'task': 'town', 'res': '2560×1440'}),
    ('街灯6本を点灯（夜）', {'task': 'lamps'}), ('街灯6本・本編の絵', {'task': 'lamps', 'ver': 'now'}), ('街灯6本・2560×1440', {'task': 'lamps', 'res': '2560×1440'}),
    ('教室', {'task': 'class'}), ('ミルデ村', {'task': 'village'}), ('シダルの森', {'task': 'forest'}), ('3倍に拡大', {'task': 'zoom'}),
    ('新しい素材40点', {'task': 'ware'}), ('新しい素材40点・保存なし', {'task': 'ware', 'cache': False}), ('新しい素材80点', {'task': 'ware', 'n': 80}),
    ('自然物40点', {'task': 'nature'}), ('自然物40点・3.0-B', {'task': 'nature', 'ver': 'b'}), ('状態を0.5秒ごとに変える20点', {'task': 'change', 'n': 20}),
]
SLOW = [('町（人物＋素材）', {'task': 'town'}), ('町・Light', {'task': 'town', 'lod': 0}), ('街灯6本を点灯（夜）', {'task': 'lamps'}), ('状態を0.5秒ごとに変える20点', {'task': 'change', 'n': 20})]
MEASURE = '''async ([o, frames]) => { const cv = window.__bench || (window.__bench = document.body.appendChild(Object.assign(document.createElement('canvas'), { style: 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99' }))); ObjectArt.stage.clearBoards(); return ObjectArt.bench.measure(cv, o, frames, 10); }'''
MAKE = '''() => { const A = ObjectArt, B = A.bench, W = A.stage, out = []; for (const kind of Object.keys(W.KINDS)) { B.make(kind, { n: 2 }); for (const ver of A.old[kind] ? ['b', 'd'] : ['d']) for (const lod of ver === 'd' ? [2, 1, 0] : [2]) out.push(B.make(kind, { ver, lod, n: kind === 'tree' ? 7 : 11 })); } return out; }'''
SWAP = '''() => { const A = ObjectArt, W = A.stage, out = [], cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 800; cv.height = 800; c.scale(1.5, 1.5); c.translate(260, 400); for (const kind of Object.keys(W.KINDS)) { const ms = []; for (const st of Object.keys(W.STATES[kind])) { A.bank.clear(); A.bank.tick(); const o = W.options({ kind, state: st, seed: 1, x: 0, y: 0, flat: true, still: true, ver: 'd' }); A.paint(c, kind, 1, o); c.getImageData(0, 0, 1, 1); ms.push(A.bank.meter.ms); } out.push({ kind, states: ms.length, worst: Math.max(...ms), mid: ms.sort((a, b) => a - b)[ms.length >> 1] }); } return out; }'''


def frames(page, runs, count):
    out = []
    for name, o in runs:
        r = page.evaluate(MEASURE, [{**BASE, **o}, count]); r['name'] = name; out.append(r)
        print(f"  {name:22} {r['n']:3}点 {r['res']:10} JS 中央{r['js']['mid']:6.2f} 95%{r['js']['p95']:6.2f}  間隔 中央{r['gap']['mid']:6.2f} 95%{r['gap']['p95']:6.2f}  {r['fps']:5.1f}fps  初回{r['first']:6.1f}  画像{r['images']:3}枚 {r['mib']:5.1f}MiB 人物{r['whoMib']:5.1f} 背景{r['boardMib']:5.1f}  生成{r['misses']} 使い回し{r['hits']}", flush=True)
    return out


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); quick = 'quick' in sys.argv; t0 = time.time(); data = {}
    with lab(1920, 1080, query='?tab=bench') as page:  # ほかの画面は裏で動き続け、数値に混ざる。計測の画面だけは止まっている
        data['env'] = {'edge': page.browser_version, 'os': platform.platform(), 'gpu': page.evaluate("(() => { const g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '不明'; })()")}
        print(data['env'])
        print('実機（この計算機）'); data['real'] = frames(page, RUNS[:3] if quick else RUNS, 90)
        if not quick:
            print('1点の生成'); data['make'] = page.evaluate(MAKE)
            for r in data['make']:
                print(f"  {r['kind']:9} {r['ver']} 画質{r['lod']} 形{r['shape']:6.2f}ms 描画{r['draw']:6.2f}ms 最長{r['worst']:6.2f}ms {r['kib']:7.0f}KiB")
            data['swap'] = page.evaluate(SWAP)
            print('状態を変えたときの作り直し', [(r['kind'], round(r['worst'], 1)) for r in data['swap']])
            cdp = page.context.new_cdp_session(page); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            print('模擬（JS を4倍遅く）'); data['slow'] = frames(page, SLOW, 60)
        if page.errors:
            print('エラー', page.errors[:3]); sys.exit(1)
    code = {d: sum(f.stat().st_size for f in (ROOT / d).glob('*.js')) for d in ('art', 'gallery')}; data['code'] = code
    print('ファイル', code, f'{time.time() - t0:.0f}秒')
    if not quick:
        (ROOT / 'docs').mkdir(exist_ok=True); (ROOT / 'docs' / 'bench.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
