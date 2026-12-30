"""tools/play.py main の途中記録を専用 Edge で読み、分岐・地の文・保存値を照合する。"""
import json
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

TOOLS = Path(__file__).resolve().parents[1]
CK = Path(tempfile.gettempdir()) / 'beyond9_ck'
for step in ('g1', 'b2'):
    if not (CK / f'main_{step}.json').is_file():
        raise SystemExit('同じ一時フォルダで python -B tools/play.py main を先に実行してください。')

with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    errors = []

    def start(step):
        page = browser.new_page(viewport={'width':1280,'height':720})
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((TOOLS.parent/'index.html').as_uri())
        page.add_script_tag(path=TOOLS/'bot.js')
        state = json.loads((CK / f'main_{step}.json').read_text(encoding='utf8'))
        page.evaluate("""async s=>{
          HV.speed=40; HV.auto=1; HV.autoPick=0; HV.S=s; HV.begin(s);
          await BOT.idle();
        }""", state)
        return page

    for restored in [False, True]:
        page = start('g1')
        result = page.evaluate("""async restored=>{
          const B=BOT, H=HV, log=()=>H.ui.history.map(q=>q[1]).join(' ');
          await B.go('greenhouse');
          if(restored) await B.cast('bigkabu',['gran']);
          await B.cast(['sil','non','ak'],['ak']);
          await B.fight((b,f)=>b.voice>=2?[['sil'],['ig']]:'breath');
          await B.idle();B.step('n1');
          const kabu=log().includes('大きいのう') && log().includes('早く 聞きたいな');
          const white=log().includes('白いまんま') && log().includes('白いものが、ふえてる');
          await B.go('library');
          if(restored) await B.cast('dict',['non','ruf']);
          for(let i=0;i<2;i++){await B.card('hegel'); await B.act('talk');}
          H.save(); const s=H.load();
          return [kabu, white,log().includes('おかえりと'),log().includes('大辞典は 白いまま'),log().includes('くさりで'),s.white.bigkabu||'',s.white.dict||''];
        }""",restored)
        print("R02/R03",restored,result)
        assert result == [restored,not restored,restored,not restored,True,'gran' if restored else '','non' if restored else '']
        page.close()

    for fx, key in [(['non','ami','sana'],'sana'),(['non','sana','ami'],'ami'),(['ami','sana'],'ami')]:
        page = start('b2')
        result = page.evaluate("""async fx=>{
          await BOT.cast('libra',fx);await BOT.idle();BOT.step('e2');
          const s=HV.load(), t=HV.ui.history.map(q=>q[1]);
          return [s.f.kindw, t.some(x=>x.startsWith('『'+HV.WORDS[s.f.kindw].kana+'』。')),s.bag.includes('ring'), t.findIndex(x=>x.includes('一通の手紙'))>=0];
        }""",fx)
        print('R01/R04',fx,result)
        assert result == [key,True,True,True]
        page.close()
    print("page errors",errors)
    assert not errors
    browser.close()
