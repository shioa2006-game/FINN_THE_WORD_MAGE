/* Phase 4.5-E。node tools/balance45e.cjs [--write]
 * 研究室の手順・乱数を使用し、作業中の本編を測る。V5/V9 は保存済みの値を比較対象にする。
 * 通常は集計ファイルと照合するだけ。--write でこの工程の CSV だけを更新する。 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const lab = '../lab/battle-balance-phase4-5';
const { ORDER } = require(lab + '/src/stages.cjs');
const { run, game } = require(lab + '/src/pool.cjs');
const output = path.join(__dirname, '../docs/phase4-5/phase4-5e/BALANCE.csv');
const beginners = ['P4-attack', 'P4-curious', 'P4-careful'];
const fields = ['n', 'win', 'turns', 'minFin', 'guardN', 'healN', 'bigAct', 'bigStop', 'oneShot',
  'sudden', 'early', 'cap', 'calm'];
const key = r => [r.id, r.g, r.p].join('/');
function archive(name, tag) {
  const { cols, rows } = require(lab + '/data/d/' + name + '.json');
  const list = rows.map(row => Object.fromEntries(cols.map((c, i) => [c, row[i]])));
  return new Map(list.filter(r => r.tag === tag).map(r => [key(r), r]));
}
const old = archive('V5'), v9 = archive('V9'), half = archive('help', 1);

// 研究室の比較表17節の条件。初心者3種それぞれ200戦、丸める前の勝ち数を示す。
async function libra() {
  const jobs = [];
  for (const g of ['std', 'min']) for (const [v, help] of [['main', 0], ['V9', 1], ['main', 1]]) {
    for (const p of beginners) jobs.push({ id: 'libra', g, p, v, spec: { help }, n: 200, raw: 1, quick: 1 });
  }
  const rows = await run(jobs, { workers: 3 });
  for (let i = 0; i < rows.length; i += 3) {
    const { g, v, spec } = jobs[i];
    const wins = rows.slice(i, i + 3).map(list => {
      assert.equal(list.length, 200);
      assert(!list.some(r => r.res === 'cap'), 'リブラで巡数の上限に達しました');
      return list.filter(r => r.res === 'win').length;
    });
    console.log('リブラ', g, v, spec.help ? '救済あり' : '通常', wins, wins.reduce((a, b) => a + b), '勝 / 600戦');
  }
}

async function main() {
  assert(!process.env.FINN_ROOT, 'FINN_ROOT の指定を外してください');
  const HV = game('main');
  assert.equal(HV.battle.TUNE.help, .4, '本編の救済倍率を確認してください');
  await libra();
  const jobs = [];
  function add(id, g, p, tag = 'normal', spec = {}, n = 100) {
    jobs.push({ id, g, p, tag, spec, n, v: 'main', cap: 40, more: 1, quick: 1 });
  }
  for (const id of ORDER) {
    for (const g of ['std', 'min']) {
      for (const p of ['VA', 'VB']) add(id, g, p, 'normal', {}, 200);
      for (const p of beginners) {
        add(id, g, p);
        add(id, g, p, 'help', { help: 1 });
      }
    }
    // 丘のツノウサギは、解決に使うグランを先に覚えられる寄り道ありの育ちで試す。
    if (id !== 'drill' && !id.startsWith('axel')) add(id, id === 'usagi' ? 'side' : 'std', 'P7-known');
  }

  const rows = await run(jobs, { workers: Math.min(6, require('node:os').availableParallelism()) });
  const csv = [['id', 'g', 'p', 'tag', 'lv', 'hpMax', ...fields, 'v5Win', 'v5Turns', 'v9Win', 'v9Turns']];
  const diff = [];
  let checks = 0, fights = 0;
  for (const r of rows) {
    const normal = r.tag === 'normal', a = normal && old.get(key(r)), b = (normal ? v9 : half).get(key(r));
    assert(b || (!normal && ORDER.indexOf(r.id) < ORDER.indexOf('axel0')), key(r));
    if (normal) for (const f of fields) {
      ++checks;
      if (r[f] !== b[f]) diff.push([key(r), f, b[f], r[f]]);
    }
    if (r.p === 'P7-known') assert.equal(r.calm, 1, key(r));
    fights += r.n;
    csv.push([r.id, r.g, r.p, r.tag, r.lv, r.hpMax, ...fields.map(k => r[k]),
      a ? a.win : '', a ? a.turns : '', b?.win, b?.turns]);
  }
  console.log(`${rows.length}条件・${fights}戦、V9通常 ${checks}項目中の差 ${diff.length}件`);
  if (diff.length) console.table(diff.slice(0, 30));
  const data = csv.map(row => row.join(',')).join('\n') + '\n';
  if (process.argv.includes('--write')) {
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, data);
  } else {
    assert(fs.readFileSync(output, 'utf8').replace(/\r\n/g, '\n') === data, '集計との差があります');
  }
  if (diff.length) process.exitCode = 1;
}
main().catch(err => { console.error(err); process.exitCode = 1; });
