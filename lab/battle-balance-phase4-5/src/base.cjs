/* 調整の「土台」：本編の規則に 直書きされている数字を 一つの表（HV.battle.TUNE）へ出し、
 * 案で使う しくみ（ひとしきりの身がまえ・すきを つく・溜めを くじく 等）の差しこみ口を つくる。
 * 表の値が NOW（下）の ままなら、結果は 現行版と まったく同じになる（tools/neutral.cjs で確かめる）。
 * ここにある from → to が、そのまま Phase 4.5-B で battle.js・gear.js に入れる差分になる。 */
const NOW = {
  guard: .4, brace: .5, row: 0, breath: 9, regen: 2, cheer: 4,           // かばう／身がまえ で のこる痛み、つづけて息をつくと身がまえなし、息つぎ・自然回復・応援の声
  stale: [1, .7], hidden: 1, burn: .5,                            // 同じ呪文を つづけたときの痛み、かくれた相手への痛み、火の のこり
  steady: 0, again: 0, wide: 0,                                   // 足止めのあとの身がまえ（巡）、溜めを止められたら ためなおす、全体への大技は 目つぶしでは止まらない
  sleepFix: 0, sleepLen: 2, awake: 0,                             // 眠りが さめない不具合の修正、眠りの長さ、起きたあと眠らない巡
  fire: -1, smash: 1, gap: 1, spare: 0, turns: 0,                 // ロッタの炎・ハンマーの足し引き、すきを ついたときの倍率、眠った相手を起こさない、燃えている相手には ハンマー
  fling: [5, 9, 16, 24, 32], wear: 0, peek: 0,                    // 飛ばしたものの重さ、くりかえし飛ばすと くだけて軽くなる割合、かくれて攻めると 見つかる
  growFix: 0,                                                     // 大きくする・小さくするの くり返しで、最大の体力が 際限なく 積みあがる 不具合の修正
  heal: [8, 2], healAt: .45, healRest: 0, guardAt: 9,             // ニルスの手当て
  lotta: [34, 7, 5, 1], nils: [28, 6, 3, 1],                      // 体力のもと・伸び、力のもと・伸び
};
const p = (file, id, from, to) => ({ file, id, from, to });
const patches = T => [
  p('battle.js', '表', "const L = HV.laws, B = HV.battle = {};", "const L = HV.laws, B = HV.battle = {};\n  const K = B.TUNE = " + JSON.stringify(T).replace(/"/g, '') + ';'),
  p('battle.js', '同じ呪文', "if (b.stale && u.side === 'e') k *= .7;", "if (b.stale && u.side === 'e') k *= K.stale[Math.min(b.stale, K.stale.length - 1)]; if (s.hid && u.side === 'e') k *= K.hidden;"),
  p('battle.js', '同じ呪文の数', "b.stale = b.opt.stale && key === b.lastKey ? 1 : 0;", "b.stale = b.opt.stale && key === b.lastKey ? (b.again = (b.again || 0) + 1) : (b.again = 0);"),
  p('battle.js', 'まもり', "if (u.t.guard) k *= .4; if (u.t.brace) k *= .5;", "if (u.t.guard) k *= K.guard; if (u.t.brace) k *= K.brace;"),
  p('battle.js', '起きたあと', "if (s.sleep && n) { s.sleep = 0; u.t.sleep = 0; o.woke = 1; }", "if (s.sleep && n) { s.sleep = 0; u.t.sleep = 0; o.woke = 1; if (u.side === 'e') u.t.awake = K.awake; }"),
  p('battle.js', '眠りの長さ', "if (s.sleep && !t.sleep) t.sleep = 2;", "if (s.sleep && !t.sleep) t.sleep = K.sleepLen;"),
  p('battle.js', 'もう眠くない', "    // 眠りは、つかれた相手ほど よく効く\n", "    if (e.t.awake && tok.w === 'som' && !tok.neg && e.side === 'e' && !(e.d.sleepy && e.d.sleepy(e))) { h.ev = 'resist'; h.note = '{n}は、ぱっちり 目がさめている。……まだ、眠れそうにない。'; return h; }\n    // 眠りは、つかれた相手ほど よく効く\n"),
  p('battle.js', '身がまえの表示', "    if (n) h.dmg = strike(b, e, n, o); if (o.woke && h.dmg) h.woke = 1;", "    if (e.t.steady && foe && ((e.t.stun && !before.stop) || (e.t.bind && !before.stop))) { h.firm = 1; e.t.stun = 0; e.t.bind = 0; h.note = h.note || '{n}は、もう身がまえている。同じ手は くわない！'; }\n    if (n) h.dmg = strike(b, e, n, o); if (o.woke && h.dmg) h.woke = 1;"),
  p('battle.js', '身がまえの前', "before = Object.assign({}, e.s), size = e.size", "before = Object.assign({ stop: e.t.stun || e.t.bind }, e.s), size = e.size"),
  p('battle.js', '息つぎ', "const n = Math.min(b.maxVoice - b.voice, 9);", "const n = Math.min(b.maxVoice - b.voice, K.breath);"),
  p('battle.js', 'つづけては 身がまえられない', "b.voice += n; const f = B.get(b, 'fin'); f.t.brace = 1; return { n }; };", "b.voice += n; const f = B.get(b, 'fin'); f.t.brace = K.row && b.rested === b.turn - 1 ? 0 : 1; b.rested = b.turn; return { n, brace: f.t.brace }; };"),
  p('battle.js', '仲間は 眠った相手を起こさない', "    if (b.stance === 'watch') return id === 'lotta' ? 'cheer' : 'guard';", "    if (b.stance === 'watch') return id === 'lotta' ? 'cheer' : 'guard';\n    if (K.spare && F.length && F.every(f => f.s.sleep)) return id === 'lotta' ? 'cheer' : B.party(b).some(p => p.hp <= p.max * .8) && !u.t.rest ? 'heal' : 'guard'; // 眠った相手は 起こさず、いきを ととのえる"),
  p('battle.js', '燃えている相手には ハンマー', "const t = F[0]; if (t && (t.d.fireBody || t.s.wet)) return 'smash';", "const t = (K.turns && F.find(f => f.id === b.focus)) || F[0]; if (t && (t.d.fireBody || t.s.wet || (K.turns && t.s.fire))) return 'smash';"),
  p('battle.js', '手当ての まばら', "if (P.some(p => p.hp <= p.max * .45)) return 'heal'; if (F.some(f => f.intent && f.intent.n >= 9 &&", "if (!u.t.rest && P.some(p => p.hp <= p.max * K.healAt)) return 'heal'; if (F.some(f => f.intent && f.intent.n >= K.guardAt &&"),
  p('battle.js', 'すき', "    if (u.s.sleep || u.s.ice) { st.act = 'skip';", "    const gap = f => K.gap > 1 && (f.s.ice || f.s.soft || f.t.stun || f.t.bind || f.t.blind || (f.s.up && !f.d.flyer) || f.m && f.m.open) ? (st.gap = 1, K.gap) : 1;\n    if (u.s.sleep || u.s.ice) { st.act = 'skip';"),
  p('battle.js', '応援', "const n = Math.min(4, b.maxVoice - b.voice);", "const n = Math.min(K.cheer, b.maxVoice - b.voice);"),
  p('battle.js', '手当て', "g.s.hurt = 0; st.hits.push({ id: g.id, ev: 'heal', heal: mend(g, 8 + b.lv * 2) });", "g.s.hurt = 0; if (K.healRest) u.t.rest = K.healRest + 1; st.hits.push({ id: g.id, ev: 'heal', heal: mend(g, K.heal[0] + b.lv * K.heal[1]) });"),
  p('battle.js', 'ロッタの炎', "b.power = Math.round((u.atk - 1) * might);", "b.power = Math.round((u.atk + K.fire) * might * gap(f));"),
  p('battle.js', 'ねらい', "const smash = act === 'smash', f = smash ? (pick(q => q.s.ice) || pick(q => q.s.stone) || pick()) : pick(),", "const smash = act === 'smash', any = () => K.spare && pick(q => !q.s.sleep) || pick(), f = smash ? (pick(q => q.s.ice) || pick(q => q.s.stone) || any()) : any(),"),
  p('battle.js', 'ハンマーと不意打ち', "Math.round((u.atk + (smash ? 1 : 0)) * might), { phys: 1, hammer: smash }", "Math.round((u.atk + (smash ? K.smash : 0)) * might * gap(f)), { phys: 1, hammer: smash }"),
  p('battle.js', '止まらない', "if (s.sleep) return 'sleep'; if (s.ice) return 'ice'; if (t.stun) return 'stun'; if (t.bind) return 'bind'; if (!it) return 'idle'; if (s.up && !u.d.flyer && it.k === 'hit') return 'air';", "if (s.sleep) return 'sleep'; if (!t.steady) { if (s.ice) return 'ice'; if (t.stun) return 'stun'; if (t.bind) return 'bind'; } if (!it) return 'idle'; if (s.up && !u.d.flyer && it.k === 'hit' && !t.steady) return 'air';"),
  p('battle.js', '目つぶしにも なれる', "if (t.blind && it.k !== 'charge' && it.k !== 'idle') return 'blind'; return '';", "if (t.blind && !t.steady && it.k !== 'charge' && it.k !== 'idle' && !(K.wide && it.k === 'breath')) return 'blind'; return '';"),
  p('battle.js', '飛ばすものの重さ', "const base = [5, 9, 16, 24, 32][e.size] + pw + (e.s.stone ? 3 : 0)", "const base = (K.fling[e.size] + pw) * (1 - K.wear * (e.uses || 0)) + (e.s.stone ? 3 : 0)"),
  p('battle.js', 'かくれて攻めると 見つかる', "yield { type: 'aim', targets: T.map(e => e.id) };", "yield { type: 'aim', targets: T.map(e => e.id) }; const me = B.get(b, 'fin'); if (K.peek && me.s.hid && T.some(e => e.side !== 'a')) { me.s.hid = 0; me.t.hid = 0; }"),
  p('battle.js', '身がまえる', "if (it && it.k === 'hit' && u.m) u.m.charge = 0; return st; }", "if (it && it.k === 'hit' && u.m) u.m.charge = 0; if (K.steady && ['ice', 'stun', 'bind', 'air', 'blind', 'lostsight', 'high'].includes(why)) u.t.steady = K.steady; if (K.again && it && it.k === 'charge') { u.m = u.m || {}; u.m.lag = (u.m.lag || 0) + 1; } return st; }\n    if (u.t.steady) { u.t.stun = 0; u.t.bind = 0; if (u.s.ice) { u.s.ice = 0; u.t.ice = 0; } }"),
  p('battle.js', '火の のこり', "2 + Math.floor(b.power / 2)", "2 + Math.floor(b.power * K.burn)"),
  p('battle.js', '大きさの 積みあがり', "if (e.max) { const add = Math.round(e.max * .25); e.max += add; e.hp += add; }", "if (e.max && (!K.growFix || e.size > Math.max(e.size0, e.top || 0))) { const add = Math.round(e.max * .25); e.max += add; e.hp += add; } e.top = Math.max(e.top || 0, e.size);"),
  p('battle.js', '時計', "['cold', 'drowsy', 'slow', 'might', 'pinRest', 'fizzle'].forEach(", "['cold', 'drowsy', 'slow', 'might', 'pinRest', 'fizzle', 'steady', 'awake', 'rest'].forEach("),
  p('battle.js', '眠りが さめる', "t.sleep = (t.sleep || 1) - 1; if (t.sleep < 0) { s.sleep = 0; t.sleep = 0;", "t.sleep = (t.sleep || 1) - 1; if (K.sleepFix ? t.sleep <= 0 : t.sleep < 0) { s.sleep = 0; t.sleep = 0; if (u.side === 'e') t.awake = K.awake;"),
  p('battle.js', '胞子の眠り', "g.s.sleep = 1; g.t.sleep = 1;", "g.s.sleep = 1; g.t.sleep = K.sleepFix ? 2 : 1;"),
  p('bestiary.js', 'リブラの眠り', "u.m.sleepy = 1; s.sleep = 1; u.t.sleep = 2;", "u.m.sleepy = 1; s.sleep = 1; u.t.sleep = B.TUNE.sleepFix ? 3 : 2;"),
  p('battle.js', '見うしなうのも いちどだけ', "if (g && g.s.hid) return 'lostsight';", "if (g && g.s.hid && !t.steady) return 'lostsight';"),
  p('battle.js', 'とびのくのも いちどだけ', "if (g && g.s.up) return 'high';", "if (g && g.s.up && !t.steady) return 'high';"),
  p('battle.js', 'かくれても さがしあてる', "e.id !== 'nils' && !e.s.hid); if (!P.length)", "e.id !== 'nils' && (!e.s.hid || u.t.steady > 1)); if (!P.length)"),
  p('battle.js', '声の自然回復', "b.voice + 2 + (b.gear.regen || 0)", "b.voice + K.regen + (b.gear.regen || 0)"),
  p('bestiary.js', 'ためなおす', "a[(b.turn - 1 + (u.no || 0)) % a.length]", "a[(b.turn - 1 + (u.no || 0) - (u.m && u.m.lag || 0)) % a.length]"),
  p('gear.js', 'ロッタの育ち', "lv => ({ hp: 34 + 7 * (lv - 1), atk: 5 + lv })", `lv => ({ hp: ${T.lotta[0]} + ${T.lotta[1]} * (lv - 1), atk: Math.round(${T.lotta[2]} + ${T.lotta[3]} * lv) })`),
  p('gear.js', 'ニルスの育ち', "lv => ({ hp: 28 + 6 * (lv - 1), atk: 3 + lv })", `lv => ({ hp: ${T.nils[0]} + ${T.nils[1]} * (lv - 1), atk: Math.round(${T.nils[2]} + ${T.nils[3]} * lv) })`),
];
module.exports = { NOW, patches };
