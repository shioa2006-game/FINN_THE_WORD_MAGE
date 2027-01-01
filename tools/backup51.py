"""本編のファイル出力、別プロフィールへの復元、確認と復旧。"""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright
from save51 import open_page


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
        p.locator('[data-g=data]').tap()
        with p.expect_download() as dl:
            p.locator('[data-record=export]').tap()
        data = dl.value.path().read_bytes()
        assert json.loads(json.loads(data)['rows']['ch1'])['exp']==515
        p.locator('#over.on .records').wait_for()
    with browser.new_context(**opts) as ctx:
        ctx.on('weberror',lambda e:errors.append(e.error.stack))
        p = open_page(ctx)
        def choose(data):
            p.locator('[data-g=data]').tap()
            with p.expect_file_chooser() as fc:
                p.locator('[data-record=import]').tap()
            fc.value.set_files(dict(name='finn.json',mimeType='application/json',buffer=data))
        def close():
            p.locator('#over.on .opts [data-x]').tap()
        def own():
            return p.evaluate("""()=>Object.fromEntries(Object.entries(localStorage)
              .filter(([k])=>k.startsWith('opw.beyond9.finn.')).sort())""")
        choose(data)
        assert '消えて' not in p.locator('#over.on').inner_text()
        confirm(p)
        assert p.evaluate('HV.load().exp')==515
        close()
        before = own()
        # 読めないファイル、途中でやめた時は、何も変わらない。
        choose(b'{}')
        p.get_by_text('読みこめません',exact=False).wait_for()
        close()
        choose(data)
        p.locator('#over.on .warn').wait_for()
        close()
        assert own()==before
        # 書けない時も、いまの記録を保つ。
        other = json.loads(data)
        other['rows'] = dict(ch1=json.dumps({**json.loads(other['rows']['ch1']),'exp':777}),last='1')
        p.evaluate("""()=>{ window.put=Storage.prototype.setItem;
          Storage.prototype.setItem=function(k,v){ if(k.endsWith('.last'))throw Error('容量不足'); return put.call(this,k,v); }; }""")
        p.evaluate("localStorage.removeItem('opw.beyond9.finn.last')")
        p.evaluate("HV.title()")
        before = own()
        choose(json.dumps(other).encode())
        confirm(p)
        p.get_by_text('のこせませんでした',exact=False).wait_for()
        assert own()==before and p.evaluate('HV.load().exp')==515
        close()
        p.evaluate("Storage.prototype.setItem=put; HV.title()")
        choose(json.dumps(other).encode())
        confirm(p)
        assert p.evaluate('HV.load().exp')==777
        close()
        p.evaluate("""()=>{
          const r=HV.store.title(); HV.store.resume(r,1);
          localStorage.setItem('opw.beyond9.finn.ch1','{'); HV.title();
        }""")
        p.locator('[data-g=recover]').tap()
        p.wait_for_function("!HV.busy() && HV.world.place==='court'")
        assert p.evaluate("HV.S.exp===777 && localStorage['opw.beyond9.finn.ch1.bak']==='{'")
        # 遊んでいる間の設定からも書き出せる。
        p.evaluate("HV.S.exp=778; HV.book.opt()")
        with p.expect_download() as dl:
            p.locator('[data-record=export]').tap()
        assert json.loads(json.loads(dl.value.path().read_bytes())['rows']['ch1'])['exp']==778
        assert not p.locator('[data-record=import]').count()
        close()
        p.evaluate("""()=>{
          Storage.prototype.setItem=()=>{throw Error('書込不可')};
          HV.S.exp++; HV.save();
        }""")
        with p.expect_download() as dl:
            p.locator('#over.on [data-copy]').tap()
        assert json.loads(json.loads(dl.value.path().read_bytes())['rows']['ch1'])['exp']==779
        assert not errors, errors
    print(w,h,'ファイル往復、取消・不正・書込失敗での保護、破損復旧、プレイ中と容量不足での書出し OK')


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        dims = [tuple(map(int,sys.argv[1].split('x')))] if sys.argv[1:] else [(1366,768),(1024,768),(844,390)]
        for dim in dims:
            run(browser,*dim)
