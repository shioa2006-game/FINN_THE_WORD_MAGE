/* 1600×900。舞台の準備を演技の時計から分離し、描いた姿の支点を呼び出し側に返す。 */
window.Stage=((M,P,T,A)=>{
  'use strict';
  const modes={A:'ミルデ村の異変',B:'魔法学院の入学式',C:'ウル語教室の授業',D:'実技訓練',E:'大図書館の騒動',
    solo:'個人',all:'新しい十体',prior:'前回の九体',group:'自由比較',faces:'表情',magic:'魔法反応',field:'探索',still:'図録と演技',gear:'装備',levels:'動作量',quality:'画質'};
  const places={paper:'羊皮紙',navy:'夜紺',white:'白',village:'ミルデ村',hall:'大広間',court:'中庭',class:'ウル語教室',library:'大図書館'};
  const levels=['静止','控えめ','標準','豊か'];
  const quality=['軽量','標準','高精細'];
  const casts={village:['fin','yorn','tilda','cow'],hall:['lotta','nils','fin','odile','morten'],
    court:['brun','fin','mokujin','axel'],class:['lotta','fin','nils','morten'],library:['nils','fin','shimi','hokori','hegel']};
  const scripts=Drama.scripts;
  const ratio=id=>Folio.data[id]?.scale||({cow:.93,mokujin:1,hokori:.355,shimi:.43,shika:1.62,yoroi:1.23})[id];
  const place=s=>scripts[s.mode]?.place||(s.mode==='field'&&!casts[s.bg]?'court':s.bg);
  const duration=s=>scripts[s.mode]?.seconds||6+(s.mode==='solo'&&s.cut>=0?A.hold:0);
  const type=Plays.type;
  const bank=new Map();
  async function build(id){
    const front=HV.pen.canvas(1600,900),back=HV.pen.canvas(1600,900);
    const art={court:Garden,class:Classroom,library:Library}[id];
    for(const part of ['back','mid','front']){
      const c=(part==='front'?front:back).getContext('2d');
      c.lineJoin=c.lineCap='round';
      if(art){
        const {image}=await Rooms.layer(id,part,1600);
        c.drawImage(image,0,0);image.width=image.height=0;
      }else{
        c.save();HV.stage.time='day';HV.scenes[id][part](c);c.restore();
      }
    }
    return {back,front};
  }
  async function prepare(s){
    const id=place(s);
    if(!casts[id])return;
    if(!bank.has(id)){
      if(bank.size>=2){
        const k=bank.keys().next().value,v=bank.get(k);
        for(const im of [v.back,v.front])im.width=im.height=0;
        bank.delete(k);
      }
      bank.set(id,await build(id));
    }
    const v=bank.get(id);bank.delete(id);bank.set(id,v);
    if(s.mode==='C'||s.mode==='E')await Company.prepare((s.mode==='C'?Drama.classroom:Drama.stacks)(0),1);
  }
  function guides(c,{pts:v,bounds:b}){
    c.save();c.setLineDash([6,6]);c.lineWidth=2;c.strokeStyle='#9054cb';c.strokeRect(b.x,b.y,b.w,b.h);c.setLineDash([]);
    for(const path of ['shoulder elbow wrist grip tip','shoulder2 elbow2 wrist2 hand','shoulderL elbowL handL','shoulderR elbowR handR',
      'collar bellRoot bell','base spring target fist tip','mouth bite','finger lock','eyes hat flame','head eyes bill']){
      const a=path.split(' ');
      for(let i=1;i<a.length;i++){
        const p=v[a[i-1]],q=v[a[i]];
        if(p&&q)P.line(c,[[p.x,p.y],[q.x,q.y]],'#d72e46c9',2.5);
      }
    }
    for(const [key,q] of Object.entries(v)){
      const hot=['tip','mouth','finger','lock','bite','fist','bell','sprout','flame'].includes(key);
      P.e(c,q.x,q.y,hot?8:5,hot?8:5,hot?'#ffcb31':q.planted?'#58ec93':'#63e7f3','#132843',2);
    }
    c.restore();
  }
  const widthOf=id=>({brun:1.4,shimi:3.65,shika:1.55,yoroi:1.94,uncle:1.18,borg:1.28,hegel:.82,
    cow:1.81,mokujin:1.45,hokori:2.36,mogo:1.25,morten:.96,odile:.96,tilda:.86})[id]||.91;
  const fit=(id,w,h)=>Math.min(h*(id==='yoroi'?.78:id==='hegel'?.92:1),w/widthOf(id));
  function tag(c,x,y,str,col,dark,n=28){
    if(dark)P.rr(c,x-str.length*n/2-22,y-23,str.length*n+44,46,22,'#14233aea');
    type(c,str,x,y,n,dark?'#fff4dc':col,'center','serif');
  }
  function render(c,s){
    const {t,id,mode,action}=s,models=[],tags=[],scene=scripts[mode],bg=place(s),plate=bank.get(bg);
    const dark=!!plate||bg==='navy',cue=(x,y,text,n)=>tags.push([x,y,text,n]);
    c.save();c.lineCap=c.lineJoin='round';
    c.fillStyle=bg==='white'?'white':bg==='navy'?'#172940':P.lg(c,0,0,0,900,'#fff7df','#fffef7','#f4e5ce');c.fillRect(0,0,1600,900);
    c.save();c.translate(800+s.dx,450+s.dy);c.scale(s.zoom,s.zoom);c.translate(-800,-450);
    if(plate)c.drawImage(plate.back,0,0);
    if(s.zoom<1&&plate)P.rr(c,-4,-4,1608,908,4,null,'#ba9653',8);
    const draw=(who,x,y,h,opts={})=>{
      const a=action==='special'?T.signature(who):action;
      const v={level:s.level,lod:s.lod,gear:s.gear,face:s.face,power:s.power,action:a,t,state:'none',mood:s.mood,flame:s.flame,...opts};
      if(!M.actions[who].includes(v.action))v.action='idle';
      const m=M.draw(c,who,x,y,h,v);
      models.push(m);return m;
    };
    let overlay;
    if(scene){
      const frame=Drama.scene(c,s,draw,ratio);
      overlay=frame.overlay;models.shots=frame.shots;
    }else if(mode==='solo'){
      const d=Folio.data[id],eye=d?(1004-d.eye)/1000:({cow:.62,mokujin:.8,hokori:.53,shimi:.46,shika:.59,yoroi:.85})[id];
      const wide=action==='float'||action==='land'||['big','float','flower'].includes(s.state)||action==='upside'||action==='jump'||s.flame;
      const factor=s.crop==='face'?(d?3.36:1.72):s.crop==='upper'?1.68:1;
      const h=fit(id,1390,wide?552:706)*factor;
      const off=({cow:-.45,shimi:-.62,shika:-.235})[id]||0;
      const local=A.local(t,s.cut);
      const effect=A.result(id,s.state);
      draw(id,800-(s.face?-1:1)*off*h*(factor>1?1:0),factor===1?808:eye*h+(s.crop==='face'?432:274),h,
        {...local,state:effect.key,vines:effect.vines,flame:s.flame||id==='odile'&&effect.key==='fire'&&local.t>.4&&local.t<5.6});
      if(s.cut>=0&&t>=s.cut&&t<=s.cut+A.hold)cue(800,849,t<s.cut+.82?'中断':'復帰');
      else if(effect.bad)cue(800,849,effect.message);
    }else if(mode==='faces'){
      const faces=T.faces(id),cols=faces.length>12?6:faces.length>8?4:Math.min(4,faces.length),rows=Math.ceil(faces.length/cols);
      const w=1560/cols,h=840/rows;
      faces.forEach((mood,i)=>{
        const x=20+w*(i%cols),y=30+h*Math.floor(i/cols);
        P.rr(c,x+5,y+3,w-10,h-10,14,'#fff9ea','#d9bd8d',2);
        c.save();c.beginPath();c.rect(x+6,y+4,w-12,h-56);c.clip();
        const d=Folio.data[id],height=id==='mogo'?(h-48)*2.08:d?Math.min((h-48)*3.15,w*3.7):Math.min((h-54)*.89,w/widthOf(id));
        const foot=y+(h-51)*(id==='mogo'?.4:.52)+(d?(1004-d.eye)*.001:.5)*height;
        draw(id,x+w*.5,foot,height,{mood,action:action==='talk'?'talk':'idle',shadow:false});
        c.restore();type(c,M.moods[mood],x+w/2,y+h-30,24,'#473345','center');
      });
    }else if(mode==='field'){
      casts[bg].forEach((who,i,a)=>{
        const x=115+1370*(i+.5)/a.length,y=652-46*(i%2);
        draw(who,x,y,183*s.size/100*ratio(who));
        cue(x,y+51,M.name(who),25);
      });
    }else if(mode==='all'||mode==='prior'){
      const list=mode==='all'?T.ids:T.prior,cols=mode==='all'?5:3,rows=list.length/cols;
      list.forEach((who,i)=>{
        const w=1580/cols,h=860/rows,x=10+w*((i%cols)+.5),y=17+h*(1+Math.floor(i/cols))-65;
        const s0=fit(who,w*.93,h*.76);
        draw(who,x-(who==='brun'&&action==='special'?s0*.19:0),y,who==='cow'&&action==='special'?s0*.88:s0);
        cue(x,y+44,M.name(who),26);
      });
    }else{
      const group=['yorn','tilda'].includes(id)?['yorn','tilda','cow']:
        ['morten','brun','odile'].includes(id)?['morten','brun','odile']:
        ['axel','mogo'].includes(id)?['axel','mogo','odile']:['cow','mokujin','hokori'];
      const others=group.filter(v=>v!==id);
      const list=mode==='magic'?[others[0],id,others[1]]:mode==='group'?s.group:Array(mode==='levels'?4:mode==='quality'?3:2).fill(id);
      const dx=1540/list.length;
      const common=Math.min(...list.map(who=>fit(who,dx*.92,570)/ratio(who)));
      list.forEach((who,i)=>{
        const x=30+dx*(i+.5),extras={};let caption=M.name(who);
        if(mode==='levels'){extras.level=i;caption=levels[i];}
        if(mode==='quality'){extras.lod=2-i;caption=quality[2-i];}
        if(mode==='still'){extras.level=i?s.level:0;caption=i?'演技':'図録';}
        if(mode==='gear'){extras.gear=!i;caption=i?'装備なし':'装備あり';}
        if(mode==='magic'){
          const {opt,r}=A.reaction(who,s.state,t);
          Object.assign(extras,opt);
          if(i===1){
            caption='✦  '+caption;
            overlay=()=>Drama.subtitle(c,M.name(who),r.line);
          }
        }
        const h=mode==='group'?common*ratio(who):fit(who,dx*.89,mode==='magic'?421:564);
        const y=mode==='magic'?599:736;
        draw(who,x,y,h,extras);cue(x,y+57,caption,mode==='group'?Math.min(30,dx/10):29);
      });
    }
    if(plate)c.drawImage(plate.front,0,0);
    if(s.guides)models.forEach(m=>guides(c,m));
    if(s.names)for(const [x,y,label,n] of tags)tag(c,x,y,label,'#432b37',dark,n);
    c.restore();
    if(overlay&&s.captions)overlay();
    c.restore();
    return models;
  }
  return {modes,scripts,levels,quality,ratio,places,casts,prepare,place,duration,render};
})(Motion,HV.pen,Troupe,Acting);
