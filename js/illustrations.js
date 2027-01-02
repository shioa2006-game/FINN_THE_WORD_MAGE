/* 物語の挿絵。舞台の人物より上に、小物の手元だけを拡大する。台詞と一緒に閉じる絵は保存しない。 */
((H,P)=>{
  'use strict';
  const {p,e,rr,at,lg,rg,line,star,glow}=P;
  const ink='#241632', gold='#e1a452', rim='#ffeca7';
  const I=H.illustrations={};
  // すべてのポップアップを会話欄を除いた舞台の中央に重ねる。
  // 人物や背景の位置には追従しない。枠と飾りを含む最大寸法で全作品の倍率をそろえる。
  I.window=(g,alpha,draw)=>{
    const {view:{w,h,S,ox,oy},ph}=H.stage;
    const width=w/S,height=(h-ph)/S;
    const scale=Math.min(1.14,width*.58/850,height*.76/428);
    g.save();
    if(g.canvas.id==='view'){
      // 本編のカメラの寄りや揺れは外す。制作室の別画布では拡大・移動を保つ。
      const z=g.canvas.width/width;
      g.setTransform(z,0,0,z,-ox*z,-oy*z);
    }
    g.globalAlpha*=alpha;
    g.fillStyle='#0b0d24a1';
    // 台詞が出る前も背景の明るさに境目を作らない。
    g.fillRect(ox,oy,width,h/S);
    at(g,ox+width/2,oy+height/2,scale,0,()=>frame(g,draw));
    g.restore();
  };
  // 全作品共通の金工枠。原画は中央を原点とする774×387の内側だけを描く。
  function frame(g,draw){
    const halfHeight=193.5;
    rr(g,-401,-198.5,802,418,93,'#0b0b208a');
    const brass=lg(g,-392,-60,389,65,'#8e4950','#ffedaa','#c07835','#fff6cf','#e3aa57','#925143');
    rr(g,-402,-208.5,804,417,94,brass,ink,5);
    rr(g,-396,-202.5,792,405,88,'#2a2549',rim,2);
    rr(g,-387,-halfHeight,774,2*halfHeight,79,rg(g,-98,-70,28,490,'#364a7c','#122044','#10132b'));
    g.save();g.clip();draw();g.restore();
    rr(g,-387,-halfHeight,774,2*halfHeight,79,null,rim,2);
    for(const s of [-1,1])at(g,394*s,0,[s,1],0,()=>{
      for(const k of [-1,1])at(g,0,0,[1,k],0,()=>{
        p(g,'M-2 14L13 42L0 77L-8 41Z',gold,ink,2);
        p(g,'M0 23L5 42L0 55L-3 40Z','#fef1b2');
      });
      e(g,0,0,26,26,'#713545',ink,3);
      e(g,0,0,23,23,'#192041',rim,2);
      for(let i=0;i<8;i++)at(g,0,0,1,i*Math.PI/4,()=>{
        p(g,'M0-22L5-14L0-4L-5-14Z',i%2?'#72d5ce':'#4187b9',gold,1.4);
      });
      e(g,0,0,8,8,rg(g,-3,-5,1,12,'#fff','#ffbe51','#8d3533'),ink,1.6);
    });
  }

  // 荷車の樽と同じ焼き印。崩れる前の二列と、綱を引く一樽を別々に傾ける。
  function barrel(g,x,y,z,angle,n){
    const art=ObjectArt.kinds.barrel;
    at(g,x,y,z,angle,()=>art.draw(g,art.shape(n),{role:'target',lod:2,up:true}));
  }
  function rope(g,stretch,side){
    at(g,59,15,[side,side],-.38,()=>{
      const x=78*stretch, y=-45*stretch;
      const tail='M'+x+' '+y+'Q185 '+(63*stretch)+' 483 0';
      p(g,tail,null,ink,30);p(g,tail,null,'#b87039',24);p(g,tail,null,'#ffdd8e',15);
      // 結い目のうち切れ口に近い側ほどしなる。
      for(let i=0;i<20;i++){
        const u=(i+.4)/20,v=1-u;
        at(g,v*v*x+2*v*u*185+u*u*483,v*v*y+2*v*u*63*stretch,1,.7*v*v*stretch,()=>{
          p(g,'M-6 -12Q4 -7 7 11',null,'#79383b',3.3);
          p(g,'M-11 -10Q-4 -7-2-2',null,'#fff3c1',2.6);
        });
      }
      if(stretch)at(g,x,y,stretch,.4,()=>{
        for(let i=-3;i<=3;i++){
          const pts=[[6,i*3],[-8,i*4],[-12-10*Math.cos(i),i*9],[-34-8*Math.cos(i*3),i*14+7*Math.sin(i)]];
          line(g,pts,ink,6);line(g,pts,i%2?'#ffc56b':'#ffeb96',3.7);
        }
      });
    });
  }
  function broken(g,u){
    const step=H.ease(H.clamp((u-.05)*3,0,1)), drop=H.clamp((u-.11)/.89,0,1);
    g.fillStyle=lg(g,0,-160,0,160,'#4788b1','#fff6c4','#c18955','#724139');
    g.fillRect(-400,-200,800,400);
    for(let i=0;i<34;i++){
      const x=(i*281)%800-400,y=(i*57)%400-200;
      line(g,[[x,y],[x+52,y-74]],'#fffee38c',2+i%4);
    }
    p(g,'M-430 164L394 36V206H-430Z','#643842',ink,5);
    p(g,'M-432 159L386 31',null,'#cd864c',12);
    barrel(g,341,82,3.14,-.03,4);
    barrel(g,164,109,3.3,-.1,5);
    barrel(g,-8-31*drop,133+47*drop*drop,3.3,-.23-.22*drop,2);
    barrel(g,234,-117,3.25,-.14,3);
    barrel(g,54-76*drop,-84+82*drop*drop,3.13,-.23-.38*drop,6);
    barrel(g,-165-66*drop,-16+141*drop*drop,3,-.22-.64*drop,1);
    for(const side of [-1,1])rope(g,step,side);
    glow(g,59,15,128,'#ffba54',step*.57);
    for(let i=0;i<14;i++)at(g,59,15,step,Math.PI*i/7,()=>{
      const d=36+58*(i%3)*drop;
      p(g,'M-2 -9L-4 -27L0 -'+d+'L4 -26Z','#fff3aa');
    });
    star(g,59,15,27*step,'#ffffdc',.16);
  }
  // この一行の送りを止めない。会話の早送りでは切れた直後を最初のコマにする。
  I.rope=()=>{
    const start=performance.now();
    I.lineFrame=g=>{
      const u=H.opts.calm||H.ui.ff?1:Math.min(1,(performance.now()-start)*H.speed/(H.opts.fast?298:754));
      I.window(g,1,()=>broken(g,u));
    };
  };
})(HV,HV.pen);
