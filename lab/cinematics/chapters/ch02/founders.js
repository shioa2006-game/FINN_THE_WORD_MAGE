/* S22。主とロッタの五行。絵が過去から今の窓へ戻ってからフィンに渡す。 */
(()=>{
  'use strict';
  const F=CineArt.founders,host='名の塔の主';
  Film.register('founders',[
    {title:'学院ができた年',d:6.8,poster:3.62,camera:[[1.087,541,157],[1.009,910,482]],
      lines:[[.31,5.98,'学院ができた年の 冬ね。\n七人で、あそこまで 雪かきに行ったの。',host]],
      background:F.campus,people:F.seven,light:F.sunDust,
      sound:[[.02,'breeze'],[.51,'bell'],[1.72,'foot'],[2.45,'foot'],[3.49,'cloth'],[4.41,'foot'],[4.98,'foot']]},
    {title:'吹雪に迷う六人',d:8.1,poster:4.92,camera:[[1.018,1010,412],[1.104,428,405]],
      lines:[[.09,5.77,'帰りに吹雪いて、六人とも 道に迷った。\n自分で建てた学校が、見つからないのよ。',host],
             [5.95,7.3,'六人とも！？','ロッタ']],
      background:F.wilderness,people:F.lost,light:F.whiteout,
      sound:[[.05,'wind'],[.3,'foot'],[1.22,'foot'],[1.96,'foot'],[2.78,'foot'],[3.62,'cloth'],[4.89,'wind'],[5.68,'air']]},
    {title:'この窓に、ランプを',d:8.1,poster:4.13,camera:[[1.078,1130,248],[1.128,742,122]],
      lines:[[.06,7.29,'ふふ。わたしは 先に帰ってたから、\nこの窓に ランプを置いたの。そしたらね……。',host]],
      background:F.then,people:F.offer,light:F.ember,
      sound:[[.18,'cloth'],[1.16,'foot'],[2.49,'cloth'],[3.91,'last'],[4.63,'air'],[6.32,'cloth']]},
    // ⑤「灯りがこちらへ曲がる」と同じ画角、折れ、最初の一音。六つの光は時差で曲がる。
    {title:'雪の中から、ひとつずつ',d:6,poster:4.71,camera:[[1.015,608,571],[1.175,932,462]],
      lines:[[.1,5.19,'雪の中から、灯りが六つ、\nひとつずつ、こっちへ 曲がってきたの。',host]],
      background:F.bend,people:F.six,light:F.squall,
      sound:[[.11,'wind'],[2.25,'answer'],[3.04,'harness'],[4.38,'air']]},
    {title:'おかえり',d:6.5,poster:3.95,camera:[[1.009,652,204],[1.126,854,504]],
      lines:[],background:F.hall,people:F.together,light:F.gilt,
      sound:[[.16,'foot'],[.8,'foot'],[1.27,'foot'],[1.86,'cloth'],[2.54,'last'],[3.91,'cloth'],[4.65,'bell']]},
    {title:'今夜も、灯りのそばに',d:5.5,poster:3.26,camera:[[1.179,794,423],[1.004,886,344]],
      lines:[],background:F.now,people:F.watch,light:F.ember,
      sound:[[.22,'breeze'],[2.17,'last']]}
  ]);
})();
