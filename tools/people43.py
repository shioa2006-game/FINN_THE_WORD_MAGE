"""Phase 4.3-A 付随検査。python -B tools/people43.py [--save]
動きの変化を tmp/people43 に出力。--save で比較図を資料にも保存する。
"""
import base64
from io import BytesIO
import re
import subprocess
import sys
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from objects41 import ROOT, fresh

OUT = ROOT / 'tmp' / 'people43'
DOC = ROOT / 'docs' / 'phase4-3' / 'astra' / 'images'
BASE = '4d85232'

# 進行を操作せず、舞台の人物原画に本編の入力を与える。左右の反転は舞台と同じ順。
SHEET = r"""async ({mode,before})=>{
 const actors=mode==='walk'?
    [['yorn','ヨルン','踏み込む','wow'],['axel','アクセル','駆け寄る','shy']]:
    [['pupilA','リヴ','振り向く','happy'],['pupilB','オーケ','あくび','sleepy'],
     ['pupilC','シグネ','手を振る','smile'],['inga','インガ','風車を指す','sad'],
     ['inga','インガ','池を指す','happy'],
     ['hanne','ハンネ','生地を確かめる','worry'],['lamper','オーレ','灯し棒を掲げる','happy'],
     ['petter','ペッテル','凧を指す','laugh'],['odile','オーディル','裾を払う','wow'],
     ['morten','モルテン','腕で釣り合う','wow']];
 const walk=mode==='walk',w=244,h=walk?302:226,margin=172;
 const sheet=HV.pen.canvas(margin+w*7,94+h*actors.length),g=sheet.getContext('2d');
 const words=(s,x,y,k,ink,align='left')=>{
   g.font='bold '+k+'px "Yu Gothic UI",sans-serif';g.textAlign=align;g.fillStyle=ink;g.fillText(s,x,y);
 };
 g.fillStyle='#172742';g.fillRect(0,0,sheet.width,sheet.height);
 words(walk?'村と中庭　｜　移動の始まりから停止まで':'七人の身振りと先生たちの浮遊　｜　顔、手、持ち物の連動',18,34,24,'#fff1ce');
 words('4.3–A',sheet.width-20,34,22,'#fad793','right');
 const labels=walk?['旧　50%','0%','22%','38%','50%','77%','100%']:
   ['旧　0.60秒','0.00秒','0.22秒','0.60秒','1.12秒','1.60秒','浮遊中'];
 labels.forEach((s,j)=>words(s,margin+w*(j+.5),75,19,j?'#e4f6f5':'#ffce99','center'));
 const olds=[];
 for(const [i,[kind,name,caption,mood]] of actors.entries()){
   const y=94+i*h;
   const lift=kind==='morten'||kind==='odile';
   words(name,16,y+h*.45,23,'#ffe9c7');words(caption,16,y+h*.45+32,17,'#97e0d8');
   const frames=!before?[walk?.5:.60]:walk?[0,.22,.38,.50,.77,1]:[0,.22,.6,1.12,1.6,2.03];
   for(const [j,time] of frames.entries()){
     const col=before?j+1:0,cv=HV.pen.canvas(w,h),c=cv.getContext('2d');
     const ground=h-18;
     const bg=c.createLinearGradient(0,0,0,h);
     bg.addColorStop(0,col?'#e6ecec':'#f1e4d8');bg.addColorStop(1,col?'#fdfaf1':'#fff5e9');
     c.fillStyle=bg;c.fillRect(0,0,w-2,h-2);
     c.fillStyle='#b29b896e';c.fillRect(0,ground,w-2,1);
     const e={kind,id:kind,seed:i+1,d:{},s:{},mood,flip:kind==='axel',talk:!walk&&!lift&&j!==5};
     const [_,height]=HV.castArt.dim(e);
     c.translate(w/2,ground);const k=(h-35)/height;c.scale(e.flip?-k:k,k);
     HV.ui.history.push([name,caption,kind]);
     if(lift||!walk&&j===5){e.s.up=1;e.mood='wow';}
     c.save();c.translate(0,1100);HV.castArt.draw(c,e,10);c.restore();
     if(walk){
       e._walk=1;e._tw={...(kind==='axel'?{x0:1500,x1:720,y0:570,y1:610}:{x0:850,x1:800,y0:580,y1:585}),a:time,d:1};
     }
     HV.castArt.draw(c,e,10+time*(kind==='axel'?.9:kind==='yorn'?.26:1));
     if(!before)olds.push(cv.toDataURL());
     else g.drawImage(cv,margin+w*col,y);
   }
   if(before){
     const img=new Image();img.src=before[i];await img.decode();g.drawImage(img,margin,y);
   }
 }
 return before?sheet.toDataURL('image/webp',.91).split(',')[1]:olds;
}"""

# 舞台を動かしながら実際の歩行入力、接地を記録。1/120刻みで別途、反転時の接地と握りを数値検査。
CHECK = r"""async ({H,W,G,scene,get})=>{
 const log={},draw=Motion.draw;
 const raw=HV.pen.canvas(380,380).getContext('2d');
 const check=(ok,msg)=>{if(!ok)throw Error(msg);};
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 for(const id of ['yorn','axel']){
   const old=id==='yorn';
   const [x0,y0,x1,y1,ms]=old?[850,580,800,585,260]:[1500,570,720,610,900];
   scene(old?'village':'court',old?'v1':'p1');
   const e=get(id)||W.add(H.thing(id,id,x0,y0,{temp:1}));
   e.flip=!old;e.x=x0;e.y=y0;
   const actions=[],floor={};
   let floorSlip=0,samples=0;
   Motion.draw=(c,key,x,y,h,v)=>{
     const m=draw(c,key,x,y,h,v);
     if(key===id&&v.walk){
       actions.push(v.action);
       for(const s of ['footL','footR']){
         const p=m.pts[s];
         const mark={x:e.x+(e.flip?-1:1)*e._k*p.x,y:e.y+e._k*p.y};
         if(p.planted&&floor[s]){floorSlip=Math.max(floorSlip,dist(mark,floor[s]));samples++;}
         floor[s]=p.planted?mark:null;
       }
     }
     return m;
   };
   const done=G.move(e,x1,y1,ms,0,1);
   for(let j=0;j<85&&e._tw;j++){G.step(1/60);if(j%3===0)await new Promise(requestAnimationFrame);}
   await done;Motion.draw=draw;
   check(actions.length>2&&actions.every(x=>x==='walk')&&!e._walk&&e.x===x1,id+' / 本編の移動');
   const h=HV.castArt.dim(e)[1];
   let slip=0,air=0,held=0,reach=0,shaft=0;
   for(const mirrored of [true,false]){
     const prev={};let stick;
     for(let i=0;i<=120;i++){
       const u=i/120,a=H.ease(u),x=x0+(x1-x0)*a,y=y0+(y1-y0)*a;
       const m=draw(raw,id,0,0,h,{raw:true,t:u*6,action:'walk',walk:{x0,x1,y0,y1,a:u,d:1},mirrored});
       const pts=m.pts;
       for(const p of Object.values(pts))check(Number.isFinite(p.x+p.y),id+' / 支点');
       for(const key of ['footL','footR']){
         const pt=pts[key],at={x:x+pt.x*(mirrored?-1:1),y:y+pt.y};
         if(pt.planted&&prev[key]){slip=Math.max(slip,dist(at,prev[key]));held++;}
         prev[key]=pt.planted?at:null;
         air=Math.max(air,-pt.y);
         if(i===0||i===120)check(pt.planted,id+' / 両足');
       }
       if(!old){
         shaft=Math.max(shaft,Math.abs(dist(pts.grip,pts.tip)-153*h/1000));
         const len=dist(pts.wrist,pts.tip);
         stick??=len;reach=Math.max(reach,Math.abs(len-stick));
       }
     }
   }
   log[id]={frames:actions.length,slip,held,air,reach,shaft,floorSlip,samples};
   check(slip<.02&&held>42&&air>10&&reach<1&&shaft<.001&&floorSlip<.15&&samples>2,JSON.stringify(log[id]));
 }
 const ids=['pupilA','pupilB','pupilC','inga','hanne','lamper','petter'];
 for(const id of ids){
   let range=0,gap=0,frames=0;
   for(const flip of [false,true]){
     let start,len;
     for(let i=0;i<=60;i++){
       const o={speaking:i/30,float:0,clock:i/30,land:0,mood:'happy',level:2,words:id==='petter'?'凧':'風車'};
       if(i>48)o.float=(i-48)/12;
       raw.save();raw.translate(190,280);raw.scale(flip?-1:1,1);
       const q=Folio.actor(raw,id,0,0,200,{acting:o});
       raw.restore();
       start??=q;
       for(const p of Object.values(q))check(Number.isFinite(p.x+p.y),id+' / 支点');
       range=Math.max(range,...['hand','grip','eyes'].map(k=>dist(q[k],start[k])));
       if(q.wrist&&q.tip){len??=dist(q.wrist,q.tip);gap=Math.max(gap,Math.abs(dist(q.wrist,q.tip)-len));}
       frames++;
     }
   }
   check(range>8&&gap<.001,id+' / 可動幅 '+range+' / 道具の長さ '+gap);
   log[id]={frames,range,gap};
 }
 function indicate(id,words){
   const acting={words,level:2,speaking:.6,float:0,clock:1,mood:'sad'};
   return Folio.actor(raw,id,0,0,200,{acting});
 }
 const mill=indicate('inga','風車'),pond=indicate('inga','池'),neutral=indicate('inga','ありがとう');
 check(mill.hand.x>neutral.hand.x+20&&mill.hand.y<neutral.hand.y-25,'風車の方角');
 check(pond.grip.x<neutral.grip.x-20&&pond.grip.y>mill.hand.y,'池の方角');
 check(indicate('petter','凧').grip.y<indicate('petter','明るい').grip.y-30,'町の凧');
 return log;
}"""


def baseline(browser):
    html = subprocess.check_output(['git', 'show', BASE + ':index.html'], cwd=ROOT).decode()
    files = [s for s in re.findall(r'<script(?: defer)? src="([^"?]+)', html)
             if s.startswith(('lab/character-', 'lab/creature-')) or
             s in ('js/core.js', 'js/pen.js', 'js/lexicon.js', 'js/cast.js')]
    data = subprocess.check_output(['git', 'archive', '--format=zip', BASE, *files], cwd=ROOT)
    page = browser.new_page()
    with ZipFile(BytesIO(data)) as archive:
        for path in files:
            page.add_script_tag(content=archive.read(path).decode())
    page.evaluate("()=>{HV.ui={history:[]};HV.stage={quality:1,t:0};}")
    return page


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        old = baseline(browser)
        prev = {mode: old.evaluate(SHEET, dict(mode=mode, before=None)) for mode in ['walk', 'gesture']}
        old.context.close()
        page, fixture = fresh(browser, False, errors)
        for mode, images in prev.items():
            data = base64.b64decode(page.evaluate(SHEET, dict(mode=mode, before=images)))
            name = 'people-' + mode + '.webp'
            (OUT / name).write_bytes(data)
            if '--save' in sys.argv:
                DOC.mkdir(parents=True, exist_ok=True)
                (DOC / name).write_bytes(data)
        print(browser.version, fixture.evaluate(CHECK))
        assert not errors, errors


if __name__ == '__main__':
    main()
