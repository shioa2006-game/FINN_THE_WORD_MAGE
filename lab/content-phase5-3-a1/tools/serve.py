"""検査用の配信。リポジトリ全体を、この端末の中だけに出す"""
import threading
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
ROOM = Path(__file__).resolve().parents[1]; ROOT = ROOM.parents[1]
ARGS = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']
class Handler(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
class Server(ThreadingHTTPServer): request_queue_size = 128
@contextmanager
def local():
    with Server(('127.0.0.1', 0), partial(Handler, directory=str(ROOT))) as s:
        threading.Thread(target=s.serve_forever, daemon=True).start()
        try: yield f'http://127.0.0.1:{s.server_port}/{ROOM.relative_to(ROOT).as_posix()}/'
        finally: s.shutdown()
