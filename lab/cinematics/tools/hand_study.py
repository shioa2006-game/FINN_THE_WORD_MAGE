"""制作室の手元3作品をローカル比較用に書き出す。出力には現行の連番と研究用コードだけを使用。
見本を指定したときは比較欄用の別ファイルとしてそのまま複製する。出力先にはリポジトリ外のQAフォルダーを指定する。
"""
import argparse
import base64
import json
from pathlib import Path
import shutil

from playwright.sync_api import sync_playwright
from shorts import ROOT, page_scripts, serve

LAB = ROOT / 'lab/cinematics'
IDS = {'043': '2-o4-hammer', '087': '2-x1b-write', '090': '2-x2-white'}
OPEN = """async id=>{
  const j=Projector;
  j.mode='art';
  await j.open(Shorts.get(id));
  return Math.round(j.entry.dur*60);
}"""
# 比較用の連番は制作室の単独表示に合わせる。先頭・終端も記録する。
TAKE = """async ([first,last])=>{
  const frames=[];
  for(let i=first;i<=last;i++){
    if(i)await Projector.tick();
    frames.push(Projector.still(1280).toDataURL('image/webp',.96).split(',')[1]);
  }
  if(Clock.errors.length)throw Error(Clock.errors.join());
  return frames;
}"""


def capture(out):
    server, url = serve()
    try:
        with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
            page = browser.new_page(viewport={'width':1600, 'height':900})
            errors = []
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
            page.goto(url+'lab/cinematics/shorts/stage.html')
            for name in page_scripts():
                page.add_script_tag(url='/lab/cinematics/'+name)
            page.evaluate('Projector.boot()')
            page.evaluate('HV.winter.art.hands=null')  # 比較欄は採用前の原画
            timings = {}
            for key, entry in IDS.items():
                frames = out/'current'/key
                frames.mkdir(parents=True,exist_ok=True)
                end = page.evaluate(OPEN, entry)
                timings[key] = end
                for first in range(0,end+1,12):
                    shots = page.evaluate(TAKE, [first, min(first+11,end)])
                    for i, data in enumerate(shots,first):
                        (frames/f'{i}.webp').write_bytes(base64.b64decode(data))
                assert not errors,errors
                print('現行版',entry,end+1,'枚',flush=True)
            (out/'current'/'last.json').write_text(json.dumps(timings),encoding='utf8')
    finally:
        server.shutdown()


def package(out, sheets):
    paths = ['studio/crest.svg', 'studio/parts.js','shorts/index.js','shorts/ch02.js']
    paths += ['study/'+f for f in ('palette.js','lettering.js','writing.js','hammer.js','card.js','compare.js','compare.css')]
    for path in paths:
        dest = out/path
        dest.parent.mkdir(exist_ok=True,parents=True)
        shutil.copy2(LAB/path,dest)
    timings = json.loads((out/'current'/'last.json').read_text(encoding='utf8'))
    for key in IDS:
        for i in range(timings[key]+1):
            if not (out/'current'/key/f'{i}.webp').is_file():
                raise FileNotFoundError(f'現行版 {key} {i} を先に収録してください')
    local = {}
    if sheets:
        (out/'samples').mkdir(exist_ok=True)
        for key, source in zip(IDS,sheets):
            local[key] = 'samples/'+key+'.png'
            shutil.copy2(source,out/local[key])
    html = (LAB/'study.html').read_text(encoding='utf-8')
    html = html.replace('<body>',"<body data-frames='current' data-samples='"+json.dumps(local)+"'>")
    (out/'index.html').write_text(html,encoding='utf-8')
    print('比較ページ',out/'index.html')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path)
    parser.add_argument('--samples',nargs=3,type=Path,metavar=('HAMMER','WRITING','CARD'))
    parser.add_argument('--mode',choices=['frames','page','all'],default='all')
    args=parser.parse_args()
    folder=args.output.resolve()
    if folder==ROOT or ROOT in folder.parents:
        parser.error('出力先をリポジトリの外にしてください')
    folder.mkdir(parents=True,exist_ok=True)
    if args.mode!='page':
        capture(folder)
    if args.mode!='frames':
        package(folder,args.samples)
