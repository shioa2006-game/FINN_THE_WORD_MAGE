"""公開版とローカル版を一時プロファイルで検査する。"""
from contextlib import nullcontext
from urllib.parse import urljoin
import argparse
import json
from common import serve,launch,open_lab,ROOT,TMP,sync_playwright

def scan(p):
    fn=(ROOT/'tools/inspect.js').read_text(encoding='utf-8')
    rows=[]
    for who in p.evaluate('Motion.ids'):
        try:
            row=p.evaluate(fn,who)
        except Exception as err:
            print(str(err)[:350],flush=True)
            continue
        rows.append(row)
        print(who,row['actions'],row['moods'],row['talk'],row['n'],row['duplicates'],row['ends'][:2],flush=True)
    assert len(rows)==19
    fresh=rows[9:]
    assert sum(q['actions'] for q in fresh)==111 and sum(q['moods'] for q in fresh)==103
    for q in fresh:
        assert not q['duplicates'],q
        if q['id'] not in ['mokujin','hokori']:
            assert q['talk']==q['moods'],q
        assert all(a in ['land','calm'] or a=='talk' and delta<.2 for a,delta in q['ends']),q
    assert p.evaluate("""()=>{
        const rows=Troupe.ids.flatMap(id=>Object.keys(Acting.effects).slice(1).map(k=>[id,k,Acting.result(id,k)]));
        const failed=rows.filter(x=>x[2].bad).map(x=>x.slice(0,2).join('/'));
        return failed.join(' ')==='tilda/small hokori/small'&&rows.filter(x=>x[2].vines).length===3;
    }""")
    return rows

def scenes(p):
    result=p.evaluate("""async ()=>{
        let frames=0,shots=0,source=0,dest=0;
        const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
        const launches={A:[],B:[9.275,10.505,14.385],C:[7.135,7.985],D:[9.435],E:[11.435]};
        for(const [mode,v] of Object.entries(Stage.scripts)){
            await lab.show({mode,t:0,play:false});
            for(const t of [...v.marks.map(q=>q[0]),...Array.from({length:v.seconds*3+1},(_,i)=>i/3)]){
                lab.seek(t);
                for(const m of lab.models)for(const q of Object.values(m.pts))
                    if(!Number.isFinite(q.x+q.y))throw Error([mode,t,m.o.id]);
                frames++;
            }
            for(const at of launches[mode]){
                lab.seek(at);
                const start=lab.models.shots[0],tip=lab.models.find(m=>m.o.id===(at===10.505?'lotta':'fin')).pts.tip;
                if(!start||!tip)throw Error('発射点 '+mode+at);
                source=Math.max(source,dist(start.from,tip));
                for(const f of [.25,.65,.99999999]){
                    lab.seek(at+.465*f);
                    const q=lab.models.shots[0];
                    source=Math.max(source,dist(start.from,q.from));
                    if(f>.99)dest=Math.max(dest,dist(q,q.to));
                }
                shots++;
            }
        }
        for(const mode of Object.keys(Stage.modes).slice(5))await lab.show({mode,id:'morten',action:'special',t:2.62});
        return {frames,shots,source,dest};
    }""")
    print('scene',result,flush=True)
    assert result['shots']==7 and max(result['source'],result['dest'])<.01
    return result


def controls(p):
    ev=p.evaluate
    def ready():
        p.wait_for_function('!lab.busy')
    def tab(k):
        p.locator(f'#tabs [data-val="{k}"]').click()
        ready()
    def choose(k,x):
        p.select_option('#'+k,str(x))
        ready()
    def click(sel):
        p.click(sel)
        ready()
    tab('A')
    for mode in 'ABCDE':
        click(f'.list [data-val="{mode}"]')
        click('#panel [data-key=seek]:first-child')
        assert ev('lab.s.mode')==mode and ev('lab.s.t>0')
    for size in [100,115,130,145]:
        choose('size',size)
        assert ev("lab.models.find(m=>m.o.id==='fin').h")==183*size/100
    tab('all')
    box=p.locator('#stage').bounding_box()
    p.locator('#stage').tap(position=dict(x=box['width']*.1,y=box['height']*.22))
    ready()
    assert ev("lab.s.id==='yorn'&&lab.s.action==='lost'")
    choose('id','axel')
    choose('action','comb')
    choose('mood','shy')
    choose('speed',.25)
    p.fill('#seconds','2.62')
    p.press('#seconds','Enter')
    click('#next')
    assert abs(ev('lab.s.t')-2.62-1/60)<1e-6
    click('#prev')
    click('#break')
    p.wait_for_function('lab.s.t>3.05')
    assert ev("lab.models[0].o.action==='idle'")
    p.wait_for_function('lab.s.t>3.88')
    click('#play')
    assert ev("!lab.s.play&&lab.models[0].o.action==='comb'")
    ev("lab.seek(7.19)")
    click('#play')
    p.wait_for_function('lab.s.t<1')
    click('#play')
    ev("lab.seek(3.94)")
    for sel in ['#gear','#guides','#flame']:
        click(sel)
    choose('lod',0)
    choose('power',1.18)
    url=ev('lab.stateUrl()')
    p.goto(url)
    ev('lab.ready')
    assert ev('lab.stateUrl()')==url
    assert ev("lab.models[0].o.action==='comb'&&lab.models[0].o.mood==='shy'")
    click('#break')
    choose('action','cast')
    choose('speed',.5)
    ev('lab.seek(3.05)')
    click('#gear')
    click('#guides')
    click('#play')
    for i in range(4):
        p.locator('#stage').screenshot(path=TMP/('slow-'+str(i)+'.png'))
        p.wait_for_timeout(160)
    click('#play')
    for kind in ('png','strip'):
        with p.expect_download() as d:click('#'+kind)
        assert d.value.path().stat().st_size>50000
    tab('group')
    for who in ('morten','axel','brun','odile','mogo','hegel'):
        click(f'[data-person="{who}"]')
    assert ev('lab.models.length')==9
    tab('magic')
    choose('id','odile')
    choose('state','fire')
    ev('lab.seek(3)')
    assert ev('lab.models[1].o.flame')
    tab('faces')
    choose('id','morten')
    choose('action','talk')
    assert ev('lab.models.length')==16
    tab('A')
    for w,h in [(390,844),(844,390),(1024,768),(1280,720),(1920,1080)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(100)
        dims=ev('[innerWidth,document.documentElement.scrollWidth,stage.clientWidth,stage.clientHeight]')
        assert dims[0]>=dims[1] and dims[2]>300,dims
        if w==390:
            ev('lab.seek(3.34)')
            assert p.locator('#reading').is_visible()
            p.screenshot(path=TMP/'mobile.png')
    click('#wide')
    click('#exit')
    assert ev('localStorage.length')==0
    print('controls OK',flush=True)


def regression(b,home):
    for sibling in ('character-motion-phase2-10','background-courtyard-phase3-1','background-interior-phase3-2','object-art-phase3-0-d'):
        q=b.new_page()
        errors=[]
        q.on('pageerror',lambda e:errors.append(str(e)))
        q.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        q.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
        q.goto(urljoin(home,'../'+sibling+'/'),timeout=60000)
        q.wait_for_timeout(800)
        assert not errors,errors
        assert q.evaluate("Array.from(document.querySelectorAll('canvas')).some(c=>c.width>300&&c.clientWidth>100)")
        if 'object' not in sibling:
            q.evaluate('lab.ready')
            assert q.evaluate("Motion.ids.length===9&&!window.Troupe")
        if 'interior' in sibling:
            q.evaluate("lab.apply({room:'library',mode:'I',t:14.7,play:false})")
        assert not errors,errors
        q.close()
        print('regression',sibling,flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--url')
    parser.add_argument('--record',action='store_true')
    parser.add_argument('--short',action='store_true')
    opt=parser.parse_args()
    TMP.mkdir(parents=True,exist_ok=True)
    with (nullcontext(opt.url) if opt.url else serve()) as home,sync_playwright() as pw,launch(pw) as b:
        p,errors=open_lab(b,home+'?play=0',has_touch=True)
        assert not p.evaluate("document.querySelectorAll('[id]').length - new Set(Array.from(document.querySelectorAll('[id]'),n=>n.id)).size")
        if not (opt.short or opt.url):
            rows=scan(p)
            if opt.record:
                dest=ROOT/'docs'/'scan.json'
                dest.parent.mkdir(exist_ok=True)
                dest.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
        assert p.evaluate("document.compatMode==='CSS1Compat'")
        scenes(p)
        controls(p)
        assert not errors,errors
        regression(b,home)
        print('OK',b.version)
