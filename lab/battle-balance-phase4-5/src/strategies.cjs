/* 遊びかたの方針 P1〜P10。どれも「いま画面で見えること」だけで手を決める。
 * 例外は P10（探索）と、P6 の先読み（画面の予告と あらわれた数字から 結果を読みきれる人、という仮定）で、上限の目安として別に あつかう。 */
const S = require('./spells.cjs'), R = require('./round.cjs');
const frac = u => u.hp / u.max;

// ---- 戦況の よしあし（P5・P6 の人が 気にすること） ----
function worth(f, w) {
  const { HV, b } = f, B = HV.battle; if (w.keep && b.ents.some(e => e.side === 'e' && e.gone)) return -800; if (f.over === 'win') return 900 - f.rounds * 6 + (w.calm ? -30 * b.ents.filter(e => e.side === 'e' && e.gone === 'ko').length : 0) + pv(f, w) * .35; if (f.over === 'lose') return -900;
  let v = pv(f, w); const foes = b.ents.filter(e => e.side === 'e');
  foes.forEach(e => { if (e.gone) return; const base = e._m0 || (e._m0 = e.max); v -= (e.d.boss && !e.m.phase2 ? Math.max(0, e.hp - base * .4) + base * .25 : e.hp / (e.s.hid && B.TUNE ? (1 + B.TUNE.hidden) / 2 : 1)) * w.hit + 7; if (e.s.hid) v -= 6; if (e.kind === 'libra') { if (e.m.phase2) v += 24; if (e.m.tasted) v += 10; } });
  // つぎの番に 来そうな痛み（予告は 画面に出ている）
  let th = 0; foes.forEach(e => { if (e.gone || !e.intent) return; const it = e.intent; if (!(it.k === 'hit' || it.k === 'breath' || it.k === 'eat')) { if (it.k === 'charge' && e.m && !B.blocked(b, e)) th += 2; if (it.k === 'spore') th += 5; return; } if (B.blocked(b, e)) return; const P = B.party(b); if (it.k === 'breath') th += R.told(B, e) * P.length * .7; else { const g = it.t && B.get(b, it.t); th += R.told(B, e) * (g && g.id === 'fin' ? 1.2 : .8) * (g && g.t && g.t.stone ? .45 : 1); } });
  return v - th * w.fear;
}
function pv(f, w) { const b = f.b; let v = 0; b.ents.forEach(e => { if (e.side !== 'a' || !e.max) return; if (e.summoned) { if (!e.gone) v += 8 + e.hp * .3; return; } const k = e.id === 'fin' ? 1 : .55; if (e.down) { v -= 45; return; } const q = frac(e); v += k * (70 * q - (q < .35 ? 55 * (.35 - q) / .35 : 0)); if (e.s.sleep) v -= 9; if (e.s.fire) v -= 2; if (e.t.might && e.id !== 'fin') v += 4; if (e.size > 1 && e.id !== 'fin') v += 5; }); return v + Math.min(b.voice, 16) * w.voice + (f.items.pan + f.items.drop) * 2.5; }
const W = { hit: 1.1, fear: .8, voice: .9 };

function items(f) { const b = f.b, l = []; if (f.items.pan && f.HV.battle.party(b).some(p => frac(p) < .6)) l.push({ k: 'item', i: 'pan' }); if (f.items.drop && b.voice < b.maxVoice * .4) l.push({ k: 'item', i: 'drop' }); if (f.items.kona) l.push({ k: 'item', i: 'kona' }); return l; }
const look = (f, a, w) => { const c = R.clone(f); c.over = null; R.round(c, a); return [worth(c, w), c]; };
/* 先を読む人： tier 思いつく幅／deep 何手先まで／slip みこみちがい（大きいほど よく まちがえる） */
function planner(name, o) {
  const w = Object.assign({}, W, o.w), p = (f, rng) => {
    const { HV, b } = f; let C = S.list(HV, b, f.words, o.tier, o); if (o.filter) C = C.filter(a => o.filter(a, f)); if (o.lock) { C = C.filter(a => !['ig', 'ak'].includes(a.sp.fx[a.sp.fx.length - 1]) || a.sp.fx.includes('non')); if (b.stance !== 'watch') return { k: 'breath', stance: 'watch' }; } C.push({ k: 'breath' }); if (o.items) C = C.concat(items(f)); if (o.stance) C = C.concat([].concat(C.slice(0, 0), { k: 'breath', stance: b.stance === 'watch' ? 'fight' : 'watch' }));
    let best = null; const soft = q => q.b.ents.filter(e => e.side === 'e' && (e.gone === 'calm' || e.gone === 'flee')).length, s0 = soft(f); // fight … 「わけ」を知らない人。おさまる手は 思いつかない（たまたま おさまることは ある）
    const sc = C.map(a => { let [v, c] = look(f, a, w); if (o.fight && a.k === 'cast' && soft(c) > s0) { const z = R.clone(f); R.finAct(z, a); if (soft(z) > s0) v = -1e5; } return { a, v: v + (o.slip ? -Math.log(-Math.log(Math.max(1e-9, rng ? rng() : .5))) * o.slip : 0), c }; }).sort((p, q) => q.v - p.v);
    if (o.deep) { for (const s of sc.slice(0, o.keep || 6)) { if (s.c.over) { s.v2 = s.v; continue; } let m = -1e9; for (const a of S.list(HV, s.c.b, f.words, Math.min(o.tier, 3), o).concat({ k: 'breath' })) { const v = look(s.c, a, w)[0]; if (v > m) m = v; } s.v2 = m; } const t = sc.slice(0, o.keep || 6).sort((p, q) => q.v2 - p.v2); best = t[0]; } else best = sc[0];
    return best.a;
  }; p.label = name; p.random = !!o.slip; p.key = o; return p;
}

// ---- きまった呪文を くり返す人（P2・P3）。唱えられないときは 息をつく。
// 「もう効き目がなかった」と出たり 元気にさせてしまった呪文は、その相手には 三巡のあいだ 使わない（だれでも 気づくこと）
function fixed(name, seq, o) {
  o = o || {}; return Object.assign((f, rng, mem) => {
    const { HV, b } = f, B = HV.battle, foes = B.foes(b), t = foes[0]; if (!t) return { k: 'breath' };
    const lists = Array.isArray(seq[0]) ? seq : [seq]; mem.no = mem.no || {};
    // only … ひとつの攻撃魔法しか 使わない人。知っている いちばん前の呪文だけ。相手を元気にするだけの組み合わせ（火の体に イグ、雷の体に トール）だけは さける
    const heals = fx => (t.d.fireBody && fx[0] === 'ig') || (t.d.stormBody && fx[0] === 'tor'), L = o.only ? lists.filter(fx => fx.every(w => f.words.includes(w)) && !heals(fx)).slice(0, 1) : lists;
    for (const fx of L) {
      if (!fx.every(w => f.words.includes(w))) continue; const k = t.kind + fx.join(), one = { who: { id: t.id }, fx }; if (mem.no[k] > b.turn || B.check(b, one)) continue;
      const all = o.group && foes.length > 1 ? S.sels(HV, b, f.words, 2).map(sel => ({ who: { sel }, fx })).filter(sp => !B.check(b, sp))[0] : null, a = { k: 'cast', sp: all || one };
      const c = R.clone(f), h0 = b.ents.reduce((q, e) => q + (e.side === 'e' && !e.gone ? e.hp : 0), 0); R.finAct(c, a); if (c.b.ents.reduce((q, e) => q + (e.side === 'e' && !e.gone ? e.hp : 0), 0) >= h0) mem.no[k] = b.turn + 4; // この手の結果を見て、つぎから ひかえる
      return a;
    } return { k: 'breath' };
  }, { label: name, seq });
}

// ---- 味方に おなじ呪文を かけつづける人（抜け道さがし用）。every … 何巡に一度 かけるか。あいまは イグで攻める（attack）か 息をつく
function onAlly(name, fx, who, o) {
  o = o || {}; return Object.assign(f => { const { HV, b } = f, sp = { who, fx }, t = HV.battle.foes(b)[0]; if (!(o.every > 1 && b.turn % o.every) && !HV.battle.check(b, sp)) return { k: 'cast', sp };
    const a = t && { who: { id: t.id }, fx: ['ig'] }; return o.attack && a && !HV.battle.check(b, a) ? { k: 'cast', sp: a } : { k: 'breath' }; }, { label: name });
}

// ---- おぼえたての人（P4）。予告は あまり見ない。きず薬や 息つぎは おもいだしたときだけ ----
const ATK = ['ig', 'ak', 'tor'];
function novice(name, q) {
  return Object.assign((f, rng) => {
    const { HV, b } = f, B = HV.battle, foes = B.foes(b).filter(e => !e.s.hid), fin = B.get(b, 'fin'), ok = sp => !B.check(b, sp), any = B.foes(b);
    if (frac(fin) < .35 && rng.chance(q.care)) { if (f.items.pan) return { k: 'item', i: 'pan' }; if (f.words.includes('sana') && ok({ who: { id: 'fin' }, fx: ['sana'] })) return { k: 'cast', sp: { who: { id: 'fin' }, fx: ['sana'] } }; return { k: 'breath' }; }
    if (b.voice < 2 || rng.chance(b.voice < b.maxVoice * .3 ? q.rest * 2 : q.rest)) return { k: 'breath' };
    const t = (rng.chance(.7) ? foes[0] : rng.pick(foes)) || any[0], tg = foes.length ? t : null, env = b.ents.filter(e => e.side === 'o' && !e.gone);
    for (let i = 0; i < 6; i++) {
      let sp; const r = rng(), ws = f.words.filter(w => w !== 'non');
      if (r < q.attack) { const l = ATK.filter(w => f.words.includes(w)); let w = rng.pick(l); if (t.d.fireBody && w === 'ig' && rng.chance(.6)) w = 'ak'; sp = { who: { id: t.id }, fx: rng.chance(q.twice) ? [w, rng.pick(l)] : [w] }; }
      else { const n = rng.chance(.55) ? 1 : 2, fx = []; for (let j = 0; j < n; j++) { if (f.words.includes('non') && rng.chance(.25)) fx.push('non'); fx.push(rng.pick(ws)); } const at = rng.chance(q.env) && env.length ? rng.pick(env) : t; sp = { who: { id: at.id }, fx }; if (fx[fx.length - 1] === 'vel' || fx.includes('vel')) sp.to = t.id === at.id ? (any.find(e => e !== t) || t).id : t.id; }
      if (!tg && sp.who.id === t.id && t.s.hid && !HV.laws) continue; if (ok(sp)) return { k: 'cast', sp };
    } return { k: 'breath' };
  }, { label: name, random: true });
}

// ---- 穏やかに おさめたい人（P7） ----
const FIX = { hokori: [['ruf']], usagi: [['gran']], usagi2: [['gran']], kaeru: [['ak']], kabu: [['non', 'ruf']], dake: [['non', 'lumi'], ['som', 'som'], ['sil', 'sil']], hino: [['ig']], mogu: [['ruf']], shika: [['non', 'tor', 'sana'], ['ak', 'sana']], yoroi: [['som', 'som'], ['non', 'vita']], kage: [['non', 'nil', 'ami'], ['non', 'nil'], ['ami']], libra: [['ami']], shimi: [] };
function fixMove(f, wait) { // いちばん たくさん おさまる ひとこと
  const { HV, b } = f, B = HV.battle, foes = B.foes(b); let best = null;
  for (const t of foes) for (const fx0 of FIX[t.kind] || []) { let fx = fx0; if (t.kind === 'shika' && !t.s.shock) fx = ['sana']; if (!fx.every(w => f.words.includes(w))) continue; const L = [{ who: { id: t.id }, fx }].concat(S.sels(HV, b, f.words, 3).map(sel => ({ who: { sel }, fx }))); for (const sp of L) { if (B.check(b, sp)) continue; const c = R.clone(f); R.finAct(c, { k: 'cast', sp }); const n = c.b.ents.filter(e => e.side === 'e' && (e.gone === 'calm' || e.gone === 'flee')).length - b.ents.filter(e => e.side === 'e' && (e.gone === 'calm' || e.gone === 'flee')).length, z = n * 10 - S.cost(sp.who, sp.fx); if ((n > 0 || (!wait && fx.length > 1 && t.kind === 'yoroi') || t.kind === 'libra') && (!best || z > best.z)) best = { z, a: { k: 'cast', sp } }; } }
  return best && best.a;
}
const LIBCALM = f => { const u = f.HV.battle.foes(f.b)[0], ok = fx => !f.HV.battle.check(f.b, { who: { id: u.id }, fx }); if (!u) return null; if (u.intent && u.intent.k === 'eat' && ok(['ami']) && f.words.includes('ami')) return { k: 'cast', sp: { who: { id: u.id }, fx: ['ami'] } }; return null; };
const calmKnown = Object.assign((f, rng, mem) => {
  const b = f.b, foes = f.HV.battle.foes(b); if (foes.some(e => e.kind === 'libra')) return LIBCALM(f) || { k: 'breath' };
  const fx = fixMove(f); if (fx) return b.stance === 'watch' ? fx : Object.assign(fx, { stance: 'watch' });
  if (foes.every(e => e.kind === 'shimi')) { const w = ['ig', 'ak', 'ruf', 'gran'].find(q => f.words.includes(q) && !b.eaten[q]); if (w && b.voice > 0) return { k: 'cast', sp: { who: { id: 'fin' }, fx: [w === 'ig' || w === 'ak' ? w : w] }, stance: 'watch' }; }
  const cant = e => ['mokujin', 'axel'].includes(e.kind) || (FIX[e.kind].length && !FIX[e.kind].some(x => x.every(w => f.words.includes(w)))); // まだ とける言葉を 知らない相手とは、戦う（ニルスも「追いはらうだけでいい」と言う）
  if (foes.some(cant)) return Object.assign({ stance: 'fight' }, calmFight(f, rng, mem)); return { k: 'breath', stance: 'watch' };
}, { label: '最短の穏やかな解決' });
const calmFight = fixed('イグ', [['ig'], ['ak']]);
// 手がかりを たよりに さがす人：一・二巡めは ためす、三巡めの ひとことで 半分が気づき、五巡めに ニルスが 答えを言う
const calmLearn = Object.assign((f, rng, mem) => {
  const b = f.b, foes = f.HV.battle.foes(b); if (mem.know || b.turn >= 5 || (b.turn >= 3 && !mem.asked && ((mem.asked = 1), rng.chance(.5)) && (mem.know = 1))) { mem.know = 1; const a = calmKnown(f, rng, mem); return a; }
  if (foes.some(e => e.kind === 'libra')) return calmStd(f, rng); return calmTry(f, rng, mem);
}, { label: '手がかりから穏やかな解決', random: true });
const calmTry = novice('ためす', { attack: .25, care: .8, rest: .12, twice: .1, env: .2 }), calmStd = planner('ふつう', { tier: 2, slip: 12, items: 1 });

// ---- まもりを かためる人（P8） ----
function turtle(name, o) {
  return Object.assign(f => {
    const { HV, b } = f, B = HV.battle, P = B.party(b), fin = B.get(b, 'fin'), ok = sp => !B.check(b, sp) && sp.fx.every(w => f.words.includes(w)), cast = (who, fx) => ({ k: 'cast', sp: { who, fx } }), w = P.slice().sort((p, q) => frac(p) - frac(q))[0];
    if (frac(w) < .6 && ok({ who: { id: w.id }, fx: ['sana'] })) return cast({ id: w.id }, ['sana']); if (o.items && frac(w) < .45 && f.items.pan) return { k: 'item', i: 'pan' };
    const big = B.foes(b).some(e => R.told(B, e) >= 8 && !B.blocked(b, e)); if (big && !fin.t.stone && ok({ who: { id: 'fin' }, fx: ['tera'] })) return cast({ id: 'fin' }, ['tera']);
    if (o.poke && b.voice > b.maxVoice * .5) { const t = B.foes(b)[0], l = [['tor'], ['ig'], ['ak']].find(fx => ok({ who: { id: t.id }, fx }) && !(t.d.fireBody && fx[0] === 'ig') && !(t.d.stormBody && fx[0] === 'tor')); if (l) return cast({ id: t.id }, l); } return { k: 'breath' };
  }, { label: name });
}

const list = {
  P1: Object.assign(() => ({ k: 'breath' }), { label: '仲間任せ（毎回 息をつく）' }),
  'P2-ig': fixed('イグだけ', [['ig'], ['ak']], { only: 1 }), 'P2-tor': fixed('トールだけ', [['tor'], ['ig'], ['ak']], { only: 1 }), 'P2-sana-': fixed('ノン・サナだけ', [['non', 'sana'], ['ig'], ['ak']], { only: 1 }), 'P2-all': fixed('イグで まとめて', [['ig'], ['ak']], { group: 1, only: 1 }),
  'P3-aktor': fixed('アク・トール', [['ak', 'tor'], ['ig'], ['ak']], { group: 1 }), 'P3-freeze': fixed('アク・ノン・イグ', [['ak', 'non', 'ig'], ['ig'], ['ak']], { group: 1 }), 'P3-slam': fixed('ルフ・ノン・ルフ', [['ruf', 'non', 'ruf'], ['non', 'ruf'], ['ig'], ['ak']], { group: 1 }), 'P3-igig': fixed('イグ・イグ', [['ig', 'ig'], ['ig'], ['ak']]),
  'P4-attack': novice('初心者（攻撃好き）', { attack: .85, care: .5, rest: .1, twice: .2, env: .1 }), 'P4-curious': novice('初心者（なんでも試す）', { attack: .4, care: .5, rest: .12, twice: .15, env: .3 }), 'P4-careful': novice('初心者（慎重）', { attack: .6, care: .95, rest: .35, twice: .1, env: .1 }),
  P5: planner('標準', { tier: 2, slip: 22, items: 1, fight: 1 }), P6: planner('熟練', { tier: 3, deep: 1, keep: 6, items: 1, fight: 1 }), 'P6-any': planner('熟練（おさめ方も知る）', { tier: 3, deep: 1, keep: 6, items: 1 }),
  'P7-known': calmKnown, 'P7-learn': calmLearn,
  'P8-turtle': turtle('守りに徹する', { items: 1 }), 'P8-steady': turtle('守りながら攻める', { items: 1, poke: 1 }),
  'P10-lock': planner('探索：なにもさせない', { tier: 3, deep: 1, keep: 8, lock: 1, w: { hit: -.2, fear: 2.2, voice: 1.4, keep: 1 } }),
  P9: planner('環境だけで戦う', { tier: 3, envOnly: 1, deep: 1, keep: 6, fight: 1 }),
};
Object.assign(list, require('./veteran.cjs').list); // 経験者 A・B（Phase 4.5-D）
Object.keys(list).forEach(k => (list[k].id = k));
module.exports = { list, planner, fixed, onAlly, novice, turtle, worth, FIX };
