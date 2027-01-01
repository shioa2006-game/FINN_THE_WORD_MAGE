"""製品の自然な保存、複数タブ、拒否・復帰を専用のブラウザで検査。実際の設定・記録は使わない。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()
NEW, CONT = '[data-g=new]', '[data-g=cont]'


def open_page(context):
    p = context.new_page()
    p.set_default_timeout(5500)
    p.add_init_script("document.addEventListener('DOMContentLoaded',()=>{HV.auto=1; HV.speed=50})")
    p.goto(URL)
    p.wait_for_selector(NEW)
    return p


def start(p, action=NEW):
    p.locator(action).click()
    p.wait_for_function("!HV.busy() && HV.S.f.in_v1 && !document.querySelector('.ttl')")


def test(browser):
    with browser.new_context() as context:
        errors = []
        context.on('weberror', lambda e: errors.append(e.error.stack))
        p = open_page(context)
        assert p.evaluate("HV.store.read().kind") == 'empty'
        for change, kind in [('{}', 'broken'), ('{', 'broken'), ('{"v":8}', 'future'),
                             ('{"ch":8}', 'future'), ('{"exp":-1}', 'broken'),
                             ('{"step":"?"}', 'broken'), ('{"words":null}', 'broken')]:
            raw = p.evaluate("""a=>{
              const raw=a==='{'?a:a==='{}'?a:JSON.stringify({...HV.newState(),...JSON.parse(a)});
              localStorage.setItem(HV.SAVE_KEY,raw); return raw;
            }""", change)
            p.reload()
            assert p.evaluate("HV.store.read().kind") == kind
            assert not p.locator(CONT).count() and p.evaluate('HV.load()') is None
            assert p.evaluate('localStorage.getItem(HV.SAVE_KEY)') == raw
        p.evaluate("localStorage.removeItem(HV.SAVE_KEY)")
        p.reload()
        another = open_page(context)
        start(p)
        another.locator(NEW).click()
        another.wait_for_selector(CONT)
        # 確認を開いたあとも、別画面で変われば取り消す。
        another.locator('[data-g=chapters]').click()
        another.locator('[data-start="1"]').click()
        assert p.evaluate("HV.S.exp=515; HV.save()") == 'ok'
        another.locator('.opts [data-y]').click()
        another.wait_for_selector(CONT)
        assert another.evaluate("HV.load().exp") == 515
        start(another, CONT)
        assert another.evaluate("HV.S.exp=525; HV.save()") == 'ok'
        assert p.evaluate("HV.save()") == 'conflict'
        p.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        assert p.evaluate('HV.load().exp') == 525
        p.locator('#over.on .opts [data-x]').click()
        p.wait_for_selector(CONT)
        assert p.evaluate('HV.load().exp') == 525
        another.close()
        start(p, CONT)
        p.evaluate("""()=>{
          window.write=Storage.prototype.setItem;
          Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')};
          HV.S.coin++; for(let i=0;i<4;i++)if(HV.save()!=='failed')throw Error('保存失敗を見逃した');
        }""")
        p.locator('#over.on .opts [data-x]').click()
        assert p.evaluate("HV.load().coin") == 10
        p.evaluate("HV.save()")
        p.wait_for_timeout(350)
        assert not p.locator('#over.on').count()
        assert p.evaluate("Storage.prototype.setItem=write; HV.save()") == 'ok'
        p.wait_for_function("document.querySelector('#toast').textContent.includes('記録できる')")
        assert p.evaluate('HV.load().coin') == 11
        assert p.evaluate("""async()=>{
          HV.noSave=1;
          HV.world.build('forest');
          HV.ui.history.push(['old','OLD']); HV.sp.fx=['ruf']; HV.play.undo.push({});
          HV.later(()=>window.oldNotice=true,120);
          await HV.begin(HV.newState()); await new Promise(r=>setTimeout(r,150));
          return !HV.S.ents.forest && !old() && HV.save()==='disabled' && HV.load().coin===11;
          function old(){return HV.ui.history.some(q=>q[0]==='old')||HV.sp.fx.length||HV.play.undo.length||window.oldNotice}
        }""")
        assert not errors, errors
    with browser.new_context() as context:
        context.add_init_script("Storage.prototype.getItem=()=>{throw new DOMException('拒否','SecurityError')}")
        p = open_page(context)
        assert p.evaluate("HV.store.read().kind") == 'blocked'
        p.locator(NEW).click()
        p.locator('.opts [data-y]').click()
        p.wait_for_function("HV.S.f.in_v1 && !HV.busy()")
        assert p.evaluate('HV.save()') == 'failed'
    print('読取5種、確認中の変更、別画面515→525、書込失敗・回復、交換、拒否時の開始 OK')


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        test(browser)
