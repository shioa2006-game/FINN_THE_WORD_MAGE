/* 種から 同じ乱数の列を つくる（mulberry32）。方針のゆらぎにだけ使う。本編の戦闘規則には 乱数がない */
module.exports = seed => { let a = seed >>> 0; const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.pick = l => l[Math.floor(r() * l.length)]; r.chance = p => r() < p; return r; };
module.exports.hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
