/* 大図書館。翼を広げた白い鷺の色ガラスと、辞典へ下りる左右の階段。
   書架の両端を消失点に合わせ、背表紙・棚板・欄干を同じ断面に沿わせる。 */
window.Library = ((P)=>{
  'use strict';
  const {lg,rg,at,p,e,poly,line,rr,mix,star,glow}=P;
  const {sin,cos,PI,min,max,abs,floor,sqrt}=Math, TAU=2*PI;
  const ink='#29182d',wine='#452036',brass='#b57336',gold='#f3bf63',glint='#fff3ae';
  const rand=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function clip(c,d,draw){c.save();c.clip(P.path(d));draw();c.restore();}
  function twins(c,draw){
    for(const side of [1,-1])at(c,side===1?0:1600,0,[side,1],0,()=>draw(side));
  }
  function jewel(c,x,y,r,col){
    e(c,x,y,r,r,lg(c,x-r,y-r,x+r,y+r,glint,brass,'#653342',gold),ink,r*.14);
    e(c,x,y,r*.7,r*.7,rg(c,x-.25*r,y-.31*r,0,r,col,'#255177','#281d43'),gold,.65);
    e(c,x-.24*r,y-.32*r,.2*r,.12*r,'#ffffde',null,0,-.5);
  }
  function ribs(c,d,w,warm=false){
    p(c,d,null,ink,w+2.6);
    p(c,d,null,warm?'#813d2b':'#534054',w);
    p(c,d,null,'#c58a50',w*.65);
    p(c,d,null,'#ffe89b',w*.24);
  }
  // 六片の花の外側に小さな星座を散らす。
  function rose(c){
    at(c,800,150,1,0,()=>{
      const lead='#27345b';
      e(c,0,0,143,143,lg(c,-40,-144,30,143,'#422853','#b37669','#fbe6aa','#856389'),ink,3);
      for(const [r,col,w] of [[139,brass,5],[136,'#ffebb2',2],[133,lead,5],[129,gold,2],[123,lead,8]]){
        e(c,0,0,r,r,null,col,w);
      }
      e(c,0,0,120,120,rg(c,0,13,4,124,'#8cffff','#409ee4','#3153ac','#302964'),lead,2);
      for(let i=0;i<36;i++)at(c,0,0,1,i*TAU/36,()=>{
        p(c,'M-8-127L0-131 8-127 0-122Z',i%3?'#65e1f5':glint,lead,.9);
        line(c,[[-2,-143],[0,-133]],'#5b4057',1);
        if(i%3===0)star(c,0,-138,4,glint);
      });
      for(let i=0;i<12;i++)at(c,0,0,1,i*PI/6,()=>{
        const hue=i%2?'#74f7ff':'#ffdb91';
        p(c,'M0-120C-33-110-31-93 0-67C31-93 33-110 0-120Z',lg(c,0,-120,5,-69,'#7bb9fa',i%2?'#1456b4':'#6451b3','#3dace7'),lead,3.7);
        p(c,'M0-116Q-34-102 0-75Q34-102 0-116Z',null,'#f9db95',1.8);
        p(c,'M0-112Q-17-103-6-94L0-80L6-94Q17-103 0-112Z',hue,lead,1.1);
        p(c,'M0-109L3-99 0-89 -4-99Z','#fffff4');
        star(c,0,-99,6,'#fffad9');
        at(c,0,0,1,PI/12,()=>{
          p(c,'M0-118Q-22-96 0-76Q22-96 0-118Z',lg(c,0,-115,0,-75,'#a8f6ee','#42aecf','#3060ba'),lead,2);
          line(c,[[0,-117],[0,-69]],lead,1.5);
          e(c,0,-97,3.7,4,gold,lead,.8);
          star(c,0,-83,7,glint);
        });
      });
      e(c,0,0,73,73,rg(c,1,19,1,78,'#90ebff','#427ace','#272d71'),lead,4);
      for(const r of [70,74,77])e(c,0,0,r,r,null,'#ffe89f',r===70?1:1.7);
      for(let i=0;i<18;i++)at(c,0,0,1,i*PI/9,()=>{
        line(c,[[0,-70],[0,-24]],'#163668a0',1.1);
        star(c,0,-61,i%3?2.8:6,glint);
      });
      // 司書と同じ長い嘴の鳥。尾羽と開いた本の紙を一つの流れにする。
      for(const s of [-1,1])at(c,0,0,[s,1],0,()=>{
        for(let i=0;i<6;i++)at(c,4,24,1,.118*i,()=>{
          p(c,'M-4 0Q15-56 76-73C72-54 56-25 12-2Z',lg(c,21,-67,31,-2,'#fffde7','#f1fbff','#8cdff4','#7c8fd6'),lead,2.1);
          p(c,'M12-10Q34-45 72-69Q28-36 12-10','#fff9cd');
        });
        p(c,'M0 42Q18 26 49 29L51 40Q26 36 0 54Z',gold,lead,3);
        p(c,'M0 39Q23 19 49 24L45 35Q20 34 0 47Z','#fffdeb',lead,2);
        p(c,'M3 40Q24 28 42 30',null,'#e79249',1.5);
      });
      p(c,'M-19 13Q8 15-6-9C-19-31-4-54 13-40L37-34L11-31Q-2-30 14-9Q27 12 0 33Z',
        lg(c,0,-44,-14,25,'#ffffef','#fffbdb','#bcebf9'),lead,2.7);
      p(c,'M10-39L43-34L10-32Z',gold,lead,1.7);e(c,5,-37,2.6,2.4,lead);
      star(c,-18,-44,10,'#fff9ac');
      glow(c,-15,-45,38,'#fff4d9',.46);
    });
  }
  function lightwell(c){
    box(c,0,0,1600,900,lg(c,0,0,0,510,'#1a143b','#3b3869','#706597','#776098','#cf9390'));
    const r=rand(951);
    for(let i=0;i<580;i++)star(c,386+r()*810,r()*350,r()*2+.42,'#ffefbbad',.33);
    twins(c,()=>{
      for(let k=0;k<4;k++){
        const x=595-k*72;
        ribs(c,'M'+x+' 350V194Q'+x+' 42 '+(x+125)+' -34',k?6:12);
      }
      for(let i=0;i<11;i++)star(c,554+sin(i*1.27)*25,21+i*19,2+i%4,glint);
    });
    // 窓の奥は早朝色の空。七連窓の下へ遠い青を残す。
    clip(c,'M647 440V155A153 153 0 0 1 953 155V440Z',()=>{
      box(c,640,0,320,448,lg(c,0,212,0,436,'#3779c3','#81dbfc','#f5ffff','#ffefcb','#b58794'));
      for(let j=-3;j<=3;j++){
        const x=800+j*44,y=293-abs(j)*17-(abs(j)===3?20:0),w=19;
        at(c,x,y,1,0,()=>{
          const d='M-19 166V29Q-18 11 0 0Q18 11 19 29V166Z';
          p(c,d,lg(c,0,0,0,157,'#365fc1','#95e2fa','#fffde2','#e8ebfe'),'#7a5363',4);
          clip(c,d,()=>{
            for(let j=-4;j<11;j++)for(const s of [-1,1])line(c,[[-20,22*j],[20,22*j+35*s]],'#4478a680',.9);
            for(const q of [-15,15])box(c,q,9,2,165,'#f8dc95');
            p(c,'M-19 31L0 9L19 31L0 77Z',j%2?'#28aacb':'#687fe3','#71516d',1.7);
            p(c,'M0 22L8 36L0 64L-8 36Z','#c8f9ff',gold,1.4);
            star(c,0,38,10,'#ffffce');
          });
        });
      }
      for(let i=0;i<8;i++){
        const x=646+44*i;
        box(c,x-4,146,8,290,lg(c,x-4,0,x+4,0,'#443257','#977475','#ffdb99'));
      }
    });
    rose(c);
    for(const [r,w] of [[151,7],[162,5],[174,11]]){
      ribs(c,'M'+(800-r)+' 468V150A'+r+' '+r+' 0 0 1 '+(800+r)+' 150V468',w);
    }
    // 窓台は光を受けた面、沈んだ彫刻、真鍮の縁取りで床と区切る。
    for(const y of [382,411,423]){
      rr(c,636,y,328,y===382?38:13,3,lg(c,0,y,0,y+17,'#ffd898','#c88565','#714363','#462a49'),'#382746',1.4);
      box(c,640,y+2,320,2,'#eada9a');
    }
    for(let x=642;x<950;x+=22){
      p(c,'M'+x+' 409q-2 -11 10 -17q12 6 10 17Z','#335272',gold,.72);
      star(c,x+10,402,4,glint);
    }
    glow(c,798,364,189,'#b9e8ff',.72);
    glow(c,904,138,163,'#78ddff',.25);
  }
  // 横向きに見た棚の断面。奥の段では棚板の厚みも背の幅も縮む。
  const bays=[-48,208,389,504,579,628], depth=x=>1-.00116*x,
    project=(x,y)=>368+(y-368)*depth(x);
  const leathers=['#894331','#3b6470','#953742','#304775','#7d5437','#633164','#426352','#a66b43','#604453','#425480','#92394f','#7c5e5a'];
  function books(c,x0,x1,base,high,seed){
    const r=rand(seed);
    let k=0,x=x0,tone=floor(r()*leathers.length),h=high*.8;
    while(x<x1-1.1){
      const q=depth(x),w=min(x1-x,(6+12*r())*q),v=project(x,base),u=project(x+w,base);
      if(!k||r()<.39){tone=floor(r()*leathers.length);h=high*(.64+.33*r());}
      const col=mix(leathers[r()<.27?floor(r()*leathers.length):tone],r()>.5?'#daa363':'#21132e',r()*.24);
      const height=(h+high*(r()-.5)*.13)*q, lean=(r()-.5)*.06;
      const slope=(u-v)/w;
      if(w<q*5)break;
      c.save();c.transform(1,slope,lean,1,x,v);
      const rare=r()>.965;
      if(rare&&x+high*q*.88<x1){
        const wide=high*q*.85,thick=q*11;
        for(let n=0;n<3;n++){
          const f=n?leathers[floor(r()*leathers.length)]:col;
          box(c,0,-thick,wide,thick,ink);
          box(c,1,-thick+1,wide-2,thick*.83,mix(f,glint,.21));
          if(r()<.55)box(c,q*4,-thick*.7,wide-q*7,thick*.51,'#d8ad72');
          else for(const a of [.1,.17,.84,.9])box(c,wide*a,-thick,q,thick,brass);
          c.translate((r()-.5)*6*q,-thick);k++;
        }
        x+=wide+q;c.restore();continue;
      }
      const sh=mix(col,'#100e28',.51),lit=mix(col,'#ffb86a',.41);
      box(c,0,-height,w,height,lg(c,0,0,w,0,sh,lit,col,sh));
      box(c,.8*q,-height,w-.8*q,1.25*q,mix(col,glint,.44));
      box(c,1*q,-height+1,q,height-2,'#fff4b62b');
      const gild=r()<.76?'#f3bf6ac7':'#ffebcb80';
      for(const band of (r()>.46?[.08,.14,.78,.86]:[.1,.75,.92]))box(c,.5*q,-height*band,w-q,1.1*q,gild);
      if(w>8*q){
        box(c,q*1.55,-height*.68,w-q*3.1,height*.28,r()>.54?'#200f2899':'#efb8648f');
        for(let m=0;m<3;m++)box(c,2*q,-height*.62+q*3*m,w*.44,.8*q,gild);
        if(k%7===0)line(c,[[w*.3,-height*.76],[w*.8,-height*.44],[w*.5,-height*.23]],'#ffc69077',.9);
        if(r()<.44)star(c,w/2,-height*.3,q*2.7,gild);
      }
      c.restore();k++;x+=w+q*.49;
      if(r()<.071&&x1-x>21*q)x+=q*(4+r()*11);
    }
    return k;
  }
  function sill(c,a,b,y,h,colors){
    const low=project(a,y),high=project(b,y),dh=depth(a)*h;
    c.save();c.transform(1,(high-low)/(b-a),0,1,a,low);
    poly(c,[[0,0],[b-a,0],[b-a,depth(b)*h],[0,dh]],lg(c,0,0,0,dh,...colors),ink,.82);
    c.restore();
  }
  function stacks(c,side,i,level){
    let volumes=0,ms=0;
    at(c,side===1?0:1600,0,[side,1],0,()=>{
      const a=bays[i],b=bays[i+1], y=level?-230:203,rows=level?7:6,ht=level?56:53;
      const seed=i*91+level*95+side*419;
      for(let j=0;j<rows;j++){
        const yy=y+(j+1)*ht;
        if(project(b,yy)<-10)continue;
        sill(c,a,b,yy-ht,ht,['#1a1129','#211429','#753e33']);
        const t=performance.now();
        volumes+=books(c,a,b,yy-5,ht-7,seed+j*41);ms+=performance.now()-t;
        sill(c,a,b,yy-ht,ht*.54,['#110a20a8','#240b2400']);
        sill(c,a,b,yy-6,7,['#ffc173','#873e30','#51202d']);
      }
      sill(c,a,b,518,42,['#3c1930','#873831','#552132','#3c1c35']);
      for(const [yy,h] of [[161,18],[209,16],[521,9],[552,8]])sill(c,a,b,yy,h,['#fac77c','#8d462f','#391d34']);
      const mask=[[a,0],[b,0],[b,project(b,561)],[a,project(a,561)]];
      if(!level){
        poly(c,mask,lg(c,a,0,b,0,'#201835b0','#190b2500','#220d1e42'));
        if(i>0)poly(c,mask,P.a('#685ea3',i*.139));
      }
    });
    return {volumes,books:ms};
  }
  function pillar(c,x,side,i){
    const q=depth(x);
    at(c,x,368,q,0,()=>{
      const shaft=lg(c,-26,0,26,0,'#34172d','#8f492d','#482032','#713333','#cc8452','#42203b');
      box(c,-23,-1330,46,1514,shaft);
      const seed=rand(340+i*8+side);
      for(let j=0;j<155;j++){
        const a=seed()*44-22,b=seed()*740-590;
        line(c,[[a,b],[a+.63,b+8],[a,b+8+seed()*26]],j%2?'#f0aa6959':'#1b0b3080',.62);
      }
      for(let j=-2;j<=2;j++){
        const w=j*7;
        box(c,w-2,-800,4,955,lg(c,w-2,0,w+2,0,'#31162e','#b16b44'));
      }
      for(const y of [-583,-253,-203,-138,111]){
        for(const [v,w,h] of [[0,25,13],[12,30,7],[19,32,5],[23,27,9],[33,23,5]]){
          rr(c,-w,y+v,w*2,h,2,lg(c,0,y+v,0,y+v+h,glint,'#ac6132','#532637'),ink,1);
        }
      }
      for(const y of [-460,-15]){
        p(c,'M-9 '+(y+60)+'l-7 -69l16 -60l16 60l-16 69Z','#43304a',brass,1.6);
        jewel(c,0,y-10,12,'#bcf8e6');
        star(c,0,y-45,6,glint);
      }
      rr(c,-35,146,70,46,2,shaft,ink,2);
      for(const off of [149,154,185])box(c,-34,off,68,2,gold);
    });
  }
  // 読書回廊。手すりには二重の弧と一粒の硝子をはめ込む。
  function gallery(c,i){
    const a=bays[i],b=bays[i+1];
    for(const [y,h,colors] of [[151,78,['#793b38','#401931','#1e1430']],[161,34,['#77312a','#c4713b','#4c2030']],
      [150,9,[glint,brass,wine]],[202,6,[gold,brass,wine]],[212,4,[glint,brass]]])sill(c,a,b,y,h,colors);
    const n=[7,7,6,6,5][i],w=(b-a)/n;
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*w;
      c.save();c.transform(w/40,(project(x+w,94)-project(x,94))/40,0,depth(x),x,project(x,94));
      box(c,-21,0,42,57,'#341b3980');
      p(c,'M-20 0V57M-20 47Q-22 25 0 5Q22 25 20 47M-20 36Q0 51 0 57Q0 51 20 36',null,ink,6);
      p(c,'M-20 0V57M-20 47Q-22 25 0 5Q22 25 20 47M-20 36Q0 51 0 57Q0 51 20 36',null,'#d79351',2.5);
      p(c,'M0 17L7 29L0 40L-7 29Z','#66b7b4',glint,1.35);
      c.restore();
      at(c,x,project(x,178),[w/40,depth(x)],0,()=>{
        p(c,'M-20 0Q-4-24 20 0Q-4 25-20 0Z',null,'#fbc665',1.25);
        star(c,0,0,7,glint);
      });
    }
    sill(c,a,b,87,10,[glint,'#cb8144',wine]);
  }
  // 上階では外側の欄干を踊り場へ曲げる。内側の梁は入口をまたぎ、窓寄りの柱に力を逃がす。
  const landing={left:498,right:605,head:289,foot:500};
  function passage(c){
    const {left,right,head}=landing,mid=(left+right)/2;
    // 柱の奥に残る書架の上へ、回廊と同じ高さの梁と両側の持ち送り。
    const rim=project(left,150);
    for(const [x,side] of [[left,1],[right,-1]])at(c,x,head,[side,1],0,()=>{
      p(c,'M-3 45Q-4 10-32 7L-29-4H11V47Z',lg(c,-30,0,10,0,ink,'#8c4e3e','#48243b'),ink,1.2);
      p(c,'M-29 4Q-3 8 2 35M4 2V41',null,brass,2);
    });
    const wood=lg(c,487,0,625,0,'#35203b','#9d6046','#382540','#864339','#412139','#643035','#271d36');
    p(c,'M484 276V232Q484 171 551 138Q619 174 619 233V276Z',wood,ink,2);
    // 三つのアーチの間に小さな書架と明かりを置き、廊下の奥行きを作る。
    const arch='M513 277V225Q513 191 551 172Q590 191 590 225V277Z';
    clip(c,arch,()=>{
      box(c,511,168,83,113,lg(c,511,0,594,0,'#100f25','#352449','#1f1a3c','#4a2a3c','#120e27'));
      for(const [x,y,k] of [[549,274,.52],[551,275,.74],[552,276,.95]]){
        at(c,x,y,k,0,()=>{
          p(c,'M-39 2V-55Q-39-89 0-106Q39-89 39-55V2L32 2V-55Q32-85 0-100Q-32-85-32-55V2Z',
            lg(c,-36,-23,37,-28,ink,'#c47743','#66344a','#915542',ink),brass,.9);
          for(const side of [-1,1])at(c,side*35,0,[side,1],0,()=>{
            for(const off of [-61,-56,-7])rr(c,-5,off,10,3,1,lg(c,-5,0,5,0,'#653135','#f3ce88','#542233'),ink,.65);
            box(c,-2,-49,1,42,'#e8a05a9a');
            for(let j=0;j<5;j++){
              for(let i=0;i<4;i++)box(c,-10+i*2,-9-j*9,1.6,6,leathers[(i*2+j*3)%leathers.length]);
              box(c,-10,-3-j*9,8,1.2,'#ae7555');
            }
          });
        });
      }
      // 床に落ちた灯火。小さな明かりは喉元の暗い輪郭を残す。
      box(c,512,267,80,11,lg(c,0,267,0,278,'#493544','#d68e63','#a16555'));
      for(let i=-3;i<=3;i++)line(c,[[mid+i*7,267],[mid+i*14,277]],'#311e39',.7);
      for(const y of [269,272,276])line(c,[[513,y],[591,y]],'#f8bc7d',.8);
      // 最奥は折れた通路の片側にだけ灯りを残し、光井戸より暗くする。
      box(c,535,246,32,21,lg(c,536,0,566,0,'#623747','#241831','#21172d'));
      for(let j=0;j<5;j++){
        box(c,535,247+j*4,9,1,'#95614c');
        for(const x of [536,539,541])box(c,x,248+j*4,1.5,2.8,leathers[(x+j)%leathers.length]);
      }
      for(const x of [548,559])line(c,[[x,255],[x,267]],'#79493f',1);
      p(c,'M548 254V249L553 242L559 249V254M550 253V250L553 246L556 250V253',null,'#956342',1);
      e(c,553,251,1.3,2.6,'#ffce7c');
      glow(c,549,252,25,'#ffa94b',.32);
      for(const x of [529,573]){
        line(c,[[x,208],[x,228]],'#251727',2);
        p(c,'M'+x+' 225l4 6-2 7-2 3-2-3-2-7Z','#ffbd63',ink,1);
        e(c,x,233,2.2,4,'#fffadb');
        glow(c,x,232,15,'#ff983e',.67);
      }
    });
    // 門まわりと天球の意匠。縦の線を踊り場の裏で止める。
    for(const w of [0,10,18]){
      ribs(c,'M'+(512-w)+' 273V224Q'+(512-w)+' '+(191-w*.55)+' 551 '+(171-w*.93)+
        'Q'+(591+w)+' '+(191-w*.55)+' '+(591+w)+' 224V273',w===10?6:3.5,true);
    }
    for(const x of [503,600]){
      for(const y of [219,224,265,270])rr(c,x-11,y,22,4,1.2,lg(c,0,y,0,y+4,glint,brass,wine),ink,.8);
      jewel(c,x,238,4,'#a9f5ff');
    }
    p(c,'M490 203Q499 169 551 143Q600 165 613 203',null,'#c98752',1.6);
    for(const side of [-1,1])at(c,551,162,[side,1],0,()=>{
      p(c,'M8 6Q24 8 27 24Q15 20 8 6Z',brass,'#ffdc81',.65);
      p(c,'M7 4Q29 7 33 30',null,gold,1.3);
    });
    jewel(c,551,163,9,'#8deaef');
    p(c,'M547 171L551 181L555 171Z',gold,ink,1);
    // 踊り場。奥の敷居から上段の前縁へ、金糸と木の継ぎ目が続く。
    const edge=[[left-24,project(left-24,150)],[left,rim],[right+10,rim],[right+19,head],[left-9,head]];
    poly(c,edge,lg(c,0,rim-3,0,head,'#7f4545','#f7bf78','#b5784d','#f4d79c'),wine,1.6);
    poly(c,[[left-9,head],[right+19,head],[right+19,head+12],[left-9,head+12]],lg(c,0,head,0,head+12,gold,'#6a2533','#b37658','#4a2137'),ink,1.35);
    for(const y of [head-9,head-5])line(c,[[left-12,y],[right+13,y]],'#74423c',.8);
    const ramp=k=>left+(right-left)*k;
    poly(c,[[528,rim-2],[575,rim-2],[ramp(.8),head+2],[ramp(.22),head+2]],lg(c,0,rim-2,0,head,'#136071','#49a3a0','#23687c'),wine,.9);
    for(const q of [.225,.25,.77,.795])line(c,[[509+85*q,rim-1],[ramp(q),head+1]],glint,.95);
    // 回廊側にだけ折り返す手すり。両端に親柱を立て、出入口の中央は空ける。
    for(const height of [0,33]){
      const points=[[465,project(465,height?87:150)],[477,project(477,height?87:150)],[left,head-height]];
      line(c,points,ink,6);line(c,points,brass,4);line(c,points.map(([x,y])=>[x,y-.8]),glint,1.2);
    }
    for(const i of [0,1,2]){
      const t=i/3,x=477+(left-477)*t,y=project(477,150)*(1-t)+head*t;
      line(c,[[x,y-31],[x,y]],ink,4);line(c,[[x,y-31],[x,y]],brass,2);
      jewel(c,x,y-15,3,'#8de5e1');
    }
  }
  function stair(c){
    const shade='#392639', b=22;
    const {left,right,head,foot}=landing;
    // 梯段の最上段と踊り場に同じ断面を使う。段の高さは奥ほど低い。
    const pos=u=>[384+(left-384)*(1-u)**1.65,head+(foot-head)*u*(.67+.33*u),right-left+(183-right+left)*u];
    const pt=(u,far=0,h=0)=>{const [x,y,w]=pos(u);return [x+w*far,y-h*(.51+u*.49)];};
    const grain=rand(70);
    e(c,476,510,168,21,rg(c,474,512,2,160,'#2b13366e','#381b3c00'));
    for(let j=0;j<b;j++){
      const u=j/b,v=(j+1)/b;
      const [x,y,w]=pos(u),[X,Y,W]=pos(v);
      const light=mix('#a59cbd','#ffd99c',u);
      const a=1.5+v*3.6;
      poly(c,[[x,y-1],[x+w,y-1],[X+W,y+a],[X,y+a]],lg(c,x,y,x+w,y,shade,light,'#be897a',light),shade,.9);
      poly(c,[[X,y+a],[X+W,y+a],[X+W,Y+1],[X,Y+1]],lg(c,0,y+a,0,Y+1,'#5b2840','#ae5b37','#713d43'),shade,1.1);
      // 深い青緑の敷物の両端だけに光を拾う金糸。
      const fold=k=>.44*(x+w*k)+.56*(X+W*k);
      poly(c,[[x+w*.22,y-1],[x+w*.8,y-1],[fold(.8),y+a],[X+W*.8,Y+1],[X+W*.22,Y+1],[fold(.22),y+a]],lg(c,0,y-1,0,Y,'#54a1a0','#457692','#183258','#16375a'));
      for(const edge of [.225,.25,.77,.795])line(c,[[x+w*edge,y-1],[fold(edge),y+a],[X+W*edge,Y+1]],gold,.92);
      for(let k=0;k<5;k++){
        const f=k<2?grain()*.2:.82+grain()*.09;
        line(c,[[X+W*f,y+a-2.4],[X+W*f+grain()*9,y+a-1.9]],'#f8e4bcad',.76);
      }
      line(c,[[X,y+a],[X+W,y+a]],'#ffdda199',1.15);
    }
    // 階段の最下段。広い踏面に光を拾う。
    for(const j of [0,1]){
      const y=502+j*6;
      poly(c,[[382-j*3,y-2],[569+3*j,y-2],[575+3*j,y+6],[377-3*j,y+6]],lg(c,0,y-1,0,y+6,'#edb368','#632c35','#8b4032'),wine,.7);
      box(c,420-2*j,y-1,111+3*j,7,lg(c,0,y,0,y+6,'#488485','#16445c'));
    }
    for(const side of [0,1]){
      const rail=[],base=[];
      for(let j=0;j<=b;j++){
        const u=j/b;
        rail.push(pt(u,side,65));base.push(pt(u,side,-5));
        if(j%2===0){
          const [x,y]=pt(u,side);
          at(c,x,y,.51+.49*u,0,()=>{
            rr(c,-3,-66,6,68,2,lg(c,-3,0,3,0,gold,'#a25836',wine),ink,.95);
            jewel(c,0,-31,6,'#ffe391');
          });
        }
      }
      for(const [pts,w] of [[base,10],[rail,6]]){
        line(c,pts,wine,w+3);line(c,pts,'#aa5a38',w);line(c,pts.map(([x,y])=>[x,y-1.8]),gold,w*.34);
      }
      for(const u of [0,1]){
        const [x,y]=pt(u,side);
        at(c,x,y,u?1:.53,0,()=>{
          rr(c,-9,-78,18,92,2,lg(c,-10,0,10,0,'#713433','#dc8852','#5d2330'),ink,1.1);
          for(const v of [-75,-66,0,8])rr(c,-13,v,26,5,1,gold,wine,1);
          jewel(c,0,-87,12,'#79f7ef');
        });
      }
    }
  }
  function lamp(c,x,y,k){
    at(c,x,y,k,0,()=>{
      for(const w of [11,4])line(c,[[0,-500],[0,-57]],w===4?'#bd764a':ink,w);
      for(let j=0;j<16;j++)rr(c,-4,-75-j*18,8,13,4,null,gold,1.6);
      for(const s of [1,-1])at(c,0,0,[s,1],0,()=>{
        ribs(c,'M0-75C0-50 52-50 47 0Q44 33 1 45',4);
        ribs(c,'M0 40Q39 26 58 30C80 33 68 12 60 23',3);
        p(c,'M30-42Q59-37 54-17Q37-22 30-42Z','#53ceb8',gold,1.8);
        jewel(c,47,5,6,'#c6fff8');
        p(c,'M41 32L45 45L40 62L36 45Z','#84e8d8',gold,1.7);
      });
      for(const angle of [-.6,.6])e(c,0,0,76,22,null,'#ffd979',2.5,angle);
      p(c,'M0-54L28-14 21 21 0 45-21 21-28-14Z',lg(c,-28,0,28,0,'#fc7728','#fffad3','#ffffda','#f89840'),gold,3);
      p(c,'M0-53L12-11 8 23 0 44-9 20-11-12Z','#fffef5');
      for(const y of [-54,42])rr(c,-13,y,26,9,4,lg(c,-13,0,13,0,brass,glint,brass),ink,1.6);
      jewel(c,0,-68,10,'#fffdda');
      p(c,'M0 47L10 65 0 89-10 65Z','#6dedd8',glint,2);
      star(c,0,89,10,glint);
      glow(c,0,0,208,'#ff932f',.54);
      glow(c,0,0,113,'#ff7632',.58);
      glow(c,0,0,61,'#ffdb65',.54);
    });
  }
  function web(c){
    // 図書の間を包む扇状のヴォールト。奥へ行くほど冷たい反射を増やす。
    for(let i=0;i<4;i++){
      const x=bays[i],b=bays[i+1],y=project(b,-230);
      poly(c,[[x,-410],[b,-410],[b,y],[x,project(x,-230)]],lg(c,0,0,0,164,'#392447','#835269','#332145'),wine,1);
      ribs(c,'M'+x+' '+project(x,-230)+'L'+b+' '+y,8);
      if(y>-10){
        const d='M'+b+' '+y+'q-12 -112 116 -186';
        ribs(c,d,8);
        ribs(c,'M'+b+' '+y+'q59 -113 0 -246',4);
      }
    }
  }
  function surround(c){
    twins(c,side=>{
      web(c);
      for(let i=4;i>=0;i--)gallery(c,i);
      for(let i=5;i>0;i--)pillar(c,bays[i],side,i);
      // 天井の隅に星図の一部。真鍮の弧が奥の梁まで連なる。
      clip(c,'M401 -9H556L561 149L401 40Z',()=>{
        box(c,392,-8,173,162,lg(c,395,0,550,129,'#19183f','#223366','#634375'));
        for(let i=0;i<4;i++){
          e(c,394,-21,114+i*16,73+i*13,null,i===2?gold:'#ffdf946a',1.15);
        }
        for(let i=0;i<42;i++){
          star(c,410+HV.hash(i+39)*148,HV.hash(i)*105,i%7?1.15:3.6,glint,.6);
        }
        p(c,'M404 29Q539 79 534 244L580 157Q531 25 406 9Z','#401e42',gold,2);
      });
      // 飛梁の金線と夜色の象嵌。
      p(c,'M551-10H727Q611 45 620 185L624 274H565Q562 91 551-10Z',lg(c,550,0,620,0,'#2a1429','#632e32','#b16341','#4b2941'),ink,2);
      for(let i=0;i<3;i++)ribs(c,'M'+(616-18*i)+' 268V160 Q'+(615-18*i)+' 55 '+(720-28*i)+' -10',i===1?12:5);
      for(let i=0;i<8;i++)star(c,585+i*.16,102+i*17,i%2?3:6,glint);
      for(const y of [171,190,265])rr(c,561,y,72,12,3,lg(c,0,y,0,y+12,glint,'#c58946','#6e3842'),wine,1.5);
      jewel(c,596,137,16,'#9de5ff');
      passage(c);
      stair(c);
      // 奥の柱にしおりを模した学院旗。六塔の字は紋章にだけ用いる。
      at(c,385,0,.94,0,()=>{
        p(c,'M-44-10H44V156L0 214L-44 156Z',lg(c,-44,0,44,0,'#123448','#1e7e86','#399a9c','#17536d','#142e4c'),ink,2.5);
        for(let j=0;j<16;j++){
          const x=j*5-38;
          line(c,[[x,0],[x+2*sin(j),150]],'#e1ddac20',.75);
        }
        p(c,'M-37-4V153L0 200L37 153V-4M-31-4V150L0 187L31 150V-4',null,gold,1.6);
        for(let n=0;n<3;n++){
          const [color,id]=HV.scenes.SIX[n+(side<0?3:0)];
          at(c,0,37+n*49,[side,1],0,()=>{
            e(c,0,0,19,19,'#213652',gold,1.7);
            e(c,0,0,16,16,color,glint,.8);
            P.glyph(c,id,0,0,22,'#fff5bc',2.1);
          });
        }
        jewel(c,0,211,6,'#ffb64d');
      });
      // 鎖の途中から下がる細い飾り。左右で長さを変える。
      p(c,'M49-2Q92 111 139 65Q174 51 191 6',null,ink,2.4);
      p(c,'M49-2Q92 111 139 65Q174 51 191 6',null,gold,1.28);
      for(let j=0;j<6;j++){
        const u=(j+.3)/6,x=49*(1-u)**2+184*u*(1-u)+139*u*u;
        const y=-2*(1-u)**2+222*u*(1-u)+65*u*u;
        const l=12+16*HV.hash(j+side*5);
        line(c,[[x,y],[x,y+l]],'#faa356',1.5);jewel(c,x,y+l,3,'#a9fdff');
        star(c,x,y+l+6,j%2?6:3,glint);
      }
      lamp(c,139,165,.83);lamp(c,449,196,.46);
      for(const [x,y] of [[173,136],[88,181],[449,179],[357,116],[566,314],[613,65]]){
        star(c,x,y,6,glint);glow(c,x,y,24,'#ffda71',.39);
      }
      glow(c,618,303,74,'#ffb381',.20);
    });
    box(c,0,0,1600,518,rg(c,798,294,77,702,'#b3edff3a','#c09ada24','#35245c13','#29163100'));
  }
  function floorboards(c) {
    const r=rand(170),origin=364;
    box(c,0,439,1600,480,lg(c,0,439,0,900,'#5a3446','#9a5643','#cf894e','#723435','#492240'));
    let y=441,n=0;
    const pt=(u,v)=>[800+u*(v-origin)/150,v];
    while(y<900){
      const h=12*((y-origin)/128)**1.6;
      const b=y+h,k=(y-origin)/150;
      for(let x=-2400+n%3*48;x<2400;x+=144){
        const pal=mix('#73403d','#cf874c',r()*.83);
        const v=pt(x,y),w=pt(x+144,y),f=pt(x+144,b),g=pt(x,b);
        poly(c,[v,w,f,g],lg(c,0,y,0,b,mix(pal,'#fff0ab',.17),pal),'#54273b',.85);
        line(c,[v,w],'#ffdf9973',1.4*k);
        for(let j=0;j<10;j++){
          const a=x+r()*70,t=y+r()*h;
          line(c,[pt(a,t),pt(a+28,t+r()*h*.04),pt(a+54,t),pt(a+66,t)],j%2?'#42102f27':'#ffdca434',.53*k);
        }
      }
      y=b;n++;
    }
    box(c,0,435,1600,465,rg(c,789,522,0,829,'#ffc894cc','#eeb68391','#54264388','#261331b3'));
    for(let j=0;j<3;j++){
      const y=436+j*7,w=218+j*13;
      box(c,800-w,y,2*w,7,lg(c,0,y,0,y+6,'#ffedbd','#713648','#956567'));
      box(c,800-w,y,w*2,7,lg(c,800-w,0,800+w,0,'#2a173f90','#fdc8ad7f','#45204f90'));
    }
    for(const x of [145,1455]){
      at(c,x,516,[.46,1],0,()=>box(c,-198,-74,396,442,rg(c,0,145,4,201,'#ff985c7a','#ff8d3500')));
    }
    // 窓の反射を広くぼかし、歩ける帯に局所的な影は置かない。
    box(c,0,449,1600,451,rg(c,801,484,10,428,'#d2eeff69','#bfe4ff30','#ffecd900'));
    at(c,800,700,[1,.335],0,()=>{
      for(const r0 of [525,518,497,480,415,393,380]){
        e(c,0,0,r0,r0,null,'#592030b3',r0===415?21:7);
        e(c,0,-1,r0,r0,null,'#ffdb8dbe',r0===415?14:3);
      }
      for(let i=0;i<48;i++)at(c,0,0,1,i*PI/24,()=>{
        p(c,'M0-511L13-493L0-480L-13-493Z',i%3?'#eec0738c':'#663840a6','#ffd885a1',1.6);
        if(i%3===0){
          const h=i%6?301:381;
          poly(c,[[0,-h],[-43,-114],[0,-40],[43,-114]],'#85443773','#f9d690b3',3);
          poly(c,[[0,-h],[-43,-114],[0,-40]],'#f6cf878c');
          star(c,0,-452,19,'#ffdb86a0');
        }
      });
      jewel(c,0,0,67,'#8fc6bc');
    });
  }
  // 石・木・ガラスの微細な濃淡。幾何形状とは別の粒度で光の散らばりを出す。
  function patina(c){
    const cv=P.canvas(192,192),g=cv.getContext('2d'),r=rand(725);
    for(let i=0;i<9000;i++){
      const x=r()*192,y=r()*192;
      box(g,x,y,.55+r()*2,.6+r()*1.7,i%3?'#ffeaaf39':'#2e133a68');
    }
    c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=.105;
    c.fillStyle=c.createPattern(cv,'repeat');c.fillRect(0,0,1600,900);c.restore();
    for(const side of [1,-1])at(c,side<0?1600:0,0,[side,1],0,()=>{
      e(c,206,510,54,10,rg(c,206,511,5,54,'#261431ae','#36173800'));
      for(let j=0;j<2;j++){
        const x=635+j*137;
        poly(c,[[x,261],[x+58,255],[x-55,449],[x-137,449]],lg(c,0,260,0,449,'#dafaff57','#ffe8ca00'));
      }
      for(let j=0;j<140;j++){
        const x=342+437*r(),y=230+r()*203,h=r()**2*2;
        e(c,x,y,h,h,'#ffecaf92');
      }
    });
  }
  function near(c){
    twins(c,(s)=>{
      // 閲覧席の木の縁。宝石の象嵌と金の葉飾り。
      p(c,'M-10 676L208 743 359 925H-10Z',lg(c,0,677,100,913,'#ce7c48','#72332d','#482433'),ink,3);
      for(let j=0;j<8;j++)p(c,'M-20 '+(695+j*25)+'L'+(191+j*21)+' '+(758+j*26),null,'#ffb56844',2.4);
      p(c,'M-10 681L208 748L351 919M-10 697L200 760L337 928',null,'#ffbf66',2);
      p(c,'M-10 705L193 765L317 919H-10Z',lg(c,0,723,0,920,'#502437','#914332','#301827'),ink,3);
      for(let k=0;k<34;k++){
        const x=43*HV.hash(k*3+11),y=747+125*HV.hash(k*3+23);
        line(c,[[x,y],[x+60,y+19],[x+140,y+43]],k%2?'#ffd5932e':'#210c2c40',.96);
      }
      p(c,'M-9 722L177 780L270 897H-9Z',null,'#cf7a3e',3.6);
      p(c,'M-9 728L172 785L258 895H-9Z',null,brass,1.5);
      for(let i=0;i<3;i++)at(c,25+i*74,768+i*21,1,.3,()=>{
        p(c,'M0-25L29 0L0 25L-29 0Z',wine,brass,2);jewel(c,0,0,11,'#85f2e3');
        p(c,'M0 29Q34 45 8 67Q1 49 0 29Q-25 40-14 56Q-1 53 0 29',brass,gold,1);
      });
      box(c,0,0,800,900,rg(c,798,450,614,949,'#130d2c00','#14072734','#0a0a23a0'));
    });
  }
  const row=(i,side,l)=>c=>stacks(c,side,i,l);
  return {
    back:()=>[lightwell],
    mid:()=>[floorboards,...[4,3,2,1,0].flatMap(i=>[row(i,1,1),row(i,-1,1),row(i,1,0),row(i,-1,0)]),surround,patina],
    front:()=>[near]
  };
})(HV.pen);
