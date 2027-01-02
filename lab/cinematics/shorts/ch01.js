/* 第一章のショートムービー。絵と台詞は本編（js/story.js ほか）にあり、ここには呼び出しかただけを書く。 */
Shorts.add(1,[
  {
    id:'1-v2-rope', number:'001', name:'樽の綱が切れる', place:'village', step:'v2', kind:'window',
    scene:'初めて「ルフ」と声に出した直後。荷車の樽をしばる綱が切れ、六つの樽が崩れはじめる。',
    run:{part:'intro'}, start:{call:'rope'}, dur:2.6, poster:.45,
    art:['js/illustrations.js#function broken','js/illustrations.js#function rope'], call:['js/story.js#@rope','js/story.js#rope: () =>']
  },{
    id:'1-v2-fall', number:'002', name:'落ちてくる樽、止まる世界', place:'village', step:'v2', kind:'stage', focus:[420,150,760,428],
    scene:'樽の山がティルダの頭上へかたむき、じいちゃんが駆け寄る。',
    run:{part:'intro'}, start:{after:'綱の切れる音がした'}, lines:2, dur:3.6, poster:1,
    art:['js/props.js#barrels'], call:["js/story.js#b.hang = 190; b.tilt = -.3; G.move(b"]
  },{
    id:'1-v2-float', number:'003', name:'みんな浮いた', place:'village', step:'v2', kind:'stage', focus:[120,40,1260,709],
    scene:'「ルフ」が広場じゅうに効く。人も牛も順に浮き、さかさまのモルテンが現れる。',
    run:{part:'outro'}, start:{after:'……ういてる'}, dur:4.8, poster:3.4,
    art:['js/story.js#m.tilt = Math.PI'], call:["js/story.js#for (const e of all) { up(e.id)"]
  },{
    id:'1-v2-land', number:'004', name:'「ノン・ルフ」で降りる', place:'village', step:'v2', kind:'stage', focus:[120,40,1260,709],
    scene:'モルテンの一言で、みんなが地面に戻る。空に残るのは、わたげ・凧・シャボン玉だけ。',
    run:{part:'outro'}, start:{after:'『ノン・ルフ』'}, dur:2.6, poster:.3,
    art:["js/story.js#m.tilt = 0; W.ents.forEach"], call:["js/story.js#m.tilt = 0; W.ents.forEach"]
  },{
    id:'1-a1-fly', number:'005', name:'トランクごと飛ぶロッタ', place:'court', step:'a1', kind:'stage', focus:[420,20,900,506],
    scene:'軽くなったトランクから手が離れず、ロッタが中庭の空へ昇っていく。',
    run:{part:'outro'}, start:{after:'手が 離れな'}, dur:3.4, poster:1.5,
    art:["js/story.js#t.s.up = 2; l.s.up = 2"], call:["js/story.js#t.s.up = 2; l.s.up = 2"]
  },{
    id:'1-a1-string', number:'006', name:'ひもをつかむニルス', place:'court', step:'a1', kind:'stage', focus:[420,20,900,506],
    scene:'いつのまにかいたニルスが駆け寄り、トランクのひもをつかむ。',
    run:{part:'outro'}, start:{after:'下ろしかた、わからない'}, dur:2.6, poster:.6,
    art:["js/story.js#await G.move(n, 850, 590, 260)"], call:["js/story.js#await G.move(n, 850, 590, 260)"]
  },{
    id:'1-c1-hat', number:'007', name:'校長の帽子に火', place:'hall', step:'c1', kind:'stage', focus:[420,60,900,506],
    scene:'張りきったロッタの「イグ」が校長の帽子に飛ぶ。話を続ける校長。',
    run:{part:'outro'}, start:{after:'『イグ』ーーーーっ！！'}, lines:2, dur:4.6, poster:.6,
    art:["js/story.js#s('odile').fire = 2"], call:["js/story.js#s('odile').fire = 2"]
  },{
    id:'1-k1-fire', number:'008', name:'教室が燃える', place:'class', step:'k1', kind:'stage', focus:[200,0,1200,675],
    scene:'「イグ・イグ・イグ」。机の上の物とロッタに、いっせいに火がつく。',
    run:{part:'outro'}, start:{after:'『イグ・イグ・イグ』'}, dur:2.8, poster:.7,
    art:["js/story.js#['teacup', 'pot', 'broom', 'dragonbone', 'globe'].forEach"], call:["js/story.js#['teacup', 'pot', 'broom', 'dragonbone', 'globe'].forEach"]
  },{
    id:'1-h1-shimi', number:'009', name:'字をくわえて逃げる紙魚', place:'hill', step:'h1', kind:'stage', focus:[120,20,1260,709],
    scene:'風車の字をくわえた紙魚が、三人の頭上を横切って町のほうへ飛び去る。',
    run:{part:'outro'}, start:{after:'ぽっかり穴が あいた'}, lines:2, dur:4.6, poster:1.6, read:.2,
    art:["js/story.js#W.add(HV.thing('shimi', 'bug'"], call:["js/story.js#W.add(HV.thing('shimi', 'bug'"]
  },{
    id:'1-t1-slip', name:'白い炉をすべる火', place:'town', step:'t1', kind:'stage', focus:[0,54,1120,630],
    scene:'ロッタの「イグ」でついた小さな火が、白い炉に乗れずにすべって消える。炉から抜けた字を呼びもどすと、三代ぶんの炎が立ちあがる。',
    // 唱えた火と、字を取り戻した火を続けて見比べる。間の操作は本編の「取り戻す」処理をそのまま呼ぶ。
    run:{call:H=>H.hold(()=>H.ui.show(async()=>{
      const q=H.story.steps.find(s=>s.id==='t1'),forge=H.world.get('forge');
      await H.story.play(q.intro);
      H.ui.talkClose();forge.lost=[];forge.s.fire=1;await H.play.regain(forge,'ig');
      await q.outro({});
    }))},
    start:{line:'わたしが 言える'}, lines:5, read:2.2, dur:21, poster:4.8,
    art:["js/ch1-scenes.js#define('hearth'",'js/ch1-scenes.js#function slip','js/ch1-scenes.js#function awaken'],
    call:['js/story.js#@act hearth first','js/story.js#@act hearth wake']
  },{
    id:'1-n1-papers', name:'ロッタの練習用紙', place:'lounge', step:'n1', kind:'stage', focus:[240,54,1120,630],
    scene:'ロッタがためらいながら机の下から束を出す。机いちめんに広がる紙に、同じ字が何百も並び、やがて泳ぎだす。',
    run:{part:'intro'}, start:{after:'そこは、ペンだこ'}, lines:4, read:2.2, dur:14, poster:6.3,
    art:["js/ch1-scenes.js#define('papers'",'js/ch1-scenes.js#const letters','js/ch1-scenes.js#function table'],
    call:['js/story.js#@act papers bring','js/story.js#@act papers swim']
  },{
    id:'1-n1-pals', number:'010', name:'三人にうかぶ同じ字', place:'lounge', step:'n1', kind:'stage', focus:[300,120,1000,562],
    scene:'ココアを飲む三人の肩の上に、仲間の字「アミ」がうかぶ。',
    run:{part:'outro'}, start:{after:'おなじ字が うかんでいた'}, dur:3.4, poster:.8,
    art:["js/story.js#{ w: 'ami', r: 56"], call:["js/story.js#{ w: 'ami', r: 56"]
  },{
    id:'1-n2-white', number:'011', name:'白くなる暖炉', place:'lounge', step:'n2', kind:'stage', focus:[200,40,1200,675], view:'play',
    scene:'暗転のあいだに火の字が抜け、明けると暖炉とオルゴールが白い。',
    run:{part:'outro'}, start:{after:'はっきり 書いてある'}, lines:2, dur:5, poster:3.4,
    art:["js/story.js#f.lost = ['ig']; f.s.fire = 0"], call:["js/story.js#f.lost = ['ig']; f.s.fire = 0"]
  },{
    id:'1-r3-kneel', number:'012', name:'ひざをつくシカ', place:'gorge', step:'r3', kind:'stage', focus:[620,90,980,551],
    scene:'力で止めたカミナリジカが、荒い息でひざをつく。', fixture:{flags:['crossed','g_shika']},
    run:{part:'outro'}, start:{top:true}, dur:3.2, poster:2,
    art:['lab/character-motion-phase2-10/deer.js#kneel'], call:["js/story.js#HV.castArt.cue(e,kind?'walk':'kneel'"]
  },{
    id:'1-r3-heal', number:'013', name:'とげをぬいてもらうシカ', place:'gorge', step:'r3', kind:'stage', focus:[620,90,980,551],
    scene:'ニルスが足のとげをぬく。シカは折れた角をフィンの前へ押しやる。', fixture:{flags:['crossed','g_shika']},
    run:{part:'outro'}, start:{call:'cast:calm'}, dur:4.2, poster:1,
    art:['lab/character-motion-phase2-10/deer.js#calm'], call:['js/story.js#@healdeer','js/story.js#healdeer: () =>']
  },{
    id:'1-r3-bow', number:'014', name:'鼻先でふれるシカ', place:'gorge', step:'r3', kind:'stage', focus:[620,90,980,551],
    scene:'しずめて助けたときの分岐。なおった足で歩いたシカが、フィンのひたいに鼻をよせる。',
    fixture:{flags:['crossed','g_shika'],beasts:{shika:{c:1,w:0}}},
    run:{part:'outro'}, start:{call:'cast:lower'}, dur:4, poster:1.2,
    art:['lab/character-motion-phase2-10/deer.js#lower'], call:['js/story.js#@bowdeer','js/story.js#bowdeer: () =>']
  },{
    id:'1-b2-words', number:'015', name:'飛び立つ百六十八の字', place:'ruin2', step:'b2', kind:'stage',
    scene:'リブラが返した字が、ぽつぽつと、やがて部屋いっぱいに昇る。このあと通常ムービー「言葉が帰る夜」へ続く。',
    fixture:{words:['ruf','ig','ak','gran','vita','ami','vel','sana','som','tera','tor','non','nil']},
    run:{part:'outro'}, start:{after:'ゼンブ、カエス'}, dur:5, poster:2.6,
    art:["js/story.js#for (let i = 0; i < 168; i++)"], call:["js/story.js#for (let i = 0; i < 168; i++)"]
  },{
    id:'1-e1-cords', name:'ティルダの三本のひも', place:'hall', step:'e1', kind:'stage', focus:[130,54,1120,630],
    scene:'手紙を胸に抱いたフィンが、小さな包みをほどく。太さも編み目もふぞろいな三本のひもを、三人がそれぞれの手首につける。',
    run:{part:'intro'}, start:{line:'…………っ。'}, lines:5, read:1.6, dur:15, poster:8.6,
    art:["js/ch1-scenes.js#define('cords'",'js/ch1-scenes.js#function braid','js/ch1-scenes.js#function crayon'],
    call:['js/story.js#@act cords read','js/story.js#@act cords tie']
  },{
    id:'1-s2-tower', number:'016', name:'七つめの塔があらわれる', place:'court', step:'s2', kind:'stage',
    scene:'鐘とともに中庭の空がひらけ、だれも見ていなかった七つめの塔が立つ。',
    run:{part:'outro'}, start:{top:true}, dur:8.4, poster:6.4,
    art:["js/story.js#G.tower7 = k","js/stage.js#G.towerDrop"], call:["js/story.js#set('tower7'); G.look(800, -120, 1.06)"]
  },{
    id:'1-s2-window', number:'017', name:'塔の窓に灯りがともる', place:'court', step:'s2', kind:'stage', focus:[520,20,560,315],
    scene:'塔のいちばん上の窓に、ぽっと灯りがひとつ。第一章の結び。',
    run:{part:'outro'}, start:{after:'いちばん上の 窓も'}, lines:3, dur:5, poster:3.6,
    art:["js/stage.js#const night = (g, t)"], call:['js/story.js#@win7','js/story.js#win7: () =>']
  },{
    id:'1-s-cat', number:'018', name:'石からもどったミケ', side:'寄り道', place:'town', step:'t2', kind:'stage', focus:[420,210,800,450],
    scene:'石のかけらをふりはらった猫が、ひょいひょいと飼い主ボルグの足もとへ帰る。',
    run:{call:H=>{H.world.get('stonecat').s.stone=0;return H.sides.check();}}, start:{line:'「にゃっ」'}, lines:2, dur:5, poster:.4,
    art:['js/sides.js#const goHome = async m'], call:['js/sides.js#const m = unstone(); await D']
  }
]);
