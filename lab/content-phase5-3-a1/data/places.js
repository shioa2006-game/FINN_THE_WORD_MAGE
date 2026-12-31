/* 第二章の場所。map・landmark の単位は絵地図（1000×520）、置くものは舞台（1600×900、足もと中央）。
 * ents は置くものの表。[kind, id, x, y, 追加]。追加の if は C.when の条件（&で つなぐ）。
 * 追加の then は、解いたあとの すがた。[[条件, 足す項目], …]。入りなおしても、前から できていたように 置く（st は足しあわせる）。
 * 追加の z は重なり順。足もとの y のかわりに使う（卓や炉の上の物は、その物より少し大きい値。床にひらたい物は小さい値）。
 * 塔の七層は断面の地図（window: 窓の中心）から えらぶ。前からある場所は、秋の物を消さず keep に残すものを書く。 */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const P = C.places = {};
  /* 三人の立ち位置は party。先頭はフィン。ほかの二人は第一章の HV.party3 と同じだけ離れる */
  const place = (id, name, o) => { P[id] = Object.assign({ id, name, ents: [] }, o); };

  // ---- 塔。背景は Phase 5.3-A-2 の grounds（tw1〜tw7、landing） ----
  const floor = (n, name, o) => place('tw' + n, name, Object.assign({ tower: n, time: 'night', bgm: 'tower' }, o));
  const SEEN = { if: '!took', then: [['step>o2', { st: { hid: 0 } }]] };
  floor(1, '一層　なくしたもの', { open: 'step>=o2', party: [400, 610], ents: [
    ['lostsock', 'lostsock', 470, 470, SEEN], ['lostglove', 'lostglove', 600, 478, SEEN], ['lostcrown', 'lostcrown', 730, 470, SEEN], ['lostflute', 'lostflute', 850, 474, SEEN],
    ['lostlens', 'lostlens', 970, 468, SEEN], ['losthammer', 'losthammer', 1090, 474, SEEN], ['lostreel', 'lostreel', 1210, 470, SEEN], ['lostspoon', 'lostspoon', 1330, 474, SEEN],
    ['slab', 'granstone', 1180, 630, { name: 'ふくらんだ小石', tags: 'gran', size: 1, t: '小石のはずなのに、ひと抱え ある。どまんなかに、字が 一つ。' }], ['pillar', 'terapost', 1450, 560, { t: '棚を ささえる 石の柱。三百年、びくとも しない。' }],
    // 第一章で あらわさなかった 影だけの忘れもの。高い棚に 流れついている。m1 から手がとどく
    ['brooch', 'brooch', 330, 236, { if: 'left:brooch', high: 1 }], ['chair', 'chair', 500, 232, { if: 'left:chair', high: 1 }], ['duck', 'duck', 680, 236, { if: 'left:duck', high: 1 }],
    ['easel', 'easel', 880, 232, { if: 'left:easel', high: 1 }], ['gravestone', 'gravestone', 1080, 234, { if: 'left:gravestone', high: 1 }], ['nameplate', 'nameplate', 1270, 236, { if: 'left:nameplate', high: 1 }]] });
  floor(2, '二層　言いそびれた言葉', { open: 'step>=o3', party: [400, 610], ents: [
    ['vialrow', 'vialrow', 800, 474, { if: '!vialfall' }], ['axel', 'axel', 1180, 560, { if: 'step=o3b', mood: 'angry' }],
    ['vialbread', 'vialbread', 520, 474, { if: '!v_bread' }], ['vialseven', 'vialseven', 900, 474, { if: '!v_seven' }], ['vialsea', 'vialsea', 1120, 474, { if: '!v_sea' }], ['vialhush', 'vialhush', 1330, 474, { if: 'f_mogomogo' }],
    ['rlamp', 'lumilamp', 640, 474, { name: '書庫のあかり', t: '火ではない。光の字が、そのまま ともっている。' }], ['cat', 'tw2cat', 250, 640, { name: '眠りこけた 影の猫', tags: 'som', t: '影だけの猫。おなかに、字が 一つ。寝息に あわせて ふくらんだり、しぼんだり。', life0: 1 }]] });
  floor(3, '三層　歌われなくなった歌', { open: 'step>=o4', party: [345, 620], ents: [
    ...[[520, 500], [700, 440], [880, 380], [1060, 320]].map(([x, y], i) => ['bell' + (i + 1), 'bell' + (i + 1), x, y, { then: [['step>q1', { st: { level: i, wet: i ? 1 : 0 } }]] }]), ['bell5', 'bell5', 1250, 262],
    ['bowl', 'tubwater', 480, 646, { name: '水おけ', t: '鐘の下に置いてある 水おけ。ふちに、水の字が 見える。' }], ['bellbeam', 'bellbeam', 1430, 570, { read: 'bellbeam' }]] });
  const homes = [['a', 420, 470], ['b', 600, 456], ['c', 780, 470], ['a', 960, 456], ['b', 1140, 470], ['c', 500, 600], ['a', 660, 612], ['b', 960, 612], ['c', 1150, 600]];
  floor(4, '四層　消えた村', { open: 'step>=q2', party: [345, 648], ents: [
    ...homes.map(([k, x, y], i) => ['house' + k, 'house' + (i + 1), x, y, { st: { light: 0 }, then: [['village_lit', { st: { light: 1 } }]] }]), ['everflame', 'everflame', 805, 548], ['basin', 'basin', 1330, 610]] });
  floor(5, '五層　わすれられた約束', { open: 'step>=j1', party: [345, 640], ents: [
    ['roundtable', 'roundtable', 800, 590], ...[[600, 520], [690, 478], [800, 462], [910, 478], [1000, 520], [990, 640], [610, 640]].map(([x, y], i) => ['sevenchair', 'chair' + (i + 1), x, y, i === 4 ? { name: 'しるしのない いす', t: 'ほかの六つと、おなじ 高さ。背もたれには、なにも ほっていない。', look: 'plain' } : {}]),
    ['halfpaper', 'halfpaper', 800, 500, { z: 591 }], ['candle', 'fire5', 1180, 610, { st: { fire: 1 }, name: '持ってきた ろうそく', t: '塔へ のぼる時に、三人で 持ってきた ろうそく。火の字が、まだ しっかり ある。' }]] });
  floor(6, '六層　だれも来ない部屋', { open: 'step>=j5', party: [360, 640], time: 'lit', ents: [
    ['fireplace', 'fire6', 1240, 470, { st: { fire: 1 }, t: '三百年まえの 薪が、まだ 燃えている。' }], ['roundtable', 'table6', 800, 590], ['seventea', 'seventea', 800, 500, { z: 591 }], ['guestbook', 'guestbook', 1040, 610, { then: [['step>j5b', { st: { signed: 1 } }]] }]] });
  floor(7, '七層　灯りの窓', { open: 'step>=j6', party: [330, 640], time: w => w.F('dawn') ? 'day' : 'night', bgm: 'lampwindow', ents: [
    ['greatmirror', 'greatmirror', 800, 560, { then: [['dawn', { st: { dawn: 1 } }]] }], ['lampwindow', 'lampwindow', 1190, 470], ['kagebito', 'kagebito', 1080, 560, { if: 'step>=j6' }], ['greyletters', 'greyletters', 1360, 540]] });
  place('landing', '影の踊り場', { tower: 4.5, time: 'day', bgm: 'tower', open: 'step>=q4', party: [360, 640], ents: [
    ['oldmirror', 'oldmirror', 980, 540, { mira: 1, then: [['step>q4', { mira: 0, mirage: 0, st: { mira: 0 } }]] }], ['kage', 'kage', 720, 600, { plan: null, noHurt: 1 }]] });

  // ---- 新しい屋外と家 ----
  place('lake', 'みずうみ', { map: [150, 210], landmark: [150, 170, 210, 120], open: 'lake', time: 'day', party: [330, 640], ice: 1, ents: [
    ['icehole', 'icehole', 1240, 600], ['hegel', 'hegel', 1330, 560, { if: 'step>=y2', mood: 'calm' }], ['iceboat', 'iceboat', 760, 610, { if: '!m_boat', z: 210 }], ['iceboat', 'boat', 760, 610, { if: 'm_boat', mirage: 0, name: '小舟', t: '氷の上でも、よく すべる 小舟。これなら、沖まで 行ける。' }], ['iceblock', 'iceblock', 560, 640], ['hidekids', 'hidekids', 960, 476, { if: 'step>=y2' }],
    ['wintercart', 'wintercart', 520, 560, { if: 'step=y1b' }], ['sledge', 'sledge', 700, 640, { if: 'step=y1b' }]] });
  place('home', 'フィンの家', { door: 'village', open: 'step>=y2', time: w => ['y2', 'y2b', 'y2c'].includes(w.step) ? 'dusk' : 'day', party: [360, 640], bgm: 'title', ents: [
    ['homehearth', 'homehearth', 1120, 480], ['taggedpot', 'taggedpot', 1120, 444, { z: 481 }], ['grandchair', 'grandchair', 930, 590], ['oneseat', 'oneseat', 1040, 610], ['heightpost', 'heightpost', 300, 500], ['wallclock', 'wallclock', 640, 330],
    ['yorn', 'yorn', 900, 600, { if: 'step>=y2' }], ['tilda', 'tilda', 700, 600, { if: 'step>=y2' }], ['einar', 'einar', 1290, 580, { if: 'step=y2|step=y2b|step=y2c|step=y2d' }], ['greta', 'greta', 1400, 600, { if: 'step=y2|step=y2b|step=y2c|step=y2d' }]] });

  /* ---- 前からある場所の冬 ----
   * keep … 第一章の ents のうち残すもの。drop … 冬は片づけてあるもの。add … 足すもの */
  const winter = (id, o) => { P[id] = Object.assign({ id, winter: 1, keep: [], ents: [] }, o); };
  winter('lounge', { open: '', bgm: 'lounge', party: [560, 590], keep: ['fireplace', 'musicbox', 'lcup', 'lcan', 'lcat'], ents: [
    ['snowdoor', 'snowdoor', 1090, 478, { if: '!snowout' }], ['frostpane', 'frostpane', 300, 330], ['scroll', 'memo2', 700, 640, { if: 'step>=m1&!memo2', name: 'アクセルの字の 紙きれ', memo: 2 }], ['laundry', 'bed', 300, 600, { if: 'step=x1', name: '自分の 毛布', look: 'blanket', t: 'あしたは、学年の さいごの朝。', ask: 'bed' }], ['scroll', 'marenletter', 1010, 640, { if: 'step>=x1&!charm_itaino', name: 'ニルスへの 手紙', t: 'お弁当の つつみに、手紙が はさんである。', read: 'marenletter' }], ['laundry', 'laundry', 1130, 560, { if: 'step=w4', inside: 'pupilB' }],
    ['pupilB', 'pupilB', 1010, 610, { if: 'step=w1', mood: 'sleepy' }], ['pupilB', 'pupilB', 1080, 600, { if: 'step>w4&!step=x2', mood: 'sleepy' }], ['pupilA', 'pupilA', 840, 560, { if: 'step=w4|step=xx' }]] });
  winter('court', { open: 'step>=w2', bgm: 'school', time: w => C.night(w) ? 'night' : 'day', party: [430, 580], keep: ['lion'], ents: [
    ['icefountain', 'icefountain', 800, 500, { if: '!night' }], ['scroll', 'memo1', 1330, 640, { if: 'step>=m1&!memo1', name: 'アクセルの字の 紙きれ', memo: 1 }], ['reflection', 'm_star', 800, 470, { z: 501, if: '!night&knows:mira&!m_star', name: '氷の中の 星', mirage: 'star' }], ...[[1046, 474], [1126, 482], [1286, 474], [1364, 484], [1442, 474], [622, 474]].map(([x, y], i) => ['snowman', 'sm' + (i + 1), x, y]), ['snowman', 'sm7', 90, 506, { look: 'round', t: 'ほかの六つと、少し はなれて 立っている。胸に、指で「ニ」。' }],
    ['snowheap', 'heap1', 620, 640, { if: '!dug1' }], ['pupilA', 'pupilA', 1000, 560, { if: 'step=w2|phase:tagging&step>=w4b|free' }], ['pupilC', 'pupilC', 560, 480, { if: 'step=w2|phase:tagging&step>=w4b|free' }], ['axel', 'axel', 1240, 580, { if: 'step=w2|free' }],
    ['brun', 'brun', 960, 560, { if: 'step>=m1&!night' }], ['hidekids', 'hidekids', 1120, 620, { if: 'free&!q_hide' }], ...[[260, 560], [560, 640], [690, 470], [1010, 470], [1290, 480], [1480, 610]].map(([x, y], i) => ['hidekids', 'hk' + (i + 1), x, y, { if: 'q_hide&!q_hide2&!night', st: { hid: 1 }, solo: i % 3 }]), ['kage', 'hk7', 1180, 640, { if: 'q_hide&!q_hide2&!night', st: { hid: 1 }, plan: null, noHurt: 1, name: '七つめの「もういいよ」' }], ['towerdoor', 'towerdoor', 800, 548, { if: 'night' }], ['signpost', 'noticeboard', 1530, 540, { name: '掲示板', t: '学院の 掲示板。紙が 何まいも 重なって、はってある。', read: 'noticeboard' }]] });
  winter('hall', { open: 'step>=w5', bgm: 'school', party: [430, 580], keep: ['hooks', 'portrait', 'soup', 'odile'], ents: [['fireplace', 'hallfire', 1230, 440, { st: { fire: 1 } }], ['scroll', 'memo4', 1320, 640, { if: 'step>=m1&!memo4', name: 'アクセルの字の 紙きれ', memo: 4 }], ['stone', 'coldseat', 1040, 610, { name: '石の 腰かけ', t: 'すきま風の 通り道。先生たちが、だれも すわりたがらない。' }]] });
  winter('class', { open: 'step>=w3', bgm: 'class', party: [400, 585], keep: ['morten', 'teacup', 'dragonbone', 'jarfrog', 'broom', 'globe'], drop: ['pot'], ents: [
    ...[620, 740, 860, 980, 1100].map((x, i) => ['bonebox', 'box' + (i + 1), x, 610, { if: 'step=w3|step=w3b|step=w4c', name: '標本の箱', inside: i === 2 ? 'johanna' : null }]),
    ['bonebox', 'boxj', 880, 610, { if: 'step>=m1', name: 'ヨハンナの箱', inside: 'johanna' }], ['scroll', 'memo5', 540, 640, { if: 'memo1&memo2&memo3&memo4&!memo5', name: 'フィンへ、と 書いた紙', memo: 5 }]] });
  winter('library', { open: 'step>=w4b', bgm: 'library', party: [400, 590], keep: ['dict', 'rl1', 'rl2', 'lpile', 'ladder', 'chainbook'], ents: [
    ['hegel', 'hegel', 700, 500, { if: '!step>=y2' }], ['libra', 'libra', 1080, 560, { plan: null, noHurt: 1, mood: 'calm' }], ['reflection', 'm_book', 300, 320, { if: 'knows:mira&!m_book', name: '窓の中の 本', mirage: 'book' }],
    ['book', 'pale1', 900, 620, { if: 'q_libra&!pale1', name: 'うすれた 水の本', t: '「　」の字だけ、うすれて ほとんど 見えない。となりの行は「みず」。', want: 'ak' }], ['book', 'pale2', 1210, 620, { if: 'q_libra&!pale2', name: 'うすれた 灯りの本', t: '見出しの一字が うすい。さし絵は、ランプ。', want: 'lumi' }], ['book', 'pale3', 1420, 610, { if: 'q_libra&!pale3', name: 'うすれた かくれんぼの本', t: '見出しの一字が ない。どの本にも、おなじ字が 残っていないという。', want: 'nil' }],
    ['bowl', 'bowl', 960, 640], ['scroll', 'memo3', 560, 640, { if: 'step>=m1&!memo3', name: 'アクセルの字の 紙きれ', memo: 3 }]] });
  winter('greenhouse', { open: 'step>=w4b', bgm: 'garden', party: [380, 590], keep: ['mogo', 'sunflower', 'tulip', 'fern', 'cactus', 'sack', 'can', 'bigkabu'], ents: [['pot', 'seedling', 1130, 620, { name: 'やせた 苗', t: 'ひょろりとした 苗。「ふとれ、ふとれ」と、モグ翁の 札。' }]] });
  winter('hill', { open: 'step>=m1', bgm: 'field', party: [350, 590], keep: ['windmill', 'inga', 'hcat', 'scarecrow', 'signpost'], ents: [
    ['pond', 'pond', 640, 600, { st: { ice: 1 }, t: '一面の 氷。空と、風車が うつっている。……風車の 上の、鳥も。' }], ['reflection', 'm_cock', 640, 590, { if: 'knows:mira&!m_cock', name: '池の中の 風見どり', mirage: 'cock' }], ['petter', 'petter', 860, 560], ['snowheap', 'heap2', 470, 640, { if: '!dug2' }],
    ['korobi', 'korobi', 980, 610, { if: 'stands:korobi', grp: 'korobi' }], ['fubuki', 'fubuki', 1330, 520, { if: 'step>=x1&!f_fubuki', grp: 'fubuki' }]] });
  winter('town', { open: 'step>=m1', bgm: 'town', time: w => C.view(w, 'town') === 'festival' ? 'night' : 'day', party: [451, 603], keep: ['forge', 'anvil', 'uncle', 'borg', 'well', 'hanne', 'lamper', 'pole1', 'pole2', 'pole3', 'pole4', 'pole5', 'pole6'], ents: [
    ['cat', 'mike', 640, 500, { name: 'ミケ', if: 'step>=m1' }], ['petter', 'petter', 1520, 566, { if: 'step=j3|step=j3b' }], ['reflection', 'm_bread', 1470, 380, { if: 'knows:mira&!m_bread', name: '窓の中の かご', mirage: 'bread' }],
    ['snowheap', 'heap3', 300, 640, { if: '!dug3' }], ['snowheap', 'heap4', 1250, 664, { if: '!dug4' }], ['snowwork', 'snowwork', 860, 640, { if: 'step>=j3' }], ['feastseat', 'feastseat', 1050, 640, { if: 'step>=j3' }], ['barrel', 'barrel', 1548, 660], ['ladder', 'olad', 760, 470, { name: 'オーレの はしご', t: '街灯の 火を 見るための はしご。いちばん上に、だれか いる 気配。' }], ['snowheap', 'roofsnow', 1105, 344, { name: '屋根の雪', high: 1, look: 'roof' }],
    ...[['einar', 1170, 556], ['greta', 1258, 566], ['maren', 505, 524], ['yorn', 1350, 556], ['tilda', 1304, 612]].map(([k, x, y]) => [k, k, x, y, { if: 'step=j3|step=j3b' }]), ['odile', 'odile', 505, 540, { if: 'step=j4' }]] });
  winter('village', { open: 'step>=y2', bgm: 'village', party: [400, 580], keep: ['cow', 'vcat', 'cart'], ents: [['yorn', 'yorn', 850, 580, { if: 'step>=x1' }], ['tilda', 'tilda', 700, 565, { if: 'step>=x1' }], ['snowman', 'vsnow', 1040, 610], ['snowheap', 'heap5', 1330, 620, { if: '!dug5' }]] });
  winter('forest', { open: 'step>=m1', bgm: 'forest', party: [350, 590], keep: ['bigtree', 'owl', 'mr1', 'mr2', 'log'], ents: [['snowUsagi', 'u1', 760, 560, { if: '!f_usagi3', grp: 'usagi3' }], ['snowUsagi', 'u2', 900, 520, { if: '!f_usagi3', grp: 'usagi3' }], ['snowUsagi', 'u3', 860, 620, { if: '!f_usagi3', grp: 'usagi3' }]] });
  winter('gorge', { open: 'step>=m1', bgm: 'forest', party: [350, 590], keep: ['bridge', 'grock', 'gpillar', 'gbush'], ents: [['icefall', 'icefall', 1230, 452]] });
  winter('ruin1', { open: 'step>=m1', bgm: 'ruin', party: [350, 595], keep: ['tor1', 'tor2', 'tor3', 'tor4', 'oldlamp', 'door', 'rpil'], ents: [['scroll', 'papers', 1130, 620, { name: '紙くず', t: 'リブラが いたところの 紙くず。まだ 少し、あたたかい。' }]] });
  winter('ruin2', { open: 'step>=m1', bgm: 'ruin', party: [400, 590], keep: ['nest'], ents: [], nameless: 1 });
  /* 残した物の、絵の上の接地点 [x, y, 大きさ]。js/objects.js の第一章の補正表は 二章では使われず、かわりに places の points を読む（place(e)）。
   * 秋とおなじ所に見えるように、残す物の分だけを写した。足した物は ents の x・y が そのまま 接地点（大きさも 決めたい物だけ、ここに書く） */
  const POINT = {
    class: { morten: [1314, 587], broom: [1490, 517, 1.44], dragonbone: [898, 427, .93], globe: [781, 428, 1.02], teacup: [1001, 429, 1.3], jarfrog: [1112, 429, .95] },
    library: { ladder: [1496, 514, 1.66], dict: [805, 446, 1.54], rl1: [665, 451, 1.23], rl2: [944, 451, 1.23], lpile: [734, 631, 1.12], chainbook: [1150, 596, .92] },
    greenhouse: { mogo: [687, 557], sunflower: [540, 632], fern: [983, 588], tulip: [826, 632], cactus: [1132, 623], sack: [1493, 518], can: [705, 628], bigkabu: [1295, 583, .8] },
    hall: { hooks: [800, 273], portrait: [441, 270, .82], odile: [800, 564] }, court: { lion: [1270, 546] }, lounge: { musicbox: [1281, 597], lcan: [375, 608], lcat: [218, 598] },
    ruin1: { tor1: [273, 319], tor2: [628, 318], tor3: [972, 318], tor4: [1327, 319], door: [800, 451], oldlamp: [564, 621] }, ruin2: { nest: [1289, 573] }, village: { cow: [1230, 621], vcat: [1456, 621] },
    town: { uncle: [585, 487, .9], borg: [827, 527, .78], pole1: [190, 441], pole2: [392, 452], pole3: [655, 450], pole4: [905, 440], pole6: [1321, 457], well: [972, 513], hanne: [1454, 583], lamper: [704, 599, .91] },
    forest: { mr2: [580, 467], owl: [1017, 360], bigtree: [1045, 489, .9] }, gorge: { gpillar: [439, 452, 1.3], gbush: [54, 494] }, hill: { inga: [1022, 568], scarecrow: [1431, 535] }, home: { taggedpot: [1120, 444, .86] }
  };
  Object.keys(POINT).forEach(id => { P[id].points = POINT[id]; });
  /* 背景の絵（Phase 5.3-A-2 の grounds）の どの姿を出すか。C.view(w, 場所) → WinterGrounds の姿の名 */
  const V = {
    tw4: w => w.F('village_lit') ? 'lit' : 'dark', tw5: w => w.step === 'j2' ? 'storm' : C.when(w, 'step>=j3') ? 'road' : 'idle', tw7: w => C.when(w, 'step>=y1') ? 'morning' : w.F('dawn') ? 'dawn' : C.when(w, 'step>=j6b') ? 'mirror' : 'night',
    lake: w => w.step === 'y1b' ? 'reflection' : 'morning', home: w => ['y2', 'y2b', 'y2c'].includes(w.step) ? 'evening' : 'morning',
    court: w => C.night(w) ? 'night' : 'day', town: w => w.ph === 'solstice' && C.night(w) ? 'festival' : C.when(w, 'step>=j5') ? 'after' : 'day'
  };
  C.view = (w, id) => V[id] ? V[id](w) : P[id].tower ? 'idle' : 'day';
  // 段階によって、行ける所が しぼられる。書いていない段階は、open だけで決まる。第二の夜は、三層へ のぼって 夜に なってから しぼる
  C.only = {
    night1: ['court', 'tw1', 'tw2', 'tw3'], night2: ['court', 'tw1', 'tw2', 'tw3', 'tw4', 'landing'], solstice: ['town', 'tw5', 'tw6', 'tw7'], morrow: ['town', 'lake', 'village', 'home'], spring: ['class']
  };
  C.openNow = (w, id) => (!C.only[w.ph] || w.ph === 'night2' && !C.night(w) || C.only[w.ph].includes(id)) && C.when(w, P[id].open);
  C.entsOf = (w, id) => P[id].ents.filter(e => C.when(w, (e[4] || {}).if)).map(([kind, eid, x, y, o]) => {
    const add = ((o || {}).then || []).filter(([q]) => C.when(w, q)).map(q => q[1]), all = Object.assign({}, o, ...add), base = C.things[kind] || {}, st = Object.assign({}, base.st, (o || {}).st, ...add.map(q => q.st));
    delete all.then; if (all.mirage !== undefined ? all.mirage || all.mira : base.mirage || all.mira) st.mira = 1; if (Object.keys(st).length) all.st = st; return { kind, id: eid, x, y, o: all }; // うつりものは、はじめから st.mira を もつ
  });
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
