/* 進行の判定の検査。その場面で、決めたことが おきた時だけ 進むか。  node tools/gate_test.cjs [-v]
 * 一　冬至の夜（j2）  二　名ざしの授業（w3）  三　先に おきたことで 後の段が 終わらない  四　どれに どの一語を かけると 終わるかの 表  五　始めと 終わりの台詞が かならず 流れる */
'use strict';
const { make, C, HV, BASE1 } = require('./walk.cjs'), { walk } = require('./walk_test.cjs'), assert = require('node:assert/strict'), V = process.argv.includes('-v'), P = C.parts();
const ALL = C.MUST.concat('gran', 'som', 'tera', 'lumi', 'vita'), WORDS = ALL.filter(k => k !== 'non').flatMap(w => [w, 'non ' + w]), five = { ...BASE1, words: ALL };
// その段の はじまりの会話を 聞きおえた ところ
const at = (id, o = {}) => { const M = make(five), p = C.part(id), i = C.order(id), S = M.S, past = k => i > C.order(k) ? 1 : 0; S.step = id; S.phase = C.scenes.find(s => s.id === p.scene).ph; S.place = o.place || p.at || C.scenes.find(s => s.id === p.scene).at; Object.assign(S.f, { ['in_' + id]: 1, inkMira: past('o4'), took: past('o2b'), lake: past('y1'), village_lit: past('q2d') }, o.f); S.words = ALL.concat(past('q2b') ? 'mira' : []); S.tags = o.tags || ['fin', 'lotta', 'nils', 'pupilB', 'odile', 'lamper', 'johanna', 'room']; M.dress(); return M; };
const far = (place, fx) => ({ who: { place }, fx }), nm = (name, fx) => ({ who: { name }, fx }), on = (id, fx, to, letter) => ({ who: { id }, fx, to, letter }), sel = (s, fx) => ({ who: { sel: s }, fx });
const ends = (id, acts, o) => { const M = at(id, o); acts.forEach(a => { if (M.w.step === id) M.act(a); }); return M.w.step !== id; };

// ---- 一　冬至の夜。町の街灯が ともった時だけ ----
{
  const { w } = at('j2');
  const c = C.cast(HV, w, far('town','ig'));
  assert.equal(C.marks(w,c).filter(m => m.set === 'far_town').length, 1, '遠よびと進行で二重に記録しない');
}
{
  const { w } = at('m1b', { place: 'hall', f: { q_kittens: 1 } });
  for (const id of ['kitten1','kitten2','kittenX','kitten3']) {
    const c = C.cast(HV,w,nm(id,'ruf'));
    assert(!C.marks(w,c).some(m => m.set.startsWith('kit')), '別の場所で子ネコは見つからない ' + id);
  }
}
const town = { ig: 1, lumi: 1, 'ig ruf': 1, 'ruf ig': 1, 'ig non ig': 1, 'ig nil': 0, 'nil ig': 0 }, ole = { ig: 1, lumi: 1, 'ig ruf': 1, 'ruf ig': 1, 'ig non ig': 1, tor: 1, 'non som': 1, 'ruf tor': 1, 'som tor': 1, 'tor som': 0, 'nil tor': 0, 'tor nil': 0 };
for (const fx of new Set([...WORDS, ...Object.keys(town), ...Object.keys(ole)])) for (const f of [{}, { far_town: 1 }]) { assert.equal(ends('j2', [far('town', fx)], { f }), !!town[fx], 'j2 町に ' + fx); assert.equal(ends('j2', [nm('lamper', fx)], { f }), !!ole[fx], 'j2 オーレに ' + fx); }
for (const [who, letter, ok] of [['fire5', 'ig', 1], ['nils', 'nil', 0], ['lotta', 'nil', 0]]) assert.equal(ends('j2', [on(who, 'mira', { place: 'town' }, letter)]), !!ok, `j2 町へ 写す ${who} ${letter}`);
assert(ends('j2', [on('fire5', 'lumi'), on('fire5', 'mira', { place: 'town' }, 'lumi')]), '光の字を 写す');
assert.equal(at('j2').act(on('nils', 'mira', { place: 'town' }, 'nil')).ok, undefined); { const M = at('j2'), p = C.part('j2'); for (const a of [far('town', 'nil'), far('town', 'ig nil'), on('nils', 'mira', { place: 'town' }, 'nil')]) assert.equal(p.near(M.w, C.cast(HV, M.w, a))[0], 'nils', 'ニルスが とめる'); assert.equal(p.near(M.w, C.cast(HV, M.w, nm('lamper', 'ak')))[0], 'lotta'); assert.equal(p.near(M.w, C.cast(HV, M.w, on('fire5', 'ruf'))), null); }
for (const pl of ['town', 'court']) for (const fx of WORDS) { const M = at('m1b', { place: pl }); M.act(nm('lamper', fx)); assert(!M.w.F('far_town'), `秋に ${pl} で オーレに ${fx}`); }
{ const M = at('m1b', { place: 'court' }); M.act(far('town', 'ig')); assert(M.w.F('far_town'), '前に 町を 呼べる'); const N = at('j2', { f: { far_town: M.w.F('far_town') } }); for (const a of [on('fire5', 'ruf'), nm('lamper', 'ak'), far('town', 'ak'), far('village', 'vel'), on('fin', 'ig')]) N.act(a); assert.equal(N.w.step, 'j2', '前に 呼んだだけで 進む'); N.act(far('town', 'ig')); assert.equal(N.w.step, 'j3'); }

// ---- 二　名ざしの授業。五つの箱が、一文で いちどに さわいだ時だけ ----
const near3 = acts => { const M = at('w3'); let c; acts.forEach(a => { c = M.act(a); }); assert.equal(M.w.step, 'w3', JSON.stringify(acts)); return C.part('w3').near(M.w, c); };
for (let n = 1; n <= 4; n++) { const up = [...Array(n)].map((_, i) => on('box' + (i + 1), 'ruf')); for (const fx of ['ak', 'ig', 'non ruf', 'ruf']) { const q = near3([...up, sel(['ruf'], fx)]); assert.equal(q[0], 'morten'); assert(q[2].includes(n === 1 ? '一つだけ' : ['', '', '二つ', '三つ', '四つ'][n]), q[2]); } }
assert(!ends('w3', [1, 2, 3, 4, 5].map(i => on('box' + i, 'ruf'))), '一つずつ 五回では 終わらない'); assert(ends('w3', [...[1, 2, 3, 4, 5].map(i => on('box' + i, 'ruf')), sel(['ruf'], 'ak')]), 'えらびかたは 問わない');
for (const fx of WORDS) assert(ends('w3', [sel(['sil'], fx)]), '「シルなもの」に ' + fx); assert(ends('w3', [on('box1', 'ruf'), on('box2', 'ruf'), sel(['sil'], 'ruf')]));
assert.equal(near3([on('box3', 'nil'), sel(['sil'], 'ig')])[0], 'lotta'); assert(ends('w3', [on('box3', 'nil'), sel(['sil'], 'ig'), on('box3', 'non nil'), sel(['sil'], 'ruf')]), 'かくしても 行きどまりに ならない'); assert.equal(near3([on('teacup', 'ruf')]), null);

// ---- 三　先に おきたこと ----
{ const M = at('x2', { f: { n_call_pupilB: 9 } }); M.act(nm('pupilB', 'ruf')); assert.equal(M.w.step, 'x2', '前に 呼んだ数は かぞえない'); M.act(nm('pupilB', 'ak')); assert.equal(M.w.step, 'xx'); }
for (const fx of WORDS) { const M = at('m1b', { place: 'court' }); M.act({ who: { map: 'compass' }, fx }); assert(!M.w.F('lake'), 'y1 より前に 湖 ' + fx); }
const before = {}, snap = M => { const l = M.ents.slice(), z = l.map(e => [{ ...e.s }, e.size, e.x, e.y, (e.lost || []).slice()]); return () => { M.w.ents.length = 0; l.forEach((e, i) => { [e.s, e.size, e.x, e.y, e.lost] = [{ ...z[i][0] }, z[i][1], z[i][2], z[i][3], z[i][4].slice()]; e.gone = 0; e.copies = null; e.calledAs = null; M.w.ents.push(e); }); }; }, table = {}, SEL = [['sil'], ['nil'], ['ig'], ['ak'], ['non', 'ig'], ['non', 'lumi']];
for (const p of P) {
  if (p.id === 'xx') continue; const M = at(p.id, { f: before }), idle = { kind: 'cast', who: { id: '-' }, R: [], words: [{ w: 'ruf' }], place: M.w.place }; assert(!p.test(M.w, idle) && !p.test(M.w, { kind: 'talk', who: '-', place: M.w.place, R: [], words: [] }) || p.id === 'w4b', `${p.id}：はじめから 終わっている（先に 立った印 ${Object.keys(before).join(' ')}）`);
  const back = snap(M), f0 = { ...M.S.f }, who = M.ents.map(e => ({ id: e.id })).concat(['fin', 'lotta', 'nils', 'pupilB', 'odile', 'lamper', 'johanna', 'room'].map(name => ({ name })), Object.keys(C.far).map(place => ({ place })), { map: 'compass' }, { gap: 6 }, SEL.map(s => ({ sel: s }))), row = {};
  for (const z of who) for (const fx of WORDS) { back(); const c = C.cast(HV, M.w, { who: z, fx }), m = C.marks(M.w, c); m.forEach(q => { M.S.f[q.set] = 1; if (/^(far_|lake|mirror|v_|call|own_)/.test(q.set)) before[q.set] = 1; }); if (p.id !== 'w4b' && p.test(M.w, c)) { const k = Object.entries(z)[0].join(':'); (row[k] = row[k] || []).push(fx); } M.S.f = { ...f0 }; Object.keys(M.S.f).forEach(k => { if (!(k in f0)) delete M.S.f[k]; }); }
  Object.keys(row).forEach(k => { row[k] = row[k].length === WORDS.length ? '*' : row[k].join(','); }); if (Object.keys(row).length) table[p.id] = row;
}
// ---- 四　一語で 終わる 組みあわせ。ここに ない物で 終わるように なったら、判定が ゆるんでいる ----
const homes = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => 'id:house' + i), mass = ['sel:non,ig', 'sel:non,lumi'], put = (ks, v) => Object.fromEntries(ks.map(k => [k, v])), melt = 'ruf,ig,non ak,non sana,gran', notNil = WORDS.filter(k => k !== 'nil').join(',');
const WANT = {
  w1: put(['id:snowdoor', 'sel:ak', ...mass], melt), w3: put(['sel:sil', ...mass], '*'), w3b: { 'name:johanna': '*' }, w4: { 'name:pupilB': notNil }, o2: { 'sel:nil': 'non nil' }, o3: put(['id:vialrow', ...mass], '*'),
  q2: put([...homes, ...mass], 'ig,lumi'), q2c: put([...homes, ...mass], 'lumi'), q2d: put(mass, 'lumi'), j2: { 'name:lamper': 'ig,tor,non som,lumi', 'place:town': 'ig,lumi' }, j5: { 'name:room': '*', 'gap:6': 'non nil' },
  y1: { 'map:compass': 'ruf,vel,non nil,non gran' }, y1b: put(['id:wintercart', ...mass], 'ruf'), y2: put(['id:taggedpot', 'sel:ig', 'sel:ak', 'sel:non,lumi'], '*'), y2b: put(['id:wallclock', ...mass], '*')
};
if (V) console.log(JSON.stringify(table, null, 1)); assert.deepEqual(table, WANT);
// 謎の 表に ある 別解は、どれも 通る（walk_test が 通しで たしかめる）。ここでは 一度に 九軒を ともしても 終わりの台詞が 流れることを 見る
for (const a of [on('everflame', 'mira', { sel: ['non', 'ig'] }, 'lumi'), sel(['non', 'ig'], 'lumi')]) { const M = at('q2c', { f: { village_lit: 0 } }); M.act(a); assert(M.w.F('village_lit') && C.order(M.w.step) > C.order('q2d'), '一度に ともした 村'); }
// ---- 五　始めと 終わりの台詞 ----
{ const v = {}; ['w1', 'w4', 'o1', 'o2', 'o3', 'q1', 'q2', 'j1', 'j2', 'j5', 'j6', 'y1', 'y1b', 'j3'].forEach(k => { v[k] = 0; }); const W = walk(v), miss = []; assert(!W.skipped, 'とばした段 ' + W.skipped); P.forEach(p => ['intro', 'outro'].forEach(k => { const t = p[k] && C.lines(typeof p[k] === 'function' ? p[k](W.w) : p[k]).filter(l => l[0] !== '@'); if (t && t.length && !t.some(l => W.log.includes(p.id + ' ' + l))) miss.push(p.id + '.' + k); })); assert.deepEqual(miss, [], '流れなかった 台詞'); assert(W.w.F('village_lit') && W.w.F('far_town')); }
console.log(`判定：冬至の夜・名ざしの授業・先取りなし。一語で 終わる 段 ${Object.keys(table).length}／${P.length}、表の とおり。始めと 終わりの台詞は ぜんぶ 流れる`);
