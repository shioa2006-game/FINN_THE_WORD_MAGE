"""研究室専用の一時ブラウザーとループバック配信。"""
from contextlib import contextmanager
from pathlib import Path
import functools
import http.server
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
TMP = ROOT.parents[1]/'tmp'/'selection321'
GPU = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']


class Local(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, *args):
        pass

    def handle(self):
        try:
            super().handle()
        except ConnectionResetError:
            # Edge 終了時に待機中の keep-alive 接続も切れる。転送失敗は requestfailed で確認。
            self.close_connection=True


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



def open_lab(browser,url,wh=(1280,800),**kw):
    page=browser.new_page(viewport=dict(width=wh[0],height=wh[1]),**kw)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack or str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    page.on('requestfailed',lambda r:errors.append(r.url))
    page.goto(url,timeout=60000)
    assert not errors,errors
    page.evaluate('lab.ready')
    assert not errors,errors
    return page,errors


from urllib.parse import urljoin
from base64 import b64decode
from io import BytesIO
from PIL import Image

def art(page):
    return Image.open(BytesIO(b64decode(page.evaluate("document.querySelector('canvas#view').toDataURL().split(',')[1]")))).convert('RGB')

def open_room(b,home,old=False,**kw):
    return open_lab(b,(urljoin(home,'../background-interior-phase3-2/') if old else home)+'?play=0&width=1600',**kw)

def snap(p,room,mode,t=0,spells='',target=None,**kw):
    opts=dict(room=room,mode=mode,play=False,t=t,**kw)
    if target:opts.update(selected=[target])
    if spells:
        opts.update(fx=dict(history=[dict(at=i*3,ids=[target],spell=v) for i,v in enumerate(spells.split())]))
    p.evaluate("o=>lab.apply(o)",opts)
    return art(p)

def preview(im,key,w=960):
    TMP.mkdir(parents=True,exist_ok=True)
    im.thumbnail((w,1000))
    im.save(TMP/(key+'.jpg'),quality=94)
