/* v2 の約束のあと。丘を越えてから校名を出し、数えるのは中庭に任せる。 */
(() => {
  'use strict';
  const A=window.CineArt;
  Film.register('departure',[
    {
      title:'旅立ちの朝',d:10,poster:4.3,camera:[[1.015,690,435],[1.084,776,395]],
      lines:[[2.8,7.9,'……行ってきます、じいちゃん。','フィン']],
      background:A.porch,portraits:'farewell',people:A.sendoff,light:A.morning,
      sound:[[.25,'breeze'],[.92,'birds'],[4.62,'cloth'],[7.41,'birds']]
    },
    {
      title:'小さくなる村',d:10,poster:5.3,camera:[[1.071,1020,450],[1.01,673,451]],
      lines:[[1.55,7.82,'ふりむくたびに、村の 時計塔が 小さくなった。']],
      bake:A.roadBake,background:A.highroad,people:A.traveller,light:A.roadLight,
      sound:[[.12,'breeze'],[1.24,'cloth'],[3.81,'birds'],[6.41,'breeze']]
    },
    {
      title:'丘のむこうに',d:13,poster:7.4,camera:[[1.035,800,180],[1.085,801,176]],
      lines:[[.32,3.24,'そして、丘を こえると――'],[5.95,10.98,'ハルヴェルン魔法学院']],
      bake:A.academyBake,background:A.academy,light:A.academyLight,
      sound:[[.52,'breeze'],[3.83,'bell'],[6.31,'spark'],[8.86,'bell'],[10.6,'breeze']]
    },
    {
      title:'はじめての制服',d:10,poster:6.3,camera:[[1.009,735,207],[1.093,700,266]],
      lines:[[4.65,8.82,'（じいちゃん。ぼく、着いたよ。）','フィン']],
      bake:A.gateBake,background:A.beyond,people:A.firstSight,light:A.sunfall,
      sound:[[.56,'birds'],[2.06,'breeze'],[3.18,'cloth'],[6.94,'birds']]
    }
  ]);
})();
