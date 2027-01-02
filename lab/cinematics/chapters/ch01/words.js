/* 第一章冒頭 ch01-00005〜8。章題とヨルンの問いかけは本編に残す。 */
(()=>{
  'use strict';
  const A=CineArt;
  Film.register('words',[
    {
      title:'道ばたの石ころ',d:5,poster:2.95,camera:[[1.06,310,518],[1.022,1304,429]],
      lines:[[.18,4.68,'火にも、風にも、道ばたの石ころにも、\n目に見えない字が 書いてある。']],
      background:A.wayside,light:A.filament,
      sound:[[.07,'wind'],[.82,'last'],[2.27,'spark']]
    },{
      title:'家の言葉',d:8,poster:6.55,camera:[[1.006,320,350],[1.018,1200,104]],
      lines:[[.02,2.99,'字の名前を ひとつ言えれば、暮らしは まわる。\n粉ひきは「まわれ」。'],
             [2.99,5.22,'パン屋は「ふくらめ」。鍛冶屋は「もえろ」。'],
             [5.22,7.42,'それぞれの家に ひとつずつ伝わる、家の言葉だ。']],
      background:A.houseWords,light:A.houseLight,
      sound:[[.06,'breeze'],[.49,'birds'],[3.16,'cloth'],[4.46,'air'],[5.76,'last']]
    },{
      title:'ふたつ ならべて',d:4.6,poster:2.84,camera:[[1.014,185,400],[1.095,1132,310]],
      lines:[[.04,3.7,'ふたつ ならべて話せる人のことは、\n魔法使いと 呼ぶ。']],
      background:A.spellSky,people:A.enchanter,light:A.couplet,
      sound:[[.18,'last'],[1.03,'last'],[1.83,'spark'],[2.58,'breeze']]
    },{
      title:'ひとつも言えなかった少年',d:4.8,poster:3.27,camera:[[1.11,570,515],[1.012,721,286]],
      lines:[[.38,4.15,'——これは、ひとつも言えなかった 少年の話。']],
      bake:A.roadBake,background:A.findSky,people:A.beforeKite,light:A.sunDust,
      sound:[[.38,'cloth'],[1.88,'birds']]
    }
  ]);
})();
