/* 名のない間から天を仰いだ、天球儀の内側。輪の金と書庫の窓の青を残す。 */
(() => {
  'use strict';
  const A=window.CineArt,{sin,cos,PI}=Math,P=HV.pen,R=HV.hash;
  // 天球儀の星雲は大きな光を重ねる。前のカットでは24個ずつ用意する。
  function* build(c,close=false){
    const sky=c.createLinearGradient(0,0,340,940);
    ['#090e2d','#193675','#534c99','#9273ad','#313755'].forEach((col,i)=>sky.addColorStop(i*.25,col));
    c.fillStyle=sky;c.fillRect(0,0,1600,900);
    for(let i=0;i<320;i++){
      if(i&&i%24===0)yield;
      const x=R(i)*1800-100,y=525-250*sin(.0025*x)-x*.18+270*(R(i+13)-R(13-i));
      P.glow(c,x,y,22+R(i+123)*235,i%5?'#3752c8':'#9b76c3',.024+.041*R(i+1056));
    }
    yield;
    for(let i=0;i<2860;i++){
      const x=R(1+i)*1600,y=R(i+8403)*753,r=.36+1.6*R(i+3078)**6;
      c.fillStyle=i%4?'#eeedff88':'#96edffb3';c.fillRect(x,y,r,r);
      if(i%31===0){P.glow(c,x,y,16*r,'#72ceff',.42);P.star(c,x,y,3.15*r,'#fffce6');}
    }
    // 岩肌の重なりと薄雲
    for(let n=0;n<4;n++){
      c.beginPath();c.moveTo(0,900);
      for(let x=-10;x<=1620;x+=9){
        const y=606+85*n+sin(n+x*.009)*80+sin(4*n+x*.027)*20+R(x+n*33)*13;
        c.lineTo(x,y);
      }
      c.lineTo(1600,900);c.fillStyle=['#625c9f','#373977','#242952','#1d1b39'][n];c.fill();
    }
    for(let i=0;i<193;i++){
      const x=R(i)*1880-125,y=432+55*sin(x*.006)+174*R(800-i);
      c.fillStyle=i%2?'#f7adc512':'#a39bfa17';c.beginPath();c.ellipse(x,y,R(i+583)*130+15,R(i+450)*16,-.15,0,PI*2);c.fill();
    }
    P.glow(c,1180,104,692,'#53a6da',.23);
    // 輪郭の外にさらに細い目盛りを刻む。
    c.save();c.translate(close?838:850,close?60:42);c.rotate(close?.41:-.22);
    for (const radius of [758,789,816,944,952,1068]){
      c.beginPath();c.ellipse(0,0,radius,radius*.91,0,0,PI*2);
      c.strokeStyle='#091430'; c.lineWidth=radius===789?49:11; c.stroke();
      c.strokeStyle='#cc9975';c.lineWidth=radius===789?38:4;c.stroke();
      c.strokeStyle='#fff2ac';c.lineWidth=1.8;c.stroke();
    }
    for(let j=0;j<256;j++){
      const a=PI*2*j/256;c.save();c.translate(cos(a)*789,sin(a)*718);c.rotate(a);
      c.fillStyle='#452946';c.fillRect(-18,-1, j%4===0?35:16,2);
      if(!(j%8)){
        c.rotate(PI/4);c.fillStyle='#f9ce91';c.fillRect(-17,-17,34,34);
        c.strokeStyle='#36223f';c.lineWidth=4;c.strokeRect(-17,-17,34,34);
        c.fillStyle='#4acde8';c.fillRect(-9,-9,18,18);P.glow(c,0,0,41,'#1ddeff',.77);
      }
      c.restore();
    }
    c.restore();
    if(close)return;
    for(const side of [1,-1]){
      c.save();c.translate(side===1?0:1600,0);c.scale(side,1);
      for(let j=0;j<10;j++){
        const x=-150+20*j;
        c.fillStyle=['#0d0f26','#323359','#736589','#33305c','#141831'][j%5];
        c.beginPath();c.moveTo(x,0);c.lineTo(235+x,900);c.lineTo(-260,900);c.lineTo(-260,0);c.fill();
      }
      c.restore();
    }
  }
  A.chamberBake={key:'night',build};
  function canopy(c,close){
    for(const _ of build(c,close)){ /* 直接移動時も同じ筆順 */ }
  }
  function backdrop(c,v,close){
    const t=v.still?0:v.t,bright=close?Math.max(0,Math.min(1,(10.5-v.t)*.17)):1;
    if(close){
      const focus=v.cache('focus',g=>{
        const sky=P.canvas(480,270),mini=sky.getContext('2d');
        mini.scale(.3,.3);canopy(mini,true);
        // 大きな画面全体や光点ごとのぼかしはソフトウェア描画時の負担になる。
        // 縮小した遠景だけを一度ぼかし、拡大補間する。filter 非対応時も遠近差が残る。
        const blurred=P.canvas(480,270),blur=blurred.getContext('2d');
        blur.filter='blur(2.85px)';blur.drawImage(sky,0,0);
        g.drawImage(blurred,-36,-20,1672,940);
        sky.width=sky.height=blurred.width=blurred.height=0;
        g.fillStyle='#0717384c';g.fillRect(0,0,1600,900);
        for(let i=0;i<53;i++){
          const x=R(i-4)*1600,y=R(101-i)*790;
          P.glow(g,x,y,14+R(i)*52,'#739de7',.3);
          P.glow(g,x,y,6+R(67-i)*26,'#b8e3ff',.26);
        }
      });
      c.drawImage(focus,0,0);
    }else c.drawImage(v.cache('night',g=>canopy(g,false)),0,0);
    if(v.light&&bright>0){
      P.glow(c,1160,3,749,'#ffd891',bright*(.39+.027*sin(t*1.82)));
      for(let j=0;j<12;j++){
        const x=710-j*135+58*cos(t*.34+j);c.beginPath();c.moveTo(1190,-70);c.lineTo(x,900);c.lineTo(x+66+45*sin(t*.26+j),900);
        c.fillStyle='rgba(255,235,132,'+(.018*bright)+')';c.fill();
      }
    }
  }
  A.chamber=(c,v)=>backdrop(c,v,false);
  A.distant=(c,v)=>backdrop(c,v,true);
})();
