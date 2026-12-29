/* 負けなくなる抜け道さがし： node tools/scan_ally.cjs [案=V4] [育ち=std] [攻めるあいま=0（2なら 一巡おきに イグ）] … 三語までの すべての並びを、
 * フィン自身／なかま全員に かけつづけて（あいまは 息をつく）、強い相手三体に 40巡 もつかを見る。
 * 負けずに 40巡もった呪文を ならべる（data/scan/ally_案.json）。 */
const { run } = require('../src/pool.cjs'), S = require('../src/stages.cjs'), HV = require('../src/game.cjs').loadGame(), fs = require('fs'), path = require('path');
const v = process.argv[2] || 'V4', g = process.argv[3] || 'std', every = +process.argv[4] || 0, W = S.ALL15.filter(w => w !== 'non' && w !== 'vel'), u = W.map(w => [w]).concat(W.map(w => ['non', w])), L = [];
u.forEach(a => { L.push(a); u.forEach(b => { if (a.length + b.length <= 3) L.push(a.concat(b)); u.forEach(c => { if (a.length + b.length + c.length <= 3) L.push(a.concat(b, c)); }); }); });
const IDS = ['axel4', 'libra', 'kage'], ON = [['フィン', { id: 'fin' }], ['なかま全員', { sel: ['ami'] }]];
(async () => {
  const jobs = [], t0 = Date.now(); ON.forEach(([, on]) => L.forEach(fx => IDS.forEach(id => jobs.push({ v, id, g, fx: [fx], on, po: every ? { every, attack: 1 } : undefined, o: { words: S.ALL15, items: 'none' }, quick: 1, cap: 40 })))); const R = await run(jobs); let i = 0; const out = [];
  ON.forEach(([n]) => L.forEach(fx => { const r = IDS.map(() => R[i++]); out.push({ on: n, fx: HV.lang.kana(fx), res: r.map(q => q.win ? '勝' : q.cap ? '続' : '負').join(''), turns: r.map(q => q.turns), min: r.map(q => Math.round(q.minFin * 100)) }); }));
  const won = i => out.filter(q => q.res[i] === '勝').length, alive = out.filter(q => !q.res.includes('負')), k = q => q.min.reduce((a, b) => a + b, 0); alive.sort((a, b) => k(b) - k(a));
  console.log(`${v} ${g}${every ? ' 攻めるあいま' + every : ''}：${out.length}通り × ${IDS.length}戦、${((Date.now() - t0) / 1000).toFixed(0)}秒　三体すべてに 負けない ${alive.length}通り　カゲヒョウに 負けない ${out.filter(q => q.res[2] !== '負').length}通り　リブラ ${out.filter(q => q.res[1] !== '負').length}　アクセル4 ${out.filter(q => q.res[0] !== '負').length}　／勝てる：カゲ ${won(2)}・リブラ ${won(1)}・アクセル4 ${won(0)}`);
  alive.slice(0, +process.env.TOP || 12).forEach(q => console.log(' ', q.on, q.fx, q.res, q.turns.join('/') + '巡', '最低HP ' + q.min.join('/')));
  fs.writeFileSync(path.join(__dirname, `../data/scan/ally_${v.startsWith('{') ? JSON.parse(v).name : v}_${g}${every ? '_e' + every : ''}.json`), JSON.stringify({ v, g, ids: IDS, total: out.length, alive: alive.length, kage: out.filter(q => q.res[2] !== '負').length, libra: out.filter(q => q.res[1] !== '負').length, axel4: out.filter(q => q.res[0] !== '負').length, won: { axel4: won(0), libra: won(1), kage: won(2) }, top: alive.slice(0, 40) }) + '\n');
})();
