/* 第一章から五つの短い抜粋。字幕の秒は原作の進行とは別。 */
window.Drama=((M,P)=>{
  'use strict';
  const {smooth,wave,clamp}=Uniform;
  const scripts={
    A:{title:'ミルデ村の異変',place:'village',seconds:24,tag:'空に浮かぶものと、出てこない名前。',marks:[[1.5,'凧'],[3.34,'沈黙'],[8.9,'兄を呼ぶ'],[12.9,'浮いた牛'],[17.8,'逆さま'],[22.8,'着地']],lines:[
      [0,'yorn','おお、フィン。見てみい。空に、ほれ……ひらひらした……。なんじゃったかの。'],
      [4.9,'fin','凧だよ、じいちゃん。'],[6.2,'yorn','そう、凧じゃ。……去年までは、言えたんじゃがのう。'],
      [8.5,'tilda','ねえ おにいちゃん！ あのふわふわ、なんで 落ちてこないの？'],
      [10.9,'','樽は、おちてこなかった。'],[12,'tilda','……ういてる。'],
      [13.3,'fin','え。……え、え、ええ！？ 牛まで！？'],[15,'cow','もぉ〜〜？'],
      [16.45,'morten','もぐもぐ。……やあ。いま『ルフ』と言ったのは、きみかね。'],
      [19.2,'fin','す、すみません！ すぐ下ろし……下ろしかたが、わかりません！'],
      [21.4,'morten','……よし。『ノン・ルフ』。']
    ]},
    B:{title:'魔法学院の入学式',place:'hall',seconds:19,tag:'六つの塔を数える指と、ぼうしの火。',marks:[[1.8,'演説'],[5.6,'塔を数える'],[8.2,'ろうそく'],[11.39,'帽子の火'],[14.45,'アク'],[16,'消火後']],lines:[
      [0,'odile','ようこそ、ハルヴェルンへ。'],[2.3,'odile','三百年のむかし、六人の魔法使いが この丘に集い、六つの塔を 建てた。'],
      [5.7,'odile','塔は六つ。創立者は六人。よいかね、六人だ。'],[7.8,'morten','では 新入生は、伝統の「はじめの火」を。'],
      [9.74,'lotta','いい火！ じゃあ お祝いに、わたしも もう一発！'],[10.98,'fin','校長先生！ ぼうし！ ぼうしが！'],[12.16,'morten','フィン君、水の言葉は『アク』だ。あわてなくていい。ゆっくりで……いや、急いで。'],
      [14.3,'fin','アク！'],[15,'odile','（ぽた、ぽた）……みごとな『アク』だ。わたしの入学式を 思い出す。あのときは、天井が 燃えた。']
    ]},
    C:{title:'ウル語教室の授業',place:'class',seconds:16,tag:'モルテン先生の指の先に、二つの問い。',marks:[[1,'問いかけ'],[3.8,'一行目'],[5.4,'板書'],[7.36,'イグ'],[8.32,'アク'],[10.6,'先生の笑い'],[14.3,'次の番']],lines:[
      [0,'morten','ロッタ君。教科書の一行目を、読んでくれるかな。'],[2.8,'lotta','「言葉は、ならべた順に 聞かれる」！'],
      [4.5,'morten','そのとおり。焼いてから ぬらすのと、ぬらしてから 焼くのでは、ちがうことが 起きる。'],
      [7,'fin','イグ・アク！'],[8.6,'morten','石が割れた！ 焼けた石は、急に ぬらすと 割れる。だれに習った？ ……石に 習ったのか。すばらしい。'],
      [13,'lotta','いいなー！ つぎ、わたし！ わたしの番！']
    ]},
    D:{title:'実技訓練',place:'court',seconds:17,tag:'木人二体の礼、予告、突きと反動。',marks:[[1.4,'木剣'],[4,'礼'],[5.8,'予告'],[6.85,'突き'],[9.55,'反撃'],[10.18,'被弾'],[14.5,'講評']],lines:[
      [0,'brun','相手の頭の上に、つぎに なにをするつもりか 出ている。よく見な。'],
      [3.2,'brun','さあ、はじめ！'],[4.8,'','木人くんが 二体、かくかくと 前に出た。'],
      [8.2,'fin','イグ！'],[10.1,'',''],[13.2,'brun','ふん。……まあ、わるくない。'],[15,'brun','たたかわずに おさめるのが、いちばん上等な 勝ちさ。']
    ]},
    E:{title:'大図書館の騒動',place:'library',seconds:15,tag:'紙魚の両脇で、綿毛が別々にほどける。',marks:[[1.3,'物音'],[3.6,'飛び出す'],[5.45,'一喝'],[8.9,'身を縮める'],[10,'体当たり'],[12.6,'風に乗る']],lines:[
      [0,'nils','……棚の おくで、なにか、かじってる。'],
      [2.65,'','ぱたぱたぱた！ 紙魚と ホコリンが とびだした！'],[4.8,'hegel','図書館では、お静かに！！！！'],
      [6.9,'lotta','いちばん うるさい！'],[8.6,'fin','（紙魚は、よく使う言葉を 食べるらしい。言葉を かえながら……！）'],[11.35,'fin','ルフ！'],[12.5,'','']
    ]}
  };
  const {rr,lg,e,star,line,at,glow}=P;
  const text=Plays.type, blanks=HV.pen.canvas(1,1).getContext('2d');
  function subtitle(c,name,value){
    if(!value)return;
    rr(c,54,736,1492,136,23,lg(c,0,730,0,880,'#203855fa','#111933fa'),'#241b32',7);
    rr(c,60,742,1480,124,18,null,'#edcd8d',2.5);
    rr(c,91,706,300,61,11,'#142b40','#f3d396',3);
    text(c,name,241,737,30,'#ffe0a5','center','serif');
    for(const x of [118,364,1496])star(c,x,x===1496?831:737,8,'#f4d69d');
    c.save();c.textBaseline='middle';c.textAlign='left';c.fillStyle='#fffae9';c.font='bold 34px "Yu Gothic UI",sans-serif';
    c.fillText(value,113,809,1350);c.restore();
  }
  function cue(c,x,y,msg,col='#f4cd83'){
    const w=msg.length*25+62;
    rr(c,x-w/2,y-24,w,48,18,'#1d2946f5',col,3);
    text(c,msg,x,y,25,col,'center');
    P.p(c,'M'+(x-9)+' '+(y+26)+'l9 10 9-10Z',col);
  }
  // 同じ行の発話と表情は独立。発射時刻に戻って持ち手を採り、術者の戻しに光跡を引きずらせない。
  function arrow(c,who,launch,to,f,color,w){
    if(f<0||f>1)return;
    const from=M.draw(blanks,who.o.id,who.x,who.y,who.h,{...who.o,t:3.27,clock:launch,directed:true,raw:true,shadow:false}).pts.tip;
    if(!from||!to)return;
    const point=p=>[HV.lerp(from.x,to.x,p),HV.lerp(from.y,to.y,p)-58*Math.sin(Math.PI*p)];
    const trail=Array.from({length:17},(_,i)=>point(Math.max(0,f-.025*(16-i))));
    line(c,trail,'#41223f99',14);line(c,trail,color,10);line(c,trail,'#fffbe5',4);
    const [x,y]=trail.at(-1);
    glow(c,x,y,59,color,.88);star(c,x,y,18,'#fffcea',f*4);
    HV.magic.seal(c,{x,y,r:34,col:color,w},.32+.58*f);
    return {from,to,x,y,f};
  }
  const classroom=t=>({room:'class',mode:'G',t,objects:true,people:false,ui:false,size:145,
    fx:{history:[{spell:'ig',ids:['cstone'],at:5.5},{spell:'ak',ids:['cstone'],at:6.35}]}});
  const stacks=t=>({room:'library',mode:'D',t,objects:true,people:false,ui:false,size:145});
  const prop=(c,id,x,y,k,t,s={})=>at(c,x,y,k,0,()=>HV.propArt[id](c,{...HV.thing(id),t,s}));
  function scene(c,s,draw,ratio){
    const {t,mode}=s,show=scripts[mode],lines=show.lines;
    const row=lines.findLastIndex(q=>q[0]<=t),[start,speaker,value]=lines[row];
    const duration=(lines[row+1]?.[0]??show.seconds)-start;
    const speech=M.speak(value,clamp((t-start)/(duration*.79)));
    const act=(id,x,y,score,options={})=>{
      const [b,d,a,mood='auto']=score.find(q=>t>=q[0]&&t<q[0]+q[1])||[0,6,'idle'];
      const h=183*s.size/100*ratio(id)*(options.zoom??1);
      return draw(id,x,y,h,{clock:t+(options.delay||0),t:a==='idle'?t%6:6*clamp((t-b)/d),
        face:0,action:a,mood,state:'none',directed:true,talk:speaker===id?speech.talk:0,...options});
    };
    const shots=[];
    function shot(who,at,to,w){
      const q=arrow(c,who,at,to,(t-at)/.465,{ig:'#ff8746',ak:'#68ccff',ruf:'#85ffda'}[w],w);
      if(q)shots.push(q);
    }
    if(mode==='A'){
      prop(c,'kite',360+15*Math.sin(t*.9),187+13*Math.cos(t),1.41,t);
      const rise=wave(t,10.8,11.8,20.9,22.6),air=wave(t,11.35,12.65,20.8,22.596);
      prop(c,'barrels',779,600-298*rise,.83,t);
      act('yorn',470,629,[[0,4.9,'lost'],[5,3.2,'nod','happy'],[10.7,2.3,'wow'],[13,5,'sky'],[19,4.9,'smile']],{face:1,float:rise*.68});
      act('fin',230,663,[[4.8,1.6,'talk','smile'],[6.5,3.5,'think'],[12,4,'wow'],[18.9,3,'worry']],{face:1,gear:false,float:rise*.6});
      act('tilda',675,649,[[.3,4.5,'sky'],[7.9,3,'call'],[11,2.5,'wow'],[13.5,5.1,'point'],[21.7,2.3,'land']],{float:rise,altitude:.44});
      act('cow',1314,629,[[0,5,'chew'],[5.4,5,'look'],[11,3.6,'float'],[14.6,3.7,'moo','calm'],[21.4,2.6,'land']],{float:air,altitude:.84});
      if(t>=15.25){
        const a=smooth((t-15.25)/1.45);
        act('morten',980,603-(1-a)*1000,[[15.23,8.7,'upside']],{face:1});
      }
    }
    if(mode==='B'){
      const burning=t>=10.97&&t<14.85;
      prop(c,'candle',695,641,1.38,t,{fire:+(t>=9.74)});
      if(t>=9.74){
        glow(c,695,562,66,'#ff9126',.9);
        at(c,695,579,1,.08*Math.sin(t*10),()=>{
          P.p(c,'M0 0Q-14-6 0-30Q19-6 0 0','#ffb52e','#d26d32',2);
          e(c,0,-8,4,8,'#fffade');
        });
      }
      const lotta=act('lotta',155,623,[[3.1,4,'think'],[8.87,3,'cast'],[12,3,'wow'],[16.2,2.8,'laugh']],{face:1});
      act('nils',502,618,[[.2,6,'hug'],[9.9,3,'wow'],[15,3,'think']]);
      const principal=act('odile',912,599,[[0,3,'speech'],[3,4.8,'count'],[8.1,1.8,'survey'],[10.97,3.88,'flame','calm'],[15.3,3.7,'smile']],
        {flame:burning,state:t>=14.85?'wet':'none',amount:wave(t,14.84,15,16.8,18.1)});
      act('morten',1298,599,[[2,4,'listen'],[7,3,'explain'],[10.4,4.6,'worry'],[15,3.9,'admire']],{face:1});
      const fin=act('fin',334,653,[[7.64,3,'cast'],[10.75,2,'wow'],[12.75,3,'cast'],[16,3,'worry']],{face:1});
      shot(fin,9.275,{x:695,y:579},'ig');
      shot(lotta,10.505,principal.pts.hat||principal.pts.head,'ig');
      shot(fin,14.385,principal.pts.flame||principal.pts.hat||principal.pts.head,'ak');
    }
    if(mode==='C'){
      const targets=Company.draw(c,classroom(t)).targets;
      act('lotta',238,617,[[0,2.6,'think'],[2.6,2,'talk','brave'],[8,3,'wow'],[12.5,3.5,'joy']]);
      act('nils',595,611,[[.1,4.3,'read'],[6,3.7,'hug'],[10,5,'smile']]);
      const fin=act('fin',425,646,[[0,4,'look'],[5.5,3.85,'cast'],[9.35,1.65,'wow'],[11,4,'joy']],{face:1,...(t>=5.5&&t<9.35?{t:2*(t-5.5-HV.clamp(t-7.135,0,.85))}:{})});
      act('morten',1316,599,[[0,2.7,'explain'],[2.7,1.9,'listen'],[4.6,3.8,'point'],[8.4,4.2,'laugh'],[12.6,3.4,'admire']],{face:1});
      const stone=targets.find(o=>o.id==='cstone'),to={x:stone.x,y:stone.y-stone.h*.55};
      shot(fin,7.135,to,'ig');shot(fin,7.985,to,'ak');
    }
    if(mode==='D'){
      act('brun',242,613,[[0,2.9,'point'],[2.9,2,'order'],[5,5.1,'ready'],[10.2,2.8,'serious'],[13,4,'assess']]);
      const fin=act('fin',660,655,[[0,4,'look'],[4,2.65,'ready'],[6.65,1.15,'hit'],[7.8,3,'cast'],[12,4,'joy']],{face:1});
      const trainX=660+183*s.size/100*.772;
      const first=act('mokujin',trainX,650,[[2.8,2.1,'bow'],[5.2,3,'thrust'],[9.9,2.45,'hit'],[12.35,4.65,'finish']],
        {state:t>=9.9&&t<12.35?'fire':'none'});
      act('mokujin',1282,604,[[3,2.2,'bow'],[5.6,3.1,'bow'],[9,3.4,'sway'],[12.45,4.55,'finish']],{delay:1.53});
      if(t>=4.75&&t<6.84){cue(c,trainX,326,'突き','#ffa798');cue(c,1282,283,'礼','#9be6d4');}
      if(t>=6.85&&t<7.15&&first.pts.tip)star(c,first.pts.tip.x,first.pts.tip.y,33*wave(t,6.85,6.89,6.99,7.15),'#fff6a2');
      shot(fin,9.435,first.pts.target||{x:870,y:500},'ig');
    }
    if(mode==='E'){
      Company.draw(c,stacks(t));
      act('hegel',1324,605,[[0,3,'tilt'],[4.38,2.8,'warn'],[7.3,3,'wow'],[11,3,'hug']]);
      act('lotta',220,610,[[1.9,3.2,'wow'],[6.2,2.6,'talk','wow'],[10,3.8,'ready']]);
      act('nils',579,618,[[0,2.6,'talk','worry'],[3,2.7,'wow'],[7,2.8,'hug'],[9.8,1.05,'hit'],[11,3.8,'think']]);
      const fin=act('fin',408,647,[[2.2,3,'wow'],[6,3.6,'think'],[9.8,3,'cast']],{face:1});
      const show=smooth((t-2.56)/1);
      if(show>0){
        c.save();c.globalAlpha*=show;
        const down=80*show;
        act('shimi',940,206+down,[[2.55,3,'approach'],[6,5,'search'],[11,4,'walk']],{shadow:false,zoom:.55+.55*show});
        const x=676-119*wave(t,9.2,10,10.1,10.8),y=176+down+(610-183*s.size/100*.67-256)*wave(t,9.2,10,10.1,10.8);
        act('hokori',x,y,[[2.55,3.1,'roll'],[6,2,'look'],[8.35,3,'ram'],[11.45,3.55,'look']],{shadow:false});
        const other=act('hokori',1190,199+down,[[2.8,2,'shrink'],[5,2.8,'roll'],[8,3,'look'],[11.9,3.1,'drift']],{delay:2.21,shadow:false});
        shot(fin,11.435,other.pts.eyes,'ruf');
        c.restore();
      }
    }
    return {shots,overlay:()=>subtitle(c,speaker?M.name(speaker):show.title,speech.line)};
  }
  return {scripts,scene,subtitle,cue,classroom,stacks};
})(Motion,HV.pen);
