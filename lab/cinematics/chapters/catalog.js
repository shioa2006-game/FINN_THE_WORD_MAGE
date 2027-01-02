/* 本編にある絵筆と人物は再登録しない。演目間の共有パスは Film.load が一度だけ読む。 */
(() => {
  const common=[
    ...(!window.HV?.pen ? ['kit/brush.js','../../js/pen.js'] : []),
    ...(!window.Uniform?.clasp ? ['../character-art-phase2/motion.js','../character-art-phase2/uniform.js'] : [])
  ];
  const chapter={chapter:'ch01',chapterName:'第一章　塔は六つ、影は七つ'};
  Film.catalog=[{
    ...chapter,id:'departure',thumbVersion:'48b2',name:'ハルヴェルン魔法学院への旅立ち',
    files:[...common,[
      ...(!window.Uniform?.fin ? ['../character-art-phase2/fin.js'] : []),
      'art/characters/trio.js?v=48b3','art/characters/sendoff.js?v=48b3','art/characters/sight.js?v=48b3',
      'art/backgrounds/porch.js','art/backgrounds/highroad.js?v=48b3','art/backgrounds/academy.js?v=48b3'
    ],'chapters/ch01/departure.js?v=48b3']
  },{
    ...chapter,id:'home',name:'言葉が帰る夜',
    files:[...common,
      ...(!window.HV?.WORDS ? ['../../js/lexicon.js'] : []),
      [
        ...(!window.Uniform?.lotta ? ['../character-art-phase2/lotta.js'] : []),
        ...(!window.Uniform?.nils ? ['../character-art-phase2/nils.js'] : []),
        'art/effects/letters.js?v=48b3','art/backgrounds/archive.js','art/backgrounds/valley.js',
        'art/backgrounds/orrery.js?v=48b3','art/characters/trio.js?v=48b3'
      ],'chapters/ch01/home.js?v=48b3']
  },{
    ...chapter,id:'words',name:'言葉のある世界',thumbVersion:'515a2',
    files:[...common,
      ...(!window.HV?.WORDS ? ['../../js/lexicon.js'] : []),
      [
        'art/characters/trio.js?v=48b3','art/backgrounds/highroad.js?v=48b3',
        'art/backgrounds/mill.js','art/backgrounds/loaf.js','art/backgrounds/forge.js',
        'art/backgrounds/wayside.js','art/characters/spell.js','art/characters/boy.js'
      ],'chapters/ch01/words.js']
  },{
    chapter:'ch02',chapterName:'第二章　名の塔',id:'autumn',name:'秋から初雪へ',thumbVersion:'0.8.9',
    files:[...common,['art/backgrounds/academy.js?v=48b3','art/backgrounds/autumn.js?v=0.8.9'],'chapters/ch02/autumn.js?v=0.8.9']
  },{
    chapter:'ch02',chapterName:'第二章　名の塔',id:'road',name:'灯りが、道になる夜',thumbVersion:'0.8.9',
    files:[...common,[
      ...(!window.HV?.westLand?['../../js/west-land.js?v=0.8.9']:[]),
      ...(!window.HV?.westDeer?['../../js/west-deer.js?v=0.8.9']:[]),
      ...(!window.HV?.westSled?['../../js/west-sled.js?v=0.8.9']:[]),
      ...(!window.HV?.west?['../../js/west-road.js?v=0.8.9']:[]),
      'art/characters/trio.js?v=48b3'
    ],'art/backgrounds/snowfield.js?v=0.8.9','chapters/ch02/road.js?v=0.8.9']
  },{
    chapter:'ch02',chapterName:'第二章　名の塔',id:'founders',name:'七人の魔法使いと、最初の冬',thumbVersion:'0.8.9',
    files:[...common,'art/backgrounds/founders.js?v=0.8.9','chapters/ch02/founders.js?v=0.8.9']
  }];
})();
