"""本編と同じ順に原画と動作を読み、独立した Edge で第一章の全配役を検査する。"""
import base64
import json
import sys
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "tmp" / "cast4"

CHECK = """
() => {
  const actors = 'fin lotta nils axel pupilA pupilB pupilC odile morten brun hegel mogo yorn tilda inga uncle hanne lamper petter borg'.split(' ');
  const beasts = 'mokujin hokori shimi usagi kaeru kabu dake hino mogu shika yoroi kage cow sheep cat owl birds jarfrog lion portrait chainbook scarecrow door libra'.split(' ');
  const art=HV.castArt, ids=[...actors,...beasts], errors=[], report={};
  const pics={};
  for (const name of ['all','talk','move','faces']){
    const c=document.createElement('canvas');
    c.width=name==='faces'?1000:2000; c.height=name==='faces'?1200:1300;
    const g=pics[name]=c.getContext('2d');
    g.fillStyle='#b9bfca';g.fillRect(0,0,c.width,c.height);
  }
  const view=document.createElement('canvas');view.width=view.height=820;
  const c=view.getContext('2d',{willReadFrequently:true});
  const assert=(v,msg)=>{if(!v)throw Error(msg);};
  for(const name of ['scale','rotate','transform','translate','moveTo','lineTo','ellipse','arc','bezierCurveTo','quadraticCurveTo']){
    const raw=c[name];
    c[name]=function(...args){assert(!args.some(n=>!isFinite(n)),name+' / '+args);return raw.apply(c,args);};
  }
  HV.ui={history:[]};
  HV.stage={t:0};
  for(const [i,kind] of ids.entries()){
    const e={kind,s:{},d:{},no:i+1,lost:[]};
    if (['hino','odile'].includes(kind))e.s.fire=1;
    if (['lion','mogu'].includes(kind))e.s.stone=1;
    if (['cat','owl','chainbook','door','jarfrog','lion'].includes(kind))e.s.sleep=1;
    if (kind==='dake')e.s.light=1;
    if (kind==='scarecrow')e.s.life=1;
    try{
      assert(art.has(e),'未登録');
      const [w,h]=art.dim(e);
      assert(w>0&&h>0,'寸法');
      const zoom=Math.min(184/w,212/h);
      const line={odile:'一、二、三',axel:'前髪',nils:'辞典',mogo:'芽',yorn:'ひらひら',tilda:'牛',morten:'もぐもぐ',hegel:'静か',brun:'かまえ'}[kind]||'フィン、ありがとう！';
      HV.ui.history.push(['',line]);
      const frames=[
        ['all',0,{}],['',.1,{talk:1,mood:'happy'}],['talk',1.13,{}],
        ['',3,{act:1,talk:0,mood:'brave'}],['move',3.31,{cast:1,_cast:1}],
        ['',3.6,{_sh:8,act:0,cast:0}],['',3.92,{}],['',4.5,{_walk:1}],
        ['',5,{_walk:0,s:{up:1}}],['',5.8,{s:{sleep:1}}],
        ['',6,{s:{ice:1}}],['',7,{s:{wet:1},mood:'cry'}],
        ['',8,{s:{},mood:'pout',talk:true,noBun:true}],['',9,{s:{},talk:false,calmed:true}]
      ];
      for (const [name,t,patch] of frames) {
        Object.assign(e,patch);
        const prev=JSON.stringify(e);
        c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,820,820);c.translate(410,530);
        const tip=art.draw(c,e,t);
        assert(JSON.stringify(e)===prev,'状態汚染');
        assert(!tip||isFinite(tip.x)&&isFinite(tip.y),'発射点');
        assert(c.getTransform().e===410&&c.getTransform().f===530,'変換の漏れ');
        if(kind==='fin'&&name==='move')assert(tip&&tip.x>0&&tip.y<0,'杖 '+JSON.stringify(tip));
        if (name) {
          const p=c.getImageData(0,0,820,820).data;
          let n=0; for(let j=3;j<p.length;j+=4)if(p[j]>30)n++;
          assert(n>100,'未描画');
          const g=pics[name],x=i<20?i%10*200+100:(i-20)%8*250+125;
          const y=(i<20?Math.floor(i/10):2+Math.floor((i-20)/8))*260+225;
          g.save();g.translate(x,y);g.fillStyle='#343959';g.fillRect(-60,0,120,1);
          g.textAlign='center';g.font='16px serif';g.fillText(kind,0,23);
          g.scale(zoom,zoom);art.draw(g,e,t);g.restore();
          report[kind]=[Math.round(w),Math.round(h),tip&&Math.round(tip.x),tip&&Math.round(tip.y)];
        }
      }
      if(i<actors.length){
        const g=pics.faces;
        g.save();g.translate(i%5*200+100,Math.floor(i/5)*200+100);g.scale(2,2);
        g.beginPath();g.arc(0,0,49,0,Math.PI*2);g.clip();
        assert(art.portrait(g,kind,'smile',.1,true),'話者');g.restore();
      }
    } catch(err){errors.push([kind,String(err.stack)]);}
  }
  const statue={kind:'stonecat',s:{stone:1},d:{tags:'tera'}};
  assert(art.has(statue),'石像');art.draw(c,statue,2);
  for(const [j,k] of ['cow','lion','door','chainbook','shika','yoroi','libra','libra','libra'].entries()){
    const g=pics.faces;
    g.save();g.translate(j%5*200+100,Math.floor(j/5)*200+900);g.scale(2,2);
    g.beginPath();g.arc(0,0,49,0,Math.PI*2);g.clip();
    assert(art.portrait(g,k,j===8?'calm':j===7?'sad':'mad',.1,true),'話者 '+k);g.restore();
  }
  const sample=(name,W,H)=>{
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    const g=pics[name]=canvas.getContext('2d');g.fillStyle='#bcc9db';g.fillRect(0,0,W,H);return g;
  };
  const face=sample('emotion',1200,1080);
  for(const [j,mood] of ['normal','cry','shy','smug','pain','sleepy','pout','laugh','sad','wow'].entries()){
    for(const [i,k] of ['fin','lotta','nils','yorn','tilda','morten','pupilA','pupilB','hanne','lamper'].entries()){
      face.save();face.translate(i*120+60,j*108+54);
      face.beginPath();face.arc(0,0,52,0,Math.PI*2);face.clip();
      art.portrait(face,k,mood,10.32,false);face.restore();
    }
  }
  // 杖の有無や顔の表情に頼らず、同じ姿勢の胸元で私服と制服を区別する。
  const torso=robe=>{
    const g=HV.pen.canvas(160,300).getContext('2d',{willReadFrequently:true});
    g.translate(80,280);
    art.draw(g,{kind:'fin',staff:'none',robe,s:{}},2.25);
    return g.getImageData(52,98,56,58).data;
  };
  const uniform=torso('cape'), village=torso('none'), back=torso('cape');
  const difference=other=>uniform.reduce((sum,v,i)=>sum+Math.abs(v-other[i]),0)/uniform.length;
  assert(difference(village)>10 && difference(back)<1,'村の普段着と学院の制服の切り替え');
  const gear=sample('gear',1470,694);
  for(const [i,staff] of ['none','plain','oak','fire','wind','bolt','shade'].entries()){
    const e={kind:'fin',s:{},staff,robe:['none','cape','tabi','moss','seven'][i%5]};
    for (const j of [0,1]) {
      gear.save();gear.translate(i*210+85,j*347+314);gear.scale(1.08,1.08);
      e.cast=e._cast=j;
      const p=art.draw(gear,e,j+1);
      assert(p&&Number.isFinite(p.x+p.y),'接点 '+staff);
      gear.strokeStyle='red';gear.beginPath();gear.arc(p.x,p.y,5,0,2*Math.PI);gear.stroke();gear.restore();
    }
  }
  const packed=sample('trunk',1600,960);
  const ents=[{kind:'fin',x:431},{kind:'lotta',x:577},{kind:'trunk',x:760},{kind:'nils',x:1030}];
  HV.world={place:'court',get:id=>ents.find(q=>q.kind===id)};
  HV.stage.scaleOf=e=>e._k;
  HV.stage.box=e=>({x:e.x,y:e.y,w:e.kind==='trunk'?149:120,h:e.kind==='trunk'?92:art.dim(e)[1]});
  for(const j of [0,1]){
    packed.save();packed.translate(0,480*j);
    for (const e of ents) e.s={up:['lotta','trunk'].includes(e.kind)?2-j:0};
    for(const e of ents){
      if(j&&e.kind==='nils')e.x=850;
      e.y=452-e.s.up*73;e._k=1;
      packed.save();packed.translate(e.x,e.y);
      if(e.kind==='trunk'){
        e._k=1.56;e.size=e.size0=1;
        packed.scale(e._k,e._k);HV.objects.draw(packed,e,2+j);
        const a=HV.objects.anchors(e);
        for(const p of [a.rope,a.grip]){
          const q=HV.objects.point(e,p);
          assert(q.x===e.x+p[0]*e._k&&q.y===e.y+p[1]*e._k,'ひもの留め具');
        }
      }
      else art.draw(packed,e,2+j);
      packed.restore();
    }
    art.links(packed);packed.restore();
  }
  const chars=sample('libra',1660,1380);
  HV.world.place='ruin2';
  for(const [i,mode] of ['mad','eat','sleep','sad','calm','release'].entries()){
    const e={kind:'libra',s:mode==='sleep'?{sleep:1}:{},mood:mode,act:mode==='eat'||mode==='release',calmed:i>=3};
    chars.save();chars.translate(415+i%2*830,435+Math.floor(i/2)*460);
    art.draw(c,e,2);art.draw(chars,e,2.25);chars.restore();
  }
  const perf={};
  for(const [name,scene] of [
    ['class',['fin','lotta','nils','morten']],
    ['town',['fin','lotta','nils','borg','uncle','hanne','lamper','petter','cat']],
    ['duel',['fin','lotta','nils','libra']]
  ]){
    const v=document.createElement('canvas');v.width=1600;v.height=720;
    const g=v.getContext('2d');
    const party=scene.map((kind,i)=>({kind,s:{},d:{},no:i+1}));
    const times=[];
    for(let i=0;i<38;i++){
      const t=performance.now();
      g.clearRect(0,0,1600,720);
      for (const e of party) {
        g.setTransform(1,0,0,1,150+e.no*130,550);
        art.draw(g,e,3+i/60);
      }
      g.resetTransform();
      if(i>=8)times.push(performance.now()-t);
    }
    times.sort((a,b)=>a-b);perf[name]=[times[15].toFixed(2),times[28].toFixed(2)];
  }
  const figures={};
  for(const name of ['all','emotion']) figures[name]=pics[name].canvas.toDataURL('image/webp',.88).split(',')[1];
  return {errors,perf,report,figures,images:Object.fromEntries(Object.entries(pics).map(([name,g])=>[name,g.canvas.toDataURL('image/jpeg',.94).split(',')[1]]))};
}
"""

def scenes(browser,ids):
    """通し検査が作った検証用の記録を複製して再開。絵の確認であり通常の通し進行には計上しない。"""
    for step in ids:
        page = browser.new_page(viewport={"width":1366,"height":768})
        errors=[]
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto((ROOT/'index.html').as_uri())
        page.add_script_tag(path=ROOT/'tools/bot.js')
        save=json.loads((OUT.parent/'beyond9_ck'/f'main_{step}.json').read_text(encoding='utf8'))
        page.evaluate("s=>{HV.speed=12;HV.auto=1;HV.begin(s)}",save)
        page.wait_for_function("s=>HV.world.place===s&&!HV.busy()",arg=save['place'])
        page.evaluate("async()=>{await BOT.idle();const q=HV.story.cur();if(q.at!==HV.world.place&&q.at)await BOT.go(q.at);await BOT.idle();HV.auto=0;HV.speed=1}")
        page.wait_for_timeout(430)
        def snap(tag):
            page.screenshot(path=OUT/f'scene-{tag}.jpg',type='jpeg',quality=91)
        snap(step)
        if step in ('a1','v2'):
            page.evaluate("""id=>{
              HV.ui.clearSpell();HV.onStage(HV.world.get(id));HV.ui.closeCard();
              document.querySelector('.tile[data-w=ruf]').click();
              document.querySelector('.cast').click()
            }""",'trunk' if step=='a1' else 'barrels')
            for i in range(6 if step=='v2' else 4):
                page.wait_for_function("()=>!!HV.ui._next",timeout=6000)
                page.wait_for_timeout(936)
                snap(step+str(i))
                page.evaluate("()=>{const f=HV.ui._next;f();if(HV.ui._next===f)f()}")
        print(step,page.evaluate("()=>HV.world.place"),errors)
        page.close()
        assert not errors

def main():
    OUT.mkdir(exist_ok=True, parents=True)
    sources = re.findall(r'<script(?: defer)? src="([^"?]+)(?:\?[^"]*)?"', (ROOT / 'index.html').read_text(encoding='utf8'))
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge",headless=True)
        if len(sys.argv)>1 and sys.argv[1]!='--figures':
            scenes(browser,sys.argv[1:])
            browser.close()
            return
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        for path in sources[:sources.index('js/objects.js')+1]:
            if path.startswith(('lab/background','js/scenes/')):
                continue
            page.add_script_tag(path=ROOT / path)
        if errors:
            raise RuntimeError(errors)
        result = page.evaluate(CHECK)
        for name, data in result["images"].items():
            (OUT / (name+'.jpg')).write_bytes(base64.b64decode(data))
        print(browser.version, len(result["report"]), 'actors', result["perf"], result["report"]['fin'])
        for kind, msg in result["errors"][:5]:
            print(kind, msg)
        assert not errors and not result["errors"]
        if '--figures' in sys.argv:
            figures=ROOT/'docs/phase4/cast'
            figures.mkdir(exist_ok=True,parents=True)
            for name,data in result["figures"].items():
                (figures/(name+'.webp')).write_bytes(base64.b64decode(data))
        browser.close()


if __name__ == "__main__":
    main()
