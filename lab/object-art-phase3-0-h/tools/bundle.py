"""素材の描画コードを、読み込み順どおりに1ファイルへまとめる。中身は書き換えず、つなぐだけ。
  python -B tools/bundle.py          kit/objects.js を作り直す
  python -B tools/bundle.py --check  いまの kit/objects.js が、もとのファイルと一致するか調べる
順番は index.html の <script> から読む。ギャラリー（gallery/）と本編のファイルは入れない。"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'kit' / 'objects.js'


def files():
    """研究室の画面が読む順番のまま、素材のファイルだけを返す"""
    tags = re.findall(r'<script src="([^"?]+)', (ROOT / 'index.html').read_text(encoding='utf-8'))
    return [(ROOT / t).resolve() for t in tags if re.search(r'(^|object-art[^/]*/)art/[\w-]+\.js$', t)]


def text():
    lab = ROOT.parent; out = ['/* 第一章の環境オブジェクト　素材一式（Phase 3.0-H で作成）\n   自動で作ったファイル。直すときは、下に名前のある元のファイルを直し、python -B tools/bundle.py をもう一度動かす。\n   先に要るもの：js/core.js（HV）と js/pen.js（HV.pen）。ほかの研究室のファイルは要らない。使い方は INTEGRATION_GUIDE.md */\n']
    for f in files():
        out.append(f'/* ==== {f.relative_to(lab).as_posix()} ==== */\n' + f.read_text(encoding='utf-8').strip() + '\n;\n')
    return '\n'.join(out)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); new = text()
    if '--check' in sys.argv:
        same = OUT.exists() and OUT.read_text(encoding='utf-8') == new; print('一致' if same else '古い。python -B tools/bundle.py を動かす'); sys.exit(0 if same else 1)
    OUT.parent.mkdir(exist_ok=True); OUT.write_text(new, encoding='utf-8', newline='\n'); print(len(files()), 'ファイル', len(new.encode()) // 1024, 'KB')
