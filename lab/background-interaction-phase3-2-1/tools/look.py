"""描き込みと当たり判定の確認用。出力は作業フォルダ。"""
from common import *
import sys
with serve() as home,sync_playwright() as pw,launch(pw) as b:
    old='--old' in sys.argv
    p,err=open_room(b,home,old,wh=(1363,936))
    for room,target,bg in [('class','pot','tea'),('library','bowl','lib')]:
        for n,spells in enumerate(['','gran','gran gran','gran gran ruf']):
            im=snap(p,room,'G' if n else 'D',n*3,spells,target)
            key=('old-' if old else '')+bg+str(n)
            if n<1 or n==2:preview(im.copy(),key)
            preview(im.crop((670,205,1270,670)),key+'-detail')
            print(key,p.evaluate("""()=>lab.paint().targets.filter(o=>['pot','teacup','jarfrog','bowl','chainbook'].includes(o.id)).map(o=>[o.id,Math.round(o.w),Math.round(o.h),Company.pick(o.x,o.y-o.h/2,.6)])"""))
        if room=='library':
            for t in [11.9,12.5,14.5,16]:
                im=snap(p,room,'I',t)
                preview(im,('old-' if old else '')+'flight'+str(t))
    if not old:
        preview(snap(p,'class','E',14,target=None), 'chalk',752)
        preview(snap(p,'library','E',14.6),'leaf',752)
        preview(snap(p,'library','G',5.46,'cold ig','bowl',spell='ig'),'thaw',752)
        preview(snap(p,'library','G',9.4,'gran gran ruf','bowl',spell='ruf'),'air',752)
    assert not err,err
