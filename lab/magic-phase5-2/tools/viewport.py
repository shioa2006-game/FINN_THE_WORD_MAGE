"""Phase 5.2 の札を専用の Edge で測る。タッチと画面寸法は模擬。"""
import json
import os
from argparse import ArgumentParser
from pathlib import Path

from playwright.sync_api import sync_playwright


DEFAULT_URL = 'http://127.0.0.1:8000/lab/magic-phase5-2/'
SIZES = {'1366x768': False, '1024x768': True, '820x1180': True, '844x390': True}
TILES = '#tiles [data-w]'

# 例外をゲーム側で処理していても保存面へのアクセス自体を検出する。
WATCH_STORAGE = """{
  const storage = Object.getOwnPropertyDescriptor(window, 'localStorage');
  Object.defineProperty(window, 'localStorage', {...storage, get() {
    console.error('localStorage を参照しました');
    return storage.get.call(this);
  }});
}"""

# 子要素が枠に収まっていても、字だけが外にはみ出すことがあるので範囲を測る。
# 回転したときも実際の画面座標で命中と文字を調べ、段数は回転前の段から求める。
MEASURE = """(buttons, [n, mode])=>{
  const order = HV.WORD_ORDER.slice(0, n), rects = [], rows = new Set();
  let margin = Infinity;
  function check(ok, reason) { if (!ok) throw Error(reason); }
  check(buttons.length === n, '札の枚数 '+buttons.length+' / '+n);
  buttons.forEach((el, i)=>{
    const w = el.dataset.w, word = HV.WORDS[w], b = el.getBoundingClientRect();
    const hit = document.elementFromPoint(b.left+b.width/2, b.top+b.height/2);
    check(w===order[i], w+' 語順 '+i);
    check(!el.disabled && b.width && b.height && b.left>=-.5 && b.top>=-.5 &&
          b.right<=innerWidth+.5 && b.bottom<=innerHeight+.5 && el.contains(hit), w+' 中央命中');
    rects.push([b.x, b.y, b.width, b.height]);
    rows.add(el.offsetTop);
    for(const tag of ['b','small']) {
      const node = el.querySelector(tag), range = document.createRange();
      const label = tag==='b' ? word.kana : word[mode];
      check(node && node.innerText.trim() && (w==='non' && tag==='small' ||
            node.innerText.trim()===label), w+' 表記 '+label+' / '+node?.innerText);
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      check(r.width && r.height && getComputedStyle(node).visibility==='visible', w+' 非表示');
      const gap = Math.min(r.left-b.left,b.right-r.right,r.top-b.top,b.bottom-r.bottom);
      check(gap>=-.5 && (!node.clientWidth || node.scrollWidth<=node.clientWidth+1),
            w+' '+label+' 文字のはみ出し '+gap.toFixed(2));
      margin = Math.min(gap, margin);
    }
  });
  check(rows.size<=2, '段数 '+rows.size);
  return {rects, rows:rows.size, columns:Math.ceil(n/rows.size),
          width:Math.min(...buttons.map(t=>t.offsetWidth)),
          height:Math.min(...buttons.map(t=>t.offsetHeight)), margin:+margin.toFixed(2)};
}"""


def inspect(page, url, out, touch):
    errors = []
    page.set_default_timeout(5000)
    page.add_init_script(WATCH_STORAGE)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('requestfailed', lambda req: errors.append(f'{req.failure} {req.url}'))
    page.on('response', lambda res: errors.append(f'{res.status} {res.url}') if res.status >= 400 else None)
    page.goto(url, timeout=30000)
    page.evaluate('document.fonts.ready')

    def press(selector):
        button = page.locator(selector)
        if touch:
            button.tap()
        else:
            button.click()

    # 札はスクロールさせず中央を直接押す。寸法の変化や重なりによる誤入力も拾う。
    tap = page.touchscreen.tap if touch else page.mouse.click
    press('[data-room=q2]')
    press('#mode')
    words = page.evaluate('HV.WORD_ORDER.map(id=>HV.WORDS[id].kana)')
    assert len(words) == 16 and words[-1] == 'ミラ', words
    results = {}
    for n in (15, 16):
        if n == 16:
            press('[data-id=basin]')
            press('[data-answer=mira]')
        page.wait_for_function("n=>document.querySelectorAll('#tiles [data-w]').length===n", arg=n)
        baseline = None
        for mode in ('cmd', 'ncmd', 'as', 'nas'):
            condition, negative = mode.endswith('as'), mode.startswith('n')
            slot = page.locator('#who' if condition else '#fx')

            def prepare():
                if page.locator('#clear').is_enabled():
                    press('#clear')
                if condition:
                    press('#condition')
                if negative:
                    press(TILES + '[data-w=non]')

            prepare()
            metrics = page.eval_on_selector_all(TILES, MEASURE, [n, mode])
            boxes = metrics.pop('rects')
            if baseline is None:
                baseline = boxes
            for a, b in zip(baseline, boxes):
                assert all(abs(x-y) < .5 for x, y in zip(a, b)), (mode, '札の移動', a, b)
            if n == 16 or mode == 'ncmd':
                page.screenshot(path=out/f'{n}-{mode}.png', scale='css')
            for i, (x, y, w, h) in enumerate(boxes):
                if i:
                    prepare()
                tap(x+w/2, y+h/2)
                actual = slot.inner_text()
                assert actual.count(words[i]) >= 1 + int(negative and words[i] == 'ノン'), (
                    n, mode, words[i], actual)
                assert not negative or 'ノン' in actual, (n, mode, actual)
            assert not errors, errors
            results[f'{n}-{mode}'] = {**metrics, 'presses': n}
        press('#clear')
        print(out.name, n, '枚', metrics['columns'], '列', metrics['rows'], '段',
              metrics['width'], '×', metrics['height'], 'px', 4*n, '回 OK', flush=True)
    return results


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument('--url', default=DEFAULT_URL)
    parser.add_argument('--only', nargs='+', choices=list(SIZES))
    args = parser.parse_args()
    root = args.out.resolve()
    root.mkdir(parents=True, exist_ok=True)
    for key in ('TEMP', 'TMP', 'TMPDIR'):
        os.environ[key] = str(root)
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge', args=['--disable-gpu']) as browser:
        report = {'edge': browser.version, 'url': args.url, 'screens': {}}
        print('Edge', browser.version, flush=True)
        for size in args.only or SIZES:
            width, height = map(int, size.split('x'))
            out = root / size
            out.mkdir(exist_ok=True)
            with browser.new_context(viewport={'width': width, 'height': height},
                                     has_touch=SIZES[size], device_scale_factor=1) as context:
                page = context.new_page()
                try:
                    metrics = inspect(page, args.url, out, SIZES[size])
                except Exception:
                    page.screenshot(path=out/'failed.png')
                    raise
                report['screens'][size] = {'touch': SIZES[size], 'cards': metrics}
            (root/'metrics.json').write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding='utf8')


if __name__ == '__main__':
    main()
