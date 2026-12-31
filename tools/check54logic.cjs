// v0.5.x の旧第二章専用。v0.6.2 の手順は docs/phase5-8/BATTLE-TESTS.md を参照。
/* 第二章　進行・依頼・魔法法則の検査（Phase 5.4-D-1）。node tools/check54logic.cjs
 * 正しい順だけでなく、入れかえた順・日のかわり目・夜の区間・まちがえた時を試す。探索は通し試走（walk）、戦いは本編の規則を使う。
 * 一つ失敗しても最後まで続け、失敗した項目を並べて終了1にする。 */
'use strict';
const assert = require('node:assert/strict');
const { make, C, HV: H, BASE1 } = require('../lab/content-phase5-3-a1/tools/walk.cjs');
const B = H.battle, G = H.gear, L = H.laws, R = C.rules;
global.window = global;
Object.assign(G.EQ, C.gear); Object.assign(G.ITEMS, C.items);
H.winter = { world: () => ({ F: k => H.S.f[k], has: k => H.S.tags.includes(k) }), run: async () => {} };
H.ui = { log() {}, tip() {}, toast() {}, talkClose() {} }; H.play = { record() {}, hud() {} };
H.setF = (k, v = 1) => H.S.f[k] = v; H.F = k => !!H.S.f[k]; H.audio = { se() {} }; H.wait = async () => {}; H.gain = n => H.S.exp += n;
require('../js/ch2-battle.js');
const A = H.winterFight, bad = []; let count = 0;
const test = (name, fn) => { count++; try { fn(); } catch (e) { bad.push(name + '\n      ' + String(e.message).split('\n').slice(0, 8).join('\n      ')); } };
const ALL = H.WORD_ORDER.slice(), order = id => C.order(id), STEPS = C.parts().map(p => p.id);

// ================= B04　探索と戦いで、おなじ文は おなじ順に 効く =================
H.S = Object.assign(C.carry({ ...BASE1, exp: 1650, words: ALL }), { tags: C.TAGS.slice(), slots: ['pupilB', 'brun', 'mike'] });
const battle = id => {
  const s = H.S, cfg = A.setup(id, s), hero = G.hero(s);
  const b = H.bt = B.create({ hero, lotta: !cfg.solo && G.lotta(hero.lv), nils: !cfg.solo && G.nils(hero.lv), opt: cfg.opt, foes: cfg.foes, slots: s.slots, env: cfg.env.map((k, i) => H.thing(k === 'lamp' ? 'rlamp' : k, 'env' + i, 700, 500)) });
  A.arrange(b, cfg); return b;
};
const cast = (b, id, fx, to, letter) => [...A.cast(b, { who: typeof id === 'string' ? { id } : id, fx: fx.split(' '), to, letter })].slice(1);
const hits = st => st.flatMap(q => q.hits), evs = (st, id) => hits(st).filter(h => h.id === id).map(h => h.ev);
const KEYS = ['fire', 'wet', 'ice', 'up', 'heavy', 'light', 'stone', 'shock', 'cold', 'plant', 'dim', 'hid'], state = e => KEYS.filter(k => e.s[k]).join(' ') + ' 大きさ' + e.size;
// もとは 火と光のある ろうそく、写す先は 何もない石。生きていない物どうしなので、法則だけの ちがいが 見える
const field = (fx, letter) => {
  const w = { ents: [], F: () => 0, has: () => 1, knows: () => 1, step: 'x1', ph: 'thaw', place: 'class', now: 0, g: id => w.ents.find(e => e.id === id && !e.gone), s: id => w.g(id).s };
  for (const [k, id] of [['candle', 'a'], ['stone', 'z']]) w.ents.push(L.make(H.thing(k, id, 0, 0), id)); Object.assign(w.g('a').s, { fire: 1, light: 1 });
  const c = C.cast(H, w, { who: { id: 'a' }, fx, to: { id: 'z' }, letter }); return { a: w.ents[0], z: w.ents[1], got: c.R.some(r => r.e.id === 'z' && r.ev === 'copy') };
};
const fight = (fx, letter) => {
  const b = battle('brun1'); b.ents = b.ents.filter(e => e.side !== 'o'); for (const [k, id] of [['candle', 'a'], ['stone', 'z']]) { const e = L.make(H.thing(k, id, 700, 500), id); Object.assign(e, { side: 'o', t: {} }); b.ents.push(e); }
  Object.assign(B.get(b, 'a').s, { fire: 1, light: 1 }); const v = b.voice, n = b.casts, sp = { who: { id: 'a' }, fx: fx.split(' '), to: 'z', letter }, want = B.voiceCost(b, sp), st = [...A.cast(b, sp)].slice(1);
  return { a: B.get(b, 'a'), z: B.get(b, 'z'), got: hits(st).some(h => h.id === 'z' && h.ev === 'copy'), paid: v - b.voice, want, casts: b.casts - n, steps: st.length };
};
const EXTRA = ['ruf', 'non ruf', 'gran', 'non gran', 'ak', 'non ig', 'lumi', 'non lumi', 'tera', 'sil', 'tor'];
for (const letter of ['ig', 'lumi']) for (const x of EXTRA) for (const fx of [`mira ${x}`, `${x} mira`, `${x} mira ruf`, `mira non mira ${x}`]) test(`複合文　${letter} を写す「${H.lang.kana(fx.split(' '))}」`, () => {
  const f = field(fx, letter), q = fight(fx, letter); assert.equal(q.got, f.got, '写ったか：戦い／探索'); assert.equal(state(q.a), state(f.a), 'もとの すがた：戦い／探索');
  assert.equal(q.paid, q.want, '払った声と、画面の声'); assert.equal(q.casts, 1); assert.equal(q.steps, H.lang.read(fx.split(' ')).list.length, '一語ずつ 見せる');
});
test('大鏡　ノン・ミラ・イグ で、写しが消えてから 燃える', () => {
  const b = battle('kagami'), m = B.get(b, 'kagami1'); cast(b, 'fin', 'ig'); B.enemyAct(b, m); B.endRound(b); assert(m.m.copy, '前の番の 言葉が 写っている');
  const hp = m.hp, st = cast(b, m.id, 'non mira ig'); assert.deepEqual(evs(st, m.id).map((e, i) => i ? e : 'clear'), evs(st, m.id)); assert(!m.m.copy); assert(m.hp < hp, '火も とどく'); assert.equal(B.enemyAct(b, m).k, 'skip');
});
test('大鏡　イグ・ノン・ミラ でも、両方 効く', () => {
  const b = battle('kagami'), m = B.get(b, 'kagami1'); cast(b, 'fin', 'ig'); B.enemyAct(b, m); B.endRound(b);
  const hp = m.hp; cast(b, m.id, 'ig non mira'); assert(m.hp < hp); assert(!m.m.copy); assert.equal(m.s.fire > 0, true, '自分で かけた火は 消えない');
});
test('大鏡　うかべて 写す／写して うかべる', () => { for (const fx of ['ruf mira', 'mira ruf']) { const b = battle('kagami'), st = cast(b, 'env0', fx, 'kagami1', 'ig'); assert(B.get(b, 'env0').s.up, fx + ' ろうそくが うく'); assert(evs(st, 'kagami1').includes('copy'), fx + ' 鏡に 写る'); } });
test('もごもご　イグ・ヴェルで 名札へ。燃えてから、つづきが 読める', () => {
  const b = battle('mogomogo'), u = B.foes(b)[0], hp = u.hp, st = cast(b, u.id, 'ig vel', { name: u.m.to }); assert(u.hp < hp || u.gone, '火の 痛み'); if (u.gone !== 'ko') { assert.equal(u.gone, 'calm'); assert(hits(st).some(h => h.say)); }
});
test('もごもご　ヴェル・イグ なら、おさまったあとに 火は かからない', () => { const b = battle('mogomogo'), u = B.foes(b)[0], hp = u.hp; cast(b, u.id, 'vel ig', { name: u.m.to }); assert.equal(u.gone, 'calm'); assert.equal(u.hp, hp); });
test('ミラを 重ねても、おなじ字の 痛みは 一度だけ', () => {
  const run = fx => { const b = battle('brun1'), u = B.foes(b)[0], c = L.make(H.thing('candle', 'c', 700, 500), 'c'); Object.assign(c, { side: 'o', t: {} }); c.s.fire = 1; b.ents.push(c); const hp = u.hp, st = cast(b, 'c', fx, u.id, 'ig'); return { lost: hp - u.hp, ev: evs(st, u.id) }; };
  const one = run('mira'), many = run('mira mira mira'); assert(one.lost > 0); assert.equal(many.lost, one.lost); assert.deepEqual(many.ev, ['copy', 'renew', 'renew']);
});
test('字を 先に 消してしまうと、写らない。だれのことかも 分かる', () => { const b = battle('kagami'), st = cast(b, 'env0', 'ak mira', 'kagami1', 'ig'); assert.deepEqual(evs(st, 'env0'), ['sizzle', 'nocopy']); assert.equal(evs(st, 'kagami1').length, 0); });
test('あとから 本当に かけた言葉は、ノン・ミラで 消えない', () => { const b = battle('karasu'), u = B.get(b, 'karasu1'); u.s.wet = 0; const src = L.make(H.thing('bowl', 'src', 700, 500), 'src'); Object.assign(src, { side: 'o', t: {} }); src.s.wet = 1; b.ents.push(src); cast(b, 'src', 'mira', u.id, 'ak'); cast(b, u.id, 'ak non mira'); assert(u.s.wet, 'かけた水が のこる'); });
test('名ざしの 文も、声と 回数は 一度だけ', () => { const b = battle('korobi'), v = b.voice, n = b.casts; cast(b, { name: 'lotta' }, 'sana mira', 'korobi1', 'ami'); assert.equal(b.casts - n, 1); assert.equal(v - b.voice, 2); });
test('ブリュンの 返事のあとは、名ざしの文も 声が いらない', () => { const b = battle('korobi'), v = b.voice; b.freeCast = 1; cast(b, { name: 'lotta' }, 'sana'); assert.equal(b.voice, v); });

// ================= B02　日の かわり目 =================
const plain = (step, f = {}, o = {}) => { // その段階の 世界。日は f.day（場面だけを 見る検査なので、物は 置かない）
  const S = { f: { day: 1, ...f } }, w = { F: k => S.f[k], has: () => 1, knows: () => 1, g: () => null, s: () => ({}), n: () => 0, later: k => S.f[k] && S.f[k] < S.f.day, ents: [], step, ph: C.scenes.find(s => s.parts.some(p => p.id === step)).ph, place: 'town', now: 0, ...o }; return w;
};
const world = plain;
const next = (id, day, f = {}, step = 'x1') => C.farNext(world(step, { ['far_' + id]: 4, day, ...f }), id);
test('遠よびの お礼は、その日には 出ない', () => { for (const id of Object.keys(C.far)) if (C.far[id].next) { assert.equal(next(id, 4), '', id + ' 同じ日'); assert(next(id, 5), id + ' 次の日'); assert.equal(next(id, 5, { ['heard_far_' + id]: 5 }), '', id + ' 二度目'); } });
test('「ゆうべ」「きのう」は、次の日だけ', () => { for (const id of Object.keys(C.far)) if (C.far[id].next) { assert(!/ゆうべ|きのう/.test(next(id, 7)), id + ' 三日あと'); } });
test('夜の中庭では、かくれんぼ組は 足湯を していない', () => { assert.equal(next('court', 5, { in_q1: 1 }, 'q2'), ''); assert(next('court', 5, {}, 'q1')); });
test('冬至の夜の オーレは「ゆうべ」と 言わない', () => { const world = (s, f, o) => plain(s, { q_snow: 1, q_snow2: 1, ...f }, o); for (const s of ['j3', 'j3b', 'j4', 'j5', 'j5b', 'j6', 'j6b', 'j7', 'j7b']) assert(!/ゆうべ/.test(C.talkPlan(world(s), 'lamper').txt), s); assert(/ゆうべ/.test(C.talkPlan(world('y1'), 'lamper').txt), 'あくる朝は 言う'); });
test('ティルダの「きのう、時計が」は、村を 呼んだ次の日から', () => { const t = f => C.talkPlan(world('xx', { day: 9, ...f }, { place: 'village' }), 'tilda').txt; assert(!/時計/.test(t({}))); assert(!/時計/.test(t({ far_village: 9 }))); assert(/時計/.test(t({ far_village: 8 }))); });

// ================= B03　夜の区間 =================
/* 夜は、第一の夜の ぜんぶ、塔へ のぼってからの 第二の夜、日の入りから 夜明けまでの 冬至。昼の絵しか ない場所へは 行けない */
const NIGHT = { o1: 1, o1b: 1, o2: 1, o2b: 1, o2c: 1, o3: 1, o3b: 1, o4: 1, q1: 1, q1b: 1, q2: 1, q2b: 1, q2c: 1, q2d: 1, q3: 1, q4: 1, j2: 1, j3: 1, j3b: 1, j4: 1, j5: 1, j5b: 1, j6: 1, j6b: 1, j7: 1 }, DARK = ['night', 'festival'];
const outside = w => Object.keys(C.places).filter(id => !C.places[id].tower && C.openNow(w, id)), sky = (w, id) => { const t = C.places[id].time; return (typeof t === 'function' ? t(w) : t) || 'day'; };
const past = step => { const f = { day: 5, q_snow: 1, q_snow2: 1, lake: order(step) > order('y1') ? 1 : 0 }; for (const s of STEPS) if (order(s) <= order(step)) f['in_' + s] = 1; if (order(step) >= order('j7b')) f.dawn = 1; return f; };
test('夜の区間で 行ける場所は、時刻も 背景も 夜', () => { const e = []; for (const s of Object.keys(NIGHT)) { const w = world(s, past(s)); for (const id of outside(w)) if (sky(w, id) !== 'night' || !DARK.includes(C.view(w, id))) e.push(`${s}:${id}(${sky(w, id)}/${C.view(w, id)})`); } assert.deepEqual(e, []); });
test('昼の区間で 行ける場所は、時刻も 背景も 昼', () => { const e = []; for (const s of STEPS) if (!NIGHT[s]) { const w = world(s, past(s)); for (const id of outside(w)) if (id !== 'home' && (sky(w, id) !== 'day' || DARK.includes(C.view(w, id)))) e.push(`${s}:${id}(${sky(w, id)}/${C.view(w, id)})`); } assert.deepEqual(e, []); });
test('第二の夜は、塔へ のぼるまでは まだ昼。町へも したくに 行ける', () => { const f = past('q1'); f.in_q1 = 0; const w = world('q1', f); for (const id of ['court', 'town', 'lounge', 'hill']) { assert(C.openNow(w, id), id); assert.equal(C.view(w, id), 'day', id); } });
test('どの段階でも、めあての場所へ 行ける', () => { for (const s of C.scenes) for (const p of s.parts) { const f = past(p.id); for (const k of [0, 1]) { f['in_' + p.id] = k; const at = p.at || s.at; assert(C.openNow(world(p.id, f), at), `${p.id} → ${at}`); } } });
test('冬至の町は、夜明けまで 市。夜が明けたら「市のあと」', () => { for (const s of ['j3', 'j4', 'j5', 'j6b', 'j7']) assert.equal(C.view(world(s, past(s)), 'town'), 'festival', s); const eve = past('j7b'); eve.dawn = 0; assert.equal(C.view(world('j7b', eve), 'town'), 'festival', '夜明けの まえ'); for (const s of ['j7b', 'y1', 'xx']) assert.equal(C.view(world(s, past(s)), 'town'), 'after', s); assert.equal(C.view(world('m1', past('m1')), 'town'), 'day'); });
test('夜の中庭には 塔の戸口、昼の中庭には 噴水', () => { for (const s of STEPS) { const w = world(s, past(s)); if (!C.openNow(w, 'court')) continue; const l = C.entsOf(w, 'court').map(e => e.id); assert.equal(l.includes('towerdoor'), !!NIGHT[s], s + ' 戸口'); assert.equal(l.includes('icefountain'), !NIGHT[s], s + ' 噴水'); if (NIGHT[s]) assert(!l.some(k => /^hk|^hidekids|^brun|^m_star/.test(k)), s + ' 夜に いない人'); } });

// ================= C01　ちがう物を 選んだ時の 一言 =================
test('じいちゃんの「あれ」　ちがう物には、返事が ある', () => {
  const W = make({ ...BASE1, words: ALL }); Object.assign(W.S, { step: 'y2', phase: 'morrow', place: 'home' }); W.S.f.took = 1; W.dress(); const w = W.w, ev = (kind, who, o) => ({ kind, who, R: [], words: [], to: null, ...o });
  assert(C.part('y2').near(w, ev('seen', 'heightpost'))); for (const k of ['yorn', 'fin', 'tilda']) assert.equal(C.part('y2').near(w, ev('seen', k)), null, k + ' に さわっただけ'); assert(C.part('y2b').near(w, ev('seen', 'taggedpot'))); assert(C.part('y2c').near(w, ev('show', 'yorn', { bag: 'lostsock' })));
});
test('しらべた時・見せた時に 呼ばれても、ほかの段階の 一言は 出ない', () => { for (const p of C.parts()) if (p.near && !['y2', 'y2b', 'y2c'].includes(p.id)) { const w = world(p.id, past(p.id)); w.s = () => ({}); for (const kind of ['seen', 'show']) assert.equal(p.near(w, { kind, who: 'fin', R: [], words: [], to: null, place: w.place }), null, p.id); } });

// ================= B01・C02・C03　依頼の 順番 =================
const five = { ...BASE1, words: ALL };
const free = (o = {}) => { const W = make(five); Object.assign(W.S, { step: 'xx', phase: 'after', place: 'court', tags: C.TAGS.slice() }); Object.assign(W.S.f, { in_xx: 1, took: 1, back_lostsock: 1, spoon_kept: 1, cleared: 1, lake: 1, in_q1: 1, dawn: 1, f_snowball: 1, f_brun1: 1, ...o }); W.day = 5; W.dress(); return W; };
const at = (W, id) => { W.go(id); W.auto(); W.sides({ kind: 'enter', place: id, R: [], words: [], who: {}, to: null }); }, talk = (W, id) => { W.act({ talk: id }); W.sides({ kind: 'enter', place: W.S.place, R: [], words: [], who: {}, to: null }); };
const accept = (W, k) => { for (let i = 0; i < 9 && !W.w.F('q_' + k); i++) talk(W, C.sides[k].who); assert(W.w.F('q_' + k), k + ' を 受けた'); }, done = (W, k) => !!W.w.F('q_' + k + '2'), said = (W, re) => W.log.some(l => re.test(l)), gain = (W, re) => W.log.filter(l => re.test(l)).length;
const call = { who: { name: 'hidekids' }, fx: 'lumi' }, show = { who: { sel: ['nil'] }, fx: 'non nil' }, seven = { who: { id: 'hk7' }, fx: 'non nil' };
for (const [name, plan] of Object.entries({ '呼んでから あらわす': [call, seven], '先に ぜんぶ あらわす': [show, call], '七つめだけ 先に あらわす': [seven, call], 'あらわして、かくして、呼んで、あらわす': [seven, { who: { id: 'hk7' }, fx: 'nil' }, call, seven] })) test('かくれんぼ　' + name, () => {
  const W = free({}); accept(W, 'hide'); const x = W.S.exp; for (const a of plan) { assert(!done(W, 'hide'), 'まだ おわらない'); W.act(a); } assert(done(W, 'hide'), '達成'); assert(W.w.F('charm_moiikai') && W.w.F('kage_friend')); assert.equal(W.S.exp - x, 15); at(W, 'lounge'); at(W, 'court'); assert.equal(W.S.exp - x, 15, '二度は もらえない');
});
test('かくれんぼ　直す前に つまった記録も、中庭へ 入れば おわる', () => { const W = free({ q_hide: 4, hide6: 4 }); W.w.g('hk7').s.hid = 0; at(W, 'court'); assert(done(W, 'hide')); });
const named = { who: { id: 'korobi' }, fx: 'vel', to: { name: 'pupilA' } }, beat = { fight: 'ko', id: 'korobi' }, hoshi = W => W.S.items.hoshi || 0, there = W => !!W.w.g('korobi');
test('雪だるま　受けてから 名札で 呼ぶ', () => { const W = free(); at(W, 'hill'); accept(W, 'korobi'); assert(said(W, /あれだよ、あの雪だるま/)); W.act(named); assert(done(W, 'korobi') && W.w.F('korobi_home') && !there(W)); assert.equal(hoshi(W), 1); });
test('雪だるま　受けてから 力で止める。次の日 また立ち、名札で 会わせられる。星鉄は 一つ', () => {
  const W = free(); at(W, 'hill'); accept(W, 'korobi'); W.act(beat); W.sides({ kind: 'fight', R: [], words: [], who: {}, to: null }); assert(done(W, 'korobi')); assert(!there(W), 'その日は 雪の山'); assert.equal(hoshi(W), 1); const x = W.S.exp;
  W.act({ wait: 1 }); at(W, 'lounge'); at(W, 'hill'); assert(there(W), '次の日'); W.act(named); assert(W.w.F('korobi_home') && W.w.F('c_korobi') && !there(W)); assert(said(W, /わたしが 作ったの/)); W.act({ wait: 1 }); at(W, 'lounge'); at(W, 'hill'); assert(!there(W), 'もう 立たない'); assert.equal(hoshi(W), 1); assert.equal(W.S.exp, x);
});
test('雪だるま　先に 力で止めてから、その日に 受ける', () => { const W = free(); at(W, 'hill'); W.act(beat); accept(W, 'korobi'); assert(!said(W, /あれだよ、あの雪だるま/), 'いない雪だるまを 指ささない'); assert(done(W, 'korobi')); assert.equal(hoshi(W), 1); });
test('雪だるま　先に 力で止めて、次の日に 受ける。また立っている 本人を、名札で 会わせる', () => { const W = free(); at(W, 'hill'); W.act(beat); W.act({ wait: 1 }); at(W, 'lounge'); at(W, 'hill'); assert(there(W)); accept(W, 'korobi'); assert(said(W, /あれだよ、あの雪だるま/)); assert(!done(W, 'korobi'), '目の前に いるうちは おわらない'); at(W, 'lounge'); assert(!done(W, 'korobi'), 'ほかの場所でも'); at(W, 'hill'); W.act(named); assert(done(W, 'korobi') && W.w.F('korobi_home') && !there(W)); assert.equal(hoshi(W), 1); assert.equal(gain(W, /わたしが 作ったの/), 1, '会うのは 一度だけ'); });
test('雪だるま　先に 名札で 呼んでから 受ける', () => { const W = free(); at(W, 'hill'); W.act(named); assert(W.w.F('c_korobi') && !there(W), '受ける前でも 会わせられる'); accept(W, 'korobi'); assert(!said(W, /あれだよ、あの雪だるま/)); assert(done(W, 'korobi') && W.w.F('korobi_home')); assert.equal(hoshi(W), 1); });
test('雪だるま　いなくなったあと、インガは「ころがりまわってる」と 言わない', () => { for (const f of [{ f_korobi: 5, c_korobi: 5 }, { f_korobi: 5, w_korobi: 5 }]) { const w = world('m1', { day: 5, ingagift: 1, q_korobi: 5, q_korobi2: 5, ...f }, { place: 'hill', n: () => 0 }); assert(!/ころがりまわってる/.test(C.talkPlan(w, 'inga').txt)); } });
test('糸まき　送る前・送った日・次の日で、手がかりが かわる', () => {
  const h = (f, step = 'xx') => C.hintsOf(world(step, { day: 5, took: 1, q_reel: 4, ...f }), 'reel').join('／'); assert(/トマス/.test(h({}))); const sent = h({ back_lostreel: 5 }); assert(!/トマス/.test(sent)); assert(/ひと晩/.test(sent) && /暖炉/.test(sent)); assert(!/暖炉/.test(h({ back_lostreel: 5 }, 'x1')), '春休みの前の日は、暖炉で 休めない'); assert(/ペッテル/.test(h({ back_lostreel: 4 })));
  const t = f => C.talkPlan(world('xx', { day: 5, took: 1, q_reel: 4, ...f }, { place: 'hill' }), 'petter'); assert(/返事|とど|つい/.test(t({ back_lostreel: 5 }).txt), '送った日の ペッテル'); assert.equal(t({ back_lostreel: 4 }).kind, 'sideEnd');
});
for (const k of Object.keys(C.sides)) test('手がかりが ある　' + k, () => { assert(C.hintsOf(world('xx', { day: 5 }), k).length); });

console.log(`検査 ${count} 件、失敗 ${bad.length} 件`); bad.forEach(q => console.log('  ✕ ' + q)); process.exitCode = bad.length ? 1 : 0;
