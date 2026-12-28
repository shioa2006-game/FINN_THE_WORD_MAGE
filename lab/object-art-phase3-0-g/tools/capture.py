"""資料に使う比較画像を撮る。ゲームの素材には使わない。
  python -B tools/capture.py     docs/images に WebP で保存する（10秒ほど）"""
import base64
import io
import sys
from PIL import Image
from lab import lab, ROOT

OUT = ROOT / 'docs' / 'images'
P = lambda spot, **o: {'tab': 'place', 'spot': spot, 'ver': 'both', **o}
SHEETS = {'overview': (1, [{'tab': 'all'}]), 'before-after': (1, [{'tab': 'all', 'ver': 'both'}]), 'place': (2, [P('kite'), P('kite', after=True), P('pumpkin'), P('pumpkin', after=True), P('lamp'), P('lamp', after=True)]),
          'state-roofkite': (1, [{'tab': 'state', 'kind': 'roofkite'}]), 'state-oldlamp': (1, [{'tab': 'state', 'kind': 'oldlamp'}]), 'state-pumpkin': (1, [{'tab': 'state', 'kind': 'pumpkin'}]), 'scale': (1, [{'tab': 'scale'}]), 'small': (1, [{'tab': 'small', 'bg': 'pave', 'ring': True}])}

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); OUT.mkdir(parents=True, exist_ok=True)
    with lab(1600, 900) as page:
        for name, (cols, cases) in SHEETS.items():
            shots = [Image.open(io.BytesIO(base64.b64decode(page.evaluate("o => { lab.render(o); return document.getElementById('picture').toDataURL('image/png'); }", o).split(',')[1]))).convert('RGB') for o in cases]
            w = 1600 if cols == 1 else 960; h, gap = w * 9 // 16, 6; sheet = Image.new('RGB', (w * cols + gap * (cols - 1), (h + gap) * -(-len(shots) // cols) - gap), '#3a3048')
            for i, im in enumerate(shots):
                sheet.paste(im.resize((w, h), Image.LANCZOS), (i % cols * (w + gap), i // cols * (h + gap)))
            path = OUT / f'{name}.webp'; sheet.save(path, quality=80, method=4); print(f'{path.name} {sheet.width}×{sheet.height} {path.stat().st_size // 1024}KiB')
        if page.errors:
            print('エラー', page.errors[:3]); sys.exit(1)
