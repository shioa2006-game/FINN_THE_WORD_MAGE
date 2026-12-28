/* 明るさの仕上げ（Phase 3.0-F）。どれも輪郭から作るので、種類ごとの描き足しは要らない。
   ・aglow … 光をやどした物。上から白を重ねず、暗い線と材質の差を残したまま、中と縁を明るくする
   ・dark  … 夜や暗い部屋に置く物。左上の縁に、空の色の細い光を入れる。発光ではない（場面の照明で一緒に暗くなる）
   ・petrify … 石になった道具。粒と一段の暗さを足す
   ・small … 画面上で小さく見える物。輪郭を画面の約1画素ぶん太くし、細かい筋を省いて、面の明暗を強める */
(A => {
  'use strict';
  const { pow, max } = Math, L = A.light = {};
  L.aglow = (S, p, kind, G, o) => {
    const [w, h] = A.kinds[kind].size, e = S.page(1), k = 1 / pow(o.mag || 1, .4); S.lay(e, p); S.wash(e, '#ffb02e', 'soft-light', .6); S.wash(e, '#ffd873', 'overlay', .24);
    S.on(e, 'screen', 1, g => { const r = max(w, h) * .62, q = g.createRadialGradient(0, -h * .5, 0, 0, -h * .5, r); q.addColorStop(0, '#ffd56c78'); q.addColorStop(.55, '#ffc24a3c'); q.addColorStop(1, '#ffb02e00'); g.fillStyle = q; g.fillRect(-r, -h * .5 - r, r * 2, r * 2); });
    S.lay(e, p, 'destination-in'); S.lay(p, e, 'source-atop');
    for (const [dx, dy, a] of [[1, 1.5, .95], [-1.2, 1, .7], [0, -1.1, .45]]) { A.studio.edge(S, e, p, dx * k, dy * k, '#fff4bd', o.up ? 80 : 1); S.lay(p, e, 'source-atop', a); }
  };
  L.source = (kind, G, o) => { const [w, h] = A.kinds[kind].size; return { x: 0, y: -h * .5, r: max(w, h) * .95 + 14, col: '#ffe08a', al: .44, pool: w * .85 + 20 }; };
  L.dark = (S, p, kind, G, o) => { const e = S.page(1), k = 1 / pow(o.mag || 1, .4); A.studio.edge(S, e, p, 1.9 * k, 2.4 * k, '#8fa6ff', o.up ? 60 : -2.5); S.lay(p, e, 'source-atop', .34); A.studio.edge(S, e, p, .95 * k, 1.3 * k, '#dbe6ff', o.up ? 60 : -2.5); S.lay(p, e, 'source-atop', .78); };
  /* 石になった道具。色を抜くだけでは、もとの明るさと変わらず見分けにくい。白い紙・磁器・わらは一段暗く、暗い木と金具は一段明るくして、石の粒を載せる。形は変えない */
  const PALE = new Set(['book', 'bookpile', 'dict', 'teacup', 'kite', 'basket', 'broom', 'candle', 'dragonbone', 'bowl', 'globe', 'rlamp']);
  L.petrify = (S, p, kind, G, o) => {
    const keep = S.page(1); S.lay(keep, p); if (PALE.has(kind)) S.wash(p, '#c3bccd', 'multiply', .85); else S.wash(p, '#a7a2b4', 'screen', .3); S.lay(p, keep, 'destination-in'); const R = A.rng(G.seed || 1, 977), [w, h] = A.kinds[kind].size, n = (o.lod ?? 2) ? Math.min(90, Math.round(w * h / 46)) : 12;
    S.on(p, 'source-atop', 1, g => { for (let i = 0; i < n; i++) { const x = R.pm(w * .62), y = -R() * h * 1.1, r = R.in(.5, 1.35), up = i % 3 === 0; g.fillStyle = up ? '#f4f0f266' : '#2f2a4470'; g.beginPath(); g.ellipse(x, y, r * R.in(.9, 1.7), r, R.pm(1), 0, 7); g.fill(); } });
  };
  const INK = { rock: '#2f2942', stone: '#30304a', bush: '#132c38', log: '#2b1a27', bowl: '#1d2744', teacup: '#4a3b60', pole: '#15122a' };
  L.small = (S, p, kind, G, o, dark) => {
    const e = S.page(1), u = 1 / S.q, ice = /\bice\b/.test(o.state || ''), r = 1.05 * u; S.lay(e, p); S.lay(e, p, 'soft-light', .8); S.lay(e, p, 'destination-in'); S.lay(p, e, 'source-atop', .75);
    A.studio.edge(S, e, p, .8 * u, 1.15 * u, '#fff7e2', o.up ? 60 : -2); S.lay(p, e, 'source-atop', .42);
    const g = S.page(2); for (let i = 0; i < 8; i++) S.lay(g, p, 'source-over', 1, Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); if (!o.up) S.on(g, 'destination-out', 1, q => { q.fillStyle = '#000'; q.fillRect(-900, 1, 1800, 900); }); S.wash(g, ice ? '#24557f' : INK[kind] || '#2c1826', 'source-in'); S.lay(p, g, 'destination-over', .92);
    // 夜は暗い線が地面に沈むので、線の外の左上にだけ、月明かりの細い線を足す
    if (dark) { const n = S.page(1); S.lay(n, g, 'source-over', 1, -.8 * u, -1 * u); if (!o.up) S.on(n, 'destination-out', 1, q => { q.fillStyle = '#000'; q.fillRect(-900, -1.5, 1800, 900); }); S.wash(n, '#b9c8ff', 'source-in'); S.lay(p, n, 'destination-over', .72); }
  };
})(ObjectArt);
