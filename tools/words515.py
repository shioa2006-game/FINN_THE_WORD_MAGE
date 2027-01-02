"""新規開始から『言葉のある世界』を通り、章題と凧の会話に一度だけ進むことを確認。"""
from argparse import ArgumentParser
from contextlib import nullcontext
from pathlib import Path
import sys
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'lab/visual-phase5-3-a2/tools'))
from room import local

STARTS = ['火にも、', '字の名前を', 'ふたつ ならべて', '——これは、', 'おお、フィン。', '凧だよ、じいちゃん。']
SCRIPT = '/lab/cinematics/chapters/ch01/words.js'


def check(browser, url, mode, shots):
    small = mode in ('manual', 'skip')
    page = browser.new_page(viewport=dict(width=844, height=390) if small else dict(width=1366, height=768),
                            has_touch=small)
    page.set_default_timeout(60000)
    errors, failed = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: failed.append(r.url))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and mode != 'missing' else None)
    if mode == 'missing':
        page.route('**' + SCRIPT + '*', lambda r: r.abort())
    page.goto(url)
    page.wait_for_selector('[data-g=new]')
    page.evaluate("""mode=>{
        HV.opts.fast=mode==='manual'; HV.opts.calm=mode==='skip';
        window.events=[];
        const show=HV.movie.show,title=HV.ui.title;
        HV.movie.show=async id=>{
            const result=await show(id);
            events.push([id,result.reason,result.read.length]);return result;
        };
        HV.ui.title=(a,b)=>{events.push([a,b]);return title(a,b)};
    }""", mode)
    page.click('[data-g=new]')

    def talk(i):
        page.wait_for_function("""prefix=>document.querySelector('#talk:not([hidden]) p')?.textContent.startsWith(prefix)
            && document.querySelector('#talk .nx').style.opacity==='1'""", arg=STARTS[i])
        if i < 5:
            page.keyboard.press('Enter')

    if mode == 'missing':
        for i in range(4):
            talk(i)
        assert failed and all(SCRIPT in s for s in failed), failed
    else:
        page.wait_for_function('HV.movie.player?.playing')
        assert page.evaluate('HV.movie.player.film.id==="words" && HV.stage.stop && HV.busy()')
        if mode == 'skip':
            assert page.evaluate('HV.movie.player.options.calm')
            page.tap('[data-film=skip]')
        elif mode == 'manual':
            page.tap('[data-film=auto]')
            assert page.evaluate('HV.movie.player.options.speed===1.5')
            for text in page.evaluate('HV.movie.player.film.lines.map(l=>l.text)'):
                page.wait_for_function('HV.movie.player?.waiting')
                assert page.text_content('.cinema-spoken') == text
                page.tap('[data-film=pause]')
        else:
            assert page.evaluate('HV.movie.player.options.speed===1')
            for i, t in enumerate(page.evaluate('HV.movie.player.film.cuts.map(c=>c.start+c.poster)')):
                page.wait_for_function('t=>HV.movie.player?.time>=t', arg=t)
                assert page.evaluate('HV.movie.player.index') == i
                if shots:
                    page.screenshot(path=shots / f'words-{i+1}.jpg')
        assert not failed, failed
    page.wait_for_selector('#top .chap')
    if shots and mode == 'full':
        page.wait_for_timeout(500)
        page.screenshot(path=shots / 'words-title.jpg')
    talk(4)
    talk(5)
    if shots:
        page.screenshot(path=shots / f'words-kite-{mode}.jpg')
    events, history = page.evaluate('[events,HV.ui.history.map(row=>row[1])]')
    reason = {'skip': 'skip', 'missing': 'error'}.get(mode, 'end')
    assert len(events) == 2 and events[0][:2] == ['words', reason], events
    assert events[1] == ['第一章', '塔は六つ、影は七つ'], events
    if reason == 'end':
        assert events[0][2] == 6
    assert len(history) == len(STARTS) and all(t.startswith(k) for t, k in zip(history, STARTS)), history
    assert page.evaluate("""!HV.movie.active&&!HV.movie.player&&!HV.stage.stop&&!document.querySelector('#view').inert
        && !document.querySelector('.cinema,#fade.on')&&HV.S.step==='v1'&&HV.world.place==='village'""")
    assert not errors, errors
    print(mode, events, '会話ログ・章題・凧の会話 OK', flush=True)
    page.context.close()


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--url', help='公開版のルート。省略時はローカル配信')
    parser.add_argument('--shots', type=Path)
    parser.add_argument('--mode', choices=['full', 'skip', 'manual', 'missing'])
    args = parser.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as edge:
        with (nullcontext(args.url) if args.url else local()) as base:
            for name in ([args.mode] if args.mode else ['skip', 'missing', 'manual', 'full']):
                check(edge, args.url or urljoin(base, '../../'), name, args.shots)
