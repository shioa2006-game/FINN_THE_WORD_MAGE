"""D02。大広間で全体複合魔法の状態を作り、同じ本編画面で旧版・新版の体の合成だけを交替。"""
import argparse
import os
import statistics
import subprocess
import sys
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'lab/visual-phase5-3-a2/tools'))
from room import local

ap = argparse.ArgumentParser()
ap.add_argument('--size', default='1366x768')
ap.add_argument('--chapter', type=int, choices=[1,2], default=2)
ap.add_argument('--frames', type=int, default=12)
ap.add_argument('--gpu', action='store_true', help='GPUを明示的に切らずブラウザの既定値で試す')
ap.add_argument('--fly', action='store_true', help='続く一語の発射も等速で測る')
args = ap.parse_args()
out = Path(os.environ['TMPDIR'])
a, b = map(int, args.size.split('x'))
source = subprocess.check_output(['git','show','4ab5fdf:lab/magic-polish-phase4-3/art/skin.js'],cwd=ROOT).decode()
setup = """async ch=>{
  const H=HV,C=Ch2,s=ch===2?C.carry(H.newState()):H.newState();
  H.noSave=true; H.auto=true; H.autoPick=0; H.speed=100;
  Object.assign(s,{step:ch===2?'xx':'zz',phase:ch===2?'after':'free',place:'hall',exp:1930,
    words:H.WORD_ORDER.filter(k=>ch===2||k!=='mira')});
  Object.assign(s.f,{sel:1,in_xx:1,in_zz:1,cleared:1,day:12});
  await H.begin(s);
  const G=H.stage,W=H.world;
  H.speed=1; H.auto=false; G.stop=1; G.t=4; H.fx.clear(); G.draw(0);
  const sp={who:{sel:[]},fx:['tera','tor','non','ig']};
  if(ch===2)C.cast(H,H.winter.world(),sp);
  else for(const tok of H.lang.read(sp.fx).list)for(const e of H.laws.targets(W.ents,sp.who))H.laws.apply(e,tok,{});
  MagicArt.reset(); G.t=7;
  for(let i=0;i<5;i++)G.step(1/60);
  const start=MagicArt.stats.skin;
  G.draw(0);
  return {actors:W.ents.length,skin:MagicArt.stats.skin-start};
}"""
compare = """() => {
  const G=HV.stage,c=document.querySelector('#view'),g=c.getContext('2d');
  G.draw(0);
  const pixels=()=>g.getImageData(0,0,c.width,c.height).data;
  if(!window.previous){window.previous=pixels();return;}
  const now=pixels(); let changes=0, max=0;
  for(let i=0;i<now.length;i++)if(now[i]!==previous[i]){
    changes++;max=Math.max(max,Math.abs(now[i]-previous[i]));
  }
  return {changes,max};
}"""
measure = """async n=>{
  const G=HV.stage;
  G.stop=1; G.t=10; MagicArt.reset();
  // 形の採寸と版の再利用が安定してから画面更新間隔を測る。
  for(let i=0;i<5;i++)G.step(1/60);
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  await frame();
  const t=performance.now(), start=MagicArt.stats.skin;
  for(let i=0;i<n;i++){G.step(1/60);await frame();}
  return [(performance.now()-t)/n,(MagicArt.stats.skin-start)/n];
}"""
fly = """async ()=>{
  const H=HV,G=H.stage;
  H.fx.clear(); MagicArt.reset(); G.t=15;
  for(let i=0;i<5;i++)G.step(1/60);
  G.stop=0; const t=performance.now();
  await H.play.fly('lumi',H.world.ents.filter(e=>!e.gone),false);
  G.stop=1;
  return Math.round(performance.now()-t);
}"""

with local() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=[] if args.gpu else ['--disable-gpu'])
    p=browser.new_page(viewport={'width':a,'height':b},has_touch=a<=1180)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(urljoin(url,'../../'))
    print(browser.version,args.size,args.chapter,p.evaluate(setup,args.chapter),flush=True)
    p.evaluate('() => {window.versions = {after:MagicArt.skin}}')
    p.add_script_tag(content=source)
    p.evaluate('() => {versions.before=MagicArt.skin}')
    order=['before','after']
    for key in order:
        p.evaluate('key=>{MagicArt.skin=versions[key]}',key)
        diff=p.evaluate(compare)
        if diff:
            print('比較したRGBA成分の差',diff,flush=True)
        p.screenshot(path=out/f'perf-{args.chapter}-{args.size}-{key}.jpg',quality=87)
    results={key:[] for key in order}
    for key in order+order[::-1]:
        p.evaluate('key=>{MagicArt.skin=versions[key]}',key)
        ms,count=p.evaluate(measure,args.frames)
        assert count>1
        results[key].append(ms)
        print(key,round(ms,1),'ms/frame',count,'枚',flush=True)
    for key in order:
        ms=statistics.mean(results[key])
        print(key,round(ms,1),'ms/frame',round(1000/ms,2),'fps',flush=True)
        if args.fly:
            p.evaluate('key=>{MagicArt.skin=versions[key]}',key)
            print(key,'ルミ',p.evaluate(fly),'ms',flush=True)
    assert not errors,errors
    browser.close()
