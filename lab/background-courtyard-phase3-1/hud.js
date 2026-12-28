/* 本編の札と魔法盤を、書き出し・コマ送りができる一枚の画布上に再構成。 */
window.Desk=((P)=>{
  'use strict';
  const {lg,rr,star,poly,glyph}=P, gold='#d2a35c',ink='#33233e',teal='#164654';
  const verbs={ruf:'うかべる',land:'重くする',gran:'大きくする',sil:'草木をはやす',ig:'燃やす',ak:'ぬらす',cold:'熱をうばう',lumi:'光らせる'};
  function text(c,line,x,y,size,color=ink,max=1520,align='center',serif=false){
    c.fillStyle=color;c.font='bold '+size+'px '+(serif?'"Yu Mincho",serif':'"Yu Gothic UI","Hiragino Sans",sans-serif');
    c.textAlign=align;c.textBaseline='middle';c.fillText(line||'',x,y,max);
  }
  function panel(c,x,y,w,h,kind){
    const dark=kind==='dark',border=dark?'#ffd789':gold;
    const cols=dark?['#274d61','#172740']:kind==='cast'?['#70cab6','#197071','#124760']:['#fffef7','#fff7de','#f3dfb9'];
    rr(c,x,y+4,w,h,16,'#3a203768');
    rr(c,x,y,w,h,16,lg(c,0,y,0,y+h,...cols),ink,3);
    rr(c,x+4,y+4,w-8,h-8,12,null,border,1.6);
  }
  function caption(c,s,res){
    if(!res.speaker&&!res.line)return;
    const top=s.mode==='G'?742:692,h=877-top;
    const name=Folio.data[res.speaker]?.name||res.speaker;
    panel(c,35,top,1530,h);
    panel(c,93,top-35,243,61,'dark');
    text(c,name,214,top-4,28,'#fff6cf',196,'center',true);
    star(c,118,top-4,8,'#fbd47f');star(c,312,top-4,8,'#fbd47f');
    text(c,res.line,106,top+h*.53,34,ink,1376,'left');
    const y=845+3*Math.sin(s.t*4);
    poly(c,[[1501,y],[1527,y],[1514,y+13]],'#a0622f');
  }
  function draw(c,s,res){
    if(!s.ui)return;
    if(s.mode==='F'||s.mode==='G'||s.action==='talk'&&res.line)return caption(c,s,res);
    panel(c,25,23,356,72);
    text(c,'ハルヴェルン魔法学院',51,47,21,'#7a542e',265,'left',true);
    text(c,s.mode==='H'?'中庭　／　魔法の実験':'中庭　／　魔法の稽古',52,74,24,ink,270,'left');
    star(c,346,58,14,'#c9953a');
    panel(c,1280,25,295,58,'dark');
    text(c,s.dusk?'夕暮れ　✦　中庭':'昼　✦　中庭',1427,55,25,'#fff4d4',255,'center',true);
    panel(c,24,676,1552,208,'dark');
    const names=s.selected.map(id=>res.targets.find(x=>x.id===id)?.name).filter(Boolean);
    const whom=names.length>3?names.length+'つの対象':names.join('・');
    for(const [x,w,label,name] of [[46,426,'どれを',whom||'相手を選ぶ'],[486,383,'どうする',Crew.spells[s.spell]]]){
      panel(c,x,694,w,67);
      text(c,label,x+23,729,23,'#8a5f32',104,'left');
      text(c,name,x+w/2+53,729,29,ink,w-161);
    }
    text(c,res.message||(whom?whom+' を　'+verbs[s.spell]:'人やものを押して、魔法を試そう。'),893,727,24,'#fff5d4',414,'left');
    panel(c,1333,694,220,166,'cast');
    star(c,1443,735,17,'#ffeca8');text(c,'となえる',1443,784,35,'#fffde3',185,'center',true);
    text(c,'✦    ✦    ✦',1443,830,21,'#ffe499');
    Object.entries(Crew.spells).forEach(([k,label],i)=>{
      const x=46+i*158.3,on=s.spell===k, w=k==='cold'?'ig':k==='land'?'ruf':k;
      const hue=HV.WORDS[w].hue;
      rr(c,x,776,148,84,10,on?'#ffe49f':'#fffaec',on?'#fabc47':'#9f8466',on?4:1.5);
      const clr=P.mix(hue,ink,.28);
      glyph(c,w,x+30,815,37,clr,2.55);
      if(w!==k)glyph(c,'non',x+41,829,22,ink,2);
      text(c,label,x+96,803,24,ink,88);text(c,verbs[k],x+96,835,18,teal,90);
    });
  }
  function hit(x,y){
    if(x>=1332&&x<=1555&&y>=692&&y<=862)return 'go';
    if(x>=46&&x<1310&&y>=771&&y<=864)return Object.keys(Crew.spells)[Math.floor((x-46)/158.3)];
    if(x>=46&&x<=472&&y>=694&&y<=761)return 'clear';
    return null;
  }
  return {draw,hit,verbs};
})(HV.pen);
