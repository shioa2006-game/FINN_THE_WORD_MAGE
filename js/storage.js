/* 章ごとの記録を読む、書く。設定以外で localStorage に触るのはここだけ。
 *   ch1〜ch7   章ごとに一つのオートセーブ。クリア後の自由探索もここに続ける
 *   chN.bak    その章を前に開いた時の控え。読めなくなった時だけ使う
 *   col        見つけた印。図鑑とコレクションの表示に使う
 *   last       最後に遊んだ章。この形へ移しおえた印を兼ねるので、いつも最後に書く */
(function (H) {
  'use strict';
  const store = H.store = {};
  const prefix = 'opw.beyond9.finn.';
  const ids = [1,2,3,4,5,6,7], slot = n => 'ch'+n, spare = n => slot(n)+'.bak';
  const names = [...ids.flatMap(n => [slot(n), spare(n)]), 'col', 'last'];
  const get = k => localStorage.getItem(prefix + k);
  const put = (k, v) => v === null ? localStorage.removeItem(prefix + k) : localStorage.setItem(prefix + k, v);
  const keys = Object.keys;
  const dict = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const number = n => Number.isFinite(n) && n >= 0;
  const known = (table,k) => typeof k === 'string' && Object.hasOwn(table,k);
  function decode(raw) {
    if (raw === null) return { kind: 'empty', raw };
    const bad = { kind: 'broken', raw };
    let s;
    try { s = JSON.parse(raw); } catch { return bad; }
    if (!dict(s)) return bad;
    const ch = s.ch === undefined ? 1 : s.ch;
    const chapter = H.chapters?.get(ch);
    if (s.v === 1 && ch === 2 && H.chapters?.register && !H.flow?.ready())
      return { kind:'unavailable', raw };
    if (s.v !== 1 || (!chapter && ch !== 1))
      return (number(s.v) && s.v > 1) || (number(ch) && ch > 1) ? { kind: 'future', raw } : bad;
    const step = (chapter?.steps || H.story.steps).find(q => q.id === s.step);
    if (!step || !number(s.exp) || !number(s.coin) ||
        !Array.isArray(s.words) || !Array.isArray(s.bag) || !dict(s.f) || !dict(s.ents) ||
        (s.phase !== undefined && (s.phase !== step.ph || !(chapter?.PH || H.PH).includes(s.phase))) ||
        (s.place !== undefined && !known(chapter?.places || H.places, s.place))) return bad;
    if (Object.hasOwn(s,'__proto__')) return bad;
    const state = Object.assign(H.newState(), {phase: step.ph}, s);
    // 古い記録の省略項目は補う。利用時に読めない表で、正常だった bak を更新しない。
    const hasWord = k => known(H.WORDS,k);
    if (!['items','eq','sight','white','shade','beasts','rec','notes','roam','side'].every(k=>dict(state[k])) ||
        !['seen','talk','hint','heard'].every(k=>s[k] === undefined || dict(s[k])) ||
        !state.words.every(hasWord) || !state.bag.every(k=>known(H.gear.EQ,k)) ||
        !['staff','robe','charm'].every(k=>known(H.gear.EQ,state.eq[k]) && H.gear.EQ[state.eq[k]].slot === k) ||
        !Array.isArray(state.hist) || !state.hist.every(h=>Array.isArray(h?.fx) && h.fx.every(hasWord) &&
          (!h.sel || (Array.isArray(h.sel) && h.sel.every(hasWord)))) ||
        !Object.values(state.white).every(hasWord) ||
        !Object.values(state.sight).every(a=>Array.isArray(a) && a.every(k=>typeof k === 'string' && k.length)) ||
        !Object.values(state.ents).every(g=>dict(g) && Object.values(g).every(q=>dict(q) &&
          (q.s === undefined || dict(q.s)) && (q.lost === undefined || Array.isArray(q.lost))))) return bad;
    // 目撃と影の旧名だけを手もとから外す。原文は照合・復旧用にそのまま返す。
    // 語・装備・場所・進行IDの改名は、上の検査より前に個別に読み替える。
    for (const [w, ids] of Object.entries(state.sight)) {
      if (w === '__proto__') return bad;
      state.sight[w] = ids.filter(k => Object.hasOwn(H.things,k) || Object.hasOwn(H.beasts,k));
    }
    for (const k of Object.keys(state.shade)) if (!Object.hasOwn(H.things,k)) delete state.shade[k];
    if (ch === 2 && H.flow && !H.flow.validState(state)) return bad;
    return { kind: 'ok', state, raw };
  }
  store.decode = decode;
  // 章の最後の段階は、どの章でもクリア後の自由探索。
  const cleared = store.cleared = s => !!s && (H.chapters?.get(s.ch)?.steps || H.story.steps).at(-1).id === s.step;

  function grab(list, at = '') {
    const rows = {};
    for (const k of list) {
      const raw = get(at + k);
      if (raw !== null) rows[k] = raw;
    }
    return rows;
  }
  // 変更分だけを書いて読み戻す。例外時は書けた分を逆順に戻す。
  function write(entries) {
    const undo = [];
    try {
      for (const [k, value] of entries) {
        const old = get(k);
        if (old === value) continue;
        put(k, value);
        undo.push([k, old]);
        if (get(k) !== value) throw Error('書込後の不一致');
      }
      return true;
    } catch {
      for (const [k, old] of undo.reverse()) {
        try { put(k, old); } catch { /* 保存そのものが拒否された場合も、残りを戻す */ }
      }
      return false;
    }
  }
  // 全体を入れかえる順番。消して場所を空けてから書き、last で確定する。
  const whole = rows => {
    const list = names.map(k => [k, rows[k] ?? null]);
    return [...list.filter(x => x[1] === null), ...list.filter(x => x[1] !== null)];
  };
  // 第 n 章より前に見つけた印だけを残す。
  function trim(raw, n) {
    let col;
    try { col = JSON.parse(raw); } catch { return null; }
    if (!dict(col)) return null;
    for (const [kind, marks] of Object.entries(col)) {
      if (!dict(marks)) return null;
      for (const k of keys(marks)) if ((marks[k]?.ch ?? marks[k]) >= n) delete marks[k];
      if (!keys(marks).length) delete col[kind];
    }
    return JSON.stringify(col);
  }

  // ---- v0.6.3 までの記録。a・b の二面と、その前の SAVE_KEY。ここは読むだけで、書きも消しもしない ----
  const faces = ['a','b'], before = ['now','bak',...ids.slice(0,6).map(slot),'col'];
  // v0.5系の冬。進行は引きつがず、いっしょに残る秋だけを使う。
  const oldWinter = store.oldWinter = raw => {
    if (!raw || !H.flow?.ready()) return false;
    let s;
    try { s = JSON.parse(raw); } catch { return false; }
    return s?.v === 1 && s.ch === 2 && dict(s.f) && !Object.hasOwn(s.f,'winter')
      && Array.isArray(s.slots) && dict(s.mods) && dict(s.charms);
  };
  // 「いまの物語」と「おわった章の写し」を、章ごとの記録に並べなおす。
  const convert = store.convert = old => {
    const now = decode(old.now ?? null), bak = decode(old.bak ?? null), rows = {};
    const stop = ['unavailable','future'].find(k => now.kind === k || (k === 'unavailable' && bak.kind === k));
    if (stop) return { kind:stop, rows };
    let n = now.state?.ch ?? bak.state?.ch ?? 1 + Math.max(0, ...ids.filter(m => old[slot(m)]));
    if (oldWinter(old.now)) {
      const autumn = [old.ch1, old.bak].find(raw => decode(raw ?? null).state?.ch === 1);
      if (!autumn) return { kind:'retired', rows };
      n = 1;
      rows.ch1 = autumn;
    } else {
      if (old.now !== undefined) rows[slot(n)] = old.now;
      if (bak.state?.ch === n) rows[spare(n)] = old.bak;
      // 同じ章の写しは、進む途中で閉じた時の下書き。
      for (const m of ids) if (m < n && old[slot(m)]) rows[slot(m)] = rows[spare(m)] = old[slot(m)];
    }
    if (!keys(rows).length) return { kind:'empty', rows };
    const col = trim(old.col ?? null, n + 1);
    if (col) rows.col = col;
    rows.last = String(n);
    return { kind:'ok', rows };
  };
  function legacy() {
    const sides = faces.map(f => grab(before, f + '.')), marked = sides[faces.indexOf(get('set'))];
    if (marked && keys(marked).length) return convert(marked);
    const live = sides.filter(s => keys(s).some(k => k !== 'col'));
    if (live.length) {
      const all = sides.map(convert), open = all.filter(r => r.kind === 'ok' && look(r).now);
      // 面の指定がなく、どちらも読める時だけは、勝手に選ばない。
      if (open.length === 2) return { kind:'choose', rows:{}, faces:all };
      if (open.length) return open[0];
      return { kind:['unavailable','future','retired'].find(k => all.some(r => r.kind === k)) || 'broken', rows:{} };
    }
    const raw = localStorage.getItem(H.SAVE_KEY), { kind, state } = decode(raw);
    if (!state) return { kind, rows:{} };
    return state.ch === 1 ? convert({ now:JSON.stringify({...JSON.parse(raw), ch:1}) }) : { kind:'future', rows:{} };
  }

  // ---- 読む ----
  function view() {
    try {
      const rows = grab(names);
      if (rows.last === undefined) {
        const old = legacy();
        // 移す途中で閉じた時は、同じ原文から書きなおす。すでに進んだ記録には重ねない。
        if (keys(rows).every(k => rows[k] === old.rows[k])) return { ...old, moving:true };
      }
      return { kind:'ok', rows };
    } catch { return { kind:'blocked', rows:{} }; }
  }
  // saved は、本文が読めない時に代わりに開ける控え。
  function record(rows, n) {
    const r = decode(rows[slot(n)] ?? null), b = decode(rows[spare(n)] ?? null);
    if (r.state && r.state.ch !== n) { r.kind = 'broken'; delete r.state; }
    if (r.kind === 'empty' && b.kind !== 'empty') r.kind = 'broken';
    if (b.kind === 'unavailable') r.kind = b.kind;
    return { ...r, n, saved:r.kind === 'broken' && b.state?.ch === n ? b : undefined };
  }
  const stamp = v => JSON.stringify([v.kind, v.rows, v.faces?.map(f => f.rows)]);
  // 全章のようす。now は「つづきから」で開く章。
  function look(v = view()) {
    const list = ids.map(n => record(v.rows, n)), usable = r => r?.state || r?.saved;
    const last = list[v.rows.last - 1], now = usable(last) ? last : list.findLast(usable);
    const kind = v.kind !== 'ok' ? v.kind : ['unavailable','future'].find(k => list.some(r => r.kind === k)) ||
      (now ? 'ok' : list.some(r => r.kind !== 'empty') ? 'broken' : 'empty');
    return { kind, list, rows:v.rows, now:kind === 'ok' ? now : undefined, faces:v.faces, stamp:stamp(v) };
  }
  store.look = rows => look(rows && { kind:'ok', rows });
  store.same = r => stamp(view()) === r.stamp;
  store.read = n => {
    const v = view();
    n ??= look(v).now?.n ?? 1;
    return v.kind === 'ok' ? record(v.rows, n) : { kind:v.kind, n, raw:null };
  };
  const states = r => r.list.map(q => q.state);
  store.title = () => {
    let v = view(), pending = false;
    if (v.moving && v.kind === 'ok' && !H.noSave) {
      if (write(whole(v.rows))) v = view();
      else pending = true;
    }
    let r = look(v);
    if (r.kind === 'ok' && H.flow && !pending && !H.noSave) {
      const col = JSON.stringify(H.flow.collect(v.rows.col, ...states(r)));
      if (col !== v.rows.col && write([['col',col]])) r = look();
    }
    return { ...r, pending };
  };
  // 指定のない旧記録から、えらばれたほうを移す。もとの二面はそのまま。
  store.adopt = (r, i) => r.kind === 'choose' && !H.noSave && store.same(r) && write(whole(r.faces[i].rows));

  // ---- 章を開く、始める ----
  const open = r => ['ok','broken','empty','retired'].includes(r.kind);
  // 読めた原文を控えに写す。読めない時は控えと入れかえ、こわれた原文も控えの側に残す。
  store.resume = (r, n) => {
    const q = r.list[n-1];
    if (!q?.state && !q?.saved || !store.same(r)) return null;
    const rows = { ...r.rows, [slot(n)]:(q.state ? q : q.saved).raw, [spare(n)]:q.raw ?? q.saved.raw, last:String(n) };
    const done = !H.noSave && write(whole(rows));
    return q.state ? q : done ? record(rows, n) : null;
  };
  // 全章をまとめて入れかえる。確認を出している間に、別の画面で変わっていれば止める。
  store.replace = (r, rows) => !H.noSave && open(r) && store.same(r) && write(whole(rows));
  // 第 n 章を最初から。n 以降は控えまで消し、それより前は残す。
  store.restart = (r, n, state) => {
    const raw = JSON.stringify(state), rows = {};
    if (decode(raw).state?.ch !== n) return null;
    for (const q of r.list.slice(0, n-1)) {
      const back = q.state ? q.raw : r.rows[spare(q.n)];
      if (r.rows[slot(q.n)]) rows[slot(q.n)] = r.rows[slot(q.n)];
      if (back) rows[spare(q.n)] = back;
    }
    rows[slot(n)] = rows[spare(n)] = raw;
    rows.last = String(n);
    if (H.flow) rows.col = JSON.stringify(H.flow.collect(trim(r.rows.col ?? null, n), ...states(r).slice(0, n-1), state));
    return store.replace(r, rows) ? record(rows, n) : null;
  };
  store.collection = () => {
    const r = look();
    return H.flow.collect(r.rows.col, ...states(r));
  };

  // ---- 遊んでいる章 ----
  let opened = { n:1, raw:null }, stale = false, past = false, base = {};
  store.open = r => {
    opened = { n:r.n ?? 1, raw:r.raw ?? null, kind:r.kind };
    stale = false;
    // 途中で読取りまで拒否されても、ほかの章を含むファイルを作れるようにする。
    base = view().rows;
    past = !!base[slot(opened.n + 1)];
  };
  // 次の章をもう始めている、おわった章。
  store.inPast = () => past;
  store.close = () => { stale = true; };
  store.current = () => store.read(opened.n);
  store.check = () => {
    if (stale) return 'conflict';
    if (['broken','future'].includes(opened.kind)) return 'failed';
    try {
      const raw = get(slot(opened.n));
      // まだ移せていない時と、ブラウザの掃除で丸ごと消えた時は、手もとがただ一つの記録になる。
      if (raw === opened.raw || (raw === null && !keys(grab(names)).length)) return 'ok';
      stale = true;
      return 'conflict';
    } catch { return 'failed'; }
  };
  store.save = () => {
    let result;
    try {
      H.world?.stow?.();
      const raw = JSON.stringify(H.S), n = H.S.ch;
      result = store.check();
      if (result === 'ok' && n > 1 && H.flow && decode(raw).kind !== 'ok') result = 'failed';
      if (result === 'ok') {
        if (n !== opened.n) throw Error('章の不一致');
        const rows = get('last') === null ? { ...base } : {};
        rows[slot(n)] = raw;
        if (H.flow) rows.col = JSON.stringify(H.flow.collect(get('col') ?? base.col, H.S));
        delete rows.last;
        if (!write([...Object.entries(rows), ['last', String(n)]])) throw Error('記録をのこせません');
        opened = { n, raw, kind:'ok' };
      }
    } catch { result = 'failed'; }
    store.notify?.(result);
    return result;
  };

  // ファイルに入れる記録。手もとの章は、保存できていなくても書き出せる。読めない章は控えで補う。
  store.exportRows = playing => {
    let rows = view().rows;
    if (playing) {
      if (store.check() !== 'ok' || !keys(rows).length) rows = base;
      H.world.stow();
      rows = { ...rows, [slot(H.S.ch)]:JSON.stringify(H.S), last:String(H.S.ch) };
    }
    const r = look({ kind:'ok', rows }), out = {};
    if (!r.now) throw Error('記録なし');
    for (const q of r.list) if (q.state || q.saved) out[slot(q.n)] = q.state ? q.raw : q.saved.raw;
    if (H.flow) out.col = JSON.stringify(H.flow.collect(rows.col, ...r.list.map(q => q.state || q.saved?.state)));
    out.last = String(r.now.n);
    return out;
  };
})(window.HV);
