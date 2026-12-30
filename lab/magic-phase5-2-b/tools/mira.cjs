// ルートから node lab/magic-phase5-2-b/tools/mira.cjs。画面や保存を使わない。
'use strict';
const assert = require('node:assert/strict');
const H = require('../../../js/lexicon.js');
require('../../../js/laws.js');
require('../../../js/things.js');
const L = H.laws, order = H.WORD_ORDER.slice();
const make = (tags = '', extra = {}) => L.make({ name: '練習台', tags, ...extra });

// 第一章の二語の命令を、ミラの読み込み前と後で比較。ノンは各語の裏返しとして調べる。
function chapter1() {
  const tokens = order.filter(w => w !== 'non').flatMap(w => [{ w, neg: false }, { w, neg: true }]);
  const out = [];
  for (const tags of ['', 'vita', 'tera ig', 'ak sil', 'lumi ruf']) {
    for (const a of tokens) for (const b of tokens) {
      const e = make(tags);
      out.push([L.apply(e, a), L.apply(e, b), e.s, e.size, L.wordsOf(e)]);
    }
  }
  return out;
}
const baseline = chapter1();
require('../mira.js');
const M = globalThis.Mira;
assert.deepEqual(chapter1(), baseline);
assert.deepEqual(H.WORD_ORDER, [...order, 'mira']);
assert.equal(H.lang.phrase(['mira']), '写っているものすべて');
assert.equal(H.lang.deed(['non', 'mira']), '写しを消す');
assert.equal(M.duration, 45);

// 札に出る12字。選択、延長、写しの写し、個々の期限、重ねても本物が消えないこと。
const copyable = 'ruf ig ak gran som sil tera vel lumi ami tor nil'.split(' ');
const all = make(Object.keys(L.TAG).filter(w => w !== 'mira' && w !== 'nil').join(' '), { size: 3 });
const shadow = make('nil vita lumi');
assert.deepEqual([...M.options(all), ...M.options(shadow)], copyable);
assert.deepEqual(M.options(shadow), ['nil']);
assert(!M.copy(shadow, make(), 'lumi', 0).ok);
const original = structuredClone(all);
for (const w of copyable) {
  const source = w === 'nil' ? shadow : all;
  const target = make('', { size: 0 }), second = make();
  assert(M.copy(source, target, w, 0).ok, w);
  assert(L.has(target, w));
  assert.deepEqual(M.options(target), [w]);
  assert.deepEqual(L.wordsOf(target), [w, 'mira']);
  assert(M.copy(target, second, w, 10).ok);
  assert(M.copy(source, target, w, 20).ok);
  assert.equal(M.tick([target, second], 54.99), 0);
  assert.equal(M.tick([target, second], 55), 1);
  assert(!L.has(second, w));
  assert(L.has(target, w));
  assert(M.clear(target).ok);
  assert(!M.clear(target).ok);
  assert.equal(target.size, 0);
  assert.deepEqual(target.s, make().s);
  assert(!M.copy(source, structuredClone(source), w, 0).ok);
}
assert.deepEqual(all, original);
for (const w of ['vita', 'mira', 'non', 'sana', '名前']) assert(!M.copy(all, make(), w, 0).ok);
assert(!M.copy(all, all, 'lumi', 0).ok);
assert(!M.copy(all, make('', { lost: ['ig'] }), 'ig', 0).ok);
assert.deepEqual(M.options(make('vita ig', { lost: ['ig'] })), []);

// 必須10語のときも未習得の字を借りられる。条件を重ね、複数に写してまとめて消す。
const required = 'ruf ig ak non sil sana ami vel tor nil'.split(' ');
H.S = { words: [...required, 'mira'] };
const prop = (kind, extra) => L.make(H.thing(kind, kind, 0, 0, extra));
const candle = prop('candle', { tags: 'ig lumi' }), stone = prop('stone');
const a = make('ak'), b = make('ak'), hidden = make('ak nil');
const world = [candle, stone, a, b, hidden];
assert.deepEqual(M.options(candle), ['ig', 'lumi']);
assert.deepEqual(M.options(stone), ['tera']);
for (const e of L.targets(world, { sel: ['ak', 'non', 'lumi'] })) assert(M.copy(candle, e, 'lumi', 0).ok);
assert.deepEqual(L.targets(world, { sel: ['lumi', 'non', 'mira'] }), [candle]);
assert.deepEqual(L.targets(world, { sel: ['lumi', 'mira'] }), [a, b]);
assert(M.copy(stone, a, 'tera', 15).ok);
assert.equal(M.tick(world, 45), 2);
assert.deepEqual(L.targets(world, { sel: ['mira'] }), [a]);
assert(M.copy(candle, a, 'lumi', 46).ok);
assert(M.clear(a).ok);
assert.deepEqual(L.wordsOf(a), ['ak']);
assert.deepEqual(H.S.words, [...required, 'mira']);

// 同じ茶わんに、ろうそくのどちらの字を写すかで結果が違う。
const cup = prop('teacup');
assert(M.copy(candle, cup, 'ig', 0).ok);
assert(cup.s.fire && !cup.s.light);
assert(M.clear(cup).ok);
assert(M.copy(candle, cup, 'lumi', 0).ok);
assert(cup.s.light && !cup.s.fire);
assert(M.clear(cup).ok);
assert(M.copy(stone, cup, 'tera', 0).ok);
assert(cup.s.stone && !H.S.words.includes('tera'));

// 借りた光とルフはどちらが先でも同じ状態。時間が来たら写しだけ消える。
for (const lightFirst of [true, false]) {
  const rock = prop('stone');
  if (lightFirst) assert(M.copy(candle, rock, 'lumi', 0).ok);
  L.apply(rock, { w: 'ruf' });
  M.sync(rock);
  if (!lightFirst) assert(M.copy(candle, rock, 'lumi', 0).ok);
  assert(rock.s.up && rock.s.light);
  assert.equal(M.tick([rock], 45), 1);
  assert(rock.s.stone && rock.s.up && !rock.s.light);
}

// 先に起こる反応の説明も第一章のまま。写しの消火で、火の期限も消える。
for (const [tags, w] of [['ak', 'ig'], ['ak ice', 'ig'], ['ig', 'ak'], ['tera ig', 'ak'],
  ['heavy', 'ruf'], ['ig', 'sil'], ['tera', 'tor'], ['vita tor', 'som']]) {
  const target = make(tags), expected = make(tags);
  const ev = L.apply(expected, { w, neg: false });
  assert.deepEqual(M.copy(all, target, w, 0), { ok: false, ev, text: L.text(ev, expected) });
  assert.deepEqual(target.s, expected.s);
}
const basin = make('ak', { water: true });
assert.equal(M.copy(candle, basin, 'ig', 0).ev, 'boil');
assert(M.clear(basin).ok);
assert.deepEqual(L.wordsOf(basin), ['ak']);
const target = make();
assert(M.copy(candle, target, 'ig', 0).ok);
assert.equal(M.copy(all, target, 'ak', 1).ev, 'sizzle');
assert(!L.has(target, 'mira'));

// 後から光を強めたら写しを離れる。写した水が凍っても期限は変わらない。
assert(M.copy(candle, target, 'lumi', 2).ok);
assert.equal(L.apply(target, { w: 'lumi' }), 'dazzle');
M.sync(target);
assert(!L.has(target, 'mira'));
assert(M.copy(all, target, 'ak', 3).ok);
assert.equal(L.apply(target, { w: 'ig', neg: true }), 'freeze');
M.sync(target);
assert.equal(M.tick([target], 48), 1);
assert.equal(target.s.ice, 0);
assert.equal(target.s.light, 2);
assert.deepEqual(L.wordsOf(target), ['lumi']);
console.log('第一章の命令' + baseline.length + '通りで結果一致。ミラ12字、借用・条件・延長・打消し・期限・反応の検査に合格。');
