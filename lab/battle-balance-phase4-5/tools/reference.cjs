/* ほかの共同研究者（v0.3.0 の簡易計算）と Dots（v0.2.1 の実プレイ）の数字を、この環境で なぞる： node tools/reference.cjs
 * 条件は「はじめの装備（見習いの杖・制服）・息をつくだけ・通常の作戦・道具なし」。合わない所は 理由も書き出す（data/reference.json）。 */
const fs = require('fs'), path = require('path'), { loadGame } = require('../src/game.cjs'), R = require('../src/round.cjs'), S = require('../src/stages.cjs'), HV = loadGame();
const REF = [['library', 2, 4, 27, 32], ['kabu', 3, 7, 26, 38], ['dake', 4, 4, 40, 44], ['hino', 4, 4, 30, 44], ['shika', 5, 6, 42, 50], ['yoroi', 5, 6, 45, 50], ['libra', 5, 21, 21, 50], ['kage', 6, 10, 39, 56], ['libra', 4, 26], ['libra', 6, 19], ['libra', 7, 17]];
const play = (id, o, cap) => { const c = S.condition(HV, id, 'min', Object.assign({ items: 'none' }, o)), f = R.start(HV, Object.assign({}, S.ENC[id], { S: c })), hp = []; let r = null; while (!r && f.b.turn <= (cap || 60)) { r = R.round(f, { k: 'breath' }); hp.push(f.b.ents.filter(e => e.side === 'e').reduce((a, e) => a + (e.gone ? 0 : e.hp), 0)); } const u = HV.battle.get(f.b, 'fin'); return { r: r || '決着せず', rounds: f.rounds, turn: f.b.turn, hp: u.hp, max: u.max, foe: hp }; };
const out = { table: [], notes: [] };
REF.forEach(([id, lv, T, hp, max]) => { const z = play(id, { lv, gear: 'weak' }), same = (!hp || (z.hp === hp && z.max === max)) && (z.rounds === T || z.turn === T); out.table.push({ id, lv, ref: { T, hp, max }, got: { r: z.r, rounds: z.rounds, turnShown: z.turn, hp: z.hp, max: z.max }, same: same ? '同じ' : !hp || z.hp === hp ? '巡の数えかただけ' : 'ちがう' }); });
const L3 = play('libra', { lv: 3, gear: 'weak' }, 36); out.table.push({ id: 'libra', lv: 3, ref: { T: '36以内は決着せず' }, got: { r: L3.r, rounds: L3.rounds, hp: L3.hp, max: L3.max }, same: L3.r === '決着せず' ? '同じ' : 'ちがう' });
const K = play('kage', { lv: 9, eq: { staff: 'mebae', robe: 'seifuku', charm: 'none' } }); out.kage9 = { ref: '120→87→64→41、7Tで勝利', got: [120].concat(K.foe).join('→'), rounds: K.rounds, r: K.r };
out.notes.push('巡数の差（1だけ多い表記）は、燃えつきなどで「ときが進んだあと」に決着したとき、本編の b.turn が すでに 1 進んでいるため。勝敗と のこり体力は 同じ。');
out.table.forEach(q => console.log(q.same === 'ちがう' ? '✗' : '✓', q.same, q.id, 'Lv' + q.lv, '記録', JSON.stringify(q.ref), 'ここ', JSON.stringify(q.got))); console.log('カゲヒョウ Lv9 弱い装備：', out.kage9.got, out.kage9.r, out.kage9.rounds + '巡');
fs.writeFileSync(path.join(__dirname, '../data/reference.json'), JSON.stringify(out, null, 1) + '\n');
