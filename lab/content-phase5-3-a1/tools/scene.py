"""背景の上の試写を PNG で残す。制作室の「場面」をそのまま使う。
  python -B tools/scene.py 出力フォルダー 場所[/進みぐあい][:背景の姿] … [--names] [--nowho]"""
import base64, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).parent)); from serve import local, ARGS
sys.stdout.reconfigure(encoding='utf-8'); a = sys.argv[1:]; names = '--names' in a; who = '--nowho' not in a; a = [x for x in a if x[:2] != '--']; out = Path(a.pop(0)); out.mkdir(parents=True, exist_ok=True)
SHOOT = '''async ([id, step, act, names, who]) => { const S = SceneStage, w = S.world(step || (Ch2.parts().find(p => (p.at || Ch2.scenes.find(s => s.id === p.scene).at) === id) || Ch2.parts().find(p => Ch2.openNow(S.world(p.id), id))).id); act = act || Ch2.view(w, id); await S.ready(id, act); const c = document.createElement('canvas'); c.width = 1600; c.height = 900; S.draw(c.getContext('2d'), id, act, 1.3, S.ents(id, w), { names, who, reveal: true }); return [c.toDataURL().split(',')[1], w.step, act]; }'''
with local() as url, sync_playwright() as p:
    b = p.chromium.launch(channel='msedge', args=ARGS); pg = b.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:500])); pg.goto(url + 'index.html#book/tags'); pg.wait_for_function('() => window.Studio && Studio.read')
    for q in a:
        q, _, act = q.partition(':'); id_, _, step = q.partition('/')
        try: d, s, v = pg.evaluate(SHOOT, [id_, step, act, names, who]); (out / f'{id_}-{s}-{v}.png').write_bytes(base64.b64decode(d))
        except Exception as e: err.append(f'{q}: {str(e)[:400]}')
    b.close(); print('\n'.join(err) or 'エラーなし')
