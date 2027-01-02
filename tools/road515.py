"""西口の四つの矢印、ムービーの差し込み口、旧記録からの再開を実画面で確かめる。
記録は winter56.py の出力。十語・十五語のどちらでも使える。"""
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright
from world512 import stage

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'lab/visual-phase5-3-a2/tools'))
from room import local

records = Path(sys.argv[1])
size = [int(n) for n in (sys.argv[2] if len(sys.argv) > 2 else '1366x768').split('x')]
out = Path(os.environ['TMPDIR'])
errors = []


def run(code, a=None):
    return page.evaluate("""async a=>{
      const H=HV,B=H.winter,C=Ch2,w=B.world();
      const cast=async(who,fx,to,letter)=>{
        if(typeof who==='string')who={id:who};
        const sp={who,fx:fx.split(' '),to:typeof to==='string'?{id:to}:to,letter};
        await B.cast(sp,H.laws.targets(w.ents,who),H.lang.read(sp.fx).list);
      };""" + code + '}', a)


def start(flags=None, ents=None, reload=False):
    """実走記録の西口から。flags・ents は旧版の途中の記録を作る。"""
    if not reload:
        data = json.loads((records / 'j2.json').read_text(encoding='utf8'))
        page.evaluate("""([data,flags,ents])=>{
          const k='opw.beyond9.finn.ch2', s=JSON.parse(data[k]);
          Object.assign(s.f,flags);if(ents)s.ents.west=ents;
          data[k]=JSON.stringify(s);
          HV.store.close?.();localStorage.clear();Object.assign(localStorage,data);
        }""", [data, flags or {}, ents])
    page.reload()
    run("""H.auto=1;H.autoPick=0;H.speed=60;H.opts.fast=1;H.opts.bgm=H.opts.se=0;
      const r=H.store.title().now;await H.begin(r.state,r);
      window.flow=[];
      const cue=B.cue,line=H.ui.line,keep=H.ui.rememberLine;
      B.cue=(k,...x)=>{flow.push('@'+k);return cue(k,...x)};
      H.ui.line=(k,m,t,o)=>{flow.push(t);return line(k,m,t,o)};
      H.ui.rememberLine=(k,t,o)=>{flow.push('ログ '+t);return keep(k,t,o)};""")
    page.wait_for_function('!HV.busy()')
    assert run('return [w.step,w.place]') == ['j2', 'west'] and not errors, errors


def shot(name):
    run('H.ui.closeCard();H.ui.clearSpell();H.ui.refresh()')
    page.wait_for_timeout(350)
    page.screenshot(path=out / (name + '.jpg'), type='jpeg', quality=88)


CALL = 'フィン！　見えたぞ、おまえの灯り！'
LAMP = "await cast('handLamp','mira',{sel:['ak']},'lumi');"


def finish(mode="end"):
    """四つを照らし、家族との再会までの合図と台詞を返す。"""
    # 実プレイヤーが開いてから操作する。描画失敗も実際の canvas から伝える。
    run("""const show=H.movie.show;
      H.movie.show=async id=>{flow.push('上映 '+id);
        const r=await show(id);flow.push('終了 '+r.reason);return r;};
      if(a==='skip'||a==='error')H.speed=4;
      window.crossing=(async()=>{""" + LAMP + "})();", mode)
    if mode in ('skip','error'):
        page.wait_for_function("HV.movie.player?.playing && HV.movie.player.time>.18")
        if mode=='skip':
            page.locator('[data-film="skip"]').click()
        else:
            run("document.querySelector('.cinema canvas').dispatchEvent(new Event('contextlost'))")
    page.wait_for_function("HV.S.step==='j3'&&!HV.busy()")
    run('await crossing')
    assert run("return flow.filter(s=>s==='上映 road').length===1 && flow.includes('終了 '+a)", 'error' if mode=='missing' else mode)
    assert not page.locator('.cinema').count()
    assert run("return w.F('passed1')&&w.F('passed2')") and not errors, errors
    got = run('return flow')
    return [s for s in got if s in ('@cart', '@sleigh', '@family', '@maren_run') or CALL in s]


with sync_playwright() as pw, local() as url:
    browser = pw.chromium.launch(channel='msedge')
    page = browser.new_context(viewport={'width': size[0], 'height': size[1]},
                               has_touch=size[0] <= 1180).new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(urljoin(url, '../../'))

    start()
    shot('lit0')
    for key in ('arrow1','arrow2','arrow3','arrow4','wintercart','sledge','handLamp','westPole'):
        stage(page,key,size[0] <= 1180)
        page.wait_for_function('id=>HV.ui.cardOf?.id===id',arg=key,timeout=3500)
        run('H.ui.closeCard();H.ui.clearSpell()')
    print('画面から矢印4本・そり2台・手元のランプ・街灯を選択 OK',flush=True)
    boxes = run("""H.stage.snap();H.stage.draw(0);
      return C.ARROWS.map(id=>{
        const e=w.g(id),b=H.stage.box(e);let hit=0;
        for(let i=1;i<10;i++)for(let j=1;j<10;j++)
          if(H.stage.pick(b.x+b.w*(i-5)/10,b.y-b.h*j/10,14)===e)hit++;
        return [id,hit];
      })""")
    print('矢印ごとに選べる点（81点中）', boxes, flush=True)
    assert all(n > 20 for _, n in boxes), boxes
    for i, (a, b) in enumerate([('handLamp', 'arrow1'), ('arrow1', 'arrow2'), ('arrow2', 'arrow3')], 1):
        run("await cast(a[0],'mira',a[1],'lumi')", [a, b])
        assert run('return C.arrowsLit(w)') == i
        assert f'{i} / 4' in page.locator('#where').inner_text()
        shot(f'lit{i}')
    run('B.clock+=500;C.fade(H,w);H.save()')
    start(reload=True)
    assert run('return C.arrowsLit(w)') == 3
    print('三つ点けて時間経過・再読込しても三つのまま OK', flush=True)

    expect = ['@cart', '@sleigh', CALL, '@family', '@maren_run']
    shown = ['ログ ' + CALL, '@family', '@maren_run']
    assert finish() == shown
    shot('after')
    for reason in ('skip','error','missing'):
        start()
        if reason=='missing':
            page.route('**/chapters/ch02/road.js*', lambda route: route.abort())
        got = finish(reason)
        assert got == (shown if reason=='skip' else expect), [reason, got]
    page.unroute('**/chapters/ch02/road.js*')
    print('実上映の完走・スキップ・描画停止・読込失敗 OK', flush=True)

    start()
    assert run("await cast('handLamp','mira','arrow1','lumi');return C.arrowLit(w,'arrow1')")
    assert run("await cast('arrow1','non lumi');return !C.arrowLit(w,'arrow1')&&!w.s('arrow1').spare")
    run("""const swap=B.art.replaceArrow;window.fracture=[];
      B.art.replaceArrow=(q,broken)=>{fracture.push(broken);return swap(q,broken)};""")
    for spell in ('gran', 'non sana', 'ig', 'non ak'):
        assert run("""await cast('arrow1',a);const s=w.s('arrow1');
          return s.spare&&s.ice&&!C.arrowLit(w,'arrow1')&&!w.g('arrow1').replacing""", spell), spell
    assert run('return fracture') == [True,True,False,False]
    print('消灯・破片としずくの描き分け・連続交換 OK',flush=True)
    light = {'s': {'light': 1}}
    for flags in ({'passed1': 1, 'blocked': 1}, {'passed2': 1, 'snowclear': 1}, {'snowclear': 1}):
        start(flags, {'arrowNear': light, 'arrowFar': light, 'roadSnow': {'gone': 1}})
        assert run("return !w.F('passed1')&&!w.F('passed2')&&C.arrowsLit(w)===0&&!!w.g('wintercart')&&!!w.g('sledge')")
        assert finish() == shown
    print('旧版の途中の記録（父だけ・母だけ・除雪だけ）から完了 OK', flush=True)
    browser.close()
assert not errors, errors
