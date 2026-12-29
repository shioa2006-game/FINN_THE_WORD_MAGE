/* 「そのとき 唱えられる呪文」の候補を ならべる。むずかしさ（tier）ごとに 思いつく幅が ちがう。
 *   1 … 一語ずつ。おぼえたての人
 *   2 … 授業や 仲間の言葉で 教わる 組み合わせまで（二段の火、凍らせる、たたきつける、眠らせる、なおす）
 *   3 … 三・四語の組み合わせ、まとめて狙う条件、まわりのもの、仲間への おまじない */
const T1 = [['ig'], ['ak'], ['ruf'], ['gran'], ['som'], ['lumi'], ['tor'], ['sil'], ['tera'], ['ami'], ['nil'], ['vita']];
const T2 = [['non', 'ig'], ['non', 'ruf'], ['non', 'sana'], ['ig', 'ig'], ['ak', 'tor'], ['ak', 'non', 'ig'], ['ruf', 'non', 'ruf'], ['som', 'som'], ['non', 'lumi'], ['non', 'gran'], ['non', 'tera'], ['lumi', 'lumi'], ['non', 'vel']];
const T3 = [['ak', 'non', 'ig', 'non', 'sana'], ['ruf', 'ruf', 'non', 'ruf'], ['ig', 'ig', 'ig'], ['ak', 'ig', 'ig'], ['non', 'tera', 'ig'], ['non', 'nil'], ['non', 'nil', 'ami'], ['sil', 'ig'], ['sil', 'sil'], ['non', 'vita'], ['non', 'tor'], ['ak', 'sana'], ['ak', 'tor', 'sana'], ['non', 'ak'], ['ak', 'non', 'ig', 'gran'], ['non', 'sana', 'tor'], ['non', 'sana', 'ig'], ['non', 'ruf', 'non', 'ruf'], ['non', 'som'], ['ak', 'tor', 'non', 'sana'], ['ig', 'ak'], ['ruf', 'non', 'ruf', 'non', 'sana'], ['non', 'sana', 'ak', 'tor'], ['sana']];
const ENV = [[['ig', 'ak'], 0], [['vel'], 1], [['ig', 'vel'], 1], [['ig'], 0], [['gran', 'vel'], 1], [['gran', 'gran', 'vel'], 1], [['non', 'ig'], 0], [['vita'], 0], [['gran', 'vita'], 0], [['lumi', 'lumi'], 0], [['lumi'], 0], [['ak'], 0], [['tor', 'vel'], 1], [['non', 'ig', 'vel'], 1], [['tera', 'vel'], 1], [['ig', 'non', 'ig'], 0], [['tera', 'ig', 'ak'], 0]];
const PAL = [['sana'], ['ami'], ['gran'], ['tera'], ['ruf'], ['nil'], ['ak'], ['sana', 'ami'], ['ami', 'gran'], ['vita']];
const cost = (who, fx) => (who.sel ? who.sel.length : 0) + fx.length;

function list(HV, b, words, tier, o) {
  o = o || {}; const B = HV.battle, know = new Set(words), has = fx => fx.every(w => know.has(w) && !b.eaten[w]), out = [], lim = Math.min(b.breath, b.voice);
  const put = (who, fx, to) => { if (cost(who, fx) <= lim && has(fx) && (!who.sel || has(who.sel))) out.push({ k: 'cast', sp: to ? { who, fx, to } : { who, fx } }); };
  const foes = B.foes(b), seen = foes.filter(f => !f.s.hid), party = B.party(b), env = b.ents.filter(e => e.side === 'o' && !e.gone && !e.s.hid);
  const F = tier >= 3 ? T1.concat(T2, T3) : tier === 2 ? T1.concat(T2) : T1; const one = {}; // おなじ相手・おなじ状態の 二体めは はぶく
  const tag = f => f.kind + f.hp + JSON.stringify(f.s) + (f.intent ? f.intent.k : ''); const mark = foes.filter(f => { const k = tag(f); return one[k] ? 0 : (one[k] = 1); });
  if (!o.envOnly) { mark.forEach(f => F.forEach(fx => put({ id: f.id }, fx))); if (know.has('vel') && !b.eaten.vel && tier >= 2) mark.forEach(f => { const t = foes.find(q => q !== f); if (t) put({ id: f.id }, ['vel'], t.id); }); }
  if (tier >= 2 && foes.length > 1 && !o.envOnly) sels(HV, b, words, tier).forEach(sel => F.forEach(fx => put({ sel }, fx)));
  if (tier >= 2 && !o.envOnly) party.forEach(p => { PAL.slice(0, tier >= 3 ? 99 : 4).forEach(fx => { if (fx[0] === 'sana' && p.hp > p.max * .8 && !p.s.hurt) return; if (fx.includes('vita') && p.hp > p.max * .8) return; put({ id: p.id }, fx); }); });
  if (tier >= 2 && party.length > 1 && know.has('ami') && !o.envOnly) ['sana', 'gran', 'ami', 'tera', 'nil'].forEach(w => { if (w === 'sana' && party.every(p => p.hp > p.max * .75)) return; if (tier >= 3 || w === 'sana') put({ sel: ['ami'] }, [w]); });
  if (tier >= 2) env.forEach(e => ENV.slice(0, tier >= 3 ? 99 : 4).forEach(([fx, to]) => { if (to) { if (!e.d.fixed || e.d.wheel) mark.slice(0, e.d.wave ? 1 : 3).forEach(f => put({ id: e.id }, fx, f.id)); } else put({ id: e.id }, fx); }));
  return out;
}
// 相手だけを ちょうど（または 二体いじょう）まとめて ねらえる いちばん短い条件
function sels(HV, b, words, tier) {
  const L = HV.laws, foes = HV.battle.foes(b), live = b.ents.filter(e => !e.gone && !e.down), ws = words.filter(w => w !== 'non' && !b.eaten[w]), non = words.includes('non'), c = []; ws.forEach(w => { c.push([w]); if (non) c.push(['non', w]); }); if (tier >= 3 && non) c.push(['vita', 'non', 'ami'].filter(w => words.includes(w)));
  const got = {}, out = []; c.forEach(sel => { if (sel.length === 2 && sel[0] !== 'non' || !sel.length) return; const T = L.targets(live, { sel }); if (T.filter(e => e.side === 'e').length < 2 || T.some(e => e.side === 'a')) return; const k = T.map(e => e.id).join(); if (got[k]) return; got[k] = 1; out.push(sel); }); return out;
}
module.exports = { list, sels, T1, T2, T3, ENV, PAL, cost };
