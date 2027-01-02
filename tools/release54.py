"""統合版と配信先を照合する。通常の画面で読み込まれた本編と、中庭・広間の配信画像を検査する。"""
import argparse
import os
import sys
from pathlib import Path
from urllib.parse import urljoin, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'lab/visual-phase5-3-a2/tools'))
from room import local

args = argparse.ArgumentParser()
args.add_argument('--url', help='公開ルート（末尾に /）。省略時はローカル配信')
opts = args.parse_args()


def check(browser, url):
    out = Path(os.environ['TMPDIR'])
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    errors, responses = [], {}
    page.on('pageerror', lambda e: errors.append(e.message))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: errors.append((r.url, r.failure)))
    def record(r):
        if r.ok:
            responses[r.url]=r
        elif r.status != 304 or r.url not in responses:
            errors.append((r.url,r.status))
    page.on('response',record)
    page.set_default_timeout(60000)
    page.goto(url)
    page.locator('.ttl .version').wait_for()
    version = page.locator('meta[name=version]').get_attribute('content')
    title = page.locator('.ttl .version').text_content()
    print(browser.version, page.url, version, title, flush=True)
    assert version == '0.8.11' and title.endswith('v' + version)
    assert page.evaluate('HV.flow.ready() && Ch2.scenes.length===23 && Ch2.parts().length===46')
    assert page.evaluate("""() => {
      const cuts=HV.winter.art.hands?.cuts;
      return cuts && !cuts.hammer && !!HV.winter.art.hammerPose && ['cheek','share','sign','writeArm','bleach'].map(id=>cuts[id].key).join(',')==='061,063,067,087,090';
    }""")
    page.screenshot(path=out / 'title.jpg')
    paths = page.evaluate("""() => [...document.querySelectorAll('script[src],link[rel=stylesheet]')]
        .map(el=>el.getAttribute('src')||el.getAttribute('href'))""")
    for kind in ('day', 'night', 'lit'):
        await_path = 'lab/visual-phase5-3-a2/grounds/plates/court-' + kind + '.webp?roof=2'
        page.evaluate("k => WinterGrounds.prepare('court',k).then(c=>c.width)", kind)
        paths.append(await_path)
    page.evaluate("() => WinterGrounds.prepare('hall','day').then(c=>c.width)")
    paths.append('lab/visual-phase5-3-a2/grounds/plates/hall-day.webp?snow=1')
    # 照合先はリポジトリ直下に限定。公開先が返したファイル名から外部のパスを読まない。
    mismatched = []
    for path in ['', *paths]:
        key = urljoin(page.url, path)
        target = (ROOT / (urlsplit(path).path or 'index.html')).resolve()
        assert target.is_relative_to(ROOT) and target.suffix in {'.js', '.html', '.css', '.webp'}
        response = responses.get(key)
        if not response or response.body() != target.read_bytes():
            mismatched.append(path or 'index.html')
    assert not mismatched, mismatched
    print('HTML・スクリプト・スタイル・中庭3枚・広間の一致', len(paths) + 1, flush=True)
    # 新規コンテキストで開始。既存プロファイル、実際のプレイヤーの記録は使わない。
    page.evaluate('HV.auto=true;HV.autoPick=0;HV.speed=50')
    page.locator('[data-g=new]').click()
    page.wait_for_function("HV.S.step==='v1' && !HV.busy() && HV.world.place==='village'")
    assert page.evaluate('HV.flow.ready() && Ch2.scenes.length===23 && Ch2.parts().length===46')
    page.screenshot(path=out / 'village.jpg')
    page.reload()
    page.evaluate('HV.auto=true;HV.autoPick=0;HV.speed=50')
    page.locator('[data-g=cont]').click()
    page.wait_for_function("HV.S.step==='v1' && !HV.busy() && HV.world.place==='village'")
    assert not errors, errors[:5]
    print('第一章 開始・再読込・再開 OK、例外・コンソールエラー・通信失敗なし')
    page.context.close()


with sync_playwright() as pw:
    edge = pw.chromium.launch(channel='msedge')
    try:
        if opts.url:
            check(edge, opts.url)
        else:
            with local() as base:
                check(edge, urljoin(base, '../../'))
    finally:
        edge.close()
