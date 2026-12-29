"""Phase 4.4 の組合せ試験。実行は python -B tools/combo44.py で行う。
通常進行の記録は使わず、本編を一時ブラウザーで開き、試験用に場面と装備を揃える。
"""
import argparse
from base64 import b64decode, b64encode
from pathlib import Path
from playwright.sync_api import sync_playwright
from objects41 import ROOT,ROOMS,FIXTURE
from zipfile import ZipFile
from io import BytesIO
from subprocess import check_output
from urllib.parse import urlsplit
import re

OUT = ROOT/'tmp/combo44'
SIZES = [(1920,1080), (1366,768), (1280,720), (1024,768), (1180,820), (844,390), (390,844),
         (667,375), (568,320)]


def staged(page):
    """比較用。A・C 済みの本編に 4.3 の仮接続を適用。古いコードはメモリ内でのみ使う。"""
    rev='5828ca5'
    folder='lab/magic-polish-phase4-3/'
    html=check_output(['git','show',rev+':index.html'],cwd=ROOT).decode()
    at=html.index('<script defer src="lab/visual-polish-phase4-2/kit/vivid.js')
    end=html.index('</script>',at)+9
    html=html[:end]+'<script defer src="'+folder+'kit/magic.js"></script>'+html[end:]
    files=re.findall(r'(?:href|src)="((?:lab|css|js)/[^"?]+\.(?:js|css))',html)
    src=ZipFile(BytesIO(check_output(['git','archive','--format=zip',rev,'--',*files,folder+'gallery/host'],cwd=ROOT)))
    def serve(route):
        key=urlsplit(route.request.url).path[1:]
        if key in ('js/stage.js','js/plates.js','js/magic.js','js/fx.js'):
            key=folder+'gallery/host/'+key.split('/')[1]
        if key=='index.html':
            return route.fulfill(body=html,content_type='text/html;charset=UTF-8')
        return route.fulfill(body=src.read(key),content_type='text/javascript;charset=UTF-8' if key.endswith('.js') else 'text/css')
    page.route('**/*',serve)
    page.goto('http://example.invalid/index.html')

# 実際の骨格が返した手と目を取得し、画面に渡す座標との距離を測る。
# 途中の輪郭取得用の小さい画布で描く場合もあるので、最後の原画の値を使う。
WATCH = r"""({H,G,W})=>{
  const K=MagicArt;
  const check=(ok,label)=>{if(!ok)throw Error(JSON.stringify(label))};
  check(K?.on,'MagicArt');
  const row=window.rec={actions:{},track:[],faces:[],arrivals:[],casts:[],hits:[],reactions:[],sound:[],events:[]};
  let actor,points;
  const draw=Motion.draw, wear=K.wear, skin=K.skin, trail=K.trail;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const monitor=['fin','lotta','nils','axel','brun','morten'];
  const gameplay=e=>JSON.stringify([e.id,e.x,e.y,e.s,e.lost,e.hp,e.size,e.down,e.t,e.intent,e.m]);
  Motion.draw=(...args)=>{
    const model=draw(...args);
    if(actor && actor.kind===args[1]){
      points=model.pts;
      const {id,action}=model.o;
      (row.actions[id]??={})[action]=1;
      for(const [k,v] of Object.entries(points))check(Number.isFinite(v.x+v.y),[id,action,k]);
    }
    return model;
  };
  let current;
  K.skin=Object.assign((g,job,layers)=>{current=job;return skin(g,job,layers)},skin);
  const drawn=new WeakMap();
  K.wear=(g,e,o)=>{
    const was=gameplay(e);
    actor=e;points=null;current=null;
    const result=wear(g,e,o);
    check(was===gameplay(e),['描画による変更',e.id]);
    check(Math.abs(o.lift*o.k-(e._h||0))<.001,['浮遊高',e.id]);
    if(points){
      drawn.set(e,points);
      if(monitor.includes(e.kind) && points.eyes && current?.faces.length){
        const [x,y,r]=current.faces[0];
        row.faces.push([e.id,!!e.down,dist(points.eyes,{x,y}),r]);
      }
    }
    actor=null;
    return result;
  };
  K.trail=(c,line,x,y,t)=>{
    const e=line.who, pts=drawn.get(e);
    check(pts?.tip,[e.id,'先端なし',pts]);
    const expected=e._inverse.inverse().transformPoint(pts.tip);
    const error=dist({x,y},expected);
    check(error<.001,[e.id,'魔法の起点',error]);
    row.track.push([e.id,error,line.w,!!line.neg]);
    return trail(c,line,x,y,t);
  };
  function track(api,name,log,describe){
    const fn=api[name];
    api[name]=function(...args){
      log.push(describe(...args));
      return fn.apply(this,args);
    };
  }
  track(H.play,'fly',row.casts,(w,ts,n,e)=>[e?.id||'fin',w,!!n,ts.length]);
  track(K,'arrive',row.arrivals,l=>[l.w,l.targets.length]);
  track(H.audio,'se',row.sound,k=>k);
  track(H.fx,'ev',row.events,(ev,b)=>[ev,b.entity?.id]);
  track(K,'impact',row.hits,(ev,b)=>[ev,b.entity?.id]);
  track(H.castArt,'react',row.reactions,(e,ev)=>[ev,e.id]);
  window.verify=check;
  // 装備と複数対象の検査時、飛翔の42ミリ秒待ちを同じ時間の舞台描画に置き換える。
  window.flyStep=async (e,w,list,neg)=>{
    const tick=window.setTimeout;
    const n=rec.track.length;
    let i=0;
    window.setTimeout=(f,delay,...args)=>{
      if(delay!==42)return tick(f,delay,...args);
      i++;
      G.step(.042);
      queueMicrotask(f);
    };
    try {
      e.cast=1;
      await H.play.fly(w,list,neg,e);
      verify(i===10 && rec.track.length===n+10,['発動のコマ',i,rec.track.length-n]);
    }finally{
      window.setTimeout=tick;
      e.cast=0;
    }
  };
}"""

# 装備を差し替えたフィンの左右の詠唱。検査中だけ手動でコマを進める。
PINS = r"""async ({H,W,G,scene,frame,get})=>{
  const E=H.gear.EQ, list=slot=>Object.keys(E).filter(k=>E[k].slot===slot);
  const K=MagicArt;
  const count={};
  async function test(e){
    await flyStep(e,'ak',[get('target')],e.flip);
    count[e.kind]=(count[e.kind]||0)+1;
    H.fx.clear();
  }
  scene('court','zz');
  W.ents=[get('fin'),get('lotta'),get('nils')];
  const t=W.add(H.thing('teacup','target',1220,550));
  const stage=W.ents.slice(),f=get('fin');
  verify(list('staff').length===6 && list('robe').length===4,'装備数');
  W.ents=[f,t];
  f.x=580;
  for(const staff of list('staff'))for(const robe of list('robe'))for(const flip of [0,1]){
    K.reset();
    Object.assign(f,{staff:E[staff].look,robe:E[robe].look,flip,_cast:0});
    f.s.up=flip;f.s.wet=+(robe!=='seifuku');
    G.poke(f,.08,4);G.snap();
    await test(f);
  }
  W.ents=stage;
  W.add(H.thing('axel','axel',770,540));
  W.add(H.thing('brun','brun',915,540));
  for(const id of ['lotta','nils','axel','brun']){
    const e=get(id);
    for(const flip of [0,1]){
      e.flip=flip;
      e.s.up=flip;e.s.light=1;
      G.snap();await test(e);
    }
  }
  verify(rec.casts.length===rec.arrivals.length && rec.casts.length===rec.sound.filter(s=>s==='cast').length,'発動回数');
  return {count,frames:rec.track.length,max:Math.max(...rec.track.map(q=>q[1]))};
}"""

# 戦闘描画への入力は本編の戦闘規則で作る。最初から画面にロッタが倒れている例を避け、途中のコマも採取する。
KO = r"""({H,W,G,U,scene,frame,get},old)=>{
  scene('court','d1');
  const B=H.battle,K=MagicArt,d=H.bt=B.create({hero:H.gear.hero(H.S),lotta:H.gear.lotta(4),nils:H.gear.nils(4),foes:['yoroi','kaeru']});
  W.ents=d.ents;W.fighting=1;
  const e=get('lotta');
  const sheet=H.pen.canvas(5*245,496),c=sheet.getContext('2d');
  c.fillStyle='#192d47';c.fillRect(0,0,sheet.width,sheet.height);
  c.fillStyle='#fffaee';c.font='bold 21px "Yu Gothic", sans-serif';
  c.fillText((old?'仮統合　4.3':'修正後　4.4')+'　　　ロッタの着地と炎　｜　戦闘不能になってからの時刻',16,32);
  const src=H.$('#view');
  function shot(i,label){
    const p=G.matrix.transformPoint({x:e.x,y:e.y});
    c.drawImage(src,Math.round(p.x-115),Math.round(p.y-283),230,408,i*245+8,46,230,408);
    c.fillText(label,i*245+74,484);
  }
  const result=B.cast(d,{who:{id:'lotta'},fx:['ruf','ig']});
  verify(result.steps[0].hits[0].ev==='float' && result.steps[1].hits[0].ev==='scorch','浮遊と燃焼');
  G.snap();frame(20);shot(0,'発生前');
  B.strike(d,e,1000);
  for(const [i,n] of [2,6,6,8].entries()){
    frame(n);
    shot(i+1,[.10,.40,.70,1.10][i].toFixed(2)+' 秒');
  }
  const m=K.mind(e,G.t);
  verify(e.down && e.s.up===1 && e.s.fire===1 && Math.abs(e._h)<.001,'残った状態と着地');
  const eye=rec.faces.filter(q=>q[0]==='lotta' && q[1]).at(-1);
  verify(eye,'顔の取得');
  if(!old)verify(eye[2]<.01 && !m.amt.up,[eye,m.amt]);
  return {eye,air:m.amt.up||0,h:e._h,img:sheet.toDataURL('image/webp',.96)};
}"""

ACT = r"""({H,G,W,U,get,scene,frame})=>{
  scene('class','zz');
  const K=MagicArt, trio=['fin','lotta','nils'].map(get);
  W.ents=trio;
  for(const [i,e] of trio.entries()){
    e.x=500+300*i;e.y=580;
  }
  const state=flags=>{for(const e of trio){
      Object.assign(e.s,H.laws.ZERO,{life:1},flags);
  }};
  const sheet=H.pen.canvas(1400,1540),ctx=sheet.getContext('2d');
  ctx.fillStyle='#192d47';ctx.fillRect(0,0,sheet.width,sheet.height);
  ctx.fillStyle='#fffaee';ctx.font='bold 18px "Yu Gothic", sans-serif';
  function take(i,label){
    const p=G.matrix.transformPoint({x:800,y:580}), x=i%2*700+5,y=Math.floor(i/2)*385;
    ctx.fillText(label,x+7,y+24);
    ctx.drawImage(H.$('#view'),Math.round(p.x-345),Math.round(p.y-320),690,345,x,y+33,690,345);
  }
  state({light:1});frame(12);
  U.line('fin','happy','やった！');frame(12);
  U._next?.();U._next?.();U.talkClose();
  for(const actions of ['wow wow wow','worry think think','cast raise study','joy laugh smile']){
    for(const [i,a] of actions.split(' ').entries())H.castArt.cue(trio[i],a,.8);
    frame(9);
    if(actions.startsWith('cast'))take(0,'光をまとって詠唱・構え・辞典');
    if(actions.startsWith('joy'))take(1,'光と喜び');
    frame(7);
  }
  state({wet:1,shock:1});
  for(const e of trio)H.castArt.react(e,'zap');frame(4);take(2,'水と雷・被弾');frame(8);
  state({cold:1});
  for(const e of trio)H.castArt.react(e,'heal');frame(17);
  state({sleep:1,up:1,flower:1});frame(24);
  for(const e of trio)verify(e._h>60 && e._h<85,[e.id,e._h]);
  take(3,'睡眠・浮遊・花');
  state({wet:1,ice:1});frame(12);take(4,'凍結');
  state({fire:1});
  for(const e of trio)e.act=1;
  frame(6);take(5,'火と動作');frame(5);
  for(const e of trio)e.act=0;
  state({stone:1,light:1});frame(13);take(6,'石化と光');
  state({});frame(44);take(7,'解除から 2.2 秒');
  for(const e of trio){
    const weights=K.mind(e,G.t).amt;
    verify(Math.abs(e._h)<.001 && Object.values(weights).every(v=>!v),[e.id,'解除',weights,e._h]);
  }
  const trace=Object.fromEntries(Object.entries(rec.actions).map(([k,v])=>[k,Object.keys(v).join(' ')]));
  verify(['wow','worry','cast','joy','hit'].every(a=>rec.actions.fin[a]) &&
    ['open','read','close'].every(a=>rec.actions.nils[a]) && rec.actions.lotta.raise,trace);
  const max=Math.max(...rec.faces.map(q=>q[2]));
  verify(rec.faces.length>100 && max<.01,['目',max]);
  return {trace,faces:rec.faces.length,max,img:sheet.toDataURL('image/webp',.94)};
}"""

# きっかけごとに本編の applyWord を直接呼ぶ。期待する結果だけを指定し、状態の正解を先に書き込まない。
COMPOUND = r"""async ({H,W,G,scene,frame,get})=>{
  const K=MagicArt;
  const scenarios=[
    ['lotta','ak tor -tor -ak','wet bigzap calmdown dry'],
    ['lotta','ak -ig ig -ak','wet freeze melt dry'],
    ['lotta','ig ak','scorch sizzle'],
    ['lotta','tera ig -ig -tera','petrify scorch douse unstone'],
    ['lotta','tera lumi -lumi -tera','petrify shine dim unstone'],
    ['teacup','ruf ig -ig -ruf','float skyfire douse land'],
    ['teacup','ruf sil -sil -ruf','float vines unvine land'],
    ['teacup','ruf ruf -ruf sana','float higher slam mend'],
    ['teacup','sil gran -gran -sil','vines grow shrink unvine'],
    ['teacup','vita ruf -ruf -vita','born float slam quiet'],
    ['teacup','vita ami -ami -vita','born pal unpal quiet'],
    ['teacup','-ruf ruf -tera sana','heavy unheavy floppy refresh'],
    ['teacup','-lumi lumi -lumi','shade shine dim'],
    ['teacup','vita ami sil lumi ruf -lumi -sil -ruf -ami -vita',
       'born pal vines shine float dim unvine slam unpal quiet'],
    ['cstone','ig vel','hotstone crash']
  ];
  let n=0, words=0;
  const tokens=s=>s.split(' ').map(w=>({w:w.replace('-',''),neg:w[0]==='-'}));
  async function cast(targets,tok,dest){
    const prior=rec.events.length;
    const p=H.play.applyWord(targets,tok,dest);
    if(dest)frame(12);
    const res=await p;
    verify(res.length===rec.events.length-prior,[tok,res.map(q=>q.ev),'着弾数',rec.events.length-prior]);
    frame(9);
    return res;
  }
  for(const [id,spell,expect] of scenarios){
    scene('class','zz');
    const e=get(id),dst=get('teacup'),events=[];
    W.ents=id==='cstone'?[e,dst]:[e];
    const init=JSON.stringify([e.s,e.size]);
    for(const tok of tokens(spell)){
      const res=await cast([e],tok,tok.w==='vel'?'teacup':null);
      events.push(res[0].ev);
      words++;
    }
    verify(events.join(' ')===expect,[id,spell,events]);
    frame(42);
    if(id==='cstone'){
      verify(dst.s.fire && e.x!==e.d.x,['焼け石',dst.s,e.x]);
    }else{
      const amt=K.mind(e,G.t).amt;
      verify(JSON.stringify([e.s,e.size])===init && Object.values(amt).every(v=>!v),[id,spell,e.s,amt,init]);
    }
    verify(!K.hits(),['残留',id,spell]);
    n++;
  }
  scene('class','zz');
  const targets=['teacup','lotta','nils'].map(get);
  const f=get('fin');
  async function many(list,words){
    for(const tok of tokens(words)){
      await flyStep(f,tok.w,list,tok.neg);
      verify(rec.arrivals.at(-1)[1]===list.length,'到着人数');
      await cast(list,tok);
    }
  }
  await many(targets,'ak tor -tor -ak');
  verify(targets.every(e=>!e.s.wet && !e.s.shock),'複数解除');
  const all=H.laws.targets(W.ents,{sel:[]});
  await many(all,'lumi -lumi');
  verify(all.length>10 && all.every(e=>!e.s.light),'全員の光');
  frame(40);
  verify(K.hits()===0,'収束');
  verify(rec.arrivals.length===6 && rec.sound.filter(s=>s==='cast').length===6,'複数回の発動');
  verify(rec.events.length===rec.hits.length && rec.events.length===rec.reactions.length,
    ['着弾と反応の数',rec.events.length,rec.hits.length,rec.reactions.length]);
  return {n,words,all:all.length,events:rec.events.length,arrivals:rec.arrivals};
}"""

def opened(browser, trial=False, size=(1366,768), touch=False):
    page=browser.new_page(viewport=dict(zip(('width','height'),size)),has_touch=touch,
                          device_scale_factor=2 if touch else 1)
    page.errors=[]
    page.on('pageerror',lambda e:page.errors.append(e.stack or str(e)))
    page.on('requestfailed',lambda r:page.errors.append(r.url))
    page.on('console',lambda m:page.errors.append(m.text) if m.type=='error' else None)
    if trial:
        staged(page)
    else:
        page.goto((ROOT/'index.html').as_uri())
    page.wait_for_selector('[data-g=new]')
    handle=page.evaluate_handle(FIXTURE,ROOMS)
    handle.evaluate(WATCH)
    return page,handle

def close(p):
    assert not p.errors,p.errors
    p.context.close()

def save_image(name, data, write):
    buf=b64decode(data.split(',')[1])
    (OUT/name).write_bytes(buf)
    if write:
        folder=ROOT/'docs/phase4-4/images'
        folder.mkdir(parents=True,exist_ok=True)
        (folder/name).write_bytes(buf)


# 検査用の戦闘。フィンの残り体力を少なくし、ニルスが回復する状況を作る。
# 1体目を乾いたままにしてロッタが「イグ」を選ぶようにする。
START = r"""({scene,H,W,G,U})=>{
  scene('class','zz');
  H.speed=1;G.stop=false;
  H.S.exp=960;Object.assign(H.S.eq,{staff:'inazuma',robe:'seven'});
  H.S.beasts.yoroi={w:1,c:0};
  H.S.f.watchTip=1;
  H.hold(()=>H.fight.start({foes:['yoroi','yoroi'],env:['stone','puddle']}));
}"""

LAYOUT = r"""()=>{
  const H=HV,G=H.stage, all=[...document.querySelectorAll('#panel .tile,#panel .side button,.cast,.tr,.who,.fx')];
  const outside=all.filter(b=>b.offsetWidth && b.offsetHeight).filter(b=>{
    const box=b.getBoundingClientRect();
    return box.left<-.51 || box.top<-.51 || box.right>innerWidth+.51 || box.bottom>innerHeight+.51;
  });
  verify(!outside.length,['表示域',outside.map(q=>q.innerText)]);
  if (G.view.h<520 && !window.trial) {
    for (const line of document.querySelectorAll('#log .ln')) {
      const r=line.getBoundingClientRect();
      verify((G.view.port?r.bottom:r.right)<=G.view.w/2+.5,'敵の予告にログが重なる');
    }
  }
  const tiles=document.querySelectorAll('#panel .tile');
  verify(tiles.length===15,['札の数',tiles.length]);
  const box=H.$('#panel').getBoundingClientRect();
  return [innerWidth,innerHeight,G.view.w,G.view.h,G.view.port,
    ...['left','right','top','bottom'].map(k=>Math.round(box[k]))];
}"""


def battle(browser, width, height, trial=False, write=False):
    touch=max(width,height)<1200
    p,h=opened(browser,trial,(width,height),touch)
    p.set_default_timeout(17000)
    p.evaluate('trial=>window.trial=trial',trial)
    prefix='trial-' if trial else ''
    def press(selector):
        element=p.locator(selector)
        element.tap() if touch else element.click()

    def snap(label):
        if (width==1024 and label in ('hit','heal')) or (width==844 and label=='next'):
            png=p.screenshot(scale='css')
            data=p.evaluate("""async b=>{
              const img=new Image();
              img.src='data:image/png;base64,'+b;
              await img.decode();
              const c=HV.pen.canvas(img.width,img.height);
              c.getContext('2d').drawImage(img,0,0);
              return c.toDataURL('image/webp',.95);
            }""",b64encode(png).decode())
            save_image('combo-'+label+('-before' if trial else '-after')+'.webp',data,write)
        else:
            p.screenshot(path=OUT/f'{prefix}{width}-{label}.jpg',quality=93,scale='css')

    try:
        h.evaluate(START)
        p.wait_for_function('HV.world.fighting && HV.bt && !HV.busy()')
        p.wait_for_timeout(150)
        initial=p.evaluate(LAYOUT)
        assert initial[:5]==[width,height,max(width,height),min(width,height),height>width]
        xy=p.evaluate("""()=>{
          const H=HV, G=H.stage, e=H.world.get('yoroi2'), b=G.body(e);
          H.battle.strike(H.bt,H.world.get('fin'),Math.ceil(H.world.get('fin').max*.65));
          window.hp0=H.world.get('fin').hp;
          const p=G.screen(b.cx,b.cy);
          return G.view.port?[innerWidth-p.y,p.x]:[p.x,p.y];
        }""")
        if touch:
            p.touchscreen.tap(*xy)
        else:
            p.mouse.click(*xy)
        assert p.evaluate("HV.sp.who?.id")== 'yoroi2'
        press('.tile[data-w=ak]')
        press('.tile[data-w=tor]')
        translation=p.inner_text('.tr')
        assert 'ぬらして' in translation and '雷' in translation,translation
        assert p.evaluate("HV.sp.marks.some(e=>e.id==='yoroi2') && !HV.$('.cast').dataset.no")
        assert initial==p.evaluate(LAYOUT)
        snap('aim')
        press('.cast')
        p.wait_for_function("rec.events.some(e=>e[0]==='bigzap')")
        p.wait_for_timeout(175)
        snap('hit')
        assert initial==p.evaluate(LAYOUT)
        p.wait_for_function("rec.events.some(e=>e[0]==='heal')")
        p.wait_for_timeout(175)
        if not trial:
            assert p.evaluate("""()=>{
              const fin=HV.world.get('fin');
              const [base,per]=HV.battle.TUNE.heal; // ニルスの手当て（もと＋Lvごと）
              return fin.hp===Math.min(fin.max,hp0+Math.round(base+HV.bt.lv*per)) && HV.$('#panel').innerText.includes(fin.hp+'/'+fin.max);
            }""")
        snap('heal')
        p.wait_for_function('HV.bt?.turn===2 && !HV.busy()')
        row=p.evaluate('rec')
        assert row['events'].count(['bigzap','yoroi2'])==1,row['events']
        assert row['hits'].count(['bigzap','yoroi2'])==1,row['hits']
        assert row['reactions'].count(['bigzap','yoroi2'])==1,row['reactions']
        assert ['heal','fin'] in row['events'],row['events']
        # v0.3.1 から、ロッタは ぬれた相手には 火でなく ハンマーを ふるう
        if trial:
            assert ['lotta','ig',False,1] in row['casts'],row['casts']
        else:
            assert ['smash','yoroi2'] in row['hits'],row['hits']
        assert len(row['casts'])==len(row['arrivals'])==row['sound'].count('cast')
        assert initial==p.evaluate(LAYOUT)
        snap('next')
        print(prefix,width,height,'タッチ' if touch else 'マウス',translation,row['casts'],row['hits'],flush=True)
    except Exception:
        snap('error')
        print(p.errors[:2],p.evaluate('rec.events'),flush=True)
        raise
    finally:
        close(p)


def verify(browser,group,write):
    if group in ('all','ko'):
        for trial in (True,False):
            p,h=opened(browser,trial)
            report=h.evaluate(KO,trial)
            name='combo-ko-'+('before' if trial else 'after')+'.webp'
            save_image(name,report.pop('img'),write)
            print(name, report, flush=True)
            close(p)
    for key,script in (('pins',PINS),('act',ACT),('spells',COMPOUND)):
        if group in ('all',key):
            p,h=opened(browser)
            report=h.evaluate(script)
            if 'img' in report:
                save_image('combo-'+key+'.webp',report.pop('img'),write)
            print(key,report,flush=True)
            close(p)
    if group in ('all','ui','numbers'):
        battle(browser,1024,768,trial=True,write=write)
        if group!='numbers':
            battle(browser,844,390,trial=True,write=write)
        for w,h in SIZES:
            if group!='numbers' or w==1024:
                battle(browser,w,h,write=write)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('group',nargs='?',choices=['all','ko','pins','act','spells','ui','numbers'],default='all')
    parser.add_argument('--write',action='store_true')
    args=parser.parse_args()
    OUT.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw,pw.chromium.launch(channel='msedge') as browser:
        print(browser.version)
        verify(browser,args.group,args.write)
