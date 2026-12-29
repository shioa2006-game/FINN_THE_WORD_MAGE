"""描画コードを、読み込み順どおりに1ファイル（kit/vivid.js）へまとめる。中身は書き換えず、つなぐだけ。
  python -B tools/bundle.py          作り直す
  python -B tools/bundle.py --check  いまの kit/vivid.js が、もとの art/ と一致するか調べる"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'kit' / 'vivid.js'


def files():
    return [ROOT / f for f in re.findall(r'<script src="(art/[\w-]+\.js)"', (ROOT / 'index.html').read_text(encoding='utf-8'))]


def text():
    head = ('/* 第一章のビジュアル強化　素材一式（Phase 4.2）\n   自動で作ったファイル。直すときは art/ の元のファイルを直し、python -B tools/bundle.py をもう一度動かす。\n'
            '   先に要るもの：lab/object-art-phase3-0-h/kit/objects.js（window.ObjectArt）。つなぎ方は INTEGRATION_GUIDE.md */\n')
    return head + '\n'.join(f'/* ==== {f.relative_to(ROOT).as_posix()} ==== */\n' + f.read_text(encoding='utf-8').strip() + '\n;\n' for f in files())


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    new = text()
    if '--check' in sys.argv:
        same = OUT.exists() and OUT.read_text(encoding='utf-8') == new
        print('一致' if same else '古い。python -B tools/bundle.py を動かす')
        sys.exit(0 if same else 1)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(new, encoding='utf-8', newline='\n')
    print(len(files()), 'ファイル', len(new.encode()) // 1024, 'KB')
