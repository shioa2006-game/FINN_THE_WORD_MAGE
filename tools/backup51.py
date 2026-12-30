"""本編のファイル出力、別プロフィールへの復元、確認と復旧。"""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
from save51 import open_page, NEW


def confirm(p):
    b = p.locator('#over.on [data-y]')
    b.wait_for()
    p.wait_for_function("document.activeElement.matches('.opts [data-x]')")
    b.click()


def run(browser, w, h):
    errors = []
    opts = dict(viewport=dict(width=w,height=h),has_touch=True,accept_downloads=True)
    with browser.new_context(**opts) as ctx:
        ctx.on('weberror',lambda e:errors.append(e.error.stack))
        p = open_page(ctx)
        p.evaluate("""()=>{
          const raw=JSON.stringify({...HV.newState(),step:'zz',phase:'free',place:'court',exp:515});
          localStorage.setItem(HV.SAVE_KEY,raw);
        }""")
        p.reload()
        p.locator('[data-g=opt]').tap()
        with p.expect_download() as dl:
            p.locator('[data-record=export]').tap()
        data = dl.value.path().read_bytes()
        assert json.loads(json.loads(data)['rows']['now'])['exp']==515
    with browser.new_context(**opts) as ctx:
        ctx.on('weberror',lambda e:errors.append(e.error.stack))
        p = open_page(ctx)
        p.locator('[data-g=opt]').tap()
        with p.expect_file_chooser() as fc:
            p.locator('[data-record=import]').tap()
        fc.value.set_files(dict(name='finn.json',mimeType='application/json',buffer=data))
        confirm(p)
        assert p.evaluate('HV.load().exp')==515
        p.locator(NEW).tap()
        confirm(p)
        p.wait_for_function("!HV.busy()&&HV.S.f.in_v1")
        assert p.evaluate("HV.store.previous().state.exp") == 515
        p.evaluate("HV.title()")
        p.locator(NEW).tap()
        confirm(p)
        p.wait_for_function("!HV.busy()&&HV.S.f.in_v1")
        assert p.evaluate("HV.store.previous().state.exp") == 515
        p.evaluate("HV.title()")
        p.locator('[data-g=opt]').tap()
        p.locator('[data-record=previous]').tap()
        confirm(p)
        assert p.evaluate('HV.load().exp') == 515
        p.locator(NEW).tap()
        confirm(p)
        p.locator('#over.on .opts [data-x]').tap()
        assert p.evaluate('HV.load().exp') == 515
        p.evaluate("""()=>{
          HV.store.continue(HV.store.read());
          localStorage.setItem('opw.beyond9.finn.a.now','{'); HV.title();
        }""")
        p.locator('[data-g=recover]').tap()
        p.wait_for_function("!HV.busy() && HV.world.place==='court'")
        assert p.evaluate('HV.S.exp===515 && HV.store.read("bak").raw==="{"')
        p.evaluate("""()=>{
          Storage.prototype.setItem=()=>{throw Error('書込不可')};
          HV.S.exp++; HV.save();
        }""")
        with p.expect_download() as dl:
            p.locator('#over.on [data-copy]').tap()
        assert json.loads(json.loads(dl.value.path().read_bytes())['rows']['now'])['exp']==516
        assert not errors, errors
    print(w,h,'ファイル往復、村の連続新規、前の冒険、二段階確認、破損復旧、容量不足での控え OK')


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        for dim in [(1366,768),(1024,768),(844,390)]:
            run(browser,*dim)
