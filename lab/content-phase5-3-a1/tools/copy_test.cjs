/* ミラの写しの検査。写した字だけが 消えて、もとからの性質と、あとから かけた言葉は のこるか。  node tools/copy_test.cjs
 * 写せる字 すべて × 相手 × 消しかた（ノン・ミラ、時間切れ、写しなおし）× 重なり（ほかの写し、あとからの言葉）を ぜんぶ ためす */
'use strict';
const { make, C, HV, BASE1 } = require('./walk.cjs'), assert = require('node:assert/strict'), L = HV.laws, clone = x => JSON.parse(JSON.stringify(x));
const LET = 'ruf ig ak ice gran som sil tera vel lumi ami tor nil'.split(' '), W = k => k === 'ice' ? 'ak' : k, SRC = Object.fromEntries(LET.map(k => [k, L.make({ name: 'もと', kind: 'x', tags: k === 'gran' ? '' : W(k), size: k === 'gran' ? 3 : 1 }, 'src')])); SRC.ice.s.ice = 1;
const TOK = HV.WORD_ORDER.filter(w => w !== 'non' && w !== 'mira').flatMap(w => [{ w, neg: false }, { w, neg: true }]), copy = (e, k, now, lasts) => C.copyTo(HV, SRC[k], e, W(k), now, lasts);
const look = e => { const s = {}; Object.keys(e.s).sort().forEach(k => { if (e.s[k]) s[k] = e.s[k]; }); return { s, size: e.size }; }, same = (a, b, m) => assert.deepEqual(look(a), look(b), m), dup = e => Object.assign({}, e, { s: { ...e.s }, lost: e.lost.slice(), copies: e.copies ? clone(e.copies) : null });
// ことばを 一つ かける。C.cast の 一語ぶんと おなじ道すじを とおす
const world = []; const w = { ents: world, step: 'q3', place: 'tw4', ph: 'night2', now: 0, F: () => 0, has: () => 1, knows: () => 1, n: () => 0, later: () => 1, g: id => world.find(e => e.id === id), s: () => ({}) };
const say = (e, tok) => { world.length = 0; world.push(e); return C.cast(HV, w, { who: { id: e.id }, fx: (tok.neg ? 'non ' : '') + tok.w }).R.map(r => r.ev)[0]; };
// 相手：性質の くみあわせ × 種類。じっさいに 場所に ある物も ぜんぶ
const T = []; const add = (name, d, st = {}) => { const e = L.make(Object.assign({ kind: 'x', name }, d), 't'); Object.assign(e.s, st); T.push([name, e]); };
const ST = [{}, { wet: 1 }, { wet: 1, ice: 1 }, { ice: 1 }, { fire: 1 }, { cold: 1 }, { up: 1 }, { heavy: 1 }, { light: 1 }, { dim: 1 }, { shock: 1 }, { soft: 1 }, { plant: 1 }, { stone: 1 }, { hurt: 1 }, { hid: 1 }, { sleep: 1 }, { fire: 2, light: 2 }, { wet: 1, plant: 1, flower: 1 }];
[['もの', {}], ['人', { person: 1, tags: 'vita' }], ['小さい物', { size: 0 }], ['大きい物', { size: 3 }], ['うごかない物', { fixed: 1, noSize: 1 }], ['ふわふわ', { fluff: 1 }], ['水うつわ', { water: 1, tags: 'ak' }], ['ふくろ', { bag: 1 }], ['車', { wheel: 1 }], ['とぶ生きもの', { flyer: 1, tags: 'vita' }]].forEach(([n, d]) => ST.forEach(s => add(n + JSON.stringify(s), d, s)));
const M = make({ ...BASE1 }); const inPlace = []; Object.keys(C.places).forEach(p => { M.S.step = 'xx'; M.S.phase = 'after'; M.S.place = p; M.S.f.lake = M.S.f.took = 1; M.dress(); M.ents.forEach(e => inPlace.push([p + '/' + e.id, dup(e)])); });
let n = 0, landed = 0, pairs = 0, after = 0;
// 一　写す → 消す。反応しない相手なら、大きさも 状態も まったく もとどおり
for (const [name, e0] of T.concat(inPlace)) for (const k of LET) {
  if (e0.id === 'src') continue; const tag = `${name} に ${k}`, z = dup(e0), ev = copy(z, k, 10); n++; if (ev !== 'copy' || e0.d.want) { assert(!z.copies, tag + ' うつっていないのに 写しが ある ' + ev); continue; } landed++;
  assert(L.has(z, W(k)), tag + ' 字が ない'); assert(z.s.mira, tag + ' ミラの しるし'); if (k === 'ice') assert(z.s.ice, tag + ' 氷'); assert(C.copyTo(HV, SRC[k], z, W(k), 10) === 'renew', tag);
  const off = dup(z); assert.deepEqual(C.uncopy(HV, off), [W(k)]); assert(!off.copies && !off.s.mira, tag + ' しるしが のこる'); const met = z.copies[W(k)].by, a = look(off), b = look(e0);
  if (!met) assert.deepEqual(a, b, tag + ' もとに もどらない'); else { assert.equal(a.size, b.size, tag); Object.keys(a.s).forEach(f => assert(a.s[f] <= (b.s[f] || 0), `${tag} ${f} が のこる（${met}）`)); }
  // 時間切れは ノン・ミラと おなじ すがた。のこり時間は 写しなおすと のびる
  const t = dup(e0); copy(t, k, 0); assert.deepEqual(C.uncopy(HV, t, C.LASTS - .01), []); assert.equal(copy(t, k, 30), 'renew'); assert.deepEqual(C.uncopy(HV, t, C.LASTS), [], tag + ' のびない'); assert.deepEqual(C.uncopy(HV, t, 30 + C.LASTS), [W(k)]); same(t, off, tag + ' 時間切れ');
  // 消してから もう一度 写して、また 消す
  const r = dup(off); assert.equal(copy(r, k, 0), 'copy', tag + ' ふたたび'); C.uncopy(HV, r); same(r, off, tag + ' 二度目');
  // 写しの うえから、保存。写しは はいらず、舞台の すがたは かわらない
  const v = dup(z); let seen; C.withoutCopies(HV, [v], () => { seen = look(v); }); assert.deepEqual(seen, a, tag + ' 保存'); same(v, z, tag + ' 保存の あと'); assert(v.copies[W(k)]);
}
// 二　写しを 二つ 重ねる。どちらから 消えても、さいごは もとどおり。先に 消えた字が、のこる字を 道づれに しない
for (const [name, e0] of T) for (const k of LET) for (const q of LET) {
  if (W(k) === W(q)) continue; const z = dup(e0), tag = `${name} に ${k} と ${q}`; if (copy(z, k, 0) !== 'copy') continue; const both = copy(z, q, 20) === 'copy' && z.copies[W(k)] && z.copies[W(q)], met = !both || z.copies[W(k)].by || z.copies[W(q)].by, x = dup(z); pairs++;
  C.uncopy(HV, z, C.LASTS); if (both) { assert(!z.copies[W(k)] && L.has(z, W(q)), tag + ' のこる字'); } C.uncopy(HV, z); C.uncopy(HV, x); same(z, x, tag + ' 順ばん'); if (!met) same(z, e0, tag + ' もとに もどらない');
  assert.equal(z.size, e0.size, tag + ' 大きさ'); if (both) Object.keys(z.s).forEach(f => assert((z.s[f] || 0) <= (e0.s[f] || 0), `${tag} ${f} が のこる`));
}
// 三　写したあとで、ほかの言葉。言葉だけを かけた時と おなじ かわりかたを した所は、写しを 消しても のこる。はじめから あった性質も のこる
const left = {};
for (const [name, e0] of T) for (const k of LET) for (const tok of TOK) {
  const z = dup(e0), plain = dup(e0), tag = `${name} に ${k} → ${tok.neg ? 'ノン・' : ''}${tok.w}`; if (copy(z, k, 0) !== 'copy' || z.copies[W(k)].by) continue; after++; const ev = say(z, tok); say(plain, tok); const mid = dup(z); C.uncopy(HV, z); assert(!z.copies && !z.s.mira, tag);
  Object.keys(plain.s).forEach(f => { if (f === 'mira') return; const a = e0.s[f] || 0, b = plain.s[f] || 0; if ((mid.s[f] || 0) === b && (b !== a || a)) assert.equal(z.s[f] || 0, b, `${tag} ${f}：言葉の ぶんまで 消えた（${ev}）`); });
  if (tok.w === W(k) && !tok.neg) assert.equal(L.has(z, tok.w), L.has(plain, tok.w), tag + '：おなじ言葉');
  if (tok.w === W(k) && tok.neg) assert(k === 'gran' ? z.size <= e0.size : !z.s[L.TAG[W(k)]], tag + '：うらがえし');
  if (tok.w === 'gran') assert.equal(z.size, k === 'gran' && tok.neg ? e0.size : plain.size, tag + ' 大きさ'); else if (k === 'gran') assert.equal(z.size, plain.size, tag + ' 大きさ');
  Object.keys(z.s).forEach(f => { if (z.s[f] && !(e0.s[f]) && !plain.s[f]) left[`${k}→${tok.neg ? '-' : ''}${tok.w} ${ev}: ${f}`] = name; });
}
// のこってよいのは、写した字と 言葉が ぶつかって おきた あとだけ（こげた・さいた・ひびが入った・くだけた）
assert.deepEqual(Object.keys(left).sort(), ['gran→-ruf slam: hurt', 'ice→-sana shatter: hurt', 'ig→ak crack: hurt', 'ruf→-ruf slam: hurt', 'sil→ig blaze: burnt', 'sil→sil bloom: flower', 'tera→ak crack: hurt'], '写しが のこした もの');
// 四　場面の中で（C.cast と 舞台の時計）
const go = (step, ph, place, f = {}) => { const Q = make({ ...BASE1, words: C.MUST.concat('gran') }); Q.S.step = step; Q.S.phase = ph; Q.S.place = place; Object.assign(Q.S.f, { ['in_' + step]: 1, inkMira: 1, lake: 1 }, f); Q.S.words.push('mira'); Q.dress(); return Q; }, m = (id, letter, to) => ({ who: { id }, fx: 'mira', letter, to });
for (const [letter, end] of [['gran', 0], ['gran', 1], ['ak', 0], ['ak', 1]]) { const Q = go('x1', 'thaw', 'lake'), f = Q.w.g('fin'), b = look(f); Q.act(m('iceblock', letter, { id: 'fin' })); assert.notDeepEqual(look(f), b); if (letter === 'ak') assert(f.s.ice && f.s.wet); if (end) Q.act({ sec: C.LASTS }); else Q.act({ who: { id: 'fin' }, fx: 'non mira' }); assert.deepEqual(look(f), b, '氷の塊 → フィン ' + letter); }
{ const Q = go('x1', 'thaw', 'lake'), f = Q.w.g('fin'), b = look(f); Q.act(m('iceblock', 'gran', { id: 'fin' })); Q.act(m('iceblock', 'ak', { id: 'fin' })); Q.act({ who: { sel: ['mira'] }, fx: 'non mira' }); assert.deepEqual(look(f), b, '「ミラのもの」に ノン・ミラ'); Q.act(m('iceblock', 'ak', { id: 'fin' })); Q.act({ who: { id: 'fin' }, fx: 'ruf' }); Q.act({ who: { id: 'fin' }, fx: 'non mira' }); assert(f.s.up && !f.s.ice && !f.s.wet, 'あとから かけた ルフ'); }
{ const Q = go('q2', 'night2', 'tw4'), H = () => Q.ents.filter(e => e.d.house && e.s.light).length; Q.act(m('everflame', 'lumi', { id: 'house1' })); assert.equal(H(), 1); Q.act({ sec: C.LASTS }); assert.equal(H(), 0, '本編で窓が受け取る前の、ミラ単体の寿命'); Q.act(m('everflame', 'lumi', { sel: ['non', 'ig'] })); assert(Q.w.F('village_lit')); Q.act({ sec: 999 }); assert.equal(H(), 9, '解けた 村は、時間が たっても 明るい'); Q.go('tw3'); Q.go('tw4'); assert.equal(H(), 9); }
{ const Q = go('x1', 'thaw', 'court'); const e = Q.ents.find(z => !z.d.person && !z.d.fixed && !L.has(z, 'lumi') && !z.d.mirage); C.copyTo(HV, SRC.lumi, e, 'lumi', 0); Q.go('lounge'); Q.go('court'); assert(!e.s.light && !e.copies, '場所を 出ると 写しは のこらない'); }
// 五　戦いの中（C.rules）。二巡で うすれる。ノン・ミラは 写しだけを 消し、消すものが なければ そう言う
{ const R = C.rules, B = HV.battle, L2 = [...LET, 'small', 'heavy'], one = (d, st) => { const b = B.create({ hero: { lv: 10, hp: 90, voice: 60, breath: 5, power: 9, gear: {} }, lotta: { hp: 80, atk: 8 }, nils: { hp: 70, atk: 6 }, foes: ['snowUsagi', 'snowUsagi'], env: [HV.thing('stone', 'o1', 700, 560)] }), src = B.get(b, 'o1'); b.ents.forEach(e => { if (e.max) e.hp = e.max = 9999; }); Object.assign(src, { s: { ...L.ZERO }, size: 1 }); const e = B.get(b, d); Object.assign(e.s, st); return { b, e, src }; }, face = e => { const o = look(e); return o; };
  const lit = (src, k) => { if (k === 'gran') src.size = 3; else if (k === 'small') src.size = 0; else if (k === 'ice') src.s.ice = src.s.wet = 1; else if (k === 'heavy') src.s.heavy = 1; else src.s[L.TAG[k]] = 1; }; let c = 0;
  for (const d of ['lotta', 'snowUsagi1']) for (const st of [{}, { wet: 1 }, { light: 1 }, { plant: 1 }]) for (const k of L2) for (const how of ['non', 'time']) {
    const { b, e, src } = one(d, st); lit(src, k); const f0 = face(e), t0 = { ...e.t }, tag = `戦い ${d} ${JSON.stringify(st)} ${k} ${how}`, h = R.run(HV, b, { who: { id: 'o1' }, fx: ['mira'], to: d, letter: k }).steps[0].hits[0]; assert.equal(h.ev, 'copy', tag); if (e.gone) continue; c++; const had = !!e.copies;
    const z = B.clone(b); R.uncopy(z, B.get(z, d), 1); assert.equal(!!e.copies, had, tag + ' 先読みが 本物を かえた');
    if (how === 'non') { assert.equal(R.run(HV, b, { who: { id: d }, fx: ['non', 'mira'] }).steps[0].hits[0].ev, had ? 'clear' : 'already', tag); assert.equal(R.run(HV, b, { who: { id: d }, fx: ['non', 'mira'] }).steps[0].hits[0].ev, 'already', tag); } else { b.turn++; R.turn(HV, b); assert.equal(!!e.copies, had, tag + ' 一巡で 消えた'); b.turn++; R.turn(HV, b); assert.equal(b.faded.length, had ? 1 : 0, tag); }
    assert.deepEqual(face(e), f0, tag); ['sleep', 'fire', 'ice', 'stone', 'hid', 'up', 'shock', 'bind', 'slow'].forEach(q => assert(!e.t[q] || e.t[q] === t0[q], `${tag} 残りの数 ${q}`)); }
  { const { b, e, src } = one('lotta', {}); lit(src, 'ak'); R.run(HV, b, { who: { id: 'o1' }, fx: ['mira'], to: 'lotta', letter: 'ak' }); R.run(HV, b, { who: { id: 'lotta' }, fx: ['ak'] }); R.uncopy(b, e, 1); assert(e.s.wet, '戦い：あとから かけた水は のこる'); }
  { const { b, e, src } = one('lotta', {}); lit(src, 'ak'); b.ink = { ak: 2 }; R.run(HV, b, { who: { id: 'o1' }, fx: ['mira'], to: 'lotta', letter: 'ak' }); b.turn += 2; R.turn(HV, b); assert(e.s.wet, '濃い字は 三巡'); b.turn++; R.turn(HV, b); assert(!e.s.wet); }
  { const b = B.create({ hero: { lv: 10, hp: 90, voice: 60, breath: 5, power: 9, gear: {} }, foes: ['yubikiriR', 'yubikiriL'], env: [HV.thing('stone', 'o1', 700, 560)] }), src = B.get(b, 'o1'), z = B.get(b, 'yubikiriL1'), t0 = !!z.s.light; src.s.light = 1; R.run(HV, b, { who: { id: 'o1' }, fx: ['mira'], to: 'yubikiriR1', letter: 'lumi' }); R.run(HV, b, { who: { sel: ['mira'] }, fx: ['non', 'mira'] }); B.endRound(b); assert.equal(!!z.s.light, t0, '消した字が、もう片方の手へ うつる'); }
  console.log(`戦いの中 ${c} 通り：二巡で うすれ、ノン・ミラで もとに もどる`); }
console.log(`写し ${n} 通り（うつった ${landed}）、重なり ${pairs} 通り、あとからの言葉 ${after} 通り：もとに もどる`);
