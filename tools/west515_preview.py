"""第二章の長編と西口のローカル試写。python -B tools/west515_preview.py → http://127.0.0.1:8153/review/
通常の / には手を加えない。試写だけ、起動前にブラウザの記録を遮断し、指定場面から本編を始める。
"""
import argparse
from functools import partial
from io import BytesIO
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SCENES = {
    'autumn': ('④ 秋から初雪へ', '第二章の章題から、談話室の霜の窓まで'),
    'founders': ('⑥ 七人の魔法使いと、最初の冬', '塔の主との会話から、オーケに返事をするところまで'),
    'autumn-missing': ('④ 取得できないとき', '代わりの季節のつなぎ、章題と最初の会話'),
    'founders-missing': ('⑥ 取得できないとき', '回想の五行を通常の会話で読む'),
    'e1b': ('冬至前日の下見', 'オーレの案内から、二通の手紙まで'),
    'j1b': ('五層のよろい戸', '戦闘後の紙から、吹雪の街道と二台のそりへ'),
    'j2': ('西口で魔法を試す', '第一章の全15語とミラ。四つとも光らせると上映'),
    'road': ('四つの矢印が点灯', '台詞から長編⑤、再会、市へ'),
    'fallback': ('上映できないとき', '点灯後、舞台で二台が順に到着'),
    'family': ('降車と再会', '停車した父の声から、両家の再会へ'),
    'j3': ('冬至の市へ', '家族に魔法を見せて、パンの半分こまで'),
    'day': ('西口の昼', '冬至の昼に寄り道'),
    'night': ('西口の夜', '市を出てから塔へ向かう前'),
    'thaw': ('雪どけの昼', '談話室の暖炉で休んだあと'),
    'thaw-night': ('雪どけの夜', '学院に戻った晩'),
    'map': ('地図', 'ミルデ村と西口、ソルベリの位置を確認'),
}
SHORTS = [
    ('052', '2-e1b-letters', '二通の手紙'),
    ('055', '2-j1b-blizzard', '吹雪の街道'),
    ('056', '2-j2-arrow', '氷の矢印'),
    ('058', '2-j2-cart', '赤い幌そり'),
    ('059', '2-j2-sleigh', '紺のそり'),
    ('060', '2-j2-family', '両親の降車'),
    ('061', '2-j2-cheek', '頬の雪'),
    ('062', '2-j2-maren', 'マーレンの再会'),
    ('063', '2-j3-share', 'パンの半分こ'),
]


def menu():
    scenes = ''.join(f'<a href="/review/{key}"><b>{title}</b><small>{detail}</small></a>'
                     for key, (title, detail) in SCENES.items())
    shorts = ''.join(f'<a href="/lab/cinematics/shorts.html?id={key}&amp;play=1">{number}　{label}</a>'
                     for number, key, label in SHORTS)
    return f"""<!doctype html><html lang="ja"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>第二章の試写｜言葉の魔法使いフィン</title>
<link rel="icon" href="/lab/cinematics/studio/crest.svg">
<style>
body{{margin:clamp(16px,4vw,50px) auto;padding:0 18px;max-width:1000px;background:#101b32;color:#e7eef9;font:16px/1.65 system-ui}}
h1,h2{{color:#ffe2a0;font-family:serif;margin:1.3em 0 .4em}}h2{{font-size:1.25em}}
nav{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(275px,100%),1fr));gap:10px}}
a{{background:#192944;color:inherit;border:1px solid #445976;border-radius:10px;padding:.8em 1em;text-decoration:none}}
a:hover,a:focus-visible{{background:#233d60;border-color:#ffd17b}}small{{display:block;color:#c3d3eb}}
</style>
<h1>第二章の試写</h1>
<p>各場面は専用の仮記録で始まります。試写中の進行や設定は保存されません。<br>
再読み込みで場面の初めに戻ります。一覧にはブラウザの「戻る」で戻れます。</p>
<nav>{scenes}</nav>
<h2>ムービー制作室</h2>
<nav><a href="/lab/cinematics/?movie=autumn">④　秋から初雪へ</a>
<a href="/lab/cinematics/?movie=founders">⑥　七人の魔法使いと、最初の冬</a>
<a href="/lab/cinematics/?movie=road&amp;view=1&amp;play=1">⑤　灯りが、道になる夜</a>
<a href="/lab/cinematics/?movie=road">長編⑤のカットを選ぶ</a>
<a href="/lab/cinematics/shorts.html">ショート一覧</a>{shorts}</nav></html>"""


# 試写ページの中だけで記録の入出力を切る。通常ページと同じポートでも設定を含めて隔離する。
BOOT = """<base href="/">
<script>
'use strict';
const blank = Object.freeze({getItem:()=>null,setItem(){},removeItem(){},clear(){},length:0});
for(const key of ['localStorage','sessionStorage']) Object.defineProperty(window,key,{value:blank});
window.HV={noSave:true};
addEventListener('DOMContentLoaded',async()=>{
  const key=location.pathname.split('/').at(-1), H=HV, C=Ch2;
  const film=key.split('-')[0];
  const step = ({autumn:'w1',founders:'j7'})[film] || ({road:'j2',fallback:'j2',family:'j2',day:'j1b',night:'j3b',
    thaw:'x1','thaw-night':'x1',map:'x1'})[key] || key;
  const place = ({w1:'lounge',j7:'tw7'})[step] || ({j1b:'tw5',j3:'town'})[key] || 'west';
  const s=H.chapters.get(2).carry(H.newState());
  if(step!=='w1')Object.assign(s,{step,place,phase:C.part(step).ph,exp:2050,words:H.WORD_ORDER.slice(),tags:C.TAGS.slice()});
  if(step!=='w1')Object.assign(s.f,{doorOpen:1,towermap:1,lanternScene:1,tagbook:1,inkMira:1,vitaOpen:1,
    village_lit:1,stars:[{light:1,fly:0},{light:0,fly:1},{light:1,fly:1}]});
  if(!['e1b','j3','w1','j7'].includes(step))s.f['in_'+step]=1;
  if(step==='j7'){s.f.tower_tw7=1;s.f.tower_tw6=1;s.bag.push('kage');}
  if(key.endsWith('-missing'))H.movie.prepare=async()=>null;
  if(key==='j1b')s.f.f_yubikiri=1;
  if(key==='thaw'||key==='map')s.f.thawDay=1;
  if(C.order(step)>C.order('j2')||key==='family')s.f.passed1=s.f.passed2=1;
  if(['road','fallback','family'].includes(key)){
    s.ents.west=Object.fromEntries(C.ARROWS.map(id=>[id,{s:{light:1}}]));
    // 代替の試写では読込結果だけを欠落させ、到着の判定・上映は本編のまま通す。
    if(key==='fallback')H.movie.prepare=async()=>null;
    if(key==='road')H.movie.prepare('road');
    if(key==='family'){
      // 直前の父の声を会話で出し、ここから先の合図と場面送りは本編に任せる。
      const p=C.part(step),lines=C.lines(p.outro),i=lines.indexOf('@cue family');
      if(i<1)throw Error('降車の合図を確認してください');
      p.outro=lines.slice(i-1).join('\\n');
    }
  }
  if(step==='w1'||step==='j7'){
    // 自動再生を許さないブラウザでも、初めの一音から確認する。
    const start=document.createElement('button');
    start.id='screening';
    start.style.cssText='position:fixed;inset:0;z-index:1000;background:#101b32;color:#ffe2a0;font:24px serif';
    start.textContent='▶　'+document.title.split('｜')[0];
    document.body.append(start);start.focus();
    await new Promise(resolve=>{start.onclick=()=>{H.audio.start();start.remove();resolve();};});
  }
  addEventListener('pointerdown',H.audio.start,{once:true,capture:true});
  addEventListener('keydown',H.audio.start,{once:true,capture:true});
  await H.begin(s);
  if(key==='map')await H.winterMagic.map();
});
</script>"""


class Preview(SimpleHTTPRequestHandler):
    # 同じ接続で原画と台本を読む。場面を開き直すたびに多数の短い接続を作らない。
    protocol_version = 'HTTP/1.1'

    def log_request(self, code='-', size='-'):
        if code not in (200, 304):
            super().log_request(code, size)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_head(self):
        path = urlsplit(self.path).path
        if path in ('/review', '/review/'):
            html = menu()
        elif path.startswith('/review/') and path[8:] in SCENES:
            title = SCENES[path[8:]][0]
            html = (ROOT / 'index.html').read_text(encoding='utf8')
            html = html.replace('<title>', BOOT + '<title>試写・' + title + '｜', 1)
        else:
            return self.static_file()
        body = html.encode('utf8')
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        return BytesIO(body)

    def static_file(self):
        # .git や一時出力、検証用入力のディレクトリを配信しない。
        file = Path(self.translate_path(self.path)).resolve()
        if file.is_dir():
            file = (file / 'index.html').resolve()
        if not file.is_relative_to(ROOT):
            return self.send_error(404)
        parts = file.relative_to(ROOT).parts
        if (parts[0] not in {'index.html', 'css', 'js', 'lab'} or not file.is_file()
                or any(part.startswith('.') for part in parts)):
            return self.send_error(404)
        return super().send_head()


class Server(ThreadingHTTPServer):
    request_queue_size = 128


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8153)
    args = parser.parse_args()
    with Server(('127.0.0.1', args.port), partial(Preview, directory=ROOT)) as server:
        print(f'http://127.0.0.1:{args.port}/review/', flush=True)
        server.serve_forever()
