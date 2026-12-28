"""研究室の画面を撮る下見用。
  python -B tools/shot.py 出力先フォルダー 名前=条件 [名前=条件 …]   条件は lab.render に渡す JSON"""
import json, sys
from pathlib import Path
from lab import lab
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
sys.stdout.reconfigure(encoding='utf-8')
with lab(scale=1) as page:
    for a in sys.argv[2:]:
        name, cond = a.split('=', 1); o = json.loads(cond); ms = page.evaluate("o=>{const t=performance.now();window.lab.render(o);return performance.now()-t}", o); page.wait_for_timeout(60); page.screenshot(path=str(out / (name + '.png'))); print(name, round(ms), 'ms')
    print('\n'.join(page.errors) or 'エラーなし')
