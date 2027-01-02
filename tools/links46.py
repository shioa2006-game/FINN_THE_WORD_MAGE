"""第一章の静的参照を照合する。python -B tools/links46.py [--unlinked]

Git インデックスの名前と作業ツリーを使用。新規資料はステージしてから実行。
外部 URL、実行時に生成する画像、一般の式で作るパスは対象外。ブラウザ試験を併用する。
"""
import argparse
from collections import Counter
from functools import lru_cache
from html import unescape
import json
from pathlib import Path
import posixpath as posix
import re
import subprocess
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SKIP = ('lab/battle-balance-phase4-5/', 'tmp/')
PAGES = 'https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/'
GITHUB = 'https://github.com/shioa2006-game/FINN_THE_WORD_MAGE/'
BENCH = 'lab/object-render-bench/image/manifest.js'
MEDIA = ('.jpg', '.jpeg', '.webp', '.png', '.svg', '.webm', '.mp4', '.gif')
HTML = re.compile(r"""<(?:a|link|script|img|source|iframe|video|audio)\b[^>]*?\s(?:src|href|poster)\s*=\s*["']([^"']+)""", re.I)
CSS = re.compile(r"""url\(\s*['"]?([^)'"\s]+)""", re.I)
# [![画像](小)](大) の外側も拾うため、ラベルの終端から照合。
MARKDOWN = re.compile(r'\]\(([^)\s]+)(?:\s+"[^"]*")?\)')
ASSIGN = re.compile(r"""[.](?:src|href)\s*=\s*(['"\x60])([^'"\x60]+)\1(?!\s*\+)""")
IMPORT = re.compile(r"""(?:require\s*\(|import\s*\(|from\s+|import\s+)['"](\.{1,2}/[^'"]+)['"]""")
# 当リポジトリのテストで使う URL・リポジトリ起点の読み込み。出力パスは含めない。
PYTHON = re.compile(r"""['"]((?:/?(?:lab|js|css)/|\.\.?/)[-\w./]+\.(?:html|js|css)|\.\./[-\w]+/|index\.html|sheet\.html)(?=\?|['"])""")


@lru_cache(maxsize=None)
def anchors(name):
    """明示した ID と、現行資料の Markdown 見出しに対応する GitHub 形式の断片。"""
    source = (ROOT / name).read_text('utf-8-sig')
    ids = set(re.findall(r"""<(?:a|h[1-6])\b[^>]*\b(?:id|name)=["']([^"']+)""", source))
    for heading in re.findall(r'^#{1,6} +(.+)$', source, re.M):
        ids.add(re.sub(r'[^\w -]', '', heading.lower()).replace(' ', '-'))
    return ids, len(source.splitlines())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--unlinked', action='store_true', help='個別の直接参照を検出できない画像・動画を表示')
    args = parser.parse_args()
    listing = subprocess.check_output(
        ['git', 'ls-files', '-z', '--', '.', *(':!' + prefix + '**' for prefix in SKIP)], cwd=ROOT)
    tracked = set(listing.decode('utf-8').rstrip('\0').split('\0'))
    files = {name for name in tracked if (ROOT / name).is_file()}
    dirs = {'.'}
    for name in files:
        while '/' in name:
            name = posix.dirname(name)
            dirs.add(name)
    errors = {f'追跡ファイルなし {name}' for name in tracked - files}
    counts = Counter()
    targets = set()
    live = set()

    def check(origin, href, kind, base=None):
        href = unescape(href)
        web = href.startswith(PAGES)
        for prefix in (PAGES, GITHUB + 'blob/main/', GITHUB + 'tree/main/'):
            if href.startswith(prefix):
                href, base = href[len(prefix):], ''
                break
        url = urlsplit(href)
        if url.scheme or url.netloc or href.startswith('//'):
            return
        if base is None:
            base = posix.dirname(origin)
        dest = posix.normpath(posix.join(base, unquote(url.path))) if url.path or web else origin
        if (dest + '/').startswith(SKIP):
            counts['対象外'] += 1
            return
        if (web or kind in ('HTML', 'JS')) and dest in dirs:
            dest = posix.normpath(posix.join(dest, 'index.html'))
        counts[kind] += 1
        if dest not in files and dest not in dirs:
            errors.add(f'{origin} → {dest}')
            return
        targets.add(dest)
        if origin == 'index.html' and dest.startswith('lab/'):
            live.add(dest)
        if url.fragment and dest in files and dest.endswith(('.md', '.js', '.cjs', '.py')):
            fragment = unquote(url.fragment)
            lines = re.fullmatch(r'L(\d+)(?:-L?(\d+))?', fragment)
            if not lines and not dest.endswith('.md'):
                return
            counts['資料内ID'] += 1
            ids, size = anchors(dest)
            if lines:
                if not 1 <= int(lines[1]) <= int(lines[2] or lines[1]) <= size:
                    errors.add(f'{origin} → {dest}#{fragment}')
            elif fragment not in ids:
                errors.add(f'{origin} → {dest}#{url.fragment}')

    for origin in sorted(files):
        ext = posix.splitext(origin)[1]
        if ext not in ('.md', '.html', '.js', '.cjs', '.mjs', '.css', '.py'):
            continue
        src = (ROOT / origin).read_text('utf-8-sig')
        if ext == '.md':
            src = re.sub(r'(?ms)^ *(\x60{3,}|~{3,}).*?^ *\1 *$', '', src)
            src = re.sub(r'\x60[^\x60\n]+\x60', 'CODE', src)
            for href in MARKDOWN.findall(src):
                check(origin, href, 'Markdown')
        if ext in ('.html', '.md'):
            # iframe の試写ページも、ブラウザ同様に base の相対位置で読む。
            base_tag = re.search(r"""<base\b[^>]*?\bhref=["']([^"']+)""", src, re.I) if ext == '.html' else None
            base = posix.join(posix.dirname(origin), base_tag[1]) if base_tag else None
            for href in HTML.findall(src):
                check(origin, href, 'HTML', base)
        if ext in ('.html', '.css'):
            for href in CSS.findall(src):
                if not href.startswith('#'):
                    check(origin, href, 'CSS')
        if ext in ('.js', '.mjs', '.cjs', '.html'):
            for href in IMPORT.findall(src):
                check(origin, href, 'import')
            for _, href in ASSIGN.findall(src):
                # ブラウザが参照する相対 URL は、その研究室の HTML が起点。
                if href.startswith('#') or '${' in href.split('?')[0]:
                    continue
                base = posix.dirname(origin)
                if origin in ('lab/magic-polish-phase4-3/gallery/app.js', 'lab/cinematics/studio/shorts.js'):
                    base = posix.dirname(base)
                check(origin, href, 'JS', base)
        if origin == 'lab/character-art/motion.js':
            # tools/preview.html は人物 ID をファイル名として読み込む。
            ids = re.search(r'const ids\s*=\s*\[([^\]]+)\]', src)
            if not ids:
                errors.add(f'{origin} → 人物 ID の読み方を再確認')
            else:
                for person in re.findall(r"""['"](\w+)['"]""", ids[1]):
                    check(origin, person + '.js', '人物ID')
        if ext == '.py' and origin != 'tools/links46.py':
            for href in PYTHON.findall(src):
                if href == 'js/watch.js' and origin == 'lab/magic-polish-phase4-3/tools/trial.py':
                    continue  # 試験用コピーに同じスクリプトが生成
                base = origin.split('/tools/')[0] if '/tools/' in origin else ''
                if href.startswith(('/', 'js/', 'lab/', 'css/')):
                    base = ''
                elif href == 'sheet.html':
                    base = 'tools'
                check(origin, href.lstrip('/'), 'Python', base)
        if origin == BENCH:
            data = json.loads(src.split('window.RENDER_FILES =', 1)[1].strip(' ;\r\n'))
            for name in data['source']:
                check(origin, name, '原本', '')
            for name, spec in data['files'].items():
                check(origin, name, 'manifest')
                path = posix.join(posix.dirname(origin), name)
                if path in files and (ROOT / path).stat().st_size != spec['bytes']:
                    errors.add(f'{origin} → サイズ不一致 {name}')
            for name in set(re.findall(r'"([^"]+\.webp)"', src)) - data['files'].keys():
                errors.add(f'{origin} → files 未登録 {name}')

    media = {n for n in files if n.lower().endswith(MEDIA)}
    print('参照件数', dict(counts))
    print(f'本編直結 lab {len({f.split("/")[1] for f in live})} 研究室・{len(live)} ファイル')
    print(f'画像・動画 {len(media)}、直接参照 {len(media & targets)}、個別の直接参照なし {len(media - targets)}（削除可否は別途判断）')
    if args.unlinked:
        for path in sorted(media - targets):
            print(path)
    for err in sorted(errors):
        print('要確認', err)
    print('要確認件数', len(errors))
    return int(bool(errors))


if __name__ == '__main__':
    raise SystemExit(main())
