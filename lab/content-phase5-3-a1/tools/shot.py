"""作画の下見。種類と状態を一枚に並べて撮る。
  python -B tools/shot.py 出力.png [--k 倍率] [--night] 種類[:番号][@状態[@追加]] …
  例  python -B tools/shot.py out.png bell1@lv1 bell1@lv3+ice"""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOM = Path(__file__).resolve().parents[1]
ARGS = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']


def main():
    a = sys.argv[1:]; out = Path(a.pop(0)); k, night, cols, t = 1.6, False, 0, 1.3
    items = []
    while a:
        q = a.pop(0)
        if q == '--k': k = float(a.pop(0))
        elif q == '--night': night = True
        elif q == '--t': t = float(a.pop(0))
        elif q == '--w': cols = int(a.pop(0))
        else: items.append(q)
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=ARGS); page = b.new_page(viewport={'width': cols or 1600, 'height': 900}); err = []
        page.on('pageerror', lambda e: err.append(str(e)[:600])); page.on('console', lambda m: err.append(m.text[:400]) if m.type == 'error' else None)
        page.goto((ROOM / 'gallery' / 'sheet.html').as_uri()); page.wait_for_function('() => window.sheet', timeout=15000)
        size = page.evaluate('o => sheet(o)', dict(items=items, k=k, night=night, t=t, width=cols or 1600))
        page.set_viewport_size({'width': cols or 1600, 'height': min(4000, int(size) + 4)}); page.locator('canvas').screenshot(path=str(out)); b.close()
        print('\n'.join(err) or f'エラーなし {size}')


sys.stdout.reconfigure(encoding='utf-8'); main()
