/* 着弾 123 種の組み立て。1行が1つのできごと
     名前: [分類, 見出し, ねらい, [[部品, 始まり, 長さ, 設定], …], その他]
   分類  A 専用の絵をそのまま使う／B 新しい専用の組み立て／C 改善した共通の部品を、色や量を変えて使う
         D いまの絵で十分（言葉がしみこむ絵だけ）／E 演出を足さないほうが自然（言葉がはね返る・素通りする）／F 将来の候補
   その他 shake, flash  画面の揺れと光。値は本編の X と同じ（増やしていない）
         fate  飛んできた字の行方。bounce はじかれる／pass 素通り／crumble くずれる
         on, pre, post  研究室で試すときの対象と、前後の状態。本編では使わない */
(K => {
  'use strict';
  const FIRE = ['#ffb84a', '#ff8a3a', '#fff0a8'], ICE = ['#ffffff', '#c8ecff', '#a8dcf6'], AIR = ['#ffffff', '#b8f6ea', '#8ae0d0'], VIO = ['#ffffff', '#e8c8ff', '#d09cf2'], ROSE = ['#ffffff', '#ffd0dc', '#ff9ab4'], GOLD = ['#ffffff', '#fff0b0', '#ffd860'], PEACH = ['#fff0d0', '#ffcf8a', '#ff9ab4'], BLOOM = ['#ffd0e2', '#ff9ab8', '#fff2c0', '#e6c8ff'], ZAP = ['#ffffff', '#fff29a', '#ffe04a'], NIGHT = ['#ffffff', '#c8d0ff', '#9aa4e8'], SKY = ['#ffffff', '#c4f2ff', '#7fd8f4'], ICEROCK = ['#ffffff', '#c4ecfc', '#5a9cc8'], STONE = ['#f0ebe2', '#b8b0bc', '#5c5468'], CLAY = ['#f2dcc0', '#c49c78', '#6a4c3a'];
  const ring = (col, edge, o) => ({ col, edge, ...o }), up = (shape, cols, n, o) => ({ shape, cols, n, move: 'up', ...o }), out = (shape, cols, n, o) => ({ shape, cols, n, move: 'out', ...o }), pop = (shape, cols, n, o) => ({ shape, cols, n, move: 'burst', ...o }), into = (shape, cols, n, o) => ({ shape, cols, n, move: 'in', ...o }), fall = (shape, cols, n, o) => ({ shape, cols, n, move: 'down', ...o });
  const BLOCK = [['dust', 0, .5, { n: 6, far: .3, r: .7 }]];
  const E = {
    // ---- 火と熱 ----
    burn: ['C', '火がつく', '足もとから炎が立ち、体の炎へつながる', [['flames', 0, .62, { n: 7, size: .8 }], ['motes', .04, .8, up('ember', FIRE, 11, { size: 5 })]], { on: 'mokujin', post: [['fire', 1]] }],
    blaze: ['B', '一気に燃えひろがる', '炎の輪が大きく開き、火の粉がはじける', [['ring', 0, .5, ring('#ffd27a', '#d8481c', { w: 9, r1: 1.05 })], ['flames', 0, .85, { n: 11, size: 1.28 }], ['motes', .05, 1, pop('ember', FIRE, 18, { size: 6 })]], { shake: 5, on: 'tree', post: [['fire', 2]] }],
    scorch: ['B', 'あちち', '小さな炎と湯気がぱっと上がる。人にはこわくない大きさ', [['flames', 0, .42, { n: 5, size: .55 }], ['lines', .04, .4, { n: 7, top: 1, col: '#fff0c0', edge: '#c8502a', far: .5, w: 4 }], ['steam', .1, .7, { n: 5, a: .5 }], ['motes', 0, .6, pop('ember', FIRE, 8, { size: 5 })]], { on: 'lotta', post: [['fire', 1]] }],
    bigfire: ['C', 'もっと大きな炎', '炎の輪を、量と高さだけ増やす', [['flames', 0, .8, { n: 10, size: 1.35 }], ['ring', .05, .5, ring('#ffc05a', '#c8401c', { w: 7, at: 'mid' })], ['motes', .05, .9, up('ember', FIRE, 16, { size: 6 })]], { on: 'mokujin', pre: [['fire', 1]], post: [['fire', 2]] }],
    hotstone: ['A', '石が赤く焼ける', '4.2 の専用の絵を維持', [['flames', 0, .6, { n: 6, size: .6 }], ['motes', 0, .8, up('ember', FIRE, 10)]], { on: 'rock', pre: [['stone', 1]], post: [['fire', 1]] }],
    boil: ['B', '湯がわく', '泡がのぼり、湯気がたちこめる', [['bubbles', 0, .9, { n: 12 }], ['steam', .1, 1, { n: 10 }]], { on: 'pond', post: [['fire', 1]] }],
    melt: ['A', '氷がとける', '4.2 の専用の絵を維持', [['steam', .1, .8, { n: 5, a: .5 }], ['motes', 0, .8, fall('drop', ICE, 12)]], { on: 'mokujin', pre: [['ice', 1]], post: [['ice', 0], ['wet', 1]] }],
    steam: ['A', 'いっきに湯気', '4.2 の専用の絵を維持', [['steam', 0, 1, { n: 13 }]], { on: 'mokujin', pre: [['wet', 1]], post: [['wet', 0]] }],
    skyfire: ['B', '空とぶちょうちん', '浮いた体の下に炎の輪がともり、灯がのぼる', [['flames', 0, .7, { n: 6, size: .72 }], ['rays', 0, .8, { col: '#ffc27a', n: 10, r: .8 }], ['motes', .05, 1, { shape: 'ember', cols: FIRE, n: 12, move: 'orbit', size: 6 }]], { on: 'barrel', pre: [['up', 1]], post: [['fire', 1]] }],
    balloon: ['F', '熱い空気でふくらむ', '第一章には、気球になる対象（d.bag）がまだいない。出てきたときのために、あたたかい風で用意してある', [['flames', 0, .5, { n: 5, size: .5 }], ['wind', .05, .9, { col: '#fff0d4', edge: 'rgba(232,140,70,.75)', n: 3 }], ['motes', .1, .8, up('ember', FIRE, 8, { size: 4 })]], { on: 'barrel', post: [['fire', 1], ['up', 1]] }],
    douse: ['B', '火が消える', '炎があった所に熱がしぼみ、灰と煙がひとすじ残る', [['close', 0, .4, ring('#ffb070', '#7a3428')], ['steam', .06, .9, { n: 7, tone: '#a49cb0', a: .62 }], ['motes', .05, .8, up('ash', FIRE, 9, { size: 7 })]], { on: 'mokujin', pre: [['fire', 1]], post: [['fire', 0]] }],
    freeze: ['A', '水が凍る', '4.2 の専用の絵を維持', [['close', 0, .5, ring('#f0fcff', '#4a9ccc')], ['motes', 0, .8, into('flake', ICE, 12, { size: 8 })]], { on: 'mokujin', pre: [['wet', 1]], post: [['ice', 1]] }],
    chill: ['A', 'ひんやり冷える', '4.2 の専用の絵を維持', [['motes', 0, .8, fall('flake', ICE, 10, { size: 7 })]], { on: 'mokujin', post: [['cold', 1]] }],
    icy: ['D', 'もう冷えきっている', '霜の絵が見えているので、雪の粒が少し舞うだけにする', [['motes', 0, .6, out('flake', ICE, 5, { size: 6, far: .5 })]], { fate: 'bounce', on: 'mokujin', pre: [['cold', 1]] }],
    // ---- 水 ----
    wet: ['A', 'びしょぬれ', '4.2 の専用の絵を維持', [['crown', 0, .6, {}], ['motes', 0, .8, pop('drop', SKY, 12, { size: 7 })]], { on: 'mokujin', post: [['wet', 1]] }],
    sizzle: ['B', 'じゅうっと消える', '水の冠が炎を包み、湯気へ変わる', [['crown', 0, .46, { size: .8 }], ['steam', .1, 1, { n: 12 }], ['motes', .02, .7, pop('drop', SKY, 8, { size: 6 })], ['motes', .12, .8, up('ash', FIRE, 5, { size: 6 })]], { on: 'mokujin', pre: [['fire', 1]], post: [['fire', 0], ['wet', 1]] }],
    crack: ['A', '焼けた石が割れる', '4.2 の専用の絵を維持', [['shards', 0, .8, { cols: STONE }], ['steam', .05, .9, { n: 8 }]], { shake: 10, on: 'rock', pre: [['stone', 1], ['fire', 1]], post: [['fire', 0], ['hurt', 1]] }],
    sprout: ['B', '水をすってのびる', 'しずくが吸いこまれ、足もとから芽がのびる', [['motes', 0, .5, into('drop', SKY, 9, { size: 6 })], ['shoots', .14, 1, { n: 7, tall: .55 }], ['ring', .16, .6, ring('#dcf6a8', '#4f9a44')]], { on: 'tree', post: [['wet', 1]] }],
    drink: ['C', '水をすってつやつや', 'しずくが中へ吸いこまれ、葉先が光る', [['crown', 0, .4, { size: .5 }], ['motes', 0, .6, into('drop', SKY, 11, { size: 6 })], ['motes', .3, .6, out('star', ['#ffffff', '#d8f8a8'], 7, { far: .4, size: 6 })]], { on: 'pumpkin', post: [['wet', 1]] }],
    splash: ['C', 'しずくがはねる', '小さな水の冠だけ', [['crown', 0, .46, { size: .62 }], ['motes', 0, .65, pop('drop', SKY, 9, { size: 6, far: .8 })]], { on: 'mokujin', pre: [['wet', 1]] }],
    slick: ['B', '氷が厚くなる', '水が当たったそばから、氷の粒になって貼り付く', [['crown', 0, .4, { size: .6 }], ['motes', .06, .7, into('flake', ICE, 9, { size: 6 })], ['close', .1, .5, ring('#f2fdff', '#4a9ccc')]], { on: 'mokujin', pre: [['ice', 1]] }],
    rainbow: ['B', '小さな虹', '本編の虹をそのまま使い、七色の水玉を足す', [['crown', 0, .46, { size: .6 }], ['motes', 0, .9, pop('dot', ['#ff9a9a', '#ffd88a', '#a8e8a0', '#9ad0ff', '#d0a8ff'], 16, { size: 6 })]], { also: b => { HV.fx.rainbow = { x: b.cx, y: b.cy, r: 90 + b.w * .5, a: 0 }; }, on: 'rlamp', pre: [['light', 1]], post: [['wet', 1]] }],
    soggy: ['B', '毛がしょんぼり', '大きなしずくが、重たく真下へ落ちる', [['crown', 0, .46, { size: .7 }], ['motes', .05, .9, fall('drop', SKY, 14, { size: 9 })]], { on: 'hokori', post: [['wet', 1]] }],
    wetwake: ['B', 'つめたくて起きる', '水の冠と、おどろきの線', [['crown', 0, .5, {}], ['lines', .06, .42, { n: 9, top: 1, col: '#ffffff', edge: '#2f86cc', far: .6 }], ['motes', 0, .7, pop('drop', SKY, 10, { size: 7 })]], { on: 'lotta', pre: [['sleep', 1]], post: [['sleep', 0], ['wet', 1]] }],
    dry: ['B', 'からりとかわく', 'かわいた風が回り、しずくをさらっていく', [['whirl', 0, .75, { col: '#fff6e0', edge: 'rgba(210,170,110,.7)' }], ['motes', 0, .7, out('drop', SKY, 8, { size: 5 })]], { on: 'mokujin', pre: [['wet', 1]], post: [['wet', 0]] }],
    icedry: ['B', '氷がしゅわっと消える', '結晶がのぼりながら、うすい湯気にほどける', [['steam', 0, .9, { n: 9, a: .6, tone: '#eefaff' }], ['motes', 0, .8, up('flake', ICE, 9, { size: 5 })]], { on: 'mokujin', pre: [['ice', 1]], post: [['ice', 0]] }],
    wilt: ['C', '水をなくしてしおれる', 'かわいた葉が落ちる', [['motes', 0, .9, fall('dry', FIRE, 8, { size: 6 })]], { on: 'tree', pre: [['wet', 1]], post: [['wet', 0]] }],
    drain: ['B', '水がなくなる', '水が渦になって引いていく', [['close', 0, .5, ring('#d8f4ff', '#2f86cc', { at: 'ground', w: 7 })], ['close', .14, .5, ring('#a8e2f8', '#2f86cc', { at: 'ground', w: 5 })], ['motes', 0, .6, into('drop', SKY, 9, { size: 6 })]], { on: 'pond', pre: [['wet', 1]], post: [['wet', 0]] }],
    already: ['E', 'もう効き目がない', '同じことは二度起きない。字が素通りして消えるだけ', [], { fate: 'pass', on: 'mokujin', pre: [['stone', 1]] }],
    drynow: ['E', 'はじめからかわいている', '何も起きないことが答え。字が素通りする', [], { fate: 'pass', on: 'mokujin' }],
    // ---- 浮く・落ちる・重さ ----
    float: ['B', 'ふわりとうかぶ', '風が足もとから巻き上がり、体を持ち上げる', [['wind', 0, .85, { n: 3 }], ['ring', 0, .5, ring('#d8fff6', '#43a9a8', { w: 6 })], ['motes', .1, .8, up('dot', AIR, 8, { size: 4 })]], { on: 'mokujin', post: [['up', 1]] }],
    higher: ['C', 'もっと高く', '風だけを強めて、もう一度', [['wind', 0, .8, { n: 4, w: 6 }], ['motes', .05, .7, up('dot', AIR, 8, { size: 4 })]], { on: 'mokujin', pre: [['up', 1]], post: [['up', 2]] }],
    dreamfloat: ['B', '眠ったままうかぶ', '風のらせんに、夢の月と星がまじる', [['wind', 0, 1, { col: '#eeeaff', edge: 'rgba(120,112,204,.7)', n: 2 }], ['sleep', .1, 1, { n: 2 }], ['motes', .1, .9, up('star', ['#ffffff', '#d8d4ff'], 8, { size: 5 })]], { on: 'lotta', pre: [['sleep', 1]], post: [['up', 1]] }],
    rattle: ['C', 'がたがた揺れる', '持ち上げる風が足もとで止まり、土けむりだけが立つ', [['wind', 0, .5, { n: 2, w: 4 }], ['dust', .05, .6, { n: 9, far: .4 }], ['lines', .05, .4, { n: 6, top: 1, far: .3, w: 4 }]], { on: 'bigtree' }],
    unheavy: ['C', 'もとの重さにもどる', '重さの輪がほどけて上へ抜ける', [['unravel', 0, .8, { col: '#e6fff8', edge: 'rgba(70,150,150,.6)' }]], { on: 'mokujin', pre: [['heavy', 1]], post: [['heavy', 0]] }],
    bigballoon: ['B', '空の小島', '太い風の柱と、大きく広がる輪', [['ring', 0, .7, ring('#d8fff6', '#43a9a8', { w: 10, r1: 1.05 })], ['wind', 0, 1.05, { n: 5, w: 8 }], ['dust', .05, .8, { n: 10, far: .5 }]], { on: 'dragonbone', post: [['up', 1]] }],
    land: ['C', 'とすんとおりる', '小さな土けむりの輪', [['dust', 0, .6, { n: 9, far: .5 }], ['ring', 0, .4, ring('#f6ead2', 'rgba(150,120,80,.6)', { w: 4 })]], { on: 'mokujin', pre: [['up', 1]], post: [['up', 0]] }],
    slam: ['B', '地面にたたきつける', '地面が放射に割れ、土けむりが走る', [['cracks', 0, 1.05, { n: 9 }], ['ring', 0, .42, ring('#fff4d8', '#8a6040', { w: 11, r1: 1.2 })], ['dust', 0, .85, { n: 13, far: 1 }], ['shards', 0, .75, { n: 9, cols: CLAY, size: 6 }]], { shake: 12, on: 'mokujin', pre: [['up', 2]], post: [['up', 0]] }],
    bounce: ['B', 'ぼよーんとはずむ', '体の両わきに、はずむ弧がゆれる', [['boing', 0, .8, {}], ['ring', 0, .4, ring('#ffe8f2', '#b05a88', { w: 5 })], ['dust', 0, .5, { n: 6, far: .4 }]], { on: 'mokujin', pre: [['up', 1], ['soft', 1]], post: [['up', 0]] }],
    heavy: ['B', 'ずっしり重くなる', '輪が上から下へ押しつけ、足もとがきしむ', [['scan', 0, .42, { col: '#f0e2cc', edge: '#6a5a78', down: 1 }], ['cracks', .28, .8, { n: 6 }], ['dust', .28, .6, { n: 9, far: .4 }]], { shake: 4, on: 'mokujin', post: [['heavy', 1]] }],
    grounded: ['B', 'とべなくなる', '羽根が散り、風が下へ押さえる', [['wind', 0, .5, { down: 1, col: '#efe6f6', edge: 'rgba(106,90,120,.7)' }], ['motes', .05, 1, fall('feather', ['#ffffff', '#d8d0e8'], 9, { size: 6 })], ['dust', .2, .7, { n: 11, far: .7 }]], { shake: 7, on: 'dake', pre: [['up', 1]], post: [['up', 0], ['heavy', 1]] }],
    sunk: ['D', 'これ以上重くならない', '重さの絵が見えている。字がはね返るだけ', BLOCK, { fate: 'bounce', on: 'mokujin', pre: [['heavy', 1]] }],
    // ---- 大きさ ----
    grow: ['B', 'ぐんと大きくなる', '光の輪が3重に押しひろがり、線が外へ走る', [['ring', 0, .5, ring('#f8e6ff', '#9157c4', { w: 8, r1: 1.05 })], ['ring', .12, .5, ring('#e6c0fa', '#9157c4', { w: 6, r1: 1.1, at: 'mid' })], ['ring', .24, .5, ring('#f8e6ff', '#9157c4', { w: 5, r1: 1.1, at: 'top' })], ['lines', .04, .55, { n: 14, col: '#fbeeff', edge: 'rgba(120,64,170,.7)' }], ['motes', .1, .7, out('star', VIO, 8, { size: 6 })]], { on: 'mokujin', post: [['size', 2]] }],
    shrink: ['B', 'きゅっと小さくなる', '輪と線が内へ縮み、最後に点が光る', [['close', 0, .5, ring('#f8e6ff', '#9157c4', { w: 7 })], ['lines', 0, .5, { n: 14, inward: 1, col: '#fbeeff', edge: 'rgba(120,64,170,.7)' }], ['motes', .34, .5, out('star', VIO, 6, { size: 6, far: .3, from: .6 })]], { on: 'cow', post: [['size', 0]] }],
    capbig: ['B', 'これ以上大きくならない', 'ふくらみかけた輪が、途中で縮んでもどる', [['ring', 0, .26, ring('#e6d4f2', '#8a70a4', { w: 5, r1: .6, at: 'mid' })], ['close', .2, .34, ring('#e6d4f2', '#8a70a4', { w: 4 })]], { fate: 'bounce', on: 'bigtree' }],
    capsmall: ['B', 'これ以上小さくならない', '縮みかけた輪が、押しもどされる', [['close', 0, .3, ring('#e6d4f2', '#8a70a4', { w: 4 })], ['ring', .24, .32, ring('#e6d4f2', '#8a70a4', { w: 4, r1: .6, at: 'mid' })]], { fate: 'bounce', on: 'teacup' }],
    burstice: ['B', '氷をやぶって大きくなる', '広がる輪が、内から氷をはじき飛ばす', [['ring', 0, .45, ring('#f8e6ff', '#9157c4', { w: 9, r1: 1.1, at: 'mid' })], ['shards', 0, .85, { n: 16, cols: ICEROCK, size: 7, v: 1.15, slim: .5 }], ['motes', 0, .8, out('flake', ICE, 6, { size: 5 })]], { shake: 6, on: 'mokujin', pre: [['ice', 1]], post: [['ice', 0], ['wet', 1], ['size', 2]] }],
    // ---- 眠り ----
    sleep: ['B', 'すうすう眠る', '月がのぼり、寝息と小さな星がおりてくる', [['sleep', 0, 1.15, { n: 3 }], ['motes', 0, 1, fall('star', ['#ffffff', '#d4d0ff'], 9, { size: 5 })]], { on: 'mokujin', post: [['sleep', 1]] }],
    silent: ['E', '眠るものではない', 'はじめから静かなものには、字が素通りする', [], { fate: 'pass', on: 'rock' }],
    deeper: ['C', 'もっと深く眠る', '寝息をもう一度', [['sleep', 0, 1, { n: 3, moon: 0 }]], { on: 'mokujin', pre: [['sleep', 1]] }],
    toohot: ['B', '熱くて眠れない', '出かけた月が、炎に押しもどされる', [['sleep', 0, .4, { n: 0 }], ['motes', .1, .6, pop('ember', FIRE, 7, { size: 5 })]], { fate: 'bounce', on: 'mokujin', pre: [['fire', 1]] }],
    tooshock: ['B', 'びりびりして眠れない', '出かけた月が、火花に散らされる', [['sleep', 0, .4, { n: 0 }], ['arcs', .1, .4, { n: 4, far: .4, at: 'mid' }]], { fate: 'bounce', on: 'mokujin', pre: [['shock', 1]] }],
    wake: ['B', '目をさます', '眠りの色が払われ、頭の上に気づきの線が立つ', [['unravel', 0, .5, { col: '#dcd8ff', edge: 'rgba(90,82,170,.55)', n: 4 }], ['lines', .12, .45, { n: 7, top: 1, col: '#fff8d8', edge: 'rgba(170,110,40,.7)', far: .4, w: 5 }]], { on: 'mokujin', pre: [['sleep', 1]], post: [['sleep', 0]] }],
    awake: ['C', '目がかがやく', '気づきの線だけ', [['lines', 0, .45, { n: 7, top: 1, col: '#fff8d8', edge: 'rgba(170,110,40,.7)', far: .35, w: 5 }]], { on: 'mokujin' }],
    drowsy: ['C', 'うとうとする', '寝息を1つだけ（戦闘）', [['sleep', 0, .95, { n: 1, moon: 0 }]], { on: 'mokujin' }],
    // ---- 光 ----
    shine: ['B', '光りだす', '光がひらき、粒が体をめぐってのぼる', [['rays', 0, .8, {}], ['motes', 0, .9, { shape: 'star', cols: GOLD, n: 12, move: 'orbit', size: 6 }]], { on: 'mokujin', post: [['light', 1]] }],
    dazzle: ['B', '目もくらむ光', '光の帯を大きく。白い画面の光は本編の値のまま', [['rays', 0, 1, { n: 20, r: 1.5 }], ['ring', 0, .5, ring('#fffbe0', '#e9b13a', { w: 9, r1: 1.2, at: 'mid' })], ['motes', 0, .9, out('star', GOLD, 14, { size: 9 })]], { flash: .8, on: 'mokujin', pre: [['light', 1]], post: [['light', 2]] }],
    jewel: ['B', '石の中に光がともる', '石のすきまから、色のちがう光がもれる', [['rays', 0, .95, { cols: ['#c8e8ff', '#ffd0f0', '#fff0b8'], col: '#dceaff', n: 12 }], ['motes', .05, .9, out('star', ['#ffffff', '#c8e8ff', '#ffd0f0'], 11, { size: 8, far: .6 })]], { on: 'rock', pre: [['stone', 1]], post: [['light', 1]] }],
    icelight: ['B', '氷が光をちらす', '氷を通った光が、七色に分かれて広がる', [['rays', 0, 1.05, { cols: ['#ffd8f4', '#c8f0ff', '#d8ffe0', '#fff4c0'], col: '#e4f8ff', n: 18, r: 1.25 }], ['motes', 0, 1, out('star', ['#ffffff', '#c8f0ff', '#ffd8f4', '#d8ffe0'], 16, { size: 8 })]], { on: 'mokujin', pre: [['ice', 1]], post: [['light', 1]] }],
    dim: ['B', '光が消える', '灯がしぼんで、点になって消える', [['snuff', 0, .6, {}]], { on: 'mokujin', pre: [['light', 1]], post: [['light', 0]] }],
    shade: ['B', '夕方みたいに暗くなる', 'うすい影のとばりが上からおりる', [['dusk', 0, .9, { n: 11 }]], { on: 'mokujin', post: [['dim', 1]] }],
    // ---- なおす・こわす ----
    mend: ['B', 'もとどおりになおる', 'かけらが集まって、貼り付いて光る', [['shards', 0, .7, { inward: 1, n: 13, size: 7 }], ['scan', .3, .6, { col: '#ffe6ee', edge: '#dd5c86' }], ['motes', .45, .6, out('star', ROSE, 7, { size: 6, far: .4 })]], { on: 'barrel', pre: [['hurt', 1]], post: [['hurt', 0]] }],
    heal: ['B', '傷がふさがる', 'やさしい光の輪が、足もとから頭へなでる', [['scan', 0, .85, { col: '#ffe6ee', edge: '#e8708f', grain: 'sana', n: 9 }], ['motes', .2, .8, up('heart', ROSE, 5, { size: 5 })]], { on: 'mokujin', pre: [['hurt', 1]], post: [['hurt', 0]] }],
    refresh: ['C', 'すみずみまでつやつや', 'なでる光だけ。傷がないので軽く', [['scan', 0, .65, { col: '#fff2f6', edge: '#f0a0b8' }], ['motes', .3, .5, out('star', ROSE, 5, { size: 6, far: .3 })]], { on: 'mokujin' }],
    regrow: ['B', '焼けあとから芽', '灰が落ち、そこから若い芽と花がのびる', [['motes', 0, .6, fall('ash', FIRE, 9, { size: 7 })], ['shoots', .12, 1.05, { n: 8, tall: .5, bloom: 1 }], ['ring', .12, .6, ring('#eaffc0', '#4f9a44')]], { on: 'tree', pre: [['burnt', 1]], post: [['burnt', 0]] }],
    brk: ['B', 'ばきっとこわれる', 'ひびの走る線と、素材のかけら', [['hit', 0, .3, { size: .9, col: '#fff0f4', edge: '#8a4a68' }], ['shards', 0, .85, { n: 14 }], ['dust', .04, .6, { n: 7, far: .5 }]], { shake: 6, on: 'barrel', post: [['hurt', 1]] }],
    shatter: ['B', '氷ごとくだける', '大きな氷のかけらと、散る結晶', [['hit', 0, .3, { size: 1.1, col: '#f4fdff', edge: '#4a9ccc' }], ['shards', 0, .95, { n: 22, cols: ICEROCK, size: 8.5, v: 1.2, slim: .5 }], ['motes', 0, .9, out('flake', ICE, 7, { size: 5.5 })], ['ring', 0, .45, ring('#e8faff', '#4a9ccc', { w: 8, r1: 1.1 })]], { shake: 10, on: 'mokujin', pre: [['ice', 1]], post: [['ice', 0], ['hurt', 1]] }],
    tough: ['C', 'びくともしない', '字がはね返り、足もとに小さなほこり', BLOCK, { fate: 'bounce', on: 'rock' }],
    ouch: ['C', 'いたそうな顔', '小さな星だけ。こわい絵にしない', [['hit', 0, .3, { size: .62, col: '#fff2f6', edge: '#e07a98' }], ['motes', .02, .5, out('star', ROSE, 5, { size: 6, far: .4 })]], { on: 'mokujin', post: [['hurt', 1]] }],
    cannot: ['B', '言葉がのどで止まる', '飛ばした字が、とどく前にくずれて落ちる', [], { fate: 'crumble', on: 'lotta' }],
    // ---- 石・かたさ ----
    petrify: ['B', '石になる', '石のかけらが足もとから集まり、体に貼り付く', [['shards', 0, .72, { inward: 1, n: 18, cols: STONE, size: 9 }], ['scan', .06, .62, { col: '#efeae2', edge: '#6e6478' }], ['dust', .42, .6, { n: 9, tone: '#c8c0cc', far: .4 }]], { on: 'mokujin', post: [['stone', 1]] }],
    stonefall: ['B', '石になって落ちる', '貼り付いた重みで、地面にひびが入る', [['shards', 0, .4, { inward: 1, n: 10, cols: STONE, size: 8 }], ['cracks', .16, .95, { n: 8 }], ['dust', .16, .8, { n: 13, tone: '#c8c0cc', far: .9 }]], { shake: 8, on: 'mokujin', pre: [['up', 1]], post: [['up', 0], ['stone', 1]] }],
    harden: ['C', 'かたくなる', '石化の部品を、量を減らして使う', [['shards', 0, .6, { inward: 1, n: 10, cols: STONE, size: 7 }], ['dust', .36, .5, { n: 6, tone: '#c8c0cc', far: .3 }]], { on: 'barrel', post: [['stone', 1]] }],
    unstone: ['B', '石からもどる', '石の殻が割れて落ち、中から光がもれる', [['rays', 0, .6, { col: '#fff0c8', n: 10, r: .8 }], ['shards', 0, .9, { n: 20, cols: STONE, size: 9, v: .85 }], ['dust', .1, .7, { n: 8, tone: '#c8c0cc', far: .5 }]], { on: 'mokujin', pre: [['stone', 1]], post: [['stone', 0]] }],
    soften: ['C', 'おもちみたい', 'はずむ弧だけ', [['boing', 0, .75, {}]], { on: 'mokujin', post: [['soft', 1]] }],
    floppy: ['C', 'ふにゃふにゃ', 'はずむ弧だけ', [['boing', 0, .75, {}]], { on: 'broom', post: [['soft', 1]] }],
    petal: ['B', '石の花', '花びらが石に変わりながら集まる', [['motes', 0, .6, into('petal', ['#ffd0e2', '#d8c4d4', '#c0b8c4'], 12, { size: 8 })], ['shards', .2, .6, { inward: 1, n: 8, cols: STONE, size: 6 }], ['dust', .45, .5, { n: 6, tone: '#c8c0cc', far: .3 }]], { on: 'pumpkin', post: [['stone', 1]] }],
    // ---- 草木 ----
    vines: ['B', 'つるがからまる', '地面から芽が立ち、葉が舞う', [['shoots', 0, .95, { n: 8, tall: .62 }], ['motes', .1, .9, out('leaf', FIRE, 8, { size: 6, far: .6 })]], { on: 'cow', post: [['vine', 1]] }],
    bloom: ['B', 'つぎつぎと花がさく', '芽がのび、花が順に開き、花びらが舞う', [['shoots', 0, 1.1, { n: 8, tall: .5, bloom: 1 }], ['motes', .15, 1, out('petal', BLOOM, 14, { size: 8, far: .8 })]], { on: 'tree', post: [['flower', 1]] }],
    leafshade: ['B', '葉が光をかくす', '大きな葉が、上からおおいかぶさる', [['canopy', 0, .95, {}], ['snuff', 0, .5, {}]], { on: 'mokujin', pre: [['light', 1], ['flower', 1]], post: [['light', 0]] }],
    flowerhead: ['B', '頭に花がさく', '頭の上で、花びらがぽんとはじける', [['motes', 0, .85, up('petal', BLOOM, 12, { size: 7, spread: .7 })], ['motes', .04, .7, up('leaf', FIRE, 5, { size: 5, spread: .6 })]], { on: 'mokujin', post: [['flower', 1]] }],
    moss: ['B', '苔がひろがる', '緑の輪が、足もとから上へひろがる', [['scan', 0, .85, { col: '#d4f29a', edge: '#3f7c3a', grain: 'sil', n: 10 }]], { on: 'rock', pre: [['wet', 1], ['stone', 1]], post: [['vine', 1]] }],
    ashes: ['B', '草がすぐ燃える', '出かけた芽が、炎に包まれて灰になる', [['shoots', 0, .36, { n: 6, tall: .34 }], ['flames', .18, .55, { n: 7, size: .7 }], ['motes', .3, .8, up('ash', FIRE, 11, { size: 7 })]], { on: 'mokujin', pre: [['fire', 1]] }],
    coldseed: ['B', '寒くて芽が出ない', '小さな芽が出かけて、霜で止まる', [['shoots', 0, .4, { n: 4, tall: .16, dry: 1 }], ['motes', .1, .6, fall('flake', ICE, 6, { size: 6 })]], { fate: 'bounce', on: 'mokujin', pre: [['ice', 1]] }],
    wither: ['C', 'かさかさに枯れる', 'かれ葉が、量を増して落ちる', [['motes', 0, 1.1, fall('dry', FIRE, 15, { size: 8 })], ['dust', .2, .6, { n: 5, far: .3 }]], { on: 'tree', post: [['burnt', 1]] }],
    unvine: ['C', 'つるが落ちる', '葉がはなれて落ちる', [['motes', 0, 1, fall('leaf', FIRE, 11, { size: 7 })]], { on: 'cow', pre: [['vine', 1]], post: [['vine', 0]] }],
    noplant: ['E', '枯れるところがない', '草木ではないので、字が素通りする', [], { fate: 'pass', on: 'rock' }],
    // ---- 飛ばす・止める ----
    fly: ['B', 'びゅんと飛ぶ', '動く向きに合わせて風の線を引く。飛んでいる間の尾も付く', [['speed', 0, .5, {}], ['dust', 0, .5, { n: 7, far: .5 }]], { on: 'barrel' }],
    crash: ['B', '飛んでぶつかる', '衝撃の星と、走る土けむり', [['hit', 0, .34, { size: 1.15 }], ['ring', 0, .42, ring('#fff4d0', '#c8642c', { w: 9, r1: 1.1, at: 'mid' })], ['motes', 0, .7, out('star', ['#ffffff', '#ffd45e'], 9, { size: 8 })], ['dust', .04, .7, { n: 9, far: .8 }]], { shake: 8, on: 'barrel' }],
    stuck: ['C', '根が生えたように動かない', '風が当たって割れ、足もとにほこり', [['whirl', 0, .4, { n: 1, turn: 3 }], ['dust', .05, .5, { n: 7, far: .35 }]], { fate: 'bounce', on: 'bigtree' }],
    spin: ['F', 'ごうごうと動きだす', '回る風で知らせる。車輪や水車が自分で回る絵ができれば、そちらが主役になる', [['whirl', 0, .9, { n: 3 }], ['motes', .05, .7, out('dot', SKY, 6, { size: 4, far: .5 })]], { on: 'cart', post: [['move', 1]] }],
    stop: ['D', 'ぴたりと止まる', '動きが止まることが答え', [], { on: 'cart', pre: [['move', 1]], post: [['move', 0]] }],
    still: ['E', 'はじめからじっとしている', '字が素通りする', [], { fate: 'pass', on: 'rock' }],
    pin: ['B', 'その場でかたまる', '輪が腰の高さで縮み、時間が止まったように光る', [['close', 0, .4, ring('#e4fcff', '#3a9fd0', { w: 7 })], ['ring', .3, .4, ring('#e4fcff', '#3a9fd0', { w: 4, r0: .5, r1: .62 })]], { on: 'mokujin' }],
    nowhere: ['B', '行き先がない', '風がまわりをくるくる回って消える', [['whirl', 0, .95, { n: 3, turn: 14 }]], { fate: 'pass', on: 'barrel' }],
    // ---- 命 ----
    born: ['B', '目がひらく', '光が胸へ集まり、2回打って、命の輪がひろがる', [['motes', 0, .5, into('dot', ['#ffffff', '#ffd0e4', '#ff9cc8'], 14, { size: 6 })], ['beat', .1, 1.05, {}], ['motes', .62, .7, up('heart', ['#ffd0e4', '#ff9cc8'], 7, { size: 6 })]], { on: 'bowl', post: [['born', 1], ['life', 1]] }],
    lively: ['C', '元気いっぱい', '鼓動を1回と、のぼるハート', [['beat', 0, .8, {}], ['motes', .1, .8, up('heart', ['#ffd0e4', '#ff9cc8'], 7, { size: 6 })]], { on: 'mokujin' }],
    quiet: ['B', '静かなものにもどる', '命の光がひとつ、体からのぼって帰っていく', [['motes', 0, 1.15, up('dot', ['#ffffff', '#ffd0e4'], 5, { size: 7, spread: .4 })], ['unravel', 0, .8, { col: '#ffe4f0', edge: 'rgba(170,80,130,.45)', n: 3 }]], { on: 'bowl', pre: [['born', 1], ['life', 1]], post: [['born', 0], ['life', 0]] }],
    forbid: ['B', '命にはとどかない', '字がくずれて落ちる。暗い絵や、こわい音の絵にはしない', [], { fate: 'crumble', on: 'lotta' }],
    lifeless: ['E', 'はじめから命がない', '字が素通りする', [], { fate: 'pass', on: 'rock' }],
    // ---- 雷 ----
    zap: ['B', '毛がさかだつ', '細い雷が落ち、体から短い線が立つ', [['bolt', 0, .36, {}], ['lines', .06, .42, { n: 12, col: '#fffbd0', edge: '#8a5a1c', far: .5 }], ['motes', .04, .5, out('star', ZAP, 8, { size: 6, far: .7 })]], { on: 'mokujin', post: [['shock', 1]] }],
    bigzap: ['B', 'ぬれた体に大きな雷', '太い雷が水を走り、地面へ枝分かれして広がる。単発の雷とは、水しぶきと地面の電気でちがいを出す', [['bolt', 0, .46, { w: 1.7 }], ['crown', .02, .5, { size: .9 }], ['arcs', .06, .62, { n: 6, far: 1.3 }], ['arcs', .2, .55, { n: 5, far: .8 }], ['motes', .02, .8, pop('drop', SKY, 12, { size: 7 })], ['ring', .04, .5, ring('#fff6b0', '#cf9a1c', { w: 9, r1: 1.3 })]], { shake: 12, flash: .7, on: 'mokujin', pre: [['wet', 1]], post: [['shock', 1]] }],
    spark: ['C', '雷がやどる', '細い雷と、物のまわりの火花', [['bolt', 0, .36, { w: .9 }], ['arcs', .08, .45, { n: 4, far: .35, at: 'mid' }], ['motes', .04, .5, out('star', ZAP, 7, { size: 6, far: .6 })]], { on: 'barrel', post: [['shock', 1]] }],
    ground: ['B', '石が雷を受けつけない', '当たった雷が、地面へ逃げて消える', [['bolt', 0, .28, { w: .8 }], ['arcs', .08, .4, { n: 6, far: .9 }], ['dust', .1, .5, { n: 6, far: .4 }]], { fate: 'bounce', on: 'rock', pre: [['stone', 1]] }],
    thunderlamp: ['B', '雷雲みたいに鳴る', '浮いた体のまわりを、電気の輪がめぐる', [['bolt', 0, .34, {}], ['steam', .05, .9, { n: 6, tone: '#8c86a8', a: .6 }], ['arcs', .08, .6, { n: 5, far: .5, at: 'mid' }], ['arcs', .3, .5, { n: 4, far: .3, at: 'mid' }]], { on: 'barrel', pre: [['up', 1]], post: [['shock', 1]] }],
    calmdown: ['B', '雷がぬけていく', '電気が地面へ流れて消える', [['arcs', 0, .5, { n: 5, far: .9 }], ['unravel', 0, .7, { col: '#fff8c8', edge: 'rgba(170,120,30,.5)', n: 4 }]], { on: 'mokujin', pre: [['shock', 1]], post: [['shock', 0]] }],
    nozap: ['E', '雷をおびていない', '字が素通りする', [], { fate: 'pass', on: 'mokujin' }],
    // ---- 心・見え方 ----
    pal: ['B', 'なかまになる', 'あたたかい輪がひろがり、大きなハートがのぼる', [['rays', 0, .9, { col: '#ffd9a4', n: 12, r: .9 }], ['ring', 0, .6, ring('#fff0d4', '#e87a4c', { w: 7 })], ['motes', .05, 1.1, up('heart', PEACH, 10, { size: 9 })]], { on: 'mokujin', post: [['pal', 1]] }],
    warm: ['C', '胸があたたかくなる', '胸の鼓動だけを、灯の色で', [['beat', 0, .9, { col: '#ffb574' }], ['motes', .1, .8, up('heart', PEACH, 4, { size: 6 })]], { on: 'lotta' }],
    notyet: ['F', '心はまだひらかない', '小さなハートがともって消える。ちらりと見る表情がそろえば、そちらが主役になる', [['motes', .1, .8, up('heart', ['#e8d8dc', '#d8c0cc'], 2, { size: 7, spread: .3 })]], { fate: 'pass', on: 'yoroi' }],
    unpal: ['F', 'そっぽを向く', '字がはね返る。そっぽを向く動きがそろえば、そちらが主役になる', [['motes', 0, .7, fall('heart', ['#d8c8d4', '#b8a8bc'], 3, { size: 6, spread: .4 })]], { fate: 'bounce', on: 'mokujin', pre: [['pal', 1]] }],
    stranger: ['E', 'まだなかまではない', '字が素通りする', [], { fate: 'pass', on: 'mokujin' }],
    vanish: ['B', '影だけがのこる', '夜の色の帯が体を包み、影へ沈む', [['shade', 0, .85, {}], ['motes', 0, .9, fall('dot', NIGHT, 11, { size: 5 })], ['dusk', 0, .6, { n: 7, tone: '#4a4a90' }]], { on: 'mokujin', post: [['hid', 1]] }],
    reveal: ['B', 'すがたをあらわす', '影から光の帯がのぼり、姿をほどき出す', [['shade', 0, .7, { up: 1 }], ['rays', .1, .85, { col: '#d4dcff', n: 14 }], ['motes', .05, .9, up('star', NIGHT, 14, { size: 7 })]], { on: 'mokujin', pre: [['hid', 1]], post: [['hid', 0]] }],
    plain: ['E', 'はじめから見えている', '字が素通りする', [], { fate: 'pass', on: 'mokujin' }],
    hidden: ['E', 'もうかくれている', '影の上を字が素通りする', [], { fate: 'pass', on: 'mokujin', pre: [['hid', 1]] }],
    regain: ['B', '字と色がもどる', '七色の帯が体からあふれる。物語のだいじな場面なので、いちばん大きく', [['flood', 0, 1.15, {}], ['rays', 0, 1.1, { cols: ['#ffd0d0', '#fff0b8', '#d8f8d0', '#d0e8ff', '#ecd8ff'], col: '#fff4d0', n: 18, r: 1.3 }], ['ring', 0, .7, ring('#fff8dc', '#e9b13a', { w: 9, r1: 1.3 })], ['motes', .05, 1.1, out('star', ['#ff9a9a', '#ffd88a', '#a8e8a0', '#9ad0ff', '#d0a8ff', '#ffffff'], 22, { size: 8 })]], { on: 'mokujin' }],
    // ---- 戦闘だけのできごと ----
    resist: ['C', '効きにくい', 'うすい輪で受け流す', [['ring', 0, .4, ring('#e4e0f0', '#7a7296', { w: 5, at: 'mid', r1: .62 })], ['motes', 0, .4, out('dot', ['#ffffff', '#d4d0e4'], 5, { size: 4, far: .4 })]], { fate: 'bounce', on: 'yoroi' }],
    hit: ['C', '当たる', '衝撃の星。丸みのある形で、痛々しくしない', [['hit', 0, .32, {}], ['motes', 0, .45, out('star', ['#ffffff', '#ffd45e'], 6, { size: 6, far: .6 })]], { shake: 5, on: 'mokujin' }],
    smash: ['C', '強く当たる', '星を大きくし、土けむりを足す', [['hit', 0, .4, { size: 1.4, n: 11 }], ['ring', 0, .4, ring('#fff4d0', '#c8642c', { w: 8, r1: 1 })], ['motes', 0, .55, out('star', ['#ffffff', '#ffd45e'], 9, { size: 8 })], ['dust', .02, .6, { n: 9, far: .7 }]], { shake: 8, on: 'mokujin' }],
    sneak: ['C', 'すきをつく', '衝撃の星を、夜の色で小さく', [['hit', 0, .28, { size: .8, col: '#eef2ff', edge: '#6a70cc', n: 7 }], ['motes', 0, .5, out('star', NIGHT, 6, { size: 6, far: .6 })]], { on: 'mokujin' }],
    burning: ['C', '火が少しずつ熱い', '小さな炎だけ。毎ターン出るので控えめに', [['flames', 0, .45, { n: 4, size: .5 }], ['motes', 0, .55, up('ember', FIRE, 6, { size: 4 })]], { on: 'mokujin', pre: [['fire', 1]] }],
    guard: ['D', '身をまもる', '盾の絵が、輪よりもはっきり伝わる。現行の絵をそのまま使う', [], { keep: 1, on: 'mokujin' }]
  };
  // 着弾の表にはなく、物語や戦闘の区切りで magic.accent から直接呼ばれるもの
  const EXTRA = {
    calm: ['B', 'おだやかに解決する', 'あたたかい輪と、ほどけていく緊張', [['unravel', 0, .9, { col: '#fff2d0', edge: 'rgba(210,150,80,.45)', n: 5 }], ['ring', .05, .7, ring('#fff4d8', '#e9a86a', { w: 6 })], ['motes', .1, 1.1, up('heart', PEACH, 6, { size: 6 })], ['motes', .1, 1.1, up('petal', BLOOM, 8, { size: 6 })]], { on: 'mokujin' }],
    victory: ['B', '勝ってよろこぶ', '金の輪と、舞う花びら', [['ring', 0, .7, ring('#fff4c0', '#e9b13a', { w: 7 })], ['motes', 0, 1.1, pop('star', GOLD, 9, { size: 7, far: .8 })], ['motes', .1, 1.1, pop('petal', BLOOM, 9, { size: 7, far: .8 })]], { on: 'mokujin' }]
  };
  for (const [ev, [cls, name, why, parts, o]] of Object.entries({ ...E, ...EXTRA })) K.recipes[ev] = { parts, keep: cls === 'A' && 'body', cls, ...o };
  // 研究室と資料のための一覧
  const NAMES = { A: 'A 専用の絵を維持', B: 'B 新しい専用', C: 'C 改善した共通', D: 'D いまの絵で十分', E: 'E 足さないほうが自然', F: 'F 将来の候補' };
  K.catalog = () => Object.entries(E).map(([ev, [c, name, why, parts, o]]) => ({ ev, name, cls: NAMES[c], why, parts: parts.map(p => p[0]), life: parts.length ? Math.max(...parts.map(p => p[1] + p[2])) : 0, fate: o.fate || 'sink', shake: o.shake || 0, flash: o.flash || 0, on: o.on, pre: o.pre, post: o.post }));
})(MagicArt);
