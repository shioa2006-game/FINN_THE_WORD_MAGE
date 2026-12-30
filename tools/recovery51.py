"""5.1-F。実際のタイトル・設定を経て確認。--before は修正前の再現専用。"""
import argparse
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


def choose_file(p):
    p.locator('[data-g=opt]').click()
    with p.expect_file_chooser() as chooser:
        p.locator('[data-record=import]').click()
    chooser.value.set_files(dict(name='finn.json',mimeType='application/json',buffer=DATA))


def probe(p, before):
    # 同じ入力に対する旧版の症状と修正後の期待値を区別。
    for face,marker in [('a',{}),('b',{'set':'?'})]:
        rows = {face+'.now':RAW,face+'.bak':OTHER,**marker}
        seed(p,rows)
        assert contents(p)==(rows if before else {**rows,'set':face})
        assert p.locator(CONT).count()==int(not before)
        print('B1',face,'つづきから',p.locator(CONT).count())
    rows={'a.now':RAW,'b.now':OTHER}
    seed(p,rows)
    assert contents(p)==rows and not p.locator(CONT).count()
    choose_file(p)
    if before:
        p.get_by_text('この ファイルからは',exact=False).wait_for()
    else:
        p.locator('[data-target="b"]').wait_for()
    assert contents(p)==rows
    print('B1 両面',p.locator('#over.on h2').inner_text())
    p.locator('#over.on .opts [data-x]').click()
    seed(p,{'set':'a','a.now':RAW,'a.bak':RAW})
    for name in ['fluff','brooch']:
        result=p.evaluate("""([name,data])=>{
          const H=HV, v=H.things[name];
          delete H.things[name];
          try{
            H.title();
            return [H.store.read().kind,H.store.read('bak').kind,!!H.records.parse(data),
                    !!document.querySelector('[data-g=cont]')];
          }finally{H.things[name]=v}
        }""",[name,DATA.decode()])
        assert result==(['broken','broken',False,False] if before else ['ok','ok',True,True]),result
        print('B2',name,result)
    p.evaluate('HV.title()')
    p.clock.set_fixed_time(datetime.fromisoformat('2026-12-31T07:30:00+09:00'))
    p.locator('[data-g=opt]').click()
    with p.expect_download() as dl:
        p.locator('[data-record=export]').click()
    date='2026-12-30' if before else '2026-12-31'
    assert dl.value.suggested_filename=='finn-kiroku-'+date.replace('-','')+'.json'
    actual=json.loads(dl.value.path().read_bytes())
    assert actual['date']==date and actual['rows']=={'now':RAW}
    print('C6 日本 12月31日 7時30分',date,dl.value.suggested_filename)
    p.locator('#over.on .opts [data-x]').click()

def repair(browser):
    rows={'set':'?','a.now':OTHER,'b.now':OTHER,'a.bak':RAW,'b.bak':RAW}
    with browser.new_context(viewport={'width':844,'height':390},has_touch=True) as ctx:
        errors=[]
        ctx.on('weberror',lambda e: errors.append(e.error.stack))
        p=open_page(ctx)
        seed(p,rows)
        p.locator('[data-g=choose]').tap()
        p.locator('#over.on .opts [data-x]').tap()
        assert contents(p)==rows
        p.locator('[data-g=choose]').tap()
        p.locator('[data-target=b]').tap()
        assert contents(p)=={**rows,'set':'b'} and p.locator(CONT).is_visible()
        # 指定が消えたあと、選択中に別タブで進んだら、どちらの面も書き換えない。
        rows.pop('set')
        seed(p,rows)
        choose_file(p)
        p.locator('[data-target=b]').tap()
        detail=p.locator('#over.on').inner_text()
        assert all(t in detail for t in ['2026-12-31','つぎの記録が 消えます','記録 B']),detail
        assert contents(p)==rows
        another=ctx.new_page()
        another.goto(p.url)
        another.evaluate("s=>localStorage.setItem('opw.beyond9.finn.a.now',s)",RAW)
        confirm(p)
        assert contents(p)=={**rows,'a.now':RAW}
        another.close()
        p.reload()
        seed(p,rows)
        choose_file(p)
        p.locator('[data-target=b]').tap()
        confirm(p)
        assert contents(p)=={'a.now':OTHER,'a.bak':RAW,'b.now':RAW,'set':'b'}
        assert p.locator(CONT).is_visible()
        # now の破損と面指定消失が重なる時、正常な bak は確認してから使う。
        rows={'a.now':'{','a.bak':RAW}
        seed(p,rows)
        assert contents(p)==rows
        p.locator('[data-g=choose]').tap()
        p.locator('[data-target=a]').tap()
        assert contents(p)=={**rows,'set':'a'}
        p.locator('[data-g=recover]').tap()
        p.wait_for_function("!HV.busy() && HV.S.step==='zz'")
        assert p.evaluate("HV.S.exp===932 && HV.store.read('bak').raw==='{'")
        seed(p,{'set':'??'})
        p.locator('[data-g=choose]').tap()
        confirm(p)
        assert contents(p)=={} and p.locator('[data-g=new]').is_visible()
        assert not errors,errors
    print('B1 両面の選択・取消・競合・復元、控えから再開、指定だけ残る時 OK')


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
          const H=HV, f=H.records.parse(H.records.file(true)), s=JSON.parse(f.rows.now);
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
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--before',action='store_true')
    args=parser.parse_args()
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        errors=[]
        with browser.new_context(timezone_id='Asia/Tokyo',accept_downloads=True,has_touch=True) as ctx:
            ctx.on('weberror',lambda e: errors.append(e.error.stack))
            print('Edge',browser.version)
            p=open_page(ctx)
            probe(p,args.before)
        assert not errors,errors
        if not args.before:
            repair(browser)
            retired(browser)
            dates(browser)
