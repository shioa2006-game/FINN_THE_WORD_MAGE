/* 戦いの試算。第一章の つりあい検証（lab/battle-balance-phase4-5）の遊び手と、本編いまの規則（js/battle.js）を そのまま使う。
 * 本編も 研究室も 書きかえない。人の勝率では なく、設計（story/chapters/ch02/BATTLE.md）との ずれを 見るための ものさし。
 *   node tools/battle.cjs [回数] [相手…] [--json]
 *   大鏡は --glad で、写す番に やさしい言葉を 一語／二語ずつ 渡す遊び方も 測れる。
 * 名札・ミラ・部屋の名を使わない条件。十語／十五語とも、専用の解法は本編の検査で別に試す。 */
'use strict';
const lab = '../../battle-balance-phase4-5/src/', { loadGame } = require(lab + 'game.cjs'), M = require(lab + 'meter.cjs'), V = require(lab + 'veteran.cjs'), P = require(lab + 'strategies.cjs'), rngOf = require(lab + 'rng.cjs'), Rd = require(lab + 'round.cjs');
const { C } = require('./load.cjs');
const STAGE = { // 場面ごとの、物語だけ／収集あり の経験と装備。装備は 必ず手に入るもの／ふつうに買えるもの
  snowball: [500, 932], katappo: [545, 977], mogomogo: [615, 1047], tsurara: [699, 1131], karasu: [787, 1219], yubikiri: [887, 1319], kagami: [1047, 1479], korobi: [800, 1100], usagi3: [560, 790], axel2: [1850, 2300], brun2: [1850, 2300], nushi: [2300, 2700], fubuki: [2300, 2700], three: [2350, 2950]
};
const LATE = ['korobi', 'usagi3', 'axel2', 'brun2', 'nushi', 'fubuki', 'three'], ALL = Object.keys(STAGE);
const eq = (staff, robe, charm) => ({ staff, robe, charm });
const gearOf = (id, rich) => LATE.includes(id) && !['korobi', 'usagi3'].includes(id) ? (rich ? eq('kage', 'hofu', 'suzu') : eq('kage', 'hofu', 'ring')) : id === 'kagami' ? (rich ? eq('kage', 'hofu', 'suzu') : eq('kage', 'hofu', 'ring')) : id === 'yubikiri' ? eq('kage', rich ? 'koke' : 'seifuku', 'ring') : eq('inazuma', rich ? 'koke' : 'seifuku', 'ring');
const WORDS = ['ruf', 'ig', 'ak', 'non', 'sil', 'sana', 'ami', 'vel', 'tor', 'nil'];
function game() {
  const HV = loadGame({ main: 1 }); const D = C.beasts(HV); Object.assign(HV.beasts, D);
  Object.keys(C.things).forEach(k => { HV.things[k] = Object.assign({ kind: k }, C.things[k]); });
  Object.assign(HV.gear.EQ, C.gear); const base = HV.gear.EQ; HV.gear.hero = S => C.hero(S, base);
  const B = HV.battle;
  B.voiceCost = (b,sp)=>C.rules.cost(sp,b);
  B.cast = (b,sp)=>C.rules.run(HV,b,sp);
  return HV;
}
const HISTS = { strong: [['ig', 'ig'], ['tor'], ['ak', 'tor'], ['non', 'sana'], ['ig', 'vel'], ['ruf', 'non', 'ruf']], soft: [['sana'], ['ami'], ['lumi'], ['nil'], ['sil', 'ami'], ['sana', 'ami']] };
function fight(HV, id, o) {
  const f = C.fights[id], S = { exp: STAGE[id][o.rich ? 1 : 0], eq: gearOf(id, o.rich), words: o.rich ? WORDS.concat('som', 'lumi', 'gran', 'tera', 'vita') : WORDS, items: {}, ami: 1, ink: o.ink || o.rich ? { ig: 1, ak: 1, tor: 1, sana: 1, nil: 1 } : {} };
  const spec = { foes: f.foes, env: (f.env || []).filter(k => HV.things[k] && !HV.things[k].fixed).slice(0, 3), S, first: false, solo: f.solo, help: o.help };
  const pol = P.get ? P.get(o.p) : P[o.p] || V.list[o.p]; const policy = V.list[o.p] || (P.list || P)[o.p];
  const B = HV.battle, create = B.create; B.create = c => create(Object.assign(c, { opt: Object.assign(c.opt || {}, { winter:id, hist: HISTS[o.hist || 'strong'], seed: o.i }) }));
  // 部屋の名を 告げる：半分を切った次の巡に えらぶ
  const outcome = B.outcome; B.outcome = b => { if (o.name && b.canName) { b.ents.forEach(e => { if (e.d.pair === 'yubikiri') e.gone = e.gone || 'calm'; }); } if (id === 'kagami' && C.fights.kagami.after1(HV, b)) return 'win'; return outcome(b); };
  const act = (g, rng, mem) => { if (!g.seen || g.seen !== g.b.turn) { g.seen = g.b.turn; C.rules.turn(HV, g.b); } if (id === 'mogomogo' && g.b.turn % 2 === 0) { const e = B.foes(g.b)[0]; if (e) { B.strike(g.b, e, C.fights.mogomogo.helper.dmg(g.b), { w: 'tor' }); if (!B.foes(g.b).length) return { k: 'breath' }; } } const m = o.glad && B.foes(g.b)[0]; if (m && m.intent && m.intent.mirror === 'copy') { const fx = ['sana', 'ami', 'nil'].filter(k => !m.m.glad.includes(k)).slice(0, o.glad), sp = { who: { id: m.id }, fx }; if (!B.check(g.b, sp)) return { k: 'cast', sp }; } return policy(g, rng, mem); };
  Object.assign(act, policy, { words: S.words });
  try { return M.play(HV, spec, act, { rng: rngOf(rngOf.hash(id + '/' + o.p) + o.i * 7919), cap: 60, quick: 1 }); } finally { B.create = create; B.outcome = outcome; }
}
function table(ids, n, extra) {
  const rows = [], HV = game();
  for (const id of ids) for (const p of (extra.p || ['VA', 'VB'])) for (const rich of [0, 1]) for (const v of (extra.v || [{}])) {
    V.forget(HV); const L = []; for (let i = 0; i < n; i++) L.push(fight(HV, id, Object.assign({ p, rich, i, ink: LATE.includes(id) && id !== 'korobi' }, v)));
    const avg = g => L.reduce((a, r) => a + g(r), 0) / L.length;
    rows.push({ id, p, rich, v: Object.keys(v).map(k => k + ':' + v[k]).join(), win: Math.round(100 * avg(r => r.res === 'win')), low: Math.round(100 * avg(r => Math.max(0, r.min.fin) / r.max.fin)), turns: +avg(r => r.turns).toFixed(1), cap: L.filter(r => r.res === 'cap').length });
  }
  return rows;
}
module.exports = { game, fight, table, STAGE, ALL, LATE, gearOf };
// 相手ごとに 別の子プロセスで 同時に進める（一分ほどで 終わるように）
const show = r => [r.id.padEnd(9), r.p.padEnd(10), r.rich ? '十五語' : '十語　', r.v.padEnd(8), String(r.win).padStart(4) + '%', '〈' + r.low + '〉', r.turns + '巡', r.cap ? '上限' + r.cap : ''].join(' ');
async function main() {
  const a = process.argv.slice(2), n = +(a.find(q => /^\d+$/.test(q)) || 40), ids = a.filter(q => ALL.includes(q)), flags = a.filter(q => q.startsWith('--')), L = ids.length ? ids : ALL;
  const extra = a.includes('--new') ? { p: ['P4-attack', 'P4-curious', 'P4-careful'], v: [{}, { help: 1 }] } : a.includes('--name') ? { v: [{ name: 1 }] } : a.includes('--glad') ? { v: [{ glad: 1 }, { glad: 2 }] } : a.includes('--soft') ? { v: [{ hist: 'soft' }] } : {};
  let rows; if (a.includes('--one')) { console.log(JSON.stringify(table(L, n, extra))); return; }
  const cp = require('child_process'), cpu = Math.max(1, require('os').cpus().length - 2), out = {}, wait = L.slice();
  await Promise.all(Array.from({ length: Math.min(cpu, L.length) }, async () => { while (wait.length) { const id = wait.shift(); out[id] = await new Promise((ok, ng) => cp.execFile(process.execPath, [__filename, id, String(n), '--one', ...flags.filter(f => f !== '--json')], { maxBuffer: 1 << 24 }, (e, so, se) => e ? ng(new Error(id + ' ' + (se || e))) : ok(JSON.parse(so)))); } }));
  rows = L.flatMap(id => out[id]); if (a.includes('--json')) console.log(JSON.stringify(rows)); else rows.forEach(r => console.log(show(r)));
}
if (require.main === module) main().catch(e => { console.error(e); process.exitCode = 1; });
