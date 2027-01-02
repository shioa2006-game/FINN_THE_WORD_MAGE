/* 第二章のショートムービー。台本は lab/content-phase5-3-a1/data/、絵は js/ch2-*.js にある。
 * ここには、どの台本のどこから始めて何秒映すかだけを書く。 */
(() => {
  const data='lab/content-phase5-3-a1/data/', acting='js/ch2-acting.js#', details='js/ch2-details.js#',
    cues='js/ch2-stage.js#', art='js/ch2-art.js#', magic='js/ch2-magic.js#';
  const light='js/ch2-lantern.js#',frame=[240,26,1120,630];
  Shorts.add(2,[
  // ---- 雪 ----
  {
    id:'2-w1-frost', number:'020', name:'霜がほどける窓', place:'lounge', step:'w1', kind:'window',
    scene:'左の窓の霜がとけ、雪をかぶった中庭の噴水と塔が見える。',
    run:{part:'outro'}, start:{cue:'frost'}, dur:3.2, poster:2.4,
    art:[art+'function frostView('], call:[data+'act1.js#@cue frost',cues+'frost:async']
  },{
    id:'2-w1-letter', number:'021', name:'ガラスに残った字', place:'lounge', step:'w1', kind:'window',
    scene:'霜がとけた窓に、まだ習っていない字だけが浮かぶ。フィンが帳面に写す。',
    run:{part:'outro'}, start:{cue:'frostLetter'}, dur:2.5, poster:1.4,
    art:[art+'A.frostLetter=',art+'function frostView('], call:[data+'act1.js#@cue frostLetter']
  },{
    id:'2-w2-snowthrow', number:'022', name:'アクセルの雪玉', place:'court', step:'w2', kind:'stage', focus:[86,10,1256,706],
    scene:'アクセルが手でにぎって投げた雪玉が、弧をえがいてフィンの顔に命中する。',
    run:{part:'intro'}, start:{cue:'snowthrow'}, dur:3.2, poster:.91,
    art:[acting+'A.snowThrow=',acting+'const caked='], call:[data+'act1.js#@cue snowthrow',cues+'snowthrow:async']
  },{
    id:'2-w2-morten', number:'023', name:'雪合戦に来た先生', place:'court', step:'w2', kind:'stage', focus:[764,120,836,470],
    scene:'三巡より早く雪合戦が終わった時。モルテン先生が右手から歩いてきて、手袋と帽子の山に気づく。',
    run:{part:'outro'}, start:{cue:'mortenIn'}, dur:2.1, poster:1.2,
    art:[cues+'mortenIn:async'], call:[data+'act1.js#@cue mortenIn']
  },{
    id:'2-w4-found', number:'024', name:'毛布の下のオーケ', place:'lounge', step:'w4', kind:'stage', focus:[640,180,820,461],
    scene:'洗いものの毛布がうき、下で寝ていたオーケが起きて出てくる。',
    run:{act:'blanket',who:'laundry'}, start:{cue:'oke_found'}, lines:1, dur:4.2, poster:1.6,
    art:[cues+'oke_found:async'], call:["js/ch2-play.js#await B.cue('oke_found');set('found')"]
  },{
    id:'2-w4-first-tag', number:'025', name:'一枚目の名札', place:'lounge', step:'w4', kind:'window',
    scene:'オーケが書いた名札。最後の線が紙の端まで流れている。',
    run:{part:'intro'}, start:{cue:'firstTag'}, dur:2.6, poster:1,
    art:[art+'function card('], call:[data+'act1.js#@cue firstTag',cues+'firstTag:()=>']
  },{
    id:'2-w4-fin', number:'026', name:'フィンのスプーン', place:'lounge', step:'w4', kind:'window',
    scene:'フィンが一画ずつ自分の名前を書く。ふるえる線の横に小さなスプーン。',
    fixture:{flags:['found','okeReply']},
    run:{act:'signature',who:'fin'}, start:{cue:'finTag'}, dur:2.6, poster:1.96,
    art:[art+'function ownTag('], call:[data+'tags.js#@cue finTag',cues+'finTag:()=>']
  },{
    id:'2-w4-lotta', number:'027', name:'紙からはみ出すロッタの字', place:'lounge', step:'w4', kind:'window',
    scene:'思いきり大きなロッタの名前。最後の一文字が名札を飛び出す。',
    fixture:{flags:['found','okeReply'],tags:['fin']},
    run:{act:'signature',who:'lotta'}, start:{cue:'lottaTag'}, dur:2.5, poster:1.8,
    art:[art+'function ownTag('], call:[data+'tags.js#@cue lottaTag',cues+'lottaTag:()=>']
  },{
    id:'2-w4-sleeve', number:'028', name:'空欄と透ける袖', place:'lounge', step:'w4', kind:'window',
    scene:'名札を書きかけたニルスの袖口が、すうっと透けていく。舞台の立ち姿の手も同時に透ける。',
    run:{part:'outro'}, start:{cue:'sleeve'}, dur:3.4, poster:2,
    art:[cues+'sleeve=canvas.getContext',cues+'let sleeve;'], call:[data+'act1.js#@cue sleeve',cues+'sleeve:()=>']
  },
  // ---- 談話室から七つ目の塔へ ----
  {
    id:'2-w5-dusk', number:'029', name:'冬至の飾りを作るうちに', place:'lounge', step:'w5', kind:'stage',
    scene:'四人のいる談話室で日が暮れる。市のためのランタンが左の窓辺に置かれている。',
    run:{part:'intro'}, start:{cue:'solsticeDusk'}, dur:3.1, poster:.35,
    art:[light+'A.lanternUnder='], call:[data+'act1.js#@cue solsticeDusk']
  },{
    id:'2-w5-tower', number:'030', name:'雪の中庭のむこう', place:'lounge', step:'w5', kind:'stage', focus:frame,
    scene:'朝の窓からもう一度、中庭をのぞく。噴水の向こうに七つ目の塔の灯り。',
    run:{part:'intro'}, start:{cue:'towerWindow'}, dur:2.8, poster:1.43,
    art:[light+'function court(',light+'function closeWindow('], call:[data+'act1.js#@cue towerWindow']
  },{
    id:'2-w5-wave', number:'031', name:'窓に向かって手を振る', place:'lounge', step:'w5', kind:'stage', focus:[116,40,1056,594],
    scene:'遠くの誰かに見えるだろうか。ロッタが手を振って声を張り上げる。',
    run:{part:'intro'}, start:{cue:'waveWindow'}, dur:2.1, poster:.76,
    art:[light+'A.waveLotta='], call:[data+'act1.js#@cue waveWindow']
  },{
    id:'2-w5b-up', number:'032', name:'灯りが浮いた！', place:'lounge', step:'w5b', kind:'stage', focus:frame,
    scene:'右手前のランタンを浮かせて待つと、左奥の塔の小さな灯りも浮く。',
    run:{part:'outro'}, start:{cue:'replyUp'}, dur:2.4, poster:1.56,
    art:[light+'function remote(',light+'function closeWindow('], call:[data+'act1.js#@cue replyUp']
  },{
    id:'2-w5c-down', number:'033', name:'また、ぼくたちのあとだ', place:'lounge', step:'w5c', kind:'stage', focus:frame,
    scene:'ノン・ルフで下ろしたランタン。塔の灯りも少し遅れて下りる。',
    run:{part:'outro'}, start:{cue:'replyDown'}, dur:2.1, poster:1.31,
    art:[light+'function remote(',light+'function closeWindow('], call:[data+'act1.js#@cue replyDown']
  },{
    id:'2-w5d-again', number:'034', name:'もう一度、ふわっと', place:'lounge', step:'w5d', kind:'stage', focus:frame,
    scene:'もう一度上げると向こうも上がる。オーケが、返事だと気づく。',
    run:{part:'outro'}, start:{cue:'replyAgain'}, dur:2.3, poster:1.07,
    art:[light+'function remote(',light+'function closeWindow('], call:[data+'act1.js#@cue replyAgain']
  },{
    id:'2-o1-duty', number:'035', name:'オーケが描いたランタン', place:'lounge', step:'o1', kind:'window',
    scene:'次の朝。当番表に、ゆうべ決めた「ここにいるよ」の合図が描いてある。',
    run:{part:'intro'}, start:{cue:'dutySheet'}, dur:2.6, poster:1.4,
    art:[light+'A.dutySheet='], call:[data+'act2.js#@cue dutySheet',cues+'dutySheet:()=>']
  },
  // ---- 塔の夜（一〜二層） ----
  {
    id:'2-o1c-dusk', number:'036', name:'日暮れに扉が立つ', place:'court', step:'o1c', kind:'stage', focus:[330,40,1060,596],
    scene:'中庭が昼から夜へ沈み、噴水のあった場所に石の枠の扉があらわれる。校長が手を当てる。',
    fixture:{without:['in_o1c']},
    run:{part:'intro'}, start:{cue:'dusk'}, dur:3, poster:.9,
    art:[art+'A.twilight'], call:[data+'act2.js#@cue dusk',cues+'dusk:async']
  },{
    id:'2-o1c-door', number:'037', name:'名前を聞く扉', place:'court', step:'o1c', kind:'stage', focus:[330,40,1060,596],
    scene:'扉が脈うつように光り、三人に名前をたずねる。',
    run:{part:'intro'}, start:{cue:'door_night'}, dur:2.8, poster:.8,
    art:[cues+'door_night:()=>'], call:[data+'act2.js#@cue door_night']
  },{
    id:'2-o1c-press', number:'038', name:'三つの手形', place:'court', step:'o1c', kind:'window',
    scene:'三人が石の枠に手を重ねる。手形が残り、二度めはそっと押すだけで扉が開く。',
    run:{part:'outro'}, start:{line:'三つの手形が'}, dur:3.4, poster:.8,
    art:[acting+'press(g'], call:[acting+"text.includes('手形')",data+'act2.js#三つの手形が']
  },{
    id:'2-o2-colors', number:'039', name:'落としものに色がもどる', place:'tw1', step:'o2', kind:'stage',
    scene:'一層の棚。影から色をとりもどした八つの品が、左から順に光る。',
    fixture:{stage:(H,C)=>{for(const k of C.LOST)if(H.world.get(k))H.world.get(k).s.hid=0;}},
    run:{part:'outro'}, start:{cue:'shelf_color'}, dur:2.6, poster:.9,
    art:[cues+'shelf_color:()=>'], call:[data+'act2.js#@cue shelf_color']
  },{
    id:'2-o2c-basket', number:'040', name:'かごにおさまる八つの品', place:'tw1', step:'o2c', kind:'stage', focus:[220,110,960,540],
    scene:'落としものが弧をえがいて、次々にかごへおさまる。花のスプーンがいちばん上。',
    fixture:{stage:(H,C)=>{for(const k of C.LOST)if(H.world.get(k))H.world.get(k).s.hid=0;}},
    run:{part:'outro'}, start:{cue:'basket'}, dur:2.8, poster:.5,
    art:[cues+'basket:async'], call:[data+'act2.js#@cue basket']
  },{
    id:'2-o3-thanks', number:'041', name:'二十六本のありがとう', place:'tw2', step:'o3', kind:'stage', focus:[330,110,1060,596],
    scene:'二層の小びんの列がことりと沈み、アクセルが飛びこんでくる直前。',
    run:{part:'intro'}, start:{cue:'thanks26'}, dur:1.8, poster:1.6,
    art:[cues+"thanks26:()=>"], call:[data+'act2.js#@cue thanks26']
  },{
    id:'2-o3b-map', number:'042', name:'塔の断面図', place:'tw2', step:'o3b', kind:'stage', focus:[290,60,1020,574],
    scene:'ロッタが写しとった、塔の断面図がひろがる。',
    run:{part:'outro'}, start:{cue:'towermap'}, dur:1.6, poster:.8,
    art:[cues+'B.atlas = async','lab/visual-phase5-3-a2/atlas/tower.js#'], call:[data+'act2.js#@cue towermap']
  },{
    id:'2-o4-hammer', number:'043', name:'ハンマーの受け渡し', place:'lounge', step:'o4', kind:'window',
    scene:'ニルスが拾っておいたロッタのハンマーを、手から手へ。',
    run:{part:'intro'}, start:{after:'あっ。ハンマー。'}, dur:2.4, poster:.82,
    art:["lab/cinematics/study/hammer.js#register('043'",art+'A.hands='], call:[acting+'A.hands.draw',data+'act2.js#nils:happy|……はい。']
  },{
    id:'2-o4-soup', number:'044', name:'スープと腕の名前', place:'lounge', step:'o4', kind:'window',
    scene:'スープを受けとるオーケの腕に、自分で書いた名前。最後の線だけが消えかけている。',
    run:{part:'intro'}, start:{cue:'soup'}, dur:3.8, poster:1.6,
    art:[art+'armView'], call:[data+'act2.js#@cue soup',cues+'soup:()=>']
  },{
    id:'2-o4-tune', number:'045', name:'食卓の四つの音', place:'lounge', step:'o4', kind:'stage', focus:[300,80,1000,562],
    scene:'片づけながらロッタが口ずさむ、四つの音。塔の鐘と同じ節。',
    run:{part:'intro'}, start:{cue:'tune'}, dur:2.2, poster:1.2,
    art:[art+'function music('], call:[data+'act2.js#@cue tune',cues+'tune:async']
  },{
    id:'2-o4-bowl', number:'046', name:'一つ余分のふたつき器', place:'lounge', step:'o4', kind:'stage', focus:[480,190,800,450],
    scene:'ロッタが、上の人のぶんの器を食卓に一つ足す。',
    run:{part:'intro'}, start:{line:'余分に出した'}, dur:2.2, poster:.4,
    art:[art+'A.served'], call:[acting+"text.includes('余分に出した')",data+'act2.js#余分に出した']
  },
  // ---- 塔の夜（三〜四層・踊り場） ----
  {
    id:'2-q1-bells', number:'047', name:'四つの鐘', place:'tw3', step:'q1', kind:'stage',
    scene:'低い順に並んだ四つの鐘が、左から鳴る。',
    fixture:{stage:H=>H.world.ents.filter(e=>e.d.bell&&e.d.bell<5).sort((a,b)=>a.x-b.x).forEach((e,i)=>{e.s.level=i;})},
    run:{part:'outro'}, start:{cue:'bells4'}, dur:2.2, poster:1,
    art:[cues+'bells4:async'], call:[data+'act3.js#@cue bells4']
  },{
    id:'2-q1-fifth', number:'048', name:'続きを歌うロッタ', place:'tw3', step:'q1', kind:'stage', focus:[150,40,1280,720],
    scene:'忘れられていた五つ目の音。ロッタが続きを歌い、鐘が光る。',
    run:{part:'outro'}, start:{cue:'lotta_fifth'}, dur:2.2, poster:.7,
    art:[cues+'lotta_fifth:async'], call:[data+'act3.js#@cue lotta_fifth']
  },{
    id:'2-q2-village', number:'049', name:'灯りがともる村と九つの食卓', place:'tw4', step:'q2', kind:'window',
    scene:'九軒の窓に順に灯りがともり、窓のむこうの食卓へ寄る。どの家にも空いたいすが一つ。',
    fixture:{stage:(H,C)=>{for(const k of C.HOMES)H.world.get(k).s.light=1;}},
    run:{part:'outro'}, start:{cue:'village_lit'}, dur:4, poster:3,
    art:[art+"if(id==='meal')"], call:[data+'act3.js#@cue village_lit',cues+'village_lit:async']
  },{
    id:'2-q2-crow', number:'050', name:'光る字をつつくカラス', place:'tw4', step:'q2', kind:'stage', focus:[480,30,900,506],
    scene:'灯りの字めがけて、カラスが舞いおりる。',
    fixture:{stage:(H,C)=>{for(const k of C.HOMES)H.world.get(k).s.light=1;}},
    run:{part:'outro'}, start:{line:'あっ、カラス'}, dur:2, poster:.5,
    art:[acting+"if(text.includes('カラス'))"], call:[data+'act3.js#あっ、カラス']
  },{
    id:'2-q4-staff', number:'051', name:'鏡から出てくる杖', place:'landing', step:'q4', kind:'stage', focus:[420,90,900,506],
    scene:'鏡の中にしかなかった影ぼうしの杖が、こちらがわに出てくる。',
    run:{part:'outro'}, start:{cue:'staff_real'}, dur:2.2, poster:.7,
    art:[cues+"if(e.kind==='oldmirror' && staffStart!=null)"], call:[data+'act3.js#@cue staff_real',cues+'staff_real:async']
  },
  // ---- 冬至の前 ----
  {
    id:'2-e1b-letters', number:'052', name:'二通の手紙', place:'west', step:'e1b', kind:'window',
    scene:'父の赤い幌そりと、母の鈴のそり。明日の夕方に西口で、と書かれた手紙。',
    run:{part:'intro'}, start:{cue:'letters'}, dur:2.2, poster:1.1,
    art:[art+"if(id==='letters')"], call:[data+'act4.js#@cue letters',cues+"letters:()=>"]
  },
  // ---- 冬至 ----
  {
    id:'2-j1b-fist', number:'053', name:'紙をにぎる石の手', place:'tw5', step:'j1b', kind:'stage', focus:[300,40,1000,562],
    scene:'五層の円卓に残る、半分の紙へ寄る。',
    run:{part:'intro'}, start:{cue:'halfpaper'}, dur:1.8, poster:.7,
    art:[cues+"halfpaper:()=>"], call:[data+'act4.js#@cue halfpaper']
  },{
    id:'2-j1b-unfold', number:'054', name:'ほどけた指と開いた紙', place:'tw5', step:'j1b', kind:'stage', focus:[420,120,760,428],
    scene:'戦いを終え、石の指がほどけて「お客の間」の紙がひらく。', fixture:{without:['f_yubikiri']},
    run:{call:(H,C,top)=>won(H,C,top,'yubikiri')}, start:{top:true}, dur:3, poster:1.4,
    art:['js/ch2-battle.js#function closePaper'], call:['js/ch2-battle.js#closing={id,calm','js/ch2-battle.js#A.epilogue=']
  },{
    id:'2-j1b-blizzard', number:'055', name:'吹雪に迷う二つの灯り', place:'tw5', step:'j1b', kind:'window',
    scene:'よろい戸のむこう、吹雪の街道で小さな灯りが二つ、同じ角を行き来する。',
    run:{part:'outro'}, start:{cue:'blizzard'}, dur:2.8, poster:1.7,
    art:[art+'function road('], call:[data+'act4.js#@cue blizzard',cues+'blizzard:async']
  },{
    id:'2-j2-arrow', number:'056', name:'氷の矢印のつけかえ', place:'west', step:'j2', kind:'stage', focus:[690,320,600,338],
    scene:'手前の氷の矢印がとけて台だけになり、銅の帯のついた予備が溝におさまる。',
    run:{call:async(H,C,top)=>{const e=H.world.get('arrow3');await H.hold(async()=>{await top();await H.winter.art.replaceArrow(e);e.s.spare=1;});}},
    start:{top:true}, dur:1.6, poster:.8,
    art:[art+'const arrow='], call:["js/ch2-play.js#B.art.replaceArrow(e,",art+'A.replaceArrow=async']
  },{
    id:'2-j2-cart', number:'058', name:'赤い幌そりの到着', place:'west', step:'j2', kind:'stage', focus:[241,48,1344,756],
    scene:'四つの矢印を頼りに、赤い帆布のそりが西口へ。長編を上映できない時の舞台。',
    run:{cue:'cart'}, start:{cue:'cart'}, dur:2.7, poster:2.23,
    art:[cues+'async function pass(id)','js/west-road.js#D.arrive='], call:["js/ch2.js#for (const key of q.stage)",cues+"cart:()=>pass"]
  },{
    id:'2-j2-sleigh', number:'059', name:'二つの鈴と紺のそりの到着', place:'west', step:'j2', kind:'stage', focus:[241,48,1344,756],
    scene:'赤いそりを追い、薬箱を積んだ紺のそりが着く。長編を上映できない時の舞台。',
    run:{cue:'sleigh'}, start:{cue:'sleigh'}, dur:2.7, poster:2.23,
    art:[cues+'async function pass(id)','js/west-road.js#D.arrive='], call:["js/ch2.js#for (const key of q.stage)",cues+"sleigh:()=>pass"]
  },{
    id:'2-j2-family', number:'060', name:'そりから降りる父と母', place:'west', step:'j2', kind:'stage', focus:[160,140,960,540],
    scene:'父が踏み板から飛びおり、母がおりてくる。笑って迎えるフィン。',
    run:{part:'outro'}, start:{cue:'family'}, dur:3, poster:1.19,
    art:[acting+'A.welcome=async',acting+'function descent(id)'], call:[data+'act4.js#@cue family',cues+"family:()=>"]
  },{
    id:'2-j2-cheek', number:'061', name:'頬の雪をぬぐう母の手', place:'west', step:'j2', kind:'window',
    scene:'母の両手が、フィンの頬の雪をぬぐう。',
    run:{part:'outro'}, start:{line:'頬の雪'}, dur:3, poster:.7,
    art:["lab/cinematics/study/snow.js#register('061'",art+'A.hands='], call:[acting+"text.includes('頬の雪')",data+'act4.js#頬の雪']
  },{
    id:'2-j2-maren', number:'062', name:'駆けよるマーレン', place:'west', step:'j2', kind:'stage', focus:[580,140,960,540],
    scene:'そりをおりた母マーレンが、ニルスのもとへ走る。',
    run:{part:'outro'}, start:{cue:'maren_run'}, dur:3.2, poster:.9,
    art:[acting+'A.meet=async',acting+'function descent(id)'], call:[data+'act4.js#@cue maren_run',cues+"maren_run:()=>"]
  },{
    id:'2-j3-share', number:'063', name:'パンの半分こ', place:'town', step:'j3', kind:'window',
    scene:'同じ日が誕生日のフィンとニルスが、ひとつのパンを割る。',
    run:{part:'outro'}, start:{line:'半分こ'}, dur:2.4, poster:.8,
    art:["lab/cinematics/study/share.js#register('063'",art+'A.hands='], call:[details+"text.includes('半分こ')",data+'act4.js#半分こ']
  },{
    id:'2-j3b-scroll', number:'064', name:'言いつけの続き', place:'court', step:'j3b', kind:'window',
    scene:'校長の手にある古い紙。「思い出せば、病ももどる」。',
    run:{part:'intro'}, start:{line:'古い紙'}, dur:2.6, poster:1,
    art:[acting+'scroll('], call:[acting+"text.includes('古い紙')",data+'act4.js#古い紙']
  },{
    id:'2-j4-sleeve', number:'065', name:'もう一度、空欄の前で', place:'court', step:'j4', kind:'window',
    scene:'中庭の雪の上。ペン先が空欄で止まり、袖口からニルスの指が透けていく。',
    run:{part:'intro'}, start:{cue:'sleeve'}, dur:3.4, poster:2,
    art:[cues+'sleeve=canvas.getContext',cues+'let sleeve;'], call:[data+'act5.js#@cue sleeve',cues+'sleeve:()=>']
  },{
    id:'2-j4-steps', number:'066', name:'二歩だけの足跡', place:'court', step:'j4', kind:'stage', focus:[60,230,720,405],
    scene:'姿の消えたニルスの足跡が、フィンのすぐとなりで止まる。',
    run:{part:'intro'}, start:{cue:'sleeveEnd'}, dur:2.6, poster:.5,
    art:[art+'A.footsteps'], call:[data+'act5.js#@cue sleeveEnd',cues+'sleeveEnd:()=>']
  },{
    id:'2-j4-name', number:'067', name:'自分で書く名前', place:'court', step:'j4', kind:'window',
    scene:'ニルスが自分の手で名札を書く。',
    fixture:{stage:H=>{H.world.get('nils').s.hid=0;}},
    run:{part:'outro'}, start:{cue:'nils_tag'}, dur:3, poster:2.2,
    art:["lab/cinematics/study/sign.js#register('067'",art+'A.hands='], call:[data+'act5.js#@cue nils_tag',cues+"nils_tag:async()=>"]
  },{
    id:'2-j4-chest', number:'068', name:'胸にしまう名札', place:'court', step:'j4', kind:'window',
    scene:'ニルスの名札を受けとり、胸の帳面へ。',
    fixture:{stage:H=>{H.world.get('nils').s.hid=0;}},
    run:{part:'outro'}, start:{cue:'chest'}, dur:2.4, poster:1,
    art:[art+"if(id==='chest')"], call:[data+'act5.js#@cue chest',cues+"chest:()=>"]
  },{
    id:'2-j5b-clasp', number:'069', name:'留め金に映る顔', place:'tw6', step:'j5b', kind:'window',
    scene:'来客帳に三人の名前。銀の留め金に、ニルスの顔が字と重なって映る。',
    run:{part:'outro'}, start:{cue:'clasp'}, dur:2.1, poster:1.2,
    art:[art+"if(id==='clasp')"], call:[data+'act5.js#@cue clasp',cues+"clasp:()=>"]
  },{
    id:'2-j6-crack', number:'070', name:'大鏡のひびがなおる', place:'tw7', step:'j6', kind:'stage', focus:[420,40,760,428],
    scene:'戦いのあと、大鏡のひびが消え、光がすっと横切る。', fixture:{without:['f_kagami']},
    run:{call:(H,C,top)=>won(H,C,top,'kagami')}, start:{top:true}, dur:3, poster:.6,
    art:['js/ch2-battle.js#A.epilogue='], call:['js/ch2-battle.js#closing={id,calm']
  },{
    id:'2-j6b-mirror', number:'071', name:'鏡にうつる三人目', place:'tw7', step:'j6b', kind:'stage', focus:[420,40,760,428],
    scene:'波紋のあと、鏡の中にニルスがあらわれ、三人で笑う。',
    run:{part:'outro'}, start:{cue:'mirror3'}, dur:3, poster:1.2,
    art:[cues+'function reflect('], call:[data+'act5.js#@cue mirror3',cues+'mirror3:async']
  },{
    id:'2-j7-wait', number:'072', name:'窓辺の女の人', place:'tw7', step:'j7', kind:'stage',
    scene:'欠けた星が光る。帰り道を照らす大きな灯りのそばに、女の人の影。寮のランタンはまだ窓台にある。',
    run:{part:'intro'}, start:{cue:'waitingWindow'}, dur:2.4, poster:1.1,
    art:[light+'function dorm(',light+'A.lanternUnder='], call:[data+'act5.js#@cue waitingWindow']
  },{
    id:'2-j7-call', number:'073', name:'寮からの「ここにいるよ」', place:'tw7', step:'j7', kind:'stage', focus:frame,
    scene:'今度は塔から寮を見下ろす。窓辺で待っていたオーケが先にランタンを浮かせる。',
    run:{part:'intro'}, start:{cue:'dormCall'}, dur:2.9, poster:1.91,
    art:[light+'function dorm(',light+'function closeWindow('], call:[data+'act5.js#@cue dormCall']
  },{
    id:'2-j7-wave', number:'074', name:'塔から手を振るロッタ', place:'tw7', step:'j7', kind:'stage', focus:[0,38,1032,580],
    scene:'フィンが塔の小さなランタンを浮かせると、ロッタがオーケに向かって手を振る。',
    run:{part:'outro'}, start:{cue:'waveWindow'}, dur:2.2, poster:1.2,
    art:[light+'A.waveLotta='], call:[data+'act5.js#@cue waveWindow']
  },{
    id:'2-j7-joy', number:'075', name:'うれしくて何度も', place:'tw7', step:'j7', kind:'stage', focus:frame,
    scene:'左手前のランタンに返事をもらったオーケ。右奥の窓で灯りが何度もはずむ。',
    run:{part:'outro'}, start:{cue:'dormJoy'}, dur:3.4, poster:1.64,
    art:[light+'function remote(',light+'function closeWindow('], call:[data+'act5.js#@cue dormJoy']
  },{
    id:'2-j7-wick', number:'076', name:'いちばん遠い灯り', place:'tw7', step:'j7', kind:'window',
    scene:'オーケの合図を見とどけて、窓のランプの芯に寄る。',
    run:{part:'outro'}, start:{cue:'wick'}, dur:2.5, poster:1,
    art:[art+'function token('], call:[data+'act5.js#@cue wick',cues+"wick:()=>"]
  },{
    id:'2-j7b-shift', number:'077', name:'塔の主のためのいす', place:'tw7', step:'j7b', kind:'stage', focus:[420,120,1000,562],
    scene:'ロッタが器を運び、ニルスがいすを引く。塔の主がはじめて腰をおろす。',
    run:{part:'intro'}, start:{cue:'shift'}, dur:3, poster:2.6,
    art:[acting+'A.towerServing'], call:[data+'act5.js#@cue shift',cues+'shift:async']
  },{
    id:'2-j7b-uncover', number:'078', name:'ふたを取ったスープ', place:'tw7', step:'j7b', kind:'window',
    scene:'運んできた器のふたが開き、湯気があがる。',
    run:{part:'intro'}, start:{line:'ふたを取り'}, dur:3, poster:1,
    art:[acting+'uncover('], call:[acting+"text.includes('ふたを取り')",data+'act5.js#ふたを取り']
  },{
    id:'2-j7b-sunrise', number:'079', name:'灯り番の夜明け', place:'tw7', step:'j7b', kind:'stage',
    scene:'窓のむこうの雪原が、夜明けの色に変わる。',
    run:{part:'intro'}, start:{cue:'sunrise'}, dur:2.6, poster:1,
    art:[cues+'const light=async'], call:[data+'act5.js#@cue sunrise',cues+'sunrise:async']
  },{
    id:'2-j7b-sea', number:'080', name:'窓辺のいすから見る海', side:'寄り道', place:'tw7', step:'x1', kind:'window',
    scene:'後日、塔の窓辺のいすで「海を眺める」を選ぶと、雪原が一度だけ海に見える。',
    run:{act:'sea',who:'watchChair'}, start:{cue:'sea'}, dur:2, poster:1,
    art:[art+"if(id==='sea')"], call:["js/ch2-play.js#await B.cue('sea')",cues+"sea:()=>"]
  },
  // ---- 家 ----
  {
    id:'2-y1-lake', number:'081', name:'羅針盤の下の湖', side:'寄り道', place:'town', step:'y1', kind:'stage', canvas:'#over .mapw canvas', view:'play',
    scene:'地図の羅針盤に言葉をかけると、かくれていた湖があらわれ、氷に塔がさかさに映る。',
    run:{call:async(H,C,top)=>{await top();await H.winterMagic.answer();}}, start:{top:true}, dur:1.5, poster:1.2,
    art:[magic+'M.answer=','lab/visual-phase5-3-a2/atlas/region.js#'], call:["js/ch2-play.js#await H.winterMagic.answer(c)"]
  },{
    id:'2-y2-label', number:'082', name:'なべの札をおさえる兄妹', side:'寄り道', place:'home', step:'y2', kind:'window',
    scene:'湯気でめくれた札をかわかし、兄妹で紙の両はしをおさえる。',
    fixture:{flags:['q_homework','q_homework2']},
    run:{side:'homework'}, start:{line:'紙の両はし'}, dur:2.4, poster:.8,
    art:[acting+'label('], call:[acting+"text.includes('紙の両はし')",data+'sides.js#紙の両はし']
  },{
    id:'2-y2-faces', number:'083', name:'札に足した似顔絵', side:'寄り道', place:'home', step:'y2', kind:'window',
    scene:'ティルダが札のすみに、二人の小さな似顔絵をかき足す。',
    fixture:{flags:['q_homework','q_homework2']},
    run:{side:'homework'}, start:{line:'似顔絵'}, dur:2.4, poster:1,
    art:[acting+'label('], call:[acting+"text.includes('似顔絵')",data+'sides.js#似顔絵']
  },{
    id:'2-y2-spoon', number:'084', name:'花のスプーンをたどる指', side:'寄り道', place:'home', step:'y2', kind:'window',
    scene:'じいちゃんが、名前を思い出せない花のほりものを親指でたどる。',
    run:{secret:'spoon'}, start:{line:'親指で 花びら'}, dur:2.6, poster:1,
    art:[acting+'spoon('], call:[acting+"text.includes('親指で 花びら')",data+'sides.js#親指で 花びら']
  },{
    id:'2-y2-hands', number:'085', name:'スプーンごと包む手', side:'寄り道', place:'home', step:'y2', kind:'window',
    scene:'祖父のあたたかい手が、スプーンごとフィンの手を包む。',
    run:{secret:'spoon'}, start:{line:'スプーンごと'}, dur:2.4, poster:1,
    art:[acting+'spoon('], call:[acting+"text.includes('スプーンごと')",data+'sides.js#スプーンごと']
  },
  // ---- 返事のない朝 ----
  {
    id:'2-x1-welcome', number:'086', name:'帰ってきた夜', place:'lounge', step:'x1', kind:'stage', focus:frame,
    scene:'談話室でオーケがランタンを上げてみせる。塔から今夜も返事が届く。',
    run:{part:'intro'}, start:{cue:'welcomeLight'}, dur:2.9, poster:1.58,
    art:[light+'function remote(',light+'function closeWindow('], call:[data+'act6.js#@cue waitingWindow',data+'act6.js#@cue welcomeLight']
  },{
    id:'2-x1b-write', number:'087', name:'腕への代筆', place:'lounge', step:'x1b', kind:'window',
    scene:'フィンが、名札をお手本にオーケの腕へ名前を書く。最後の線を手首までのばす。',
    run:{part:'outro'}, start:{cue:'writeArm'}, lines:2, dur:4.6, poster:1.8,
    art:["lab/cinematics/study/writing.js#register('087'",art+'A.hands='], call:[data+'act6.js#@cue writeArm',cues+'writeArm:()=>']
  },{
    id:'2-x2-wake', number:'088', name:'肩をゆするリヴ', place:'class', step:'x2', kind:'stage', focus:[560,180,760,428],
    scene:'返事のないオーケに、リヴが歩みよって肩をゆする。',
    run:{part:'intro'}, start:{cue:'awake'}, dur:2.2, poster:1,
    art:[cues+'awake:async'], call:[data+'act6.js#@cue awake']
  },{
    id:'2-x2-bare', number:'089', name:'線の消えた腕', place:'class', step:'x2', kind:'window',
    scene:'オーケが見おろした腕に、ゆうべの字は一本も残っていない。',
    run:{part:'intro'}, start:{cue:'bareArm'}, dur:2.6, poster:1,
    art:[art+'armView'], call:[data+'act6.js#@cue bareArm',cues+'bareArm:()=>']
  },{
    id:'2-x2-white', number:'090', name:'白くなる名札', place:'class', step:'x2', kind:'window',
    scene:'呼びかけた名札から、オーケの字が抜けて白くなる。',
    run:{part:'outro'}, start:{cue:'tag_white'}, dur:4.2, poster:1.6,
    art:["lab/cinematics/study/card.js#register('090'",art+'A.hands='], call:[data+'act6.js#@cue tag_white',cues+'B.bleach = async']
  },{
    id:'2-x2-principal', number:'091', name:'教室へ入る校長', place:'class', step:'x2', kind:'stage', focus:[560,120,1000,562],
    scene:'廊下にいた校長が、教室へ踏みこむ。',
    run:{part:'outro'}, start:{line:'医務室へ 連絡を'}, dur:2.4, poster:.4,
    art:[acting+'principal'], call:[acting+"who==='odile'&&!principal",data+'act6.js#医務室へ 連絡を']
  },{
    id:'2-x2-seat', number:'092', name:'隣にいすを引くニルス', place:'class', step:'x2', kind:'stage', focus:[420,180,900,506],
    scene:'ニルスがオーケの隣へ歩き、いすを引く。',
    run:{part:'outro'}, start:{cue:'seat'}, dur:2.6, poster:.8,
    art:[art+'A.walkToSeat'], call:[data+'act6.js#@cue seat',cues+'seat:async']
  },{
    id:'2-x2-tune', number:'093', name:'教室で歌う四つの音', place:'class', step:'x2', kind:'stage', focus:[300,80,1000,562],
    scene:'談話室と同じ節で、ロッタがオーケを呼ぶ。',
    run:{part:'outro'}, start:{cue:'tune'}, dur:2.2, poster:1.2,
    art:[art+'function music('], call:[data+'act6.js#@cue tune',cues+'tune:async']
  },{
    id:'2-x2-finger', number:'094', name:'ほんの少し動く指', place:'class', step:'x2', kind:'window',
    scene:'歌に、オーケの指先だけがこたえる。',
    run:{part:'outro'}, start:{cue:'finger'}, dur:2.8, poster:.6,
    art:[acting+'finger('], call:[data+'act6.js#@cue finger',cues+"finger:()=>"]
  },{
    id:'2-x2-end', number:'095', name:'第二章の結び', place:'class', step:'x2', kind:'stage', view:'play',
    scene:'暗転のあと、章の結びの題字。画面の文字（DOM）で出すため、本編相当だけで確認する。',
    run:{part:'outro'}, start:{cue:'curtain'}, dur:3.8, poster:2.4,
    art:['js/ui.js#U.title = async'], call:[data+'act6.js#@cue curtain',cues+'curtain:async']
  },{
    id:'2-xx-beside', number:'096', name:'四皿のスープ', place:'class', step:'xx', kind:'window',
    scene:'自由時間。オーケのそばに座ると、四人の前に四皿のスープ。',
    run:{act:'sit',who:'pupilB'}, start:{cue:'beside'}, dur:3.4, poster:1.4,
    art:[acting+'A.beside='], call:["js/ch2-play.js#\\n@cue beside\\n",cues+"beside:()=>"]
  },
  // ---- 寄り道（放課後から遊べる順） ----
  {
    id:'2-s-board', number:'097', name:'黒板の「春は？」', side:'寄り道', place:'class', step:'e1', kind:'stage', focus:[420,40,900,506],
    scene:'朗読の時間のあと、黒板にリヴの字が残る。',
    fixture:{flags:['q_reading','q_reading2'],stage:H=>{H.winter.holdBoard=true;H.world.get('classbowl').s.ice=1;}},
    run:{side:'reading'}, start:{line:'黒板に'}, dur:2, poster:1,
    art:[art+"w.F('q_reading2')&&!B.holdBoard"], call:[details+"text.includes('黒板に')",data+'sides.js#黒板に「春は？」']
  },{
    id:'2-s-kitten1', number:'098', name:'屋根の雪からコケ', side:'寄り道', place:'town', step:'e1', kind:'stage', focus:[1120,60,480,270],
    scene:'名前を呼ぶと、屋根の雪から子ネコが顔を出す。',
    fixture:{flags:['q_kittens','kit1']},
    run:{side:'kittens',on:0}, start:{line:'屋根の雪が'}, dur:1.8, poster:.9,
    art:[details+"if(kit&&W.place==='town')"], call:[details+"text.includes('屋根の雪が')",data+'sides.js#屋根の雪が']
  },{
    id:'2-s-kitten2', number:'099', name:'空の樽からコイシ', side:'寄り道', place:'town', step:'e1', kind:'stage', focus:[1120,380,480,270],
    scene:'空の樽のなかから、小石もようの子ネコ。',
    fixture:{flags:['q_kittens','kit1','kit2']},
    run:{side:'kittens',on:1}, start:{line:'空の樽の'}, dur:1.8, poster:.9,
    art:[details+"if(kit&&W.place==='town')"], call:[details+"/樽の|空の樽/",data+'sides.js#空の樽の']
  },{
    id:'2-s-kitten3', number:'100', name:'はしごの上のコショウ', side:'寄り道', place:'town', step:'e1', kind:'stage', focus:[520,80,480,270],
    scene:'はしごのてっぺんで、くしゃみをした子ネコ。',
    fixture:{flags:['q_kittens','kit1','kit2','kit_right','kit3']},
    run:{side:'kittens',on:4}, start:{line:'はしごの てっぺん'}, dur:1.8, poster:.9,
    art:[details+"if(kit&&W.place==='town')"], call:[details+"text.includes('はしごの てっぺん')",data+'sides.js#はしごの てっぺん']
  },{
    id:'2-s-paws', number:'101', name:'帳面にのこる足あと', side:'寄り道', place:'town', step:'e1', kind:'window',
    scene:'ミケと三匹の子ネコが、名札帳に前足をのせる。',
    fixture:{flags:['q_kittens','q_kittens2','kit1','kit2','kit_right','kit3']},
    run:{side:'kittens'}, start:{line:'フィンの帳面に'}, dur:2.4, poster:1.4,
    art:[details+'function paws(g,t)'], call:[details+"text.includes('フィンの帳面に')",data+'sides.js#フィンの帳面に']
  },{
    id:'2-s-reel', number:'102', name:'海へのびる糸まき', side:'寄り道', place:'hill', step:'e1', kind:'stage',
    scene:'糸まきが糸をひとすじのばしながら、遠い港の兄のもとへ飛ぶ。',
    fixture:{flags:['q_reel']},
    run:{cue:'reel_fly'}, start:{cue:'reel_fly'}, dur:1.7, poster:.9,
    art:[magic+'M.reel='], call:["js/ch2-play.js#await B.cue('reel_fly')",cues+'reel_fly:async']
  },{
    id:'2-s-parcel', number:'103', name:'糸の先の小包', side:'寄り道', place:'hill', step:'e1', kind:'stage', focus:[500,210,560,315],
    scene:'糸をたぐったペッテルの手に、兄からの小包がとどく。',
    fixture:{flags:['q_reel','q_reel2','back_lostreel']},
    run:{side:'reel',gift:'reel'}, start:{top:true}, dur:2.4, poster:1,
    art:[magic+'function parcel(c,b)'], call:["js/ch2.js#B.showGift={id,start:G.t}",data+'sides.js#小包だ！']
  },{
    id:'2-s-crown', number:'104', name:'星のない七本目', side:'寄り道', place:'hall', step:'e1', kind:'window',
    scene:'校長の髪かざり。七本目の先だけ、針金がむきだしになっている。',
    fixture:{flags:['took','back_lostcrown']},
    run:{side:'crown',part:'ask'}, start:{line:'七本目の先'}, dur:2, poster:1,
    art:[details+'function crown(g,t,restored)'], call:[details+"text.includes('七本目')",data+'sides.js#七本目の先。']
  },{
    id:'2-s-crown-star', number:'105', name:'七本目にもどる星', side:'寄り道', place:'hall', step:'e1', kind:'window',
    scene:'氷の中で見つけた小さな星を、校長が七本目の先へつける。',
    fixture:{flags:['took','back_lostcrown','q_crown','q_crown2','m_star']},
    run:{side:'crown'}, start:{line:'七本目を'}, dur:2.6, poster:.9,
    art:[details+'function crown(g,t,restored)'], call:[details+"text.includes('七本目')",data+'sides.js#七本目を、']
  },{
    id:'2-s-page', number:'106', name:'もどった字と返る本', side:'寄り道', place:'library', step:'e1', kind:'stage', focus:[680,300,860,484],
    scene:'うすれた見出しに「アク」の字がもどり、本が見習い司書リブラのもとへ飛んで帰る。',
    fixture:{flags:['q_libra']},
    run:{call:(H,C,top,read)=>H.hold(async()=>{
      const e=H.world.get('pale1');
      await top();await H.winterMagic.restorePage(e,'ak');
      await H.ui.show(()=>read(C.sides.libra.on[0].txt));await H.winterMagic.returnPage(e);
    })}, start:{top:true}, lines:2, dur:3.2, poster:1.95,
    art:[magic+'M.restorePage=async',magic+'M.returnPage=async'], call:["js/ch2-play.js#await H.winterMagic.restorePage(book,letter)","js/ch2-play.js#await H.winterMagic.returnPage(book)"]
  },{
    id:'2-s-folded', number:'107', name:'羽のかたちの名札', side:'寄り道', place:'library', step:'e1', kind:'stage', focus:[420,180,760,428],
    scene:'四つに折った紙をひらくと、折り目が「リブラ」の三文字になる。',
    fixture:{flags:['q_libra','q_libra2','pale1','pale3']},
    run:{side:'libra',gift:'libra'}, start:{top:true}, lines:2, dur:5, poster:3.6,
    art:[magic+'function folded'], call:["js/ch2.js#B.showGift={id,start:G.t}",data+'sides.js#四つに 折った']
  },{
    id:'2-s-hide', number:'108', name:'六人いっせいの返事', side:'寄り道', place:'court', step:'e1', kind:'stage',
    scene:'名札で呼ばれたかくれんぼ組が、雪の下や木のかげから一度に返事をする。',
    fixture:{flags:['q_hide','hide6'],stage:H=>{for(let i=1;i<=6;i++)H.world.get('hk'+i).s.hid=0;}},
    run:{side:'hide',on:0}, start:{line:'六人が いっせいに'}, dur:2.2, poster:1,
    art:[details+"w.F('hide6'))for(let i=1;i<=6;i++)"], call:[details+"text.includes('六人が いっせいに')",data+'sides.js#六人が いっせいに']
  },{
    id:'2-s-peek', number:'109', name:'片目をあけたカゲヒョウ', side:'寄り道', place:'court', step:'e1', kind:'stage', focus:[780,330,640,360],
    scene:'おにになった大きな猫。目をつぶったふりで、左の目だけうっすらあいている。',
    fixture:{flags:['q_hide','hide6'],stage:H=>{for(let i=1;i<=7;i++)H.world.get('hk'+i).s.hid=0;}},
    run:{side:'hide'}, start:{line:'左の目だけ'}, dur:2, poster:1,
    art:[details+"B.peeking=w.g('hk7')"], call:[details+"text.includes('左の目だけ')",data+'sides.js#左の目だけ']
  },{
    id:'2-s-korobi', number:'110', name:'学院へころがる雪だるま', side:'寄り道', place:'hill', step:'e1', kind:'stage', focus:[620,160,980,551],
    scene:'作った人の名を聞いた雪だるまが、学院のほうへまっすぐころがりだす。',
    fixture:{flags:['q_korobi']},
    run:{side:'korobi',on:0}, start:{line:'ころがりだした'}, dur:2.4, poster:.8,
    art:[details+'B.depart=o=>'], call:[details+"text.includes('ころがりだした')",data+'sides.js#ころがりだした']
  }
  ]);
  // 戦いそのものは映さず、勝った直後の一場面へ入る。
  async function won(H,C,top,id){
    const start=H.fight.start,last=H.fight.last;
    H.fight.start=async()=>{await top();return 'win';};
    H.fight.last=C.fights[id].foes.map(k=>({k,g:'win'}));
    try{await H.hold(()=>H.ui.show(()=>H.winterFight.start(id)));}
    finally{H.fight.start=start;H.fight.last=last;}
  }
})();
