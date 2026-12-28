"""資料に使う比較画像を撮る。ゲームの素材には使わない。
  python -B tools/capture.py              すべて（組ごとに同時に撮る。20秒ほど）
  python -B tools/capture.py tree magic   一部だけ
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
    'list': {'overview': (1, [{'tab': 'all', 't': 1}]), 'logs': (1, [{'tab': 'kin', 'kind': 'log'}]), 'nature': (2, [V('bush'), V('rock'), V('stone'), V('log')])},
    'tree': {'tree-45': (1, [V('tree', no={'tree': 45})]), 'trees': (1, [{'tab': 'kin', 'kind': 'tree', 'was': True}])},
    'made': {'structures': (2, [V('well'), V('pole'), V('signpost'), V('cart')]), 'goods': (2, [V('crate'), V('barrel'), V('chair'), V('bookpile'), V('pot'), V('teacup')])},
    'people': {'people': (1, [{'tab': 'people'}]), 'scale': (2, [{'tab': 'people', 'duo': 1}, {'tab': 'people', 'duo': 1, 'pct': 130, 'grow': 'who'}, {'tab': 'people', 'duo': 1, 'pct': 130, 'grow': 'all'}, {'tab': 'people', 'duo': 8}])},
    'scene': {'town': (1, [S('town', plan='more')]), 'lamps': (1, [S('town', time='night', mg={f'pole{i}': 'lit' for i in range(1, 7)})]), 'scenes': (2, [S('village', plan='more'), S('hill', plan='more', time='dusk'), S('class', plan='more'), S('forest', plan='more')])},
    'magic': {'magic': (2, [M('well'), M('pole'), M('crate'), M('pot'), M('signpost'), M('teacup')])},
    'matter': {'materials': (2, [{'tab': 'matter', 'stuff': k} for k in ('wood', 'stone', 'metal', 'china', 'glass', 'hide', 'paper', 'plant')])},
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
            path = OUT / f'{name}.webp'; sheet.save(path, quality=80, method=6); done.append(f'{path.name} {sheet.width}×{sheet.height} {path.stat().st_size // 1024}KiB')
        if page.errors:
            raise RuntimeError(page.errors[:3])
    return done


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); OUT.mkdir(exist_ok=True)
    with ThreadPoolExecutor(3) as pool:
        for rows in pool.map(shoot, sys.argv[1:] or list(SHEETS)):
            print('\n'.join(rows), flush=True)
