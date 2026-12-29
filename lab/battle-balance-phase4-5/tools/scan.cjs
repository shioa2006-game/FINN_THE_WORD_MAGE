/* 万能の呪文さがし： node tools/scan.cjs [案=V0] [育ち=std] … 三語までの すべての並び（ノンも一語）を、
 * 「一体に その呪文だけを くり返す。声が 足りなければ 息をつく」で ぜんぶの主な戦闘に ぶつける。 */
const { run } = require('../src/pool.cjs'), S = require('../src/stages.cjs'), HV = require('../src/game.cjs').loadGame(), fs = require('fs'), path = require('path');
const v = process.argv[2] || 'V0', g = process.argv[3] || 'std', W = S.ALL15.filter(w => w !== 'non' && w !== 'vel'), u = W.map(w => [w]).concat(W.map(w => ['non', w])), L = [];
u.forEach(a => { L.push(a); u.forEach(b => { if (a.length + b.length <= 3) L.push(a.concat(b)); u.forEach(c => { if (a.length + b.length + c.length <= 3) L.push(a.concat(b, c)); }); }); });
const IDS = ['dake', 'hino', 'shika', 'yoroi', 'libra', 'axel2', 'kage'];
(async () => {
  const jobs = []; L.forEach(fx => IDS.forEach(id => jobs.push({ v, id, g, fx: [fx], o: { words: S.ALL15, items: 'none' }, quick: 1, cap: 24, tag: fx.join(' ') }))); const t0 = Date.now(), R = await run(jobs), by = {};
  R.forEach(r => { const q = by[r.tag] || (by[r.tag] = { fx: r.tag, win: 0, turns: 0, min: 1, ids: {} }); if (r.win) q.win++; q.turns += r.turns; q.min = Math.min(q.min, r.minFin); q.ids[r.id] = r.win ? r.turns : 0; });
  const A = Object.values(by).sort((p, q) => q.win - p.win || p.turns - q.turns), kana = s => HV.lang.kana(s.split(' '));
  const hist = Array(IDS.length + 1).fill(0); A.forEach(q => hist[q.win]++);
  console.log(`${v} ${g}：${A.length}通り × ${IDS.length}戦　${((Date.now() - t0) / 1000).toFixed(0)}秒　勝てる戦闘の数ごとの 呪文の数（0〜${IDS.length}）： ${hist.join(' ')}`);
  A.slice(0, 14).forEach(q => console.log(`  ${q.win}勝 計${q.turns}巡 最低HP${Math.round(q.min * 100)}%  ${kana(q.fx)}  ${IDS.map(i => i + (q.ids[i] || '×')).join(' ')}`));
  fs.mkdirSync(path.join(__dirname, '../data/scan'), { recursive: true }); fs.writeFileSync(path.join(__dirname, `../data/scan/${v}_${g}.json`), JSON.stringify({ v, g, ids: IDS, total: A.length, hist, top: A.slice(0, 40).map(q => ({ fx: q.fx, kana: kana(q.fx), win: q.win, turns: q.turns, min: q.min, ids: q.ids })) }) + '\n');
})();
