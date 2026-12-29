/* 第一章の戦闘ごとの「そのとき、どこまで育っているか」。
 * 相手と まわりのものは data/encounters.json（本編から取り出したもの）を使い、ここでは 進み具合の条件だけを持つ。
 * 経験の土台は、本編を最後まで動かした記録（tools/play.py の main・alt、v0.3.0）の実測値。寄り道の経験は本編の数字を足し合わせる。 */
const ENC = require('../data/encounters.json');

// 物語だけを進めたときの、その戦闘の直前の経験 [別の道すじ alt（少ない方）, すなおな道すじ main]
const STORY = { drill: [28, 30], kaeru: [50, 52], usagi: [50, 52], library: [114, 129], kabu: [141, 162], axel0: [141, 162], usagi2: [209, 218], dake: [209, 218], hino: [261, 268], shika: [313, 332], yoroi: [358, 391], libra: [415, 444], axel1: [485, 512], axel2: [485, 512], axel3: [485, 512], axel4: [485, 512], kage: [485, 512] };
const ORDER = ['drill', 'kaeru', 'usagi', 'library', 'kabu', 'axel0', 'usagi2', 'dake', 'hino', 'shika', 'yoroi', 'libra', 'axel1', 'axel2', 'axel3', 'axel4', 'kage'];
/* 寄り道の経験の台帳： from … この戦闘の前から できる ／ tier s＝ふつうに遊ぶ人も やりそうなもの、m＝よく寄り道する人 */
const SIDE = [
  ['library', 10, 's', '丘のツノウサギ'], ['library', 12, 's', '六つの街灯'], ['library', 12, 's', 'ぺたんこの生地'], ['library', 12, 'm', '屋根の凧'], ['library', 6, 's', '自分で よみとく（2語目）'], ['library', 12, 'm', '自分で よみとく（3・4語目）'], ['library', 10, 's', 'じっけん記録 5つ'], ['library', 10, 'm', 'じっけん記録 もう5つ'],
  ['kabu', 12, 's', '石の獅子の 寝言'], ['kabu', 12, 'm', 'よくできた石像'], ['kabu', 10, 'm', '大辞典（白ぬけ）'],
  ['dake', 38, 's', 'アクセルとの決闘（初戦＋お礼）'], ['dake', 10, 's', '大カブさま（白ぬけ）'], ['dake', 12, 'm', '眠る禁書'], ['dake', 16, 'm', 'ヴィタの よみとき・かかし'], ['dake', 22, 's', '止まった風車'], ['dake', 30, 'm', '噴水・暖炉・オルゴール（白ぬけ）'], ['dake', 20, 'm', '丘のツノウサギ 二匹'], ['dake', 10, 'm', 'じっけん記録 もう5つ'],
  ['hino', 12, 's', 'フクロウの 寝不足'], ['hino', 10, 'm', 'きのこの輪（白ぬけ）'], ['hino', 6, 's', 'ルミの よみとき'], ['shika', 10, 'm', '谷の石柱（白ぬけ）'], ['libra', 10, 'm', '古いランプ（白ぬけ）'], ['libra', 40, 'm', '白ぬけ 十二すべて'],
  ['axel1', 60, 'm', '影だけの忘れもの 六つ'], ['axel1', 20, 's', '影だけの忘れもの 二つ'],
];
const at = id => ORDER.indexOf(id), before = (id, tiers) => SIDE.filter(q => at(q[0]) <= at(id) && tiers.includes(q[2])).reduce((a, q) => a + q[1], 0);

// かならず おぼえている言葉（宿題の一語は、しるべが さそう「グラン」を代表にする）
const MUST = { drill: ['ruf', 'ig', 'ak'], kaeru: ['ruf', 'ig', 'ak'], usagi: ['ruf', 'ig', 'ak'], library: ['ruf', 'ig', 'ak', 'gran', 'non'], kabu: ['ruf', 'ig', 'ak', 'gran', 'non', 'sil'], axel0: ['ruf', 'ig', 'ak', 'gran', 'non', 'sil'] };
const LATE = MUST.kabu.concat('sana', 'ami', 'vel'); ['usagi2', 'dake', 'hino', 'shika'].forEach(k => (MUST[k] = LATE)); ['yoroi', 'libra'].forEach(k => (MUST[k] = LATE.concat('tor'))); ['axel1', 'axel2', 'axel3', 'axel4', 'kage'].forEach(k => (MUST[k] = LATE.concat('tor', 'nil')));
const add = (l, ...w) => [...new Set(l.concat(w))], ALL15 = LATE.concat('tor', 'nil', 'som', 'tera', 'lumi', 'vita');
// ふつうに寄り道した人の言葉（ソムとテラは 教室のあとから、ルミは森から）
const STD = id => ['drill', 'kaeru', 'usagi'].includes(id) ? MUST[id] : at(id) >= at('hino') ? add(MUST[id], 'som', 'lumi') : add(MUST[id], 'som');
const SIDEW = id => at(id) < at('kaeru') ? MUST[id] : at(id) < at('library') ? add(MUST[id], 'gran', 'som', 'tera', 'sil') : at(id) < at('dake') ? add(MUST[id], 'som', 'tera', 'sil') : add(MUST[id], 'som', 'tera', 'lumi', 'vita');

// 装備： init＝はじめのまま（物語で もらう杖は 自動で持ちかえる） std＝手に入れやすいもの strong＝その時点で 入手できる いちばん強いもの final＝第一章で そろう最後の装備
const story = id => at(id) <= at('usagi') ? 'mebae' : at(id) <= at('axel0') ? 'hiuchi' : at(id) <= at('shika') ? 'kazakiri' : 'inazuma';
const eq = (staff, robe, charm) => ({ staff, robe, charm });
const GEAR = {
  weak: () => eq('mebae', 'seifuku', 'none'),
  init: id => eq(story(id), 'seifuku', at(id) >= at('axel1') ? 'ring' : 'none'),
  std: id => at(id) <= at('usagi') ? eq('mebae', 'seifuku', 'none') : at(id) <= at('kabu') ? eq('hiuchi', 'seifuku', 'none') : at(id) <= at('libra') ? eq(story(id), 'tabi', 'tategami') : eq('inazuma', 'koke', 'ring'),
  strong: id => at(id) <= at('usagi') ? eq('mebae', 'seifuku', 'none') : at(id) <= at('library') ? eq('hiuchi', 'tabi', 'none') : at(id) <= at('axel0') ? eq('hiuchi', 'koke', 'tategami') : at(id) <= at('libra') ? eq(story(id), 'koke', 'muffler') : eq('inazuma', 'seven', 'ring'),
  final: () => eq('kage', 'seven', 'ring'),
};
const ITEMS = { none: () => ({}), std: id => at(id) <= at('kaeru') ? { pan: 1, drop: 1 } : at(id) < at('usagi2') ? { pan: 2, drop: 2 } : { pan: 4, drop: 2, kona: 2 }, rich: id => at(id) <= at('usagi') ? { pan: 2, drop: 2 } : { pan: 8, drop: 6, kona: 4 } };

/* 進み具合： min 物語だけ／std ふつう／side 寄り道が多い／trained 十分に育成／max 最大
 * 十分に育成＝寄り道のすべてに加えて アクセルとの再戦などで もう一段。max は Lv10（物語の途中では ふつう届かない、限界を見るための仮の条件） */
const GROW = {
  min: { exp: id => STORY[id][0], words: id => MUST[id], gear: 'init', items: 'none', name: '物語だけ' },
  std: { exp: id => STORY[id][1] + before(id, 's'), words: STD, gear: 'std', items: 'std', name: 'ふつうの寄り道' },
  side: { exp: id => STORY[id][1] + before(id, 'sm'), words: SIDEW, gear: 'strong', items: 'std', name: '寄り道が多い' },
  trained: { exp: (id, G) => { const e = STORY[id][1] + before(id, 'sm'), l = Math.min(10, G.lvOf(e) + 1); return Math.max(e, G.NEED[l]); }, words: SIDEW, gear: 'strong', items: 'rich', name: '十分に育成' },
  max: { exp: (id, G) => G.NEED[10], words: () => ALL15, gear: 'final', items: 'rich', name: '最大（仮）', virtual: id => at(id) < at('kage') },
};
/* 条件を ひとつの S（本編の HV.S のうち 戦闘が見る部分）にする。o で 一部だけ さしかえられる（Lv・装備・言葉・道具） */
function condition(HV, id, grow, o) {
  o = o || {}; const g = GROW[grow], G = HV.gear, exp = o.lv ? G.NEED[o.lv] : g.exp(id, G), words = o.words || g.words(id);
  return { exp, lv: G.lvOf(exp), words, eq: Object.assign({}, GEAR[o.gear || g.gear](id), o.eq), items: ITEMS[o.items || g.items](id), ami: words.includes('ami') ? 1 : 0 };
}
const INFO = {
  drill: { name: '木人くん 二体', place: '中庭', when: '実技の授業', need: 1, goal: [1, 1], learn: '唱える・仲間・相手の順、声と「息をつく」' },
  kaeru: { name: 'カラカラガエル 三匹', place: '風車の丘', when: '実技のあと', need: 1, goal: [2, 2], learn: '相手の「わけ」。池かカエルを ぬらす' },
  usagi: { name: 'ツノウサギ', place: '風車の丘', when: '丘に着いてから', need: 0, goal: [2, 2], learn: '「ためる」の次に 体当たり。予告を見て 先回りする' },
  library: { name: '大図書館（紙魚・ホコリン二匹）', place: '大図書館', when: '氷を つくったあと', need: 1, goal: [1, 2], learn: '言葉を食べられる。ちがう言葉で しのぐ' },
  kabu: { name: 'カブっこ 六つ', place: '大温室', when: '水やりのあと', need: 1, goal: [2, 2], learn: '「どれを」で まとめて ねらう' },
  axel0: { name: 'アクセル（初戦）', place: '中庭', when: '図書館のあとから', need: 0, goal: [2, 3], learn: '仲間なしの 腕だめし' },
  usagi2: { name: 'ツノウサギ 二匹', place: '風車の丘', when: '出発の朝のあと', need: 0, goal: [2, 2], learn: '前に苦しんだ相手に 成長を感じる' },
  dake: { name: 'ネムレズダケ 二つとツノウサギ', place: 'シダルの森', when: '森の入口', need: 1, goal: [2, 3], learn: '眠りの胞子と、光を消す・おおう・眠らせきる' },
  hino: { name: 'ヒノコトカゲ 二匹とイワモグラ', place: '石橋の谷', when: '谷の入口', need: 1, goal: [3, 3], learn: '炎の予告に 水。石のよろいの外しかた' },
  shika: { name: 'カミナリジカ', place: '石橋の谷', when: '川を わたったあと', need: 1, goal: [3, 4], learn: '落雷の前に手を打つ。雷を ぬいて、なおす' },
  yoroi: { name: 'さまようよろいと 紙魚 二匹', place: 'しずかな書庫', when: '灯りを ともしたあと', need: 1, goal: [3, 4], learn: 'どれから止めるか。ふりあげた剣' },
  libra: { name: '大紙魚リブラ', place: '名のない間', when: '第一章の おわり', need: 1, goal: [4, 4], learn: '最後の一語を えらんで 食べさせる。これまでの総まとめ' },
  axel1: { name: 'アクセル（再戦 1）', place: '中庭', when: '結末のあと（宴のあいだは不可）', need: 0, goal: [3, 3], learn: '強くなった相手に 組み立てで勝つ' },
  axel2: { name: 'アクセル（再戦 2）', place: '中庭', when: '同じ', need: 0, goal: [3, 4], learn: '同じ' }, axel3: { name: 'アクセル（再戦 3）', place: '中庭', when: '同じ', need: 0, goal: [3, 4], learn: '同じ' }, axel4: { name: 'アクセル（再戦 4 以降）', place: '中庭', when: '同じ（これ以上は強くならない）', need: 0, goal: [4, 4], learn: '同じ' },
  kage: { name: 'カゲヒョウ', place: 'シダルの森', when: '結末のあと', need: 0, goal: [5, 5], learn: 'かくれた相手を 見つけ、なかまと伝える。または 総力戦' },
};
module.exports = { ENC, STORY, ORDER, SIDE, GROW, GEAR, ITEMS, INFO, MUST, ALL15, condition, at, before };
