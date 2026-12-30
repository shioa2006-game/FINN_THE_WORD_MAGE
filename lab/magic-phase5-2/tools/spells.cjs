/* 研究室の法則だけの検査。時刻を手で進め、実際には待たずに消える境目を比べる。 */
'use strict';
const assert = require('node:assert/strict');
const HV = require('../../../js/lexicon.js');
require('../../../js/laws.js');
require('../spells.js');
const S = globalThis.Spells;
const make = (id, tags = '', def = {}) =>
  Object.assign(HV.laws.make({ kind: id, name: id, tags, ...def }, id), { copies: {} });
const bones = Array.from({ length: 5 }, (_, i) => make('bone' + i, 'tera', { kind: 'bone' }));
const oke = make('oke', 'vita som', { person: true });
const sock = make('sock');
const homes = Array.from({ length: 9 }, (_, i) => make('home' + i, '', { kind: 'house' }));
const candle = make('candle', 'ig lumi');
const basin = make('basin', 'ak', { water: true, mirror: true });
const world = [...bones, oke, sock, ...homes, candle, basin];
const id = e => ({ id: e.id });
const sel = (...words) => ({ sel: words });
const target = q => S.targets(world, q);
const command = (who, fx, to, letter) => ({ who, fx, to, letter });
let now = 0;
function cast(...args) {
  const spell = command(...args);
  assert.equal(S.problem(world, spell), '');
  const result = S.cast(world, spell, now);
  assert(result.ok && result.hit.length && result.events.length);
  assert.doesNotMatch(result.text, /undefined|[{}]|NaN/);
  return result;
}
const copy = (e, w, to) => cast(id(e), ['mira'], to, w);
const on = (e, ...fx) => cast(id(e), fx);
function reject(...args) {
  const before = JSON.stringify(world);
  const spell = command(...args);
  const result = S.cast(world, spell, now);
  assert(!result.ok && result.text && !result.hit.length);
  assert.equal(result.text, S.problem(world, spell));
  assert.equal(JSON.stringify(world), before);
}

// 条件、直接、名札の違い。任意語テラを持たない人も空条件で五つに届く。
assert.equal(HV.WORD_ORDER.length, 16);
assert.equal(HV.lang.deed(['non', 'mira']), '本物にもどす');
assert.equal(HV.lang.phrase(['mira']), 'うつっているものすべて');
assert.deepEqual(target(sel('tera')), bones);
assert.deepEqual(S.targets(bones, sel()), bones);
assert.equal(cast(sel('tera'), ['ruf']).hit.length, 5);
assert.deepEqual(cast({ tag: 'bone2' }, ['som']).hit, ['bone2']);
assert.deepEqual(target(sel('som', 'tera')), [bones[2]]);
oke.away = true;
assert(!target(sel()).includes(oke));
assert.deepEqual(target(id(oke)), []);
assert.deepEqual(cast({ tag: 'oke' }, ['ruf']).hit, ['oke']);
assert(oke.s.up && oke.s.sleep);
on(sock, 'non', 'ruf');
assert.deepEqual(cast(id(sock), ['vel'], { tag: 'oke' }).flew, []);
on(sock, 'ruf');
assert.deepEqual(cast(id(sock), ['vel'], { tag: 'oke' }).flew, ['sock']);
reject(id(sock), ['vel'], sel());
reject(id(sock), ['vel'], id(sock));
oke.away = false;

// 言葉の選び間違いと禁止例。写しのしるしと、写せる中身を分ける。
assert.deepEqual(S.words(basin), ['ak', 'mira']);
assert.deepEqual(S.copyable(basin), ['ak']);
assert.deepEqual(target(sel('mira')), [basin]);
reject(id(oke), ['mira'], id(sock), 'vita');
reject(id(basin), ['mira'], id(sock), 'mira');
reject(id(oke), ['mira'], id(sock), 'oke');
reject(id(candle), ['mira'], id(sock));
reject(id(candle), ['mira'], id(candle), 'lumi');
reject(sel('tera'), ['mira'], id(sock), 'tera');
reject(id(sock), ['non']);
reject(sel('non'), ['ruf']);
reject(id(candle), ['mira'], sel('non'), 'ig');
reject(id(candle), ['mira', 'ak'], id(sock), 'lumi');
const lost = make('lost', 'tera', { lost: ['tera'] });
assert.deepEqual(S.copyable(lost), []);
for (const w of [...Object.keys(HV.laws.TAG).filter(w => w !== 'vita'), 'gran']) {
  const src = make('source', w === 'gran' ? '' : w, { size: w === 'gran' ? 2 : 1 });
  const dst = make('target');
  const pair = [src, dst];
  assert.deepEqual(S.copyable(src), [w]);
  assert(S.cast(pair, command(id(src), ['mira'], id(dst)), 0).ok);
  assert(HV.laws.has(dst, w) && S.words(dst).includes('mira'));
  assert.equal(S.tick(pair, S.duration), 1);
  assert(!HV.laws.has(dst, w) && HV.laws.has(src, w));
}

// 授業固有の反応でも、同じ対象のほかの写しを消さない。
copy(oke, 'som', id(bones[0]));
assert.equal(on(bones[0], 'som').events[0].ev, 'deeper');
assert(bones[0].copies.som);
on(bones[0], 'non', 'som');
assert(!bones[0].s.sleep && !bones[0].copies.som);
copy(oke, 'som', id(bones[0]));
on(bones[0], 'non', 'mira');
assert(!bones[0].s.sleep && bones[0].s.stone && oke.s.sleep);
copy(bones[0], 'tera', id(candle));
assert.equal(on(candle, 'ak').events[0].ev, 'relight');
assert(candle.s.fire && candle.s.stone && candle.copies.tera);
on(candle, 'non', 'mira');
assert(candle.s.fire && candle.s.light && !candle.s.stone);
copy(candle, 'ig', id(basin));
assert(basin.s.fire && basin.copies.ig);
on(basin, 'non', 'mira');
assert(!basin.s.fire && basin.s.wet);

// 九軒。火の写しと単純な点火、光の写し、条件宛先、写しだけの解除。
const [a, b] = homes;
assert.equal(on(a, 'ig').events[0].ev, 'oil');
assert(!a.s.fire && !a.s.light);
assert.equal(copy(candle, 'ig', id(a)).events[0].ev, 'char');
assert(a.s.burnt && a.s.fire && !a.s.light && candle.s.fire);
assert.equal(on(a, 'ig').events[0].ev, 'roof');
assert(a.s.fire && a.copies.ig);
on(a, 'non', 'mira');
assert(a.s.burnt && !a.s.fire);
on(a, 'sana');
assert(!a.s.burnt);
copy(candle, 'lumi', sel('non', 'ig'));
assert(homes.every(e => e.s.light && e.copies.lumi));
assert(!candle.copies.lumi && candle.s.light);
cast(sel('mira'), ['non', 'mira']);
assert(homes.every(e => !e.s.light));
assert.deepEqual(target(sel('mira')), [basin]);
copy(candle, 'lumi', sel());
assert(!candle.copies.lumi);
cast(sel('mira'), ['non', 'mira']);
on(candle, 'ak', 'non', 'ig', 'non', 'lumi');
assert(candle.s.light && candle.s.fire);

// 一枚ずつ別の期限。写しを写した先を独立させ、元の期限後の再利用を防ぐ。
copy(candle, 'lumi', id(a));
now = 1;
copy(a, 'lumi', id(b));
copy(bones[0], 'tera', id(a));
now = 2;
assert.equal(copy(a, 'lumi', id(b)).events[0].ev, 'renew');
assert.deepEqual(target(sel('mira', 'non', 'tera', 'lumi')), [b]);
assert.equal(S.tick(world, S.duration - .001), 0);
now = S.duration;
assert.equal(S.tick(world, now), 1);
assert(a.s.stone && !a.s.light && b.s.light);
reject(id(a), ['mira'], id(sock), 'lumi');
now++;
assert.equal(S.tick(world, now), 1);
assert(!a.s.stone && b.s.light);
now++;
assert.equal(S.tick(world, now), 1);
assert(!b.s.light);
assert.deepEqual(S.copyable(candle), ['ig', 'lumi']);

// 借りた性質と、本来の法則の接続。後に起きたことを巻き戻さない。
copy(candle, 'ig', id(bones[0]));
assert.equal(on(bones[0], 'ak').events[0].ev, 'crack');
assert(bones[0].s.hurt && !bones[0].copies.ig);
copy(basin, null, id(a));
on(a, 'non', 'ig');
assert(a.s.ice);
copy(candle, 'lumi', id(b));
on(b, 'lumi');
assert(b.s.light === 2 && !b.copies.lumi);
copy(candle, 'lumi', id(sock));
cast(id(sock), ['vel'], id(a));
assert(a.s.light);
now += S.duration;
S.tick(world, now);
assert(!a.s.wet && !a.s.ice && a.s.light && b.s.light && !sock.s.light);
assert(bones[0].s.hurt);
on(sock, 'nil');
copy(basin, 'ak', id(sock));
assert(!target(sel('mira')).includes(sock));
assert.deepEqual(target(sel('nil', 'mira')), [sock]);
cast(sel('nil', 'mira'), ['non', 'mira', 'non', 'nil']);
assert(!sock.s.wet && !sock.s.hid);

// 第一章の語だけで組んだ文も同じ状態で九軒を点灯できる。
cast(sel('non', 'lumi'), ['lumi']);
assert(homes.every(e => e.s.light && !e.copies.lumi));

// 水・氷・雷・光・火を運ぶ文に、ほかの命令をつなげる。
// 着弾時は先の性質に接触し、後続の命令は最初に決めた対象にかかる。
let trials = 0;
for (const tags of ['ak', 'ak ice', 'ak tor lumi', 'ig']) {
  for (const w of HV.WORD_ORDER.filter(w => !['non', 'mira'].includes(w))) {
    for (const fx of [['vel', 'non', w], ['non', w, 'vel'], ['vel', w]]) {
      for (const dest of [make('person', 'vita', { person: true }), make('candle', 'ig lumi'), make('house')]) {
        const source = make('thing', tags);
        const result = S.cast([source, dest], command(id(source), fx, id(dest)), 0);
        assert(result.ok && result.events.length && result.hit.includes(source.id));
        assert(result.events.every(r => r.ev && r.text && !r.text.includes('undefined')));
        if (dest.kind === 'candle') assert(dest.s.fire && dest.s.light);
        trials++;
      }
    }
  }
}
console.log('名ざし、転写、期限、打ち消し、第一章の法則と別解、ヴェルと他の語の組合せ', trials, '件を確認');
