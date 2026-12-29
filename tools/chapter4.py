"""第一章の画面検査。プレイは play.py / free.py と別に行う。新規コンテキストのみ使用。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import argparse, io, json, sys

root = Path(__file__).resolve().parents[1]
out = root / "tmp" / "album4"
out.mkdir(exist_ok=True, parents=True)
ap = argparse.ArgumentParser()
ap.add_argument("--base", type=Path, help="f2639bc の展開先。旧画面と旧保存データを作る")
ap.add_argument("--public", help="公開版起動と冒頭の検査だけを行う")
ap.add_argument("--sustain", action="store_true")
ap.add_argument("--ending", action="store_true")
ap.add_argument("--legacy", action="store_true")
ap.add_argument("--bench", action="store_true")
ap.add_argument("--album", action="store_true")
ap.add_argument("--export", action="store_true")
args = ap.parse_args()
url = args.public or (root/"index.html").as_uri()
issues = []
def page(link, size=(1366,768), touch=False, dpr=1):
    p = browser.new_page(viewport=dict(zip(("width","height"),size)), has_touch=touch, device_scale_factor=dpr)
    p.on("pageerror", lambda ex: issues.append(ex.stack[:360]))
    p.on("requestfailed", lambda req: issues.append(req.url+' '+str(req.failure)))
    p.on("response",lambda resp: issues.append((resp.status,resp.url)) if resp.status>=400 else None)
    sources = []
    if args.public:
        p.on('response', lambda resp: sources.append(resp) if resp.request.resource_type in ('document','script','stylesheet') else None)
    p.goto(link,wait_until="load",timeout=90000)
    if args.public:
        from urllib.parse import urlsplit
        base = urlsplit(link).path
        for resp in sources:
            path = urlsplit(resp.url).path
            assert path.startswith(base), path
            file = root/(path[len(base):] or 'index.html')
            assert file.read_text(encoding='utf8') == resp.text().replace('\r\n','\n'), path
        assert len(sources)==p.locator('script[src],link[rel=stylesheet]').count()+1
        print('公開ファイル一致', len(sources))
    p.wait_for_selector("[data-g=new]")
    return p

def shot(p, name):
    p.wait_for_timeout(100)
    p.screenshot(path=out/(name+'.jpg'), quality=94)
    if args.export:
        folder = root/('docs/phase4-1' if args.ending else 'docs/phase4')/('story' if name in spoilers else 'images')
        folder.mkdir(parents=True,exist_ok=True)
        Image.open(io.BytesIO(p.screenshot())).save(folder/(name+'.webp'),quality=83,method=5)

# 既存の台本IDを用いて舞台と衣装のみ直接準備。クリア判定には使わない。
rooms = dict(village='v1',court='a1',hall='c1', **{'class':'k1'},hill='h1',town='t1',library='l2',
             greenhouse='g1',lounge='n1',forest='f1',gorge='r1',ruin1='i1',ruin2='b1',feast='e2',dusk='s1',last='zz')
spoilers = {'ruin1','ruin2','feast','dusk','last','important','finalbattle','window','ending'}
def load(p,name,full=True):
    return p.evaluate("""([room,step,full])=>{
        const H=HV,G=H.stage,U=H.ui,W=H.world;
        H.noSave=1;G.stop=true;document.querySelector("#log").replaceChildren();document.querySelector('.ttl')?.remove();
        H.lock=0;H.S=H.newState();const s=H.S;
        const st=H.story.steps.find(z=>z.id===step);
        s.step=step;s.phase=st.ph;s.place=({feast:'hall',dusk:'court',last:'court'})[room]||room;
        if(room==='last'){s.f.tower7=1;s.f.nil=1}
        if(full){s.words=H.WORD_ORDER.slice();s.exp=520;}
        document.querySelector('#panel').hidden=false;document.querySelector('#hud').hidden=false;
        W.build(s.place);H.story.dress();G.t=2.25;U.talkClose();H.play.hud();U.clearSpell();U.refresh();
        G.resize();G.snap();G.draw(0);return [s.place,G.ph,W.ents.length,H.plates?.stats()];
    }""",[name,rooms[name],full])

def chord(p,who,words):
    p.evaluate("""([id,words])=>{
      const H=HV;H.ui.clearSpell();H.sp.who={id};H.sp.fx=words;H.sp.focus='fx';
      H.ui.refresh();H.play.preview();H.stage.draw(0);
    }""",[who,words])

def frame(p, line):
    p.evaluate("""s=>{const [who,expression,txt]=s;HV.ui.line(who,expression,txt);HV.ui._next();HV.stage.draw(0)}""",line)

def duel(p, boss=False):
    p.evaluate("""boss=>{HV.stage.stop=false;HV.speed=6;
      HV.fight.start({foes:boss?['libra']:['mokujin','mokujin'],env:['stone','puddle'],noFlee:1,bgm:'battle'})}""",boss)
    p.wait_for_function('!!HV.bt && !HV.busy()',timeout=9000)
    p.wait_for_timeout(450)
    p.evaluate("HV.speed=1;HV.stage.stop=true;HV.stage.t=2.25;HV.stage.draw(0)")

def album(old=False, size=(1366,768), tag=""):
    prefix='old-' if old else tag
    p=page((args.base.resolve()/'index.html').as_uri() if old else url,size,dpr=2 if tag=='pad-' else 1)
    p.evaluate('HV.stage.stop=true;HV.stage.t=2.25;HV.stage.draw(0)')
    capture=lambda name: shot(p,prefix+name)
    if not tag:
        capture("title")
        if not old:
            for room in rooms:
                print(room,load(p,room,room!='village'),flush=True)
                capture(room)
            load(p,"lounge")
            frame(p,['nils','calm','うちの母さんは、毎朝、ぼくの お弁当に 名札をつける。『ニルス』って。……ぼくが まちがえないように、じゃない。'])
            capture("important")
    load(p,'class')
    if old:capture('class')
    chord(p,"cstone",["ig","ak"])
    capture('spell')
    if not old and not tag:
        chord(p,'cstone',['non'])
        p.evaluate("document.querySelector('.cast').click()")
        capture('incomplete')
        load(p,'class')
        chord(p,'cstone',['ig','ak'])
        p.evaluate("""()=>{const H=HV;H.stage.stop=false;H.world.get('fin').cast=1;
            H.play.fly('ig',[H.world.get('cstone')],false)}""")
        p.wait_for_timeout(238)
        p.evaluate("HV.stage.stop=true")
        capture('cast')
        p.wait_for_timeout(330)
        # 命中の時間だけを固定。判定と見た目は本編の経路を通す
        for title,seq in [('crack',['ig','ak']),('steam',['ak','ig']),('miss',['som'])]:
            load(p,'class')
            chord(p,'cstone',seq)
            p.evaluate("""seq=>{const H=HV,e=H.world.get('cstone');
              for(const w of seq){const tok={w,neg:false},ev=H.laws.apply(e,tok,{});
                H.fx.ev(ev,H.stage.body(e));
                if(w!==seq.at(-1)){for(let i=0;i<22;i++)H.stage.step(.045)}
                else {if(seq.length===1&&!H.laws.EV[ev].bad)throw Error(ev);H.play.tell([{ev,e,tok}]);}
              }
              for(let i=0;i<8;i++)H.stage.step(.045);
            }""",seq)
            capture(title)
    load(p,'class')
    frame(p,['morten','smile','そのとおり。焼いてから ぬらすのと、ぬらしてから 焼くのでは、ちがうことが 起きる。'])
    capture("talk")
    load(p,"class")
    p.evaluate('()=>{HV.book.map()}')
    p.wait_for_timeout(370)
    capture("map")
    p.close()
    for boss in ([False,True] if not tag and not old else [False]):
        p=page((args.base.resolve()/'index.html').as_uri() if old else url,size)
        load(p,'ruin2' if boss else 'court')
        duel(p,boss)
        capture('finalbattle' if boss else 'battle')
        p.close()

def bench(size,dpr):
    p=page(url,size,dpr=dpr)
    print(size,dpr,p.evaluate("""()=>{let gl=document.createElement('canvas').getContext('webgl'),
        dbg=gl?.getExtension('WEBGL_debug_renderer_info');
        return [gl&&dbg&&gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),performance.getEntriesByType('navigation')[0].loadEventEnd]}"""),flush=True)
    def run(label,n=130,casting=False):
        print(label,p.evaluate("""async ([n,cast])=>{
          const H=HV,G=H.stage,A=ObjectArt,ms=[],d=[],draw=G.draw;
          G.stop=false;G.draw=dt=>{const z=performance.now();draw(dt);d.push(performance.now()-z)};
          const raf=()=>new Promise(requestAnimationFrame);
          for(let i=0;i<14;i++)await raf();
          d.length=0;let prev=await raf();
          for(let i=0;i<n;i++){
            if(cast&&i%57===0){let f=H.world.get('fin'),t=H.world.get('cstone');
              const w=i%114?'ig':'ak';
              f.cast=1;H.play.fly(w,[t],false).then(()=>{f.cast=0;H.play.applyWord([t],{w, neg:false})})}
            let now=await raf();ms.push(now-prev);prev=now;
          }
          G.stop=true;G.draw=draw;
          ms.sort((a,b)=>a-b);d.sort((a,b)=>a-b);
          const nf=v=>Math.round(v*100)/100;
          return [nf(ms.length*1000/ms.reduce((a,b)=>a+b,0)),nf(ms[n>>1]),nf(ms[Math.floor(n*.95)]),nf(ms.at(-1)),ms.filter(t=>t>33.4).length,nf(d[d.length>>1]),nf(d[Math.floor(d.length*.95)]),nf(G.quality),Math.round(H.plates.stats().used/1048576*10)/10,nf(A.bank.pixels/262144),A.bank.meter]
        }""",[n,casting]),flush=True)
    for label in ['class','town','library','ruin2','court']:
        stats=load(p,label);print('prepare',stats,flush=True)
        run(label)
        if label=='class':
            run('magic',205,True)
        if label=='ruin2':
            duel(p,True);run('battle')
            p.close();p=page(url,size,dpr=dpr)
    p.close()

def inspect(p):
    stats={}
    for room in rooms:
        load(p,room)
        data=p.evaluate("""()=>{
          const H=HV,G=H.stage,O=H.objects,res=[],hits=[],e=H.world.get('roofkite');
          for(const a of H.world.ents){
            const {cx,cy}=G.body(a),b=G.screen(cx,cy);
            if(![a._k,a._h,cx,cy,b.x,b.y].every(Number.isFinite))throw Error(a.id+' 座標');
            res.push(a.kind+':'+(H.castArt.has(a)?'actor':O.owns(a)?'new':'base'));
            if(a.kind!=='shadow7')G.hitList(cx,cy,8);
          }
          if(e){
            const m=O.mask(e,true);
            for(let j=m.h-1;j>=0&&hits.length<5;j--){
              let i=0;while(i<m.w&&!m.alpha[j*m.w+i])i++;
              if(i===m.w)continue;
              const pt=e._inverse.inverse().transformPoint({x:m.x+(i+.5)/m.scale,y:m.y+(j+.5)/m.scale});
              hits.push([Math.round(pt.x),Math.round(pt.y),G.pick(pt.x,pt.y,6)?.id]);
            }
          }
          return [res,hits,O.bytes()];
        }""")
        if room=='town':
            print('末端',data[1],flush=True)
            assert len(data[1])==5 and all(r[-1]=='roofkite' for r in data[1])
        stats[room]={'art':data[0],'mask':data[2]}
    (out/'inventory.json').write_text(json.dumps(stats,ensure_ascii=False,indent=1),encoding='utf8')
    print('全景 OK',len(stats),max(q['mask'] for q in stats.values()),flush=True)
    for room,who,other in [('class','pot',['teacup','jarfrog']),('library','bowl',['chainbook'])]:
        load(p,room)
        print(room,p.evaluate("""([key,others])=>{
          const H=HV,G=H.stage,W=H.world,a=W.get(key),all=[];
          for(const w of ['','gran','gran','ruf']){
            if(w)H.laws.apply(a,{w,neg:false},{});
            for(let i=0;i<23;i++)G.step(.036);
            const row=others.map(id=>{const b=G.body(W.get(id));return G.pick(b.cx,b.cy,8)?.id});
            all.push([a.size,a.s.up,row]);
            if(row.some((a,j)=>a!==others[j]))throw Error(JSON.stringify(all))
          }return all
        }""",[who,other]),flush=True)

def smoke(link):
    p=page(link)
    print('起動',link,p.evaluate("[document.querySelector('.version')?.innerText,document.scripts.length]"))
    assert '0.3.0' in p.locator('.version').inner_text()
    assert p.evaluate("ObjectArt.releaseH==='3.0-H'")
    assert p.locator("script[src*='object-art']").count()==1
    assert p.locator("script[src*='/kit/objects.js?v=3.0-H']").count()==1
    p.locator('[data-g=new]').click()
    p.wait_for_selector('#talk:not([hidden])')
    p.locator('#talk p').click()
    p.wait_for_timeout(300)
    print('冒頭',p.locator('#talk p').inner_text()[:28],flush=True)
    p.evaluate("HV.auto=1;HV.speed=15;HV.ui._next?.()")
    p.wait_for_function("HV.world.place==='village'&&!HV.busy()",timeout=26000)
    x,y=p.evaluate("""()=>{const G=HV.stage,b=G.body(HV.world.get('bubble')),q=G.screen(b.cx,b.cy);return [q.x,q.y]}""")
    p.mouse.click(x,y)
    p.wait_for_timeout(300)
    print('対象',p.evaluate("HV.sp.who?.id"),p.locator('#card').inner_text()[:64],flush=True)
    assert p.evaluate("HV.sp.who?.id==='bubble' || !document.querySelector('#card').hidden")
    if args.public:
        load(p,'forest')
        assert p.evaluate("""()=>{
          const H=HV,e=H.world.get('bigtree'),v=H.objects.info(e),b=H.objects.impact(e);
          return v.k==='bigtree'&&H.objects.owns(e)&&H.stage.hitList(b.cx,b.cy,6).includes(e)
        }""")
        print("森の古木の描画と選択を確認")
    p.close()

def compatibility():
    # 旧プログラムの通し中に play.py が実際に書き出したオートセーブを使う
    for st in ['v2','k2','l2','i3','end']:
        raw=(root/'tmp/old/beyond9_ck'/('main_'+st+'.json')).read_text(encoding='utf8')
        s=json.loads(raw)
        p=page(url)
        p.evaluate("""a=>{localStorage.setItem(HV.SAVE_KEY,a);localStorage.setItem(HV.OPT_KEY,JSON.stringify({bgm:0,se:.2,calm:1,fast:1}))}""",raw)
        p.reload()
        for turn in range(2):
            p.evaluate("HV.auto=1;HV.speed=32;HV.autoPick=0")
            p.locator('[data-g=cont]').click()
            p.wait_for_function("HV.world.place!==''&&!HV.busy()")
            p.wait_for_timeout(320)
            v=p.evaluate("""()=>{HV.save();return [HV.load(),HV.opts]}""")
            for k in ['step','v','phase','place','words','eq','bag','coin','exp','side','white','shade','wins','rec']:
                assert v[0][k]==s[k],(st,k,v[0][k],s[k])
            assert [v[1][k] for k in ['bgm','se','calm','fast']]==[0,.2,1,1]
            if not turn:p.reload()
        print('旧記録・再保存・再開 OK',st,len(s['words']),flush=True)
        p.close()

def closing():
    # 通しで生成した記録から、最後の窓と終了画面を実際の台本で撮影する。
    p=page(url)
    p.add_script_tag(path=str(root/'tools/bot.js'))
    sv=(root/'tmp/beyond9_ck/main_s2.json').read_text(encoding='utf8')
    p.evaluate("s=>{HV.speed=18; HV.auto=1; HV.autoPick=0; HV.begin(JSON.parse(s))}",sv)
    p.wait_for_function("HV.S.step==='s2'&&!HV.busy()")
    p.evaluate("()=>BOT.go('court')")
    p.evaluate("""()=>{HV.speed=8;BOT.cast('shadow7',['non','nil']);
        const stop=()=>{if(HV.stage.win7){HV.auto=0;HV.speed=1;}else requestAnimationFrame(stop)};
        stop()}""")
    p.wait_for_function("!!HV.stage.win7 && !HV.auto")
    p.wait_for_timeout(1160)
    shot(p,'window')
    p.evaluate("HV.speed=4")
    for _ in range(90):
        if p.locator('.credit').count():break
        p.keyboard.press('Enter')
        p.wait_for_timeout(88)
    p.wait_for_selector('.credit',timeout=3000)
    p.wait_for_timeout(350)
    shot(p,'ending')
    p.close()

def checks(p):
    load(p,'feast')
    assert p.evaluate("""()=>{const G=HV.stage,e=HV.world.get('odile'),q=HV.ui.questSign(e);
      return !!q && [6,14].every(r=>G.pick(q.x,q.y,r)===e)}""")
    load(p,'class')
    assert p.evaluate("""()=>{const W=HV.world,G=HV.stage;
      const a=['teacup','jarfrog'].map(id=>W.get(id));a.forEach(e=>{e.s.hid=1});G.draw(0);
      return a.every(e=>{const b=HV.objects.pos(e);return G.pick(b.x,b.y,6)===e})}""")
    load(p,'class')
    assert p.evaluate("""async ()=>{const W=HV.world,G=HV.stage,e=W.get('pot');
      G.stop=false;const q=await HV.play.applyWord([e],{w:'vel'},'broom');G.stop=true;
      return e.x>1350&&q[0].ev==='crash'}""")
    print('会話の印・影の位置・ヴェルの着地点 OK',flush=True)

def comparison():
    if not args.export:return
    folder=root/'docs/phase4/images'
    for names,filename,w in [(['title','class','spell','talk','battle','map'],'before-after',742),
                               (['village','court','hall','class','hill','town','library','greenhouse','lounge','forest','gorge','title'],'places',556)]:
        cols=2 if filename=='before-after' else 3
        h=round(w*768/1366)
        names=[k for n in names for k in ('old-'+n,n)] if cols==2 else names
        canvas=Image.new('RGB',((w+3)*cols-3,(h+3)*(len(names)//cols)-3),'#cfa868')
        for i,k in enumerate(names):
            with Image.open(folder/(k+'.webp')) as im:
                canvas.paste(im.resize((w,h),Image.Resampling.LANCZOS),((i%cols)*(w+3),(i//cols)*(h+3)))
        canvas.save(folder/(filename+'.webp'),quality=82,method=5)

def sustain():
    p=page(url)
    load(p,'class')
    p.set_default_timeout(120000)
    print('60秒',p.evaluate("""async ()=>{
      const H=HV,G=H.stage,clock=()=>new Promise(requestAnimationFrame),f=H.world.get('fin'),a=H.world.get('cstone');
      const parts=[],ms=[],cost=[],start=G.draw;
      G.draw=dt=>{let t=performance.now();start(dt);cost.push(performance.now()-t)};
      G.stop=false;
      for(let i=0;i<45;i++)await clock();
      const mem=()=>[ObjectArt.bank.bytes,H.objects.bytes(),H.plates.stats().used,performance.memory?.usedJSHeapSize];
      const first=mem(),begin=await clock();let prev=begin,due=begin+400,n=0;
      while(prev-begin<60000){
        if(prev>=due){
          const w=n%2?'ig':'ak';
          f.cast=1;H.play.fly(w,[a],false).then(()=>{f.cast=0;H.play.applyWord([a],{w,neg:false})});
          due+=1420;n++
        }
        const t=await clock();ms.push(t-prev);
        if(t-prev>33.4)parts.push([Math.round(t-begin),Math.round(t-prev),cost.at(-1)]);
        prev=t;
      }
      const avg=1000*ms.length/(prev-begin);ms.sort((a,b)=>a-b);cost.sort((a,b)=>a-b);
      return [avg,ms.length,n,ms[ms.length>>1],ms[ms.length*.95|0],ms[ms.length*.99|0],ms.at(-1),parts.length,parts.slice(0,5),cost.at(-1),ObjectArt.bank.meter,H.plates.stats(),first,mem()];
    }"""),flush=True)
    p.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    print(browser.version,flush=True)
    if args.sustain:sustain()
    if args.ending:closing()
    if args.legacy:compatibility()
    if args.public:smoke(url)
    if args.bench:
        bench((1366,768),1)
        bench((1180,820),2)
    if not (args.sustain or args.ending or args.legacy or args.bench or args.album or args.public):
        p=page(url)
        inspect(p)
        checks(p)
        p.close()
        smoke(url)
    if args.album:
        album()
        if args.base:album(True)
        album(False,(1180,820),'pad-')
        album(False,(1920,1080),'pc-')
        if args.base:comparison()
    browser.close()
    if issues: raise RuntimeError(str(issues[:5]))
