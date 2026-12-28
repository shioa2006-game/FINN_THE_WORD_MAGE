/* 仕上げの土台（Phase 3.0-F）。3.0-D・3.0-E の素材を全部読んだあと、この工程の最初に読み込む。
   ・A.before … 上書きする前の素材と受け渡し口。仕上げの下地と、新旧比較に使う
   ・A.studio … 絵を1度だけ別の紙へ描き、縁の霜・縁の光・輪郭の補強を足してから戻す
   元のファイルは書き換えない。紙は使い回し、画像を保存する仕組み（bank.js）はそのまま使う。 */
(A => {
  'use strict';
  const { max, min, ceil, floor, hypot, abs } = Math, K = A.kinds;
  A.before = { kinds: { ...K }, resolve: A.resolve, paint: A.paint, lights: A.lights, live: A.live, release: A.releaseE || A.release };

  // ---- 紙 ---- 3枚組。入れ子で呼ばれたら次の組を使う
  const LIMIT = 6e6, pads = []; let deep = 0;
  const pad = (i, w, h) => { let p = pads[i]; if (!p) { const cv = document.createElement('canvas'); cv.width = cv.height = 8; p = pads[i] = { cv, g: cv.getContext('2d') }; } if (p.cv.width < w || p.cv.height < h) { p.cv.width = max(w, p.cv.width); p.cv.height = max(h, p.cv.height); } return p; };
  /* box＝素材の座標の範囲。fn(S) の中で S.page(0) に仕上がりを描く。
     S.page(n) … 消してから渡す。S.on(p, how, alpha, f) … 重ね方を決めて描く
     S.lay(to, from, how, alpha, dx, dy) … 紙から紙へ。dx,dy は素材の単位のずれ */
  A.studio = (c, box, fn, room = 12) => {
    const m = c.getTransform(), real = hypot(m.a, m.b) || 1, x0 = box.x0 - room, y0 = box.y0 - room, W = box.x1 - box.x0 + room * 2, H = box.y1 - box.y0 + room * 2, q = min(real, Math.sqrt(LIMIT / (W * H)));
    // まっすぐ置かれているときは、画素をそろえて戻す（にじませない）
    const flat = q === real && m.b === 0 && m.c === 0 && m.a > 0 && abs(m.a - m.d) < 1e-6, X = flat ? floor(m.e + x0 * q) : 0, Y = flat ? floor(m.f + y0 * q) : 0, ox = flat ? m.e - X : -x0 * q, oy = flat ? m.f - Y : -y0 * q, w = ceil(W * q) + 2, h = ceil(H * q) + 2, base = deep * 3; deep++;
    const S = {
      q, box, w, h,
      page: n => { const p = pad(base + n, w, h), g = p.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, p.cv.width, p.cv.height); g.imageSmoothingQuality = 'high'; g.setTransform(q, 0, 0, q, ox, oy); return p; },
      on: (p, how, alpha, f) => { const g = p.g; g.save(); g.globalCompositeOperation = how; g.globalAlpha = alpha; f(g); g.restore(); },
      lay: (to, from, how = 'source-over', alpha = 1, dx = 0, dy = 0) => { const g = to.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = how; g.globalAlpha = alpha; g.drawImage(from.cv, 0, 0, w, h, dx * q, dy * q, w, h); g.restore(); },
      wash: (p, col, how = 'source-atop', alpha = 1) => { const g = p.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = how; g.globalAlpha = alpha; g.fillStyle = col; g.fillRect(0, 0, w, h); g.restore(); }
    };
    try { const out = fn(S) || pads[base]; c.save(); if (flat) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(out.cv, 0, 0, w, h, X, Y, w, h); } else c.drawImage(out.cv, 0, 0, w, h, x0, y0, w / q, h / q); c.restore(); } finally { deep--; }
  };
  A.studio.clear = () => { pads.forEach(p => { p.cv.width = p.cv.height = 8; }); };
  Object.defineProperty(A.studio, 'bytes', { get: () => pads.reduce((n, p) => n + p.cv.width * p.cv.height * 4, 0) });

  /* 縁の帯。to へ、from の輪郭のうち (dx,dy) の反対側を向いた縁だけを、col の色で残す。
     例：(0, 2) なら上を向いた縁、(1.2, 1.6) なら左上の縁。floor より下（接地の影・草）には付けない */
  A.studio.edge = (S, to, from, dx, dy, col, floorY = -1.5) => { S.lay(to, from); S.lay(to, from, 'destination-out', 1, dx, dy); if (floorY !== null) S.on(to, 'destination-out', 1, g => { g.fillStyle = '#000'; g.fillRect(-900, floorY, 1800, 900); }); if (col) S.wash(to, col, 'source-in'); return to; };
})(ObjectArt);
