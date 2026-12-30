/* 一戦を さいごまで進め、だれが なにをしたかを 数える。
 * 「フィンが その巡に なにもしなかったら どうなっていたか」を、戦況の写しの上で 本編の規則のまま進めて比べ、
 *   仲間の痛みが どれだけ増えたか（連携）／受けるはずの痛みを どれだけ減らしたか（防いだ被害） を出す。
 * くらべるのは その一巡だけ。次の巡まで のこる効きめ（足止めの持ちこし等）は、次の巡の ぶんとして数える。 */
const R = require('./round.cjs');

function play(HV, spec, policy, opt) {
  opt = opt || {}; const f = R.start(HV, spec), B = HV.battle, b = f.b, rng = opt.rng, mem = {}, cap = opt.cap || 40;
  const P = b.ents.filter(e => e.side === 'a').map(e => e.id), E = b.ents.filter(e => e.side === 'e');
  const m = { dmg: { fin: 0, env: 0, burn: 0, lotta: 0, nils: 0, ally: 0, self: 0 }, assist: 0, prevented: 0, heal: { fin: 0, lotta: 0, nils: 0, item: 0 }, guardCut: 0, braceCut: 0, taken: 0, maxHit: 0, foeAct: 0, foeStop: {}, big: 0, bigHit: 0, breath: 0, casts: 0, skips: 0, combo: 0, items: {}, spells: {}, streak: 0, wordsUsed: {},
    // Phase 4.5-D で たした もの（まえの結果の列には 入らない）。大技 ＝ 本編が big の しるしを つけた攻撃と、全員への攻撃
    bigAct: 0, bigStop: 0, bigLand: 0, normAct: 0, guardN: 0, guardHit: 0, healN: 0, charge: 0, chargeStop: 0, finHits: [], roundHp: [] };
  const hp0 = {}, min = {}, max0 = {}; P.forEach(id => { const u = B.get(b, id); hp0[id] = u.hp; min[id] = u.hp; max0[id] = u.max; }); const foe0 = E.reduce((a, e) => a + e.max, 0);
  let palNow = 0, st = 0, lastKey = '', lit = {}, prev, who, litT; const log = opt.log ? [] : null; let row;
  const snap = () => { prev = {}; litT = {}; b.ents.forEach(e => { if (e.max) { prev[e.id] = [e.hp, e.max]; litT[e.id] = e.s.fire ? (e.t.fire || 0) : -1; } }); };
  const deltas = src => { // この手番で うごいた体力を、だれのものか に わける
    let foe = 0, own = 0, up = 0; b.ents.forEach(e => {
      if (!e.max || !prev[e.id]) return; const [h, mx] = prev[e.id], grow = e.max - mx, d = h + Math.max(0, grow) - e.hp;
      if (e.side === 'e') { if (d > 0) foe += d; if (e.s.fire && (litT[e.id] < 0 || (e.t.fire || 0) > litT[e.id])) lit[e.id] = src; }
      else if (!e.summoned || prev[e.id]) { if (d > 0) own += d; else up -= d; }
    }); snap(); return { foe, own, up };
  };
  const mins = () => P.forEach(id => { const u = B.get(b, id); if (u.hp < min[id]) min[id] = u.hp; });
  const text = (e, h) => (h.note || (HV.laws.EV[h.ev] || {}).t || '').replace(/\{n\}/g, e ? e.name : '').replace(/\{w\}/g, '');
  const hitLine = h => { const e = B.get(b, h.id); let s = `${e ? e.name : h.id}${h.dmg ? ` −${h.dmg}` : ''}${h.heal ? ` ＋${h.heal}` : ''}`; if (h.ko) s += '（たおれた）'; else if (h.calm) s += '（おだやかに なった）'; else if (h.flee) s += '（にげていった）'; else if (h.down) s += '（立てない）'; if (h.chain && h.chain.length) s += '［' + h.chain.map(hitLine).join('、') + '］'; return s; };
  const obs = (k, x, y) => {
    if (k === 'fin') {
      const d = deltas('fin'); let env = 0; const hitsOf = [];
      if (x.k === 'cast') { m.casts++; const key = x.sp.fx.join(' '); m.spells[key] = (m.spells[key] || 0) + 1; const full = JSON.stringify(x.sp); st = key === lastKey ? st + 1 : 1; lastKey = key; m.streak = Math.max(m.streak, st); if (x.sp.fx.filter(w => w !== 'non').length > 1) m.combo++; x.sp.fx.forEach(w => { if (w !== 'non') m.wordsUsed[w] = 1; });
        y.steps.forEach(s => s.hits.forEach(h => { const e = B.get(b, h.id); hitsOf.push([s, h, e]); if (e && !e.d.person && e.side !== 'e' && h.chain) h.chain.forEach(q => { const z = B.get(b, q.id); if (z && z.side === 'e') env += q.dmg || 0; }); if (e && e.side === 'a') m.heal.fin += h.heal || 0; })); }
      else { st = 0; lastKey = ''; if (x.k === 'breath') m.breath++; else if (x.k === 'skip') m.skips++; else if (x.k === 'item') { m.items[x.i] = (m.items[x.i] || 0) + 1; if (x.i === 'pan') m.heal.item += d.up; } }
      env = Math.min(env, d.foe); m.dmg.env += env; m.dmg.fin += d.foe - env;
      if (log) { row.fin = x.k === 'cast' ? { k: 'cast', to: x.sp.who.id ? (B.get(b, x.sp.who.id) || {}).name : x.sp.who.sel.length ? '「' + HV.lang.phrase(x.sp.who.sel) + '」すべて' : 'なにもかも', say: HV.lang.kana(x.sp.fx), fly: x.sp.to ? (B.get(b, x.sp.to) || {}).name : '' } : { k: x.k, i: x.i, why: x.why }; row.finHits = hitsOf.map(([s, h, e]) => ({ w: HV.lang.kana([].concat(s.tok.neg ? 'non' : [], s.tok.w)), t: hitLine(h), n: text(e, h) })); }
    } else if (k === 'lotta' || k === 'nils') {
      const d = deltas(k); if (k === 'nils') { if (x.act === 'heal') m.healN++; if (x.act === 'guard' && R.told && B.foes(b).some(u => R.told(B, u) > 0 && !B.blocked(b, u))) m.guardN++; } m.dmg[k] += d.foe; palNow += d.foe; m.heal[k] += d.up; if (log) row.pals.push({ by: k, act: x.act, t: x.hits.map(hitLine).join('、') });
    } else if (k === 'ally') { { const q = deltas('fin').foe; m.dmg.ally += q; palNow += q; } if (log) row.pals.push({ by: 'ally', act: 'bump', t: x.map(q => q.hits.map(hitLine).join('、')).join('、') }); }
    else if (k === 'before-foes') { who = {}; b.ents.forEach(e => { if (e.side === 'a') who[e.id] = [!!e.t.guard, !!e.t.brace]; }); }
    else if (k === 'foe') {
      const it = y.intent || {}, big = R.told(B, y) >= 9 && (it.k === 'hit' || it.k === 'breath'); if (big) m.big++; const real = x.k !== 'skip' && x.k !== 'idle';
      if (x.k === 'skip') m.foeStop[x.why || 'other'] = (m.foeStop[x.why || 'other'] || 0) + 1; else if (real) m.foeAct++; if (big && x.hits.some(h => h.dmg)) m.bigHit++;
      { const top = (it.k === 'hit' && it.big) || it.k === 'breath', off = x.k === 'skip'; if (it.k === 'charge') m[off ? 'chargeStop' : 'charge']++; else if (top) { if (off) m.bigStop++; else { m.bigAct++; if (x.hits.some(h => h.dmg)) m.bigLand++; } } else if (it.k === 'hit' && !off) m.normAct++; x.hits.forEach(h => { if (h.dmg && who[h.id] && who[h.id][0]) m.guardHit++; if (h.id === 'fin' && h.dmg) m.finHits.push([b.turn, h.dmg, top ? 1 : 0]); }); }
      x.hits.forEach(h => { if (h.dmg && who[h.id]) { m.taken += h.dmg; m.maxHit = Math.max(m.maxHit, h.dmg); if (who[h.id][0]) m.guardCut += h.dmg / f.cut.guard - h.dmg; if (who[h.id][1]) m.braceCut += h.dmg / f.cut.brace - h.dmg; } });
      const d = deltas('fin'); m.dmg.self += d.foe; if (log) row.foes.push({ by: y.name, k: x.k, why: x.why, n: (x.note || '').replace(/\{n\}/g, y.name), t: x.hits.filter(h => h.dmg || h.ev === 'sleep' || h.ev === 'drowsy').map(h => hitLine(h) + (h.grit ? ' ふみとどまった' : '') + (h.ev === 'sleep' ? ' 眠った' : h.ev === 'drowsy' ? ' うとうと' : '')).join('、') });
    } else if (k === 'time') {
      x.hits.forEach(h => { const e = B.get(b, h.id); if (!e || !h.dmg) return; if (e.side === 'e') { if (h.ev === 'burning') { if (lit[e.id] === 'lotta') m.dmg.lotta += h.dmg; else m.dmg.burn += h.dmg; } else m.dmg.fin += h.dmg; } else m.taken += h.dmg; });
      snap(); if (log) row.time = x.hits.map(h => hitLine(h) + ({ burning: ' 燃えている', land: ' 落ちた', wake: ' 目がさめた', unstone: ' 石が とけた', reveal: ' あらわれた', calm: '' }[h.ev] || '')).filter(Boolean);
    }
    mins();
  };
  f.cut = Object.assign({ guard: .4, brace: .5 }, HV.battle.TUNE && { guard: HV.battle.TUNE.guard, brace: HV.battle.TUNE.brace }, HV.CUT); f.known = policy.words; let r = null;
  while (!r && b.turn <= cap) {
    const fin = B.get(b, 'fin'), asleep = fin.s.sleep || fin.s.ice; let act = asleep ? { k: 'none' } : policy(f, rng, mem);
    if (log) row = { turn: b.turn, voice: b.voice, stance: act.stance || b.stance, phase2: E.some(e => e.m && e.m.phase2) ? 1 : 0, plan: B.foes(b).map(u => { const w = B.blocked(b, u), it = u.intent || {}; return { by: u.name, k: it.k, n: it.n === undefined ? it.n : R.told(B, u), to: it.t ? (B.get(b, it.t) || {}).name : it.k === 'breath' ? '全員' : '', stop: w && w !== 'idle' ? w : '', big: it.big ? 1 : undefined }; }), pals: [], foes: [], time: [] };
    m.roundHp.push(fin.hp);
    let cf = null; if (!opt.quick && !asleep && act.k !== 'flee') { const c = R.clone(f), g = { pal: 0, own: 0 }; let q = snapOf(c.b); const o = k => { const z = snapOf(c.b); if (k === 'lotta' || k === 'nils' || k === 'ally') g.pal += loss(q, z, 'e'); else if (k === 'foe' || k === 'time') { g.own += loss(q, z, 'a'); } q = z; }; if (act.stance) c.b.stance = act.stance; R.rest(c, o); cf = g; }
    palNow = 0; const t0 = m.taken; snap(); if (log) row.before = { voice: b.voice };
    if (act.k === 'flee') { r = 'flee'; break; }
    r = R.round(f, act, obs); mins();
    if (cf) { m.assist += Math.max(0, palNow - cf.pal); m.prevented += Math.max(0, cf.own - (m.taken - t0)); }
    if (log) { row.hp = {}; b.ents.forEach(e => { if (e.max) row.hp[e.id] = [e.gone === 'calm' || e.gone === 'flee' ? 0 : e.hp, e.max]; }); row.voiceAfter = b.voice; row.now = b.ents.filter(e => e.max && !e.gone).map(e => ({ n: e.name, s: Object.keys(e.s).filter(k => e.s[k] && !['life', 'pal', 'born'].includes(k) && !((' ' + (e.d.tags || '') + ' ').includes(' ' + k + ' '))), t: Object.keys(e.t).filter(k => e.t[k]) })); log.push(row); }
  }
  const foes = E.map(e => e.gone || 'left');
  const out = { res: r || 'cap', turns: f.rounds, calm: foes.filter(g => g === 'calm' || g === 'flee').length, ko: foes.filter(g => g === 'ko').length, foes: E.length, voice: b.voice, maxVoice: b.maxVoice, foe0, foeLeft: B.foes(b).reduce((a, e) => a + e.hp, 0), hp0, max: max0, end: {}, min, down: P.filter(id => B.get(b, id).down).length, phase2At: f.phase2At || 0, fed: E.some(e => e.m && e.m.fed) ? 1 : 0, kinds: Object.keys(m.spells).length, words: Object.keys(m.wordsUsed).length };
  P.forEach(id => { out.end[id] = B.get(b, id).hp; }); Object.assign(out, m); delete out.spells; delete out.wordsUsed; out.top = Object.keys(m.spells).sort((p, q) => m.spells[q] - m.spells[p]).slice(0, 3).map(k => [k, m.spells[k]]); if (log) out.log = log; return out;
}
const snapOf = b => { const o = {}; b.ents.forEach(e => { if (e.max) o[e.id] = [e.hp, e.side, e.max]; }); return o; };
const loss = (p, q, side) => { let n = 0; for (const k in q) if (q[k][1] === side && p[k]) n += Math.max(0, p[k][0] + Math.max(0, q[k][2] - p[k][2]) - q[k][0]); return n; };
module.exports = { play };
