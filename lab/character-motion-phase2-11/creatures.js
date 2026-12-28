/* 訓練用の木人と、本に住む綿ぼこり。図鑑の relics.js / guardians.js の形と配色を継ぐ。 */
((A,M)=>{
  'use strict';
  const line='#362338',etch='#602e30',sun='#fff1bb';
  function workshop(c,o) {
    const b=A.brush(c,o),{g,r,p,l,e,at,star,fine}=b;
    const gold=(top,bottom)=>g(0,top,3,bottom,'#b66030','#ffe795','#fff6b9','#e39b46','#a14e28','#ffd57b');
    const brass=(x,y,rad=4)=>{
      e(x,y+1,rad+1,rad+1,'#361d339e');
      e(x,y,rad,rad,r(x-rad*.4,y-rad*.5,rad*1.5,'#fffacc','#f9bd5d','#8d3b24','#ffda6c'),etch,1);
      if(fine)e(x-rad*.32,y-rad*.39,rad*.3,rad*.21,'#fff7cd');
    };
    const gem=(x,y,k=1)=>at(x,y,k,0,()=>{
      p('M0-24L19 0 0 25-19 0Z',gold(-24,25),line,2.4);
      p('M0-17L13 0 0 18-13 0Z',g(-4,-17,4,16,'#44387f','#1790ae','#8ffff6'),etch,1.6);
      p('M0-15L-12 0-6 1 0-6 5 0 0 16 11 0Z','#effff777');
      star(-4,-5,6,'#fffcec');e(4,7,1.5,1.5,'#fffce5');
    });
    function eye(x,y,kx,ky,shade='#435387',lit='#8ff4ff'){
      at(x,y,[kx/10,ky/12],0,()=>{
        e(0,0,10,12,g(0,-11,0,12,line,shade,lit),line,2.4);
        e(0,-1.4,5.4,8.4,'#251932');
        if(b.detail){l('M-7 5Q-2 13 6 6',lit,2.3);e(4,4,1.8,1.6,'#fffee9');}
        e(-3.3,-5.6,3.1,3.5,'#fffdfa');if(fine)e(2,-8,1.3,1.3,'white');
      });
    }
    return {...b,gold,brass,gem,eye};
  }
  const {sin,cos,max,min,PI,exp}=Math,{smooth,wave}=Uniform;
  const pulse=(time,from,end,cycles)=>{
    if(time<from||time>end)return 0;
    const t=(time-from)/(end-from);
    return sin(PI*t*cycles*2)*exp(-4*t)*(1-t);
  };

  // 肩は真鍮の軸、胴と腕は剛体。台座と支柱の間のばねだけをしならせる。
  M.rigs.mokujin=(c,o,pin)=>{
    const {p,l,e,g,r,at,rr,clip,pair,fine,detail,gold,brass,gem,eye}=workshop(c,o);
    const wood=(d)=>g(-d,0,d,0,'#874732','#eab16a','#ffe3a0','#de8b50','#a95737','#713532');
    function plank(w,h){
      rr(-w,0,w*2,h,5,wood(w),line,3);
      if(detail){
        l(`M2 2C-4 ${h*.4} 8 ${h*.7} 0 ${h-2}M${w-4} 5q-5 13-2 ${h*.46}M${5-w} ${h-5}q6 -23 1 -39`,'#79361f7a',1.6);
        e(-4,h*.41,4,9,null,'#88472d9a',1.2,.09);e(-4,h*.4,1.8,5,'#9943288c');
      }
    }
    const {u,beat,action,state}=o, w=o.strength??1, force=w*Math.min(1.14,o.amp);
    const act=(name,...keys)=>action===name?force*wave(u,...keys):0;
    const cast=v=>state===v?o.amount:0;
    const held=act('windup',.05,.32,.74,.96);
    const pull=held+act('thrust',.073,.29,.474,.529);
    const punch=act('thrust',.46,.55,.568,.716);
    const spring=act('sway',.044,.127,.135,.218);
    const hit=act('hit',.152,.22,.239,.38);
    const follow=action==='thrust'?pulse(u,.57,.97,2.45)*force:0;
    const shake=action==='sway'?pulse(u,.144,.998,4)*force:action==='hit'?pulse(u,.22,.883,3.7)*force:0;
    const end=act('finish',.051,.19,.31,.418);
    const bow=act('bow',.085,.155,.245,.322)*.41+act('bow',.24,.324,.615,.705)
    +act('bow',.62,.71,.777,.846)*.4+act('finish',.38,.54,.683,.87);
    const stop=act('stop',.128,.32,.79,.959),wet=cast('wet'),fire=cast('fire');
    const sleep=max(o.manual&&o.mood==='sleepy'?1:0,cast('sleep'));
    const still=min(1,max(sleep,stop,cast('flower')));
    const rattle=wet*.026*sin(beat*14)+fire*.036*sin(beat*12.0);
    const mood=(id,auto=0)=>o.manual?+(o.mood===id):min(1,auto);
    const focus=mood('brave',pull+punch),startle=mood('wow',hit+fire+.72*wet);
    const proud=mood('happy',end+.78*bow+cast('light'));
    const pendulum=.021*sin(beat*2+o.phase)*o.amp*(1-still);
    const lean=pendulum*(1-min(1,punch))+.18*pull-.415*punch-.12*follow+
      .37*hit+.16*shake+.24*spring-.31*bow+.074*end+rattle-.081*sleep;
    const crank=(.149*bow+.076*end-.10*hit+.099*follow)*.5;
    const winding=4.3*pull+6.2*bow+4.8*hit+5*stop-3.5*punch;
    const pivot=(x,y,a,fn)=>at(x,y,1,a,()=>{c.translate(-x,-y);fn();});
    pin('base',0,0,true);pin('foot',0,0,true);

    // 台座上の下端から上端の軸受けまで、各環の向きを段階的に変える。
    const body=fn=>at(0,-78+winding,1,lean,()=>{c.translate(0,78);fn();});
    // 金属の環から下へ支柱の根元がのぞかないように軸受けまでの長さに留める。
    body(()=>at(0,-150,1,0,()=>plank(21,80)));
    for(let i=0;i<3;i++){
      const t=1-i/3;
      at(5*lean*t,-83+i*11+t*winding,1,lean*t,()=>{
        rr(-26,0,52,12,5,g(-26,0,26,0,'#565372','#e8e9ef','#9a8e99','#473752'),line,2);
      });
    }
    p('M-97-33H97L112-15V-9Q0 4-112-9V-15Z',wood(112),line,3.4);
    e(0,-33,97,11,g(0,-42,0,-23,'#ac6534','#f5c785'),line,2);
    e(0,-35,39,7,'#553032aa');
    l('M-107-17Q0-6 107-17','#693029',3);
    rr(-33,-50,66,17,4,wood(33),line,3);
    pair(()=>{brass(77,-24);brass(61,-23,2.5)});
    body(()=>{
      pin('spring',0,-78);pin('target',0,-187);
      pair(s=>{
        const ready=s<0?.46*pull:-.65*pull;
        // 左拳が伸び切る時は支柱の角度を差し引き、床と平行の打ち込みにする。
        const lift=s<0?min(1,punch)*(lean-PI/2+.67):.44*punch;
        const shift=.37*bow+.52*still-.38*hit-s*.19*shake-.58*end+.27*follow;
        const alignment=-.67+ready+lift+shift-.046*o.amp*(1-still)*(1-min(1,punch))*sin(beat*2+.88*s+o.phase);
        at(68,-234,1,alignment,()=>{
          if(s<0){pin('shoulder',0,0);pin('fist',0,110);pin('tip',0,136);}
          else{pin('shoulderR',0,0);pin('fistR',0,110);}
          at(0,3,1,0,()=>plank(18,102));
          rr(-21,27,42,13,3,gold(27,40),line,2);
          rr(-21,73,42,20,4,g(-21,0,21,0,'#812741','#f06c45','#a72f30','#69253a'),line,2.7);
          l('M-20 79H20',sun,1.2);
          e(0,110,26,26,r(-11,99,35,'#fff3b1','#eaa750','#a25334','#7f4335'),line,3);
          e(0,110,14,14,wood(14),etch,2);
          e(0,110,7,7,'#5d3538');brass(0,110,5);
          e(0,0,27,27,wood(27),line,3);e(0,0,18,18,gold(-19,18),etch,2);
          brass(0,0,9);
        });
      });
      const chest='M-64-270Q0-292 64-270C82-245 82-173 69-134Q0-109-69-134C-81-172-83-238-64-270Z';
      p(chest,wood(77),line,3.5);
      clip(chest,()=>{
        if(detail)pair(()=>{
          l('M54-271C37-201 71-211 50-111M62-250C58-221 75-191 60-130M36-183Q53-148 40-122M7-270L14-126','#76302e76',2);
          l('M56-192Q61-149 51-126M-68-235Q-76-180-66-146','#fff6c593',2.4);
        });
        p('M-80-259H80L80-228Q0-196-80-231Z','#6423306e');
        p('M-75-153Q0-135 75-153V-133Q0-117-75-133Z',gold(-151,-129),etch,2);
        pair(()=>brass(53,-139,3));
      });
      if(fire>0){
        c.save();c.globalAlpha*=fire;
        clip(chest,()=>{
          p('M-83-121L-81-225L-59-203L-53-158L-32-162L7-127Z',g(-80,-156,-30,-180,'#251629','#491f24','#9b412840'));
          l('M-67-185L-58-172L-60-161L-37-146','#ed863d',2.7);
        });
        c.restore();
      }
      at(0,-187,1,0,()=>{
        e(0,2,46,46,'#77372f6e');
        e(0,0,44,44,r(-14,-19,53,'#ffe8aa','#f5af66','#bf6739'),etch,2);
        [38,26,13].forEach(rad=>e(0,0,rad,rad,null,'#a93028',6));
        if(fine)l('M-27-27C-15-25 12-49 25-26S38-10 38-1M-27 31Q-14 30-9 39M-33-14L-11-9-17-6-5-7','#71302e6e',1.6);
        brass(0,0,5);
      });
      if(pull+hit>.001){
        const glow=min(1,pull+hit);
        c.save();c.globalAlpha*=glow;
        HV.pen.glow(c,0,-187,76,pull>0?'#ff882b':'#ffea88',glow*.53);
        e(0,-187,45+3*sin(beat*7),45+3*sin(beat*7),null,'#ffe188',4);
        c.restore();
      }
      p('M-66-287Q0-266 66-287L73-245Q0-223-73-245Z',g(-71,0,73,10,'#6f2437','#ef5641','#b22b31','#802436'),line,3);
      l('M-69-253Q0-233 69-253','#ffd573',3);
      pivot(0,-267,crank+.066*stop,()=>{
        pivot(0,-358,-.36*shake-.41*hit+.16*bow-.22*follow+.24*pull+
          .102*sin(beat*3+o.phase)*o.amp*(1-still),()=>{
          p('M-4-351Q-3-378 8-391L13-389Q2-368 4-350Z','#95a442',line,2.1);
          p('M1-375C-10-402-26-392-40-405Q-38-373 1-375Z',g(-31,-404,-30,-370,'#daef78','#559841'),line,2.5);
          p('M3-381Q6-411 52-408C38-397 44-376 3-381Z',g(13,-403,18,-376,'#d8f66b','#57bb54','#317553'),line,2.7);
          l('M-28-393Q-10-384 0-375M7-384Q16-398 36-402','#497037',2);
          pin('head',7,-402);
        });
        const head='M-77-302C-78-356-43-367 0-367S77-351 77-302L73-279C64-258-63-258-73-279Z';
        p(head,r(-29,-337,107,'#ffefba','#f5be7c','#c36e3d','#8a4235'),line,3.7);
        clip(head,()=>{
          p('M-80-332Q-71-274-27-274Q46-265 82-301V-250H-80Z','#89422475');
          e(0,-358,48,8,'#ffe2a2','#b16336',1.6);e(0,-359,26,3,'#aa5836');
          if(detail){
            l('M-38-359C-68-349-43-320-74-289M-34-359Q-41-352-42-336M40-363Q70-334 56-279M60-300Q76-333 56-349M4-353Q-9-334 1-326M15-272Q20-281 39-279L54-282','#95452484',1.6);
            l('M-67-324Q-63-351-42-353M-59-295Q-57-286-45-282','#fff2c8a9',3);
            e(56,-322,3,8,'#9d49386b',etch,1,.2);
          }
        });
        const shut=max(min(1,still),o.blink);
        const gaze=(o.look-.80*focus)*3;
        pin('eyes',gaze,-309);pin('eye',gaze,-309);
        pair(s=>{
          e(31,-309,16,19,'#743227','#703829',2);
          if(shut<.91&&proud<.7){
            eye(31+s*gaze,-309,13-startle*2,(16+2*startle)*(1-shut),'#267c8b','#a5ffff');
          }else l(proud>.67?'M21-306Q30-324 41-306':'M20-308Q31-301 42-308','#9bede3',3.6);
          pivot(31,-335,-.28*focus+.58*startle+.21*sleep,()=>{
            at(0,4*focus-5*startle,1,0,()=>{
              l('M16-332Q28-338 41-337',etch,3.3);
            });
          });
          l('M47-294l-2 5m9-6l-2 5','#e08149',2.4);
        });
        if(startle>.54)e(0,-284,5,6,line);
        else if(shut>.87)l('M-8-286L8-286',line,3);
        else if(focus>.45)l('M-12-284Q0-292 12-284',line,3.4);
        else if(proud>.6)p('M-13-289Q0-286 13-289Q7-271-6-278Z',line);
        else l('M-11-286Q0-279 11-286',line,3.4);
      });
      gem(0,-250,.96);
    });
  };

  // 落ち着かない綿毛。輪郭は図鑑の手描き曲線を根元・毛先ごとに動かす。
  function iris(b,x,y,w,h,base,shine,rot=0,slit=false){
    const {at,e,g,p,l,star,fine}=b;
    at(x,y,[w/20,h/23],rot,()=>{
      e(0,0,20,23,g(0,-18,1,22,'#140e2c',base,shine),'#1c1231',3);
      p('M-18 3Q-4 32 18 1Q15 24-1 21Q-16 20-18 3',shine);
      e(0,-3,slit?4:11,17,'#17102b');
      e(-8,-10,6,5,'#fffef7');e(10,3,3,2.3,'#fffff7');
      if(fine){star(-5,14,4,'#fffbde');l('M-14 6L-11 4M9 11L12 14','#ffffffc0',1.3);}
    });
  }
  const locks=[
    [-113,37],[-144,34,-154,6],[-140,13,-132,7],[-147,-27,-134,-43],[-121,-28,-112,-32],
    [-119,-66,-90,-91],[-92,-71],[-62,-103,-70,-129],[-41,-124,-38,-103],[-9,-147,33,-154],
    [16,-130,17,-106],[54,-134,91,-114],[76,-110,68,-87],[104,-105,134,-86],[111,-72],
    [145,-67,150,-39],[126,-46],[128,-27,145,-15],[124,-9],[164,-1,158,25],
    [135,20],[143,43,117,50],[139,66,138,84],[106,77],[98,105,69,100],
    [77,123],[41,121,25,105],[11,127,-3,140],[-13,124,-22,105],[-46,132,-75,123],
    [-62,107],[-113,111,-129,84],[-107,80],[-143,66,-146,49],[-126,55,-113,37]
  ].map(cmd=>cmd.map((n,j)=>j%2?null:{
    x:n,y:cmd[j+1],weight:smooth((Math.hypot(n,cmd[j+1])-103)/51),
      lag:Math.atan2(cmd[j+1],n)
  }).filter(Boolean));
  M.rigs.hokori=(c,o,pin)=>{
    const b=A.brush(c,o),{at,p,e,l,g,r,pair,star,fine,detail}=b;
    const {u,beat,state,action}=o, strength=o.strength??1, amp=o.amp;
    const force=strength*min(1.15,amp);
    const act=(key,...keys)=>action===key?force*wave(u,...keys):0;
    const cast=v=>state===v?o.amount:0;
    const ram=act('ram',.468,.55,.572,.806),pre=act('ram',.125,.30,.457,.509);
    const hit=act('hit',.124,.22,.237,.53),coil=act('shrink',.101,.297,.646,.896);
    const roll=act('roll',.06,.178,.81,.96),spin=action==='roll'?smooth((u-.156)/.661)*strength:0;
    const look=act('look',.067,.192,.312,.451)-act('look',.414,.547,.717,.91);
    const breeze=act('drift',.068,.286,.693,.962),lift=cast('float');
    const flight=action==='calm'?smooth((u-.34)/.66)*strength:0;
    const water=cast('wet'),fire=cast('fire');
    const calm=action==='calm'?smooth((u-.046)/.247)*strength:0;
    const recoil=action==='ram'?pulse(u,.57,.965,2.37)*force:
    action==='hit'?pulse(u,.217,.84,3.19)*force:0;
    const mood=(id,auto)=>o.manual?+(o.mood===id):min(1,auto);
    const sleepy=max(mood('sleepy',0),cast('sleep'));
    const happy=mood('happy',calm+lift+.81*breeze+cast('flower'));
    const hurt=mood('pain',hit+fire*.77);
    const wow=mood('wow',lift*.54+fire+cast('light')+.54*ram);
    const worry=mood('worry',coil+pre*.7+water);
    const sway=amp*(1-sleepy);
    const squash=.325*pre+.22*hit+.13*water+.084*recoil;
    const diameter=1-.29*coil-.52*flight;
    const wide=diameter*(1-.054*pre+.28*ram+.08*hit+.015*sway*sin(beat*3));
    const high=diameter*(1-squash-.16*ram+.062*lift-.024*sway*sin(beat*3+.2));
    const wind=breeze+.85*flight+.61*ram+.5*lift-.56*hit;
    const x=11*sin(beat*2+o.phase)*sway+32*look+78*pre-189*ram+97*hit-22*recoil-
      178*sin(spin*PI)*roll-103*breeze+18*sin(beat*4)*breeze-282*flight;
    const bob=14*sway*(1+sin(beat*3+o.phase))*(1-min(1,roll+pre+coil+water));
    const y=-151*high-bob-28*ram-23*hit-12*roll-68*breeze*(1+.49*sin(beat*2))-212*flight;
    const rotation=.072*sway*sin(beat*2-.33)-.22*ram+.41*hit+.12*look+.32*wind+
      .16*recoil-PI*2*sin(spin*PI)**2;
    pin('foot',0,0);pin('body',x,y);
    c.save();
    c.globalAlpha*=1-smooth((flight-.68)/.32);
    if(o.ownShadow){
      // 画面上の水平移動へ追従させ、上昇中も影は床に置く。
      const size=1+o.amount*(state==='small'?-.42:state==='big'?.2:0);
      const floor=335*o.float*(o.altitude??.235)*(1+.043*sin(beat*3+o.phase))/size;
      const radius=149*wide*(1-.21*breeze-.24*flight);
      at(x,floor,[1,.085],0,()=>{
        c.globalAlpha*=max(.07,.29-.14*o.float-.085*breeze-.15*flight);
        e(0,0,radius,radius,r(0,0,radius,'#2a1328','#462139af','#49233b00'));
      });
      pin('shade',x,floor,true);
    }
    at(x,y,[wide,high],rotation,()=>{
      // 先端は運動の反対側へなびき、芯が止まっても繊維は少し遅れて整う。
      function tuft(pt){
        const {x,y,lag,weight}=pt;
        const ruffle=weight*(sway*(7*sin(beat*5+lag*4)+3*sin(beat*8+lag*7))+9*recoil);
        return [x+weight*wind*(18-11*cos(lag))+cos(lag)*ruffle,
          y+sin(lag)*ruffle+weight*(water*21-15*lift+wind*5*sin(lag*5))];
      }
      // 毛先と攻撃点を一致させる。二次曲線を水平に射影し、端点と極値から一番左を採る。
      const dx=wide*cos(rotation),dy=-high*sin(rotation);
      const project=([px,py])=>dx*px+dy*py;
      let prev=tuft(locks[0][0]),edge=prev;
      c.beginPath();c.moveTo(...prev);
      for(let j=1;j<locks.length;j++){
        const [a,b]=locks[j],p1=tuft(a),to=b?tuft(b):p1;
        if(b){
          c.quadraticCurveTo(...p1,...to);
          const left=project(prev),mid=project(p1),right=project(to);
          if(mid<left&&mid<right){
            const t=(left-mid)/(left+right-2*mid),s=1-t;
            const near=[0,1].map(i=>s*s*prev[i]+2*s*t*p1[i]+t*t*to[i]);
            if(project(near)<project(edge))edge=near;
          }
        }else c.lineTo(...to);
        if(project(to)<project(edge))edge=to;
        prev=to;
      }
      pin('tip',...edge);
      c.closePath();
      HV.pen.fs(c,r(-41,-65,197,'#fffaf8','#e5e3fa','#9392b7','#514568'),'#392e47',4);
      p('M-116-18L-94-17L-97-50L-75-36Q-57-82-36-89L-37-68Q-20-107 22-98L10-75Q43-91 71-81L53-65Q99-80 111-50L89-54Q87-26 113-13L96-12L115 28L88 19Q99 60 70 69L65 53Q48 90 25 82L21 70Q-9 99-47 84L-33 68Q-83 83-87 48L-77 49Q-123 30-116-18',g(-33,-81,5,81,'#fffefb','#ccc6e5','#a09ac1'));
      if(detail)for(let i=0;i<20;i++){
        const angle=i*.314+.048*sway*sin(beat*4+i)+.12*wind*cos(i*.314);
        at(wind*7,1,1,angle,()=>{
          if(fine)l('M-7-110Q4-118 6-133','#fff9fe99',2);
          if(i%3)e(0,-99-i%5*10,2.9,2.9,i%2?'#76639c':'#fffefd');
          if(i%4===0)at(0,-113,1,.25*sway*sin(beat*5+i*3),()=>{
            l('M-18-8Q-10-30 0-26T13-43','#69456e',1.8);
          });
        });
      }
      const gaze=4*o.look+10*look-6*ram;
      // 体当たりの一瞬だけは瞳を開く。綿毛を広げても視線が標的から外れない。
      const open=max(.04,(1-o.blink*(1-min(1,ram)))*(1-.94*hurt-.55*sleepy-.41*worry-.82*happy+.18*wow));
      pin('head',0,-143);pin('eyes',gaze,1);pin('eye',gaze,1);
      pair(s=>{
        const tuck=min(1,pre+coil+.52*worry);
        at(s*gaze,1+7*sleepy-4*wow,1,0,()=>{
          e(48,31,26,10,'#f4859977');
          at(45,-24-10*wow+6*pre,1,-.69*min(1,ram+pre)-.43*happy+.34*worry,()=>{
            l('M-16-6Q-3 8 18 3','#554160',4);
          });
          if(hurt>.67)l('M18-9L48 2L20 12','#392844',6.5);
          else if(open>.25)iris(b,42,1,18,24*open,'#493167','#e29bec',.18-.42*pre);
          else l(happy>.65?'M23 6Q42-20 61 6':'M22 3Q38 19 61 3','#372742',5.8);
        });
        at(84-29*tuck+6*ram,55-10*tuck-26*happy+11*wind*s+6*sway*sin(beat*3+s),1,
          -.34*happy+.44*tuck+.3*wind*s,()=>{
          c.translate(-84,-55);
          p('M65 54L70 43Q84 31 87 45Q111 33 101 51Q106 68 85 72Q66 71 65 54Z',g(73,42,84,70,'#f4eef4','#8782b0'),'#4a3864',3);
          pin(s<0?'pawL':'pawR',84,55);
        });
      });
      if(happy>.57)p('M-18 25Q-5 30 17 25Q11 54-10 44Z','#79395f','#362243',3);
      else if(wow>.5)e(0,32,11,13,'#583b66','#362243',3);
      else if(hurt>.47||worry>.52)l('M-16 39Q-4 20 14 37','#392448',4.6);
      else if(sleepy>.49)l('M-7 34Q0 37 7 34','#392448',3);
      else p('M-14 36Q-3 14 12 35Q4 43-14 36','#583b66','#362243',3);
      l('M-35-46Q-7-57 4-87M0-45Q10-57 14-69M-91-6Q-91-13-80-29','#faf9ff',4);
      let i=0;
      for(const [x,y,k] of [[-136,-88,15],[123,91,8],[99,-118,8],[-169,-75,5],[164,-43,11],[9,-69,12]]){
        const flicker=.91+.22*sin(beat*3+i*4.3);
        const offset=amp*6*sin(beat*4+i++)-wind*6;
        star(x+offset,y,k*flicker,'#bc6f47',.26);star(x+offset,y,k*.7*flicker,'#fff29d',.26);
      }
    });
    c.restore();
  };
})(Atlas,Motion);
