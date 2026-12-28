/* 凍った姿（Phase 3.0-F）。どの材質でも、次の5つを同じ手つきで付ける。
     1 寒色の輪郭 … 線の色を青へ寄せる
     2 白い霜     … 上を向いた縁に、短い針の並ぶ霜。輪郭から作るので、葉先にも樽の縁にも同じように付く
     3 氷の結晶   … 角ばった柱の束を足もとと肩に。色が分からなくても、小さくても、形で「凍った」と読める
     4 氷の反射   … 斜めに2本ならぶ細い照り
     5 冷たい色調 … 明るさはそのまま、色味だけを冷やす
   材質ごとの違いは SPEC の mat と、soul（もとの色を残す割合）・needle（霜の長さ）・extra（材質固有の描き足し）で決める。
   物は氷の塊に閉じ込めない。氷塊は、生き物が動けなくなる合図（共通演出の担当）として残しておく。 */
(A => {
  'use strict';
  const { rng, clamp, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, { shape: patch, el, line: rule } = M;
  const { sin, cos, PI, max, min, hypot, abs, round, pow } = Math, F = A.frost = {};
  F.COLD = { line: '#2d6794', deep: '#4f97c8', mid: '#9fd4ec', pale: '#d9f3fb', white: '#f8ffff' };

  /* 材質の受け止め方。soul ＝もとの色を残す割合、needle ＝霜の針の長さ、band ＝霜の帯の厚さ、chill ＝冷やす強さ（自然物用） */
  F.MAT = {
    wood: { name: '木', soul: .62, needle: 4.4, band: 1.5, note: '木目と板の色を残し、上の面と端に薄い霜' }, leather: { name: '革', soul: .6, needle: 3.6, band: 1.3, note: '革の色を残し、縫い目と角に霜' }, paper: { name: '紙・布', soul: .5, needle: 3.2, band: 1.2, note: '縁の霜。ページは固まって動かない' },
    bark: { name: '丸太・樹皮', chill: .1, tint: .16, soul: .6, needle: 4.4, band: 1.8, note: '木目と樹皮のすじを残し、上の面に霜、枝と端の下につらら' },
    metal: { name: '金属', soul: .34, needle: 3, band: 1.1, note: '青い反射と、下の縁の小さなつらら' }, clay: { name: '素焼き・陶器', soul: .5, needle: 3.4, band: 1.3, note: '表面の曇り。中の土や飲み物も凍る' }, glass: { name: '硝子', soul: .1, needle: 3.4, band: 1.3, note: '曇りと霜。水は白い割れ筋と気泡を閉じこめて凍る' },
    stone: { name: '石', chill: .17, tint: .3, soul: .5, needle: 5.4, band: 2, note: '上の面に霜、割れ目と段に氷、凹凸に沿った結晶' }, plant: { name: '植物', chill: .15, tint: .24, soul: .4, needle: 3.8, band: 1.4, note: '葉と枝の形を保ち、葉先と縁が白い' }, wicker: { name: '編んだ枝', soul: .55, needle: 3.4, band: 1.2, note: '編み目の凹凸に霜' }, bone: { name: '骨', soul: .4, needle: 3, band: 1.1, note: '細い骨の上の縁に霜' }
  };
  /* 種類ごとの指定。ice＝結晶の束 [x, y, 大きさ, 傾き]、glint＝反射 [x, y, 長さ]、foot＝足もとの氷の半幅（机の上や空中では付かない） */
  const S0 = (mat, ice, glint, foot, extra, bloom) => ({ mat, ice, glint, foot, extra, bloom }); // bloom ＝これより上は草花。姿勢が変わるので、もとの色を重ねない
  F.SPEC = {
    rock: S0('stone', [[-50, 4, 15, -.3], [40, 6, 11, .28]], [[-24, -52, 17]], 66), stone: S0('stone', [[-26, 5, 10, -.3], [23, 6, 7.5, .3]], [[-13, -30, 10]], 36), bush: S0('plant', [[-42, 6, 10, -.3], [36, 7, 12, .28]], [], 54), log: S0('bark', [[-62, 7, 9, -.3], [58, 8, 12, .3]], [[-20, -22, 9]], 86), tree: S0('plant', [], [], 0),
    crate: S0('wood', [[-29, 3, 10, -.32], [25, 4, 8, .3]], [[-18, -40, 11], [18, -14, 8]], 36), barrel: S0('wood', [[-21, 4, 10, -.34], [20, 5, 7.5, .3]], [[-17, -44, 13]], 32), barrels: S0('wood', [[-74, 4, 16, -.3], [70, 5, 12, .3]], [[-58, -40, 13], [-20, -106, 13]], 86), chair: S0('wood', [[-28, 2, 9, -.3], [20, 4, 7, .3]], [[-2, -90, 11]], 32),
    cart: S0('wood', [[-50, 5, 11, -.3], [58, 6, 8, .3]], [[-20, -32, 9]], 64), signpost: S0('wood', [[-8, 5, 10, -.4], [9, 5, 8, .34]], [[-28, -76, 10], [18, -52, 9]], 24), broom: S0('wood', [[-14, 3, 8, -.3], [15, 4, 6.5, .3]], [[1, -96, 9]], 22), ladder: S0('wood', [[-19, 2, 11, -.24], [21, 3, 8, .24]], [[-13, -100, 14]], 30),
    book: S0('paper', [[-38, 2, 7.5, -.4], [38, 3, 6.5, .4]], [[-26, -26, 9]], 44), bookpile: S0('paper', [[-38, 3, 9, -.34], [33, 4, 7.5, .3]], [[-26, -42, 10]], 42), dict: S0('paper', [[-46, 3, 10, -.32], [46, 4, 8, .3]], [[-48, -60, 12]], 48), kite: S0('paper', [], [[-22, -8, 13]], 0), basket: S0('wicker', [[-31, 3, 9, -.34], [30, 4, 7.5, .32]], [[-20, -14, 8]], 36), trunk: S0('leather', [[-42, 3, 10, -.32], [37, 4, 8, .32]], [[-26, -36, 11], [20, -14, 8]], 46),
    pole: S0('metal', [[-15, 4, 12, -.3], [15, 5, 9, .3]], [[-6, -70, 15], [-9, -136, 10]], 24), rlamp: S0('metal', [[-17, 3, 8, -.34], [18, 3, 6.5, .34]], [[-10, -33, 9]], 24), candle: S0('metal', [[-15, 1, 6.5, -.36], [15, 2, 5, .3]], [[-4, -28, 7]], 21), well: S0('stone', [[-52, 5, 14, -.3], [48, 6, 10, .28]], [[-36, -22, 11]], 62),
    pot: S0('clay', [[-15, 3, 8, -.34], [16, 4, 6, .3]], [[-10, -26, 9]], 23, null, -35), teacup: S0('clay', [[-24, 0, 6, -.4], [22, 1, 5, .36]], [[-10, -18, 7]], 0), globe: S0('metal', [[-25, 2, 9, -.32], [24, 3, 7, .3]], [[-14, -62, 13]], 32), bowl: S0('glass', [[-22, 2, 8, -.34], [22, 3, 6.5, .32]], [], 30), dragonbone: S0('bone', [[-38, 2, 9, -.32], [40, 3, 7, .3]], [[-26, -4, 9]], 42), flowerbed: S0('stone', [[-70, 2, 11, -.32], [68, 3, 9, .3]], [[-48, -8, 9]], 80, null, -16)
  };
  F.SPEC.lamp = F.SPEC.pole; F.SPEC.oldlamp = F.SPEC.rlamp; F.SPEC.roofkite = F.SPEC.kite; F.SPEC.dictink = F.SPEC.dict;

  // 結晶の束。中央の高い柱と、左右の低い柱。面は明・中・暗の3つ
  F.crystal = (g, x, y, s, tilt = 0, seed = 1) => {
    const R = rng(seed, 361), C = F.COLD, one = (dx, h, w, a) => { const top = h * R.in(.22, .3), f = (u, v) => { const X = u * w, Y = -v; return [x + dx + X * cos(a) - Y * sin(a), y + X * sin(a) + Y * cos(a)]; }, L = [f(-1, 0), f(-1, h - top), f(-.15, h), f(1, h - top * 1.25), f(1, 0)], p = patch(L); stroke(g, p, C.line, max(1.1, s * .1)); fill(g, p, C.mid); fill(g, patch([f(-1, 0), f(-1, h - top), f(-.15, h), f(-.2, h - top * 1.5), f(-.3, 0)]), C.white); fill(g, patch([f(.35, 0), f(.3, h - top * 1.7), f(-.15, h), f(1, h - top * 1.25), f(1, 0)]), C.deep); fill(g, patch([f(.35, 0), f(.42, h - top * 1.9), f(1, h - top * 1.3), f(1, 0)]), mix(C.deep, C.mid, .35)); };
    const k = tilt < 0 ? -1 : 1; one(-k * s * .42, s * .62, s * .17, tilt - k * .34); one(k * s * .44, s * .72, s * .18, tilt + k * .3); one(0, s * 1.22, s * .23, tilt * .5); if (s > 8) one(k * s * .8, s * .4, s * .13, tilt + k * .62); one(-k * s * .16, s * .5, s * .15, tilt - k * .1);
  };
  F.glint = (g, [x, y, l], k = 1) => { g.fillStyle = '#ffffff'; g.beginPath(); sliver(g, x - l * .34, y + l * .5, x + l * .34, y - l * .5, 1.25 * k); sliver(g, x - l * .02, y + l * .5, x + l * .42, y - l * .16, .8 * k); g.fill(); };

  // 足もとの氷。角ばった薄い板
  const sheet = (g, w, seed) => { const R = rng(seed, 362), n = 14, q = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = i % 2 ? R.in(.98, 1.12) : R.in(.8, .92); return [2 + cos(a) * w * k, 5.5 + sin(a) * max(5, w * .105) * k]; }), p = patch(q); fill(g, p, '#a9dcf0b8'); stroke(g, p, '#f4feffd8', 1); clip(g, p, () => { g.fillStyle = '#ffffffb0'; g.beginPath(); for (let i = 0; i < 5; i++) { const x = R.pm(w * .8); sliver(g, x, 9 + R.pm(2), x + w * R.in(.12, .26), 5 + R.pm(2), .8); } g.fill(); }); };

  /* 紙 p（もう素材の絵が入っている）を凍らせる。
     warm … 凍る前の同じ姿を描く関数。色味を戻すのに使う（自然物では使わず、chill で冷やす） */
  F.apply = (S, p, kind, G, o, warm) => {
    const spec = F.SPEC[kind], m = F.MAT[spec.mat], lod = o.lod ?? 2, table = /table/.test(o.form || ''), aloft = !!o.up, tiny = /small/.test(o.form || ''), mag = pow(o.mag || 1, .4), k = (tiny ? 1.5 : 1) / mag, seed = (G.seed || 1) * 7 + kind.length, R = rng(seed, 363), base = aloft || kind === 'kite' ? 60 : -1;
    if (m.chill && !F.CRAFT.has(kind)) { S.wash(p, '#8ecbee', 'source-atop', m.chill); const e = S.page(1); S.lay(e, p); S.wash(e, '#5aa2d2', 'color', m.tint); S.lay(e, p, 'destination-in'); S.lay(p, e, 'source-atop'); }
    else if (warm && m.soul) { const e = S.page(1); warm(e.g); if (spec.bloom) S.on(e, 'destination-out', 1, g => { g.fillStyle = '#000'; g.fillRect(-900, -900, 1800, 900 + spec.bloom); }); S.lay(e, p, 'destination-in'); S.lay(p, e, 'color', m.soul); }
    // 上を向いた縁の霜。帯と、長さの違う針
    const e = S.page(1); A.studio.edge(S, e, p, 0, m.band * k * 1.15, null, base);
    if (lod) { const n = S.page(2), b = S.box, w = b.x1 - b.x0; A.studio.edge(S, n, p, 0, m.needle * k, null, base); S.on(n, 'destination-in', 1, g => { g.fillStyle = '#000'; g.beginPath(); for (let x = b.x0; x < b.x1; x += R.in(1.9, 3.9) * k) { const t = R.in(.45, 1.05) * k; g.rect(x, b.y0 - 20, t, b.y1 - b.y0 + 90); } g.fill(); }); S.lay(e, n); void w; }
    S.wash(e, F.COLD.white, 'source-in'); const sh = S.page(2); S.lay(sh, e); S.wash(sh, F.COLD.deep, 'source-in'); S.lay(p, sh, 'source-atop', .5, .25, .9 * k); S.lay(p, e, 'source-atop', .95);
    if (EXTRA[kind]) EXTRA[kind](S, p, G, o, R, k);
    if (lod) S.on(p, 'source-atop', .88, g => spec.glint.forEach(q => F.glint(g, q, k)));
    if (!aloft && !table) { if (spec.foot) S.on(p, 'destination-over', 1, g => sheet(g, spec.foot, seed)); } if (!aloft) S.on(p, 'source-over', 1, g => spec.ice.forEach(([x, y, s, a], i) => F.crystal(g, x, table ? min(y, 1) : y, s * (tiny ? 1.35 : 1), a, seed + i)));
    else S.on(p, 'source-over', 1, g => spec.ice.slice(0, 1).forEach(([x, y, s]) => F.crystal(g, x * .82, -(S.box.y0 * -.02) + y - 4, s * .8, PI * .86, seed)));
  };
  F.CRAFT = new Set(['well', 'flowerbed']); // 石でも、3.0-D・3.0-E が自分の氷を描く物

  // ---- 材質固有の描き足し ----
  const icicles = (g, R, list, k = 1) => { for (const [x, y, l] of list) { const w = 1.5 * k, h = l * k; g.fillStyle = F.COLD.deep; g.beginPath(); g.moveTo(x - w - .5, y); g.lineTo(x, y + h + .9); g.lineTo(x + w + .5, y); g.fill(); g.fillStyle = F.COLD.pale; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - .1, y + h); g.lineTo(x + w * .35, y); g.fill(); } void R; };
  const EXTRA = {
    // 岩：上を向いた面に霜がつもり、段と溝に氷が入る
    rock(S, p, G, o, R) { S.on(p, 'source-atop', 1, g => { G.main.faces.filter(f => f.n[1] > .5).forEach(f => { const y1 = f.b[3], y0 = f.b[1], n = 9, q = []; for (let i = 0; i <= n; i++) q.push([lerp(f.b[0], f.b[2], i / n), lerp(y0, y1, .72) + (i % 2 ? R.in(1, 6) : -R.in(0, 3))]); clip(g, pathOf(k => A.poly(k, f.path)), () => { g.fillStyle = '#eefbffd8'; g.beginPath(); g.moveTo(f.b[0] - 2, y0 - 4); q.forEach(t => g.lineTo(...t)); g.lineTo(f.b[2] + 2, y0 - 4); g.fill(); }); }); G.main.edges.filter(e => e.l > 14).slice(0, 9).forEach(e => { const a = e.q[0], z = e.q[e.q.length - 1]; if (abs(z[0] - a[0]) < abs(z[1] - a[1]) * .5) return; const q = e.q.map((t, i) => [t[0], t[1] - .6 - (i % 2 ? .8 : 0)]); rule(g, q, '#f4feffd0', 1.5); }); G.ledges.forEach(L => { rule(g, L.q, F.COLD.white, 2.2); icicles(g, R, L.q.slice(0, 3).map(t => [t[0], t[1] + .6, R.in(3, 6)])); }); if (G.cut) { const x = G.cut.x; rule(g, [[x, -G.h - 2], [x + G.cut.k * .3, -G.h * .74], [x + G.cut.k * .5, -G.h * .5]], '#c9ecf8', 3); rule(g, [[x - .8, -G.h - 2], [x + G.cut.k * .3 - .8, -G.h * .74], [x + G.cut.k * .5 - .6, -G.h * .5]], F.COLD.white, 1.2); } }); },
    stone(S, p, G, o, R) { S.on(p, 'source-atop', 1, g => { const { w, h } = G, q = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; q.push([u * w * .46, -h * .78 + u * u * h * .32 + (i % 2 ? R.in(1.5, 6) : 0) + 6]); } g.fillStyle = '#eefbffd0'; g.beginPath(); g.moveTo(-w, -h - 10); q.forEach(t => g.lineTo(...t)); g.lineTo(w, -h - 10); g.fill(); }); },
    // 葉：1枚ずつ、上側の半分と葉先だけを白くする
    bush(S, p, G, o, R, k) { S.on(p, 'source-atop', 1, g => { const lod = o.lod ?? 2, tip = (f, w) => { const ca = cos(f.a), sa = sin(f.a), up = ca >= 0 ? -1 : 1, nx = -sa * up, ny = ca * up, L = f.l; g.moveTo(f.x + ca * L * .28 + nx * L * .16, f.y + sa * L * .28 + ny * L * .16); g.quadraticCurveTo(f.x + ca * L * .62 + nx * L * w, f.y + sa * L * .62 + ny * L * w, f.x + ca * L * 1.02, f.y + sa * L * 1.02); g.quadraticCurveTo(f.x + ca * L * .6 + nx * L * .1, f.y + sa * L * .6 + ny * L * .1, f.x + ca * L * .28 + nx * L * .16, f.y + sa * L * .28 + ny * L * .16); }; g.fillStyle = '#d5f1fbd8'; g.beginPath(); G.tufts.forEach(t => { if (t.light < -.5) return; t.leaves.forEach(f => { if (f.keep < (t.light > .1 ? .5 : .24)) tip(f, .4); }); }); g.fill(); if (lod) { g.fillStyle = F.COLD.white; g.beginPath(); G.hero.forEach(f => tip(f, .46)); g.fill(); } G.lobes.forEach(l => { const y = l.y - l.b * .98; M.frost(g, R, [[l.x - l.a * .5, y + 3, l.x + l.a * .42, y + 2.4]], [], .8 * k); }); }); },
    // 丸太：上の面に霜がつもり、樹皮のすじは残す。枝と端の下につらら
    log(S, p, G, o, R, k) { S.on(p, 'source-atop', 1, g => { const tops = []; for (let i = 0; i < 6; i++) { const a = G.at(.03 + i * .155), b = G.at(.03 + (i + .82) * .155); tops.push(a[0] < b[0] ? [a[0], a[1] - a[2] * .9, b[0], b[1] - b[2] * .9] : [b[0], b[1] - b[2] * .9, a[0], a[1] - a[2] * .9]); } M.frost(g, R, tops, [], 1.25); const f = G.face; g.strokeStyle = '#eefbffb8'; g.lineWidth = 1.3; [.86, .58].forEach(r => { g.beginPath(); g.ellipse(f.x, f.y, f.rx * r, f.ry * r, 0, PI * .95, PI * 1.9); g.stroke(); }); }); S.on(p, 'source-over', 1, g => { const f = G.face, l = [[f.x - f.rx * .4, f.y + f.ry * .86, 5], [f.x + f.rx * .1, f.y + f.ry * .95, 7]]; if (o.up) icicles(g, R, [...l, ...[.2, .4, .6].map(u => { const q = G.at(u); return [q[0], q[1] + q[2] - 1, R.in(5, 10)]; })], k); G.stubs.filter(s => !s.limb).forEach(s => { const t = s.line[s.line.length - 1]; icicles(g, R, [[t[0], t[1] + t[2] * .7, R.in(4, 7)]], k); }); }); }
  };
  void clamp; void el; void alpha; void min; void hypot; void round;
})(ObjectArt);
