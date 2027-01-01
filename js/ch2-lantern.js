/* 冬至の窓辺。手前のランタンは本編の一個体。遠景は窓の外の芝居で、
 * 魔法の対象・進行・記録を増やさない。窓の寄りと引きは同じ原画を使う。 */
((H,C,B)=>{
  'use strict';
  if(!B?.ready||!B.art)return;
  const A=B.art,G=H.stage,W=H.world,w=B.world(),P=H.pen;
  const {p,e,at,rr,glow,star,lg,rg,line}=P,{sin,cos,PI}=Math;
  const ink='#301b36',gold='#ffdf86',light='#fff6cc',frost='#cfe9ff';
  const grad=(g,y,h,...stops)=>lg(g,0,y,0,y+h,...stops);
  const bronze=(g,r)=>lg(g,-r,0,r,0,'#57273a','#d48545','#fff3b9','#edac51','#af5930','#6d2f3c','#e0a965');
  const ease=x=>H.ease(H.clamp(x,0,1));
  function clip(g,path,fn){
    g.save();g.clip(P.path(path));fn();g.restore();
  }
  function dot(g,x,y,r=2){
    e(g,x,y,r,r,grad(g,y-r,2*r,light,'#bc7636','#7f3432'),ink,.8);
    e(g,x-.26*r,y-.46*r,.55*r,.28*r,light);
  }
  const now=t=>H.opts.calm?0:t;
  const pulse=t=>.91+.055*sin(t*5.4)+.035*sin(t*10.9+.62);
  const flare=(g,x,y,r,t,a=1,cool=false)=>{
    glow(g,x,y,r,cool?'#8fd8ff':'#ff9f34',pulse(t)*.74*a);
    glow(g,x,y,r*.47,cool?'#dfffff':'#fff38d',pulse(t)*.58*a);
  };

  // 市で吊るす六角灯。真鍮の取っ手・銅板の透かし・瑠璃の釉薬・面取りしたガラス。
  // ルミだけのときは芯を燃やさず、ガラスの中央に白い光が集まる。
  function lantern(g,t,lit,fire){
    const cool=lit&&!fire, brass=bronze(g,44),flame=now(t);
    const arch='M-16-120C-25-143-12-162 0-162S25-143 16-120';
    p(g,arch,null,ink,8);p(g,arch,null,grad(g,-162,40,light,'#d79851','#5d2534',gold),4.8);
    p(g,'M-18-141Q-14-158-3-160M6-159Q15-154 17-144',null,'#fff5bf',1.5);
    at(g,18,-137,1,.08*sin(flame*2.4),()=>{
      p(g,'M2-1Q18 0 21 11T34 23L24 22L25 29Q14 22 14 12T1 3Z',grad(g,1,23,'#a72a3b','#e64b40','#912243'),ink,1.6);
      p(g,'M1-1Q4-18 14-14Q22-3 1 0Q18-4 16 4T1 3Q-12 6-12-1T1-1Z',grad(g,-14,17,'#f47548','#bb2c39','#88183f'),ink,1.8);
      p(g,'M4-4Q11-14 13-10M5 1Q13 0 14 3M17 11Q18 19 26 21',null,'#ffad67',1.55);
      dot(g,1,0,3);
    });
    const shell='M-43-92L-24-98H24L43-92L35-22L22-13H-22L-35-22Z';
    p(g,shell,grad(g,-95,81,...(cool?['#2d4372','#5fa1cd','#c9fcff','#226fa6']:
      lit?['#54203c','#d1562a','#ff9a2f','#d66028']:['#18294f','#344d73','#5582a7','#21294b'])),ink,3.5);
    clip(g,shell,()=>{
      p(g,'M-40-99L-23-95L-19-11L-35-20ZM40-99L23-95L19-11L35-20Z',
        grad(g,-95,81,lit?'#fff3a4a1':'#d8e7ffc7','#c6cfff28',lit?'#ffbf4c9a':'#adf7ffa2'));
      e(g,0,-17,35,10,'#221832bb');
      e(g,0,-23,22,5,brass,ink,1.7);
      rr(g,-15,-35,30,12,5,bronze(g,15),ink,1.8);
      e(g,0,-35,13,3.7,'#efb65e',ink,1.4);
      for(const x of [-9,-5,5,9])line(g,[[x,-32],[x,-27]],'#642e3299',1.5);
      p(g,'M0-35Q-2-40 2-44',null,'#291a32',3.2);
      if(lit){
        flare(g,0,-54,64,flame,.83,cool);
        if(fire){
          at(g,0,-36,[1+.03*sin(flame*6),.94+.085*sin(flame*7)+.046*sin(flame*13)],.061*sin(flame*6.1),()=>{
            p(g,'M1 0C-17 1-17-19-9-28Q-11-21-6-19C-6-30 6-34 2-47C18-29 8-26 13-19Q17-24 16-28C22-13 15-1 1 0',
              grad(g,-47,44,'#fff4a2','#ffac26','#ffcc31','#ff7b16'),'#ffb733',1);
            p(g,'M0-2C-10-2-13-14-6-20Q-6-15-3-13C-4-25 5-25 4-35C17-13 9-1 0-2','#fffac7');
            e(g,0,-9,5,7,'#fff');e(g,0,-3,5,1.8,'#cff8ff');
          });
        }else{
          e(g,0,-57,14,15,rg(g,0,-57,5,14,'#ffffff','#f3ffff','#b3fdffbd'));
          for(let i=0;i<5;i++)star(g,16*cos(i*5.8+flame),-57+22*sin(i*5.8+flame),2.4,'#faffff');
        }
      }
      p(g,'M-39-76L-30-88H-24L-38-64ZM-37-56L-25-68V-64L-37-51ZM36-60L28-51L26-26L34-35Z','#fffde071');
      p(g,'M-19-87L9-88L-18-58ZM-18-52L17-88H22L-18-47Z','#d6f4ff38');
      p(g,'M-34-74L-32-51M-16-77L-15-66M31-79L30-69',null,'#effffff0',1.9);
    });
    for(const s of [-1,1])at(g,0,0,[s,1],0,()=>{
      const rib='M24-94L20-14M43-93L35-18';
      p(g,rib,null,ink,6);p(g,rib,null,grad(g,-92,73,'#986340',light,'#da873d','#ffdc72'),3.5);
      p(g,'M24-76Q11-77 11-90M23-71Q16-82 23-82Q27-79 21-77M34-21L27-40L22-20',null,'#592636',3.4);
      p(g,'M24-76Q11-77 11-90M34-21L27-40L22-20',null,gold,1.8);
      dot(g,23,-77,2.3);
    });
    const enamel=lg(g,-47,0,47,0,'#1b243d','#2d6578','#76beb6','#26506b','#1c2846','#336186');
    p(g,'M-49-96Q-30-103-21-121Q0-126 21-121Q30-103 49-96L26-89H-26Z',enamel,ink,3);
    p(g,'M-47-96L-25-91H25L47-96L47-91L25-85H-25L-47-91ZM-21-121L-11-126V-131H11V-126L21-121Z',brass,ink,2);
    rr(g,-15,-137,30,7,3,bronze(g,16),ink,1.9);
    for(let i=-2;i<=2;i++){
      const x=i*6;
      rr(g,x-1.25,-135,2.5,3.5,1.2,ink);
    }
    p(g,'M-24-117L-14-113H14L24-117L26-112L16-107H-16L-26-112Z',brass,ink,1.4);
    p(g,'M-18-120L-26-92M18-120L26-92M-22-119Q-33-100-48-96M22-119Q33-100 48-96',null,gold,2);
    for(const x of [-12,0,12])p(g,`M${x}-106l3 5 -3 6 -3-6Z`,lit?light:ink,gold,1.2);
    p(g,'M-37-24L-21-18H21L37-24L42-9L27-5H-27L-42-9Z',enamel,ink,2.4);
    p(g,'M-44-8L-25-5H25L44-8V-3L26 0H-26L-44-3ZM-37-25L-20-20H20L37-25V-19L21-14H-21L-37-19Z',brass,ink,2);
    for(const x of [-31,-16,0,16,31])dot(g,x,-10-Math.abs(x)*.075,2.1);
    p(g,'M-39-91L-24-87H-12M-34-23L-20-18H-7M-22-3H7',null,'#fff7cb',1.4);
    if(lit)flare(g,0,-53,69,flame,.42,cool);
  }
  const actor={id:'marketLantern',w:108,h:166,draw:(g,q,t)=>lantern(g,t,C.lanternLit(q),q.s.fire)};
  A.props.set(actor.id,actor);

  // 静止した屋根・雪・石積みは場面ごとに一度だけ描く。
  const plates=new Map();
  function patch(g,key,x,y,width,height,k,paint){
    let sheet=plates.get(key);
    if(!sheet){
      sheet=P.canvas(Math.ceil(width*k),Math.ceil(height*k));
      const c=sheet.getContext('2d');
      c.scale(k,k);c.translate(-x,-y);c.lineJoin=c.lineCap='round';
      paint(c);plates.set(key,sheet);
    }
    g.drawImage(sheet,x,y,width,height);
  }

  // 朝の霜の窓と同じ中庭。中央の塔の瓦は第一章のまま。昼夜を往復しても、
  // 窓の奥の建物は替えず、上窓で小さな一灯だけを上下させる。
  let yard,scene;
  A.yardLights=async()=>{
    if(yard)return;
    const key=scene;
    const [day,night]=await Promise.all(['day','night'].map(s=>WinterGrounds.prepare('court',s)));
    if(key===scene)yard={day,night};
  };
  // 朝の寄りも同じ中庭と噴水を使う。元の背景には描き込まない。
  A.dayWindow=g=>{
    g.save();
    g.beginPath();g.rect(-390,-161,780,322);g.clip();
    g.translate(-390,-161);g.scale(780/1000,322/413);g.translate(-566,-70);
    court(g,0,0,false);
    g.restore();
  };
  function court(g,t,u,night=true){
    if(!yard)return;
    g.drawImage(night?yard.night:yard.day,0,0);
    patch(g,'fountain',670,290,260,230,1.4,c=>{
      at(c,800,500,.79,0,()=>ObjectArt.paint(c,'icefountain',1,{state:'cold',role:'target',mag:1,lod:2}));
    });
    if(!night)return;
    g.fillStyle=grad(g,260,290,'#28397f00','#31458085','#0e215761');g.fillRect(564,260,1002,295);
    // 窓の右端には雪道を守る常灯。こちらは下がらない。
    at(g,835,157,.69,0,()=>{
      p(g,'M-6 24V-14Q-5-21 0-22Q5-21 6-14V24Z',grad(g,-22,45,'#1d1736','#a04836','#44283d'),ink,2);
      e(g,0,1,5,9,grad(g,-8,17,'#ffc25c',light,'#e98741'));
      p(g,'M-5-8L0-13L5-8ZM-5 10H5V14H-5Z',gold,ink,.8);
      flare(g,0,0,37,1,.72);
    });
    const opening='M784 180V148Q784 138 800 131Q816 138 816 148V180Z';
    p(g,opening,grad(g,132,48,'#1d1d42','#180f26','#5d3246'),'#161631',3.6);
    p(g,opening,null,'#c99763',.95);
    p(g,'M779 180H821L819 184H781Z',grad(g,180,4,gold,'#69434c'),ink,1);
    // 寄りでも遠景でも浮く高さは窓の半分を少し超える。
    const y=179-u*(28+1.1*sin(t*2.2));
    at(g,800,y,.121,u*.05*sin(1.8*t),()=>lantern(g,t,true,true));
    flare(g,800,y-7,42,t,.53);
    e(g,800,y-7,2.7,3.4,'#ffffec');
    e(g,800,179,10,1.24,'#ffcd719f');
  }
  function snow(g,t,x,y,w,h,n){
    for(let i=0;i<n;i++){
      const k=1+i%5*.28,dx=x+(i*71.873%1)*w+4*k*sin(t*.75+i),
        dy=y+((i*.618%1)*h+t*k*15)%h;
      e(g,dx,dy,k,k,i%3?'#effbffb2':'#ffffffee');
    }
  }
  // 寮を塔から見下ろす。破風の下は談話室と同じカーテン、十字の木枠と窓台。
  function house(g){
    const b=NorthPaint.brush(g,563);
    const dark='#202143',beam='#56364a';
    p(g,'M-177 153V-48L0-150L177-48V153Z',grad(g,-136,292,'#89617b','#744e65','#57405c','#323456'),dark,5);
    for(let i=-3;i<=5;i++)p(g,`M-157 ${i*24}h314`,null,'#3c294565',2);
    for(const s of [-1,1])at(g,0,0,[s,1],0,()=>{
      rr(g,114,-86,16,229,4,grad(g,-86,220,'#3b2541','#ae6e5e','#422447'),dark,3);
      rr(g,151,-61,12,206,4,beam,dark,3);
      p(g,'M80-66L111-109M112-43L150-5M112 78L152 38M78 136L112 97',null,dark,12);
      p(g,'M80-66L111-109M112-43L150-5M112 78L152 38M78 136L112 97',null,'#966057',6);
      for(let j=-1;j<=3;j++)dot(g,121,j*44,2.8);
      for(let i=0;i<3;i++){
        const y=-100-8*i;
        p(g,`M122 ${y}h24v55h-24Z`,grad(g,y,55,'#613e63','#8e5876','#553a58'),dark,2);
        rr(g,118,y-4,32,10,2,'#51304c',dark,2);
        if(i===2)p(g,`M116 ${y-4}q16-11 36 0l-1 5h-36Z`,frost);
      }
      p(g,'M0-174L209-64L203-49L0-151Z',grad(g,-163,119,'#483253','#754962','#282242'),dark,5);
      p(g,'M0-155L199-51',null,'#de9383',2);
      p(g,'M0-178Q25-171 50-155T99-129T152-105L208-75Q219-66 205-63L141-93Q117-94 96-117L39-146Q8-155 0-162Z',
        grad(g,-172,116,'#ffffff','#dbebfc','#97b4e3'),'#58466c',2);
      for(let i=0;i<5;i++){
        const x=90+i*24,y=-160+x*.49;
        p(g,`M${x} ${y}l3 ${6+5*(i%3)}l3 -${4+5*(i%3)}`,frost,'#b4d1f4',1);
      }
    });
    b.rosette(0,-115,19,8);
    rr(g,-113,-85,226,183,6,grad(g,-83,183,'#251938','#c3825b','#744246'),dark,5);
    rr(g,-104,-76,208,163,5,rg(g,48,69,3,191,'#f9aa5b','#7f3e4b','#341e3a','#131235'),gold,1.6);
    for(const s of [-1,1])at(g,0,0,[s,1],0,()=>{
      p(g,'M61-74H102V84H90L98 22Q67-13 61-74Z',
        lg(g,67,-46,101,-46,'#571e48','#a23c59','#571f41','#762449'),ink,2);
      p(g,'M91 11L104 7M98 10L93 24',null,'#efa654',3);
    });
    rr(g,-104,-8,208,8,1,'#633b46',dark,2);
    rr(g,-4,-76,8,166,1,'#a5644c',dark,2);
    p(g,'M-102-8H99M-2-73V79',null,'#f7bf83',1);
  }
  function dorm(g,t,u,happy){
    patch(g,'dorm',-231,-190,462,356,1.65,house);
    clip(g,'M-103-74H103V83H-103Z',()=>{
      // オーケの袖と指先。窓台の下に胴が隠れ、上げた両手が光を追いかける。
      at(g,-48,161,.61,0,()=>{
        clip(g,'M-80-328H80V-190H34L28-100H56V0H-56V-100H-28L-34-190H-80Z',
          ()=>WinterPeople.draw(g,'pupilB',t,happy?'happy':'awake',{indoor:true}));
        for(const s of [-1,1])at(g,s*21,-178,[s,1],s*(happy?-.14+.18*sin(t*8):-.08),()=>{
          const sleeve='M1 0L29-17L32-45';
          p(g,sleeve,null,ink,22);
          p(g,sleeve,null,grad(g,-49,51,'#34254b','#3a4166','#292a4e'),17);
          p(g,'M23-37L41-35M24-42L42-40',null,gold,2.4);
          p(g,'M25-45L20-55Q20-59 25-56L26-63Q28-68 30-62Q32-71 35-62Q39-67 40-59Q46-62 42-52L39-44Z',
            grad(g,-64,20,'#ffeed1','#ffc485'),ink,2);
        });
      });
      const y=83-u*(85+3.3*sin(2*t));
      at(g,46,y,.43,u*.065*sin(t*2),()=>lantern(g,t,true,true));
      flare(g,46,y-23,86,t,.82);
      p(g,'M48-75H74L11 17V-15ZM-103 20L-30-75H-17L-103 46Z','#b5e0ff1a');
    });
    patch(g,'sill',-213,81,426,84,1.4,c=>{
      const b=NorthPaint.brush(c,916);
      b.beam(-125,87,250,18);
      p(c,'M-132 92Q-116 79-76 87T-24 85T39 88T97 85L127 89L129 97H-132Z',grad(c,83,14,'#fefaff','#c7ddff','#8895c3'));
      p(c,'M-212 157Q-200 123-162 128T-83 126Q-61 115-3 128T77 121Q100 132 161 129Q206 124 212 158V163H-212Z',
        grad(c,123,39,'#e1eeff','#8c9fd5','#58457640'));
    });
  }

  // 低い窓卓。足元の接触影は止まり、天板の照り返しは光源の高さで変える。
  function platform(g,t,q,tower){
    const b=G.box(q),h=q._h??(q.s.up?25:0),pole=q.y,w=86;
    at(g,b.x,pole,1,0,()=>{
      const z=tower?76:66;
      e(g,0,z+1,w,11,'#190f2b66');
      patch(g,tower?'towerStand':'desk',-100,-33,200,115,1.25,c=>{
        const grain=grad(c,-10,27,...(tower?['#302048','#9298bd','#565080']:['#3d2335','#c67540','#63313a']));
        for(const s of [-1,1])at(c,s*60,0,1,0,()=>{
          rr(c,-10,6,20,z-6,4,bronze(c,10),ink,2);
          rr(c,-8,26,16,z-34,4,tower?'#413a67':'#7c3839',ink,2);
          rr(c,-13,z-7,26,8,3,bronze(c,13),ink,2);
        });
        rr(c,-w,-4,w*2,24,6,grain,ink,3);
        rr(c,-w,12,w*2,4,2,bronze(c,w),ink,1);
        p(c,'M-84-3L-69-21H69L84-3Q104 8 0 8T-84-3Z',grad(c,-22,30,tower?'#776a89':'#ad624c','#5e3942','#381e39'),gold,1.7);
        if(!tower){
          p(c,'M-44-20H44L49 35L0 47L-49 35Z',grad(c,-20,68,'#823141','#be3e3b','#8f2641','#721534'),ink,2);
          p(c,'M-44 30L0 40L44 30M-44 25L0 35L44 25',null,gold,1.7);
          dot(c,0,40,3);
        }else{
          for(let i=-4;i<=4;i++)dot(c,i*17,15,2);
        }
      });
      e(g,0,-2,41+h*.08,7,h>20?'#28142c66':'#190f2bbb');
      if(C.lanternLit(q)){
        at(g,0,0,[1,.17],0,()=>flare(g,0,0,111+h*.29,t,.8-h*.002,!q.s.fire));
        flare(g,0,-h-55,187,t,.69,!q.s.fire);
      }
    });
  }
  let wake,show,last,waiting=false,wave;
  const moment=()=>show?.beat()??1;
  function remote(u){
    if(show){
      switch(show.name){
        case 'dormJoy':return .56+.44*cos((H.opts.calm?4:6)*PI*H.clamp((u-.18)/.67,0,1));
        case 'replyDown':return 1-ease((u-.30)/.35);
        case 'towerWindow':return 0;
        case 'welcomeLight':return ease((u-.52)/.29);
        default:return ease((u-.32)/.36);
      }
    }
    if(waiting)return 0;
    if(last?.step===w.step)return last.height;
    if(W.place==='tw7')return ['j7','j7b'].includes(w.step)?1:0;
    return w.step==='w5c'||w.step==='x1'&&C.night(w)?1:0;
  }
  A.lanternUnder=(g,t,style)=>{
    if(W.place==='lounge'){
      const q=w.g('marketLamp');
      if(!q)return;
      if(wake&&w.step==='w5'&&wake()<1){
        g.save();g.globalAlpha*=1-wake();
        g.fillStyle=grad(g,0,620,'#f7944a55','#ffb8533f','#d45a4021');g.fillRect(0,0,1600,650);
        flare(g,303,230,532,1,.56);g.restore();
      }
      platform(g,now(t),q,false);
    }
    if(W.place!=='tw7')return;
    const q=w.g('towerLamp');
    if(!q)return;
    if(['j7','j7b'].includes(w.step)&&style!=='dawn'&&!w.F('dawn')){
      // 高窓の内法。塔の原画 (grounds/tower.js の beacon) と同じ窓台まで雪を積もらせる。
      clip(g,'M563 417Q534 139 800 91Q1066 139 1037 417Z',()=>{
        patch(g,'snowbank',542,218,524,205,1.5,c=>{
          c.translate(0,55);
          for(let i=0;i<32;i++){
            const x=551+i*17,y=304+12*sin(i*4.2);
            at(c,x,y,.31+.27*cos(i*1.48),0,()=>fir(c));
          }
          p(c,'M530 288Q689 273 782 290Q919 255 1082 288V365H534Z',grad(c,273,91,'#b9cbe7','#7485ba','#414479'));
          p(c,'M536 319Q604 292 703 313T885 311T1078 306',null,'#f4ffff5f',3);
        });
        at(g,800,288,.84,0,()=>dorm(g,now(t),remote(moment()),!!w.F('answered')));
        snow(g,now(t),551,132,498,287,58);
      });
    }
    platform(g,now(t),q,true);
    const road=w.g('lampwindow');
    if(road){
      const b=G.box(road);
      const z=road._k||G.scaleOf?.(road)||road.k||1;
      at(g,b.x,b.y,z,0,()=>{
        rr(g,-55,-5,110,11,3,bronze(g,54),ink,2);
        for(let i=0;i<16;i++)at(g,0,-119,1,PI*i/8,()=>{
          p(g,'M-6 0L0-130L6 0Z',grad(g,-122,134,'#fffcd500','#ffff9220','#fff39b30'));
        });
        flare(g,0,-119,168,1,.81);
        at(g,0,1,[1,.22],0,()=>flare(g,0,0,120,1,.58));
      });
    }
  };
  A.lanternOver=(g,t)=>{
    if(W.fighting||W.place!=='lounge'||!yard)return;
    const q=w.g('frostpane'),near=w.g('marketLamp');
    if(!q||q.s.ice||q.s.hid||q.gone||q.s.mira||q._r&&Math.abs(q._r)>.1)return;
    const b=G.box(q),scale=q._k||G.scaleOf?.(q)||q.k||1,dark=C.night(w);
    const passage=remote(moment());
    at(g,b.x,b.y,scale,q._r||0,()=>{
      // 桟の間だけ。霜やニルを重ねれば元の状態画に戻る。
      clip(g,'M-62-152H-3V-85H-62ZM3-152H62V-85H3ZM-62-79H-3V-12H-62ZM3-79H62V-12H3Z',()=>{
        at(g,-28,-152,.26,0,()=>{g.translate(-800,0);court(g,now(t),passage,dark);});
        if(dark){
          const y=-107-7*passage;
          flare(g,-28,y,25,now(t),.9);
          e(g,-28,y,2.9,3.2,light);
          if(wake&&w.step==='w5'){
            g.fillStyle=grad(g,-151,139,P.a('#d78853',.67*(1-wake())),'#ffb96700');g.fillRect(-62,-152,124,140);
          }
        }
        if(w.ph!=='spring')snow(g,now(t),-61,-152,120,141,22);
        if(near&&C.lanternLit(near)){
          const y=-29-.25*(near._h||0);
          flare(g,53,y,54,now(t),.82,!near.s.fire);
          e(g,54,y,3,9,'#fff7b379');
        }
        p(g,'M-58-118L-33-152H-19L-57-102ZM20-35L59-76V-68L17-28Z','#cefcff28');
      });
    });
  };

  A.dutySheet=(g,u)=>{
    at(g,0,-4,1,-.037,()=>{
      rr(g,-268,-139,536,282,10,grad(g,-139,282,'#aa7348','#784238','#492237'),ink,4);
      rr(g,-239,-133,478,265,7,lg(g,-240,0,240,0,'#e6ba7c','#fff6d4','#fff9dc','#ffedb3','#e2b17c'),ink,3);
      rr(g,-227,-121,454,241,5,null,'#ac7a49',1.6);
      for(const s of [-1,1]){
        dot(g,255*s,-123,5);dot(g,255*s,121,5);dot(g,200*s,-99,6);
      }
      g.font=P.font(33);g.textAlign='center';g.fillStyle='#482539';g.fillText('冬至の市　飾り当番',0,-75);
      rr(g,-202,-2,312,65,3,'#e7934225');
      for(let i=0;i<4;i++)line(g,[[-199,-52+i*56],[103,-52+i*56]],'#a26948',1.5);
      line(g,[[-116,-51],[-116,116]],'#a26948',1.5);
      for(const y of [-27,91])for(let i=0;i<3;i++){
        at(g,-185+i*104,y,1,0,()=>p(g,'M0 0q9-19 12-3l8-7 8 12 8-16 3 18 6-9 8 4',null,'#9168474d',5));
      }
      g.font=P.font(34);g.fillStyle='#552a3a';g.fillText('夜',-159,43);g.fillText('オーケ',-6,43);
      at(g,157,42,.93,.15,()=>{
        const pen='#663c39';
        p(g,'M-11-30Q-12-52 0-51T10-29M-28-14L-12-29H13L27-13H-28L-19 25L-23 31L20 32L18 24L26-13M-20 24L18 24M-11-13L-9 24M10-12L9 24M0 17Q-8 14 1 0Q10 15 0 17',null,pen,3.6);
        const y=-53-31*ease((u-.14)*2.4);
        line(g,[[36,-30],[33,y+3],[32,y],[23,y+13],[32,y],[43,y+11]],pen,4);
      });
    });
  };
  A.waveLotta=(g,q,t,pose)=>{
    const u=H.opts.calm?.42:.39+.145*sin((performance.now()-wave.start)*.011);
    const pts=Motion.draw(g,'lotta',0,0,G.dim(q)[1],{action:'joy',t:6*u,clock:t,gear:true,
      expression:{from:'laugh',to:'laugh',weight:1},face:W.place==='lounge'?1:0,shadow:false}).pts;
    A.cord(g,q.id,pts);
    if(pose)pose.eyes=pts.eyes;
    return pts.hand;
  };
  A.endWave=()=>{
    if(wave?.q.winterPose==='waveWindow')wave.q.winterPose=wave.previous;
    wave=null;
  };
  A.resetLantern=()=>{
    A.endWave();wake=last=show=yard=null;waiting=false;scene={};plates.clear();
  };
  const lengths={towerWindow:2410,replyUp:2030,replyDown:1740,replyAgain:1820,dormCall:2420,dormJoy:2970,welcomeLight:2380};
  A.lanternCue=async name=>{
    if(name==='waveWindow'){
      const q=w.g('lotta');if(!q)return;
      wave={q,start:performance.now(),previous:q.winterPose};
      q.winterPose=name;return;
    }
    if(name==='solsticeDusk'){wake=A.beat(2850);return;}
    if(name==='waitingWindow'){waiting=true;return;}
    if(W.place==='lounge'&&!yard)await A.yardLights();
    waiting=false;
    // 軽減時も合図の前後だけは残す。カメラ・降雪・火の揺れは止める。
    const ms=lengths[name],start=performance.now(),duration=ms/H.speed*(H.opts.fast?.45:1);
    const frame=show={name,beat:H.opts.calm?()=>H.clamp((performance.now()-start)/duration,0,1):A.beat(ms)};
    try{await H.wait(ms);}
    finally{
      if(frame===show){last={step:w.step,height:remote(1)};show=null;}
    }
  };


  // 反対側の窓に視線を渡す。先に動いた方は、返事を待つ間も画面に残す。
  function fir(g){
    for(let j=0;j<5;j++){
      const top=-19*j-67,rad=48-7*j;
      p(g,`M0 ${top}q${rad*.52} 42 ${rad} 50Q0 ${top+76} -${rad} ${top+50}Q-8 ${top+29} 0 ${top}Z`,
        grad(g,top,65,'#e3f5ff','#a0c8ed','#415b90','#233872'),'#31416b',1.4);
    }
  }
  function mountain(g){
    g.fillStyle=grad(g,-256,505,'#121842','#334b83','#7892c3','#45305c');
    g.fillRect(-530,-256,1060,512);
    const rand=NorthPaint.brush(g,122).rand;
    for(let i=0;i<146;i++){
      const x=rand()*1060-530,y=rand()*264-256;
      if(i%7)e(g,x,y,1,1,'#ffffff9f');
      else{star(g,x,y,rand()*4+1,'#ffffef');glow(g,x,y,15,'#afceff',.4);}
    }
    e(g,-84,-148,39,39,'#fff5d7');glow(g,-84,-148,157,'#ffe9ce',.49);
    for(let i=0;i<3;i++){
      const crest=Array.from({length:27},(_,j)=>[j*44-580,i*57-27+18*sin(i*1.6+j*.53)+rand()*7]);
      P.poly(g,crest.concat([[610,256],[-610,256]]),grad(g,i*56-40,115,'#889bcb','#354782','#263871'));
      line(g,crest,'#c9e4ffc0',2);
    }
    for(let i=0;i<38;i++){
      const x=-503+27*i+rand()*17,y=112+rand()*60;
      at(g,x,y,.35+rand()*.64,0,()=>fir(g));
    }
    p(g,'M-540 152Q-302 113-72 154Q189 80 540 124V256H-540Z',grad(g,113,85,'#a6c4ed','#7589bc','#455082'));
  }
  function windowPost(g,tower){
    if(!tower){
      // 同じ窓の寄り（朝と同じ比率）。横桟より下に、塔の最上階が見える。
      for(const x of [-172,172])at(g,x,0,1,0,()=>{
        rr(g,-8,-270,16,522,3,bronze(g,8),ink,2);
        for(let i=-2;i<=2;i++)dot(g,0,79*i,2.4);
      });
      rr(g,-537,-186,1074,13,3,grad(g,-186,12,'#ffe29a','#b06f3b','#5f3044'),ink,2.5);
      for(const x of [-172,172])dot(g,x,-179,4);
      for(const x of [-512,512])at(g,x,0,1,0,()=>rr(g,-11,-251,22,433,3,bronze(g,11),ink,2));
      p(g,'M-510-83L-383-248H-339L-508-35ZM-48 49L85-124H121L-49 93ZM-20 87L126-109H134L-22 103Z','#cff3ff13');
    }else{
      p(g,'M-512 212V-256H524V-74Q462-239 212-277Q-329-292-394 212Z',
        grad(g,-255,371,'#222451','#453469','#413351','#221d3e'),ink,4);
      p(g,'M-395 215Q-328-257 76-267M509-90Q412-261 127-269',null,gold,5);
      p(g,'M-414 214Q-328-284 50-284M516-115Q410-266 203-276',null,'#db9e6f',3);
      for(let y=-200;y<122;y+=48)at(g,-465,y,1,0,()=>{
        p(g,'M0-23L31 0L0 23L-31 0Z','#164366',gold,2);dot(g,0,0,5);
      });
    }
    const shelf=grad(g,157,91,...(tower?['#536490','#343764','#2a2349','#125880']:['#c9885e','#ae6139','#67333b','#48223b']));
    rr(g,-548,161,1096,135,4,shelf,ink,4);
    p(g,'M-531 165H531M-531 215H531M-531 224H531',null,gold,2.5);
    for(let j=0;j<18;j++){
      const x=-534+67*j;
      line(g,[[x,166],[x*1.07,213]],tower?'#191831ad':'#3f1b3390',2);
      dot(g,x,235,3.3);
    }
  }
  function closeWindow(g,t,u){
    const {name}=show,tower=W.place==='tw7',h=remote(u),q=w.g(tower?'towerLamp':'marketLamp');
    if(!q)return;
    if(tower){
      patch(g,'mountain',-523,-255,1046,510,1,mountain);
      const push=name==='dormCall'&&!H.opts.calm?ease(u*2.6):1;
      at(g,213,-19,.93+.28*push,0,()=>dorm(g,t,h,name==='dormJoy'));
    }else{
      // 朝と同じ切り取り (566,70,1000,413)。噴水、雪の屋根、最上階の順に目線を運ぶ。
      const first=name==='towerWindow',pan=H.opts.calm?1:ease((u-.27)/.24);
      const push=H.opts.calm?(first?0:1):first?ease((u-.52)/.35):ease((u-.09)*3);
      const k=first?1+.14*pan+.9*push:2.53+push*.69;
      const x=first?-266-32*push:-289-12*push,y=first?-162+89*pan+41*push:-57+25*push;
      at(g,x,y,k,0,()=>{g.translate(-800,-157);court(g,t,h);});
    }
    snow(g,t,-530,-256,1060,433,105);
    patch(g,tower?'arch':'posts',-522,-256,1044,512,1.1,c=>windowPost(c,tower));
    const x=tower?-255:295,up=name==='welcomeLight'?ease((u-.12)/.24):q.s.up?1:0;
    const y=193-up*(114+7*sin(t*2.3));
    const lit=C.lanternLit(q);
    e(g,x,190,87+up*17,16,up?'#150f2358':'#14132cb9');
    if(lit){
      const cool=!q.s.fire;
      at(g,x,189,[1,.2],0,()=>flare(g,0,0,217,t,.83-up*.34,cool));
      flare(g,x,y-92,289,t,.83,cool);
      at(g,x+(tower?-91:94),y-93,[.49,1],0,()=>flare(g,0,0,93,t,.58,cool));
      p(g,tower?'M-274 178L-328 211H-235L-253 178Z':'M276 178L281 211H377L307 178Z',
        grad(g,178,32,'#ffffff00',cool?'#ccffff78':'#fff5bc63'));
    }
    at(g,x,y,1.68,up*.043*sin(t*2.18+.33),()=>lantern(g,t,lit,q.s.fire));
  }
  A.lanternFrame=(g,t)=>{
    if(!show)return;
    const u=moment(),top=G.pt({offsetX:0,offsetY:0}).y,k=H.clamp((606-top)/565,.53,1);
    g.save();
    if(!H.opts.calm)g.globalAlpha*=ease(Math.min(u*8,(1-u)*9));
    g.fillStyle='#0b112d99';g.fillRect(-400,-140,2400,1180);
    at(g,800,top+78+253*k,k,0,()=>{
      rr(g,-532,-254,1064,531,86,'#0b081d86');
      rr(g,-533,-264,1066,528,86,bronze(g,535),ink,5);
      rr(g,-527,-258,1054,516,82,'#202240',light,1.7);
      rr(g,-518,-249,1036,498,76,'#1c2453');
      g.save();g.clip();closeWindow(g,now(t),u);g.restore();
      rr(g,-518,-249,1036,498,76,null,'#ffe7a6',2.4);
      for(const s of [-1,1])NorthPaint.brush(g,336).rosette(s*522,0,21,8);
    });
    g.restore();
  };
})(HV,Ch2,HV.winter);
