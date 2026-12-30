/* V5 は いまの本編と 同じか／V6〜V9 の差しかえは 1か所ずつ 見つかるか、値は 意図どおりか： node tools/neutral_d.cjs [案…] */
const { loadGame, patched, raw } = require('../src/game.cjs'), V = require('../src/variants.cjs'), D = require('../src/v45d.cjs'); let bad = 0;
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : ['V5', 'V6', 'V7', 'V8', 'V9'].filter(k => V.DEFS[k])) {
  const v = V.get(id), HV = loadGame(v), K = HV.battle.TUNE, n = ['battle.js', 'bestiary.js'].filter(f => patched(f, v.patches, 0, D.AT) !== raw(f, 0, D.AT)), hp = Object.keys(D.HP).filter(k => HV.beasts[k].hp !== D.HP[k]);
  const N = v.values.nils, want = [N.guard, N.guardAt, N.guardRest, N.heal[0], N.heal[1], N.healAt, N.healRest], got = [K.guard, K.guardAt, K.guardRest || 0, K.heal[0], K.heal[1], K.healAt, K.healRest], ng = JSON.stringify(want) !== JSON.stringify(got) || hp.length || (id === 'V5' && n.length); if (ng) bad++;
  console.log(`${ng ? '✗' : '✓'} ${id} 差しかえ ${v.patches.length}か所（${n.join('・') || 'なし'}）　ニルス ${got.join('/')}　体力の変更 ${hp.join() || 'なし'}　力 ${Object.keys(D.HP).map(k => k + ' ' + HV.beasts[k].atk).join('・')}`);
}
// 足した規則が、資料に書いたとおりに うごくか（案ごと）
const S = require('../src/stages.cjs'), HVs = {}, fight = (id, foes, o) => { const HV = HVs[id] || (HVs[id] = loadGame(V.get(id))), B = HV.battle, c = S.condition(HV, 'kage', 'std'), b = B.create(Object.assign({ hero: HV.gear.hero(c), lotta: HV.gear.lotta(c.lv), nils: HV.gear.nils(c.lv), foes, env: [], palKnown: 1, scale: 1, opt: {}, tags: {} }, o)); b.turn = 3; return { B, b, u: B.foes(b)[0], fin: B.get(b, 'fin'), nils: B.get(b, 'nils'), K: B.TUNE }; };
const is = (name, a, w) => { const ok = JSON.stringify(a) === JSON.stringify(w); if (!ok) bad++; console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `：${JSON.stringify(a)}（正しくは ${JSON.stringify(w)}）`}`); };
const hit = (q, n, x) => { q.u.intent = Object.assign({ k: 'hit', n, t: 'fin' }, x); }, tired = (id, n) => { const q = fight(id, ['kage']); hit(q, n); q.B.friendAct(q.b, 'nils', 'guard'); return q.nils.t.tired ? 1 : 0; };
for (const id of ['V7', 'V8', 'V9']) { const at = V.get(id).values.nils.guardAt; is(`${id} ${at}以上を かばうと 休む／${at - 1}では 休まない`, [tired(id, at), tired(id, at - 1)], [1, 0]); const q = fight(id, ['kage']); q.nils.t.tired = 1; hit(q, 60); is(`${id} 休みの巡は かばわない`, q.B.autoFriend(q.b, 'nils'), 'sneak'); }
const down = (id, share, n, help) => { const q = fight(id, ['kage'], { help }); q.fin.hp = Math.ceil(q.fin.max * share); hit(q, n); q.B.enemyAct(q.b, q.u); return [q.fin.down ? 1 : 0, q.fin.hp, q.fin.max]; };
{ const a = down('V9', .8, 500), m = a[2]; is('V9 体力8割いじょうなら 一撃で たおれず 15% のこる', a, [0, Math.round(m * .15), m]); is('V9 8割より 下なら たおれる', down('V9', .75, 500)[0], 1); is('V8 には ふんばりが ない', down('V8', 1, 500)[0], 1); const h = down('V9', 1, 40, 1), f = down('V9', 1, 40); is('V9 手をかりると 痛みが 半分', [f[2] - f[1], h[2] - h[1]], [40, 20]); is('V8 には 手をかりるが ない', (x => x[2] - x[1])(down('V8', 1, 40, 1)), 40); }
const keep = (id, k, set) => { const q = fight(id, [k]); q.u.intent = { k: 'charge', note: '' }; set(q.u); const st = q.B.enemyAct(q.b, q.u); return [st.k, (q.u.m || {}).lag || 0]; }, stun = u => { u.t.stun = 1; };
for (const k of ['shika', 'yoroi', 'kage', 'axel']) { is(`V5 ${k} ためを 止めると ためなおす`, keep('V5', k, stun), ['skip', 1]); is(`V9 ${k} ためは くずれない`, keep('V9', k, stun), ['skip', 0]); }
is('V9 眠らせると ためなおす', keep('V9', 'kage', u => { u.s.sleep = 1; u.t.sleep = 2; }), ['skip', 1]);
process.exit(bad ? 1 : 0);
