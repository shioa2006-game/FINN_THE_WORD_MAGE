"""中景の描画コードだけを実行し、透過WebPを再生成する。--preview は作業用のプレビューのみ。"""
from base64 import b64decode
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from sys import argv
from PIL import Image
from playwright.sync_api import sync_playwright
from bench import serve, ROOT, GPU

def fingerprint():
    digest = sha256()
    for name in ['academy.js', 'garden.js', '../../js/pen.js', 'layers.js']:
        digest.update((ROOT/name).read_bytes().replace(b'\r\n', b'\n'))
    return digest.hexdigest()

def main():
    preview = '--preview' in argv
    with serve() as url, sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge', args=GPU)
        page = browser.new_page()
        page.on('pageerror', lambda error: print(str(error)))
        page.goto(url+'?mode=B&play=0')
        if preview:
            script = """async ()=> {
              const c=document.createElement('canvas');c.width=1600;c.height=900;
              for(const n of ['back','mid','front']){
                const p=await Layers.generate(1600,n);
                console.log(n,p.cpu);
                c.getContext('2d').drawImage(p.cv,0,0);
              }
              return c.toDataURL()
            }"""
        else:
            script = "async ()=> (await Layers.generate(2560,'mid')).cv.toDataURL()"
        page.on('console',lambda msg: print(msg.text[:180]) if msg.type=='log' else None)
        data = b64decode(page.evaluate(script).split(',')[1])
        browser.close()
    if preview:
        out = ROOT.parents[1]/'tmp'/'garden.png'
        out.parent.mkdir(exist_ok=True)
        out.write_bytes(data)
    else:
        out = ROOT/'academy.webp'
        im = Image.open(BytesIO(data))
        assert im.size==(2560,1440) and im.mode=='RGBA' and im.getpixel((800,30))[-1]==0
        im.save(out, 'WEBP', lossless=True, method=5, exact=True)
        assert im.tobytes()==Image.open(out).convert('RGBA').tobytes()
        (ROOT/'docs/mid.sha256').write_text(fingerprint()+'\n'+sha256(out.read_bytes()).hexdigest()+'\n',encoding='ascii',newline='\n')
    print(out.name, out.stat().st_size)

if __name__ == '__main__':
    main()
