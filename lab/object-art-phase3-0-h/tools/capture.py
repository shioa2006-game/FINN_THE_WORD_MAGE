"""資料に使う比較画像を撮る。ゲームの素材には使わない。
  python -B tools/capture.py [名前 …]     docs/images に WebP で保存する（全部で30秒ほど）
game は、本編のページに 3.0-H を差し込んだ試運転の前後（tools/rehearse.py）。本編のファイルは変えない。"""
import base64
import io
import sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from lab import lab, ROOT
import rehearse  # 統合したあとは、差し込む前後の比較を撮れない。game の画像は撮り直さずに残す

OUT = ROOT / 'docs' / 'images'
P = lambda spot, **o: {'tab': 'place', 'spot': spot, **o}
S = lambda *k: [{'tab': 'state', 'kind': q} for q in k]
UNIT = {'2': ['box', 'easel', 'nameplate', 'scroll', 'feather', 'torch'], '3': ['soup', 'roast', 'dough'], '4': ['sunflower', 'tulip', 'fern', 'cactus'], '5': ['anvil', 'can', 'sack', 'musicbox', 'brooch', 'duck'], '6': ['gravestone', 'pillar', 'bigkabu', 'mushroom', 'mushring'], '7': ['hedge', 'bigtree']}
SPOTS = ['greenhouse', 'forest', 'gorge', 'ruin1', 'hall', 'lounge', 'town']
SHEETS = {'overview': (1, [{'tab': 'new'}]), 'all': (1, [{'tab': 'all'}]), 'before-after': (1, [{'tab': 'new', 'ver': 'both'}]), **{f'state-unit{n}': (2, S(*k)) for n, k in UNIT.items()},
          'mix': (2, [{'tab': 'state', 'kind': k, 'mix': 'mix'} for k in ('sunflower', 'torch', 'soup', 'hedge', 'mushroom', 'dough')]), 'variety': (1, [{'tab': 'variety'}]), 'parts': (1, [{'tab': 'parts'}]),
          'place': (2, [P(k, ver='both', after=True) for k in SPOTS] + [P('forest', ver='both')]), 'night': (2, [P(k, time='night', after=True) for k in ('greenhouse', 'forest', 'ruin1', 'hall')]),
          'scale': (2, [{'tab': 'scale', 'cat': 'u' + n} for n in UNIT]), 'scale-percent': (2, [{'tab': 'scale', 'cat': c, 'pct': p} for c in ('u5', 'u7') for p in (100, 145)]), 'small': (2, [{'tab': 'small', 'bg': 'pave'}, {'tab': 'small', 'bg': 'pave', 'ring': True}, {'tab': 'small', 'bg': 'night'}, {'tab': 'small', 'bg': 'paper', 'grey': True}]),
          'reach': (2, [{'tab': 'reach', 'kind': k} for k in ('easel', 'can', 'mushring', 'hedge')])}


def save(name, cols, shots, w):
    h, gap = round(shots[0].height * w / shots[0].width), 6; sheet = Image.new('RGB', (w * cols + gap * (cols - 1), (h + gap) * -(-len(shots) // cols) - gap), '#3a3048')
    for i, im in enumerate(shots):
        sheet.paste(im.resize((w, h), Image.LANCZOS), (i % cols * (w + gap), i // cols * (h + gap)))
    path = OUT / f'{name}.webp'; sheet.save(path, quality=80, method=4); return f'{path.name} {sheet.width}×{sheet.height} {path.stat().st_size // 1024}KiB'


def sheets(names):
    done = []
    with lab(1600, 900) as page:
        for name in names:
            cols, cases = SHEETS[name]; shots = [Image.open(io.BytesIO(base64.b64decode(page.evaluate("o => { lab.render(o); return document.getElementById('picture').toDataURL('image/png'); }", o).split(',')[1]))).convert('RGB') for o in cases]; done.append(save(name, cols, shots, 1600 if cols == 1 else 960))
        return done + [f'エラー {page.errors[:3]}'] * bool(page.errors)


def game(_):
    if rehearse.merged():
        return ['game.webp は残しました（統合したあとは、前後の比較を撮れません）']
    shots = {}
    for how in ('now', 'files'):
        with rehearse.game(how, 1600, 1000) as page:
            for room, step in rehearse.ROOMS.items():
                page.evaluate(rehearse.LOAD, [room, step, True]); page.wait_for_timeout(80); shots[room, how] = Image.open(io.BytesIO(page.locator('#view').screenshot())).convert('RGB')
            if page.errors:
                return [f'エラー {page.errors[:3]}']
    return [save('game', 2, [shots[r, h] for r in rehearse.ROOMS for h in ('now', 'files')], 960)]


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); OUT.mkdir(parents=True, exist_ok=True); want = sys.argv[1:] or [*SHEETS, 'game']; names = [n for n in want if n in SHEETS]
    with ProcessPoolExecutor(4) as pool:
        jobs = [pool.submit(sheets, names[i::3]) for i in range(3) if names[i::3]] + ([pool.submit(game, 0)] if 'game' in want else []); rows = [r for j in jobs for r in j.result()]
    print('\n'.join(rows)); sys.exit(any(r.startswith('エラー') for r in rows))
