"""各種画面の目視用。Git に載せない下見の画像を作る。"""
from common import *
import sys
TMP.mkdir(exist_ok=True,parents=True)
with serve() as home,sync_playwright() as pw,launch(pw) as b:
    p,err=open_lab(b,home,wh=(1366,768))
    for key in sys.argv[1:] or ['1366x768','1024x768','844x390','390x844']:
        w,h=map(int,key.split('x'))
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(340)
        p.evaluate("async()=>{await lab.reset();lab.choose('cstone');lab.add('ig');lab.add('ak')}")
        for mode in ['A','B','Bo','C','Co']:
            p.evaluate("async opt=>{await lab.apply(opt);lab.freeze(1)}",dict(ui=mode[0],open=len(mode)>1,level='all',panel=True))
            p.wait_for_timeout(235)
            p.screenshot(path=TMP/(key+mode+'.jpg'),quality=91)
    assert not err,err
