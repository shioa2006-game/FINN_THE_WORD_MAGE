/* 学院の道具（Phase 3.0-E）の受け渡し口。3.0-D の bank.js のあと、この工程の素材を全部読んだ最後に読み込む。
   ・resolve … 今回の種類だけ独自の対応表で処理し、ほかの種類は 3.0-D の resolve へそのまま渡す
   ・anchors … ひも・取っ手・手・光・水面など、動きや演出をつなぐ点
   ・touch   … 選びやすさの計算に渡す形（輪郭・透ける範囲・接地点・太らせる幅）
   ・toStage … 素材の座標を舞台の座標へ移す式（向き・大きさ・浮く高さ・傾き）
   ・FIT     … 推奨する配置倍率。縮尺の方針が変わったら、この表だけを直す */
(A => {
  'use strict';
  const K = A.kinds, { max, min, hypot, ceil, floor, abs, sin, cos, round } = Math, before = A.resolve;

  // ---- 状態の対応表 ----
  // [姿, 条件, 素材が引き受ける旗]。上から調べて最初の1つ。引き受けた旗は共通演出へ渡らない
  const PALE = ['pale', (s, e) => e.pale, []], STONE = ['stone', s => s.stone, ['stone']], BURNT = ['burnt', s => s.burnt, ['burnt']], ICE = ['ice', s => s.ice, ['ice', 'wet']], WARM = ['warm', s => s.fire, []], WET = ['wet', s => s.wet, []];
  const COMMON = [PALE, STONE, BURNT, ICE, WARM, WET];
  const LAMP = { skins: [PALE, STONE, BURNT, ICE, WET], add: [['lit', s => s.fire, ['fire']], ['dazzle', s => s.light > 1 && !s.fire, ['light']], ['shine', s => s.light === 1 && !s.fire, ['light']]] };
  // 命の目。共通演出の目は寸法の真ん中へ置かれ、細い物や顔のある物ではずれるので、場所は素材が決める
  const AWAKE = { add: [['awake', s => s.born, ['born']]] };
  const OWN = {
    kite: { skins: COMMON, ...AWAKE }, roofkite: { skins: COMMON, ...AWAKE }, basket: { skins: COMMON, ...AWAKE }, trunk: { skins: COMMON, ...AWAKE }, broom: { skins: COMMON, ...AWAKE }, ladder: { skins: COMMON, ...AWAKE },
    // 花は素材が描く。石や氷になっても、咲いていた形は残る
    flowerbed: { skins: [PALE, STONE, ['burnt', s => s.burnt, ['burnt', 'flower']], ICE, ['bloom', s => s.flower, ['flower']], WARM, WET], add: [['bloom', s => s.flower && !s.burnt && (s.stone || s.ice), ['flower']], ...AWAKE.add] },
    globe: { skins: COMMON, add: [['spin', s => s.move && !s.ice, ['move']], ...AWAKE.add] },
    // 骨には自分の目がある。共通演出の「目と口」は重ねない
    dragonbone: { skins: COMMON, add: [['life', s => s.life || s.born, ['born']]] },
    // 失うのは字だけ。本そのものは白くならない
    dict: { skins: [['blank', (s, e) => e.pale, []], ...COMMON.slice(1)], ...AWAKE },
    rlamp: LAMP, oldlamp: LAMP,
    // 水があるのが普通の姿。無くなると空。湯・氷・水は、どれも素材が描き切る
    bowl: { skins: [PALE, ['stone', s => s.stone, ['stone', 'wet']], ICE, ['boil', s => s.fire && s.wet, ['fire', 'wet']], ['empty', s => !s.wet, []], ['normal', s => s.wet, ['wet']]] },
    candle: { skins: [PALE, STONE, BURNT, ICE, WET], add: [['lit', s => s.fire, ['fire']], ['big', s => s.fire === 2, []], ['blaze', s => s.fire > 2, []], ...AWAKE.add] }
  };
  A.resolve = (kind, s = {}, extra = {}) => {
    const own = OWN[kind], T = K[kind]; if (!own || !T) return before(kind, s, extra);
    const rest = { ...s }, veil = { ...s }, state = [], cut = list => list.forEach(k => { delete rest[k]; delete veil[k]; }), hit = own.skins.find(r => r[1](s, extra));
    if (hit) { if (hit[0] !== 'normal') state.push(hit[0]); cut(hit[2]); delete veil[hit[0]]; }
    (own.add || []).forEach(r => { if (r[1](s, extra) && !state.includes(r[0])) { state.push(r[0]); cut(r[2]); } });
    if (s.hurt) { state.push('hurt'); cut(['hurt']); }
    return { state: state.join('+') || 'normal', up: !!s.up, rest, veil };
  };
  A.TAKES = OWN; // 検査と資料の作成に使う

  // ---- 推奨する配置倍率 ----
  /* k は人物100%（フィンの背丈183）の舞台での倍率。人物が大きい舞台では「背丈 / 183」を掛ける（A.fit）。
     例：145%（265）の教室では 1.448 倍、本編の現在の人物（274）では 1.497 倍 */
  A.BODY = 183;
  A.FIT = {
    kite: { k: .870, why: '背丈の4割。子どもが両腕で抱えて走れる' }, roofkite: { k: .870, why: '同じ凧' }, basket: { k: .770, why: '大人が片腕で提げ、荷車にも載る' }, trunk: { k: .800, why: 'ロッタの腰の高さ。両手で引く重さに見える' }, flowerbed: { k: .780, why: '縁はひざ下、花はもものあたり。人物の足もとを隠さない' },
    broom: { k: 1, why: '柄の先が生徒の肩' }, globe: { k: .720, why: '机に載せて両手で回せる' }, dragonbone: { k: .680, why: '「手のひら竜」。台ごと実験机の三分の一' }, dict: { k: 1.130, why: '大人ふたりでめくる幅。書見台の天板の七割' }, dictink: { k: 1.130, why: '大辞典と同じ' },
    rlamp: { k: .970, why: '開いた大辞典より、かさ一つぶん高い' }, oldlamp: { k: .970, why: '読書ランプと同じ' }, bowl: { k: 1, why: '両手で抱える鉢。人物の腰の高さまで届かない' }, ladder: { k: 1.170, why: '段の間がひざ下。上の鉤が書架の横木に届く' }, candle: { k: .730, why: '片手で持つ手燭。並べても人物の顔を隠さない' }
  };
  // 人物の背丈 tall に合わせた倍率。grown は巨大化・縮小の段数
  A.fit = (kind, tall = A.BODY, grown = 0) => (A.FIT[kind]?.k || 1) * tall / A.BODY * 1.460 ** grown;

  // ---- 座標 ----
  // place ＝ {x, y, k, flip, h（浮く高さ）, r（傾き）}。本編 drawEnt と同じく、傾きは登録寸法の中ほどを軸にする
  A.toStage = (kind, [x, y], p) => { const k = p.k || 1, m = -A.kinds[kind].size[1] * k / 2, X = x * k * (p.flip ? -1 : 1), Y = y * k, r = p.r || 0, dy = Y - m; return [p.x + X * cos(r) - dy * sin(r), p.y - (p.h || 0) + m + X * sin(r) + dy * cos(r)]; };
  A.fromStage = (kind, [sx, sy], p) => { const k = p.k || 1, m = -A.kinds[kind].size[1] * k / 2, r = -(p.r || 0), dx = sx - p.x, dy = sy - p.y + (p.h || 0) - m, X = dx * cos(r) - dy * sin(r), Y = dx * sin(r) + dy * cos(r) + m; return [X / k * (p.flip ? -1 : 1), Y / k]; };
  A.anchors = (kind, seed = 1, o = {}, p) => { const T = K[kind], q = T.anchors ? T.anchors(T.shape(seed, o), o) : {}; if (!p) return q; const go = v => typeof v[0] === 'number' ? A.toStage(kind, v, p) : v.map(go); return Object.fromEntries(Object.entries(q).map(([n, v]) => [n, go(v)])); };

  // ---- 選ぶための形 ----
  const made = new Map(), Q = 1.500;
  /* 描いた絵の不透明な所を外側からたどる。動く部分（回る球、目を覚ました骨格、凧の尾、炎）は t=0 の姿を含める。
     影と光のにじみは入らない */
  function trace(kind, seed, o) {
    const T = K[kind], G = T.shape(seed, o), b = T.reach && o.up ? T.reach : T.box(G), P = 8, w = ceil((b.x1 - b.x0 + P * 2) * Q), h = ceil((b.y1 - b.y0 + P * 2) * Q), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }), q = { ...o, lod: 1, t: 0, since: 3, calm: true, shadow: false, cache: false }; c.setTransform(Q, 0, 0, Q, (P - b.x0) * Q, (P - b.y0) * Q); T.draw(c, G, q); if (T.live) T.live(c, G, q);
    const d = c.getImageData(0, 0, w, h).data, clear = T.clear ? T.clear(G, q) : [], hole = clear.length ? new Path2D() : null; if (hole) { clear.forEach(([x, y], i) => i ? hole.lineTo(x, y) : hole.moveTo(x, y)); hole.closePath(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(Q, 0, 0, Q, (P - b.x0) * Q, (P - b.y0) * Q); c.fill(hole); const g = c.getImageData(0, 0, w, h).data; for (let i = 3; i < d.length; i += 4) if (g[i] > 128) d[i] = 255; } // 硝子の中も、鉢の一部として外形に含める
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120, mark = new Int32Array(w * h); let id = 0, best = 0, size = 0, start = null, x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!on(x, y)) continue; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); if (mark[y * w + x]) continue; id++; let n = 0; const st = [y * w + x]; mark[st[0]] = id; while (st.length) { const i = st.pop(), X = i % w, Y = (i - X) / w; n++; for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = X + a, v = Y + e; if (on(u, v) && !mark[v * w + u]) { mark[v * w + u] = id; st.push(v * w + u); } } } if (n > size) { size = n; best = id; start = [x, y]; } }
    const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && mark[y * w + x] === best, D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], path = []; let [x, y] = start, dir = 0; for (let i = 0; i < 9000; i++) { path.push([x, y]); let k = 0; for (; k < 8; k++) { const n = (dir + 6 + k) % 8; if (inside(x + D[n][0], y + D[n][1])) { x += D[n][0]; y += D[n][1]; dir = n; break; } } if (k === 8 || (x === start[0] && y === start[1])) break; }
    const thin = (p, e) => { if (p.length < 3) return p; const a = p[0], z = p[p.length - 1], l = hypot(z[0] - a[0], z[1] - a[1]); let m = 0, at = 0; for (let i = 1; i < p.length - 1; i++) { const r = p[i], v = l ? abs((z[0] - a[0]) * (a[1] - r[1]) - (a[0] - r[0]) * (z[1] - a[1])) / l : hypot(r[0] - a[0], r[1] - a[1]); if (v > m) { m = v; at = i; } } return m > e ? [...thin(p.slice(0, at + 1), e).slice(0, -1), ...thin(p.slice(at), e)] : [a, z]; };
    const back = ([X, Y]) => [round((X + .5) / Q + b.x0 - P), round((Y + .5) / Q + b.y0 - P)]; cv.width = 0; let area = 0; const line = thin(path, 1.900).slice(0, -1).map(back); line.forEach((p, i) => { const n = line[(i + 1) % line.length]; area += p[0] * n[1] - n[0] * p[1]; });
    return { outline: line, clear, drawn: { x: back([x0, 0])[0], y: back([0, y0])[1], w: round((x1 - x0) / Q), h: round((y1 - y0) / Q) }, area: round(abs(area) / 2), ground: [0, 0], slim: T.slim || 0 };
  }
  // 戻り値の座標は素材の座標。place を渡すと、舞台の座標へ移した outline と clear を返す
  A.touch = (kind, seed = 1, o = {}, p) => { const key = [kind, seed, o.state || 'normal', o.form || '', o.up ? 1 : 0].join('|'); let q = made.get(key); if (!q) { if (made.size > 160) made.delete(made.keys().next().value); made.set(key, q = trace(kind, seed, o)); } if (!p) return q; const go = v => A.toStage(kind, v, p); return { ...q, outline: q.outline.map(go), clear: q.clear.map(go), ground: [p.x, p.y], k: p.k || 1 }; };
  const within = (q, x, y) => { let on = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) on = !on; return on; };
  const away = (q, x, y) => { let m = 1e9; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [ax, ay] = q[j], dx = q[i][0] - ax, dy = q[i][1] - ay, u = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = min(m, hypot(x - ax - dx * u, y - ay - dy * u)); } return m; };
  /* 1点と1つの物の関係。'solid' ＝見えている物の上、'clear' ＝硝子ごし（奥に別の物があれば、奥を先に選ぶ）、
     'near' ＝外れているが指の太さの範囲（gap がその距離）、null ＝無関係 */
  A.touching = (q, x, y, finger = 14) => { if (within(q.outline, x, y)) return { how: q.clear.length > 2 && within(q.clear, x, y) ? 'clear' : 'solid', gap: 0 }; const d = away(q.outline, x, y), pad = max(finger, ((q.slim || 0) * (q.k || 1)) / 2 * .5); return d <= pad ? { how: 'near', gap: d } : null; };
  A.touch.clear = () => made.clear();
  A.releaseE = '3.0-E';
  A.SCHOOL = ['kite', 'basket', 'trunk', 'flowerbed', 'broom', 'globe', 'dragonbone', 'dict', 'rlamp', 'bowl', 'ladder', 'candle']; void floor;
})(ObjectArt);
