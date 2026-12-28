/* ハルヴェルン魔法学院　石積み・瓦葺きの工房。
   参考画の幅と同じ 1672 を製図の単位とし、呼び出し時に 1600 に合わせる。
   足元の植え込み・敷石・地面に落ちる影は各々別に描く。 */
window.Academy = (() => {
  'use strict';
  const {cos,sin,PI,floor}=Math;
  const TAU=2*PI, stone='#663a2b', ink='#402b31', sun='#fffadc', brass='#87401a';
  function workshop(c,seed){
    // 部品単位で種を分け、生成するフレームの分け方に左右されないようにする。
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const pick=a=>a[floor(rand()*a.length)];
    const at=(x,y,f,s=1,h=s)=>{c.save();c.translate(x,y);c.scale(s,h);f();c.restore();};
    const grad=(x,y,X,Y,...cols)=>{
      const g=c.createLinearGradient(x,y,X,Y);
      cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
    };
    const across=(x,w,...cols)=>grad(x,0,x+w,0,...cols);
    const down=(y,h,...cols)=>grad(0,y,0,y+h,...cols);
    function paint(fill,edge,w=1){
      if(fill){c.fillStyle=fill;c.fill();}
      if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke();}
    }
    function path(d,fill,edge,w=1){
      c.beginPath();form(d);paint(fill,edge,w);
    }
    function form(d){
      c.moveTo(d[0],d[1]);for(let j=2;j<d.length;j+=2)c.lineTo(d[j],d[j+1]);
      c.closePath();
    }
    const line=(x,y,X,Y,col,w=1)=>{
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,col,w);
    };
    const ellipse=(x,y,w,h,col,b,l=1)=>{
      c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);paint(col,b,l);
    };
    const disk=(x,y,r,col,b,l)=>ellipse(x,y,r,r,col,b,l);
    const rect=(x,y,w,h,col,b,l=.8)=>{
      if(col){c.fillStyle=col;c.fillRect(x,y,w,h);}
      if(b){c.strokeStyle=b;c.lineWidth=l;c.strokeRect(x,y,w,h);}
    };
    const clip=fn=>{c.save();c.clip();fn();c.restore();};
    const gold=(x,w)=>across(x,w,'#a3531c','#ffde64','#fffac9','#f29c24','#93501e');
    // 目地と独立した種で、石灰岩の節理と貝殻の跡を散らす。
    function limestone(x,y,w,h){
      const keep=seed;
      for(let i=0;i<w*h/148;i++){
        const a=x+w*rand(),b=y+h*rand(),u=rand()-.5;
        const size=1+rand()*8;
        const hue=pick(['#fffcdeb0','#fff5c383','#d8804f42','#98412630']);
        path([a,b,a+.62*size,b+u,a+size,b-.42,a+.37*size,b+1.39],hue);
        rect(a-1,b-1.9,rand()*1.63,rand()*1.42,hue);
        if(i%23===0){
          line(a,b,a+size*.36,b+2,'#79402167',.68);
          line(a+size*.36,b+2,a+size*.43,b+5,'#94552c46',.69);
        }
      }
      seed=keep;
    }
    // 目地の濃い側と光る側を描き分ける。円塔では左右に行くほど石の見付けが細る。
    function blocks(x,y,w,h,course=14,drum=false){
      c.beginPath();c.rect(x,y,w,h);clip(()=>{
        for(let j=0;j<h/course;j++){
          const top=y+j*course,base=top+course;
          let pos=x-rand()*course*1.8;
          const bend=px=>drum?x+w*(.5+.5*sin(PI*((px-x)/w-.5))):px;
          const rise=px=>drum?3.5*((px-x-w*.5)/(w*.5))**2:0;
          while(pos<x+w){
            const right=pos+course*(.89+rand()*.93);
            const a=bend(Math.max(pos,x)),b=bend(Math.min(right,x+w));
            const u=top+rise(a),v=top+rise(b),U=base+rise(a),V=base+rise(b);
            const nick=rand()**3*2+.16;
            path([a,u+nick,a+nick,u,b-.35,v,b,V-.5,a+.4,U],
              pick(['#fff6c75a','#ff9f4833','#fffbe371','#c0652921','#fffceb19','#e1914033','#ffc58733']));
            line(a,u+nick,a+.1,U,'#92452880',.73);
            line(a+.93,u+1,a+.93,U,'#fff8d7bb',1.25);
            line(a,U,b,V,'#95412199',.73);
            line(a,U-1,b,V-1,'#fffbe69e',1);
            if(nick>.65){
              path([a,u,a+nick*1.7,u,a+.8,u+.9,a,u+nick+1],'#7936136b');
              line(b,V-1,b-nick,V-.2,'#85371877',1);
              rect(a+2,U-3,rand()*5,rand()*2,'#fff8c77c');
              path([a+1,u+3,a+rand()*7,u+3.25,a+rand()*3,u+6],'#b565231f');
              line(a+2,u+1,a+4+rand()*4,u+1.12,'#ffd19d9a',.87);
            }
            pos=right;
          }
        }
        limestone(x,y,w,h);
      });
    }
    // 笠石、窓台、軒の平たい縁。
    function ledge(x,y,w,h,shadow=true){
      if(shadow)path([x,y+h,x+w,y+h,x+w+3,y+h+3,x+3,y+h+3],'#6c391b5b');
      rect(x,y,w,h,down(y,h,sun,'#f7d5a6','#e1aa74'),stone,.85);
      line(x+.5,y+.8,x+w-1,y+.8,'#fffee8',1.25);
      line(x+w-2,y+1,x+w-2,y+h-1,'#bd794e',1.4);
    }
    function column(x,y,w,h){
      const a=x-w/2;
      rect(a,y,w,h,across(a,w,'#ffe9c4','#fff6d7','#ffe7c1','#fbd8b1','#ce9d74'),stone,.84);
      for(let j=1;j<4;j++){
        const b=y+j*h/4;
        rect(a,b-h/4,w,h/4,pick(['#fae6c73e','#c8907261','#e8b8792a']));
        line(a,b,a+w,b,'#71391e81',.72);
        line(a,b+1,a+w,b+1,'#ffeac8',.85);
      }
      rect(a,y,w,h,across(a,w,'#dac0ab38','#ffebbf17','#78352235'));
      line(a+3,y,a+3,y+h,'#fffde692',1.27);
      rect(a,y,w,13,down(y,13,'#6e392b7f','#6e392b00'));
      ledge(a-1.3,y+2,w+2.6,3);
      ledge(a-4,y-2,w+8,5);
      ledge(a-1,y+h-17,w+2,3,false);
      ledge(a-3,y+h-14,w+6,12,false);
      ledge(a-4,y+h-3,w+8,3,false);
    }
    function archPath(x,top,r,H,base,point=false){
      c.beginPath();c.moveTo(x-r,base);c.lineTo(x-r,top+H);
      if(point){
        c.bezierCurveTo(x-r,top+.45*H,x-r*.55,top+.22*H,x,top);
        c.bezierCurveTo(x+r*.55,top+.22*H,x+r,top+.45*H,x+r,top+H);
      }else c.ellipse(x,top+H,r,H,0,PI,TAU);
      c.lineTo(x+r,base);c.closePath();
    }
    function archStones(x,y,r,h,d,n=11){
      const pt=(i,k)=>[x-(r+k)*cos(PI*i/n),y-(h+k)*sin(PI*i/n)];
      for(let i=0;i<n;i++){
        const a=pt(i,d),b=pt(i+1,d);
        path([...pt(i,0),...a,...b,...pt(i+1,0)],
          pick(['#faddb2','#ffe8bd','#ffe8c3','#f9cf9d']),'#744633',.8);
        line(a[0],a[1]+.8,b[0],b[1]+.8,'#fffce3',1);
      }
    }
    // 窓の外の青、木枠、背後に透ける書架と灯り。
    function panes(x,y,w,h,nx,ny){
      rect(x,y,w,h,across(x,w,'#161629','#243050','#111c39','#15477a','#231a2e'),ink,1.2);
      rect(x,y,w,h,down(y,h,'#0f0c18da','#0f112b00','#ef94462b'));
      path([x,y+h*.68,x+w,y+h*.23,x+w,y+h*.41,x,y+h*.77],'#65bbf434');
      for(let j=0;j<w*.42;j++){
        const sx=x+rand()*(w-2),sy=y+h*(.6+rand()*.33);
        rect(sx,sy,.64+rand()*1.9,rand()*6,pick(['#ffdb7073','#ff9d20c4','#ffc23243','#86cbea4e']));
      }
      for(let i=1;i<nx;i++){
        const u=x+i*w/nx;
        rect(u-1.35,y,2.7,h,'#aa572b','#361f22',.82);
        line(u-.67,y,u-.67,y+h,'#ffc77a',.88);
      }
      for(let j=1;j<ny;j++){
        const v=y+j*h/ny;
        rect(x,v-1.25,w,2.5,'#ab5a29','#341720',.85);
        line(x,v-.85,x+w,v-.85,'#ffd894',.88);
      }
      rect(x,y,w,h,null,'#592b21',1.6);
    }
    function lancet(x,y,w,h,lit=false){
      const a=w*.5,cap=w*.72;
      archPath(x+2,y-2,a+5,cap+4,y+h+5,true);paint('#65391d65');
      archPath(x,y-5,a+5,cap+5,y+h+1,true);paint('#ffe5b6',stone,1);
      archPath(x,y-2,a+2.4,cap+2,y+h,true);paint('#8e5631',sun,1.2);
      archPath(x,y,a,cap,y+h,true);
      clip(()=>{
        panes(x-a,y,w,h,2,3);
        if(lit)rect(x-a,y,w,h,down(y,h,'#ffd11f88','#fff7bebd','#ffac569b'));
        line(x,y+h/3,x-a,y,'#eaad69',1);
        line(x,y+h/3,x+a,y,'#eaad69',1);
      });
      archPath(x,y,a,cap,y+h,true);paint(null,ink,.9);
      ledge(x-a-5,y+h,w+10,5);
    }
    function orb(x,y,r){
      const g=c.createRadialGradient(x-r*.4,y-r*.55,.5,x,y,r);
      ['#fffdec','#ffec7c','#ffb91e','#98551c','#67321e'].forEach((v,i)=>g.addColorStop(i/4,v));
      disk(x,y,r,g,'#391b24',1.1);
      disk(x-.36*r,y-r*.47,r*.28,'#ffffff');
      ellipse(x+.22*r,y+.53*r,.42*r,.16*r,'#ffd346');
    }
    function lantern(x,y,s=1){
      at(x,y,()=>{
        path([2,-18,6,-10,12,-8,9,10,4,15,0,9,0,-9],'#4a26238a');
        line(0,-20,0,-8,ink,1.8);
        disk(0,-16,2.3,gold(-2,4),ink,.8);
        path([-7,-8,-4,8,0,13,4,8,7,-8],across(-7,14,'#bd6a16','#ffcf4e','#fffbea','#fdcf53','#9c451d'),'#1b1928',1.5);
        for(const d of [-1,1])line(3*d,-9,2*d,8,'#3c2526',1.27);
        path([-9,-8,-4,-12,0,-17,4,-12,9,-8],across(-8,16,'#231e2d','#426498','#161729'),'#141327',1.3);
        ledge(-7,-9,14,1.7,false);
        path([-5,7,5,7,0,14],'#292237','#171429',1);
        disk(0,13,1.4,'#ffb01a',ink,.9);
      },s);
    }
    // 蔦は茎の曲線に小枝を出し、奥の葉・透ける明部・葉脈を異なる向きで重ねる。
    function ivy(x,y,X,Y,r=8,count=28,bow=0){
      const pt=t=>[x+(X-x)*t+bow*sin(t*PI)+2*sin(13*t),y+(Y-y)*t+2*sin(t*16)];
      const leaves=[];
      let [px,py]=pt(0);
      for(let i=0;i<count;i++){
        const u=i/count,[a,b]=pt(u);
        line(px+4,py+5,a+4,b+5,'#432d2590',2.1);
        line(px,py,a,b,'#3b5520',1.55);
        const k=(.8+rand()*.61)*r*(1-.52*u**5);
        for(let m=0;m<2;m++){
          const d=(m?1:-1)*(.22+rand()*1.47);
          const xx=a+k*sin(d)*rand()*1.45,yy=b+k*rand()*.63;
          line(a,b,xx,yy,'#3a5824',1);
          leaves.push({x:xx,y:yy,d,k:k*(.58+.56*rand())});
        }
        px=a;py=b;
      }
      for(let j=0;j<2;j++)for(const f of leaves){
        const a=f.x+(j?0:4),b=f.y+(j?0:5),k=f.k;
        const v=k*sin(f.d),w=k*cos(f.d);
        const col=j?pick(['#145722','#498215','#5e9a22','#96bc1b','#cfe318','#ecf943','#b7dc09']):'#40251270';
        c.beginPath();c.moveTo(a,b);
        c.quadraticCurveTo(a+.23*v-.77*w,b+.23*w+.77*v,a+v,b+w);
        c.quadraticCurveTo(a+.29*v+.88*w,b+.29*w-.88*v,a,b);
        paint(col,j?'#1f4612':null,.59);
        if(j&&k>6)line(a,b,a+.77*v,b+.77*w,'#fff48e86',.86);
      }
    }
    // 円錐の屋根。 一段ごとに円周上の継ぎ目をずらす。裾で反り返る。
    const roofs=[
      ['#c73b42','#ff936e','#ffaaa2','#e95359','#aa304d','#752c50'],
      ['#224687','#8dc1ff','#89bbff','#5280d5','#3454a4','#24294b'],
      ['#8e4288','#d5a4e8','#e6afe9','#c67ed3','#864696','#4b356d'],
      ['#117a71','#58ebc5','#aaf5ce','#45c6ad','#159790','#195975'],
      ['#eb7924','#ffc23b','#ffee87','#ffbf23','#e99020','#b4531b'],
      ['#ab294c','#ff7c8d','#fc95a6','#ee4e6f','#c43559','#7c2d52'],
      ['#28246c','#6779ea','#93acfe','#5e5ad9','#403ca2','#29295b']
    ];
    function cone(r,h,palette){
      const n=Math.ceil(h/10),bottom=r+8;
      const tip=(t,k)=>{
        const width=2+t*(bottom-5)+3*t**11;
        return [width*sin(k),h*t+(6-12*cos(k))*t];
      };
      const contour=()=>{
        c.beginPath();c.moveTo(-1.7,0);
        for(let i=1;i<=n;i++)c.lineTo(...tip(i/n,-PI/2));
        for(let j=-16;j<=16;j++)c.lineTo(...tip(1,j*PI/32));
        for(let i=n;i>=0;i--)c.lineTo(...tip(i/n,PI/2));
        c.closePath();
      };
      // 軒裏には青い影。金の縁は面の方向によって明度を変える。
      ellipse(0,h+6,bottom,11,'#271b32','#22182b',1.75);
      ellipse(0,h+8,bottom-1.8,10,across(-r,2*r,'#795233','#ffe099','#8d5d39','#67422b'),ink,1.5);
      ellipse(0,h+9,bottom-4,8,'#34212c');
      contour();paint(across(-bottom,bottom*2,...palette),'#18122d',2);
      clip(()=>{
        for(let i=0;i<n;i++){
          const d=i/n,D=(i+1)/n,m=4+i*1.55,step=PI/m;
          for(let a=-PI/2-(i%2)*step*.45;a<PI/2;a+=step){
            const p=Math.max(a,-PI/2),q=Math.min(a+step,PI/2);
            const [x,y]=tip(D,p),[X,Y]=tip(D,q),[u,v]=tip(d,p),[U,V]=tip(d,q);
            path([x,y,u,v,U,V,X,Y],pick(['#fffce832','#ffe4d81f','#42094c2e','#3918440e','#3920281a','#ffffff12']),'#291b399e',.93);
            line(x,y,X,Y,'#291327cc',1.2);
            line(x+.9,y-1,u+.95,v+.6,'#ffeeb578',.9);
            line(x+.66,y-1,X-.25,Y-1,'#fffbe875',1.3);
            if(rand()<.46){
              line(u+.55,v+1.75,U-.27,V+1.75,'#19093452',1.8);
              line(x+.86,y-1.82,x+Math.min(5,(X-x)*.68),y-2.2,'#fff5e480',1.1);
            }
          }
        }
        // 減衰する逆光、手前の縦の照り。
        path([-1,0,1,0,-bottom*.22,h,-bottom*.61,h],'#fffce831');
      });
      contour();paint(null,'#211934',1.64);
      line(0,-2,-bottom+5,h-4,'#fff8d4ad',.9);
      path([-5,6,0,-4,5,6],gold(-5,10),ink,1.25);
      orb(0,-5,5.6);
    }
    function tower(x,top,r,h,last,i,lit=false){
      const start=top+h+5,wall=last-start;
      at(x,top+5,()=>{
        cone(r,h,roofs[i]);
        c.beginPath();c.moveTo(-r,h+9);
        c.bezierCurveTo(-r,h-5,r,h-5,r,h+9);
        c.lineTo(r,h+wall);c.lineTo(-r,h+wall);c.closePath();
        c.save();c.clip();
        rect(-r,h,2*r,wall,across(-r,r*2,'#ecd3ae','#fff4d7','#ffe6bd','#f3cfa4','#caa883','#947762'),ink,1.34);
        blocks(-r,h,2*r,wall,12,true);
        rect(-r,h,r*2,wall,across(-r,r*2,'#8041241a','#fffce67e','#fff8d223','#89696906','#3b213754'));
        rect(-r,h,r*2,23,down(h,23,'#290f22c7','#5929383d','#67321c00'));
        c.restore();
        for(let j=0;j<3;j++){
          const y=h+9-j*2.13;
          c.beginPath();c.moveTo(-r,y);c.bezierCurveTo(-r,y-14,r,y-14,r,y);
          paint(null,[ink,'#ffe5a2','#7a4a21'][j],1.78);
        }
        if(i<6){
          const shift=[8,-1,-2,3,4,-5][i];
          const w=[14,15,16,16,15,14][i];
          lancet(shift,h+15,w,wall<88?27:37);
          at(i>=3?r-5:-r+5,h+17,()=>lancet(0,0,16,35),.36,1);
          for(const k of [-1,1]){
            const t=k*(r-1);
            line(t,h+6,t,last-top-5,k<0?'#fff6cf':'#582d34b0',1.4);
          }
        }else{
          for(let j=0;j<2;j++){
            for(const d of [-1,1])at(d*(r-9),h+20+j*90,()=>lancet(0,0,15,42),.6,1);
            lancet(0,h+14+j*90,19,46,!j&&lit);
            if(j===0){
              const l=h+72;
              path([-r-2,l+6,0,l,r+2,l+6,r+2,l+12,0,l+6,-r-2,l+12],gold(-r,2*r),ink,.95);
            }
          }
        }
      });
    }
    function seventh(lit,t){
      tower(836,24,46,96,323,6,lit);
      if(lit){
        const x=836,y=163,g=c.createRadialGradient(x,y,2,x,y,96);
        g.addColorStop(0,'#fff9b7f9');g.addColorStop(.17,'#ffc82193');g.addColorStop(1,'#ff9c2000');
        rect(x-96,y-96,192,192,g);
        at(x,y,()=>path([0,-18,2,-2,13,0,2,2,0,18,-2,2,-13,0,-2,-2],'#fffff4'),.8+.16*sin(t*5));
      }
    }
    // 瓦の流れは棟から軒へ。屋根面の幅を段ごとに補間して、継ぎ目を透視図に合わせる。
    function slate(x,y,w,h,rake,shade=false){
      const n=Math.ceil(h/6.7),unit=h/n;
      const roof=()=>{c.beginPath();form([x+rake,y,x+w-rake,y,x+w,y+h,x,y+h]);};
      roof();paint(down(y,h,'#2c426c','#728fbe','#7596c7','#a1afd3','#45567a'),ink,2);
      clip(()=>{
        for(let i=0;i<n;i++){
          const y0=y+i*unit,y1=y0+unit;
          const pitch=12+6*i/n;
          for(let a=x+pitch*((i%2)*.48-2);a<x+w+pitch;a+=pitch){
            const d=(a-x-w*.5)/w*13;
            const s=rand()*.86;
            const b=y1+s;
            path([a,y0-1,a+pitch-.2,y0-1,a+pitch+d+.28,b-.45,a+d+1.21,b,a+d,b-1],
              pick(['#345ca038','#24448b3d','#fbffe334','#2e266038','#fff5d21d','#effbfe2f','#49428823']),
              '#1e2d5e87',.58);
            line(a+d+1,b-.9,a+d+pitch-1,b-.96,rand()<.56?'#eefbffb2':'#a0c4f281',1.05);
            if(rand()<.33){
              line(a+1,y0+1,a+d+1,b-1,'#fff9e882',1);
              line(a+d+1,b-2.4,a+d+4+rand()*5,b-2.8,'#ffeab8a2',1.56);
            }
          }
          line(x,y0+1,x+w,y0+1,'#34264466',1.6);
        }
        rect(x,y,w,h,across(x,w,'#19306315','#e1feff36','#a9bdf015','#25387436'));
        for(let j=0;j<w*.18;j++){
          const a=x+w*rand(),b=y+h*rand();
          line(a,b,a+1+rand()*5,b-.62,pick(['#ffedc5a8','#ffffff94','#312e5d5c']),.8+rand());
        }
        if(shade)rect(x,y,w,h,'#13214a3d');
      });
      roof();paint(null,'#262136',1.32);
      const a=x+rake;
      for(let j=a;j<x+w-rake;j+=17){
        rect(j,y-2,17,4,down(y-2,4,'#d7eaff','#4966a6'),ink,.92);
        line(j+.5,y-1.55,j+13,y-1.55,'#fffce8',.87);
      }
      rect(x,y+h-1,w,4,down(y+h-1,4,'#dddde6','#42354a'),ink,1);
      line(x+3,y+h-.5,x+w-4,y+h-.5,'#fffcea',1.5);
    }
    function rear(){
      rect(193,347,1286,75,'#f5d6ac',stone,1.35);
      blocks(193,347,1286,75,13);
      for(const x of [188,230,265,311,428,1245,1366,1407,1452]){
        rect(x-15,372,30,42,'#91532d',ink);
        panes(x-12,375,24,35,2,3);
        ledge(x-16,410,32,5);
      }
      rect(193,353,1286,52,down(353,52,'#1c142cb5','#3e1c162b','#ffebc100'));
      ledge(193,417,1286,6);
      slate(184,304,1304,54,40,true);
    }
    function turrets(side){
      const right=side===1,foot=right?1419:245;
      // 外の小塔は奥の屋根から突き出す。
      c.save();c.beginPath();form([foot-60,160,foot+60,160,foot+60,331,foot,341,foot-60,325]);c.clip();
      tower(foot,197,34,70,352,right?5:0);
      c.restore();
      line(foot-34,332,foot,341,'#633725',1);
      line(foot,341,foot+34,335,'#633725',1);
      tower(right?1292:368,166,40,82,421,right?4:1);
      tower(right?1162:494,120,44,98,421,right?3:2);
      const p=right?1292:368,q=right?1162:494;
      for(const j of [-1,1]){
        ivy(p+j*29,414,p+j*35,273,8,37,j===1?-2:10);
        ivy(p+j*26,329,p-j*15,339,8,15,0);
        ivy(p+j*34,410,p-j*8,408,7,12,j*6);
        ivy(q+j*31,327,q+j*36,j<0?245:232,7,24,j*7);
      }
      ivy(p+23,358,p+9,387,6,9,4);
    }
    // 外観の尺度を示す扉。框、鏡板、蝶番、アーチの欄間。
    function door(x,y,w,h){
      at(x,y,()=>{
        archPath(2,-104,48,32,0);paint('#5b392a',ink,1);
        archPath(0,-99,42,26,0);paint('#502a25','#2d1521',1.42);
        archPath(0,-96,40,26,-82);
        clip(()=>{
          rect(-40,-97,80,20,across(-40,80,'#5b3224','#8e4c1f','#ffb730','#874016','#4c201b'));
          for(let j=-4;j<5;j++){
            const u=j*11;
            rect(u-1.25,-98,2.5,20,'#763f26','#281521',.8);
          }
          line(-39,-88,39,-88,'#422029',2);
        });
        rect(-40,-80,80,80,across(-40,80,'#653624','#a6562e','#833c22','#a05329','#6f3621'),ink,.85);
        for(const d of [-1,1])at(0,0,()=>{
          rect(1.5,-79,38,78.5,down(-79,78,'#56291f','#945a39','#ae5d35','#804125'),'#210e16',1.16);
          for(let j=0;j<42;j++){
            const a=rand()*37+1.9,v=-78+rand()*67;
            line(a,v,a+rand()*.42,v+rand()*9,pick(['#ffd98444','#52232066','#d6611636']),.65);
          }
          for(const a of [6,23])for(const [v,h] of [[-69,36],[-26,19]]){
            const b=a+13;
            rect(a-.9,v+.9,14.7,h+1,'#d39954');
            rect(a,v,13,h,across(a,13,'#673622','#a95c35','#914225','#803a23'),'#421c18',1);
            line(a+4,v+3,a+4.5,v+h-1,'#e89f5a48',.94);
            line(a+8,v+1,a+7.8,v+h-6,'#57220d4c',.92);
            line(a+2,v+1.3,b-1.2,v+1.3,'#491d0e',2.16);
            line(b-1.2,v+1,b-1.3,v+h-1,'#f2924766',1.4);
            line(a-1.6,v,a-1.6,v+h,'#ffca7c8a',.84);
            line(a-1,v+h+1.6,b+.8,v+h+1.6,'#f5ba7e',.97);
          }
          rect(1,-36,3,11,gold(1,3),'#2e1924');
          orb(2.6,-31.5,2.85);
          for(const yy of [-68,-12])rect(37.6,yy,2,7,'#392631',brass);
        },d,1);
        line(0,-97,0,0,'#2f1523',3);
        line(.9,-92,.9,-1,'#ffcf70',.6);
        line(-43,-80,43,-80,ink,3);
        line(-39,-79.35,39,-79.35,'#c4843b',.8);
        line(-42,-.7,42,-.7,'#482020',1.8);
      },w/84,h/100);
    }
    // 左右の二連窓。小さな四葉飾りに透かし格子を重ねる。
    function tracery(x,y){
      at(x,y,()=>{
        archPath(3,0,36,39,106,true);paint('#7840217a');
        archPath(0,-2,35,38,99,true);paint('#fff1cd','#67402d',1.28);
        archPath(0,1,32,36,99,true);paint('#b78857','#d9975d',.75);
        archPath(0,5,29.5,35,98,true);paint('#453644',sun,1.4);
        const pane=()=>{
          archPath(0,26,13,15,96,true);paint('#271d2f','#e49447',2.6);
          archPath(0,26,12.5,15,96,true);
          clip(()=>{
            panes(-12.5,25,25,71,2,4);
            rect(-13,24,26,22,down(24,22,'#161628','#14173100'));
            for(let i=0;i<7;i++)rect(-10+rand()*18,68-rand()*4,.6+rand()*1.8,3+rand()*5,pick(['#ffe199b3','#c97135','#655023']));
            line(-12,72,12,72,'#935b31',.95);
            line(-12,78,12,78,'#c57736',1.65);
          });
          c.beginPath();c.moveTo(-12,38);c.bezierCurveTo(-11,33,0,32,0,42);c.bezierCurveTo(0,32,11,33,12,38);paint(null,'#d6994c',1.6);
          line(-11,43,11,43,'#ffce7a',1);
          line(0,40,0,95,'#efa24a',1.4);
        };
        for(const k of [-1,1]){
          at(k*15,0,pane);
          line(k*29,39,k*29,96,'#ffe6bd',1.24);
          c.beginPath();c.moveTo(k*29,42);c.bezierCurveTo(k*31,26,k*16,17,k*12,22);
          c.quadraticCurveTo(k*7,23,0,35);
          paint(null,'#ffe3ad',2.2);
        }
        rect(-1.7,38,3.4,58,'#ffe6b7','#90491d',.6);
        disk(0,17,10,'#c89161',sun,1.9);
        for(let i=0;i<4;i++)disk(4.5*cos(i*PI/2),17+4.5*sin(i*PI/2),3.55,'#1b182a');
        disk(0,17,4,'#293054');
        disk(-2,14,.9,'#ffe197');
        ledge(-35,96,70,5);
        ledge(-38,100,76,8);
        for(const d of [-1,1]){
          line(d*21,101,d*21,108,'#875829',.68);
          line(d*29,17,d*23.5,22,'#8c5933',.81);
          line(d*31,41,d*35,41,'#8c5933',.81);
        }
      });
    }
    function medallion(){
      at(836,360,()=>{
        // 刻んだ外枠と鉛線の向こうに、八つの星と本。
        disk(3,3,42,'#63331358');
        disk(0,0,42,'#ffe5bf','#7f4a2b',1.4);
        disk(0,-1,39.5,null,'#fffceb',2.46);
        disk(0,0,37.5,'#995620','#ba7c46',1.2);
        disk(0,0,34.7,'#133585',ink,1.6);
        for(let i=0;i<16;i++){
          c.save();c.rotate(i*PI/8);
          path([0,0,-6.2,-32,0,-34,6.3,-32],
            down(-33,26,i%2?'#15529c':'#153c79',i%2?'#1e9cd6':'#2959b3','#102751'),'#211537',.85);
          if(i%2===0){
            path([0,-33,5.8,-23,1.9,-16,0,-12,-4,-18,-6,-23],gold(-6,12),'#5a3216',1);
            line(0,-15,0,-30,'#ad4a22',.98);
            line(0,-30,4,-23,'#fff4b7',.9);
            path([-2,-24,0,-29,2,-24,0,-20],'#ffca33');
          }else {
            path([0,-32,1.35,-28,0,-21,-1.4,-28],'#ffd675');
            disk(0,-28,.72,'#fff');
          }
          c.restore();
        }
        for(const d of [16,23,30])disk(0,0,d,null,'#3d144166',.65);
        disk(0,0,34.7,null,'#ffc658',1.55);
        for(const d of [-1,1])at(0,1,()=>{
          path([0,-9,16,-11,18,10,0,13],'#b04a17','#2a1b30',1.3);
          path([0,-9,16,-11,16.5,10,0,11],'#f9b924','#3f272b',.8);
          c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(6,-12,14,-9);c.lineTo(14,9);
          c.quadraticCurveTo(5,6,.5,10);c.closePath();paint(across(0,14,'#f5c587','#fffcd7','#fff6e4','#f6d5ac'),'#98501d',.7);
          for(let i=-6;i<8;i+=2)line(2,i+.6,11,i-.18,'#ba623694',.62);
          line(.68,-8,.68,10,'#985329',.82);
          line(13,-8,13,7,sun,1);
        },d,1);
        line(-.25,-7,-.25,9,'#fff',1.38);
      });
    }
    function compass(x,y){
      at(x,y,()=>{
        function rim(shift){
          const color=shift?'#7b3a18':'#ffbf31';
          c.save();if(shift)c.translate(.8,1.23);
          disk(0,0,18.5,null,color,1.93);
          for(let j=0;j<6;j++){
            c.rotate(PI/3);
            line(0,0,0,-22,color,1.28);
            path([-2.42,-18,0,-5,2.42,-18],null,color,1);
            disk(0,-19.7,1.28,color);
          }
          line(-22,0,22,0,color,1.38);
          line(0,-25,0,46,color,2.41);
          c.restore();
        }
        rim(true);rim(false);
        for(const v of [-25,0,23,38,48])orb(0,v,v===0?3.38:2);
        for(const [a,b] of [[-18,-27],[20,-22],[25,-4],[12,-31]]){
          path([a-3,b,a-1,b-1,a,b-5,a+1,b-1,a+3,b,a+1,b+1,a,b+4,a-1,b+1],'#f7b03d','#77371c',.56);
        }
      });
    }
    function hall(){
      // 桁下から日陰を短く落とし、入口に向かって石の明度が上がる。
      const left=452,w=768;
      rect(left,351,w,177,across(left,w,'#d9b685','#fff0cf','#fee0bc','#fff3d8','#ffe7b9','#ffdaae','#e6be97'),ink,1.44);
      blocks(left,351,w,177,14);
      rect(left,361,w,65,down(361,65,'#3720349f','#8e59321b','#f5972000'));
      for(const d of [-1,1]){
        const x=836+d*384;
        rect(x-(d<0?0:6),358,6,165,'#d1aa81','#6a3b26',1.16);
        line(x-d*3,362,x-d*3,520,'#fffad9',1.4);
        ledge(x-(d<0?1:10),357,11,11);
      }
      for(let i=0;i<30;i++)rect(458+i*25,362,6,6,'#6f452c',stone,.8);
      slate(436,304,800,54,116);
      ledge(443,362,786,3.7);
      for(const x of [558,661,1011,1114])tracery(x,388);
      // 中央の破風と出入口。
      path([729,361,843,299,970,365,962,394,959,514,727,518],'#44233060');
      path([716,357,836,299,956,357,956,519,716,519],across(716,240,'#f8cda2','#fff5d7','#ffe6b9','#fdd7ac'),stone,1.07);
      clip(()=>blocks(716,299,240,220,14));
      path([717,370,836,311,955,370,955,388,836,318,717,383],down(309,71,'#633c2b89','#58392720'));
      for(const d of [-1,1]){
        at(836,0,()=>{
          path([0,299,116,356,127,356,127,363,117,363,117,369,0,311],down(311,55,'#ffe9bd','#dab088','#fff7d6'),ink,1.05);
          line(0,305,116,362,'#734422',1.23);
          line(0,310,116,367,sun,1.78);
          path([-1,296,116,354,128,354,128,359,116,359,-1,302],'#ffe1b4',ink,.92);
          line(0,297,116,355,'#fffef1',2.12);
          ledge(60,401,64,7);
          ledge(63,411,53,4.4);
          line(84,402,84,408,'#733e28',.7);
          line(107,402,107,408,'#733e28',.7);
        },d,1);
      }
      archPath(841,400,63,37,512);paint('#5c2e1882');
      archPath(836,400,61,37,512);paint('#ffe4ba',stone,1.3);
      archStones(836,436,54,28,8,13);
      archPath(836,407,53,29,512);paint('#b2815a',sun,1.95);
      archPath(836,410,49,27,512);paint('#402839','#5b2c1c',1.2);
      door(836,511,86,100);
      for(const d of [-1,1]){
        column(836+d*67,431,16,80);
        lantern(836+d*95,439,.95);
        compass(836+d*78,380);
      }
      medallion();
      for(let j=0;j<4;j++){
        const w=189+24*j,y=511+j*7.77;
        rect(836-w/2,y,w,7.8,down(y,8,'#fff1cc','#d7b498'),'#614635',.92);
        line(836-w/2,y+1,836+w/2,y+1,'#fff4dc',1.4);
        line(836-w/2,y+2.5,836+w/2,y+2.5,'#9a5e43ac',.71);
        for(let k=-3;k<=3;k++){
          const x=836+k*38+(j%2)*14+rand()*8;
          if(Math.abs(x-836)<w/2-6){
            line(x,y+.5,x+.8,y+7.4,'#61463b86',.84);
            line(x+1,y+2,x+1.84,y+7,'#ffe0bdcc',1);
          }
        }
      }
    }
    // 回廊。列柱の間隔・高さを遠くで詰め、軒と二階の窓台は異なる消失線に沿わせる。
    function arcade(){
      const xs=[-67,31,114,181,241,291,331,401,451];
      const ys=[565,559,554,549,545,541,538,538,538];
      const k=[1.1,1,.9,.8,.71,.64,.58,.56,.55];
      const lintel=[441,451,458,464,469,472,474,474,474];
      const front=292,angle=.349;
      const top=x=>260+angle*x;
      const base=x=>355+.22*x;
      // 奥の壁面。開口部から見える窓や扉を先に描く。
      path([-50,375,279,419,452,423,452,536,0,560,-50,560],'#d9b58c',stone,.86);
      clip(()=>blocks(-50,375,514,192,15));
      path([-30,543,455,526,455,539,-30,563],'#ac896d',stone,.88);
      path([-60,555,452,534,452,539,-60,565],'#948584',ink,.88);
      for(const [x,y,b,w] of [[-13,447,526,39],[60,452,522,36],[136,455,520,31],[204,459,520,26],[259,464,518,24],[310,468,517,20]]){
        at(x,0,()=>{
          c.transform(1,.063,0,1,0,0);
          lancet(0,y,w,b-y);
        });
      }
      door(371,536,39,73);lancet(426,454,20,53);
      path([-70,395,457,426,457,459,0,468,-70,484],'#2f23374c');
      path([-70,395,457,426,457,536,-70,555],
        down(416,135,'#261021b4','#36222f74','#422c2539'));
      // 手前の見付けはアーチの弧ごとに構築する。
      for(let j=0;j<xs.length-1;j++){
        const x=xs[j],X=xs[j+1],m=(x+X)/2,b=ys[j+1];
        const s=k[j],r=(X-x)*.5-10*s,H=(j===6?27:45)*s+5;
        const y=lintel[j],Y=lintel[j+1],v=(y+Y)/2;

        const a=j<5?base(x):419,u=j<5?base(X):419;
        path([x,a,X,u,X,Y+1,m+r,v+1,m,v-H+3,m-r,v+1,x,y+1],
          down(a,v-a,'#fff5d1','#f4d19f','#ecc799'));
        archPath(m,v-H,r,H,b);
        clip(()=>{
          // 内輪の迫石には冷たい反射光。
          archPath(m-3*s,v-H+3,r,H,b);
          paint(null,'#66442a',13*s);
          archPath(m+2*s,v-H+9*s,r-6*s,H-9*s,b);paint(null,'#ac7e4fb8',5*s);
          for(const d of [-1,1])for(let n=1;n<=4;n++){
            const angle=n*PI/10;
            line(m+r*cos(angle)*d,v-H*sin(angle),m+(r-11*s)*cos(angle)*d,v-1-(H-13*s)*sin(angle),'#3f272296',.89);
          }
          line(m-r+4*s,v,m-r+4*s,b,'#d7b48e73',3.6*s);
        });
        c.beginPath();c.moveTo(x,a);c.lineTo(X,u);c.lineTo(X,Y);c.lineTo(m+r,v);
        c.ellipse(m,v,r,H,0,TAU,PI,true);c.lineTo(x,y);c.closePath();
        paint(down(a,Math.max(3,v-a),'#edc89e','#fff4ce','#eabf8b'));
        clip(()=>blocks(x,a,X-x,v-a,13));
        archStones(m,v,r,H,10*s+1.5,11);
        if(j>=1&&j<=5)lantern(m,v-.5,s*.96+.1);
      }
      for(let j=1;j<xs.length;j++)column(xs[j],lintel[j],29*k[j],ys[j]-lintel[j]);
      // 上階の窓を、壁の奥行きに応じて少しずつ縮める。
      path([-10,249,front,top(front),front,base(front),-10,base(-10)],'#fde2bb',stone,1.2);
      clip(()=>{
        limestone(0,250,front,160);
        for(let i=0;i<15;i++){
          const x=i*22-4;
          line(x,top(x),x,base(x),'#823e2870',.9);
        }
        for(let j=1;j<5;j++){
          line(-10,260+j*18,front,top(front)+j*11.13,'#83443466',.95);
          line(-10,261+j*18,front,top(front)+j*11.13,sun,.73);
        }
        for(const [x,w] of [[10,35],[72,31],[133,28],[184,24],[229,22],[266,18]]){
          const y=top(x)+18,h=base(x)-y-12;
          at(x,y,()=>{
            c.transform(1,.26,0,1,0,0);
            rect(-w/2-4,-4,w+8,h+8,'#f8ce96',stone,1);
            rect(-w/2-1,-1,w+2,h+2,'#624129',ink,1.34);
            panes(-w/2,0,w,h,3,3);
            ledge(-w/2-5,h+2,w+10,6);
          });
        }
        at(0,260,()=>{
          c.transform(1,angle,0,1,0,0);
          rect(-20,-4,340,65,down(0,60,'#271623b5','#4c202832','#914b2600'));
        });
      });
      at(0,355,()=>{
        c.transform(1,.22,0,1,0,0);
        ledge(-10,-1,308,7);
      });
      // 回廊の棟瓦と軒裏。
      path([-24,208,290,361,289,372,-28,253],'#61719b',ink,1.75);
      for(let j=0;j<7;j++){
        const from=218+j*6.1,to=360+j*1.2;
        line(0,from,290,to,pick(['#7390bc','#4b6088','#9fb8de','#526593']),4.9-j*.46);
        line(0,from-1,290,to-1,'#212647',1.02);
        line(0,from+.69,290,to+.69,'#ffffe5b5',.92);
        for(let i=0;i<11;i++){
          const t=(i*.094+j*.028)%.925;
          const x=t*290,y=from+(to-from)*t;
          line(x,y,x-7+t*4,y+1,'#3928449e',.87);
        }
      }
      for(const [shift,b,col,w] of [[-1,361,'#241b33',1.42],[3,362,'#879ccd',2.3],[37,367,ink,5],[39,366,'#f4dec7',1.9],[44,370,ink,3],[46,372,'#ba8651',1.4]]){
        line(-8,214+shift,290,b,col,w);
      }
      for(let j=0;j<16;j++){
        const x=4+j*18,y=top(x)+4;
        rect(x,y,6,4,'#60412c','#3c2025');
        line(x,y+3,x+3,y+4,'#f7ca89',.82);
      }
    }
    function creepers(){
      ivy(-4,360,288,422,7.6,85);
      ivy(2,363,40,418,7.4,21,12);
      ivy(87,383,129,421,6.7,22,6);
      ivy(153,396,175,429,5,13,3);
      ivy(212,412,244,457,5.4,13,-5);
      ivy(253,413,284,434,7,15,-3);
      ivy(285,420,442,425,6,45);
      ivy(302,425,314,452,6.3,12,-4);
      ivy(355,425,332,461,5.8,11,-2);
      ivy(386,424,405,445,6.1,9,-2);
      ivy(445,422,447,472,5.4,12,-5);
    }
    function wallLeaves(side){
      const left=side===-1;
      ivy(460,367,679,369,4.7,28,1);
      ivy(482,375,471,505,9.5,45,left?13:-5);
      ivy(486,392,453,465,8.5,19,7);
      ivy(479,423,521,464,7.4,13,7);
      ivy(518,373,485,445,10.4,32,-3);
      ivy(520,375,565,383,8,22,13);
      ivy(609,368,596,427,7,24,left?-9:7);
      ivy(604,438,606,477,6.2,13,-6);
      ivy(609,370,653,399,6.7,15,5);
      ivy(683,366,692,380,4,6);
      ivy(456,368,461,412,6.6,10,-2);
    }
    const sidewall=d=>at(d<0?0:1672,0,arcade,-d,1);
    const vines=d=>at(d<0?0:1672,0,()=>{wallLeaves(d);creepers();},-d,1);
    return {rear,turrets,hall,seventh,sidewall,vines};
  }
  const W=1600/1672;
  function part(c,seed,f){
    c.save();
    c.scale(W,W);c.lineJoin='round';c.lineCap='round';
    try{f(workshop(c,seed));}finally{c.restore();}
  }
  function jobs(){
    const steps=[
      a=>a.rear(),a=>a.turrets(-1),a=>a.turrets(1),
      a=>a.sidewall(-1),a=>a.sidewall(1),a=>a.hall(),
      a=>a.vines(-1),a=>a.vines(1)
    ];
    return steps.map((f,i)=>c=>part(c,615+i*17,f));
  }
  const seventh=(c,lit,t)=>part(c,72,a=>a.seventh(lit,t));
  return {jobs,seventh};
})();
