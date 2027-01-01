/* 第二章『名の塔』の定義を集める入れもの。
 * 描画にも本編にも依存しない。ブラウザでは window.Ch2、node では require で同じものになる。
 * 読む順： ch2 → things → places → tags → puzzles → act1〜act7 → talks → reacts → sides → growth → beasts → fights → carry → connect */
(function (root) {
  'use strict';
  const C = root.Ch2 = {
    id: 2, title: '名の塔',
    // 段階。日どりを進めるのは場面だけ。同じ段階のあいだは、何日歩いても同じ日どり
    PH: ['snow', 'tagging', 'night1', 'errand', 'night2', 'eve', 'solstice', 'morrow', 'thaw', 'spring', 'after'],
    scenes: [], cond: {}
  };

  /* 場面。cap は、必ず通る台詞と地の文の上限（SCENES.md の割りふり）。
   * parts は操作のひと区切り。本編の進行ID は、一つ目が場面ID（w3）、二つ目から w3b、w3c … になる。
   * part = { goal, go, hints[3], coach, reset[], any, intro, fight, test, near, outro }
   *   any … はじまりの会話は at で。そのあとは どこに いても 判定する
   *   intro・outro … 台本。@ の命令と「話者:表情|文」。書きかたは docs/FORMAT.md
   *   test(w, c)  … できたか。どの呪文かではなく、世界がどうなったかで見る
   *   near(w, c)  … まだの時の、そばの人の一言。[話者, 表情, 文] か null
   *   進行を選ぶ場面の対象と選択肢は、act7.js の C.decisions[進行ID] にまとめる。
   *   coach       … お手本。しるべの「お手本を見る」を押した時だけ見せる。自分からは出さない
   *   fight       … intro のあとに始まる戦いの組（C.fights）。終われば c.kind は 'fight' */
  C.scene = o => {
    o.parts.forEach((p, i) => { p.id ||= o.id + (i ? 'abcdefgh'[i] : ''); p.scene = o.id; p.ph ||= o.ph; });
    C.scenes.push(o);
  };
  C.part = id => { for (const s of C.scenes) for (const p of s.parts) if (p.id === id) return p; return null; };
  C.parts = () => C.scenes.flatMap(s => s.parts);

  /* 進みぐあいの比べかた。w は「いまの世界」の窓口（docs/FORMAT.md の一覧）。
   *   w.g(id) もの  w.s(id) その状態  w.ents ぜんぶ  w.F(印)  w.has(名札)  w.knows(語)  w.ph いまの段階 */
  C.at = (w, ph) => C.PH.indexOf(w.ph) >= C.PH.indexOf(ph);
  C.order = id => C.parts().findIndex(p => p.id === id);
  C.done = (w, id) => C.order(w.step) > C.order(id);

  /* 条件の書きかた。台本の @if、物の if、場所の open で共通。
   *   a&b … どちらも    a|b … どちらか（& が先）    !a … でない
   *   step=ID  step>=ID  step>ID … 進行    phase:段階    free … 自由に歩ける段階
   *   night … 夜の区間（C.night）    later:印 … その印が ついた日の、次の日から
   *   shown:もの … いま見えている    stands:相手 … 舞台に 立っている（力で 止めただけなら、次の日 また 立つ）
   *   has:名札  knows:語  left:影の忘れもの（第一章で あらわさなかった）  bag:持っている 落としもの
   *   ほかは 保存の印 F(名前)。名前つきの条件は C.cond に足す */
  C.FREE = ['errand', 'eve', 'thaw', 'after'];
  // 時刻と行ける場所を切り離す。日を送るのは台本だけ。
  C.night = w => ['tagging','night2'].includes(w.ph) ||
    w.ph==='thaw' && !(w.step==='x1' && w.F('thawDay')) ||
    w.ph==='night1'&&!['o1','o1b'].includes(w.step) ||
    w.ph==='solstice'&&!['j1','j1b'].includes(w.step)&&!w.F('dawn');
  const atom = (w, k) => {
    if (k[0] === '!') return !atom(w, k.slice(1));
    let m = k.match(/^step(>=|=|>)(\w+)$/);
    if (m) {
      const a = C.order(w.step), b = C.order(m[2]);
      if (b < 0) throw Error('知らない進行：' + m[2]);
      return m[1] === '=' ? a === b : m[1] === '>' ? a > b : a >= b;
    }
    if (k === 'free') return C.FREE.includes(w.ph);
    if (k === 'night') return C.night(w);
    m = k.match(/^(\w+):(.+)$/);
    if (m) { if (!C.cond[m[1]]) throw Error('知らない条件：' + k); return !!C.cond[m[1]](w, m[2]); }
    return !!w.F(k);
  };
  C.when = (w, x) => !x ? true : typeof x === 'function' ? !!x(w) : x.split('|').some(q => q.split('&').every(k => atom(w, k.trim())));
  Object.assign(C.cond, {
    has: (w, id) => w.has(id), knows: (w, id) => w.knows(id), phase: (w, p) => w.ph === p, at: (w, p) => w.place === p, later: (w, k) => !!w.later(k), shown: (w, id) => !!w.g(id) && !w.s(id).hid,
    stands: (w, id) => !w.F('f_' + id) || !!w.F('w_' + id) && !w.F('c_' + id) && (!!w.later('f_' + id) || w.step==='xx'),
    left: (w, id) => !(w.F('ch1') || {}).shade?.[id] && !w.F('shade_' + id), bag: (w, id) => w.F('took') && !w.F('back_' + id)
  });

  // 窓の合図を見たあとだけ、暖炉で昼夜を行き来する。点呼の前夜は固定。
  C.canRest = w => w.step==='x1' && w.place==='lounge' && !!w.F('in_x1') && !w.F('lastDay');

  // 台本を一行ずつに。続きの行は改行でつなぐ（第一章の ST.play と同じ）
  C.lines = txt => {
    const out = [];
    for (const raw of String(txt || '').trim().split('\n')) {
      const q = raw.trim();
      if (!q) continue;
      if (out.length && q[0] !== '@' && !q.includes('|')) out[out.length - 1] += '\n' + q; else out.push(q);
    }
    return out;
  };
  C.parse = ln => {
    if (ln[0] === '@') { const [k, ...a] = ln.slice(1).split(' '); return { cmd: k, a }; }
    const i = ln.indexOf('|'), [who, mood, name] = ln.slice(0, i).split(':');
    return { who, mood: mood || 'normal', name, text: ln.slice(i + 1) };
  };
  /* @if / @else / @end をほどき、いまの世界で実際に流れる行だけを返す */
  C.flow = (txt, w) => {
    const out = [], st = [];
    for (const ln of C.lines(txt)) {
      const m = ln.match(/^@(if|else|end)\b ?(.*)/);
      if (m) {
        if (m[1] === 'if') st.push(C.when(w, m[2])); else if (m[1] === 'else') st.push(!st.pop()); else st.pop();
      } else if (st.every(Boolean)) out.push(ln);
    }
    if (st.length) throw Error('@if が閉じていません');
    return out;
  };
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
