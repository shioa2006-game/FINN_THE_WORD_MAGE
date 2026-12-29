"""art/ の部品を、本編へ渡す1つのファイル kit/magic.js にまとめる。
  python -B tools/bundle.py          作る
  python -B tools/bundle.py --check  kit が art と一致しているかだけ調べる"""
import subprocess
import sys

from page import ART, LAB

OUT = LAB / 'kit' / 'magic.js'


def text():
    head = '/* 『言葉の魔法使いフィン』 魔法の見た目（Phase 4.3）。window.MagicArt\n   このファイルは tools/bundle.py が art/ から作る。直すときは art/ を直して作り直す。\n   先に要るもの：ObjectArt（lab/object-art-phase3-0-h/kit/objects.js）、ObjectArt.vivid（lab/visual-polish-phase4-2/kit/vivid.js）、HV.pen・HV.objects・HV.castArt・HV.stage\n   使い方と本編への差し込み方は INTEGRATION_GUIDE.md */\n'
    return head + ''.join(f'\n// ==== {a}.js ====\n' + (LAB / 'art' / f'{a}.js').read_text(encoding='utf-8').strip() + '\n' for a in ART if (LAB / 'art' / f'{a}.js').exists())


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    new = text()
    if '--check' in sys.argv:
        same = OUT.exists() and OUT.read_text(encoding='utf-8') == new
        print('kit は art と一致' if same else 'kit が古い。tools/bundle.py を実行する')
        sys.exit(not same)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(new, encoding='utf-8', newline='\n')
    subprocess.run(['node', '--check', str(OUT)], check=True)
    print(OUT.name, round(len(new.encode()) / 1024), 'KB')
