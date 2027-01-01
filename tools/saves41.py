"""第一章の保存互換性と、再開後の環境オブジェクトを確認する。

引数なしは tools/fixtures/saves の旧3版の固定資料。
17件を調べる場合は v0.1.0、v0.2.0、v0.2.1 の順に beyond9_ck ディレクトリを指定。
専用の新規ブラウザコンテキストで本編の localStorage だけを使う。
"""
import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / 'tools/fixtures/saves'
SAMPLES = {'v010':'v2', 'v020':'i3', 'v021':'free'}
OPTIONS = dict(bgm=0, se=.2, calm=1, fast=1)
FIELDS = ('v step phase place words eq bag items coin exp side white shade wins '
          'calms casts rec beasts f hist sight').split()


def resume(page):
    page.reload()
    page.evaluate('HV.auto=1;HV.autoPick=0;HV.speed=32')
    page.locator('[data-g=cont]').click()
    page.wait_for_function("HV.world.place!=='' && !HV.busy()")
    page.wait_for_function("HV.stage.order.length>0")


def inspect_free(page):
    # 正攻法の寄り道記録。地図から移動して実際に復元された個体の描画指定を読む。
    states = {
        'town': {'dough': 'risen', 'roofkite': 'up'},
        'greenhouse': {'sunflower': 'grown', 'tulip': 'grown', 'fern': 'grown', 'bigkabu': 'grown'},
        'lounge': {'musicbox': 'spin'},
        'forest': {'fbox': 'open', 'hedge': 'up'},
        'gorge': {'gpillar': 'native'},
        'ruin1': {'tor1': 'lit', 'tor2': 'lit', 'tor3': 'normal', 'tor4': 'normal', 'oldlamp': 'shine'},
    }
    for room, expected in states.items():
        page.locator('[data-k=map]').click()
        page.locator(f'.pin[data-p={room}]').click()
        page.wait_for_function('k=>HV.world.place===k && !HV.busy()', arg=room)
        actual = page.evaluate("""ids=>Object.fromEntries(ids.map(id=>{
          const e=HV.world.get(id);
          if(!HV.objects.owns(e))throw Error('旧描画 '+id);
          const {r}=HV.objects.info(e);
          return [id,[...r.state.split('+'),...(r.up?['up']:[])]];
        }))""", list(expected))
        for key, part in expected.items():
            assert part in actual[key], (room, key, part, actual)

    # 消えている二本を同時に点火。保存実行は本編にまかせ、もう一度つづきから。
    page.locator('[data-k=multi]').click()
    for key in ('tor3', 'tor4'):
        point = page.evaluate("""k=>{
          const G=HV.stage,b=G.body(HV.world.get(k));return G.screen(b.cx,b.cy);
        }""", key)
        page.mouse.click(point['x'],point['y'])
    assert page.evaluate('HV.ui.targets().map(e=>e.id).sort()') == ['tor3', 'tor4']
    page.locator('.tile[data-w=ig]').click()
    page.locator('.cast').click()
    page.wait_for_function("""()=>!HV.busy() &&
        ['tor3','tor4'].every(k=>HV.load().ents.ruin1[k]?.s?.fire)""")
    resume(page)
    torches = page.evaluate("""()=>[1,2,3,4].map(i=>{
      const e=HV.world.get('tor'+i),q=HV.objects.info(e);
      return [q.seed,!!e.s.fire,q.r.state.split('+').includes('lit')];
    })""")
    assert torches == [[i, True, True] for i in range(1,5)], torches
    print(f'  {len(states)}か所・{sum(map(len,states.values()))}個体、複数点火と再開 OK', torches, flush=True)


def check(browser, version, folder, stage):
    raw = (folder / f'main_{stage}.json').read_text(encoding='utf8')
    source = json.loads(raw)
    assert source['v']==1
    # 開封済みの保存に限り、舞台再構築で新たに補われる受取印を期待する。
    if source['ents'].get('forest',{}).get('fbox',{}).get('open'):
        source['f']['box_fbox']=1
    errors = []
    with browser.new_context(viewport=dict(width=1280,height=720)) as context:
        page = context.new_page()
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.on('requestfailed',lambda req: errors.append(req.url))
        page.goto((ROOT/'index.html').as_uri())
        assert page.evaluate('ObjectArt.releaseH') == '3.0-H'
        page.evaluate("""([save,opt])=>{
          localStorage.setItem(HV.SAVE_KEY,save);
          localStorage.setItem(HV.OPT_KEY,JSON.stringify(opt));
        }""", [raw, OPTIONS])
        for i in range(2):
            resume(page)
            saved, options, result = page.evaluate('()=>{const r=HV.save();return [HV.load(),HV.opts,r]}')
            assert result=='ok' and saved['ch']==1, (version,stage,i,result)
            assert page.evaluate("localStorage.getItem(HV.SAVE_KEY)")==raw, (version,stage,'旧鍵の変更')
            tiles = page.locator('#panel .tile:visible').evaluate_all('els=>els.map(e=>e.dataset.w)')
            assert sorted(tiles)==sorted(source['words']), (version,stage,i,'習得した札',tiles)
            for playing in [False,True]:
                snapshot = page.evaluate('p=>HV.records.parse(HV.records.file(p)).rows',playing)
                copy = json.loads(snapshot['ch1'])
                assert set(snapshot)=={'ch1','col','last'} and copy['ch']==1 and all(copy[k]==saved[k] for k in FIELDS), (version,stage,i,'ひかえ',playing)
            for field in FIELDS:
                assert saved[field]==source[field], (version, stage, i, field, source[field], saved[field])
            for field, value in OPTIONS.items():
                assert options[field]==value, (version, stage, field, options)
        print(version, stage, saved['place'], len(saved['words']), '語 再保存・再開 OK', flush=True)
        if stage=='free':
            inspect_free(page)
            assert page.evaluate("localStorage.getItem(HV.SAVE_KEY)")==raw
        assert not errors, errors


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folders',type=Path,nargs='*',metavar='beyond9_ck')
    args = parser.parse_args()
    if args.folders and len(args.folders)!=len(SAMPLES):
        parser.error('引数なし、または v0.1.0、v0.2.0、v0.2.1 の3フォルダを指定してください。')
    checks = [(v,FIXTURES/v,stage) for v,stage in SAMPLES.items()]
    if args.folders:
        checks = [(v,d,stage) for v,d in zip(SAMPLES,args.folders)
                  for stage in ['v2','k2','l2','i3','end'] + ([] if v=='v010' else ['free'])]
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        print('Edge', browser.version)
        for case in checks:
            check(browser,*case)
        print('保存互換',len(checks),'件 OK')
