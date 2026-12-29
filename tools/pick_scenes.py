"""自由探索7場面の追加選択検査。python -B tools/pick_scenes.py
objects41.py の場面準備・座標変換を使う。長押しや一覧選択はそちらで検査する。
"""
from playwright.sync_api import sync_playwright
from objects41 import fresh, POINT

# 中心、素材の持つ支点、影の接地点。谷川では石のかけらの手前の流れを押す。
ROOMS = {
    'court': 'bed1 bed2 fin pupilC odile',
    'class': 'pot teacup jarfrog broom chair',
    'library': 'bowl chainbook',
    'greenhouse': 'fern tulip sunflower cactus can bigkabu duck',
    'town': 'pumpkin pole1 pole2 pole3 pole4 pole5 pole6 borg petter lamper uncle',
    'hill': 'windmill sheep1 sheep2 hcat scarecrow',
    'gorge': 'gpillar river nameplate',
}
SIZES = [(1920, 1080), (1366, 768), (1363, 936), (1280, 720), (1024, 768), (844, 390)]


def check(browser, width, height):
    touch = width <= 1024
    errors = []
    p, q = fresh(browser, touch, errors)
    p.set_viewport_size(dict(width=width, height=height))
    click = p.touchscreen.tap if touch else p.mouse.click
    count = 0

    def point(id_, key, expected=None):
        nonlocal count
        x, y, *pool = q.evaluate(POINT, [id_, key, 14 if touch else 6])
        click(x, y)
        actual = p.evaluate('HV.ui.targets().map(e=>e.id)')
        assert actual == [expected or id_], (width, room, id_, key, x, y, pool, actual)
        count += 1

    for room, items in ROOMS.items():
        keys = q.evaluate("""({scene,O,get}, [room,items])=>{
            scene(room,'zz');
            return items.map(id=>{
                const e=get(id);
                return e.s.hid ? 'shadow' : O.owns(e) ? 'hit' : 'body';
            });
        }""", [room, items.split()])
        for id_, key in zip(items.split(), keys):
            # 左端の街灯は小画面の「しるべ」に重ならないよう、すべての寸法で柱の中央を押す。
            if id_ == 'pole1':
                key = 'body'
            point(id_, [0, -23] if id_ == 'river' else key)
        if room == 'town':
            for word, delta, up in [('gran', 1, 0), ('gran', 2, 0), ('-gran', 1, 0), ('-gran', 0, 0),
                                    ('-gran', -1, 0), ('ruf', -1, 1), ('-ruf', -1, 0), ('gran', 0, 0)]:
                assert q.evaluate("""({get,apply,frame},word)=>{
                    const e=get('pumpkin'); apply('pumpkin',word); frame(11);
                    return [e.size-e.size0, Number(!!e.s.up)];
                }""", word) == [delta, up]
                point('pumpkin', 'hit')
                point('petter', 'body')
        if room == 'gorge':
            # 手前の魔物、その奥の岩のしるし、魔物を退けた後の岩そのもの。
            point('grock', 'hit', 'gh2')
            marks = p.locator('[data-k=marks]')
            toggle = marks.tap if touch else marks.click
            toggle()
            point('grock', 'sign')
            toggle()
            q.evaluate("({W,frame})=>{W.drop('gh2');frame()}")
            point('grock', 'hit')
    assert not errors, errors
    assert p.evaluate("localStorage.getItem(HV.SAVE_KEY)===null")
    p.context.close()
    print(width, height, 'タップ' if touch else 'クリック', count, 'OK', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        print('Edge', browser.version, flush=True)
        for size in SIZES:
            check(browser, *size)
