/* b2.outro　ch01-00769〜772。台詞の順と表記を変えず、読む間ごとに分割。 */
(() => {
  'use strict';
  const A = window.CineArt;
  Film.register('home',[
    {
      title:'夜空へ飛び立つ言葉', d:10, poster:5.7, camera:[[1.064,536,622],[1.012,980,162]],
      lines:[[.55,8.65,'何千という字が、窓から、天井から、\n夜空へ 飛びたっていった。']],
      background:A.archive, light:A.rise, sound:[[.4,'air'],[1.35,'spark'],[3.7,'spark'],[5.1,'wind'],[7.8,'spark']]
    },
    {
      title:'それぞれの帰るところへ', d:11, poster:5.3, camera:[[1.015,940,320],[1.091,665,458]],
      lines:[[.45,9.57,'丘へ。町へ。学院へ。\nそれぞれの、帰るところへ。']],
      bake:A.land, background:A.valley, light:A.rain, sound:[[.1,'wind'],[2.35,'spark'],[4.7,'spark'],[6,'air'],[8.5,'spark']]
    },
    {
      title:'夜空を見上げる三人', d:13, poster:3, camera:[[1.004,820,380],[1.054,410,321]],
      lines:[[.45,3.55,'きれーーーい！！','ロッタ'],
             [3.92,11.62,'（じいちゃんの言葉！ 「スプーン」も、\nうちの 家の言葉も、このなかに……！）','フィン']],
      bake:A.chamberBake, background:A.chamber, behind:A.flights, portraits:'trio', people:A.trio, light:A.motes, sound:[[.16,'air'],[1.7,'spark'],[5.45,'spark'],[7.15,'wind'],[9.7,'spark']]
    },
    {
      title:'見つからなかった言葉', d:14, poster:4.2, camera:[[1.01,620,400],[1.093,566,368]],
      lines:[[.38,8.85,'フィンは、最後の一文字が \n見えなくなるまで さがした。'],
             [9.3,13.23,'……家の言葉らしい字だけは、\nどこにも なかった。']],
      background:A.distant, behind:A.last, portraits:'close', people:A.finn, light:A.quiet, sound:[[.1,'wind'],[1.65,'spark'],[5.4,'last'],[9,'last']]
    }
  ]);
})();
