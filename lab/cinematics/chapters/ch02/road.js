/* 第二章 S17。四つの光がそろったところから、父の呼びかけまで。
 * ⑥への申し送り　第四景。待つ人の左手前(287,817)に灯、右奥(1317,432)から
 * 折れ(854,445)へ。6秒で1.015→1.175、最初の灯りが曲がる2.25秒に answer。
 * ⑥は矢印を窓のランプへ置き換え、六人を時間差で。字幕で対応は説明しない。 */
(()=>{
  'use strict';
  const A=CineArt.road;
  Film.register('road',[
    {title:'雪の中の一本道',d:4.8,poster:2.18,camera:[[1,800,450],[1.16,1080,335]],
      lines:[],background:A.gate,people:A.first,light:A.squall,sound:[[.06,'wind'],[.57,'spark'],[2.4,'harness']]},
    {title:'幌を染める光',d:5.2,poster:2.68,camera:[[1.012,516,426],[1.118,919,388]],
      lines:[],background:A.field,people:A.parents,light:A.quiet,sound:[[.6,'air'],[2.19,'cloth'],[3.12,'wind']]},
    {title:'二つの鈴',d:4.8,poster:2.14,camera:[[1.174,682,259],[1.02,561,743]],
      lines:[],background:A.field,people:A.driver,light:A.squall,sound:[[.39,'last'],[1.95,'harness'],[2.75,'runner']]},
    {title:'灯りがこちらへ曲がる',d:6,poster:3.08,camera:[[1.015,608,571],[1.175,932,462]],
      lines:[],background:A.pass,people:A.turn,light:A.squall,sound:[[.11,'wind'],[2.25,'answer'],[3.04,'harness'],[4.38,'air']]},
    {title:'雪原を駆ける',d:7.6,poster:2.89,camera:[[1.066,761,522],[1.015,987,411]],
      lines:[],background:A.tracking,people:A.run,light:A.powder,
      sound:[[.03,'wind'],[.22,'runner'],[3.8,'runner'],[2.45,'harness'],[4.8,'harness'],[5.79,'harness'],
        ...Array.from({length:12},(_,i)=>[.02+i*.525,'hoof'])]},
    {title:'西口にともる二台',d:5.9,poster:4.26,camera:[[1.29,1141,366],[1.005,800,436]],
      lines:[],background:A.gate,people:A.stop,light:A.quiet,sound:[[.05,'hoof'],[.58,'hoof'],[1.1,'hoof'],[1.8,'runner'],[2.7,'harness'],[3.12,'runner'],[4.06,'last']]},
    {title:'おまえの灯り',d:6.5,poster:3.42,camera:[[1.012,873,401],[1.086,581,485]],
      lines:[[.69,5.68,'フィン！　見えたぞ、おまえの灯り！','父さん']],
      background:A.gate,people:A.call,light:A.quiet,sound:[[.25,'cloth'],[1.5,'breeze'],[4.52,'last']]}
  ]);
})();
