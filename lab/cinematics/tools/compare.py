"""二つの制作室の同時刻を原寸で照合する。画像はディスクに残さない。"""
from argparse import ArgumentParser
from base64 import b64decode
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
from stills import URL, sync_playwright

# ポスター、明滅、視線、重なり、カット冒頭・終端。必ず同じ順序でシークする。
POINTS = {
    'home': [0, 1.5, 5.7, 9.51, 10, 15.3, 20.4, 21, 23.3, 24, 25.7, 28.6,
             31.42, 33.6, 34, 37.1, 38.2, 40, 43.4, 44.83, 47.3, 48],
    'departure': [0, .72, 2.9, 4.3, 5.1, 6.1, 8.18, 9.5, 10, 15.3, 19.51,
                  20, 20.78, 22.9, 24.8, 27.4, 32.6, 33, 35.68, 39.3, 40.42, 43]
}


def frame(page, time):
    data = page.evaluate("""t=>{
      const p=studio.player;
      p.seek(t);
      return p.art.canvas.toDataURL().split(',')[1];
    }""", time)
    with Image.open(BytesIO(b64decode(data))) as im:
        assert im.size == (1600, 900)
        return im.convert('RGB')


def compare(pages, movie):
    for calm, text, times in [(False, False, POINTS[movie]), (False, True, POINTS[movie]),
                              (True, True, POINTS[movie][::3])]:
        for p in pages:
            p.evaluate("""([calm,text])=>{
              studio.player.set('calm',calm);
              studio.player.set('text',text);
            }""", [calm, text])
        rows = []
        for t in times:
            diff = ImageChops.difference(*(frame(p, t) for p in pages))
            peak = max(x[1] for x in diff.getextrema())
            mean = sum(ImageStat.Stat(diff).mean) / 3
            rows.append((mean, peak, t))
        print(movie, '静穏', calm, '字幕', text, '件数', len(rows), '一致', sum(not r[1] for r in rows),
              '最大平均差', round(max(rows)[0], 5), '最大階調差', max(r[1] for r in rows))
        bad = [(t, round(m, 5), peak) for m, peak, t in rows if peak > 1]
        if bad:
            print('拡大確認が必要な時刻・平均差・最大差', bad)
            yield movie


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('before', type=Path, help='比較元の lab/cinematics/index.html')
    parser.add_argument('--movie', choices=POINTS)
    args = parser.parse_args()
    failed = []
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge', args=['--disable-gpu']) as b:
        pages = [b.new_page() for _ in range(2)]
        for movie in ([args.movie] if args.movie else POINTS):
            for p, url in zip(pages, [args.before.resolve().as_uri(), URL]):
                p.goto(url + '?movie=' + movie + '&view=1')
                p.wait_for_function('window.studio?.ready')
                assert p.evaluate('studio.entry.id') == movie
            failed.extend(compare(pages, movie))
    if failed:
        raise SystemExit(1)
