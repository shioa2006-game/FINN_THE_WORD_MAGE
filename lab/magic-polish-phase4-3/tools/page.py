"""stage.html（左右の画面に入る舞台）の読み込み順を、いまの本編 index.html から作り直す。本編のファイルの並びが変わったときに使う。
  python -B tools/page.py"""
import re
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[1]
ROOT = LAB.parents[1]
HOST = {'js/stage.js', 'js/magic.js', 'js/fx.js', 'js/plates.js'}
ART = ['base', 'matter', 'form', 'skin', 'wear', 'fire', 'soot', 'bolt', 'water', 'cold', 'air', 'plant', 'stone', 'light', 'life', 'small', 'spell', 'burst', 'events']
GALLERY = ['game', 'pane']


def scripts():
    for src in re.findall(r'<script defer src="([^"]+)"', (ROOT / 'index.html').read_text(encoding='utf-8')):
        name = src.split('?')[0]
        # このページでは配布版の代わりに、同じ順の原画を下で一度だけ読む。
        if name.endswith('/magic-polish-phase4-3/kit/magic.js'):
            continue
        yield 'gallery/host/' + src[3:] if name in HOST else '../../' + src


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    page = LAB / 'stage.html'
    text = page.read_text(encoding='utf-8')
    host = '\n'.join(f'<script src="{s}"></script>' for s in scripts())
    art = '\n'.join(f'<script src="art/{a}.js?v=0.3.0"></script>' for a in ART if (LAB / 'art' / f'{a}.js').exists())
    gal = '\n'.join(f'<script src="gallery/{a}.js"></script>' for a in GALLERY if (LAB / 'gallery' / f'{a}.js').exists())
    for tag, body in (('本編', host), ('制作物', art), ('比較の道具', gal)):
        text = re.sub(rf'(<!-- {tag}ここから[^>]*-->\n).*?(<!-- {tag}ここまで -->)', lambda m: m[1] + body + '\n' + m[2], text, flags=re.S)
    page.write_text(text, encoding='utf-8', newline='\n')
    print(host.count('<script'), art.count('<script'), gal.count('<script'))
