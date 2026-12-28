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

BASE = {'ver': 'e', 'lod': 2, 'cache': True, 'who': True, 'n': 12, 'res': '1920×1080'}
RUNS = [
    ('大図書館（人物＋素材）', {'task': 'library'}), ('大図書館・以前の絵', {'task': 'library', 'ver': 'temp'}), ('大図書館・人物なし', {'task': 'library', 'who': False}),
    ('大図書館・Standard', {'task': 'library', 'lod': 1}), ('大図書館・Light', {'task': 'library', 'lod': 0}), ('大図書館・保存なし', {'task': 'library', 'cache': False}), ('大図書館・2560×1440', {'task': 'library', 'res': '2560×1440'}), ('大図書館を3倍に拡大', {'task': 'zoom'}),
    ('ウル語教室', {'task': 'class'}), ('教室・以前の絵', {'task': 'class', 'ver': 'temp'}), ('中庭', {'task': 'court'}), ('ミルデ村', {'task': 'village'}),
    ('12種類を1つずつ', {'task': 'ware'}), ('12種類を60点', {'task': 'ware', 'n': 60}), ('60点・保存なし', {'task': 'ware', 'n': 60, 'cache': False}),
    ('毎フレーム動く物24点', {'task': 'living', 'n': 24}), ('ろうそく24本を点灯', {'task': 'candles', 'n': 24}), ('ろうそく24本・Light', {'task': 'candles', 'n': 24, 'lod': 0}), ('状態を0.5秒ごとに変える12点', {'task': 'change'}),
]
SLOW = [('大図書館（人物＋素材）', {'task': 'library'}), ('大図書館・Light', {'task': 'library', 'lod': 0}), ('毎フレーム動く物24点', {'task': 'living', 'n': 24}), ('状態を0.5秒ごとに変える12点', {'task': 'change'})]
MEASURE = '''async ([o, frames]) => { const cv = window.__bench || (window.__bench = document.body.appendChild(Object.assign(document.createElement('canvas'), { style: 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99' }))); ObjectArt.stage.clearBoards(); return ObjectArt.bench.measure(cv, o, frames, 10); }'''
MAKE = '''() => { const A = ObjectArt, B = A.bench, out = []; for (const kind of A.SCHOOL) { B.make(kind, { n: 2 }); for (const lod of [2, 1, 0]) out.push(B.make(kind, { lod, n: 9 })); } return out; }'''
LIVE = '''() => { const B = ObjectArt.bench; return B.LIVE.flatMap(([k, s]) => { B.live(k, s); return [2, 0].map(lod => B.live(k, s, { lod })); }); }'''
SWAP = '''() => { const A = ObjectArt, W = A.stage, out = [], cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 800; cv.height = 800; c.scale(1.5, 1.5); c.translate(260, 400); for (const kind of A.SCHOOL) { const ms = []; for (const st of Object.keys(W.STATES[kind])) { A.bank.clear(); A.bank.tick(); const o = W.options({ kind, state: st, seed: 1, x: 0, y: 0, flat: true, still: true, ver: 'e' }); A.paint(c, kind, 1, o); c.getImageData(0, 0, 1, 1); ms.push(A.bank.meter.ms); } out.push({ kind, states: ms.length, worst: Math.max(...ms), mid: ms.sort((a, b) => a - b)[ms.length >> 1] }); } return out; }'''
TOUCH = '''() => { const A = ObjectArt, W = A.stage; A.touch.clear(); const list = A.SCHOOL.map((kind, i) => ({ kind, state: 'normal', x: 120 + i * 120, y: 560, k: 1, seed: 1, ver: 'e', flat: true, still: true })), t0 = performance.now(); list.forEach(it => W.touchOf(it)); const first = (performance.now() - t0) / list.length, n = 400, t1 = performance.now(); for (let i = 0; i < n; i++) W.pick(list, 100 + i * 3.4, 520, 'shape'); return { first, pick: (performance.now() - t1) / n }; }'''


def frames(page, runs, count):
    out = []
    for name, o in runs:
        r = page.evaluate(MEASURE, [{**BASE, **o}, count]); r['name'] = name; out.append(r)
        print(f"  {name:22} {r['n']:3}点 {r['res']:10} JS 中央{r['js']['mid']:6.2f} 95%{r['js']['p95']:6.2f}  間隔 中央{r['gap']['mid']:6.2f} 95%{r['gap']['p95']:6.2f}  {r['fps']:5.1f}fps  初回{r['first']:6.1f}  画像{r['images']:3}枚 {r['mib']:5.1f}MiB 人物{r['whoMib']:5.1f} 背景{r['plateMib']:5.1f}  生成{r['misses']} 使い回し{r['hits']}", flush=True)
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
                print(f"  {r['kind']:11} 画質{r['lod']} 形{r['shape']:6.2f}ms 描画{r['draw']:6.2f}ms 最長{r['worst']:6.2f}ms {r['kib']:7.0f}KiB")
            data['live'] = page.evaluate(LIVE); print('毎フレーム描く部分', [(r['kind'], r['state'], r['lod'], round(r['ms'], 3)) for r in data['live']])
            data['touch'] = page.evaluate(TOUCH); print('輪郭の取り出し（初回）と、1回の選択', data['touch'])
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
