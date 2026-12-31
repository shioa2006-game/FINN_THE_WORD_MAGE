/* 第二章で はじめて置くもの。書きかたは js/things.js の add と同じ（kind, 名前, 字, 大きさ, 幅, 高さ, 説明, 追加）。
 * 追加の項目： st はじめの状態 ／ mira うつりもの ／ look 絵の姿 ／ bell・house・… は下の special が見る */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const T = C.things = {}, add = (kind, name, tags, size, w, h, t, o) => { T[kind] = Object.assign({ kind, name, tags, size, w, h, t }, o || {}); };

  // 冬の新しい小道具。輪郭と絵の寸法は js/ch2-art.js と共有する。
  const prop=(id,name,tags,w,h,t,o)=>add(id,name,tags,0,w,h,t,{art:id,...o});
  prop('mittenL','左の手袋','',58,72,'親指が左。手首の縫い取りに、持ち主の印。',{fluff:1});
  prop('mittenR','右の手袋','',58,72,'親指が右。手首の縫い取りに、持ち主の印。',{fluff:1});
  prop('woolHat','毛糸の帽子','',94,76,'ふちに手袋とおそろいの糸。',{fluff:1});
  for(const [i,k] of ['Round','Moon','Star'].entries())
    prop('lamp'+k,['丸','月','星'][i]+'の灯具','',116,124,'ガラスにはまった小戸。明るくすると、同じ形が雪に映る。',{fixed:1,noSize:1,fireBody:1,bit:1<<i});
  prop('starPaper','厚紙の星','',104,100,'銀紙と厚紙を貼り合わせた星。火を近づけると焦げそうだ。');
  prop('featherPen','浮いている羽根','ruf',64,89,'机の上をふわふわ。羽根の軸に、ういている字。');
  prop('arrowNear','手前の氷の矢印','ak',165,95,'赤い帆布の荷車からよく見える。市へ曲がる方を向いている。',{st:{ice:1},iceArrow:1});
  prop('arrowFar','奥の氷の矢印','ak',165,95,'そりの鈴と同じしるし。低い座席からも見えるだろうか。',{st:{ice:1},iceArrow:1});
  prop('wall5','壁の継ぎ目','nil',196,155,'かすかな曲線が壁をふちどっている。向こうから薪のはぜる音。',{fixed:1,noSize:1});

  // ---- 塔　扉と一層 ----
  add('towerdoor', '塔の扉', 'tera', 3, 170, 250, '取っ手が ない。まんなかに、耳のような まるい もようが 一つ。', { fixed: 1, noSize: 1, voice: 1 });
  add('lostsock', '片方のくつ下', 'nil', 0, 58, 56, 'はき口に、書きかけの「オ」。', { lostItem: 1 });
  add('lostglove', '片方の手袋', 'nil', 1, 92, 84, '苔の編み目。フィンの頭が、すっぽり 入る。', { lostItem: 1 });
  add('lostcrown', '塔の髪かざり', 'nil', 0, 74, 46, '子どもの作った、紙と針金の 塔の列。……七本 ある。', { lostItem: 1 });
  add('lostflute', '木の笛', 'nil', 0, 70, 38, 'パンの形。吹くと「ぷう」と 鳴る。', { lostItem: 1 });
  add('lostlens', '片眼鏡', 'nil', 0, 46, 60, 'のぞくと、どこかで「しーっ」と 言う。', { lostItem: 1 });
  add('losthammer', '金づち', 'nil', 0, 66, 72, '柄に ほってある。「高いところ きんし」', { lostItem: 1 });
  add('lostreel', '凧の糸まき', 'nil', 0, 58, 52, '名前が 半分だけ ほってある。海の においが する。', { lostItem: 1 });
  add('lostspoon', '花のスプーン', 'nil', 0, 34, 76, '柄の先に、小さな花の ほりもの。よく 使いこんである。', { lostItem: 1 });

  // ---- 塔　二層 ----
  add('vialrow', '前髪のしるしの 小びん', '', 1, 250, 110, '棚の一列が、まるごと 金色の前髪の印。二十六本。', { fixed: 1, noSize: 1, vial: 1 });
  add('vialbread', '粉のついた 小びん', '', 0, 44, 70, '札の字は「ほんとうは、」。ふたに、パン粉が ついている。', { vial: 1 });
  add('vialseven', '古い 小びん', '', 0, 44, 70, '札の字は「ほんとうは、」。ふたの蝋に、塔が 七本 おしてある。', { vial: 1 });
  add('vialsea', '潮のしみた 小びん', '', 0, 44, 70, '札の字は「ほんとうは、」。ひもの結びかたが、船の綱と おなじだ。', { vial: 1 });
  add('vialhush', '札のない 小びん', '', 0, 44, 70, 'ふたの内がわで、だれかが 小さく 息をすった。……それきり。', { vial: 1, keepShut: 1 });

  // ---- 塔　三層の鐘。level は中の水（0 からっぽ〜3 いっぱい）。多いほど、大きいほど、音はひくい ----
  const bell = (n, name, level, w, h, t) => add('bell' + n, name, level ? 'ak' : '', 1, w, h, t, { bell: n, tough: 1, base: n === 5 ? .5 : 0, st: { level }, min: 0, max: 3 });
  bell(1, '一の鐘', 1, 88, 104, 'いちばん うすい段の 上に つってある。');
  bell(2, '二の鐘', 0, 90, 106, '二ばんめに うすい段の 上に つってある。');
  bell(3, '三の鐘', 3, 92, 108, '三ばんめの段の 上に つってある。');
  bell(4, '四の鐘', 2, 94, 110, 'いちばん あつい段の 上に つってある。');
  bell(5, '五つ目の鐘', 0, 86, 102, '段の印が、すりきれて 読めない。……どの高さが 正しいのだろう。');
  add('bellbeam', '鐘つり台', '', 1, 112, 104, 'ほってある。「息をするものには、はじめから書いてある」', { fixed: 1, noSize: 1 });

  // ---- 塔　四層 ----
  const home = (k, name, t) => add('house' + k, name, '', 0, 84, 78, t, { house: k });
  home('a', '模型の家', '手のひらに のる家。のぞくと、食卓に いすが 並んでいる。……人の数より、一つ 多い。');
  home('b', '模型の 二階家', '二階の窓に、小さな小さな カーテン。食卓の いすは、やっぱり 一つ 多い。');
  home('c', '模型の 船小屋', '船が 一そう 入る家。いすが 一つ、海のほうを 向いている。');
  add('everflame', '消えないろうそく', 'ig lumi', 0, 44, 92, '蝋が へっていない。「ひ」と「ひかり」、二つの字が 書いてある。', { fixed: 1, noSize: 1 });
  add('basin', '石の水盤', 'ak', 1, 128, 66, '水の中に、ろうそくが もう一本 ともっている。……うつっているだけだ。', { fixed: 1, water: 1, noSize: 1 });

  // ---- 塔　踊り場から七層 ----
  add('oldmirror', '立てかけた 古い鏡', 'mira', 2, 128, 208, '鏡の中に、杖が 一本 立てかけてある。鏡の前には、なにも ない。', { fixed: 1, noSize: 1, mirage: 'staff' });
  add('roundtable', '円い卓', '', 3, 330, 120, 'まんなかが すりへって、七つの くぼみが ある。', { fixed: 1, noSize: 1 });
  add('sevenchair', '塔のしるしの いす', '', 1, 70, 116, '背もたれに、塔の しるし。', { fixed: 1 });
  add('halfpaper', '約束の紙', '', 0, 92, 62, '端から「お客の間」と読める。', { read: 'halfpaper' });
  add('seventea', '七つの茶わん', 'ak', 0, 168, 56, 'まだ 湯気が 立っている。だれも、口を つけていない。', { water: 1, noSize: 1 });
  add('guestbook', '来客の帳面', '', 0, 110, 60, '古い名前は、にじんで 読めない。新しい ページは、まっしろだ。', { read: 'guestbook' });
  add('lampwindow', '道の灯り', 'lumi', 1, 120, 170, '雪で道を見失っても、この灯りだけは遠くから見える。', { fixed: 1, noSize: 1 });
  add('greatmirror', '塔の 大鏡', '', 4, 250, 330, '灯りと 窓を うつしている。……その前に 立っているはずの人だけ、うつっていない。', { fixed: 1, noSize: 1 });
  add('greyletters', '灰色の 小さな字', '', 0, 118, 48, '窓辺に、ひと山。まるくなって、眠っているようだ。', { fluff: 1 });

  // ---- 凍った湖 ----
  add('iceboat', '小舟', 'mira', 2, 214, 82, '氷の中に、小舟が うつっている。氷の上には、なにも ない。', { mirage: 'boat', noSize: 1 });
  add('icehole', '釣りの穴', 'ak', 1, 124, 46, 'まるく あけた穴。ヘーゲル先生の いすと、読みかけの本。糸は、たれていない。', { fixed: 1, water: 1, noSize: 1 });
  add('sledge', '紺の そり', '', 1, 150, 74, 'マーレンさんの そり。薬箱が きっちり つんである。', { glide: 1 });
  add('iceblock', '氷の かたまり', 'ak', 2, 120, 92, '切りだした まま 忘れられた 氷。中に、泡が 一列 ならんでいる。', { st: { ice: 1 }, glide: 1 });
  add('wintercart', '港からの 荷車', '', 2, 214, 128, '船の 板で なおした 荷車。車輪に、わらの ひもが まいてある。', { glide: 1 });

  // ---- フィンの家 ----
  add('homehearth', '炉', 'ig', 2, 196, 170, '自在かぎに、なべが つってある。火のそばの石が、三人ぶん すりへっている。', { fixed: 1, noSize: 1 });
  add('grandchair', 'じいちゃんの いす', '', 1, 108, 134, 'ひじかけの 右だけ、つやつやしている。', { fixed: 1 });
  add('oneseat', 'だれの席でもない いす', '', 1, 78, 112, 'むかしから ここにある。どうして 置いてあるのか、じいちゃんも 知らない。', { fixed: 1 });
  add('heightpost', '背くらべの 柱', '', 2, 74, 236, '「フィン 六つ」「ティルダ 三つ」……いちばん上に、「じいちゃん（ちぢんだ）」。', { fixed: 1, noSize: 1 });
  add('taggedpot', 'なべ', 'ig ak', 1, 98, 86, '「なべ」と、ティルダの字の札。ぐつぐつ いっている。', { water: 1 });
  add('wallclock', 'とけい', '', 1, 74, 128, '「とけい」と、ティルダの字の札。ふりこが 止まっている。', { wheel: 1, noSize: 1, fixed: 1 });

  // ---- 冬だけのもの ----
  add('snowdoor', '雪で ふさがった戸', 'ak', 2, 176, 206, '戸の むこうが、まっしろ。ノブだけ 出ている。', { st: { ice: 1 }, noHurt: 1 });
  add('frostpane', '霜の窓', 'ak', 1, 150, 168, '霜の花が、びっしり。……一つだけ、花ではない かたちが ある。', { st: { ice: 1 }, fixed: 1, noSize: 1, letter: 'mira' });
  add('laundry', 'ソファの毛布', '', 2, 261, 108, '……ゆっくり、上がったり 下がったり している。はしから、髪がひと房。', { fluff: 1, art:'sleepingBlanket' });
  add('bonebox', '標本の箱', 'sil', 1, 96, 78, '「骨・われもの」。わらを つめた、そっくりな 木箱。', { box: 1 });
  add('icefountain', '凍った 噴水', 'ak', 3, 210, 176, '水しぶきの かたちのまま、凍っている。中に、霜の窓と おなじ字。', { st: { ice: 1 }, fixed: 1, noSize: 1, letter: 'mira' });
  add('snowheap', '雪かきの山', 'ak', 1, 128, 82, 'だれかが かきよせた 雪。道が せまくなっている。', { st: { ice: 1 }, dig: 1 });
  add('snowman', '雪だるま', 'ak', 1, 88, 122, '六つと、一つ。どれも、顔が ちがう。', { st: { ice: 1 } });
  add('snowwork', '広場の 雪の山', 'ak', 2, 190, 130, '雪像くらべの 雪。三つまで 言葉を かけて、作品にする。', { st: { ice: 1 }, tough: 1, min: 0, max: 4 });
  add('feastseat', 'だれも すわらない席', '', 1, 128, 128, 'いすと、皿と、灯りが 一つ。来られなかった人の席。', { fixed: 1, noHurt: 1 });
  add('icefall', '氷の柱', 'ak', 4, 132, 280, '滝が、半分だけ 凍っている。奥に、霜の窓と おなじ字。うらに、だれかが ぬぐった あと。', { st: { ice: 1 }, fixed: 1, noSize: 1, letter: 'mira' });
  add('reflection', 'うつりもの', 'mira', 0, 74, 62, 'うつっている。……けれど、うつっているはずの ものが、どこにも ない。', { noSize: 1, mirage: 'star' });

  // ---- 人 ----
  const who = (kind, name, h, t, o) => add(kind, name, 'vita', 1, 84, h, t, Object.assign({ person: 1 }, o || {}));
  who('einar', '父さん', 246, 'フィンの父。遠い港の 船大工。口より、手が よく動く。');
  who('greta', '母さん', 218, 'フィンの母。船大工。笑いながら 泣く。');
  who('maren', 'マーレンさん', 222, 'ニルスの母。看護人。手編みの 手袋。');
  who('kagebito', '影のひと', 214, '灯りの前に いる、影だけの 女の人。', { noHurt: 1 });
  who('hidekids', 'かくれんぼ組', 176, '一年生の 六人組。いつも いっしょ。', { size: 0 });
  add('kitten', '子ネコ', 'vita', 0, 46, 34, 'ミケの 三匹の だれか。', { noHurt: 1, art: 'cat' });

  /* 結果の文。EV と同じ形で、第二章だけのできごとを足す。r は じっけん記録の番号 */
  C.EV = {
    called: { t: '{n}から、返事が あった。' }, faint: { t: '……声が、とおい。{n}の返事は、かすれて 聞こえた。', r: 'faint' },
    noname: { t: '言葉は、あて先を さがして……もどってきた。名前が、書いてない。', bad: 1, r: 'noname' }, far: { t: 'とおくて、字が かすれた。', bad: 1 },
    copy: { t: '{n}に「{w}」が 写った。もとの字は、消えていない。' }, renew: { t: '{n}の「{w}」の写しが、また 濃くなった。' }, clear: { t: '{n}から、写した字が 消えた。' },
    fade: { t: '{n}の 写した字が、うすれて 消えた。', r: 'fade' }, real: { t: 'うつっていただけの ものが、ことん、と そこに あった。', r: 'real' }, nocopy: { t: 'その字は、写せない。', bad: 1 },
    drawn: { t: '{n}が、くいっと 引かれた！', r: 'drawn' }, undrawn: { t: '{n}は、ぴくりとも しない。……ちがう人の ようだ。', bad: 1 },
    lower: { t: '{n}に 水が 入って、音が ひくくなった。' }, raise: { t: '{n}の 水が へって、音が 高くなった。' }, brim: { t: '{n}は もう いっぱい。水が こぼれた。', bad: 1 }, swap: { t: '{n}と となりの鐘が、入れかわった。' },
    nooil: { t: '{n}の窓に、ぽっと ともって……すぐ 消えた。油が、ない。', bad: 1 }, singe: { t: '{n}の 屋根が、ちりちり こげた！' }, unquenched: { t: '{n}は、ゆれただけ。……消えない。', bad: 1 },
    glide: { t: '{n}が、氷の上を つーーーっと すべっていった！' }, tick: { t: '{n}が、ちっく、ちっくと 動きだした。' },
    blackout: { t: '{n}が、ふっと まっくらに なって……また、もとに もどった。', bad: 1 }
  };

  /* ふつうの法則（js/laws.js）より先に見る、もの別のきまり。
   * special(e, tok, ctx) が名前を返せば、それが結果。null なら laws.apply へ進む。 */
  const key = t => t.w + (t.neg ? '-' : '');
  // うつっているだけで、まだ そこに ない物。本物に なったあとは real が立つ（写しの mira と まぎれない）
  C.ghost = e => !!(e.d.mirage && e.s.mira && !e.s.real);
  C.special = (e, tok, ctx) => {
    const d = e.d, s = e.s, k = key(tok);
    if (d.bell) {
      if (k === 'ak') { if (s.ice) return null; if (s.level >= 3) return 'brim'; s.level++; s.wet = 1; return 'lower'; }
      if (k === 'ak-') { if (!s.level) return null; s.level--; s.ice = 0; if (!s.level) s.wet = 0; return 'raise'; }
      if (k === 'ig' && s.wet && !s.ice) { s.level = 0; s.wet = 0; return 'steam'; }
      if (k === 'vel' && ctx && ctx.to && ctx.to.d.bell) { const a = [e.x, e.y]; e.x = ctx.to.x; e.y = ctx.to.y; [ctx.to.x, ctx.to.y] = a; return 'swap'; }
      return null;
    }
    if (d.house && k === 'ig') { if (ctx && ctx.copy) { s.burnt = 1; s.fire = 0; return 'singe'; } return 'nooil'; }
    if (d.kind === 'everflame' && (k === 'ak' || k === 'ig-' || k === 'lumi-')) return 'unquenched';
    if (C.ghost(e) && k !== 'mira-') return k === 'mira' ? null : 'already'; // うつっているだけのものには、さわれない
    if (d.kind === 'greatmirror' && k === 'nil') return 'blackout'; // 大事な鏡は、かくれたままには ならない
    if (d.kind === 'wallclock' && k === 'vel') { if (s.move) return null; s.move = 1; return 'tick'; }
    return null;
  };
  // 鐘の音のひくさ。水の量と、大きさの差で決まる
  C.pitch = e => e.s.level + e.size - e.size0 + (e.d.base || 0);
  C.NOTE = p => ({ 0: 'C6', 1: 'B5', 2: 'A5', 2.5: 'G5', 3: 'E5' })[p] || (p < 0 ? 'D6' : p > 3 ? 'D5' : 'F5');
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
