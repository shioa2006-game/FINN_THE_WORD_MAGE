"""中庭の性能を計測。 python -B tools/bench.py [--smoke | --report | --relay]

他の検査や録画を止めて実行する。--smoke は接続確認のみで記録を書き換えない。
--report は docs/perf.json から PERFORMANCE.md の表だけを更新する。
--relay は前回と同じソースで連続動作を3回追試し、追試欄だけを差し替える。
"""
import argparse
import functools
import hashlib
import http.server
import json
import platform
import random
import statistics
import threading
from contextlib import contextmanager
from datetime import datetime
from importlib.metadata import version
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'docs/perf.json'
REPORT = ROOT / 'PERFORMANCE.md'
GPU = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']
LABEL = {
    'back': '静止3層', 'things': '環境物', 'idle': '3人待機', 'walk': '歩行', 'talk': '発話',
    'cast': '詠唱・発射', 'six': '6人', 'nine': '9人', 'trunk': 'トランク', 'explore': '探索UI',
    'dialogue': '会話UI', 'relay': '連続動作', 'dusk': '夕方・探索UI', 'rise': '後半の出現演出',
    'load': '9人・負荷配置', 'many': '3対象へ詠唱',
}
FULL = (1920, 1080, 1)
SIZES = [(1280, 720, 1), (2560, 1440, 1), (1024, 768, 1), (844, 390, 1), (1024, 768, 2), (844, 390, 2)]
# 到着順のばらつきを避けるため、表示状態の取得をページ内で予約しておく。
INIT = r"""window.__measureBoot = new Promise((ok, fail) => {
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      await lab.ready;
      const ready = performance.now();
      const n = performance.getEntriesByType('navigation')[0], list = performance.getEntriesByType('resource');
      ok({ready, dom:n.domInteractive, metrics:lab.initial, way:lab.s.way,
        width:lab.canvas.width,height:lab.canvas.height, ...Meter.memory(),
        bodyBytes: list.reduce((v,e)=>v+e.encodedBodySize,n.encodedBodySize),
        imageBytes:list.filter(e=>/\.webp/.test(e.name)).reduce((v,e)=>v+e.encodedBodySize,0)});
    } catch (err) { fail(err); }
  }, {once:true});
});"""
GPU_INFO = """() => {
  const g = document.createElement('canvas').getContext('webgl');
  const ext = g?.getExtension('WEBGL_debug_renderer_info');
  return ext ? g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL 無効';
}"""


class Local(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, *args):
        pass


@contextmanager
def serve():
    handler = functools.partial(Local, directory=ROOT.parents[1])
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as srv:
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        try:
            yield f'http://127.0.0.1:{srv.server_port}/lab/{ROOT.name}/'
        finally:
            srv.shutdown()


def dimensions(size):
    w, h, ratio = size
    return round(min(w, h * 16 / 9) * ratio)


def ensure(row):
    assert row['metrics'] and not row['metrics'].get('fallback'), row
    return row


@contextmanager
def scene(browser, home, size=FULL, way='B', net=0, cpu=1):
    w, h, ratio = size
    page = browser.new_page(viewport={'width': w, 'height': h}, device_scale_factor=ratio)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append((r.url, r.status)) if r.status >= 400 else None)
    page.on('requestfailed', lambda r: errors.append((r.url, r.failure)))
    page.add_init_script(script=INIT)
    session = page.context.new_cdp_session(page)
    if cpu > 1:
        session.send('Emulation.setCPUThrottlingRate', {'rate': cpu})
    if net:
        session.send('Network.enable')
        session.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 40,
                     'downloadThroughput': net * 125000, 'uploadThroughput': 250000})
    try:
        page.goto(home + f'?mode=E&way={way}&play=0&width={dimensions(size)}', timeout=90000)
        load = ensure(page.evaluate('window.__measureBoot'))
        assert load['way'] == way, load
        assert abs(load['width'] - dimensions(size)) <= 1, load
        assert not errors, errors
        yield page, load
        assert not errors, errors
    finally:
        page.close()


def run(page, name, size=FULL, way='B', frames=120, seconds=0):
    options = {'frames': frames, 'way': way, 'seconds': seconds, 'width': dimensions(size)}
    row = ensure(page.evaluate('([key, opts]) => Meter.sample(lab, key, opts)', [name, options]))
    row['viewport'] = size
    print(size, name, way, row.get('moving'), '人', row['fps'], 'fps 最大間隔', row['gap']['max'], flush=True)
    return row


def switches(page):
    # 途中で背景を解放する入場と、同じ3層を使った時刻変更・配置変更を分ける。
    rows = []
    for i in range(3):
        for way in ('BC' if i % 2 == 0 else 'CB'):
            for key, cold in [('explore', True), ('dusk', False), ('load', False), ('explore', False)]:
                opts = {'way': way, 'cold': cold, 'width': dimensions(FULL)}
                result = ensure(page.evaluate('([id,opt]) => Meter.enter(lab,id,opt)', [key, opts]))
                rows.append(dict(result, cold=cold))
    return rows


def operators(page):
    """入力イベントの受信から、表示更新を終えて次の操作を受け付けるまで。"""
    data = []
    for _ in range(3):
        for control, value in [('dusk', 1), ('dusk', 0), ('way', 'C'), ('way', 'B')]:
            kind = 'click' if control == 'dusk' else 'change'
            page.evaluate("""event => {
              window.__operation = new Promise(ok => {
                document.addEventListener(event, () => {
                  const start = performance.now();
                  window.addEventListener('courtready', () => {
                    ok({elapsed:performance.now()-start,way:lab.s.way,dusk:lab.s.dusk,
                        width:lab.canvas.width,height:lab.canvas.height});
                  }, {once:true});
                }, {once:true,capture:true});
              });
            }""", kind)
            if control == 'dusk':
                page.locator('#dusk button').nth(value).click(timeout=4000)
            else:
                page.locator('#way').select_option(value, timeout=4000)
            r = page.evaluate("""Promise.race([window.__operation,
              new Promise(ok => setTimeout(()=>ok(null), 5000))])""")
            assert r and r[control] == value, (r, control, value)
            data.append(dict(r, control=control))
    return data


def launch(p, gpu=True):
    return p.chromium.launch(channel='msedge', args=['--enable-precise-memory-info'] + (
        GPU if gpu else ['--disable-gpu']))


def repeat_relay():
    out = json.loads(DATA.read_text(encoding='utf-8'))
    for name, mark in out['files'].items():
        assert hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == mark['sha256'], name
    with serve() as home, sync_playwright() as p, launch(p) as browser, scene(browser, home) as (page, _):
        assert browser.version == out['browser'] and page.evaluate(GPU_INFO) == out['renderer']
        out['repeatDate'] = datetime.now().astimezone().isoformat(timespec='seconds')
        out['relay'] = [run(page, 'relay') for _ in range(3)]
    DATA.write_text(json.dumps(out, separators=(',', ':'), ensure_ascii=False) + '\n', encoding='utf-8', newline='\n')
    tables(out)


def measure(smoke):
    out = dict(date=datetime.now().astimezone().isoformat(timespec='seconds'),
               platform=platform.platform(), playwright=version('playwright'), runs=[], boots=[], reloads=[])
    # 同じ数値を照合できるよう、開始時点の室内のソースと中景だけ識別する。
    out['files'] = {path.name: {'bytes': path.stat().st_size, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}
                    for path in sorted(ROOT.iterdir()) if path.suffix in {'.html', '.css', '.js', '.webp'}}
    with serve() as home, sync_playwright() as p:
        with launch(p) as browser:
            out['browser'] = browser.version
            with scene(browser, home) as (page, load):
                print('初回', load, flush=True)
                out['renderer'] = page.evaluate(GPU_INFO)
                if smoke:
                    for key in LABEL:
                        run(page, key, frames=4)
                    run(page, 'explore', way='C', frames=4)
                    page.goto(home + '?mode=E&way=B&play=0&width=1920')
                    page.evaluate('window.__measureBoot')
                    print(operators(page))
                    return
                for _ in range(3):
                    page.reload()
                    out['reloads'].append(ensure(page.evaluate('window.__measureBoot')))
                out['controls'] = operators(page)
                out['switches'] = switches(page)
                tests = [(name, 'B') for name in LABEL] + [('explore', 'C'), ('load', 'C')]
                random.Random(31).shuffle(tests)
                for key, way in tests:
                    out['runs'].append(run(page, key, way=way))
                out['long'] = run(page, 'load', seconds=60)
            for size in SIZES:
                with scene(browser, home, size) as (page, _):
                    out['runs'].append(run(page, 'explore', size))
            with scene(browser, home, cpu=4) as (page, _):
                out['cpu'] = run(page, 'explore')
        # 起動比較はアプリ内キャッシュもブラウザーも再利用しない。
        for net in (0, 20):
            for i in range(3):
                for way in ('BC' if i % 2 == 0 else 'CB'):
                    with launch(p) as browser, scene(browser, home, way=way, net=net) as (_, load):
                        print('起動', way, net, round(load['ready']), 'ms', flush=True)
                        out['boots'].append(dict(load, net=net))
        with launch(p, gpu=False) as browser, scene(browser, home, SIZES[0]) as (page, _):
            out['soft'] = [run(page, 'explore', SIZES[0], way) for way in ('B', 'C')]
    DATA.parent.mkdir(exist_ok=True)
    DATA.write_text(json.dumps(out, separators=(',', ':'), ensure_ascii=False) + '\n', encoding='utf-8', newline='\n')
    tables(out)


def tables(data):
    """計測表の再生成。分析・条件説明を残す。"""
    head = REPORT.read_text(encoding='utf-8').split('<!-- 数表 -->')[0].rstrip()
    code = sum(item['bytes'] for name, item in data['files'].items() if not name.endswith('.webp'))
    image = data['files']['academy.webp']['bytes']
    lines = ['<!-- 数表 -->', '', '## 計測環境', '',
             f"{data['date']}、{data['platform']}、Playwright {data['playwright']}、Edge {data['browser']}。",
             f"WebGL の報告値は {data['renderer']}。実際の描画は Canvas 2D。",
             '', f"研究室固有の HTML・CSS・JavaScript は {code:,} バイト、C′ の中景 WebP は {image:,} バイト。"
             "本編・他室の相対参照、比較用原画、資料はこの容量に含みません。起動時の読込量は下表を参照してください。",
             '', '## 連続描画', '',
             '短時間は8枚の慣らし後に120枚。長時間は実時間で60秒以上。間隔と JS は ms。'
             '遅れは順に 33.3 / 50 / 100 ms 超の回数で、それぞれ長い停止を含む。', '',
             '| 条件 | 方式 | Canvas | 動作人数 | 枚 | fps | 中央 | p95 | p99 | 最大 | 遅れ | JS平均 | JS p95 | JS最大 |',
             '|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|']
    def title(row):
        w, h, dpr = row['viewport']
        return LABEL[row['key']] if tuple(row['viewport']) == FULL else f'{w}×{h} / DPR {dpr} 探索'
    order = list(LABEL)
    main = sorted((r for r in data['runs'] if tuple(r['viewport']) == FULL),
                  key=lambda r: (order.index(r['key']), r['way']))
    regular = main + [r for r in data['runs'] if tuple(r['viewport']) != FULL]
    rows = [(title(r), r) for r in regular] + [('60秒・9人負荷', data['long']), ('CPU 4倍遅延・探索', data['cpu'])]
    rows.extend(('GPU無効・探索', row) for row in data['soft'])
    rows.extend((f'連続動作・追試{i}', row) for i, row in enumerate(data.get('relay', []), 1))
    for name, r in rows:
        g, j = r['gap'], r['js']
        late = '/'.join(map(str, r['late']))
        lines.append(f"| {name} | {r['way']}′ | {r['width']}×{r['height']} | {r.get('moving', '—')} | "
                     f"{r['frames']} | {r['fps']:.1f} | {g['median']:.1f} | {g['p95']:.1f} | {g['p99']:.1f} | "
                     f"{g['max']:.1f} | {late} | {j['mean']:.2f} | {j['p95']:.2f} | {j['max']:.2f} |")
    lines.extend(['', '## 起動と切り替え', '',
                  '各3回の中央値。単位は ms、転送は HTTP 応答本文の合計 KiB。各列は独立に中央値を求めた。', '',
                  '| 条件 | 方式 | DOM | 洗い出し | 遠景 | 中景 | 前景 | 背景総時間 | 素材準備 | 初回描画 | 操作可能 | 範囲 | 転送 |',
                  '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|'])
    def summary(name, group):
        med = statistics.median
        m = lambda key: med(r['metrics'].get('wall', 0) if key == 'wall' else r['metrics'][key] for r in group)
        times = [r.get('ready', r.get('elapsed')) for r in group]
        dom = str(round(med(r['dom'] for r in group))) if 'dom' in group[0] else '—'
        kb = str(round(med(r['bodyBytes'] for r in group) / 1024)) if 'bodyBytes' in group[0] else '—'
        cells = ' | '.join(f'{m(key):.1f}' for key in ['scan', 'back', 'mid', 'front', 'wall', 'make', 'first'])
        lines.append(f"| {name} | {group[0]['way']}′ | {dom} | {cells} | {med(times):.1f} | "
                     f"{min(times):.1f}〜{max(times):.1f} | {kb} |")
    for net in (0, 20):
        for way in 'BC':
            summary('初回・20 Mbps' if net else '初回・手元', [r for r in data['boots'] if r['way'] == way and r['net'] == net])
    summary('再読み込み', data['reloads'])
    for i, name in enumerate(['場面を作り直す', '昼→夕方', '夕方→負荷配置', '負荷配置→昼']):
        for way in 'BC':
            summary(name, [r for r in data['switches'] if r['way'] == way][i::4])
    lines.extend(['', '### 実際の表示切替ボタンと方式選択', '',
                  '探索画面での入力イベント受信から操作を再開できるまで。各列は ms。', '',
                  '| 操作 | Canvas | 1回目 | 2回目 | 3回目 | 中央 |',
                  '|---|---|---:|---:|---:|---:|'])
    for i, name in enumerate(['昼→夕方', '夕方→昼', 'B′→C′', 'C′→B′']):
        group = data['controls'][i::4]
        seq = [r['elapsed'] for r in group]
        cells = ' | '.join(f'{v:.1f}' for v in seq + [statistics.median(seq)])
        lines.append(f"| {name} | {group[0]['width']}×{group[0]['height']} | {cells} |")
    lines.extend(['', '## 独立素材のキャッシュとメモリ', '',
                  '率は命中 /（命中＋追加生成＋直接描画）。対象なしは「—」。'
                  '背景3層と独立素材は終了時の画素数×4バイト相当、JS ヒープは標本の最大値。いずれも MiB。', '',
                  '| 条件 | 方式 | 命中 | 率 | 追加生成 | 再生成 | 直接 | 破棄 | 3層 | 独立素材 | JSヒープ |',
                  '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|'])
    for name, r in rows:
        c = r['cache']
        ratio = '—' if c['rate'] is None else f"{c['rate']:.2f}%"
        heap = max(h or 0 for _, h in r['marks'])
        lines.append(f"| {name} | {r['way']}′ | {c['hits']} | {ratio} | {c['made']} | {c['regenerated']} | "
                     f"{c['direct']} | {c['evicted']} | {r['metrics']['bytes']/2**20:.1f} | "
                     f"{r['end']['spriteBytes']/2**20:.1f} | {heap/2**20:.1f} |")
    REPORT.write_text(head + '\n\n' + '\n'.join(lines) + '\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--smoke', action='store_true', help='書き換えをせずに最小枚数で描画入口を確認')
    mode.add_argument('--report', action='store_true', help='計測済みの値から表だけを更新')
    mode.add_argument('--relay', action='store_true', help='同じソースで連続動作を3回追試')
    args = parser.parse_args()
    if args.report:
        tables(json.loads(DATA.read_text(encoding='utf-8')))
    elif args.relay:
        repeat_relay()
    else:
        measure(args.smoke)
