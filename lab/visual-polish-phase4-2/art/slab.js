/* 橋のかけら。三百年前に落ちた石橋の、床のひとかけ。
   上の面には橋と同じ敷石の目地と、欄干を立てた四角い穴。左は割れ口、右は切り石のまま残った端。
   水ぎわは黒くぬれ、苔がつく。流れの白波と、水に沈んだ下半分は、川の側（gorge.js）が受け持つ。
   浮くと、アーチの丸みが残った裏側が見える。大きくすると、これだけで橋になる。 */
(A => {
  'use strict';
  const V = A.vivid, M = A.matter, { rng, lerp, mix, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, { el, line, shape, at, lin } = M, { sin, cos, PI, max, min, abs, round } = Math, C = A.frost.COLD;
  // 左が沈み、右が持ち上がった平たい石。割れ口はかくかくと欠ける
  const TOP = [[-58, -14], [-49, -21], [-52, -25], [-36, -29.5], [-27, -28], [-14, -36], [9, -39.5], [19, -37], [38, -40], [47, -35], [58, -30], [53, -24], [58, -18.5], [36, -13], [27, -14.5], [9, -7.5], [-13, -5.4], [-22, -7.4], [-41, -5]];
  const FACE = [[-58, -14], [-41, -5], [-22, -7.4], [-13, -5.4], [9, -7.5], [27, -14.5], [36, -13], [58, -18.5]], LOW = [[58, 1], [49, 5.4], [36, 8], [22, 9], [7, 11.4], [-12, 10.4], [-27, 8.6], [-42, 5], [-54, -1]], yb = x => { for (let i = 1; i < FACE.length; i++) if (x <= FACE[i][0]) return lerp(FACE[i - 1][1], FACE[i][1], (x - FACE[i - 1][0]) / (FACE[i][0] - FACE[i - 1][0])); return FACE[7][1]; };
  const shapeOf = A.memo(seed => { const R = rng(seed, 4401); return { seed, phase: R() * 6, box: { x0: -72, x1: 74, y0: -58, y1: 46 } }; });
  // 番号2は一層の「ふくらんだ小石」。橋の個体とは輪郭も裏面も異なる。
  function pebble(c,S,st,R) {
    const s=S('slate'), ink=S.line('stone');
    const round=V.closed([[-54,-16],[-43,-39],[-21,-48],[5,-51],[31,-46],[50,-32],[56,-12],[45,-2],[22,3],[-10,4],[-39,1]]);
    if (!S.up&&S.role!=='none') el(c,2,3,54,7,alpha('#171529',.46));
    if (S.lw)stroke(c,round,ink,S.lw*1.3);
    const light=c.createRadialGradient(-22,-43,4,-12,-38,57);
    for (const [i,v] of [[0,4.8],[.44,3.5],[.73,2.6],[.93,1.1],[1,.8]])light.addColorStop(i,at(s,v));
    fill(c,round,light);
    clip(c,round,()=>{
      for (const [y,w] of [[-9,4],[-3,1.6],[-41,1.8]]) {
        const a=[[-54,y-9],[-38,y-2],[-13,y],[37,y-7],[61,y-19]];
        line(c,a,alpha(at(s,1),.55),w+2,true);
        line(c,a,alpha(at(S('lime'),4.5),.76),w,true);
      }
      if(S.lod)V.grain(c,R,{x0:-56,x1:56,y0:-50,y1:3},127,[alpha(at(s,1),.48),alpha(at(s,5),.75)],1.3);
      // 触れる前から、中央に彫った一字と、その下の光る縁が見える。
      const glyph=new Path2D('M12 2.5L22 20.5H2ZM12 11.5l4.3 7h-8.6Z');
      c.save(); c.translate(-14,-37); c.scale(1.2,1.2);
      stroke(c,glyph,at(s,4.9),3.1); c.translate(-.6,-1.2);
      stroke(c,glyph,at(s,.5),2.5);c.restore();
      if(S.hurt)M.crack(c,R,-26,-50,5,6,3.6,s);
      if(S.wet)M.sheen(c,[[-33,-26,12,1,-.5],[24,-16,10,1.3,-.3]]);
    });
    const edge=[[-45,-36],[-25,-47],[-4,-50],[21,-49],[39,-41]];
    if(S.ice)V.rime(c,R,edge,5);
    if(st.has('bloom')||st.has('vine'))V.ivy(c,S,edge,R,{bloom:st.has('bloom'),r:5,hang:14});
  }
  function draw(c, G, o = {}) {
    if(G.seed===2)return pebble(c,M.skin(o),V.words(o.state),rng(G.seed,4402));
    const S = M.skin(o), st = V.words(o.state), { lod, lw } = S, s = S('sand'), ink = S.line('stone'), R = rng(G.seed, 4402), top = shape(TOP), fr = shape([...FACE, ...LOW]), up = S.up;
    if (!up && S.role !== 'none') { if (S.ice) collar(c, S, R); else el(c, 3, 7, 59, 6.6, '#1f2f5c5c'); }
    if (up) under(c, S, s, ink, R);
    // ---- 前の面 ---- 床石の小口と、その下の切り石。左は割れて、芯の割栗石が見える
    if (lw) stroke(c, fr, ink, lw * 1.1); fill(c, fr, lin(c, 0, -18, 0, 12, at(s, 2.8), at(s, 1.9), at(s, .9)));
    clip(c, fr, () => {
      if (!lod) return; const xs = [-30, -13, 9, 27, 43, 60];
      for (let i = 0; i < 5; i++) { const a = xs[i], b = xs[i + 1], h = 9; V.block(c, [[a, yb(a)], [b, yb(b)], [b, yb(b) + h], [a, yb(a) + h]], s, [2.9, 3.4, 3, 2.7, 2.2][i], R, { k: .8, ink: alpha(ink, .8), lw: 1 }); }
      const x2 = [-26, -3, 18, 35, 60]; for (let i = 0; i < 4; i++) { const a = x2[i], b = x2[i + 1]; V.block(c, [[a, yb(a) + 9], [b, yb(b) + 9], [b, yb(b) + 26], [a, yb(a) + 26]], s, [2, 2.4, 2, 1.6][i], R, { k: .8, ink: alpha(ink, .75), lw: 1 }); }
      fill(c, shape([[-60, -18], [-41, -6], [-30, -7], [-26, 12], [-60, 8]]), alpha(at(s, .6), .6)); for (const [x, y, w, h] of [[-50, -4, 9, 7], [-41, 0, 10, 7], [-34, -2, 7, 6], [-34, 5, 10, 6], [-47, 3, 8, 5]]) V.block(c, [[x - w * .5, y - h * .3], [x + w * .3, y - h * .55], [x + w * .55, y + h * .3], [x - w * .3, y + h * .5]], s, 1.9 + R.pm(.5), R, { ink: alpha(ink, .85), lw: .9, k: .6 });
      if (!S.pale && !S.stone) { c.fillStyle = lin(c, 0, -4, 0, 11, alpha('#1f3558', 0), alpha('#1f3558', up ? .3 : .62)); c.fillRect(-64, -6, 130, 20); if (!up) line(c, [[-54, -5], [-42, 1], [-27, 4.6], [-12, 6.6], [7, 7.4], [22, 5], [36, 4], [49, 1.4], [58, -3]], alpha('#dffcff', .6), 1, true); } // ぬれた帯
    });
    // ---- 上の面 ----
    if (lw) stroke(c, top, ink, lw); fill(c, top, lin(c, -50, -34, 50, -8, at(s, 4.9), at(s, 4.5), at(s, 3.7)));
    clip(c, top, () => {
      if (!lod) return; V.grain(c, R, { x0: -56, x1: 58, y0: -40, y1: -5 }, 60, [alpha('#ffffff', .5), alpha(at(s, 2), .32), alpha(at(s, 3.2), .4)], 1.1);
      fill(c, shape([[-14, -36], [9, -39.5], [15, -23], [-9, -20]]), alpha(at(s, 5), .5)); fill(c, shape([[15, -23], [58, -26], [58, -14], [27, -14.5], [20, -12]]), alpha(at(s, 2.4), .34)); fill(c, shape([[-62, -20], [-32, -18], [-22, -6], [-62, -4]]), alpha(at(s, 2.4), .26));
      for (const q of [[[-27, -28], [-32, -18], [-22, -7]], [[-14, -36], [-9, -20], [-13, -5]], [[9, -39.5], [15, -23], [20, -11]], [[38, -40], [40, -25], [36, -13]], [[-60, -21], [-32, -18], [-9, -20], [15, -23], [40, -25], [60, -28]]]) { line(c, q, alpha(at(s, .7), .85), 1.4); line(c, q.map(([x, y]) => [x + 1, y + .9]), alpha(at(s, 5), .85), .8); }
      M.crack(c, R, -47, -17, -31, -10, 1.6, s); V.nick(c, 17, -11, 4, -3, s, 3); V.nick(c, -29, -6, 3.6, -2.6, s, 3);
    });
    if (lod) line(c, FACE.map(([x, y]) => [x, y + .7]), alpha(at(s, 5), .95), 1.2);
    stub(c, S, s, ink, R);
    if (lod && !S.stone && !S.pale) { const m = S('moss'); V.moss(c, R, -50, -11, 8, 4.6, m, 8); V.moss(c, R, 53, -16, 7, 4.4, m, 8); V.moss(c, R, -20, 6.6, 11, 3.8, m, 9); V.moss(c, R, 30, 5.6, 10, 3.8, m, 8); if (!S.ice && !S.burnt) { A.tuft(c, -42, -26, 11, S('leaf').slice(1, 5), R, 5); A.tuft(c, 21, -36, 8, S('leaf').slice(1, 5), R, 4); } }
    if (S.wet && lod) M.sheen(c, [[-24, -24, 10, 1, -.2], [-4, -29, 13, 1.1, -.1], [22, -20, 10, .9, -.1], [-4, 0, 6], [24, -4, 7], [44, -6, 6]]);
    if (st.has('bloom') || st.has('vine')) V.ivy(c, S, [[-56, -13], [-40, -9], [-22, -11], [-8, -8], [10, -11], [28, -16], [44, -17], [57, -23]], R, { bloom: st.has('bloom'), r: 5.4, hang: 14 });
    if (S.hurt) { M.crack(c, R, 0, -38, 12, 9, 4.6, s); M.crack(c, R, 9, -18, 40, -22, 2.4, s); }
    if (S.ice) frozen(c, S, R, up);
    if (st.has('hot')) { clip(c, fr, () => { c.fillStyle = lin(c, 0, -18, 0, 12, '#ff7a2610', '#ff5a1cb0'); c.fillRect(-64, -30, 130, 44); }); clip(c, top, () => { c.fillStyle = '#ff9a3a4a'; c.fillRect(-64, -46, 130, 44); for (const q of [[[-60, -21], [-32, -18], [-9, -20], [15, -23], [40, -25], [60, -28]], [[9, -39.5], [15, -23], [20, -11]], [[-14, -36], [-9, -20], [-13, -5]]]) { line(c, q, '#ff7a26', 2.4); line(c, q, '#ffe07a', 1.1); } }); }
  }
  // 欄干の柱の根元。両岸に残る柱と同じ切り石で、途中から折れている
  function stub(c, S, s, ink, R) {
    const { lw, lod } = S, base = [[28, -33], [48, -34.5], [50, -28], [30, -26.4]], top2 = [[31, -37.5], [45.4, -38.6], [48, -34.4], [28, -33]]; el(c, 43, -26.4, 13, 2.6, alpha(at(s, .4), .4)); if (lw) { stroke(c, shape(base), ink, lw); stroke(c, shape(top2), ink, lw); } V.block(c, base, s, 3.2, R, { k: .7 }); fill(c, shape(top2), at(s, 4.6));
    const sh = [[31.4, -36], [31, -51], [35, -49.6], [38, -53], [41.4, -47.4], [46, -45], [46.4, -37]]; if (lw) stroke(c, shape(sh), ink, lw); fill(c, shape(sh), lin(c, 31, 0, 47, 0, at(s, 4.4), at(s, 3), at(s, 1.6))); if (lod) { fill(c, shape([[31, -51], [35, -49.6], [38, -53], [41.4, -47.4], [46, -45], [43, -42.6], [38.4, -44.6], [35, -45.6]]), at(s, 5)); line(c, [[36.4, -43], [36.4, -37.4]], alpha(at(s, 5), .7), .8); }
  }
  // 裏側。アーチの丸みと、くだけた石
  function under(c, S, s, ink, R) {
    const q = [[-52, -4], [-43, 12], [-33, 10], [-25, 23], [-11, 19], [-2, 31], [10, 22], [21, 25], [31, 13], [43, 12], [55, -2]], p = shape(q); if (S.lw) stroke(c, p, ink, S.lw); fill(c, p, lin(c, 0, 0, 0, 28, at(s, 1.8), at(s, .6))); if (!S.lod) return;
    clip(c, p, () => { for (let i = 0; i < 7; i++) { const x = -42 + i * 15; V.block(c, [[x - 7, 5], [x + 6, 4], [x + 4, 16 + R.pm(3)], [x - 5, 15 + R.pm(3)]], s, 1.6 + R.pm(.4), R, { ink: alpha(ink, .7), k: .7 }); } }); const g = S.pale || S.stone || S.ice ? s : S('moss'); for (const [x, y, l] of [[-32, 11, 14], [-12, 19, 11], [12, 21, 16], [33, 12, 12]]) line(c, [[x, y], [x + 1.4, y + l * .5], [x - .4, y + l]], at(g, 1.8), 1.8, true);
  }
  // 水ぎわに張った薄氷
  function collar(c, S, R) { const ring = V.shore(V.arc(2, 5, 66, 11, 0, TAU, 18).slice(0, 18), R, 1.8); V.icing(c, S, ring, R, { thick: 2, plates: 6, cracks: 3 }); el(c, 3, 6, 57, 6, alpha(C.line, .5)); }
  function frozen(c, S, R, up) {
    if (S.lod) { const p = shape(TOP); clip(c, p, () => { c.fillStyle = lin(c, -50, -40, 50, -10, '#ffffffb8', '#e6f8ff40', '#bfe6f868'); c.fillRect(-64, -46, 130, 44); for (let i = 0; i < 30; i++) el(c, R.pm(54), R.in(-39, -6), R.in(.8, 3.4), R.in(.5, 1.2), '#ffffffc8'); }); }
    V.rime(c, R, [[-52, -25], [-36, -29.5], [-27, -28], [-14, -36], [9, -39.5], [19, -37], [28, -37.4]], 3.4); V.rime(c, R, [[31, -51], [38, -52.4], [46, -45]], 4); V.rime(c, R, [[28, -32.6], [48, -34]], 2.4); V.rime(c, R, FACE, 4.8);
    V.drips(c, [[-46, -3, 8, 1.5], [-35, -2, 12, 2], [-22, -3, 9, 1.5], [-9, -1, 14, 2.2], [4, -2, 9, 1.4], [17, -6, 15, 2.2], [30, -9, 11, 1.7], [42, -10, 16, 2.2], [53, -13, 11, 1.7]]); if (up) V.drips(c, [[-25, 21, 14, 2.2], [-2, 29, 17, 2.6], [21, 23, 13, 2.1]]);
  }
  function live(c, G, o = {}) { const S = M.skin(o), t = (o.calm ? 1.4 : o.t || 0) + G.phase; if (!S.lod || S.pale) return; if(G.seed===2){ if(S.ice)V.twinkle(c,[[-22,-46,6],[25,-46,4]],t,o.calm); return; } if (S.ice) return V.twinkle(c, [[-26, -30, 5.5], [38, -54, 6], [8, -16, 4.5]], t, o.calm); if (S.up && !S.stone) for (let i = 0; i < 5; i++) { const k = (t * .62 + i * .23) % 1, x = [-32, -12, -2, 12, 33][i], y = [25, 30, 32, 37, 24][i]; V.drop(c, x, y + k * k * 34, 1.9 * (1 - k * .3), min(1, (1 - k) * 2)); } }
  const anchors = () => ({ top: [0, -22], tip: [58, -24], left: [-55, -18], post: [38, -44] });
  V.add({ id: 'slab', name: '橋のかけら', size: [110, 60], shape: shapeOf, draw, live, anchors, face: [-6, -13, { k: 1, gap: 9, mouth: 8 }], box: G => G.box, states: { normal: '通常', wet: 'ぬれた', ice: '凍った', 'vine+bloom': '草の魔法', hot: '焼けた石', hurt: '割れた' } }, {
    takes: V.skins([V.own('pale'), V.own('burnt'), V.own('ice'), ['hot', s => s.fire, ['fire']], V.own('wet')], [['native', s => s.stone, ['stone']], ['bloom', s => s.flower, ['flower']], ['vine', s => s.vine || s.plant, ['vine']]]),
    hit: 'top', why: 'ひとりが立てる石。大きくすると一段で 1.46 倍になり、二段で川幅のほとんどを覆う', touch: [{ part: '上の面', at: [0, -22], body: [.05, .14], use: '乗る', by: 'pose' }]
  });
})(ObjectArt);
