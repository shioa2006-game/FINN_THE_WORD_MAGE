/* node tools/crowd.cjs。操作を待つ場面で人と物の配置を比較する。実画面の描画と選択は本編で検査する。 */
'use strict';
const { C, HV } = require('./walk.cjs'), seen = new Map();
const flat = new Set(['reflection', 'pond', 'puddle', 'scroll']);
function note(w) {
  const pl = w.S.place, P = C.places[pl]; if (!P) return; const es = w.ents.filter(e => !e.gone && !(e.s && e.s.hid)).map(e => { const d = e.d || e, t = C.things[e.kind] || {}, q = (P.points || {})[e.id] || [d.x, d.y]; return { id: e.id, kind: e.kind || d.kind, x: q[0], y: q[1], z: d.z ?? q[1], w: (d.w || t.w || 80) * (d.k || 1), h: d.h || t.h || 200, who: !!(d.person || HV.CHARS && HV.CHARS[e.kind] || ['fin', 'lotta', 'nils'].includes(e.id) || t.person) }; });
  for (const a of es) if (a.who) for (const b of es) { if (a === b || b.z <= a.z || flat.has(b.kind)) continue; const ox = Math.min(a.x + 34, b.x + b.w * .45) - Math.max(a.x - 34, b.x - b.w * .45), oy = a.y - Math.max(a.y - a.h, b.y - b.h); if (ox > 36 && oy > a.h * .4 && b.y - b.h < a.y) { const k = `${pl} ${a.id}(${a.x},${a.y}) ← ${b.id}(${b.x},${b.y})`; seen.set(k, (seen.get(k) || new Set()).add(w.S.step)); } }
  for (const a of es) if (a.who && (a.x < 60 || a.x > 1560)) seen.set(`${pl} ${a.id} が はし ${a.x}`, new Set([w.S.step]));
}
let calls = 0;
const { walk } = require('./walk_test.cjs');
walk({hook:(_, {S,w})=>{note({S,ents:w.ents});calls++;}}).then(()=>{
  if(!calls)throw Error('検査対象なし');
  console.log('調べた並び', calls);
  for(const [k,s] of seen)console.log(k,'…',[...s].join(' '));
}).catch(e=>{console.error(e);process.exitCode=1;});
