// 検査用：第一章の規則（本編の js/ を読むだけ）と 二章のデータを node で そろえる
const path = require('path');
const ORDER = ['ch2', 'things', 'places', 'tags', 'puzzles', 'act1', 'act2', 'act3', 'act4', 'act5', 'act6', 'act7', 'talks', 'reacts', 'sides', 'growth', 'beasts', 'fights', 'carry', 'connect'];
const C = require('../data/ch2.js');
ORDER.slice(1).forEach(f => { try { require('../data/' + f + '.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND' || !process.env.CH2_DRAFT) throw e; } });
const HV = require('../../../tools/load.cjs');
module.exports = { C, HV, ORDER, ROOT: path.resolve(__dirname, '../../..'), HERE: path.resolve(__dirname, '..') };
