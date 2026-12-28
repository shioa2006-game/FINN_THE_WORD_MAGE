"""二室と中庭の描画時間を計る。実行方法は PERFORMANCE.md を参照。"""
import argparse
from contextlib import contextmanager
from datetime import datetime
import functools
import hashlib
import http.server
from importlib.metadata import version
import json
from pathlib import Path
import platform
from statistics import median
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'docs/perf.json'
REPORT = ROOT / 'PERFORMANCE.md'
ROOMS = {'class': '教室', 'library': '図書館', 'court': '中庭'}
FULL = (1920, 1080, 1)
SMALL = (844, 390, 2)
LARGE = (2560, 1440, 1)
GPU = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']


class Local(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, *args):
        pass


@contextmanager
def serve():
    handler = functools.partial(Local, directory=ROOT.parents[1])
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/lab/{ROOT.name}/'
        finally:
            server.shutdown()


def launch(pw, gpu=True):
    args = ['--enable-precise-memory-info'] + (GPU if gpu else ['--disable-gpu'])
    return pw.chromium.launch(channel='msedge', args=args)


# ナビゲーションの開始を0とし、Pythonとの往復は除く。
BOOT = """window.benchBoot = new Promise((resolve, reject) => {
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      await lab.ready;
      const ready = performance.now();
      resolve({ready, room:lab.s.room, mode:lab.s.mode, metrics:lab.metrics,
        width:lab.canvas.width,height:lab.canvas.height, size:lab.s.size,
        dom:performance.getEntriesByType('navigation')[0].domInteractive});
    } catch (e) { reject(e); }
  }, {once:true});
});"""
RENDERER = """() => {
  const g = document.createElement('canvas').getContext('webgl');
  const ext = g?.getExtension('WEBGL_debug_renderer_info');
  return ext ? g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL 無効';
}"""
ENTER = """async ([room,mode]) => {
  const start=performance.now();
  await lab.apply({room,mode,play:false,t:0,size:145});
  return {elapsed:performance.now()-start, room:lab.s.room, mode:lab.s.mode, metrics:lab.metrics};
}"""
# Phase 3.1 と同じく直前直後の画面更新の差をとり、最後の描画の待ちも含める。
SAMPLE = """async frames => {
  const frame=()=>new Promise(requestAnimationFrame);
  const {room,mode}=lab.s, duration=['E','I'].includes(mode)?lab.end():mode==='G'?4:6;
  if(mode==='G'&&!lab.s.fx.history.length) throw Error('計測対象となる呪文がありません');
  const ms=[], js=[], moving=new Set();
  for(let i=0;i<8;i++){await frame();lab.paint(0);}
  const start=await frame();
  let last=start;
  for(let i=0;i<frames;i++){
    if(document.hidden||lab.s.play)throw Error('計測中にタブの表示または再生状態が変化しました');
    const before=performance.now();
    const result=lab.paint(duration*i/frames);
    js.push(performance.now()-before);
    moving.add(result.moving);
    const t=await frame();
    ms.push(t-last);
    last=t;
  }
  const stats=items=>{
    const a=items.slice().sort((x,y)=>x-y), n=a.length;
    return {mean:a.reduce((x,y)=>x+y,0)/n,median:(a[(n-1)>>1]+a[n>>1])/2,
      p95:a[Math.ceil(.95*n)-1],p99:a[Math.ceil(.99*n)-1],max:a[n-1]};
  };
  return {room,mode,frames,duration,fps:1000*frames/(last-start),gap:stats(ms),js:stats(js),
    peakTime:duration*ms.indexOf(Math.max(...ms))/frames,
    moving:Array.from(moving), late:[33.3,50,100].map(v=>ms.filter(g=>g-v>1e-6).length),
    width:lab.canvas.width,height:lab.canvas.height, bytes:lab.metrics.bytes,
    retained:lab.metrics.retained, size:lab.s.size};
}"""


@contextmanager
def visit(browser, home, room, size=FULL, cpu=1):
    w, h, ratio = size
    width = round(min(w, h * 16 / 9) * ratio)
    page = browser.new_page(viewport=dict(width=w, height=h), device_scale_factor=ratio)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    page.on('requestfailed', lambda r: errors.append((r.url, r.failure)))
    page.add_init_script(BOOT)
    try:
        if cpu > 1:
            page.context.new_cdp_session(page).send('Emulation.setCPUThrottlingRate', {'rate': cpu})
        page.goto(f'{home}?room={room}&mode=D&size=145&play=0&width={width}', timeout=60000)
        boot = page.evaluate('window.benchBoot')
        assert not errors, errors
        assert boot['room'] == room and boot['mode'] == 'D' and boot['width'] == width, boot
        assert boot['size'] == 145 and not boot['metrics']['hit'], boot
        boot.update(viewport=size, cpu=cpu)
        yield page, boot
        assert not errors, errors
    finally:
        page.close()


def enter(page, room, mode='D'):
    row = page.evaluate(ENTER, [room, mode])
    assert row['room'] == room and row['mode'] == mode, row
    return row


def switch(page, origin, room, kind):
    """画面内のボタンを使い、クリック受信から操作再開までを測る。"""
    target = '#tabs [data-id="D"]' if kind == 'show' else f'#rooms [data-room="{room}"]'
    page.evaluate("""selector => {
      window.benchChange = new Promise(ok => {
        document.querySelector(selector).addEventListener('click', () => {
          const start = performance.now();
          window.addEventListener('roomready', () => ok({
            elapsed:performance.now()-start, room:lab.s.room, mode:lab.s.mode, metrics:lab.metrics
          }), {once:true});
        }, {capture:true, once:true});
      });
    }""", target)
    page.click(target)
    row = page.evaluate("""Promise.race([benchChange, new Promise(ok=>setTimeout(()=>ok(null),10000))])""")
    assert row and row['room'] == room and row['mode'] == 'D', row
    return dict(row, src=origin, kind=kind)


def run(page, boot, frames, mode='D'):
    room = boot['room']
    enter(page, room, mode)
    row = page.evaluate(SAMPLE, frames)
    row.update(viewport=boot['viewport'], cpu=boot['cpu'])
    assert row['room'] == room and row['mode'] == mode and row['width'] == boot['width'], row
    assert row['duration'] > 0 and row['bytes'] > 0 and row['fps'] > 0, row
    print(room, mode, row['width'], row['cpu'], round(row['fps'], 1), 'fps',
          round(row['gap']['max'], 1), 'ms', row['moving'], flush=True)
    return row


def sources():
    files = [p for p in ROOT.iterdir() if p.suffix in {'.js', '.css', '.html'}]
    return {p.name: hashlib.sha256(p.read_bytes().replace(b'\r\n', b'\n')).hexdigest() for p in sorted(files)}


def measure(smoke):
    result = dict(date=datetime.now().astimezone().isoformat(timespec='seconds'), files=sources(),
                  platform=platform.platform(), playwright=version('playwright'), boots=[], changes=[], runs=[])
    frames = 8 if smoke else 120
    with serve() as home, sync_playwright() as pw, launch(pw) as browser:
        result['browser'] = browser.version
        # 初回の試行順をずらし、二室では一度だけ移動先を作る。戻ったときの保持状況も記録する。
        rooms = list(ROOMS)
        for i in range(1 if smoke else 3):
            for room in rooms[i:]+rooms[:i]:
                with visit(browser, home, room) as (p, boot):
                    result['boots'].append(boot)
                    print('起動', room, round(boot['ready']), 'ms', flush=True)
                    enter(p, room, 'A')
                    result['changes'].append(switch(p, room, room, 'show'))
                    if room != 'court':
                        other = 'library' if room == 'class' else 'class'
                        result['changes'].append(switch(p, room, other, 'first'))
                        result['changes'].append(switch(p, other, room, 'back'))
                    if i == 0:
                        for mode in ('DA' if room == 'court' else 'DAEGI'):
                            result['runs'].append(run(p, boot, frames, mode))
                        if room == 'court':
                            result['renderer'] = p.evaluate(RENDERER)
        if not smoke:
            # 2場面分で64 MiBを超える解像度。保持予算から外れた絵を再入場時だけ生成する。
            with visit(browser, home, 'class', LARGE) as (p, boot):
                result['large'] = [boot, enter(p, 'library'), enter(p, 'class'), enter(p, 'class')]
                for row, hit in zip(result['large'], (False, False, False, True)):
                    m = row['metrics']
                    assert m['hit'] == hit and m['retained'] == m['bytes'] <= 64*2**20, row
            for size, cpu in [(SMALL, 1), (FULL, 4)]:
                for room in ('class', 'library'):
                    with visit(browser, home, room, size, cpu) as (p, boot):
                        result['boots'].append(boot)
                        result['runs'].append(run(p, boot, frames))
    if not smoke:
        assert sources() == result['files'], '計測中にソース変更あり'
    libraries = [r['metrics'] for r in result['boots'] if r['room'] == 'library']
    assert all(m['books'] > 0 and m['volumes'] > 0 for m in libraries), libraries
    assert len({m['volumes'] for m in libraries}) == 1, '試行ごとに蔵書数が変化'
    print('図書館の蔵書', libraries[0]['volumes'], '冊', flush=True)
    if not smoke:
        DATA.parent.mkdir(exist_ok=True)
        DATA.write_text(json.dumps(result, separators=(',', ':'), ensure_ascii=False)+'\n',
                        encoding='utf-8', newline='\n')
        tables(result)


def repeat():
    data = json.loads(DATA.read_text(encoding='utf-8'))
    assert sources() == data['files']
    with serve() as home, sync_playwright() as pw, launch(pw) as browser:
        with visit(browser, home, 'library') as (page, boot):
            assert browser.version == data['browser']
            data['repeat'] = [run(page, boot, 120, mode) for _ in range(3) for mode in 'EI']
    assert sources() == data['files']
    DATA.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False)+'\n',
                    encoding='utf-8', newline='\n')
    tables(data)


def tables(data):
    """追試後、判断を上書きせず数値を差し替える。"""
    head = REPORT.read_text(encoding='utf-8').split('<!-- 実測値 -->')[0].rstrip()
    lines = [head, '', '<!-- 実測値 -->', '', '## 実測値', '',
             f"{data['date']}　{data['platform']}。Edge {data['browser']}、Playwright {data['playwright']}。",
             f"WebGL の描画装置名は {data['renderer']}。絵は Canvas 2D で描画。", '',
             '### 初回の探索画面', '',
             '各列は ms、保持量のみ MiB。通常は3回の中央値。小画面と低速CPUは各1回の参考値。', '',
             '| 条件 | DOM | 遠景 | 中景 | 前景 | 背景の経過 | 準備 | 初回描画 | 操作可能 | 3層 |',
             '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|']

    def numbers(seq):
        return ' | '.join(f'{n:.1f}' for n in seq)

    def values(group, *labels):
        return [median(r['metrics'][k] for r in group) for k in labels]

    labels = [(FULL, 1, ''), (SMALL, 1, '・小画面'), (FULL, 4, '・低速CPU')]
    for size, cpu, suffix in labels:
        for room in ROOMS:
            group = [r for r in data['boots'] if tuple(r['viewport']) == size and
                     r['cpu'] == cpu and r['room'] == room]
            if group:
                seq = [median(r['dom'] for r in group)] + values(group, 'back', 'mid', 'front', 'wall', 'make', 'first')
                seq += [median(r['ready'] for r in group), group[0]['metrics']['bytes'] / 2**20]
                lines.append(f'| {ROOMS[room]}{suffix} | {numbers(seq)} |')

    lines += ['', '通常の初回3試行の内訳。左から試行順。', '',
              '| 場面 | 背景の経過 ms | 操作可能 ms |', '|---|---|---|']
    for room, title in ROOMS.items():
        group = [r for r in data['boots'] if tuple(r['viewport']) == FULL and
                 r['cpu'] == 1 and r['room'] == room]
        wall = ' / '.join(f"{r['metrics']['wall']:.1f}" for r in group)
        ready = ' / '.join(f"{r['ready']:.1f}" for r in group)
        lines.append(f'| {title} | {wall} | {ready} |')
    lines += ['', '### 分割生成', '',
              '通常の初回3試行で、画面更新1回にまとめた仕事の最長処理時間。'
              '8 ms を目安に次の画面更新へ分けるが、個々の仕事の途中では中断しない。', '',
              '| 場面 | 遠景 ms | 中景 ms | 前景 ms |', '|---|---:|---:|---:|']
    for room, title in ROOMS.items():
        group = [r['metrics'] for r in data['boots'] if tuple(r['viewport']) == FULL and
                 r['cpu'] == 1 and r['room'] == room]
        peaks = [max(m[k+'Batch']['longest'] for m in group) for k in ['back', 'mid', 'front']]
        lines.append(f'| {title} | {numbers(peaks)} |')

    lines += ['', '### 蔵書の描画', '', '図書館の初回ごとに記録。冊数は書架で描画した本を数え、重なりで隠れるものも含む。'
              '「比率」は蔵書部分の命令時間を3層全体の命令時間で割った値。'
              '画面更新待ちや入力の待ち時間は分母に含めない。', '',
              '| 条件 | 冊数 | 蔵書 ms | 3層の命令 ms | 比率 |', '|---|---:|---:|---:|---:|']
    for i, r in enumerate(row for row in data['boots'] if row['room'] == 'library'):
        m = r['metrics']
        name = '低速CPU' if r['cpu'] > 1 else '小画面' if tuple(r['viewport']) == SMALL else f'通常 {i+1}'
        issued = m['back'] + m['mid'] + m['front']
        lines.append(f"| {name} | {m['volumes']:,} | {m['books']:.1f} | {issued:.1f} | {100*m['books']/issued:.1f}% |")

    lines += ['', '### 再表示と移動', '',
              '列は3回の中央値と最大値。操作可能になるまでの時間はすべての処理と画面更新待ちを含む。'
              '保持量は移動後の現在地と再利用用の静止面の合計。', '',
              '| 操作 | 背景再利用 | 背景の経過 ms | 操作可能 ms | 最長 ms | 保持 MiB |',
              '|---|---:|---:|---:|---:|---:|']
    for kind, desc in [('show', '再表示'), ('first', '初移動'), ('back', '戻る')]:
        for room, name in ROOMS.items():
            group = [r for r in data['changes'] if r['kind'] == kind and r['room'] == room]
            if group:
                dst = name if kind == 'show' else ROOMS[group[0]['src']] + '→' + name
                times = [r['elapsed'] for r in group]
                hit = sum(r['metrics']['hit'] for r in group)
                retention = median(r['metrics']['retained'] for r in group) / 2**20
                cells = numbers([*values(group, 'wall'), median(times), max(times), retention])
                lines.append(f'| {desc}・{dst} | {hit}/{len(group)} | {cells} |')

    large = data['large']
    lines += ['', f"さらに 2560 × 1440 で1回往復した。1場面の静止3層は {large[0]['metrics']['bytes']/2**20:.1f} MiB。"
              f"2室分を足すと64 MiBの上限を超えるので、移動後の保持は毎回1室分だった。"
              f"図書館に入るまで {large[1]['elapsed']:.1f} ms、教室へ戻るときは再生成が入って {large[2]['elapsed']:.1f} ms、"
              f"次に同じ教室の探索を再指定したときは再利用できて {large[3]['elapsed']:.1f} ms。"]

    lines += ['', '### 背景と演技を重ねた連続描画', '',
              '各120枚。間隔と JS は ms。遅れは 33.3 / 50 / 100 ms を超えた枚数。', '',
              '| 条件 | Canvas | 動作数 | fps | 間隔 中央 | p95 | p99 | 最大 | 遅れ | JS平均 | JS p95 | JS最大 |',
              '|---|---|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|']
    modes = {'A': '背景', 'D': '探索', 'E': '会話', 'G': '魔法', 'I': '物語'}
    for r in data['runs']:
        suffix = '・低速CPU' if r['cpu'] > 1 else '・小画面' if tuple(r['viewport']) == SMALL else ''
        title = ROOMS[r['room']] + '・' + modes[r['mode']] + suffix
        late = '/'.join(map(str, r['late']))
        moved = '〜'.join(map(str, sorted({min(r['moving']), max(r['moving'])})))
        g, j = r['gap'], r['js']
        lines.append(f"| {title} | {r['width']}×{r['height']} | {moved} | {r['fps']:.1f} | "
                     f"{numbers([g['median'],g['p95'],g['p99'],g['max']])} | {late} | "
                     f"{j['mean']:.2f} | {j['p95']:.2f} | {j['max']:.2f} |")
    if 'repeat' in data:
        lines += ['', '### 図書館の会話と物語の追試', '',
                  '新たに開いたブラウザーで E と I を交互に各3回。最長間隔直前の作中時刻を併記。'
                  '処理の遅れが現れる時刻は、負荷の発生源と一致するとは限らない。', '',
                  '| 展示 | fps | p95 ms | 最大 ms | JS最大 ms | 最長直前 秒 |',
                  '|---|---:|---:|---:|---:|---:|']
        for i, r in enumerate(data['repeat']):
            cells = numbers([r['fps'],r['gap']['p95'],r['gap']['max'],r['js']['max']])
            lines.append(f"| {modes[r['mode']]} {1+i//2} | {cells} | {r['peakTime']:.2f} |")
    REPORT.write_text('\n'.join(lines)+'\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--smoke', action='store_true', help='最少枚数で入口を確認。記録を上書きしない')
    mode.add_argument('--report', action='store_true', help='保存済みデータから表のみを更新')
    mode.add_argument('--repeat', action='store_true', help='図書館の会話と物語を交互に3回追試')
    args = parser.parse_args()
    if args.report:
        tables(json.loads(DATA.read_text(encoding='utf-8')))
    elif args.repeat:
        repeat()
    else:
        measure(args.smoke)
