/* 調整案の表。案 ＝ 土台の値（tune）の さしかえ ＋ 相手ごとの差しかえ（foes）。 */
const fs = require('fs'), path = require('path'), { NOW, patches } = require('./base.cjs'), FOE = require('./foes.cjs');
const made = {};
function make(id, def) { const T = Object.assign({}, NOW, def.tune); return { id, name: def.name, about: def.about, def, tune: T, patches: patches(T).concat(FOE.patches(def.foes || {})), setup: HV => { HV.CUT = { guard: T.guard, brace: T.brace }; } }; }
const DEFS = { base: { name: '土台だけ（値は現行のまま）' } };
const dir = path.join(__dirname, 'variants'); if (fs.existsSync(dir)) fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().forEach(f => { DEFS[f.replace('.json', '')] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); });
function get(id) { if (made[id]) return made[id]; let def = DEFS[id]; if (!def && id.startsWith('{')) def = JSON.parse(id); if (!def) throw new Error('そんな案は ない：' + id); if (def.from) { const a = DEFS[def.from] || {}; def = Object.assign({}, a, def, { tune: Object.assign({}, a.tune, def.tune), foes: merge(a.foes, def.foes) }); } return (made[id] = make(id, def)); }
function merge(a, b) { const o = Object.assign({}, a); Object.keys(b || {}).forEach(k => { o[k] = Object.assign({}, o[k], b[k]); }); return o; }
module.exports = { get, DEFS };
