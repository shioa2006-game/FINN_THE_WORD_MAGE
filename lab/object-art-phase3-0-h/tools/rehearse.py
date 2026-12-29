"""本編への差し込みの試運転。本編のファイルは書き換えない。通信の途中で、読み込みと接続の数行だけを差し替える。
本編がもう 3.0-H を読み込んでいるとき（統合したあと）は、何も差し替えず、本編をそのまま調べる。
  python -B tools/rehearse.py                 検査（個別ファイルと、まとめた一式の両方）
  python -B tools/rehearse.py --shot 出力先    差し込む前と後の画面を保存する
保存データに触れないよう、毎回まっさらなブラウザーで開き、本編の保存も止める（HV.noSave）。"""
import http.server
import re
import sys
import threading
from contextlib import contextmanager
from pathlib import Path
from lab import ROOT, ARGS, sync_playwright
import bundle

TOP = ROOT.parents[1]; NAME = ROOT.name
# js/objects.js に入れる変更。[もとの文, 新しい文]。統合ガイドにも同じ文を載せる
OBJECTS = [["const type=e=>e.kind==='bigtree'?'tree':e.kind;", "const type=e=>e.kind;"],
           ["const r=A.resolve(k,e.s,{pale:!!e.lost?.length});", "const r=A.resolve(k,e.s,{pale:!!e.lost?.length,open:!!e.open,grown:e.size-e.size0,size:e.size});"],
           ["const k=type(e),seed=e.seed||({broom:2,ladder:2}[k]||1);", "const k=type(e),seed=e.seed||({broom:2,ladder:2,tor2:2,tor3:3,tor4:4,mr2:2}[e.id]||{broom:2,ladder:2}[k]||1);"],
           ["owl:[1035,332],bigtree:[1045,489,.9]", "owl:[1017,360],bigtree:[1045,489,.9]"]]
ROOMS = {'greenhouse': 'g1', 'forest': 'f1', 'gorge': 'r1', 'ruin1': 'i1', 'hall': 'c1', 'lounge': 'n1', 'town': 't1'}


def merged():
    """本編が、もう 3.0-H を読み込んでいるか。一式を本編のフォルダーに写して、研究室を読まなくなった場合も含む"""
    html = (TOP / 'index.html').read_text(encoding='utf-8'); return f'lab/{NAME}/' in html or 'lab/object-art' not in html


def ways():
    return ('now',) if merged() else ('files', 'kit')


def index(how):
    """本編の index.html に、3.0-H を足した読み込み欄。how: files … 足りないファイルだけ足す / kit … 素材の読み込みを1ファイルに置きかえる"""
    html = (TOP / 'index.html').read_text(encoding='utf-8')
    if how == 'now':
        return html
    tag = '<script defer src="{}"></script>'.format; order = [f.relative_to(TOP).as_posix() for f in bundle.files()]; have = [m for m in re.findall(r'<script defer src="(lab/object-art[^"]*/art/[^"]+)"></script>', html)]
    assert set(have) <= set(order), set(have) - set(order)
    block = '\n'.join(tag(f) for f in order) if how == 'files' else tag(f'lab/{NAME}/kit/objects.js')
    first = html.index(tag(have[0])); last = html.index(tag(have[-1])) + len(tag(have[-1])); return html[:first] + block + html[last:]


def objects():
    s = (TOP / 'js' / 'objects.js').read_text(encoding='utf-8')
    for a, b in OBJECTS:
        if a not in s and b in s:
            continue  # もう入っている
        assert s.count(a) == 1, ('js/objects.js が変わった', a); s = s.replace(a, b)
    return s


@contextmanager
def game(how, width=1366, height=768):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=str(TOP), **k)
        def log_message(self, *a): pass

    class Server(http.server.ThreadingHTTPServer):
        request_queue_size = 256
    srv = Server(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start(); url = f'http://127.0.0.1:{srv.server_port}/'
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(channel='msedge', args=ARGS); page = b.new_page(viewport={'width': width, 'height': height}); page.errors = []
            page.on('pageerror', lambda e: page.errors.append(str(e)[:300])); page.on('response', lambda r: page.errors.append(f'{r.status} {r.url}') if r.status >= 400 else None)
            if how != 'now':
                page.route(re.compile(rf'^{re.escape(url)}(index\.html)?$'), lambda r: r.fulfill(body=index(how), content_type='text/html; charset=utf-8')); page.route(url + 'js/objects.js', lambda r: r.fulfill(body=objects(), content_type='text/javascript; charset=utf-8'))
            page.goto(url, wait_until='load', timeout=90000); page.wait_for_selector('[data-g=new]')
            try:
                yield page
            finally:
                b.close()
    finally:
        srv.shutdown()


# 場面を直接ひらく。手順は本編の tools/chapter4.py と同じで、進み具合の判定には使わない。free … 影の物が出る、章のあとの自由時間
LOAD = r'''([room, step, free]) => { const H = HV, G = H.stage, U = H.ui, W = H.world; H.noSave = 1; G.stop = true; document.querySelector('#log').replaceChildren(); document.querySelector('.ttl')?.remove(); H.lock = 0; const s = H.S = H.newState(), st = H.story.steps.find(z => z.id === step); s.step = step; s.phase = free ? 'free' : st.ph; s.place = room; if (free) s.f.nil = 1; s.words = H.WORD_ORDER.slice(); document.querySelector('#panel').hidden = false; document.querySelector('#hud').hidden = false; W.build(room); if (!free) H.story.dress(); G.t = 2.25; U.talkClose(); H.play.hud(); U.clearSpell(); U.refresh(); G.resize(); G.snap(); for (let i = 0; i < 12; i++) G.step(.05); return W.ents.map(e => [e.id, e.kind, H.objects.owns(e), !!e.s.hid]); }'''


def check(how):
    with game(how) as page:
        new = page.evaluate('ObjectArt.UNITS_H || []'); seen, bad, pick, changed = set(), [], [], 0
        for room, step in ROOMS.items():
            for free in (False, True):
                ents = page.evaluate(LOAD, [room, step, free]); mine = [e for e in ents if e[1] in new]; seen |= {e[1] for e in mine}; bad += [f'{room} {e[0]} 本編が使っていない' for e in mine if not e[2]]
                # 命中点を押したとき、その物か、手前に重なった物が選ばれるか
                pick += page.evaluate(r'''ids => { const H = HV, G = H.stage, W = H.world, A = ObjectArt, bad = []; for (const id of ids) { const e = W.get(id), v = H.objects.info(e); if (e.s.hid) { const p = H.objects.pos(e), q = G.pick(p.x, p.y, 6); if (q !== e) bad.push(W.place + ' 影の ' + id + ' → ' + (q && q.id)); continue; } const q = A.reach(v.k, v.seed, v.o), m = e._inverse.inverse(), p = m.transformPoint({ x: q.hit[0], y: q.hit[1] }), list = G.hitList(p.x, p.y, 6); if (!list.includes(e)) bad.push(W.place + ' ' + id + ' ' + list.map(z => z.id)); } return bad; }''', [e[0] for e in mine])
                # 本編の法則で言葉をかけ、1コマずつ描く。起きた姿の数も数える
                r = page.evaluate(r'''ids => { const H = HV, G = H.stage, W = H.world, A = ObjectArt, bad = [], set = new Set(), seqs = [['ig'], ['ak'], ['ak', '-ig'], ['tera'], ['lumi'], ['-sana'], ['sil'], ['-sil'], ['gran'], ['ruf'], ['vita'], ['nil'], ['-nil'], ['tera', 'ig', 'ak']]; for (const id of ids) for (const q of seqs) { const e = W.get(id), z = W.snap(); try { for (const w of q) H.laws.apply(e, { w: w.replace('-', ''), neg: w[0] === '-' }, {}); G.step(.05); G.step(.05); const v = H.objects.info(e); set.add(v.k + v.o.state + v.o.up); } catch (x) { bad.push(id + ' ' + q + ' ' + x.message); } W.back(z); } G.step(.05); return [bad, [...set]]; }''', [e[0] for e in mine]); bad += r[0]; changed += len(r[1])
        # 接続の行が、種類・個体の番号・ふた・大きさの段まで渡しているか
        link = page.evaluate(r'''([load, rooms]) => { const f = eval(load), H = HV, W = H.world, bad = [], see = id => { const v = H.objects.info(W.get(id)); return { k: v.k, seed: v.seed, st: v.o.state + v.o.up }; }, turn = (kind, name, fn) => { for (const room in rooms) { f([room, rooms[room], true]); const e = W.ents.find(z => z.kind === kind && !z.s.hid); if (!e) continue; const a = see(e.id).st; fn(e); if (see(e.id).st === a) bad.push(name); return; } bad.push(name + '（本編に見つからない）'); };
          f(['forest', rooms.forest, true]); if (see('bigtree').k !== 'bigtree') bad.push('古木が、普通の木のまま'); if (see('mr1').seed === see('mr2').seed) bad.push('ヒカリダケが同じ番号'); f(['ruin1', rooms.ruin1, true]); if (new Set(['tor1', 'tor2', 'tor3', 'tor4'].map(i => see(i).seed)).size !== 4) bad.push('松明が同じ番号'); turn('box', '宝箱のふた', e => { e.open = 1; }); turn('dough', '生地の大きさの段', e => { e.size = e.size0 + 1; }); return bad; }''', [LOAD, ROOMS])
        speed = {}
        for room in ('greenhouse', 'forest', 'ruin1'):
            page.evaluate(LOAD, [room, ROOMS[room], False]); speed[room] = page.evaluate(r'''async () => { const G = HV.stage, js = [], gap = []; let last = 0; for (let i = 0; i < 100; i++) { const now = await new Promise(requestAnimationFrame), t = performance.now(); G.step(1 / 60); if (i > 9) { js.push(performance.now() - t); gap.push(now - last); } last = now; } const s = v => { v.sort((a, b) => a - b); return [v[v.length >> 1], v[Math.floor(v.length * .95)]].map(x => +x.toFixed(1)); }; return { js: s(js), gap: s(gap) }; }''')
        store = page.evaluate('Object.keys(localStorage)'); word = {'files': 'ファイルを足す方法', 'kit': '1ファイルに置きかえる方法', 'now': '統合したあとの本編'}[how]
        return [(f'本編に差し込んで、素材が自動で切り替わる（{word}）', len(new) == 26 and not bad and not page.errors and len(seen) >= 25 and set(new) - seen <= {'feather'}, [f'{len(seen)}種', f'{changed}通りの姿', '本編に無い物', sorted(set(new) - seen), bad[:4], page.errors[:3]]),
                (f'接続の行が、種類・個体の番号・ふた・大きさの段を渡している（{word}）', not link, link), (f'本編の選び方で、命中点と影を押して選べる（{word}）', not pick, pick[:6]), (f'本編の保存に触れない（{word}）', not [k for k in store if k.startswith('opw.beyond9.finn.v1')], store), (f'本編で動かしたときの描画時間（{word}）', all(v['js'][1] < 16 for v in speed.values()), speed)]


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); a = sys.argv[1:]
    if '--shot' in a and merged():
        sys.exit('本編がもう 3.0-H を読み込んでいるので、差し込む前後の比較は撮れません')
    if '--shot' in a:
        out = Path(a[a.index('--shot') + 1]); out.mkdir(parents=True, exist_ok=True)
        for how in ('now', 'files'):
            with game(how, 1600, 1000) as page:
                for room, step in ROOMS.items():
                    for free in (False, True):
                        page.evaluate(LOAD, [room, step, free]); page.wait_for_timeout(80); page.locator('#view').screenshot(path=str(out / f'{how}-{room}{"-free" if free else ""}.png'))
                print(how, page.errors[:3] or 'エラーなし')
    else:
        ok = True
        for how in ways():
            for name, good, note in check(how):
                ok &= bool(good); print('○' if good else '×', name, note, flush=True)
        sys.exit(0 if ok else 1)
