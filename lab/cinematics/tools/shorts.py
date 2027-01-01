"""ショートムービーの検査と、一覧に使う絵の書き出し。

  python lab/cinematics/tools/shorts.py                 全作品を最後まで映し、送りなおしても同じ絵になるか調べる
  python lab/cinematics/tools/shorts.py --images        あわせて images/shorts/ の一覧の絵を撮る
  python lab/cinematics/tools/shorts.py 2-o1c-press     作品を選んで調べる（--images も使える）

配信は自分で始めて、終わったら閉じる。プレイヤーの記録は使わない。
"""
import argparse
import base64
import json
import re
import threading
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
IMAGES = ROOT/'lab/cinematics/images/shorts'


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 128


def serve(root=ROOT):
    server = Server(('127.0.0.1', 0), partial(Quiet, directory=str(root)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f'http://127.0.0.1:{server.server_port}/'


# 画面を縮めて画素を数える。同じ絵なら同じ値になる。
SETUP = """()=>{
  const small=document.createElement('canvas');small.width=480;small.height=270;
  const g=small.getContext('2d',{willReadFrequently:true});
  window.photo=()=>{g.clearRect(0,0,480,270);g.drawImage(Projector.still(960),0,0,480,270);return g.getImageData(0,0,480,270).data;};
  window.apart=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>24)n++;return n/(480*270);};
}"""
# 一コマずつ送った絵と、終わりまで行ってから戻した絵を比べる。
CHECK = """async id=>{
  const e=Shorts.get(id),J=Projector,STEP=1/60,at=t=>Math.round(t/STEP);
  J.mode='art';
  await J.open(e);
  const first=photo(),total=at(e.dur);
  let mid,move=0;
  for(let i=1;i<=total;i++){
    await J.tick();
    if(i===at(e.poster))mid=photo();
    if(i%12===0)move=Math.max(move,apart(first,photo()));
  }
  const last=photo(),lines=J.lines.filter(l=>l.t>=0).length;
  await J.seek(e.poster);
  const back=mid?apart(mid,photo()):apart(first,photo());
  await J.seek(e.dur);
  return {id,back,again:apart(last,photo()),move,lines,errors:Clock.errors.map(String),
    lit:[...last].reduce((s,v,i)=>s+(i%4<3?v:0),0)/(480*270*3)};
}"""
PICTURE = """async id=>{
  const e=Shorts.get(id),J=Projector;
  await J.seek(e.poster);
  const out=document.createElement('canvas');out.width=320;out.height=180;
  const g=out.getContext('2d');g.imageSmoothingQuality='high';
  g.drawImage(J.still(1280),0,0,320,180);
  return out.toDataURL('image/webp',.82).split(',')[1];
}"""


def stage(browser, url, ids, images):
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    page.goto(url+'lab/cinematics/shorts/stage.html')
    for name in page_scripts():
        page.add_script_tag(url='/lab/cinematics/'+name)
    page.evaluate('Projector.boot()')
    page.evaluate(SETUP)
    rows = []
    for key in ids:
        try:
            row = page.evaluate(CHECK, key)
            if images:
                IMAGES.mkdir(parents=True, exist_ok=True)
                (IMAGES/(key+'.webp')).write_bytes(base64.b64decode(page.evaluate(PICTURE, key)))
        except Exception as e:
            row = {'id': key, 'failed': str(e).split('\n')[0]}
        row['errors'] = list(dict.fromkeys(row.get('errors', [])+[e.split('\n')[0] for e in errors]))
        errors.clear()
        rows.append(row)
    page.close()
    return rows


def page_scripts():
    """台帳の読み込み順は shorts.html にだけ書く。"""
    html = (ROOT/'lab/cinematics/shorts.html').read_text('utf-8')
    return re.findall(r'src="(shorts/[^"?]+)', html)


def verdict(r):
    """確かめた結果の言葉。空なら問題なし。"""
    if r.get('failed'):
        return r['failed']
    bad = list(r['errors'])
    if r['back'] > .002 or r['again'] > .002:
        bad.append(f"戻したときの絵が違う（中間 {r['back']:.3%}・終了 {r['again']:.3%}）")
    if r['lit'] < 6:
        bad.append('終わりのコマが真っ暗')
    return ' / '.join(bad)


def catalog(url):
    with sync_playwright() as p, p.chromium.launch(channel='msedge') as b:
        page = b.new_page()
        page.goto(url+'lab/cinematics/shorts/stage.html')
        for name in page_scripts():
            page.add_script_tag(url='/lab/cinematics/'+name)
        return page.evaluate('Shorts.list.map(e=>({id:e.id,chapter:e.chapter,dur:e.dur,poster:e.poster,kind:e.kind,canvas:!!e.canvas}))')


def work(url, ids, images):
    with sync_playwright() as p, p.chromium.launch(channel='msedge') as b:
        return stage(b, url, ids, images)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('ids', nargs='*', help='作品の管理ID。省くと全作品')
    a.add_argument('--images', action='store_true', help='一覧の絵を images/shorts/ に書き出す')
    a.add_argument('--windows', type=int, default=8, help='並べて開く窓の数')
    a.add_argument('--report', type=Path, help='結果を JSON で残す')
    o = a.parse_args()
    server, url = serve()
    try:
        entries = catalog(url)
        known = [e['id'] for e in entries]
        if len(set(known)) != len(known):
            raise SystemExit('管理IDが重なっています')
        unknown = set(o.ids)-set(known)
        if unknown:
            raise SystemExit('台帳にない管理ID '+'、'.join(sorted(unknown)))
        ids = o.ids or known
        # 長い作品が一つの窓に集まらないように配る。
        size = {e['id']: e['dur'] for e in entries}
        ids = sorted(ids, key=size.get, reverse=True)
        n = max(1, min(o.windows, len(ids)))
        with ThreadPoolExecutor(n) as pool:
            rows = [r for part in pool.map(lambda k: work(url, ids[k::n], o.images), range(n)) for r in part]
    finally:
        server.shutdown()
    rows.sort(key=lambda r: known.index(r['id']))
    bad = 0
    for r in rows:
        v = verdict(r)
        bad += bool(v)
        print(('× ' if v else '○ ')+r['id'], v or f"動き {r['move']:.1%}・台詞 {r['lines']}")
    if o.report:
        o.report.parent.mkdir(parents=True, exist_ok=True)
        o.report.write_text(json.dumps(rows, ensure_ascii=False, indent=1), 'utf-8')
    print(f'{len(rows)}作品　問題 {bad}件')
    raise SystemExit(bool(bad))


if __name__ == '__main__':
    main()
