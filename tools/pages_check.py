"""本編と公開研究室の初期描画・通信を一面ずつ調べる。画像やプレイ記録は残さない。

python -B tools/pages_check.py --list
python -B tools/pages_check.py
python -B tools/pages_check.py --public
python -B tools/pages_check.py --only main magic-polish-phase4-3
"""
from argparse import ArgumentParser
from contextlib import contextmanager, nullcontext
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from mimetypes import guess_type
import os
from pathlib import Path
import re
from shutil import copyfileobj
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PREFIX = '/FINN_THE_WORD_MAGE/'
PUBLIC = 'https://shioa2006-game.github.io' + PREFIX
EXCLUDE = 'lab/battle-balance-phase4-5/'


def inventory():
    # 並行制作中の戦闘調整室、Git 管理外の一時ファイル、別 worktree は配信しない。
    raw = subprocess.check_output(['git', 'ls-files', '-z', '--', 'index.html', 'css/', 'js/',
                                   'lab/', ':!' + EXCLUDE + '**'], cwd=ROOT)
    files = set(raw.decode('utf-8').split('\0')) - {''}
    pages = {'main': ''}
    for entry in sorted(files):
        if re.fullmatch(r'lab/[^/]+/index\.html', entry):
            pages[entry.split('/')[1]] = entry.removesuffix('index.html')
    return files, pages


@contextmanager
def serve(files):
    class Server(ThreadingHTTPServer):
        # 多数の script を同時に読む研究室で、OS が接続待ちを拒否しないようにする。
        request_queue_size = 128

    class Handler(BaseHTTPRequestHandler):
        protocol_version = 'HTTP/1.1'

        def log_message(self, *_):
            pass

        def do_GET(self):
            path = unquote(urlsplit(self.path).path)
            if path.endswith('/'):
                path += 'index.html'
            name = path.removeprefix(PREFIX)
            if not path.startswith(PREFIX) or name not in files:
                return self.send_error(404)
            f = (ROOT / name).resolve()
            if not f.is_relative_to(ROOT) or not f.is_file():
                return self.send_error(404)
            with f.open('rb') as src:
                self.send_response(200)
                self.send_header('Content-Type', guess_type(name)[0] or 'application/octet-stream')
                self.send_header('Content-Length', str(f.stat().st_size))
                self.end_headers()
                copyfileobj(src, self.wfile)

    with Server(('127.0.0.1', 0), Handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}{PREFIX}'
        finally:
            server.shutdown()
            thread.join()


# 原寸画像を転送せず、小さな画布に写した際に単色のままでないことを確認。
# 魔法研究室の左右の iframe は両方とも描画されるまで待つ。
PAINTED = """() => {
    const frames = [...document.querySelectorAll('iframe')];
    const docs = frames.length ? frames.map(f => f.contentDocument) : [document];
    const small = document.createElement('canvas');
    small.width = 48; small.height = 32;
    const c = small.getContext('2d', {willReadFrequently:true});
    return docs.every(doc => doc && [...doc.querySelectorAll('canvas')].some(cv => {
        if (cv.clientWidth < 96 || cv.clientHeight < 64 || !cv.width || !cv.height ||
            getComputedStyle(cv).visibility === 'hidden') return false;
        c.clearRect(0, 0, 48, 32);
        c.drawImage(cv, 0, 0, 48, 32);
        return new Set(new Uint32Array(c.getImageData(0,0,48,32).data.buffer)).size >= 8;
    }));
}"""


def inspect(context, url, main):
    page = context.new_page()
    errors, statuses = [], []

    def response(r):
        statuses.append(r.status)
        if r.status >= 400:
            errors.append(f'HTTP {r.status} {r.url}')

    page.on('response', response)
    page.on('requestfailed', lambda r: errors.append(f'通信 {r.failure} {r.url}'))
    page.on('pageerror', lambda e: errors.append(f'JS {e}'))
    page.on('console', lambda m: errors.append(
        f"console {m.text} {m.location.get('url', '')}") if m.type == 'error' else None)
    try:
        res = page.goto(url, timeout=60000)
        if not res or not res.ok:
            errors.append('入口を取得できません')
        else:
            if main:
                page.wait_for_selector('[data-g=new]', timeout=20000)
            page.wait_for_function(PAINTED, timeout=20000)
            page.wait_for_load_state('networkidle', timeout=20000)
            for frame in page.frames:
                errors.extend(frame.evaluate('() => window.LabGuard?.errors || []'))
    except Exception as e:
        errors.append(str(e))
    finally:
        page.close()
    return len(statuses), statuses.count(404), errors


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--list', action='store_true', help='名前と公開相対パスを列挙する')
    parser.add_argument('--public', action='store_true', help='GitHub Pages で確認する')
    files, pages = inventory()
    parser.add_argument('--only', nargs='+', choices=pages, help='指定した入口に絞る')
    args = parser.parse_args()
    keys = args.only or pages
    if args.list:
        for key in keys:
            print(key, pages[key] or './')
        return

    from playwright.sync_api import sync_playwright
    count = missing = failed = 0
    # Playwright のドライバを起動する前に、一時プロファイルの置き先を分離する。
    with TemporaryDirectory(prefix='finn-pages-') as temp:
        os.environ.update(TMP=temp, TEMP=temp, TMPDIR=temp)
        host = nullcontext(PUBLIC) if args.public else serve(files)
        with host as base, sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
            print('Edge', browser.version, base, flush=True)
            with browser.new_context(viewport={'width': 1366, 'height': 768}) as context:
                if not args.public:
                    context.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
                for key in keys:
                    total, n404, errors = inspect(context, base + pages[key], key == 'main')
                    count += total
                    missing += n404
                    failed += bool(errors)
                    print('NG' if errors else 'OK', key, '応答', total, flush=True)
                    for error in errors:
                        print('  ', error, flush=True)
    print('起動', len(keys), '応答', count, '404', missing, '要確認', failed)
    if failed:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
