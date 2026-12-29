"""本編へ組み込んだ状態を、手もとに仮に作る。本編のファイルは変えず、写しを tmp/magic-lab/trial/ に置く（git の対象外）。
  python -B tools/trial.py            写しを作る
  python -B tools/trial.py show 名前   写しの中の道具を動かす。例）play.py main - 40
  python -B tools/trial.py seen       通しプレイ2通りと寄り道を流し、起きた着弾の名前を tmp/magic-lab/seen.json に書く（約1分半）
統合済みなら配布ファイルの場所と数を調べる。統合前に限って接続を加える。"""
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[1]
ROOT = LAB.parents[1]
DEST = ROOT / 'tmp' / 'magic-lab' / 'trial'
LINE = '<script defer src="lab/magic-polish-phase4-3/kit/magic.js?v=4.3"></script>'
AFTER = 'js/pen.js'  # 筆（HV.pen）と 4.2 の筆（ObjectArt.vivid）のあと、舞台（js/stage.js）の前


def build():
    names = subprocess.run(['git', 'ls-files', '-z', '--', 'index.html', 'js', 'css', 'lab', 'tools', 'assets'], cwd=ROOT, capture_output=True, check=True).stdout.decode('utf-8').split('\0')
    n = 0
    for name in filter(None, names):
        src, to = ROOT / name, DEST / name
        if src.suffix.lower() in {'.md', '.gif'} or '/images/' in name and 'magic-polish' in name or not src.exists():
            continue
        to.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, to)
        n += 1
    page = DEST / 'index.html'
    text = page.read_text(encoding='utf-8')
    tags = re.findall(r'<script defer src="[^"]+"[^>]*></script>', text)
    order = [re.search(r'src="([^"?]+)', t)[1] for t in tags]
    at = max(order.index(AFTER), next(i for i, s in enumerate(order) if s.endswith('vivid.js')))
    assert at < order.index('js/stage.js'), '読み込みの順が変わった。INTEGRATION_GUIDE.md の表を見直す'
    kit = 'lab/magic-polish-phase4-3/kit/magic.js'
    if kit in order:
        assert order.count(kit) == 1 and at < order.index(kit) < order.index('js/stage.js')
    else:
        page.write_text(text.replace(tags[at], tags[at] + '\n' + LINE, 1), encoding='utf-8', newline='\n')
        for f in (LAB / 'gallery' / 'host').glob('*.js'):
            shutil.copyfile(f, DEST / 'js' / f.name)
    shutil.copytree(LAB / 'kit', DEST / LAB.relative_to(ROOT) / 'kit', dirs_exist_ok=True)
    print(n, 'ファイル。配布版の場所　', order[at], 'の次')


def play(*args, **o):
    temp = ROOT / 'tmp' / 'magic-lab' / 'temp'  # 途中経過の置き場も分ける。ほかの人の通しプレイの記録に触れない
    temp.mkdir(parents=True, exist_ok=True)
    env = {**os.environ, 'TEMP': str(temp), 'TMP': str(temp), 'TMPDIR': str(temp), 'PYTHONIOENCODING': 'utf-8'}
    return subprocess.Popen([sys.executable, '-B', str(DEST / 'tools' / args[0]), *args[1:]], env=env, **o)


# 着弾の名前を1度ずつ、検査用のコンソールに出す。写しの中だけで使う
WATCH = "(()=>{const F=HV.fx,ev=F.ev,had=new Set();F.ev=(n,...a)=>{if(!had.has(n)){had.add(n);console.info('SEEN='+n+';')}return ev(n,...a)}})()"


def seen():
    page = DEST / 'index.html'
    text = page.read_text(encoding='utf-8')
    (DEST / 'js' / 'watch.js').write_text(WATCH, encoding='utf-8')
    page.write_text(re.sub(r'(<script defer src="js/main\.js)', r'<script defer src="js/watch.js"></script>\n\1', text, count=1), encoding='utf-8')
    # 記録用の行は試験用の写しだけに加え、実際のページ例外と区別する。
    copies = {}
    try:
        for name in ('play.py', 'free.py'):
            f = DEST / 'tools' / name
            copies[f] = body = f.read_text(encoding='utf-8')
            assert body.count('pg.goto(u)') == 1
            listen = "pg.on('console',lambda m:print(m.text) if m.text.startswith('SEEN=') else None); "
            f.write_text(body.replace('pg.goto(u)', listen + 'pg.goto(u)'),encoding='utf-8')
        o = dict(stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf-8')
        ps = [play('play.py', 'main', '-', '40', **o), play('play.py', 'alt', '-', '40', **o)]
        logs = [q.communicate()[0] for q in ps]
        logs.append(play('free.py', **o).communicate()[0])
    finally:
        page.write_text(text, encoding='utf-8')
        for f, body in copies.items():
            f.write_text(body, encoding='utf-8')
    for log in logs:
        assert not any(line.startswith(('ERR','✗','LOG')) for line in log.splitlines()), log[-1400:]
    assert all('おわり zz' in v for v in logs[:2]) and 'まとめ →' in logs[2], [v[-400:] for v in logs]
    ends = [line for log in logs for line in log.splitlines() if line.startswith(('おわり', '✗'))]
    names = sorted({n for log in logs for n in re.findall(r'SEEN=(\w+);', log)})
    (DEST.parent / 'seen.json').write_text(json.dumps({'from': 'tools/play.py main と alt、tools/free.py', 'events': names}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
    print(len(names), '種', ' '.join(names))
    print(*ends, sep='\n')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if len(sys.argv) > 2 and sys.argv[1] == 'show':
        sys.exit(play(*sys.argv[2:]).wait())
    build()
    if sys.argv[1:] == ['seen']:
        seen()
