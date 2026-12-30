/* 研究室だけの文法。名札を持っているか、どの語を覚えたかは授業側が決める。
 * ここで扱うのは文を受け取った後の状態変化。時刻の単位は授業内の秒。 */
(function (root) {
  'use strict';
  const { WORDS: W, WORD_ORDER, lang, laws: L } = root.HV;
  const duration = 30;
  W.mira = {
    id: 'mira', kana: 'ミラ', hue: '#307e99',
    glyph: 'M3 12H21M5 9L12 2L19 9H5ZM5 15L12 22L19 15H5Z',
    noun: '写し', adj: 'うつっている', te: 'うつっていて',
    nadj: 'うつっていない', nte: 'うつっていなくて',
    do: '写す', doTe: '写して', ndo: '本物にもどす', ndoTe: '本物にもどして',
    as: '写ってる', nas: '写ってない', cmd: '写せ', ncmd: '本物にもどれ',
    gloss: '一つの字を、よそへ写す。もとの字は残る。裏がえすと、写った字が消える。'
  };
  WORD_ORDER.push('mira');

  const mirrored = e => !!(e.d.mirror && e.s.wet) || Object.keys(e.copies).length > 0;
  function words(e) {
    const list = L.wordsOf(e).filter(w => !e.lost.includes(w));
    if (mirrored(e) && !e.lost.includes('mira')) list.push('mira');
    return list;
  }
  // 名札はそもそも語の列に入らない。写した字も、消えるまでは写すもとにできる。
  const copyable = e => words(e).filter(w => w !== 'vita' && w !== 'mira');

  function targets(world, choice) {
    if (!choice) return [];
    if (choice.tag) return world.filter(e => e.id === choice.tag && !e.gone);
    const here = world.filter(e => !e.away && !e.gone && !e.ghost);
    if (choice.ids) return here.filter(e => choice.ids.includes(e.id));
    if (choice.id) return L.targets(here, choice);
    if (!choice.sel) return [];
    const { list, dangling } = lang.read(choice.sel);
    if (dangling) return [];
    if (!choice.sel.includes('mira')) return L.targets(here, choice);
    const other = list.filter(c => c.w !== 'mira');
    const tests = list.filter(c => c.w === 'mira');
    const see = other.some(c => c.w === 'nil' && !c.neg);
    return here.filter(e => (see || !e.s.hid) && L.match(e, other)
      && tests.every(c => mirrored(e) !== c.neg));
  }

  function problem(world, { who, fx, to, letter }) {
    const { list, dangling } = lang.read(fx);
    const copying = list.some(c => c.w === 'mira' && !c.neg);
    const flying = list.some(c => c.w === 'vel' && !c.neg);
    if (!who) return copying ? '写すもとを一つ選ぼう。' : 'どれに魔法をかける？';
    if (lang.read(who.sel).dangling || dangling) return 'ノンの次に、裏がえす言葉を置こう。';
    const from = targets(world, who);
    if (!from.length) return 'あてはまるものが、ここにはないよ。';
    if (!list.length) return '「どうする」に言葉を置こう。';
    if (copying) {
      if (list.length !== 1) return '写すときはミラだけで。ほかの言葉は別にとなえよう。';
      if (from.length !== 1) return '写すもとは一つにしぼろう。';
      const choices = copyable(from[0]);
      if (letter === 'vita') return 'いのちは、写せない。';
      if (letter === 'mira') return '写しのしるしは写せない。中の字を選ぼう。';
      if (letter && !choices.includes(letter)) return 'その字は今、もとの札にないよ。';
      if (!choices.length) return '写せる字がないよ。いのちや名前は写せない。';
      if (!letter && choices.length > 1) return 'どの字を写す？　もとの札から一つ選ぼう。';
    }
    if (copying || flying) {
      if (!to) return copying ? '「どこへ」に写す先を置こう。' : 'どこへ飛ばす？';
      if (lang.read(to.sel).dangling) return '行き先のノンに続く言葉を選ぼう。';
      const dest = targets(world, to);
      if (!dest.length) return 'その条件の行き先は、ここにはないよ。';
      if (flying && dest.length !== 1) return '飛ばす先は一つにしよう。';
      if (from.length === 1 && dest.length === 1 && from[0] === dest[0])
        return 'もとと行き先が同じだよ。別のものを選ぼう。';
    }
    return '';
  }

  // もの全体は巻き戻さない。写した性質だけを一つずつ戻す。
  // あとから別の魔法で変わった性質（光を強める、水で消火など）はその時点で写しを離れる。
  const value = (e, w) => w === 'gran' ? e.size : e.s[L.TAG[w]];
  function put(e, w, n) {
    if (w === 'gran') e.size = n;
    else e.s[L.TAG[w]] = n;
  }
  function remove(e, w) {
    const copy = e.copies[w];
    if (value(e, w) === copy.given) put(e, w, copy.before);
    if (w === 'ak' && !e.s.wet) e.s.ice = 0;
    delete e.copies[w];
  }
  function tick(world, now) {
    let faded = 0;
    for (const e of world) {
      for (const w of Object.keys(e.copies)) {
        if (e.copies[w].until <= now) {
          remove(e, w);
          faded++;
        }
      }
    }
    return faded;
  }

  function effect(e, tok, dest) {
    const { w, neg } = tok;
    const s = e.s;
    if (w === 'mira') {
      const keys = Object.keys(e.copies);
      for (const key of keys) remove(e, key);
      return keys.length ? 'clear' : 'original';
    }
    if (e.kind === 'house' && w === 'ig' && !neg && !s.wet && !s.ice)
      return s.fire ? 'roof' : 'oil';
    if (e.kind === 'bone' && w === 'som' && !neg && !s.life) {
      if (s.fire) return 'toohot';
      if (s.shock) return 'tooshock';
      if (s.sleep) return 'deeper';
      s.sleep = 1;
      return 'sleep';
    }
    const ev = L.apply(e, tok, { dest, hit: !!dest });
    if (e.kind === 'candle' && (!s.fire || !s.light)) {
      s.fire ||= 1;
      s.light ||= 1;
      return 'relight';
    }
    return e.kind === 'house' && ev === 'regrow' ? 'repair' : ev;
  }
  function apply(e, tok, dest) {
    const ev = effect(e, tok, dest);
    for (const key of Object.keys(e.copies)) {
      if (value(e, key) !== e.copies[key].given) delete e.copies[key];
    }
    return ev;
  }

  function transfer(e, w, now) {
    if (e.copies[w]) {
      e.copies[w].until = now + duration;
      return 'renew';
    }
    if (L.has(e, w)) return 'same';
    // 字そのものを置くときも、火と水、重さと浮力は第一章の通りにぶつかる。
    const s = e.s;
    if ((w === 'ig' && (s.wet || s.ice)) || (w === 'ak' && s.fire) ||
        (w === 'ruf' && s.heavy) || (w === 'sil' && (s.fire || s.ice))) {
      const ev = apply(e, { w, neg: false });
      // 水盤に残る熱も、写したイグなら期限つき。
      if (ev === 'boil') e.copies.ig = { before: 0, given: s.fire, until: now + duration };
      return ev;
    }
    if (w === 'som' && s.fire) return 'toohot';
    if (w === 'som' && s.shock) return 'tooshock';
    const given = w === 'gran' ? 2 : 1;
    e.copies[w] = { before: value(e, w), given, until: now + duration };
    put(e, w, given);
    if (w === 'ig' && e.kind === 'house') {
      s.burnt = 1;
      return 'char';
    }
    return 'copy';
  }

  const lines = {
    clear: '写った字が消えた。もとの字はそのまま。', original: '消せる写しはなかった。',
    oil: '油がない。火はすぐ消えて、窓には届かない。', roof: '油がない。屋根に写した炎だけが残った。',
    relight: 'ふっとゆれたけれど、消えない火だ。',
    repair: '屋根のこげが、きれいに消えた。', char: '写ったのは炎だ。屋根がこげた！',
    same: 'もとから同じ字を持っている。', renew: 'うすれかけた写しが、また濃くなった。'
  };
  function cast(world, spell, now) {
    tick(world, now);
    const error = problem(world, spell);
    if (error) return { ok: false, text: error, hit: [], events: [], flew: [] };
    const from = targets(world, spell.who);
    const dest = targets(world, spell.to);
    const events = [], flew = [], hit = new Set();
    function note(e, tok, ev) {
      hit.add(e.id);
      const text = ev === 'copy' ? W[tok.w].kana + 'の字が写った。'
        : lines[ev] || L.text(ev, e, tok);
      events.push({ id: e.id, w: tok.w, neg: tok.neg, ev, text });
    }
    for (const tok of lang.read(spell.fx).list) {
      if (tok.w === 'mira' && !tok.neg) {
        const w = spell.letter || copyable(from[0])[0];
        for (const e of dest) {
          if (e !== from[0]) note(e, { w, neg: false }, transfer(e, w, now));
        }
        continue;
      }
      const target = tok.w === 'vel' && !tok.neg ? dest[0] : null;
      for (const e of from) {
        if (e === target) continue;
        const ev = apply(e, tok, target);
        note(e, tok, ev);
        if (ev === 'crash' || ev === 'fly') {
          flew.push(e.id);
          hit.add(target.id);
          for (const k of L.touch(e, target)) note(target, k, apply(target, k));
        }
        if (ev === 'bigzap') {
          for (const q of world) {
            if (q.away || q.gone || q.ghost || q.s.hid || !q.s.wet || q.s.ice || from.includes(q)) continue;
            q.s.shock = 1;
            note(q, tok, 'zap');
          }
        }
      }
    }
    const main = events.find(r => r.ev === 'char') || events.find(r => r.ev === 'copy')
      || events[events.length - 1];
    const text = (hit.size > 1 ? hit.size + 'つに届いた。' : '') + main.text;
    return { ok: true, text, hit: [...hit], events, flew };
  }
  root.Spells = { duration, words, copyable, targets, problem, cast, tick };
})(typeof window !== 'undefined' ? window : globalThis);
