"""資料に使う比較画像を撮る。ゲームの素材には使わない。
  python -B tools/capture.py              すべて（組ごとに同時に撮る。20秒ほど）
  python -B tools/capture.py rock ice      一部だけ
docs/images に WebP で保存する。条件はすべてこの表にあり、画像を消しても作り直せる。"""
import base64
import io
import sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from lab import lab, ROOT

OUT = ROOT / 'docs' / 'images'
S = lambda kind, **o: {'tab': 'state', 'kind': kind, **o}
L = lambda **o: {'tab': 'light', 'place': 'town', **o}
Z = lambda group, **o: {'tab': 'scale', 'group': group, **o}
M = lambda **o: {'tab': 'small', **o}
R = lambda trial, kind, **o: {'tab': 'reach', 'trial': trial, 'kind': kind, **o}
# 名前: (列数, [条件…])。1つなら1600幅、複数なら並べて1枚にする
SHEETS = {
    'list': {'overview': (1, [{'tab': 'all'}]), 'before-after': (2, [{'tab': 'all', 'ver': 'prev'}, {'tab': 'all'}]), 'role': (1, [{'tab': 'role'}])},
    'rock': {'rock-steps': (1, [{'tab': 'rock', 'rock': 'step'}]), 'rock-numbers': (1, [{'tab': 'rock', 'rock': 'pair'}]), 'rock-stone': (1, [{'tab': 'rock', 'rock': 'stone'}])},
    'ice': {'ice-all': (1, [{'tab': 'ice'}]), 'ice-before-after': (1, [{'tab': 'ice', 'ver': 'both'}])},
    'state1': {'state-nature': (2, [S('bush'), S('log'), S('rock'), S('flowerbed')]), 'state-wood': (2, [S('crate'), S('chair'), S('cart'), S('broom')])},
    'state2': {'state-small': (2, [S('book'), S('teacup'), S('basket'), S('candle')]), 'state-school': (2, [S('globe'), S('bowl'), S('dragonbone'), S('rlamp')])},
    'mix': {'mix': (1, [{'tab': 'mix'}]), 'thaw': (1, [{'tab': 'mix', 'mix': 'thaw'}])},
    'scale1': {'scale-145': (2, [Z('house'), Z('hand')]), 'scale-steps': (3, [Z('house', pct=p) for p in (100, 130, 145)])},
    'scale2': {'scale-motion': (1, [Z('hand', by='motion')])},
    'light1': {'light-town': (3, [L(time='day'), L(time='dusk'), L(time='night'), L(time='night', lit='lamp'), L(time='night', lit='magic'), L(time='night', lit='lamp', front='lit')])},
    'light2': {'light-front': (2, [L(time='night', lit='lamp', ver='prev'), L(time='night', lit='lamp', front='lit')]), 'light-hill': (2, [L(place='hill', time='night', lit='magic'), L(place='hill', time='night', lit='magic', front='lit')])},
    'lamp': {'lamp-plans': (3, [{'tab': 'lamp', 'plan': p, 'cover': True, 'time': 'day'} for p in ('now', 'sign', 'both')])},
    'small': {'small-day': (1, [M(bg='grass')]), 'small-night': (1, [M(bg='night', st='ice')]), 'small-select': (2, [M(bg='pave'), M(bg='pave', ring=True)])},
    'reach': {'reach-shapes': (2, [R('ladder', 'ladder'), R('chair', 'chair'), R('cart', 'cart'), R('bowl', 'bowl')]), 'reach-how': (3, [R('ladder', 'ladder', how=h) for h in ('now', 'touch', 'reach')])},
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
                w = {2: 960, 3: 800}[cols]; h, gap = w * 9 // 16, 6; sheet = Image.new('RGB', (w * cols + gap * (cols - 1), (h + gap) * -(-len(shots) // cols) - gap), '#3a3048')
                for i, im in enumerate(shots):
                    sheet.paste(im.resize((w, h), Image.LANCZOS), (i % cols * (w + gap), i // cols * (h + gap)))
            path = OUT / f'{name}.webp'; sheet.save(path, quality=80, method=4); done.append(f'{path.name} {sheet.width}×{sheet.height} {path.stat().st_size // 1024}KiB')
        if page.errors:
            raise RuntimeError(page.errors[:3])
    return done


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); OUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        for rows in pool.map(shoot, sys.argv[1:] or list(SHEETS)):
            print('\n'.join(rows), flush=True)
