"""両室の探索、実演、比較操作をローカルまたは公開ページで検査する。"""
import argparse
from contextlib import nullcontext
from playwright.sync_api import sync_playwright
from bench import serve,launch


def check(b,url,public):
    p=b.new_page(viewport={'width':1280,'height':720},has_touch=True)
    errors,files=[],[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.on('requestfailed',lambda r:errors.append(r.url))
    p.on('response',lambda r:errors.append((r.url,r.status)) if r.status>=400 else files.append(r.url))
    ev=p.evaluate
    p.add_init_script("""window.writes=[];
      for(const k of ['setItem','getItem','removeItem','clear']){
        const fn=Storage.prototype[k];
        Storage.prototype[k]=function(...args){writes.push(k);return fn.apply(this,args)};
      }""")

    def wait():
        p.wait_for_function("document.querySelector('#busy').hidden && !document.querySelector('#tabs').inert")
        assert not errors,errors

    def visit(u):
        res=p.goto(u,timeout=60000)
        assert res.status==200,(u,res.status)
        assert not errors,errors
        ev('lab.ready')
        wait()
        assert ev('ObjectArt.release==="3.0-D" && !writes.length && !localStorage.length')

    def click(selector):
        p.click(selector)
        wait()

    def choose(key):
        click('[data-id="'+key+'"]')
        assert ev('lab.s.mode')==key

    def touch(x,y):
        bd=p.locator('#view').bounding_box()
        p.touchscreen.tap(bd['x']+x*bd['width']/1600,bd['y']+y*bd['height']/900)

    def aim(key):
        coords=ev("id=>{const q=lab.paint().targets.find(v=>v.id===id);return [q.x,q.y-q.h*.5]}",key)
        touch(*coords)
        assert ev("lab.s.selected[0]")==key,(key,ev("lab.s.selected"))

    visit(url)
    assert ev("lab.s.room==='class' && lab.s.mode==='D' && lab.s.size===145")
    print('initial',len(files),'responses',ev("document.scripts.length"),'scripts',flush=True)
    assert not any(u.endswith(('.webp','.png','.jpg')) for u in files)
    for room in ('class','library'):
        school=room=='class'
        click('[data-room="'+room+'"]')
        assert ev('lab.s.room')==room
        for mode in 'ABCDEFGHI':
            choose(mode)
            assert ev('lab.metrics.hit')
            test=ev("""()=>{lab.seek(.42);const r=lab.paint();
              return [r.moving,r.targets.length,r.targets.filter(
                v=>Company.pick(v.x,v.y-v.h*.5,.43)===v.id).length]}""")
            if mode in 'AH':assert test[1]==0
            if mode=='B':assert test[1]==7
            if mode=='C':assert test[:2]==[3,10]
            if mode=='D':
                assert test==[4,11,11],test
                for toggle in ('people','objects','ui'):
                    click('#'+toggle)
                assert ev("!lab.paint().targets.length && !lab.s.ui")
                for toggle in ('people','objects','ui'):
                    click('#'+toggle)
                for size in (100,115,130,145):
                    p.locator('#sizes button',has_text=str(size)+'%').click()
                    wait()
                    assert ev('lab.s.size')==size
            if mode=='E':
                click('#target')
                ev('lab.seek('+('17.5' if school else '14.6')+')')
                assert ev('lab.paint().speaker')==('morten' if school else 'hegel')
                assert ev('Company.focus(lab.s).name')==('黒板' if school else '大辞典と最後の一枚')
                click('#target')
                click('#restart')
                click('#next')
                assert abs(ev('lab.s.t')-1/60)<1e-8
                click('#prev')
                assert ev('lab.s.t===0')
                p.select_option('#speed','4')
                click('#play')
                p.wait_for_function('lab.s.t>.3')
                click('#play')
                assert not ev('lab.s.play')
            if mode=='F':
                assert ev("lab.s.size===130")
                assert test[1]==(13 if school else 11),test
            if mode=='G':assert ev("lab.paint(3.4).results.length===1")
            if mode=='H':
                def fingerprint():
                    return ev("""()=>{const g=lab.canvas.getContext('2d');
                    return g.getImageData(0,0,g.canvas.width,1).data.reduce((s,x)=>s+x,0)}""")
                p.locator('#split').press('End')
                old=fingerprint()
                p.locator('#split').press('Home')
                assert old!=fingerprint()
                p.locator('#zoom').press('End')
                bd=p.locator('#view').bounding_box()
                x=bd['x']+bd['width']*.61
                y=bd['y']+bd['height']*.45
                p.mouse.move(x,y)
                p.mouse.down()
                p.mouse.move(x+42,y+32,steps=4)
                p.mouse.up()
                assert ev('lab.s.zoom===4 && lab.s.dx>0 && lab.s.dy>0')
                click('#home')
                assert ev('lab.s.zoom===1 && !lab.s.dx')
            if mode=='I':
                state=ev("""()=>{const r=lab.paint(8);return r.targets.find(v=>v.id===(lab.s.room==='class'?'cstone':'bowl')).e.s}""")
                assert state['hurt' if school else 'ice'],state
                if not school:assert ev("lab.paint(14.73).moving===5")
        print(room,'A-I OK',flush=True)
        choose('D')
        p.set_viewport_size(dict(width=844,height=390))
        p.wait_for_timeout(330)
        wait()
        click('#full')
        ev('lab.seek(.2)')
        aim('cstone' if school else 'bowl')
        def launch_spell(i):
            touch(100+158*i,810)
            touch(1443,780)
            wait()
            assert ev("lab.s.mode==='G'")
            ev('lab.seek(lab.s.fx.history.at(-1).at+3.4)')
        if school:
            launch_spell(4)
            launch_spell(5)
        else:
            launch_spell(6)
        ok="""()=>{const cls=lab.s.room==='class',id=cls?'cstone':'bowl';
        return !!lab.paint().targets.find(v=>v.id===id).e.s[cls?'hurt':'ice']}"""
        assert ev(ok)
        click('#exit')
        ev("Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})")
        click('#link')
        saved=ev('window.copied')
        assert saved==ev('lab.url()')
        assert ev('!writes.length && !localStorage.length')
        visit(saved)
        assert ev(ok) and not ev('lab.s.play')
        ev('lab.seek(0)')
        assert not ev(ok)
        ev('lab.seek(lab.end())')
        assert ev(ok)
        with p.expect_download() as download:
            p.click('#png')
        assert download.value.suggested_filename.endswith('.png')
        click('#reset')
        assert ev("!lab.s.fx.history.length && lab.s.t===0")
        p.set_viewport_size(dict(width=1280,height=720))
        p.wait_for_timeout(330)
        wait()
        print(room,'touch / URL / PNG / seeking OK',flush=True)
    click('[data-room="court"]')
    for mode in 'ACDH':
        choose(mode)
    if not public:
        # 選べる全対象の応答と、注目範囲の上に人物が描かれないことを別々に調べる。
        matrix=ev("""async ()=>{
          const c=HV.pen.canvas(800,450).getContext('2d',{willReadFrequently:true});
          c.scale(.5,.5);
          let results=0, samples=0;
          for(const room of ['class','library']){
            await lab.apply({room,mode:'D',play:false,t:.4});
            const list=lab.paint().targets;
            for(const {id} of list)for(const spell of Object.keys(Crew.spells)){
              const s={...lab.s,mode:'G',t:0,selected:[id],spell,fx:{history:[]}};
              if(!Company.cast(s)||Company.cast(s))throw Error('再詠唱 '+id);
              await Company.prepare(s,.5);
              for(s.t of [1.94,2.35,3.25]){
                c.clearRect(0,0,1600,900);
                const r=Company.draw(c,s);
                if(s.t<2.1?r.results.length!==0:r.results.length!==1||!r.results[0])
                  throw Error([room,id,spell,s.t].join(' '));
              }
              results++;
            }
            for(const mode of ['E','I'])for(const size of [130,145]){
              const s={room,mode,size,people:true,objects:false,ui:false};
              for(s.t=0;s.t<=Company.duration(s);s.t+=.25){
                if(room==='library'&&mode==='I'&&s.t>11.6)continue;
                c.clearRect(0,0,1600,900);
                Company.draw(c,s);
                const f=Company.focus(s);
                const data=c.getImageData(f.x/2,f.y/2,f.w/2,f.h/2).data;
                for(let i=3;i<data.length;i+=4)if(data[i]>64)
                  throw Error([room,mode,s.t,size,f.name].join(' '));
                samples++;
              }
            }
          }
          return [results,samples];
        }""")
        assert matrix==[176,484],matrix
        print('spells, focus samples OK',matrix,flush=True)
        click('[data-room="library"]')
        choose('D')
        for w,h in [(390,844),(844,390),(1024,768),(1280,720),(1920,1080),(2560,1440)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(340)
            wait()
            assert ev('document.documentElement.scrollWidth <= innerWidth+1'),w
            click('#full')
            assert ev("""()=>{const a=lab.canvas.getBoundingClientRect();return a.x>=-1&&a.y>=-1&&
              a.right<=innerWidth+1&&a.bottom<=innerHeight+1&&Math.abs(a.width/a.height-16/9)<.002}"""),w
            click('#exit')
    assert ev('!writes.length && !localStorage.length')
    assert not errors,errors
    p.close()
    print('court, storage, requests, exceptions OK',flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--url')
    url=parser.parse_args().url
    with (nullcontext(url) if url else serve()) as home, sync_playwright() as pw, launch(pw) as browser:
        check(browser,home,bool(url))
