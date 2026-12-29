/* 土台が 中立か： node tools/neutral.cjs … 土台を当てても 値が現行のままなら、現行版と一手ずつ同じになること */
const { loadGame } = require('../src/game.cjs'), R = require('../src/round.cjs'), S = require('../src/stages.cjs'), digest = require('../src/digest.cjs'), rngOf = require('../src/rng.cjs'), policy = require('../src/random-policy.cjs');
const A = loadGame(), B = loadGame(require('../src/variants.cjs').get('base')); let n = 0, t = 0, bad = 0; const clean = s => s.replace(/awake:0,?|steady:0,?/g, '');
for (const id of S.ORDER) for (let i = 0; i < 150; i++) {
  const g = Object.keys(S.GROW)[i % 5], c = S.condition(A, id, g, { items: 'std', words: i % 2 ? S.ALL15 : undefined }), f = R.start(A, Object.assign({}, S.ENC[id], { S: c })), h = R.start(B, Object.assign({}, S.ENC[id], { S: c })), pol = policy(rngOf(rngOf.hash(id) + i), c.words); let r = null; n++;
  while (!r && f.b.turn < 40) { const fin = A.battle.get(f.b, 'fin'), a = fin.s.sleep || fin.s.ice ? { k: 'none' } : pol(A, f.b, f.items), a2 = JSON.parse(JSON.stringify(a)); r = R.round(f, a); const q = R.round(h, a2); t++; if (q !== r || digest(f.b) !== clean(digest(h.b))) { bad++; if (bad < 4) console.log('✗', id, i, '\n', digest(f.b), '\n', digest(h.b)); break; } }
}
console.log(`${bad ? '✗' : '✓'} 土台は中立：${n}戦・${t}巡、ちがい ${bad}件`); process.exit(bad ? 1 : 0);
