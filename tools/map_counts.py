"""現在地の残数を本編で検査。python -B tools/map_counts.py [--shots 撮影先]

専用の Edge と検査用の冒険を使用する。比較画像だけは Git の両版をメモリ上で開く。
"""
from argparse import ArgumentParser
from io import BytesIO
from pathlib import Path
from subprocess import check_output
from urllib.parse import urlsplit
from zipfile import ZipFile

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
START = """async () => {
  HV.auto=1; HV.speed=40; HV.opts.calm=1;
  const s=Object.assign(HV.newState(), {
    step:'zz',phase:'free',place:'hill',words:HV.WORD_ORDER.slice(),exp:920,
    seen:Object.fromEntries(Object.keys(HV.places).map(k=>[k,1])),
    white:{pond:'ak',forge:'ig',fountain:'ak',dict:'non',bigkabu:'gran',windmill:'vel',mushring:'lumi'},
    side:{windmill:2}, f:{in_zz:1,sel:1,nil:1,g_kaeru:1,g_usagi2:1,tower7:1,crossed:1,doorOpen:1}
  });
  await HV.begin(s);
}"""


def show_map(page, place, badge, total):
    page.locator('.tool[data-k=map]').click()
    current = page.locator(f'.pin.here[data-p={place}]')
    assert ''.join(current.locator('small').inner_text().split()) == badge, current.inner_text()
    assert f'白いもの あと{total}' in page.locator('#over h2').inner_text()


def verify(page, place, badge, total, shadows=6):
    show_map(page, place, badge, total)
    current = page.locator('.pin.here')
    assert current.get_attribute('aria-current') == 'location'
    assert current.get_attribute('aria-label').startswith('いま ここ')
    for cls, expected in [('white', total), ('shade', shadows)]:
        values = page.locator('.counts .' + cls).all_inner_texts()
        assert sum(int(v[1:]) for v in values) == expected, values
    page.locator('#over .x').click()


def check(page):
    page.goto((ROOT/'index.html').as_uri())
    # 第一章の途中。解放前、解放済み・未訪問、訪問済みの3種類を分ける。
    page.evaluate("""() => {
      HV.world.place='hill'; HV.S.phase='library'; HV.S.step='l1';
      HV.S.seen={hill:1,town:1}; HV.S.white={pond:'ak',forge:'ig'}; HV.book.map();
    }""")
    assert page.is_visible('#map-hill .white')
    assert page.locator('#map-hill .white').text_content() == '白2'
    assert page.is_visible('#map-library')
    assert not page.locator('#map-lounge, #map-library .counts, .counts .shade').count()
    page.locator('#over .x').click()
    page.reload()

    # 風車の丘に白1（かかし）、ほかの場所に白4。詠唱・移動・自動保存は本編を通す。
    page.add_script_tag(path=str(ROOT/'tools/bot.js'))
    page.evaluate(START)
    verify(page, 'hill', '白1', 5)
    assert page.evaluate("BOT.cast('scarecrow',['vita'])")
    verify(page, 'hill', 'いまここ', 4)
    page.evaluate("BOT.go('lounge')")
    verify(page, 'lounge', '白2影1', 4)
    assert page.evaluate("BOT.cast('fireplace',['ig'])")
    verify(page, 'lounge', '白1影1', 3)
    page.evaluate("BOT.go('hill')")
    verify(page, 'hill', 'いまここ', 3)
    page.evaluate("BOT.go('lounge')")
    verify(page, 'lounge', '白1影1', 3)
    assert page.evaluate("BOT.cast('musicbox',['vel'])")
    verify(page, 'lounge', '影1', 2)

    page.reload()
    page.add_script_tag(path=str(ROOT/'tools/bot.js'))
    page.evaluate('HV.auto=1;HV.speed=40')
    page.locator('[data-g=cont]').click()
    page.wait_for_function("HV.world.place==='lounge' && !HV.busy()")
    verify(page, 'lounge', '影1', 2)
    assert page.evaluate("BOT.cast(['nil'],['non','nil'])")
    verify(page, 'lounge', 'いまここ', 2, 5)


def compare(page, revision, out, old):
    # 両版で同じテストデータを表示する。ディスク上の本編やブランチは変更しない。
    data = check_output(['git', 'archive', '--format=zip', revision, '--',
                         'index.html', '*.js', '*.css'], cwd=ROOT)
    with ZipFile(BytesIO(data)) as files:
        def local(route):
            url = urlsplit(route.request.url)
            key = url.path.lstrip('/') or 'index.html'
            if url.netloc != 'map.test' or key not in files.namelist():
                route.abort()
                return
            mime = {'.js':'text/javascript', '.css':'text/css', '.html':'text/html'}
            route.fulfill(content_type=mime[Path(key).suffix], body=files.read(key))
        page.route('**/*', local)
        page.goto('http://map.test/')
        page.evaluate('HV.noSave=true')
        page.evaluate(START)
        show_map(page, 'hill', 'いまここ' if old else '白1', 5)
        page.wait_for_timeout(320)
        page.locator('#over .sheet').screenshot(path=out, type='jpeg', quality=92)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--shots', type=Path)
    args = parser.parse_args()
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        errors = []
        def run(fn, *params):
            with browser.new_context(viewport=dict(width=1024, height=768)) as context:
                page = context.new_page()
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('requestfailed', lambda r: errors.append(r.url))
                fn(page, *params)
                assert not errors, errors
        run(check)
        if args.shots:
            args.shots.mkdir(parents=True, exist_ok=True)
            run(compare, 'f10579d', args.shots/'map-before.jpg', True)
            run(compare, 'd977869', args.shots/'map-after.jpg', False)
        print('Edge', browser.version, '地図の残数、復元、移動、再開を確認')
