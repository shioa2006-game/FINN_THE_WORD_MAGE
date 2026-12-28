/* 状態と基準の舞台（Phase 3.0-F）。3.0-D・3.0-E の舞台を読み込み、外側から足す。元のファイルは書き換えない。
   ・ver:'prev' … 直す前（3.0-D・3.0-E の素材）。描く間だけ、受け渡し口を上書き前のものへ戻す
   ・夜は素材へ dark を、画面で小さいときは small を渡す（どちらも切って見比べられる） */
((A, H) => {
  'use strict';
  const W = A.stage, B = A.world, K = A.kinds, Z = A.before, { hypot } = Math;
  Object.assign(W.VERS, { f: '3.0-F', prev: '直す前' });
  for (const k in Z.kinds) K['prev:' + k] = Z.kinds[k];
  const PREV = { resolve: Z.resolve, paint: (c, k, seed, o) => Z.paint(c, 'prev:' + k, seed, o), lights: (k, seed, o) => Z.lights('prev:' + k, seed, o) }, base = { draw: W.draw, light: W.light, scene: W.scene };
  const back = (on, fn) => { if (!on) return fn(); const { resolve, paint, lights } = A; Object.assign(A, PREV); try { return fn(); } finally { Object.assign(A, { resolve, paint, lights }); } };
  W.asPrev = fn => back(true, fn);

  // small：'auto' … 画面の1単位が .7 画素より小さいとき / true / false。ratio は画面の1画素あたりの紙の画素数
  W.look = { dark: true, small: 'auto', ratio: 1 };
  const old = it => it.ver === 'prev' || it.ver === 'now' || it.ver === 'temp' || it.ver === 'b';
  W.formOf = (c, it, t, o = {}) => { if (old(it) || !it.kind) return it.form; const m = c.getTransform(), v = W.view(it, t), px = hypot(m.a, m.b) * v.k / W.look.ratio, f = new Set((it.form || '').split('+').filter(Boolean)); if (o.dark && W.look.dark) f.add('dark'); if (W.look.small === true || W.look.small === 'auto' && A.isSmall(px)) f.add('small'); return f.size ? [...f].join('+') : undefined; };
  W.draw = (c, it, t, o = {}) => back(it.ver === 'prev', () => base.draw(c, it.kind && !old(it) ? { ...it, form: W.formOf(c, it, t, o) } : it, t, o));
  W.light = (c, id, time, items, t, w, h) => back(items.some(it => it.ver === 'prev'), () => base.light(c, id, time, items, t, w, h));

  /* 場面。front:'after' … 本編と同じ順（前景は照明のあと。夜でも昼の明るさのまま残る）
           front:'lit'   … 提案する順（前景を先に置き、いっしょに照明を受ける） */
  W.scene = (c, o) => {
    const dark = o.time === 'night' || o.time === 'dark', { id, time, items, t, lod, cache, fresh = true, q = 1, bg = true, front = 'after' } = o; if (W.PLATES.includes(id)) { const d = W.draw; W.draw = (c2, it, t2, p) => d(c2, it, t2, { ...p, dark }); try { return base.scene(c, o); } finally { W.draw = d; } }
    const b = bg && B.board(id, fresh, q), d = H.scenes[id]; if (b) { c.drawImage(b.a, 0, 0, 1600, 900); if (d.anim) { c.save(); d.anim(c, t); c.restore(); } }
    const list = items.slice().sort((a, z) => (a.z ?? a.y) - (z.z ?? z.y)); list.forEach(it => W.shadow(c, it, t)); list.forEach(it => W.draw(c, it, t, { lod, cache, dark, air: B.AIR[id] })); if (b && front === 'lit') c.drawImage(b.f, 0, 0, 1600, 900); W.light(c, id, time, items, t); if (b && front !== 'lit') c.drawImage(b.f, 0, 0, 1600, 900);
  };
})(ObjectArt, HV);
/* 選択の比較・街灯の配置・場面の並べ方 */
((A, H) => {
  'use strict';
  const W = A.stage, { max, min, round, ceil } = Math;
  for (const k in A.SCALE) if (W.KINDS[k]) { W.KINDS[k].k0 = W.KINDS[k].k; W.KINDS[k].k = A.SCALE[k].k; } // k0 … 直す前の倍率
  W.rateOf = (kind, ver) => ver === 'prev' ? W.KINDS[kind].k0 : W.KINDS[kind].k;

  // 3.0-D の一覧に無かった状態。どれも本編の法則で起きる
  const MORE = { bush: { hurt: ['折れた', 'sana-'], icebloom: ['花ごと凍結', 'sil ak ig-'] }, log: { hurt: ['折れた', 'sana-'], icebloom: ['花ごと凍結', 'sil ak ig-'] }, rock: { hothurt: ['焼けて割れた', 'ig sana-'], icehurt: ['割れて凍った', 'sana- ak ig-'] }, stone: { icehurt: ['割れて凍った', 'sana- ak ig-'] }, pot: { icebloom: ['花ごと凍結', 'sil ak ig-'] }, crate: { icehurt: ['壊れて凍った', 'sana- ak ig-'] }, chair: { icehurt: ['折れて凍った', 'nil- sana- ak ig-'] } }, FLAG = {}, flags0 = W.flags;
  for (const k in MORE) { FLAG[k] = {}; for (const st in MORE[k]) { const [label, words] = MORE[k][st], f = W.cast(k, words); if (f.bad) continue; FLAG[k][st] = f; const all = W.STATES[k], next = {}; for (const q in all) { next[q] = all[q]; if (q === 'ice' || (st === 'hurt' && q === 'wet')) next[st] = next[st] || [label, words]; } if (!next[st]) next[st] = [label, words]; W.STATES[k] = next; } }
  W.flags = (kind, st) => FLAG[kind]?.[st] || flags0(kind, st);

  // ---- 選ぶための形 ----
  W.reachOf = (it, t = 0) => { const v = W.view(it, t), r = A.resolve(it.kind, v.s, v); return A.reach(it.kind, it.seed || 1, { state: r.state, up: !!v.s.up && v.h > 4, form: it.form }, W.placeOf(it, t)); };
  const front = items => items.map((_, i) => i).sort((a, b) => (items[b].z ?? items[b].y) - (items[a].z ?? items[a].y));
  W.HOWS = { now: '現在の本編', touch: '輪郭（3.0-E）', reach: '輪郭とすき間（3.0-F）' };
  W.picker = (items, how, finger = 14) => { if (how === 'now') return (x, y) => W.pick(items, x, y, 'now'); if (how === 'touch') { const o = front(items), q = o.map(i => W.touchOf(items[i])); return (x, y) => { let through = -1, near = -1, gap = 1e9; for (let i = 0; i < q.length; i++) { const r = A.touching(q[i], x, y, finger); if (!r) continue; if (r.how === 'solid') return o[i]; if (r.how === 'clear') { if (through < 0) through = o[i]; } else if (r.gap < gap) { gap = r.gap; near = o[i]; } } return through >= 0 ? through : near; }; } const o = front(items), q = o.map(i => W.reachOf(items[i])); return (x, y) => { const i = A.reach.pick(q, x, y, finger); return i < 0 ? -1 : o[i]; }; };
  /* 選び方の誤りを数える。正解は「その画素に見えている物」。硝子ごしは奥の物を正解にする
     wrong … 見えている物と違う物が選ばれる割合 / worst … いちばん選びにくい物の、正しく選べる割合 / blank … まわり14以内に何も無いのに何かが選ばれる割合 */
  W.audit = (items, how, b, step = 3) => {
    const w = ceil(b.w), h = ceil(b.h), id = new Int8Array(w * h).fill(-1), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true });
    front(items).reverse().forEach(i => { const it = items[i]; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.translate(-b.x, -b.y); const v = W.view(it), o = W.options(it, { lod: 1, cache: false }); c.save(); c.translate(it.x, it.y - v.h); c.scale(v.k * (it.flip ? -1 : 1), v.k); A.paint(c, it.kind, it.seed || 1, { ...o, shadow: false }); c.restore(); const d = c.getImageData(0, 0, w, h).data, q = W.reachOf(it), glass = q.clear.length > 2; let hole = null; if (glass) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.translate(-b.x, -b.y); c.beginPath(); q.clear.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); hole = c.getImageData(0, 0, w, h).data; } for (let j = 0; j < w * h; j++) { if (hole && hole[j * 4 + 3] > 128) { if (id[j] < 0) id[j] = i; } else if (d[j * 4 + 3] > 120) id[j] = i; } }); cv.width = 0;
    const near = new Uint8Array(w * h), R = 14; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (id[y * w + x] >= 0) for (let v = max(0, y - R); v < min(h, y + R); v += 2) for (let u = max(0, x - R); u < min(w, x + R); u += 2) if ((u - x) ** 2 + (v - y) ** 2 < R * R) near[v * w + u] = 1;
    const pick = W.picker(items, how), n = items.map(() => [0, 0]); let seen = 0, bad = 0, blank = 0, filled = 0; for (let y = 1; y < h; y += step) for (let x = 1; x < w; x += step) { const k = id[y * w + x], g = pick(x + b.x, y + b.y); if (k >= 0) { seen++; n[k][0]++; if (g === k) n[k][1]++; else bad++; } else if (!near[(y & ~1) * w + (x & ~1)]) { blank++; if (g >= 0) filled++; } }
    const part = n.map(([a, z]) => a ? z / a : 1); return { wrong: bad / (seen || 1), worst: min(...part), who: part.indexOf(min(...part)), blank: filled / (blank || 1), part };
  };

  // ---- 町の街灯 ----
  // 看板の範囲。js/scenes/outdoor.js の sign(x, y, 大きさ) から。幅±130、高さ±20
  W.SIGNS = [[157, 232, .89, 'かじ屋 バルドル'], [800, 218, .97, 'ボルグの どうぐ屋'], [1451, 234, .85, 'パン・ハンネ']].map(([x, y, s, name]) => ({ name, x0: x - 130 * s, x1: x + 130 * s, y0: y - 20 * s, y1: y + 20 * s }));
  const POLES = [239, 375, 608, 899, 1040, 1230]; W.LAMP_PLANS = { now: '現在の配置', sign: '看板を避ける', both: '看板と井戸を避ける（提案）' };
  W.poles = (plan = 'now', k = 1.66) => { const d = W.depth(448), raw = POLES.map(x => ({ x, y: 448, k: k * d })), w = 64 * 1.34 * W.depth(500), out = plan === 'now' ? raw.map(l => ({ ...l, moved: 0 })) : A.placeLamps(raw, W.SIGNS, { blocks: plan === 'both' ? [{ x0: 960 - w, x1: 960 + w }] : [] }); return out.map((l, i) => ({ kind: 'pole', seed: i + 1, x: l.x, y: 448, k, moved: l.moved, name: '街灯' + 'ＡＢＣＤＥＦ'[i], cover: A.lampCover(l.x, 448, k * d) })); };
  W.hides = list => W.SIGNS.map(s => round(max(...list.map(l => A.lampHides(l.cover, s))) * 100));
})(ObjectArt, HV);
