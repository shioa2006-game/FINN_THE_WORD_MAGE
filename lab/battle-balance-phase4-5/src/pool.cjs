/* たくさんの戦闘を 手わけして進める。仕事の一つ＝{ v:案, id:戦闘, g:進み具合, o:条件のさしかえ, p:方針, n:回数, seed, cap, log }
 * 種は「戦闘・方針・何回め」だけから決める。案や育ちかたを変えても 同じ種になるので、公平に くらべられる。 */
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), os = require('os'), path = require('path');
const { mean, pct, r1, r2, add } = require('./util.cjs');
const games = {};
const game = v => games[v] || (games[v] = require('./game.cjs').loadGame(v === 'V0' ? null : require('./variants.cjs').get(v)));

// 作戦の くらべ： watch … ずっと「手を出さない」／mix … 声が 三分の一を切るか だれかが半分を切ったら 手を出さない、ととのったら 共闘にもどす
const withStance = (pol, how) => Object.assign((f, rng, mem) => { const b = f.b, bad = b.voice < b.maxVoice / 3 || f.HV.battle.party(b).some(p => p.hp < p.max * .5); return Object.assign({}, pol(f, rng, mem), { stance: how === 'watch' || bad ? 'watch' : 'fight' }); }, { random: pol.random, label: pol.label, key: pol.key, seed: pol.seed });
function one(j) {
  const HV = game(j.v); if (j.vet || (j.p && /^V[AB]/.test(j.p))) require('./veteran.cjs').forget(HV);
  const S = require('./stages.cjs'), M = require('./meter.cjs'), P = require('./strategies.cjs'), rngOf = require('./rng.cjs'), pol0 = j.on ? P.onAlly('x', j.fx[0], j.on, j.po) : j.fx ? P.fixed('x', j.fx, j.po) : j.planner ? P.planner('x', j.planner) : j.vet ? require('./veteran.cjs').veteran('x', j.vet) : P.list[j.p], c = S.condition(HV, j.id, j.g, j.o), pol = j.stance ? withStance(pol0, j.stance) : pol0, spec = Object.assign({}, S.ENC[j.id], { S: c }, j.spec), n = pol.random ? j.n || 60 : 1, L = [];
  for (let i = 0; i < n; i++) L.push(M.play(HV, spec, pol, { rng: rngOf(rngOf.hash(j.id + '/' + (pol.seed || j.p || 'x')) + i * 7919 + (j.seed || 0)), cap: j.cap || 40, log: j.log, quick: j.quick }));
  return j.raw ? L : j.more ? require('./more.cjs').sum(j, c, L, sum(j, c, L)) : sum(j, c, L);
}
function sum(j, c, L) {
  const n = L.length, avg = f => mean(L.map(f)), W = L.filter(r => r.res === 'win'), keys = o => { const a = {}; L.forEach(r => Object.keys(o(r)).forEach(k => add(a, k, o(r)[k]))); Object.keys(a).forEach(k => (a[k] = r1(a[k] / n))); return a; };
  const dm = keys(r => r.dmg), T = Object.values(dm).reduce((a, b) => a + b, 0) || 1, fin = dm.fin + dm.env + dm.burn + dm.ally + dm.self;
  return { v: j.v, id: j.id, g: j.g, p: j.p, tag: j.tag, lv: c.lv, n, win: r2(W.length / n), lose: r2(L.filter(r => r.res === 'lose').length / n), cap: r2(L.filter(r => r.res === 'cap').length / n), turns: r1(avg(r => r.turns)), turnsWin: W.length ? r1(mean(W.map(r => r.turns))) : null, t10: pct(L.map(r => r.turns), .1), t90: pct(L.map(r => r.turns), .9), calm: r2(L.filter(r => r.res === 'win' && r.calm === r.foes || r.fed).length / n), endFin: r2(avg(r => r.end.fin / r.max.fin)), minFin: r2(avg(r => r.min.fin / r.max.fin)), minFin10: r2(pct(L.map(r => r.min.fin / r.max.fin), .1)), endParty: r2(avg(r => Object.keys(r.end).reduce((a, k) => a + r.end[k], 0) / Object.keys(r.end).reduce((a, k) => a + r.max[k], 0))), down: r2(avg(r => r.down)), maxHit: r1(avg(r => r.maxHit)), maxHitR: r2(avg(r => r.maxHit / r.max.fin)), voice: r2(avg(r => r.voice / r.maxVoice)), breath: r1(avg(r => r.breath)), items: r1(avg(r => Object.values(r.items).reduce((a, b) => a + b, 0))), dmg: dm, share: { fin: r2(fin / T), lotta: r2(dm.lotta / T), nils: r2(dm.nils / T) }, assist: r1(avg(r => r.assist)), prevented: r1(avg(r => r.prevented)), guardCut: r1(avg(r => r.guardCut)), braceCut: r1(avg(r => r.braceCut)), taken: r1(avg(r => r.taken)), heal: keys(r => r.heal), foeAct: r1(avg(r => r.foeAct)), foeStop: r1(avg(r => Object.values(r.foeStop).reduce((a, b) => a + b, 0))), stopBy: keys(r => r.foeStop), big: r1(avg(r => r.big)), bigHit: r1(avg(r => r.bigHit)), kinds: r1(avg(r => r.kinds)), words: r1(avg(r => r.words)), combo: r1(avg(r => r.combo)), streak: r1(avg(r => r.streak)), casts: r1(avg(r => r.casts)), hpMax: L[0].max.fin };
}
async function run(jobs, o) {
  o = o || {}; const N = Math.max(1, Math.min(o.workers || Math.max(2, os.cpus().length - 4), jobs.length)), out = new Array(jobs.length); let next = 0, step = Math.max(1, Math.min(24, Math.floor(jobs.length / N / 8)));
  await Promise.all(Array.from({ length: N }, () => new Promise((ok, ng) => { const w = new Worker(__filename, { workerData: { finnPool: 1 } }), give = () => { if (next >= jobs.length) { w.terminate(); ok(); return; } const a = next; next = Math.min(jobs.length, next + step); w.postMessage({ a, jobs: jobs.slice(a, next) }); }; w.on('message', m => { if (m.error) { w.terminate(); ng(new Error(m.error)); return; } m.res.forEach((r, i) => { out[m.a + i] = r; }); give(); }); w.on('error', ng); give(); })));
  return out;
}
if (!isMainThread && workerData && workerData.finnPool) parentPort.on('message', m => { try { parentPort.postMessage({ a: m.a, res: m.jobs.map(one) }); } catch (e) { parentPort.postMessage({ error: e.stack }); } });
module.exports = { run, one, sum, game };
