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
        const old = decode(slot === 'now' ? legacy : null);
        // 旧ページの保存先は第一章だけ。冬の記録を秋のものとして移さない。
        if (old.state && old.state.ch !== 1) return { kind:'future', raw:legacy, face, slot };
        return { ...old, face, slot };
      }
      const r = decode(get(key(face,slot)));
      if (slot === 'now' && r.kind === 'empty') r.kind = 'broken';
      if (slot === 'now' && oldWinter(r.raw)) return {kind:'empty',raw:r.raw,face,slot};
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
  // 表紙を出す前、両面（まえの冒険、控えも含む）の章番号だけを読む。
  // 必要な静的スクリプトが欠けた時は、指定の修復や旧鍵からの取込よりも先に止める。
  function unavailable() {
    try {
      for (const face of ['a','b']) {
        for (const [slot,raw] of Object.entries(snapshot(face))) {
          if (slot === 'col') continue;
          let h;
          try { h = JSON.parse(raw); } catch { continue; }
          if (h?.v === 1 && h.ch === 2 && H.chapters?.register && !H.flow?.ready()) return true;
        }
      }
    } catch { /* 読取拒否は read で扱う */ }
    return false;
  }
  // v0.5系の冬だけを除外。各面の秋そのものを now に戻し、旧冬から
  // 秋のクリアを推定しない。旧鍵や設定、無関係な面、未来版には書かない。
  function oldWinter(raw) {
      if(!H.flow?.ready()) return false;
      if (!raw) return false;
      let s;
      try { s = JSON.parse(raw); } catch { return false; }
      return s?.v===1 && s.ch===2 && dict(s.f) && !Object.hasOwn(s.f,'winter')
        && Array.isArray(s.slots) && dict(s.mods) && dict(s.charms);
  }
  store.oldWinter = oldWinter;
  function retireWinter() {
    if (H.noSave || !H.flow?.ready()) return;
    for (const face of ['a','b']) {
      const rows=snapshot(face), changes=[];
      const obsolete=oldWinter(rows.now);
      if (!obsolete && !oldWinter(rows.bak) && !oldWinter(rows.ch2)) continue;
      if (obsolete) {
        const autumn=[rows.ch1,rows.bak].find(raw=>raw&&decode(raw).state?.ch===1);
        if (autumn) changes.push([key(face,'now'),autumn]);
        // 秋のないときは旧本文を読込対象から外すだけ。別面や旧鍵に切り替えない。
      }
      for (const k of ['bak','ch2']) if(oldWinter(rows[k]))changes.push([key(face,k),null]);
      if (rows.col && (obsolete || decode(rows.now??null).state?.ch===1)) {
        let col;
        try { col=JSON.parse(rows.col); } catch { col=null; }
        if(dict(col)){
          for(const group of Object.values(col))if(dict(group))
            for(const k of Object.keys(group))if(group[k]===2)delete group[k];
          if(dict(col.charms)&&!Object.keys(col.charms).length)delete col.charms;
          changes.push([key(face,'col'),JSON.stringify(col)]);
        }
      }
      if(JSON.stringify(snapshot(face))===JSON.stringify(rows))write(changes);
    }
  }
  store.title = () => {
    if (unavailable()) return {kind:'unavailable'};
    try { retireWinter(); } catch { /* 読取拒否は read で扱う */ }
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
    if (unavailable() || r.kind === 'unavailable') return null;
    if (r.invalid && (restart || !['a','b'].includes(chosen))) return null;
    if (r.kind === 'blocked' || r.kind === 'future' || (!r.face && r.state)) return null;
    const village = restart && r.state?.ch === 1 && r.state.phase === 'village';
    const target = r.invalid ? chosen : !r.face ? 'a' : village || r.kind === 'empty' ? r.face : other(r.face);
    try {
      const before = r.invalid ? r.faces[target] : snapshot(target);
      if (Object.entries(before).some(([k,v])=>k !== 'col' && decode(v).kind === 'future')) return null;
      return { r, target, before, village, previous: !village && r.kind !== 'empty' && Object.keys(before).length ? decode(before.now ?? null) : null };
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

  // 先に秋の写しを照合。冬の now を書き終えるまで写しは下書き。
  store.archive = r => {
    const n = r.state?.ch;
    if (!r.face || r.slot !== 'now' || !(n >= 1 && n <= 6) || !store.same(r,read())) return false;
    if (H.noSave || ['future','unavailable'].includes(read('ch'+n).kind)) return false;
    return write([[key(r.face,'ch'+n),r.raw]]);
  };
  store.past = n => {
    const now = read(), s = now.state || read('bak').state;
    if (!Number.isInteger(n) || n < 1 || !(n < s?.ch)) return null;
    const r = read('ch'+n);
    return r.face === now.face && r.state?.ch === n && (n !== 1 || r.state.step === 'zz') ? r : null;
  };
  let opened = {face:null, slot:'now', raw:null}, stale = false, lastRows;
  store.open = r => {
    opened = r; stale = false; lastRows = null;
    // 途中で読取り自体が拒否されても、もう一方の章を含む控えを作る。
    if (r.face && (r.slot === 'ch1' || r.state?.ch === 2)) {
      try { lastRows = snapshot(r.face); } catch { /* 遊んでいる章の原文は手元にある */ }
    }
  };
  store.inPast = () => opened.slot === 'ch1';
  store.advance = (r, winter) => {
    if (H.noSave || r.slot !== 'now' || r.state?.ch !== 1 || r.state.step !== 'zz' ||
        !r.face || !store.same(r,read()) || store.check() !== 'ok' || store.inPast() ||
        ['future','unavailable'].includes(read('bak').kind)) return null;
    const raw = JSON.stringify(winter);
    if (decode(raw).state?.ch !== 2 || !store.archive(r)) return null;
    const col = H.flow.collect(null,r.state,winter);
    if (!store.same(r,read()) || read('ch1').raw !== r.raw ||
        !write([[key(r.face,'now'),raw],[key(r.face,'bak'),raw],[key(r.face,'col'),JSON.stringify(col)]])) return null;
    const result = {face:r.face,slot:'now',raw,state:winter,kind:'ok'};
    // 演出中の visibilitychange が、移行前の状態を書き戻すのを防ぐ。
    stale = true;
    return result;
  };
  function gather(face, now, past) {
    const raw = get(key(face,'col'));
    return H.flow.collect(raw,past,now);
  }
  store.collection = (r = read(), repair = false) => {
    const latest = r.state || read('bak').state;
    if (latest?.ch !== 2) return H.flow.collect(null,latest);
    const past = store.past(1)?.state;
    try {
      const col = gather(r.face,latest,past);
      if (repair && !H.noSave && r.state && store.same(r,read())) write([[key(r.face,'col'),JSON.stringify(col)]]);
      return col;
    } catch { return H.flow.collect(null,past,latest); }
  };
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
      if (result === 'ok' && H.S.ch === 2 && H.flow && decode(raw).kind !== 'ok') result = 'failed';
      if (result === 'ok') {
        const face = opened.face || 'a', slot = opened.slot || 'now';
        if (slot !== 'now' && slot !== 'ch'+H.S.ch) throw Error('章の不一致');
        if (get(SET) === null) {
          if (!write([[key(face,slot), raw], [SET,face]])) throw Error('面を作れません');
        } else if (H.flow && (H.S.ch === 2 || slot === 'ch1')) {
          // 別画面の秋と冬のどちらの印も拾う。各章の財布や達成判定には使わない。
          const now = slot === 'now' ? H.S : read().state;
          const past = slot === 'ch1' ? H.S : read('ch1').state;
          if (slot === 'ch1' && now && now.ch !== 2) throw Error('過去の章ではありません');
          const col = gather(face,now,past);
          if (!write([[key(face,slot),raw],[key(face,'col'),JSON.stringify(col)]])) throw Error('記録をのこせません');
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
      if (lastRows) rows = { ...lastRows };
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
    if (n === 2 && H.flow) rows.col = JSON.stringify(H.flow.collect(rows.col,decode(rows.ch1 ?? null).state,decode(rows.now).state));
    return rows;
  };
  store.decode = decode;
})(window.HV);
