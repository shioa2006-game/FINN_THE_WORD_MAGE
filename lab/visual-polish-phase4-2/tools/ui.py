"""比較画面そのものの検査。実際のマウス・タッチ入力（模擬の機器）で動かす。
  python -B tools/ui.py [撮影先]"""
import sys
from concurrent.futures import ThreadPoolExecutor

from lab import ROOT, sync_playwright

SIZES = {'PC 1440×900': (1440, 900, 1, False), 'スマートフォン縦 390×844': (390, 844, 3, True), 'スマートフォン横 844×390': (844, 390, 3, True)}


def run(name, shot=None):
    w, h, dpr, touch = SIZES[name]; err = []; bad = []
    with sync_playwright() as p, p.chromium.launch(channel='msedge') as b:
        page = b.new_page(viewport=dict(width=w, height=h), device_scale_factor=dpr, has_touch=touch, is_mobile=touch); page.on('pageerror', lambda e: err.append(str(e)[:200])); page.on('requestfailed', lambda r: err.append(r.url))
        page.goto((ROOT / 'index.html').as_uri()); page.wait_for_function('window.LabView'); press = (lambda q: page.tap(q)) if touch else (lambda q: page.click(q)); page.wait_for_timeout(500)
        if shot:
            page.screenshot(path=f'{shot}/ui-{w}.png')
        for i in range(page.locator('#who button').count()):
            press(f'#who button >> nth={i}'); page.wait_for_timeout(60); n = page.locator('#state button').count(); press(f'#state button >> nth={n - 1}'); page.wait_for_timeout(120)
        press('#who button >> nth=0'); press('#state button >> nth=2'); page.wait_for_timeout(2600)
        if page.evaluate("HV.world.get('fountain').s.ice") != 1:
            bad.append('演出つきの魔法が最後までかからない')
        for q in ('[data-mode=pair]', '[data-mode=new]', '[data-mode=old]', '[data-near="0"]', '[data-near="1"]', '[data-all]', '[data-night]', '[data-night]', '[data-slow]', '[data-slow]', '[data-calm]', '[data-calm]', '[data-run]', '[data-run]', '[data-mode=new]'):
            press(q); page.wait_for_timeout(50)
        box = page.locator('figure[data-m=new] canvas').bounding_box(); page.locator('figure[data-m=new] canvas').scroll_into_view_if_needed(); box = page.locator('figure[data-m=new] canvas').bounding_box(); x, y = box['x'] + box['width'] * .5, box['y'] + box['height'] * .72
        page.touchscreen.tap(x, y) if touch else page.mouse.click(x, y); page.wait_for_timeout(150); said = page.inner_text('#say')
        if '噴水' not in said:
            bad.append('絵の中を押しても噴水が選ばれない：' + said)
        wide = page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
        if wide > 0:
            bad.append(f'横にはみ出す {wide}px')
        store = page.evaluate('Object.keys(localStorage).length'); err += page.evaluate('LabGuard.errors')
        if store:
            bad.append('保存がある')
        return name, bad, err


if __name__ == '__main__':
    ok = True; shot = sys.argv[1] if len(sys.argv) > 1 else None
    with ThreadPoolExecutor(3) as pool:
        for name, bad, err in pool.map(lambda n: run(n, shot), SIZES):
            ok &= not bad and not err; print('○' if not bad and not err else '×', '比較画面を', name, 'で操作できる', bad, err[:3])
    sys.exit(0 if ok else 1)
