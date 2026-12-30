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

# 前の表示方式で844×390の12対象が下部に戻った42対象。入力の検査とは別に、
# 同じ場面のまま要約・詳細を開いても札や上部の操作を隠さないことを確認する。
CARDS = """({H,U,get}, ids)=>{
    const d=H.$('#card'),panel=H.$('#panel'),bad=[];
    for(const id of ids){
        U.clearSpell();
        H.onStage(get(id));
        const sight=JSON.stringify(H.S.sight);
        for(const detail of [false,true]){
            if(detail)d.querySelector('.more').click();
            const body=d.querySelector('.cardBody');
            if(U.cardOf?.id!==id||!d.dataset.side||!d.offsetHeight||d.classList.contains('peek')===detail||
               H.sp.who?.id!==id||JSON.stringify(H.S.sight)!==sight||
               d.offsetTop<0||d.offsetTop+d.offsetHeight>panel.offsetTop||
               d.offsetLeft<0||d.offsetLeft+d.offsetWidth>H.stage.view.w||
               body.scrollWidth>body.clientWidth+1)bad.push([id,detail,d.dataset.side,d.dataset.layout]);
            for(const bar of [H.$('#where'),H.$('#tools')]){
                if(d.offsetLeft+d.offsetWidth>bar.offsetLeft&&d.offsetLeft<bar.offsetLeft+bar.offsetWidth&&
                   d.offsetTop<bar.offsetTop+bar.offsetHeight)bad.push([id,detail,bar.id]);
            }
        }
        U.closeCard();
    }
    U.clearSpell();
    return bad;
}"""


def check(browser, width, height):
    touch = width <= 1024
    errors = []
    p, q = fresh(browser, touch, errors)
    p.set_viewport_size(dict(width=width, height=height))
    click = p.touchscreen.tap if touch else p.mouse.click
    count = 0
    cards = 0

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
        targets = items.split() + ('fountain lion lotta axel'.split() if room == 'court' else [])
        issues = q.evaluate(CARDS, targets)
        assert not issues, (width, room, issues)
        cards += len(targets)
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
    print(width, height, 'タップ' if touch else 'クリック', count, '要約・詳細', cards, '対象 OK', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        print('Edge', browser.version, flush=True)
        for size in SIZES:
            check(browser, *size)
