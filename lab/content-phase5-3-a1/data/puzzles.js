/* 解と段階ヒントは各幕の判定・台詞と一緒に管理する。 */
(function (root) {
  'use strict';
  const C = root.Ch2 || require('./ch2.js');
  C.MUST = ['ruf', 'ig', 'ak', 'non', 'sil', 'sana', 'ami', 'vel', 'tor', 'nil'];
  C.miraSeen = { frostpane: 'lounge', icefountain: 'court', classpane: 'class' };
  // 任意の五語が 二章で 読めるところ（三つで よみとける）
  C.sightOf = { som: ['tw2cat', 'chainbook', 'owl', 'door'], tera: ['terapost', 'lion', 'gpillar'], lumi: ['lumilamp', 'everflame', 'oldlamp'], gran: ['granstone', 'bigkabu', 'bigtree'], vita: ['bellbeam', 'mike', 'owl'] };
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
