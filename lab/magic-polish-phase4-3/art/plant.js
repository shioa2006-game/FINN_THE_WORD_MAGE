/* つると花。茎は足もとから体の側面をのぼり、手前と奥を交互に回る。顔の高さへ来る前に止まり、先は体の外へそれて葉をひらく。
   かかった瞬間から 1.2 秒かけて伸び、葉、つぼみ、花の順に開く。花は頭の横と肩に寄せる */
(K => {
  'use strict';
  const { A, hash: H } = K, { lerp, clamp } = A, { sin, cos, PI, max, min, round, hypot, atan2 } = Math;
  /* つるの道。2本が反対向きに回る。戻り値の front は手前を通る区間 */
  function paths(job) {
    const f = job.form, m = job.m; if (m.vineKey === f.t && m.vine) return m.vine; const face = job.faces, limit = face.length ? min(...face.map(([, y, r]) => y > f.top + f.h * .5 ? y + r * 1.1 : y + r * 1.25)) : lerp(f.bottom, f.top, .86), low = face.some(([x, y]) => y > lerp(f.bottom, f.top, .4) || Math.abs(x - (f.x0 + f.x1) / 2) > f.w * .16), list = [], turns = clamp(f.h / max(40, f.w) * .8, .8, 1.7);
    for (let j = 0; j < 2; j++) {
      const q = [], n = 40, dir = j ? -1 : 1, top = low ? lerp(f.bottom, f.top, .8 - j * .16) : lerp(f.bottom, max(limit, f.top + f.h * .12), j ? .74 : 1);
      for (let i = 0; i <= n; i++) { const u = i / n, y = lerp(f.bottom - 2, top, u), [a, b] = f.span(y), g = PI * (.05 + (j ? .1 : 0)) + u * turns * PI * 2, cx = (a + b) / 2, half = (b - a) / 2 + 2, z = sin(g); let x = cx - dir * cos(g) * half; const hid = K.onFace(job, x, y, 5); const sag = max(0, z) * clamp(half * .3, 3, 20) + sin(u * 19 + j * 2) * 1.3; q.push({ x, y: y + sag, front: z > 0 && !hid, side: x < cx ? -1 : 1 }); }
      list.push(q);
    }
    m.vineKey = f.t; return m.vine = list;
  }
  const runs = (q, front, grow) => { const out = [], last = (q.length - 1) * grow; let cur = null; for (let i = 0; i < q.length; i++) { if (i > last + 1) break; const e = i > last ? last - i + 1 : 1, p = e < 1 && i ? [lerp(q[i - 1].x, q[i].x, e), lerp(q[i - 1].y, q[i].y, e)] : [q[i].x, q[i].y]; if (q[i].front === front) { if (!cur) { cur = { i0: i, p: i ? [[q[i - 1].x, q[i - 1].y]] : [] }; out.push(cur); } cur.p.push(p); } else if (cur) { cur.p.push(p); cur = null; } } if (cur) cur.end = 1; return out.filter(r => r.p.length > 1); };
  // 葉。丸みのある若葉。u は開き具合
  const LEAF = A.pathOf(k => { k.moveTo(0, 0); k.bezierCurveTo(-.62, -.18, -.66, -.86, 0, -1.3); k.bezierCurveTo(.66, -.86, .62, -.18, 0, 0); k.closePath(); });
  K.leaf = (c, x, y, r, an, u = 1, dark = 0) => { if (u <= .02) return; r *= u; if (r <= 28) return K.stamp(c, dark ? 'leaf-' : 'leaf', g => blade(g, dark), x, y, r, an); c.save(); c.translate(x, y); c.rotate(an); c.scale(r, r); blade(c, dark); c.restore(); };
  const blade = (c, dark) => { c.fillStyle = dark ? '#3f7636' : '#7cbf46'; c.strokeStyle = '#23431f'; c.lineWidth = .16; c.stroke(LEAF); c.fill(LEAF); c.clip(LEAF); c.fillStyle = dark ? '#558c40' : '#b4e268'; c.beginPath(); c.moveTo(0, .1); c.lineTo(0, -1.4); c.lineTo(-1, -1.4); c.lineTo(-1, .1); c.fill(); c.strokeStyle = dark ? '#2f5c2b' : '#4d8a35'; c.lineWidth = .08; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -1.15); c.stroke(); };
  function climb(c, job, a, front) {
    const f = job.form, z = clamp(min(f.w, f.h) * .036, 2.4, 5.4), leafy = clamp(min(f.w, f.h) * .1, 7, 15), wave = job.calm ? 0 : sin(job.t * 1.6 + job.seed) * .1;
    paths(job).forEach((q, j) => {
      const grow = K.out(clamp(a * 1.25 - j * .12, 0, 1)), n = q.length - 1;
      for (const r of runs(q, front, grow)) { const a0 = r.i0 ? 1 : .7, a1 = r.end ? 0 : 1; K.ribbon(c, r.p, z * 2, '#23401f', a0, a1); K.ribbon(c, r.p, z * 1.3, front ? '#5e9c3c' : '#44753a', a0, a1); if (front) K.ribbon(c, r.p.map(([x, y]) => [x - z * .12, y - z * .26]), z * .42, '#b7e36f', a0, a1); }
      for (let i = 1 + j; i <= n; i += 3) { const p = q[i], u = i / n; if (p.front !== front || u > grow) continue; const s = q[max(0, i - 1)], e = q[min(n, i + 1)], along = atan2(e.y - s.y, e.x - s.x) + PI / 2, d = ((i - 1 - j) / 3) % 2 ? 1 : -1, open = K.back(clamp((grow - u) * 5, 0, 1)); K.leaf(c, p.x, p.y, leafy * (.62 + .4 * H(i * 3 + j)), along + d * (.95 + .3 * H(i)) + wave, open, !front); }
      // 巻きひげ。先がくるりと丸まる
      if (front && grow > .5) for (const i of [8 + j * 5, 22 + j * 4]) { const p = q[i]; if (!p?.front || i / n > grow) continue; const w = [], l = leafy * 1.1; for (let k = 0; k <= 12; k++) { const u = k / 12, g = u * 6.4; w.push([p.x + p.side * (l * u * .9 + cos(g) * l * .26 * u), p.y + l * u * .7 + sin(g) * l * .26 * u]); } K.ribbon(c, w, z * .8, '#3f7a34', 1, .2); }
    });
    // 地面の株。茎の切り口を隠す
    if (front && job.lift < 8) for (let i = 0; i < 6; i++) { const q = paths(job)[i % 2][0], d = i - 2.5; K.leaf(c, q.x + d * leafy * .16, f.bottom + 1, leafy * (.7 + .3 * H(i)), d * .5 + wave, K.back(clamp(a * 3, 0, 1)), i % 3 === 0); }
  }
  const PINK = [['#ffd3e0', '#ff8fb2', '#c84a7c'], ['#fff6cf', '#ffd25e', '#c2782a'], ['#ece0ff', '#b99cf4', '#7552b4'], ['#ffffff', '#ffe3ea', '#cf8aa2']];
  // 花。花びらは5枚、少しずつ開く。open は 0（つぼみ）〜1
  K.bloom = (c, x, y, r, i, open = 1, rot = 0) => {
    if (open <= .02) return; const [hi, mid, lo] = PINK[i % 4]; c.save(); c.translate(x, y); c.rotate(rot); c.scale(open, open); c.lineWidth = r * .13; c.strokeStyle = lo;
    for (let k = 0; k < 5; k++) { c.save(); c.rotate(k / 5 * PI * 2); const g = c.createLinearGradient(0, -r * 1.08, 0, 0); g.addColorStop(0, hi); g.addColorStop(1, mid); c.beginPath(); c.moveTo(0, -r * .1); c.bezierCurveTo(-r * .62, -r * .34, -r * .52, -r * 1.02, -r * .12, -r * 1.02); c.quadraticCurveTo(0, -r * .9, r * .12, -r * 1.02); c.bezierCurveTo(r * .52, -r * 1.02, r * .62, -r * .34, 0, -r * .1); c.fillStyle = g; c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#ffdf6a'; c.strokeStyle = '#b0702a'; c.beginPath(); c.arc(0, 0, r * .3, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff8d8'; c.beginPath(); c.arc(-r * .08, -r * .1, r * .1, 0, 7); c.fill(); c.restore();
  };
  K.state('vine', { order: 90, rate: [1.25, .45], when: (s, e) => s.vine && e.kind !== 'bridge' && e.kind !== 'river', under(c, job, a) { climb(c, job, a, false); }, over(c, job, a) { climb(c, job, a, true); } });
  // 花のつく所。頭の横にひとかたまり、つるがあれば茎の上にも
  function spots(job) {
    const f = job.form, m = job.m; if (m.bloomKey === f.t && m.bloomAt) return m.bloomAt; const [x, y, r] = job.faces[0] || [lerp(f.x0, f.x1, .62), f.top + f.h * .2, min(f.w, f.h) * .3], z = clamp(min(f.w, f.h) * .105, 6, 15) * (job.faces.length ? 1 : .85), out = [], side = x < -f.w * .12 ? 1 : job.seed % 2 ? 1 : -1;
    // 頭の上の縁に沿って、横へ流れるように3輪
    for (const [d, k, i] of [[.5, 1.15, 0], [.95, .82, 1], [.08, .66, 2]]) { const X = clamp(x + side * r * d, f.x0 + 3, f.x1 - 3), Y = max(f.roof(X) + z * .42, y - r * 1.9); out.push([X, Y, z * k, i]); }
    if (!job.s.vine) { const Y = lerp(f.bottom, f.top, .42), [a, b] = f.span(Y), X = side > 0 ? [b - z * .5, a + z * .5] : [a + z * .5, b - z * .5]; for (const q of X) if (!K.onFace(job, q, Y, z * .5)) { out.push([q, Y, z * .62, 3]); break; } }
    m.bloomKey = f.t; return m.bloomAt = out;
  }
  K.state('flower', {
    order: 95, rate: [.7, .4], when: (s, e) => s.flower && !/\bsil\b/.test(e.d.tags || '') && e.kind !== 'bridge' && e.kind !== 'river',
    over(c, job, a) {
      const sway = job.calm ? 0 : sin(job.t * 2 + job.seed) * .1;
      spots(job).forEach(([x, y, r, i], j) => { const o = K.back(clamp(a * 1.7 - j * .18, 0, 1)); if (o <= .02) return; for (const d of [-1, 1]) K.leaf(c, x + d * r * .35, y + r * .2, r * 1.25, d * 1.75 + sway, o, d < 0); K.bloom(c, x, y, r, i + job.seed, o, sway + i); });
      if (job.s.vine && a > .5) paths(job).forEach((q, j) => { for (const i of [9 + j * 3, 19 - j * 2]) { const p = q[i]; if (p?.front) K.bloom(c, p.x, p.y, clamp(min(job.form.w, job.form.h) * .06, 4, 9), i + j, K.back((a - .5) * 2), i + sway); } });
    }
  });
})(MagicArt);
