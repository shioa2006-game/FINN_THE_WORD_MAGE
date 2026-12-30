"""完成画を本編と同じ再生部で描き、ブラウザのCanvasからWebPで記録する。"""
from pathlib import Path
import argparse
import base64
import re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = (ROOT/'index.html').as_uri()


def save(page, file, width=1600, quality=.92):
    data = page.evaluate("""([w,q])=>{
      const src=document.querySelector('#picture'), out=document.createElement('canvas');
      out.width=w;out.height=w*9/16;
      out.getContext('2d').drawImage(src,0,0,w,out.height);
      return out.toDataURL('image/webp',q).split(',')[1]
    }""",[width,quality])
    file.write_bytes(base64.b64decode(data))


def capture(page, dest, doc=False, movie='home'):
    if not re.fullmatch('[a-z0-9_-]+', movie):
        raise ValueError('演目IDには小文字英数字と - _ が使えます')
    dest.mkdir(parents=True, exist_ok=True)
    page.goto(URL+'?movie='+movie+'&text=0')
    page.wait_for_function('window.studio?.ready')
    if page.evaluate('studio.entry.id') != movie:
        raise ValueError('未登録の演目 '+movie)
    for i,t in enumerate(page.evaluate('studio.player.film.cuts.map(c=>c.poster+c.start)')):
        page.evaluate('t=>studio.player.seek(t)',t)
        target=dest/f'{movie}-{i+1:02}.webp'
        save(page,target,quality=.89)
        print(target.name, target.stat().st_size)
        if not doc:
            page.evaluate("studio.player.set('text',true)")
            save(page,dest/f'view-{i+1}.webp',960)
            page.evaluate("studio.player.set('text',false)")
    if not doc and movie=='home':
        for j,t in enumerate([27.4,45.8]):
            page.evaluate('t=>studio.player.seek(t)',t)
            save(page,dest/f'late-{j}.webp',960)


def compare(page,dest):
    # 正面原画は本編から持ち出さず、同じ描画関数を比較用Canvasに呼ぶ。
    page.add_script_tag(path=ROOT.parent/'character-art-phase2/fin.js')
    data=page.evaluate("""()=>{
      const o=document.createElement('canvas');o.width=1230;o.height=655;
      const c=o.getContext('2d');
      c.fillStyle='#24274a';c.fillRect(0,0,o.width,o.height);
      ['fin','lotta','nils'].forEach((n,i)=>{
        const b=Uniform.bodies[i];
        c.save();c.translate(416*i+194,b.eye===224?178:154);c.scale(.91,.91);c.translate(-b.x,-b.eye);
        Uniform[n](c,{mood:'normal',look:0,turn:0,blink:0,t:1,lod:2,sway:0});c.restore();
      });
      studio.player.set('text',false);
      [24,38.2].forEach((t,i)=>{
        studio.player.seek(t);c.drawImage(document.querySelector('#picture'),615*i,309,614,346);
      });
      return o.toDataURL('image/webp',.88).split(',')[1];
    }""")
    (dest/'faces.webp').write_bytes(base64.b64decode(data))
    page.evaluate('studio.player.seek(45.8)')
    save(page,dest/'afterglow.webp',960,.89)


if __name__=='__main__':
    arg=argparse.ArgumentParser(description=__doc__)
    arg.add_argument('out',type=Path)
    arg.add_argument('--movie',default='home',help='登録した演目のID')
    arg.add_argument('--doc',action='store_true',help='完成画だけ出力')
    arg.add_argument('--faces',action='store_true',help='人物原画の比較表も保存')
    args=arg.parse_args()
    if args.faces and args.movie!='home':arg.error('--faces は home 専用です')
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as b:
        p=b.new_page(viewport={'width':1366,'height':768})
        p.on('pageerror', lambda e:print(e.stack))
        p.set_default_timeout(8000)
        capture(p,args.out,args.doc,args.movie)
        if args.faces:compare(p,args.out)
