/* 一戦を すばやく進める台。
 * ダメージも状態変化も行動の選びかたも、本編の battle.js（HV.battle）を そのまま呼ぶ。ここに独自の計算式はない。
 * ここで書いているのは「手番の受けわたし」だけで、本編 fight.js の F.start / round / play と同じ順に並べてある：
 *   フィン → （終わり判定）→ ロッタ → 判定 → ニルス → 判定 → 呼びだした仲間 → 判定 → 相手（一体ごとに判定）→ ときが すすむ → 判定
 * リブラの段階移行（story.js libra().onTurn / after1）は、数字に関わる部分だけを LIBRA に写した。
 * 写しが 本物とずれていないことは tools/parity.cjs（本物の fight.js・story.js と突きあわせ）で確かめる。 */
const ENVDEF = { stone: ['stone', '石'], rock: ['rock', '岩'], puddle: ['puddle', '水たまり'], bush: ['bush', 'しげみ'], lamp: ['rlamp', 'ランプ'], barrel: ['barrel', '樽'], log: ['log', '丸太'], bookpile: ['bookpile', '本の山'], can: ['can', 'じょうろ'] };
const SPOT = [[720, 590], [810, 500], [650, 490], [850, 610]];

/* spec: { foes, env, solo, scale, noFlee, carry, first(はじめての相手か) , S:{exp,eq,words,items,ami} } */
function start(HV, spec) {
  const B = HV.battle, S = spec.S, hero = HV.gear.hero(S), lv = hero.lv, solo = spec.solo;
  const fresh = spec.first === false ? [] : [...new Set(spec.foes)].filter(k => HV.beasts[k].see);
  const env = (spec.env || ['stone']).map((k, i) => { const e = ENVDEF[k] || [k, HV.things[k].name]; return HV.thing(e[0], 'env' + i, SPOT[i][0], SPOT[i][1], k === 'puddle' ? { size: 1 } : {}); });
  const b = B.create({ hero, lotta: solo ? null : HV.gear.lotta(lv), nils: solo ? null : HV.gear.nils(lv), foes: spec.foes, env, palKnown: !!S.ami, scale: spec.scale, help: spec.help, opt: { noFlee: spec.noFlee, look: !solo && fresh.length, stale: S.words.length >= 4 } });
  b.ents.forEach(e => { if (e.d.person && e.side === 'a') e.d = Object.assign({}, HV.things[e.kind], { hp: e.max, noShadow: 0 }); });
  (spec.carry || []).forEach((q, i) => { const e = b.ents.filter(z => z.side === 'e')[i]; if (!e || !q) return; Object.assign(e.s, q.s); e.size = Math.max(0, e.size0 + (q.size || 0)); if (q.dmg) e.hp = Math.max(1, e.hp - q.dmg); if (e.s.up && !e.d.flyer) e.t.up = 2; if (e.s.fire && !e.d.fireBody) e.t.fire = 2; if (e.s.ice) e.t.ice = 1; if (e.s.sleep) e.t.sleep = 2; });
  B.plan(b);
  const f = { HV, b, words: S.words.slice(), items: Object.assign({ pan: 0, drop: 0, kona: 0 }, S.items), used: { pan: 0, drop: 0, kona: 0 }, spec, over: null };
  turnStart(f); return f;
}

const LIBRA = {
  onTurn(f) {
    const { HV, b, words } = f, B = HV.battle, u = B.foes(b)[0], gate = (HV.TUNE && HV.TUNE.libraGate) || .55;
    if (!u || u.m.phase2 || u.m.fed || (u.hp > u.max * gate && !u.m.tasted)) return;
    u.m.phase2 = 1; u.m.n = 0; b.eaten = {}; b.gold = words.slice(); b.voice = b.maxVoice;
    B.party(b).forEach(e => { e.hp = Math.min(e.max, e.hp + Math.round(e.max * ((HV.TUNE && HV.TUNE.libraHeal) || .4))); }); B.plan(b); f.phase2At = b.turn;
  },
  after1(f) { const u = f.b.ents.find(e => e.kind === 'libra'); return u && (u.m.fed || u.hp <= 1) ? 'win' : null; },
};
const isLibra = f => f.spec.foes.includes('libra');
function turnStart(f) { if (isLibra(f)) LIBRA.onTurn(f); }

function clone(f) { return Object.assign({}, f, { b: f.HV.battle.clone(f.b), items: Object.assign({}, f.items), used: Object.assign({}, f.used) }); }
const done = f => (isLibra(f) && LIBRA.after1(f)) || f.HV.battle.outcome(f.b);

/* フィンの一手 act：{k:'cast',sp} / {k:'breath'} / {k:'item',i} / {k:'flee'} / {k:'none'}（なにもしない：比べるためだけに使う）
 * obs：手番の前後で 呼ばれる みはり（計測用。なくても動く） */
function finAct(f, act, obs) {
  const { HV, b } = f, B = HV.battle, fin = B.get(b, 'fin');
  if (fin.s.sleep || fin.s.ice) { act = { k: 'skip', why: fin.s.ice ? 'ice' : 'sleep' }; if (fin.s.ice) { fin.s.ice = 0; fin.t.ice = 0; } }
  if (act.stance) b.stance = act.stance;
  let info = null;
  if (act.k === 'cast') { const er = B.check(b, act.sp); if (er) throw new Error('唱えられない手：' + er + ' ' + JSON.stringify(act.sp)); info = B.cast(b, act.sp); }
  else if (act.k === 'breath') info = B.breathe(b);
  else if (act.k === 'item') {
    if (!f.items[act.i]) throw new Error('もっていない道具：' + act.i); f.items[act.i]--; f.used[act.i]++;
    if (act.i === 'pan') B.party(b).forEach(u => { u.hp += Math.min((HV.TUNE && HV.TUNE.pan) || 18, u.max - u.hp); });
    else if (act.i === 'drop') b.voice += Math.min((HV.TUNE && HV.TUNE.drop) || 12, b.maxVoice - b.voice);
    else B.foes(b).forEach(u => { u.t.blind = 1; });
  }
  obs && obs('fin', act, info); return act;
}
function rest(f, obs) {
  const { HV, b } = f, B = HV.battle; let r;
  if ((r = done(f))) return r;
  for (const k of ['lotta', 'nils']) { if (!B.get(b, k)) continue; const st = B.friendAct(b, k, B.autoFriend(b, k)); if (st) { obs && obs(k, st); if ((r = done(f))) return r; } }
  const S = B.allyActs(b); if (S.length) obs && obs('ally', S); if ((r = done(f))) return r;
  obs && obs('before-foes');
  for (const u of B.foes(b)) { if (u.gone) continue; const st = B.enemyAct(b, u); if (st) obs && obs('foe', st, u); if ((r = done(f))) return r; }
  const tm = B.endRound(b); obs && obs('time', tm); return done(f);
}
// 一巡。終わったら 'win' / 'lose' / 'flee'、つづくなら null
function round(f, act, obs) {
  f.rounds = f.b.turn;
  if (act.k === 'flee') return (f.over = 'flee');
  finAct(f, act, obs); const r = rest(f, obs);
  if (r) return (f.over = r); turnStart(f); return null;
}
/* 画面の予告に 出ている数字。いまの本編（Phase 4.5-C から）は B.threat が そのときの状態で 出す。V0〜V4 は 予告を つくったときの数字が そのまま のこる */
const told = (B, e) => B.threat ? B.threat(e) : (e.intent && e.intent.n) || 0;
module.exports = { start, round, finAct, rest, clone, done, turnStart, told, LIBRA, ENVDEF };
