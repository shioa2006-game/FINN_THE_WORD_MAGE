"""画室の検査専用に、ループバック配信と一時プロファイルを準備する。"""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import threading
import uuid

from playwright.sync_api import sync_playwright

ROOM = Path(__file__).resolve().parents[1]
ROOT = ROOM.parents[1]
FOLDER = ROOM.relative_to(ROOT).as_posix()


class Handler(SimpleHTTPRequestHandler):
    # 多数の原画ファイルを同じ接続で配信する。
    protocol_version = 'HTTP/1.1'

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    request_queue_size = 128


@contextmanager
def local():
    with Server(('127.0.0.1', 0), partial(Handler, directory=str(ROOT))) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/{FOLDER}/'
        finally:
            server.shutdown()
            thread.join()


@contextmanager
def session():
    tmp = ROOT / 'tmp/phase5-3-a2'
    dest = Path(os.environ.get('TMPDIR', '.')).resolve()
    if tmp != dest.parent:
        dest = tmp / ('studio-' + uuid.uuid4().hex[:10])
    dest.mkdir(exist_ok=True, parents=True)
    os.environ.update(TEMP=str(dest), TMP=str(dest), TMPDIR=str(dest))
    print(dest, flush=True)
    with local() as url, sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=['--disable-gpu'])
        try:
            yield b, url, dest
        finally:
            b.close()


def watch(page):
    errors = []
    page.add_init_script("""Object.defineProperty(window, 'localStorage', {get(){
        console.error('localStorage に接触');throw Error('localStorage');
    }});""")
    page.on('pageerror', lambda e: errors.append(e.stack[:500]))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: errors.append((r.url, r.failure)))
    page.on('response', lambda r: errors.append((r.url, r.status)) if r.status >= 400 else None)
    return errors
