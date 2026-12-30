/* 本編で既に読み込んだ絵筆・字形・原画は再登録しない。 */
Film.catalog = [{
  id:'home', chapter:'ch01', chapterName:'第一章　塔は六つ、影は七つ', name:'言葉が帰る夜',
  files:[
    ...(!window.HV?.pen ? ['kit/brush.js','../../js/pen.js'] : []),
    ...(!window.HV?.WORDS ? ['../../js/lexicon.js'] : []),
    ...(!window.Uniform?.lotta ? ['../character-art-phase2/motion.js','../character-art-phase2/uniform.js',
      ['../character-art-phase2/lotta.js','../character-art-phase2/nils.js']] : []),
    ['art/effects/letters.js','art/backgrounds/archive.js','art/backgrounds/valley.js',
      'art/backgrounds/orrery.js','art/characters/trio.js'],
    'chapters/ch01/home.js'
  ]
}];
