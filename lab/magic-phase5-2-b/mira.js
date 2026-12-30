/* 実習ページだけが読む。第一章の札と条件判定に、写しのある間だけ立つ印を足す。 */
(function () {
  'use strict';
  const H = globalThis.HV, L = H.laws;
  const duration = 45;
  H.WORDS.mira = {
    id: 'mira', kana: 'ミラ', hue: '#4378bd', notes: [79, 86],
    glyph: 'M12 2v20M8.5 5L3 12l5.5 7zM15.5 5l5.5 7-5.5 7z',
    noun: '写し', adj: '写っている', te: '写っていて', nadj: '写っていない', nte: '写っていなくて',
    do: '写す', doTe: '写して', ndo: '写しを消す', ndoTe: '写しを消して',
    as: '写ってる', cmd: '写せ', nas: '写ってない', ncmd: '写しを消せ',
    gloss: '「どれを」の字を一つ、「どこへ」に写す。もとの字は消えない。写しは' + duration + '秒で消える。'
  };
  H.WORD_ORDER.push('mira');
  L.TAG.mira = 'mira';
  // 本編の字形を描く筆、飛翔と着弾の演出には、この札の色を渡す。
  const art = globalThis.MagicArt;
  if (art) {
    art.INK.mira = ['#effeff', '#9bdafa', H.WORDS.mira.hue, '#22386e'];
    art.GRAIN.mira = art.GRAIN.lumi;
  }

  // 習得した語の一覧は見ない。写した字からでも、別の相手に写せる。
  function options(e) {
    if (!e || e.gone) return [];
    const visible = e.s.hid ? ['nil'] : L.wordsOf(e); // 第一章の「しらべる」と同じく、影だけならニルだけが読める。
    return visible.filter(w => w !== 'vita' && w !== 'mira' && !e.lost.includes(w));
  }

  const value = (e, w) => w === 'gran' ? e.size : e.s[L.TAG[w]];
  function write(e, w, n) {
    if (w === 'gran') e.size = n;
    else e.s[L.TAG[w]] = n;
  }

  // あとから強めた光や、水で消えた火まで巻き戻さない。
  function sync(e) {
    if (!e.copies) return;
    for (const w of Object.keys(e.copies)) {
      if (value(e, w) !== e.copies[w].value) delete e.copies[w];
    }
    if (Object.keys(e.copies).length) e.s.mira = 1;
    else delete e.s.mira;
  }

  // ノン・ミラと時間切れは同じ手順。氷は第一章でも「水」なので、一緒に消える。
  function remove(e, now) {
    if (!e.copies) return 0;
    let count = 0;
    for (const [w, c] of Object.entries(e.copies)) {
      if (now < c.until) continue;
      if (value(e, w) === c.value) {
        write(e, w, c.before);
        if (w === 'ak' && !e.s.wet) e.s.ice = 0;
        count++;
      }
      delete e.copies[w];
    }
    if (!Object.keys(e.copies).length) delete e.s.mira;
    return count;
  }
  function clear(e) {
    if (!remove(e, Infinity)) return { ok: false, ev: 'already', text: e.name + 'に、消せる写しはない。' };
    return { ok: true, ev: 'clear', text: e.name + 'の写しだけが消えた。' };
  }
  function tick(world, now) {
    let count = 0;
    for (const e of world) if (e.s.mira) count += remove(e, now);
    return count;
  }

  // ミラは命令ではなく、札に見える性質を一つ置く（例：ヴェルは「動いている」）。
  // 先に別の性質と反応するときは、第一章の結果とその説明を使う。
  function reacts(s, w) {
    switch (w) {
      case 'ig': return s.ice || s.wet || s.sleep || s.cold;
      case 'ak': return s.fire || s.sleep || s.cold;
      case 'ruf': return s.heavy;
      case 'sil': return s.fire || s.ice;
      case 'som': return s.fire || s.shock;
      case 'tera': return s.up || s.sleep || s.soft;
      case 'tor': return s.stone || s.sleep;
      case 'lumi': return s.dim;
      default: return false;
    }
  }
  function copy(source, target, w, now) {
    const fail = text => ({ ok: false, text, ev: 'already' });
    if (!source || source.gone) return fail('写すもとを選ぼう。');
    if (!target || target.gone || target === source) return fail('別の相手を「どこへ」に選ぼう。');
    if (!options(source).includes(w)) {
      if (w === 'vita') return fail('いのちは写せない。');
      return fail(source.name + 'の札からは、その字を写せない。');
    }
    const name = target.name, letter = '「' + H.WORDS[w].kana + '」', until = now + duration;
    if (target.lost.includes(w)) return fail('白ぬけの字は、写しではもどらない。');
    if (target.copies?.[w]) {
      target.copies[w].until = until;
      return { ok: true, ev: 'renew', text: name + 'の' + letter + 'の写しが、また' + duration + '秒もつよ。' };
    }
    if (L.has(target, w)) return fail(name + 'は、もとから' + letter + 'を持っている。');

    const before = value(target, w);
    let ev = 'copy';
    if (reacts(target.s, w)) {
      const tok = { w, neg: false };
      ev = L.apply(target, tok);
      sync(target);
      if (!L.has(target, w)) return { ok: false, ev, text: L.text(ev, target, tok) };
    } else {
      // 強さや大きさの倍率は写さず、その字が札に現れる最小の値を置く。
      write(target, w, w === 'gran' ? 2 : 1);
    }
    target.copies ||= {};
    target.copies[w] = { before, value: value(target, w), until };
    target.s.mira = 1;
    return { ok: true, ev, text: name + 'に' + letter + 'が写った。' + (ev === 'copy' ? '' : L.text(ev, target)) };
  }
  globalThis.Mira = { duration, options, copy, sync, clear, tick };
})();
