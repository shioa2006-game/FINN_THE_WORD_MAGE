/* 相手ごとの差しかえ。NOW が現行の値。foes:{ shika:{ hp:96 } } のように、変えるところだけ 書く。
 * from は bestiary.js の文字列そのもの。値から to を くみたてる。 */
const NOW = {
  kabu: { hp: 11, atk: 3 }, usagi: { hp: 20, atk: 5, rush: 1.9 }, kaeru: { hp: 22, atk: 4 }, hokori: { hp: 10, atk: 3 }, shimi: { hp: 20, atk: 4 },
  dake: { hp: 32, atk: 5, big: 1.3 }, hino: { hp: 35, atk: 6, fire: 7 }, mogu: { hp: 34, atk: 8, big: 1.3 },
  shika: { hp: 84, atk: 9, storm: 9, kick: 1.1, first: 0 }, yoroi: { hp: 54, atk: 10, big: 1.7, first: 0 },
  axel: { hp: 44, atk: 5, k: [1.1, 1.2, 1.4], learn: 0 },
  libra: { hp: 170, atk: 11, storm: 7, storm2: 9, hit: 1.25, hit2: 1.5, rage: 0 },
  kage: { hp: 120, atk: 13, big: 1.6, melt: 0, order: 0 },
};
const p = (id, from, to) => ({ file: 'bestiary.js', id, from, to });
const same = (k, d, keys) => keys.every(q => JSON.stringify(d[q]) === JSON.stringify(NOW[k][q]));
function patches(foes) {
  const out = []; for (const k of Object.keys(foes)) {
    if (!NOW[k]) throw new Error('そんな相手は いない：' + k); Object.keys(foes[k]).forEach(q => { if (!(q in NOW[k])) throw new Error(`${k} に「${q}」という値は ない`); });
    const n = NOW[k], d = Object.assign({}, n, foes[k]); out.push(...HPATK(k, n, d)); if (PLAN[k]) out.push(...PLAN[k](d, n));
  } return out;
}
const HEAD = { kabu: "plantBody: 1, noGrow: 1, hp: 11, atk: 3", usagi: "tags: 'vita vel', hp: 20, atk: 5", kaeru: "tags: 'vita', hp: 22, atk: 4", hokori: "fluff: 1, hp: 10, atk: 3", shimi: "fluff: 1, hp: 20, atk: 4", dake: "plantBody: 1, hp: 32, atk: 5", hino: "fireBody: 1, hp: 35, atk: 6", mogu: "stoneArmor: 1, hp: 34, atk: 8", shika: "stormBody: 1, hp: 84, atk: 9", yoroi: "tags: 'vita', hp: 54, atk: 10", axel: "person: 1, hp: 44, atk: 5", libra: "noKO: 1, hp: 170, atk: 11", kage: "tags: 'vita nil vel', hp: 120, atk: 13" };
const HPATK = (k, n, d) => n.hp === d.hp && n.atk === d.atk ? [] : [p(k + 'の体力と力', HEAD[k], HEAD[k].replace(`hp: ${n.hp}, atk: ${n.atk}`, `hp: ${d.hp}, atk: ${d.atk}`))];
const PLAN = {
  usagi: d => same('usagi', d, ['rush']) ? [] : [p('ウサギの体当たり', "hit(b, u, 1.9, { reach: 1, big: 1 })", `hit(b, u, ${d.rush}, { reach: 1, big: 1 })`)],
  dake: d => same('dake', d, ['big']) ? [] : [p('ダケの体当たり', "cyc(b, u, { k: 'spore' }, hit(b, u), hit(b, u, 1.3))", `cyc(b, u, { k: 'spore' }, hit(b, u), hit(b, u, ${d.big}))`)],
  hino: d => same('hino', d, ['fire']) ? [] : [p('トカゲの炎', "{ k: 'breath', n: B.atkOf(u, 7), w: 'ig' }", `{ k: 'breath', n: B.atkOf(u, ${d.fire}), w: 'ig' }`)],
  mogu: d => same('mogu', d, ['big']) ? [] : [p('モグラの突きあげ', "hit(b, u, 1.3)),\n      calm: u => u.s.up, calmText: '{n}の 岩の よろいが", `hit(b, u, ${d.big}, { big: 1 })),\n      calm: u => u.s.up, calmText: '{n}の 岩の よろいが`)],
  shika: d => same('shika', d, ['storm', 'kick', 'first']) ? [] : [p('シカの動き', "plan: (u, b) => cyc(b, u, { k: 'charge', note: '{n}の角に、雷が あつまっていく……！' }, { k: 'breath', n: B.atkOf(u, 9), w: 'tor' }, hit(b, u, 1.1, { reach: 1 })),", `plan: (u, b) => cyc(b, u, ${rot(["{ k: 'charge', note: '{n}の角に、雷が あつまっていく……！' }", `{ k: 'breath', n: B.atkOf(u, ${d.storm}), w: 'tor' }`, `hit(b, u, ${d.kick}, { reach: 1 })`], d.first).join(', ')}),`)],
  yoroi: d => same('yoroi', d, ['big', 'first']) ? [] : [p('よろいの動き', "plan: (u, b) => cyc(b, u, hit(b, u), { k: 'charge', note: '{n}は 剣を 高く ふりあげた……！' }, hit(b, u, 1.7, { big: 1 })),", `plan: (u, b) => cyc(b, u, ${rot(["hit(b, u)", "{ k: 'charge', note: '{n}は 剣を 高く ふりあげた……！' }", `hit(b, u, ${d.big}, { big: 1 })`], d.first).join(', ')}),`)],
  axel: d => (same('axel', d, ['k']) ? [] : [p('アクセルの動き', "cyc(b, u, hit(b, u, 1.1, { w: 'ig', reach: 1 }), { k: 'idle', note: 'アクセルは 前髪を なおしている。' }, hit(b, u, 1.2, { w: 'ak', reach: 1 }), hit(b, u, 1.4, { w: 'ig', reach: 1 }))", `cyc(b, u, hit(b, u, ${d.k[0]}, { w: 'ig', reach: 1 }), { k: 'idle', note: 'アクセルは 前髪を なおしている。' }, hit(b, u, ${d.k[1]}, { w: 'ak', reach: 1 }), hit(b, u, ${d.k[2]}, { w: 'ig', reach: 1${d.k[2] >= 1.8 ? ', big: 1' : ''} }))`)]),
  libra: d => [].concat(same('libra', d, ['storm', 'storm2', 'hit', 'hit2']) ? [] : [
    p('リブラの紙ふぶき', "n: B.atkOf(u, u.m.phase2 ? 9 : 7), paper: 1 }", `n: B.atkOf(u, (u.m.phase2 ? ${d.storm2} : ${d.storm})${d.rage ? ' * (1 + (u.m.rage || 0))' : ''}), paper: 1 }`), p('リブラの体当たり', "hit(b, u, u.m.phase2 ? 1.5 : 1.25, { reach: 1, big: 1 })", `hit(b, u, (u.m.phase2 ? ${d.hit2} : ${d.hit})${d.rage ? ' * (1 + (u.m.rage || 0))' : ''}, { reach: 1, big: 1 })`)],
    d.rage ? [p('リブラの はらぺこ', "if (!w) { st.note = '{n}は 口をあけた。……食べる言葉が、見つからない。'; return true; }", `if (!w) { u.m.rage = Math.min(${d.rage * 3}, (u.m.rage || 0) + ${d.rage}); st.note = '{n}は 口をあけた。……食べる言葉が、見つからない。　おなかを すかせて、あばれだした！'; return true; }`), p('リブラの いらだち', "b.eaten[w] = 3; b.used[w] = 0; u.m.ate = w; st.word = w;", "b.eaten[w] = 3; b.used[w] = 0; u.m.ate = w; st.word = w; u.m.rage = 0;"), p('リブラの かみきれない', "声の言葉は、紙には のっていない！'; return true; }", `声の言葉は、紙には のっていない！'; u.m.rage = Math.min(${d.rage * 3}, (u.m.rage || 0) + ${d.rage}); return true; }`)] : []),
  kage: d => [].concat(same('kage', d, ['big', 'melt', 'order']) ? [] : [p('カゲヒョウの動き', "plan: (u, b) => cyc(b, u, hit(b, u, 1, { reach: 1 }), { k: 'charge', note: '影が、低く かまえた……！' }, hit(b, u, 1.6, { reach: 1, big: 1 })),", `plan: (u, b) => cyc(b, u, hit(b, u, 1, { reach: 1 }), { k: 'charge', note: '影が、低く かまえた……！' }, hit(b, u, ${d.big}, { reach: 1, big: 1 })),${d.melt ? "\n      act: (u, b, st) => { if (u.intent.k === 'charge' && !u.s.hid) { u.s.hid = 1; u.m = u.m || {}; u.m.charge = 1; st.note = '{n}は 影に とけて、低く かまえた……！'; return true; } return false; }," : ''}`)]),
};
const rot = (l, n) => l.slice(l.length - n).concat(l.slice(0, l.length - n)); // はじめの巡の行動を n つ おくらせる
module.exports = { NOW, patches };
