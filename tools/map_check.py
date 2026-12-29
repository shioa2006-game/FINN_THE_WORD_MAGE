"""絵地図の配置・タップ・行き先の確認。python -B tools/map_check.py [撮影先]
専用の Edge で一時データを使う。移動先の受け渡しまでを調べ、本編の進行は play.py と free.py で確かめる。
"""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SIZES = [(568, 320), (640, 360), (667, 375), (740, 360), (844, 390), (390, 844),
         (1024, 768), (1280, 720), (1366, 768), (1440, 810), (1920, 1080), (2560, 1440)]
BOUNDS = """() => {
  const sheet = document.querySelector('.atlas'), pins = [...sheet.querySelectorAll('.pin')];
  const errors = [];
  if (sheet.scrollHeight > sheet.clientHeight || sheet.scrollWidth > sheet.clientWidth) errors.push('スクロール');
  if (pins.length !== 13 || !sheet.querySelector('.here .counts')) errors.push('札または残数');
  const rect = el => el.getBoundingClientRect();
  const hit = (b,x,y) => {
    const el = document.elementFromPoint(x,y);
    if (b !== (el?.control || el?.closest('.pin'))) errors.push(b.dataset.p + ' タップ位置 ' + x + ',' + y);
  };
  for (const [i,b] of pins.entries()) {
    const r = rect(b), x = r.x+r.width/2, y = r.y+r.height/2;
    for (const u of [r.left+1,x,r.right-1]) hit(b,u,y);
    for (const v of [r.top+1,r.bottom-1]) hit(b,x,v);
    const a = rect(b.labels[0]);
    hit(b,a.x+a.width/2,a.y+a.height/2);
    for (const p of pins.slice(i+1)) {
      const q = rect(p);
      if (r.left<q.right && q.left<r.right && r.top<q.bottom && q.top<r.bottom)
        errors.push(b.dataset.p + ' と ' + p.dataset.p);
    }
  }
  return errors;
}"""


def check(page, out):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url))
    page.goto((ROOT / 'index.html').as_uri())
    page.add_style_tag(content='.sheet.atlas{animation:none!important}')
    page.evaluate("""() => {
      HV.noSave = true;
      HV.play.enter = k => {window.destination = k};
      HV.S.phase = 'free'; HV.S.step = 'zz'; HV.world.place = 'lounge';
      HV.S.seen = Object.fromEntries(Object.keys(HV.places).map(k=>[k,1]));
      HV.S.side = {kite:1,dough:1,lamps:1,owl:1,windmill:1,duel:1,chainbook:1,lion:1};
      HV.S.f = {crossed:1,tower7:1,doorOpen:1};
      HV.book.map();
    }""")
    for width, height in SIZES:
        page.set_viewport_size(dict(width=width, height=height))
        page.wait_for_function("""() => {
          const v = HV.stage.view;
          return v.port === (innerHeight > innerWidth * 1.05) &&
            v.w === Math.max(innerWidth,innerHeight) && v.h === Math.min(innerWidth,innerHeight);
        }""")
        problems = page.evaluate(BOUNDS)
        assert not problems, (width, height, problems)
        if out and width in (568, 844, 1280):
            page.locator('.atlas').screenshot(path=out/f'map-{width}.png')
    page.evaluate("()=>HV.$('#over').close()")

    # 絵からのタップと札からのクリックは同じ移動先に届く。
    page.set_viewport_size(dict(width=568, height=320))
    page.wait_for_function("() => HV.stage.view.w === 568")
    for k in page.evaluate('Object.keys(HV.places)'):
        for image in (True, False):
            page.evaluate("""k => {
              HV.world.place = k === 'court' ? 'hall' : 'court';
              window.destination = null; HV.book.map();
            }""", k)
            if image:
                page.locator(f'label[for="map-{k}"]').tap()
            else:
                page.locator(f'#map-{k}').click()
            assert page.evaluate('window.destination') == k, k
            assert not page.locator('.atlas').count()

    page.evaluate("""() => {
      HV.S.phase='library'; HV.S.step='l1'; HV.world.place='town'; HV.S.f={};
      HV.S.white={windmill:'vel'}; HV.book.map();
    }""")
    assert page.is_visible('.goal[data-p="library"]')
    assert not page.locator('#map-ruin2, #map-lounge').count()
    assert page.is_visible('.map-sails.turns')
    page.locator('#map-town').click()
    assert page.is_visible('.atlas')
    page.locator('#map-library').press('Enter')
    assert page.evaluate('window.destination') == 'library'

    page.evaluate("""() => {
      HV.opts.calm=1; HV.S.phase='feast'; HV.S.step='e2'; HV.world.place='hall';
      window.destination=null; HV.book.map();
    }""")
    assert not page.locator('.turns,.map-smoke,.water-star').count()
    page.locator('label[for="map-court"]').tap()
    assert page.evaluate('window.destination') is None and not page.locator('.atlas').count()
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge')
        check(browser.new_page(has_touch=True), Path(sys.argv[1]) if len(sys.argv) > 1 else None)
        print('Edge', browser.version, len(SIZES), '画面、13 地点の絵と札、解放・移動制限・演出の切り替えを確認')
        browser.close()
