"""本編への統合確認。本編のファイルは書き換えない。
  python -B tools/rehearse.py                 本編で読む kit/vivid.js と研究室の art/ の絵を、同じ条件で比べる
  python -B tools/rehearse.py --patch 写し先   統合前の予行演習専用。統合済みの本編では不要
置き換えの文は PATCHES にあり、INTEGRATION_GUIDE.md に載せる文と同じもの（--guide で書き出す）"""
import http.server
import json
import sys
import threading
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from pathlib import Path

import bundle
from lab import ROOT, sync_playwright

TOP = ROOT.parents[1]
KIT = f'lab/{ROOT.name}/kit/vivid.js'
# ファイル → [(番号, ねらい, もとの文, 新しい文)]
PATCHES = {
    'index.html': [('1', '素材を読み込む。3.0-H の一式のすぐ後', '<script defer src="lab/object-art-phase3-0-h/kit/objects.js?v=3.0-H"></script>\n',
                    f'<script defer src="lab/object-art-phase3-0-h/kit/objects.js?v=3.0-H"></script>\n<script defer src="{KIT}?v=4.2"></script>\n')],
    'js/objects.js': [('2', '変わる瞬間をつなぐ。11種だけ', 'function draw(c,e,t,{k,seed,o}=info(e)){\n', 'function draw(c,e,t,view=info(e)){\n    const {k,seed,o}=view;\n    if(A.vivid.kinds.includes(k)){A.vivid.shift(c,e,view,t);return;}\n')],
    'js/magic.js': [('3', '人物・生き物の氷塊。川と橋は、素材の側が凍った姿を描く', '''    if(s.ice && obj.kind !== 'river' && obj.kind !== 'bridge') {
      const x=w*.62, y=h+10;
      const pts=[[-x,4],[-x*.9,-y*.68],[-x*.54,-y],[x*.5,-y*.96],[x,-y*.64],[x*.94,4]];
      P.poly(c,pts,lg(c,0,-y,0,5,'#e4ffff9c','#9ddef226','#63a6e78f'),'#eaffff',3);
      for(const d of [-1,1]) at(c,0,0,[d*x/100,y/100],0,()=>{
        p(c,'M98 0L84-64L53-96L75-43L58-10L0 2Z','#d8ffff66');
        p(c,'M89-55L74-25M82-59L72-40M-6 0L54-9L72-21','#ffffff40','#f7ffffd8',2);
      });
      star(c,x*.71,-y*.76,9+sin(t*3)*3,'white');
''', "    if(s.ice) {\n      if(obj.kind !== 'river' && obj.kind !== 'bridge') window.ObjectArt.vivid.block4(c,obj,w,h,t);\n")],
    'js/stage.js': [('4', '川と橋に、共通の炎と花を重ねない（湯気と、橋の上の花で見せる）', 'const s = view?view.r.rest:e.s, b = G.dim(e)', "const s = view?view.r.rest:e.kind==='river'||e.kind==='bridge'?{...e.s,flower:0,fire:0}:e.s, b = G.dim(e)")],
    'js/scenes/lands.js': [
        ('5', '橋頭を背景に焼かない。乱数だけ進めるので、ほかの草花の位置は変わらない', "if(!HV.world?.get('bridge')?.s.hid)for(const [x,dir] of heads)bridge(x,dir);",
         "// 橋は素材の側が毎コマ描く。ここでは空の画布に描き、あとの草花に使う乱数だけを進める\n        const real=c;c=P.canvas(1,1).getContext('2d');for(const [x,dir] of heads)bridge(x,dir);c=real;"),
        ('6', '川と橋を描く', "const r=field?null:HV.world?.get('river'),b=field?null:HV.world?.get('bridge');\n",
         "const r=field?null:HV.world?.get('river'),b=field?null:HV.world?.get('bridge');\n    if(b){c.restore();window.ObjectArt.vivid.gorge.live(c,{river:r,bridge:b,slab:HV.world.get('slab')},t,{calm:!!stillLife});return;}\n"),
        ('7', '川と橋のふれる所を、絵と同じ形にする', "const b=HV.world.get('bridge');\n    if(b&&!b.s.hid){", "const b=HV.world.get('bridge');\n    if(b)return window.ObjectArt.vivid.gorge.target(x,y,{bridge:b,river:HV.world.get('river')});\n    if(b&&!b.s.hid){")],
    'js/props.js': [('8', '地図の小さな風車', 'A.windmill = (c, e) => { ', "A.windmill = (c, e) => { if (window.ObjectArt?.vivid) return ObjectArt.vivid.icon(c, 'windmill', e); ")],
}


def patched(name):
    s = (TOP / name).read_text(encoding='utf-8')
    for no, _, a, b in PATCHES[name]:
        if a not in s and b in s:
            continue  # もう統合されている
        assert s.count(a) == 1, f'{name} の{no}番の「もとの文」が{s.count(a)}か所。本編が変わったので、置き換えを見直す'
        s = s.replace(a, b)
    return s


def guide():
    out = []
    for name, rows in PATCHES.items():
        for no, why, a, b in rows:
            out.append(f'**{no}. `{name}`**　{why}\n\n```diff\n' + '\n'.join('-' + v for v in a.rstrip('\n').split('\n')) + '\n' + '\n'.join('+' + v for v in b.rstrip('\n').split('\n')) + '\n```\n')
    return '\n'.join(out)


@contextmanager
def serve(change=True):
    text = {('/' + k): patched(k).encode() for k in PATCHES} if change else {}

    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=str(TOP), **k)
        def log_message(self, *a): pass

        def do_GET(self):
            path = self.path.split('?')[0]; path = '/index.html' if path == '/' else path
            if path not in text:
                return super().do_GET()
            self.send_response(200); self.send_header('Content-Type', ('text/html' if path.endswith('html') else 'text/javascript') + '; charset=utf-8'); self.send_header('Content-Length', str(len(text[path]))); self.end_headers(); self.wfile.write(text[path])

    class S(http.server.ThreadingHTTPServer):
        request_queue_size = 256
    s = S(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
    try:
        yield f'http://127.0.0.1:{s.server_port}/'
    finally:
        s.shutdown()


SHOTS = [('court', 'fountain', ''), ('court', 'fountain', 'ak'), ('court', 'cpd', '-ig'), ('hill', 'pond', 'ak'), ('hill', 'windmill', 'vel'), ('town', 'forge', 'ig'), ('lounge', 'fireplace', 'ig'), ('hall', 'hooks', ''), ('village', 'bubble', ''), ('village', 'fluff', 'ak -ig'), ('ruin2', 'nest', ''), ('court', 'fin', 'ak -ig'), ('court', 'lion', 'ak -ig'),
         ('gorge', 'slab', 'ak -ig'), ('gorge', 'river', ''), ('gorge', 'river', '-ig'), ('gorge', 'river', 'ig'), ('gorge', 'river', '-ak'), ('gorge', 'river', 'sil sil'), ('gorge', 'bridge', 'gran'), ('gorge', 'bridge', 'sil sil'), ('gorge', 'bridge', 'ak -ig'), ('gorge', 'bridge', 'nil')]
PIX = r'''shots => shots.map(([room, id, w]) => { Lab.scene(room, { step: 'zz' }); if (w) Lab.apply(id, w); Lab.frames(12, .28); HV.fx.clear(); for (const e of HV.world.ents) if (e.id !== id && !['river', 'bridge', 'slab'].includes(e.id)) e.gone = 1; HV.stage.t = 40; Lab.draw(0); Lab.draw(0); const c = document.createElement('canvas'); c.width = 800; c.height = 450; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(Lab.view, 0, 0, 800, 450); const d = g.getImageData(0, 0, 800, 450).data; let s = ''; for (let i = 0; i < d.length; i += 4) s += String.fromCharCode(d[i], d[i + 1], d[i + 2]); return btoa(s); })'''


# 谷の背景だけを、丸めの出ない CPU 描画で描く。橋があるときと、消えたとき
LAND = r'''() => ['', 'nil'].map(w => { Lab.scene('gorge', { step: 'zz' }); HV.world.get('bridge').s.hid = w ? 1 : 0; const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const g = c.getContext('2d', { willReadFrequently: true }); HV.lands.paint(g, 'gorge', 'day', false); const d = g.getImageData(0, 0, 1600, 900).data; let s = ''; for (let y = 0; y < 900; y += 2) for (let x = 0; x < 1600; x += 2) { const i = (y * 1600 + x) * 4; s += String.fromCharCode(d[i], d[i + 1], d[i + 2]); } return btoa(s); })'''


def look(kind):
    """lab は原本と研究室の切り替え、now は旧描画、done は本編。枠取りは本編でそろえる。"""
    import base64
    with serve(False) as url, sync_playwright() as p, p.chromium.launch(channel='msedge') as b:
        page = b.new_page(viewport=dict(width=1500, height=1000)); err = []; page.on('pageerror', lambda e: err.append(str(e)[:300])); page.on('response', lambda r: r.status >= 400 and err.append(f'{r.status} {r.url}'))
        page.add_init_script('{let s=7;Math.random=()=>{s=Math.imul(s,1664525)+1013904223>>>0;return s/4294967296;}}')
        if kind != 'done':
            page.route(f'**/{KIT}*', lambda r: r.fulfill(body='', content_type='text/javascript'))
        page.add_init_script((ROOT / 'gallery/guard.js').read_text(encoding='utf-8')); page.goto(url + '?tool&view=1600x900&dpr=1', wait_until='load')
        page.wait_for_function('typeof HV!=="undefined"&&!!HV.story&&!!HV.stage.view')
        if kind == 'lab':
            for path in bundle.files() + [ROOT / 'gallery/swap.js']:
                page.add_script_tag(path=str(path))
        page.add_script_tag(path=str(ROOT / 'gallery/game.js'))
        page.wait_for_function('typeof Lab!=="undefined"')
        got = [base64.b64decode(v) for v in page.evaluate(PIX, SHOTS)]
        owns = page.evaluate("()=>{const bad=[];for(const [r,i] of [['court','fountain'],['court','cpd'],['hill','pond'],['hill','windmill'],['town','forge'],['lounge','fireplace'],['hall','hooks'],['village','fluff'],['village','bubble'],['ruin2','nest'],['gorge','slab']]){Lab.scene(r,{step:'zz'});if(!HV.objects.owns(HV.world.get(i)))bad.push(i)}return bad}")
        return got, owns, err, [base64.b64decode(v) for v in page.evaluate(LAND)]


def differ(a, b, skip=None):
    at = [(i // 3 % 800 * 2, i // 2400 * 2) for i in range(0, len(a), 3) if abs(a[i] - b[i]) > 3 or abs(a[i + 1] - b[i + 1]) > 3 or abs(a[i + 2] - b[i + 2]) > 3]
    at = [p for p in at if not (skip and skip(*p))]
    return (len(at), (min(x for x, _ in at), min(y for _, y in at), max(x for x, _ in at), max(y for _, y in at))) if at else (0, None)


def check():
    with ThreadPoolExecutor(3) as pool:
        lab, now, done = pool.map(look, ('lab', 'now', 'done'))
    ok = [('本編で、11種の描画・選択・着弾がすべて新しい素材へ切り替わる', not done[1] and len(now[1]) == 11, f'切り替わらない物 {done[1]}'), ('例外・読込失敗がない', not (lab[2] or now[2] or done[2]), [lab[2][:2], now[2][:2], done[2][:2]])]
    rows = [(f'{r} {i} [{w}]', differ(a, b, None if r == 'gorge' else (lambda x, y: y < 190))) for (r, i, w), a, b in zip(SHOTS, lab[0], done[0])]
    ok.append((f'本編の素材一式が、研究室の原本と同じ絵（{len(rows)}場面。谷は画面全体、ほかは従来どおり灯りが揺れる天井付近を除く）', all(n[0] < 12 for _, n in rows), [v for v in rows if v[1][0]]))
    head = lambda x, y: (540 < x < 800 or 1010 < x < 1290) and 310 < y < 625  # もとの背景に焼かれていた橋頭
    ok.append(('谷の背景は、橋頭のほかは同じ（手前のすみの草花に、描画の丸めによる点の差が0.1%未満）。橋が消えても1画素も動かない', differ(now[3][0], done[3][0], head)[0] < 360 and differ(done[3][0], done[3][1])[0] == 0, [differ(now[3][0], done[3][0], head), differ(done[3][0], done[3][1])]))
    return ok


if __name__ == '__main__':
    if '--guide' in sys.argv:
        print(guide())
    elif '--patch' in sys.argv:
        if KIT in (TOP / 'index.html').read_text(encoding='utf-8'):
            sys.exit('本編はすでに統合済み。引数なしで実行して原本と比較する')
        to = Path(sys.argv[sys.argv.index('--patch') + 1]).resolve()
        if to == TOP.resolve() or not (to / 'js' / 'stage.js').exists():
            sys.exit('本編そのものには書きこまない。写した本編の場所を渡す')
        for name in PATCHES:
            text = patched(name); (to / name).write_text(text, encoding='utf-8', newline='\n')
        print('書きこんだ：', to, list(PATCHES))
    else:
        good = True
        for name, v, note in check():
            good &= bool(v); print('○' if v else '×', name, note, flush=True)
        sys.exit(0 if good else 1)
