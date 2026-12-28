"""Phase 2.11 の再生負荷と舞台切替を測る。 --smoke は結果を保存しない。"""
import argparse
from datetime import datetime
from hashlib import sha256
from importlib.metadata import version
import json
import platform
import re
from statistics import median

from common import ROOT, launch, serve, sync_playwright

DATA = ROOT / 'docs/perf.json'
REPORT = ROOT / 'PERFORMANCE.md'
FRAMES = 120
DESKTOP, SMALL = (1920, 1080, 1), (844, 390, 2)


def fingerprint():
    """参照するスクリプト・CSS・HTMLを改行に依存せず照合する。"""
    html = ROOT / 'index.html'
    files = re.findall(r'(?:src|href)="([^"]+\.(?:js|css))"', html.read_text(encoding='utf-8'))
    h = sha256()
    for name in [html.name, *files]:
        h.update(name.encode())
        h.update((ROOT / name).read_bytes().replace(b'\r\n', b'\n'))
    return h.hexdigest()


BOOT = """window.bootMs = new Promise((resolve,reject) => {
  document.addEventListener('DOMContentLoaded', async () => {
    try { await lab.ready; resolve(performance.now()); }
    catch(e) { reject(e); }
  },{once:true});
});"""
GPU = """() => {
  const g=document.createElement('canvas').getContext('webgl');
  const ext=g?.getExtension('WEBGL_debug_renderer_info');
  return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):'取得不可';
}"""
# Stage.prepare は背景に加え、教室と大図書館では独立した小物等の準備も含む。
ENTER = """async patch => {
  const original=Stage.prepare;
  let prep;
  Stage.prepare=async s=>{
    const t=performance.now();
    await original(s);
    prep=performance.now()-t;
  };
  try {
    const start=performance.now();
    await lab.show({play:false,t:0,loop:true,action:'special',level:2,lod:2,...patch});
    const elapsed=performance.now()-start;
    if(prep===undefined || lab.s.mode!==patch.mode) throw Error('舞台切替の失敗');
    return {elapsed,prep,paint:lab.cost};
  } finally { Stage.prepare=original; }
}"""
# Phase 2.10 と同様に停止中の舞台を時刻指定で描く。等速試験のみ通常の再生ループを用いる。
RUN = """async ([n,real]) => {
  const frame=()=>new Promise(requestAnimationFrame);
  const {s}=lab,canvas=document.getElementById('stage'),duration=Stage.duration(s);
  const gap=[],js=[],timeline=[],actors=new Set(),seen=new Set();
  for(let i=0;i<12;i++){await frame();lab.paint();}
  const start=await frame();
  let last=start;
  if(real){ s.loop=false; s.play=true; lab.refresh(); }
  for(let i=0;real?s.play:i<n;i++){
    if(document.hidden || lab.busy || (!real && s.play)) throw Error('計測中の状態異常');
    if(!real){ s.t=duration*i/n; lab.paint(); }
    if(real && performance.now()-start>duration*2000) throw Error('再生時間超過');
    const t=await frame();
    js.push(lab.cost);timeline.push(s.t);
    gap.push(t-last);last=t;
    actors.add(lab.models.length);
    for(const {o} of lab.models)seen.add(o.id);
  }
  return {duration,mode:s.mode,action:s.action,level:s.level,lod:s.lod,
    real,frames:gap.length,actors:[...actors],seen:[...seen],
    canvas:[canvas.width,canvas.height],gap,js,
    gapAt:timeline[gap.indexOf(Math.max(...gap))],jsAt:timeline[js.indexOf(Math.max(...js))]};
}"""


def describe(seq):
    a = sorted(seq)
    return dict(mean=sum(a)/len(a), median=median(a), p95=a[(len(a)*95-1)//100],
                p99=a[(len(a)*99-1)//100], max=a[-1])


def rounded(obj):
    if isinstance(obj, dict):
        return {k: rounded(v) for k,v in obj.items()}
    return round(obj, 3) if isinstance(obj, float) else obj


def batch(browser, home, size, throttle, smoke):
    w,h,dpr = size
    page = browser.new_page(viewport={'width':w,'height':h}, device_scale_factor=dpr)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append((m.text,m.location.get('url'))) if m.type=='error' else None)
    page.on('response', lambda r: errors.append((r.status,r.url)) if r.status>=400 else None)
    page.on('requestfailed', lambda r: errors.append(r.url))
    if throttle > 1:
        cdp = page.context.new_cdp_session(page)
        cdp.send('Emulation.setCPUThrottlingRate', {'rate':throttle})
    page.add_init_script(script=BOOT)
    ev = page.evaluate
    page.goto(home+'?play=0', timeout=60000)
    boot = ev('bootMs')
    assert ev("document.compatMode==='CSS1Compat'"), '文書型宣言の欠落で互換描画になっています'
    assert not errors, errors
    # 一覧で再度開き、Aの背景も未準備から測り直す。
    page.goto(home+'?play=0&mode=all', timeout=60000)
    ev('bootMs')
    ev('document.fonts.ready.then(()=>true)')
    out = dict(viewport=[w,h], dpr=dpr, cpu=throttle, boot=boot, enter={}, samples=[])
    full = size == DESKTOP and throttle == 1

    def run(label, patch, repeat=False, real=False):
        first = ev(ENTER, patch)
        if repeat:
            out['enter'][label] = dict(first=first, again=ev(ENTER,patch))
        s = ev(RUN, [6 if smoke else FRAMES, real])
        gap = s.pop('gap')
        js = s.pop('js')
        assert not errors, errors
        assert min(s['actors'])>0 and len(js)==len(gap)>0
        assert s['mode']==patch['mode'] and s['lod']==patch.get('lod',2)
        sample = dict(label=label, **s, fps=1000*len(gap)/sum(gap), gap=describe(gap), js=describe(js),
                      late=[sum(x>limit+1e-6 for x in gap) for limit in (33.3,50,100)])
        print(label, sample['frames'], round(sample['fps'],1), sample['late'], flush=True)
        out['samples'].append(rounded(sample))

    print(size, throttle, flush=True)
    for key in ('ABCDE' if full else 'DE' if size==SMALL else 'E'):
        run(key, dict(mode=key), repeat=True)
    if full:
        run('校長と帽子の炎', dict(mode='solo', id='odile', action='flame', flame=True))
        run('モグ翁と芽', dict(mode='solo', id='mogo', action='guard', flame=False))
        run('三人の見せ場', dict(mode='group', group=['morten','brun','axel']))
        run('画質三段階', dict(mode='quality', id='brun', action='strike'))
        run('浮遊三人', dict(mode='magic', id='morten', state='float'))
        run('旧九体', dict(mode='prior', state='none'))
    if throttle>1:
        run('E 軽量', dict(mode='E', lod=0))
    run('新十体', dict(mode='all'))
    if full or throttle>1:
        run('新十体・軽量', dict(mode='all', lod=0))
    if full and not smoke:
        run('E 等速', dict(mode='E'), real=True)
    out['gpu'] = ev(GPU)
    page.close()
    assert not errors, errors
    return rounded(out)

def report(data):
    # 測定結果の下に考察を書けるよう、再生成時に残す。
    marker = '## 考察'
    prev = REPORT.read_text(encoding='utf-8') if REPORT.exists() else ''
    notes = prev.partition(marker)[2] if data['time'] in prev else ''
    lines = [
        '# 描画負荷　Phase 2.11', '',
        f"{data['time']} に {data['system']}、Edge {data['edge']} ヘッドレス、Playwright {data['playwright']} で測定。",
        f"WebGL の報告値は {data['profiles'][0]['gpu']}。実際の絵は Canvas 2D。", '',
        '[集計値](docs/perf.json) と [計測コード](tools/bench.py)。研究室で Python と Playwright、Edge を用意し '
        '`python -B tools/bench.py` で再測定、`--report` で表だけを再作成。'
        '`--smoke` は各条件6枚で測定手順だけを確認し、等速試験と保存を省く。'
        '再測定で考察は初期化される。集計値の `sha256` は参照した HTML・CSS・JS を改行統一して集約した値。', '',
        '## 条件', '',
        '- 初回は新規ブラウザーコンテキストでローカル配信の A を開き、ナビゲーション開始から '
        '`lab.ready` まで。次に一覧から各場面へ切り替える。切替は `lab.show` 開始から操作可能になるまでで、'
        '初回描画とパネル更新を含む。準備はその内数で、背景の生成・保持に加え C・E は独立物の準備も含む。'
        '反復は同じ場面に続けて入り、直前のキャッシュを再利用した各1回。すべて ms。',
        f"- 動作量は標準、画質は特記以外は高精細。各条件12枚の準備後、演出全長を {data['frames']} 等分し、"
        '画面更新ごとに停止中の `lab.paint()` で順に描画。E 等速のみ通常の再生と時刻表示を1周させる。'
        '場面は字幕付き、単体・比較・一覧は羊皮紙。三人はモルテン先生、ブリュン先生、アクセル。'
        '画質三段階はブリュン先生の木剣、浮遊はモルテン先生を選んだ魔法反応。',
        '- fps は枚数を requestAnimationFrame の経過秒で割った値。中央〜最大は間隔の ms、'
        '超過は 33.3 / 50 / 100 ms をそれぞれ厳密に超えた件数。JS は描画命令にかかった経過 ms で、'
        'GPU完了時刻や物理画面への表示遅延を示さない。p95 と p99 は昇順で切り上げ順位を採用。'
        '「体」は画面内の `Motion.draw` 相当の呼び出し数。集計値には最長の間隔・最長の JS 処理を'
        '記録したフレームでの劇中秒 `gapAt`・`jsAt` も残した。前後の処理の影響もあるので因果関係は未確定。', '',
        '画面寸法と DPR は模擬。CPU ×4 は CDP で CPU を4倍に減速した条件。'
        '内蔵GPUのみのPC、iPad、Safari、公開先の通信時間、長時間の連続再生は未確認。', '',
        '[A 村の異変](index.html?mode=A) ／ [B 入学式](index.html?mode=B) ／ '
        '[C 授業](index.html?mode=C) ／ [D 実技](index.html?mode=D) ／ [E 図書館](index.html?mode=E)', ''
    ]
    for p in data['profiles']:
        w,h = p['viewport']
        lines.extend([
            f"## {w}×{h}　DPR {p['dpr']}　CPU ×{p['cpu']}", '',
            f"初回 A は {p['boot']:.1f} ms。表の寸法は実描画面の px。", '',
            '| 場面 | 準備 | 切替 | 反復準備 | 反復切替 |',
            '|---|---:|---:|---:|---:|'
        ])
        for key,t in p['enter'].items():
            a,b = t['first'],t['again']
            lines.append(f"| {key} | {a['prep']:.1f} | {a['elapsed']:.1f} | {b['prep']:.1f} | {b['elapsed']:.1f} |")
        lines.extend(['', '| 演技 | 寸法 | 体 | 枚 | fps | 中央 | p95 | p99 | 最大 | 超過 | JS平均 | JS p95 |',
                      '|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|'])
        for s in p['samples']:
            g,j = s['gap'],s['js']
            late = '/'.join(map(str,s['late']))
            cast = '〜'.join(map(str,sorted({min(s['actors']),max(s['actors'])})))
            size = '×'.join(map(str,s['canvas']))
            lines.append(f"| {s['label']} | {size} | {cast} | {s['frames']} | {s['fps']:.1f} | "
                         f"{g['median']:.1f} | {g['p95']:.1f} | {g['p99']:.1f} | {g['max']:.1f} | "
                         f"{late} | {j['mean']:.1f} | {j['p95']:.1f} |")
        lines.append('')
    return '\n'.join(lines+[marker+notes.rstrip()])+'\n'


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    choice = parser.add_mutually_exclusive_group()
    choice.add_argument('--smoke', action='store_true')
    choice.add_argument('--report', action='store_true')
    args = parser.parse_args()
    if args.report:
        data = json.loads(DATA.read_text(encoding='utf-8'))
    else:
        with serve() as home, sync_playwright() as pw, launch(pw) as browser:
            data = dict(time=datetime.now().astimezone().isoformat(timespec='seconds'),
                        sha256=fingerprint(), system=platform.platform(), edge=browser.version,
                        playwright=version('playwright'), frames=FRAMES, profiles=[])
            for whd,cpu in [(DESKTOP,1), (SMALL,1), (DESKTOP,4)]:
                data['profiles'].append(batch(browser,home,whd,cpu,args.smoke))
        if args.smoke:
            print(report(data))
            raise SystemExit
        if fingerprint()!=data['sha256']:
            raise RuntimeError('試験中に描画コードまたはHTML・CSSが変更されました。再実行してください。')
        DATA.parent.mkdir(exist_ok=True)
        DATA.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8',newline='\n')
    REPORT.write_text(report(data), encoding='utf-8',newline='\n')
