/* 調整案の表。案 ＝ 土台の値（tune）の さしかえ ＋ 相手ごとの差しかえ（foes）。 */
const fs = require('fs'), path = require('path'), { NOW, patches } = require('./base.cjs'), FOE = require('./foes.cjs');
const made = {};
function make(id, def) { const T = Object.assign({}, NOW, def.tune); return { id, name: def.name, about: def.about, def, tune: T, patches: patches(T).concat(FOE.patches(def.foes || {})), setup: HV => { HV.CUT = { guard: T.guard, brace: T.brace }; } }; }
const DEFS = { base: { name: '土台だけ（値は現行のまま）' } };
const dir = path.join(__dirname, 'variants'); if (fs.existsSync(dir)) fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().forEach(f => { DEFS[f.replace('.json', '')] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); });
// いまの本編（v0.3.1 から）は 数字が HV.battle.TUNE に出ているので、文字列を 差しかえずに 値だけ変えて試せる： {"main":1,"name":"…","tune":{…},"foes":{"shika":{"hp":160}}}
const main = def => ({ main: 1, id: def.name || 'main', name: def.name, def, patches: [], setup: HV => { Object.assign(HV.battle.TUNE, def.tune); Object.keys(def.foes || {}).forEach(k => Object.assign(HV.beasts[k], def.foes[k])); if (def.patch) def.patch(HV); } });
// Phase 4.5-D の案（"d":1）は v45d.cjs が つくる。一部だけ変えて試す： {"d":1,"from":"V9","name":"…","nils":{…},"foes":{"kage":{"atk":30}}}
function get(id) { if (made[id]) return made[id]; const D45 = require('./v45d.cjs'); if (DEFS[id] && DEFS[id].d) return (made[id] = D45.make(id, DEFS[id], DEFS)); if (id.startsWith('{"d"')) { const q = JSON.parse(id); return (made[id] = D45.make(q.name || 'd', q, DEFS)); } if (id === 'main') return (made[id] = main({ name: 'main' })); if (id.startsWith('{"main"')) return (made[id] = main(JSON.parse(id))); let def = DEFS[id]; if (!def && id.startsWith('{')) def = JSON.parse(id); if (!def) throw new Error('そんな案は ない：' + id); if (def.from) { const a = DEFS[def.from] || {}; def = Object.assign({}, a, def, { tune: Object.assign({}, a.tune, def.tune), foes: merge(a.foes, def.foes) }); } return (made[id] = make(id, def)); }
function merge(a, b) { const o = Object.assign({}, a); Object.keys(b || {}).forEach(k => { o[k] = Object.assign({}, o[k], b[k]); }); return o; }
module.exports = { get, DEFS };
