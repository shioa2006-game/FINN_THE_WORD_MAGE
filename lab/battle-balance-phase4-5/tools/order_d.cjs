/* 仕事の順番や 働き手の数を変えても、数字が 同じかを たしかめる： node tools/order_d.cjs [案=V9] [回数=40]
 * 一つの処理で「前から」「後ろから」計算した結果と、手わけした結果（働き手 3 と 8）を くらべる。 */
const { one, run } = require('../src/pool.cjs'), v = process.argv[2] || 'V9', n = +process.argv[3] || 40, jobs = [];
['axel1', 'axel3', 'axel4', 'libra', 'kage'].forEach(id => ['min', 'std'].forEach(g => ['VA', 'VB', 'P4-attack'].forEach(p => jobs.push({ v, id, g, p, n, more: 1, quick: 1 }))));
const S = r => JSON.stringify(r), rev = a => a.slice().reverse();
(async () => {
  const a = jobs.map(one).map(S), b = rev(rev(jobs).map(one)).map(S), c = (await run(jobs, { workers: 3 })).map(S), d = rev(await run(rev(jobs), { workers: 8 })).map(S);
  const bad = jobs.filter((j, i) => a[i] !== b[i] || a[i] !== c[i] || a[i] !== d[i]);
  console.log((bad.length ? '✗' : '✓') + ` 順番と 手わけを変えた 4とおり × ${jobs.length}条件、ちがい ${bad.length}件`, bad.map(j => [j.id, j.g, j.p].join('/')).join(' ')); process.exit(bad.length ? 1 : 0);
})();
