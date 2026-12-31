/* 26場面を 何通りもの解きかたで 通す。node tools/walk_test.cjs [-v] */
'use strict';
const { make, C, HV, BASE1 } = require('./walk.cjs'), assert = require('node:assert/strict'), V = process.argv.includes('-v');
const P = C.puzzles, T = id => ({ talk: id });
// 各進行の 手。謎は puzzles.js の ways から えらぶ（[k] は その番号）
const puz = (k, i) => P[k].ways[i % P[k].ways.length].do;
const ROUTE = {
  w1: v => puz('w1', v.w1), w2: () => [{ go: 'court' }, { fight: 'ko' }], w3: () => [{ go: 'class' }, 'box'], w3b: () => [{ who: { name: 'johanna' }, fx: 'ruf' }],
  w4: v => [{ go: 'lounge' }, ...puz('w4', v.w4)], w4b: v => v.tags === 1 ? [{ go: 'library' }, T('hegel'), { go: 'greenhouse' }, T('mogo')] : [{ go: 'court' }, T('pupilA'), T('pupilC')], w4c: () => [{ go: 'class' }, T('morten')], w5: () => [{ go: 'hall' }, { ask: 'w5', opt: 'tower' }], w5b: () => [{ go: 'court' }],
  o1: v => puz('o1', v.o1), o1b: (v, rest) => rest, o2: v => [{ go: 'tw1' }, ...puz('o2', v.o2)], o2b: () => [{ fight: 'ko' }], o2c: v => puz('o2c', 0), o3: v => [{ go: 'tw2' }, ...puz('o3', v.o3)], o3b: () => [{ fight: 'ko' }], o4: () => [{ go: 'tw3' }, { go: 'court' }],
  m1: () => [{ go: 'lounge' }, T('pupilB')], m1b: v => v.back === 1 ? [{ go: 'town' }, { clue: 'losthammer' }, T('uncle'), { clue: 'lostglove' }, T('borg')] : [{ go: 'hall' }, { clue: 'lostcrown' }, T('odile')], m2: v => [{ go: 'court' }, { fight: v.lose ? 'lose' : 'ko' }],
  q1: v => [{ go: 'tw3' }, ...puz('q1', v.q1)], q1b: () => [{ fight: 'ko' }], q2: v => [{ go: 'tw4' }, { who: { id: 'house1' }, fx: 'ig' }], q2b: () => [{ pick: 'mira' }], q2c: v => puz('q2', v.q2), q2d: (v, rest) => rest, q3: () => [{ fight: 'ko' }], q4: () => [{ go: 'landing' }, ...puz('q4', 0)],
  j1: () => [{ go: 'tw5' }, { seen: 'halfpaper', read: 'halfpaper' }], j1b: v => puz('j1', v.j1), j2: v => puz('j2', [0, 1, 4][v.j2 % 3]), j3: v => [{ go: 'town' }, ...(v.j3 ? [T('yorn'), T('maren')] : [T('maren'), T('yorn')])], j3b: () => [T('feastseat')], j4: v => [{ ask: 'j4', opt: ['lotta', 'nils', 'fin'][v.j3 % 3] }], j5: v => [{ go: 'tw5' }, ...puz('j5', v.j5)], j5b: () => [{ go: 'tw6' }, { seen: 'guestbook', read: 'guestbook' }],
  j6: () => [{ go: 'tw7' }, { fight: 'ko' }], j6b: v => puz('j6', v.j6), j7: () => [T('kagebito')], j7b: v => [{ seen: v.j3 ? 'greyletters' : 'lampwindow' }],
  y1: v => [{ go: 'town' }, ...puz('y1', v.y1 % 3)], y1b: v => [{ go: 'lake' }, ...puz('y1b', v.y1b)], y2: () => [{ go: 'home' }, { seen: 'taggedpot' }], y2b: () => [{ seen: 'wallclock' }], y2c: () => [{ show: ['lostspoon', 'yorn'] }], y2d: v => [T(v.j3 ? 'greta' : 'einar')],
  x1: () => [{ go: 'class' }, { go: 'lounge' }, { ask: 'bed', opt: 'sleep' }], x2: () => [{ go: 'class' }, { who: { name: 'pupilB' }, fx: 'ruf' }, { who: { name: 'pupilB' }, fx: 'ami' }], xx: () => [{ go: 'lounge' }]
};
function walk(v, side) {
  const W = make(v.save); W.trace = ['w1']; W.go('lounge'); let n = 0, rest = [];
  while (W.w.step !== 'xx') {
    const id = W.w.step; assert(n++ < 80, '進まない ' + id); assert(ROUTE[id], '手順がない ' + id); let acts = ROUTE[id](v, rest); rest = [];
    if (side && side[id]) side[id].forEach(a => { W.act(a); });
    if (W.w.step !== id) continue;
    for (const a of acts) {
      if (a === 'box') { const es = W.w.ents.filter(e => /^box\d$/.test(e.id)); W.act({ who: { id: 'box1' }, fx: 'ruf' }); W.act({ who: { id: 'box2' }, fx: 'ruf' }); W.act({ who: { sel: ['ruf'] }, fx: 'ak' }); assert.equal(W.w.step, id, '二箱で 解けた'); W.act({ who: { sel: ['sil'] }, fx: 'ruf' }); break; }
      if (a.go && W.w.place === a.go) { W.run({ kind: 'enter', place: a.go, R: [], words: [], who: {} }); if (W.w.step !== id) break; continue; }
      W.act(a); if (W.w.step !== id) { rest = acts.slice(acts.indexOf(a) + 1); break; }
    }
    assert(W.w.step !== id, `${id} が 解けない：${JSON.stringify(acts).slice(0, 200)} ／ 直前 ${W.last ? W.last.R.map(r => r.e.id + ':' + r.ev).join(' ') : ''}`);
  }
  W.go('lounge'); return W;
}
module.exports = { walk, ROUTE };
if (require.main === module) {
  const need = ['w1', 'w4', 'o1', 'o2', 'o3', 'q1', 'q2', 'j1', 'j2', 'j5', 'j6', 'y1', 'y1b']; const only = {}; const cap = k => k === 'j2' ? 3 : k === 'y1' ? 3 : P[k].ways.filter(w => w.must).length; const must = k => P[k].ways.map((w, i) => [w, i]).filter(([w]) => w.must).map(([, i]) => i);
  const runs = Math.max(...need.map(cap)); let W; const res = [];
  for (let i = 0; i < runs; i++) { const v = { tags: i % 2, back: i % 2, j3: i % 3, lose: i === 2 }; need.forEach(k => { v[k] = k === 'j2' || k === 'y1' ? i % 3 : must(k)[i % must(k).length]; }); W = walk(v); const extra = [...W.words].filter(k => !C.MUST.concat('mira', 'non').includes(k)); assert(!extra.length, '必須でない語を つかった ' + extra); res.push(W); }
  console.log(`必須十語＋ミラ＋必ずもらう名札だけで ${runs} 通り、26場面を 最後まで 通した（せりふと地の文 ${Math.min(...res.map(r => r.lines))}〜${Math.max(...res.map(r => r.lines))} 行）`);
  console.log('はじめの場面で もう できていた進行:', [...new Set(res.flatMap(r => r.early || []))].join(' ') || 'なし');
  const t = res.map(r => r.S.tags); console.log('必ずもらう名札:', t[0].filter(k => t.every(x => x.includes(k))).join(' '), `（${t[0].filter(k => t.every(x => x.includes(k))).length}）`); console.log('経験', res.map(r => r.S.exp).join(' '), ' コイン', res.map(r => r.S.coin).join(' '));
  console.log('Lv', C.level.of(res[0].S.exp).lv || JSON.stringify(C.level.of(res[0].S.exp)), ' 装備', res[0].S.bag.join(' '));
  // 任意の語をふくむ別解
  const five = { ...BASE1, words: C.MUST.concat('gran', 'som', 'tera', 'lumi', 'vita') }; let opt = 0; for (const k of need) P[k].ways.forEach((w, i) => { if (w.must || w.need || k === 'j2' || k === 'y1') return; const v = { save: five, j3: 0 }; need.forEach(q => { v[q] = 0; }); v[k] = i; if (k === 'q2') v.q2 = i; walk(v); opt++; }); console.log('任意の語の 別解も 通る:', opt);
  if (V) console.log(res[0].log.join('\n'));
}
