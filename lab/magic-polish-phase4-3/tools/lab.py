"""研究室のページを Microsoft Edge（画面なし）で開く共通の口。ほかの道具から読む。"""
import base64
import sys
from contextlib import contextmanager
from pathlib import Path

from playwright.sync_api import sync_playwright

LAB = Path(__file__).resolve().parents[1]
ROOT = LAB.parents[1]
OUT = ROOT / 'tmp' / 'magic-lab'
sys.dont_write_bytecode = True
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

# 紙面の部品。Lab で描いた画面から、対象を中心に切り出して並べる
PAPER = r"""
window.Sheet = (cols, rows, w, h, {left = 0, top = 0, cap = 22, title = ''} = {}) => {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), {G, view} = Lab, face = '"BIZ UDPGothic","Yu Gothic UI",sans-serif';
  top += title ? 40 : 4; cv.width = left + cols * (w + 6) + 6; cv.height = top + rows * (h + cap + 4) + 6;
  c.fillStyle = '#f6f1e6'; c.fillRect(0, 0, cv.width, cv.height); c.imageSmoothingQuality = 'high';
  const word = (s, x, y, size = 15, col = '#2b2440', align = 'left') => { c.font = `600 ${size}px ${face}`; c.fillStyle = col; c.textAlign = align; c.fillText(s, x, y); };
  if (title) { c.fillStyle = '#182f48'; c.fillRect(0, 0, cv.width, 34); word(title, 12, 24, 18, '#fff6de'); }
  const at = (i, j) => [left + 6 + i * (w + 6), top + j * (h + cap + 4)];
  return {
    c, word, at, w, h,
    shot(i, j, cx, cy, span, label = '', col) { const [x, y] = at(i, j), [a, b, p, q] = Lab.rect(cx - span / 2, cy - span * h / w / 2, span, span * h / w); c.drawImage(view, a, b, p, q, x, y, w, h); if (label) word(label, x + w / 2, y + h + 16, 14, col, 'center'); },
    row(j, a, b = '') { const [, y] = at(0, j); word(a, 8, y + h / 2, 16); if (b) word(b, 8, y + h / 2 + 20, 12, '#6b6480'); },
    url: (t = 'image/png', q) => cv.toDataURL(t, q)
  };
};
"""


@contextmanager
def lab(view='1600x900', dpr=1.5, size=(1500, 1000), touch=False, query='', kit=False, args=()):
    """研究室を開いて (page, errors) を渡す。kit=True … art/ の代わりに、まとめた kit/magic.js を読む"""
    errors = []
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge', args=list(args)) as browser:
        page = browser.new_page(viewport=dict(width=size[0], height=size[1]), device_scale_factor=1, has_touch=touch)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('requestfailed', lambda r: errors.append('読込失敗 ' + r.url))
        if kit:
            text = (LAB / 'kit' / 'magic.js').read_text(encoding='utf-8')
            page.route('**/magic-polish-phase4-3/art/*.js*', lambda r: r.fulfill(body=text if r.request.url.split('?')[0].endswith('/base.js') else '', content_type='text/javascript'))
        page.goto((LAB / 'stage.html').as_uri() + f'?tool&view={view}&dpr={dpr}{query}')
        page.wait_for_function('typeof Lab!=="undefined"')
        page.evaluate(PAPER)
        yield page, errors


def save(url, path):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(base64.b64decode(url.split(',', 1)[1]))
    return path
