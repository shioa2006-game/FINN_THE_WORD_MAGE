/* 「home」と同じ13字。空に昇る帯は二つの距離、地上へ向かう帯は帰る場所ごとに分ける。 */
(() => {
  'use strict';
  const A=window.CineArt, P=HV.pen, R=HV.hash, {PI,sin,cos,pow}=Math;
  const letters=HV.WORD_ORDER.slice(0,13);
  const clamp=x=>Math.max(0,Math.min(1,x)), fade=(x,w)=>clamp(x/w)*clamp((1-x)/w);
  const palette=['#ffbd56','#66edff','#ffd480','#79fbcd','#c49fff','#ff9876'];
  const hues=[0,1,2,3,2,5,4,0];
  // にじみを含む文字と点を小さな1枚にまとめ、色・大きさ・角度で遠近をつける。
  function ink(v){
    return v.cache('*alphabet',g=>{
      for(let n=0;n<78;n++){
        const w=letters[n%13],m=Math.floor(n/13);
        const x=n%13*120+60,y=m*120+60,col=palette[m];
        P.glow(g,x,y,60,col,.37);P.glow(g,x,y,43,HV.WORDS[w].hue,.15);
        P.glyph(g,w,x,y,58,col,4.6,.32);
        P.glyph(g,w,x,y,58,col,3.5,.98);
        P.glyph(g,w,x,y,58,'#fffde2',1.66);
      }
      palette.forEach((col,i)=>{
        const x=i*100+50;P.glow(g,x,775,49,col,.54);P.glow(g,x,775,24,col,.92);
        P.glow(g,x,775,13,'#fffcec',.96);
        P.star(g,x,775,8,'#fffef3');
      });
    },13*120+2,725+100+2);
  }
  // 同じ種の光点は毎コマ同じ数値を使う。字の原画の解放時に表と軌跡も手放す。
  const tables=new WeakMap();
  function pattern(s){
    if(!tables.has(s)){
      // 雨の最小・最大の種は -33 と 719*5+171+823。範囲外の追加にも同じ式を使う。
      const values=Float64Array.from({length:4623},(_,i)=>R(i-33));
      tables.set(s,{sample:n=>values[n+33]??R(n),paths:new Map()});
    }
    return tables.get(s);
  }
  function symbol(c,s,n,col,x,y,r,alpha,angle){
    c.save();c.globalCompositeOperation='source-over';c.translate(x,y); c.rotate(angle); c.globalAlpha=clamp(alpha);
    c.drawImage(s,n%13*120,col*120,120,120,-r,-r,2*r,2*r);
    c.restore();
  }
  function spark(c,s,i,x,y,r,a){
    c.globalAlpha=clamp(a);
    c.drawImage(s,(i%6)*100,725,100,100,x-r,y-r,r*2,r*2);
  }
  const curve=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t*t*t;
  // 文字が通ったあとに残る、ごく細い絹糸のような光。
  function stream(c,s,t,path,N,spread,size,rate,seed,force){
    const [x0,y0,x1,y1,x2,y2,x3,y3]=path;
    c.save(); c.globalCompositeOperation='lighter';
    const {sample:R,paths}=pattern(s);
    // 帯ごとに固有の種。13本の糸は中心線と幅を共有し、揺らぎだけ時刻から求める。
    if(!paths.has(seed))paths.set(seed,Array.from({length:57},(_,l)=>{
      const k=l/56;
      return {x:curve(x0,x1,x2,x3,k),y:curve(y0,y1,y2,y3,k),w:spread*(.08+.92*sin(PI*k*.71)),phase:k*6};
    }));
    const points=paths.get(seed);
    const col=seed%2?'#80dfff':'#ffd985';
    const flow=c.createLinearGradient(x0,y0,x3,y3);
    flow.addColorStop(0,col);flow.addColorStop(.48,col+'bd');flow.addColorStop(1,col+'00');
    c.strokeStyle=flow;
    for(let j=0;j<13;j++){
      c.beginPath();
      const index=seed+j,offset=R(index)*8.3+t*.49,rx=R(index+6),ry=R(index+9);
      for(const p of points){
        const a=offset+p.phase;
        c.lineTo(p.x+p.w*(cos(a)+rx-.5)*.65,p.y+p.w*(sin(a*.97)+ry-.5)*.5);
      }
      c.lineWidth=j<4?spread*.26:1.35;
      c.globalAlpha=force*(j<4?.048:.21);
      c.stroke();
    }
    for(let i=0;i<N;i++){
      const j=i+seed,k=(R(j+222)+t*rate*(.67+R(j+14)*.64))%1;
      const w=spread*(.08+.92*sin(PI*k*.71)),phase=R(j)*8.3+t*.49+k*6;
      const x=curve(x0,x1,x2,x3,k)+w*(cos(phase)+R(j+6)-.5)*.65;
      const y=curve(y0,y1,y2,y3,k)+w*(sin(phase*.97)+R(j+9)-.5)*.5;
      const a=fade(k,.098)*(.75+.24*sin(j+t*2.6))*force;
      const r=(.38+.75*R(j+83)**2)*size*(.28+.85*k);
      const color=hues[j%8];
      if(i%7===0 && r>8){
        symbol(c,s,j,color,x,y,r,a*1.2,.45*sin(j+t*.65));
      }else spark(c,s,color,x,y,r*.39,a*.94);
    }
    c.restore();
  }
  A.rise=(c,v)=>{
    const s=ink(v),t=v.still?5:v.t;
    stream(c,s,t,[216,675,94,342,445,164,482,-95],225,96,33,.102,531,.75);
    stream(c,s,t,[880,671,907,360,1697,470,1710,86],299,94,39,.078,678,.8);
    stream(c,s,t,[530,340,750,227,423,80,200,-94],220,78,31,.093,1043,.72);
    stream(c,s,t,[530,548,647,83,1120,321,1517,-122],513,142,51,.089,1342,.84);
    stream(c,s,t,[530,525,846,78,899,492,1670,28],273,83,35,.072,2071,.75);
    P.glow(c,530,548,196,'#ffbf54',.48+.14*cos(t*3));
    P.glow(c,530,548,78,'#fffacf',.66);
    c.save();c.globalCompositeOperation='lighter';
    // 数枚は観客のそばを通り、字形がくっきり読める。
    for(let i=0;i<11;i++){
      const u=(t*.097+i/11)%1;
      symbol(c,s,i*3,i%5,510+u*1040+sin(i+u*5)*145,570-670*u+106*sin(i*3+u*6),43+61*u,fade(u,.2)*.94,sin(i+t*.5)*.39);
    }
    c.restore();
  };
  const ports=[[700,311],[424,484],[188,625],[706,602],[1020,547],[1220,459]];
  A.rain=(c,v)=>{
    const s=ink(v),t=v.still?6:v.t,{sample:R}=pattern(s);
    c.save(); c.globalCompositeOperation='lighter';
    ports.forEach(([x,y],i)=>{
      const force=.82-.55*clamp((t-7.2-i*.27)/2.6);
      const bright=1+.2*sin(t*2.4-i);
      P.glow(c,x,y,90,i%2?'#81fce3':'#ffc56b',bright*.36*force);
      const x0=[614,444,105,890,1148,1410][i];
      for(let k=0;k<172;k++){
        const j=719*i+k,u=(R(j+91)+t*(.097+.045*R(j+22)))%1;
        const endX=x+(R(j+823)-.5)*(i===3?205:117), endY=y+R(j+91)*40-22;
        const a=fade(u,.14)*force*(.84+.16*sin(j*33+t*2));
        const xx=curve(x0+445*R(j),x0-214+R(j-33)*355,endX+121,endX,u);
        const yy=curve(-85,95+205*R(j+17),endY*.56,endY,u);
        const r=pow(1-u,.84)*(11+R(j+94)*43)+3;
        c.globalAlpha=.15*a;
        c.strokeStyle=palette[j%6];c.lineWidth=Math.max(1,r*.037);
        c.beginPath();c.moveTo(xx,yy);
        c.lineTo(xx+(endX<xx?1:-1)*r*.4,yy-r*.85);c.stroke();
        if(k%10===3)symbol(c,s,j,j%6,xx,yy,r,a*1.36,.35*sin(i+t+j));
        else spark(c,s,j,xx,yy,r*.44,a*.73);
      }
    });
    c.restore();
  };
  A.flights=(c,v)=>{
    const t=v.still?4:v.t,s=ink(v);
    stream(c,s,t,[-64,322,414,-167,758,363,1488,-135],386,134,55,.077,427,.8);
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<48;i++){
      const k=(R(i+933)+t*(.04+.045*R(i)))%1;
      symbol(c,s,3*i,i%6,20+R(i+6)*1540+k*140,800-960*k,25+R(i)*41,fade(k,.16)*.92,cos(t*.44+i)*.46);
    }
    c.restore();
  };
  A.motes=(c,v)=>{
    const t=v.still?4:v.t,s=ink(v);
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<114;i++){
      const k=(t*.051+R(i))%1,x=R(533+i)*1600+sin(t*.66+i)*33,y=960-1080*k;
      if(y>200&&y<605&&x>164&&x<1480)continue;
      spark(c,s,i,x,y,i%15?R(i+748)*19+2:64,fade(k,.17)*(i%15?.76:.42));
    }
    c.restore();
  };
  A.last=(c,v)=>{
    if(v.t>=9.4)return; // 終端へ直接移動したときも、消えた文字の原画を生成しない。
    const t=v.t,s=ink(v),k=v.still?0:t;
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<61;i++){
      const a=clamp(2.9+R(i+232)*4.4-t);
      if(!a)continue;
      const x=1010+R(i)*730-k*10,y=R(i+423)*727+140-k*(32+R(i+1)*60);
      if(i%6===3)symbol(c,s,i,i%5,x,y,33+42*R(i+23),a,sin(i+k*.37)*.26);
      else spark(c,s,i,x,y,4+R(i+86)*49,a*.88);
    }
    const x=1415-14*k, y=447-26*k, a=clamp((9.4-t)*.75);
    P.glow(c,x,y,148,'#ffc571',.23*a);
    symbol(c,s,0,2,x,y,69,a,.26-.025*k);
    c.restore();
  };
  A.quiet=(c,v)=>{
    const a=clamp((10.5-v.t)*.22);
    P.glow(c,1280,160,677,'#ffcf84',.16*a);
    c.fillStyle='rgba(8,13,54,'+(.06*(1-a))+')';c.fillRect(0,0,1600,900);
  };
})();
