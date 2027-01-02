"""本編と同じルートのムービー制作室を専用Edgeで開く。通常作品、ショートの一覧と選択、記録の隔離を検査。"""
import argparse
import json
import os
from contextlib import nullcontext
from pathlib import Path
import sys
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'lab/visual-phase5-3-a2/tools'))
from room import local

OUT = Path(os.environ['TMPDIR'])
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url', help='末尾が / の公開ゲームURL。省略時は手元で配信する')
parser.add_argument('--full', action='store_true', help='通常6作品を最後まで再生する')
parser.add_argument('--all', action='store_true', help='全ショートをボタンから順に開いて最後まで再生する')
parser.add_argument('--size', default='1366x768')
args = parser.parse_args()
width, height = map(int, args.size.split('x'))
examples = ['1-v2-rope', '2-w1-frost', '2-w2-snowthrow', '2-w4-sleeve', '2-w5b-up', '2-j7-wave', '2-x1-welcome',
            '2-o4-hammer', '2-e1b-letters', '2-j1b-blizzard', '2-j2-arrow', '2-j2-cart', '2-j2-sleigh',
            '2-j2-family', '2-j2-cheek', '2-j2-maren', '2-j3-share', '2-j4-name', '2-x1b-write', '2-x2-white']


def check(page, base):
    url = urljoin(base, 'lab/cinematics/')
    errors = []
    page.set_default_timeout(120000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:220]) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append((r.status,r.url)) if r.status >= 400 else None)
    page.on('requestfailed', lambda r: errors.append((r.failure,r.url)))
    page.goto(url+'?movie=departure')
    page.wait_for_function('window.studio?.ready')
    snapshot = 'JSON.stringify(Object.entries(localStorage).sort())'
    before = page.evaluate(snapshot)
    catalog = page.evaluate('Film.catalog.map(({id,name,chapter})=>({id,name,chapter}))')
    assert [item['id'] for item in catalog] == ['departure','home','words','autumn','road','founders'], catalog
    for movie in catalog:
        key = movie['id']
        if page.locator('#chapter').input_value() != movie['chapter']:
            page.select_option('#chapter',movie['chapter'])
        if page.locator('#movie').input_value() != key:
            page.select_option('#movie',key)
        page.wait_for_function('k=>window.studio?.ready && studio.entry.id===k',arg=key)
        page.click('#again')
        page.wait_for_function('studio.player.playing && studio.player.time>1')
        page.screenshot(path=OUT/(key+'.jpg'))
        if args.full:
            page.wait_for_function('studio.player.finished && studio.player.time===studio.player.duration',timeout=150000)
        else:
            page.click('#skip')
            page.wait_for_function('studio.player.finished')
        movie['duration'] = page.evaluate('studio.player.duration')
        if key in ('autumn','founders'):
            cuts=page.locator('#cuts .thumb')
            assert cuts.count()==(5 if key=='autumn' else 6)
            for i in range(cuts.count()):
                cuts.nth(i).click()
                assert page.evaluate("""i=>{
                    const p=studio.player,c=p.film.cuts[i];
                    return p.index===i && !p.playing && Math.abs(p.time-c.start-c.poster)<.001;
                }""",i)
            page.evaluate('Promise.all([...document.querySelectorAll("#cuts img")].map(img=>img.decode()))')
        print('通常',movie,'全編' if args.full else '開始・スキップ',flush=True)
    page.click('nav a[href="shorts.html"]')
    page.wait_for_function('window.Shorts?.list.length && document.querySelector("#cuts .thumb")')
    rows = page.evaluate('Shorts.list.map(({id,chapter,name,dur,number})=>({id,chapter,name,dur,number}))')
    ids = [r['id'] for r in rows]
    assert len(ids)==len(set(ids))==94 and sum(r['chapter']==1 for r in rows)==21
    # 旧番号は既存の作品だけが持つ。あとから足した作品は管理IDで探す。
    by_number = {int(r['number']): r['id'] for r in rows if r['number']}
    assert sorted(by_number)==[i for i in range(1,111) if i not in (19,26,27,35,37,39,41,42,48,57,64,65,68,75,78,82,83,85,104)]
    assert by_number[58]=='2-j2-cart' and by_number[61]=='2-j2-cheek'
    assert page.locator('#cuts .thumb').count()==len(rows)
    assert set(ids)=={f.stem for f in (ROOT/'lab/cinematics/images/shorts').glob('*.webp')}
    data = dict(normal=catalog, shorts=rows)
    (OUT/'catalog.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
    # 画面外の遅延読込分も、通信を一度に集中させず照合する。
    missing = page.evaluate("""async()=>{
        const entries=[...document.querySelectorAll('#cuts img')],bad=[];
        for(let i=0;i<entries.length;i+=4)await Promise.all(entries.slice(i,i+4).map(async img=>{
          img.loading='eager';
          try {await img.decode();if(!img.naturalWidth)bad.push(img.src);}catch{bad.push(img.src);}
        }));
        return bad;
    }""")
    assert not missing,missing
    print('全画像の読込',len(ids),'件',flush=True)
    ready = """id=>{
      const j=document.querySelector('#stage iframe')?.contentWindow.Projector;
      return j?.entry?.id===id && j.time>=j.entry.dur-.01 &&
        document.querySelector('#frame').getAttribute('aria-busy')==='false';
    }"""
    for key in ids if args.all else examples:
        page.locator('#cuts .thumb[data-id="'+key+'"]').click()
        page.wait_for_function(ready,arg=key)
        assert page.locator('#tags code').inner_text()==key
        if key in examples:
            page.screenshot(path=OUT/(key+'.jpg'))
        print('ショート 終端',key,flush=True)
    page.goto(url+'shorts.html?id=2-w1-season&play=1')
    page.wait_for_function('window.studio?.ready && studio.entry.id==="autumn" && studio.player.playing')
    page.click('#skip')
    assert page.evaluate(snapshot)==before
    assert not errors,errors[:8]
    print('合格',url,'保存の変化、読込エラー、例外なし')


with (nullcontext(args.url) if args.url else local()) as base, sync_playwright() as pw:
    with pw.chromium.launch(channel='msedge') as browser:
        p=browser.new_page(viewport={'width':width,'height':height},reduced_motion='no-preference')
        print('Edge',browser.version,args.size,flush=True)
        try:
            check(p,base if args.url else urljoin(base,'../../'))
        except Exception:
            p.screenshot(path=OUT/'stop.jpg')
            print(p.url,p.locator('#status').all_inner_texts())
            raise
