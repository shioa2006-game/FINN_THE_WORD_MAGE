/* 案ごとの 相手の力（通常・大技）を、戦闘の実物から 読む： node tools/power_d.cjs [案…]   … 資料の表に使う（JSON を 返す関数も 出す） */
const G = require('../src/game.cjs'), V = require('../src/variants.cjs'), S = require('../src/stages.cjs');
function power(v) {
  const HV = G.loadGame(V.get(v)), B = HV.battle, out = {}; for (const id of ['dake', 'hino', 'shika', 'yoroi', 'libra', 'axel1', 'axel2', 'axel3', 'axel4', 'kage']) {
    const q = S.ENC[id], c = S.condition(HV, id, 'std'), one = p2 => { const b = B.create({ hero: HV.gear.hero(c), lotta: q.solo ? null : HV.gear.lotta(c.lv), nils: q.solo ? null : HV.gear.nils(c.lv), foes: q.foes, env: [], palKnown: 1, scale: q.scale, opt: {}, tags: {} }), L = {}; B.foes(b).forEach(u => { const k = u.kind, hit = new Set(), big = new Set(); for (let t = 1; t <= 12; t++) { b.turn = t; if (u.m) { if (p2) u.m.phase2 = 1; u.m.n = t; } u.s.hid = u.s.hid; const it = u.d.plan ? u.d.plan(u, b) : null; if (!it || !it.n) continue; (it.big || it.k === 'breath' ? big : hit).add(it.k === 'breath' ? '全' + Math.round(it.n) : Math.round(it.n)); } L[k] = { hp: u.max, hit: [...hit], big: [...big] }; }); return L; };
    out[id] = one(0); if (id === 'libra') out.libra2 = one(1); } return out;
}
module.exports = { power }; if (require.main === module) for (const v of process.argv.slice(2).length ? process.argv.slice(2) : ['V5', 'V9']) { const P = power(v); console.log('## ' + v); Object.keys(P).forEach(id => console.log(id, JSON.stringify(P[id]))); }
