"""ローカルと公開サイトに共通の初期化・実入力・状態復元試験。"""
from common import ROOT, launch, open_lab, serve, sync_playwright
from check import AT
from contextlib import nullcontext
from itertools import product
import sys

SITE='https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/lab/exploration-ui-phase3-3/'


def verify(b,base):
    p,errors=open_lab(b,base,wh=(1180,820),has_touch=True)
    for name in ('index.html','gallery.js','design.css','emblems.js','magic.js','stage.js'):
        response=p.request.get(base+name)
        assert response.ok and response.body().replace(b'\r\n',b'\n')==(ROOT/name).read_bytes().replace(b'\r\n',b'\n'),name
    for ui,room,level in product('ABC',['class','library'],['early','all']):
        url=base+f'?ui={ui}&room={room}&level={level}&panel=0'
        p.goto(url)
        p.evaluate('lab.ready')
        assert p.evaluate('[lab.s.ui,lab.s.room,lab.game.words.length,lab.s.panel]')==[ui,room,3 if level=='early' else 15,False]
        target='bowl' if room=='library' else 'cstone'
        p.touchscreen.tap(*p.evaluate(AT,[target,None]))
        assert p.evaluate('lab.game.ids')==[target]
        if ui=='B':
            p.tap('#book')
        for word in (['non','ig'] if level=='all' else ['ruf']):
            p.tap(f'[data-w="{word}"]')
        assert p.evaluate('!lab.game.preview().error')
        p.tap('#cast')
        p.wait_for_function('!lab.busy && lab.s.cast && lab.s.cast.hits.length>0',timeout=8000)
        assert p.is_visible('#result')
        before=p.evaluate("lab.game.ents.map(e=>[e.id,e.x,e.y,e.size,e.s])")
        p.goto(p.evaluate('lab.url()'))
        p.evaluate('lab.ready')
        assert before==p.evaluate("lab.game.ents.map(e=>[e.id,e.x,e.y,e.size,e.s])")
        assert p.evaluate('lab.game.ids')==[target]
        assert p.evaluate('!localStorage.length && !sessionStorage.length')
        assert not errors,errors
        print('OK',ui,room,level,flush=True)
    p.close()


if __name__=='__main__':
    host=nullcontext(SITE) if '--public' in sys.argv else serve()
    with host as home,sync_playwright() as pw,launch(pw) as browser:
        verify(browser,home)
