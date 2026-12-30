"""単独・共闘の作戦と操作ボタンを検査。play.py main → free.py の専用記録を使う。
python -B tools/party47.py <beyond9_ck> [--images <比較画像の出力先>]
画像指定時のみ修正前の 3a79398 も起動。現在の本編を上書きしない。
"""
from argparse import ArgumentParser
from io import BytesIO
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit
from zipfile import ZipFile

from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
BASE = '3a79398'
SIZES = [(1280, 720), (1920, 1080), (1920, 940), (1920, 900), (1366, 768),
         (1363, 936), (1024, 768), (1180, 820), (844, 390), (390, 844)]


def previous(page):
    source = subprocess.check_output(['git', 'show', BASE + ':index.html'], cwd=ROOT)
    names = re.findall(r'(?:src|href)="([^"?]+\.(?:js|css))', source.decode())
    files = ZipFile(BytesIO(subprocess.check_output(
        ['git', 'archive', '--format=zip', BASE, '--', *names], cwd=ROOT)))

    def serve(route):
        path = urlsplit(route.request.url).path.lstrip('/')
        body = files.read(path) if path else source
        kind = ('text/javascript' if path.endswith('.js') else 'text/css') if path else 'text/html'
        route.fulfill(body=body, content_type=kind + '; charset=utf-8')

    page.route('**/*', serve)
    page.goto('http://finn.test/')


def check_grid(page, partner, flee=True):
    expected = ['del', 'clear', 'hist', 'breath', 'item']
    if partner:
        expected.append('party')
    if flee:
        expected.append('flee')
    page.wait_for_function("""() => {
      const v=HV.stage.view;
      return v.w===(v.port?innerHeight:innerWidth) && v.h===(v.port?innerWidth:innerHeight);
    }""")
    result = page.eval_on_selector_all('#panel .side button', """buttons => {
      const box = buttons[0].parentElement;
      // offset 座標は縦画面での回転前、操作位置は画面上の実測。
      const rows = new Map(), bad = [];
      for (const item of buttons) {
        const b = item.getBoundingClientRect(), top = item.offsetTop;
        const hit = document.elementFromPoint(b.x+b.width/2, b.y+b.height/2);
        if (!item.contains(hit) || b.width <= 0 || b.height <= 0 ||
            b.left < -.5 || b.right > innerWidth+.5 || b.top < -.5 || b.bottom > innerHeight+.5 ||
            item.scrollWidth > item.clientWidth+1) bad.push([item.dataset.s,b.x,b.y,hit?.tagName,
              item.clientWidth,item.scrollWidth]);
        if (!rows.has(top)) rows.set(top, []);
        rows.get(top).push(item);
      }
      const full = rows.size === 2 && [...rows.values()].every(r =>
        Math.abs(r.at(-1).offsetLeft + r.at(-1).offsetWidth - r[0].offsetLeft - box.clientWidth) < 2 &&
        r.every((q,i) => !i || q.offsetLeft >= r[i-1].offsetLeft + r[i-1].offsetWidth));
      return [buttons.map(q => q.dataset.s), bad, full];
    }""")
    assert result == [expected, [], True], (page.viewport_size, result, expected)


def sizes(page, partner):
    for no_flee in (False, True):
        page.evaluate('x=>{HV.bt.opt.noFlee=x;HV.ui.refresh()}', no_flee)
        for width, height in SIZES:
            page.set_viewport_size(dict(width=width, height=height))
            check_grid(page, partner, not no_flee)
            if not no_flee and min(width, height) == 390:
                key = 'party' if partner else 'item'
                page.locator(f'.side [data-s={key}]').tap()
                assert page.locator('#over h2').inner_text().startswith('作戦' if partner else 'どうぐ')
                page.locator('#over [data-x]').tap()
    page.evaluate('() => {HV.bt.opt.noFlee=false;HV.ui.refresh()}')
    page.set_viewport_size(dict(width=1280, height=720))
    check_grid(page, partner)


def run(browser, saves, key, partner, images=None, old=False):
    with browser.new_context(viewport=dict(width=1280, height=720), has_touch=True) as context:
        pg = context.new_page()
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('requestfailed', lambda r: errors.append(r.url))
        pg.set_default_timeout(20000)
        if old:
            previous(pg)
        else:
            pg.goto((ROOT / 'index.html').as_uri())
        pg.add_script_tag(content=(ROOT / 'tools/bot.js').read_text(encoding='utf8'))
        normal = key == 'forest'
        save = 'main_f1.json' if normal else 'main_free.json'
        pg.evaluate("""async ([save,place]) => {
            HV.noSave=1; HV.auto=1; HV.speed=30;
            await HV.begin(JSON.parse(save)); await BOT.idle(); await BOT.go(place);
        }""", [(saves/save).read_text(encoding='utf8'), 'forest' if normal else 'court'])
        if key == 'duel':
            pg.evaluate("async () => {await BOT.card('axel');HV.auto=0;HV.autoPick=undefined}")
            pg.locator('#card [data-a=talk]').click()
            pg.locator('#talk [data-c="0"]', has_text='ひとりで').click()
        elif normal:
            pg.evaluate("() => BOT.enc('d1')")
        else:
            # 台本にない組み合わせは検証用に限り戦闘の初期化関数へ直接渡す。
            pg.evaluate("""solo => {
                HV.hold(()=>HV.fight.start({foes:[solo?'hokori':'axel'], solo, env:['stone','puddle']}));
            }""", not partner)
        pg.wait_for_function('HV.world.fighting && !HV.busy()')
        pg.evaluate('() => {HV.speed=1; HV.auto=0}')
        pg.mouse.move(2, 2)
        pg.wait_for_timeout(700)
        allies = pg.evaluate("HV.bt.ents.filter(e=>e.side==='a').map(e=>e.id)")
        assert allies == (['fin', 'lotta', 'nils'] if partner else ['fin']), allies
        if images and (old or key in ('duel', 'forest')):
            file = 'solo-before' if old else 'party' if normal else 'solo-after'
            Image.open(BytesIO(pg.screenshot())).save(images / (file + '.webp'), quality=86)
        check_grid(pg, old or partner)
        if old or partner:
            pg.locator('[data-s=party]').click()
            pg.locator('#over [data-i=watch]').click()
            assert pg.evaluate('HV.bt.stance') == 'watch'
        else:
            pg.evaluate("HV.fight.side('party')")
            assert not pg.locator('#over.on').count() and pg.evaluate("HV.bt.stance==='fight'")
        if not old:
            sizes(pg, partner)
            if partner:
                # 参加したまま戦闘不能。操作の検査用に味方の HP と状態のみを設定。
                for name in ('lotta', 'nils'):
                    pg.evaluate("""id => {
                       const e=HV.battle.get(HV.bt,id); e.hp=0; e.down=1; HV.ui.refresh();
                    }""", name)
                    check_grid(pg, True)
                pg.locator('[data-s=party]').click()
                pg.locator('#over [data-i=fight]').click()
                assert pg.evaluate("HV.bt.stance==='fight' && HV.battle.party(HV.bt).length===1")
                sizes(pg, True)
        assert not errors, errors
        print('旧版' if old else '本編', key, allies, '操作・配置 OK', flush=True)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('saves', type=Path)
    parser.add_argument('--images', type=Path)
    args = parser.parse_args()
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        print('Edge', browser.version)
        if args.images:
            args.images.mkdir(parents=True, exist_ok=True)
            run(browser, args.saves, 'duel', False, args.images, old=True)
        run(browser, args.saves, 'duel', False, args.images)
        run(browser, args.saves, 'forest', True, args.images)
        run(browser, args.saves, 'test-axel', True)
        run(browser, args.saves, 'test-hokori', False)


if __name__ == '__main__':
    main()
