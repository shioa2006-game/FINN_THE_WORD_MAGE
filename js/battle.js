/* 戦闘の規則（描画に依存しない。node からも読める）
 * 一巡：フィンが唱える → 仲間が動く → 相手が動く → ときが すすむ
 * ものの変化は、すべて laws.js の法則をそのまま使う。ここでは それに 痛みと時間を つける。 */
(function (root) {
  'use strict';
  const HV = root.HV = root.HV || {};
  const L = HV.laws, B = HV.battle = {};
  // 戦いの つりあいを きめる数字。理由と くらべた結果は docs/phase4-5/
  const K = B.TUNE = {
    guard: .7, brace: .7,             // ニルスに かばわれた／息をついて 身がまえたとき、のこる痛み
    breath: 9, regen: 2, cheer: 4,    // 声：息をつく・毎巡・ロッタの応援
    stale: [1, .7, .5],               // 同じ呪文を つづけたときの痛み（1回め・2回め・3回めから）
    hidden: .5, burn: .35,            // かくれた相手への痛み・相手の 火ののこり（魔法の力に かける）
    grit: .8,                        // この割合いじょうの体力なら、フィンは 一度の攻撃では たおれない
    used: 2, hold: 2, firm: 2,        // 止められた手に なれている巡・つづけて止められる回数・ふりきった あと 止まらない巡
    sleepLen: 2, awake: 3,            // 眠っている巡・目がさめたあと 眠らない巡
    help: .4,                         // 負けたあと 手をかりた再挑戦で、のこる痛み
    gap: 1.5,                         // すきのある相手への 仲間の痛み
    fling: [5, 8, 13, 18, 23], wear: .3, // 飛ばした ものの 重さ（大きさ0〜4）・くり返すたびに 軽くなる わりあい
    heal: [6, 1], healAt: .45, healRest: 2, guardAt: 12, guardRest: 1, // ニルス：手当て（もと・Lvごと）・始める体力・あける巡・かばう予告の痛み・かばった あと あける巡
  };
  const tokName = t => (t.neg ? 'ノン・' : '') + HV.WORDS[t.w].kana;

  function unit(def, id, side, x, y) {
    const e = L.make(def, id); e.side = side; e.t = {}; e.x = x; e.y = y;
    if (def.hp) { e.hp = e.max = def.hp; e.atk = def.atk || 0; }
    return e;
  }
  /* cfg: { hero:{lv,hp,voice,breath,power,gear:{}}, lotta:{hp,atk}, nils:{hp,atk}, foes:[bestId…], env:[def…], opt:{} } */
  B.create = cfg => {
    const b = { turn: 1, ents: [], power: cfg.hero.power, lv: cfg.hero.lv, voice: cfg.hero.voice, maxVoice: cfg.hero.voice, breath: cfg.hero.breath, gear: cfg.hero.gear || {}, eaten: {}, gold: [], used: {}, last: null, seen: {}, ev: {}, stance: 'fight', opt: cfg.opt || {}, over: null, dmgDealt: 0, casts: 0 };
    if (b.opt.winter) b.ink = cfg.hero.ink || {};
    const P = (id, name, hp, atk, x, y) => { const u = unit({ kind: id, name, tags: 'vita' + (id === 'fin' ? '' : cfg.palKnown ? ' ami' : ''), person: 1, hp, atk }, id, 'a', x, y); if (cfg.tags && cfg.tags[id]) cfg.tags[id].forEach(t => (u.s[L.TAG[t]] = 1)); b.ents.push(u); };
    P('fin', 'フィン', cfg.hero.hp, 3, 455, 560); if (cfg.lotta) P('lotta', 'ロッタ', cfg.lotta.hp, cfg.lotta.atk, 318, 505); if (cfg.nils) P('nils', 'ニルス', cfg.nils.hp, cfg.nils.atk, 178, 580);
    const n = cfg.foes.length, seat = B.seats(n), cnt = {};
    cfg.foes.forEach((f, i) => { const d = HV.beasts[f]; cnt[f] = (cnt[f] || 0) + 1; const u = unit(d, f + cnt[f], 'e', seat[i][0], seat[i][1]); u.no = cnt[f]; if (cfg.foes.filter(q => q === f).length > 1) u.name = d.name + 'ＡＢＣＤＥＦＧＨ'[cnt[f] - 1]; if (cfg.scale) { u.hp = u.max = Math.round(u.max * cfg.scale); u.atk = Math.round(u.atk * cfg.scale); } if (cfg.help) u.ease = K.help; if (d.init) d.init(u, b); b.ents.push(u); });
    (cfg.env || []).forEach((d, i) => { const u = unit(d, d.id || 'o' + i, 'o', d.x, d.y); b.ents.push(u); });
    B.plan(b); return b;
  };
  B.seats = n => [[], [[1090, 545]], [[1020, 520], [1210, 560]], [[990, 560], [1130, 495], [1275, 570]], [[960, 505], [1085, 575], [1205, 500], [1330, 570]], [[950, 505], [1050, 580], [1160, 500], [1265, 580], [1370, 505]], [[940, 500], [1030, 575], [1130, 495], [1220, 580], [1310, 500], [1400, 570]]][Math.min(6, n)];
  B.get = (b, id) => b.ents.find(e => e.id === id);
  B.foes = b => b.ents.filter(e => e.side === 'e' && !e.gone);
  B.party = b => b.ents.filter(e => e.side === 'a' && !e.gone && !e.down);
  const alive = e => !e.gone && !e.down;
  B.clone = b => { const c = Object.assign({}, b); c.ents = b.ents.map(e => Object.assign({}, e, { s: Object.assign({}, e.s), t: Object.assign({}, e.t), lost: e.lost.slice(), intent: e.intent && Object.assign({}, e.intent), m: e.m && Object.assign({}, e.m) }));['eaten', 'used', 'seen', 'ev', 'opt'].forEach(k => (c[k] = Object.assign({}, b[k]))); c.gold = b.gold.slice(); return c; };

  // ---- 痛み ----
  function strike(b, u, base, o) {
    o = o || {}; if (!u.max || u.gone || u.down) return 0;
    let n = base, k = 1; const s = u.s, d = u.d;
    if (o.w && d.weak && d.weak[o.w]) k *= d.weak[o.w];
    if (o.w && u.kind==='kagami' && u.m?.open) k *= 1.35;
    if (s.ice && o.phys) { k *= 2; s.ice = 0; s.wet = 0; o.shatter = 1; }
    if (s.stone && !o.pierce) k *= (o.phys && o.hammer) ? 1 : .45;
    if (s.soft || s.hurt || s.burnt) k *= 1.25;
    if (s.sleep) { k *= 1.5; }
    if (u.side === 'e') { if (u.size < u.size0) k *= 1.2; if (u.size > u.size0) k *= .85; }
    if (b.stale && u.side === 'e') k *= K.stale[Math.min(b.stale, K.stale.length - 1)]; if (s.hid && u.side === 'e') k *= K.hidden;
    if (u.t.guard) k *= K.guard; if (u.t.brace) k *= K.brace; if (u.side === 'a' && o.mine) k *= .4;
    n = Math.max(base > 0 ? 1 : 0, Math.round(n * k));
    // 敵からの一撃だけが対象。戦闘不能を判定する前に、実際に失うHPを確定する。
    if (o.enemy && K.grit && u.id === 'fin' && u.hp >= u.max * K.grit && n >= u.hp) {
      n = u.hp - Math.max(1, Math.round(u.max * .15));
      o.grit = 1;
    }
    if (u.id === 'fin' && b.gear.endure && !b.endured && n >= u.hp) {
      n = u.hp - 1; b.endured = 1; o.grit = 1;
    }
    u.hp = Math.max(d.boss && u.m && !u.m.phase2 ? Math.round(u.max * .4) : 0, u.hp - n); if (s.sleep && n) { s.sleep = 0; u.t.sleep = 0; o.woke = 1; wake(u, 1); }
    if (u.side === 'e') { b.dmgDealt += n; if (d.onHurt) d.onHurt(u, b, n, o); }
    if (u.hp <= 0) { if (u.side === 'e') { if (d.noKO) u.hp = 1; else u.gone = 'ko'; } else if (u.side === 'a') { if (u.summoned) u.gone = 'broken'; else u.down = 1; } }
    return n;
  }
  B.strike = strike;
  // 目が さめた相手は、しばらく 眠らない。止められつづけていたら、力ずくで ふりきるように なる（late：その巡の とちゅう なら 1）
  function wake(u, late) { if (u.side !== 'e') return; u.t.awake = K.awake + late; if (u.t.held >= K.hold) { u.t.firm = K.firm + late; u.t.held = 0; } }
  const mend = (u, n) => { const h = Math.min(u.max - u.hp, Math.round(n)); u.hp += h; return h; };
  function calm(b, u) { if (u.side !== 'e' || u.gone || !u.d.calm) return false; if (u.d.calm(u, b)) { u.gone = 'calm'; return true; } return false; }

  // 変化に時間をつける
  function timers(u, ev) {
    const s = u.s, t = u.t, fly = u.d.flyer;
    if (s.up && !fly && !t.up) t.up = 2; if (!s.up) t.up = 0;
    if (s.ice && !t.ice) t.ice = 1; if (!s.ice) t.ice = 0;
    if (s.fire && !u.d.fireBody && u.max) t.fire = Math.max(t.fire || 0, 2); if (!s.fire) t.fire = 0;
    if (s.sleep && !t.sleep) t.sleep = K.sleepLen; if (!s.sleep) t.sleep = 0;
    if (s.cold && !t.cold) t.cold = 2; if (!s.cold) t.cold = 0;
    if (ev === 'petrify' && !u.d.stoneArmor) { t.stone = 2; if (u.side === 'e') t.bind = 1; }
    if (ev === 'heavy' && u.side === 'e') t.slow = 2;
  }

  // 一語が 一体に とどいたときの、戦いでの意味
  function hitOne(b, e, tok, ctx) {
    const pw = b.power + (b.gear['+' + tok.w] || 0), before = Object.assign({ stun: e.t.stun, bind: e.t.bind, blind: e.t.blind }, e.s), size = e.size, h = { id: e.id, tok };
    if (e.d.resist && e.d.resist(e, tok, b)) { h.ev = 'resist'; h.note = e.d.resistText || '{n}は、言葉を ふりはらった！'; return h; }
    if (e.t.awake && tok.w === 'som' && !tok.neg && e.side === 'e' && !(e.d.sleepy && e.d.sleepy(e))) { h.ev = 'resist'; h.note = '{n}は、ぱっちり 目がさめている。……まだ、眠れそうにない。'; return h; }
    // 眠りは、つかれた相手ほど よく効く
    if (tok.w === 'som' && !tok.neg && e.max && e.s.life && !e.s.sleep && !e.s.fire && !e.s.shock && !(e.hp <= e.max * .5 || e.t.drowsy || (e.d.sleepy && e.d.sleepy(e))) && e.side === 'e') { e.t.drowsy = 2; h.ev = 'drowsy'; h.note = '{n}は うとうと している。もう ひとこえで 眠りそうだ。'; return h; }
    if (tok.w === 'ami' && !tok.neg && e.side === 'e') { const open = e.hp <= e.max * .35 || (e.d.openHeart && e.d.openHeart(e, b)); if (open && !e.d.boss) { e.s.pal = 1; e.gone = 'calm'; h.ev = 'pal'; h.note = '{n}は、たたかうのを やめた。……なかまに なってくれた！'; return h; } h.ev = 'notyet'; if (e.d.onPal) e.d.onPal(e, b, h); return h; }
    const ev = h.ev = L.apply(e, tok, ctx || {}); let n = 0, o = { w: tok.w, mine: e.side === 'a' };
    if (e.side === 'o') { envEffect(b, e, ev, pw, h); return h; }
    const foe = e.side === 'e', fireB = e.d.fireBody;
    switch (ev) {
      case 'burn': case 'scorch': case 'balloon': case 'skyfire': if (fireB && foe) { h.heal = mend(e, pw + 4); break; } n = pw + 2; break;
      case 'bigfire': if (fireB && foe) { h.heal = mend(e, pw + 4); break; } n = pw + 4; break;
      case 'blaze': n = 2 * pw + 2; break; case 'melt': n = 2; break; case 'hotstone': n = pw; o.pierce = 1; break;
      case 'steam': n = 3; if (foe) e.t.blind = 1; break;
      case 'douse': if (fireB && foe) { n = 2 * pw; e.t.fizzle = 2; } break; case 'freeze': n = pw + 2; if (foe && e.d.boss) { e.t.bind = 1; } break; case 'chill': n = Math.ceil(pw * .6); break;
      case 'wet': case 'soggy': case 'wetwake': n = e.d.weak && e.d.weak.ak ? pw + 1 : foe ? 2 : 0; break; case 'sizzle': if (fireB && foe) { n = pw * 2 + 3; e.t.fizzle = 2; } break; case 'crack': n = pw * 2 + 2; o.pierce = 1; break; case 'sprout': if (foe) h.heal = mend(e, 5); break;
      case 'rainbow': if (!foe) h.heal = mend(e, pw + 3); break; case 'dry': case 'wilt': if (e.d.weak && e.d.weak.dry) { n = pw; o.w = 'dry'; } break; case 'icedry': n = 2; break;
      case 'slam': n = pw + 4 * Math.max(1, e.size) + (before.up > 1 ? 4 : 0); o.phys = 1; if (foe && !e.d.boss) e.t.bind = 1; break; case 'land': n = foe ? pw + 2 : 0; o.phys = 1; break; case 'bounce': n = 2; break;
      case 'grounded': n = pw + 5; o.phys = 1; if (foe && !e.d.boss) e.t.bind = 1; break;
      case 'grow': case 'burstice': if (e.max && e.size > Math.max(e.size0, e.top || 0)) { const add = Math.round(e.max * .25); e.max += add; e.hp += add; } e.top = Math.max(e.top || 0, e.size); if (ev === 'burstice') n = pw + 3; break;
      case 'shrink': if (foe && !e.d.boss && e.size === 0 && e.hp <= e.max * .45) { e.gone = 'flee'; h.note = '{n}は ちいさな声で「きゅう」と鳴いて、一目散に にげていった。'; } break;
      case 'shine': case 'jewel': if (foe) { e.t.blind = 1; if (e.d.weak && e.d.weak.lumi) n = pw; } else h.note = '{n}が 光りだした。まわりが よく見える。'; break; case 'dazzle': if (foe) { e.t.blind = 2; if (e.d.weak && e.d.weak.lumi) n = pw + 3; } break; case 'icelight': if (foe) e.t.blind = 1; break;
      case 'heal': case 'refresh': case 'regrow': if (e.max) h.heal = mend(e, 8 + pw * 2); break; case 'mend': if (e.max) h.heal = mend(e, 8 + pw * 2); break;
      case 'ouch': n = pw + 3; o.pierce = 1; if (before.stone && foe) { e.s.stone = 0; n += pw; h.note = 'ばきん！ {n}の かたい よろいが くだけた！'; } break; case 'shatter': n = (pw + 3) * 2; break;
      case 'petrify': case 'harden': if (!foe) { e.t.stone = 2; h.note = '{n}の体を、石の よろいが つつんだ！'; } break;
      case 'unstone': case 'soften': if (foe) { e.s.soft = 1; h.note = '{n}の かたい よろいが、おもちのように やわらかくなった！'; } break;
      case 'vines': n = 3; if (foe && !e.d.boss) e.t.bind = 1; break; case 'bloom': if (foe && e.d.plantBody) h.heal = mend(e, 6); break; case 'ashes': n = pw + 2; break; case 'wither': n = pw * 2; break; case 'flowerhead': if (!foe) h.heal = mend(e, 3); break;
      case 'pin': case 'stop': if (foe) { e.t.bind = 1; } break;
      case 'lively': h.heal = mend(e, 6); if (!foe) e.t.might = 2; break; case 'quiet': if (foe) { e.gone = 'calm'; h.note = '{n}は、もとの しずかな ものに もどった。'; } break;
      case 'zap': case 'spark': case 'thunderlamp': if (e.d.stormBody && foe) { h.heal = mend(e, pw); break; } n = pw + 3; if (foe && !e.d.boss) e.t.stun = 1; break;
      case 'warm': if (!foe) { h.heal = mend(e, 3); e.t.might = 2; h.note = '{n}の胸のあたりが、ぽっと あたたかくなった。力が わいてくる！'; } break;
      case 'calmdown': if (e.d.stormBody) e.t.fizzle = 2; break;
      case 'vanish': if (!foe) { e.t.hid = 2; } else { e.t.hid = 2; } break;
    }
    if (e.d.stormBody && foe && e.s.wet && e.s.shock && ev !== 'bigzap') { e.s.shock = 0; e.t.stun = 1; n += pw + 6; h.note = 'ばりばりばりっ！ ぬれた体に、自分の雷が まわってしまった！ {n}の角から 雷が 消えた！'; h.short = 1; }
    if (ev === 'bigzap') { // 雷は ぬれたもの ぜんぶに つたわる
      h.chain = []; b.ents.filter(q => alive(q) && q.max && q.s.wet && !q.s.ice && q !== e && !q.t.zapped).forEach(q => { q.t.zapped = 1; q.s.shock = 1; const m = strike(b, q, pw + 4, { w: 'tor', mine: q.side === 'a' }); if (q.side === 'e' && !q.d.boss) q.t.stun = 1; h.chain.push({ id: q.id, dmg: m, ko: q.gone === 'ko', down: q.down }); });
      n = Math.round((pw + 3) * 1.6); if (foe && !e.d.boss) e.t.stun = 1; if (e.t.zapped) { n = 0; } e.t.zapped = 1;
    }
    if (foe) { const now = { ice: e.s.ice, stun: e.t.stun, bind: e.t.bind, blind: e.t.blind, air: e.s.up && !e.d.flyer }; before.air = before.up; for (const k in now) if (now[k] && !before[k] && B.firm(e, k)) h.firm = e.t.firm ? 'firm' : 'used'; } // 効いたように見えても、すぐに ふりほどく
    if (n) h.dmg = strike(b, e, n, o); if (o.woke && h.dmg) h.woke = 1;
    if (foe && before.sleep && !e.s.sleep && !e.t.awake) wake(e, 1); // 水や言葉で 起きたときも おなじ
    timers(e, ev); if (!e.gone && calm(b, e)) { h.calm = 1; h.note = e.d.calmText || h.note; }
    if (e.gone === 'ko') h.ko = 1; if (e.gone === 'flee') h.flee = 1; if (e.gone === 'calm') h.calm = 1; if (e.down) h.down = 1; if (size !== e.size) h.size = e.size;
    return h;
  }

  // まわりのものに かけたとき、戦いに およぶ こと
  function envEffect(b, e, ev, pw, h) {
    const all = (n, w, o) => { h.chain = B.foes(b).map(q => { const m = strike(b, q, n, Object.assign({ w }, o || {})); return { id: q.id, dmg: m, ko: q.gone === 'ko' }; }); };
    if (ev === 'crack') { all(Math.round(4 + pw * 1.5 + e.size * 2), 'x', { phys: 1 }); e.gone = 'used'; h.note = 'どかーん！！ 焼けた{n}が はじけて、かけらが 飛びちった！'; h.boom = 1; }
    else if (ev === 'blaze') { all(pw + 2, 'ig'); h.note = '{n}が いっきに 燃えあがった！ 熱い風が 相手を つつむ！'; }
    else if (ev === 'dazzle') { B.foes(b).forEach(q => { q.t.blind = 2; }); h.note = '{n}が 目もくらむ光を はなった！ 相手は なにも見えない！'; }
    else if (ev === 'boil') { B.foes(b).forEach(q => { q.t.blind = 1; }); h.note = 'もうもうと 湯気が あがった！ 相手は こちらを 見うしなった！'; }
    else if (ev === 'born') { e.side = 'a'; e.summoned = 1; e.hp = e.max = [7, 14, 24, 34, 44][e.size]; e.atk = [4, 7, 11, 15, 18][e.size]; e.s.pal = 1; h.note = '{n}に、目がひらいた！ いっしょに たたかってくれる！'; }
    else if (ev === 'brk') { h.note = 'ばきっ！ {n}が こわれた。'; }
    else if (ev === 'vines' || ev === 'moss' || ev === 'bloom') { const f = B.foes(b).filter(q => !q.s.up && !q.d.boss)[0]; if (f && ev !== 'moss') { f.t.bind = 1; h.note = '{n}から のびた つるが、' + f.name + 'の足に からみついた！'; } }
    else if (ev === 'freeze' && e.d.water) { const f = B.foes(b).filter(q => !q.s.up && !q.d.flyer && !q.d.boss); f.forEach(q => { q.t.bind = 1; }); if (f.length) h.note = '{n}が 凍って、地面が つるつるに！ 相手は 足を すべらせている！'; }
    if (e.gone) h.gone = 1;
  }

  // ヴェル：ものや だれかを ぶつける
  function fling(b, e, destId, h) {
    const pw = b.power + (b.gear['+vel'] || 0), to = B.get(b, destId), dim = Math.pow(.45, b.flung || 0); if (!to || to === e) { h.ev = 'nowhere'; return h; }
    const ev = L.apply(e, { w: 'vel', neg: false }, { dest: destId, hit: 1 }); h.ev = ev; if (ev !== 'crash') return h;
    h.to = destId;
    if (b.opt.winter && e.d.pair === 'katappo' && to.d.pair === 'katappo') return h;
    const hits = h.chain = [];
    const base = (K.fling[e.size] + pw) * (1 - K.wear * (e.uses || 0)) + (e.s.stone ? 3 : 0) + (e.side === 'a' && !e.summoned ? (e.id === 'lotta' ? Math.round(e.atk * 1.2) : 0) : 0);
    const T = e.d.wave ? b.ents.filter(q => q.side === to.side && alive(q) && q.max) : [to];
    b.flung = (b.flung || 0) + 1; const n0 = Math.max(1, Math.round((e.d.wave ? 4 + Math.round(pw / 2) : base) * dim)), carry = L.touch(e, to);
    T.forEach(q => {
      const c = { id: q.id, dmg: strike(b, q, n0, { w: e.d.wave ? 'ak' : 'x', phys: !e.d.wave, mine: q.side === 'a' }), evs: [] };
      if (!q.gone && !q.down) carry.forEach(tk => { const r = hitOne(b, q, tk); c.evs.push(r.ev); c.dmg += r.dmg || 0; if (r.calm) c.calm = 1; if (r.chain) hits.push(...r.chain); });
      if (q.side === 'e' && !q.gone && !q.d.boss && e.size >= 2) q.t.stun = 1; c.ko = q.gone === 'ko'; c.down = q.down; hits.push(c);
    });
    if (e.max) { if (e.side === 'e') { h.dmg = strike(b, e, Math.round(base * .6), { phys: 1 }); if (!e.d.boss && !e.gone) e.t.bind = 1; } else if (e.id !== 'lotta') h.dmg = strike(b, e, 3, { mine: 1 }); if (e.gone === 'ko') h.ko = 1; }
    else { if (e.d.wave) { e.gone = 'used'; h.gone = 1; } else { e.uses = (e.uses || 0) + 1; e.x = to.x - 90 + (e.uses * 37 % 60); e.y = Math.min(600, to.y + 24); if (e.uses >= 3 || e.d.once) { e.gone = 'used'; h.gone = 1; } } }
    h.note = e.d.wave ? 'ざっぱーん！！ {n}が 大波になって おしよせた！' : e.id === 'lotta' ? '「いっけええええ！」ロッタが 砲弾みたいに 飛んでいった！' : e.id === 'nils' ? '「えっ、ぼく？ うわあああ」ニルスが 飛んでいった！' : e.id === 'fin' ? 'フィンは、自分で自分を 飛ばした！' : '{n}が ' + to.name + 'に ぶつかった！';
    return h;
  }

  // ---- フィンの番 ----
  B.cost = spell => (spell.who?.sel?.length || 0) + spell.fx.length + (spell.to?.sel?.length || 0);
  B.voiceCost = (b, spell) => !B.cost(spell) ? 0 : b.opt?.winter ? root.Ch2.rules.cost(spell, b) : B.cost(spell);
  B.check = (b, spell) => {
    const n = B.cost(spell), all = spell.fx.concat(spell.who && spell.who.sel || []);
    if (n > b.breath) return 'breath'; if (B.voiceCost(b, spell) > b.voice) return 'voice'; if (all.concat(spell.to?.sel || []).some(w => b.eaten[w])) return 'eaten'; return '';
  };
  // 一語ずつ 進められるように、小分けで返す（画面は 一語ごとに 見せる）
  B.castG = function* (b, spell) {
    const toks = HV.lang.read(spell.fx).list; b.voice -= B.cost(spell); b.casts++;
    spell.fx.concat(spell.who.sel || []).forEach(w => { if (w !== 'non') b.used[w] = (b.used[w] || 0) + 1; }); b.last = toks.length ? toks[toks.length - 1].w : null; b.focus = null; b.flung = 0;
    // おなじ呪文を つづけると、相手は 慣れてくる（痛みだけ 弱まる。状態の変化は そのまま）
    const key = spell.fx.join(); b.stale = b.opt.stale && key === b.lastKey ? (b.again = (b.again || 0) + 1) : (b.again = 0); b.lastKey = key;
    const T = L.targets(b.ents.filter(alive), spell.who); b.ents.forEach(e => { e.t.zapped = 0; });
    yield { type: 'aim', targets: T.map(e => e.id) }; const me = B.get(b, 'fin'); if (me.s.hid && T.some(e => e.side !== 'a')) { me.s.hid = 0; me.t.hid = 0; }
    for (let i = 0; i < toks.length; i++) {
      const tok = toks[i], own = spell.word?.(tok), st = { type: 'word', tok, hits: own || [] }; // word＝章に固有の語。効いた相手の並びを返す
      if (!own) T.forEach(e => {
        if (e.gone || !alive(e)) return;
        if (tok.w === 'vel' && !tok.neg && !e.d.wheel) { st.hits.push(fling(b, e, spell.to, { id: e.id, tok })); return; }
        st.hits.push(hitOne(b, e, tok)); if (e.side === 'e' && !b.focus && !e.gone) b.focus = e.id;
      });
      yield st;
    }
    b.stale = 0;
  };
  B.cast = (b, spell) => { const a = [...B.castG(b, spell)]; return { targets: a[0].targets, steps: a.slice(1) }; };
  B.breathe = b => { const n = Math.min(b.maxVoice - b.voice, K.breath); b.voice += n; const f = B.get(b, 'fin'); f.t.brace = b.rested === b.turn - 1 ? 0 : 1; // つづけてだと、身がまえる ひまがない
    b.rested = b.turn; return { n, brace: f.t.brace }; };

  // ---- 仲間 ----
  B.FRIEND = { lotta: ['fire', 'smash', 'cheer'], nils: ['guard', 'heal', 'sneak'] };
  B.autoFriend = (b, id) => {
    const F = B.foes(b), u = B.get(b, id); if (!u || u.down) return null;
    if (b.opt.look && b.turn === 1) return id === 'lotta' ? 'look' : 'guard'; // はじめての相手は、まず 見る
    if (b.stance === 'watch') return id === 'lotta' ? 'cheer' : 'guard';
    if (F.length && F.every(f => f.s.sleep)) return id === 'lotta' ? 'cheer' : B.party(b).some(p => p.hp <= p.max * .8) && !u.t.rest ? 'heal' : 'guard'; // 眠った相手は 起こさず、いきを ととのえる
    if (id === 'lotta') { if (F.some(f => f.s.ice || (f.s.stone && f.d.stoneArmor))) return 'smash'; const t = F.find(f => f.id === b.focus) || F[0]; if (t && (t.d.fireBody || t.s.wet || t.s.fire)) return 'smash'; return b.voice <= 3 && F.length < 3 ? 'cheer' : 'fire'; }
    const P = B.party(b); if (!u.t.rest && P.some(p => p.hp <= p.max * K.healAt)) return 'heal'; if (!u.t.tired && F.some(f => B.threat(f) >= K.guardAt && !f.s.sleep && !(f.t.bind && !B.firm(f, 'bind')))) return 'guard'; return 'sneak';
  };
  B.friendAct = (b, id, act) => {
    const u = B.get(b, id); if (!u || u.down || u.gone || !act) return null; const F = B.foes(b); const st = { type: 'act', by: id, act, hits: [] };
    const pick = f => F.filter(f || (() => 1)).sort((p, q) => (q.id === b.focus) - (p.id === b.focus) || p.hp - q.hp)[0], might = (u.t.might ? 1.4 : 1) * (u.size > 1 ? 1.5 : u.size < 1 ? .6 : 1);
    const gap = f => (f.s.ice || f.s.soft || f.t.stun || f.t.bind || f.t.blind || (f.s.up && !f.d.flyer) || f.m && f.m.open) ? K.gap : 1;
    if (u.s.sleep || u.s.ice) { st.act = 'skip'; st.note = u.s.ice ? '{n}は 凍りついて うごけない！' : '{n}は ぐうぐう 眠っている…'; if (u.s.ice) { u.s.ice = 0; u.t.ice = 0; } return st; }
    if (act === 'look') return st;
    if (act === 'sing') { st.hits = root.Ch2.rules.sing(b); return st; }
    if (act === 'nanori') {
      const r = root.Ch2.rules.nanori(b);
      return r ? Object.assign(st,r) : B.friendAct(b,id,B.autoFriend(b,id));
    }
    if (act === 'cheer') { const n = Math.min(K.cheer, b.maxVoice - b.voice); b.voice += n; st.voice = n; return st; }
    if (act === 'guard') {
      const tg = F.filter(f => f.intent && f.intent.t).sort((p, q) => B.threat(q) - B.threat(p))[0];
      const g = B.get(b, tg ? tg.intent.t : 'fin') || B.party(b)[0];
      g.t.guard = 1;
      // 全体攻撃や小さな攻撃をかばっても、次の大技に備えられる。
      if (tg && K.guardRest && B.threat(tg) >= K.guardAt) u.t.tired = K.guardRest + 1;
      st.hits.push({ id: g.id, ev: 'guard' }); return st;
    }
    if (act === 'heal') { const g = B.party(b).sort((p, q) => p.hp / p.max - q.hp / q.max)[0]; g.s.hurt = 0; if (K.healRest) u.t.rest = K.healRest + 1; st.hits.push({ id: g.id, ev: 'heal', heal: mend(g, K.heal[0] + b.lv * K.heal[1]) }); return st; }
    if (!F.length) return null;
    if (b.opt.winter==='snowball') {
      const f = pick(q=>!q.s.sleep) || pick();
      st.act='snow';
      st.hits.push({id:f.id,dmg:strike(b,f,Math.round(u.atk*might*gap(f)),{phys:1}),ko:f.gone==='ko'});
      return st;
    }
    if (act === 'fire') { const f = pick(q => !q.s.sleep && !q.d.fireBody && !q.s.wet) || pick(q => !q.d.fireBody) || pick(); const pw = b.power; b.power = Math.round((u.atk - 1) * might * gap(f)); st.hits.push(hitOne(b, f, { w: 'ig', neg: false })); b.power = pw; return st; }
    const smash = act === 'smash', any = () => pick(q => !q.s.sleep) || pick(), f = smash ? (pick(q => q.s.ice) || pick(q => q.s.stone) || any()) : any(), h = { id: f.id, ev: smash ? 'smash' : 'sneak' };
    if (smash && f.s.up && !f.d.flyer) { f.s.up = 0; f.t.up = 0; h.down1 = 1; }
    const carry = L.touch(u, f); h.dmg = strike(b, f, Math.round((u.atk + (smash ? 1 : 0)) * might * gap(f)), { phys: 1, hammer: smash }); if (smash && f.s.stone && f.d.stoneArmor && !f.gone) { f.s.stone = 0; h.note = 'がきん！ {n}の よろいに ひびが入って、くだけた！'; }
    if (!f.gone) carry.forEach(tk => { const r = hitOne(b, f, tk); h.dmg += r.dmg || 0; h.carry = r.ev; }); h.ko = f.gone === 'ko'; if (h.ko === false && calm(b, f)) h.calm = 1;
    st.hits.push(h); if (!smash && !b.ev.stole && b.opt.steal !== false) { b.ev.stole = 1; st.steal = 1; }
    return st;
  };
  B.allyActs = b => b.ents.filter(e => e.summoned && alive(e)).map(u => { const f = B.foes(b)[0]; if (!f || u.s.sleep || u.s.ice) return null; const st = { type: 'act', by: u.id, act: 'bump', hits: [] }, h = { id: f.id, ev: 'smash' }; const carry = L.touch(u, f); h.dmg = strike(b, f, u.atk, { phys: 1 }); if (!f.gone) carry.forEach(tk => { const r = hitOne(b, f, tk); h.dmg += r.dmg || 0; }); h.ko = f.gone === 'ko'; st.hits.push(h); return st; }).filter(Boolean);

  // ---- 相手 ----　予告（intent.n）は 補正前の もとの力。大小・うとうと・おそい・ひえ は atkOf で、見せるとき（threat）と 当てるとき（hurt）に、そのときの状態で いちどだけ かける
  B.atkOf = (u, n) => Math.max(1, Math.round((n === undefined ? u.atk : n) * (u.size > u.size0 ? 1.4 : u.size < u.size0 ? (u.size0 - u.size > 1 ? .35 : .6) : 1) * (u.t.drowsy ? .5 : 1) * (u.t.slow || u.t.cold ? .7 : 1) * (u.ease || 1)));
  B.threat = u => u.intent && u.intent.n ? B.atkOf(u, u.intent.n) : 0; B.plan = b => { B.foes(b).forEach(u => { u.intent = u.d.plan ? u.d.plan(u, b) : null; }); };
  B.pickTarget = (b, u) => { const P = b.ents.filter(e => e.side === 'a' && alive(e) && e.id !== 'nils' && (!e.s.hid || B.firm(u, 'lostsight'))); if (!P.length) return null; const i = (b.turn * 7 + (u.no || 0) * 3 + b.ents.indexOf(u)) % P.length; return P[i].id; };
  // 相手を止める手には 種類がある。一度 止められた種類には なれ、つづけて止められると ふりきって、しばらく どの手でも 止まらない。
  // 炎をはく のどを しめらせる（fizzle）のは 手ではなく 法則なので、なれない。眠りは べつに 数える（awake）
  const KIND = { ice: 'ice', stun: 'stun', bind: 'bind', air: 'air', high: 'high', lostsight: 'see', blind: 'see' };
  B.firm = (u, why) => !!(KIND[why] && (u.t.firm || u.t['used_' + KIND[why]]));
  const stops = (b, u) => {
    const s = u.s, t = u.t, it = u.intent; if (s.sleep) return ['sleep']; const W = [s.ice && 'ice', t.stun && 'stun', t.bind && 'bind']; if (!it) return W.concat('idle').filter(Boolean); const g = it.t && B.get(b, it.t);
    return W.concat(s.up && !u.d.flyer && it.k === 'hit' && 'air', it.k === 'breath' && (t.fizzle || (u.d.fireBody && (s.wet || !s.fire))) && 'fizzle', it.k === 'hit' && !it.reach && g && g.s.up && 'high', g && g.s.hid && 'lostsight',
      t.blind && !['charge', 'idle', 'breath'].includes(it.k) && 'blind').filter(Boolean); // ぜんいんへの 大技は、目がくらんでいても とんでくる
  };
  // いま なぜ動けないか（表示にも使う）／とらわれているのに、もうすぐ ふりほどく もの
  B.blocked = (b, u) => stops(b, u).find(k => !B.firm(u, k)) || '';
  B.strains = (b, u) => stops(b, u).filter(k => B.firm(u, k));
  const BLOCK = { sleep: '{n}は すやすや 眠っている。', ice: '{n}は 凍っていて うごけない！', stun: '{n}は くらくらして うごけない！', bind: '{n}は 身うごきが とれない！', air: '{n}は 空中で 手足を ばたばたさせている。', fizzle: '「ぷすん」……{n}の のどから、しめった けむりが 出た。', high: '{n}は とびあがったが、とどかない！', lostsight: '{n}は 相手を 見うしなって、きょろきょろしている。', blind: '{n}は 目がくらんで、なにもない ところを おそった！' };
  // なれた相手が、とらわれた体で むりやり動きだすとき
  const BREAK = { ice: '{n}は 体の 氷を ばりんと くだいた！', stun: '{n}は 頭をふって、しびれを ふりはらった！', bind: '{n}は 力まかせに ふりほどいた！', air: '{n}は 空中で 体を ひねって、むかってきた！', high: '{n}は 力いっぱい 地面を けって、とびあがった！', lostsight: '{n}は けはいを たどって、さがしあてた！', blind: '{n}は 目をとじたまま、音を たよりに むかってきた！' };
  B.FIRM = { used: '{n}は、その手に もう なれている。……すぐに 動きだしそうだ。ちがう手なら、どうだろう？', firm: '{n}は、ぐっと こらえている。……いまは、どんな手でも 止まりそうにない！' };
  B.enemyAct = (b, u) => {
    if (u.gone || !B.party(b).length) return null; const why = B.blocked(b, u), it = u.intent, st = { type: 'foe', by: u.id, k: it ? it.k : 'idle', hits: [] };
    if (why === 'idle') { st.note = u.d.idleText || '{n}は 様子を うかがっている。'; return st; }
    if (why) {
      const t = u.t; st.k = 'skip'; st.why = why; st.note = u.d.blockText?.[why] || BLOCK[why]; if (why === 'ice') { u.s.ice = 0; t.ice = 0; } if (why === 'blind') t.blind = Math.max(0, t.blind - 1); if (why === 'stun') t.stun = 0; if (why === 'bind') t.bind = 0;
      if (it && it.k === 'hit' && u.m) u.m.charge = 0;
      if (it && it.k === 'charge') {
        // 眠り、角の放電は例外。動きだけを封じても、大技の巡は先送りしない。
        u.m = u.m || {};
        if (u.d.keen && KIND[why] && (!u.d.stormBody || u.s.shock)) st.kept = 1;
        else u.m.lag = (u.m.lag || 0) + 1;
      }
      if (KIND[why]) t['used_' + KIND[why]] = K.used + 1; if (why !== 'fizzle') t.held = (t.held || 0) + 1;
      if (KIND[why] && t.held >= K.hold) { t.held = 0; t.firm = K.firm + 1; st.note += u.d.pair==='yubikiri'?'　……指に 力が もどった。しばらくは、止められそうにない！':'　……でも、目の色が かわった。しばらくは、止められそうにない！'; }
      if (st.kept) st.note += '　……それでも、力は たまっていく！';
      return st;
    }
    const br = B.strains(b, u); u.t.held = 0; if (br.length) { st.broke = br[0]; st.pre = u.d.breakText?.[br[0]] || BREAK[br[0]]; u.t.stun = 0; u.t.bind = 0; if (u.s.ice) { u.s.ice = 0; u.t.ice = 0; } if (br.includes('blind')) u.t.blind = Math.max(0, u.t.blind - 1); }
    const hurt = (g, n, w) => {
      const h = { id: g.id, ev: 'hit' }, o = { enemy: true };
      if (g.t.dodge === b.turn && it.k === 'hit' && it.mirror !== 'back') { g.t.dodge = 0; return { id: g.id, ev: 'dodge', note: '{n}は ひらりと かわした！' }; }
      h.dmg = strike(b, g, B.atkOf(u, n), o);
      if (o.grit) h.grit = 1;
      if (g.down || g.gone) { h.down = 1; return h; }
      if (h.dmg) {
        const c = w ? [{ w, neg: false }] : L.touch(u, g);
        c.forEach(tk => { const ev = L.apply(g, tk, {}); timers(g, ev); h.carry = ev; });
        if (h.dmg >= g.max * .3) g.s.hurt = 1;
      }
      return h;
    };
    if (u.d.act) { const r = u.d.act(u, b, st, hurt); if (r) return st; }
    if (it.k === 'hit') { let g = B.get(b, it.t); if (!g || !alive(g)) g = B.get(b, B.pickTarget(b, u)); if (g) st.hits.push(hurt(g, it.n, it.w)); }
    else if (it.k === 'breath') B.party(b).forEach(g => { if (!g.s.hid) st.hits.push(hurt(g, it.n, it.w)); });
    else if (it.k === 'charge') { u.m = u.m || {}; u.m.charge = 1; st.note = it.note || '{n}は 力を ためている……！'; }
    else if (it.k === 'eat') { const w = B.eatWord(b, u); st.word = w; if (w) { st.note = 'ぱくっ！ {n}が「' + HV.WORDS[w].kana + '」の字を 食べた！'; if (it.n) { const g = B.get(b, 'fin'); st.hits.push(hurt(g, it.n)); } } else { const g = B.get(b, 'fin'); st.hits.push(hurt(g, it.n || 2)); } }
    else if (it.k === 'spore') { B.party(b).forEach(g => { if (g.s.up || g.s.hid) return; if (g.t.drowsy) { g.s.sleep = 1; g.t.sleep = K.sleepLen; st.hits.push({ id: g.id, ev: 'sleep' }); } else { g.t.drowsy = 2; st.hits.push({ id: g.id, ev: 'drowsy' }); } }); st.note = '{n}が 眠りの 胞子を ふりまいた！'; }
    else if (it.k === 'idle') st.note = it.note || u.d.idleText || '{n}は 様子を うかがっている。';
    if (!u.gone && calm(b, u)) { st.calm = 1; }
    return st;
  };
  B.eatWord = (b, u) => { const c = Object.keys(b.used).filter(w => !b.eaten[w] && !b.gold.includes(w)); if (!c.length) return null; const w = c.sort((p, q) => b.used[q] - b.used[p])[0]; b.eaten[w] = u.d.boss ? 3 : 2; b.used[w] = 0; u.m = u.m || {}; u.m.ate = w; return w; };

  // ---- ときが すすむ ----
  B.endRound = b => {
    const st = { type: 'time', hits: [], notes: [] };
    b.ents.forEach(u => {
      if (u.gone || u.down || !u.max) return; const s = u.s, t = u.t;
      if (s.fire && t.fire && !u.d.fireBody) { t.fire--; const d = strike(b, u, u.side === 'e' ? 2 + Math.floor(b.power * K.burn) : 2, { w: 'ig' }); st.hits.push({ id: u.id, ev: 'burning', dmg: d, ko: u.gone === 'ko', down: u.down }); if (!t.fire) s.fire = 0; }
      if (u.gone || u.down) return;
      if (s.up && t.up && !u.d.flyer) { t.up--; if (!t.up) { s.up = 0; const foe = u.side === 'e', d = foe ? strike(b, u, 3 + 2 * u.size, { phys: 1 }) : 0; st.hits.push({ id: u.id, ev: 'land', dmg: d, ko: u.gone === 'ko' }); } }
      ['cold', 'drowsy', 'slow', 'might', 'fizzle', 'awake', 'rest', 'tired', 'firm', 'used_ice', 'used_stun', 'used_bind', 'used_air', 'used_high', 'used_see'].forEach(k => { if (t[k]) t[k]--; }); if (!t.cold) s.cold = 0;
      if (s.sleep) { t.sleep = (t.sleep || 1) - 1; if (t.sleep <= 0) { s.sleep = 0; t.sleep = 0; wake(u, 0); st.hits.push({ id: u.id, ev: 'wake' }); } }
      if (t.stone) { t.stone--; if (!t.stone && !u.d.stoneArmor) { s.stone = 0; st.hits.push({ id: u.id, ev: 'unstone' }); } } if (t.hid) { t.hid--; if (!t.hid) { s.hid = 0; st.hits.push({ id: u.id, ev: 'reveal' }); } }
      if (s.shock && !u.d.stormBody) { t.shock = (t.shock || 0) + 1; if (t.shock > 1) { s.shock = 0; t.shock = 0; } }
      if (u.d.tick) u.d.tick(u, b, st); if (!u.gone && calm(b, u)) st.hits.push({ id: u.id, ev: 'calm', calm: 1, note: u.d.calmText });
      t.guard = 0; t.brace = 0; t.zapped = 0; if (t.lure) t.lure = 0;
    });
    Object.keys(b.eaten).forEach(w => { if (--b.eaten[w] <= 0) { delete b.eaten[w]; st.notes.push(w); } });
    b.voice = Math.min(b.maxVoice, b.voice + K.regen + (b.gear.regen || 0)); b.turn++; B.plan(b); return st;
  };
  B.outcome = b => { if (!B.party(b).some(u => u.id === 'fin')) return 'lose'; if (!B.foes(b).length) return 'win'; return null; };
  B.tokName = tokName; B.BLOCK = BLOCK;
  if (typeof module !== 'undefined') module.exports = HV;
})(typeof window !== 'undefined' ? window : globalThis);
