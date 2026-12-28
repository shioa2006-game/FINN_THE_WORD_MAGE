/* 描画の計測（Phase 3.0-F）。3.0-D・3.0-E と同じ数え方。今回の変更が影響する所に絞って、直す前と同じ条件で測る。
   どちらもこのブラウザーでの値で、ほかの環境の性能は表さない。 */
((A, H) => {
  'use strict';
  const W = A.stage, V = A.view, { floor, max, min, ceil, sqrt } = Math, B = A.bench = {};
  B.TASKS = { town: 'ソルベリの町（昼）', night: 'ソルベリの町（夜・灯りあり）', ware: '全種類を並べる（通常）', ice: '全部を凍らせる', change: '状態を0.5秒ごとに変える', rocks: '岩の個体差を増やす', small: '小さく大量に並べる', zoom: '町を3倍に拡大' };
  B.SIZES = ['1280×720', '1920×1080', '2560×1440']; const SCENE = { town: 'day', night: 'night', zoom: 'day' };
  B.items = (s, base = 0) => {
    if (SCENE[s.task]) return V.sceneItems(V.base({ tab: 'light', place: 'town', ver: s.ver, lit: s.task === 'night' ? 'lamp' : 'none', still: false })).map(it => it.kind ? { ...it, seed: it.seed + base } : it);
    const n = s.n, cols = ceil(sqrt(n * 1.7)), rows = ceil(n / cols), ks = s.task === 'rocks' ? ['rock'] : V.KINDS.filter(k => s.task !== 'ice' || W.STATES[k].ice); return Array.from({ length: n }, (_, i) => { const kind = ks[i % ks.length], k = W.rateOf(kind, s.ver) * (s.task === 'small' ? .45 : 1); return { kind, state: s.task === 'ice' ? 'ice' : 'normal', x: 1600 * (i % cols + .5) / cols, y: 230 + 640 * (floor(i / cols) + .6) / rows, seed: base + 1 + (s.task === 'rocks' ? i : floor(i / ks.length)), ver: s.ver, k, flat: true }; });
  };
  B.paint = (c, s, t, items = B.items(s)) => {
    const [w] = s.res.split('×').map(Number), k = w / 1600, q = max(1, ceil(k * 2) / 2); c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high'; A.bank.tick(); if (s.task === 'zoom') { c.scale(3, 3); c.translate(-560, -330); }
    if (SCENE[s.task]) return W.scene(c, { id: 'town', time: SCENE[s.task], items, t, lod: s.lod, cache: s.cache, q, fresh: true, front: s.ver === 'prev' ? 'after' : 'lit' });
    if (s.task === 'change') { const n = floor(t * 2); items.forEach((it, i) => { const st = Object.keys(W.STATES[it.kind]); it.state = st[(n + i) % st.length]; }); }
    c.fillStyle = '#dfe3cd'; c.fillRect(0, 0, 1600, 900); items.forEach(it => W.shadow(c, it, t)); items.forEach(it => W.draw(c, it, t, { lod: s.lod, cache: s.cache }));
  };
  const stat = a => { const q = a.slice().sort((x, y) => x - y), at = p => q[min(q.length - 1, floor(p * q.length))]; return { mean: a.reduce((x, y) => x + y, 0) / a.length, mid: at(.5), p95: at(.95), max: q[q.length - 1] }; }; B.stat = stat; let run = 0;
  // 先頭の warm 枚は統計へ入れない。並べる計測では番号を毎回変え、初回を本当の初回にする
  B.measure = async (canvas, s, frames = 180, warm = 12) => {
    const [w, h] = s.res.split('×').map(Number); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } const c = canvas.getContext('2d'), base = SCENE[s.task] ? 0 : ++run * 1000; W.look.ratio = 1; W.look.small = 'auto'; A.bank.clear(); W.clearCast(); if (SCENE[s.task]) W.scene(c, { id: 'town', time: 'day', items: [], t: 0, q: max(1, ceil(w / 1600 * 2) / 2), fresh: true }); // 背景を描く時間は初回に含めない
    A.bank.clear(); const items = B.items(s, base); await new Promise(requestAnimationFrame); const f0 = performance.now(); B.paint(c, s, 0, items); const first = performance.now() - f0, js = [], gap = []; let last = 0;
    for (let i = 0; i < frames + warm; i++) { const now = await new Promise(requestAnimationFrame), a = performance.now(); B.paint(c, s, i / 60, items); const d = performance.now() - a; if (i >= warm) { js.push(d); if (last) gap.push(now - last); } last = now; }
    const J = stat(js), G = stat(gap), m = A.bank.meter; return { task: s.task, n: items.length, res: s.res, ver: s.ver, lod: s.lod, cache: s.cache, first, js: J, gap: G, fps: 1000 / G.mean, images: A.bank.size, mib: A.bank.bytes / 1048576, pads: A.studio.bytes / 1048576, hits: m.hits, misses: m.misses, direct: m.direct, evicted: m.evicted, frames: js.length };
  };
  /* 1点の生成時間。形の計算と、画素に描き終わるまでを分ける。ver:'prev' は直す前の素材 */
  B.make = (kind, { q = 2, lod = 2, n = 5, st = 'normal', ver = 'f', form } = {}) => { const T = A.kinds[(ver === 'prev' ? 'prev:' : '') + kind], f = W.flags(kind, st), r = ver === 'prev' ? W.asPrev(() => A.resolve(kind, f.s, f)) : A.resolve(kind, f.s, f), draw = [], px = []; for (let i = 0; i < n; i++) { const seed = 5000 + ++run, G = T.shape(seed, {}), b = T.box(G), cv = document.createElement('canvas'); cv.width = ceil((b.x1 - b.x0 + 12) * q); cv.height = ceil((b.y1 - b.y0 + 12) * q); px.push(cv.width * cv.height); const c = cv.getContext('2d', { willReadFrequently: false }); c.scale(q, q); c.translate(6 - b.x0, 6 - b.y0); const t = performance.now(); T.draw(c, G, { state: r.state, lod, up: r.up, role: 'target', form }); c.getImageData(0, 0, 1, 1); draw.push(performance.now() - t); cv.width = 0; } return { kind, st, ver, lod, draw: stat(draw).mid, worst: stat(draw).max, kib: stat(px).mid * 4 / 1024 }; };
  // 選ぶための形を作る時間と、1回の判定の時間
  B.reach = (n = 400) => { A.reach.clear(); const make = V.KINDS.map(k => { const t = performance.now(); A.reach(k, 1, { state: 'normal' }); return performance.now() - t; }), T = V.trial({ trial: 'ladder' }), shapes = T.items.map(it => W.reachOf(it)), t = performance.now(); for (let i = 0; i < n; i++) A.reach.pick(shapes, 800 + (i * 37) % 400, 300 + (i * 53) % 400); return { make: stat(make), pick: (performance.now() - t) / n, bytes: A.reach.bytes() / A.reach.size }; };
  B.report = r => `${B.TASKS[r.task]}　${r.n}点　${r.res}\n${W.VERS[r.ver]}　${V.LODS[r.lod]}　保存${r.cache ? 'あり' : 'なし'}\n平均 ${r.fps.toFixed(1)} fps\nフレーム間隔　中央値 ${r.gap.mid.toFixed(2)} ms\n　遅い側(95%) ${r.gap.p95.toFixed(2)} ms\nJS描画　中央値 ${r.js.mid.toFixed(2)} ms\n　遅い側(95%) ${r.js.p95.toFixed(2)} ms\n初回の描画 ${r.first.toFixed(1)} ms\n素材の画像 ${r.images}枚　${r.mib.toFixed(1)} MiB\n下描きの紙 ${r.pads.toFixed(1)} MiB\n使い回し ${r.hits}回　生成 ${r.misses}回　直接 ${r.direct}回\n${r.frames}フレーム`;
  void H;
})(ObjectArt, HV);
