/* 第二章。必須七戦と、冬のあいだに挑める七戦。
 * 第一章の B.castG に第二章専用の語だけ渡し、一語ずつ画面と規則をそろえる。 */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js')), R = C.rules;
  const F = C.fights = {
    snowball: { must: 1, foes: ['yukiaxel', 'yukipupilA', 'yukipupilC'], at: 'court', bgm: 'town', env: ['icefountain'], soft: 1, noItem: 1, anyEnd: 1, open: '雪合戦、はじめ！', bonus: '勝っても 負けても 経験は おなじ。',
      // 三巡目、モルテン先生が 授業を 知らせに来る。flag は「もう来ている」印で、戦いのあとも 同じ場所に 残す
      guest: { from: 3, kind: 'morten', flag: 'snow_morten', at: [1470, 457], say: `
        morten:happy|おーい、もうすぐ 授業だよ。……おや、雪合戦かい。
        lotta:laugh|先生、あと ちょっとだけ！`, hit: { end: 'win', flag: 'snowball_morten', txt: `
        -|ぼふっ。……モルテン先生の 頭に、まっしろな 山が ひとつ。
        axel:wow|せ、先生！？ 退却！ 退却だー！
        morten:happy|うむ、みごとな『ヴェル』だ！　……加点しておこう。
        -|先生は 頭の雪より さきに、パンの雪を はらった。` } },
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
    tsurara: { must: 1, foes: ['tsurara', 'tsurara', 'tsurara', 'tsurara'], at: 'tw3', bgm: 'battle', env: ['bell2', 'candle'], open: 'つららの あいだから、二ひき 飛びたった！', loseTip: '「アクなもの」と えらべば、四ひきに まとめて とどく。つららは、火に よわい。' },
    karasu: { must: 1, foes: ['karasu', 'karasu'], at: 'tw4', bgm: 'duel', env: ['candle', 'bookpile', 'stone'], open: 'カラスが、字を ねらっている！', loseTip: '取られた言葉は、二巡で もどる。写した字を 先に わたしておくと、そちらを くわえていく。',
      intro: `
        lotta:angry|こらっ、そこは わたしんち！ 屋根の灯り 取らないで！
        nils:think|……巣が、まっくらだ。字が、読めないんじゃ ないかな。` },
    yubikiri: { must: 1, foes: ['yubikiriR', 'yubikiriL'], at: 'tw5', bgm: 'boss', env: ['stone', 'candle', 'bowl'], open: '石の両手が、ゆっくり もちあがった！', loseTip: '「はりせんぼん」は 三人へ、「げんまん」は 一人へ。にぎられた 紙の字は、「作戦」から 読める。',
      // 手を出さずに紙を読む。一度読めば、やり直しても最初から部屋の名を告げられる
      look: { label: '紙の字を 読む', t: '攻撃は しない。石の手が にぎった 紙を、よく見る。', set: 'read_halfpaper', txt: `
        fin:think|（「お客の間」。……取られまいと してるんじゃ ない。なくさないように、おさえてるんだ）
        nils:calm|……じゃあ、伝えよう。ちゃんと、覚えてるって。`, known: `
        nils:think|……紙に あった 部屋の名。いまなら、伝わるかな。` },
      command: { when: b => !!b.canName, label: '部屋の名を 告げる', t: 'にぎった手に、約束を 覚えていると 伝える。', set: 'c_yubikiri', run: b => { b.ents.forEach(e => { if (e.d.pair === 'yubikiri' && !e.gone) { e.m = e.m || {}; e.m.free = 1; e.gone = 'calm'; } }); return 'win'; }, txt: `
        fin:calm|「お客の間」。……ちゃんと、覚えてるよ。
        -|石の手が、とまった。……それから、小指が 一本ずつ、ほどけていった。`,
        // 先に傷つけていた時は、そのことに触れてから告げる
        hurt: `
        fin:sad|……痛かったよね。ごめん。
        fin:calm|「お客の間」。ちゃんと、覚えてるよ。
        -|石の手が、とまった。……それから、小指が 一本ずつ、ほどけていった。` },
      onHalf: `
        nils:think|……小指が、ふるえてる。
        fin:think|（あの紙。「お客の間」って、すみっこに 書いてあった）`,
      win: `
        @if !c_yubikiri
        -|力の ぬけた 指の下に、紙が 一枚。しわだらけでも、やぶれては いなかった。
        fin:think|（……ずっと、これを 守ってたんだ）
        @end` },
    kagami: { must: 1, foes: ['kagami'], at: 'tw7', bgm: 'boss', env: ['candle', 'bowl', 'stone'], opt: { noFlee: 1 }, open: '大鏡が、三人の まえに 立ちふさがった！', loseTip: '「うつす」番に 鏡にかけた言葉が、返ってくる。返ってきて うれしい言葉なら、鏡の 曇りが 晴れる。『ノン・ミラ』で 先に 消すことも できる。',
      intro: `
        fin:think|（鏡に かけた魔法が、つぎの番に 返ってくる。だったら、ぼくが 決められる）`,
      // 気づくための一言。まだ試していなければロッタが、一つ晴れたらニルスが言う
      notice: b => { const m = b.ents.find(e => e.kind === 'kagami').m, t = b.told ||= {};
        if (m.glad.length && !t.glad) { t.glad = t.gladHint = 1; return ['nils', '……鏡が、明るくなった。べつの言葉も、聞きたそう。']; }
        if (!m.glad.length && b.turn >= 4 && !t.gladHint) { t.gladHint = 1; return ['lotta', '返ってくるなら、返ってきて うれしい言葉を 言えば いいんだ！']; } },
      win: `
        @if c_kagami
        -|鏡は、もう 手を 上げなかった。曇りの とれた おもてが、こちらを 向いている。
        nils:think|……だれが 来たのか、ずっと 見たかったんだね。
        @else
        -|鏡の ふるえが、とまった。ひびは、端から ゆっくり 閉じていく。
        lotta:sad|こわがらせて、ごめんね。灯りを 取りに 来たんじゃ ないよ。
        @end`,
      after1: (HV, b) => { const u = b.ents.find(e => e.kind === 'kagami'); if (u.m.done) { u.gone = 'calm'; u.fade = 9; return 'win'; } return u.hp <= 1 ? 'win' : null; } },
    usagi3: { foes: ['snowUsagi', 'snowUsagi', 'snowUsagi'], at: 'forest', lv: [7], open: '冬毛の ツノウサギが、とびだしてきた！', bgm: 'battle', env: ['stone', 'snowheap'], win: 'lotta:happy|ふわふわ！ 見て、ふわふわ！ ……落としていったの、もらって いいかな。', prize: '@item fluff 1' },
    korobi: { foes: ['korobi'], at: 'hill', lv: [8, 9], open: '雪だるまが、ころがってくる！', bgm: 'battle', env: ['stone', 'snowheap', 'log'], prize: '' },
    axel2: { foes: ['axel2'], at: 'court', lv: [12], solo: 1, noItem: 1, soft: 1, open: 'アクセルと、冬の決闘！', bgm: 'duel', env: ['stone', 'snowheap', 'puddle'], prize: '@item toji 3',
      intro: `
        axel:calm|来たな。……紙を、見せてくれ。……よし。
        axel:smug|手かげんは しない。きみも するな。`, win: `
        -|アクセルは、乱れた前髪を なおさなかった。
        axel:smile|……みとめる。きみは、強い。
        -|名札の うらに、アクセルは 一行 書きたした。
        @set axel_back`, lose: 'axel:smile|……ふ。いい顔だ。何度でも 来たまえ。わすれるまえに。' },
    brun2: { foes: ['brun2'], at: 'court', lv: [12, 13], noItem: 1, soft: 1, open: 'ブリュン先生と 冬げいこ！', bgm: 'duel', env: ['stone', 'snowheap', 'puddle'], prize: '@item ringo 3',
      intro: 'brun:smug|五つの型だ。順番は 変えない。……おぼえられるか？', win: 'brun:laugh|まいった！ ……何年ぶりかね、いい汗だ。ほら、焼きリンゴ。こげないうちに 食べな。', lose: 'brun:calm|大きく ふった次は、わたしも 腕が しびれるんだ。' },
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
    axel2: { who: 'axel', at: 'court', if: 'step>=x1&duel2_open', t: '冬の決闘を 受ける' }, brun2: { who: 'brun', at: 'court', if: 'step>=x1', t: '冬げいこを おねがいする' },
    nushi: { who: 'boat', at: 'lake', if: 'm_boat', t: '小舟で、沖へ 出る' }, three: { who: 'oldmirror', at: 'landing', if: 'step>=x1', t: '鏡の むこうへ、手を のばす' }
  };
  C.fightOf = id => F[id];
  C.expOf = (id, beasts) => F[id].foes.reduce((n, k) => n + beasts[k].exp, 0);

  // ================= 文を 唱える 一つの入口 =================
  R.find = (HV, b, who) => who.name ? b.ents.filter(e => !e.gone && !e.down && (e.id === who.name || e.d.art === who.name || b.named?.[who.name] === e.id)) : HV.laws.targets(b.ents.filter(e => !e.gone && !e.down), who);

  // 雪の持ち主は生徒。雪玉を取り除けば、その生徒の一投は来ない。
  // 浮かせて止めた玉だけは次の巡もそこに残り、別の文で投げ返せる。
  R.snowRound = (HV, b) => {
    if (b.snowTurn === b.turn) return;
    b.snowTurn = b.turn;
    const B = HV.battle, team = B.foes(b);
    const kept = b.ents.filter(e => e.d.snowShot && !e.gone && e.hold === b.turn);
    for (let i = b.ents.length - 1; i >= 0; i--) if (b.ents[i].d.snowShot && !kept.includes(b.ents[i])) b.ents.splice(i, 1);
    const big = b.turn % 2 === 0 && team.length >= 2;
    team.forEach((u,i) => {
      u.m = {push:big && i===1};
      if (big && i) return;
      const id = big ? 'bigSnow' : 'snow' + (i+1);
      if (kept.some(e => e.id === id)) return;
      const d = {kind:'winterBall', snowShot:1, once:1, name:big?'ころがる大玉':'飛んでくる小玉'+'ＡＢＣ'[i],
        tags:big?'ak vel':'ak vel ruf', size:big?3:1, w:big?136:68, h:big?136:68};
      const e = HV.laws.make(d,id);
      Object.assign(e,{x:big?891:[596,731,886][i],y:big?615:[552,604,431][i],side:'o',t:{},_h:big?0:74});
      b.ents.push(e);
      u.m.shot = id;
    });
    B.plan(b);
  };
  // 送り先が本人の札の場合でも、もごもご・雪だるまの「宛先」だけは直接指定と区別する。
  R.castSteps = function* (HV, b, spell) {
    const B = HV.battle;
    const T = R.find(HV,b,spell.who);
    const to = typeof spell.to === 'string' ? {id:spell.to} : spell.to;
    const dest = to ? R.find(HV,b,to) : [];
    const who = spell.who.name ? {id:T[0]?.id || '__none'} : spell.who;
    const done = new Set();
    const word = t => {
      const active = T.filter(e=>!e.gone && !e.down);
      if (t.w === 'vel' && !t.neg && to?.name && (active.some(e=>e.d.onName) || !dest.length)) {
        return active.map(e => {
          const h = { id:e.id, ev:'undrawn' };
          if (e.d.onName) {
            e.d.onName(e,b,to.name,h);
            if (e.d.calm?.(e,b)) { e.gone='calm'; h.ev='drawn'; h.calm=1; h.note=e.d.calmText; }
          } else h.note='この場に、送り先の人が いない。';
          return h;
        });
      }
      if (t.w !== 'mira') return null;
      if (t.neg) return active.map(e=>{
        const had = e.m?.copy, letters = R.uncopy(b,e,1);
        e.d.clear?.(e,b);
        letters.forEach(k=>done.delete(e.id+' '+k));
        return {id:e.id, ev:letters.length||had?'clear':'already', letters,
          note:had?'大鏡から、返ってくるはずの 言葉が消えた！':undefined};
      });
      const hits = [];
      for (const z of dest) {
        if (z.gone || z.down) continue;
        const from = active.find(e=>e!==z && R.letters(e).includes(spell.letter));
        if (!from) continue;
        const k = z.id+' '+spell.letter;
        if (done.has(k)) hits.push({id:z.id, ev:'renew', letter:spell.letter});
        else { done.add(k); hits.push(R.copy(HV,b,from,spell.letter,z)); }
      }
      if (!hits.length && active[0]) hits.push({id:active[0].id, ev:'nocopy', note:'写したい字か、写す先が なくなっている。'});
      return hits;
    };
    const cost = R.cost(spell,b), voice = b.voice;
    const was = B.foes(b);
    for (const st of B.castG(b,{who,fx:spell.fx,to:dest[0]?.id,word})) {
      if (st.type === 'aim') {
        b.voice = voice - cost;
        b.castTurn = b.turn;
        b.lastFx = spell.fx.slice();
        b.onMirror = false;
        yield st;
        continue;
      }
      if (spell.who.name) {
        for (const e of was) if (!e.gone && e.d.onCall) {
          e.d.onCall(e,b,spell.who.name);
          if (e.d.calm?.(e,b)) {e.gone='calm';st.hits.push({id:e.id,ev:'drawn',note:e.d.calmText,calm:1});}
        }
        if (!T.length && !st.hits.length) st.far = true;
      }
      // 一件届けば、残りはアクセルが引き受ける。力で鎮めた場合だけ探索で一本送る。
      if (b.opt.winter==='mogomogo' && st.hits.some(h=>h.say)) {
        for (const u of B.foes(b)) {
          u.gone='calm';
          u.m.collected=1;
        }
      }
      R.after(HV,b,{steps:[st]});
      for (const h of st.hits) {
        if (B.get(b,h.id)?.kind==='kagami' || B.get(b,h.to)?.kind==='kagami') b.onMirror=true;
      }
      // 「まとめて」鎮めた時にも、決着の一語まで表示を待つ。
      for (const u of was) if (u.gone==='calm' && !done.has(u.id)) {
        done.add(u.id);
        const hit = st.hits.filter(h=>h.id===u.id).at(-1);
        if (hit?.ev==='pal') continue;
        const note=u.m?.collected?'アクセルが、残りの声を びんに 受け止めた。':u.d.calmText;
        if (hit) {hit.calm=1; if (note) hit.note=note;}
        else st.hits.push({id:u.id,calm:1,note});
      }
      yield st;
    }
  };
  R.run = (HV,b,spell) => {
    const [aim,...steps] = R.castSteps(HV,b,spell);
    return {targets:aim.targets, steps};
  };

  R.after = (HV,b,out) => out.steps.forEach(st => st.hits.forEach(h=>{
    const B = HV.battle, e = B.get(b,h.id);
    if (!e) return;
    if (e.copies && st.tok?.w!=='mira') R.syncCopies(e, st.tok && !st.tok.neg && HV.laws.has(e,st.tok.w) && !(HV.laws.EV[h.ev] || {bad:1}).bad ? HV.laws.TAG[st.tok.w] : null);
    if (e.d.magicText?.[h.ev] && !h.calm) h.note=e.d.magicText[h.ev];
    if (e.d.flyer) {
      if (h.ev==='copy' && h.letter==='heavy') e.s.up=0;
      if (e.s.up) e.s.heavy=0;
      if (e.s.up || e.s.heavy) e.s.perch=0;
      if (!e.s.heavy && !e.s.perch) e.s.up ||= 1;
    }
    if (h.ev==='crash' && e.d.pair==='katappo') {
      const z=B.get(b,h.to);
      if (z?.d.pair==='katappo') for (const q of [e,z]) {
        q.m ||= {};
        q.m.met=1;
        q.gone='calm';
        h.ko=0;
        h.chain=[];
        h.dmg=0;
      }
    }
    if (e.d.snowShot && !e.gone) {
      if (['steam','melt','icedry','dry','brk','burstice','stonefall','slam','land'].includes(h.ev)) {
        e.gone='used'; h.gone=1;
        h.note=['steam','melt'].includes(h.ev)?'{n}が とけた！　ぴしゃっ。':'{n}は 粉雪になって 散った！';
      } else if (['float','higher','bigballoon'].includes(h.ev)) {
        e.hold=b.turn+1;
        h.note='{n}が ふわりと 止まった。つぎは、どこへ？';
      } else if (h.ev==='stop') {
        e.gone='used'; h.gone=1; h.note='{n}が ぴたりと止まり、雪に 埋もれた。';
      }
    }
    if (/^bell/.test(e.kind) && ['wet','splash','grow'].includes(h.ev)) {
      for (const q of B.foes(b)) if (q.kind==='tsurara') {q.m.low=1;q.gone='calm';}
    }
  }));

  R.turn = (HV,b) => {
    if (b.opt.winter==='snowball') R.snowRound(HV,b);
    b.faded = b.ents.filter(e=>!e.gone).map(e=>({id:e.id,letters:R.uncopy(b,e)})).filter(q=>q.letters.length);
    for (const e of b.ents) if (e.d.flyer && !e.s.heavy && !e.s.perch) e.s.up ||= 1;
  };
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
