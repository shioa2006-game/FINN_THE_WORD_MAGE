/* ブラウザとの突きあわせに使う「初期状態・手・一巡ごとの戦況」を つくる： node tools/browser_cases.cjs 出力.json [組ごとの回数=6] [案=V0]
 * 一組めは「息をつく」だけ、二組めは 同じ魔法だけ、のこりは でたらめな手。 */
const fs = require('fs'), { loadGame } = require('../src/game.cjs'), R = require('../src/round.cjs'), S = require('../src/stages.cjs'), digest = require('../src/digest.cjs'), rngOf = require('../src/rng.cjs'), policy = require('../src/random-policy.cjs');
const N = +process.argv[3] || 6, V = process.argv[4] && process.argv[4] !== 'V0' ? require('../src/variants.cjs').get(process.argv[4]) : null, HV = loadGame(V), out = [];
const GROWS = ['min', 'std', 'side', 'trained'];
for (const id of S.ORDER) for (let n = 0; n < N; n++) {
  const c = S.condition(HV, id, GROWS[n % 4], { items: 'std' }), f = R.start(HV, Object.assign({}, S.ENC[id], { S: c })), pol = policy(rngOf(rngOf.hash('br' + id) + n), c.words), acts = [], states = []; let r = null;
  while (!r && f.b.turn <= 40) {
    const fin = HV.battle.get(f.b, 'fin'); if (fin.s.sleep || fin.s.ice) { r = R.round(f, { k: 'none' }); continue; }
    let a = n === 0 ? { k: 'breath' } : n === 1 ? (f.b.voice >= 1 && !f.b.eaten.ig ? { k: 'cast', sp: { who: { id: HV.battle.foes(f.b)[0].id }, fx: ['ig'] } } : { k: 'breath' }) : pol(HV, f.b, f.items);
    a = JSON.parse(JSON.stringify(a)); states.push(digest(f.b)); acts.push(a); r = R.round(f, a);
  }
  const f0 = HV.battle.get(f.b, 'fin'); if (!r && f0.s.sleep) { out.push({ id, n, grow: GROWS[n % 4], S: c, acts, states, end: '', res: 'stuck' }); continue; } // 全員が眠ったまま（本編の不具合。VERIFICATION.md）
  if (!r) { states.push(digest(f.b)); acts.push({ k: 'flee' }); r = 'flee'; }
  out.push({ id, n, grow: GROWS[n % 4], S: c, acts, states, end: r === 'flee' ? '' : digest(f.b), res: r });
}
{ // 名ざしの一戦： フィン自身に「グラン」と「ノン・グラン・グラン」を かけつづける（現行版では 最大の体力が 際限なく 積みあがる。VERIFICATION.md）
  const c = S.condition(HV, 'kage', 'min', { items: 'none' }), f = R.start(HV, Object.assign({}, S.ENC.kage, { S: c })), acts = [], states = []; let r = null;
  while (!r && acts.length < 8) { const fx = acts.length ? ['non', 'gran', 'gran'] : ['gran'], sp = { who: { id: 'fin' }, fx }, a = HV.battle.check(f.b, sp) ? { k: 'breath' } : { k: 'cast', sp }; states.push(digest(f.b)); acts.push(JSON.parse(JSON.stringify(a))); r = R.round(f, a); }
  if (!r) { states.push(digest(f.b)); acts.push({ k: 'flee' }); r = 'flee'; } const u = HV.battle.get(f.b, 'fin'); console.log('グランの積みあがり：最大の体力', HV.gear.hero(c).hp, '→', u.max);
  out.push({ id: 'kage', n: 'grow', grow: 'min', S: c, acts, states, end: r === 'flee' ? '' : digest(f.b), res: r });
}
fs.writeFileSync(process.argv[2], JSON.stringify(out)); console.log(out.length + '戦', out.reduce((a, c) => a + c.acts.length, 0) + '手');
