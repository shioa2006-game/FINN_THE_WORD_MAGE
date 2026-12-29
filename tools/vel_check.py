"""ヴェルの訳と行き先欄。python -B tools/vel_check.py [--shots 撮影先] [--before 旧版の場所]

--before は d977869 の作業ツリーを指定する。新旧で同じゲーム内の欄を撮る。
"""
from argparse import ArgumentParser
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
WHEELS = [('hill', 'windmill', '風車'), ('class', 'globe', '地球儀'), ('lounge', 'musicbox', 'オルゴール')]


def check(page, args):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(((args.before or ROOT) / 'index.html').resolve().as_uri())
    page.evaluate("""()=>{
      const H=HV;
      H.noSave=true; H.lock=0; H.speed=20;
      H.$('.ttl')?.remove();
      H.$('#panel').hidden=H.$('#hud').hidden=false;
      H.S=Object.assign(H.newState(), {phase:'free', step:'zz', f:{sel:1,in_zz:1},
        words:H.WORD_ORDER.slice(), exp:1080});
    }""")

    def room(key):
        page.evaluate("""key=>{
          HV.S.place=key; HV.world.build(key); HV.play.hud();
          HV.ui.clearSpell(); HV.stage.resize();
        }""", key)

    def spell(who, fx='vel', to=None):
        page.evaluate("""([who,fx,to])=>{
          Object.assign(HV.sp,{who,fx,to,focus:'fx'}); HV.ui.refresh();
        }""", [dict(id=who) if isinstance(who, str) else who, fx.split(), to])

    def expect(text, need=False):
        actual = page.evaluate("""()=>[HV.$('.tr .ln').textContent,
          !HV.$('.box.to').hidden,HV.ui.needTo()]""")
        assert actual == [f'「{text}」', need, need], actual

    for place, key, name in WHEELS:
        room(place)
        spell(key, '')
        page.locator('.tile[data-w=vel]').click()
        expect(name + ('を、どこかへ飛ばす' if args.before else 'を、回す'))
        if args.shots:
            rect = page.locator('#panel .boxes').bounding_box()
            line = page.locator('#panel .tr').bounding_box()
            rect['height'] = line['y'] + line['height'] - rect['y']
            phase = 'before' if args.before else 'after'
            page.screenshot(path=args.shots/f'vel-{key}-{phase}.png', clip=rect, animations='disabled')
        if args.before:
            continue
        # 白いものと復元後は同じ訳。動作の可否や失われた字を先に表示しない。
        event = page.evaluate("""key=>HV.laws.apply(HV.world.get(key),{w:'vel',neg:false},{})""", key)
        assert event == ('spin' if key == 'globe' else 'regain'), (key, event)
        spell(key)
        expect(name + 'を、回す')
        assert page.evaluate("key=>HV.world.get(key).s.move===1", key)
        spell(key, 'non vel')
        expect(name + 'を、止める')
        spell(key, 'vel ak')
        expect(name + 'を、回して、ぬらす')

    if args.before:
        assert not errors, errors
        return

    room('hill')
    spell('scarecrow')
    expect('かかしを、どこかへ飛ばす', True)
    room('class')
    spell(None)
    expect('……を、動かす')
    spell('cstone')
    expect('石を、どこかへ飛ばす', True)
    page.evaluate("HV.world.add(HV.thing('crate','box',1234,580))")
    spell('cstone', 'vel', 'box')
    expect('石を、木箱へ飛ばす', True)
    spell('cstone', 'non vel')
    expect('石を、止める')
    spell('globe', 'non non vel')
    expect('地球儀を、回す')
    spell('globe', 'vel vel')
    expect('地球儀を、回して、もっと回す')

    # 同じ場面に回転物が二つないため、試験専用にオルゴールを置く。
    page.evaluate("HV.world.add(HV.thing('musicbox','musicbox',1090,580))")
    for first, second, action, need in [
        ('globe', 'musicbox', '地球儀、オルゴールを、回す', False),
        ('cstone', 'teacup', '石、茶わんを、どこかへ飛ばす', True),
        ('globe', 'cstone', '地球儀、石を、回したり、どこかへ飛ばしたりする', True),
    ]:
        spell(dict(id=first, ids=[first, second]))
        expect(action, need)
    spell(dict(id='globe', ids=['globe', 'cstone']), 'vel ak', 'box')
    expect('地球儀、石を、回したり、木箱へ飛ばしたりして、ぬらす', True)
    spell(dict(sel=['vel']))
    expect('動いているものすべてを、回す')
    page.evaluate("HV.world.get('cstone').s.move=1; HV.ui.refresh()")
    expect('動いているものすべてを、回したり、どこかへ飛ばしたりする', True)
    spell(dict(sel=['vel']), 'non vel')
    expect('動いているものすべてを、止める')
    spell(dict(sel=['tor']))
    expect('雷をおびたものすべてを、動かす')

    page.evaluate("""()=>{
      const old={who:{id:'cstone'},fx:['vel'],to:'box'};
      HV.play.remember(old); HV.ui.remember(old);
    }""")
    spell('globe', '')
    page.locator('.repeat').click()
    expect('地球儀を、回す')
    page.locator('[data-s=hist]').click()
    assert page.locator('[data-h="0"] small').inner_text() == '動かす'
    page.locator('[data-h="0"]').click()
    expect('地球儀を、回す')
    spell('cstone', '')
    page.locator('[data-s=hist]').click()
    page.locator('[data-h="0"]').click()
    expect('石を、どこかへ飛ばす', True)

    # 戦闘の命令と入力条件。通常の戦闘に登場する石と魔物で調べる。
    page.evaluate("""()=>{
      HV.bt=HV.battle.create({hero:HV.gear.hero(HV.S),foes:['kaeru'],
        env:[HV.thing('stone','cstone',720,590)]});
      HV.world.fighting=1; HV.world.ents=HV.bt.ents;
    }""")
    spell('cstone')
    expect('石を、どこかへ飛ばす', True)
    spell('cstone', 'vel', 'kaeru1')
    enemy = page.evaluate("HV.world.get('kaeru1').name")
    expect('石を、' + enemy + 'へ飛ばす', True)
    spell('kaeru1', 'non vel')
    expect(enemy + 'を、止める')

    room('class')
    for w, h in [(1920, 1080), (1366, 768), (1280, 720), (1024, 768), (1180, 820), (844, 390), (568, 320)]:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_function("()=>HV.stage.view.w===innerWidth && HV.stage.view.h===innerHeight")
        for key in ('globe', 'cstone'):
            spell(key)
            assert page.locator('.tr .ln').evaluate('e=>e.scrollWidth<=e.clientWidth'), (key, w, h)
    assert not errors, errors


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--before', type=Path)
    parser.add_argument('--shots', type=Path)
    args = parser.parse_args()
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        page = browser.new_page(viewport=dict(width=1280, height=720))
        page.set_default_timeout(5500)
        check(page, args)
        print('Edge', browser.version, 'before' if args.before else 'after', 'OK')
