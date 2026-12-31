/* 二章の戦いの しつらえ（第一章の ST.fightCfg と おなじ形）と、戦いの中の 台詞。
 * run(HV,b,spell) は、名ざし・ミラ・まじないを ふくむ 文を 唱える 一つの入口。ふつうの文は 本編の B.cast に そのまま わたす */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js')), R = C.rules;
  const F = C.fights = {
    snowball: { must: 1, foes: ['yukiaxel', 'yukipupilA', 'yukipupilC'], at: 'court', bgm: 'town', env: ['icefountain', 'snowheap'], soft: 1, noItem: 1, anyEnd: 1, open: '雪合戦、はじめ！', bonus: '勝っても 負けても 経験は おなじ。',
      // 三巡目から、うしろを 校長先生が 歩く
      guest: { from: 3, kind: 'odile', at: [1480, 470], hit: { end: 'win', txt: `
        -|ぼふっ。……校長先生の 肩に、雪玉が 当たった。
        axel:wow|こ、こうちょう！？ 退却！ 退却だー！
        odile:calm|……。
        -|校長先生は、よけなかった。「よろしい」とも、言わなかった。` } },
      win: 'axel:pout|……いまのは、足が すべった だけだ！', lose: 'axel:smug|ふ、見たか！ ……つめたっ。だれだ、背中に 入れたのは！' },
    katappo: { must: 1, foes: ['katappo', 'katappo'], at: 'tw1', bgm: 'duel', env: ['stone', 'candle'], open: '片方だけの 手袋が、手を のばしてきた！', loseTip: '二つの大技は、いっしょに 来る。「げんこつ」の番に「息をつく」と、痛みが へる。',
      intro: `
        lotta:wow|つかまれた！ ……だれかと まちがえてる？
        nils:calm|……握る手を、さがしてるんだ。` },
    mogomogo: { must: 1, foes: ['mogomogo', 'mogomogo', 'mogomogo'], at: 'tw2', bgm: 'battle', env: ['bookpile', 'stone'], opt: { voices: 'pick3' }, open: '言いそびれた声が、かたまりに なった！', loseTip: '声の とちゅうまでの 言葉から、あて先を 考えよう。名札へ ヴェルで、つづきが 読める。',
      // アクセルが となりで たたかう。二巡に 一度、雷を 落とす
      helper: { who: 'axel', every: 2, dmg: b => b.power + 5, say: ['ふん、ついでだ。', 'ぼくに まかせたまえ！', 'きみは 名札を、ぼくは 雷を。……ならんだ だけだ！'] },
      intro: `
        axel:angry|ぼくの びんは 開かない！ どうしてだ！
        nils:think|……中の声が、こもってる。だれに 言うのか、決まってないんだ。` },
    brun1: { must: 1, foes: ['brun1'], at: 'court', bgm: 'duel', env: ['stone', 'snowheap', 'puddle'], soft: 1, noItem: 1, anyEnd: 1, open: 'ブリュン先生と、けいこ一本！', bonus: '勝っても 負けても 経験は おなじ。',
      coach: { title: '名札の人を 呼ぶ', demo: [{ battle: 1, call: 'pupilB' }], lines: ['「名札」を ひらいて、しおりの 人を えらぶ。', '声を 二つ つかう。フィンの番は へらない。', '一巡に 一人。おなじ人は、一戦に 一度。'] },
      win: 'brun:happy|一本。……いいだろう。つぎは、手かげん しないよ。', lose: 'brun:calm|そこまで。……息を つくのが、半歩 おそい。もう 半歩だ。' },
    tsurara: { must: 1, foes: ['tsurara', 'tsurara', 'tsurara', 'tsurara'], at: 'tw3', bgm: 'battle', env: ['bell2', 'candle'], open: '天井の つららが、いっせいに 羽を ひろげた！', loseTip: '「アクなもの」と えらべば、四ひきに まとめて とどく。つららは、火に よわい。' },
    karasu: { must: 1, foes: ['karasu', 'karasu'], at: 'tw4', bgm: 'duel', env: ['candle', 'bookpile', 'stone'], open: 'カラスが、字を ねらっている！', loseTip: '取られた言葉は、二巡で もどる。写した字を 先に わたしておくと、そちらを くわえていく。',
      intro: `
        lotta:angry|わたしの名札！ かえして！
        nils:think|……巣が、まっくらだ。字が、読めないんじゃ ないかな。` },
    yubikiri: { must: 1, foes: ['yubikiriR', 'yubikiriL'], at: 'tw5', bgm: 'boss', env: ['stone', 'candle', 'bowl'], open: '石の両手が、ゆっくり もちあがった！', loseTip: '「はりせんぼん」は 三人へ、「げんまん」は 一人へ。力が 半分を切ったら、紙に あった 部屋の名を。',
      command: { when: b => !!b.canName, label: '部屋の名を 告げる', set: 'c_yubikiri', run: b => { b.ents.forEach(e => { if (e.d.pair === 'yubikiri' && !e.gone) { e.m = e.m || {}; e.m.free = 1; e.gone = 'calm'; } }); return 'win'; }, txt: `
        fin:calm|「お客の間」。
        -|石の手が、とまった。……それから、小指が 一本ずつ、ほどけていった。` },
      onHalf: `
        nils:think|……小指が、ふるえてる。
        fin:think|（あの紙。「お客の間だけは、あけておくこと」。……約束は、部屋の 名前だ）` },
    kagami: { must: 1, foes: ['kagami'], at: 'tw7', bgm: 'boss', env: ['candle', 'bowl', 'stone'], opt: { noFlee: 1 }, open: '大鏡が、三人の まえに 立ちふさがった！', loseTip: '「うつす」番に 唱えた言葉が、返ってくる。『サナ』なら『サナ』が。『ノン・ミラ』で 先に 消すことも できる。',
      intro: `
        fin:think|（いま 言った言葉が、そのまま……。だったら、なにを 言うかは、ぼくが えらべる）`,
      // 力が 半分を切ると、三人の「だれにも 見られなかった姿」を ひとりずつ うつす。うつされた人は 動けない。名札で 呼ぶと もどる
      faces: {
        gap: 3, still: 3, // 三巡に 一人。呼ばれなければ 三巡で もどる
        lotta: { pose: 'practice', txt: `
          -|鏡の中で、小さな手が、おなじ字を なんども 書いていた。「イ」「イ」「イ」。……なんびゃくも。
          lotta:sad|……見ないで。それ、だれにも……。
          fin:brave|（ロッタが、動けない。……名前を、呼ばなくちゃ）`, back: `
          lotta:cry|……見た？
          fin:smile|うん。「イグ」、いまは いちばん 上手だ。` },
        fin: { pose: 'child', txt: `
          -|鏡の中で、小さな子が、いろりの まえに すわっていた。看板の字を、ひとりで、声に 出して。だれも、聞いていない。
          fin:blank|（……ぼくだ）
          @wait 600`, auto: 1, back: `
          lotta:brave|フィーーーン！！！
          fin:wow|……！
          lotta:happy|聞いてるよ！ わたしが、聞いてる！` },
        nils: { pose: 'absent', txt: `
          -|鏡の中には、だれも いなかった。
          nils:calm|……うん。……知ってる。` }
      },
      after1: (HV, b) => { const u = b.ents.find(e => e.kind === 'kagami'); return u && (u.hp <= 1 || (u.m.phase2 && u.m.faces && !u.m.faces.length && u.hp <= u.max * .15)) ? 'win' : null; } },
    usagi3: { foes: ['snowUsagi', 'snowUsagi', 'snowUsagi'], at: 'forest', lv: [7], open: '冬毛の ツノウサギが、とびだしてきた！', bgm: 'battle', env: ['stone', 'snowheap'], win: 'lotta:happy|ふわふわ！ 見て、ふわふわ！ ……落としていったの、もらって いいかな。', prize: '@item fluff 1' },
    korobi: { foes: ['korobi'], at: 'hill', lv: [8, 9], open: '雪だるまが、ころがってくる！', bgm: 'battle', env: ['stone', 'snowheap', 'log'], prize: '' },
    axel2: { foes: ['axel2'], at: 'court', lv: [12], solo: 1, noItem: 1, soft: 1, open: 'アクセルと、冬の決闘！', bgm: 'duel', env: ['stone', 'snowheap', 'puddle'], prize: '@item hoshi 1',
      intro: `
        axel:calm|来たな。……紙を、見せてくれ。……よし。
        axel:smug|手かげんは しない。きみも するな。`, win: `
        -|アクセルは、乱れた前髪を なおさなかった。
        axel:smile|……みとめる。きみは、強い。
        -|名札の うらに、アクセルは 一行 書きたした。
        @set axel_back`, lose: 'axel:smile|……ふ。いい顔だ。何度でも 来たまえ。わすれるまえに。' },
    brun2: { foes: ['brun2'], at: 'court', lv: [12, 13], noItem: 1, soft: 1, open: 'ブリュン先生、二本目！', bgm: 'duel', env: ['stone', 'snowheap', 'puddle'], prize: '@item hoshi 1',
      intro: 'brun:smug|五つの型だ。順番は 変えない。……おぼえられるか？', win: 'brun:laugh|まいった！ ……何年ぶりかね、いい汗だ。ほら、星鉄だ。文鎮に してたんだ。', lose: 'brun:calm|四の型で 止まったね。……一の型で、もう 四を 見てな。' },
    nushi: { foes: ['nushi'], at: 'lake', lv: [13, 14], open: '氷の下で、大きな影が うごいた……！', bgm: 'boss', env: ['iceblock', 'iceblock', 'puddle'], prize: '@give uroko',
      intro: `
        nils:calm|……影が、ついてくる。
        fin:think|（影が 見えるなら、どこから 出るかも 分かる）` },
    fubuki: { foes: ['fubuki'], at: 'hill', lv: [13, 14], open: '名前のない風が、丘を まきはじめた！', bgm: 'boss', env: ['lamp', 'stone', 'snowheap'], prize: '@give yukiwatari', win: `
        -|雲が 切れて、丘に ひざしが もどった。
        lotta:think|……あの風、どこへ 行きたかったのかな。
        nils:calm|……わすれちゃったんだ。きっと。` },
    three: { foes: ['mirrorFin', 'mirrorLotta', 'mirrorNils'], at: 'landing', lv: [15], open: '鏡の中から、三人が 歩いてきた！', bgm: 'boss', env: ['stone', 'candle', 'bowl'], opt: { hist: 'hist14' }, prize: '@give mizukagami',
      intro: `
        lotta:wow|わたしたちだ！！
        nils:calm|……口の かたちが、おなじ。フィンが、このごろ 言った言葉だ。`, win: 'lotta:laugh|勝った！ ……負けたの、わたしたち でもあるけど！' }
  };
  // 任意の戦いの はじめかた。who に さわった時に ならぶ選択肢（ウサギ・雪だるま・吹雪は、舞台の 本人に さわる）
  C.starts = {
    usagi3: { who: 'snowUsagi', at: 'forest', if: '' }, korobi: { who: 'korobi', at: 'hill', if: '' }, fubuki: { who: 'fubuki', at: 'hill', if: 'step>=x1' },
    axel2: { who: 'axel', at: 'court', if: 'step>=x1&duel2_open', t: '冬の決闘を 受ける' }, brun2: { who: 'brun', at: 'court', if: 'step>=x1', t: '二本目を おねがいする' },
    nushi: { who: 'boat', at: 'lake', if: 'm_boat', t: '小舟で、沖へ 出る' }, three: { who: 'oldmirror', at: 'landing', if: 'step>=x1', t: '鏡の むこうへ、手を のばす' }
  };
  C.fightOf = id => F[id];
  C.expOf = (id, beasts) => F[id].foes.reduce((n, k) => n + beasts[k].exp, 0);

  // ================= 文を 唱える 一つの入口 =================
  /* spell＝{ who:{id}|{sel:[…]}|{name:名札}, fx:[…], to:id|{name}|{sel}, letter:写す字 }。戻り＝{targets, steps, charm?} */
  R.find = (HV, b, who) => who.name ? b.ents.filter(e => !e.gone && (e.id === who.name || e.d.art === who.name || (b.named || {})[who.name] === e.id)) : HV.laws.targets(b.ents.filter(e => !e.gone && !e.down), who);
  /* 文は、ならべた順に 一語ずつ 効く。ミラと、名札へ むけたヴェルも、ほかの語と おなじ 一語（探索の C.cast と おなじ順）。
   * 声と 使った回数は、文 一つに 一度だけ はらう */
  R.run = (HV, b, spell) => {
    const B = HV.battle, toks = HV.lang.read(spell.fx).list, last = toks[toks.length - 1] || {}, to = spell.to && typeof spell.to === 'object' ? spell.to : spell.to ? { id: spell.to } : null, cost = b.freeCast ? 0 : R.cost(spell, { gear: b.gear, ink: b.ink || {} });
    const id = C.asCharm(toks); let who = spell.who, T = R.find(HV, b, who); b.freeCast = 0; b.castTurn = b.turn; b.lastFx = spell.fx.slice();
    const pay = () => { b.voice -= cost; b.casts++; spell.fx.forEach(w => { if (w !== 'non') b.used[w] = (b.used[w] || 0) + 1; }); b.last = last.w; b.lastKey = spell.fx.join(); };
    // まじない
    if (id && b.charms && T[0] && (C.charms[id].on === 'pal' ? T[0].side === 'a' : T[0].side === 'e')) { pay(); const z = to && R.find(HV, b, to)[0]; return { targets: [T[0].id], charm: id, steps: [{ type: 'charm', hits: R.charm(HV, b, id, T[0], z).hits }] }; }
    // 名札の人を 呼びもどす（鏡に うつされた人・ころび雪だるま）。そこにいて 答えられる人なら、さわった時と おなじ文として つづける
    if (who.name) {
      const e = T[0]; b.ents.forEach(u => { if (u.side === 'e' && !u.gone && u.d.onCall) { u.d.onCall(u, b, who.name); if (u.d.calm && u.d.calm(u, b)) u.gone = 'calm'; } });
      if (!e) { pay(); return { targets: [], steps: [{ type: 'word', tok: last, hits: [], far: 1 }] }; }
      if (e.t.still) { pay(); e.t.still = 0; return { targets: [e.id], steps: [{ type: 'word', tok: last, hits: [{ id: e.id, ev: 'called' }] }] }; }
      who = { id: e.id }; T = R.find(HV, b, who);
    }
    // 写す文の「どこへ」に、そこにいる人の 名札を 置いたら、その人 自身のこと
    const copies = toks.some(t => t.w === 'mira' && !t.neg), Z = to ? R.find(HV, b, to) : [], name = to && to.name && !(copies && Z[0]) ? to.name : null, done = new Set();
    const own = t => t.w === 'mira' || t.w === 'vel' && !t.neg && !!name; // この章だけの はたらきを する語
    const word = t => {
      if (!own(t)) return null; const hits = [], A = T.filter(e => !e.gone && !e.down);
      if (t.w === 'vel') A.forEach(e => { const h = { id: e.id, ev: 'undrawn' }; if (e.d.onName) { e.d.onName(e, b, name, h); if (e.d.calm && e.d.calm(e, b)) { e.gone = 'calm'; h.ev = 'drawn'; h.calm = 1; h.note = e.d.calmText; } } hits.push(h); });
      else if (t.neg) A.forEach(e => { const had = e.m && e.m.copy, l = R.uncopy(b, e, 1); if (e.d.clear) e.d.clear(e, b); l.forEach(k => done.delete(e.id + ' ' + k)); hits.push({ id: e.id, ev: l.length || had ? 'clear' : 'already', letters: l }); });
      else if (A[0]) { // もとの字は、この語の 番が きた時に まだ あるか。おなじ文で 二度めの 写しは、濃くなるだけで 痛みは ない
        const L = Z.filter(z => !z.gone).map(z => [z, A.find(e => e !== z && R.letters(e).includes(spell.letter))]).filter(q => q[1]);
        L.forEach(([z, from]) => { const k = z.id + ' ' + spell.letter; if (done.has(k)) { hits.push({ id: z.id, ev: 'renew', letter: spell.letter }); return; } done.add(k); hits.push(R.copy(HV, b, from, spell.letter, z)); });
        if (!L.length) hits.push({ id: A[0].id, ev: 'nocopy' });
      }
      return hits;
    };
    if (toks.length && toks.every(own)) { pay(); return { targets: T.map(e => e.id), steps: toks.map(t => ({ type: 'word', tok: t, hits: word(t) })) }; }
    const v0 = b.voice, focus = b.focus, out = { targets: [], steps: [] };
    for (const st of B.castG(b, { who, fx: spell.fx, to: to ? to.id || !name && Z[0] && Z[0].id : null, word })) { if (st.type === 'aim') { out.targets = st.targets; continue; } out.steps.push(st); if (!own(st.tok)) R.after(HV, b, { steps: [st] }); }
    b.voice = v0 - cost; if (toks.some(own) && !b.focus) b.focus = focus; return out;
  };
  // ふつうの語の あとしまつ：手袋どうしが 近づいた、鐘が ひくくなった
  R.after = (HV, b, out) => out.steps.forEach(st => st.hits.forEach(h => {
    const e = HV.battle.get(b, h.id); if (!e) return; if (e.copies) R.syncCopies(e, st.tok && !st.tok.neg && HV.laws.has(e, st.tok.w) && !(HV.laws.EV[h.ev] || { bad: 1 }).bad ? HV.laws.TAG[st.tok.w] : null);
    if (h.ev === 'crash' && e.d.pair === 'katappo') { const z = HV.battle.get(b, h.to); if (z && z.d.pair === 'katappo') [e, z].forEach(q => { q.m = q.m || {}; q.m.met = 1; if (!q.gone) q.gone = 'calm'; }); }
    if (/^bell/.test(e.kind || '') && ['wet', 'splash', 'grow'].includes(h.ev)) b.ents.forEach(q => { if (q.kind === 'tsurara' && !q.gone) { q.m.low = 1; q.gone = 'calm'; } });
  }));
  // 巡の はじめ：カラスが 名札を 返す、鏡の 姿（戻り＝見せる台詞の 鍵）
  R.turn = (HV, b) => {
    b.faded = b.ents.map(e => ({ id: e.id, letters: R.uncopy(b, e) })).filter(q => q.letters.length); b.away = b.away || {}; Object.keys(b.away).forEach(k => { if (--b.away[k] <= 0) delete b.away[k]; }); b.ents.forEach(e => { if (e.t.still) e.t.still--; });
    const u = b.ents.find(e => e.kind === 'kagami' && !e.gone); if (!u || !u.m.phase2 || !u.m.faces || !u.m.faces.length || b.turn < (u.m.next || 0)) return null;
    const k = u.m.faces.shift(), p = HV.battle.get(b, k); u.m.next = b.turn + F.kagami.faces.gap; if (p && !p.down && k !== 'nils') p.t.still = k === 'fin' ? 1 : F.kagami.faces.still; if (k === 'nils' && p) p.t.still = 1; return { face: k, txt: F.kagami.faces[k].txt };
  };
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
