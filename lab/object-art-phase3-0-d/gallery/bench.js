/* I 描画の計測。決めた数の物を毎フレーム描き、描画命令にかかった時間とフレーム間隔を記録する。
   どちらもこのブラウザーでの値で、ほかの環境の性能は表さない。 */
((A, H) => {
  'use strict';
  const W = A.stage, V = A.view, { floor, max, min, ceil, sqrt } = Math, B = A.bench = {}, NEW = ['well', 'pole', 'signpost', 'cart', 'crate', 'barrel', 'chair', 'book', 'bookpile', 'pot', 'teacup'], NATURE = ['rock', 'bush', 'stone', 'log'];
  B.TASKS = { town: 'ソルベリの町（昼・追加配置）', lamps: '街灯6本を同時に点灯（夜）', village: 'ミルデ村', class: 'ウル語教室', forest: 'シダルの森', ware: '新しい素材を並べる', nature: '岩・石・しげみ・丸太を並べる', change: '状態を0.5秒ごとに変える', zoom: '3倍に拡大' };
  B.SIZES = ['1280×720', '1920×1080', '2560×1440'];
  const PLACE = { town: 'town', lamps: 'town', village: 'village', class: 'class', forest: 'forest', zoom: 'village' };
  B.items = (s, base = 0) => {
    if (PLACE[s.task]) return V.sceneItems(V.base({ place: PLACE[s.task], plan: s.task === 'lamps' ? 'main' : 'more', ver: s.ver, still: false, who: s.who, mg: s.task === 'lamps' ? Object.fromEntries([1, 2, 3, 4, 5, 6].map(i => ['pole' + i, 'lit'])) : {} })).map(it => it.kind ? { ...it, seed: it.seed + base } : it);
    const kinds = s.task === 'nature' ? NATURE : NEW, n = s.n, cols = ceil(sqrt(n * 1.7)), rows = ceil(n / cols);
    return Array.from({ length: n }, (_, i) => { const kind = kinds[i % kinds.length]; return { kind, x: 1600 * (i % cols + .5) / cols, y: 260 + 600 * (floor(i / cols) + .6) / rows, seed: base + 1 + floor(i / kinds.length) % 6, state: 'normal', ver: s.ver === 'b' && !A.old[kind] ? 'now' : s.ver, k: W.KINDS[kind].k }; });
  };
  B.paint = (c, s, t, items = B.items(s)) => {
    const [w] = s.res.split('×').map(Number), k = w / 1600, q = max(1, ceil(k * 2) / 2); c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high'; A.bank.tick();
    if (s.task === 'zoom') { c.scale(3, 3); c.translate(-880, -330); }
    if (PLACE[s.task]) return W.scene(c, { id: PLACE[s.task], time: s.task === 'lamps' ? 'night' : 'day', items, t, lod: s.lod, cache: s.cache, q, fresh: s.ver !== 'now' });
    if (s.task === 'change') { const n = floor(t * 2); items.forEach((it, i) => { const st = Object.keys(W.STATES[it.kind]); it.state = st[(n + i) % st.length]; }); }
    c.fillStyle = '#dfe3cd'; c.fillRect(0, 0, 1600, 900); items.forEach(it => W.shadow(c, it, t)); items.forEach(it => W.draw(c, it, t, { lod: s.lod, cache: s.cache }));
  };
  const stat = a => { const q = a.slice().sort((x, y) => x - y), at = p => q[min(q.length - 1, floor(p * q.length))]; return { mean: a.reduce((x, y) => x + y, 0) / a.length, mid: at(.5), p95: at(.95), max: q[q.length - 1] }; };
  B.stat = stat; let run = 0;
  /* 1条件を測る。先頭の warm 枚は統計へ入れない。形の番号を毎回変えて、初回を本当の初回にする */
  B.measure = async (canvas, s, frames = 180, warm = 12) => {
    const [w, h] = s.res.split('×').map(Number); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } const c = canvas.getContext('2d'), base = PLACE[s.task] ? 0 : ++run * 1000; A.bank.clear(); W.clearCast();
    if (PLACE[s.task]) W.scene(c, { id: PLACE[s.task], time: 'day', items: [], t: 0, q: max(1, ceil(w / 1600 * 2) / 2), fresh: s.ver !== 'now' }); // 背景を焼く時間は初回に含めない
    A.bank.clear(); const items = B.items(s, base); await new Promise(requestAnimationFrame); const f0 = performance.now(); B.paint(c, s, 0, items); const first = performance.now() - f0, js = [], gap = []; let last = 0;
    for (let i = 0; i < frames + warm; i++) { const now = await new Promise(requestAnimationFrame), a = performance.now(); B.paint(c, s, i / 60, items); const d = performance.now() - a; if (i >= warm) { js.push(d); if (last) gap.push(now - last); } last = now; }
    const J = stat(js), G = stat(gap), m = A.bank.meter, who = W.castStat(); return { task: s.task, n: items.length, res: s.res, ver: s.ver, lod: s.lod, cache: s.cache, first, js: J, gap: G, fps: 1000 / G.mean, images: A.bank.size, mib: A.bank.bytes / 1048576, hits: m.hits, misses: m.misses, direct: m.direct, evicted: m.evicted, whoImages: who.images, whoMib: who.bytes / 1048576, boardMib: W.boardBytes / 1048576, frames: js.length };
  };
  /* 素材1点の生成にかかる時間。形の計算と、画素に描き終わるまでを分ける */
  B.make = (kind, { ver = 'd', q = 2, lod = 2, n = 6, state = 'normal' } = {}) => {
    const T = ver === 'b' ? A.old[kind] : A.kinds[kind], shape = [], draw = [], first = [], px = []; if (!T) return null;
    for (let i = 0; i < n; i++) { const seed = 5000 + ++run; let t = performance.now(); const G = T.shape(seed, {}); shape.push(performance.now() - t); const b = T.box(G), cv = document.createElement('canvas'); cv.width = ceil((b.x1 - b.x0 + 12) * q); cv.height = ceil((b.y1 - b.y0 + 12) * q); px.push(cv.width * cv.height); const c = cv.getContext('2d', { willReadFrequently: true }); c.scale(q, q); c.translate(6 - b.x0, 6 - b.y0); t = performance.now(); T.draw(c, G, { state, lod, role: kind === 'tree' ? 'scenery' : 'target' }); c.getImageData(0, 0, 1, 1); draw.push(performance.now() - t); }
    first.push(draw[0]); return { kind, ver, lod, q, shape: stat(shape).mid, draw: stat(draw).mid, worst: stat(draw).max, kib: stat(px).mid * 4 / 1024 };
  };
  B.report = r => `${B.TASKS[r.task]}　${r.n}点　${r.res}\n${W.VERS[r.ver]}　${V.LODS[r.lod]}　保存${r.cache ? 'あり' : 'なし'}\n平均 ${r.fps.toFixed(1)} fps\nフレーム間隔　中央値 ${r.gap.mid.toFixed(2)} ms\n　遅い側(95%) ${r.gap.p95.toFixed(2)} ms\nJS描画　中央値 ${r.js.mid.toFixed(2)} ms\n　遅い側(95%) ${r.js.p95.toFixed(2)} ms\n初回の描画 ${r.first.toFixed(1)} ms\n素材の画像 ${r.images}枚　${r.mib.toFixed(1)} MiB\n人物の画像 ${r.whoImages}枚　${r.whoMib.toFixed(1)} MiB\n使い回し ${r.hits}回　生成 ${r.misses}回　直接 ${r.direct}回\n${r.frames}フレーム`;
})(ObjectArt, HV);
