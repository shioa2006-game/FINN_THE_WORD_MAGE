/* 相手の攻撃力の補正が「いちどだけ」かかるかを たしかめる： node tools/attack_test.cjs
 *
 * 決まりごと（Phase 4.5-C）
 *   予告（u.intent.n）は、補正を かける前の もとの力。大小・うとうと・おそい・ひえ は、
 *   画面に見せるときと 当てるときに、そのときの状態で いちどだけ かける（B.threat・B.enemyAct）。
 * 直す前は、予告を つくるときと 当てるときの 両方で かけていて、大きい相手は 1.4倍でなく 1.96倍だった。
 * 正しい値は battle.js の式を 使わずに、下の表から 出す（同じまちがいを 二つの場所で しないため）。 */
const fs = require('fs'), path = require('path');
const { loadGame, ROOT } = require(path.join(__dirname, '../lab/battle-balance-phase4-5/src/game.cjs'));
const HV = loadGame({ main: 1 }), B = HV.battle, KINDS = Object.keys(HV.beasts).filter(k => HV.beasts[k].plan);
let ok = 0; const bad = [];
const is = (name, a, w) => { if (JSON.stringify(a) === JSON.stringify(w)) ok++; else bad.push(`${name}：${JSON.stringify(a)}（正しくは ${JSON.stringify(w)}）`); };

const STATES = {
  'もとのまま': [1, () => {}],
  '大きい': [1.4, u => { u.size = u.size0 + 1; }],
  'とても大きい': [1.4, u => { u.size = u.size0 + 2; }],
  '小さい': [.6, u => { u.size = u.size0 - 1; }],
  'とても小さい': [.35, u => { u.size = u.size0 - 2; }],
  'うとうと': [.5, u => { u.t.drowsy = 2; }],
  'おそい': [.7, u => { u.t.slow = 2; }],
  'ひえ': [.7, u => { u.t.cold = 2; }],
  'おそくて ひえ': [.7, u => { u.t.slow = 2; u.t.cold = 2; }],
  '大きくて うとうと': [1.4 * .5, u => { u.size = u.size0 + 1; u.t.drowsy = 2; }],
  '小さくて ひえ': [.6 * .7, u => { u.size = u.size0 - 1; u.t.cold = 2; }],
};
const plain = u => { u.size = u.size0; u.t.drowsy = u.t.slow = u.t.cold = 0; };
const pain = (n, k) => Math.max(1, Math.round(n * k));

function open(kind, pals) {
  const S = { exp: HV.gear.NEED[7], eq: { staff: 'mebae', robe: 'seifuku', charm: 'none' }, words: HV.WORD_ORDER };
  const b = B.create({ hero: HV.gear.hero(S), lotta: pals ? HV.gear.lotta(7) : null, nils: pals ? HV.gear.nils(7) : null, foes: [kind], env: [], palKnown: true, opt: {} });
  b.ents.forEach(e => { if (e.max) e.hp = e.max = 9999; }); b.voice = b.maxVoice = 99; return b;
}
/* 行動ひとつぶん。turn・phase2・rage で その相手の すべての行動を まわる。before … 予告の前、after … 予告のあと */
function strikeOnce(kind, c, before, after) {
  const b = open(kind, 1), u = B.foes(b)[0]; b.turn = c.turn; if (u.kind === 'libra') Object.assign(u.m, { n: c.turn - 1, phase2: c.phase2, rage: c.rage }); if (c.charge) u.m = Object.assign(u.m || {}, { charge: 1 });
  before(u); B.plan(b); const it = Object.assign({}, u.intent); after(u); if (it.k === 'breath') { if (u.d.stormBody) u.s.shock = 1; if (u.d.fireBody) u.s.fire = 1; }
  const told = B.threat ? B.threat(u) : it.n, st = B.enemyAct(b, u); return { k: it.k, told, dmg: [...new Set(st.hits.filter(h => h.ev === 'hit').map(h => h.dmg))], n: st.hits.filter(h => h.ev === 'hit').length };
}

// 一 十四種の相手の すべての行動 × 十一の状態。予告の前から・予告のあとで・予告のあとに もどる
let acts = 0; const seen = {};
for (const kind of KINDS) {
  const cases = []; for (let turn = 1; turn <= 4; turn++) for (const phase2 of kind === 'libra' ? [0, 1] : [0]) for (const rage of kind === 'libra' ? [0, .25, .5, .75] : [0]) for (const charge of kind === 'usagi' ? [0, 1] : [0]) cases.push({ turn, phase2, rage, charge });
  for (const c of cases) {
    const base = strikeOnce(kind, c, () => {}, () => {}); if (!base.n) continue; const N = base.dmg[0]; (seen[kind] = seen[kind] || {})[base.k] = 1;
    for (const [name, [k, put]] of Object.entries(STATES)) {
      const at = `${HV.beasts[kind].name} ${base.k} ${JSON.stringify(c)} ${name}`, want = [pain(N, k)];
      let r = strikeOnce(kind, c, put, () => {}); is(at + '（予告の前から）', [r.dmg, r.told], [want, want[0]]);
      r = strikeOnce(kind, c, () => {}, put); is(at + '（予告のあとで）', [r.dmg, r.told], [want, want[0]]);
      r = strikeOnce(kind, c, put, plain); is(at + '（予告のあとに もどる）', [r.dmg, r.told], [[N], N]); acts += 3;
    }
  }
}
is('攻撃する相手を すべて 見た', Object.keys(seen).sort(), KINDS.slice().sort());
is('ふつうの攻撃・全員への攻撃・食べる攻撃を 見た', [...new Set(Object.values(seen).flatMap(o => Object.keys(o)))].sort(), ['breath', 'eat', 'hit']);

// 二 ほんとうの呪文で。かけた巡も、状態が のこっている つぎの巡も、いちどだけ
const now = u => (u.size > u.size0 ? 1.4 : u.size0 - u.size > 1 ? .35 : u.size < u.size0 ? .6 : 1) * (u.t.drowsy ? .5 : 1) * (u.t.slow || u.t.cold ? .7 : 1);
for (const [say, fx] of [['グラン', ['gran']], ['ノン・グラン', ['non', 'gran']], ['ソム', ['som']], ['ノン・イグ', ['non', 'ig']], ['ノン・ルフ', ['non', 'ruf']]]) {
  const b = open('kage'), u = B.foes(b)[0], R = [], W = []; b.turn = 1; const go = () => { u.intent = { k: 'hit', t: 'fin', n: 50, reach: 1 }; };
  go(); B.cast(b, { who: { id: u.id }, fx }); const k = now(u); for (let i = 0; i < 2; i++) { W.push(pain(50, now(u))); R.push(B.enemyAct(b, u).hits[0].dmg); B.endRound(b); go(); }
  is(`${say}が 効いている（×${k}）`, k !== 1, true); is(`${say}：かけた巡と つぎの巡`, R, W);
}

// 三 でたらめな 戦い。仲間に かばわれる・身がまえる・石になる なども ふくめ、どの一撃も 予告の数字から 出した痛みと同じ
{ let x = 11; const rnd = n => { x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff; return (x >>> 12) % n; }, W = HV.WORD_ORDER.filter(w => w !== 'non'), wrong = []; let hits = 0, odd = 0;
  for (const kind of KINDS) for (let g = 0; g < 14; g++) {
    const b = open(kind, 1); for (let t = 0; t < 24 && B.foes(b).length; t++) {
      const fx = Array.from({ length: 1 + rnd(3) }, () => [rnd(3) ? null : 'non', W[rnd(W.length)]]).flat().filter(Boolean), sp = { who: { id: rnd(5) ? B.foes(b)[0].id : ['fin', 'lotta', 'nils'][rnd(3)] }, fx };
      if (!rnd(6)) B.breathe(b); else if (!B.check(b, sp)) B.cast(b, sp); if (rnd(2) && B.party(b).length) B.party(b)[rnd(B.party(b).length)].t.guard = 1;
      for (const u of B.foes(b)) {
        const it = u.intent; if (!it) continue; const want = pain(it.n || (it.k === 'eat' ? 2 : 0), now(u)), c = B.clone(b), st = B.enemyAct(b, u); if (!st) continue;
        st.hits.filter(h => h.ev === 'hit').forEach(h => { hits++; if (now(u) !== 1) odd++; const d = B.strike(c, B.get(c, h.id), want, {}); if (d !== h.dmg) wrong.push(`${kind} ${it.k} ${h.dmg}≠${d}`); });
      }
      B.endRound(b); b.voice = 99; b.ents.forEach(e => { if (e.max && !e.gone) e.hp = Math.max(e.hp, 900); });
    }
  }
  is('でたらめな戦いの 一撃', wrong.slice(0, 4), []); is(`補正の かかった一撃が じゅうぶん ある（${odd}／${hits}）`, odd > 100, true); }

// 四 書きかたの決まり。予告を つくる側では 補正しない。見せる側は もとの力を そのまま 出さない
const src = f => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
is('bestiary.js は 補正を かけない', src('bestiary.js').match(/atkOf|B\.threat/g), null);
is('fight.js の予告は B.threat を 見せる（もとの力を そのまま 出さない）', [/B\.threat\(u\)/.test(src('fight.js')), /\bit\.n\b/.test(src('fight.js'))], [true, false]);

bad.slice(0, 12).forEach(t => console.log('✗ ' + t)); if (bad.length > 12) console.log(`　ほか ${bad.length - 12}件`);
console.log(`${bad.length ? '✗' : '✓'} 成功 ${ok} 失敗 ${bad.length}（${KINDS.length}種・状態つき ${acts}行動）`); process.exit(bad.length ? 1 : 0);
