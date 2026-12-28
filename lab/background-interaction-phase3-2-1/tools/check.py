"""専用の Edge で魔法を適用し、舞台上の絵にマウスとタッチを送る。"""
from common import *
import sys
import json
from contextlib import nullcontext

screens=[(1920,1080),(1366,768),(1280,720),(1024,768),(844,390),(390,844)]
states={'base':'','one':'gran','two':'gran gran','air':'ruf','both':'gran gran ruf',
        'release':'gran gran ruf land small small','shrink':'small','reset':''}
objects={'class':'pot','library':'bowl'}
wait="document.getElementById('busy').hidden"
report={}

def load(p,room,spells='',target=None,t=None,**opts):
    obj=target or objects.get(room,'stone')
    h=[dict(at=i*3,spell=v,ids=[obj]) for i,v in enumerate(spells.split())]
    s=dict(room=room,mode='G' if h else 'D',t=t if t is not None else 3*len(h),
           selected=[obj],fx=dict(history=h),play=False)
    p.wait_for_function(wait)
    p.evaluate('o=>lab.apply(o)',{**s,**opts})

def rect(p):
    cv=p.locator('#view')
    cv.scroll_into_view_if_needed()
    return cv.bounding_box()

def coords(box,x,y):
    return (box['x']+box['width']*x/1600,box['y']+box['height']*y/900)

def click(p,box,x,y,touch=False):
    (p.touchscreen.tap if touch else p.mouse.click)(*coords(box,x,y))

def selected(p):
    return p.evaluate('lab.s.selected[0]||null')

def marks(p,room):
    q=p.evaluate("""()=>Object.fromEntries(lab.paint().targets.map(q=>[q.id,[q.x,q.y,q.w,q.h]]))""")
    obj=objects[room]
    x,y,w,h=q[obj]
    if room=='class':
        return [('teacup',1001,414),('jarfrog',q['jarfrog'][0],409),('teacup',978,429),
                ('jarfrog',q['jarfrog'][0]+15,386),(obj,x,y-h*.21),('teacup',996,429)]
    x1,y1,*_=q['chainbook']
    return [('chainbook',x1,y1-56),('chainbook',x1-31,y1-93),('chainbook',x1+32,y1-52),
            (obj,x,y-h*.52),(obj,x-w*.30,y-h*.6),(obj,x+w*.25,y-h*.75)]

def matrix(p,sizes,old=False):
    rows=[]
    for wh in sizes:
        p.set_viewport_size(dict(width=wh[0],height=wh[1]))
        p.wait_for_timeout(330)
        for room in objects:
            trials={}
            for key,seq in states.items():
                if old and key not in ('one','two','both'):continue
                if key=='reset':
                    p.locator('#reset').click()
                    p.wait_for_function(wait)
                    assert p.evaluate("lab.s.mode==='D'&&!lab.s.fx.history.length")
                else:load(p,room,seq)
                box=rect(p)
                hits=marks(p,room)
                if key=='release':
                    assert p.evaluate("id=>{const q=lab.paint().targets.find(o=>o.id===id);return !q.e.s.up&&q.e.size===q.e.size0}",objects[room])
                for touch in [False,True]:
                    mismatches=[]
                    for i,(obj,x,y) in enumerate(hits):
                        # 同じ物への連続操作も、イベント未達を合格にしない。
                        p.evaluate("lab.s.selected=[]")
                        click(p,box,x,y,touch)
                        actual=selected(p)
                        if actual!=obj:mismatches.append([i,obj,actual])
                    trials[key+('T' if touch else 'M')]=mismatches
            bad={k:v for k,v in trials.items() if v}
            print(wh,room,round(box['width']),bad,flush=True)
            rows.append(dict(screen=list(wh),room=room,canvasCSS=round(box['width'],1),
                             count=len(trials)*len(hits),mismatches=bad))
    return rows

def scenario(p):
    # D の舞台内だけで、拡大を2回。続けて長押しと全候補を試す。
    load(p,'class')
    box=rect(p)
    click(p,box,1420,54,True)
    assert p.evaluate('lab.s.target')
    click(p,box,1054,601,True)
    assert selected(p)=='pot'
    click(p,box,388,815,True)
    assert p.evaluate("lab.s.spell==='gran'")
    for t in [3,6]:
        click(p,box,1440,781,True)
        p.wait_for_function(wait)
        p.evaluate('t=>lab.seek(t)',t)
        assert p.evaluate("lab.s.fx.history.length")==t//3
    for obj,x,y in marks(p,'class')[:4]:
        click(p,box,x,y,True)
        assert selected(p)==obj,(obj,selected(p))
    click(p,box,180,728,True)
    p.locator('#stack [data-pick=teacup]').tap()
    assert selected(p)=='teacup'
    box=rect(p)
    p.mouse.move(*coords(box,1034,426))
    p.mouse.down()
    p.wait_for_timeout(490)
    p.mouse.up()
    cand=p.locator('#stack button[data-pick]').evaluate_all('a=>a.map(e=>e.dataset.pick)')
    assert 'pot' in cand and 'teacup' in cand,cand
    p.locator('#stack [data-pick=pot]').click()
    assert selected(p)=='pot'
    u=p.evaluate('lab.url()')
    p.locator('#undo').click()
    p.wait_for_function(wait)
    assert p.evaluate("lab.s.fx.history.length")==1
    p.goto(u)
    p.evaluate("lab.ready")
    assert p.evaluate("lab.s.fx.history.length===2&&lab.s.t===6&&!lab.s.play")
    p.locator('#reset').click()
    p.wait_for_function(wait)
    assert p.evaluate("!lab.s.fx.history.length")
    load(p,'class','gran gran',zoom=1.65,dx=-144,dy=32)
    box=rect(p)
    click(p,box,(1001-800)*1.65+800-144,(414-450)*1.65+450+32,True)
    assert selected(p)=='teacup'
    return cand

def interaction(p):
    result={}
    for seq,ev in [('ak','wet'),('ig','hotstone'),('ak ig','steam'),('ig ak','crack'),
                   ('ak cold','freeze'),('ak cold ig','melt'),('cold','chill')]:
        load(p,'class',seq,'cstone',ui=False)
        a=p.evaluate("""()=>{const q=lab.paint().targets.find(a=>a.id==='cstone'),s=q.e.s;
             return [q.item.ev,...['wet','fire','ice','hurt'].map(k=>Number(!!s[k]))]}""")
        assert a[0]==ev,(ev,a)
        result[seq]=a
    assert result['ak ig'][1:]==[0,0,0,0]
    assert result['ig ak'][-1]==result['ak cold'][-2]==result['ak cold ig'][1]==1
    for room in ['class','library','court']:
        for mode in ('AFH' if room=='court' else 'ABCDEFGHI'):
            load(p,room,mode=mode,t=5)
            assert p.evaluate("lab.s.size")== (130 if mode=='F' and room!='court' else 145)
            p.evaluate('lab.seek(lab.end())')
    return result

def flight(p):
    load(p,'library',mode='I',t=12.5)
    r=p.evaluate("""()=>{
        let tail=1e5,fur=1e5,n=0;
        for(let i=1;i<=81;i++){
          const m=lab.paint(11.6+i/15).models.slice(-3);
          const a=m[2].pts.tail;
          tail=Math.min(tail,Math.hypot(a.x-1151,a.y-196));
          for(const q of m.slice(0,2)){
            const b=q.pts.body;
            fur=Math.min(fur,Math.hypot(b.x-800,b.y-145));
          }
          n++;
        }
        return {n,tail:Math.floor(tail),body:Math.floor(fur)};
    }""")
    assert r['tail']>55 and r['body']>180,r
    return r

def silhouette(p):
    # 実際の素材を一枚ずつ等倍で別描き。新しい判定用マスクは読まない。
    counts=[]
    for seq in ['gran gran','gran gran ruf']:
        load(p,'class',seq)
        data=p.evaluate("""()=>{
            const {targets}=lab.paint();
            function layer(id){
              const q=targets.find(q=>q.id===id),c=document.createElement('canvas');
              c.width=160;c.height=230;
              const b=c.getContext('2d');
              b.translate(-980,-345);b.lineCap=b.lineJoin='round';q.redraw(b);
              const a=b.getImageData(0,0,160,230).data;
              return (x,y)=>a[((y-345)*160+x-980)*4+3];
            }
            const q=targets.find(q=>q.id==='pot'),pot=layer('pot');
            let exposed=0,front=0,holes=0,edge=0;
            const blank=(x,y)=>!pot(x,y)&&!pot(x-1,y)&&!pot(x+1,y)&&!pot(x,y-1)&&!pot(x,y+1);
            for(const id of ['teacup','jarfrog']){
              const rear=layer(id);
              for(let y=365;y<434;y+=2)for(let x=990;x<1128;x+=2){
                if(rear(x,y)<220||Math.abs(q.x-x)>=q.w*.48||y<q.y-q.h)continue;
                if(pot(x,y)>190){
                  if(Company.pick(x+.5,y+.5)!=='pot')throw Error('front '+x+','+y);
                  front++;
                }
                if(blank(x,y)){
                  if(Company.pick(x+.5,y+.5)!==id)throw Error('exposed '+x+','+y);
                  exposed++;
                }
              }
            }
            for(let y=380;y<540;y+=2)for(let x=999;x<1112;x+=2){
              if(pot(x,y)||pot(x-8,y)<200||pot(x+8,y)<200)continue;
              if(!Number.isFinite(Selection321.gap(q,x+.5,y+.5,0)))holes++;
              else if(blank(x,y))throw Error('hole '+x+','+y);
              else edge++;
            }
            return {exposed,front,holes,edge};
        }""")
        counts.append(data)
    assert sum(d['holes'] for d in counts)>0 and counts[-1]['front']>0,counts
    assert not any(d['edge'] for d in counts),counts
    return counts

def practice(p):
    # 全対象で、命中前、拡縮中、静止後を再現。進行処理は呼ばない。
    results={}
    for room in objects:
        load(p,room,'gran')
        results[room]=p.evaluate("""()=>{
          const rows=lab.paint().targets,s=lab.s;
          let frames=0;
          for(const {id} of rows){
            for(const spell of Object.keys(Crew.spells)){
              s.selected=[id];s.spell=spell;s.fx.history=[{at:0,ids:[id],spell}];
              for(const t of [1.9,2.36,3.6]){
                const q=lab.paint(t).targets.find(q=>q.id===id);
                if(![q.x,q.y,q.h,q.w,q.ground].every(Number.isFinite))throw Error(id+spell);
                if(!Company.candidates(q.x,q.y-q.h*.48,.62,true).some(a=>a.id===id)){
                  // 中心が空洞の絵もある。直接描かれた点を探す。
                  const visible=[.17,.3,.64,.79].some(v=>[-.25,0,.25].some(u=>
                    !Selection321.gap(q,q.x+u*q.w,q.y-q.h*v,0)));
                  if(!visible)throw Error(id+' '+spell+' '+t);
                }
                frames++;
              }
            }
          }
          return {frames,targets:rows.map(o=>o.id),spells:Object.keys(Crew.spells)};
        }""")
    return results

if __name__=='__main__':
    remote='--url' in sys.argv
    where=nullcontext(sys.argv[sys.argv.index('--url')+1]) if remote else serve()
    with where as home,sync_playwright() as pw,launch(pw) as b:
        report['edge']=b.version
        if not remote and '--fast' not in sys.argv:
            a,errors=open_lab(b,urljoin(home,'../background-interior-phase3-2/?play=0'),has_touch=True)
            report['previous']=matrix(a,[(1363,936),(844,390)],True)
            assert not errors,errors
            a.close()
        p,errors=open_lab(b,home+'?play=0',wh=(1366,768),has_touch=True)
        report['menu']=scenario(p)
        report['effects']=interaction(p)
        report['flight']=flight(p)
        report['silhouette']=silhouette(p)
        if not remote and '--fast' not in sys.argv:
            report['practice']=practice(p)
        print(report['flight'],report['silhouette'],flush=True)
        p.set_viewport_size(dict(width=844,height=390))
        p.wait_for_timeout(350)
        assert 'pot' in scenario(p)
        report['current']=matrix(p,[(1366,768),(844,390)] if remote or '--fast' in sys.argv else screens)
        assert not errors,errors
        assert p.evaluate("!localStorage.length")
        assert all(not a['mismatches'] for a in report['current'])
        if not remote and '--fast' not in sys.argv:
            (ROOT/'docs').mkdir(exist_ok=True)
            (ROOT/'docs/selection.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
        print('OK',b.version,sum(a['count'] for a in report['current']))
