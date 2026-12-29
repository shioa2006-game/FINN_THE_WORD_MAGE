/* 案ごとの ひとめ表： node tools/table.cjs V0,V1 std P1,P2-ig,… [n] … 勝率・巡・最低HP */
const { run } = require('../src/pool.cjs'), S = require('../src/stages.cjs'), P = require('../src/strategies.cjs').list;
const V = (process.argv[2] || 'V0').split(/,(?![^{]*\})/), G = (process.argv[3] || 'std').split(','), K = process.argv[4] && process.argv[4] !== '-' ? process.argv[4].split(',') : ['P1', 'P2-ig', 'P2-tor', 'P3-aktor', 'P3-freeze', 'P3-slam', 'P4-attack', 'P4-curious', 'P4-careful', 'P5', 'P6', 'P7-learn', 'P8-steady'], n = +process.argv[5] || 40, ids = process.argv[6] ? process.argv[6].split(',') : S.ORDER.filter(i => !['axel1', 'axel3', 'kaeru', 'usagi'].includes(i));
(async () => {
  const jobs = []; V.forEach(v => G.forEach(g => ids.forEach(id => K.forEach(p => jobs.push({ v, id, g, p, n, quick: 1 }))))); const t0 = Date.now(), R = await run(jobs); let i = 0;
  V.forEach(v => G.forEach(g => { console.log(`\n■ ${v} ${g}   勝率%・平均巡・最低HP%（100%勝ちは 勝率を省く）`); console.log(''.padEnd(9) + K.map(k => k.padEnd(11)).join('')); ids.forEach(id => { const row = K.map(() => R[i++]); console.log((id + ' ' + row[0].lv).padEnd(9) + row.map(r => ((r.win === 1 ? '' : Math.round(r.win * 100) + '%') + ' ' + Math.round(r.turns) + 'T ' + Math.round(r.minFin * 100)).trim().padEnd(11)).join('')); }); }));
  console.log(((Date.now() - t0) / 1000).toFixed(1) + '秒');
})();
