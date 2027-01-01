"""ウィンドウの入力検査。Edge/Playwright、画面保存なし。

play.py main → free.py と同じ一時領域なら python -B tools/modal47.py
別のテスト記録を読むときは --saves <beyond9_ck> を指定する。
--reproduce は本編の HTML・CSS・JS を履歴から読み、修正前の再現だけを行う。
"""
from argparse import ArgumentParser
from io import BytesIO
from pathlib import Path
import subprocess
from zipfile import ZipFile

from playwright.sync_api import sync_playwright
import capture


OPT = '#tools [data-k=opt]'
BOOK = '#tools [data-k=book]'
RUF = '#panel .tile[data-w=ruf]'


def focus(page, selector):
    assert page.evaluate('s=>document.activeElement.matches(s)', selector), (
        selector, page.evaluate('()=>document.activeElement.outerHTML.slice(0,130)'))


def cycle(page, name, layer='#over'):
    """先頭と末尾をまたいで往復。表示中の有効な操作要素をキーボードで巡る。"""
    selector = layer + '.on'
    page.locator(selector).wait_for()
    focus(page, selector + ' :focus')
    controls = page.locator(selector).locator(
        ':is(button,input,select,textarea,a[href],[tabindex]):visible:not(:disabled):not([tabindex="-1"])')
    n = controls.count()
    assert n > 0, name
    index = 'els=>els.indexOf(document.activeElement)'
    first = controls.evaluate_all(index)
    assert first >= 0, name
    for key, step in [('Tab', 1), ('Shift+Tab', -1)]:
        for i in range(1, n + 1):
            page.keyboard.press(key)
            current = controls.evaluate_all(index)
            assert current == (first + step*i) % n, (name, key, i, current, n)
    print('OK', name, '前面・往復', n, flush=True)


def close(page, source, key='Escape', layer='#over'):
    if key == 'outside':
        page.mouse.click(2, 2)
    elif key == 'x':
        page.locator(layer + ' .x').click()
    else:
        page.keyboard.press(key)
    page.locator(layer + '.on').wait_for(state='detached')
    if source:
        focus(page, source)


def reproduce(page):
    # 研究室の画像や実行ファイルは現行版。本編は作業ツリーを切り替えずに差し替える。
    raw = subprocess.check_output(['git', 'archive', '--format=zip', '3a79398',
                                   'index.html', 'js', 'css'], cwd=capture.ROOT)
    prefix = capture.ROOT.as_uri() + '/'
    with ZipFile(BytesIO(raw)) as old:
        def route_original(route):
            name = route.request.url.removeprefix(prefix).split('?')[0]
            if name in old.namelist():
                mime = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css'}
                route.fulfill(body=old.read(name), content_type=mime[Path(name).suffix])
            else:
                route.continue_()
        page.route(prefix + '**', route_original)
        capture.load(page, capture.ROOT, 'free', 'court')
        page.unroute(prefix + '**', route_original)
    assert page.evaluate('HV.sp.fx') == []
    page.locator(OPT).click()
    for count in range(1, 16):
        page.keyboard.press('Tab')
        if page.evaluate('s=>document.activeElement.matches(s)', RUF):
            page.keyboard.press('Space')
            break
    assert page.locator('#over.on #musicVol').count() and page.evaluate('HV.sp.fx') == ['ruf']
    print('修正前 設定の背後で Tab', count, '回 → Space でルフが追加された')
    page.keyboard.press('Escape')
    page.locator(BOOK).click()
    page.keyboard.press('Tab')
    focus(page, OPT)
    print('修正前 魔法書から背景の設定へ移動した')


def title(page):
    capture.load(page, capture.ROOT)
    # 専用コンテキスト内の一時記録。上書き確認を出すため実際に再読込する。
    save = (capture.CK / 'main_free.json').read_text('utf8')
    page.evaluate('s=>localStorage.setItem(HV.SAVE_KEY,s)', save)
    page.reload()
    page.locator('[data-g=opt]').focus()
    # 開くキーを押しっぱなしにしても、最初の操作が続けて実行されない。
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    cycle(page, 'タイトルの設定')
    close(page, '[data-g=opt]', 'x')
    page.locator('[data-g=chapters]').click()
    cycle(page, '章をえらぶ')
    page.locator('[data-start="1"]').click()
    cycle(page, '消える記録の確認')
    page.locator('.opts [data-x]').focus()
    close(page, '[data-g=chapters]', 'Enter')
    assert page.evaluate('localStorage.getItem(HV.SAVE_KEY)') == save


def explore(page):
    capture.load(page, capture.ROOT, 'free', 'court')
    # 報告時のキー列。前面へフォーカスを置き直しても背後の札には届かない。
    page.locator(OPT).click()
    cycle(page, '設定')
    for _ in range(5):
        page.keyboard.press('Tab')
        focus(page, '#over.on :focus')
    page.keyboard.press('Space')
    focus(page, '#over.on :focus')
    assert page.evaluate('HV.sp.fx') == []
    page.locator('#over [data-f]').focus()
    for key in ('Space', 'Enter'):
        preference = page.evaluate('!!HV.opts.fast')
        page.keyboard.press(key)
        assert page.evaluate('!!HV.opts.fast') != preference
        focus(page, '#over.on [data-f]')
        assert page.evaluate('HV.sp.fx') == []
    page.evaluate('s=>document.querySelector(s).focus()', RUF)
    focus(page, '#over.on :focus')
    page.evaluate('s=>document.querySelector(s).click()', RUF)
    assert page.evaluate('HV.sp.fx') == []
    page.locator('#musicVol').focus()
    volume = page.evaluate('HV.opts.bgm')
    page.keyboard.press('ArrowLeft' if volume else 'ArrowRight')
    assert page.evaluate('HV.opts.bgm') != volume

    # 実装されている二つの層を重ねる。閉じたら直下の操作に戻す。
    page.evaluate('HV.ui.showLog()')
    cycle(page, '設定の上の会話ログ（検証用に重ねた状態）', '#top')
    page.evaluate('document.querySelector("#musicVol").focus()')
    focus(page, '#top.on :focus')
    close(page, '#musicVol', layer='#top')
    close(page, OPT)

    page.locator(RUF).click()
    assert page.evaluate('HV.sp.fx') == ['ruf']
    page.locator(BOOK).click()
    cycle(page, '魔法書')
    page.keyboard.press('Backspace')
    assert page.evaluate('HV.sp.fx') == ['ruf']
    page.locator('[data-tb=gear]').click()
    cycle(page, '持ち物')
    equip = page.locator('#over [data-e]:not(.eqd)').first
    chosen = equip.get_attribute('data-e')
    equip.click()
    focus(page, f'#over .eqd[data-e="{chosen}"]')
    cycle(page, '装備更新後')
    close(page, BOOK, 'outside')

    for name, selector in [('地図', '#tools [data-k=map]'), ('しるべ', '#where'),
                           ('翻訳', '#panel [data-s=translation]'), ('対象一覧', '#panel [data-s=pick]'),
                           ('履歴', '#panel [data-s=hist]')]:
        page.locator(selector).click()
        cycle(page, name)
        close(page, selector)
    # 幾何的な重なりは作らず、同じ候補表示に本編の対象を渡す。
    page.evaluate('HV.ui.candidates(HV.ui.pool().slice(0,2))')
    assert page.locator('#over [data-pick]').count() == 2
    cycle(page, '重なり候補（候補を指定）')
    close(page, None)
    assert page.evaluate('HV.sp.fx') == ['ruf']


def lesson(page):
    capture.load(page, capture.ROOT, 'v1')
    page.evaluate("""async()=>{
        for (const id of ['fluff','kite','bubble']) await BOT.card(id);
    }""")
    page.locator('#card [data-a=read]').click()
    cycle(page, '最初の字の解読')
    page.locator('#over [data-i="1"]').click()
    assert page.locator('#over [data-i="1"]').is_disabled()
    focus(page, '#over [data-i]:enabled')
    cycle(page, '誤答を無効にした後')
    page.locator('#over [data-i="0"]').focus()
    page.keyboard.press('Enter')
    page.locator('#over .faces').wait_for()
    cycle(page, '習得')
    page.locator('#over .learn [data-x]').focus()
    close(page, None, 'Space')
    assert page.evaluate('HV.knows("ruf")')


def battle(page):
    capture.load(page, capture.ROOT, 'f1', 'forest')
    page.evaluate("""async()=>{
        HV.speed=35; HV.auto=1;
        await BOT.enc('d1');
        await BOT.idle();
    }""")
    assert page.evaluate('!!HV.world.fighting')
    for name, action in [('道具', 'item'), ('逃走確認', 'flee'), ('作戦', 'party')]:
        source = '[data-s='+action+']'
        page.locator(source).click()
        cycle(page, name)
        if action == 'party':
            page.locator('#over [data-i=watch]').focus()
            close(page, source, 'Space')
            assert page.evaluate('HV.bt.stance') == 'watch'
        else:
            close(page, source)
    # lose.py と同様、テスト中だけ残りHPを減らして本編の敗北処理を通す。
    page.evaluate("""async()=>{
        for(let n=0; n<600 && !document.querySelector('#over [data-r]'); n++){
            if(HV.world.fighting && !HV.busy()){
                HV.battle.get(HV.bt,'fin').hp = 1;
                document.querySelector('[data-s=breath]').click();
            }
            await new Promise(r=>setTimeout(r,15));
        }
    }""")
    page.locator('#over [data-r]').first.wait_for()
    cycle(page, '敗北')
    page.keyboard.press('Escape')
    page.mouse.click(2, 2)
    assert page.locator('#over.on [data-r]').count()
    page.locator('#over [data-r="1"]').click()
    page.locator('#over [data-e]').first.wait_for()
    cycle(page, '再挑戦前の装備')
    page.locator('#over .opts [data-x]').click()
    page.wait_for_function("""()=>HV.world.fighting && !HV.busy() &&
        !document.querySelector('#over.on') && HV.battle.get(HV.bt,'fin').hp>1""")
    page.locator(RUF).click()
    assert page.evaluate('HV.sp.fx') == ['ruf']
    print('OK 敗北の閉鎖制限・再挑戦後の札入力')


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--saves', type=Path, default=capture.CK)
    parser.add_argument('--reproduce', action='store_true')
    args = parser.parse_args()
    capture.CK = args.saves.resolve()
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        print('Edge', browser.version, '1363×936 CSS px')
        for case in ([reproduce] if args.reproduce else [title, explore, battle, lesson]):
            errors = []
            page = browser.new_page(viewport={'width':1363, 'height':936})
            page.set_default_timeout(8000)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            case(page)
            page.close()
            assert not errors, errors


if __name__ == '__main__':
    main()
