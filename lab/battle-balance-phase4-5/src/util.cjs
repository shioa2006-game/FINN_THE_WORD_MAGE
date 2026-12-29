const add = (o, k, n) => { o[k] = (o[k] || 0) + (n === undefined ? 1 : n); return o; };
const mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
const pct = (l, p) => { if (!l.length) return 0; const s = l.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const r1 = n => Math.round(n * 10) / 10, r2 = n => Math.round(n * 100) / 100;
module.exports = { add, mean, pct, r1, r2 };
