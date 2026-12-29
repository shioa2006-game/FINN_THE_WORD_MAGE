/* 言葉ごとの はたらき： node tools/words.cjs [案,案=V0,V4] [育ち=std] … 同じ呪文を 相手一体に くり返したとき、
 * 「息をつくだけ」と くらべて、六戦（森の入口〜リブラ・カゲヒョウ）の 勝ち数・合計の巡・最低HPの平均が どう変わるか（data/words.json） */
const { run } = require('../src/pool.cjs'), S = require('../src/stages.cjs'), HV = require('../src/game.cjs').loadGame(), fs = require('fs'), path = require('path');
const VS = (process.argv[2] || 'V0,V4').split(','), g = process.argv[3] || 'std', IDS = ['dake', 'hino', 'shika', 'yoroi', 'libra', 'kage'], W = S.ALL15.filter(w => w !== 'non' && w !== 'vel');
const FX = [null, ...W.map(w => [w]), ...W.map(w => ['non', w]), ...['ig ig', 'ak tor', 'ak non ig', 'ruf non ruf', 'som som', 'lumi lumi', 'non sana tor', 'ak non ig non sana', 'non tera ig', 'sil ig'].map(s => s.split(' '))];
(async () => {
  const J = []; VS.forEach(v => FX.forEach(fx => IDS.forEach(id => J.push(Object.assign({ v, id, g, o: { words: S.ALL15, items: 'none' }, quick: 1, cap: 40 }, fx ? { fx: [fx] } : { p: 'P1' }))))); const R = await run(J); let i = 0; const out = {};
  VS.forEach(v => { out[v] = FX.map(fx => { const r = IDS.map(() => R[i++]), w = r.filter(q => q.win); return { fx: fx ? HV.lang.kana(fx) : '（息をつくだけ）', win: w.length, turns: r.reduce((a, q) => a + q.turns, 0), min: Math.round(r.reduce((a, q) => a + q.minFin, 0) / r.length * 100), lost: IDS.filter((_, k) => !r[k].win) }; }); });
  out[VS[0]].forEach((q, k) => console.log(q.fx.padEnd(12, '　'), VS.map(v => { const z = out[v][k]; return `${v} ${z.win}勝 計${String(z.turns).padStart(3)}巡 最低HP${String(z.min).padStart(3)}% ×${z.lost.join(',')}`; }).join('　｜　')));
  fs.writeFileSync(path.join(__dirname, '../data/words.json'), JSON.stringify({ g, ids: IDS, rows: out }) + '\n');
})();
