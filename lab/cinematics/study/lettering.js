/* 087・090に共通の筆跡と一枚目の名札。腕に書く先端と札の文字を同じ曲線から決める。 */
(() => {
  'use strict';
  const H=window.HandStudy;
  const {path:p,ellipse:e,at,clip,linear:lg,radial:rg,mix,ease,ramp}=H;
  const {sin,PI}=Math, edge='#532419';
  // [秒, 秒, [横, 縦, 筆圧に応じた半幅], 以後は同じ形式のベジェ制御点]。
  // 筆先が通ったところだけに濃淡のある線を置き、最終画は腕と紙で延ばす向きを変える。
  const strokes=[
    [.260,.379,[13,33,.6],[19,39,7],[34,31,3],[76,26,4.3],[86,24,8],[94,25,3],[94,28,1]],
    [.449,.610,[55,3,1],[64,4,7],[65,7,6],[64,11,4.7],[62,37,4.5],[60,81,4.5],[53,94,6],[52,96,5],[46,87,2],[39,81,.7]],
    [.676,.811,[56,35,4.8],[43,54,5.2],[25,73,3],[.5,91,.45]],
    [.908,1.081,[100,46,.75],[106,53,8],[132,47,3.5],[172,43,4],[179,42,5.5],[188,43,4],[188,45,.5]],
    [1.152,1.270,[233,2,.7],[242,8,8],[223,35,4.7],[201,55,.45]],
    [1.314,1.451,[222,31,3],[235,32,5],[255,26,4],[282,22,4.3],[291,20,7],[299,22,4],[299,24,.75]],
    [1.506,1.755,[265,28,4],[258,52,8.5],[238,77,4],[210,97,.9]],
    [1.755,2.035,[210,97,.9],[202,103,1],[215,104,1.6],[254,98,1.5],[285,94,1.2],[338,78,2.8],[365,72,.25]]
  ].map(([a,b,...nodes])=>{
    // 曲線ごとの制御点の間隔で筆速が乱れないよう、長さの表と書き終えた画の輪郭を共有。
    const trace=[nodes[0]],dist=[0];
    for(let k=0;k<nodes.length-1;k+=3){
      for(let n=1;n<=16;n++){
        const t=n/16,u=1-t;
        const pt=nodes[k].map((v,i)=>u*u*u*v+3*t*u*u*nodes[k+1][i]+3*t*t*u*nodes[k+2][i]+t*t*t*nodes[k+3][i]);
        const [x,y]=trace.at(-1);
        dist.push(dist.at(-1)+Math.hypot(pt[0]-x,pt[1]-y));
        trace.push(pt);
      }
    }
    return {a,b,trace,dist,full:strokeShape(trace)};
  });
  // 筆の中心線に沿って両端を取り、折り返しには筆の太さを足す。
  function strokeShape(trail){
    const shape=new Path2D(),rim=[];
    for(const [i,[x,y,r]] of trail.entries()){
      const a=trail[i-1]||trail[i],b=trail[i+1]||trail[i],dx=b[0]-a[0],dy=b[1]-a[1];
      const scale=r/(Math.hypot(dx,dy)||1);
      shape.lineTo(x+dy*scale,y-dx*scale);
      rim.push([x-dy*scale,y+dx*scale]);
    }
    for(const [x,y] of rim.reverse())shape.lineTo(x,y);
    shape.closePath();
    // オのはねで折り重なる縁を丸め、墨だまりを作る。
    for(let i=1;i<trail.length-1;i++){
      const [x,y,r]=trail[i],a=trail[i-1],b=trail[i+1];
      const ax=x-a[0],ay=y-a[1],bx=b[0]-x,by=b[1]-y;
      if(ax*bx+ay*by<.8*Math.hypot(ax,ay)*Math.hypot(bx,by)){
        shape.moveTo(x+r,y);shape.arc(x,y,r,0,2*PI);
      }
    }
    return shape;
  }
  function stroke(g,{trace,dist,full},t,color){
    const length=t*dist.at(-1);
    if(length>=dist.at(-1)){
      p(g,full,color);
      return trace.at(-1).slice(0,2);
    }
    const i=dist.findIndex(d=>d>length);
    const u=(length-dist[i-1])/(dist[i]-dist[i-1]);
    const tip=trace[i-1].map((v,j)=>mix(v,trace[i][j],u));
    p(g,strokeShape([...trace.slice(0,i),tip]),color);
    return tip.slice(0,2);
  }
  function name(g,c){
    let tip;
    for(const part of strokes.slice(0,7))tip=stroke(g,part,1,c);
    return tip;
  }

  // 筆圧が抜け、次の始点へ向かう際は小さく弧を描く。三番目の値は浮かせた高さ。
  function write(g,sec){
    const left=260,top=339,fit=[1.072,.87];
    const map=([x,y])=>[left+fit[0]*x,top+fit[1]*y];
    let tip=[303,317],end=.175,air=20;
    const dye=lg(g,0,0,0,105,'#242342','#302c52','#1b1c3f');
    for(const part of strokes){
      const {a,b,trace:[start]}=part;
      if(sec<a){
        const u=ramp(sec,end,a),[x,y]=map(start),gap=(end===.175?0:9)*sin(PI*u);
        return [mix(tip[0],x,u),mix(tip[1],y,u)-gap,air*(1-u)+gap];
      }
      // 画の境目では速度を残し、最後の払いを滑らかに折り返す。
      const v=(sec-a)/(b-a),brush=v>=1?1:.62*v+.38*ease(v);
      at(g,left,top,fit,0,()=>{tip=map(stroke(g,part,brush,dye));});
      if(sec<=b)return [...tip,0];
      end=b;air=0;
    }
    const up=ramp(sec,end,end+.59),hold=ramp(sec,2.61,4.6);
    return [mix(tip[0],578,up)+23*sin(PI*up)+7*hold,
      mix(tip[1],242,up)-8*sin(PI*up)+5*hold,65*up];
  }

  function face(g,s,fn){
    at(g,1254*s,0,[1-2*s,1],0,fn);
  }
  // 四隅だけを留めた札。指に近い辺ほど内側へ引き込み、中央は反る。
  function sheet(a,b,k){
    const l=315+k, r=939-k;
    const y=87-6*a+k, z=87-6*b+k, u=432+19*a-k, v=432+19*b-k;
    return new Path2D(`M${l} ${y+23} Q${l} ${y-1} ${l+24} ${y}
      C510 ${87+5*a+k} 746 ${88+4*b+k} ${r-24} ${z} Q${r} ${z-1} ${r} ${z+23}
      C${r} 165 ${r-19*b} 254 ${r-14*b} 322 Q${r-11*b} 378 ${r-12*b} ${v-27}
      Q${r-13*b} ${v+2} ${r-42} ${v} C709 ${432-4*b-k} 544 ${432-4*a-k} ${l+42} ${u}
      Q${l+13*a} ${u+2} ${l+12*a} ${u-27} Q${l+11*a} 378 ${l+14*a} 322
      C${l+19*a} 254 ${l} 165 ${l} ${y+23} Z`);
  }
  function spark(g,x,y){
    at(g,x,y,1,0,()=>{
      const star='M0 -12Q2 -2 11 0Q2 2 0 13Q-2 2 -11 0Q-2 -2 0 -12Z';
      p(g,star,lg(g,0,-13,0,12,'#ffb732','#fff5ab','#ffb147','#bc6e2b'), '#c68138',1.1);
      p(g,'M0 -9V0L-7 0Q-2 -1 0 -9M0 0H8Q1 2 0 10Z','#fff6bc');
      p(g,'M-8 0L0 0L0 9Q-1 1 -8 0','#cc802d');
    });
  }
  const wrinkles=[
    [-75,-163,14,.77],[-8,-117,11,.46],[72,-85,11,.64],[104,-36,14,.21],[134,0,12,.42],
    [99,102,13,.40],[57,137,11,.64],[11,98,8,.21],[-27,144,13,.57],[-76,115,19,.57],[-108,-98,14,.66]
  ];
  function wrinklesAt(g,u,side){
    if(!u)return;
    at(g,383+23*u,298+8*u,1,side?-.12:0,()=>{
      g.globalAlpha*=Math.min(1,u);
      // 各しわは一方が陰、もう一方が紙の山の照り。先端は周囲の紙地へなじませる。
      at(g,0,0,[1,.87],-.2,()=>{
        e(g,4,0,111,111,rg(g,0,0,110,'#542e4599','#84566e45','#ad8e9e1d','#b198a200'));
      });
      for(const [i,[x,y,w,weight]] of wrinkles.entries()){
        const len=Math.hypot(x,y)*(1+.025*Math.sin(i+side));
        const t=len*(.36+.64*u), m=w*(.28+.72*u);
        at(g,0,0,1,Math.atan2(y,x),()=>{
          g.globalAlpha*=weight;
          p(g,`M-5 -${m*1.6} L${t} 0 Q${t*.37} 3 8 ${m*1.7} Z`,
            lg(g,0,0,t,0,'#9679858c','#9a758560','#ac869242','#d6929b00'));
          p(g,`M-6 -${m} Q${t*.37} 0 ${t} 0 Q${t*.55} 1 5 ${m*.66}Z`,
            lg(g,0,0,t,0,'#624453','#825a67d8','#a67783a0','#c8949e00'));
          p(g,`M8 -${m*.4} L${t} 0 Q${t*.38} -3 18 -${m*1.5}Z`,
            lg(g,0,0,t,0,'#fffdfc','#ffffff94','#ffffff00'));
        });
      }
    });
  }
  function paper(g,a,b,fade){
    const surface=sheet(a,b,0), border=sheet(a,b,17.5);
    at(g,0,3.7,1,0,()=>p(g,surface,'#482027','#301424',2.7));
    p(g,surface,lg(g,304,221,942,242,'#e7dcd9','#f6f1ef','#f8f4f3','#f5efef','#e6dadb'),edge,3.1);
    clip(g,surface,()=>{
      if(fade<1){
        // 最初の札の印。文字と同時に薄れ、握ったときには外枠と四隅だけになる。
        at(g,627,147,1,0,()=>{
          p(g,'M-39-16Q0-10 39-16Q31-1 39 16Q0 10-39 16Q-32 0-39-16Z',
            lg(g,-24,-16,17,16,'#eddec8','#fff8e0','#ebd2ae'),'#a87551',2);
          p(g,'M-23-5H-10L-22 5H-8',null,'#874b41',2.7);
        });
        // 一枚目の「ケ」にだけある、紙の端までのびる払い（act1、act6）。
        at(g,468,195,1,0,()=>{
          const end=name(g,'#22204c');
          at(g,...end,1,0,()=>{
            p(g,'M1.5 .15C-56 42 -129 94 -235 124C-133 91 -60 41 .5 -1.4Z',
              lg(g,0,0,-233,124,'#24214c','#302855f5','#4b457576','#5a47852e'));
          });
        });
      }
      // 交差した筆画も同じ速さで消すため、上から白紙を重ねる。
      g.save();
      g.globalAlpha*=fade;
      p(g,surface,lg(g,306,214,940,215,'#e3ddea','#f6f5fc','#fefcfd','#f6f3f9','#e8e0ed'));
      g.restore();
      p(g,surface,lg(g,512,96,519,443,'#ffffff49','#f5f6ff10','#9d738217'));
      p(g,surface,null,lg(g,620,85,620,436,'#fffdf0','#fffdf0a5','#ede1d7','#ae7b7066'),6);
      p(g,surface,null,'#66311f',3);
      p(g,border,null,'#fffdf28a',5.4);
      p(g,border,null,lg(g,331,130,917,374,'#696e8e','#9197b0','#747d9f','#7b7994'),3);
      for(const s of [0,1])face(g,s,()=>{
        const v=s?b:a;
        spark(g,355,126-5*v);
        spark(g,355+9*v,394+17*v);
        wrinklesAt(g,v,s);
      });
    });
  }
  Object.assign(H,{write,paper,face});
})();
