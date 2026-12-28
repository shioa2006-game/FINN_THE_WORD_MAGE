"""3.0-F の検査の部品を、この研究室の画面で使うための入口。3.0-F のファイルは読むだけで、書き換えない。"""
import importlib.util
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT.parent / 'object-art-phase3-0-f'


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


base = load('lab_f', BASE / 'tools' / 'lab.py')
ARGS, sync_playwright = base.ARGS, base.sync_playwright


def lab(width=1600, height=900, url=None, **k):
    """この研究室を開く。url を渡すと、公開先やほかの研究室を開く。ほかの引数は 3.0-F と同じ"""
    return base.lab(width, height, url=url or (ROOT / 'index.html').as_uri(), **k)


def shared():
    """3.0-F の検査を、この研究室の31種（これまでの28種と今回の3種）に向けて読み込む"""
    sys.modules['lab'] = sys.modules.get('lab') or sys.modules[__name__]; return load('check_f', BASE / 'tools' / 'check.py')
