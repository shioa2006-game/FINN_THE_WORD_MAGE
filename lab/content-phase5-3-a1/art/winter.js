/* 冬だけのもの。雪と氷は、凍っているのが普通（cold）で、とけると melt。
   霜の窓・噴水・氷の柱には、おなじ字（ミラ）が一つずつ かくれている。字は花や泡にまぎれるが、線がそこだけ まっすぐ */
(A => {
  'use strict';
  const { rng, lerp, alpha, pathOf, fill, stroke, clip, sliver, TAU } = A, M = A.matter, E = A.soft, B = A.brush, W = A.tower, V = A.vivid, { at, line, lin, el, shape, quad, plank, rivet } = M, { sin, cos, PI, max, min, abs } = Math;
  const P = A.LINK.PLAIN, pick = (...n) => n.map(k => P.find(r => r[0] === k)), INK = S => alpha(S.pale || S.stone || S.burnt ? S.line('stone') : '#33528c', .95);
  const FROST = ['#2d6794', '#4f97c8', '#78bfe2', '#9fd4ec', '#d9f3fb', '#fff'];
  // とけたあとの水たまり
  const pool = (c, S, R, w, y = 1) => { if (S.plain) return; const p = V.closed(V.shore(V.arc(0, y, w, w * .15, 0, TAU, 16).slice(0, 16), R, 3)); fill(c, p, lin(c, 0, y - w * .15, 0, y + w * .15, alpha(at(S('pool'), 4.4), .85), alpha(at(S('pool'), 2.6), .85))); if (S.lod) { V.glint(c, -w * .3, y - 1, w * .3, 1.2, '#ffffffc0'); V.glint(c, w * .34, y + w * .06, w * .22, 1, '#ffffff90'); } };
  const falling = (c, o, list) => { if (o.calm) return; list.forEach(([x, y0, y1, s], i) => { const u = (o.t * .55 + i * .37 + s) % 1; V.drop(c, x, lerp(y0, y1, u * u), 2.3, 1 - u * .3); }); };

  // ---- 雪で ふさがった戸 ---- 談話室の戸口。まっしろな雪に、ノブだけ
  {
    const FR = B.path('M-80 2V-128C-80 -176 -46 -204 0 -204C46 -204 80 -176 80 -128V2Z'), IN = B.path('M-65 0V-126C-65 -166 -38 -190 0 -190C38 -190 65 -166 65 -126V0Z'), KNOB = [42, -84];
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), d = S('oak'), g = S('brass'), ink = S.line('wood'), R = rng(7, 176), cold = !S.has('melt'); if (!cold) pool(c, S, R, 104, 4); else E.ground(c, S, 176, 0, 0, 8);
      if (S.lw) stroke(c, FR, ink, S.lw * 1.1); fill(c, FR, lin(c, -80, -200, 80, 0, at(w, 4), at(w, 2.7), at(w, 1.6))); if (S.lod) { clip(c, FR, () => V.grain(c, R, { x0: -80, x1: 80, y0: -200, y1: 0 }, 70, [alpha(at(w, .7), .3), alpha(at(w, 5), .26)], 1.4)); c.save(); c.translate(1.6, 1.6); stroke(c, FR, alpha(at(w, 5), .35), 1.6); c.restore(); } stroke(c, IN, ink, 3);
      // 戸板
      clip(c, IN, () => { for (let i = 0; i < 5; i++) plank(c, quad([[-65 + i * 26, -192], [-39 + i * 26, -192], [-39 + i * 26, 0], [-65 + i * 26, 0]]), d, R, { v: 3.1 - i * .18, lod: S.lod, knot: .4 }); const sh = lin(c, 0, -190, 0, -150, alpha('#1b1026', .5), alpha('#1b1026', 0)); c.fillStyle = sh; c.fillRect(-66, -192, 132, 60); }); [-150, -38].forEach(y => { line(c, [[-64, y], [18, y]], S.line('metal'), 9, true); line(c, [[-64, y], [18, y]], at(S('iron'), 2.8), 6, true); if (S.lod) [-54, -26, 4].forEach(x => rivet(c, x, y, 1.6, S('iron'))); });
      if (S.lod) { const m = quad([[-24, -140], [16, -140], [16, -104], [-24, -104]]); stroke(c, M.rim(m), ink, 3.4); fill(c, M.rim(m), at(S('glass'), 2.4)); line(c, [[-4, -140], [-4, -104]], at(w, 3), 3); line(c, [[-24, -122], [16, -122]], at(w, 3), 3); }
      if (cold) { // 戸口からあふれて、床へなだれた雪。上に戸の木が、ほんの少し
        const q = [[-104, 2], [-92, -22], [-70, -44], [-64, -92], [-60, -136], [-42, -164], [-14, -174], [18, -170], [46, -152], [60, -122], [64, -76], [70, -40], [94, -20], [106, 2], [60, 7], [0, 8], [-60, 7]]; W.heap(c, S, R, q, { mat: 'drift', lumps: 20 }); if (S.lod) { [[-40, -118, 26], [10, -138, 30], [-24, -58, 34], [36, -36, 30]].forEach(([x, y, l]) => { line(c, [[x - l * .5, y + 4], [x, y - 2], [x + l * .5, y + 3]], alpha(at(S('snow'), 1.4), .45), 1.8, true); line(c, [[x - l * .5, y + 6], [x, y], [x + l * .5, y + 5]], alpha('#ffffff', .8), 1.4, true); }); W.crumbs(c, S, R, [[-108, 8, 6], [112, 6, 5], [88, 12, 4], [-84, 14, 4]]); }
        const [x, y] = KNOB; el(c, x + 1, y + 2, 15, 13, alpha(at(S('snow'), .8), .6)); }
      const [x, y] = KNOB; if (!cold) { el(c, x, y, 12, 14, at(g, 2), S.line('metal'), 2); } el(c, x, y, 9.4, 9.4, lin(c, x - 8, y - 8, x + 8, y + 8, at(g, 5), at(g, 3), at(g, 1.4)), S.line('metal'), 2); if (S.lod) { el(c, x - 3, y - 3.4, 2.8, 2.2, '#ffffff'); }
      if (cold) { const s = S('snow'); line(c, [[x - 11, y + 8], [x - 3, y + 12], [x + 6, y + 11], [x + 12, y + 6]], at(s, 4.6), 6, true); }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; if (S.has('melt')) falling(c, o, [[-50, -180, -4, 0], [30, -184, -4, .3], [60, -120, -2, .7]]); else V.twinkle(c, [[-34, -130, 7], [20, -58, 8], [-60, -26, 6]], o.t, o.calm); };
    W.add({ id: 'snowdoor', name: '雪で ふさがった戸', size: [176, 206], box: { x0: -120, x1: 122, y0: -214, y1: 24 }, draw, live, anchors: () => ({ knob: KNOB, center: [0, -80] }), face: [-8, -96, { k: 1.3, gap: 18, mouth: 13 }], states: { cold: 'ノブだけ 出ている', melt: 'とけて、戸が見えた' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, why: '大人が通れる戸', touch: [W.touch('ノブ', KNOB, [.3, .4], 'つかんで回す')] });
  }

  // ---- 霜の窓 ----
  {
    const X0 = -62, X1 = 62, Y0 = -12, Y1 = -152, PANE = quad([[X0, Y1], [X1, Y1], [X1, Y0], [X0, Y0]]), LET = [28, -104];
    // 霜の羽根。まんなかの軸から、小枝が左右に
    const fern = (c, x, y, a, l, R, col, w) => { const q = []; for (let i = 0; i <= 8; i++) { const u = i / 8; q.push([x + cos(a + u * .5) * l * u, y + sin(a + u * .5) * l * u]); } line(c, q, col, w, true); c.lineWidth = w * .72; c.strokeStyle = col; c.beginPath(); for (let i = 1; i < 8; i++) { const [px, py] = q[i], b = a + i / 8 * .5, k = l * .3 * (1 - i / 9) * R.in(.8, 1.15); [-1, 1].forEach(s => { const t = b + s * .95, ex = px + cos(t) * k, ey = py + sin(t) * k; c.moveTo(px, py); c.quadraticCurveTo(px + cos(t) * k * .6, py + sin(t) * k * .6, ex, ey); const h = k * .34; c.moveTo(px + cos(t) * k * .5, py + sin(t) * k * .5); c.lineTo(px + cos(t) * k * .5 + cos(t + s * .8) * h, py + sin(t) * k * .5 + sin(t + s * .8) * h); }); } c.stroke(); };
    const letter = (c, S, a) => { if (S.plain) return W.mira(c, ...LET, 30, [[alpha(at(S('glass'), 5), a), 1]], 2); W.mira(c, ...LET, 30, [[alpha('#2a5d9c', .5 * a), 1.7, .5], [alpha('#ffffff', a), 1]], 2.1); };
    // 教室は既設のアーチと桟の間だけに結晶をのせる。
    // 元のガラスの色を残し、中央の一枚を照準と字の共通の位置にする。
    const glass = (c,S,R,cold) => {
      const pane=B.path('M-73 0V-141Q-73-166-51-174H51Q73-166 73-141V0Z');
      c.save();
      c.beginPath();
      for(const [x,w] of [[-36,72],[46,27]]) {
        for(const [y,h] of [[-156,96],[-50,50]]) c.rect(x,y,w,h);
      }
      c.clip();
      fill(c,pane,cold?lin(c,0,-161,0,0,'#5897c992','#4e78acba','#cee7f1d4'):'#bde7f44d');
      clip(c,pane,()=>{
        if(cold) {
          for(const [x,y,a,l] of [[-35,-59,-1.31,56],[34,-61,-2.39,40],[34,-155,1.9,35],[-32,-155,.58,38],[-34,-10,-1.65,44],[28,0,-1.85,61],[70,-7,-1.27,53],[69,-153,1.7,43]]) {
            fern(c,x+.8,y+1,a,l,rng(l,3),'#4169a8',2);
            fern(c,x,y,a,l,rng(l,3),'#f5feff',1.6);
          }
          for(const [x,y,r] of [[-16,-25,14],[23,-135,11],[57,-41,12]]) {
            for(let i=0;i<6;i++)fern(c,x,y,i*PI/3,r,R,'#ffffff',1.3);
            el(c,x,y,2,2,'#fff');
          }
          for(const y of [0,-60])V.rime(c,R,[[-73,y],[73,y]],9);
          W.halo(c,0,-108,32,'#356395',.78);
        } else {
          for(const x of [-57,24,-21,55])line(c,[[x,-139],[x+2,-99],[x,-64]],'#ffffffe6',1.7,true);
        }
        W.mira(c,0,-108,39,[[alpha('#274679',cold?1:.38),1.85,.6],[alpha('#ffffff',cold?1:.54),1]],2.15);
      });
      c.restore();
    };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), gl = S('glass'), ink = S.line('wood'), R = rng(12, 150), cold = !S.has('melt'), p = M.rim(PANE);
      if (G.seed===2) return glass(c,S,R,cold);
      const fr = quad([[-74, -166], [74, -166], [74, 0], [-74, 0]]); if (S.lw) stroke(c, M.rim(fr), ink, S.lw * 1.1); [[-74, -166, 74, -152], [-74, -12, 74, 0], [-74, -152, -62, -12], [62, -152, 74, -12]].forEach(([a, b, d, e], i) => { const f = i < 2 ? quad([[a, b], [d, b], [d, e], [a, e]]) : quad([[a, b], [d, b], [d, e], [a, e]]); plank(c, i < 2 ? f : M.cross(f), w, R, { v: 3.6 - i * .35, lod: S.lod, knot: .2 }); stroke(c, M.rim(f), alpha(ink, .55), .9); });
      fill(c, p, S.plain ? lin(c, X0, Y1, X1, Y0, at(gl, 3.4), at(gl, 2)) : lin(c, 0, Y1, 0, Y0, '#2c4a86', '#5c86bf', '#a9c8e4')); clip(c, p, () => {
        if (!S.plain && S.lod) { el(c, -30, -124, 9, 9, alpha('#fff6d8', .55)); el(c, -10, -18, 70, 20, alpha('#e8f4fd', .7)); el(c, 50, -20, 50, 24, alpha('#d3e6f6', .7)); }
        if (cold) { const v = S.plain ? at(gl, 5) : '#ffffff'; if (!S.plain) { const g = c.createRadialGradient(0, -84, 20, 0, -84, 104); g.addColorStop(0, alpha('#dff1fb', .32)); g.addColorStop(1, alpha('#eef9ff', .88)); c.fillStyle = g; c.fillRect(X0, Y1, X1 - X0, Y0 - Y1); } if (S.lod) { [[-62, -12, -1.1, 78], [-62, -12, -.45, 60], [-24, -10, -1.5, 52], [62, -12, -2.2, 66], [62, -14, -2.9, 50], [-62, -152, .5, 52], [-62, -96, -.3, 40], [62, -152, 2.5, 34], [-8, -152, 1.2, 34], [62, -66, 2.9, 34], [16, -10, -1.7, 40], [62, -112, 2.5, 26], [4, -128, .5, 26], [-10, -84, -2.4, 34], [8, -78, -.2, 40]].forEach(([x, y, a, l]) => { fern(c, x + .8, y + 1, a, l, rng(l, 3), alpha('#4f86bf', S.plain ? 0 : .5), 1.9); fern(c, x, y, a, l, rng(l, 3), alpha(v, .95), 1.5); }); /* 霜の花。六つの花びら */ [[-32, -66, 15], [-22, -118, 11], [38, -40, 12], [4, -34, 9]].forEach(([x, y, r]) => { for (let i = 0; i < 6; i++) { const a = i * PI / 3 + r; c.fillStyle = alpha(v, .9); c.beginPath(); sliver(c, x, y, x + cos(a) * r, y + sin(a) * r, r * .2, r * .2); c.fill(); fern(c, x + cos(a) * r * .5, y + sin(a) * r * .5, a, r * .6, R, alpha(v, .9), .9); } el(c, x, y, 2, 2, v); }); } letter(c, S, 1); V.rime(c, R, [[X0, Y0], [X1, Y0]], 9); V.rime(c, R, [[X0, Y1 + 8], [X1, Y1 + 8]], 5); }
        else if (S.lod) { for (let i = 0; i < 11; i++) { const x = R.in(X0 + 6, X1 - 6), y = R.in(Y1 + 10, Y0 - 50), l = R.in(20, 46); line(c, [[x, y], [x + R.pm(1.5), y + l * .5], [x + R.pm(1.5), y + l]], alpha('#ffffff', .4), 1.6, true); el(c, x, y + l + 1, 2, 2.8, alpha('#f2fbff', .85)); } letter(c, S, .42); }
      }); line(c, [[0, Y1], [0, Y0]], ink, 7.4); line(c, [[0, Y1], [0, Y0]], at(w, 3.4), 5); line(c, [[X0, -82], [X1, -82]], ink, 7.4); line(c, [[X0, -82], [X1, -82]], at(w, 3.7), 5); if (S.lod) { c.save(); c.globalAlpha *= .6; line(c, [[-1.6, Y1], [-1.6, -86]], at(w, 5), 1); line(c, [[X0, -83.6], [X1, -83.6]], at(w, 5), 1); c.restore(); }
      const sill = quad([[-82, -6], [82, -6], [84, 6], [-84, 6]]); if (S.lw) stroke(c, M.rim(sill), ink, S.lw); plank(c, sill, w, R, { v: 3.9, lod: S.lod, knot: 0 }); if (cold && !S.plain) W.snow(c, S, R, [[-60, -7], [-30, -7], [0, -7], [28, -7]], 5, { hang: .5 });
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; if (S.has('melt')) return falling(c, o, [[-34, -110, -14, 0], [40, -96, -14, .5]]); if (G.seed===2) return V.twinkle(c,[[-16,-25,7],[0,-108,9],[57,-41,6]],o.t,o.calm); V.twinkle(c, [[-32, -66, 7], [...LET, 9], [40, -42, 6], [-46, -126, 5]], o.t, o.calm); };
    W.add({ id: 'frostpane', name: '霜の窓', seeds:[1,2], size: [150, 168], box: { x0: -92, x1: 92, y0: -176, y1: 14 }, draw, live, anchors: G => G.seed===2 ? {letter:[0,-108],center:[0,-108]} : {letter:LET,center:[0,-84]}, face: [-30, -50, { k: .9, gap: 12 }], states: { cold: '霜の花の中に、ミラの字', melt: '霜がとけて、字だけ うすく残る' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, why: '子どもの胸から頭の高さ', touch: [W.touch('ガラス', [30, -80], [.5, .7], '指でなぞる')], chip: { core: 'glass', plain: 1, thin: 1.2, hole: [[-64, -140], [-48, -132], [-40, -118], [-46, -106], [-38, -98], [-56, -92], [-64, -100]], shard: 'glass', shards: [[-60, 14, 5], [-44, 16, 3.4]] } });
  }

  // ---- 洗濯かごの 山 ---- 番号1 毛布の山（中で だれかが眠っている）、番号2 自分の寝床
  {
    const wave = t => 1 + .055 * (.5 - .5 * cos(t * 1.5)), CL = [['blue', 2.8], ['cream', 3], ['red', 2.7], ['olive', 3], ['violet', 2.9], ['ochre', 3.2]].map(([k, v]) => [k === 'cream' ? 'canvas' : k, v]);
    const BL = [ // うしろから。輪郭、色、しわ
      ['M-76 -54C-84 -78 -66 -98 -40 -98C-20 -100 -8 -84 -10 -54Z', 3, [[[-60, -90], [-56, -74], [-60, -58]], [[-34, -96], [-30, -78], [-34, -58]]]], ['M4 -54C0 -84 18 -104 44 -102C70 -98 86 -78 78 -54Z', 4, [[[28, -98], [30, -80], [24, -58]], [[58, -94], [58, -76], [64, -58]]]], ['M-54 -54C-58 -92 -40 -126 -4 -130C34 -130 54 -96 52 -54Z', 0, [[[-34, -112], [-26, -90], [-32, -60]], [[4, -128], [2, -104], [10, -84]], [[34, -108], [28, -88], [36, -60]]]], ['M-88 -48C-88 -72 -60 -80 -34 -72C-10 -84 24 -80 34 -68C58 -78 88 -68 88 -48C60 -38 -60 -38 -88 -48Z', 1, [[[-34, -72], [-42, -58], [-38, -46]], [[34, -68], [24, -56], [30, -44]], [[-2, -78], [4, -62], [0, -46]]]]];
    const mound = (c, S, k) => { const R = rng(4, 9); c.save(); c.translate(0, -48); c.scale(1 + (k - 1) * .22, k); c.translate(0, 48); BL.forEach(([d, i, f], n) => { const p = B.path(d), [m, v] = CL[i], q = S(m), b = [[-46, -78, 40, 26], [40, -80, 42, 28], [-2, -94, 54, 40], [0, -62, 90, 22]][n]; if (S.lw) stroke(c, p, S.ink('cloth'), S.lw); fill(c, p, E.puff(c, ...b, q, v)); if (S.lod) clip(c, p, () => { if (n === 2) for (let y = -126; y < -50; y += 15) line(c, [[-60, y + 9], [-20, y - 2], [22, y - 3], [58, y + 8]], alpha(at(q, 4.8), .55), 3, true); if (n === 0) for (let x = -80; x < 0; x += 13) line(c, [[x, -100], [x + 4, -54]], alpha(at(q, 4.6), .4), 2.2); f.forEach(z => { line(c, z, alpha(at(q, .8), .6), 1.9, true); line(c, z.map(u => [u[0] - 1.8, u[1]]), alpha(at(q, 5), .55), 1.1, true); }); if (n === 3) E.stitch(c, [[-84, -50], [-30, -42], [30, -42], [84, -50]], alpha(at(q, 1), .6), 1, 3, 2.4); }); }); c.restore(); void R; };
    const basket = (c, S, R) => { const w = S('wicker'), ink = S.line('wood'), body = B.path('M-90 -52C-88 -30 -84 -12 -78 -3C-50 5 50 5 78 -3C84 -12 88 -30 90 -52C60 -40 -60 -40 -90 -52Z'); if (S.lw) stroke(c, body, ink, S.lw * 1.1); fill(c, body, lin(c, -88, -40, 88, 0, at(w, 4), at(w, 3), at(w, 1.7))); clip(c, body, () => { if (!S.lod) return; for (let r = 0; r < 5; r++) for (let i = -9; i <= 9; i++) { const x = i * 10 + (r % 2 ? 5 : 0), y = -41 + r * 10 - abs(i) * abs(i) * .09, k = 3.4 - (x + 90) / 180 * 1.3; el(c, x + .8, y + 1.2, 5.4, 4.4, at(w, .8)); el(c, x, y, 4.8, 3.7, at(w, k + (r + i & 1 ? .5 : -.1))); el(c, x - 1, y - 1.3, 3, 1.1, alpha(at(w, 5), .7)); } }); const rim = [[-91, -52], [-50, -43], [0, -40], [50, -43], [91, -52]]; line(c, rim, ink, 10, true); line(c, rim, at(w, 3.3), 7, true); if (S.lod) { for (let i = 0; i < 22; i++) { const u = i / 21, x = lerp(-88, 88, u), y = -40 - (abs(u - .5) * 2) ** 2 * 11.6; line(c, [[x - 3, y + 3], [x + 3, y - 3]], alpha(at(w, 1), .7), 1.5); } line(c, rim.map(k => [k[0], k[1] - 2.4]), alpha(at(w, 5), .7), 1.2, true); } };
    // 番号2。低い寝台と、青い毛布
    const bed = (c, S, R) => { const w = S('umber'), b = S('blue'), p = S('canvas'), ink = S.line('wood'); const head = B.path('M-94 0V-74C-94 -84 -80 -88 -72 -82V0Z'); if (S.lw) stroke(c, head, ink, S.lw); fill(c, head, lin(c, -94, 0, -72, 0, at(w, 4), at(w, 2.2))); const side = quad([[-78, -30], [88, -30], [88, -12], [-78, -12]]); if (S.lw) stroke(c, M.rim(side), ink, S.lw); plank(c, side, w, R, { v: 2.9, lod: S.lod, knot: .3 }); [-72, 82].forEach(x => { line(c, [[x, -14], [x, 0]], ink, 10); line(c, [[x, -14], [x, -1]], at(w, 2.4), 6.6); }); const pil = B.path('M-74 -34C-80 -52 -66 -62 -46 -60C-30 -60 -24 -50 -28 -34Z'); if (S.lw) stroke(c, pil, S.ink('cloth'), S.lw); fill(c, pil, E.puff(c, -52, -48, 25, 14, p, 3.6)); const bl = B.path('M-44 -32C-44 -58 -24 -66 8 -64C48 -64 86 -58 90 -40C92 -28 90 -18 84 -12C40 -6 0 -10 -38 -14Z'); if (S.lw) stroke(c, bl, S.ink('cloth'), S.lw); fill(c, bl, E.puff(c, 18, -42, 74, 28, b, 2.9)); clip(c, bl, () => { if (!S.lod) return; for (let x = -34; x < 96; x += 22) line(c, [[x + 6, -68], [x, -40], [x + 3, -8]], alpha(at(b, 4.7), .5), 3.4, true); line(c, [[-46, -46], [-20, -52], [20, -52], [92, -44]], alpha(at(b, 4.7), .5), 3.4, true); [[0, -58, -4, -30], [48, -56, 44, -20]].forEach(([x0, y0, x1, y1]) => line(c, [[x0, y0], [(x0 + x1) / 2 + 5, (y0 + y1) / 2], [x1, y1]], alpha(at(b, .8), .55), 2, true)); const f = B.path('M-46 -30C-48 -62 -26 -72 -10 -66C-22 -56 -26 -34 -22 -10L-42 -10Z'); fill(c, f, at(p, 4)); stroke(c, f, alpha(S.ink('cloth'), .5), 1.2); }); };
    const draw = (c, G, o) => { const S = E.skin(o), R = rng(8, 190); E.ground(c, S, 184, 0, 0, 9); if (G.seed === 2) return bed(c, S, R); const w = S('wicker'); el(c, 0, -50, 89, 12, at(w, .6), S.lw ? S.line('wood') : 0, S.lw); if (S.plain || S.ice || S.has('still')) mound(c, S, 1); basket(c, S, R); if (S.lod) { const p = B.path('M50 -46C56 -56 74 -58 80 -48C82 -36 78 -22 70 -20C58 -22 50 -32 50 -46Z'); stroke(c, p, S.ink('cloth'), 1.8); fill(c, p, E.puff(c, 64, -40, 16, 18, S('ochre'), 3.2)); E.stitch(c, [[54, -30], [70, -24], [77, -34]], at(S('ochre'), 1), .9, 2, 1.8); } };
    const live = (c, G, o) => { const S = E.skin(o); if (G.seed === 2 || S.plain || S.ice || S.has('still')) return; const t = o.calm ? 0 : o.t; c.save(); clip(c, B.path('M-140 -190H140V-54H91C60 -44 30 -44 0 -45C-30 -44 -60 -44 -91 -54H-140Z'), () => mound(c, S, wave(t))); c.restore(); };
    W.SEED.laundry = (id, o) => o.look === 'blanket' ? 2 : 1;
    W.add({ id: 'laundry', name: '洗濯かごの 山', size: [190, 134], seeds: [1, 2], box: { x0: -112, x1: 112, y0: -146, y1: 13 }, draw, live, anchors: () => ({ top: [0, -120], center: [0, -66] }), face: [0, -24, { k: 1, gap: 14 }], states: { normal: 'ゆっくり、上がったり 下がったり', still: '動かない' } },
      { mat: 'cloth' in A.frost.MAT ? 'cloth' : 'wicker', ice: [[-78, 2, 13, -.3], [80, 3, 11, .3]], glint: [[-20, -96, 15]], foot: 92, hit: 'center', take: [['still', s => s.still, []]], why: '子ども一人が、すっぽり', touch: [W.touch('毛布の山', [0, -110], [.36, .48], '両手で かきわける')], chip: { core: 'wood', plain: 1, thin: 1.4, hole: [[-80, -44], [-66, -40], [-56, -30], [-62, -18], [-74, -12], [-86, -20]], inner: (g, S) => { g.fillStyle = at(S('wicker'), .1); g.fillRect(-90, -50, 50, 44); }, shards: [[-80, 6, 5], [-94, 9, 3.4]] } });
  }

  // ---- 標本の箱 ---- 「骨・われもの」。わらを つめた木箱
  {
    const straw = (c, S, R, x0, x1, y, h, n) => { const t = S('straw'); for (let i = 0; i < n; i++) { const x = R.in(x0, x1), a = -PI / 2 + R.pm(1.1), l = R.in(.6, 1.2) * h, q = [[x, y], [x + cos(a) * l * .6, y + sin(a) * l * .7], [x + cos(a) * l * 1.1, y + sin(a) * l * .8 + R.in(0, 4)]]; line(c, q, alpha(at(t, .6), .8), 2.6, true); line(c, q, at(t, R.in(2.6, 4.8)), 1.5, true); } };
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('pine'), ink = S.line('wood'), R = rng(6, 96), open = S.has('open'); E.ground(c, S, 92, 0, 0, 7);
      if (open) { const f = quad([[-36, -74], [36, -74], [44, -56], [-44, -56]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw); fill(c, M.rim(f), at(w, .4)); straw(c, S, R, -38, 38, -58, 15, S.lod ? 46 : 14); // ふたは、横に立てかけて
        const l = quad([[46, -46], [57, -50], [66, -1], [54, 3]]); if (S.lw) stroke(c, M.rim(l), ink, S.lw); plank(c, M.cross(l), w, R, { v: 3.6, lod: S.lod, knot: .2 }); }
      const f = quad([[-46, -56], [46, -56], [44, 0], [-44, 0]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw * 1.1); [0, 1, 2].forEach(i => plank(c, M.part(f, 0, 1, i / 3, (i + 1) / 3 - .02), w, R, { v: 3.4 - i * .16, lod: S.lod, knot: .5 })); if (S.lod) [1, 2].forEach(i => { const [x, y] = f(0, i / 3), [x2] = f(1, i / 3); line(c, [[x, y], [x2, y]], at(w, .4), 1.7); }); if (!open && S.lod) straw(c, S, R, -36, 36, -37, 6, 12);
      [[0, .1], [.9, 1]].forEach(([a, b]) => { const s = M.part(f, a, b, 0, 1); plank(c, M.cross(s), w, R, { v: 3.9, lod: S.lod, knot: 0 }); stroke(c, M.rim(s), alpha(ink, .75), 1.3); if (S.lod) [.12, .5, .88].forEach(v => rivet(c, ...s(.5, v), 1.3, S('iron'))); });
      if (!open) { const t = quad([[-38, -74], [38, -74], [49, -60], [-49, -60]]); if (S.lw) stroke(c, shape([[-38, -74], [38, -74], [49, -60], [49, -54], [-49, -54], [-49, -60]]), ink, S.lw); [0, 1, 2].forEach(i => plank(c, M.part(t, 0, 1, i / 3, (i + 1) / 3 - .03), w, R, { v: 4.3 - i * .1, lod: S.lod, knot: .2 })); plank(c, quad([[-49, -60], [49, -60], [49, -54], [-49, -54]]), w, R, { v: 2.9, lod: S.lod, knot: 0 }); if (S.lod) { [-40, 40].forEach(x => rivet(c, x, -57, 1.2, S('iron'))); straw(c, S, R, 20, 44, -52, 7, 5); } } else { line(c, [[-46, -56], [46, -56]], at(w, 4.6), 2.4); if (S.lod) straw(c, S, R, -30, 30, -53, 9, 16); }
      // 書きつけ。骨のしるし
      W.tag(c, S, -1, -26, 32, 14, -.03, '', {}); if (S.lod) { const k = S.plain ? at(S('paper'), .4) : '#8a2f3c'; c.save(); c.translate(-1, -26); c.rotate(-.03); W.glyph(c, '骨', -29, -10.4, 10, k, 1.3); line(c, [[-13, -6], [16, -5]], k, 2.6); [[-14, -8], [-14, -4], [17, -7], [17, -3]].forEach(([x, y]) => el(c, x, y, 2.2, 2.2, k)); W.glyph(c, 'われもの', -25, 1.6, 9.4, k, 1.3); c.restore(); }
    };
    W.add({ id: 'bonebox', name: '標本の箱', size: [96, 78], box: { x0: -62, x1: 76, y0: -88, y1: 12 }, draw, anchors: () => ({ lid: [0, -64], center: [0, -34] }), face: [0, -46, { k: .74, gap: 10, mouth: 40 }], states: { normal: 'ふたが のっている', open: 'ふたを あけた' } },
      { mat: 'wood', ice: [[-42, 2, 10, -.3], [42, 3, 8, .3]], glint: [[-24, -44, 10]], foot: 46, hit: 'center', like: 'crate', take: [['open', (s, e) => e.open, []]], why: '一人で かかえる木箱', touch: [W.touch('ふた', [0, -66], [.24, .32], '両手で あける')], chip: { core: 'wood', plain: 1, thin: 1.4, hole: [[52, -46], [38, -44], [28, -38], [34, -28], [26, -20], [36, -14], [52, -12]], inner: (g, S) => { g.fillStyle = at(S('straw'), .8); g.fillRect(20, -50, 34, 40); }, shards: [[48, 5, 6], [62, 3, 4]] } });
  }

  // ---- 凍った 噴水 ----
  {
    const LET = [0, -96], arcs = [[-1, 74, 0], [1, 74, 0], [-1, 44, 1], [1, 44, 1]];
    // 上の口から左右に落ちる水のすじ。k … 1 で凍ったまま、動かさない
    const jet = (s, w, i) => { const q = []; for (let j = 0; j <= 10; j++) { const u = j / 10; q.push([s * w * u, -126 - sin(u * PI * .62) * (36 - i * 6) + u * u * (102 + i * 4), (i ? 9 : 13) * (1 - u * .3) * (.55 + .45 * sin(u * PI * .9 + .2))]); } return q; };
    const draw = (c, G, o) => {
      const S = E.skin(o), t = S('stone'), k = S('ice'), ink = S.line('stone'), R = rng(9, 210), cold = !S.has('melt'), ci = S.plain ? ink : '#2d6794'; E.ground(c, S, 206, 0, 0, 10);
      const rimP = V.oval(0, -40, 100, 20), out = B.path('M-104 -40C-104 -18 -96 -4 -82 2C-44 12 44 12 82 2C96 -4 104 -18 104 -40Z'); if (S.lw) stroke(c, out, ink, S.lw * 1.1); clip(c, out, () => { for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = PI - (i + (r ? .5 : 0)) * PI / 8.5, b = a - PI / 8.5, y0 = -38 + r * 21, p = (z, y) => [cos(z) * 104, y + sin(z) * 16]; V.block(c, [p(a, y0), p(b, y0), p(b, y0 + 20), p(a, y0 + 20)], t, 3.8 - (1 - cos(PI - a)) * .7 - r * .4, R, { ink: alpha(ink, .6), lw: 1, lod: S.lod, n: 12 }); } });
      if (S.lw) stroke(c, V.oval(0, -41, 107, 23), ink, S.lw); el(c, 0, -41, 107, 23, lin(c, -100, -60, 100, -20, at(t, 4.8), at(t, 3.4))); el(c, 0, -40, 95, 18.6, at(t, 1)); const wy = V.oval(0, -38, 92, 16.6); if (cold) V.icing(c, S, V.arc(0, -38, 92, 16.6, 0, TAU, 20).slice(0, 20), R, { thick: 2, cracks: 5, plates: 6 }); else fill(c, wy, S.plain ? at(S('water'), 1) : lin(c, 0, -54, 0, -22, '#1d5f9e', '#58b1dc'));
      // 芯の柱と皿
      const col = quad([[-13, -108], [13, -108], [18, -36], [-18, -36]]), sh = M.rim(col); if (S.lw) stroke(c, sh, ink, S.lw); fill(c, sh, lin(c, -16, 0, 16, 0, at(t, 4.6), at(t, 3.2), at(t, 1.6))); if (S.lod) [-88, -62].forEach(y => { el(c, 0, y, 18, 4, at(t, 3.6), ink, 1.4); }); const dish = B.path('M-48 -116C-40 -100 -16 -96 0 -96C16 -96 40 -100 48 -116Z'); if (S.lw) stroke(c, dish, ink, S.lw); fill(c, dish, lin(c, -46, 0, 46, 0, at(t, 4.6), at(t, 3), at(t, 1.8))); el(c, 0, -116, 49, 8.4, at(t, 4.4), ink, 1.6); el(c, 0, -116, 42, 6, cold ? at(k, 4) : at(S('pool'), 3)); if (S.lw) stroke(c, B.path('M-7 -116L-5 -130H5L7 -116Z'), ink, S.lw); fill(c, B.path('M-7 -116L-5 -130H5L7 -116Z'), at(S('bronze'), 3));
      if (cold) { // しぶきの形のまま
        const crown = B.path('M-8 -126C-14 -148 -12 -164 -4 -172C0 -178 6 -170 8 -160C14 -148 12 -136 8 -126Z'); if (S.lw) stroke(c, crown, ci, S.lw * .8); fill(c, crown, lin(c, -10, -170, 10, -126, at(k, 5), at(k, 3))); arcs.forEach(([s, w, i]) => { const q = jet(s, w, i), p = V.ribbon(q.map(([x, y, z]) => [x, y, z])); if (S.lw) stroke(c, p, ci, S.lw * 1.2); fill(c, p, lin(c, 0, -160, s * w, -30, at(k, 4.9), at(k, 3.3), at(k, 2.2))); if (S.lod) { line(c, q.map(z => [z[0] - s * z[2] * .2, z[1] - z[2] * .2]), alpha('#ffffff', .9), 1.5, true); const n = q[q.length - 1]; if (!S.plain) V.drips(c, [4, 6, 8].map(j => [q[j][0], q[j][1] + q[j][2] * .3, 9 + j * 1.6, 2.4])); if (!S.plain) A.frost.crystal(c, n[0], n[1] + 5, 10, s * .3, 3 + i); } });
        // 芯のまわりの、すきとおった氷。中に字
        const core = B.path('M-30 -112C-34 -92 -30 -64 -36 -44C-20 -36 20 -36 36 -44C30 -64 34 -92 30 -112C16 -104 -16 -104 -30 -112Z'); if (S.lw) stroke(c, core, ci, S.lw * .8); fill(c, core, lin(c, -32, -110, 32, -40, alpha(at(k, 4.6), .86), alpha(at(k, 2.9), .84))); if (S.lod) { fill(c, shape([[-24, -106], [-14, -103], [-22, -42], [-30, -44]]), alpha('#ffffff', .5)); W.mira(c, 0, -74, 31, S.plain ? [[at(k, .6), 1]] : [[alpha('#1c4f8c', .85), 1.8, .6], ['#ffffff', 1]], 2.2); [[-12, -52], [15, -56], [20, -92], [-15, -96]].forEach(([x, y]) => el(c, x, y, 1.8, 2.1, alpha('#ffffff', .7), alpha(at(k, 1), .6), .7)); }
        if (!S.plain) { W.snow(c, S, R, [[-104, -46], [-76, -56], [-40, -61]], 7, { hang: .7 }); W.snow(c, S, R, [[46, -60], [78, -55], [104, -46]], 6, { hang: .7 }); } }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; if (!S.has('melt')) return V.twinkle(c, [[0, -166, 8], [-64, -92, 6], [0, -74, 9], [70, -70, 6]], o.t, o.calm); const t = o.calm ? 1 : o.t; arcs.forEach(([s, w, i]) => { const q = jet(s, w, i); line(c, q, alpha('#d8f3ff', .55), 7, true); line(c, q, alpha('#ffffff', .8), 2.4, true); for (let j = 0; j < 5; j++) { const u = (t * .8 + j / 5 + i * .1) % 1, z = q[min(9, u * 10 | 0)], n = q[min(10, (u * 10 | 0) + 1)], f = u * 10 % 1; V.drop(c, lerp(z[0], n[0], f), lerp(z[1], n[1], f), 2.8); } for (let j = 0; j < 2; j++) V.ring(c, s * w, -34, 20, (t * .7 + j * .5 + i * .2) % 1, .22, .9); }); };
    W.add({ id: 'icefountain', name: '凍った 噴水', size: [210, 176], box: { x0: -116, x1: 116, y0: -188, y1: 18 }, draw, live, anchors: () => ({ letter: [0, -74], spout: [0, -132], center: [0, -80] }), face: [0, -16, { k: 1.1, gap: 15 }], states: { cold: 'しぶきの かたちのまま。芯の氷に、ミラの字', melt: 'また、水がまわりだした' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, why: '子ども六人が、ふちに ならべる', touch: [W.touch('ふち', [60, -50], [.18, .28], 'こしかける')], chip: { core: 'rock', plain: 1, lip: 6, hole: [[-108, -40], [-94, -36], [-84, -26], [-90, -14], [-82, -6], [-94, 4], [-110, 0]], shards: [[-108, 10, 7], [-92, 14, 5]] } });
    void LET;
  }

  // ---- 雪かきの山 ---- 番号1 スコップが さしてある。番号2 屋根から せり出した雪
  {
    const roof = (c, S) => { const R = rng(17, 128); if (S.has('melt')) return V.drips(c, [[-40, -4, 12, 3], [0, -2, 16, 3.4], [38, -5, 10, 3]]); const q = [[-66, -8], [-58, -26], [-34, -38], [-4, -44], [30, -40], [56, -26], [68, -6], [52, 5], [34, 1], [16, 8], [-6, 3], [-28, 9], [-48, 2]]; W.heap(c, S, R, q, { lumps: 12 }); if (S.lod && !S.plain) V.drips(c, [[-46, 3, 15, 3], [-27, 8, 20, 3.6], [15, 7, 22, 3.8], [36, 2, 13, 3], [54, 3, 17, 3.2]]); };
    const draw = (c, G, o) => {
      if (G.seed === 2) return roof(c, E.skin(o)); const S = E.skin(o), R = rng(11, 128), w = S('pine'), ink = S.line('wood'), cold = !S.has('melt'), g = S('steel'); if (!cold) pool(c, S, R, 66, 2); else E.ground(c, S, 128, 0, 0, 8);
      const spade = d => { E.tube(c, [[26, -30 + d, 2.8], [38, -72 + d, 2.6]], w, S, { ink, v: 3.6 }); line(c, [[31, -76 + d], [46, -72 + d]], ink, 7, true); line(c, [[31, -76 + d], [46, -72 + d]], at(w, 3), 4, true); }; if (cold) spade(0);
      if (cold) { W.heap(c, S, R, [[-66, 0], [-58, -22], [-40, -40], [-26, -58], [-6, -66], [12, -58], [24, -42], [44, -32], [62, -14], [68, 1], [30, 6], [-30, 6]], { lumps: 12 }); if (S.lod) { [[-34, -34, 24], [6, -44, 22], [-6, -18, 30], [40, -16, 18]].forEach(([x, y, l]) => { line(c, [[x - l * .5, y + 5], [x + 2, y - 1], [x + l * .5, y + 1]], alpha(at(S('snow'), 1.2), .5), 1.8, true); line(c, [[x - l * .5, y + 7], [x + 2, y + 1], [x + l * .5, y + 3]], alpha('#ffffff', .85), 1.4, true); }); W.crumbs(c, S, R, [[-72, 6, 5], [74, 6, 5.4], [58, 11, 3.6], [-52, 11, 3.4]]); } }
      else { W.heap(c, S, R, [[-40, 1], [-32, -9], [-12, -15], [8, -12], [26, -8], [38, 1], [0, 5]], { lumps: 5 }); c.save(); c.translate(20, -4); c.rotate(1.25); c.translate(-30, 40); E.tube(c, [[26, -30, 2.8], [38, -72, 2.6]], w, S, { ink, v: 3.6 }); const b = B.path('M16 -34L36 -28L30 -8C24 -2 14 -6 12 -12Z'); if (S.lw) stroke(c, b, S.line('metal'), S.lw); fill(c, b, lin(c, 12, -30, 34, -6, at(g, 4.4), at(g, 2.2))); c.restore(); }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.has('melt')) return; V.twinkle(c, G.seed === 2 ? [[-26, -28, 6], [24, -26, 5]] : [[-28, -46, 6], [12, -34, 6], [44, -16, 5]], o.t, o.calm); };
    W.SEED.snowheap = (id, o) => o.look === 'roof' ? 2 : 1; W.add({ id: 'snowheap', name: '雪かきの山', size: [128, 82], seeds: [1, 2], box: { x0: -84, x1: 86, y0: -88, y1: 34 }, draw, live, anchors: () => ({ center: [-4, -32] }), face: [-8, -30, { k: .9, gap: 12, mouth: 10 }], states: { cold: 'スコップが さしてある', melt: 'とけた' }, still: 'cold' }, { mat: false, hit: 'center', skins: W.COLD, why: '子どもの腰まで', touch: [W.touch('スコップの柄', [38, -74], [.28, .36], 'にぎる')] });
  }

  // ---- 雪だるま ---- 番号1〜7。帽子・目・口・持ち物がちがう。7 だけ、小さくて、胸に指の字
  {
    const hatPot = (c, S) => { const g = S('iron'), p = B.path('M-17 -104L-20 -122H20L17 -104Z'); stroke(c, p, S.line('metal'), 2.4); fill(c, p, lin(c, -18, 0, 18, 0, at(g, 3.8), at(g, 1.4))); el(c, 0, -122, 20, 4, at(g, 3), S.line('metal'), 1.4); }, hatKnit = (c, S, k, k2) => { const m = S(k), p = B.path('M-22 -100C-22 -120 -10 -128 0 -128C10 -128 22 -120 22 -100Z'); stroke(c, p, S.ink('cloth'), 2.4); fill(c, p, E.puff(c, -2, -112, 24, 16, m, 3)); if (S.lod) for (let i = -2; i < 3; i++) line(c, [[i * 8, -102], [i * 5, -126]], alpha(at(m, 1), .5), 1.2, true); line(c, [[-23, -101], [0, -98], [23, -101]], S.ink('cloth'), 8.6, true); line(c, [[-23, -101], [0, -98], [23, -101]], at(S(k2), 3.4), 6, true); el(c, 0, -129, 5.6, 5.4, at(S(k2), 4), S.ink('cloth'), 1.6); }, bucket = (c, S) => { const p = B.path('M-16 -100L-12 -124H14L18 -101Z'), g = S('copper'); stroke(c, p, S.line('metal'), 2.4); fill(c, p, lin(c, -16, 0, 16, 0, at(g, 4.4), at(g, 1.6))); line(c, [[-14.8, -108], [16.8, -108]], alpha(at(g, 1), .8), 1.6); el(c, 1, -124, 13, 3, at(g, 1.4), S.line('metal'), 1.3); }, leafCrown = (c, S) => { for (let i = -3; i <= 3; i++) { B.leafy(c, S, i * 7, -101 + abs(i) * 1.7, -PI / 2 + i * .26 + (i % 2 ? .3 : -.3), 17, .42, 1, S('leaf'), 3 - i * .12, { ink: .7 }); } [[-9, -102], [1, -104], [11, -101]].forEach(([x, y]) => el(c, x, y, 3, 3, at(S('red'), 3), S.line('leaf'), 1)); }, book = (c, S) => { const t = S('teal'), p = shape([[-24, -101], [0, -110], [24, -101], [25, -95], [0, -103], [-25, -95]]); stroke(c, p, S.line('paper'), 2.2); fill(c, p, at(t, 3)); line(c, [[-22, -95.6], [0, -102.6], [22, -95.6]], at(S('paper'), 4), 2.6); }, ear = (c, S) => { [-1, 1].forEach(s => { const p = pathOf(k => { k.moveTo(s * 20, -96); k.lineTo(s * 18, -116); k.lineTo(s * 5, -106); k.closePath(); }); stroke(c, p, INK(S), 2.2); fill(c, p, at(S('snow'), s < 0 ? 4.6 : 3.4)); }); };
    const FACE = [null, { eye: 'dot', m: 'smile', n: 'carrot', hat: hatPot }, { eye: 'dot', m: 'open', n: 'carrot', hat: (c, S) => hatKnit(c, S, 'red', 'canvas') }, { eye: 'sleep', m: 'line', n: 'twig', hat: bucket }, { eye: 'wide', m: 'o', n: 'carrot', hat: leafCrown, tilt: .16 }, { eye: 'glass', m: 'line', n: 'stone', hat: book }, { eye: 'dot', m: 'cat', n: 'stone', hat: ear }, { eye: 'dot', m: 'small', n: 'stone', hat: 0, round: 1 }], SC = [null, 'red', 'teal', 'ochre', 'violet', 'navy', 'orange', null];
    const draw = (c, G, o) => {
      const S = E.skin(o), n = min(7, max(1, G.seed || 1)), f = FACE[n], s = S('snow'), R = rng(n, 88), cold = !S.has('melt'), coal = S.plain ? at(S('coal'), 1) : '#2b2234', w = S('bark'), ink = S.line('wood'), hop = S.has('jump'); if (!cold) pool(c, S, R, 54, 3); else E.ground(c, S, 84, 0, 0, 7); void hop;
      const ball = (x, y, rx, ry) => { const q = V.arc(x, y, rx, ry, 0, TAU, 14).slice(0, 14).map(([a, b]) => [a + R.pm(rx * .03), b + R.pm(ry * .03)]); W.heap(c, S, R, q, { lumps: 5 }); }; const sq = cold ? 1 : .84, B0 = [0, -29 * sq, cold ? 40 : 46, 30 * sq], H0 = [0, f.round ? -64 : cold ? -80 : -64, f.round ? 22 : 27, f.round ? 21 : cold ? 25 : 21];
      // うでの枝
      if (!f.round) [[-1, n % 2 ? -.5 : .3], [1, n % 3 ? .2 : -.7]].forEach(([d, a]) => { const y = -44 * sq, q = [[d * 32, y], [d * 46, y - 10 + a * 12], [d * 54, y - 14 + a * 26]]; line(c, q, ink, 5, true); line(c, q, at(w, 3), 2.6, true); [[-.5, 8], [.4, 7]].forEach(([b, l]) => { const e = q[2], z = [[e[0] - d * 3, e[1] + 1], [e[0] + d * l, e[1] - 6 + b * 14]]; line(c, z, ink, 3.6); line(c, z, at(w, 3.4), 1.6); }); });
      ball(...B0); c.save(); c.translate(H0[0], H0[1]); c.rotate(f.tilt || 0); c.translate(-H0[0], -H0[1]); ball(...H0);
      if (SC[n]) { const m = S(SC[n]), y = H0[1] + H0[3] - 1, q = [[-24, y - 4], [0, y + 4], [24, y - 4]]; line(c, q, S.ink('cloth'), 12, true); line(c, q, at(m, 2.8), 8.6, true); const e = [[14, y + 1], [18, y + 12], [15, y + 25]]; line(c, e, S.ink('cloth'), 11, true); line(c, e, at(m, 3.2), 7.6, true); if (S.lod) { [-16, -6, 5].forEach(x => line(c, [[x, y - 3 + (1 - abs(x) / 20) * 5], [x + 2, y + 4 + (1 - abs(x) / 20) * 5]], alpha(at(m, 4.8), .8), 2)); [11, 15, 19].forEach(x => line(c, [[x, y + 24], [x, y + 30]], at(m, 3.4), 1.6)); } }
      const Y = H0[1] - 2, g = f.round ? 7 : 10; [-1, 1].forEach(d => { const x = d * g; if (f.eye === 'sleep') return line(c, V.arc(x, Y - 2, 5, 3.4, .2, PI - .2), coal, 2.6, true); el(c, x, Y, f.eye === 'wide' ? 4.6 : 3.6, f.eye === 'wide' ? 5 : 3.8, coal); if (S.lod) el(c, x - 1, Y - 1.4, 1.2, 1.2, alpha('#ffffff', .85)); if (f.eye === 'glass') { el(c, x, Y, 7.6, 7.2, null, at(S('brass'), 2.6), 1.9); if (d < 0) line(c, [[-3, Y], [3, Y]], at(S('brass'), 2.6), 1.9); } });
      const N = Y + 7; if (f.n === 'carrot') { const p = pathOf(k => { k.moveTo(-3, N - 4); k.quadraticCurveTo(12, N - 4, 24, N + 2); k.quadraticCurveTo(10, N + 5, -3, N + 3.6); k.closePath(); }); stroke(c, p, S.line('wood'), 2); fill(c, p, lin(c, 0, N - 4, 0, N + 4, at(S('orange'), 4), at(S('orange'), 2))); } else if (f.n === 'twig') { line(c, [[0, N], [15, N - 2]], ink, 4); line(c, [[0, N], [15, N - 2]], at(w, 3), 2); } else el(c, 0, N, 3, 2.6, at(S('stone'), 2.4), S.line('stone'), 1.1);
      const K = Y + (f.round ? 12 : 14); if (f.m === 'smile') V.arc(0, K - 6, 11, 8, .35, PI - .35).filter((_, i) => i % 2 < 2).forEach(([x, y]) => el(c, x, y, 1.6, 1.6, coal)); else if (f.m === 'open') fill(c, B.path(`M-7 ${K - 1}Q0 ${K + 2} 7 ${K - 1}Q6 ${K + 8} 0 ${K + 8}Q-6 ${K + 8} -7 ${K - 1}Z`), coal); else if (f.m === 'o') el(c, 0, K + 1, 2.8, 3.4, coal); else if (f.m === 'cat') line(c, [[-7, K - 1], [-3.5, K + 2], [0, K - 1], [3.5, K + 2], [7, K - 1]], coal, 2, true); else line(c, f.m === 'small' ? [[-4, K], [0, K + 1.4], [4, K]] : [[-6, K], [6, K]], coal, 2.2, true);
      if (f.hat && cold) f.hat(c, S); c.restore(); if (!cold && f.hat) { c.save(); c.translate(-46, 98); c.rotate(-.14); f.hat(c, S); c.restore(); }
      // ボタンと、七つ目の胸の字
      if (f.round) { if (S.lod) { W.glyph(c, 'ニ', -8.6, -40, 17, alpha(at(s, .5), .95), 3.4); W.glyph(c, 'ニ', -8, -38.8, 17, alpha('#ffffff', .9), 1.2); } } else [[0, -40], [1, -26]].forEach(([x, y]) => { el(c, x, y * sq, 3, 3, n === 1 ? at(S('blue'), 3) : coal, n === 1 ? S.ink('cloth') : 0, 1); });
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; if (S.has('melt')) return falling(c, o, [[-20, -44, 0, .1], [24, -40, 0, .6]]); V.twinkle(c, [[-22, -36, 5], [16, -78, 5]], o.t, o.calm); };
    W.SEED.snowman = (id, o) => o.look === 'round' ? 7 : id === 'vsnow' ? 4 : +String(id).slice(-1) || 1;
    W.add({ id: 'snowman', name: '雪だるま', size: [88, 122], seeds: [1, 2, 3, 4, 5, 6, 7], box: { x0: -80, x1: 76, y0: -140, y1: 16 }, draw, live, anchors: () => ({ head: [0, -80], center: [0, -40] }), states: { cold: 'どれも、顔が ちがう', melt: '少し やせた' }, still: 'cold', face: [0, -30, { k: .001, gap: 1 }] }, { mat: false, hit: 'center', skins: W.COLD, why: '子どもの背の半分', touch: [W.touch('頭', [0, -100], [.38, .48], 'なでる')] });
  }

  // ---- 広場の 雪の山 ---- 雪像くらべ。大きさは共通の倍率。言葉のあとは、少しずつ 作品らしく なる
  {
    const Q = [[-92, 0], [-84, -34], [-66, -62], [-40, -92], [-8, -108], [28, -102], [56, -78], [78, -44], [94, 0], [40, 8], [-40, 8]];
    // 石に刻んだ雪像。細く削り残した角が光を拾い、下段の影が台座につながる。
    function carved(c,S,R,rock) {
      const dark=rock?'#2a314e':'#32578a', base=rock?'#525b7b':'#568cc2';
      const mid=rock?'#8795ad':'#a6cde9', bright=rock?'#c6ced9':'#e4f6ff', hi=rock?'#e1e4eb':'#ffffff';
      const outline=B.path('M-91-4L-86-23L-78-30L-79-39L-66-62L-51-71L-50-77L-32-98L-7-108L14-112L24-107L28-102L34-103L53-88L63-74L66-55L78-47L83-28L80-24L89-12L90 0L43 7L-36 7L-88 2Z');
      stroke(c,outline,dark,S.lw*1.3); fill(c,outline,lin(c,-30,-106,26,9,hi,bright,mid,base));
      clip(c,outline,()=>{
        const planes=[
          ['M-96 3L-69-65L-48-70L-43-48L-56-19L-54 12Z',mid,base],
          ['M-67-67L-28-111L-16-86L-46-53L-52-72Z',hi,bright],
          ['M-33-99L17-119L38-87L10-82L-16-86Z',bright,hi],
          ['M-99 1L-43-11L6-7L100-24L97 11H-96Z',base,dark],
          ['M8-122L68-95L78-52L52-50L31-79Z',mid,base],
          ['M45-52L72-76L92-38L106-7L52-13Z',base,dark],
          ['M-49-48L-24-76L28-80L47-54L41-19L19-14H-38Z',bright,mid],
          ['M39-20L48-55L60-42L50-23Z',mid,base]
        ];
        for(const [d,a,b] of planes)fill(c,B.path(d),lin(c,-6,-91,9,-8,a,b));
        stroke(c,outline,alpha(hi,.83),5);
        for(const q of [[[-88,-7],[-64,-47],[-47,-53]], [[-50,-51],[-26,-79],[7,-82]], [[-7,-105],[13,-109],[23,-104]], [[-86,-1],[-55,-6],[-16,-7]], [[50,-75],[63,-59],[78,-45]]]) {
          line(c,q,alpha(base,.8),3); line(c,q.map(([x,y])=>[x,y+1.5]),hi,1.3);
        }
        if(S.lod) {
          V.grain(c,R,{x0:-92,x1:90,y0:-111,y1:6},320,[alpha(hi,.55),alpha(dark,.29)],1.5);
          for(const [x,y,k] of [[-57,-42,4],[-66,-31,3],[-45,-66,4],[58,-49,2],[16,-94,3],[-8,-101,4],[4,-27,3],[-36,-22,2]]) {
            for(let i=0;i<k;i++){
              const dx=x+i*4,dy=y+i*1.6;
              line(c,[[dx,dy],[dx-3,dy+5]],alpha(dark,.57),1.8);
              line(c,[[dx+1.3,dy+.8],[dx-1.5,dy+5]],alpha(hi,.76),1.2);
            }
          }
        }
        if(rock){
          M.crack(c,R,51,-88,29,-68,1.7,S('stone'));
          M.crack(c,R,-73,-29,-37,-8,2,S('stone'));
        }
      });
      if(rock)for(const [x,y] of [[-91,4],[-79,9],[49,10],[97,3]]) {
        fill(c,shape([[x-6,y],[x-2,y-5],[x+3,y-3],[x+6,y+1],[x,y+2]]),base);
        line(c,[[x-5,y],[x-2,y-4],[x+3,y-3]],bright,1.6);
      }
    }
    // 『まぶしい おじさん』。丸い鼻と両端が跳ねた口ひげを浮き彫りにする。
    function gentleman(c) {
      c.save(); c.translate(-3,-52);
      for(const d of [-1,1]){
        c.save(); c.scale(d,1);
        const brow=B.path('M8-14Q14-29 28-24L35-19Q19-23 12-11Z');
        stroke(c,brow,'#414569',2.4);fill(c,brow,'#fcf3db');
        const smile=B.path('M10-3Q18-17 28-6');
        stroke(c,smile,'#464566',3.1);
        const whiskers=B.path('M-3 7Q5-1 16 5Q33 15 39 2Q43 19 29 22Q8 25-3 12Z');
        stroke(c,whiskers,'#3b4261',2.7);
        fill(c,whiskers,lin(c,0,2,0,22,'#fff9dd','#c8cee0','#7e88af'));
        line(c,[[7,11],[22,18],[31,16]],'#fef3cf',1.7,true);
        c.restore();
      }
      el(c,0,4,11,9,lin(c,-5,-6,4,13,'#fffcdb','#e6b178','#b47666'),'#4e3d5c',2);
      el(c,-3,0,3.5,2,'#ffffff');
      c.restore();
    }
    const draw = (c, G, o) => {
      const S = E.skin(o), R = rng(13, 190), s = S('snow'), cold = !S.has('melt');
      const y = cold ? 1 : .62;
      if (!cold) pool(c, S, R, 98, 4); else E.ground(c, S, 188, 0, 0, 10);
      if (S.stone || S.has('hard')) carved(c,S,R,S.stone);
      else { W.heap(c, S, R, Q.map(([x, b]) => [x * (cold ? 1 : 1.04), b > 0 ? b : b * y]), { lumps: 18 }); if (S.lod && cold) { [[-52, -52, 28], [-8, -84, 34], [34, -58, 30], [-20, -30, 40], [54, -26, 26]].forEach(([a, b, l]) => { line(c, [[a - l * .5, b + 6], [a, b], [a + l * .5, b + 2]], alpha(at(s, 1.2), .5), 2, true); line(c, [[a - l * .5, b + 8], [a, b + 2], [a + l * .5, b + 4]], alpha('#ffffff', .9), 1.5, true); }); } }
      if (S.has('bloom') && S.lod) [[-52, -58 * y, 8], [-14, -96 * y, 9], [30, -84 * y, 8], [58, -42 * y, 7], [-28, -34 * y, 8], [14, -46 * y, 9], [-70, -20 * y, 6]].forEach(([x, b, r], i) => { [.5, PI - .5, 1.7].forEach(d => B.leafy(c, S, x, b + 1, d, r * 2, .42, 1, S('leaf'), 3, { ink: .6 })); A.flower(c, x, b, r, ['white', 'sky'][i % 2], i, 1, S.lod, S.line('leaf')); });
      if(S.stone && S.has('aglow')) {
        // 石の角と木札には暖色をかぶせず、彫り込んだ中央から光らせる。
        const halo=c.createRadialGradient(-2,-51,9,-2,-51,53);
        halo.addColorStop(0,'#fffdd3');halo.addColorStop(.55,'#fff6b88c');halo.addColorStop(1,'#ffdc7800');
        el(c,-2,-51,53,53,halo);
        for(const [x,y,r] of [[-36,-72,6],[14,-82,4],[36,-63,7],[-42,-35,4]])fill(c,E.starPath(x,y,r,4,.27),'#fffdce');
      }
      if (S.has('aglow') && S.mag>1 && !S.up && !S.has('awake')) {
        c.save(); c.scale(1,y); gentleman(c); c.restore();
      }
      if (S.stone && S.has('aglow') && S.mag<=1 && !S.up && !S.has('awake') && !S.has('bloom')) {
        // 『ほうせき、たべられません』。彫りこんだ面の内側から一個の結晶がのぞく。
        const facet=shape([[-18,-55],[-9,-68],[8,-72],[21,-58],[16,-37],[-4,-26],[-17,-40]]);
        stroke(c,facet,'#312639',4);
        fill(c,facet,lin(c,-13,-68,13,-34,'#78ecfe','#3386ac','#33234d'));
        fill(c,shape([[-18,-55],[8,-72],[0,-51]]),'#c3faff');
        fill(c,shape([[0,-51],[21,-58],[16,-37]]),'#225177');
        line(c,[[-18,-55],[0,-51],[16,-37]],'#ecffff',1.3);
        line(c,[[-4,-26],[0,-51],[8,-72]],'#dcfeff',1.3);
        fill(c,E.starPath(-7,-60,7,4,.23),'#ffffff');
      }
      // 雪の山に立てた木札は作品に含まれない。石化後も木の色と木目を残す。
      const wood=E.skin({...o,state:'normal'}),w=wood('oak'),ink=wood.line('wood');
      if (S.lod&&!S.stone) W.crumbs(c, S, R, [[-100, 8, 6], [104, 6, 6], [82, 13, 4], [-78, 14, 4]]);
      line(c, [[74, 8], [74, -24]], ink, 5.4); line(c, [[74, 7], [74, -24]], at(w, 3), 3); const f = quad([[52, -44], [98, -47], [98, -22], [52, -20]]); if (S.lw) stroke(c, M.rim(f), ink, S.lw * .9); plank(c, f, w, R, { v: 3.9, lod: S.lod, knot: .2 }); if (S.lod) { W.scrawl(c, R, 58, -36, 32, alpha(at(w, .3), .9), 1.5, 4); W.scrawl(c, R, 60, -27, 22, alpha(at(w, .3), .7), 1.2, 3); }
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; if (S.has('melt')) return falling(c, o, [[-50, -40, 2, .1], [0, -60, 4, .4], [50, -36, 2, .8]]); V.twinkle(c, [[-50, -60, 7], [6, -84, 8], [48, -42, 6], [-20, -24, 6]], o.t, o.calm); };
    W.add({ id: 'snowwork', name: '広場の 雪の山', size: [190, 130], box: { x0: -116, x1: 116, y0: -126, y1: 22 }, draw, live, anchors: () => ({ center: [0, -56] }), face: [-4, -58, { k: 1.3, gap: 18, mouth: 15 }], states: { cold: 'これから、作品になる', hard: 'かたく しまった', bloom: '花が さいた', melt: 'とけて ひくくなった' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, rock: true, litStone:true, take: [['hard', s => s.hard, []], ['bloom', s => s.plant, ['plant']]], why: 'はじめは子どもの背の半分。大きさ4で大人をこえる' });
  }

  // ---- だれも すわらない席 ---- いすと、皿と、灯りが一つ
  {
    const FL = [27, -86];
    const draw = (c, G, o) => {
      const S = E.skin(o), w = S('umber'), cl = S('white'), t = S('red'), ink = S.line('wood'), R = rng(3, 128); E.ground(c, S, 126, 0, 0, 8);
      // いす。まっすぐ、卓に向けてある
      [[-46, -52, -46, -126], [-8, -52, -8, -126]].forEach(([x0, y0, x1, y1], i) => E.tube(c, [[x0, y0, 3.6], [x1, y1, 3.4]], w, S, { ink, v: 3.2 - i * .6 })); [-116, -98, -80].forEach((y, i) => { const p = B.path(`M-46 ${y - 6}Q-27 ${y - 11} -8 ${y - 6}V${y + 5}Q-27 ${y} -46 ${y + 5}Z`); if (S.lw) stroke(c, p, ink, S.lw * .9); fill(c, p, lin(c, -46, y - 8, -8, y + 5, at(w, 4.2), at(w, 2.4))); void i; }); [-46, -8].forEach(x => el(c, x, -128, 4, 4, at(w, 3.8), ink, 1.5)); E.tube(c, [[-46, -52, 3.4], [-48, 0, 3]], w, S, { ink, v: 2.4 });
      // 小さな卓と、白い掛け布
      [-30, 46].forEach(x => E.tube(c, [[x, -40, 4], [x + (x > 0 ? 3 : -3), 0, 3.4]], w, S, { ink, v: x > 0 ? 2 : 2.8 })); const top = [[-36, -72], [52, -72], [62, -56], [-46, -56]], cloth = B.path('M-36 -72L52 -72L62 -56C64 -44 60 -34 62 -24C52 -30 46 -22 36 -26C24 -30 18 -20 6 -25C-6 -29 -12 -21 -24 -25C-34 -29 -40 -22 -47 -26C-44 -38 -48 -46 -46 -56Z'); if (S.lw) stroke(c, cloth, S.ink('cloth'), S.lw); fill(c, cloth, lin(c, -40, -56, 60, -24, at(cl, 4.2), at(cl, 3), at(cl, 2.2))); fill(c, shape(top), lin(c, -40, -72, 50, -56, at(cl, 5), at(cl, 4.2))); if (S.lod) { [[-28, -52], [-6, -50], [18, -52], [40, -50]].forEach(([x, y]) => { line(c, [[x, y], [x - 2, y + 12], [x + 1, y + 24]], alpha(at(cl, 1), .4), 2.2, true); }); line(c, [[-46, -56], [62, -56]], alpha('#ffffff', .8), 1.4); line(c, [[-46, -34], [-24, -32], [6, -32], [36, -33], [61, -32]], alpha(at(t, 3), .9), 3, true); E.stitch(c, [[-46, -38], [-24, -36], [6, -36], [36, -37], [61, -36]], alpha(at(t, 3), .9), 1.1, 2.4, 2.4); }
      // 皿・さじ・小さな丸パン。手をつけた跡はない
      const p = S('china'); el(c, -6, -63.4, 21, 6.4, alpha('#3b2a4a', .25)); el(c, -7, -65, 21, 6.2, lin(c, -26, -70, 14, -60, at(p, 5), at(p, 3)), S.lw ? S.line('china') : 0, S.lw * .7); el(c, -7, -65.4, 14, 3.9, at(p, 3.9)); if (S.lod) el(c, -7, -65, 18, 5, null, alpha(at(S('blue'), 3), .85), 1.1); const bun = B.path('M-17 -66C-18 -75 -12 -78 -6 -78C0 -78 6 -74 4 -66C-2 -63 -12 -63 -17 -66Z'); if (S.lw) stroke(c, bun, S.line('crust'), S.lw * .8); fill(c, bun, E.puff(c, -7, -71, 12, 8, S('crust'), 3.2)); if (S.lod) { line(c, [[-12, -75], [-6, -73], [0, -75.4]], alpha(at(S('crust'), 5), .8), 1.3, true); line(c, [[20, -62], [34, -60]], at(S('silver'), 3.6), 2, true); el(c, 18, -62.4, 3.6, 1.9, at(S('silver'), 4.4), S.line('metal'), .8); }
      // 灯り
      const [x, y] = FL, wx = S('wax'), b = S('brass'); el(c, x, -66, 11, 3.6, lin(c, x - 10, 0, x + 10, 0, at(b, 4.6), at(b, 2)), S.line('metal'), 1.4); const ca = B.path(`M${x - 5} -66V${y + 6}Q${x} ${y + 3} ${x + 5} ${y + 6}V-66Q${x} -63.6 ${x - 5} -66Z`); if (S.lw) stroke(c, ca, S.line('paper'), S.lw * .8); fill(c, ca, lin(c, x - 5, 0, x + 5, 0, at(wx, 4.6), at(wx, 3))); line(c, [[x, y + 5], [x, y]], '#2b2234', 1.6);
    };
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain || S.ice || S.has('out')) return; const k = S.has('bright') ? 1.5 : 1; W.halo(c, FL[0], FL[1] - 8, 40 * k, '#ffd27a', .5); V.flame(c, FL[0], FL[1] + 2, 9 * k, 20 * k, o.t, 2, { ink: .5, calm: o.calm }); };
    W.add({ id: 'feastseat', name: 'だれも すわらない席', size: [128, 128], box: { x0: -72, x1: 76, y0: -138, y1: 14 }, draw, live, lights: (G, o) => { const s = W.words(o.state); return s.has('ice') || s.has('out') || s.has('stone') ? [] : [{ x: FL[0], y: FL[1] - 8, r: s.has('bright') ? 150 : 96, col: '#ffcf7a', al: .5, pool: 120 }]; }, anchors: () => ({ light: FL, seat: [-27, -60], center: [0, -66] }), face: [8, -44, { k: .8, gap: 11, mouth: 10 }], states: { normal: '灯りが 一つ', bright: '灯りが 大きくなった', out: '灯りが 消えている' } },
      { mat: 'wood', ice: [[-46, 2, 11, -.3], [50, 3, 9, .3]], glint: [[-24, -48, 12]], foot: 58, hit: 'center', take: [['out', s => s.wet && !s.fire, []], ['bright', s => s.light, []]], why: '大人の席 一人ぶん' });
  }

  // ---- 氷の柱 ---- 半分だけ凍った滝。奥に字。光をあてると、うらの ぬぐったあとが すける
  {
    const LET = [-8, -150], COLS = [[-46, 24, 8, .1], [-22, 32, 0, .35], [6, 34, 3, .6], [32, 28, -4, .8], [52, 18, 6, .95]];
    const draw = (c, G, o) => {
      const S = E.skin(o), k = S('ice'), t = S('stone'), R = rng(21, 132), cold = !S.has('melt'), ci = S.plain ? S.line('stone') : '#2d6794'; E.ground(c, S, 140, 0, 0, 10); const rk = [[-74, 4, 34, 22], [-40, 8, 30, 16], [44, 8, 34, 18], [74, 4, 28, 20]]; const rocks = l => l.forEach(([x, y, w, h], i) => { const q = V.shore([[x - w * .5, y], [x - w * .44, y - h * .7], [x - w * .1, y - h], [x + w * .34, y - h * .8], [x + w * .5, y]], R, 1.6), p = V.closed(q); if (S.lw) stroke(c, p, S.line('stone'), S.lw); fill(c, p, lin(c, x - w * .4, y - h, x + w * .4, y, at(t, 4), at(t, 1.6))); if (S.lod && !S.plain) W.snow(c, S, R, [[x - w * .4, y - h * .7], [x - w * .1, y - h], [x + w * .34, y - h * .8]], 4.4, { hang: .5 }); void i; }); rocks(rk.slice(0, 1).concat(rk.slice(3)));
      if (!cold) { const p = B.path('M-50 -276C-54 -180 -48 -80 -58 -4C-20 6 30 6 60 -4C52 -90 56 -190 50 -276Z'); fill(c, p, S.plain ? at(k, 3) : lin(c, -54, 0, 54, 0, alpha('#8fd3f2', .8), alpha('#d8f3ff', .9), alpha('#5bb0de', .8))); clip(c, p, () => { for (let i = 0; i < 13; i++) { const x = -48 + i * 8; line(c, [[x, -276], [x + R.pm(3), -140], [x + R.pm(4), 0]], alpha(i % 3 ? '#ffffff' : '#3b8fc6', i % 3 ? .55 : .4), R.in(1.4, 3.4), true); } }); }
      else {
        const out = B.path('M-60 -276C-66 -210 -58 -150 -64 -84C-70 -44 -66 -14 -70 2C-30 14 34 14 72 2C66 -20 70 -56 64 -92C58 -150 66 -214 60 -276Z'); if (S.lw) stroke(c, out, ci, S.lw * 1.2); fill(c, out, lin(c, -64, 0, 66, 0, [0, at(k, 3.6)], [.35, at(k, 2.5)], [.7, at(k, 1.9)], [1, at(k, 1.1)])); clip(c, out, () => {
          if (S.lod) { const dk = S.plain ? at(k, .9) : '#1c5a98'; c.save(); c.translate(-6, -150); c.scale(1, 1.5); const g = c.createRadialGradient(0, 0, 6, 0, 0, 48); g.addColorStop(0, alpha(dk, .82)); g.addColorStop(.5, alpha(dk, .5)); g.addColorStop(1, alpha(dk, 0)); c.fillStyle = g; c.fillRect(-50, -50, 100, 100); c.restore(); } // ぬぐったあと（うら側）。てのひら三つぶんの、なめらかな丸
          if (S.has('icelight') && !S.plain) { const g = c.createRadialGradient(-2, -150, 4, -2, -150, 150); g.addColorStop(0, '#fffbe0'); g.addColorStop(.35, alpha('#fff0ae', .8)); g.addColorStop(1, alpha('#bfe9ff', .1)); c.fillStyle = g; c.fillRect(-80, -280, 160, 290); const s = V.closed(V.shore(V.arc(28, -96, 21, 26, 0, TAU, 12).slice(0, 12), rng(5, 5), 2.4)); fill(c, s, alpha('#ffffff', .75)); [0, 1, 2].forEach(i => line(c, V.arc(28, -96 + i * 3, 15 - i * 3, 18 - i * 4, -2.6, -.4), alpha('#6fb6e2', .75), 2.2, true)); }
          W.mira(c, ...LET, 46, S.plain ? [[at(k, 4.8), 1]] : [[alpha('#123c74', .8), 1.9, .5], [S.has('icelight') ? '#d99a2c' : '#e6f8ff', 1]], 2.2);
          // 手前の、すきとおった氷の柱。字の前だけ うすい
          COLS.forEach(([x, w, d, u], i) => { const p = B.path(`M${x - w * .5} -280C${x - w * .62} -200 ${x - w * .3 + d} -120 ${x - w * .55} ${-16 + d}Q${x} ${16 + d} ${x + w * .5} ${-14 + d}C${x + w * .4} -110 ${x + w * .6 + d} -200 ${x + w * .5} -280Z`), a = i === 1 || i === 2 ? .3 : .72; fill(c, p, lin(c, x - w * .5, 0, x + w * .5, 0, [0, alpha(at(k, 4.9), a)], [.3, alpha(at(k, 3.6), a * .7)], [1, alpha(at(k, 1.6 + (1 - u)), a)])); if (S.lod) { line(c, [[x - w * .3, -274], [x - w * .34, -190], [x - w * .2 + d, -100], [x - w * .32, -26]], alpha('#ffffff', a + .2), 2.6, true); stroke(c, p, alpha(ci, .35), 1.1); } }); if (S.lod && !S.plain) V.fissure(c, R, { x0: -56, x1: 58, y0: -80, y1: -10 }, FROST, 3);
        });
        if (S.lod && !S.plain) { V.drips(c, [[-58, -200, 34, 4], [58, -180, 42, 4.4], [-62, -90, 26, 3.6], [62, -84, 30, 4], [-50, -262, 26, 3.6]]); if (!S.plain) { A.frost.crystal(c, -58, 5, 17, -.25, 4); A.frost.crystal(c, 56, 6, 15, .28, 6); } } }
      rocks(rk.slice(1, 3)); if (!cold && !S.plain) W.snow(c, S, R, [[-60, -274], [-20, -279], [24, -278], [58, -273]], 6); if (cold && !S.plain) { W.snow(c, S, R, [[-62, -274], [-20, -280], [24, -279], [62, -273]], 9); W.crumbs(c, S, R, [[-8, 12, 5], [12, 14, 3.6]]); }
    };
    // すきまを、細い水が まだ一すじ
    const live = (c, G, o) => { const S = E.skin(o); if (S.plain) return; const t = o.calm ? 1 : o.t; if (S.has('melt')) { for (let i = 0; i < 9; i++) { const u = (t * .9 + i * .23) % 1, x = -44 + i * 11; line(c, [[x, lerp(-274, -30, u * u)], [x, lerp(-274, -30, u * u) + 34]], alpha('#ffffff', .8 * (1 - u * .4)), 2.6); } for (let i = 0; i < 4; i++) V.puff(c, -44 + i * 30, -6 - 5 * sin(t * 2 + i), 11, .4); return; } line(c, [[44, -270], [45, -140], [43, -6]], alpha('#e9fbff', .7), 2.4, true); for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1; V.drop(c, 44, lerp(-268, -8, u * u), 2.6); } V.twinkle(c, [[-40, -220, 8], [...LET, 11], [40, -120, 7], [-46, -40, 7]], o.t, o.calm); };
    W.add({ id: 'icefall', name: '氷の柱', size: [132, 280], box: { x0: -98, x1: 98, y0: -296, y1: 22 }, draw, live, anchors: () => ({ letter: LET, center: [0, -130] }), face: [0, -60, { k: 1.3, gap: 18 }], states: { cold: '奥に、ミラの字', icelight: '光が すけて、うらの ぬぐったあとが見える', melt: 'また 流れだした' }, still: 'cold' },
      { mat: false, hit: 'center', skins: W.COLD, take: [['icelight', s => s.light && s.ice, []]], why: '大人の背より少し高い氷', touch: [W.touch('氷の面', [0, -140], [.5, .62], '手のひらで ふれる')] });
  }
  W.group('冬だけのもの', '春には、なくなる', ['snowdoor', 'frostpane', 'laundry', 'bonebox', 'icefountain', 'snowheap', 'snowman', 'snowwork', 'feastseat', 'icefall']);
})(ObjectArt);
