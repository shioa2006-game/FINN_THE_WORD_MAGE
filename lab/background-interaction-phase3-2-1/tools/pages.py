"""公開ファイルと手元の一致、代表リンク、ボタン、PNG書き出しを確認する。"""
from common import *
from contextlib import nullcontext
import sys

def links(page,home):
    for room,key,mode,t in [
        ('class','pot','G',6),('class','steam','G',5.72),('class','crack','G',5.31),
        ('library','bowl','G',6),('library','air','G',9.4),('library','stairs','A',0),
        ('library','fish','I',12.5),('court','window','F',5)]:
        page.goto(home+'?room='+room+'&demo='+key)
        page.evaluate('lab.ready')
        assert page.evaluate('[lab.s.room,lab.s.mode,lab.s.t,lab.s.play]')==[room,mode,t,False],key
        assert page.locator('#view').is_visible()
        if key=='pot':
            page.locator('#next').click()
            assert page.evaluate('lab.s.t>6')
            page.locator('#prev').click()
            page.locator('#full').click()
            page.wait_for_function("document.querySelector('#busy').hidden")
            assert page.locator('#exit').is_visible()
            page.locator('#exit').click()
            page.wait_for_function("document.querySelector('#busy').hidden")
        if key=='fish':
            with page.expect_download() as event:page.locator('#png').click()
            shot=event.value
            assert shot.suggested_filename.endswith('.png')
            with Image.open(shot.path()) as img:assert img.format=='PNG' and img.width>600
            shot.delete()
    page.locator('[data-room="class"]').click()
    page.wait_for_function("lab.s.room==='class'&&document.querySelector('#busy').hidden")
    page.locator('[data-id="I"]').click()
    page.wait_for_function("lab.s.mode==='I'&&lab.s.t>0.1")
    page.locator('#play').click()
    assert not page.evaluate('lab.s.play')
    assert page.evaluate('!localStorage.length')

if __name__=='__main__':
    where=nullcontext(sys.argv[1]) if len(sys.argv)>1 else serve()
    with where as home,sync_playwright() as pw,launch(pw) as browser:
        page,errors=open_lab(browser,home)
        links(page,home)
        files=['index.html','gallery.css',*[p.name for p in ROOT.glob('*.js')],
               *['docs/'+p.name for p in (ROOT/'docs').glob('*.webp')]]
        for name in files:
            res=page.request.get(urljoin(home,name))
            assert res.ok and res.body()==(ROOT/name).read_bytes(),(name,res.status)
            res.dispose()
        assert not errors,errors
        print('OK',home,'8 demos, buttons, PNG, files',len(files),'errors',len(errors))
