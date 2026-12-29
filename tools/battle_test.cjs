/* 戦いの約束ごとを たしかめる： node tools/battle_test.cjs
 * v0.3.1 で なおしたこと（眠りから 覚めない・体力が 際限なく ふえる・凍ったまま 攻撃する）と、
 * 止める手への なれ・リブラの空腹・息をつく が、決めたとおりに はたらくかを 見る。画面は つかわない。 */
const path = require('path'), { loadGame } = require(path.join(__dirname, '../lab/battle-balance-phase4-5/src/game.cjs'));
const HV = loadGame({ main: 1 }), B = HV.battle, K = B.TUNE, ALL = HV.WORD_ORDER; let ok = 0; const bad = [];
const is = (name, a, w) => { if (JSON.stringify(a) === JSON.stringify(w)) ok++; else bad.push(`${name}：${JSON.stringify(a)}（正しくは ${JSON.stringify(w)}）`); };
const fight = (foes, o) => { const S = { exp: HV.gear.NEED[7], eq: { staff: 'mebae', robe: 'seifuku', charm: 'none' }, words: ALL }; const b = B.create(Object.assign({ hero: HV.gear.hero(S), lotta: null, nils: null, foes: [].concat(foes), env: [HV.thing('stone', 'env0', 720, 590, {})], palKnown: true, opt: {} }, o)); b.ents.forEach(e => { if (e.side === 'e') e.hp = e.max = 9999; else if (e.max) e.hp = e.max = 9999; }); b.voice = b.maxVoice = 99; B.plan(b); return b; };
const foe = b => B.foes(b)[0], cast = (b, fx, who) => [...B.castG(b, { who: { id: who || foe(b).id }, fx })], turn = b => { const st = B.enemyAct(b, foe(b)); B.endRound(b); b.voice = 99; return st; };
const STOP = { ice: ['ak', 'non', 'ig'], stun: ['tor'], blind: ['lumi', 'lumi'] };

// 一 とめる手への なれ（カゲヒョウ）
{ const b = fight('kage'); cast(b, STOP.stun); let st = turn(b); is('雷で とまる', [st.k, st.why], ['skip', 'stun']);
  cast(b, STOP.ice); st = turn(b); is('ちがう手（氷）なら つづけて とまる', [st.k, st.why], ['skip', 'ice']); is('二回めで ふりきる ことわり', /止められそうにない/.test(st.note), true);
  for (let i = 1; i <= K.firm; i++) { const h = cast(b, STOP.ice); const f = h.flatMap(q => q.hits || []).find(q => q.firm); is(`ふりきって ${i}巡め：その場で 知らせる`, f && f.firm, 'firm'); is('予告が「凍っている」に ならない', B.blocked(b, foe(b)), ''); st = turn(b); is(`ふりきって ${i}巡め：氷を くだいて動く`, [st.broke, /くだいた/.test(st.pre), !!foe(b).s.ice], ['ice', true, false]); }
  cast(b, STOP.ice); st = turn(b); is('ふりきり・なれが おわれば また とまる', [st.k, st.why], ['skip', 'ice']); }
for (const k of Object.keys(STOP)) { const b = fight('kage'); foe(b).intent = { k: 'hit', n: 5, t: 'fin', reach: 1 }; const step = () => { Object.assign(foe(b).s, { shock: 0, light: 0, wet: 0 }); foe(b).t.shock = 0; foe(b).t.blind = 0; cast(b, STOP[k]); // 雷や光が 体に のこっていると、かけ直しても 変化しないので 消してから
    foe(b).intent = { k: 'hit', n: 5, t: 'fin', reach: 1 }; return turn(b); }; const R = []; for (let i = 0; i < 7; i++) R.push(step().k === 'skip' ? '止' : '動'); is(`おなじ手（${k}）だけなら、なれは つぎの ${K.used}巡`, R.join(''), '止動動止動動止'); }

// 二 でたらめに 三千巡：とらわれたまま うごく相手が いない・だれも 眠りつづけない・体力の上限が きめた倍率を こえない
{ let x = 7; const rnd = n => { x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff; return (x >>> 12) % n; }; // 下の桁は かたよるので 使わない
   let acts = 0, broke = 0, wrong = [], slept = 0, top = 0;
  for (const k of ['dake', 'hino', 'shika', 'yoroi', 'libra', 'kage', 'axel', 'mogu', 'kaeru', 'usagi']) for (let g = 0; g < 10; g++) {
    const b = fight(k), run = {}, m0 = Object.fromEntries(b.ents.filter(e => e.max).map(e => [e.id, e.max]));
    for (let t = 0; t < 30 && foe(b); t++) {
      const n = 1 + rnd(3), fx = rnd(2) ? Object.values(STOP).concat([['sil'], ['ruf'], ['som', 'som']])[rnd(6)] : Array.from({ length: n }, () => [rnd(3) ? null : 'non', ALL.filter(w => w !== 'non')[rnd(ALL.length - 1)]]).flat().filter(Boolean), sp = { who: { id: rnd(4) ? foe(b).id : 'fin' }, fx }; if (!B.check(b, sp)) B.cast(b, sp);
      for (const u of B.foes(b)) { const held = { ice: u.s.ice, stun: u.t.stun, bind: u.t.bind, sleep: u.s.sleep }, st = B.enemyAct(b, u); if (!st || ['skip', 'idle'].includes(st.k)) continue; acts++; if (st.pre) broke++; if (held.sleep || ((held.ice || held.stun || held.bind) && !st.pre)) wrong.push(k + JSON.stringify(held) + st.k); }
      B.endRound(b); b.voice = 99; b.eaten = {}; b.ents.forEach(e => { if (!e.max) return; e.hp = Math.max(e.hp, 500); run[e.id] = e.s.sleep ? (run[e.id] || 0) + 1 : 0; slept = Math.max(slept, run[e.id]); if (m0[e.id]) top = Math.max(top, e.max / m0[e.id]); });
    } }
  is('とらわれたまま、ことわりなく うごいた', wrong.slice(0, 3), []); is(`むりやり動いた例が ある（${broke}／${acts}回）`, broke > 20, true); is(`眠りは 四巡以上 つづかない（最長 ${slept}巡）`, slept <= 4, true); is(`体力の上限は 3.1倍まで（最大 ${top.toFixed(2)}倍）`, top < 3.1, true); }

// 三 眠りから 覚める（なにも しなくても）／大きく・小さくを くり返しても 体力は ふえつづけない
{ const b = fight('dake'), f = B.get(b, 'fin'); f.s.sleep = 1; f.t.sleep = K.sleepLen; let n = 0; while (f.s.sleep && n < 20) { B.endRound(b); n++; } is('フィンの眠り', n, K.sleepLen); }
for (const [how, fx] of [['水', ['ak']], ['言葉', ['non', 'som']]]) { const b = fight('kage'), u = foe(b); u.s.sleep = 1; u.t.sleep = 3; cast(b, fx); const up = !u.s.sleep, R = []; turn(b); for (let i = 0; i < K.awake + 1; i++) { u.hp = 1; u.s.fire = u.s.wet = u.s.cold = 0; cast(b, ['som', 'som']); R.push(u.s.sleep ? '眠' : '×'); turn(b); } is(`${how}で 起きた相手も、つぎの ${K.awake}巡は 眠らない`, [up, R.join('')], [true, '×'.repeat(K.awake) + '眠']); }
{ const b = fight('kage'), f = B.get(b, 'fin'), m = f.max; cast(b, ['gran'], 'fin'); const one = f.max; for (let i = 0; i < 20; i++) { cast(b, ['non', 'gran', 'gran'], 'fin'); } is('大きくは 一度だけ 上限が ふえる', [one > m, f.max], [true, one]); }

// 四 リブラの空腹と、息をつく
{ const b = fight('libra'), u = foe(b), R = []; for (let i = 0; i < 4; i++) { b.last = null; u.intent = { k: 'eat', n: 0 }; const st = B.enemyAct(b, u); R.push([u.m.rage, !!st.hungry && /おなか/.test(st.hungry)]); } is('食べる言葉が ない：25%ずつ、75%まで', R, [[.25, true], [.5, true], [.75, true], [.75, true]]);
  b.last = 'ig'; u.intent = { k: 'eat', n: 0 }; let st = B.enemyAct(b, u); is('食べれば もとに もどり、それも 知らせる', [u.m.rage, /おさまった/.test(st.hungry)], [0, true]); b.eaten = {}; b.gold = ['ig']; b.last = 'ig'; u.intent = { k: 'eat', n: 0 }; st = B.enemyAct(b, u); is('かみ切れない ときも 空腹', [st.k, u.m.rage, /おなか/.test(st.hungry)], ['eatfail', .25, true]); }
{ const b = fight('kage'); const q = [B.breathe(b)]; B.endRound(b); q.push(B.breathe(b)); B.endRound(b); B.endRound(b); q.push(B.breathe(b)); is('息をつく：つづけると 身がまえられない', q.map(z => !!z.brace), [true, false, true]); }
bad.forEach(t => console.log('✗ ' + t)); console.log(`${bad.length ? '✗' : '✓'} 成功 ${ok} 失敗 ${bad.length}`); process.exit(bad.length ? 1 : 0);
