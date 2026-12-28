/* 研究室の舞台（Phase 3.0-D）。本編 stage.js の描画順（影 → 色の重ね → 絵 → 共通の魔法演出 → 光）を再現し、
   「現在の本編」「3.0-B」「3.0-D」を同じ条件で並べる。本編と既存の研究室のファイルは読むだけで書き換えない。
   背景を焼く処理・場面の色・奥行きの式は 3.0-B の舞台（object-art/gallery/world.js）を読み込んで使う。 */
((A, H) => {
  'use strict';
  const P = H.pen, B = A.world, { sin, cos, PI, max, min, hypot, ceil, pow, round } = Math, clamp = A.clamp;
  const W = A.stage = { depth: B.depth, GROW: B.GROW, TALL: 274 };

  /* now ＝ 本編の配置倍率、k ＝ 採用・提案する配置倍率。seed ＝ 展示の初めの番号。
     fixed は「採用済み」、それ以外の 1.34 は今回の提案（INTEGRATION_GUIDE.md 第3節） */
  W.KINDS = {
    tree: { name: '広葉樹', now: 1, k: 1, seed: 45, set: 'nature' }, bush: { name: 'しげみ', now: 1, k: 1, seed: 1, set: 'nature' }, rock: { name: '大きな岩', now: 1, k: 1, seed: 1, set: 'nature' }, stone: { name: '石', now: 1, k: 1, seed: 1, set: 'nature' }, log: { name: '丸太', now: 1, k: 1, seed: 1, set: 'nature' },
    well: { name: '井戸', now: 1, k: 1.34, seed: 1, set: 'build', fixed: 1 }, pole: { name: '街灯', now: 1.24, k: 1.66, seed: 1, set: 'build', fixed: 1 }, signpost: { name: '道しるべ', now: 1, k: 1.34, seed: 1, set: 'build', fixed: 1 }, cart: { name: '荷車', now: 1, k: 1.34, seed: 1, set: 'build', fixed: 1 },
    crate: { name: '木箱', now: 1, k: 1.34, seed: 1, set: 'ware' }, barrel: { name: '樽', now: 1, k: 1.34, seed: 1, set: 'ware' }, barrels: { name: '積まれた樽', now: 1, k: 1.34, seed: 1, set: 'ware' }, chair: { name: 'いす', now: 1, k: 1.34, seed: 1, set: 'ware' },
    book: { name: '本', now: 1, k: 1, seed: 1, set: 'ware' }, bookpile: { name: '本の山', now: 1, k: 1, seed: 1, set: 'ware' }, pot: { name: '鉢植え', now: 1, k: 1, seed: 1, set: 'ware' }, teacup: { name: '茶わん', now: 1, k: 1, seed: 1, set: 'ware' }
  };
  W.NAMES = Object.fromEntries(Object.entries(W.KINDS).map(([k, d]) => [k, d.name]));
  W.VERS = { d: '3.0-D', b: '3.0-B', now: '現在の本編' };

  // ---- 状態 ----
  /* 旗は手で書かず、本編の法則（js/laws.js）へ実際に言葉をかけて作る。
     何も起きない組み合わせ（例：地面に留めた街灯は浮かばない）は、その物の一覧に出ない */
  const SPELL = { up: ['浮遊', 'ruf'], big: ['巨大化', 'gran'], small: ['縮小', 'gran-'], fire: ['発火', 'ig'], burnt: ['焦げ', 'sil ig ig- sil-'], wet: ['水ぬれ', 'ak'], ice: ['凍結', 'ak ig-'], stone: ['石化', 'tera'], light: ['発光', 'lumi'], vine: ['つる', 'sil'], hurt: ['ひび', 'sana-'], pale: ['言葉を失う', '', { pale: 1 }], hid: ['影だけ', 'nil'] };
  const only = (...k) => Object.fromEntries(k.map(q => [q, SPELL[q]])), START = { normal: ['通常', ''] };
  const OWN = {
    tree: { autumn: ['紅葉', '', { season: 'autumn' }] },
    rock: { hot: ['焼け石', 'ig'], hurt: ['ひび', 'ig ak'], ...only('up', 'big', 'small', 'wet', 'ice', 'light', 'hid') },
    stone: { ...only('up'), big: ['巨大化', 'gran gran'], ...only('small'), hot: ['焼け石', 'ig'], ...only('hurt', 'wet', 'ice', 'light', 'hid') },
    bush: { bloom: ['開花', 'sil'], fire: ['燃焼', 'ig'], burnt: ['焦げ', 'sil-'], wet: ['水をすう', 'ak'], ...only('stone', 'ice', 'up', 'small', 'light', 'hid') },
    log: { fire: ['燃焼', 'ig'], burnt: ['焦げ', 'sil-'], bloom: ['花が咲いた', 'sil'], wet: ['水をすう', 'ak'], ...only('stone', 'ice', 'up', 'small', 'light', 'hid') },
    well: { empty: ['空の井戸', 'ak-'], ice: ['凍結', 'ig-'], ...only('up', 'big', 'small', 'light', 'pale', 'hid') },
    pole: { lit: ['点灯（火）', 'ig'], shine: ['点灯（光）', 'lumi'], ...only('wet', 'ice', 'stone', 'big', 'small', 'pale', 'hid') },
    signpost: { blank: ['文字が消えた', '', { pale: 1 }], ...only('up', 'big', 'small', 'fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt', 'hid') },
    pot: { wet: ['水をもらう', 'ak'], bloom: ['開花', 'sil'], fire: ['燃焼', 'ig'], burnt: ['枯れ', 'sil-'], ...only('ice', 'stone', 'up', 'small', 'light', 'hurt', 'pale', 'hid') }
  };
  const L = H.laws, parse = str => str.split(' ').filter(Boolean).map(w => ({ w: w.replace('-', ''), neg: w.endsWith('-') }));
  // 言葉の列を本編の法則へ通す。戻り値 {s, grown, pale, season, ev, bad}
  W.cast = (kind, words, extra = {}) => { const e = L.make({ ...(H.things[kind] || { tags: 'sil', size: 3 }), kind, id: kind }), ev = parse(words).map(tok => L.apply(e, tok, {})), s = Object.fromEntries(Object.entries(e.s).filter(([, v]) => v)); return { s, grown: e.size - e.size0, size: e.size, pale: !!extra.pale, season: extra.season, ev, bad: ev.some(v => L.EV[v] && L.EV[v].bad), tags: ' ' + (H.things[kind]?.tags || '') + ' ' }; };
  W.STATES = {}; const flags = {};
  for (const kind in W.KINDS) { W.STATES[kind] = {}; flags[kind] = {}; const all = { ...START, ...(OWN[kind] || only('up', 'big', 'small', 'fire', 'burnt', 'wet', 'ice', 'stone', 'light', 'hurt', 'pale', 'hid')) }; for (const st in all) { const [label, words0, extra] = all[st], words = kind !== 'chair' ? words0 : st === 'hid' ? '' : ('nil- ' + words0).trim(), f = W.cast(kind, words, extra); // いすは影だけの姿で登場する。ほかの姿は、現してから言葉をかける
      if (f.bad) continue; W.STATES[kind][st] = [label, words]; flags[kind][st] = f; } }
  W.flags = (kind, st) => flags[kind][st] || flags[kind].normal;

  // ---- 1点の見え方 ---- it ＝ {kind | who, x, y, seed, state, k, ver, role, flip, flat, still, lift}
  const dim = it => it.who ? [100, 250] : it.kind === 'tree' ? [270, 312] : A.kinds[it.kind].size;
  W.dim = dim;
  W.view = (it, t = 0) => {
    if (it.who) { const d = Folio.data[it.who]; return { s: {}, k: it.flat ? 1 : W.depth(it.y) / W.depth(580), h: 0, r: 0, tall: W.TALL * d.scale * (it.k || 1), mag: 1 }; }
    const f = W.flags(it.kind, it.state || 'normal'), s = f.s, mag = pow(W.GROW, f.grown), up = s.up ? (s.up > 1 ? 150 : 74) + (f.size > 2 ? -20 : 0) + (it.still ? 0 : sin(t * 1.7 + it.x * .01) * 9) : 0;
    return { ...f, k: (it.k || 1) * mag * (it.flat ? 1 : W.depth(it.y)), mag, h: up * (it.lift ?? 1) + (it.raise || 0) * (it.flat ? 1 : W.depth(it.y)), r: s.up && !it.still ? sin(t * 1.2 + it.x) * .07 : 0 };
  };
  W.rect = (it, t) => { const v = W.view(it, t); if (it.who) { const h = v.tall * v.k; return { x: it.x - h * .19, y: it.y - h, w: h * .38, h }; } const [w, h] = dim(it); return { x: it.x - w * v.k / 2, y: it.y - v.h - h * v.k, w: w * v.k, h: h * v.k }; };

  // 本編 shadow() と同じ影。物の影は、どの版でもこれを1回だけ描く。素材が描くのは接地のきわだけ
  W.shadow = (c, it, t) => {
    const v = W.view(it, t), r = W.rect(it, t), b = [it.who ? r.w * .92 : r.w, r.h], k = clamp(1 - v.h / 420, .4, 1), s = v.s, x = it.x, y = it.y;
    if (it.kind === 'tree' || it.raise) return; // raise ＝ 箱などの上に載せた高さ。影は素材の接地だけ
    if (s.hid) { c.fillStyle = `rgba(30,28,80,${(.42 + sin((it.still ? 0 : t) * 2 + x) * .1).toFixed(2)})`; c.beginPath(); c.ellipse(x, y + 2, max(16, b[0] * .46 * k), max(5, b[0] * .11 * k), 0, 0, 7); c.fill(); return; }
    const g = max(12, b[0] * .56 * k), glow = s.fire ? '#ff8737' : s.light ? '#ffdc6c' : null;
    if (glow) P.at(c, x, y, [1, .31], 0, () => P.glow(c, 0, 0, g * 2.8, glow, .46 * k));
    if (v.h < 18 && b[1] > 30) P.e(c, x + g * .22, y + 4, g * 1.12, g * .24, 'rgba(47,28,70,.12)', null, 0, .11);
    P.e(c, x, y + 1, g * .72, max(4, g * .16), P.a('#241534', .3 * k * k));
  };

  // ---- 色の重ね ---- 本編 tintOf と同じ順。新しい素材には、素材が描き切った旗を抜いた veil を渡す
  const tint = (s, tags, pale) => pale ? 'rgba(246,246,255,.86)' : s.stone && !tags.includes(' tera ') ? 'rgba(150,146,164,.86)' : s.burnt ? 'rgba(48,34,40,.72)' : s.stone && s.fire ? 'rgba(255,96,36,.5)' : s.ice ? 'rgba(150,214,246,.42)' : s.dim ? 'rgba(30,24,64,.6)' : s.cold ? 'rgba(130,180,235,.36)' : s.wet && !/ ak /.test(tags) ? 'rgba(70,130,210,.22)' : s.light && !/ lumi /.test(tags) ? 'rgba(255,244,170,.42)' : null;
  const lap = P.canvas(4, 4), lg = lap.getContext('2d');
  // 別の紙に描いてから色を重ねる。how＝'source-atop' は重ね塗り、'source-in' は影絵
  function dyed(c, w, h, col, how, fn) {
    const m = c.getTransform(), q = clamp(hypot(m.a, m.b), .5, 6), ww = ceil(w * 1.9 * q), hh = ceil((h * 1.7 + 50) * q), y0 = 26;
    if (lap.width < ww || lap.height < hh) { lap.width = max(lap.width, ww); lap.height = max(lap.height, hh); }
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, lap.width, lap.height); lg.save(); lg.setTransform(q, 0, 0, q, ww / 2, hh - y0 * q); fn(lg); lg.restore();
    lg.globalCompositeOperation = how; lg.fillStyle = col; lg.fillRect(0, 0, ww, hh); lg.globalCompositeOperation = 'source-over';
    c.drawImage(lap, 0, 0, ww, hh, -ww / 2 / q, y0 - hh / q, ww / q, hh / q);
  }
  const LEAF = ['#155058', '#237658', '#60ac55', '#b5df61'], AUT = ['#682d45', '#b74835', '#e77832', '#ffbc49'];
  const former = (g, it, v, t) => it.kind === 'tree' ? H.kit._tree(g, 0, 0, 1, v.season ? AUT : LEAF, it.seed || 3, {}) : H.propArt[H.things[it.kind].art || it.kind](g, { t: it.still ? 0 : t, s: v.s, d: H.things[it.kind], seed: it.seed || 0, size: 1 + v.grown, open: 0, mood: 'calm', pale: v.pale ? 1 : 0, lostC: 0 });

  // 共通の魔法演出。どちらの版でも同じ関数を通す。s は「素材がまだ描いていない旗」
  function common(c, it, v, s, t) {
    if (it.kind === 'tree') return; const d = H.things[it.kind], [w, h] = dim(it), T = it.still ? 0 : t, tags = d.tags || '';
    if (s.vine) for (let i = 0; i < 3; i++) { const y = -h * (.18 + i * .26), q = `M${-w * .5 | 0} ${y + 8 | 0}C${-w * .2 | 0} ${y - 14 | 0} ${w * .2 | 0} ${y + 18 | 0} ${w * .5 | 0} ${y - 4 | 0}`; P.p(c, q, null, P.INK, 8); P.p(c, q, null, '#5a9a4a', 4.6); P.leaves(c, 0, y, w * .5, 8, '#8acb5a', i + 2, 7, 15); }
    H.magic.surface(c, { s, d, kind: it.kind }, w, h, T);
    if (s.hurt) P.p(c, `M${-w * .12 | 0} ${-h * .8 | 0}L${w * .06 | 0} ${-h * .55 | 0}L${-w * .1 | 0} ${-h * .36 | 0}L${w * .1 | 0} ${-h * .1 | 0}`, null, 'rgba(40,20,50,.8)', 4);
    if (s.fire && !s.stone) { const n = w > 150 ? 3 : w > 90 ? 2 : 1, top = it.kind === 'pole' ? -128 : -h * .45; for (let i = 0; i < n; i++) H.beastArt.flame(c, n === 1 ? 0 : (i - (n - 1) / 2) * w * .34, top, (d.w < 60 ? .55 : 1) * (s.fire > 1 ? 1.5 : 1), T + i); }
    if (s.light && !/lumi/.test(tags)) P.glow(c, 0, -h * .5, max(w, h) * .8 + sin(T * 4) * 5, '#ffe890', .5);
  }

  // ---- 人物 ---- 刷新版の図録（Phase 2.7）をそのまま読む。止まった姿なので、同じ大きさの絵は使い回す。
  // 絵は40画素きざみの高さ px だけで決め、先に描いた大きさに左右されないようにする
  const cast = new Map(); let castPx = 0; W.castStat = () => ({ images: cast.size, bytes: castPx * 4 });
  W.clearCast = () => { cast.forEach(p => { p.cv.width = 0; }); cast.clear(); castPx = 0; };
  W.who = (c, id, x, y, h, flip, lod = 2) => {
    const m = c.getTransform(), px = clamp(round(hypot(m.a, m.b) * h / 40) * 40, 40, 1600), key = [id, px, lod].join('|'); let p = cast.get(key);
    if (!p) { const w = ceil(px * 1.1), hh = ceil(px * 1.16); while (cast.size && (cast.size >= 28 || castPx + w * hh > 24e6)) { const [k, o] = cast.entries().next().value; castPx -= o.cv.width * o.cv.height; o.cv.width = 0; cast.delete(k); } const cv = P.canvas(w, hh), g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; Folio.actor(g, id, px * .55, px * 1.1, px, { lod }); p = { cv }; castPx += w * hh; } else cast.delete(key); cast.set(key, p);
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(p.cv, -h * .55, -h * 1.1, p.cv.width * h / px, p.cv.height * h / px); c.restore();
  };

  const op = (it, v, r, o) => ({ state: r.state, up: !!v.s.up && v.h > 4 && r.up, role: it.role || (it.kind === 'tree' ? 'scenery' : 'target'), lod: o.lod ?? 2, cache: o.cache, mag: v.mag, season: v.season, haze: it.role === 'scenery' || it.kind === 'tree' ? o.air : undefined, was: it.ver === 'b', grow: it.grow, form: it.form });
  W.options = (it, o = {}, t = 0) => { const v = W.view(it, t); return op(it, v, A.resolve(it.kind, v.s, v), o); };
  W.draw = (c, it, t, o = {}) => {
    const v = W.view(it, t); if (it.who) { W.who(c, it.who, it.x, it.y, v.tall * v.k, it.flip, o.lod); return; }
    const [w, h] = dim(it), old = it.ver === 'now', T = it.still ? 0 : t, r = old ? null : A.resolve(it.kind, v.s, v), q = old ? null : op(it, v, r, o), seed = it.seed || 1, tags = v.tags;
    const art = g => { if (old) former(g, it, v, t); else { A.paint(g, it.kind, seed, q); if (!q.was) A.live(g, it.kind, seed, { ...q, t: T }); } };
    c.save(); c.translate(it.x, it.y - v.h);
    if (v.s.hid) { c.scale(v.k * (it.flip ? -1 : 1), v.k); c.globalAlpha *= .4 + sin(T * 1.6 + it.x) * .08; c.transform(1, 0, -.75, -.42, 0, 0); dyed(c, w, h, '#23205a', 'source-in', g => { if (old) former(g, it, v, t); else A.paint(g, it.kind, seed, { ...q, shadow: false, grass: false }); }); c.restore(); return; }
    if (v.r) { c.translate(0, -h * v.k / 2); c.rotate(v.r); c.translate(0, h * v.k / 2); }
    c.scale(v.k * (it.flip ? -1 : 1), v.k);
    // しげみは根もとを軸に、わずかに揺れる。石になったら止まる
    if (it.kind === 'bush' && !it.still && !v.s.stone) c.transform(1, 0, sin(t * 1.3 + it.x) * .012, 1, 0, 0);
    const col = old ? tint(v.s, tags, v.pale) : it.kind === 'tree' ? null : tint(r.veil, tags, false);
    if (col) dyed(c, w, h, col, 'source-atop', art); else art(c);
    if (r && /\b(hot|fire)\b/.test(r.state)) P.glow(c, 0, -h * .3, h * 1.15, '#ff7a2c', .1 + (.5 + .5 * sin(T * 2.1 + it.x)) * .1);
    common(c, it, v, old ? v.s : r.rest, t); c.restore();
  };

  // ---- 光 ---- 本編 lightmap() と同じ考え方。新しい街灯は、素材が渡す光源（A.lights）で照らす
  const lm = P.canvas(200, 113), lc = lm.getContext('2d');
  const lamps = (it, t) => { if (it.who || it.kind === 'tree' || it.ver === 'now') return []; const v = W.view(it, t); if (v.s.hid) return []; return A.lights(it.kind, it.seed || 1, W.options(it, {}, t)).map(l => ({ ...l, x: it.x + l.x * v.k * (it.flip ? -1 : 1), y: it.y - v.h + l.y * v.k, r: l.r * v.k, pool: (l.pool || 0) * v.k, foot: it.y })); };
  W.light = (c, id, time, items, t, w = 1600, h = 900) => {
    const amb = B.ambient(id, time), bright = []; items.forEach(it => { const v = W.view(it, t), r = W.rect(it, t), x = r.x + r.w / 2, y = r.y + r.h / 2; if (v.s.hid) return; const l = lamps(it, t); if (l.length) l.forEach(q => bright.push({ ...q, lamp: 1 })); else if (v.s.fire || v.s.light) bright.push({ x, y, r: r.w, fire: v.s.fire, light: v.s.light, size: v.size, seed: it.x }); });
    if (amb) {
      lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.fillStyle = amb; lc.fillRect(0, 0, 200, 113); lc.setTransform(200 / w, 0, 0, 113 / h, 0, 0); lc.globalCompositeOperation = 'lighter';
      const d = H.scenes[id]; if (d && !(d.out && time !== 'night')) (d.lights || []).forEach(q => P.glow(lc, q[0], q[1], q[2], q[3], .8));
      items.forEach(it => { if (it.who && ['fin', 'lotta', 'nils'].includes(it.who)) P.glow(lc, it.x, it.y - 150, 170, '#d0c4f0', .42); });
      bright.forEach(b => b.lamp ? (P.glow(lc, b.x, b.y, b.r * 2.6, b.col, .9), P.at(lc, b.x, b.foot, [1, .4], 0, () => P.glow(lc, 0, 0, b.pool * 1.5, b.col, .5))) : P.glow(lc, b.x, b.y, b.fire ? 230 + b.fire * 60 : (250 + b.size * 70) * (b.light > 1 ? 1.6 : 1), b.fire ? '#ffb060' : '#fff0c0', .9));
      c.save(); c.globalCompositeOperation = 'multiply'; c.imageSmoothingQuality = 'high'; c.drawImage(lm, 0, 0, w, h); c.restore();
    }
    const k = time === 'night' ? 1 : time === 'dusk' ? .8 : .5;
    bright.forEach(b => { if (b.lamp) { P.glow(c, b.x, b.y, b.r, b.col, b.al * k); P.at(c, b.x, b.foot + 2, [1, .26], 0, () => P.glow(c, 0, 0, b.pool, b.col, b.al * .8 * k)); } else if (amb) P.glow(c, b.x, b.y, 70 + b.r * .3, b.fire ? '#ff9040' : '#ffeaa0', .34); });
  };

  // ---- 場面 ---- trees: 背景の木・岩も新しい版に差し替えるか。bg:false なら無地に置く
  W.scene = (c, o) => {
    const { id, time, items, t, lod, cache, fresh = true, q = 1, bg = true } = o, b = bg && B.board(id, fresh, q), d = H.scenes[id];
    if (b) { c.drawImage(b.a, 0, 0, 1600, 900); if (d.anim) { c.save(); d.anim(c, t); c.restore(); } }
    const list = items.slice().sort((a, z) => a.y - z.y); list.forEach(it => W.shadow(c, it, t)); list.forEach(it => W.draw(c, it, t, { lod, cache, air: B.AIR[id] }));
    W.light(c, id, time, items, t); if (b) c.drawImage(b.f, 0, 0, 1600, 900);
  };
  W.clearBoards = B.clearBoards; W.AIR = B.AIR; W.ambient = B.ambient; Object.defineProperty(W, 'boardBytes', { get: () => B.boardBytes });
  Object.assign(B.AIR, { village: '#93a884', class: '#c2b49a' });
})(ObjectArt, HV);
