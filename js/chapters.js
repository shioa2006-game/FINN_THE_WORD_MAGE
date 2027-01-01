/* 進行を実行する関数は共通のまま、参照する表だけを切り替える。 */
(function (H) {
  'use strict';
  const first = { id: 1, title: '塔は六つ、影は七つ' }, ready = new Map([[1, first]]), loading = new Map();
  let current = first;
  // 第一章は既存の登録をそのまま使う。story 本体、魔法辞書、自動検証での単独起動を保つ。
  function tables(owner, keys) {
    for (const key of keys) {
      first[key] = owner[key];
      Object.defineProperty(owner, key, { get: () => current[key], enumerable: true });
    }
  }
  tables(H, ['PH', 'places', 'scenes', 'sides', 'access']);
  tables(H.story, ['steps', 'talks', 'fightCfg']);

  function check(d) {
    const ids = xs => Array.isArray(xs) && xs.length && xs.every(x => typeof x === 'string' && x) && new Set(xs).size === xs.length;
    const coords = (xs,n) => Array.isArray(xs) && xs.length === n && xs.every(Number.isFinite);
    if (!ids(d.PH) || !ids(d.steps?.map(s => s.id)) || !d.places || !Object.keys(d.places).length ||
        !d.steps.every(s => d.PH.includes(s.ph) && (!s.at || Object.hasOwn(d.places, s.at))) ||
        !Object.entries(d.places).every(([k,p]) => k !== 'title' && typeof d.scenes[k]?.name === 'string' &&
          coords(p.map,2) && coords(p.landmark,4) && typeof p.open === 'function' && typeof p.ents === 'function') ||
        !d.talks?.TALK || !d.talks?.PALTALK || typeof d.fightCfg !== 'function' ||
        !Object.keys(first.access).every(k => typeof d.access?.[k] === 'function') ||
        !['acts','act','after','marks','dress','talk','list','badge','keep','nameOf','nextFor'].every(k => typeof d.sides?.[k] === 'function'))
      throw Error('章の登録が不完全です');
  }

  // 後から読む章は、本編が指定した順に各スクリプトの表を一時領域に集める。
  // 各ファイルは同期的に一度だけ provide を呼ぶ。別の章や遅れて届いたスクリプトの登録を混ぜない。
  const requests = new WeakMap();
  function provide(id, part) {
    const q = requests.get(document.currentScript);
    if (!q) return;
    if (q.id !== id || q.part || !part || !Object.keys(part).length) q.bad = true;
    else q.part = part;
  }
  function read(id, url) {
    return new Promise((resolve, reject) => {
      const tag = document.createElement('script'), q = { id };
      requests.set(tag, q);
      const done = ok => {
        clearTimeout(timer); requests.delete(tag); tag.remove();
        if (ok && q.part && !q.bad) resolve(q.part);
        else reject(Error('章を読み込めませんでした ' + url));
      };
      const timer = setTimeout(() => done(false), 15000);
      tag.onload = () => done(true);
      tag.onerror = () => done(false);
      tag.src = url;
      document.head.appendChild(tag);
    });
  }
  async function load(id, files) {
    if (ready.has(id)) return ready.get(id);
    if (loading.has(id)) return loading.get(id);
    if (!Number.isInteger(id) || id < 2 || !Array.isArray(files) || !files.length) throw Error('章の指定がありません');
    const base = new URL('.', document.baseURI).href;
    if (files.some(path => typeof path !== 'string' || !new URL(path, document.baseURI).href.startsWith(base)))
      throw Error('章のファイルは本編からの相対パスで指定してください');
    const work = (async () => {
      const d = { id };
      for (const url of files) {
        const part = await read(id, url);
        for (const [k,v] of Object.entries(part)) {
          if (k === 'id' || !Object.hasOwn(first, k) || Object.hasOwn(d, k)) throw Error('章の表が不正または重複しています ' + k);
          d[k] = v;
        }
      }
      return register(id, d);
    })();
    loading.set(id, work);
    try { return await work; } finally { loading.delete(id); }
  }

  // 本編から同期で読んだ章も、分割して読んだ章と同じ検査を通す。
  function register(id, tables) {
    if (!Number.isInteger(id) || id < 2 || ready.has(id)) throw Error('章番号が不正または重複しています');
    const d = { ...tables, id, scenes: { ...tables.scenes, title:first.scenes.title } };
    check(d);
    ready.set(id, d);
    return d;
  }

  // 旧舞台を退避・切離し後、状態と舞台を載せる直前に同期的に呼ぶ。
  function select(state) {
    const next = ready.get(state.ch ?? 1);
    if (!next || !next.steps.some(s => s.id === state.step) || !next.PH.includes(state.phase) ||
        !Object.hasOwn(next.places, state.place)) throw Error('未対応の章・進行・場所です');
    if (next === current) return;
    H.plates.clear(); H.objects.clear(); H.mapArt.clear();
    current = next;
  }
  // 章の呼び名。題は、登録できた章だけが持つ。
  const name = id => '第' + '零一二三四五六七'[id] + '章';
  H.chapters = { get current() { return current; }, get: id => ready.get(id), name, load, provide, register, select };
})(window.HV);
