"""art/ の作画を、読みこみ順に一つへまとめる。kit/ch2-objects.js は生成物（手で直さない）。
  python -B tools/bundle.py [--check]"""
import sys
from pathlib import Path
ROOM = Path(__file__).resolve().parents[1]
ORDER = ['base', 'lost', 'tower', 'bells', 'homes', 'mirrors', 'table', 'lake', 'hearth', 'winter', 'mirage']
HEAD = '/* 第二章の環境オブジェクト（Phase 5.3-A-1、生成物）。もとは lab/content-phase5-3-a1/art/。直すときは もとを直して tools/bundle.py。\n   先に読むもの：js/core.js → js/pen.js → object-art-phase3-0-h/kit/objects.js → visual-polish-phase4-2/kit/vivid.js */\n'
text = HEAD + '\n'.join((ROOM / 'art' / f'{n}.js').read_text(encoding='utf-8').strip() for n in ORDER) + '\n'
out = ROOM / 'kit' / 'ch2-objects.js'; sys.stdout.reconfigure(encoding='utf-8')
if '--check' in sys.argv:
    same = out.exists() and out.read_text(encoding='utf-8') == text; print('一致' if same else 'もとと ちがう'); sys.exit(not same)
out.write_text(text, encoding='utf-8', newline='\n'); print(out.name, len(text.encode()), 'B')
