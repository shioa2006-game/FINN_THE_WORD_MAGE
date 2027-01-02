"""④・⑥の接続、代替、会話ログを実際の舞台で照合。専用の試写サーバーで実行する。"""
import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--port', type=int, default=8157)
parser.add_argument('--only', choices=['autumn', 'founders'])
parser.add_argument('--mode', choices=['full', 'manual', 'skip', 'fault', 'missing', 'title'])
parser.add_argument('--records', type=Path, help='winter56.py で作った記録からの再開も試す')
args = parser.parse_args()
url = f'http://127.0.0.1:{args.port}/'
out = Path(os.environ['TMPDIR'])
CALLS = ['ニルーーース！！ おはよーーー！！', 'ニルーース！ さむーーい！！']
FIN = '……父さんと、ニルスの母さんの そりみたいに。'
SETUP = """([key,mode])=>{
  const H=HV, U=H.ui, C=Ch2;
  window.watch={spoken:[],events:[],sound:[],titles:0};
  const echo=U.line,show=H.movie.show,se=H.audio.se;
  U.line=(k,m,t,o)=>{watch.spoken.push(t);return echo(k,m,t,o)};
  H.audio.se=(k,...xs)=>{if(k==='bell2')watch.titles++;return se(k,...xs)};
  H.opts.se=1; H.opts.calm=mode==='manual'; H.opts.fast=mode==='manual';
  H.auto=1; H.speed=30;
  H.movie.show=async id=>{
    H.speed=mode==='missing'?10:1;
    const r=await show(id);watch.events.push([id,r.reason,r.read.length]);H.speed=20;
    return r;
  };
  const script=C.lines(C.part('j7').intro), i=script.indexOf('@movie founders 5');
  if(i<0)throw Error('回想の入口なし');
  watch.rows=script.slice(i+1,i+6).map(x=>{const q=C.parse(x);return [q.name||H.things[q.who].name,q.text]});
  return H.flow.ready();
}"""


def review(key, mode):
    small = mode in ('manual', 'skip', 'title')
    viewport = dict(width=844, height=390) if small else dict(width=1366, height=768)
    page = edge.new_page(viewport=viewport, has_touch=small)
    errors, failed = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: failed.append(r.url))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.set_default_timeout(55000)
    if mode == 'missing':
        page.route('**/art/backgrounds/'+key+'.js*', lambda r: r.abort())
    page.goto(url+'review/'+key)
    assert page.evaluate(SETUP, [key, mode]), (key, mode, errors, failed)
    press = page.tap if small else page.click
    press('#screening')
    rows = [['ロッタ', s] for s in CALLS] if key == 'autumn' else page.evaluate('watch.rows')
    if mode != 'missing':
        page.wait_for_function('HV.movie.player?.playing && HV.movie.player.time>0')
        got = page.evaluate(r"""()=>{
          const p=HV.movie.player,s=p.sound.cue;
          p.sound.cue=function(name,t){watch.sound.push([name,t]);return s.call(this,name,t)};
          if(!HV.busy()||!HV.stage.stop||!document.querySelector('#talk').hidden)throw Error('上映中の舞台');
          return p.film.lines.map(l=>[l.who,l.text.replace(/\n/g,'')]);
        }""")
        assert got == rows, (got, rows)
        if mode == 'manual':
            assert page.evaluate('HV.movie.player.options.calm && HV.movie.player.options.speed===1.5')
            press('[data-film=auto]')
            for i in range(len(rows)):
                page.wait_for_function('HV.movie.player?.waiting')
                assert page.evaluate('document.querySelector(".cinema-spoken").textContent.replaceAll("\\n","")') == ''.join(rows[i])
                page.screenshot(path=out/f'{key}-manual-{i}.jpg')
                press('[data-film=pause]')
        elif mode == 'skip':
            press('[data-film=pause]')
            assert page.evaluate('!HV.movie.player.playing')
            press('[data-film=pause]')
            press('[data-film=skip]')
        elif mode == 'title':
            page.evaluate('HV.movie.player.seek(HV.movie.player.film.cuts.at(-1).start)')
            page.wait_for_function("watch.sound.some(([name])=>name==='bell')")
            page.keyboard.press('Escape')
        elif mode == 'fault':
            page.evaluate("""()=>{
              const p=HV.movie.player;
              p.seek(p.film.lines[1].start+.51);
              document.querySelector('.cinema canvas').dispatchEvent(new Event('contextlost'));
            }""")
        elif mode == 'full':
            assert page.evaluate('HV.movie.player.options.speed===1')
            for i, t in enumerate(page.evaluate('HV.movie.player.film.cuts.map(c=>c.start+c.poster)')):
                page.wait_for_function('t=>HV.movie.player?.time>=t', arg=t)
                assert page.evaluate('HV.movie.player.index') == i
                page.screenshot(path=out/f'{key}-full-{i}.jpg')
    page.wait_for_function('watch.events.length===1 && !HV.busy()')
    info, log = page.evaluate('[watch,HV.ui.history]')
    title = key == 'autumn'
    reason = {'missing':'error', 'fault':'error', 'title':'skip', 'skip':'skip'}.get(mode,'end')
    assert info['events'][0][:2] == [key,reason], info
    if mode == 'fault':
        assert info['events'][0][2] == 1
    for row in rows:
        assert log.count(row) == 1, (row,log)
    rest = [] if title or reason != 'error' else [s for _, s in rows][int(mode == 'fault'):]
    assert [s for s in info['spoken'] if s in [r[1] for r in rows]] == rest
    i = log.index(rows[0])
    assert log[i:i+len(rows)] == rows
    assert log[i+len(rows)][1] == ('ニルーーーーース！！' if title else FIN)
    if title:
        assert info['titles']+sum(n=='bell' for n,_ in info['sound']) == 1, info
        assert page.evaluate("HV.S.step==='w1' && HV.world.get('frostpane').s.ice")
    else:
        assert page.evaluate("HV.S.step==='j7' && HV.F('master') && !HV.F('answered') && !!HV.world.get('towerLamp')")
        if mode in ('full','manual'):
            assert [n for n,t in info['sound'] if n=='answer' and abs(t-25.25)<.001] == ['answer']
    assert page.evaluate("""!HV.movie.active && !HV.stage.stop && !document.querySelector('.cinema,#fade.on,.turn-season')
        && !document.querySelector('#view').inert && HV.noSave && localStorage.length===0""")
    assert not errors and (not failed if mode!='missing' else failed and all(key+'.js' in u for u in failed)), (errors, failed)
    print(key, mode, viewport['width'], info['events'], '字幕・台詞・ログ・操作復帰 OK', flush=True)
    page.context.close()


def resume(key):
    """実走記録の上映前と、操作を返した後の両方でつづきから開く。"""
    step = 'w1' if key=='autumn' else 'j7'
    saved = json.loads((args.records / (step+'.json')).read_text(encoding='utf8'))
    page = edge.new_page()
    page.goto(url)
    page.evaluate("""([data,step])=>{
        const k='opw.beyond9.finn.ch2',s=JSON.parse(data[k]);
        delete s.f['in_'+step];delete s.f.master;
        data[k]=JSON.stringify(s);
        Object.assign(localStorage,data);
    }""", [saved, step])
    for trial in range(3):
        page.reload()
        page.evaluate(SETUP,[key,'skip'])
        page.click('[data-g=cont]')
        if trial<2:
            page.wait_for_function('HV.movie.player?.playing')
            assert page.evaluate('HV.movie.player.film.id') == key
            if trial==0:
                assert page.evaluate("!HV.store.read(2).state.f['in_'+HV.S.step]")
                continue
            page.click('[data-film=skip]')
        page.wait_for_function("HV.S.ch===2 && !HV.busy() && HV.store.read(2).state.f['in_'+HV.S.step]")
        assert page.evaluate('watch.events.length') == (1 if trial==1 else 0)
        assert page.evaluate('HV.S.step') == step
    page.context.close()
    print(key,'上映中の再読込・上映後の再開 OK',flush=True)


with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as edge:
    print('Edge',edge.version,flush=True)
    for key in ([args.only] if args.only else ['autumn','founders']):
        for mode in ([args.mode] if args.mode else ['skip','fault','missing','manual','full','title']):
            if mode!='title' or key=='autumn':
                review(key, mode)
        if args.records:
            resume(key)
