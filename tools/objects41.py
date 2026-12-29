"""本編を直接開き、素材・命中点・ポインター入力を照合する。
python -B tools/objects41.py
場面と魔法の状態は試験用に作る。通しプレイの記録とは区別する。
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ROOMS = dict(village='v1', court='a1', hall='c1', **{'class':'k1'}, hill='h1',
             town='t1', library='l2', greenhouse='g1', lounge='n1', forest='f1',
             gorge='r1', ruin1='i1', ruin2='b1')

# 追加の関数はテスト側の JSHandle で保持する。本編のロジック・読み込みは差し替えない。
FIXTURE = r"""steps => {
  const H=HV, W=H.world, G=H.stage, U=H.ui, O=H.objects, A=ObjectArt, get=W.get;
  H.noSave=1; G.stop=true;
  document.querySelector('.ttl')?.remove();
  function scene(room,step=steps[room]){
    const free=step==='zz', s=H.S=H.newState();
    s.place=room; s.step=step; s.phase=H.story.steps.find(q=>q.id===step).ph;
    s.words=H.WORD_ORDER.slice();
    if(free) Object.assign(s.f,{nil:1,sel:1});
    H.lock=0; U.closeCard(); U.talkClose(); U.marks=false;
    H.$('#panel').hidden=H.$('#hud').hidden=false;
    W.build(room);
    if(!free) H.story.dress();
    G.t=2.25; H.play.hud(); U.clearSpell(); U.refresh();
    G.resize(); G.snap(); G.step(.05);
  }
  const frame=(n=1)=>{for(let i=0;i<n;i++) G.step(.05)};
  const apply=(id,words)=>words.split(' ').map(w=>H.laws.apply(get(id),{w:w.replace('-',''),neg:w[0]==='-'},{}));
  const at=(id,[x,y])=>get(id)._inverse.inverse().transformPoint({x,y});
  const shape=(id,fn=A.reach)=>{
    const {k,seed,o}=O.info(get(id));
    return fn(k,seed,o);
  };
  function inspect(p,pad=6){
    const q=G.screen(p.x,p.y);
    return [Math.round(q.x),Math.round(q.y),...G.hitList(p.x,p.y,pad).map(e=>e.id)];
  }
  return {H,W,G,U,O,A,get,scene,frame,apply,at,shape,inspect};
}"""


def fresh(browser, touch, errors):
    width, height = (1024, 768) if touch else (1366, 768)
    p = browser.new_page(viewport=dict(width=width, height=height),
                         device_scale_factor=2 if touch else 1, has_touch=touch)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('requestfailed', lambda r: errors.append(r.url))
    p.on('response', lambda r: errors.append((r.status,r.url)) if r.status>=400 else None)
    p.goto((ROOT/'index.html').as_uri(), timeout=90000)
    p.wait_for_selector('[data-g=new]')
    return p, p.evaluate_handle(FIXTURE, ROOMS)


# 個体の登録と実描画を別々に調べる。描画関数の呼び出し先・引数は変えない。
INVENTORY = r"""({A,H,W,G,O,U,get,scene,frame,at,shape},[rooms,pad])=>{
  const ids=A.LEDGER.map(q=>q.id).concat(A.vivid.kinds), placed={}, bad=[], overlap=[];
  let tested=0, shade=0, pictures=0;
  const draws=new Set(), draw=O.draw;
  O.draw=(c,e,t)=>{draws.add(e.id); return draw(c,e,t)};
  try{
    for(const [room,key] of Object.entries(rooms)){
      for(const step of [key,'zz',...(room==='court'?['p1','s1']:room==='hall'?['e2']:[])]){
        draws.clear(); scene(room,step);
        for(const e of W.ents){
          const k=e.kind,id=e.id,tag=room+'/'+step+'/'+id;
          if(ids.includes(k)!==O.owns(e)){bad.push([tag,'担当判定',k]); continue}
          if(!ids.includes(k))continue;
          const v=O.info(e);
          if(!draws.has(id)||v.k!==k)bad.push([tag,'描画先',v.k]);
          const seed=e.seed||({broom:2,ladder:2,tor2:2,tor3:3,tor4:4,mr2:2}[id]||1);
          if(v.seed!==seed)bad.push([tag,'個体番号',v.seed]);
          (placed[k]??={})[room+'/'+id]=v.seed;
          const {cx,cy}=O.impact(e), pt=G.screen(cx,cy);
          const hits=G.hitList(cx,cy,pad);
          if(![cx,cy,pt.x,pt.y,e._k].every(Number.isFinite)||pt.x<0||pt.y<0||
              pt.x>=innerWidth||pt.y>=innerHeight-G.ph||!hits.includes(e))
            bad.push([tag,'命中点',cx,cy,hits.map(q=>q.id)]);
          if(e.s.hid){
            shade++;
            if(hits[0]!==e)bad.push([tag,'影',hits[0]?.id]);
          }else{
            const q=at(id,shape(id).hit);
            if(!G.hitList(q.x,q.y,pad).includes(e))bad.push([tag,'素材の命中点',q.x,q.y]);
          }
          if(hits[0]!==e)overlap.push(tag+' → '+hits[0]?.id);
          tested++;
        }
      }
    }
    // 本編の小図と同じ経路で未配置を含む登録全件も1回ずつ描く。
    const cv=document.createElement('canvas'); cv.width=296;cv.height=248;
    for(const k of ids){
      draws.clear(); H.play.pic(cv,k);
      const data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
      if(!draws.has(k)||!data.some((v,i)=>i%4===3&&v>100))bad.push(['小図',k]);
      pictures++;
    }
  }finally{O.draw=draw}
  return {release:A.releaseH,count:ids.length,extra:ids.filter(k=>!placed[k]).sort(),placed,bad,overlap,tested,shade,pictures}
}"""


def inventory(q, touch):
    stats=q.evaluate(INVENTORY,[ROOMS,14 if touch else 6])
    print('配置',len(stats['placed']),'登録',stats['count'],'小図',stats['pictures'],
          '試験点',stats['tested'],'影',stats['shade'],'重なり',stats['overlap'],flush=True)
    assert stats['release']=='3.0-H' and stats['count']==stats['pictures']==69
    assert stats['extra']==['barrel','feather','lamp'] and len(stats['placed'])==66, stats['extra']
    assert not stats['bad'], stats['bad']
    return stats['placed']


# 状態は本編の法則を使い、演出後も固有の絵と選択面が同じ状態かを検査。
STATES = r"""async ({H,W,G,O,A,get,scene,frame,apply,shape,at},pad)=>{
  const bad=[], traces=[];
  let tested=0;
  function verify(id, flags=''){
    const e=get(id), {o,r}=O.info(e), states=o.state.split('+'), b=O.impact(e);
    const problem=(...why)=>bad.push([id,o.state,why]);
    for(const t of flags.split(' ').filter(Boolean))if(!states.includes(t))problem('状態',t);
    for(const [state,key] of [['ice','ice'],['stone','stone'],['hurt','hurt'],['bloom','flower'],['lit','fire']]){
      if(states.includes(state)&&(r.rest[key]||r.veil[key]))problem('重複',key);
    }
    if(!!o.up!==!!e.s.up)problem('浮遊');
    if(!G.hitList(b.cx,b.cy,pad).includes(e))problem('着弾位置',b.cx,b.cy);
    if(e.s.hid){
      if(b.cx!==O.pos(e).x||b.cy!==O.pos(e).y)problem('影');
    }else{
      // 元絵の選択面をキャッシュと独立に生成する。行列の往復誤差を考慮して境界の両側を照合。
      const {k,seed}=O.info(e), m=A.body(k,seed,o,{scale:2,glass:true});
      const p=e._inverse.transformPoint({x:b.cx,y:b.cy});
      const xs=[-1e-6,1e-6].map(d=>Math.floor((p.x-m.x+d)*m.scale));
      const ys=[-1e-6,1e-6].map(d=>Math.floor((p.y-m.y+d)*m.scale));
      if(!xs.some(x=>ys.some(y=>m.alpha[y*m.w+x])))problem('面外',p.x,p.y);
    }
    tested++;
    return o.state;
  }
  const cases=[
    ['greenhouse','can','ak -ig ig tera -tera vita -vita gran gran ruf -ruf sana nil -nil',
      ['wet','ice','wet','stone','wet','wet awake','wet','wet','wet','wet','wet hurt','wet','wet','wet']],
    ['greenhouse','tulip','sil ak -ig',['bloom','bloom grown','ice bloom grown']],
    ['greenhouse','bigkabu','gran gran',['grown','grown']],
    ['town','dough','gran gran ig',['risen','proud','baked']],
    ['ruin1','tor1','ig -ig lumi -lumi',['lit','normal','aglow','normal']],
    ['ruin1','oldlamp','lumi -lumi',['shine','normal']],
    ['lounge','musicbox','-vel vel',['normal','spin']],
    ['library','bowl','-ig ig -ak',['ice','normal','empty']],
    ['hall','soup','ig -ig -ig ig -ak',['boil','normal','ice','normal','empty']],
    ['forest','hedge','-sana ak -ig',['hurt','hurt grown','hurt ice grown']],
    ['forest','hedge','ig -ig ak sana',['burnt','burnt','burnt','wet grown']],
    ['class','cstone','ig ak ak -ig ig sana',['hot','hurt','wet hurt','ice hurt','hurt','wet']],
    ['class','cstone','ak ig',['wet','normal']]
  ];
  for(const [room,id,seq,want] of cases){
    scene(room);
    const row=[id,verify(id)];
    for(const [j,w] of seq.split(' ').entries()){
      apply(id,w);frame(2);row.push(verify(id,want[j]));
    }
    traces.push(row);
  }
  scene('forest');
  const box=get('fbox'); box.open=1; frame(); verify('fbox','open');
  box.open=0; frame(); verify('fbox','normal');
  for(const w of ['-sana','ig','vita','-tera','-sil']){
    scene('forest');
    const id='hedge', opening=()=>{const p=at(id,shape(id,A.anchors).gap);return !G.hitList(p.x,p.y,0).includes(get(id))};
    if(opening())bad.push(['いばら初期']);
    apply(id,w); frame(); verify(id);
    if(!opening())bad.push(['いばら通路',w]);
  }
  // 巨大化してから影になった街灯。先端が作業用画布の上端で切れず、投影先も選べるか。
  scene('town');const pole=get('pole1');
  apply('pole1','gran gran');frame(16);apply('pole1','nil');
  const paint=O.draw;
  let seen=false;
  O.draw=(c,e,...args)=>{
    paint(c,e,...args);
    if(e!==pole||!e.s.hid)return;
    seen=true;
    const m=O.mask(e,true),i=m.alpha.findIndex(v=>v);
    const x=m.x+(i%m.w+.5)/m.scale,y=m.y+((i/m.w|0)+.5)/m.scale;
    const tip=c.getTransform().transformPoint({x,y}),p=O.pos(e);
    if(i<0||tip.y<0||tip.x<0||tip.x>=c.canvas.width||tip.y>=c.canvas.height||
      !G.hitList(p.x+(x-.75*y)*e._k,p.y-.42*y*e._k,0).includes(e))bad.push(['街灯の影',tip.x,tip.y]);
  };
  try{frame()}finally{O.draw=paint}
  if(!seen||pole.size!==pole.size0+2)bad.push(['街灯の拡大と影']);
  scene('greenhouse');
  const can=get('can'), x=O.pos(can).x;
  const flight=H.play.applyWord([can],{w:'vel',neg:false},'sunflower');
  frame(4); verify('can');
  frame(8); const result=await flight;
  if(result[0].ev!=='crash'||O.pos(can).x===x||can._tw)bad.push(['ヴェル']);
  verify('can');
  // 変形した複数対象に本編で使う軌道を通し、着弾印の描画位置を照合する。
  scene('forest'); apply('hedge','-sana'); apply('mr1','gran ruf'); frame(8);
  const objects=['hedge','mr1','bigtree'].map(get);
  await H.play.fly('ak',objects,false);
  const seals=H.fx.list().filter(q=>q.type==='seal');
  if(window.MagicArt?.on) {
    // 4.4 では本体に追従するので、実際に字を描いた座標を採取する。旧キューとの重複も検出する。
    const K=MagicArt,write=K.write,c=document.createElement('canvas').getContext('2d');
    K.write=(ctx,w,x,y,...rest)=>{seals.push({x,y});return write(ctx,w,x,y,...rest)};
    try{K.seals(c,G.t)}finally{K.write=write}
  }
  if(seals.length!==objects.length||objects.some((e,i)=>{
    const b=O.impact(e);return Math.hypot(seals[i].x-b.cx,seals[i].y-b.cy)>1e-6;
  }))bad.push(['着弾印',seals]);
  return {tested,bad,traces};
}"""


# 意図した箇所を素材座標から実際の画面へ投影。判定結果からクリック点を探し直さない。
POINT = r"""({G,U,O,A,get,shape,at,inspect},[id,key,pad])=>{
  U.closeCard();U.clearSpell();
  const e=get(id);
  if(key==='shadow')return inspect(O.pos(e),pad);
  if(key==='projection'){
    const [x,y]=shape(id).hit,b=O.pos(e);
    return inspect({x:b.x+(x-.75*y)*e._k,y:b.y-.42*y*e._k},pad);
  }
  if(key==='sign')return inspect(U.sign(e),pad);
  if(key==='body'){const b=G.body(e);return inspect({x:b.cx,y:b.cy},pad)}
  if(key==='mask-end'){
    const m=O.mask(e,true), i=m.alpha.findLastIndex(a=>a);
    key=[m.x+(i%m.w+.5)/m.scale,m.y+((i/m.w|0)+.5)/m.scale];
  }
  if(key==='red-bow'){
    // 上空では尾は動く層だけにあり、静止面の下端は凧の骨。現在時刻で動く層だけを
    // 別の画布に描き、赤い結び目の重心に最も近い赤い画素を押す。
    const {k,seed,o}=O.info(e), box=A.kinds[k].reach, z=3;
    if(!o.up)throw Error('空中の凧が必要');
    const cv=document.createElement('canvas');
    cv.width=z*(box.x1-box.x0);cv.height=z*(box.y1-box.y0);
    const c=cv.getContext('2d');
    c.setTransform(z,0,0,z,-z*box.x0,-z*box.y0);
    A.live(c,k,seed,{...o,t:G.t});
    const data=c.getImageData(0,0,cv.width,cv.height).data, red=[];
    let sx=0,sy=0;
    for(let i=z*(40-box.y0)*cv.width;i<data.length/4;i++){
      const j=i*4,r=data[j];
      if(data[j+3]<225||r<150||r-data[j+1]<75||r-data[j+2]<85)continue;
      const x=box.x0+(i%cv.width+.5)/z, y=box.y0+((i/cv.width|0)+.5)/z;
      red.push([x,y]);sx+=x;sy+=y;
    }
    if(red.length<z*z*5)throw Error(id+' の尾に赤いリボンが見つからない');
    const d=([x,y])=>(x-sx/red.length)**2+(y-sy/red.length)**2;
    key=red.reduce((a,b)=>d(a)<d(b)?a:b);
    const p=at(id,key);
    if(G.pick(p.x,p.y,0)!==e)throw Error(id+' の動く尾で直接選択できない '+JSON.stringify([G.t,key,p.x,p.y]));
  }
  const a=Array.isArray(key)?key:key==='hit'?shape(id).hit:shape(id,A.anchors)[key];
  return inspect(at(id,a),pad);
}"""


def inputs(p, q, touch):
    """クリック・タップの後に本編の指名リストを読む。長押しはポインターを押し続ける。"""
    device = p.context.new_cdp_session(p) if touch else None
    results = []
    def press(selector):
        loc = p.locator(selector)
        loc.tap(timeout=3500) if touch else loc.click(timeout=3500)

    def scene(room, step=None):
        q.evaluate('({scene},args)=>scene(...args)',[room,step or ROOMS[room]])

    def spell(id_, words):
        q.evaluate('({apply,frame},args)=>{apply(...args);frame(11)}',[id_,words])

    def choose(id_):
        name = q.evaluate('({get},id)=>get(id).name',id_)
        loc = p.locator('.picker [data-pick]').filter(has_text=name)
        loc.first.wait_for(state='visible',timeout=3500)
        assert loc.count()==1, (name,p.locator('.picker').inner_text())
        loc.tap() if touch else loc.click()

    def picked():
        return p.evaluate('HV.ui.targets().map(e=>e.id)')

    def point(id_, key='hit', want=None, hold=False):
        if want is None:
            want=id_
        x,y,*pool=q.evaluate(POINT,[id_,key,15 if hold else 14 if touch else 6])
        if hold:
            if touch:
                device.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[dict(x=x,y=y)]})
                p.wait_for_timeout(550)
                device.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            else:
                p.mouse.click(x,y,delay=550)
            choose(want)
        elif touch:
            p.touchscreen.tap(x,y)
        else:
            p.mouse.click(x,y)
        result = picked()
        row=(id_,key,x,y,pool,want,result)
        results.append(row)
        assert result==([want] if want else []),row
        return x,y

    scene('town')
    point('roofkite','mask-end')
    spell('roofkite','ruf')
    point('roofkite','mask-end')
    for pole in ['pole1','pole6']:
        point(pole)
    point('roofkite','red-bow')
    q.evaluate('({frame})=>frame(16)')
    point('roofkite','red-bow')
    spell('roofkite','gran')
    point('roofkite','red-bow')
    scene('greenhouse')
    point('can','grip')
    point('can','rose')
    q.evaluate("""({get,at,frame})=>{
        const p=at('can',[-29,-21]);Object.assign(get('sack'),{x:p.x,y:p.y+12});frame();
    }""")
    point('can',[-29,-21],'sack')
    scene('greenhouse')
    spell('bigkabu','gran gran')
    point('sack')
    scene('lounge')
    point('musicbox','dancer')
    scene('ruin1')
    for i in range(1,5):
        point('tor'+str(i),'hold')
    scene('forest')
    point('bigtree','hollow','owl')
    point('bigtree','hollow','bigtree',hold=True)
    q.evaluate("""({get,at,frame})=>{
        const p=at('bigtree',[48,-214]);Object.assign(get('log'),{x:p.x,y:p.y+8});frame();
    }""")
    point('bigtree',[48,-214],'log')
    point('hedge','gap')
    spell('hedge','-sana')
    point('hedge','gap','')
    point('hedge')
    for room,target,others in [('class','pot',['teacup','jarfrog']),('library','bowl',['chainbook'])]:
        scene(room)
        for word in ('','gran','gran','ruf','-ruf','-gran','-gran','ruf'):
            if word:
                spell(target,word)
            point(target)
            for other in others:
                point(other,'body')

    # 同一地点に本の山を移して、奥の優先と候補一覧の両方を実入力で調べる。
    scene('library')
    q.evaluate("""({get,at,frame})=>{
        const p=at('ladder',[5,-107]);Object.assign(get('lpile'),{x:p.x,y:p.y+25});frame();
    }""")
    point('ladder',[5,-107],'lpile')
    point('ladder','handL')
    q.evaluate("""({get,at,frame})=>{
        const p=at('bowl',[0,-30]);Object.assign(get('lpile'),{x:p.x,y:p.y+30});frame();
    }""")
    point('bowl','center')
    point('bowl','center','lpile',hold=True)
    spell('bowl','-ak')
    point('bowl','center','lpile')
    point('bowl','center','bowl',hold=True)
    scene('lounge','zz')
    point('easel','projection')
    scene('greenhouse','zz')
    point('duck','shadow')
    press('[data-k=marks]')
    assert q.evaluate('({get,U})=>!U.sign(get("duck"))')
    point('can','sign')
    press('[data-k=marks]')
    # 既知の袋をあえて大カブの完全な背後に置き、対象一覧から救う。
    q.evaluate("""({get,at,frame,O,U})=>{
        const b=O.pos(get('bigkabu'));Object.assign(get('sack'),{x:b.x,y:b.y-20});
        U.clearSpell();U.closeCard();frame();
    }""")
    spell('bigkabu','gran gran gran')
    assert q.evaluate("""({get,O})=>{
      const back=get('sack'), front=get('bigkabu'), m=O.mask(back,true), f=O.mask(front,true);
      const matrix=front._inverse.multiply(back._inverse.inverse());
      return m.alpha.every((a,i)=>{
        if(!a)return true;
        const p=matrix.transformPoint({x:m.x+(i%m.w+.5)/m.scale,y:m.y+((i/m.w|0)+.5)/m.scale});
        return f.alpha[Math.floor((p.y-f.y)*f.scale)*f.w+Math.floor((p.x-f.x)*f.scale)];
      });
    }""")
    point('sack','hit','bigkabu')
    q.evaluate('({U})=>{U.clearSpell();U.closeCard()}')
    press('[data-s=pick]')
    choose('sack')
    assert picked()==['sack']
    press('[data-k=multi]')
    x,y,*_=q.evaluate("({inspect,at,shape})=>inspect(at('can',shape('can').hit))")
    p.touchscreen.tap(x,y) if touch else p.mouse.click(x,y)
    assert picked()==['sack','can'], picked()
    press('[data-drop=sack]')
    assert picked()==['can']
    print('ポインター',len(results),'件',results[:19],results[-10:],flush=True)


if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        for touch in (False,True):
            print(browser.version,'タッチ' if touch else 'マウス',flush=True)
            errors=[]
            page,probe=fresh(browser,touch,errors)
            entries=inventory(probe,touch)
            if not touch:
                print('個体',entries,flush=True)
            data=probe.evaluate(STATES,14 if touch else 6)
            print('状態',data['tested'],data['bad'],data['traces'],flush=True)
            assert not data['bad'],data['bad']
            inputs(page,probe,touch)
            assert not errors,errors
            assert page.evaluate('localStorage.getItem(HV.SAVE_KEY)===null')
            page.context.close()
        print('OK')
