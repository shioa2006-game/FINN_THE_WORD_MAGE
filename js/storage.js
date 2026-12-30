/* 記録を選ぶ、読む、書く。設定以外で localStorage に触るのはここだけ。 */
(function (H) {
  'use strict';
  const store = H.store = {};
  const prefix = 'opw.beyond9.finn.', SET = prefix + 'set';
  const slots = ['now','ch1','ch2','ch3','ch4','ch5','ch6','col','bak'];
  const key = (face, slot) => prefix + face + '.' + slot;
  const other = face => face === 'a' ? 'b' : 'a';
  const get = k => localStorage.getItem(k);
  const put = (k, v) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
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
    return { kind: 'ok', state, raw };
  }
  function snapshot(face) {
    const rows = {};
    for (const slot of slots) {
      const raw = get(key(face, slot));
      if (raw !== null) rows[slot] = raw;
    }
    return rows;
  }
  // 変更分だけを検査して書く。例外時は書けた分を逆順に戻す。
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
        try { put(k, old); } catch { /* 保存そのものが拒否された場合も元の面を優先 */ }
      }
      return false;
    }
  }
  // 読むだけでは、遊んでいる画面の照合元を進めない。旧版の鍵は常に読取専用。
  function read(slot = 'now') {
    try {
      const face = get(SET);
      if (face !== 'a' && face !== 'b') {
        // 指定がない間は、復旧操作の直前まで両面・旧記録を照合する。
        const faces = { a:snapshot('a'), b:snapshot('b') }, legacy = get(H.SAVE_KEY);
        if (face !== null || Object.keys(faces.a).length || Object.keys(faces.b).length)
          return { kind:'broken', invalid:true, marker:face, faces, legacy };
        return { ...decode(slot === 'now' ? legacy : null), face, slot };
      }
      const r = decode(get(key(face,slot)));
      if (slot === 'now' && r.kind === 'empty') r.kind = 'broken';
      return { ...r, face, slot };
    } catch { return { kind: 'blocked' }; }
  }
  store.read = read;
  store.same = (a, b) => a.invalid || b.invalid ? JSON.stringify(a) === JSON.stringify(b) :
    a.face === b.face && a.slot === b.slot && a.raw === b.raw && a.kind === b.kind;
  // 記録本文は書かない。両面とも空の場合だけ、確認後に壊れた指定を外せる。
  store.relink = (r, face) => {
    if (H.noSave || !r.invalid || !store.same(r, read())) return false;
    if (face === null) {
      if (Object.values(r.faces).some(rows => Object.keys(rows).length)) return false;
    } else {
      if (face !== 'a' && face !== 'b') return false;
      const rows = r.faces[face], now = decode(rows.now ?? null);
      if (now.kind === 'future' || !(now.state || decode(rows.bak ?? null).state)) return false;
    }
    return write([[SET,face]]);
  };
  store.title = () => {
    const r = read();
    if (r.invalid) {
      // 別面に控えや過去章だけ残っている時も、どちらかを勝手に選ばない。
      for (const face of ['a','b']) {
        if (!Object.keys(r.faces[other(face)]).length && decode(r.faces[face].now ?? null).state &&
            store.relink(r,face)) return read();
      }
    }
    if (r.kind === 'ok' && !r.face && !H.noSave) {
      const raw = JSON.stringify({...JSON.parse(r.raw), ch:1});
      if (write([[key('a','now'), raw], [SET,'a']])) return read();
      r.pending = true;
    }
    return r;
  };
  store.continue = r => {
    const bak = read('bak');
    if (r.face && r.kind === 'ok' && bak.face === r.face && bak.kind !== 'future' && store.same(r, read()))
      write([[key(r.face,'bak'), r.raw]]);
  };
  store.recover = r => {
    const b = read('bak');
    if (!r.face || r.kind !== 'broken' || b.kind !== 'ok' || !store.same(r, read())) return false;
    return write([[key(r.face,'now'), b.raw], [key(r.face,'bak'), r.raw]]);
  };

  // 「前の冒険」を消す確認中に、別タブでどちらの面が変わっても中止する。
  store.plan = (r, restart = false, chosen) => {
    if (r.invalid && (restart || !['a','b'].includes(chosen))) return null;
    if (r.kind === 'blocked' || r.kind === 'future' || (!r.face && r.state)) return null;
    const village = restart && r.state?.ch === 1 && r.state.phase === 'village';
    const target = r.invalid ? chosen : !r.face ? 'a' : village ? r.face : other(r.face);
    try {
      const before = r.invalid ? r.faces[target] : snapshot(target);
      if (Object.entries(before).some(([k,v])=>k !== 'col' && decode(v).kind === 'future')) return null;
      return { r, target, before, village, previous: !village && Object.keys(before).length ? decode(before.now ?? null) : null };
    } catch { return null; }
  };
  store.replace = (plan, rows) => {
    if (!plan || decode(rows.now).kind !== 'ok') return false;
    const { r, target, before } = plan;
    try {
      if (!store.same(r, read()) || JSON.stringify(snapshot(target)) !== JSON.stringify(before)) return false;
      const changed = slots.map(k => [key(target,k), rows[k] ?? null]);
      // ごみを残さず、不足しやすい容量を先に空ける。面の指定は最後の一手。
      return write([...changed.filter(x => x[1] === null), ...changed.filter(x => x[1] !== null), [SET,target]]);
    } catch { return false; }
  };
  store.previous = () => {
    const r = read();
    if (!r.face) return null;
    try {
      const face = other(r.face), b = decode(get(key(face,'now')));
      if (b.state) return { ...b, face };
      const backup = decode(get(key(face,'bak')));
      return b.kind !== 'future' && backup.state ?
        { ...b, face, state:backup.state, saved:backup.raw } : null;
    } catch { return null; }
  };
  store.swap = (r, prev) => {
    const p = store.previous();
    return !!(p && prev && p.raw === prev.raw && p.saved === prev.saved && p.face === prev.face && store.same(r,read()) && write([[SET,p.face]]));
  };

  // 章の写しと現在地を別の鍵で扱う。次章へ進む操作自体はまだ用意しない。
  store.archive = r => {
    const n = r.state?.ch;
    if (!r.face || r.slot !== 'now' || !(n >= 1 && n <= 6) || !store.same(r,read())) return false;
    return write([[key(r.face,'ch'+n),r.raw]]);
  };
  store.past = n => {
    const now = read(), s = now.state || read('bak').state;
    if (!Number.isInteger(n) || n < 1 || !(n < s?.ch)) return null;
    const r = read('ch'+n);
    return r.face === now.face && r.state?.ch === n ? r : null;
  };
  let opened = {face:null, slot:'now', raw:null}, stale = false;
  store.open = r => { opened = r; stale = false; };
  store.current = () => read(opened.slot);
  store.check = () => {
    if (stale) return 'conflict';
    if (opened.invalid || ['broken','future'].includes(opened.kind)) return 'failed';
    try {
      const face = get(SET), slot = opened.slot || 'now';
      if (face === null && slot === 'now') {
        const source = read();
        if (source.kind === 'blocked') return 'failed';
        if (source.kind === 'empty' || (!opened.face && !source.invalid && source.raw === opened.raw)) return 'ok';
      } else if (face && face === opened.face && get(key(face,slot)) === opened.raw) return 'ok';
      stale = true;
      return 'conflict';
    } catch { return 'failed'; }
  };
  store.save = () => {
    let result;
    try {
      H.world?.stow?.();
      const raw = JSON.stringify(H.S);
      result = store.check();
      if (result === 'ok') {
        const face = opened.face || 'a', slot = opened.slot || 'now';
        if (slot !== 'now' && slot !== 'ch'+H.S.ch) throw Error('章の不一致');
        if (get(SET) === null) {
          if (!write([[key(face,slot), raw], [SET,face]])) throw Error('面を作れません');
        } else put(key(face,slot), raw);
        opened = {face,slot,raw,kind:'ok'};
      }
    } catch { result = 'failed'; }
    store.notify?.(result);
    return result;
  };

  // 控えは文字列のままで運ぶ。手もとの記録は、保存不能でも書き出せる。
  store.exportRows = playing => {
    let rows = {};
    if (playing) {
      if (opened.face && store.check() === 'ok') rows = snapshot(opened.face);
      H.world.stow();
      rows[opened.slot || 'now'] = JSON.stringify(H.S);
    } else {
      const r = read();
      if (!r.state) throw Error('記録なし');
      rows = r.face ? snapshot(r.face) : {now:r.raw};
    }
    delete rows.bak;
    const n = decode(rows.now).state?.ch;
    for (const slot of slots) if (slot.startsWith('ch') && +slot.slice(2) >= n) delete rows[slot];
    return rows;
  };
  store.decode = decode;
})(window.HV);
