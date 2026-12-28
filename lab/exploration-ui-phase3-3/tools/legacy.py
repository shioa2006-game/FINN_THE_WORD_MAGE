"""比較図の左側。専用 Edge で v0.1.0 の教室を描き、tmp/exploration33/main.png に出す。"""
from common import TMP, launch, serve, sync_playwright, urljoin


def capture():
    TMP.mkdir(parents=True, exist_ok=True)
    with serve() as site, sync_playwright() as pw, launch(pw) as browser:
        page = browser.new_page(viewport=dict(width=1366, height=768), device_scale_factor=1)
        errors = []
        page.on('pageerror', lambda e: errors.append(e.stack or str(e)))
        page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
        # 実際の index と CSS を使う。タイトル・記録読込・進行を起動する main.js は空にする。
        page.route('**/js/main.js', lambda route: route.fulfill(body='', content_type='text/javascript'))
        page.goto(urljoin(site, '../../index.html'))
        page.evaluate("""async () => {
          const H = window.HV, G = H.stage;
          H.noSave = true;
          G.stop = true;
          // 授業の配置で全語習得済みにした比較用の仮状態。通常プレイの進行ではない。
          Object.assign(H.S, {phase:'class1', step:'k1', place:'class', sel:1,
                             words:H.WORD_ORDER.slice(), exp:H.gear.NEED[H.gear.MAXLV]});
          H.$('#panel').hidden = false;
          H.ui.init();
          G.init();
          H.world.build('class');
          H.story.dress();
          H.play.hud();
          Object.assign(H.sp, {who:{id:'cstone'}, fx:['ig','ak']});
          H.ui.refresh();
          H.play.preview();
          await document.fonts.ready;
          await new Promise(requestAnimationFrame);
          G.resize();
          G.t = 1;
          G.draw(0);
        }""")
        assert page.locator('.tiles .tile').count() == 15
        assert page.evaluate("HV.ui.targets()[0]?.id === 'cstone' && !localStorage.length")
        assert not errors, errors
        page.screenshot(path=TMP/'main.png', animations='disabled')
        print(browser.version, TMP/'main.png')


if __name__ == '__main__':
    capture()
