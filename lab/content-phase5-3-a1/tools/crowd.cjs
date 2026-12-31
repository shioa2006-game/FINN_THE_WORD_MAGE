/* 立ち位置の重なり。全場面を通しながら、人が 前の物や人に 半分以上 かくれる所を 出す。  node tools/crowd.cjs */
'use strict';
const W = require('./walk.cjs'), { C, HV } = W, seen = new Map(), mk = W.make;
W.make = s => { const w = mk(s), d = w.dress; w.dress = () => { d(); note(w); }; return w; };
const flat = new Set(['reflection', 'pond', 'puddle', 'scroll']);
function note(w) {
  const pl = w.S.place, P = C.places[pl]; if (!P) return; const es = w.ents.filter(e => !e.gone && !(e.s && e.s.hid)).map(e => { const d = e.d || e, t = C.things[e.kind] || {}, q = (P.points || {})[e.id] || [d.x, d.y]; return { id: e.id, kind: e.kind || d.kind, x: q[0], y: q[1], z: d.z ?? q[1], w: (d.w || t.w || 80) * (d.k || 1), h: d.h || t.h || 200, who: !!(d.person || HV.CHARS && HV.CHARS[e.kind] || ['fin', 'lotta', 'nils'].includes(e.id) || t.person) }; });
  for (const a of es) if (a.who) for (const b of es) { if (a === b || b.z <= a.z || flat.has(b.kind)) continue; const ox = Math.min(a.x + 34, b.x + b.w * .45) - Math.max(a.x - 34, b.x - b.w * .45), oy = a.y - Math.max(a.y - a.h, b.y - b.h); if (ox > 36 && oy > a.h * .4 && b.y - b.h < a.y) { const k = `${pl} ${a.id}(${a.x},${a.y}) ← ${b.id}(${b.x},${b.y})`; seen.set(k, (seen.get(k) || new Set()).add(w.S.step)); } }
  for (const a of es) if (a.who && (a.x < 60 || a.x > 1560)) seen.set(`${pl} ${a.id} が はし ${a.x}`, new Set([w.S.step]));
}
let calls = 0; { const m2 = W.make; W.make = s => { const w = m2(s), d = w.dress; w.dress = () => { d(); calls++; }; return w; }; }
const { walk } = require('./walk_test.cjs'); walk({ w1: 0, w4: 0, o1: 0, o2: 0, o3: 0, q1: 0, q2: 0, j1: 0, j2: 0, j3: 0, j5: 0, j6: 0, y1: 0, y1b: 0, tags: 0, back: 0 });
console.log('調べた並び', calls); if (!seen.size) console.log('人が大きくかくれる所：なし'); for (const [k, s] of seen) console.log(k, '…', [...s].join(' '));
