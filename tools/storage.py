"""作業場所の論理サイズを調べる。変更・削除・レポートの自動保存はしない。"""
import argparse
from collections import defaultdict
import hashlib
import json
import os
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
PICTURES = {'.png', '.webp', '.jpg', '.jpeg', '.gif', '.avif'}
MOVIES = {'.webm', '.mp4', '.mov', '.mkv'}
SKIP = {'battle-balance-phase4-5', 'beyond9_ck', '.auth', '.git', '.ssh', '.env'}


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT).decode('utf-8')


def other_trees():
    result = []
    for field in git('worktree', 'list', '--porcelain', '-z').split('\0'):
        if field.startswith('worktree '):
            path = Path(field[9:]).resolve()
            if path != ROOT and ROOT in path.parents:
                result.append(path.relative_to(ROOT).as_posix() + '/')
    return tuple(result)


def snapshot():
    """隠しファイルを含む。ジャンクション、リンクは二重計上せず追わない。"""
    sizes, skipped = {}, []

    def visit(directory):
        try:
            with os.scandir(directory) as children:
                for f in children:
                    key = Path(f.path).relative_to(ROOT).as_posix()
                    try:
                        st = f.stat(follow_symlinks=False)
                        if f.is_symlink() or getattr(st, 'st_file_attributes', 0) & 1024:
                            skipped.append(key)
                        elif f.is_dir(follow_symlinks=False):
                            visit(f.path)
                        elif f.is_file(follow_symlinks=False):
                            sizes[key] = st.st_size
                    except OSError:
                        skipped.append(key)
        except OSError:
            skipped.append(Path(directory).relative_to(ROOT).as_posix())

    visit(ROOT)
    return sizes, skipped


def summary(rows):
    table = defaultdict(lambda: [0, 0])
    for name, size in rows:
        table[name][0] += 1
        table[name][1] += size
    return dict(sorted(table.items(), key=lambda item: (-item[1][1], item[0])))


def inventory(sizes, tracked, untracked, top=50):
    def state(k):
        if k.startswith('.git/'):
            return '.git'
        if k in tracked:
            return '追跡'
        return '未追跡' if k in untracked else '除外'

    def folder(k, depth=1):
        parts = k.split('/')
        return '/'.join(parts[:min(len(parts)-1, depth)]) or '(root)'

    def kind(k):
        p = Path(k)
        ext = p.suffix.lower()
        if ext in MOVIES:
            return '動画'
        if ext in PICTURES:
            if p.name == 'reference.png':
                return '原画とそのコピー'
            if ('lab/object-render-bench/image/' in k
                    or k.endswith('lab/background-courtyard-phase3-1/academy.webp')):
                return '描画用画像'
            if k.startswith(('tmp/', '.migration/')):
                return '作業用画像・複製'
            return '資料画像・画面等'
        if ext == '.json' and k.startswith(('lab/', 'docs/')):
            return '計測・資料等のJSON'
        if ext in {'.tar', '.zip', '.gz', '.7z'}:
            return 'アーカイブ'
        return 'その他'

    work = {k: n for k, n in sizes.items() if not k.startswith('.git/')}
    return {
        '合計': {'全体': [len(sizes), sum(sizes.values())]},
        '管理別': summary((state(k), n) for k, n in sizes.items()),
        '直下': summary((folder(k), n) for k, n in sizes.items()),
        'フォルダ': summary((folder(k, 2), n) for k, n in sizes.items()),
        'Git内部': summary((folder(k, 2), n) for k, n in sizes.items() if k not in work),
        '拡張子（.git以外）': summary((Path(k).suffix.lower() or 'なし', n) for k, n in work.items()),
        '用途の目安（.git以外）': summary((kind(k), n) for k, n in work.items()),
        '大きい順': {k: [1, sizes[k]] for k in sorted(sizes, key=lambda k: (-sizes[k], k))[:top]},
    }


def duplicates(sizes, protected):
    """既知の画像・動画・コードのみ。同一容量の候補をSHA-256で比較。"""
    files, matches, skipped = defaultdict(list), defaultdict(list), []
    types = PICTURES | MOVIES | {'.js', '.html', '.css', '.py', '.cjs', '.mjs'}
    for k, n in sizes.items():
        p = Path(k)
        if (not k.startswith(protected) and not SKIP.intersection(p.parts)
                and p.suffix.lower() in types and n):
            files[n].append(k)
    for n, keys in files.items():
        if len(keys) < 2:
            continue
        for k in keys:
            try:
                h = hashlib.sha256()
                with (ROOT / k).open('rb') as f:
                    for block in iter(lambda: f.read(256 * 1024), b''):
                        h.update(block)
                matches[n, h.hexdigest()].append(k)
            except OSError:
                skipped.append(k)
    groups = [(n, sorted(names)) for (n, _), names in matches.items() if len(names) > 1]
    return sorted(groups, reverse=True), skipped


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--json', action='store_true', help='JSONで標準出力。各集計は [件数, bytes]')
    parser.add_argument('--duplicates', action='store_true', help='作業ツリー等を除いて重複候補を照合')
    parser.add_argument('--top', default=50, type=int)
    args = parser.parse_args()
    tracked = set(git('ls-files', '-z').split('\0'))
    untracked = set(git('ls-files', '--others', '--exclude-standard', '-z').split('\0'))
    sizes, skipped = snapshot()
    report = inventory(sizes, tracked, untracked, max(0, args.top))
    if args.duplicates:
        groups, errors = duplicates(sizes, other_trees())
        skipped += errors
        report['同じ内容の候補（先頭以外の合計・削除可否は別途判断）'] = {
            ' | '.join(names): [len(names)-1, n*(len(names)-1)] for n, names in groups}
    if args.json:
        print(json.dumps(dict(report, 未集計=skipped), ensure_ascii=False, indent=2))
    else:
        for name, rows in report.items():
            print('\n' + name)
            for title, (count, size) in rows.items():
                print(f'{count:6d} {size:14,d} B {size/1048576:9.2f} MiB  {title}')
        for path in skipped:
            print('未集計', path)


if __name__ == '__main__':
    main()
