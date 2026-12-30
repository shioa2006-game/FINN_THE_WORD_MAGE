"""アクセルとの決闘、敗北と再挑戦を Edge で検査する。
python -B tools/retry45e.py [--saves .../beyond9_ck] [--images 撮影先]
play.py main → free.py のテスト専用記録を読み、決闘の進行段階を設定する。
"""
from argparse import ArgumentParser
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

from capture import CK, ROOT
from modal47 import cycle
from nameplates import SIZES, resize

# 初戦・再戦1～4・上限の次の、HP、力、2巡目の予告。
STEPS = [(44, 5, 6), (57, 9, 22), (70, 14, 34), (84, 21, 50), (97, 26, 62), (97, 26, 62)]
READY = 'HV.world.fighting && !HV.busy() && !HV.bt.over'
DONE = '!HV.world.fighting && !HV.busy()'
LOST = '#over.on [data-r]'
BREATH = '#panel [data-s=breath]'
# 予告は実際の舞台への描画から取得し、戦闘の規則を使わずに検算する。
INIT = r"""async save=>{
    HV.noSave=1; HV.auto=1; HV.speed=35;
    await HV.begin(JSON.parse(save)); await BOT.idle(); await BOT.go('court');
    window.fin=()=>HV.battle.get(HV.bt,'fin');
    window.axel=()=>HV.battle.foes(HV.bt)[0];
    const c=document.querySelector('#view').getContext('2d'), fill=c.fillText;
    c.fillText=function(text,...args){
        if (/こうげき \d+ → フィン/.test(text)) window.forecast=text;
        return fill.call(this,text,...args);
    };
    const msg=HV.ui.log, num=HV.fx.text;
    window.notes=[]; window.damage=[];
    HV.ui.log=(text,...args)=>{notes.push(String(text));return msg(text,...args)};
    HV.fx.text=(x,y,n,...args)=>{if(Number(n)>0)damage.push(+n);return num(x,y,n,...args)};
}"""


def shot(p, images, name):
    if not images:
        return
    p.mouse.move(2, 2)
    p.wait_for_timeout(380)
    frame = Image.open(BytesIO(p.screenshot(scale='css')))
    frame.save(images / (name + '.webp'), quality=86)


def duel(p, n):
    p.evaluate("""async n=>{
        HV.S.f.duelN=n;
        if(!n)HV.S.side.duel=0;
        await BOT.card('axel');HV.auto=0;HV.autoPick=undefined;
    }""", n)
    p.locator('#card [data-a=talk]').click()
    p.locator('#talk [data-c="0"]', has_text='ひとりで').click()
    p.wait_for_function(READY)
    p.evaluate('HV.auto=1')
    assert not p.locator('#panel [data-s=party]').count()
    assert p.evaluate('!HV.bt.opt.help && !axel().ease')


def breath(p):
    t = p.evaluate('HV.bt.turn')
    p.locator(BREATH).click()
    p.wait_for_function('t=>(' + READY + ') && HV.bt.turn>t', arg=t)


def hit(p, n, help_on=False, grit=False, images=None):
    hp, power, attack = STEPS[n]
    assert p.evaluate('[axel().max,axel().atk]') == [hp, power]
    assert p.evaluate('axel().intent.k') == ('charge' if n else 'idle')
    p.evaluate('()=>{window.forecast=null; notes.length=damage.length=0}')
    breath(p)
    p.wait_for_function('window.forecast')
    expected = int(attack * .4 + .5) if help_on else attack
    label = ('強い ' if n else '') + f'こうげき {expected} → フィン'
    assert p.evaluate('forecast') == label, p.evaluate('forecast')
    assert p.evaluate('axel().intent.w') == 'ak'
    shot(p, images, 'axel-help' if help_on else 'axel-big')
    # 連続で「息をつく」と、2巡目に身がまえの軽減がつかない。
    before = p.evaluate('fin().hp')
    breath(p)
    after, down, damage, notes = p.evaluate('[fin().hp,!!fin().down,damage,notes]')
    remain = int(before * .15 + .5) if grit else before - expected
    assert not down and after == remain and (before-after) in damage, (before, after, damage, notes)
    if n:
        assert '水の一撃' in str(notes) and p.evaluate('!!fin().s.wet'), notes
    if grit:
        assert 'ふみとどま' in str(notes), notes
    print(f'勝利数{n} HP{hp} 力{power} {label} 救済{help_on} 残り{before}→{after}', flush=True)


def defeat(p, natural=False):
    # 初回は実際に息をつき続けて敗北。繰り返し検査では残りHPだけを1にして短縮する。
    if not natural:
        p.evaluate('fin().hp=1')
    for _ in range(12):
        t = p.evaluate('HV.bt.turn')
        p.locator(BREATH).click()
        p.wait_for_function("t=>document.querySelector('#over.on [data-r]') || ("
                            + READY + " && HV.bt.turn>t)", arg=t)
        if p.locator(LOST).count():
            return
    raise AssertionError('敗北に至らず')


def layout(p, images):
    assert sorted(p.locator(LOST).evaluate_all('els=>els.map(e=>e.dataset.r)')) == ['0','1','2','3']
    text = p.locator('#over').inner_text()
    assert '手を' in text and 'かりて' in text and any(s in text for s in ['40%', '40％', '4割']), text
    for size in SIZES:
        resize(p, size)
        bad = p.locator(LOST).evaluate_all("""els=>els.filter(el=>{
            const r=el.getBoundingClientRect(),mid=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            return !el.contains(mid)||r.left<0||r.top<0||r.bottom>innerHeight||r.right>innerWidth||
                el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1;
        }).map(e=>e.innerText)""")
        assert not bad, (size, bad)
        if size == (844, 390):
            shot(p, images, 'retry-phone')
    cycle(p, '敗北・救済あり')
    p.keyboard.press('Escape')
    p.touchscreen.tap(2, 2)
    assert p.evaluate("!!document.activeElement.closest('#over.on')")
    p.evaluate("()=>{const b=document.querySelector('.tile');b.focus();b.click()}")
    assert p.locator(LOST).count() == 4 and p.evaluate("!HV.sp.fx.length && !document.activeElement.closest('#panel')")
    p.keyboard.press('Tab')
    assert p.evaluate("!!document.activeElement.closest('#over.on')")
    print('敗北画面',len(SIZES),'寸法・Esc・外側・背後の入力抑制 OK')


def retry(p, choice):
    p.locator(f'#over [data-r="{choice}"]').tap()
    if choice == 2:
        p.wait_for_function(DONE)
        return
    if choice == 1:
        p.locator('#over [data-e]').first.wait_for()
        cycle(p, '装備')
        staff = p.evaluate('HV.S.bag.find(k=>HV.gear.EQ[k].slot==="staff"&&HV.S.eq.staff!==k)')
        p.locator(f'#over [data-e="{staff}"]').tap()
        assert p.evaluate('HV.S.eq.staff') == staff
        p.locator('#over .opts [data-x]').tap()
    p.wait_for_function(READY)
    state = p.evaluate('[!!HV.bt.opt.help,axel().ease||1,fin().hp===fin().max,HV.bt.turn]')
    assert state == [choice==3,.4 if choice==3 else 1,True,1], state
    assert not p.locator('#panel [data-s=party]').count()


def flee(p):
    p.locator('[data-s=flee]').click()
    p.locator('#over [data-y]').click()
    p.wait_for_function(DONE)


def reward(p):
    # 救済の有無以外は同条件にし、最終打撃・勝利・依頼更新を本編に任せる。
    assert p.evaluate("()=>{axel().hp=1;return BOT.cast(axel().id,['ig'])}")
    p.wait_for_function(DONE)
    return p.evaluate('[HV.S.exp,HV.S.coin,HV.S.beasts.axel,HV.S.f.duelN,HV.S.side.duel]')


def run(p, save, images):
    def start():
        p.goto((ROOT / 'index.html').as_uri())
        p.add_script_tag(path=ROOT/'tools/bot.js')
        p.evaluate(INIT, save)

    start()
    for n in (0, 1, 2, 3, 5):
        duel(p, n)
        hit(p, n)
        flee(p)
    start()
    duel(p, 4)
    hit(p, 4, images=images)
    defeat(p, natural=True)
    layout(p, images)
    retry(p, 3)
    resize(p, (1280,720))
    hit(p, 4, help_on=True, images=images)
    defeat(p)
    retry(p, 0)
    hit(p, 4)
    defeat(p)
    retry(p, 3)
    defeat(p)
    retry(p, 1)
    hit(p, 4)
    defeat(p)
    retry(p, 3)
    flee(p)
    duel(p, 4)
    hit(p, 4)
    defeat(p)
    retry(p, 2)
    print('救済→通常・装備・逃走後の次戦、引き返し OK')
    start()
    duel(p, 4)
    normal = reward(p)
    start()
    duel(p, 4)
    defeat(p)
    retry(p, 3)
    helped = reward(p)
    assert normal == helped and normal[3] == 5, (normal,helped)
    print('勝利報酬、図鑑、決闘の進行一致', normal)
    # 本編の編成では一撃死しにくいので、ふんばりの画面だけLv4の制服で再現する。
    start()
    p.evaluate("()=>{HV.S.exp=HV.gear.NEED[4];HV.S.eq.robe='seifuku';HV.S.eq.charm='none'}")
    duel(p, 4)
    hit(p, 4, grit=True)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--saves', type=Path, default=CK)
    parser.add_argument('--images', type=Path)
    args = parser.parse_args()
    if args.images:
        args.images.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        print('Edge', browser.version)
        errors = []
        page = browser.new_page(viewport=dict(width=1280,height=720), has_touch=True)
        page.set_default_timeout(12000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type=='error' else None)
        page.on('requestfailed', lambda r: errors.append(r.url))
        run(page, (args.saves/'main_free.json').read_text(encoding='utf8'), args.images)
        assert not errors, errors[:5]
        print('OK')
