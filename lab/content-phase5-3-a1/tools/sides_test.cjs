/* 寄り道・収集が 取り逃しなく そろうか。章末のあと（xx）から はじめて ぜんぶ おわることを 確かめる。node tools/sides_test.cjs */
'use strict';
const { C, HV, BASE1 } = require('./walk.cjs'), { walk } = require('./walk_test.cjs'), assert = require('node:assert/strict'), all = a => Array.isArray(a) ? a : [a], t = id => ({ talk: id }), on = (id, fx, to, letter) => ({ who: { id }, fx, to, letter }), nm = (n, fx, to, letter) => ({ who: { name: n }, fx, to, letter });
const v0 = { w1: 0, w4: 0, o1: 0, o2: 0, o3: 0, q1: 0, q2: 0, j1: 0, j2: 0, j5: 0, j6: 0, y1: 0, y1b: 0, j3: 0 };
const five = { ...BASE1, words: C.MUST.concat('gran', 'som', 'tera', 'lumi', 'vita') };
const PLAN = {
  crown: [{ go: 'hall' }, { clue: 'lostcrown' }, t('odile'), { go: 'tw2' }, on('vialseven', 'vel', { name: 'odile' }), { go: 'hall' }, t('odile')],
  memo: [{ go: 'court' }, { memo: 1 }, { go: 'lounge' }, { memo: 2 }, { go: 'library' }, { memo: 3 }, { go: 'hall' }, { memo: 4 }, { go: 'class' }, { memo: 5 }, { go: 'court' }, t('axel')],
  kittens: [{ go: 'town' }, t('borg'), nm('kitten1', 'ruf'), nm('kitten2', 'ruf'), nm('kittenX', 'ruf'), t('borg'), nm('kitten3', 'ruf')],
  hide: [{ go: 'court' }, t('hidekids'), nm('hidekids', 'ig'), on('hk7', 'non nil')],
  libra: [{ go: 'library' }, t('libra'), on('bowl', 'mira', { id: 'pale1' }, 'ak'), on('rl1', 'mira', { id: 'pale2' }, 'lumi'), on('nils', 'mira', { id: 'pale3' }, 'nil')],
  reel: [{ go: 'hill' }, t('petter'), { who: { bag: 'lostreel' }, fx: 'vel', to: { name: 'petterbro' } }, { wait: 1 }, t('petter')],
  korobi: [{ go: 'hill' }, t('inga'), on('korobi', 'vel', { name: 'pupilA' })],
  snow: [{ go: 'town' }, t('lamper'), { snow: 1 }]
};
function sides(save, order) {
  const W = walk({ ...v0, save }), w = W.w, done = [];
  const run = acts => acts.forEach(a => { if (a.snow) { W.set('snowbest', 1); W.sides({ kind: 'snow', R: [], words: [], who: null, to: null }); return; } W.act(a); });
  for (const k of order || Object.keys(PLAN)) { const s = C.sides[k]; let acts = PLAN[k]; for (let g = 0; g < 6 && !w.F('q_' + k); g++) { W.go(s.at); if (s.auto) W.auto(); else W.act(t(s.who)); } assert(w.F('q_' + k), '寄り道が はじまらない ' + k); run(k === 'crown' && w.F('v_seven') ? acts.filter(a => !(a.who && a.who.id)) : acts.filter(a => !(a.talk === s.who && !['crown', 'memo', 'reel'].includes(k) && k !== 'kittens'))); assert(w.F('q_' + k + '2'), '寄り道が おわらない ' + k + ' ' + (W.last ? W.last.R.map(r => r.e.id + ':' + r.ev).join(' ') : '')); done.push(k); }
  return W;
}
const W = sides(five), w = W.w; console.log('章末のあとから、寄り道 八つ：', Object.keys(C.sides).filter(k => w.F('q_' + k + '2')).length);
// 順ばんを さかさまにしても
const W2 = sides({ ...BASE1 }, Object.keys(PLAN).reverse()); console.log('必須の語だけ・さかさまの順でも：', Object.keys(C.sides).filter(k => W2.w.F('q_' + k + '2')).length);
// 落としもの、名札
for (const [who, lost] of [['borg', 'lostglove'], ['uncle', 'losthammer'], ['morten', 'lostflute'], ['hegel', 'lostlens']]) { W.go(C.where(w, who)[0]); W.act({ clue: lost }); for (let i = 0; i < 5 && !w.F('back_' + lost); i++) W.act(t(who)); assert(w.F('back_' + lost), '返せない ' + lost); }
for (const id of C.TAGS) if (!w.has(id)) { const x = C.tags[id]; if (!x.at || x.earned && id !== 'brun') continue; const p = C.where(w, id); assert(p.length, '会えない人 ' + id); W.go(p[0]); if (id === 'brun') { W.act({ fight: 'ko', id: 'brun2' }); if (!w.has('brun')) W.play(C.fights.brun2.win || '', 'fight'); continue; } for (let i = 0; i < 7 && !w.has(id); i++) W.act(t(id)); }
const miss = C.TAGS.filter(k => !w.has(k)); console.log('名札', C.TAGS.filter(w.has).length, '/', C.TAGS.length, miss.length ? '足りない ' + miss.join(' ') : ''); console.log('落としもの', C.lostCount(w), '/ 7（スプーンは 物語で あずかる：', !!w.F('spoon_kept'), '）');
W.go('lounge'); W.act({ seen: 'marenletter', read: 'marenletter' }); W.go('court'); W.act({ seen: 'noticeboard', read: 'noticeboard' }); assert(Object.keys(C.charms).every(k => w.F('charm_' + k)), 'まじないが そろわない');
// うつりもの、雪かき
for (const k in C.mirages) { const m = C.mirages[k]; W.go(m.at); W.act(on(k, 'non mira')); assert(w.F(m.flag || k), 'うつりもの ' + k); }
for (let i = 1; i <= 5; i++) { W.go(C.heaps['heap' + i]); W.act(on('heap' + i, 'ig')); assert(w.F('dug' + i), '雪かき ' + i); } console.log('うつりもの', Object.keys(C.mirages).length, ' 雪かき 5  コイン', W.S.coin, ' 装備', W.S.bag.join(' '), ' まじない', Object.keys(C.charms).filter(k => w.F('charm_' + k)).join(' '));
// 任意の 戦い
for (const id of ['usagi3', 'korobi', 'axel2', 'brun2', 'nushi', 'fubuki', 'three']) if (!w.F('f_' + id)) { W.go(C.fights[id].at); const q = C.starts[id]; assert(q.at === C.fights[id].at && C.when(w, q.if), 'はじめられない ' + id); assert(w.ents.some(e => e.id === q.who || e.kind === q.who || e.d.kind === q.who), '相手が いない ' + id); W.act({ fight: 'ko', id }); } console.log('Lv', C.level.of(W.S.exp).lv ?? C.level.of(W.S.exp), '経験', W.S.exp, ' 装備', W.S.bag.filter(k => C.gear[k]).join(' '), `${W.S.bag.filter(k => C.gear[k]).length}/${Object.keys(C.gear).length}`);
// 影の忘れもの（第一章で のこした分）
W.go('tw1'); for (const k of C.SHADES) { const e = w.g(k); assert(e, '影が ない ' + k); W.act(on(k, 'non nil')); W.set('shade_' + k); W.dress(); } assert(C.shadeDone(w)); console.log('影の忘れもの：第一章で 一つも あらわしていなくても そろう');
assert.equal(miss.length, 0); assert.equal(C.lostCount(w), 7);
// 第一章で 取りのこした装備。獅子と インガに 話せば、一度だけ もらえる。すでに持っていれば、二つ目は 出ない
for (const [save, name] of [[{ ...BASE1 }, 'やりのこし'], [{ ...BASE1, bag: [...BASE1.bag, 'tategami', 'muffler'], side: { lion: 2, windmill: 2 } }, 'もらいずみ']]) { const Z = sides(save), z = Z.w; for (const [pl, who] of [['court', 'lion'], ['hill', 'inga']]) { Z.go(pl); for (let i = 0; i < 8; i++) Z.act(t(who)); } const n = k => Z.S.bag.filter(q => q === k).length, gave = Z.log.filter(l => /@give (tategami|muffler)/.test(l)).length; assert(n('tategami') === 1 && n('muffler') === 1 && gave === (name === 'やりのこし' ? 2 : 0), `${name} ${n('tategami')} ${n('muffler')} ${gave}`); }
console.log('第一章で取りのこした装備：一度だけ もらえる');
