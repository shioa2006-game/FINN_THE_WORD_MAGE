/* Phase 4.5-D で 見たいことを たした まとめ。負けかたの分け方は phase4-5d/VERIFICATION.md にも書いた。
 *   一撃 … 体力が 最大の九割いじょうから、その巡の うちに たおれた
 *   急落 … 六割いじょうから、その巡の うちに たおれた（一撃を ふくむ）
 *   大技 … たおれた巡に フィンが うけた痛みの 半分いじょうが 大技だった
 *   開幕 … 二巡めまでに たおれた */
const { mean, pct, r1, r2 } = require('./util.cjs');
function sum(j, c, L, base) {
  const avg = f => mean(L.map(f)), lost = L.filter(r => r.res === 'lose'), n = L.length, low = r => Math.min(...Object.keys(r.min).map(k => r.min[k] / r.max[k]));
  const last = lost.map(r => { const h0 = r.roundHp[r.roundHp.length - 1] / r.max.fin, H = r.finHits.filter(h => h[0] === r.turns), big = H.filter(h => h[2]).reduce((a, h) => a + h[1], 0), all = H.reduce((a, h) => a + h[1], 0); return { h0, big: all && big >= all / 2, t: r.turns }; }), rate = f => (n ? r2(last.filter(f).length / n) : 0);
  const cut = r => r.guardCut + r.heal.nils, own = r => r.taken + r.guardCut;
  return Object.assign(base, {
    minAny: r2(avg(low)), minLotta: L[0].min.lotta === undefined ? null : r2(avg(r => r.min.lotta / r.max.lotta)), minNils: L[0].min.nils === undefined ? null : r2(avg(r => r.min.nils / r.max.nils)), min10: r2(pct(L.map(r => r.min.fin / r.max.fin), .1)),
    bigAct: r1(avg(r => r.bigAct)), bigStop: r1(avg(r => r.bigStop)), bigLand: r1(avg(r => r.bigLand)), normAct: r1(avg(r => r.normAct)), charge: r1(avg(r => r.charge + r.chargeStop)),
    guardN: r1(avg(r => r.guardN)), guardHit: r1(avg(r => r.guardHit)), healN: r1(avg(r => r.healN)), healNils: r1(avg(r => r.heal.nils)), nilsPart: r2(avg(r => (own(r) ? Math.min(1, cut(r) / own(r)) : 0))),
    maxOne: r2(pct(L.map(r => Math.max(0, ...r.finHits.map(h => h[1])) / r.max.fin), 1)), itemUse: r2(L.filter(r => Object.values(r.items).some(v => v)).length / n),
    oneShot: rate(q => q.h0 >= .9), sudden: rate(q => q.h0 >= .6), byBig: rate(q => q.big), early: rate(q => q.t <= 2), lossTurn: lost.length ? r1(mean(last.map(q => q.t))) : null, long: r2(L.filter(r => r.turns >= 20).length / n),
  });
}
module.exports = { sum, COLS: ['minAny', 'minLotta', 'minNils', 'min10', 'bigAct', 'bigStop', 'bigLand', 'normAct', 'charge', 'guardN', 'guardHit', 'healN', 'healNils', 'nilsPart', 'maxOne', 'itemUse', 'oneShot', 'sudden', 'byBig', 'early', 'lossTurn', 'long'] };
