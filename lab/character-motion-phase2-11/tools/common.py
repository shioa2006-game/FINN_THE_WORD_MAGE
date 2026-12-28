"""研究室専用の一時ブラウザーとループバック配信。"""
from contextlib import contextmanager
from pathlib import Path
import functools
import http.server
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
TMP = ROOT.parents[1]/'tmp'/'motion211'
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

if __name__=='__main__':
    TMP.mkdir(parents=True,exist_ok=True)
    with serve() as home,sync_playwright() as pw,launch(pw) as b:
        p,errors=open_lab(b,home+'?play=0')
        ev=p.evaluate
        print(ev('[Troupe.ids.map(id=>[id,Motion.actions[id].length,Troupe.faces(id).length]),lab.models.map(m=>m.o.id)]'))
        for k,t in dict(A=17.8,B=10.65,C=7.36,D=6.85,E=5.32,all=3.29,magic=2.45).items():
            ev("([mode,t])=>lab.show({mode,t,action:'special',state:'float'})",[k,t])
            assert not errors,errors
            p.locator('#stage').screenshot(path=TMP/(k+'.png'))
            if k in 'AD':p.screenshot(path=TMP/(k+'-screen.jpg'),quality=90,full_page=True)
        print('OK')
