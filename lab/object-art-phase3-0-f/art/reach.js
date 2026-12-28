/* 選ぶための形（Phase 3.0-F）。3.0-E の A.touch は変えず、足りなかった情報を別の関数で返す。
   A.reach(kind, seed, o, place) … place を渡すと舞台の座標、省くと素材の座標
     outline … 輪郭（いちばん大きな一続き）      parts … 離れた部分の輪郭（転がったカボチャ、凧の尾など）
     holes   … すき間。はしごの段の間、いすの脚の間、かごの取っ手の下など。指より小さい穴は入れない
     clear   … 硝子ごしに奥が見える範囲          simple … 点を減らした輪郭（遠くの物・多数の比較用）
     box     … 描いた範囲   ground … 接地点＝大きさを変える中心   hit … 魔法が命中する点   hold … 手や体がふれる点
     fill    … 外接する四角のうち、実際に絵がある割合（.6 より小さい物は、四角で選ぶと誤りやすい）
   A.body(kind, seed, o) … 本体だけの画素の面。画素で選ぶ方式（3.2.1）にはこちらを渡す
   A.reaching(形, x, y, 指の太さ) … solid / clear / hole / near / null
   すき間と硝子は「奥に別の物があれば奥、なければこの物」と扱う。選ぶ順番の決定は共通基盤の担当 */
(A => {
  'use strict';
  const K = A.kinds, { max, min, hypot, ceil, abs, round, sqrt } = Math, Q = 1.5, GAP = 36; // GAP … すき間として残す最小の面積（素材の座標）。6×6より小さい穴は、指でも矢印でもねらえない
  // 命中点。言葉は素材の接続点の名前、数は素材の座標。無い種類は絵の重心。どれも、いちばん近い「絵のある所」へ寄せる
  const HIT = { pole: [0, -128], well: [-4, -52], teacup: [-1, -24], rlamp: 'light', candle: 'wick', bowl: 'center', dict: 'center', flowerbed: 'soil', dragonbone: 'back' };
  const D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const thin = (p, e) => { if (p.length < 3) return p; const a = p[0], z = p[p.length - 1], l = hypot(z[0] - a[0], z[1] - a[1]); let m = 0, at = 0; for (let i = 1; i < p.length - 1; i++) { const r = p[i], v = l ? abs((z[0] - a[0]) * (a[1] - r[1]) - (a[0] - r[0]) * (z[1] - a[1])) / l : hypot(r[0] - a[0], r[1] - a[1]); if (v > m) { m = v; at = i; } } return m > e ? [...thin(p.slice(0, at + 1), e).slice(0, -1), ...thin(p.slice(at), e)] : [a, z]; };
  const walk = (on, x0, y0) => { const path = []; let x = x0, y = y0, dir = 0, first = -1; for (let i = 0; i < 12000; i++) { let k = 0, n = 0; for (; k < 8; k++) { n = (dir + 6 + k) % 8; if (on(x + D8[n][0], y + D8[n][1])) break; } if (k === 8) { path.push([x, y]); break; } if (x === x0 && y === y0) { if (first < 0) first = n; else if (first === n) break; } /* 細い輪のつけ根は2回通る。同じ向きで戻ったときだけ終わる */ path.push([x, y]); x += D8[n][0]; y += D8[n][1]; dir = n; } return path; };
  // 面を塗り分ける。want(i) が真の画素を、上下左右のつながりで組にする
  const islands = (w, h, want) => { const mark = new Int32Array(w * h), list = [null], st = []; for (let s = 0; s < w * h; s++) { if (mark[s] || !want(s)) continue; const id = list.length, q = { id, n: 0, x: s % w, y: s / w | 0, edge: false, sx: 0, sy: 0 }; mark[s] = id; st.push(s); while (st.length) { const i = st.pop(), X = i % w, Y = (i - X) / w; q.n++; q.sx += X; q.sy += Y; if (!X || !Y || X === w - 1 || Y === h - 1) q.edge = true; if (X && !mark[i - 1] && want(i - 1)) { mark[i - 1] = id; st.push(i - 1); } if (X < w - 1 && !mark[i + 1] && want(i + 1)) { mark[i + 1] = id; st.push(i + 1); } if (Y && !mark[i - w] && want(i - w)) { mark[i - w] = id; st.push(i - w); } if (Y < h - 1 && !mark[i + w] && want(i + w)) { mark[i + w] = id; st.push(i + w); } } list.push(q); } return { mark, list }; };

  /* 本体だけの面。足もとの影・薄い氷・草の先は半透明なので外し、骨の翼の膜や硝子の縁は残す。
     地面の近く(y > -7)だけ、ほぼ不透明な所に限る。湯気・炎・光は live と glow が描くので、もともと入らない */
  const surface = (kind, seed, o, q, P) => {
    const T = K[kind], G = T.shape(seed, o), b = T.reach && o.up ? T.reach : T.box(G, o), w = ceil((b.x1 - b.x0 + P * 2) * q), h = ceil((b.y1 - b.y0 + P * 2) * q), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }), opt = { ...o, t: 0, since: 3, calm: true, shadow: false, cache: false }, fit = () => c.setTransform(q, 0, 0, q, (P - b.x0) * q, (P - b.y0) * q);
    fit(); c.save(); T.draw(c, G, opt); c.restore(); const d = c.getImageData(0, 0, w, h).data, ink = new Uint8Array(w * h), low = (P - b.y0 - 7) * q;
    const cut = (up, down) => { let n = 0; for (let y = 0, i = 0; y < h; y++) { const v = y > low && !o.up ? down : up; for (let x = 0; x < w; x++, i++) n += ink[i] = d[i * 4 + 3] > v ? 1 : 0; } return n; };
    const all = cut(61, 61); let area = cut(61, 245); if (area < all * .5) area = cut(61, 61); if (!area) area = cut(12, 12); // 影だけの姿は、薄い所まで含める
    return { T, G, b, w, h, cv, c, fit, ink, area, opt };
  };

  function trace(kind, seed, o) {
    const P = 8, { T, G, b, w, h, cv, c, fit, ink, area, opt } = surface(kind, seed, { ...o, lod: 1 }, Q, P), clear = T.clear ? T.clear(G, opt) : [], an = T.anchors ? T.anchors(G, opt) : {};
    if (clear.length > 2) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); fit(); c.beginPath(); clear.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); const g = c.getImageData(0, 0, w, h).data; for (let i = 0; i < w * h; i++) if (g[i * 4 + 3] > 128) ink[i] = 1; } cv.width = 0;
    const back = ([X, Y]) => [round((X + .5) / Q + b.x0 - P), round((Y + .5) / Q + b.y0 - P)], solid = islands(w, h, i => ink[i]), order = solid.list.slice(1).sort((a, z) => z.n - a.n), ring = (mark, s, e) => thin(walk((x, y) => x >= 0 && y >= 0 && x < w && y < h && mark[y * w + x] === s.id, s.x, s.y), e).slice(0, -1).map(back), main = order[0], U = Q * Q;
    const empty = islands(w, h, i => !ink[i]), holes = empty.list.slice(1).filter(s => !s.edge && s.n / U >= GAP).sort((a, z) => z.n - a.n).slice(0, 16).map(s => ring(empty.mark, s, 1.2)), parts = order.slice(1).filter(s => s.n / U >= 24).slice(0, 8).map(s => ring(solid.mark, s, 1.6));
    let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let i = 0; i < w * h; i++) if (ink[i]) { const x = i % w, y = (i - x) / w; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
    const want = HIT[kind], aim = Array.isArray(want) ? want : an[want], tx = aim ? (aim[0] - b.x0 + P) * Q : main.sx / main.n, ty = aim ? (aim[1] - b.y0 + P) * Q : main.sy / main.n; let best = 1e9, spot = [tx, ty]; for (let i = 0; i < w * h; i++) if (solid.mark[i]) { const x = i % w, y = (i - x) / w, m = hypot(x - tx, y - ty); if (m < best) { best = m; spot = [x, y]; } } const hit = back(spot);
    const line = walk((x, y) => x >= 0 && y >= 0 && x < w && y < h && solid.mark[y * w + x] === main.id, main.x, main.y), l = back([x0, y0]), box = { x: l[0], y: l[1], w: round((x1 - x0) / Q), h: round((y1 - y0) / Q) }, C = A.CONTACT && A.CONTACT[kind];
    return { outline: thin(line, 1.5).slice(0, -1).map(back), simple: thin(line, 6).slice(0, -1).map(back), parts, holes, clear, box, ground: [0, 0], hit, hold: C ? Object.fromEntries(C.map(k => [k.part, k.at])) : {}, area: round(area / U), fill: +(area / U / (box.w * box.h || 1)).toFixed(2), slim: T.slim || 0 };
  }
  const made = new Map(), keyOf = (kind, seed, o) => [kind, seed, o.state || 'normal', o.form || '', o.up ? 1 : 0].join('|');
  // dark と small は形を変えないので、鍵から外す
  const clean = o => { const form = String(o.form || '').split('+').filter(k => k && k !== 'dark' && k !== 'small').join('+') || undefined; return { ...o, form }; };
  A.reach = (kind, seed = 1, o = {}, p) => {
    const q0 = clean(o), key = keyOf(kind, seed, q0); let q = made.get(key); if (!q) { if (made.size > 200) made.delete(made.keys().next().value); made.set(key, q = trace(kind, seed, q0)); } if (!p) return q; const go = v => A.toStage(kind, v, p), all = l => l.map(go);
    return { ...q, outline: all(q.outline), simple: all(q.simple), parts: q.parts.map(all), holes: q.holes.map(all), clear: all(q.clear), ground: [p.x, p.y], hit: go(q.hit), hold: Object.fromEntries(Object.entries(q.hold).map(([n, v]) => [n, go(v)])), k: p.k || 1 };
  };
  /* 選択用の面。3.2.1 の picking.js の mask() と同じ形 {x, y, w, h, scale, alpha} で返す（alpha は 0 か 255）
     glass:false で硝子の中を抜く。空の器や、奥の物を先に選ばせたい場面で使う */
  A.body = (kind, seed = 1, o = {}, { scale = 2, glass = true } = {}) => {
    const q = clean(o), P = 3, { T, G, b, w, h, cv, c, fit, ink, opt } = surface(kind, seed, q, scale, P), inner = T.clear ? T.clear(G, opt) : []; if (inner.length > 2) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); fit(); c.beginPath(); inner.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); const g = c.getImageData(0, 0, w, h).data; for (let i = 0; i < w * h; i++) if (g[i * 4 + 3] > 128) ink[i] = glass ? 1 : 0; } cv.width = 0;
    return { x: b.x0 - P, y: b.y0 - P, w, h, scale, alpha: ink.map(v => v * 255) };
  };
  A.reach.HIT = HIT; A.reach.clear = () => made.clear(); A.reach.key = (kind, seed, o) => keyOf(kind, seed, clean(o)); Object.defineProperty(A.reach, 'size', { get: () => made.size });
  A.reach.bytes = () => [...made.values()].reduce((n, q) => n + 4 * (q.outline.length + q.simple.length + q.clear.length + q.holes.reduce((m, k) => m + k.length, 0) + q.parts.reduce((m, k) => m + k.length, 0)), 0); // 1点を整数2つ(4バイト)で持つとき

  const within = (q, x, y) => { let on = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) on = !on; return on; };
  const away = (q, x, y) => { let m = 1e9; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [ax, ay] = q[j], dx = q[i][0] - ax, dy = q[i][1] - ay, u = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = min(m, hypot(x - ax - dx * u, y - ay - dy * u)); } return m; };
  A.reaching = (q, x, y, finger = 14) => {
    if (within(q.outline, x, y)) { if (q.holes.some(h => within(h, x, y))) return { how: 'hole', gap: 0 }; return { how: q.clear.length > 2 && within(q.clear, x, y) ? 'clear' : 'solid', gap: 0 }; }
    if (q.parts.some(p => within(p, x, y))) return { how: 'solid', gap: 0 }; const pad = max(finger, (q.slim || 0) * (q.k || 1) * .25); let d = away(q.outline, x, y); for (const p of q.parts) d = min(d, away(p, x, y)); return d <= pad ? { how: 'near', gap: d } : null;
  };
  /* 推奨する選び方。shapes は手前から順に並べた A.reach の結果。戻り値は番号（-1 なら無し）
     1 見えている所に当たった、いちばん手前の物  2 すき間・硝子ごしの物（奥に何も無かったとき）  3 指の範囲でいちばん近い輪郭 */
  A.reach.pick = (shapes, x, y, finger = 14) => { let through = -1, near = -1, gap = 1e9; for (let i = 0; i < shapes.length; i++) { const r = A.reaching(shapes[i], x, y, finger); if (!r) continue; if (r.how === 'solid') return i; if (r.how === 'near') { if (r.gap < gap) { gap = r.gap; near = i; } } else if (through < 0) through = i; } return through >= 0 ? through : near; };
  void sqrt;
})(ObjectArt);
