"""研究室のページを Microsoft Edge（GPU つきの実機ブラウザー）で開く共通の口。ほかの道具から読む。"""
import base64
import sys
from contextlib import contextmanager
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.dont_write_bytecode = True
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')


@contextmanager
def lab(view='1600x900', dpr=2, size=(1500, 1000), touch=False, query='', plain=False, seeded=False):
    """研究室を開いて (page, errors) を渡す。errors には例外と読込失敗がたまる。plain … 制作物（art/・swap.js・view.js）を読まず、本編だけで動かす
    seeded … Math.random を毎回同じ並びにする。まばたきなど、本編の気まぐれな動きを2つの画面でそろえるため"""
    errors = []
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        page = browser.new_page(viewport=dict(width=size[0], height=size[1]), device_scale_factor=1, has_touch=touch)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('requestfailed', lambda r: errors.append('読込失敗 ' + r.url))
        if seeded:
            page.add_init_script('{let s=7;window.LabSeed=()=>{s=7};Math.random=()=>{s=Math.imul(s,1664525)+1013904223>>>0;return s/4294967296;}}')
        if plain:
            page.route('**/visual-polish-phase4-2/art/*.js', lambda r: r.fulfill(body='', content_type='text/javascript'))
            page.route('**/gallery/view.js*', lambda r: r.fulfill(body='', content_type='text/javascript'))
            page.route('**/gallery/swap.js*', lambda r: r.fulfill(body='', content_type='text/javascript'))
        page.goto((ROOT / 'index.html').as_uri() + f'?tool&view={view}&dpr={dpr}{query}')
        page.wait_for_function('window.LabReady||typeof Lab!=="undefined"')
        page.evaluate('()=>{window.LabTool=1}')
        yield page, errors


def save(url, path):
    Path(path).write_bytes(base64.b64decode(url.split(',', 1)[1]))
