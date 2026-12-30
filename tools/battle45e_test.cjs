/* Phase 4.5-E　node tools/battle45e_test.cjs
 * 本編を直接読み、攻撃の予告、実際に失った体力、行動の記録を独立した期待値で照合する。
 * 画面の操作は別の検査。攻撃や体力の境界値に限り、その巡の状態を直接指定する。 */
'use strict';
const assert = require('node:assert/strict');
const { loadGame } = require('../lab/battle-balance-phase4-5/src/game.cjs');
const HV = loadGame({ main: 1 }), B = HV.battle;
let count = 0;
function check(name, actual, expected) {
  // 本編の配列は別の VM で作られ、プロトタイプが異なる。
  assert.deepEqual(structuredClone(actual), expected, name);
  count++;
}

function fight(kind, { scale = 1, help = false, friends = false, hp = 100, lv = 6, look = false } = {}) {
  const b = B.create({
    hero: { hp, lv, voice: 99, breath: 10, power: 8 }, foes: [kind], scale, help, opt: { look },
    lotta: friends && HV.gear.lotta(lv), nils: friends && HV.gear.nils(lv),
  });
  const u = B.foes(b)[0], f = B.get(b, 'fin');
  const cast = (words, id = u.id) => B.cast(b, { who: { id }, fx: words.split(' ') });
  const act = () => B.enemyAct(b, u);
  const next = () => B.endRound(b);
  const hit = n => { u.intent = { k: 'hit', n, t: 'fin' }; };
  const nils = () => B.autoFriend(b, 'nils');
  return { b, u, f, cast, act, next, hit, nils };
}

// 変更対象以外の基本値と、全員の最大HPを固定する。
const stats = {
  mokujin: [18, 4], hokori: [10, 3], shimi: [20, 4], usagi: [20, 5], kaeru: [22, 4],
  kabu: [11, 3], dake: [40, 8], hino: [44, 8], mogu: [42, 10], shika: [180, 14],
  yoroi: [100, 16], libra: [280, 25], axel: [44, 5], kage: [220, 40],
};
for (const [kind, want] of Object.entries(stats)) {
  const { u } = fight(kind);
  check(kind + ' の初期値', [u.max, u.atk], want);
}

// 初戦の休みと各再戦段階。大技の属性は命中後の状態まで見る。
for (const [scale, max, atk, big] of [[1,44,5,0], [1.3,57,9,22], [1.6,70,14,34], [1.9,84,21,50], [2.2,97,26,62]]) {
  const { u, f, act, next } = fight('axel', { scale });
  check('アクセルの段階 ' + scale, [u.max, u.atk, act().k], [max, atk, big ? 'charge' : 'idle']);
  next();
  check('アクの予告 ' + scale, [!!u.intent.big, u.intent.w, B.threat(u)], [!!big, 'ak', big || 6]);
  check('アクの結果 ' + scale, [act().hits[0].dmg, !!f.s.wet, !!f.s.fire], [big || 6, true, false]);
}

// 強い攻撃を止める二つの時点。ためる間の足止めと発動時の足止めを区別する。
for (const [kind, n] of [['shika',30], ['yoroi',43], ['kage',88], ['axel',62]]) {
  const opts = { scale: kind === 'axel' ? 2.2 : 1 };
  for (const why of ['ice', 'stun', 'bind']) {
    const { b, u, act, next } = fight(kind, opts);
    // シカへのアクは放電も起こすので、純粋な足止めだけをここで指定。
    if (why === 'ice') u.s.ice = 1;
    else u.t[why] = 1;
    const whyShown = B.blocked(b, u), st = act();
    check(kind + ' ため ' + why, [whyShown, st.why, !!st.kept, /たまっていく/.test(st.note)], [why, why, true, true]);
    next();
    check(kind + ' 発動 ' + why, [B.threat(u), act().hits[0].dmg], [n, n]);
  }
  const { f, act, next, cast } = fight(kind, opts);
  act(); next();
  cast('tera');
  check(kind + ' 大技の番に石化', [act().why, f.hp], ['bind', 100]);
  const air = fight(kind, opts);
  air.cast('ruf'); air.act(); air.next();
  check(kind + ' 浮遊しても次が大技', B.threat(air.u), n);
}
{
  const q = fight('mogu');
  q.next(); q.cast('ak non ig'); q.act(); q.next();
  check('対象外のイワモグラはため直す', q.u.intent.k, 'charge');
  const deer = fight('shika');
  deer.cast('ak'); deer.act(); deer.next();
  check('角から雷を逃がして気絶させるとため直す', [!!deer.u.s.shock, deer.u.intent.k], [false, 'charge']);
  deer.act(); deer.next(); deer.cast('non tor');
  const st = deer.act();
  check('落雷の直前に雷を抜くと不発', [st.k, st.hits.length], ['skip', 0]);
}
for (const [kind, words] of [['yoroi','som som'], ['shika','ak sana'], ['kage','non nil ami']]) {
  const { b, u, cast } = fight(kind);
  cast(words);
  check(kind + ' 穏やかな解決', [B.outcome(b), u.gone], ['win', 'calm']);
}

// 救済は敵側で一度だけ。リブラの通常時と後半、空腹、単体と全体、守りを含む。
for (const [phase2, index, rage, base, targets] of [
  [0,1,0,31,1], [0,2,0,28,3], [1,2,0,40,1], [1,0,0,36,3], [1,0,.75,63,3],
]) {
  for (const help of [false, true]) {
    const { b, u, act } = fight('libra', { help, friends: true });
    Object.assign(u.m, { phase2, n: index, rage });
    B.plan(b);
    const told = B.threat(u), expected = help ? Math.round(base * .4) : base;
    const hits = act().hits;
    check('リブラ ' + [phase2, index, rage, help], [u.intent.n, told, ...hits.map(h => h.dmg)],
      [base, expected, ...Array(targets).fill(expected)]);
  }
}
{
  const { b, f, u, act, cast } = fight('libra', { help: true });
  u.m.n = 1; B.plan(b);
  cast('non gran');
  // 31×0.6×0.4 は7。0.6倍の直後にも丸めると8になってしまう。
  check('救済と縮小の丸め', [B.threat(u), act().hits[0].dmg, f.hp], [7, 7, 93]);
  const duel = fight('axel', { scale: 2.2, help: true });
  duel.act(); duel.next();
  duel.f.t.guard = 1;
  check('救済後に防御', [B.threat(duel.u), duel.act().hits[0].dmg, !!duel.f.s.wet], [25, 18, true]);
}

// ふんばりは敵の攻撃で体力が尽きる場合に限り、直前の体力で判断する。
for (const [hp, start, n, end, grit] of [
  [100,80,80,15,true], [100,79,79,0,false], [100,80,79,1,false],
  [53,43,88,8,true], [53,42,42,0,false], [100,100,200,15,true],
]) {
  const { b, f, hit, act } = fight('kage', { hp });
  f.hp = start; hit(n);
  const h = act().hits[0];
  check('ふんばり ' + [hp,start,n], [f.hp, h.dmg, !!h.grit, !!h.down, !!f.down, B.outcome(b)],
    [end, start - end, grit, !end, !end, end ? null : 'lose']);
}
{
  const { u, f, act, hit, b } = fight('kage', { friends: true });
  u.intent = { k: 'breath', n: 120 };
  check('全員への攻撃でフィンだけ残る', [act().hits.filter(h => h.grit).length, B.party(b).map(g => g.id), f.hp], [1, ['fin'], 15]);
  hit(20); act();
  check('続く一撃で敗北', B.outcome(b), 'lose');
  const own = fight('kage');
  B.strike(own.b, own.f, 300, { mine: 1 });
  check('自分の攻撃は対象外', B.outcome(own.b), 'lose');
  const helped = fight('kage', { hp: 40, help: true });
  helped.act(); helped.next();
  check('救済後に致死量を下回ればふんばりなし', [helped.act().hits[0].dmg, helped.f.hp], [35, 5]);
}

// ニルスの判断と実際の残量。休みは原因別に別々に進める。
for (const [look, n, all, rests] of [[false,12,false,true], [true,11,false,false], [false,28,true,false]]) {
  const { b, u, nils, act, next, hit } = fight('kage', { friends: true, look });
  if (all) u.intent = { k: 'breath', n };
  else hit(n);
  check('ニルスの防御 ' + n, nils(), 'guard');
  B.friendAct(b, 'nils', nils());
  check('防御で3割軽減 ' + n, act().hits[0].dmg, Math.round(n * .7));
  next(); hit(12);
  check('防御の次の巡 ' + n, nils(), rests ? 'sneak' : 'guard');
  next(); hit(12);
  check('防御から2巡後 ' + n, nils(), 'guard');
}
{
  const { b, next, hit, nils } = fight('kage', { friends: true, help: true });
  hit(28); // 4割で11
  check('救済の予告で防御を判断する', nils(), 'sneak');
  b.stance = 'watch';
  B.friendAct(b, 'nils', nils());
  next(); b.stance = 'fight'; hit(30); // 4割で12
  check('手を出さない作戦で小さな攻撃を防いだ次の巡', nils(), 'guard');
}
for (const lv of [3,6,9]) {
  const { b, f, nils, hit, next } = fight('kage', { lv, friends: true });
  hit(11); f.hp = 46;
  check('予告11、HP46%では攻撃', nils(), 'sneak');
  f.hp = 45;
  check('HP45%で回復', nils(), 'heal');
  check('回復量 Lv' + lv, B.friendAct(b, 'nils', nils()).hits[0].heal, 6 + lv);
  for (let i = 1; i <= 3; i++) {
    next(); hit(11); f.hp = 45;
    check('回復から' + i + '巡後', nils(), i < 3 ? 'sneak' : 'heal');
  }
}

// 助けを借りた戦いでの眠りと成長。昔の不具合の再発を検出する。
{
  const { u, f, cast, act, next } = fight('kage', { help: true });
  cast('som som');
  for (let i = 0; i < 2; i++) {
    check('眠ればため直し', [act().why, u.intent.k], ['sleep', 'charge']);
    next();
  }
  check('2巡後に目が覚める', [!!u.s.sleep, u.intent.k], [false, 'charge']);
  for (const e of [u, f]) {
    const max = e.max;
    cast('gran', e.id);
    for (let i = 0; i < 10; i++) { cast('non gran gran', e.id); next(); }
    check(e.id + ' 大小を繰り返しても最大HPの伸びは1回', e.max, max + Math.round(max / 4));
  }
}
console.log('Phase 4.5-E　戦闘規則 ' + count + '件合格');
