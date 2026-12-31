"""制作室を開いて、画面を撮る。  python -B tools/room.py 出力フォルダー ハッシュ … [--w 幅] [--url 公開先]"""
import sys
from contextlib import nullcontext
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).parent)); from serve import local, ARGS
sys.stdout.reconfigure(encoding='utf-8'); a = sys.argv[1:]; w = 1440; url = None
if '--w' in a: i = a.index('--w'); w = int(a[i + 1]); del a[i:i + 2]
if '--url' in a: i = a.index('--url'); url = a[i + 1]; del a[i:i + 2]
out = Path(a.pop(0)); out.mkdir(parents=True, exist_ok=True)
with (nullcontext(url) if url else local()) as base, sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', args=ARGS); pg = b.new_page(viewport={'width': w, 'height': 960}); err = []
    pg.on('pageerror', lambda e: err.append(str(e)[:700])); pg.on('console', lambda m: err.append(m.text[:300]) if m.type in ('error', 'warning') else None); pg.on('response', lambda r: err.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    for h in a or ['things']:
        pg.goto(base + 'index.html#' + h); pg.wait_for_function('() => window.Studio && Studio.read'); pg.wait_for_timeout(900)
        if h.startswith('scenes'): pg.wait_for_function('() => Studio.scene.ready', timeout=60000); pg.wait_for_timeout(300)
        pg.screenshot(path=str(out / (h.replace('/', '_') + f'_{w}.png')))
    b.close(); print('\n'.join(dict.fromkeys(err)) or 'エラーなし')
