/* 素材の呼び出し口（Phase 3.0-D）。art/ のほかのファイルを全部読んだあと、最後に読み込む。
   ・paint / size / bounds / resolve の名前と引数は 3.0-B と同じ
   ・resolve … 新しい10種の対応表を足し、共通の石化が消える不具合を直した
   ・paint   … 決定済みの B′（場面単位の保存。使っている画像は捨てず、入りきらない分だけ直接描く）
   ・live / glow / lights … 毎フレーム描く小さな動き、まわりへの光、照明の計算に渡す光源 */
(A => {
  'use strict';
  const K = A.kinds, { max, min, ceil, hypot, sqrt } = Math, before = A.resolve;

  /* 人の手で作られた物の状態。上から順に調べ、当たった「姿」を1つ選ぶ。
     [姿, 条件, 素材が引き受ける旗]。引き受けた旗は rest から消えるので、共通演出と二重にならない */
  const SKINS = [
    ['pale', (s, e) => e.pale, []],
    ['stone', s => s.stone, ['stone']],
    ['burnt', s => s.burnt, ['burnt']],
    ['ice', s => s.ice, ['ice', 'wet']],
    ['warm', s => s.fire, []], // 炎そのものは共通演出が描く。素材は照り返しだけ
    ['wet', s => s.wet, []]
  ];
  // 種類ごとの差し替え。tera は生まれつきの石なので石化として扱わない
  const OWN = {
    well: { skins: [['pale', (s, e) => e.pale, []], ['burnt', s => s.burnt, ['burnt']], ['ice', s => s.ice, ['ice', 'wet']], ['empty', s => !s.wet, []], ['normal', s => s.wet, ['wet']]], drop: ['stone'] },
    pole: { skins: SKINS.filter(r => r[0] !== 'warm'), add: [['lit', s => s.fire, ['fire']], ['shine', s => s.light && !s.fire, ['light']]] },
    pot: { skins: [['pale', (s, e) => e.pale, []], ['stone', s => s.stone, ['stone', 'flower']], ['burnt', s => s.burnt || s.fire > 1, ['burnt']], ['ice', s => s.ice, ['ice', 'wet']], ['bloom', s => s.flower, ['flower']], ['warm', s => s.fire, []], ['wet', s => s.wet, []]] },
    signpost: { skins: [['blank', (s, e) => e.pale, []], ...SKINS.slice(1)] }
  };
  OWN.lamp = OWN.pole;
  /* extra.pale … 字を失った（e.lost に中身がある）とき true。
     戻り値 {state, up, rest, veil}
       rest … 共通の魔法演出（炎・浮く輪・しずく・光の星など）に渡す旗
       veil … 本編 tintOf の色の重ね塗りに渡す旗。姿を素材が描き切った旗は入らない */
  A.resolve = (kind, s = {}, extra = {}) => {
    const T = K[kind]; if (!T || !T.crafted) { const r = before(kind, s); if (T && !['rock', 'stone'].includes(T.id) && s.stone && r.state !== 'stone') r.rest.stone = s.stone; return { ...r, veil: r.rest }; }
    const own = OWN[kind] || {}, rest = { ...s }, veil = { ...s }, state = [], hit = (own.skins || SKINS).find(r => r[1](s, extra));
    if (hit) { if (hit[0] !== 'normal') state.push(hit[0]); hit[2].forEach(k => { delete rest[k]; }); delete veil[hit[0]]; hit[2].forEach(k => { delete veil[k]; }); }
    (own.add || []).forEach(r => { if (r[1](s, extra)) { state.push(r[0]); r[2].forEach(k => { delete rest[k]; delete veil[k]; }); } });
    if (s.hurt && T.hurt !== false) { state.push('hurt'); delete rest.hurt; delete veil.hurt; }
    (own.drop || []).forEach(k => { delete rest[k]; delete veil[k]; });
    return { state: state.join('+') || 'normal', up: !!s.up, rest, veil };
  };

  // ---- B′：場面単位の保存 ----
  const LIMIT = { pixels: 12e6, single: 2.6e6 }, store = new Map(), PAD = 6;
  const zero = () => ({ hits: 0, misses: 0, direct: 0, evicted: 0, ms: 0 });
  const bank = { limit: LIMIT, meter: zero(), pixels: 0, frame: 0, scene: '', get size() { return store.size; }, get bytes() { return bank.pixels * 4; }, keys: () => [...store.keys()] };
  const drop = k => { const p = store.get(k); if (!p) return; bank.pixels -= p.w * p.h; p.cv.width = p.cv.height = 0; store.delete(k); };
  bank.clear = () => { [...store.keys()].forEach(drop); bank.meter = zero(); };
  bank.tick = () => { bank.frame++; }; // 1フレームに1回呼ぶ。直前のフレームで使った画像を守るために要る
  bank.enter = scene => { if (bank.scene === scene) return; bank.scene = scene; for (const [k, p] of store) { if (bank.pixels <= LIMIT.pixels / 2) break; if (p.scene !== scene) { drop(k); bank.meter.evicted++; } } };
  // 空きを作る。いま画面で使っている画像は対象にしない
  const room = need => {
    if (need > LIMIT.pixels) return false;
    for (const [k, p] of store) { if (bank.pixels + need <= LIMIT.pixels) return true; if (p.used < bank.frame - 1) { drop(k); bank.meter.evicted++; } }
    return bank.pixels + need <= LIMIT.pixels;
  };
  const kindOf = (kind, o) => (o.was ? A.old : K)[kind];
  const keyOf = (kind, seed, o) => [o.was || '', kind, seed, o.form || '', o.state || 'normal', o.role || '', o.lod ?? 2, o.up ? 1 : 0, (o.mag || 1).toFixed(2), o.season || '', o.haze || '', o.fade ?? '', (o.far || 0).toFixed(2), o.shadow === false ? 0 : 1, o.grass === false ? 0 : 1].join('|');
  function kept(T, kind, seed, o, real) {
    const G = T.shape(seed, o), b = T.box(G), w0 = b.x1 - b.x0 + PAD * 2, h0 = b.y1 - b.y0 + PAD * 2; let q = max(.25, ceil(real * 4 - .02) / 4);
    if (w0 * h0 * q * q > LIMIT.single) q = sqrt(LIMIT.single / (w0 * h0));
    const key = keyOf(kind, seed, o) + '|' + q.toFixed(3), old = store.get(key); if (old) { bank.meter.hits++; old.used = bank.frame; store.delete(key); store.set(key, old); return old; }
    const w = ceil(w0 * q), h = ceil(h0 * q); if (!room(w * h)) { bank.meter.direct++; return null; }
    const t0 = performance.now(), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.setTransform(q, 0, 0, q, (PAD - b.x0) * q, (PAD - b.y0) * q); T.draw(g, G, o);
    const p = { cv, q, w, h, x: b.x0 - PAD, y: b.y0 - PAD, used: bank.frame, scene: bank.scene }; store.set(key, p); bank.pixels += w * h; bank.meter.misses++; bank.meter.ms += performance.now() - t0; return p;
  }
  A.paint = (c, kind, seed, o = {}) => {
    const T = kindOf(kind, o), G = T.shape(seed, o);
    if (o.cache === false || o.grow < 1) { T.draw(c, G, o); return G; } // 咲いていく途中は毎回形が変わるので保存しない
    const m = c.getTransform(), p = kept(T, kind, seed, o, hypot(m.a, m.b) || 1);
    if (p) c.drawImage(p.cv, p.x, p.y, p.w / p.q, p.h / p.q); else T.draw(c, G, o);
    return G;
  };
  A.bank = bank;
  A.size = kind => K[kind].size;
  A.bounds = (kind, seed, o = {}) => { const T = kindOf(kind, o), b = T.box(T.shape(seed, o)); return { x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 }; };

  // ---- 毎フレーム描く部分 ---- どれも素材の座標。paint と同じ変換の中で、paint のあとに呼ぶ
  // 硝子の中の炎、水面の光など。まわりは照らさない
  A.live = (c, kind, seed, o = {}) => { const T = K[kind]; if (T.live) T.live(c, T.shape(seed, o), o); };
  // 照明の計算に渡す光源の一覧 [{x, y, r, col, al, pool}]。pool があれば足もとの地面にも光が落ちる
  A.lights = (kind, seed, o = {}) => { const T = K[kind]; return T.lights ? T.lights(T.shape(seed, o), o) : []; };
  // まわりへにじむ光（加算）。背景側の照明ができるまでの仮の表示にも使える
  A.glow = (c, kind, seed, o = {}) => A.lights(kind, seed, o).forEach(l => { A.P.glow(c, l.x, l.y, l.r, l.col, l.al); if (l.pool) { c.save(); c.translate(l.x, 2); c.scale(1, .26); A.P.glow(c, 0, 0, l.pool, l.col, l.al * .8); c.restore(); } });
  A.release = '3.0-D';
})(ObjectArt);
