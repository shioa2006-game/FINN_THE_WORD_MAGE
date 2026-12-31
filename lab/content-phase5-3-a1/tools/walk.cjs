/* 通し試走。26場面を、本編の法則（js/laws.js）と 二章のつなぎ口（data/connect.js）だけで 最後まで 進める。
 *   node tools/walk.cjs        … 物語だけ（必須の十語＋ミラ＋必ずもらう名札）を いろいろな解きかたで、さらに 任意の語・寄り道まで
 * 確かめること：どの場面も 進める／はじめから できてしまっていない／必須の語だけで 解ける／印・名札・場所の 循環や 取り逃しが ない */
'use strict';
const { C, HV } = require('./load.cjs'), L = HV.laws, assert = require('node:assert/strict');
Object.keys(C.things).forEach(k => { HV.things[k] = Object.assign({ kind: k }, C.things[k]); }); Object.assign(HV.beasts, C.beasts(HV));
if (!HV.WORDS.mira) { HV.WORDS.mira = { id: 'mira', kana: 'ミラ', adj: '写っている', do: '写す', nadj: '写っていない' }; HV.WORD_ORDER.push('mira'); L.TAG.mira = 'mira'; }
HV.S = Object.assign(HV.S || {}, { f: {}, ents: {}, white: {}, shade: {}, side: {}, words: C.MUST.slice(), beasts: {} }); HV.F = HV.F || (() => 0); HV.ph = HV.ph || (() => 1);
const BASE1 = { exp: 500, coin: 40, eq: { staff: 'inazuma', robe: 'seifuku', charm: 'ring' }, bag: ['mebae', 'seifuku', 'inazuma', 'ring'], items: { pan: 1 }, words: C.MUST.slice(), rec: { freeze: 1, melt: 1 }, beasts: {}, white: {}, shade: {}, side: {}, f: { kindw: 'sana' }, hist: [] };

function make(s1) {
  const S = C.carry(s1 || BASE1), W = { S, ents: [], log: [], rooms: {}, lines: 0, words: new Set() };
  const w = { F: k => S.f[k], has: t => S.tags.includes(t), knows: k => S.words.includes(k), g: id => W.ents.find(e => e.id === id && !e.gone), s: id => (w.g(id) || { s: {} }).s, n: k => S.f['n_' + k] || 0, later: k => S.f[k] && S.f[k] !== W.day, get ents() { return W.ents; }, get ph() { return S.phase; }, get step() { return S.step; }, get place() { return S.place; }, get now() { return W.clock; } }; W.clock = 0;
  W.w = w; W.day = 1; const cur = W.cur = () => C.part(S.step), set = (k, v) => { S.f[k] = v === undefined ? S.f[k] || W.day : v; };
  W.set = set;
  // 場所の物。段階が かわるたびに if を 見なおす（もとからある物の 状態は のこす）
  W.dress = () => {
    const p = C.places[S.place], keep = p.keep || []; const old = keep.length && HV.places[S.place] ? HV.places[S.place].ents().filter(e => e && keep.includes(e.id)) : [], want = old.map(d => ({ d, id: d.id })).concat(C.entsOf(w, S.place).map(e => ({ d: HV.thing(e.kind, e.id, e.x, e.y, e.o), id: e.id })));
    const have = W.rooms[S.place] || (W.rooms[S.place] = []); ['fin', 'lotta', 'nils'].forEach((k, i) => { if (!have.some(e => e.id === k)) have.push(L.make(HV.thing(k, k, p.party[0] - [0, 128, 250][i], p.party[1] - [0, 38, -12][i]), k)); });
    want.forEach(q => { if (have.some(e => e.id === q.id)) return; assert(q.d.name, `ものの定義がない：${S.place} ${q.id}`); const e = L.make(q.d, q.id); Object.assign(e.s, q.d.st || {}); e.kind = q.d.kind; have.push(e); });
    W.rooms[S.place] = have.filter(e => ['fin', 'lotta', 'nils'].includes(e.id) || want.some(q => q.id === e.id)); W.ents = W.rooms[S.place];
  };
  const CMD = {
    set: a => set(a[0]), tag: a => { assert(C.tags[a[0]] || C.names[a[0]], '名札がない ' + a[0]); if (a[1] === 'return') { S.tags = S.tags.filter(t => t !== a[0]); return; } if (!S.tags.includes(a[0])) S.tags.push(a[0]); }, give: a => { assert(C.gear[a[0]] || HV.gear.EQ[a[0]], '装備がない ' + a[0]); if (!S.bag.includes(a[0])) S.bag.push(a[0]); },
    item: a => { assert(C.items[a[0]] || HV.gear.ITEMS[a[0]] || a[0] === 'fluff', '道具がない ' + a[0]); S.items[a[0]] = (S.items[a[0]] || 0) + (+a[1] || 1); }, charm: a => { assert(C.charms[a[0]], 'まじないがない ' + a[0]); set('charm_' + a[0]); }, word: a => { S.words.push(a[0]); }, ask: a => { W.askKey = a[0]; }, bookmark: a => { S.slots = a[0][0] === '-' ? S.slots.filter(q => q !== a[0].slice(1)) : S.slots.concat(a[0]); }, read: a => { const r = C.readOf(w, a[0]); assert(r && r.t, '読みものがない ' + a[0]); set(r.set); if (r.charm) set('charm_' + r.charm); }, exp: a => { S.exp += +a[0]; }, coin: a => { S.coin += +a[0]; }
  };
  W.auto = () => C.autoSides(w).forEach(k => { set('q_' + k); if (C.sides[k].ask) W.play(C.sides[k].ask, 'side'); });
  W.play = (txt, from) => { if (typeof txt === 'function') txt = txt(w); const F = C.flow(txt, w); F.forEach(ln => { const q = C.parse(ln); if (q.cmd) { if (CMD[q.cmd]) CMD[q.cmd](q.a); } else W.lines++; W.log.push(from + ' ' + ln); }); };
  const next = () => {
    const P = C.parts(), p = cur(), i = P.indexOf(p); S.f['ok_' + p.id] = 1; const n = P[i + 1]; if (!n) return; const s = C.scenes.find(z => z.id === n.scene), old = S.phase; S.step = n.id; S.phase = s.ph; if (old !== s.ph) W.day++; W.dress(); W.trace && W.trace.push(n.id);
  };
  // 本編の run と おなじ順：場所 → intro（一度） → test → near → outro → 次へ
  W.run = c => {
    for (let guard = 0; guard < 6; guard++) {
      const p = cur(), s = C.scenes.find(z => z.id === p.scene), at = p.at || s.at; if (p.skip && !S.f['in_' + p.id] && p.skip(w)) { (W.skipped = W.skipped || []).push(p.id); next(); continue; } if (at && S.place !== at && !anywhere(p)) return;
      if (p.reset && !S.f['in_' + p.id]) W.rooms[S.place] = W.rooms[S.place].filter(e => !p.reset.includes(e.id)); let fresh = 0; if (!S.f['in_' + p.id]) { S.f['in_' + p.id] = 1; if (p.reset) W.dress(); if (p.intro) W.play(p.intro, p.id); W.dress(); fresh = 1; if (p.test(w, { kind: 'talk', who: '', place: S.place, R: [], words: [], who: {} })) W.early = (W.early || []).concat(p.id); }
      if (c && p.test(w, c)) { if (p.outro) W.play(p.outro, p.id); next(); c = { kind: 'enter', place: S.place, R: [], words: [], who: {} }; continue; }
      if (c && c.kind === 'cast' && p.near && !fresh) { const n = p.near(w, c); if (n) { assert(n.length >= 3, p.id + ' near'); W.lines++; } } return;
    }
  };
  const anywhere = p => !!p.any && (!p.intro || !!S.f['in_' + p.id]); // connect.js の at と おなじ
  W.anywhere = anywhere;
  // 場所を 出れば、物は 保存から 作りなおされる。写しは のこらない（C.withoutCopies）
  W.go = id => { assert(C.openNow(w, id), `${S.step}：${id} へ 行けない（段階 ${S.phase}）`); C.settle(HV, w); W.ents.forEach(e => C.uncopy(HV, e)); S.place = id; W.dress(); if (C.places[id].tower) set('tower_' + id); W.run({ kind: 'enter', place: id, R: [], words: [], who: {} }); };
  const talked = W.talked = id => { const q = C.talkPlan(w, id); if (!q) return null; if (q.txt) W.play(q.txt, 'talk'); if (q.tag) CMD.tag([q.tag]); if (q.set) set(q.set); if (q.exp) S.exp += q.exp; S.f['n_t_' + id] = w.n('t_' + id) + 1; W.dress(); return q; };
  // 話しかけなくても おわる 寄り道
  const sides = W.sides = c => { for (const k in C.sides) { const s = C.sides[k]; if (w.F('q_' + k) && !w.F('q_' + k + '2') && s.done && s.done(w, c)) { set('q_' + k + '2'); W.play(s.end, 'side'); S.exp += s.exp; W.dress(); } } };
  W.act = a => {
    if (a.clue) { assert(w.F('took') && C.lost[a.clue], 'かごに ない'); C.lost[a.clue].clue.forEach(t => W.play(t, 'clue')); set('clue_' + a.clue); return; }
    W.auto(); if (a.go) return W.go(a.go); if (a.memo) { assert(w.g('memo' + a.memo), '紙きれが ない'); set('memo' + a.memo); W.dress(); W.auto(); return; } if (a.wait) { W.day++; return; } if (a.sec) { W.clock += a.sec; return C.fade(HV, w); }
    if (a.ask) { const q = C.asks[a.ask]; if (a.tag) { assert(w.has(a.tag), '持っていない名札 ' + a.tag); const r = q.tagsOf(w, a.tag); W.play(r.txt, 'ask'); if (r.set) set(r.set); } else { const o = q.opts.find(z => z.k === a.opt); assert(o && C.when(w, o.if), '選べない ' + a.ask + ':' + a.opt); if (o.txt) W.play(o.txt, 'ask'); if (o.set) set(o.set); if (q.need) set('asked_' + a.ask); } return W.run({ kind: 'talk', who: q.by, R: [], words: [], to: null }); }
    if (a.talk) { const e = w.g(a.talk); assert(e, `${S.step}：${a.talk} が ${S.place} に いない`); talked(a.talk); return W.run({ kind: 'talk', who: a.talk, R: [], words: [], to: null, place: S.place }); }
    if (a.seen) { assert(w.g(a.seen), `${S.step}：${a.seen} が ${S.place} に ない`); if (a.read) CMD.read([a.read]); return W.run({ kind: 'seen', who: a.seen, R: [], words: [], to: null }); }
    if (a.show) return W.run({ kind: 'show', bag: a.show[0], who: a.show[1], R: [], words: [] });
    if (a.fight) { const id = a.id || cur().fight; assert(C.fights[id], '戦いがない'); set('f_' + id); set((a.fight === 'ko' ? 'w_' : a.fight === 'lose' ? 'l_' : 'c_') + id); S.exp += C.expOf(id, HV.beasts); C.fights[id].foes.forEach(k => { S.coin += HV.beasts[k].coin; }); if (a.fight !== 'lose' && C.fights[id].prize) W.play(C.fights[id].prize, id); W.dress(); return W.run({ kind: 'fight', id, R: [], words: [] }); }
    if (a.pick) { // ミラを よみとく
      assert(w.F('inkMira'), 'まだ よみとけない'); S.words.push('mira'); return W.run({ kind: 'learn', letter: 'mira', R: [], words: [] }); }
    a.fx.split(' ').forEach(k => { if (!['non'].includes(k)) W.words.add(k); assert(S.words.includes(k), `${S.step}：まだ 使えない語 ${k}`); }); if (a.who.name) assert(C.callable(w).some(q => q.name === a.who.name), `${S.step}：持っていない名札 ${a.who.name}`); if (a.to && a.to.name) assert(w.has(a.to.name), `${S.step}：持っていない名札 ${a.to.name}`);
    const c = C.cast(HV, w, a); W.last = c; C.marks(w, c).forEach(m => { set(m.set); if (m.txt) W.play(m.txt, 'mark'); }); W.dress(); sides(c); W.run(c); return c;
  };
  W.dress(); return W;
}
module.exports = { make, C, HV, BASE1 };
