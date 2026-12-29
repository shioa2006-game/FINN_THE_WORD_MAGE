"""鉢植えと瓶の境界を検査。python -B tools/pick_edge.py [--shots 撮影先] [--before 旧版の場所]"""
from argparse import ArgumentParser
from pathlib import Path

from playwright.sync_api import sync_playwright
from objects41 import ROOT, FIXTURE, ROOMS, POINT

# 試験点は瓶の原画座標。1363×936のときに Dots の報告位置に一致する。
RIM = [-23.18, -12.57]
SIZES = [(1363, 936), (1920, 1080), (1366, 768), (1280, 720), (1024, 768), (844, 390)]


def check(browser, args, touch):
    errors = []
    p = browser.new_page(viewport=dict(width=1363, height=936), has_touch=touch,
                         device_scale_factor=2 if touch else 1)
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.on('requestfailed', lambda req: errors.append(req.url))
    p.goto(((args.before or ROOT)/'index.html').resolve().as_uri())
    q = p.evaluate_handle(FIXTURE, ROOMS)
    pad = 14 if touch else 6
    click = p.touchscreen.tap if touch else p.mouse.click

    def press(x, y, expected):
        click(x, y)
        ids = p.evaluate("HV.ui.targets().map(e=>e.id)")
        assert ids == ([expected] if expected else []), (w, h, x, y, expected, ids)

    def point(key, expected='jarfrog'):
        x, y, *pool = q.evaluate(POINT, ['jarfrog', key, pad])
        press(x, y, expected)
        return x, y, pool

    for w, h in SIZES[:1] if args.before else SIZES:
        p.set_viewport_size(dict(width=w, height=h))
        q.evaluate("({scene,frame})=>{scene('class','zz');frame(10)}")
        point(RIM)
        q.evaluate("({apply,frame})=>{apply('pot','gran');frame(20)}")
        point(RIM)
        q.evaluate("({apply,frame})=>{apply('pot','gran');frame(20)}")
        x, y, pool = point(RIM, 'pot' if args.before else 'jarfrog')
        assert {'pot', 'jarfrog'} <= set(pool), (w, h, pool)
        if (w,h) == SIZES[0]:
            assert (x,y) == (928,355)
            if args.shots and not touch:
                # クリックが終わってから、写真用の押下位置を付ける。本編の判定には影響しない。
                p.evaluate("""([x,y])=>{
                  HV.stage.draw(0);
                  const ring=document.createElement('div');
                  ring.id='test-pointer';
                  ring.style.cssText='position:fixed;z-index:999;pointer-events:none;width:22px;height:22px;'+
                    'border:2px solid #ffdf48;box-shadow:0 0 0 1px #612b19,inset 0 0 0 1px #612b19;border-radius:50%';
                  ring.style.left=x-11+'px';ring.style.top=y-11+'px';document.body.append(ring);
                }""", [x,y])
                name = 'before' if args.before else 'after'
                args.shots.mkdir(parents=True, exist_ok=True)
                p.screenshot(path=args.shots/f'pick-{name}.jpg',quality=94,animations='disabled',
                             clip=dict(x=x-208, y=y-116, width=384, height=360))
                p.evaluate("document.querySelector('#test-pointer').remove()")
            for px,py in [(855,350),(879,346),(878,363),(883,365)]:
                q.evaluate("({U})=>{U.closeCard();U.clearSpell()}")
                press(px,py,'teacup')
            q.evaluate("({U})=>{U.closeCard();U.clearSpell()}")
            # すき間はマウスの補正外だが、タッチでは取っ手が14pxの補正内に入る。
            press(880,322,'teacup' if touch else None)
        point('body')
        point([-27, -12.57], 'pot')  # 瓶に重なるつぼみの内側
        point([-19, -12.57])         # 瓶側
        if not args.before:
            q.evaluate("({U,frame})=>{U.marks=true;frame()}")
            point('sign')
            q.evaluate("({U,apply,frame})=>{U.marks=false;apply('pot','ruf');frame(16)}")
            point(RIM, 'pot')  # この時刻は縁を葉が覆う
            point('body')
            point([-11, -21])  # 葉の間から見える瓶
            q.evaluate("({apply,frame})=>{apply('pot','-ruf -gran -gran -gran');frame(24)}")
            point(RIM)
            q.evaluate("({apply,frame})=>{apply('pot','gran');frame(20)}")
            point(RIM)
            # 同じ瓶を放物線上で移動させ、古い座標を拾わないことも確認。
            q.evaluate("({G,get,frame})=>{G.move(get('jarfrog'),1204,490,600,28);frame(6)}")
            point(RIM)
            q.evaluate("({U})=>{U.closeCard();U.clearSpell()}")
            press(x,y,None)
            q.evaluate("({frame})=>frame(7)")
            point(RIM)
        print(w, h, 'タップ' if touch else 'クリック', x, y, pool)
    assert not errors, errors
    assert p.evaluate("localStorage.getItem(HV.SAVE_KEY)===null")
    p.context.close()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--before', type=Path)
    parser.add_argument('--shots', type=Path)
    args = parser.parse_args()
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        for touch in (False, True):
            check(browser, args, touch)
        print(browser.version, '修正前の現象を再現' if args.before else 'OK')
