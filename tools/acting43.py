"""第一章 4.3-A の比較と回帰。旧版は Git から読み、ブラウザー上の仮想 URL で配信。
python -B tools/acting43.py [--bench] [--write]  通常は tmp/astra43 に出力。
"""
from base64 import b64decode
import argparse
import io
import json
import mimetypes
import re
import subprocess
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from objects41 import ROOT, FIXTURE, ROOMS
from remaining42 import PAPER

BASE = '4d85232'

# 台本上の合図を追う検査と、登録動作の集計の両方で使う。
ADOPTED = dict(
    fin='look ready fail',lotta='ready',nils='tired open read close',uncle='ready raise',borg='pocket',
    hegel='look tilt',shimi='approach escape',shika='alert threat lower kneel leave',
    yoroi='alert ready raise guard',yorn='sky',tilda='sky tiptoe',morten='listen serious',
    brun='tired ready windup',odile='survey spread tilt',axel='smug cross panic ready chant',
    mogo='tilt bend gaze relief',cow='look pal',mokujin='sway',hokori='shrink roll drift'
)


def opened(browser, rev=None, size=(1366, 768), motion_only=False):
    page = browser.new_page(viewport=dict(zip(('width', 'height'), size)), has_touch=size[0] <= 1024)
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(e.stack or str(e)))
    page.on('requestfailed', lambda r: page.errors.append(r.url))
    if rev:
        old = subprocess.check_output(['git','show',rev+':index.html'],cwd=ROOT)
        files = ['index.html'] + re.findall(r'(?:src|href)="([^"?]+\.(?:js|css))', old.decode())
        data = ZipFile(io.BytesIO(subprocess.check_output(
            ['git','archive','--format=zip',rev,'--',*files],cwd=ROOT)))

        def local(route):
            url = urlsplit(route.request.url)
            name = unquote(url.path.lstrip('/')) or 'index.html'
            if url.netloc != 'finn.test' or name not in files:
                return route.abort()
            mime = 'text/javascript' if name.endswith('.js') else mimetypes.guess_type(name)[0]
            route.fulfill(body=data.read(name),content_type=mime)
        page.route('**/*',local)
        page.goto('http://finn.test/')
    else:
        if motion_only:
            # 並行制作中の C だけを切り離し、A 単体の差分も検査する。
            def fulfill(code):
                return lambda route: route.fulfill(content_type='text/javascript',body=code)
            for name in ('js/inventory.js','js/places.js','lab/character-art-phase2/arms.js',
                         'lab/character-art-phase2/uniform.js'):
                code=subprocess.check_output(['git','show',BASE+':'+name],cwd=ROOT)
                page.route('**/'+name+'*',fulfill(code))
        page.goto((ROOT/'index.html').as_uri())
    page.wait_for_selector('[data-g=new]')
    return page, page.evaluate_handle(FIXTURE, ROOMS)


# 実戦と同じ隊列、台詞送りと同じ U.line。戦闘の結果・敗北画面は別に lose.py を使う。
BATTLE = r"""
  function battle(foes=['yoroi','hokori','kage']){
    scene('court','d1');
    const b=H.bt=H.battle.create({hero:H.gear.hero(H.S),lotta:H.gear.lotta(4),
      nils:H.gear.nils(4),foes});
    W.fighting=1;W.ents=b.ents;get('fin').staff='plain';get('fin').robe='cape';
    H.castArt.opening?.(b.ents);
    return b;
  }
"""

STRIP = r"""({H,W,G,U,get,scene,frame},old)=>{""" + PAPER + BATTLE + r"""
  const rows=[
   ['構える','フィン','fin',()=>battle(),null, .16],
   ['辞典','ニルス','nils',()=>scene('class'),()=>U.line('nils','think','……『ノン・アク』で、かわく。『ノン・ルフ』で、重くなる。……『ノン・イグ』は？'),.425],
   ['実技の号令','ブリュン先生','brun',()=>scene('court','d1'),()=>U.line('brun','normal','唱えれば【声】が へる。さあ、はじめ！'),.425],
   ['歓迎','オーディル校長','odile',()=>scene('hall'),()=>U.line('odile','normal','ようこそ、ハルヴェルンへ。六つの塔を 建てた。'),.425],
   ['反動','ロッタ','lotta',()=>scene('class'),e=>{e.s.shock=1;H.castArt.react?.(e,'zap')},.1],
   ['戦闘不能','ニルス','nils',()=>battle(),e=>{e.down=1;e.hp=0},.08]
  ];
  const cell=sheet('第一章　'+(old?'変更前　4.2':'変更後　4.3-A')+'　｜　同じ合図からの6コマ',6,rows.length,174,167,145);
  for(const [j,[a,n,k,prepare,start,dt]] of rows.entries()){
    prepare();const e=get(k);clean(e.id);e.x=800;e.y=600;G.snap();
    if(start){frame(25);start(e)}
    for(let i=0;i<6;i++){
      G.step(i?dt:.001);
      const b=G.box(e),[x,y]=cell(i,j);
      copy(x,y,174,167,b.x,b.y-b.h*.5,b.h*1.38);
      tag(x,y+188,174,(dt*i).toFixed(2)+' 秒',!old);
      if(!i){word(a,14,y+73,19);word(n,14,y+99,15,'#1d6b52')}
    }
    if(U._next){U._next();U._next?.()}
    U.talkClose();W.fighting=0;
  }
  return done()
}"""

PARTY = r"""({H,W,G,U,get,scene,frame})=>{""" + PAPER + BATTLE + r"""
  const cell=sheet('睡眠と戦闘不能　｜　同じ隊列・同じ時刻',2,3,515,252,20);
  const states=[['睡眠','lotta','nils'],['ロッタ','lotta'],['ニルス','nils'],
    ['フィンだけが残る','lotta','nils'],['フィンの敗北','fin'],['再挑戦の構え']];
  for(const [j,[label,...ids]] of states.entries()){
    const b=battle();clean();frame(26);
    for(const k of ids){
      if(j===0)get(k).s.sleep=1;else Object.assign(get(k),{hp:0,down:1});
    }
    if(j===5)H.castArt.opening(b.ents);
    frame(11);
    if((H.battle.outcome(b)==='lose')!==(j===4)) throw Error(label);
    const [x,y]=cell(j%2,j>>1);
    copy(x,y,515,252,380,462,755);
    tag(x,y+275,515,label,true);
    W.fighting=0;
  }
  return done()
}"""

CHECK = r"""async ({H,W,G,U,get,scene,frame,apply})=>{""" + BATTLE + r"""
  const assert=(v,k)=>{if(!v)throw Error(k)};
  const trace={},last={},orig=Motion.draw;
  Motion.draw=(c,id,x,y,h,v)=>{
    const q=orig(c,id,x,y,h,v);
    assert(Object.values(q.pts).every(p=>Number.isFinite(p.x+p.y)),id);
    (trace[id]??=new Set).add(v.action);last[id]=v.action;
    return q;
  };
  const draw=(e,dt=.05)=>{G.step(dt);return e};
  const acted=(k,s)=>{for(const a of s.split(' '))assert(trace[k]?.has(a),k+' '+a)};
  try {
    assert(Motion.ids.length===19,'配役');
    assert(Motion.ids.reduce((n,k)=>n+Motion.actions[k].length,0)===224,'動作数');
    scene('village');
    const say=(k,t,m='normal',n=12)=>{
      U.line(k,m,t);frame(n);U._next();U._next?.();U.talkClose();
    };
    say('yorn','空に、ほれ……ひらひらした……。','smile');
    say('fin','凧だよ、じいちゃん。','smile');
    acted('yorn','sky');acted('tilda','sky tiptoe');
    const m=G.move(get('yorn'),800,585,260,0,1);frame(7);await m;
    acted('yorn','walk');
    scene('court','p1');const a=W.add(H.thing('axel','axel',1500,570,{flip:1}));
    const n=G.move(a,720,610,900,0,1);frame(20);await n;
    acted('axel','walk');assert(a.x===720&&!a._walk,'到着');
    say('axel','やあ、平民。……どうだい、一対一で。','smug');
    acted('axel','cross');
    scene('class');
    say('nils','……『ノン・アク』で、かわく。','think',49);
    acted('nils','open read close');
    for(const k of ['fin','lotta','nils']){
      const e=get(k);
      for(const s of ['ruf','-ruf','ig','ak','tor','som','-som','sana']){
        await H.play.applyWord([e],{w:s.replace('-',''),neg:s.startsWith('-')});
        frame(11);
        assert(Number.isFinite(e._k+e._h+e._r),k+s);
      }
      acted(k,'float');
    }
    const f=get('fin');f.s={};const bad=Object.keys(H.laws.EV).find(k=>H.laws.EV[k].bad);
    H.castArt.result(f,[{ev:bad}]);frame(10);acted('fin','fail');
    H.castArt.result(f,[{ev:'regain'}]);frame(10);acted('fin','joy');
    scene('court','d1');say('brun','さあ、はじめ！');acted('brun','strike');
    scene('hall');say('odile','ようこそ、ハルヴェルンへ。');acted('odile','spread');
    const b=battle();frame(10);acted('fin','ready');acted('yoroi','alert');
    frame(18);
    const q=get('yoroi1');
    for(const it of [{k:'hit'},{k:'charge'},{k:'hit',big:1}]){q.intent=it;draw(q)}
    acted('yoroi','ready windup raise');
    for(const i of ['lotta','nils','fin']){
      const p=get(i); p.down=1;p.hp=0; frame(12);
      const snapshot=()=>{
        const c=document.createElement('canvas');c.width=c.height=360;
        const g=c.getContext('2d');g.translate(180,320);H.castArt.draw(g,p,G.t);
        return c.toDataURL()
      };
      const saved=snapshot();frame(5);assert(saved===snapshot(),'静止 '+i);
    }
    assert(H.battle.outcome(b)==='lose','敗北');
    W.fighting=0; battle();frame(8);
    assert(['fin','nils','lotta'].every(k=>!get(k).down),'再挑戦');
    // 台詞で働く合図は会話欄を通す。長文から仕草の決め手を抜き出して検査。
    W.fighting=0;
    scene('village'); H.sides.act('pet',get('cow'));frame(4);
    scene('town');say('','三代ぶんの炎が、いっぺんに 目をさました。');
    say('uncle','言える、言えるぞ！！','laugh');say('borg','ローブ……売りもの……','smile');
    scene('library');say('nils','棚の おくで、なにか、かじってる。','worry');say('hegel','よい質問です。');
    scene('class');say('lotta','『もえろ』？','worry');
    scene('hall');say('nils','……さっきも 言いました。','calm');
    say('odile','この学院で学ぶことは、ひとつ。');say('odile','（ぽた、ぽた）');
    scene('greenhouse');say('mogo','きのう 腰をやってのう。');say('mogo','……む？');
    say('mogo','……しかし、わしの 大カブさまは 白いまんまじゃ。');say('mogo','三本 ぴったり……！');
    scene('court','d1');say('brun','実技だ。');say('brun','おさらいするよ。');say('brun','おまえ、いつから いた。');
    const wood=W.ents.find(e=>e.kind==='mokujin')||W.add(H.thing('mokujin','dummy',920,510,{}));
    G.poke(wood,.12,6);frame(12);
    scene('hill');const bug=W.add(H.thing('shimi','bug',1230,330,{plan:null,temp:1}));
    G.move(bug,900,260,1100,60);frame(23);G.move(bug,-200,180,1500,80);frame(15);
    for(const healed of [0,1]){
      scene('gorge','r3');H.S.beasts.shika={w:1-healed,c:healed};
      // 進行上の台詞をそのまま再生。治療前の文章で3秒止める。
      let finished=false,problem;
      H.speed=5;
      H.story.cur().outro().then(()=>finished=true).catch(e=>problem=e);
      for(let turn=0;turn<140&&!finished&&!problem;turn++){
        await new Promise(r=>setTimeout(r,6));
        const next=U._next;
        if(next){
          const text=U.history.at(-1)[1];
          if(text.includes('ひざをついて')){
            frame(60);assert(last.shika==='kneel','治療前の膝');
          }else frame(4);
          next();if(next===U._next)next();
        }else frame();
      }
      if(problem)throw problem;
      assert(finished,'シカの退場');H.speed=1;
    }
    battle(['yoroi','hokori','axel','shika']);frame(27);
    get('yoroi1').t.blind=1;
    const fluff=get('hokori1');
    H.castArt.react(fluff,'shrink');frame(17);
    fluff.s.up=1;frame(4);
    const duel=get('axel1');
    Object.assign(duel,{side:'e',hp:40,max:40,intent:{k:'hit'}});
    frame();get('fin').hp/=2;frame();duel.hp=5;frame();
    H.castArt.react(duel,'wet');frame();
    const deer=get('shika1');
    H.castArt.opening([deer]);frame(30);
    deer.intent={k:'hit'};frame();
    fluff.s.up=0;fluff.intent={k:'idle'};frame(16);
    const adopted=__ADOPTED__;
    const missing=[];
    for(const [k,v] of Object.entries(adopted))for(const a of v.split(' '))if(!trace[k]?.has(a))missing.push(k+'.'+a);
    assert(!missing.length,missing.join(' '));
    return Object.fromEntries(Object.entries(trace).map(([k,v])=>[k,[...v].join(' ')]))
  }finally{Motion.draw=orig}
}""".replace("__ADOPTED__", json.dumps(ADOPTED))

BENCH = r"""async ({H,W,G,U,get,scene,frame},i)=>{""" + BATTLE + r"""
  const talk=i%2===0;
  if(talk){
    scene('town','zz');
    U.line('hanne','happy','まあ、まあ、まあ！ ふくらんだ！ ふっくら！');
  }else{
    const b=battle();
    get('fin').cast=1;get('lotta').s.up=1;
    for(const e of b.ents.filter(e=>e.side==='e'))e.act=1;
  }
  const ms=[];
  for(let j=0;j<54;j++){
    if(j%9===0)await new Promise(requestAnimationFrame);
    if(j===30 && !talk)for(const e of W.ents)e.act=0;
    if(j===31 && !talk)for(const e of W.ents)if(e.side==='e')e.act=1;
    const now=performance.now();G.step(1/30);
    if(j>=9)ms.push(performance.now()-now);
  }
  if(talk){U._next();U._next?.();U.talkClose()}
  return [ms,[ObjectArt.bank.bytes,H.objects.bytes(),H.plates.stats().used].map(n=>+(n/1048576).toFixed(2))];
}"""


def bench(page, handle, rev, loops):
    session=page.context.new_cdp_session(page)
    times=[[],[]]
    for i in range(loops):
        ms,cache=handle.evaluate(BENCH,i)
        if i>=2:
            times[i%2].extend(ms)
        if (i+1) in (2,loops//2,loops):
            session.send('HeapProfiler.collectGarbage')
            heap=session.send('Runtime.getHeapUsage')['usedSize']
            print(rev,i+1,'JS MiB',round(heap/1048576,2),'cache MiB',cache)
    for name,q in zip(['町','戦闘'],times):
        q.sort()
        print(rev,name,len(q),'p50 / p95',*[round(q[int(len(q)*p)],2) for p in [.5,.95]])
    assert not page.errors,page.errors


def rehearsal(browser, rev, motion_only):
    """実時間の舞台で実技の導入から開戦まで進める。"""
    out=ROOT/'tmp/astra43'
    out.mkdir(parents=True,exist_ok=True)
    for width,height in [(1366,768),(1024,768),(844,390)]:
        page,h=opened(browser,rev,(width,height),motion_only)
        h.evaluate("""({scene,G,H,W})=>{
          scene('court','d1');G.stop=false;
          H.opts.calm=H.opts.fast=innerWidth<1000?1:0;
          window.cues=new Set();
          const draw=Motion.draw;
          Motion.draw=(c,k,x,y,h,v)=>{
            cues.add(k+'-'+v.action);
            return draw(c,k,x,y,h,v);
          };
          H.story.cur().intro();
        }""")
        for j,needle in enumerate(['そこの三人','一回','実技だ','おさらい','はじめ！']):
            page.wait_for_function("s=>HV.ui.history.at(-1)[1].includes(s)",arg=needle)
            page.wait_for_function("!document.querySelector('#talk .speaker canvas').hidden")
            if j==4:
                page.wait_for_timeout(1110)
                page.screenshot(path=out/f'lesson-{width}.jpg',quality=90)
                page.locator('#talk [data-t=ff]').click()
            else:
                page.wait_for_timeout(330)
                page.evaluate("()=>{const f=HV.ui._next;f();if(HV.ui._next===f)f()}")
        page.wait_for_function("HV.world.fighting&&HV.bt&&cues.has('fin-ready')")
        page.wait_for_timeout(480)
        page.screenshot(path=out/f'battle-{width}.jpg',quality=90)
        actions=page.evaluate('Array.from(cues)')
        print(width,height,actions)
        assert all('brun-'+a in actions for a in ['ready','windup','strike']),actions
        assert not page.errors,page.errors
        page.context.close()


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--story',action='store_true')
    parser.add_argument('--write',action='store_true')
    parser.add_argument('--bench',action='store_true')
    parser.add_argument('--motion-only',action='store_true')
    parser.add_argument('--loops',type=int,default=24)
    parser.add_argument('--rev',help='変更後に指定する版。省略で作業中の本編')
    args=parser.parse_args()
    out=ROOT/('docs/phase4-3/astra/images' if args.write else 'tmp/astra43')
    out.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        print(browser.version)
        if args.story:
            return rehearsal(browser,args.rev,args.motion_only)
        for rev in [BASE,args.rev]:
            p,h=opened(browser,rev,motion_only=args.motion_only)
            if args.bench:
                bench(p,h,rev or 'current',args.loops)
            else:
                old=rev==BASE
                path=out/('before.webp' if old else 'after.webp')
                path.write_bytes(b64decode(h.evaluate(STRIP,old)))
                if not old:
                    (out/'party.webp').write_bytes(b64decode(h.evaluate(PARTY)))
                    assert not p.errors,p.errors
                    p.context.close()
                    p,h=opened(browser,rev,motion_only=args.motion_only)
                    print(h.evaluate(CHECK))
            assert not p.errors,p.errors
            p.context.close()


if __name__=='__main__':
    main()
