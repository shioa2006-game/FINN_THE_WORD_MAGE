# v0.5.x の旧第二章専用。v0.6.2 の手順は docs/phase5-8/BATTLE-TESTS.md を参照。
"""本編で 15 / 16 枚の全表記・中央の押し分け、名札帳・地図・写しを検査する。
専用の Edge プロファイルで保存なし。 python -B tools/check53magic.py [--url URL]
"""
import argparse
import json
import os
from pathlib import Path
import sys
import uuid

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'lab/magic-phase5-2-b/tools'))
from compare import METRICS, local, watch

parser = argparse.ArgumentParser()
parser.add_argument('--url')
parser.add_argument('--quick', action='store_true', help='全札タップは省き、各札の中心を検査')
parser.add_argument('--events', action='store_true', help='お手本、詠唱、解除、時間切れ、移動・遠よびを追試')
parser.add_argument('--names', action='store_true', help='探索中の名前札と会話のレイアウトを調べる')
parser.add_argument('--size', default='1366x768,1024x768,820x1180,844x390')
parser.add_argument('--out', type=Path, default=ROOT / 'tmp/phase5-3-b' / ('magic-' + uuid.uuid4().hex[:10]))
args = parser.parse_args()
out = args.out.resolve()
out.mkdir(parents=True, exist_ok=True)
for key in ('TEMP', 'TMP', 'TMPDIR'):
    os.environ[key] = str(out)

START = """async () => {
  HV.noSave=true; HV.speed=35; HV.auto=true;
  const s={...HV.newState(),phase:'free',step:'zz',place:'class',f:{sel:1,ami:1,tower7:1},words:HV.WORD_ORDER.filter(w=>w!=='mira')};
  await HV.begin(s);
  await document.fonts.ready;
}"""

STAGE = """async ([id,place])=>{
  const H=HV,C=Ch2,s=C.carry(H.newState());
  s.exp=2050;s.words=H.WORD_ORDER.slice();
  s.tags=C.TAGS.slice();s.slots=['pupilB'];
  s.step=id;s.phase=C.scenes.find(z=>z.parts.some(k=>k.id===id)).ph;s.place=place;
  Object.assign(s.f,{tagbook:1,took:1,sel:1,help_oke:1,in_m2:1,q_reel2:1});
  s.f['in_'+id]=1;
  if(id==='j1'&&place!=='tw5')delete s.f.in_j1;
  if(id==='w3b'){s.tags=['johanna'];s.slots=[];s.f.tagbook=s.f.took=0}
  if(id==='xx'){s.f.lake=1;for(const k of Object.keys(WinterMaps.rooms))s.f['tower_'+k]=1;}
  H.ui.clearSpell();H.chapters.select(s);H.S=s;
  await H.play.enter(place,{fresh:true,noTitle:true,quick:true,noStory:true});
  H.stage.resize();H.ui.refresh();
}"""

HIT = """selector=>[...document.querySelectorAll(selector)].filter(b=>!b.disabled&&b.offsetHeight).filter(b=>{
  const r=b.getBoundingClientRect();
  return r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5||
    !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
}).map(b=>b.outerHTML.slice(0,120))"""


def check(p, width, height, report):
    touch = width <= 1180
    prefix = f'{width}x{height}'
    errors = watch(p)
    p.set_default_timeout(6000)

    def press(selector):
        b = p.locator(selector)
        b.tap() if touch else b.click()

    def hit(selector):
        blocked = p.evaluate(HIT, selector)
        assert not blocked, blocked

    def shot(name):
        p.wait_for_timeout(270)
        p.screenshot(path=out / f'{prefix}-{name}.png')

    def stage_tap(key):
        x,y = p.evaluate("""key=>{
          const g=HV.stage, b=g.body(HV.world.get(key)), q=g.screen(b.cx,b.cy);
          return g.view.port ? [innerWidth-q.y,q.x] : [q.x,q.y];
        }""", key)
        if touch:
            p.touchscreen.tap(x,y)
        else:
            p.mouse.click(x,y)

    def demo():
        before=p.evaluate("JSON.stringify([HV.S.step,HV.S.casts,HV.ui.spell()])")
        press('#where')
        press('[data-coach]')
        p.wait_for_function("!HV.busy()")
        assert before==p.evaluate("JSON.stringify([HV.S.step,HV.S.casts,HV.ui.spell()])")

    def cast():
        n=p.evaluate("HV.S.casts")
        press('.cast')
        p.wait_for_function(f"!HV.busy()&&HV.S.casts==={n+1}")

    def tiles(n):
        first = None
        for mode in ['cmd', 'ncmd', 'as', 'nas']:
            p.evaluate('HV.ui.clearSpell()')
            if mode.endswith('as'):
                press('[data-sw=sel]')
            if mode.startswith('n'):
                press('.tile[data-w=non]')
            m = p.evaluate(METRICS, mode)
            labels = list(m.pop('labels'))
            assert len(labels) == n, labels
            assert not m['blocked'] and not m['clipped'] and m['rows'] <= 2, m
            if first is None:
                first = m
            assert (m['width'], m['height']) == (first['width'], first['height']), m
            report.append(dict(size=prefix, tiles=n, mode=mode, **m))
            if mode == 'ncmd':
                shot(str(n))
            if not args.quick:
                for word in labels:
                    p.evaluate("""mode=>{
                      HV.sp.who=mode.endsWith('as')?{sel:mode.startsWith('n')?['non']:[]}:null;
                      HV.sp.fx=mode==='ncmd'?['non']:[];HV.sp.focus=HV.sp.who?'who':'fx';HV.ui.refresh();
                    }""", mode)
                    x,y=p.evaluate("""key=>{
                      const r=document.querySelector('.tile[data-w="'+key+'"]').getBoundingClientRect();
                      return [r.left+r.width/2,r.top+r.height/2];
                    }""", word)
                    if touch:
                        p.touchscreen.tap(x,y)
                    else:
                        p.mouse.click(x,y)
                    got = p.evaluate("HV.sp.who?.sel||HV.sp.fx")
                    assert got == (['non'] if mode.startswith('n') else []) + [word], (word, mode, got)
        print(prefix, n, first['rows'], first['width'], first['height'], flush=True)

    p.goto(args.url or base)
    p.evaluate(START)
    if args.names:
        from names53magic import verify
        verify(p, STAGE, prefix, report, shot)
        assert not errors, errors[:5]
        return
    tiles(15)
    p.evaluate('HV.ui.clearSpell()')
    press('[data-k=map]')
    hit('#over .pin')
    press('#over .x')

    p.evaluate(STAGE, ['xx','tw4'])
    tiles(16)
    p.evaluate('HV.ui.clearSpell()')
    press('[data-names=who]')
    assert p.locator('[data-tag]').count() == 31
    press('[data-slot=lotta]')
    press('[data-slot=nils]')
    assert p.evaluate("HV.S.slots") == ['pupilB','lotta','nils']
    shot('tags')
    assert not p.evaluate("HV.F('openedbook')")
    press('[data-note=kitten3]')
    assert p.evaluate("HV.F('openedbook')")
    press('[data-all]')
    press('[data-tag=nils]')
    assert p.evaluate('HV.sp.who.name') == 'nils'
    press('.tile[data-w=vel]')
    press('[data-names=to]')
    press('[data-tag=pupilB]')
    assert p.evaluate('HV.sp.to.name') == 'pupilB'
    p.evaluate('HV.ui.clearSpell()')
    press('[data-k=map]')
    shot('map')
    hit('#over .pin')
    press('[data-p=tower]')
    shot('tower')
    hit('#over .pin')
    press('#over .x')

    p.evaluate(STAGE, ['w3b','class'])
    press('[data-names=who]')
    press('[data-tag=johanna]')
    press('.tile[data-w=ruf]')
    assert p.evaluate('HV.ui.spell().who.name') == 'johanna'
    assert not p.evaluate("document.querySelector('.cast').dataset.no")
    assert not p.evaluate("HV.sp.marks.length")
    shot('lesson')
    if args.events:
        demo()
        cast()
        assert p.evaluate("HV.S.step==='w4' && !HV.S.tags.includes('johanna')")
        press('[data-k=map]')
        press('[data-p=lounge]')
        p.wait_for_function("!HV.busy()&&HV.S.tags.includes('pupilB')")
        press('[data-names=who]')
        press('[data-tag=pupilB]')
        press('.tile[data-w=ruf]')
        assert not p.evaluate("HV.sp.marks.length")
        cast()
        assert p.evaluate("HV.S.step==='w4b' && HV.F('out_oke')")
    p.evaluate(STAGE, ['q2c','tw4'])
    p.evaluate("HV.S.words=Ch2.MUST.concat('mira');HV.ui.refresh()")
    if args.events:
        demo()
        assert not p.evaluate("HV.world.get('house1').s.light")
        stage_tap('everflame')
        press('.tile[data-w=mira]')
        press('[data-letter=lumi]')
        stage_tap('house1')
        cast()
        assert p.evaluate("HV.S.step==='q2d' && HV.world.get('house1').s.light")
        stage_tap('house1')
        press('.tile[data-w=non]')
        press('.tile[data-w=mira]')
        cast()
        assert not p.evaluate("HV.world.get('house1').s.light")
        press('[data-s=undo]')
        p.wait_for_function("HV.world.get('house1').s.light")
        p.evaluate("HV.winter.clock+=80")
        p.wait_for_function("!HV.world.get('house1').s.light")
    stage_tap('everflame')
    p.wait_for_function("HV.sp.who?.id==='everflame'")
    press('.tile[data-w=mira]')
    press('[data-letter=lumi]')
    hit('#panel .boxes label button')
    press('[data-condition]')
    press('[data-cond=non]')
    press('[data-cond=ig]')
    press('[data-accept]')
    shot('mira')
    assert p.evaluate('HV.ui.spell().to.sel') == ['non','ig']
    assert p.evaluate("HV.winterMagic.destinations().filter(e=>e.d.house).length") == 9
    assert not p.evaluate("document.querySelector('.cast').dataset.no")
    assert not p.evaluate("HV.knows('lumi')")
    if args.events:
        p.evaluate(STAGE,['xx','lounge'])
        press('[data-k=map]')
        press('[data-mode=spell]')
        press('[data-p=town]')
        press('.tile[data-w=ig]')
        cast()
        assert p.evaluate("HV.F('far_town')&&HV.world.place==='lounge'")
        p.evaluate(STAGE,['j1','landing'])
        press('[data-k=map]')
        press('[data-p=tower]')
        press('[data-p=tw5]')
        assert p.locator('#top [data-ascent]').is_visible()
        press('#top .x')
        press('#over .x')
        assert p.evaluate("HV.world.place==='landing'")
    for step, room, key in [('j2','tw5','town'),('j5','tw5','gap'),('y1','town','compass')]:
        p.evaluate(STAGE, [step,room])
        press('[data-k=map]')
        hit('#over .pin')
        press('[data-p='+key+']')
        press('.tile[data-w=vel]')
        assert p.evaluate("HV.winterMagic.remote(HV.sp.who)&&!HV.ui.needTo()")
        assert not p.evaluate("document.querySelector('.cast').dataset.no")
        if args.events and step=='y1':
            cast()
            assert p.evaluate("HV.F('lake')&&HV.S.step==='y1b'")
    assert not errors, errors[:5]
    print(prefix, '名札帳・地図・名ざし・写し OK', flush=True)


result = []
print('出力先', out, flush=True)
with local() as base, sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    print(browser.version, flush=True)
    for pair in args.size.split(','):
        width, height = map(int, pair.split('x'))
        page = browser.new_page(viewport={'width':width,'height':height},has_touch=width<=1180)
        page.on('pageerror',lambda e:print('JS',e.stack,flush=True))
        try:
            check(page, width, height, result)
        except Exception:
            print(page.evaluate("()=>[HV.S.step,HV.sp.who,HV.sp.to,HV.sp.fx,HV.sp.letter,HV.lock,document.body.innerText.slice(-350)]"),flush=True)
            page.screenshot(path=out/'error.png')
            raise
        finally:
            page.close()
    browser.close()
(out/'metrics.json').write_text(json.dumps(result, ensure_ascii=False, indent=2),encoding='utf8')
