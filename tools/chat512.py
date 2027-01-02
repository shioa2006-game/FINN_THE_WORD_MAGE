"""五層の戦いから家族との再会まで。雑談の待ちかたと、西口への自動移動を実画面で確かめる。
記録は winter56.py の出力（十五語の --full は五層で Lv12 に届き、十語は届かない）。"""
import argparse
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'lab/visual-phase5-3-a2/tools'))
from room import local

CASES = ['reach', 'short', 'resume', 'quick', 'cut', 'pair', 'asleep', 'old']
parser = argparse.ArgumentParser()
parser.add_argument('full', type=Path, help='五層で Lv12 に届く記録のディレクトリ')
parser.add_argument('ten', type=Path, help='五層で Lv12 に届かない記録のディレクトリ')
parser.add_argument('--case', nargs='+', choices=CASES, default=CASES)
parser.add_argument('--before', action='store_true', help='変更前の版で流れだけを書き出す')
args = parser.parse_args()
out = Path(os.environ['TMPDIR'])
CHAT = 'ねえ、フィンの声、ちょっと 大きくなった！'
LAST = 'それは へたに なった！'

INIT = """() => {
  Object.assign(HV,{auto:1,speed:14,autoPick:0}); HV.opts.fast=1;
  window.trace=[];
  const line=HV.ui.line, enter=HV.play.enter, toast=HV.ui.toast, where=()=>HV.S.step+'@'+HV.world.place;
  HV.ui.line=(k,m,t,o)=>{trace.push([where(),'line',String(t)]);return line(k,m,t,o)};
  HV.play.enter=(p,o)=>{trace.push([where(),'enter',p+(o&&o.noStory?' 自動':'')]);return enter(p,o)};
  HV.ui.toast=(h,c,...x)=>{trace.push([where(),'toast',h.replace(/<[^>]+>/g,' ')]);return toast(h,c,...x)};
  window.fighter=setInterval(()=>{if(HV.world.fighting)auto53battle('left')},60);
}"""


def boot(data):
    page.goto(home)
    page.evaluate('s=>{localStorage.clear();for(const k in s)localStorage[k]=s[k]}', data)
    again()


def again():
    """とじて、つづきから。"""
    page.reload()
    page.evaluate(INIT)
    page.add_script_tag(path=ROOT / 'tools/auto53battle.js')
    page.locator('[data-g=cont]').click()
    page.wait_for_function('HV.S.ch===2 && HV.world.place')
    ready()


def ready():
    page.wait_for_function('!HV.busy() && !HV.world.fighting && HV.world.place')


def spot():
    return page.evaluate("HV.S.step+'@'+HV.world.place")


def waiting():
    return page.evaluate('HV.S.f.chats||[]')


def stored():
    return page.evaluate('HV.store.read().state.f.chats||[]')


def count(text=CHAT):
    return page.evaluate('t=>trace.filter(q=>q[1]==="line"&&q[2].includes(t)).length', text)


def rest(seconds=1.0):
    """雑談が始まるのに足りる時間（1.6 秒÷14）を何度も越えて待つ。"""
    page.wait_for_timeout(int(seconds * 1000))


def go(place):
    page.locator('[data-k=map]').click()
    if place.startswith('tw'):
        page.locator('[data-p=tower]').click()
    page.locator('[data-p="' + place + '"]').click()
    page.wait_for_function('p=>HV.world.place===p', arg=place)


def cast(who, words, to=None, letter=None):
    page.evaluate("""([who,fx,to,letter])=>{
      HV.ui.clearSpell();Object.assign(HV.sp,{who:{id:who},fx:fx.split(' '),to,letter});
      HV.ui.refresh();HV.play.preview();
      if(letter){HV.sp.letter=letter;HV.sp.to=to;HV.ui.refresh();}
    }""", [who, words, to and {'id': to}, letter])
    page.locator('#panel .cast').click()


def rescue():
    """ランプの光を一つ目の矢印へ写し、そこから残りへまとめて写す。"""
    cast('handLamp', 'mira', 'arrow1', 'lumi'); ready()
    cast('arrow1', 'mira', 'arrow2', 'lumi'); ready()
    assert spot() == 'j2@west' and page.evaluate("Ch2.arrowsLit(HV.winter.world())===2"), spot()
    rest(); assert not count(), '救出の途中で雑談'
    cast('arrow2', 'mira', 'arrow3', 'lumi'); ready()
    cast('arrow3', 'mira', 'arrow4', 'lumi')
    page.wait_for_function("HV.S.step==='j3' && HV.world.place==='town' && !HV.busy()")


def tower(data):
    boot(data)
    assert spot() == 'j1b@town'
    go('tw5')
    page.wait_for_function("HV.F('f_yubikiri')")
    ready()


def order(*texts):
    rows = page.evaluate('trace')
    at = [next((i for i, r in enumerate(rows) if t in r[2]), -1) for t in texts]
    assert -1 not in at and at == sorted(at), (texts, at, rows)


def dump(name):
    (out / (name + '.tsv')).write_text(''.join('\t'.join(r).replace('\n', '／') + '\n' for r in page.evaluate('trace')), encoding='utf8')


def load(folder, step):
    return json.loads((folder / (step + '.json')).read_text(encoding='utf8'))


def mutate(data, code):
    """記録の冬の部分だけを書きかえる。"""
    key = next(k for k in data if k.endswith('.ch2'))
    return {**data, key: page.evaluate('([raw])=>{const s=JSON.parse(raw);(' + code + ')(s);return JSON.stringify(s)}', [data[key]])}


def case_reach():
    tower(load(args.full, 'j1b'))
    assert spot() == 'j2@west', spot()
    assert page.evaluate('HV.gear.lvOf(HV.S.exp)') == 12
    rest(); assert not count() and waiting() == stored() == ['lv12'], (count(), waiting())
    assert page.evaluate("trace.some(q=>q[1]==='toast'&&q[2].includes('レベル 12 に あがった'))"), '成長の知らせがない'
    page.screenshot(path=out / 'west.png')
    rescue()
    page.wait_for_function('t=>trace.some(q=>q[2].includes(t))', arg=LAST); ready()
    order('屋根つきの道を 走った', 'west 自動', '広場は こんなに 明るいのに', 'ニルス！', '学院で 覚えた魔法', CHAT, LAST)
    rest()
    assert count() == 1 and waiting() == stored() == [] and spot() == 'j3@town'
    assert page.evaluate("!trace.some(q=>q[1]==='enter'&&q[2]==='west')"), '手動で西口へ移った'
    dump('reach')
    again(); rest(); assert not count(), '再開後に重複'


def case_short():
    tower(load(args.ten, 'j1b'))
    assert spot() == 'j2@west' and page.evaluate('HV.gear.lvOf(HV.S.exp)') < 12
    rescue(); rest()
    assert not count() and waiting() == [] and spot() == 'j3@town'
    order('屋根つきの道を 走った', 'west 自動', '広場は こんなに 明るいのに', 'ニルス！', '学院で 覚えた魔法')
    dump('short')


def case_resume():
    # 救出の途中でとじても、雑談は待ったまま。西口を離れて戻っても同じ。
    boot(load(args.full, 'j2')); rest()
    assert spot() == 'j2@west' and not count() and waiting() == ['lv12']
    go('town'); ready(); rest(); assert not count() and waiting() == ['lv12'], '救出前の町で雑談'
    go('west'); ready(); again()
    assert spot() == 'j2@west' and waiting() == ['lv12']
    # 再会のあと、雑談の前でとじた記録から
    boot(load(args.full, 'j3'))
    page.wait_for_function('t=>trace.some(q=>q[2].includes(t))', arg=LAST); ready(); rest()
    assert count() == 1 and stored() == []
    again(); rest(); assert not count()


def case_quick():
    # 町で雑談より先に魔法を見せたら、中庭の大事な話では待ち、支度の町で流れる。
    boot(mutate(load(args.full, 'j3'), "s=>{s.f.shownMagic=1;s.f.chats=['lv12']}"))
    page.wait_for_function("HV.S.step==='j3b'&&HV.world.place==='court'"); ready(); rest()
    assert not count() and waiting() == ['lv12'], (count(), waiting())
    go('town'); page.wait_for_function('t=>trace.some(q=>q[2].includes(t))', arg=LAST); ready()
    assert stored() == [] and count() == 1


def case_cut():
    # 雑談の途中でとじたら、次は初めから一度だけ。
    boot(mutate(load(args.full, 'j3'), 's=>{}'))
    page.wait_for_function('t=>trace.some(q=>q[2].includes(t))', arg=CHAT)
    assert stored() == ['lv12']
    again(); page.wait_for_function('t=>trace.some(q=>q[2].includes(t))', arg=LAST); ready(); rest()
    assert count() == 1 and stored() == []


def case_pair():
    # 二つたまっても、同じ場面で続けては流さない。知らない印は残しても止まらない。
    boot(mutate(load(args.full, 'j3'), "s=>{s.f.chats=['none','lv12','lv15']}"))
    page.wait_for_function('t=>trace.some(q=>q[2].includes(t))', arg=LAST); ready(); rest(2)
    assert count('数えてみた') == 0 and stored() == ['none', 'lv15'], stored()
    go('hall'); page.wait_for_function("trace.some(q=>q[2].includes('数えてみた'))"); ready(); rest()
    assert count('数えてみた') == count() == 1 and stored() == ['none']


def case_asleep():
    # 話す人が眠っている間は始めない。
    boot(mutate(load(args.full, 'j3'), 's=>{}'))
    page.evaluate("()=>{const e=HV.world.get('lotta');if(e)e.s.sleep=1}")
    if not count():
        rest(); assert not count() and waiting() == ['lv12']
        page.evaluate("()=>{HV.world.get('lotta').s.sleep=0}")
    page.wait_for_function('t=>trace.some(q=>q[2].includes(t))', arg=LAST)


def case_old():
    # 変更前の版は、戦いのあと五層に残った状態を記録する。つづきから始めれば西口へ移る。
    boot(load(args.full, 'old-tw5'))
    assert spot() == 'j2@west' and not count(), spot()
    order('west 自動', '広場は こんなに 明るいのに')
    assert page.evaluate('HV.records.parse(HV.records.file(true))&&1')


with local() as url, sync_playwright() as pw, pw.chromium.launch(channel='msedge', args=['--disable-gpu']) as browser:
    home = urljoin(url, '../../')
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    page.set_default_timeout(60000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    page.goto(home)
    if args.before:
        tower(load(args.full, 'j1b')); rest(2); ready()
        dump('before'); print(spot(), '雑談', count())
        (args.full / 'old-tw5.json').write_text(json.dumps(page.evaluate('Object.assign({},localStorage)')), encoding='utf8')
        page.screenshot(path=out / 'before.png')
    else:
        for name in args.case:
            try:
                globals()['case_' + name]()
                assert not errors, errors
                print('合格', name, flush=True)
            except Exception:
                page.screenshot(path=out / (name + '-error.png')); dump(name + '-error')
                print('停止', name, spot(), waiting(), errors, flush=True)
                raise
