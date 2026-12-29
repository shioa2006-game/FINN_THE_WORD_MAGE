"""本編から Phase 4.2 の描画、魔法、選択、絵地図、戦闘を確認する。
python -B tools/visual42.py
"""
from playwright.sync_api import sync_playwright
from objects41 import fresh


# 研究室の切り替えは使わず、専用ページで本編から各描画関数に届く引数だけを記録する。
CHECK = r"""({H,G,A,get,scene,apply,frame})=>{
  const V=A.vivid, kinds=new Set(), blocks=[], paints=[], valleys=[];
  const trace=(obj,key,log)=>{
    const f=obj[key];
    obj[key]=Object.assign(function(...args){ log(...args); return f.apply(this,args); },f);
  };
  trace(V,'shift',(_,e)=>kinds.add(e.kind));
  trace(V,'block4',(_,e)=>blocks.push(e.id));
  trace(V.gorge,'live',(_,o)=>valleys.push(o.bridge?.id));
  trace(A,'paint',(_,k,seed,o)=>{if(k==='fountain')paints.push(o.state)});
  const expect=(ok,detail)=>{if(!ok)throw Error(JSON.stringify(detail))};
  const check=(id,word)=>{
    paints.length=0; blocks.length=0; valleys.length=0;
    if(word)apply(id,word);
    frame();
  };
  H.opts.calm=0;
  for(const room of ['village','hall','town','hill','lounge','ruin2','court'])scene(room,'zz');
  check('fountain','ak');
  expect(paints.length===2 && paints[0].includes('pale') && paints[1].includes('run'),paints);
  frame(16); check();
  expect(paints.length===1 && paints[0].includes('run'),paints);
  H.opts.calm=1;
  check('fountain','-ig');
  expect(paints.length===1 && paints[0].includes('ice') && !blocks.length,{paints,blocks});
  apply('fin','ak -ig'); check('lion','ak -ig');
  expect(blocks.sort().join()==='fin,lion',blocks);
  apply('fin','ig'); check('lion','ig');
  expect(!blocks.length,blocks);

  scene('gorge','zz');
  expect(V.kinds.length===11 && V.kinds.every(k=>kinds.has(k)),[...kinds]);
  // 実際の画布上で、崩れた橋の中央に石橋が現れ、下の水面が引き続き選べること。
  const c=H.$('#view').getContext('2d');
  const pixels=(x,y)=>{
    const p=G.screen(x,y);
    return c.getImageData(Math.round(p.x)-16,Math.round(p.y)-8,32,16).data;
  };
  const changed=(a,b)=>a.filter((v,i)=>Math.abs(v-b[i])>30).length;
  const hit=(x,y,id)=>expect(G.pick(x,y,0)?.id===id,[x,y,id,G.hitList(x,y,0).map(e=>e.id)]);
  const water=pixels(905,465);
  hit(905,465,'river');
  check('bridge','gran');
  expect(valleys.join()==='bridge' && changed(water,pixels(905,465))>250,valleys);
  hit(905,465,'bridge'); hit(905,620,'river');
  check('bridge','nil'); hit(905,465,'river');
  apply('bridge','-nil -gran'); check('bridge','sil'); hit(905,510,'bridge');
  const below=pixels(905,620);
  apply('bridge','ak -ig'); check('river','-ig');
  expect(get('river').s.ice && get('bridge').s.ice && !blocks.length &&
    changed(below,pixels(905,620))>250,['谷の凍結',blocks]);
  expect(V.gorge.stats().bytes>0,V.gorge.stats());
  return [...kinds];
}"""


def check(browser):
    errors = []
    p, q = fresh(browser, False, errors)
    print('描画・凍結・谷の選択', q.evaluate(CHECK), flush=True)

    # 絵地図で現在地と復元後の羽根を確認。静止設定では羽根を回さない。
    q.evaluate("({scene,H})=>{scene('hill','zz');H.S.seen={hill:1};H.opts.low=0}")
    assert p.evaluate("ObjectArt.vivid.gorge.stats().bytes===0")
    for restored, calm in ((False, False), (True, False), (True, True)):
        p.evaluate("""([restored,calm])=>{
          HV.S.white=restored?{windmill:'vel'}:{};
          HV.opts.calm=calm; HV.book.map();
        }""", [restored, calm])
        assert p.locator('.map-base').is_visible()
        badge = p.locator('#map-hill.here .white').text_content()
        assert badge == ('白2' if restored else '白3'), badge
        assert p.locator('.map-sails.turns').count() == int(restored and not calm)
        p.locator('#over .x').click()

    q.evaluate("""({scene,H,G})=>{
      scene('gorge','zz'); H.speed=20; H.auto=1; G.stop=false;
      H.fight.start({foes:['hino','mogu','hino'],...H.story.fightCfg('hino')});
    }""")
    p.wait_for_function("()=>!!HV.bt && !!HV.world.get('env1')?._inverse")
    battle = q.evaluate("""({G,H,W,O,get,apply,frame})=>{
      G.stop=true; const e=get('env1');
      apply(e.id,'-ig'); frame();
      const {cx,cy}=O.impact(e);
      return [W.fighting,e.kind,O.info(e).o.state,G.pick(cx,cy,0)?.id,H.lands.target(905,465)];
    }""")
    assert battle == [1, 'puddle', 'ice', 'env1', None], battle
    assert p.evaluate("ObjectArt.vivid.gorge.stats().bytes===0")
    assert not errors, errors
    assert p.evaluate('localStorage.getItem(HV.SAVE_KEY)===null')
    p.context.close()
    print('Edge', browser.version, '絵地図と谷の戦闘 OK')


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        check(browser)
