/* 2.7 の家族と学院職員の原画を関節ごとに分ける。身体の接地点が y=1004。
 * 変形は部品の組み立て時に行い、顔の輪郭と衣服の柄は静止時の設計を守る。 */
window.FamilyAct=((U,P)=>{
  'use strict';
  const {clamp,smooth,wave}=U;
  const {sin,cos,PI}=Math;
  function pivot(c,x,y,a,fn){
    c.save();c.translate(x,y);c.rotate(a);c.translate(-x,-y);fn();c.restore();
  }
  function tag(pin,s,key,x,y,land){
    pin(key+(s===1?'2':''),x,y,land);
    if(key==='palm')pin(s===1?'hand':'grip',x,y);
    if(key==='palm')pin(s===1?'handR':'handL',x,y);
    else if(['knee','foot'].includes(key))pin(key+(s===1?'R':'L'),x,y,land);
  }
  function clock(o){
    const {u,state,amp,level}=o, k=(o.strength??1)*(level===1?.6:1);
    const act=(id,a=.035,b=.21,d=.71,e=.965)=>o.action===id?k*wave(u,a,b,d,e):0;
    const hit=(id,a,b)=>o.action===id?k*wave(u,a,(a+b)/2,(a+b)/2,b):0;
    const rx=id=>state===id?o.amount:0;
    const energy=(o.power??1)*(level===3?1.12:1);
    const breath=o.breath*amp*energy, phase=o.beat+o.phase;
    return {act,hit,rx,k,breath,phase,energy};
  }
  // 瞼・眉・口角・口幅・母音の大きさを別々に補間する。語尾が止まっても表情を保つ。
  const faces={
    normal:[1,0,0,0,1,0],calm:[.67,-1,-.065,1.5,.91,0],
    smile:[.81,-2,-.05,7,1.11,.05],happy:[.4,-4,-.1,8,1.15,.62],laugh:[0,-6,-.13,9,1.28,.95],
    sad:[.74,2,.29,-5,.85,.03],cry:[0,2,.29,-5,.85,.67],pain:[.1,4,-.23,-1,1.22,.41],
    worry:[1.07,-1,.25,-3,.91,.18],think:[.69,2,-.05,-2,.72,0],brave:[.84,3,-.21,0,1.13,.13],
    angry:[.8,3,-.3,-3,1.22,.7],wow:[1.25,-7,.02,0,.54,1],relief:[.18,-1,.17,4,1,.19],
    shy:[.66,-3,.19,4,.78,.11],pout:[.82,2,-.12,-3,.6,.15],smug:[.75,-3,.1,6,1.06,0],
    sleepy:[.15,3,.08,-1,.83,.08],tired:[.56,4,.1,-1,.92,.03]
  };
  function face(o,mood,n){
    const chosen=o.manual?o.mood:mood,a=o.manual?(o.strength??1):clamp(n),x=faces[chosen]||faces.normal;
    const [eye,brow,slant,smile,width,gap]=x.map((v,i)=>faces.normal[i]+(v-faces.normal[i])*a);
    return {eye:eye*(1-o.blink),brow,slant,smile,width,gap,mood:chosen,
      talk:(o.state==='sleep'?0:o.talk)*(o.strength??1),look:o.look,up:0};
  }
  function lips(c,f,w,h){
    const {p,e,lg}=P;
    const {smile,width,talk,gap}=f,x=w*width*(1-.08*talk),y=h*Math.max(gap*.72,talk,gap*(1-.27*talk));
    const d='M'+(-x)+' '+(-smile)+'Q0 '+(smile*.7)+' '+x+' '+(-smile);
    if(y<1.7)p(c,d,null,'#812f31',2.4);
    else {
      const lip=d+' C'+x*.6+' '+(y*1.3)+' '+(-x*.58)+' '+(y*1.3)+' '+(-x)+' '+(-smile)+'Z';
      p(c,lip,'#732034','#742f32',1.85);
      c.save();c.clip(P.path(lip));
      e(c,1,y+1,x*.86,y*.48,lg(c,0,0,0,y,'#ae443e','#ff9981'));
      if(y>h*.3&&smile>=0)e(c,0,-6,x*.92,9,'#fff7df');
      c.restore();
    }
  }
  // 四指を順に曲げる。splay は手を開く量。index は人差し指を伸ばす量。
  // 手首を原点とし、手のひらから各指の節まで一緒に回す。
  function palm(c,fingers,light=false,spread=.9){
    const {p,e,at,lg}=P, edge=light?'#783f3b':'#73372f';
    const colors=light?['#ffeada','#ffdabc','#f1ac8c']:['#ffce9f','#edab73','#d98059'];
    p(c,'M-13-9Q-10 6-19 17Q-23 38-13 43L15 41Q23 24 13 8L12-9Z',lg(c,-13,18,18,39,...colors),edge,2.1);
    for(let i=3;i>=0;i--){
      const a=fingers[i],h=[38,43,39,31][i]*a+10*(1-a);
      at(c,-13.5+i*9,34+(i===3?-2:0),1,(1.5-i)*.13*spread*a,()=>{
        const d='M-5-2 L-5 '+(h*.56)+' Q-5 '+(h+5)+' 1 '+h+' Q5 '+h+' 5 '+(h-8)+'L5-2';
        p(c,d,lg(c,-6,3,6,h,...colors),edge,1.58);
        if(a>.45){
          p(c,'M-4 '+h*.49+'q4 1 6-1',null,'#bf805f',1.2);
          e(c,-1,h-6,2.6,4,'#fff2d59c');
        }else p(c,'M-4 1Q-1-6 4-1',null,edge,1.2);
      });
    }
    at(c,-14,14,1,.73*fingers[4]-.39,()=>{
      p(c,'M-3-3Q-11 2-8 18Q-8 31-2 31Q4 32 4 22L6 7',lg(c,-7,10,3,25,...colors),edge,1.9);
      e(c,-4,23,2.8,4.4,'#fff9df90');
    });
  }
  // 舞台が進めた移動量を足跡から引く。姿勢の時刻は早送り後も経路の始点と終点で一致する。
  // ヨルンは一歩出て引き足をそろえる。アクセルは助走と制動の間だけ両足が離れる駆け足。
  function steps(o,reverse=false){
    const q=o.walk,old=o.id==='yorn',u=q?clamp(q.a/q.d):o.u;
    const scale=1000/(265*Folio.data[o.id].scale);
    const dir=(reverse?-1:1)*(o.mirrored?-1:1)*(o.face===1?-1:1);
    const dx=q?(q.x1-q.x0)*scale*dir:old?-180:2630,dy=q?(q.y1-q.y0)*scale:0;
    const facing=Math.sign(dx)||1, k=o.bodyScale||1;
    const ease=v=>v<.5?2*v*v:1-2*(1-v)*(1-v);
    const m=ease(u),intensity=wave(u,0,.18,.8,1);
    const feet={};
    const little=old&&Math.abs(dx)<310;
    const count=little?2:Math.max(2,Math.round(Math.abs(dx)/(old?365:515)));
    const phase=count*u;
    for(const s of [-1,1]){
      const first=s===facing;
      let offset,shift,air,tilt,planted;
      if(little){
        const f=clamp(phase-(first?0:1));
        offset=(smooth(f)-m)*dx*s/k;
        shift=(smooth(f)-m)*dy/k;
        air=Math.sin(PI*f)**2;
        planted=f===0||f===1;
        tilt=(first?.17:-.13)*air;
      }else{
        // 各脚がひとつおきに踏む地点。両端だけは両脚で立つ。
        const beat=first?1:0;
        const prev=2*Math.floor((phase-beat)/2)+beat;
        const a=Math.max(0,prev), b=Math.min(count,prev+2);
        const from=ease(a/count),to=ease(b/count);
        const x=(m-from)*Math.abs(dx)/k,z=(to-m)*Math.abs(dx)/k;
        const contact=Math.min(36,(x+z)*.16);
        const reach=d=>Math.min(contact,d)+101*(1-Math.exp(-Math.max(0,d-contact)/101));
        const f=clamp((phase-a)/Math.max(1,b-a));
        const stride=smooth((x-contact)/Math.max(.001,x+z-2*contact));
        const change=smooth((x-contact)/92)*smooth((z-contact)/92);
        offset=(reach(z)*stride-reach(x)*(1-stride))*s*facing;
        // 支持中は接地点を固定し、すれ違う足は奥行き方向にもずらす。
        planted=x<=contact||z<=contact;
        if(x<=contact)offset=-x*s*facing;
        else if(z<=contact)offset=z*s*facing;
        else if(offset<0)offset+=Math.max(0,-offset-contact)*.9;
        shift=(from+(to-from)*stride-m)*dy/k;
        air=change*Math.sin(PI*f);
        tilt=.22*air*Math.cos(PI*f)*s*facing;
      }
      const lift=(old?57:104)*air-shift;
      feet[s]={offset,lift,air,tilt,planted};
    }
    const swing=(feet[1].offset+feet[-1].offset)/190;
    const bounce=(old?16:25)*Math.cos(2*PI*phase)*intensity;
    return {feet,swing,bounce,intensity,facing};
  }
  return {pivot,tag,clock,face,lips,palm,steps};
})(Uniform,HV.pen);
((M,P,H)=>{
  'use strict';
  const {pivot,tag,clock,face,lips,palm}=H;
  const {sin,cos}=Math,{wave,smooth,clamp}=Uniform;
  const ink='#301a2a',raw='#703432',cream='#fff3d4',bone='#fff9e8';
  const pair=fn=>{fn(-1);fn(1);};
  function pen(c,o){
    const g=(...v)=>P.lg(c,...v),r=(x,y,n,...v)=>P.rg(c,x,y,0,n,...v);
    const p=(path,fill,edge,width=3)=>P.p(c,path,fill,edge,width);
    const l=(path,edge,width=1.6)=>P.p(c,path,null,edge,width);
    const e=(...v)=>P.e(c,...v);
    const at=(...v)=>P.at(c,...v);
    const clip=(path,fn)=>{c.save();c.clip(P.path(path));fn();c.restore();};
    const sides=(x,y,fn,scale=1)=>pair(s=>at(x*s,y,[s*scale,scale],0,()=>fn(s)));
    const gold=(y,n)=>g(0,y-n,0,y+n,'#fff3af','#eaac51','#aa5b2d','#ffce6c');
    const skin=y=>g(-17,y,-2,y+86,'#cb7052','#ffcc9e','#ffe0bd','#e68e66');
    return {c,p,l,e,g,r,at,clip,sides,gold,skin,fine:o.lod>1,gear:o.gear};
  }

  function stud(B,x,y,n,col){
    const {e,g,gold}=B;
    e(x+.8,y+2,n+1,n+1,'#2e10294f');
    e(x,y,n,n,col?g(x,y-n,x+1,y+n,...col):gold(y,n),'#502438',1.6);
    e(x-.22*n,y-.44*n,.46*n,.22*n,'#fff8c9',null,0,-.23);
  }
  function flower(B,x,y,k,col){
    const {at,p,e,g,l}=B;
    at(x,y,k,0,()=>{
      for(let j=0;j<5;j++)at(0,0,1,1.256637*j,()=>{
        p('M0 1C-14-5-12-22-2-19Q0-18 1-16Q7-23 10-14C12-8 7-3 0 1Z',g(0,-19,0,-1,...col),'#78373e',1.3);
        l('M-3-13Q-4-9-1-5','#fff1a9',1.4);
      });
      e(0,0,6,6,'#f39b35','#743437',1.6);e(-1,-2,3,2,'#fff3ac');
    });
  }
  const facePlan={
    tilda:{jaw:'M-105-25C-98 16-99 55-76 69C-55 83-23 99-6 101Q0 103 7 101C25 98 59 80 74 69C100 51 98 13 105-25C101-156-104-154-105-25Z',
      x:45,ear:99,skin:['#e08059','#ffd09c','#ffdfba','#ffebca','#ffce9e'],
      iris:['#39172a','#813227','#de7131','#ffce54','#fff6ab'],
      top:'M-24-1C-21-15-14-24 1-24Q20-24 26-7',bottom:'C25 9 15 21 1 21C-13 22-24 15-24-1Z',
      wing:'Q29-10 35-16Q34-7 28-4Q32-4 35-8Q33-1 25 1Q22-7 19-11C10-26-14-28-24 1Q-18-29 3-29Q16-29 26-13Z',
      brow:'M-20-39Q3-57 24-40Q2-50-19-35Z',u:16,v:23,blush:33},
    yorn:{jaw:'M-95-29C-94 22-97 58-58 78Q-26 93-1 93Q38 93 61 75Q95 55 95-29C103-132-94-132-95-29Z',
      x:39,ear:92,skin:['#b56045','#e59c6b','#f2ac7e','#ffcba2','#c47054'],
      iris:['#382637','#5b4340','#85735b','#c5b891','#fff0c2'],
      top:'M-18-2Q-4-19 21-4',bottom:'Q14 13-1 11Q-18 10-18-2Z',
      wing:'Q23-4 25-3L20 0Q5-14-18-2Q-6-17 21-4Z',
      brow:'M-23-19Q-29-25-21-33C-8-44 23-36 31-19L23-21L25-16Q6-27-3-21Q-15-15-23-19Z',u:10,v:11,blush:22}
  };
  function eyes(B,d,id,s){
    const {g,r,e,p,l,clip,at,fine}=B,old=id==='yorn',girl=id==='tilda',a=d.iris;
    const path=d.top+d.bottom;
    const f=B.f;
    if(f.eye<.09)l('M-19 3Q0 '+(f.smile>1.5?-10:11)+' 21 0','#471b22',old?3:4);
    else at(0,0,[1,f.eye],0,()=>{
    p(path,g(0,-20,0,17,'#b36959','#fff8ef','#fffdfb'),'#9f5043',1.15);
    clip(path,()=>{
      at(-1.1+s*f.look*(old?6.8:9),-.5-f.up*(old?3.9:8),[-s*d.u/16,d.v/23],0,()=>{
        e(0,0,16,23,g(0,-19,0,21,...a.slice(0,4)),'#461f28',1.9);
        p('M-14-11Q-9-24 4-21Q16-19 15-2Q0-10-15 1Z','#23162e80');
        e(0,8,12,11,r(0,15,15,a[3],a[2],a[1]+'00'));
        if(fine)for(let j=.13;j<3.1;j+=.31){
          const x=Math.cos(j),y=Math.sin(j);
          l('M'+x*9+' '+(y*9+3)+'L'+x*13.4+' '+(y*15+3),a[4]+'70',.77);
        }
        e(0,-2,6.9,10.3,g(0,-10,0,7,'#170f25',a[1]),a[0],1.1);
        e(1,14,8,4.7,a[4]+'c8',null,0,.19);
        e(-7,-8,4.6,5.2,'#fff');
        e(6.3,5.5,2.8,2.8,'#fff');e(-4.2,10,1.6,1.3,'#fff');
        if(fine)e(-1,-13,1.6,1.5,'#ffeec2');
      });
    });
    p('M'+(old?'21-4':'26-7')+d.wing,'#361825','#381626',1.3);
    l(d.top,'#411b28',old?1.8:2.5);
    l(old?'M-14 8Q-5 16 12 10':'M0 21Q15 22 22 11','#a45043',1.52);
    if(fine)l(old?'M-15-8Q0-22 17-11':'M-19-21Q-8-34 10-31','#a85247',1.28);
    });
    at(0,s*(old?2:1.05)+f.brow,1,s*.035+f.slant,()=>{
      p(d.brow,old?g(0,-42,0,-16,'#fffff2','#fff0d4','#b99fa4'):id==='tilda'?'#793628':'#8f4025',old?'#81514d':'#763223',1.34);
      if(old)l('M-18-27Q-12-37 4-33M10-32Q21-29 23-24',bone,2);
    });
  }
  function portrait(B,id,shade,pin){
    const {at,p,g,l,e,r,sides,clip,fine}=B,d=facePlan[id],old=id==='yorn',girl=id==='tilda';
    pin('eyes',0,0);
    sides(d.ear,2,()=>{
      p('M-8 4Q12-21 21 0C30 24 9 38-8 30Z',g(0,-6,6,33,d.skin[1],d.skin[3],d.skin[2]),raw,2.7);
      p('M3 8Q18-7 16 11Q13 25 2 24Q10 17 3 8','#c46049');
      l('M3 23Q12 23 10 14','#ffbf8a',3.5);
    });
    p(d.jaw,g(0,-94,0,96,...d.skin),raw,2.6);
    clip(d.jaw,()=>{
      p(shade,'#c8534149');
      if(old)l('M-37-50Q-12-46 30-51M-20-43Q5-40 24-43','#b9735c',1.4);
      sides(d.x,0,s=>{
        const y=d.blush;
        e(17,y,41,24,r(16,y,34,old?'#f4654784':'#ff5f53a5','#fc523100'));
        l('M10 '+(y+3)+'l3-5m4 6l3-5m4 4l2-4','#d96151b0',1.44);
        if(fine){
          const shift=s*.89;
          for(const [x,t,a] of [[-11,1,1.35],[-5,-5,1.12],[-18,-3,1],[-15,5,1.05],[1,4,1.2]]){
            e(x+shift,y+t,a,a,old?'#995338bf':'#c96e47');
          }
        }
        if(old){
          l('M21-1l11-4M22 3l12 3M19 6l7 7M-19 12Q-4 23 12 16','#974337',1.25);
          l('M-11 17Q-3 21 5 19','#ffcca4',1.3);
        }
        eyes(B,d,id,s);
      });
      if(old){
        e(0,17,18,13,g(-3,6,5,28,'#ffd29a','#ed996b','#d56c52'));
        l('M-13 11Q-23 22-6 26Q9 30 15 21',raw,2);e(-5,12,6,2.7,'#ffdeb4');
      }else{
        p('M-2 17L1 24L4 20Z','#cc533f');
        e(-1,15,1.15,.88,cream);
      }
    });
    if(girl){
      at(0,53,1,0,()=>lips(B.c,B.f,20,21));
      pin('mouth',0,53);e(2,77,5,1.55,'#fff2db');
    }
  }

  // 左上の光を受ける房。輪郭ごとに細く反射を返し、色の帯を切る。
  function fringe(B,path,cut,light,colors,y=-150){
    const {p,l,g,clip,fine}=B;
    p(path,g(-19,y,18,-12,...colors),'#511f23',2.58);
    clip(path,()=>{
      p(cut,'#6e243658');
      p(light,'#ffe7a07d');
      if(fine)l(light,'#fff4c356',1.25);
    });
  }
  const brown=['#8d4029','#d0783d','#ad552f','#67272a'];
  function tilda(B,pin){
    const {p,l,e,at,g,sides,gear,fine}=B;
    const cap='M-109 22Q-142-45-95-112Q-52-169 21-156Q125-147 126-47Q127 4 110 27Q88 88 56 87L-54 89Q-90 80-100 45Z';
    p(cap,g(-65,-151,2,84,'#d18a4c','#ad582f','#54232b','#441e2a'),ink,3.5);
    // ちいさな左右の結び。毛先だけ逆方向に跳ねる。
    sides(109,-58,s=>{
      at(0,0,1,-.09*s+B.tail*(1+s*.17),()=>{
        const tail='M0 1C37-23 83 10 78 61Q76 83 87 76Q86 96 67 91Q65 125 37 133Q44 122 39 110Q35 127 21 121Q28 111 20 103Q3 85 8 61Q-8 72-13 57Q-3 58 0 38Z';
        p(tail,g(10,0,44,124,'#6d2c28','#d48146','#a54e2a','#5c222a'),ink,3.1);
        p('M14 18Q50 27 50 87Q60 67 53 43Q73 74 61 100Q47 114 39 110Q18 103 20 74Q13 90 8 78Q14 48 14 18','#70283091');
        p('M19 25Q26 13 48 26Q63 35 66 49L55 38L59 49L44 35L49 49L31 34L24 44Z','#ffcb72b8');
        l('M18 17C67 17 45 101 71 86M23 38Q17 98 42 111M37 13Q70 20 73 63','#712e2a',1.85);
        l('M39 23Q58 29 63 38M19 68Q18 76 22 83','#ffb460',2.15);
      });
      at(0,0,1,-.15+B.tail*.55,()=>{
        p('M-8 6Q0-2 16 1L22 15L5 26L-14 19Z','#c65143',ink,2.4);
        if(gear){
          p('M-7 3Q-31-26-15-39Q10-29 14-5Q23-25 46-24Q58-7 39 7Q49 16 43 27Q31 24 11 16L2 15Z',g(0,-30,18,22,'#ffb173','#e65448','#9b2942'),ink,2.7);
          p('M-12-27Q4-17 8 3Q-9-2-12-27M19 4Q31-13 44-17Q39 3 19 4','#a5234294');
          l('M-13-35L-4-28M27-15L37-20M28 17L39 22','#ffd789',1.9);
          flower(B,26,7,.71,['#fff5cf','#ffcf76']);
        }
      });
    });
    const bangs='M-126-42C-130-106-91-141-45-153Q-21-162 6-151Q54-159 88-125Q121-97 122-47Q119-12 107-1Q88 16 103 39Q84 37 80 11Q72-4 73-36Q53-36 27-78Q23-44 1-42Q-10-35-29-48L-20-62Q-52-38-81-50Q-80-54-72-63Q-81-49-81-17Q-82 31-110 39Q-93 15-109 0Q-125-14-126-42Z';
    portrait(B,'tilda',bangs.replace('27-78','29-65').replace('-81-50','-81-42').replace('-29-48','-29-40').replace('73-36','73-27'),pin);
    fringe(B,bangs,'M-128-58Q-115-38-97-83Q-111-50-103-28Q-92-72-64-88Q-83-71-80-57Q-34-73 3-122Q-10-88-27-73Q8-82 14-99L4-67Q23-84 23-111Q41-75 62-67L52-97Q85-53 97-56Q103-76 93-108Q129-72 119-7L116 51H-119Z','M-116-71Q-88-129-9-122L-28-108L-21-109L-36-93L-31-105L-58-94L-53-106L-78-89L-76-100L-107-70L-104-88ZM32-121Q84-122 109-78L92-92L95-82L74-98L82-88Q58-89 41-111Z',brown,-158);
    l('M2-149C-40-158-126-68-98-16M-61-61Q-19-81-3-111Q-3-78-20-62M-13-47Q16-71 20-118Q24-97 27-78M17-145Q70-134 73-36M48-120Q96-89 101-16','#692628',2.3);
    p('M-11-150C-74-180-87-124-100-128C-87-110-57-157-11-150Z',g(-73,-155,-48,-129,'#8f482a','#e99752','#a74726'),raw,2.4);
    p('M4-147C28-199 77-178 69-142C62-182 29-178 4-147Z',g(43,-178,34,-142,'#febd61','#8c3d2d'),raw,2.3);
    l('M-102-76Q-96-92-82-99M-68-109L-55-115M-52-115L-43-116M76-107L82-101M-98-61L-93-70','#ffe695',2.4);
    if(fine)l('M-69-132Q-49-148-21-153M-86-54Q-92-36-90-18M45-141Q62-137 82-119M83-68Q90-50 88-41','#ec8e4e',1.28);
  }

  function yorn(B,pin){
    const {p,l,e,r,g,sides,at,gear,fine}=B;
    const grey=g(-35,-12,34,91,'#fff7df','#fffdf5','#d6ccce','#a897aa');
    p('M-92 33Q-119-14-96-85Q-82-129 6-120C100-118 105-47 97 25L86 48L-53 47Z',grey,ink,3);
    portrait(B,'yorn','M-104-53Q-96-6-80-19Q-77-66-59-71Q12-64 66-49Q67-27 84-12L99-111L-96-112Z',pin);
    sides(89,-33,s=>{
      p('M-12-48Q12-45 16-16L21-22Q25 0 9 16L15 16Q6 24 0 44Q-19 26-13-3L-19 2Q-28-17-12-48Z',grey,'#714044',1.9);
      p('M-7-12L-6 9L6-8L-3 25L-5 40Q-18 33-14 0Z','#7b667f69');
      l('M-17-22Q-13-8-14-4M7-9Q5 4 0 8','#fff',2.16);
    });
    if(!gear){
      const silver=g(-52,-123,8,-75,'#fff2d4','#fffbea','#f0ebea','#c5b9c6');
      p('M-94-63Q-111-98-55-113Q-41-128-14-123Q11-137 35-116Q72-122 96-78Q68-85 59-65Q28-91 14-81L18-69L-15-82Q-63-90-94-63Z',silver,'#714044',2);
      p('M-97-57Q-94-102-52-109L-63-99L-32-111L-33-102Q-66-99-82-67L-84-84Z M11-112Q43-112 66-89L67-100L92-82L62-67L50-81Q41-89 33-87Z','#9d8ca869');
      l('M-80-82Q-66-100-49-100M0-117Q26-115 39-103M53-103Q67-101 82-87','#fffcf0',3.1);
    }
    p('M-46-84Q-66-54-47-46Q-48-62-25-70Q-20-61-29-60Q-5-53 3-82Q19-63 32-69Q19-81 34-86Q-3-113-46-84Z',grey,'#774845',2);
    at(0,14,[1,1+B.f.talk*.056],B.beard,()=>at(0,-14,1,0,()=>{
    p('M-83 14Q-67 48-51 43Q-42 34-23 34Q-36 58-10 59Q12 63 23 54Q33 49 24 36Q40 29 54 47Q74 43 83 9Q89 59 68 78L69 90L54 85Q47 101 24 103L28 110Q-1 112-10 104L-8 111Q-42 105-50 88Q-68 89-73 73L-81 78Q-89 54-83 14Z',grey,'#54333a',2.5);
    p('M-82 37Q-70 65-48 75L-62 57Q-24 81-7 78L-17 91Q6 90 28 73L25 86Q48 74 60 63L53 72Q68 66 80 42Q72 80 52 80Q41 99 25 98L18 105Q-7 105-17 96Q-37 101-49 84Q-80 75-82 37Z','#82748c5e');
    l('M-75 43Q-66 58-57 62M-66 71Q-53 75-50 80M29 72Q45 69 54 60M23 89Q43 82 48 74M-15 75Q-6 83-8 87','#988490',1.58);
    }));
    at(0,47,1,0,()=>lips(B.c,B.f,17,13));
    pin('mouth',0,47);
    sides(0,29-B.f.talk*2.8,s=>{
      p('M0 3Q16-9 34 1Q51 7 53-5Q60 19 34 18Q14 18 0 10Z',grey,'#90564d',1.93);
      l('M6 7Q13-1 30 4Q44 9 49 5','#fffbef',2.6);
      l('M19 11Q29 16 44 12','#c99884',1.37);
    });
    if(!gear)return;
    p('M-102-35Q-97-105-37-102L79-93Q105-85 109-48Q27-59-77-46Z','#54213656');
    p('M-109-61Q-104-106-46-108L64-108Q94-92 91-38Q-23-68-101-47Z','#394537',ink,2.8);
    p('M-106-64Q-116-98-90-118Q-38-159 23-145Q101-141 124-75Q126-54 109-53Q31-77-106-64Z',g(-59,-146,14,-52,'#b0bd74','#6d915f','#466e51','#26413c'),ink,3.23);
    p('M-107-74Q-78-75-63-102L-67-88Q-29-113-15-116L-23-98Q-1-94 58-85Q39-97 27-113Q63-95 86-100L75-109Q112-96 121-73Q117-62 90-67L-106-65Z','#263a396e');
    p('M-105-63C-58-99 82-91 128-63C139-48 112-40 77-47Q-19-68-105-48Z',g(-8,-79,3,-42,'#708551','#395a43','#23303c'),ink,2.5);
    l('M-92-62C-17-90 92-75 123-58M0-138Q23-130 47-104M52-99L58-91M-90-107Q-82-118-67-118','#e3c773',1.9);
    l('M1-144Q-48-126-69-80M9-144Q55-114 63-85M99-93Q100-81 97-77','#314439',1.9);
    stud(B,-75,-68,10);
    if(fine)l('M-76-74L-74-63M-52-57Q-15-64 39-56','#ab9060',1.54);
  }
  function shoes(B,id,pin){
    const {p,g,at,sides,l,fine}=B;
    const girl=id==='tilda',k=girl?1.04:1.045;
    const hide=girl?['#873131','#d26345','#803135','#402037']:['#422b2c','#88533a','#53302a','#321f2c'];
    sides(girl?65:88,1001,s=>{
      // 背伸びはつま先側、着地後は踵まで戻す。
      const foot=B.walk?.feet[s], planted=!B.air&&!B.flying&&(!foot||foot.planted);
      if(foot)B.c.translate(foot.offset,-foot.lift);
      const roll=B.roll+(s>0?.24:.07)*B.air+(foot?.tilt||0);
      pivot(B.c,58,3,roll,()=>{
        tag(pin,s,'foot',58,3,planted);
        tag(pin,s,'heel',-28,3,planted&&Math.abs(roll)<.001);
        at(0,0,k,0,()=>{
        p('M-42-9L-40-36L32-36Q70-35 70-9L66-2Q43 5-40-1Z',g(0,-16,1,0,'#3c2026','#5d3731','#2d202e'),ink,3.4);
        p('M-32-103L33-100L29-76Q38-70 33-59Q35-51 53-43Q72-34 68-13Q64-7 8-9Q-9-9-25-14L-42-15Q-41-50-32-60L-36-68Z',g(-35,-97,26,-25,...hide),ink,3.1);
        p('M-31-90Q-7-77 26-89L3-70L22-61Q-11-57-21-37L-14-24L-29-17L-39-17L-35-53L-30-65Z','#3d1d2c55');
        l('M-31-64L-12-57M-24-20Q-19-55 30-55M-19-16Q-15-51 35-53M-25-11L46-6L63-9','#51282a',1.6);
        l('M-16-26Q-5-51 32-50M-11-11L31-9L60-11','#eca169',1.42);
        p('M-2-28Q19-45 51-31Q25-30 18-26Q12-24-2-28','#ffcb817c');
        if(fine)l('M11-32Q18-35 26-34M38-34L45-32M-37-24L-35-35','#ffd89d',1.48);
        if(girl){
          p('M-37-109Q0-95 36-108L42-86Q32-77 21-79L11-93L7-76Q-20-74-42-85Z',g(-43,-91,41,-91,...hide),ink,2.42);
          l('M-35-105Q-3-91 33-104','#ffbc80',1.7);
          flower(B,19,-85,.52,['#ffc861','#db5939']);
        }else{
          p('M-35-147L26-144L32-123L27-108L35-94L21-74Q-6-67-33-74L-31-84L-37-91L-29-120Z',g(-36,-102,31,-94,...hide),ink,2.55);
          l('M-31-91Q-24-87-3-91M14-77L7-121M-25-108Q-7-95 20-109','#51272b',1.86);
          p('M-38-158Q0-168 36-157L42-131L28-123L18-141L10-119Q-17-118-42-128Z',g(-35,-156,21,-118,...hide),ink,2.8);
          l('M-37-153L7-150L13-140M8-124Q-9-123-37-131M27-138L38-133','#d38753',1.92);
          p('M-35-93Q-2-84 30-98L35-85Q9-71-35-79Z','#5d2c23','#361d23',1.68);
          l('M13-91L27-96L30-81L16-78Z',cream,3);
        }
      });
      });
    });
  }
  function childLegs(B,pin){
    const {sides,p,l,g,at}=B;
    sides(0,0,s=>{
      const shift=58*B.roll+8*B.air,ak=65+80*B.roll;
      // 膝は正面から見た曲げ。踵の上がりと裾の上下は別々に扱う。
      const knee=66+19*B.squat,ky=779+20*B.squat-shift;
      tag(pin,s,'knee',knee,ky);
      tag(pin,s,'ankle',ak,910-shift);
      const shape='M25 610L99 612L'+(knee+35)+' '+(ky-25)+'q9 24 2 44L'+(ak+28)+' '+(929-shift)+'h-57L'+(knee-36)+' '+(ky+22)+'q-7-28 0-45Z';
      p(shape,g(33,800,108,808,'#dba586',cream,'#ffdfbf','#c89371'),ink,3.25);
      at(knee-66,ky-779,1,0,()=>{
        p('M25 658L102 649L101 786L42 766L29 797Z','#8d4b4749');
        p('M27 790Q60 801 109 789L103 832Q65 846 29 831Z',g(24,780,107,775,'#e1ac83','#fee1ad','#f5cf97','#b8806d'),'#965844',2.27);
        l('M29 798Q66 810 105 796M31 823Q75 833 103 817','#b15543',2.3);
        for(let n=0;n<5;n++)l('M'+(40+n*13)+' '+(807-(n===4?5:0))+'l-1 13','#b88a6b',1.3);
      });
    });
  }
  const rose=['#883043','#da4e5e','#fc8791','#b33147'];
  const linen=['#ba795d','#ffe5b4','#fff1d4','#e9b88b'];
  const jacket=['#572e2c','#af7246','#87513b','#633838','#412436'];
  function arm(B,pin,s,front){
    const {p,g,l,at,c,arms,old}=B,{upper,lower,roll,point,open}=arms[s];
    const [x,y,u,v,r,t]=old?[120,287,155,411,192,551]:[99,373,131,493,156,600];
    at(0,0,[s,1],0,()=>{
      tag(pin,s,'shoulder',x,y);
      pivot(c,x,y,upper,()=>{
        tag(pin,s,'elbow',u,v);
        if(!front){
          if(old){
            p('M91 271Q128 229 160 285Q185 333 184 390Q197 409 181 434Q150 454 123 424L93 313Z',g(105,295,183,270,...jacket),ink,3.3);
            p('M146 292Q132 350 173 401L151 389L167 430L126 420L113 307Z','#48203570');
            l('M157 290Q175 318 177 338M183 362L183 379','#e9a45c',2.3);
          }else at(x,y,1,0,()=>{
          p('M-25-6Q6-37 33-1Q59 31 57 65L74 112L66 127Q43 158-4 151L-34 65Z',g(-5,9,55,97,...rose),ink,3.4);
          p('M-18 0Q5 9 3 64L17 54Q8 106 23 122L-7 124L-22 73Z','#962b47a3');
          l('M11 5Q35-3 43 51M25 80Q52 88 58 79','#ffb39d',2.35);
          });
          return;
        }
        pivot(c,u,v,lower,()=>{
          if(old){
            p('M127 417Q137 378 184 396Q198 412 192 434Q206 461 211 513L218 545L164 566Q140 499 134 457Z',g(137,440,191,410,...jacket),ink);
            p('M136 426Q161 467 189 442L170 430L192 471L185 451Q189 477 207 509L165 528L138 440Z','#48203570');
            l('M136 422Q148 436 171 422M175 433L189 441M209 499Q204 490 199 468','#5b3030',2);
            l('M177 396Q188 400 190 417','#d18a53',2);
          }else at(x,y,1,0,()=>{
          p('M5 127L57 112L88 210L33 226L24 188Z',g(28,119,78,205,...rose),ink,3);
          p('M-4 119Q24 123 67 97L74 115L65 119Q74 127 65 130L47 139Q39 145 34 140L25 147Q7 155-2 143Z',g(2,120,68,127,...linen),raw,2.4);
          l('M1 128Q28 130 68 106','#be6650',1.74);
          });
          // 脱力、一本指、開いた掌を同じ指の関節長から組み立てる。
          tag(pin,s,'wrist',r,t);
          at(r,t,old?1.05:1.06,roll,()=>{
            const other=.59+.41*open-.59*point,index=.59+.41*Math.max(point,open);
            palm(c,[index,other,other*.95,other*.91,.26+.74*open],!old,.25+open*.75);
            tag(pin,s,'palm',0,26);
            tag(pin,s,'finger',-13,44+28*index);
          });
          if(old){
      p('M151 530L212 510L222 548L158 569Z',g(154,545,216,526,'#59292c','#be7e49','#995439','#693b33'),ink,2.66);
      l('M160 562L219 543M156 534L208 518','#edb46a',1.77);stud(B,205,538,5);
          }else at(x,y,1,0,()=>{
        p('M21 207Q52 194 79 192L90 226Q80 235 34 244Z',g(24,206,84,210,...linen),ink,2.8);
            l('M26 216Q57 203 81 200M33 235Q62 228 86 216','#c8594d',2.3);
        stud(B,73,215,5.4);
          });
        });
      });
    });
  }
  function dress(B){
    const {g,p,l,at,sides,gear,fine}=B;
    // 腰の結び目から裾へ着地の遅れを伝える。
    at(0,491,[1+.08*B.air+.045*B.squat,1-.05*B.squat],B.skirt,()=>at(0,-491,1,0,()=>{
    const skirt='M-102 507Q-154 611-182 727Q-156 744-116 745L-95 750L-39 752Q-12 764 45 754Q80 756 117 747L149 745L184 728Q157 600 100 507Z';
    p('M-145 720L-148 753Q-139 765-125 761Q-105 773-94 766Q-79 780-63 771Q-48 779-38 774Q-26 785-7 779Q9 785 24 778Q37 784 53 771Q66 779 84 770Q111 772 121 760Q151 767 153 748L148 721Z',g(0,734,0,783,'#9a5a5e','#fff2d4','#ffdba1'),ink,2.6);
    p(skirt,g(-162,710,194,667,...rose),ink,3.8);
    sides(0,0,s=>{
      p('M99 522Q123 570 143 636L135 624L140 684L131 734L100 740L88 704L59 731L62 634Z','#99234483');
      l('M55 751L83 693L78 663M127 677Q134 708 118 746','#8b293e',2.6);
      l('M151 705L153 721L145 734M94 737L101 703','#ffb593',3.4);
    });
    }));
    p('M-58 343L-96 348Q-128 386-114 422L-96 475L-105 524Q-35 553 107 523L96 480L116 406Q124 370 98 353L53 336Z',g(-100,458,100,400,...rose),ink,3.2);
    p('M-86 359L-59 499L-34 496L-57 352M86 359L59 499L34 496L57 352Z',g(-77,346,50,503,...linen),raw,2.3);
    pivot(B.c,0,478,B.skirt*.73,()=>{
    p('M-65 477Q-110 546-140 709Q-11 751 142 708Q114 561 68 477Z',g(-132,479,80,730,'#c78468','#ffe2b0','#ffefd6','#fff2dc','#e9bd9d'),raw,2.66);
    p('M-88 509Q-24 526 65 508L92 635L94 571Q117 630 126 694L40 717L51 663L28 693L8 574L0 695L-49 713L-63 622L-91 708L-119 701Z','#fad6b976');
    l('M-133 696Q0 738 134 695M-130 686Q0 728 132 685','#bf654f',2.6);
    if(fine){
      for(let j=-5;j<=5;j++)at(21*j,697-j*j*.92,.93,-.056*j,()=>{
        p('M-3 0L1-6L5 0L1 5Z','#bb664e');
      });
    }
    p('M-77 561Q-30 574 0 554Q26 573 74 557L67 634Q16 672-67 637Z',g(0,557,0,663,'#ffedc7','#ffe1a8','#ebb589'),'#b37458',1.8);
    l('M-71 572Q-33 581 0 566Q39 582 69 568','#a75f4c',1.54);
    p('M-3 635Q-39 635-41 610Q-14 606-3 635Q11 613 35 616Q31 629-1 638Z','#649762','#74603a',1.2);
    flower(B,0,607,1.47,['#f58165','#b3223e']);
    });
    p('M-100 481Q0 496 100 479L105 515Q4 530-105 515Z',g(0,477,0,523,'#813c32','#b16338','#7d3e2d'),raw,2.82);
    l('M-98 488Q-17 502 97 486M-99 507Q3 520 97 507','#edb573',1.7);
    if(gear)at(-70,500,1,.15,()=>{
      p('M-2 19L-38 98L-19 91L-7 102L8 29L33 84L43 62L52 66L19 6Z',g(0,3,5,103,...rose),raw,2.5);
      p('M-2-5Q-51-48-44 18Q-29 36-3 12Q43 35 39-2Q35-24 2-7Z',g(-34,-11,4,17,...rose),raw,2.3);
      l('M-25-6L-2 4L-20 9M20-4L4 5L26 7',raw,2.15);
      flower(B,1,7,.73,[bone,'#ffc663']);
    });
    p('M-55 330Q-97 342-72 382Q-58 401-36 394Q-31 411-14 406L0 399Q35 420 40 393Q70 403 77 371Q89 334 46 327Z',g(0,339,0,408,...linen),raw,2.78);
    p('M-36 322L-37 329L0 377L37 329L36 322Z',g(0,322,0,370,'#e6a279','#ffcf9c'));
    l('M-37 329L0 377L37 329','#99483d',1.82);
    l('M-69 367Q-52 388-32 384M42 381Q63 381 69 363','#c68559',1.4);
    p('M-5 381L-34 440L-20 436L-12 449L0 398L15 446L26 434L38 434L12 381Z','#9b233b',raw,2.6);
    stud(B,0,382,15);
    stud(B,0,382,9,['#184438','#56934d','#cbf774']);
  }
  function coat(B,pin,base){
    const {p,l,e,g,sides,at,fine,gear}=B,brown=jacket;
    if(base){
    p('M-117 500L114 488L149 627Q-35 650-157 629Z','#46242e',ink);
    sides(0,0,s=>{
      if(B.walk){
        const foot=B.walk.feet[s];
        const knee=88+.52*foot.offset+24*foot.air, ky=718-.48*foot.lift;
        const ankle=88+foot.offset+146*Math.sin(foot.tilt), ay=858-foot.lift;
        tag(pin,s,'knee',knee,ky);tag(pin,s,'ankle',ankle,ay);
        const colors=['#382634','#654642','#70514b','#4d363b','#352638'];
        p(`M4 537L129 548Q${knee+56} 673 ${knee+45} ${ky}L${ankle+41} ${ay-48}l4 10 -8 39Q${ankle} ${ay+17} ${ankle-38} ${ay}l-6 -37L${knee-48} ${ky+21}l-6 -24L25 619L-6 602Z`,
          g(knee-54,ky,knee+46,ky-12,...colors),ink);
        p(`M32 620L${knee-18} ${ky-5}l-9 8 30 7L${ankle-16} ${ay-61}l-15 12L${knee-46} ${ky+14}Z`,'#29182c63');
        l(`M98 647L${knee+14} ${ky}L${ankle+6} ${ay-30}M${knee-44} ${ky}l30 12m-12 -16l15 6`,'#3b2931',1.9);
        return;
      }
      p('M4 537L129 548L138 663L132 714Q139 764 129 805L132 819L124 840L127 856Q110 874 51 863L50 844L43 837L47 814Q34 765 38 737L33 719L28 623L-6 602Z',
        g(30,615,132,629,'#382634','#654642','#70514b','#4d363b','#352638'),ink);
      p('M30 621Q60 649 68 689L65 651L89 636L122 618Q72 688 82 732L61 711Q59 747 94 783L65 774Q80 809 108 831L64 819L49 831L52 810L39 739L44 723L31 700Z M113 706L132 688L128 738Q103 772 101 807L91 768L101 744L81 729Z','#29182c63');
      l('M98 647L104 709L93 842M42 724Q56 729 67 738M54 820L74 839M113 767L110 790','#3b2931',1.9);
    });
      return;
    }
    p('M-46 214L45 212L50 280L-40 270Z',g(0,211,0,281,'#974539','#e8956a','#fbbb8d'),raw,2);
    p('M-117 244L0 217L121 246L114 560Q8 598-127 561Z',g(-90,275,102,410,'#a46c4b','#f7d79c','#c29667','#956453'),ink);
    p('M-45 279L69 267L55 335L42 475L15 462L4 338Z M-92 491Q12 457 81 477L4 493L95 496L72 558L58 529L-64 564Z','#6b392f56');
    l('M-13 346L-16 489M-6 349L-9 479M-54 475Q-35 476-17 474','#955836',1.85);
    for(let j=0;j<3;j++)stud(B,-1,366+j*44,6,['#562e23','#b36e3a','#6c382d']);
    p('M-100 480Q0 496 92 482L83 518Q0 531-93 518Z',g(0,490,0,525,'#4b2326','#864728','#592829'),ink,2.32);
    l('M-22 491H20L20 521H-22ZM-2 505H-27','#542f2a',9);
    l('M-22 491H20L20 521H-22ZM-2 505H-27','#e9b459',4.5);
    sides(0,0,s=>{
      p('M62 230C113 234 139 263 146 279L140 347Q149 422 144 470L163 628L97 645L44 639L39 593L45 489L35 342L24 291Z',
        g(35,251,169,280,...brown),ink);
      p('M140 332L123 394L119 471L138 445L131 489L83 515L76 606L68 538L63 562L71 503L48 445L49 378L56 431L96 364L87 398L111 372L129 308Z','#4e233451');
      p('M63 237L104 249L70 280L111 305Q66 346 48 392L32 307Z',g(74,255,91,390,'#b97947','#925138','#673331'),ink,2.42);
      p('M43 374L35 347L48 365L92 309L62 327L91 294L111 304L49 395Z','#41243368');
      l('M100 305L60 357M90 253L72 272M112 447L132 428M145 617L102 628L54 627M51 380Q65 478 51 581','#e3a367',2);
      p('M79 476L138 462L145 491L136 557Q113 576 86 567Z',g(86,485,146,554,'#794031','#a06239','#71362f'),ink,2.27);
      p('M76 475L139 461L143 481L82 496Z','#7e4133',ink,2.21);
      l('M82 481L134 469M91 559Q109 565 130 552L139 499','#d89d5c',1.7);
      if(fine)for(let n=0;n<6;n++)l('M'+(49+s)+' '+(534+n*14)+'l0 6','#e9b979',1.42);
    });
    p('M89 579L131 566L139 602L99 615Z','#70534b','#472732',1.6);
    if(fine)l('M91 580L96 586M104 570L107 580M120 564L123 575M128 579L139 576M133 593L144 590M127 600L130 609M107 605L110 616M92 601L101 598','#eab676',1.68);
    if(gear)flower(B,-105,483,.54,['#fff5cf','#ffcf76']);
    const scarf=['#87b084','#427665','#235053','#182f39'];
    at(42,290,1,-.13+B.scarf,()=>{
      if(fine)for(let n=0;n<11;n++)l('M'+(-28+n*5)+' 123l4 25',n%2?'#cc9e50':'#38645d',3.5);
      p('M-22-24Q-14 40-25 69L-32 131L25 126L34 35L25-14Z',g(-28,70,31,76,...scarf),ink,2.68);
      l('M-28 112L25 107M-30 118L22 114M-3 104L3 62','#e4c57c',2.44);
      l('M-19 118L-7 18M15 113L27 13','#add69566',3);
    });
    p('M-91 214Q-94 192-56 193H48Q99 191 83 226Q103 251 84 265Q85 300-41 337Q-101 315-96 294L-106 266Q-111 233-91 214Z',g(-68,208,2,334,...scarf),ink,3.32);
    p('M-100 246Q-61 283-14 265L-58 273L26 274L-5 289L80 249L60 266L90 254Q74 290-54 324L-93 302L-56 306L3 291Q-69 301-90 279Z','#172f388c');
    l('M-96 255Q-85 276-44 277M-66 312Q-23 311 28 283M-101 263Q-105 250-94 230','#9fc283',2.46);
    p('M44 268Q87 248 95 272Q89 297 58 316L22 300L15 285Z',g(30,261,73,316,...scarf),ink,2.43);
    l('M34 280Q60 270 77 273M64 300L82 283','#98b37a',1.9);
  }
  function rig(c,o,pin){
    const B=pen(c,o),{at,p,g}=B,old=B.old=o.id==='yorn';
    if(old&&o.action==='walk')B.walk=H.steps(o);
    const {act,hit,rx,k,breath,phase,energy}=clock(o),{u,beat,amp}=o;
    const nod=hit('nod',.09,.4)+.65*hit('nod',.45,.79)+.42*hit('farewell',.53,.84)+.27*hit('talk',.12,.46);
    const call=act('call',.05,.18,.53,.74),waveHand=act('farewell',.08,.33,.79,.975);
    const wet=rx('wet'),flower=rx('flower'),hot=rx('fire'),drowsy=rx('sleep');
    const float=o.float,airborne=float>.001||o.action==='land'&&o.u<.46;
    const point=act('point',.11,.31,.7,.96),search=act('lost',.08,.25,.49,.81);
    const pause=act('lost',.375,.525,.645,.88),wonder=act('think')+.74*pause;
    const stretch=act('tiptoe',.09,.29,.67,.88),rise=act('sky')+.83*point+.72*search+.48*stretch;
    const wow=act('wow',.07,.16,.45,.78),laugh=act('laugh'),big=rx('big');
    // 膝をため、両足の蹴りで跳ぶ。離陸から着地まで放物線をたどる。
    const airborneAt=(a,b)=>{const f=clamp((u-a)/(b-a));return 4*f*(1-f);};
    const jump=o.action==='jump'?k*(airborneAt(.323,.544)+.61*airborneAt(.615,.794)):0;
    const squat=hit('jump',.185,.323)+hit('jump',.544,.615)+.7*hit('jump',.794,.904)+hit('land',.46,.65)+.19*hit('land',.65,.8);
    const reach=act('jump',.25,.367,.741,.898)+act('land',0,.071,.36,.52);
    const shake=sin(beat*8),bounce=sin(beat*6),laughing=laugh*(.5+.5*shake);
    const lift=old?-2*breath+4*nod-4*rise-6*wow+8*wonder+9*drowsy+(B.walk?.bounce||0):
      -2.7*breath+32*squat-29*stretch-8*call-6*wow+5*laughing+8*wet+6*drowsy;
    const lean=old?.009*breath+.036*rise-.058*wonder+.05*pause-.032*waveHand+.036*wow+(B.walk?.facing||0)*.145*(B.walk?.intensity||0):
      .013*breath+.045*call+.038*point-.066*wow+.037*jump+.038*wet;
    const turn=energy*((old?.011:.022)*sin(phase*2)*amp+.063*nod-.084*rise-.069*search+.116*pause+.132*wonder
        +.079*wow+.062*call+.057*jump+.043*laugh*bounce+.124*drowsy-.103*flower);
    const react=wet+flower+float+hot+big;
    const mood=wow||hot?'wow':pause||wonder?'worry':wet?(old?'worry':'wow'):laugh?'laugh':
       call||jump||reach?'happy':float||big?'happy':act('think')?'think':old?'smile':'happy';
    const f=B.f=face(o,mood,Math.max(act('smile'),call,reach,.55*point,waveHand,wow,laugh,pause,wonder,react,.46*act('talk'),.5*rise));
    if(!o.manual&&act('think'))Object.assign(f,face(o,'think',act('think')));
    if(pause>0&&o.state!=='sleep'){
      // 目を閉じている時間を迷う視線の一拍前へずらす。
      const delayed={...o,blink:wave(u,.427,.451,.46,.49)};
      const replacement=face(delayed,'worry',pause);
      f.eye+=(replacement.eye-f.eye)*pause;
    }
    f.up=Math.max(-1,Math.min(1,rise+.76*flower+.53*wow+.68*call+.27*big-.51*wonder-.58*float));
    f.look=Math.max(-1,Math.min(1,f.look+.61*rise+.54*search-.96*pause-.64*wonder+.58*call-.51*waveHand));
    if(!o.manual){
      // 指が止まり、口を開きかけたまま言葉を探す。ひげを止めてから視線を外す。
      f.talk=Math.max(f.talk,(.38+.27*shake)*search*(1-pause),call*(.7+.3*shake));
      if(!old)f.gap=Math.max(f.gap,.32*(1-Math.min(1,stretch+wet+drowsy)));
      f.eye=Math.max(f.eye,(1-o.blink)*Math.max(call*.86,point*.96));
      f.gap+=.3*pause;
      f.brow+=3*pause;
    }
    B.roll=.397*stretch;
    B.flying=airborne;B.air=jump;
    B.squat=squat;
    B.tail=(.034*amp*sin(phase*3)-.28*jump+.16*squat+.08*wow+.071*bounce*laugh-.16*float);
    B.skirt=.023*sin(phase*2-.62)*amp+.045*jump-.016*squat;
    B.scarf=.023*amp*sin(phase*2-.8)-.094*point+.19*wonder+.085*float-.092*search;
    B.beard=.017*amp*sin(phase*2-.7)+.037*nod-.032*pause;
    B.arms={};
    for(const s of [-1,1]){
      const a=s===1,show=a?point+search:0,think=!a?wonder:0,bye=a?waveHand:0;
      const handCall=call*(a?.99:1),shield=old?.21*wet:.62*wet;
      const out=.19*rise+.49*wow+.23*react+(.3+.09*s)*float+.38*laugh+.28*stretch;
      B.arms[s]={
        upper:(s<0?-.04:.012)+.022*sin(phase*2+.51*s)*amp-1.66*show-.51*bye-.09*think
          -.31*handCall-.71*reach-out+.23*squat-.06*laughing,
        lower:-.39*show-1.99*bye+.122*bye*shake+2.38*think+2.87*handCall
          +.13*squat-.31*wow-.27*stretch-1.03*reach+.4*laugh+.74*shield,
        roll:-.09-.23*show-.45*bye+.31*bye*shake+.5*think+.35*handCall-.34*reach,
        point:show,open:clamp(bye+think+handCall+wow+.71*reach+float+.61*laugh+.85*hot)
      };
      if(B.walk){
        const {intensity,facing}=B.walk;
        const counter=(s===facing?1:-1)*Math.sin(2*Math.PI*u)*intensity;
        B.arms[s].upper-=.23*intensity-.2*counter;
        B.arms[s].lower-=(s===facing?.49:.12)*intensity-.23*counter;
        B.arms[s].open+=.67*intensity;
      }
    }
    c.translate(0,-1004-130*jump*energy);
    if(old){
      coat(B,pin,true);
      if(!B.walk)for(const s of [-1,1])tag(pin,s,'knee',88*s,718);
    }else childLegs(B,pin);
    shoes(B,o.id,pin);
    at(old?6*search-7*wonder:0,lift,1,0,()=>{
      pivot(c,0,old?537:526,lean,()=>{
        for(const s of [-1,1])arm(B,pin,s,false);
        if(old)coat(B,pin,false);
        else{
          p('M-36 261L-40 339L0 378L41 336L31 262Z',g(0,270,0,363,'#933f39','#d38462','#ffd3a4'),raw,2.3);
          dress(B);
        }
        const eyesY=(old?165:215)+13*nod+9*wonder-11*rise+5*wet+4*laughing-4*wow;
        at(6*f.look,eyesY,1,turn,()=>{
          pin('head',0,old?(o.gear?-144:-128):-165);
          if(old)yorn(B,pin);else tilda(B,pin);
        });
        for(const s of [-1,1])arm(B,pin,s,true);
      });
    });
  }
  M.rigs.yorn=M.rigs.tilda=rig;
})(Motion,HV.pen,FamilyAct);
