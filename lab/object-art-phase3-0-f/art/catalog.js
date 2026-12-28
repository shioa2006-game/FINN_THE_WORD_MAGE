/* 量産の基準表（Phase 3.0-F）。縮尺・人の体がふれる所・役割の分類・街灯の置き方・制作の進み具合を、1か所にまとめる。
   資料の表も検査も、このファイルの値から作る。数を直すときは、ここだけを直す。 */
(A => {
  'use strict';
  const { max, min, abs, round } = Math, TALL = 274; // 本編の人物（フィン）の高さ

  // ---- 縮尺 ----
  /* 体の高さ。フィンの背丈を1とした割合（Phase 2.7 の立ち姿を目盛りで測った値） */
  A.BODY_AT = { ankle: .14, knee: .26, hand: .4, hip: .45, waist: .53, elbow: .58, shoulder: .68, eye: .82, top: 1 };
  /* k … 本編の人物(274)と並べるときの配置倍率。src … 決めた段階。held … 手に持って使うときの倍率
     人物が大きい場面では A.scaleOf(種類, 人物の高さ) を使う。3.0-E の12種は A.fit と同じ値になる */
  const E = k => +(A.fit(k, TALL)).toFixed(3);
  A.SCALE = {
    tree: { k: 1, src: '3.0-B' }, bush: { k: 1, src: '3.0-B' }, rock: { k: 1, src: '3.0-B' }, stone: { k: 1, src: '3.0-B' }, log: { k: 1, src: '3.0-B' },
    crate: { k: 1.34, src: '採用（3.0-F）', why: '天板がひざの高さ。腰かけ・踏み台になり、両腕で抱えられる' }, barrel: { k: 1.34, src: '採用（3.0-F）', why: '天板がももの高さ。下ろした手がとどく' }, barrels: { k: 1.34, src: '採用（3.0-F）', why: '樽と同じ。いちばん上は大人の肩' },
    chair: { k: 1.54, src: '変更（1.34から）', why: '1.34では座面がすねの高さで、座れない。1.54でひざの高さになる' }, well: { k: 1.34, src: '3.0-D で採用', why: '縁はひざ上、取っ手は手と腰の間' }, pole: { k: 1.66, src: '3.0-D で採用', why: '火の高さは大人の肩。点灯夫の手がとどく' }, cart: { k: 1.34, src: '3.0-D で採用', why: '荷台はひざ下。取っ手は置いた姿で足首。引く動作では手の高さまで持ち上げる' }, signpost: { k: 1.34, src: '3.0-D で採用', why: '板は手から腰。子どもでも字にさわれる' },
    book: { k: 1, held: .62, src: '持つ倍率を追加', why: '地面や机では魔法の対象として見える大きさ。手に持つときは、読書の動作（2.10）の本と同じ幅の .62' }, bookpile: { k: 1, src: '3.0-D', why: 'ひざの高さ' }, pot: { k: 1, src: '3.0-D', why: '鉢の口が足首、花の先がひざ上' }, teacup: { k: 1, held: .5, src: '持つ倍率を追加', why: '机の上では見える大きさ。手に持つときは .50（手のひらに収まる）' },
    kite: { k: E('kite') }, basket: { k: E('basket') }, trunk: { k: E('trunk') }, flowerbed: { k: E('flowerbed') }, broom: { k: E('broom') }, globe: { k: E('globe') }, dragonbone: { k: E('dragonbone') }, dict: { k: E('dict') }, rlamp: { k: E('rlamp') }, bowl: { k: E('bowl') }, ladder: { k: E('ladder') }, candle: { k: E('candle') }
  };
  A.SCHOOL.forEach(k => Object.assign(A.SCALE[k], { src: '3.0-E（A.fit）', why: A.FIT[k].why }));
  A.scaleOf = (kind, tall = TALL, held = false) => (held && A.SCALE[kind].held || A.SCALE[kind]?.k || 1) * tall / TALL;
  /* 体がふれる所。at は素材の座標、body は体のどの高さに来るべきか（背丈の割合の範囲）。
     by:'motion' … 制作済みの動作（2.10）の手の位置で確かめた / by:'pose' … 動作がまだ無く、立ち姿と目盛りで仮に確かめた */
  const C = (part, at, body, use, by = 'pose', o) => ({ part, at, body, use, by, ...o });
  A.CONTACT = {
    chair: [C('座面', [5, -48], [.25, .3], '腰かける'), C('背もたれ', [10, -104], [.52, .66], '手をかけて引く')], crate: [C('天板', [0, -56], [.24, .33], '腰かける・踏む'), C('持つ所', [30, -26], [.1, .16], '両手で持ち上げる')], barrel: [C('天板', [0, -67], [.28, .42], '手をつく')], barrels: [C('いちばん上', [0, -182], [.8, 1], '大人が下ろす')],
    well: [C('縁', [0, -58], [.25, .34], 'のぞきこむ'), C('取っ手', [62, -93], [.4, .53], '回す'), C('つるべ', [6, -74], [.3, .42], '受け取る')], pole: [C('火', [0, -131], [.7, .86], '大人が火をともす')], signpost: [C('上の板', [0, -77], [.3, .55], '字にさわる')], cart: [C('取っ手（置いた姿）', [-70, -30], [.1, .2], '持ち上げて引く')],
    book: [C('開いた本の幅', [45, -20], [.17, .23], '両手で開いて持つ', 'motion', { held: 1, span: 90 })], bookpile: [C('いちばん上', [0, -72], [.22, .32], '手に取る')], teacup: [C('カップの幅', [0, -17], [.05, .085], '片手で持つ', 'pose', { held: 1, span: 38 })], pot: [C('鉢の口', [0, -34], [.1, .16], '水をそそぐ')],
    basket: [C('取っ手', [0, -66], [.24, .32], '片腕で提げる')], trunk: [C('取っ手', [4, -47], [.18, .26], '両手で引く', 'motion')], broom: [C('柄の上', [0, -104], [.52, .62], '両手ではく')], ladder: [C('段の間', [0, -18], [.08, .14], '足をかける', 'pose', { span: 18 }), C('上の鉤', [8, -212], [1.2, 1.5], '書架にかける')], globe: [C('球の中心', [0, -53], [.18, .26], '机の上で回す')], dict: [C('開いた幅', [55, -42], [.5, .72], '大人ふたりでめくる', 'pose', { span: 104 })], rlamp: [C('つり輪', [0, -77], [.38, .46], '提げる')], bowl: [C('縁', [0, -58], [.27, .36], '両手で抱える')], candle: [C('持ち手', [26, -5.5], [.02, .05], '片手で持つ')], kite: [C('横の骨', [34, -47], [.2, .27], '両手で持つ')]
  };
  // その接触点が、背丈の何割の所に来るか
  A.contactOf = (kind, i = 0, k) => { const q = A.CONTACT[kind][i], m = k ?? A.scaleOf(kind, TALL, !!q.held); return (q.span || -q.at[1]) * m / TALL; };

  // ---- 役割の分類 ----
  A.CLASS = { A: { name: '重要な操作対象', lod: 2, seeds: '1〜3', note: '物語や謎の中心。状態を全部描き、触れる所と命中点を確かめる' }, B: { name: '通常の操作対象', lod: 2, seeds: '3〜6', note: '魔法をかけられる物。法則で起きる状態だけを描く' }, C: { name: '背景を構成する独立物', lod: 1, seeds: '6〜10', note: '選べない。前後関係と照明のために独立させる。状態は描かない' }, D: { name: '背景に描き込む装飾', lod: 1, seeds: '背景側で決める', note: '独立させない。背景担当へ引き継ぐ' } };
  /* 種類ごとの既定と、場所での例外。A の基準は「物語や横道の段取りに名前が出る、または言葉を失っている」。
     B は、置かれていて魔法をかけられる物。scenery は、同じ素材を背景に使うときの分類 */
  const R = (base, at = {}, scenery) => ({ base, at, scenery });
  A.ROLE = {
    tree: R('C', {}, 'C'), bush: R('B', {}, 'C'), rock: R('B', {}, 'C'), stone: R('B', {}, 'D'), log: R('A', { battle: 'B' }, 'C'), crate: R('A', {}, 'C'), barrel: R('B', {}, 'C'), barrels: R('A', {}, 'C'), chair: R('B', {}, 'C'), cart: R('B'), signpost: R('B', {}, 'C'), well: R('B', {}, 'C'), pole: R('A', {}, 'C'), book: R('B', {}, 'D'), bookpile: R('B', {}, 'D'), pot: R('A', { lounge: 'B' }, 'C'), teacup: R('B', {}, 'D'),
    kite: R('A'), basket: R('B', {}, 'D'), trunk: R('A'), flowerbed: R('B', {}, 'C'), broom: R('B', {}, 'D'), globe: R('B'), dragonbone: R('B'), dict: R('A'), rlamp: R('B', {}, 'C'), bowl: R('B'), ladder: R('B', {}, 'C'), candle: R('A', { lounge: 'B', ruin2: 'B' }, 'D'),
    roofkite: R('A'), oldlamp: R('A'), box: R('A'), easel: R('B'), nameplate: R('B'), torch: R('B', {}, 'C'), scroll: R('B'), feather: R('B', {}, 'D'), soup: R('B'), roast: R('B'), dough: R('A'), sunflower: R('A'), tulip: R('A'), fern: R('A'), cactus: R('A'), sack: R('A'), can: R('B'), anvil: R('B'), musicbox: R('A'), brooch: R('B'), duck: R('B'), gravestone: R('B'), pillar: R('A', { ruin1: 'B' }, 'C'), bigkabu: R('A'), pumpkin: R('B', {}, 'D'), mushroom: R('A', { battle: 'B' }, 'D'), mushring: R('B'), hedge: R('A'), bigtree: R('B')
  };
  A.classOf = (kind, place, scenery = false) => { const r = A.ROLE[kind]; return !r ? null : scenery ? r.scenery || 'D' : r.at[place] || r.base; };

  // ---- 制作の進み具合 ----
  /* 台帳58件。base … どの基本形状で描くか（自分と違う名前なら、その素材から作れる）
     work … done 制作と3.0-F の基準の適用まで完了 / derive 今ある素材の部品で作れる / new 専用の形が要る */
  const L = (id, name, group, work, base, unit, states, note = '') => ({ id, name, group, work, base: base || id, unit, states, note });
  A.LEDGER = [
    ...[['rock', '大きな岩', '岩と石'], ['stone', '石', '岩と石'], ['bush', 'しげみ', '葉と木'], ['log', '倒れた丸太', '葉と木'], ['flowerbed', '花だん', '葉と木'], ['barrel', '樽', '木の道具'], ['barrels', '樽の山', '木の道具', 'barrel'], ['crate', '木箱', '木の道具'], ['basket', 'パンのかご', '木の道具'], ['cart', 'カボチャの荷車', '木の道具'], ['signpost', '道しるべ', '木の道具'], ['well', '井戸', '木の道具'], ['ladder', 'はしご', '木の道具'], ['broom', 'ほうき', '木の道具'], ['chair', 'いす', '木の道具'], ['pot', '鉢植え', '鉢植え'], ['rlamp', '読書ランプ', '灯り'], ['pole', '街灯', '灯り'], ['lamp', '街灯（別ID）', '灯り', 'pole'], ['candle', 'ろうそく', '灯り'], ['book', '本', '本と紙'], ['bookpile', '本の山', '本と紙'], ['dict', '大辞典', '本と紙'], ['teacup', '茶わん', '器と食べ物'], ['bowl', '硝子の水鉢', '器と食べ物'], ['trunk', 'ロッタのトランク', '金属・革・布'], ['globe', '地球儀', '金属・革・布'], ['dragonbone', '竜の骨の標本', '金属・革・布'], ['kite', '凧', '金属・革・布']].map(([id, n, g, b]) => L(id, n, g, 'done', b)),
    L('roofkite', '屋根の凧', '金属・革・布', 'derive', 'kite', 1, 'up ice burnt hurt', '凧の部品。屋根に引っかかった姿勢だけ専用'), L('oldlamp', '古いランプ', '灯り', 'derive', 'rlamp', 1, 'light ice hurt', '読書ランプの部品。すすと傷を足す'), L('pumpkin', 'おばけカボチャ', '実ときのこ', 'derive', 'cart', 1, 'light up big ice burnt hurt', '3.0-G で制作。形は専用、色の帯は荷車のカボチャと共用。顔は彫らない'), L('mushring', 'きのこの輪', '実ときのこ', 'derive', 'mushroom', 6, 'light ice', 'ヒカリダケを並べる'),
    L('box', '宝箱', '木の道具', 'new', '', 2, 'open ice burnt hurt', '木箱の板と、トランクの錠前'), L('easel', '描きかけの絵', '木の道具', 'new', '', 2, 'burnt wet hurt', '木の細い骨と紙'), L('nameplate', '古い表札', '木の道具', 'new', '', 2, 'pale hurt', '道しるべの板。文字は本編の登録に合わせる'),
    L('scroll', '巻物', '本と紙', 'new', '', 2, 'open burnt wet', '大辞典の紙'), L('feather', '羽ペン', '本と紙', 'new', '', 2, 'up burnt', ''), L('soup', 'かぼちゃのスープ', '器と食べ物', 'new', '', 3, 'warm ice up', '茶わんの陶器と湯気'), L('roast', 'ローストチキン', '器と食べ物', 'new', '', 3, 'up ice burnt life', '皿は茶わんの陶器'), L('dough', 'パンの生地', '器と食べ物', 'new', '', 3, 'big warm burnt ice', 'パンのかごの焼き色'),
    L('sunflower', 'ヒマワリ', '鉢植え', 'new', '', 4, 'dry wet bloom burnt ice big', '鉢は共通の4形'), L('tulip', 'チューリップ', '鉢植え', 'new', '', 4, 'dry wet bloom burnt ice big', '鉢は共通の4形'), L('fern', 'シダの鉢', '鉢植え', 'new', '', 4, 'dry wet burnt ice big', '鉢は共通の4形'), L('cactus', 'サボテン', '鉢植え', 'new', '', 4, 'wet burnt ice big', '鉢は共通の4形'), L('torch', '壁の松明', '灯り', 'new', '', 2, 'lit off', 'ろうそくの炎。壁の取り付け点を背景と合わせる'),
    L('anvil', '金とこ', '金属・革・布', 'new', '', 5, 'warm ice up', '金属の質感は街灯から'), L('can', 'じょうろ', '金属・革・布', 'new', '', 5, 'wet ice up', '真鍮は読書ランプから'), L('sack', '種のふくろ', '金属・革・布', 'new', '', 5, 'wet bloom up', '布はかごの布から'), L('musicbox', 'オルゴール', '金属・革・布', 'new', '', 5, 'move ice hurt', '動く部品がある'), L('brooch', '七番目の徽章', '金属・革・布', 'new', '', 5, 'light', '小さい。見える大きさの基準を使う'), L('duck', '木のアヒル', '金属・革・布', 'new', '', 5, 'up burnt life', ''),
    L('mushroom', 'ヒカリダケ', '実ときのこ', 'new', '', 6, 'light off ice', '光の受け渡しは読書ランプから'), L('bigkabu', '大カブさま', '実ときのこ', 'new', '', 6, 'sleep big ice', '最大の寸法を先に決める'), L('gravestone', '名のない石碑', '岩と石', 'new', '', 6, 'hid hurt', '字を隠さない。割れ方は岩と同じ'), L('pillar', '石の柱', '岩と石', 'new', '', 6, 'hurt light vine', '割れ方は岩と同じ。橋・背景との接合を合わせる'), L('hedge', 'いばらの壁', '葉と木', 'new', '', 7, 'burnt bloom ice', 'しげみの葉。大きいので生成時間に注意'), L('bigtree', '森の古木', '葉と木', 'new', '', 7, 'burnt bloom', '広葉樹の枝。樹洞の位置は変えない')
  ];
  /* 残りの物に要る個体差。本編の1つの場面に同時に並ぶ数から決めた（ここに無い物は1つ）。すでにある物は、素材の seeds が持つ */
  A.VARIETY = { torch: 4, mushroom: 2 };
  A.UNITS = { 1: '流用で作れる物', 2: '木・紙・灯りの小物', 3: '器と食べ物', 4: '鉢植え4種', 5: '金属・革・布', 6: '石と実ときのこ', 7: '大きな植物' };

  // ---- 街灯の置き方 ----
  /* 街灯の頭（硝子と腕）が隠す範囲。素材の座標。柱は幅12なので、字には重なっても読める */
  A.LAMP_HEAD = { x0: -25, x1: 25, y0: -182, y1: -98 };
  A.lampCover = (x, y, k) => ({ x0: x + A.LAMP_HEAD.x0 * k, x1: x + A.LAMP_HEAD.x1 * k, y0: y + A.LAMP_HEAD.y0 * k, y1: y + A.LAMP_HEAD.y1 * k });
  // 隠れた割合。signs は {x0,x1,y0,y1} の一覧
  A.lampHides = (cover, sign) => { const w = min(cover.x1, sign.x1) - max(cover.x0, sign.x0), h = min(cover.y1, sign.y1) - max(cover.y0, sign.y0); return w > 0 && h > 0 ? w * h / ((sign.x1 - sign.x0) * (sign.y1 - sign.y0)) : 0; };
  /* 看板と、手前の物（井戸など）を避ける置き場所。並び順は変えない。左から順に、もとの場所にいちばん近い空きへ寄せる
     lamps [{x, y, k}]、signs 看板、blocks 足もとを隠す物 {x0,x1}、gap 看板との間、space 街灯どうしの間（頭の幅76より広く。112で、頭と頭の間が半分あく） */
  A.placeLamps = (lamps, signs, { gap = 8, space = 112, x0 = 40, x1 = 1560, blocks = [] } = {}) => {
    const free = (x, l) => { const c = A.lampCover(x, l.y, l.k); return signs.every(s => c.x1 + gap <= s.x0 || c.x0 - gap >= s.x1 || c.y1 <= s.y0 || c.y0 >= s.y1) && blocks.every(b => x < b.x0 - 14 * l.k || x > b.x1 + 14 * l.k); }, out = [];
    lamps.forEach((l, i) => { let best = null; for (let x = x0; x <= x1; x += 2) if (free(x, l) && (!i || x >= out[i - 1].x + space) && (best === null || abs(x - l.x) < abs(best - l.x))) best = x; out.push({ ...l, x: best ?? l.x, moved: round((best ?? l.x) - l.x) }); }); return out;
  };
})(ObjectArt);
