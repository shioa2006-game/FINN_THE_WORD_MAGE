"""資料に使う比較画像を撮る。ゲームの素材には使わない。
  python -B tools/capture.py              すべて（組ごとに同時に撮る。20秒ほど）
  python -B tools/capture.py scene state   一部だけ
docs/ に WebP で保存する。条件はすべてこの表にあり、画像を消しても作り直せる。"""
import base64
import io
import sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from lab import lab, ROOT

OUT = ROOT / 'docs'
V = lambda kind, **o: {'tab': 'versus', 'kind': kind, **o}
M = lambda kind, **o: {'tab': 'magic', 'kind': kind, 't': 1, **o}
S = lambda place, **o: {'tab': 'scene', 'place': place, 't': 1, **o}
# 名前: (列数, [条件…])。1つなら1600幅、複数なら並べて1枚にする
SHEETS = {
    'list': {'overview': (1, [{'tab': 'all', 't': 1}]), 'before': (2, [{'tab': 'all', 't': 1, 'ver': 'now'}, {'tab': 'all', 't': 1}])},
    'versus1': {'versus-village': (2, [V('kite'), V('basket'), V('trunk'), V('flowerbed', st='bloom')]), 'versus-class': (2, [V('broom'), V('globe'), V('dragonbone'), V('candle', st='fire')])},
    'versus2': {'versus-library': (2, [V('dict'), V('rlamp'), V('bowl'), V('ladder')])},
    'kin': {'kin': (2, [{'tab': 'kin', 'kind': k, 'st': s} for k, s in (('basket', 'normal'), ('broom', 'normal'), ('candle', 'fire'), ('flowerbed', 'bloom'), ('kite', 'normal'), ('ladder', 'normal'))])},
    'people': {'people': (1, [{'tab': 'people'}]), 'scale': (2, [{'tab': 'people', 'duo': 2}, {'tab': 'people', 'duo': 2, 'pct': 130, 'grow': 'who'}, {'tab': 'people', 'duo': 2, 'pct': 145, 'grow': 'all'}, {'tab': 'people', 'duo': 5}]), 'flight': (1, [{'tab': 'people', 'duo': 12}])},
    'scene': {'library': (1, [S('library', plan='more')]), 'class': (1, [S('class', plan='more')]), 'scenes': (2, [S('village', plan='more'), S('court', plan='more'), S('class', ver='temp'), S('class'), S('library', ver='temp'), S('library')])},
    'state': {'magic-village': (2, [M('kite'), M('basket'), M('trunk'), M('flowerbed')]), 'magic-class': (2, [M('broom'), M('globe'), M('dragonbone'), M('candle')]), 'magic-library': (2, [M('dict'), M('rlamp'), M('bowl'), M('ladder')])},
    'touch': {'touch': (2, [{'tab': 'touch', 'kind': 'trunk', 'trial': 'bowl', 'how': 'now'}, {'tab': 'touch', 'kind': 'bowl', 'trial': 'bowl'}, {'tab': 'touch', 'kind': 'dragonbone', 'trial': 'pot', 'how': 'now'}, {'tab': 'touch', 'kind': 'dict', 'trial': 'pot'}])},
}


def shoot(group):
    done = []
    with lab(1600, 900) as page:
        for name, (cols, cases) in SHEETS[group].items():
            shots = []
            for o in cases:
                data = page.evaluate("o => { lab.render(o); return document.getElementById('picture').toDataURL('image/png'); }", o)
                shots.append(Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGB'))
            if cols == 1:
                sheet = shots[0].resize((1600, 900), Image.LANCZOS)
            else:
                w, h, gap = 960, 540, 6; sheet = Image.new('RGB', (w * cols + gap * (cols - 1), (h + gap) * -(-len(shots) // cols) - gap), '#3a3048')
                for i, im in enumerate(shots):
                    sheet.paste(im.resize((w, h), Image.LANCZOS), (i % cols * (w + gap), i // cols * (h + gap)))
            path = OUT / f'{name}.webp'; sheet.save(path, quality=80, method=4); done.append(f'{path.name} {sheet.width}×{sheet.height} {path.stat().st_size // 1024}KiB')
        if page.errors:
            raise RuntimeError(page.errors[:3])
    return done


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); OUT.mkdir(exist_ok=True)
    with ThreadPoolExecutor(3) as pool:
        for rows in pool.map(shoot, sys.argv[1:] or list(SHEETS)):
            print('\n'.join(rows), flush=True)
