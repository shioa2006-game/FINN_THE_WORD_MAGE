"""資料に載せる比較画像を作る。docs/images へ。同じ場面・同じ時刻を、現行版（左）と制作版（右）で撮る。
  python -B tools/sheet.py                 全部（同時に走らせて30秒ほど）
  python -B tools/sheet.py fig1 states1    一部だけ"""
import base64
import io
import sys
from concurrent.futures import ThreadPoolExecutor

from PIL import Image, ImageDraw, ImageFont

from lab import ROOT, lab

OUT = ROOT / 'docs' / 'images'
FONT = lambda n: ImageFont.truetype('C:/Windows/Fonts/meiryob.ttc', n)
K = ['k1', 'k2', 'k3', 'hu1', 'hu2']; G = ['gh1', 'gh2', 'gm1']
# (見出し, 場面, 対象, 中心x, 中心y, 幅, 高さ, かける言葉「対象:言葉;…」, 外す人物)
FIG1 = [('噴水', 'court', 797, 440, 330, 330, '', []), ('水たまり', 'court', 1125, 611, 206, 206, '', []), ('橋のかけら', 'gorge', 905, 538, 205, 205, '', []), ('池', 'hill', 640, 579, 442, 442, 'pond:ak', K),
        ('風車', 'hill', 1230, 346, 594, 594, 'windmill:vel', ['scarecrow']), ('鍛冶の炉', 'town', 146, 388, 292, 292, 'forge:ig', ['nils']), ('暖炉', 'lounge', 800, 367, 330, 330, '', []), ('壁の鉤（中央の空の鉤）', 'hall', 800, 231, 209, 209, '', []),
        ('わたげ', 'village', 535, 360, 146, 146, '', []), ('シャボン玉', 'village', 250, 399, 146, 146, '', []), ('紙の巣', 'ruin2', 1289, 554, 258, 258, '', ['libra']), ('凍った噴水', 'court', 797, 434, 362, 362, 'fountain:ak -ig', [])]
FIG2 = [('水たまりを凍らせる', 'court', 1125, 604, 266, 266, 'cpd:-ig', []), ('池を凍らせる', 'hill', 640, 573, 488, 488, 'pond:ak -ig', K), ('橋のかけらを凍らせる', 'gorge', 905, 536, 282, 282, 'slab:ak -ig', []),
        ('フィンを凍らせる', 'court', 430, 449, 750, 750, 'fin:ak -ig', []), ('獅子像を凍らせる', 'court', 1270, 463, 470, 470, 'lion:ak -ig', []), ('小石を凍らせる（対象外・変わらない）', 'court', 850, 595, 214, 214, 'cst:ak -ig', [])]
VALLEY = [(n, 'gorge', 907, 504, 711, 470, w, G) for n, w in (('通常', ''), ('川が凍る', 'river:-ig'), ('石橋が凍る', 'bridge:ak -ig'), ('流れが止まる', 'river:-vel'), ('川が干上がる', 'river:-ak'), ('川が石になる', 'river:tera'), ('石橋がのびる', 'bridge:gran'), ('つるの橋', 'bridge:sil'), ('石橋が影になる', 'bridge:nil'))]
FULL = [('中庭', 'court', 800, 475, 1600, 850, 'fountain:ak', []), ('丘', 'hill', 800, 475, 1600, 850, 'pond:ak;windmill:vel', []), ('谷', 'gorge', 800, 475, 1600, 850, '', [])]
WET = [('はじめ', ''), ('水', 'ak'), ('止める', 'ak -vel'), ('氷', 'ak -ig'), ('湯', 'ak ig'), ('石', 'ak tera'), ('草花', 'ak sil sil'), ('うかぶ', 'ak ruf'), ('命', 'ak vita')]
BUILT = [('はじめ', ''), ('火', 'ig'), ('消す', 'ig -ig'), ('氷', 'ak -ig'), ('石', 'tera'), ('草花', 'sil sil'), ('光', 'lumi'), ('色と氷', 'ig ak ak -ig'), ('命', 'vita')]
SMALL = [('はじめ', ''), ('水', 'ak'), ('氷', 'ak -ig'), ('石', 'tera'), ('草花', 'sil sil'), ('光', 'lumi'), ('火', 'ig'), ('きず', '-sana'), ('命', 'vita')]
ROWS = {'states1': [('fountain', 'court', 797, 440, 300, WET, []), ('cpd', 'court', 1125, 600, 190, WET, []), ('pond', 'hill', 640, 570, 420, WET, K), ('slab', 'gorge', 905, 530, 210, [('はじめ', ''), ('大きく', 'gran'), ('もっと', 'gran gran'), ('氷', 'ak -ig'), ('熱', 'ig'), ('草花', 'sil sil'), ('うかぶ', 'ruf'), ('きず', '-sana'), ('命', 'vita')], [])],
        'states2': [('windmill', 'hill', 1230, 337, 560, [('はじめ', ''), ('まわる', 'vel'), ('ぬれる', 'ak'), ('氷', 'ak -ig'), ('石', 'tera'), ('草花', 'vel sil sil'), ('光', 'vel lumi'), ('凍った羽根', 'vel ak -ig'), ('命', 'vel vita')], ['scarecrow']), ('forge', 'town', 146, 388, 292, BUILT, ['nils']), ('fireplace', 'lounge', 800, 367, 300, [('はじめ', ''), ('消す', '-ig'), ('水', 'ak ak'), ('氷', 'ak ak -ig'), ('石', '-ig tera'), ('草花', '-ig sil sil'), ('光', 'lumi'), ('冷える', '-ig -ig'), ('命', 'vita')], []), ('hooks', 'hall', 800, 231, 180, [v for v in BUILT if v[0] != '色と氷'], [])],
        'states3': [('fluff', 'village', 535, 370, 150, SMALL, []), ('bubble', 'village', 250, 399, 146, SMALL, []), ('nest', 'ruin2', 1289, 554, 240, SMALL, ['libra'])]}
FILMS = [('噴水が凍る', 'court', 'fountain', 797, 440, 300, 300, 'ak', '-ig', []), ('川が凍る', 'gorge', 'river', 907, 504, 711, 470, '', '-ig', G), ('石橋がのびる', 'gorge', 'bridge', 907, 504, 711, 470, '', 'gran', G), ('つるの橋がかかる', 'gorge', 'bridge', 907, 504, 711, 470, '', 'sil', G), ('風車に色と風が戻る', 'hill', 'windmill', 1230, 337, 560, 560, '', 'vel', ['scarecrow']), ('炉に火がつく', 'town', 'forge', 146, 388, 292, 292, '', 'ig', ['nils'])]
PAIR = r'''list => list.map(([room, cx, cy, w, h, words, drop, q]) => { Lab.scene(room, { drop }); for (const p of words.split(';')) if (p) { const [id, ws] = p.split(':'); Lab.apply(id, ws); } Lab.frames(16, .28); HV.fx.clear(); const out = []; for (const m of ['old', 'new']) { Swap42.set(m); Lab.draw(0); Lab.draw(0); out.push(Lab.crop(cx, cy, w, h, q)); } return out; })'''
ONE = r'''([room, id, cx, cy, w, list, drop, q]) => list.map(([, ws]) => { Lab.scene(room, { drop }); if (ws) Lab.apply(id, ws); Lab.frames(16, .28); HV.fx.clear(); Lab.draw(0); return Lab.crop(cx, cy, w, w, q); })'''
FILM = r'''([room, id, cx, cy, w, h, a, b, drop, q, times]) => { Lab.scene(room, { drop }); if (a) Lab.apply(id, a); Lab.frames(16, .28); HV.fx.clear(); const out = []; let t = 0; for (const z of times) { while (t < z - 1e-6) { Lab.draw(.02); t += .02; } if (t === 0 && z === 0) { Lab.draw(0); out.push(Lab.crop(cx, cy, w, h, q)); Lab.apply(id, b); continue; } HV.fx.clear(); out.push(Lab.crop(cx, cy, w, h, q)); } return out; }'''
pic = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert('RGB')


def pairs(rows, cell, cols):
    """1組＝左が現行版、右が制作版"""
    with lab(dpr=2) as (page, err):
        got = page.evaluate(PAIR, [[*r[1:], cell / r[4]] for r in rows]); assert not err, err
    h = round(cell * rows[0][5] / rows[0][4]); W = cell * 2 + 4; im = Image.new('RGB', ((W + 18) * cols + 18, (h + 46) * -(-len(rows) // cols) + 14), '#f6f2ea'); d = ImageDraw.Draw(im)
    for i, (r, (a, b)) in enumerate(zip(rows, got)):
        x, y = 18 + i % cols * (W + 18), 40 + i // cols * (h + 46); d.text((x, y - 31), r[0], '#3a2c4a', FONT(19))
        for j, u in enumerate((a, b)):
            im.paste(pic(u).resize((cell, h), Image.LANCZOS), (x + j * (cell + 4), y))
        d.text((x + cell - 4, y - 27), '現行', '#8a7d92', FONT(15), anchor='ra'); d.text((x + W, y - 27), '制作', '#a0522d', FONT(15), anchor='ra')
    return im


def states(rows, cell=196):
    with lab(dpr=2) as (page, err):
        got = [page.evaluate(ONE, [r[1], r[0], *r[2:5], r[5], r[6], cell / r[4]]) for r in rows]; assert not err, err
    n = max(len(r[5]) for r in rows); im = Image.new('RGB', (n * (cell + 6) + 10, len(rows) * (cell + 34) + 8), '#f6f2ea'); d = ImageDraw.Draw(im)
    for j, (r, g) in enumerate(zip(rows, got)):
        for i, u in enumerate(g):
            x, y = 8 + i * (cell + 6), 28 + j * (cell + 34); im.paste(pic(u).resize((cell, cell), Image.LANCZOS), (x, y)); d.text((x + 2, y - 23), r[5][i][0], '#3a2c4a', FONT(15))
    return im


def films():
    times = [0, .1, .24, .4, .58, .8, 1.4]; h = 200
    with lab(dpr=2) as (page, err):
        got = [page.evaluate(FILM, [*f[1:9], f[9], h / f[6], times]) for f in FILMS]; assert not err, err
    w = [round(h * f[5] / f[6]) for f in FILMS]; im = Image.new('RGB', (max(w) * len(times) + 60, len(FILMS) * (h + 34) + 8), '#f6f2ea'); d = ImageDraw.Draw(im)
    for j, (f, g) in enumerate(zip(FILMS, got)):
        y = 28 + j * (h + 34); d.text((10, y - 24), f'{f[0]}　前 → {"・".join(f"{t:g}秒" for t in times[1:])}', '#3a2c4a', FONT(16))
        for i, u in enumerate(g):
            im.paste(pic(u).resize((w[j], h), Image.LANCZOS), (10 + i * (w[j] + 6), y))
    return im


JOBS = {'fig1': lambda: pairs(FIG1, 300, 3), 'fig2-ice': lambda: pairs(FIG2, 300, 3), 'fig2-valley': lambda: pairs(VALLEY, 430, 2), 'scenes': lambda: pairs(FULL, 880, 1), 'films': films, **{k: (lambda v=v: states(v)) for k, v in ROWS.items()}}

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); want = [a for a in sys.argv[1:] if a in JOBS] or list(JOBS)
    with ThreadPoolExecutor(4) as pool:
        for k, im in zip(want, pool.map(lambda k: JOBS[k](), want)):
            p = OUT / f'{k}.jpg'; im.save(p, quality=88, optimize=True); print(p.name, im.size, p.stat().st_size // 1024, 'KB')
