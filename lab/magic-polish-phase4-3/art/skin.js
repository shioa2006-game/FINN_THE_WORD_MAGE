/* 体の面の処理。描いた体を1枚の作業用の画布に写し、色の版を体の形で切り抜いて重ねる。
   元の絵の線と陰影は残り、体の外へはみ出さない。画布は3枚を使い回す（ふえない）。
   K.skin(g, job, paint, layers)  layers … (S) => void の並び
     S.layer(合成の種類, 濃さ, c => {…体の座標で描く…})   体の形に切り抜いて重ねる
     S.rim(c, dx, dy, 色, 濃さ)                            体の縁だけを塗る。dx,dy は光の来る向きと幅 */
(K => {
  'use strict';
  const { max, min, ceil, hypot } = Math, SIZE = 760, sheets = [];
  const sheet = i => sheets[i] ||= Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }).getContext('2d');
  K.sheets = () => sheets.length;
  K.skin = (g, job, layers) => {
    const mx = g.getTransform(), dev = hypot(mx.a, mx.b), x0 = -job.w * .8 - 26, x1 = -x0, y0 = -job.h * 1.24 - 26, y1 = 30;
    // 人物を同じ解像度で貼り直す場合は作業用画布の原点を実画素に合わせる。
    // 足もとや杖先は丸めず、余白を変えて顔の細線の二重補間を防ぐ。
    const cap = min(2.4, (SIZE - 6) / (x1 - x0), (SIZE - 6) / (y1 - y0));
    const exact = !mx.b && !mx.c && dev > 0 && mx.d > 0 && max(dev, mx.d) <= cap;
    const q = exact ? dev : min(max(.5, job.e.d.person ? dev * 1.4 : dev), cap), qy = exact ? mx.d : q;
    const align = (x, a, b, z) => exact ? (Math.round(b + a*x) - b)/a - 2/z : x - 2/z;
    const left = align(x0, mx.a, mx.e, q), top = align(y0, mx.d, mx.f, qy);
    const W = ceil((x1 - x0) * q) + 4, H = ceil((y1 - y0) * qy) + 4;
    const a = sheet(0), b = sheet(1), d = sheet(2), wipe = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); }, aim = c => c.setTransform(q, 0, 0, qy, -left * q, -top * qy);
    K.stats.skin++; wipe(a); a.save(); aim(a); a.lineCap = a.lineJoin = 'round'; job.paint(a); a.restore(); a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
    const lay = src => g.drawImage(src.canvas, 0, 0, W, H, left, top, W / q, H / qy);
    lay(a); let rims = 0;
    const S = {
      q, x0, y0, x1, y1, job,
      layer(mode, k, fn) {
        if (k <= .01) return; rims = 0; wipe(b); b.save(); aim(b); b.lineCap = b.lineJoin = 'round'; fn(b); b.restore(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'destination-in'; b.drawImage(a.canvas, 0, 0, W, H, 0, 0, W, H);
        g.save(); g.globalAlpha *= min(1, k); g.globalCompositeOperation = mode; lay(b); g.restore();
      },
      rim(c, dx, dy, col, k = 1) {
        if (job.busy && rims++) return; // 混んでいるときは、重ねごとに1本だけ
        wipe(d); d.drawImage(a.canvas, 0, 0, W, H, 0, 0, W, H); d.globalCompositeOperation = 'destination-out'; d.drawImage(a.canvas, 0, 0, W, H, dx * q, dy * qy, W, H); d.globalCompositeOperation = 'source-in'; if (typeof col === 'function') { aim(d); col(d); d.setTransform(1, 0, 0, 1, 0, 0); } else { d.fillStyle = col; d.fillRect(0, 0, W, H); }
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= min(1, k); c.drawImage(d.canvas, 0, 0, W, H, 0, 0, W, H); c.restore();
      },
      all(c, col) { c.fillStyle = col; c.fillRect(x0, y0, x1 - x0, y1 - y0); },
      // 顔のまわりの塗りを薄くする。keep … 残す濃さ
      spare(c, keep = 0) { for (const [x, y, r] of job.faces) { c.save(); c.globalCompositeOperation = 'destination-out'; const p = c.createRadialGradient(x, y, r * .5, x, y, r * 1.3); p.addColorStop(0, `rgba(0,0,0,${1 - keep})`); p.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = p; c.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8); c.restore(); } }
    };
    // destination-in / source-in は描く矩形の外にも作用する。版ごとに760角の全域を
    // 合成せず、この体を貼り戻す画素だけを処理する。解像度・重ね順・縁の数は同じ。
    for (const c of [b, d]) {
      c.save(); c.resetTransform(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    }
    try { layers.forEach(f => f(S)); }
    finally { b.restore(); d.restore(); }
  };
  K.skin.drop = () => { sheets.forEach(c => { c.canvas.width = c.canvas.height = 0; }); sheets.length = 0; };
})(MagicArt);
