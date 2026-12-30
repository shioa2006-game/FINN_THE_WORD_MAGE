/* Phase 4.5-D の案（V5〜V9）の 組み立て。
 * 土台は 履歴の b82ec82（v0.3.1、Phase 4.5-C まで反映ずみの本編）。値が NOW（下）の ままなら、文字列は ひとつも変わらない＝V5。
 * ここにある from → to が、そのまま Phase 4.5-E で js/battle.js・js/bestiary.js に入れる差分になる（tools/make_patch_d.cjs）。
 *   nils … ニルスの 自動防御・手当て    foes … 相手の 力（通常の攻撃と 大技を 別々に もつ） */
const AT = 'b82ec82';
const NOW = {
  nils: { guard: .6, guardAt: 9, guardRest: 0, heal: [6, 1.5], healAt: .45, healRest: 1 }, // guard … かばわれたとき のこる痛み（.6＝四割へる）。guardRest … かばった あと 休む巡
  foes: {
    dake: { atk: 7, big: 1.5 }, hino: { atk: 8, breath: 12 }, mogu: { atk: 10, big: 1.6 },
    shika: { atk: 14, bolt: 28 }, yoroi: { atk: 15, big: 2.6 },
    libra: { atk: 18, k1: 1.2, k2: 1.5, storm1: 16, storm2: 20, rage: .25, rageMax: .75 }, // rage … 食べそこねるたびに 増える痛み、その上限
    axel: { up: 1, big: 0, ramp: 0, w: 'ig' }, // 再戦だけに かかる。up … 力の倍率、big … 力をためてからの 大技の倍率（0＝いまのまま、前髪を なおす番がある）、ramp … 1 なら 再戦を かさねるごとに up へ近づく（4回めで ちょうど up）、w … 大技の 言葉（ig は あとから 燃える痛みが つく）
    kage: { atk: 29, big: 2.2 },
  },
  rules: {
    keen: '',      // ためている あいだに 止められても、力が たまりつづける相手（空白で区切る）。'' ＝ いまのまま、ためなおす
    help: 0,       // 負けたあと「手をかりる」を えらんだ再挑戦で のこる痛み（.5＝半分。0＝この しくみなし）
    grit: 0,       // フィンの体力が この割合いじょうなら、一度の攻撃では たおれず、最大の 15% で ふみとどまる（ふんばり。0＝なし）
  },
};
const HP = { dake: 40, hino: 44, mogu: 42, shika: 180, yoroi: 100, libra: 280, axel: 44, kage: 220 }; // 体力は どの案でも 変えない
const merge = (a, b) => { const o = {}; Object.keys(a).forEach(k => { o[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? merge(a[k], (b || {})[k] || {}) : b && b[k] !== undefined ? b[k] : a[k]; }); Object.keys(b || {}).forEach(k => { if (!(k in a)) throw new Error('知らない項目：' + k); }); return o; };
const j = n => String(n).replace(/^0\./, '.'), p = (file, id, from, to) => ({ file, id, from, to });
function patches(d) {
  const N = d.nils, F = d.foes, L = [], num = (k, id, f) => { const a = f(NOW.foes[k]), b = f(F[k]); L.push(p('bestiary.js', id, a, b)); };
  L.push(p('battle.js', 'ニルスの数字', "heal: [6, 1.5], healAt: .45, healRest: 1, guardAt: 9, // ニルス：手当て（もと・Lvごと）・始める体力・あける巡・かばう予告の痛み",
    N.guardRest ? `heal: [${N.heal.map(j).join(', ')}], healAt: ${j(N.healAt)}, healRest: ${N.healRest}, guardAt: ${N.guardAt}, guardRest: ${N.guardRest}, // ニルス：手当て（もと・Lvごと）・始める体力・あける巡・かばう予告の痛み・かばった あと あける巡`
      : `heal: [${N.heal.map(j).join(', ')}], healAt: ${j(N.healAt)}, healRest: ${N.healRest}, guardAt: ${N.guardAt}, // ニルス：手当て（もと・Lvごと）・始める体力・あける巡・かばう予告の痛み`));
  L.push(p('battle.js', 'かばわれたとき のこる痛み', 'guard: .6, brace: .7,', `guard: ${j(N.guard)}, brace: .7,`));
  if (N.guardRest) {
    L.push(p('battle.js', 'かばった あと 休む', "if (F.some(f => B.threat(f) >= K.guardAt &&", "if (!u.t.tired && F.some(f => B.threat(f) >= K.guardAt &&"));
    L.push(p('battle.js', 'かばったことを おぼえる', "g.t.guard = 1; st.hits.push({ id: g.id, ev: 'guard' }); return st; }", "g.t.guard = 1; if (tg && K.guardRest && B.threat(tg) >= K.guardAt) u.t.tired = K.guardRest + 1; st.hits.push({ id: g.id, ev: 'guard' }); return st; }"));
    L.push(p('battle.js', '時計', "'awake', 'rest', 'firm',", "'awake', 'rest', 'tired', 'firm',"));
  }
  num('dake', 'ネムレズダケ', q => `hp: 40, atk: ${q.atk}, size: 1, exp: 14`); num('dake', '同 大技', q => `{ k: 'spore' }, hit(b, u), hit(b, u, ${q.big}))`);
  num('hino', 'ヒノコトカゲ', q => `hp: 44, atk: ${q.atk}, size: 1, weak: { ak: 1.3 }`); num('hino', '同 炎', q => `{ k: 'breath', n: ${q.breath}, w: 'ig' }`);
  num('mogu', 'イワモグラ', q => `hp: 42, atk: ${q.atk}, size: 1, weak: { lumi: 1.6 }`); num('mogu', '同 突きあげ', q => `hit(b, u, ${q.big}, { big: 1 })),\n      calm: u => u.s.up, calmText: '{n}の 岩の`);
  num('shika', 'カミナリジカ', q => `hp: 180, atk: ${q.atk}, size: 2`); num('shika', '同 落雷', q => `{ k: 'breath', n: ${q.bolt}, w: 'tor' }`);
  num('yoroi', 'さまようよろい', q => `hp: 100, atk: ${q.atk}, size: 1, weak: { tor: 1.6 }`); num('yoroi', '同 ふりおろし', q => `hit(b, u, ${q.big}, { big: 1 })),\n      calm: u => u.s.sleep || !u.s.life`);
  num('libra', '大紙魚リブラ', q => `hp: 280, atk: ${q.atk}, size: 3`); num('libra', '同 紙ふぶき', q => `(u.m.phase2 ? ${q.storm2} : ${q.storm1})`); num('libra', '同 かみつき', q => `(u.m.phase2 ? ${q.k2} : ${q.k1})`);
  num('libra', '同 空腹', q => `u.m.rage = Math.min(${j(q.rageMax)}, r + ${j(q.rage)}); st.hungry = r >= ${j(q.rageMax)} ?`);
  num('kage', 'カゲヒョウ', q => `hp: 220, atk: ${q.atk}, size: 2`); num('kage', '同 強襲', q => `hit(b, u, ${q.big}, { reach: 1, big: 1 })),\n      openHeart: u => !u.s.hid`);
  const A = F.axel; if (A.up !== 1 || A.big) {
    const from = "plan: (u, b) => cyc(b, u, hit(b, u, 1.1, { w: 'ig', reach: 1 }), { k: 'idle', note: 'アクセルは 前髪を なおしている。' }, hit(b, u, 1.2, { w: 'ak', reach: 1 }), hit(b, u, 1.4, { w: 'ig', reach: 1 })),";
    // 再戦（体力の倍率が 1 より大きい）だけ。はじめての決闘は 変えない
    const init = `init: u => { if (u.max > u.d.hp) { u.atk = Math.round(u.atk * ${A.ramp ? `(1 + ${j(Math.round((A.up - 1) * 100) / 100)} * (u.max / u.d.hp - 1) / 1.2)` : j(A.up)});${A.big ? ' u.m = { again: 1 };' : ''} } }, `;
    L.push(p('bestiary.js', 'アクセルの再戦', from, init + (A.big ? "plan: (u, b) => u.m && u.m.again ? cyc(b, u, hit(b, u, 1.1, { w: 'ig', reach: 1 }), { k: 'charge', note: 'アクセルは 前髪を はらって、杖に 力を ためている……！' }, hit(b, u, " + A.big + ", { w: '" + A.w + "', reach: 1, big: 1 }), hit(b, u, 1.2, { w: 'ak', reach: 1 }))\n        : " + from.slice('plan: (u, b) => '.length) : from)));
  }
  const Q = d.rules; if (Q.keen) {
    // 大技の番に 止めれば これまでどおり 止まる。眠りと、シカの 雷を ぬく法則（s.shock が なくなる）は、ためなおしの まま
    L.push(p('battle.js', 'ためは くずれない', "if (it && it.k === 'charge') { u.m = u.m || {}; u.m.lag = (u.m.lag || 0) + 1; } // 力を ためるのを 止められたら、ためなおす",
      "if (it && it.k === 'charge') { u.m = u.m || {}; if (u.d.keen && KIND[why] && (!u.d.stormBody || u.s.shock)) st.kept = 1; else u.m.lag = (u.m.lag || 0) + 1; } // 力を ためるのを 止められたら、ためなおす。keen の相手は、うごけなくても ためつづける"));
    L.push(p('battle.js', '同 ことわり', "      return st;\n    }\n    const br = B.strains(b, u);", "      if (st.kept) st.note += '　……それでも、力は たまっていく！'; return st;\n    }\n    const br = B.strains(b, u);"));
    const at = { shika: "name: 'カミナリジカ', ", yoroi: "name: 'さまようよろい', ", kage: "name: 'カゲヒョウ', ", axel: "name: 'アクセル', ", mogu: "name: 'イワモグラ', ", hino: "name: 'ヒノコトカゲ', " }; Q.keen.split(' ').forEach(k => L.push(p('bestiary.js', 'ためつづける相手：' + k, at[k], at[k] + 'keen: 1, ')));
  }
  if (Q.help) {
    L.push(p('battle.js', '手をかりる', "if (d.init) d.init(u, b); b.ents.push(u); });", "if (cfg.help) u.ease = K.help; if (d.init) d.init(u, b); b.ents.push(u); });"));
    L.push(p('battle.js', '手をかりたときの 痛み（予告にも おなじく かかる）', "(u.t.slow || u.t.cold ? .7 : 1)));", "(u.t.slow || u.t.cold ? .7 : 1) * (u.ease || 1)));"));
    L.push(p('battle.js', '同 数字', "    gap: 1.5, ", `    help: ${j(Q.help)},                         // 負けたあと 手をかりた再挑戦で、のこる痛み\n    gap: 1.5, `));
  }
  if (Q.grit) {
    L.push(p('battle.js', 'ふんばり', "h.dmg = strike(b, g, B.atkOf(u, n), {}); if (g.down || g.gone)", "const h0 = g.hp; h.dmg = strike(b, g, B.atkOf(u, n), {}); if (K.grit && g.down && g.id === 'fin' && h0 >= g.max * K.grit) { g.down = 0; g.hp = Math.round(g.max * .15); h.grit = 1; } if (g.down || g.gone)"));
    L.push(p('battle.js', '同 数字', "    used: 2, ", `    grit: ${j(Q.grit)},                        // この割合いじょうの体力なら、フィンは 一度の攻撃では たおれない\n    used: 2, `));
  }
  return L.filter(q => q.from !== q.to);
}
function make(id, def, DEFS) {
  let d = def; const chain = []; while (d.from) { chain.unshift(d); d = DEFS[d.from]; } const part = c => ({ nils: c.nils || {}, foes: c.foes || {}, rules: c.rules || {} }); let v = merge(NOW, part(d)); chain.forEach(c => { v = merge(v, part(c)); });
  return { id, at: AT, name: def.name, about: def.about, def, values: v, patches: patches(v), setup: HV => { HV.CUT = { guard: v.nils.guard, brace: .7 }; } };
}
/* 画面の 差分（js/fight.js）。計算には 使わない。make_patch_d.cjs が 本編用の 差分ファイルに 入れる */
const UI = d => [].concat(d.rules.help ? [
  p('fight.js', '手をかりるを 戦闘へ わたす', "tags: cfg.tags });", "tags: cfg.tags, help: cfg.help });"),
  p('fight.js', '負けたときの えらぶボタン', `もう一度</button>\${cfg.noFlee ? '' :`, `もう一度</button><button type="button" class="btn" data-r="3">手を かりて もう一度（うける痛みが 半分になる）</button>\${cfg.noFlee ? '' :`),
  p('fight.js', '同 くりかえし', "if (c === 0) continue; if (c === 1) { await HV.book.gearModal(); continue; }", "cfg = cfg0 = Object.assign({}, cfg, { help: c === 3 ? 1 : 0 }); if (c === 0 || c === 3) continue; if (c === 1) { await HV.book.gearModal(); continue; }"),
] : [], d.rules.grit ? [p('fight.js', 'ふんばりの 知らせ', "    if (h.down || e.down) { if (!e._dn)", "    if (h.grit) U.log(`${e.name}は、ふみとどまった！`);\n    if (h.down || e.down) { if (!e._dn)")] : [],
d.rules.keen ? [p('fight.js', 'まけたときの ふりかえり', "眠らせる、凍らせる、うかべる……動けなくする手がある。おなじ手には なれてしまうから、ちがう手を まぜてみよう。'", "' + (d && d.keen ? '力を ためるのは とめられない。とめるなら、大技を だす番に。相手を 小さくする、息をついて 身がまえる……やわらげる手もある。' : '眠らせる、凍らせる、うかべる……動けなくする手がある。おなじ手には なれてしまうから、ちがう手を まぜてみよう。')")] : []);
module.exports = { UI, AT, NOW, HP, make, patches, merge };
