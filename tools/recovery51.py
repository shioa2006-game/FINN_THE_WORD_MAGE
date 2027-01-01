"""旧版の記録の取りこみ、壊れた記録からの復旧、日付。専用のブラウザーだけを使う。

v0.6.3 までの二つの面（a・b）は読むだけで、どの操作でも原文が残ることをたしかめる。
"""
from datetime import datetime
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

from backup51 import confirm
from save51 import open_page, CONT

PREFIX = 'opw.beyond9.finn.'
RAW = (Path(__file__).parent/'fixtures/saves/v021/main_free.json').read_text(encoding='utf8')
OTHER = (Path(__file__).parent/'fixtures/saves/v020/main_i3.json').read_text(encoding='utf8')
DATA = json.dumps(dict(game='opw.beyond9.finn',version=1,date='2026-12-31',rows={'now':RAW})).encode()


def seed(p, rows):
    p.evaluate("""([pre, rows])=>{
      for(const k of Object.keys(localStorage)) if(k.startsWith(pre))localStorage.removeItem(k);
      for(const [k,v] of Object.entries(rows))localStorage.setItem(pre+k,v);
      HV.title();
    }""",[PREFIX,rows])


def contents(p):
    return p.evaluate("""pre=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith(pre))
      .map(k=>[k.slice(pre.length),localStorage.getItem(k)]))""",PREFIX)


def moved(p, rows, raw, **more):
    """旧い鍵はそのまま。章ごとの記録に raw が移っている。"""
    now = contents(p)
    want = {**rows,'ch1':raw,'last':'1',**more}
    assert {k:v for k,v in now.items() if k!='col'}==want,[k for k in {**now,**want} if now.get(k)!=want.get(k)]


def choose_file(p):
    p.locator('[data-g=data]').click()
    with p.expect_file_chooser() as chooser:
        p.locator('[data-record=import]').click()
    chooser.value.set_files(dict(name='finn.json',mimeType='application/json',buffer=DATA))


def probe(p):
    for face,marker in [('a',{}),('b',{'set':'?'}),('b',{'set':'b'})]:
        rows = {face+'.now':RAW,face+'.bak':OTHER,**marker}
        seed(p,rows)
        moved(p,rows,RAW,**{'ch1.bak':OTHER})
        assert p.locator(CONT).count()==1
    print('B1 片方だけ読める面を取りこみ、原文を保つ')
    for name in ['fluff','brooch']:
        result=p.evaluate("""([name,data])=>{
          const H=HV, v=H.things[name];
          delete H.things[name];
          try{
            H.title();
            return [H.store.read(1).kind,!!H.records.parse(data),!!document.querySelector('[data-g=cont]')];
          }finally{H.things[name]=v}
        }""",[name,DATA.decode()])
        assert result==['ok',True,True],result
        print('B2',name,result)
    p.evaluate('HV.title()')
    p.clock.set_fixed_time(datetime.fromisoformat('2026-12-31T07:30:00+09:00'))
    p.locator('[data-g=data]').click()
    with p.expect_download() as dl:
        p.locator('[data-record=export]').click()
    assert dl.value.suggested_filename=='finn-kiroku-20261231.json'
    actual=json.loads(dl.value.path().read_bytes())
    assert actual['date']=='2026-12-31' and {k:v for k,v in actual['rows'].items() if k!='col'}=={'ch1':RAW,'last':'1'}
    print('C6 日本 12月31日 7時30分',dl.value.suggested_filename)
    p.locator('#over.on .opts [data-x]').click()


def repair(browser):
    with browser.new_context(viewport={'width':844,'height':390},has_touch=True) as ctx:
        errors=[]
        ctx.on('weberror',lambda e: errors.append(e.error.stack))
        p=open_page(ctx)
        # どちらの面も読めて、指定がない。えらぶまで何も書かない。
        rows={'set':'?','a.now':OTHER,'b.now':RAW}
        seed(p,rows)
        assert contents(p)==rows and not p.locator(CONT).count()
        p.locator('[data-g=choose]').tap()
        assert p.locator('[data-target]').count()==2
        p.locator('#over.on .x').tap()
        assert contents(p)==rows
        # えらぶ間に別の画面で変わったら、移さずに見なおす。
        p.locator('[data-g=choose]').tap()
        another=ctx.new_page()
        another.goto((Path(__file__).resolve().parents[1]/'README.md').as_uri())
        another.evaluate("s=>localStorage.setItem('opw.beyond9.finn.a.now',s)",RAW)
        p.locator('[data-target="1"]').tap()
        rows['a.now']=RAW
        assert contents(p)==rows and p.locator('[data-g=choose]').is_visible()
        another.close()
        rows['a.now']=OTHER
        seed(p,rows)
        p.locator('[data-g=choose]').tap()
        p.locator('[data-target="1"]').tap()
        p.locator(CONT).wait_for()
        moved(p,rows,RAW)
        # いまの記録が読めない時は、正常な控えから再開する。こわれた原文も控えの側に残す。
        for rows in [{'a.now':'{','a.bak':RAW},{'ch1':'{','ch1.bak':RAW,'last':'1'}]:
            seed(p,rows)
            p.locator('[data-g=recover]').tap()
            p.wait_for_function("!HV.busy() && HV.S.step==='zz'")
            now=contents(p)
            assert p.evaluate("HV.S.exp")==932 and now['ch1.bak']=='{' and json.loads(now['ch1'])['exp']==932
            assert all(now[k]==v for k,v in rows.items() if '.' in k and k[0]=='a')
            p.evaluate("HV.title()")
        # どの記録も読めない時は、はじめからとファイルの読みこみだけができる。
        rows={'ch1':'{','last':'1'}
        seed(p,rows)
        assert p.locator('[data-g=new]').is_visible() and '読めません' in p.locator('.ttl .m').inner_text()
        choose_file(p)
        assert '読めない記録' in p.locator('#over.on').inner_text()
        confirm(p)
        p.locator(CONT).wait_for()
        now=contents(p)
        assert now['ch1']==now['ch1.bak']==RAW and now['last']=='1'
        seed(p,{'set':'??'})
        assert contents(p)=={'set':'??'} and p.locator('[data-g=new]').is_visible()
        assert not errors,errors
    print('B1 両面の選択・取消・競合、控えからの再開、全損からのファイル復元 OK')


def retired(browser):
    with browser.new_context() as ctx:
        errors=[]
        ctx.on('weberror',lambda e: errors.append(e.error.stack))
        p=open_page(ctx)
        # 旧名をもつ目撃と影を手もとの記録から外して、実際に両方の頁を開く。
        data=json.loads(RAW)
        data['words'].remove('ruf')
        data['sight']['ruf'][0]='oldFluff'
        data['shade']['oldBrooch']=data['shade'].pop('brooch')
        raw=json.dumps(data)
        seed(p,{'v1':raw})
        p.locator(CONT).click()
        p.wait_for_function("!HV.busy() && HV.S.step==='zz'")
        p.evaluate("HV.book.open('word')")
        assert p.locator('#over.on .wc.un').count()>0
        p.locator('[data-tb=mono]').click()
        assert '5 / 6' in p.locator('#over.on').inner_text()
        assert p.evaluate("""()=>{
          const H=HV, f=H.records.parse(H.records.file(true)), s=JSON.parse(f.rows.ch1);
          return s.sight.ruf.join()==='kite,bubble' && !('oldBrooch' in s.shade)
            && s.shade.chair===1 && s.exp===932;
        }""")
        assert contents(p)['v1']==raw and not errors,errors
    print('B2 旧名のある記録から再開、手帳と影を表示、再出力と旧原文保持 OK')


def dates(browser):
    for zone,utc,expected in [('America/Los_Angeles','2027-01-01T03:00:00+00:00','2026-12-31'),
                              ('Asia/Tokyo','2026-12-31T15:00:00+00:00','2027-01-01')]:
        with browser.new_context(timezone_id=zone) as ctx:
            p=open_page(ctx)
            p.clock.set_fixed_time(datetime.fromisoformat(utc))
            seed(p,{'set':'a','a.now':OTHER})
            assert json.loads(p.evaluate('HV.records.file(false)'))['date']==expected
    print('C6 年越しの東京・ロサンゼルス OK')


if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        errors=[]
        with browser.new_context(timezone_id='Asia/Tokyo',accept_downloads=True,has_touch=True) as ctx:
            ctx.on('weberror',lambda e: errors.append(e.error.stack))
            print('Edge',browser.version)
            probe(open_page(ctx))
        assert not errors,errors
        repair(browser)
        retired(browser)
        dates(browser)
