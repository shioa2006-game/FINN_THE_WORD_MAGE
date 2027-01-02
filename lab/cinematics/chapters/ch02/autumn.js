/* FLOW-007。秋から聞こえ続けた二声のあと、三声目は白地で本編の w1 へ渡す。 */
(()=>{
  'use strict';
  const A=CineArt.autumn, still=[[1,800,450],[1,800,450]];
  Film.register('autumn',[
    {title:'中庭の一枚',d:4.4,poster:1.93,camera:[[1.012,512,206],[1.195,1104,676]],
      lines:[],background:A.court,people:A.leaf,light:A.morning,
      sound:[[.06,'breeze'],[.67,'cloth']]},
    {title:'朝の呼び声',d:5.2,poster:2.26,camera:still,
      lines:[[.42,4.22,'ニルーーース！！ おはよーーー！！','ロッタ']],
      bake:A.gold,background:A.garden,people:A.flight,light:A.sun,
      sound:[[.84,'birds'],[2.31,'breeze']]},
    {title:'枝が透ける朝',d:5.2,poster:2.43,camera:still,
      lines:[[.42,4.22,'ニルーース！ さむーーい！！','ロッタ']],
      bake:A.cold,background:A.mist,light:A.breath,sound:[[.56,'air']]},
    {title:'初雪の窓',d:5.2,poster:2.66,camera:still,
      lines:[],bake:A.blue,background:A.twilight,light:A.first,sound:[]},
    {title:'第二章　名の塔',d:3.2,poster:1.38,camera:still,endColor:'#fffcf2',
      lines:[],background:A.chapter,sound:[[.2,'bell']]}
  ]);
})();
