/* 二章の相手。形は 第一章の js/bestiary.js と おなじ。C.beasts(HV) が HV.beasts に 足す表を返す。
 *  art … Astra の絵の ID（lab/visual-phase5-3-a2/creatures・people）  pose … 予告の種類 → 動作 ID
 *  予告（intent）に ふえるもの：sign＝頭の上に 出す文（k の きまり文句の かわり）、back＝鏡が 返す文、faked など
 *  onCopy(u,b,字,h)＝ミラで 字を写された時  ／ onName(u,b,名札,h)＝ヴェルで 名札へ 引かれた時 ／ quit＝力を使わない 終わらせかた */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  // 当番表の三人。選んだびんの続きは、予告の冒頭が手がかり。
  C.voices = {
    pupilB: {cut:'「寝たふり……」', clue:'「寝たふりして、パンを……」。おなかが 鳴った。', read:'「寝たふりして、ぼくにも パンを 一つ 残してくれたね。……ありがとう」', wrong:'オーケ「……おれのことか？　パンなら、まだ あるぞ」'},
    lotta: {cut:'「朝の大声……」', clue:'「朝いちばんの 大声で……」。声が 高くはねた。', read:'「朝いちばんの 大声で、ぼくまで 寝ぼうしないで すんでるよ。ありがとう」', wrong:'ロッタ「わたし？　そのとき、何してたっけ？」'},
    fin: {cut:'「平民に……」', clue:'「ぼくの『平民』に、いつも……」。すました声だ。', read:'「ぼくの『平民』に、いつも『アクセル』って 返してくれて。……ありがとう」', wrong:'フィン「……その子、ぼくじゃ ないみたい」'}
  };
  C.beasts = HV => {
    const B = HV.battle, D = {};
    const cyc = (b, u, ...a) => a[(b.turn - 1 + (u.no || 0) - (u.m && u.m.lag || 0) + a.length * 9) % a.length], same = (b, u, ...a) => a[(b.turn - 1 - (u.m && u.m.lag || 0) + a.length * 9) % a.length];
    const hit = (b, u, k, o) => Object.assign({ k: 'hit', t: B.pickTarget(b, u), n: Math.round(u.atk * (k || 1)) }, o || {}), all = (u, k, o) => Object.assign({ k: 'breath', n: Math.round(u.atk * k) }, o || {});
    const forecast = fx => {
      const text=HV.lang.kana(fx);
      return text.length>18?HV.lang.kana(fx.slice(0,3))+'…'+fx.length+'語':text;
    };
    const pair = (b, u) => b.ents.find(e => e.side === 'e' && !e.gone && e !== u && e.d.pair === u.d.pair);
    const never = () => false, snow = { person: 1, noKO: 0, openHeart: never, tags: 'vita', size: 1 };

    // S02。雪玉の位置や大小が変わっても、生徒を動かす必要はない。
    const throwPlan = (u,b) => {
      const q = B.get(b,u.m?.shot);
      if (!q) return {k:'idle', sign:u.m?.push?'二人で おす':'雪を 集める', note:u.m?.push?'もう一人が、ふんばった。':'{n}は 雪を かき集めている。'};
      const big=q.size0===3;
      return hit(b,u,big?2.6:1.15,{reach:1, big, sign:big?'大玉！':q.name.slice(-3), ball:q.id});
    };
    snow.act = (u,b,st,hurt) => {
      if (!u.intent.ball) return false;
      const ball=B.get(b,u.intent.ball);
      if (ball.gone || ball.hold || ball.s.hid || ball.s.born) {
        st.k='skip'; st.note=ball.hold?'雪玉は 頭の上で くるくる 回っている。':'{n}「あれっ、雪玉は？」'; return true;
      }
      const target=B.get(b,u.intent.t);
      if (!target || target.down) return false;
      st.snow=ball;
      st.hits.push(hurt(target,u.intent.n,'ak'));
      st.note=ball.name+'が、'+target.name+'に ぼふっ！';
      return true;
    };
    D.yukiaxel = Object.assign({ name: 'アクセル', art: 'axel', hp: 80, atk: 12, exp: 25, coin: 0, plan: throwPlan, koText: '{n}は、雪の上に 大の字に なった。', desc: '前髪に 雪が つくのを、いちばん いやがる。', why: '勝ちたいだけ。', tip: '宙の 小玉は まとめて、地面の 大玉は 直接。', see: '……小さいの、三つとも 浮いてる。', hint: '雪玉って、とければ ただの 水だよね？', fix: [['ig']] }, snow);
    D.yukipupilA = Object.assign({}, D.yukiaxel, { name: 'リヴ', art: 'pupilA', hp: 52, atk: 9, exp: 10, coin: 0, koText: '{n}は「やられたー！」と 言って、うれしそうに たおれた。', desc: 'あててから「火、見た？」と 聞いてくる。雪なのに。', why: 'たのしいだけ。', see: '' });
    D.yukipupilC = Object.assign({}, D.yukiaxel, { name: 'シグネ', art: 'pupilC', hp: 52, atk: 9, exp: 10, coin: 0, koText: '{n}は、すそを はらって「ここまでに しておくわ」と 言った。', desc: 'きれいに まるめた雪玉しか、投げない。', why: 'たのしいだけ。', see: '' });

    // ---- o2b かたっぽ ----
    D.katappo = { name: 'かたっぽ', art: 'katappo', pose: { hit: 'attack' }, tags: 'vita', pair: 'katappo', fluff: 1, hp: 92, atk: 18, size: 1, weak: { ig: 1.25 }, exp: 35, coin: 8,
      plan: (u, b) => same(b, u, hit(b, u, 1.25), hit(b, u), { k: 'charge', note: '{n}は 指を ぎゅうっと にぎった……！' }, hit(b, u, 2.4, { big: 1, sign: 'げんこつ' })),
      calm: u => !!(u.m && u.m.met), quit: 'ヴェルで、もう片方の となりへ。', calmText: '二つの手袋は、そっと 指を からめた。……もう、どこへも 行かない。',
      desc: '片方だけに なった 毛糸の手袋。相棒を さがして、だれの手でも つかもうとする。', why: '相棒を さがしている。', tip: '大技の番が、二つ いっしょに 来る。', see: '……右手と、左手だ。',
      near: { ruf: ['lotta', '浮いても、つかみに くる！ さがしてるのは 上じゃ ないみたい。'], ami: ['nils', '……「なかま」に、手が とまった。……なかまなら、いるよね。もう ひとり。'], gran: ['nils', '……大きさが ちがうと、よけい さみしそう。'], som: ['lotta', '寝てても、手が さがしてる……。'] }, hint: '右手と 左手だよ？ ……くっつけて あげたら いいんじゃない？', fix: [['vel']] };

    // ---- o3b もごもご ----
    D.mogomogo = { name: 'もごもご', art: 'mogomogo', tags: 'vita ruf', fluff: 1, flyer: 1, hp: 58, atk: 13, size: 1, exp: 28, coin: 6,
      init: (u, b) => { u.m = u.m || {}; const k = Object.keys(C.voices), n = (u.no || 1) - 1, s = b.opt && b.opt.voices; u.m.to = s ? s[n % s.length] : k[(n * 2 + (b.opt && b.opt.seed || 0)) % k.length]; },
      plan: (u, b) => cyc(b, u, hit(b, u, 1.3, { reach: 1, sign: C.voices[u.m.to].cut }), { k: 'idle', sign: C.voices[u.m.to].cut, note: C.voices[u.m.to].clue }, hit(b, u, u.m.wrong ? 2.3 : 1.9, { reach: 1, big: 1, sign: C.voices[u.m.to].cut })),
      onName: (u, b, name, h) => { if (name === u.m.to) { u.m.read = 1; h.say = C.voices[name].read; } else { u.m.wrong = 1; h.note = (C.voices[name]?.wrong || 'びんの声「……ちがうよ」')+'　'+C.voices[u.m.to].clue; } },
      calm: u => !!u.m.read, quit: 'ヴェルで、あて先の名札へ。', calmText: '{n}は、あたたかい息に なって 消えた。',
      desc: '言いそびれた声の かたまり。二層の びんから、こぼれ出た。', why: '言葉の先が、出てこない。', tip: '予告の とちゅうまでの 言葉から、だれに 言いたいのかを 考えよう。', see: '……だれかに、言いたいことが あるんだ。',
      near: { som: ['nils', '……ねむっても、まだ 口が うごいてる。'], ami: ['nils', '……「なかま」。……うん。だれに 言うのかが、わかれば。'], ruf: ['lotta', 'ふわっと なって、少し 聞こえた！ 「あり……」って！'] }, hint: '「だれに」が 分かれば、続きが 言えるんじゃない？ 名札、出してみよう！', fix: [['vel']] };

    // ---- q1b つららコウモリ ----
    D.tsurara = { name: 'つららコウモリ', art: 'tsurara', tags: 'vita ak', flyer: 1, hp: 50, atk: 16, size: 0, weak: { ig: 1.4 }, exp: 22, coin: 5, init: u => {
        u.m = {tsu:1};
        u.s.perch=u.no%2;
        u.s.up=1-u.s.perch;
      },
      tick: (u,b) => {
        if (u.s.heavy || u.s.sleep || u.s.ice || u.copies?.ruf) return;
        u.s.perch=Number(b.turn%4===0 && u.no%2===1);
        u.s.up=1-u.s.perch;
      },
      plan: (u, b) => same(b, u, { k:'idle', sign:u.s.perch?'つかまっている':'羽ばたいている', note:u.s.perch?'{n}が つららから 爪を 離した！':'{n}は 羽ばたいている。' }, hit(b, u, 1.2, { reach: 1 }), { k: 'charge', note: '{n}たちは、つららを いっせいに こちらへ むけた……！' }, hit(b, u, 1.9, { reach: 1, big: 1, sign: 'つらら' })),
      // つららは 熱に よわい。とけると、もう 一回ぶん いたい（u.m.pop を 数字で 見せる）
      onHurt: (u, b, n, o) => { if (o.w === 'ig' && u.m.tsu) { u.m.tsu = 0; u.m.pop = 14; u.hp -= 14; u.s.wet = 0; } }, onCopy: (u, b, w, h) => { if (w === 'som') h.note = '{n}は、さかさまの まま すうすう 言いだした。'; },
      calm: u => !!u.m.low, quit: '鐘を ひくく 鳴らす（アク、または グラン）。', calmText: 'ごぉん……。ひくい音に、{n}は うっとり 目を とじた。', desc: '鐘楼に すむ、氷の牙の コウモリ。耳が とても いい。', why: '高い音に おどろいて、起きただけ。', tip: '四ひきとも、水の字を もっている。まとめて えらべば、一度に とどく。', see: '……四ひきとも、つらら。……おどろいた だけ、みたい。',
      near: { ak: ['lotta', 'つららが のびちゃった！ 逆、逆！'], lumi: ['nils', '……目は よくないみたい。耳だよ。'], tor: ['lotta', '大きい音は もっと びっくりするって！'] }, hint: '高い音に びっくりしたんでしょ？ ……じゃあ、ひくい音なら？', fix: [['ak']] };

    // ---- q3 わすれガラス ----
    D.karasu = { name: 'わすれガラス', art: 'karasu', pose: { eat: 'steal' }, tags: 'vita ruf', flyer: 1, fluff: 1, hp: 130, atk: 21, size: 1, exp: 50, coin: 10,
      plan: (u, b) => cyc(b, u, { k: 'eat', n: 5, sign: u.m && u.m.fake ? '字を くわえて ごきげん' : '字を ねらっている' }, hit(b, u, .85, { reach: 1 }), hit(b, u, 1.2, { reach: 1, big: 1, sign: '急降下' })),
      // 光に引かれる。ほかの写しは一度だけ本物の代わりになる。
      act: (u,b,st,hurt) => {
        if (u.intent.k!=='eat') return false;
        if (u.m?.fake) {
          u.m.fake=0; st.k='idle';
          st.note='{n}は、写した字を くわえて、とくいそうに 羽を ふくらませた。';
          return true;
        }
        const w=Object.keys(b.used).filter(q=>!b.eaten[q]).sort((p,q)=>b.used[q]-b.used[p])[0];
        if (w) {
          b.eaten[w]=3; b.used[w]=0; st.word=w; (u.m ||= {}).ate=w;
          st.note='{n}が「'+HV.WORDS[w].kana+'」を くわえた！　二巡で 戻る。';
        } else st.note='{n}は、くわえる字を さがして きょろきょろ している。';
        st.hits.push(hurt(B.get(b,'fin'),5)); return true;
      },
      onCopy: (u, b, w, h) => { u.m = u.m || {}; if (w === 'lumi') { u.m.gift = 1; h.note = '光る字を もらって、{n}の 目が きらきらした。'; } else if (w==='ig') {h.note='熱っ！　{n}は、火の字を くわえられない。';} else { u.m.fake = 1; h.note = '{n}は、写した字を 大事そうに くわえた。'; } }, calm: u => !!(u.m && u.m.gift), quit: 'ミラで、灯りの字を 写してあげる。', calmText: '{n}は 光る字を くわえて、「カァ」と おじぎを した。巣は、もう まっくらじゃ ない。',
      desc: '字を あつめて、巣に ならべる鳥。古い字ほど、大事に する。', why: '字が すき。巣が まっくらで、読めないのが さみしい。', tip: '取られた言葉は、二巡で もどる。', see: '……巣に、字が いっぱい。……集めてるだけ、なんだ。',
      near: { lumi: ['nils', '……まぶしいけど、ほしそう。……光じゃなくて、「字」が ほしいのかな。'], ami: ['lotta', 'ほしい字、教えてくれれば いいのに！'], nil: ['nils', '……字まで 見えなくなった。もっと さがしてる。'] }, hint: '字が すきなんでしょ？ だったら……写して あげれば いいんだ！ へらないもん！', fix: [['mira']] };

    // ---- S16 ゆびきり ----　右は 三人へ、左は 一人へ。弱ると かさなる
    const half = b => { const T = b.ents.filter(e => e.side === 'e' && e.d.pair === 'yubikiri'); return T.reduce((n, e) => n + (e.gone ? 0 : e.hp), 0) <= T.reduce((n, e) => n + e.max, 0) / 2; };
    const hand = {
      magicText:{
        zap:'びりっ！　{n}の 手首から、青い火花が 飛び散った。', scorch:'{n}が 火に包まれた。指先が ぴくりと 動く。', heavy:'{n}が、台座に ずしりと 沈む。',
        sleep:'{n}の 力が ふっと 抜けた。小指だけは、曲げたまま。', awake:'{n}が もう一度 ぎゅっと にぎる。', ouch:'{n}の 関節に ひびが 入った。',
        notyet:'{n}は、誰かを 待っている。指を 組んだまま。', deeper:'{n}は 眠ったまま 紙を 引き寄せた。', resist:'{n}が 台座を とんとん たたく。まだ、眠くないようだ。'
      },
      blockText:{air:'{n}は 空中で 指を ばたばたさせている。',blind:'{n}が まぶしさに 空を つかんだ。', lostsight:'{n}が あてどなく 台座を さぐっている。'},
      breakText:{stun:'{n}が 指を 鳴らして、しびれを ふりはらった！',blind:'{n}が 音を たよりに まっすぐ 伸びてくる！'},
      art: 'yubikiri', koText:'{n}の 小指が ほどけ、台座の上で ひらいた。', pair: 'yubikiri', keen: 1, tags: 'vita', size: 2, noSize: 1, exp: 80, coin: 12, openHeart: never, step: (u, b, off, ...a) => a[((b.turn - 1 + (u.m && u.m.weak ? 0 : off)) % a.length + a.length) % a.length],
      tick: (u, b, st) => { u.m = u.m || {}; if (half(b)) b.canName ||= 'room'; if (!u.m.weak && b.ents.some(e => e.side === 'e' && e.d.pair === 'yubikiri' && (e.gone || e.hp <= e.max * .5))) u.m.weak = 1;
        const w = u.m.got, z = pair(b, u); if (w && z) { u.m.got = null; const h = C.rules.copy(HV, b, Object.assign({}, u, { s: C.stateOf(w), size: w === 'gran' ? 2 : w === 'small' ? 0 : u.size, d: u.d }), w, z); h.linked = 1; if (z.m) z.m.got = null; st.hits.push(h); } },
      onCopy: (u, b, w) => { u.m = u.m || {}; u.m.got = w; }, clear: u => { if (u.m) u.m.got = null; }, calm: u => !!(u.m && u.m.free), quit: '紙の字を 読んで、「お客の間」と 告げる。', calmText: '石の小指が、そっと ほどけた。', desc: '五層の 約束の部屋に のこった、石の両手。小指を からめたまま、三百年。', why: '約束を、はなせない。', see: '……はなしたら、約束が なくなると 思ってる。',
      near: { ami: ['nils', '……少し、力が ぬけた。……でも、まだ はなさない。'], '-vita': ['nils', '……約束は、とまらないみたい。'], '-tera': ['lotta', 'やわらかくなった！ ……でも 指は、しっかり からんでる！'] }, hint: 'ねえ、あの紙、なんて 書いてあるの？　……それが、約束なんじゃない？' };
    D.yubikiriR = Object.assign({}, hand, { name: 'ゆびきりの 右手', pose: { breath: 'attack' }, hp: 228, atk: 18, plan: (u, b) => hand.step(u, b, 0, hit(b, u, .8, { reach: 1 }), { k: 'charge', sign: '「はりせんぼん」の かまえ', note: '右手が、大きく 指を ひらいた……！' }, all(u, 1.35, { big: 1, sign: '「はりせんぼん」 ぜんいんに' }), { k: 'idle', note: '右手は、小指を にぎりなおした。' }), tip: '「はりせんぼん」は、三人 みんなに 来る。' });
    D.yubikiriL = Object.assign({}, hand, { name: 'ゆびきりの 左手', pose: { hit: 'attack' }, flip: 1, hp: 228, atk: 19, plan: (u, b) => hand.step(u, b, 2, hit(b, u, .8, { reach: 1 }), { k: 'charge', sign: '「げんまん」の かまえ', note: '左手が、ぎゅっと にぎられた……！' }, hit(b, u, 2.3, { big: 1, reach: 1, sign: '「げんまん」' }), { k: 'idle', note: '左手は、小指を にぎりなおした。' }), tip: '「げんまん」は、一人へ 重く 来る。' });

    // ---- S21 鏡 ----　うつす → かえす → ゆがむ
    const BACK = C.mirrorBack = { ig: .75, tor: .9, ak: .35, '-sana': .9, ruf: .25, '-ruf': .55, vel: .6, gran: .2, '-ig': .4, '-ak': .3, sil: .3, tera: 0, cap: 1.15, again: .15, blank: .45 };
    /* 返ってきて うれしい言葉だけの文は、返るたびに 鏡の 曇りを 晴らす。攻めの言葉が まじった文と、もう返した言葉では 晴れない。
     * 一度に 晴れるのは 二つまで。ぜんぶで 三つ、力が 半分を 切っていれば 二つで おさまる。 */
    C.mirrorNeed = u => u.m.phase2 ? 2 : 3;
    C.mirrorRead = (fx, HV2) => { const T = (HV2 || HV).lang.read(fx).list; let n = 0, good = []; T.forEach(t => { const k = (t.neg ? '-' : '') + t.w; n += BACK[k] || 0; if (['sana', 'ami', 'tera', 'nil', 'som', 'lumi', 'vita'].includes(k)) good.push(k); }); return { n: Math.min(BACK.cap, n), good }; };
    D.kagami = {
      magicText:{
        zap:'ばちん！　青白い ひびが、{n}を 走った。', scorch:'{n}の 金のふちに、赤い火が ともった。',
        ouch:'きしっ。{n}の ガラスが 鳴った。', refresh:'{n}の 曇りが 晴れた。', heal:'{n}の ひびが、端から 閉じていった。',
        notyet:'{n}に 手が届くと、むこうの手も 近づいた。', heavy:'{n}の 台が ずしりと 沈む。'
      },
      blockText:{air:'{n}は、くるくる 回って ねらいが 定まらない。'},
      breakText:{stun:'{n}が 震え、火花を 散らした！'},
      name: '大鏡', art: 'kagami', pose: { copy: 'copy', warp: 'warp' }, keen: 1, tags: 'vita', noSize: 1, boss: 1, noKO: 1, hp: 560, atk: 40, size: 2, exp: 220, coin: 0, openHeart: never, init: u => { u.m = { step: 0, rep: {}, glad: [] }; },
      plan: (u, b) => { const s = u.m.step % 3; u.m.open = s===2; if (s === 0) return u.m.glad.length ? { k: 'idle', mirror: 'copy', sign: 'うつす　べつの言葉を 待つ', note: '鏡が、まだ 聞いていない 言葉を 待っている。' } : { k: 'idle', mirror: 'copy', sign: 'うつす　鏡にかけた文を記憶', note: '鏡が、フィンの 言葉を 待っている。' }; if (s === 2) return hit(b, u, u.m.phase2 ? 1.05 : .9, { mirror: 'warp', reach: 1, big: 1, sign: 'ゆがむ　すき！' });
        const c = u.m.copy; if (!c) return hit(b, u, BACK.blank, { mirror: 'blank', reach: 1, sign: '空の鏡　体あたり' }); const r = C.mirrorRead(c), label=forecast(c);
        const k = 1 + BACK.again * Math.max(0, (u.m.rep[c.join()] || 1) - 1); return r.n > 0 ? { k: 'hit', t: 'fin', n: Math.round(u.atk * r.n * k), reach: 1, big: r.n * k >= .9, mirror: 'back', back: c, sign: 'かえす「' + label + '」' } : { k: 'idle', mirror: 'back', back: c, sign: 'かえす「' + label + '」', note: '鏡が、フィンの 言葉を 返した。' }; },
      act: (u, b, st, hurt) => { const it = u.intent; u.m.step++;
        if (it.mirror === 'copy') { const fx = b.onMirror && b.castTurn === b.turn ? b.lastFx : null; u.m.copy = fx && fx.length ? fx.slice() : null; if (fx) u.m.rep[fx.join()] = (u.m.rep[fx.join()] || 0) + 1; st.copy = u.m.copy; st.note = fx ? '鏡が「' + HV.lang.kana(fx) + '」を うつした！' : 'なにも、うつっていない。鏡が、まよっている。'; return true; }
        if (it.mirror === 'back') { const c = u.m.copy; u.m.copy = null; if (!c) { st.k = 'skip'; st.note = '鏡の おもてに、もう 言葉は ない。……なにも 返ってこない！'; return true; } const r = C.mirrorRead(c), F = B.get(b, 'fin'); if (it.k === 'hit') st.hits.push(hurt(B.get(b,it.t) || F, it.n));
          r.good.forEach(k => { if (k === 'sana') B.party(b).forEach(p => { const n = Math.min(p.max - p.hp, 26); p.hp += n; st.hits.push({ id: p.id, ev: 'heal', heal: n }); }); else if (k === 'ami') { F.t.might = 2; st.hits.push({ id: 'fin', ev: 'warm' }); } else if (k === 'tera') { F.s.stone = 1; F.t.stone = 2; st.hits.push({ id: 'fin', ev: 'harden' }); } else if (k === 'nil') { F.s.hid = 1; F.t.hid = 2; st.hits.push({ id: 'fin', ev: 'vanish' }); } else if (k === 'som') { F.t.drowsy = 2; st.hits.push({ id: 'fin', ev: 'drowsy' }); } else if (k === 'vita') { const n = Math.min(F.max - F.hp, 12); F.hp += n; st.hits.push({ id: 'fin', ev: 'lively', heal: n }); } });
          st.note = '「' + HV.lang.kana(c) + '」が、返ってきた！';
          if (r.good.length) {
            const fresh = [...new Set(r.good)].filter(k => !u.m.glad.includes(k)).slice(0, 2);
            if (r.n > 0) st.note += '　……うれしい言葉に、とげが まじっている。';
            else {
              u.m.glad.push(...fresh);
              const left = C.mirrorNeed(u) - u.m.glad.length;
              if (left <= 0) { u.m.done = st.calm = 1; }
              else st.note += fresh.length ? '　鏡の 曇りが 晴れていく。あと '+['','ひとつ','ふたつ'][left]+'。' : '　……その言葉は、もう 聞いたみたいだ。';
            }
          }
          return true; } return false; },
      onHurt: u => { if (!u.m.phase2 && u.hp <= u.max * .5) { u.m.phase2 = 1; } }, clear: u => { u.m.copy = null; if (u.intent && u.intent.mirror === 'back') u.intent = { k: 'idle', mirror: 'back', sign: 'なにも うつっていない', note: '鏡の おもてに、もう 言葉は ない。' }; },
      calmText: '鏡の 曇りが、すっかり 晴れた。', quit: '「うつす」番に、返ってきて うれしい言葉を。', desc: '七層の 大鏡。だれかの 笑い声を、いちばん ながく おぼえている。', why: '灯りと、灯りの人を まもっている。', tip: '「うつす」番に 鏡にかけた言葉が、つぎの番に 返ってくる。', see: '……この鏡、だれかを かばってる。',
      near: { sana: ['nils', '……なおした？ ……鏡まで、きれいに なった。……いまのも、返ってくるのかな。'], ami: ['nils', '……ゆれた。まだ、こわいんだと 思う。'] }, hint: '返ってくるなら、返ってきて うれしい言葉を 言えば いいんだ！', fix: [['sana']] };

    // ================= 任意 =================
    if (HV.beasts.usagi) D.snowUsagi = Object.assign({}, HV.beasts.usagi, { name: '冬毛のツノウサギ', art: 'snowUsagi', exp: 10, coin: 5, desc: '冬の毛に 着がえた ツノウサギ。秋の、三倍 ふわふわ。', why: 'やっぱり、こわがり。', tip: '秋と、おなじ くせ。……こちらは、強くなった。', see: '……ふわふわ。……まだ、こわがりだ。' });
    D.korobi = { name: 'ころび雪だるま', art: 'korobi', pose: { roll: 'roll' }, tags: 'vita', hp: 210, atk: 22, size: 1, max: 4, weak: { ig: 1.3 }, exp: 110, coin: 20, openHeart: never, init: u => { u.m = Object.assign(u.m || {}, { r: 0 }); },
      plan: (u, b) => cyc(b, u, hit(b, u, 1.7 + .2 * (u.size - 1)), { k: 'charge', roll: 1, sign: 'ころがって ふくらむ', note: '{n}は ころんだ！ ……雪が ついて、また 大きくなった！' }, hit(b, u, 2.5 + .3 * (u.size - 1), { big: 1, reach: 1, sign: '体あたり' })),
      act: (u, b, st) => { if (u.intent.k === 'charge') { u.size = Math.min(4, u.size + 1); st.size = u.size; } return false; }, onHurt: (u, b, n, o) => { if (o.w === 'ig' && u.size > 1) { u.size--; u.m.melt = 1; } }, onName: (u, b, name, h) => { if (name === 'pupilA') u.m.call = 1; else h.note = '……ちがう人だ。{n}は、また ころがりだした。'; }, onCall: (u, b, name) => { if (name === 'pupilA') u.m.call = 1; }, calm: u => !!(u.m && u.m.call), quit: 'リヴの 名札で 呼ぶ。または、名札へ ヴェル。', calmText: '{n}は、ぴたりと とまった。……学院の ほうを 向いている。', koText: '{n}は、ころんで、雪の山に なった。',
      desc: '作った人に おいて いかれた 雪だるま。ころびながら、さがしている。', why: '作ってくれた人に、もう一度 会いたい。', tip: 'ころぶたびに 大きくなる。小さくするか、とかすか。', see: '……ボタンが、髪どめ。……だれかを、さがしてる。', near: { gran: ['lotta', 'ぎゃー！ もっと 大きくなった！'], '-ig': ['nils', '……つるつるに なって、よけいに ころがる。'], ami: ['nils', '……なかま、じゃなくて。……作った人、だと 思う。'], ruf: ['lotta', '浮いてれば、ころばない！ ……けど、おちたら？'] }, hint: '枝の おさげに、「火、見た？」だよ！ ……これ、ぜったい あの子が 作ったよね？', fix: [['non', 'gran'], ['ig']] };
    D.axel2 = { name: 'アクセル', art: 'axel', keen: 1, tags: 'vita', person: 1, hp: 240, atk: 40, size: 1, exp: 150, coin: 25, openHeart: never, koText: '{n}は、前髪を なおさずに、空を 見あげていた。', init: u => { u.m = Object.assign(u.m || {}, { n: 0 }); },
      // 前の番に 身がまえていたら、力を ためる。攻めてきたら、二語で むかえうつ
      plan: (u, b) => { const f = B.get(b, 'fin'); if (u.m.charge) return hit(b, u, 1.95, { w: 'tor', reach: 1, big: 1, t: 'fin', fx: ['ig', 'tor'], sign: '「イグ・トール」' }); u.m.n++; if (f && b.rested === b.turn - 1 && b.turn > 1) return { k: 'charge', sign: '守りを 見ている', note: '「守ったな。ならば、こうだ！」' }; return [hit(b, u, .68, { w: 'ig', reach: 1, t: 'fin', fx: ['ig'], sign: '「イグ」' }), hit(b, u, .85, { w: 'ak', reach: 1, t: 'fin', fx: ['ak', 'ig'], sign: '「アク・イグ」' }), { k: 'charge', sign: '二語を 組みたてている', note: '{n}の 杖の先に、火と 雷が あつまっていく……！' }][(u.m.n - 1) % 3]; },
      act: (u, b) => { if (u.intent.k === 'hit' && u.m) u.m.charge = 0; return false; }, desc: '秋より、ずっと けいこを した。だれにも 言わずに。', why: '覚えているうちに、決着を つけたい。', tip: 'こちらが 息をつくと、つぎに 大技を ためてくる。', see: '……目が、ほんきだ。', near: { som: ['nils', '……けさ、ちゃんと 寝てきたみたい。'], sana: ['lotta', 'きずは なおっても、前髪は なおさないんだ……！'] }, hint: '前髪、くずれてるのに なおさない！ ……ほんきだ！' };
    D.brun2 = { name: 'ブリュン先生', art: 'brun', keen: 1, tags: 'vita', person: 1, hp: 520, atk: 42, size: 1, exp: 180, coin: 25, openHeart: never, koText: '{n}は 雪の上に あぐらを かいて、大きく 笑った。「……まいった！」',
      plan: (u, b) => same(b, u, hit(b, u, 1.1, { reach: 1, form: 1, sign: '一の型「間合い」' }), all(u, .82, { form: 2, sign: '二の型「なぎ」 ぜんいんに' }), { k: 'charge', form: 3, sign: '三の型「ため」', note: '三の型。先生の 息が、とまった……！' }, hit(b, u, 2.3, { big: 1, reach: 1, form: 4, sign: '四の型「大ぶり」' }), { k: 'idle', form: 5, sign: '五の型「礼」', note: '五の型。先生は ぴたりと 礼を した。……すきだらけだ。' }),
      act: (u) => { u.m = u.m || {}; u.m.open = u.intent.form === 5 ? 1 : 0; return false; }, desc: '五つの型を、順に つかう。順番は、ぜったいに かえない。', why: '本気の けいこ相手が、ほしかった。', tip: '五つの型は、いつも おなじ順。五の型のあとは、すきが できる。', see: '……型が、五つ。順番に くる。', near: { som: ['lotta', '先生「歩きながら 寝られる」って 言ってた！ ほんとだった！'] }, hint: '一、二、三、四、五！ 数えて！ つぎ、なにが くる！？' };
    D.nushi = { name: '湖の主', art: 'nushi', pose: { dive: 'dive' }, keen: 1, tags: 'vita', size: 3, noSize: 1, hp: 780, atk: 49, exp: 180, coin: 40, openHeart: never, weak: { tor: 1.2 }, init: u => { u.m = { under: 0 }; },
      plan: (u, b) => { if (u.m.under) return hit(b, u, 1.5, { big: 1, reach: 1, dive: 'out', sign: '氷の下から！' }); return same(b, u, hit(b, u, .85, { reach: 1 }), all(u, .55, { w: 'ak', sign: '大波 ぜんいんに' }), { k: 'charge', dive: 'in', sign: 'もぐる', note: '{n}は 氷の下へ もぐった。影が、およいでいる……！' }, hit(b, u, 1.5, { big: 1, reach: 1, dive: 'out', sign: '氷の下から！' })); },
      act: (u, b, st) => { const it = u.intent; if (it.dive === 'in') { u.m.under = 1; u.s.hid = 1; u.t.hid = 3; } if (it.dive === 'out') { u.s.hid = 0; u.t.hid = 0; u.m.under = 0; if (u.m.frozen) { u.m.frozen = 0; u.t.stun = 0; u.m.open = 1; st.k = 'skip'; st.note = '氷の字が じゃまをして、{n}は 浮いて こられない！ ……頭を ぶつけた！'; return true; } } else u.m.open = 0; return false; },
      onCopy: (u, b, w, h) => { if (w === 'ice' && u.m.under) { u.m.frozen = 1; h.note = '氷が、ぶあつく なった！'; } if (w === 'lumi') { u.m.lit = (u.m.lit || 0) + 1; h.note = '影が、光を 追いかけている。'; } }, koText: '{n}は、ゆっくり 向きを かえた。背びれが、礼を するように、一度だけ かたむいた。', desc: '沖の 氷の下に すむ、大きな影。だれよりも ながく、ここに いる。', why: 'さわがしいのが きらい。強い者は、きらいでは ない。', tip: 'もぐった次は、氷の下から 大技が くる。', see: '……大きい。……おこっては、いないと 思う。', near: { ak: ['nils', '……水の中の ひとに、水は 効かないよ。'], '-ig': ['lotta', '氷が あつく なった！ ……これ、つかえない？'] }, hint: 'もぐってる あいだに、ふたを しちゃえば いいんだ！ 氷の字で！', fix: [['mira']] };
    D.fubuki = { name: 'はぐれ吹雪', art: 'fubuki', pose: { gust: 'gust' }, keen: 1, noName: 1, tags: 'vita', flyer: 1, noSize: 1, size: 3, hp: 715, atk: 46, weak: { ig: 1.2 }, exp: 180, coin: 40, openHeart: never, init: u => { u.m = { lit: 0, warm: 0 }; },
      lights: b => b.ents.filter(e => !e.gone && !e.down && e.side !== 'e' && (e.s.light || e.s.fire)).length,
      plan: (u, b) => same(b, u, hit(b, u, .95, { reach: 1 }), all(u, .62, { w: '', sign: 'こがらし ぜんいんに' }), { k: 'charge', gust: 1, sign: 'まっしろに なる', note: '風が、うなりだした。……灯りが ないと、なにも 見えなくなる！' }, all(u, 1.2, { big: 1, gust: 2, sign: 'まっしろ ぜんいんに' })),
      // 灯りが 一つでも あれば、まわりだけ 風が やむ（大技が 六割に）
      act: (u, b, st, hurt) => { const it = u.intent, lit = D.fubuki.lights(b); if (it.gust !== 2) return false; const n = Math.round(it.n * (lit ? .6 : 1)); B.party(b).forEach(p => { if (!p.s.hid) st.hits.push(hurt(p, n)); }); if (lit) { u.m.warm++; st.note = '灯りの まわりだけ、雪が やんだ！'; } else st.note = 'まっしろで、だれも 見えない！'; return true; },
      calm: u => !!(u.m && u.m.warm >= 3), quit: '灯りを、三度 たやさずに いる。', calmText: '風が、灯りの まわりを 一まわりして、やんだ。行くところを、わすれた風 だったのかも しれない。', koText: '風が やんだ。丘に、日が さしてきた。', desc: '名前のない風。だれも、呼びとめたことが ない。', why: '行くところを、わすれてしまった。', tip: '「まっしろ」の番に、灯りが あれば 風は よわまる。', see: '……名前が、ない。……呼んで あげられない。', near: { ami: ['nils', '……少し、ためらった。'], '-ig': ['lotta', 'もっと さむくなった！'], nil: ['nils', '……これいじょう、見えなくしないで。'] }, hint: '灯りの そばだけ、雪が ふってない！ 灯り、いっぱい つけよう！', fix: [['ig'], ['mira']] };

    // ---- 鏡の中の三人 ----　鏡のフィンは、まえの呪文（ちがう文、新しい順に 最大十四）を つかう
    C.histKind = (fx, HV2) => { const T = (HV2 || HV).lang.read(fx || []).list, k = T.map(t => (t.neg ? '-' : '') + t.w), has = (...a) => a.some(q => k.includes(q)); return has('ig', 'tor', '-sana', 'vel', '-ruf') ? 'hit' : has('ak', '-ig', 'sil', 'gran', 'ruf') ? 'soft' : 'none'; };
    D.mirrorFin = { name: '鏡のフィン', art: 'mirrorFin', keen: 1, tags: 'vita', person: 1, hp: 230, atk: 24, size: 1, exp: 80, coin: 20, openHeart: never, koText: '{n}は、にっと 笑って、鏡の むこうへ 帰った。', init: u => { u.m = Object.assign(u.m || {}, { i: 0 }); },
      plan: (u, b) => { const L = b.opt && b.opt.hist && b.opt.hist.length ? b.opt.hist : [['ig']], s = (b.turn - 1) % 4, fx = L[(b.turn - 1) % Math.min(14, L.length)], q = C.histKind(fx), sign = '「' + forecast(fx) + '」'; if (s === 2) return { k: 'charge', fx, sign: '杖を かまえている', note: '{n}の 口が、フィンと おなじ かたちに うごく……！' }; if (q === 'none') return { k: 'idle', fx, sign, note: '{n}は ' + sign + 'と 唱えた。……やさしい言葉だ。攻めてこない。' }; const m = q === 'soft' ? .5 : 1; return s === 1 ? all(u, .95 * m, { fx, sign: sign + ' ぜんいんに' }) : hit(b, u, (s === 3 ? 2.2 : 1.2) * m, { reach: 1, big: s === 3 && q === 'hit', fx, sign }); },
      desc: 'フィンの、この章の言葉だけで できている。', why: 'おなじ人に、勝ってみたい。', tip: 'あなたが 最近 となえた、ちがう文を つかってくる。', see: '……ぼくたちだ。', hint: 'やさしい言葉の番は、攻めてこないよ！', near: {} };
    D.mirrorLotta = { name: '鏡のロッタ', art: 'mirrorLotta', keen: 1, tags: 'vita', person: 1, hp: 250, atk: 21, size: 1, exp: 60, coin: 15, openHeart: never, koText: '{n}は、「まけたー！」と 笑って、鏡の むこうへ 帰った。', plan: (u, b) => same(b, u, hit(b, u, 1.15), hit(b, u, 1.25), hit(b, u, 1.15), { k: 'charge', note: '{n}が ハンマーを 肩に かついだ……！' }, hit(b, u, 2.3, { big: 1, sign: '本物と おなじ 重さ' })), desc: '力は、本物と ぴったり おなじ。', why: '本物と、くらべっこ したい。', tip: '四回目に、かついだら 大技。', see: '……声まで、大きい。', hint: 'わたしが ふたり！ ……あっちも おなじこと 言ってる！', near: {} };
    D.mirrorNils = { name: '鏡のニルス', art: 'mirrorNils', keen: 1, tags: 'vita', person: 1, hp: 210, atk: 16, size: 1, exp: 50, coin: 15, openHeart: never, koText: '{n}は、小さく 手を ふって、鏡の むこうへ 帰った。', plan: (u, b) => cyc(b, u, hit(b, u, 1.25, { reach: 1 }), { k: 'charge', hide: 1, sign: 'かくれる', note: '{n}が 見えなくなった……！' }, hit(b, u, 2, { reach: 1, big: 1, sign: 'うしろから' })), act: (u) => { if (u.intent.hide) { u.s.hid = 1; u.t.hid = 2; } else { u.s.hid = 0; u.t.hid = 0; } return false; }, desc: 'かくれるのが、とても うまい。……さがして ほしそうだ。', why: '見つけて ほしい。', tip: 'かくれたら、つぎは 大技。『ノン・ニル』で 見つけられる。', see: '……むこうの ぼくも、だれかの うしろに いる。', hint: 'かくれてる！ 「ノン・ニル」で 見つけて あげよう！', near: {}, fix: [['non', 'nil']] };
    Object.keys(D).forEach(k => { D[k].kind = k; D[k].id = k; });
    return D;
  };
  C.stateOf = w => ({ ig: { fire: 1 }, ice: { ice: 1, wet: 1 }, ak: { wet: 1 }, som: { sleep: 1 }, lumi: { light: 1 }, nil: { hid: 1 }, ruf: { up: 1 }, heavy: { heavy: 1 }, tera: { stone: 1 }, tor: { shock: 1 }, sil: { plant: 1 }, ami: { pal: 1 }, vel: { move: 1 }, gran: {}, small: {} })[w] || {};
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
