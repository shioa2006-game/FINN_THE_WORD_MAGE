/* 素材と体形の台帳。新しい対象は、ここに1行足すだけで全部の状態に対応する（足さなくても SKIN.other で描ける）。
   K.matter.add('種類', { skin:'fur', face:[x,y,r], … })
     skin … 素材の名前（下の SKIN）
     face … 顔のまんなかと半径。体の高さを1とした割合で、足もとが 0・上がマイナス。火・つる・こげ・雷はここを避ける
     eyes … 命が宿ったときに目を付ける場所（割合）。省くと、体のいちばん広い所を探して付ける
     mouth … 白い息が出る向き。1 右、-1 左、0 正面 */
(K => {
  'use strict';
  /* burn … 炎の [量, 大きさ, 燃え方]  soot … こげの濃さ  wet … 水を吸う度合い（1 は布・毛、0 は金属・ガラス）
     bolt … 雷ののりやすさ  bristle … 雷で毛が立つ  gloss … ぬれたときの光の強さ */
  const SKIN = {
    person:  { burn: [.62, .62, 'lick'], soot: .62, wet: .75, bolt: 1, bristle: 1, gloss: .8 },
    fur:     { burn: [.8, .72, 'lick'], soot: .8, wet: 1, bolt: 1.1, bristle: 1.5, gloss: .55 },
    feather: { burn: [.7, .7, 'lick'], soot: .75, wet: .6, bolt: 1, bristle: 1.2, gloss: .7 },
    scale:   { burn: [.7, .75, 'lick'], soot: .6, wet: .25, bolt: .9, bristle: 0, gloss: 1 },
    plant:   { burn: [1, .95, 'leap'], soot: 1, wet: .35, bolt: .7, bristle: 0, gloss: .95 },
    wood:    { burn: [1, 1, 'leap'], soot: 1, wet: .8, bolt: .8, bristle: 0, gloss: .55 },
    paper:   { burn: [1, .85, 'leap'], soot: 1, wet: 1, bolt: .7, bristle: 0, gloss: .3 },
    cloth:   { burn: [.95, .85, 'leap'], soot: .95, wet: 1, bolt: .8, bristle: 0, gloss: .4 },
    metal:   { burn: [.5, .6, 'cling'], soot: .5, wet: 0, bolt: 1.7, bristle: 0, gloss: 1.25 },
    stone:   { burn: [.5, .55, 'cling'], soot: .55, wet: .55, bolt: .5, bristle: 0, gloss: .7 },
    clay:    { burn: [.6, .6, 'cling'], soot: .6, wet: .3, bolt: .7, bristle: 0, gloss: .95 },
    glass:   { burn: [.5, .55, 'cling'], soot: .4, wet: 0, bolt: 1.1, bristle: 0, gloss: 1.3 },
    food:    { burn: [.7, .65, 'leap'], soot: 1, wet: .6, bolt: .7, bristle: 0, gloss: .8 },
    water:   { burn: [.5, .5, 'cling'], soot: 0, wet: 0, bolt: 1.5, bristle: 0, gloss: 1 },
    other:   { burn: [.8, .8, 'leap'], soot: .8, wet: .6, bolt: 1, bristle: 0, gloss: .7 }
  };
  const book = {}, add = (kinds, o) => kinds.split(' ').forEach(k => { book[k] = { ...book[k], ...o }; });
  const of = e => { const id = e.kind === 'stonecat' ? 'cat' : e.kind, q = book[id] || {}, face = q.face || (e.d?.person || window.Folio?.data?.[id] ? folk(id) : null), skin = q.skin || (e.d?.person ? 'person' : e.s && e.d && /\bvita\b/.test(e.d.tags || '') ? 'fur' : 'other'); return { id, ...q, face, skin, ...SKIN[skin], ...q.tune }; };
  K.matter = { SKIN, book, add, of };

  // ---- 生き物 ---- 顔の位置は、立ち姿の絵から測った割合（足もと 0、頭の先が -1 ほど）
  add('mokujin', { skin: 'wood' }); add('hokori', { skin: 'fur' }); add('shimi', { skin: 'scale' }); add('usagi kage sheep cat cow mogu', { skin: 'fur' });
  add('shika', { skin: 'fur' }); add('kaeru hino libra jarfrog', { skin: 'scale' }); add('kabu dake', { skin: 'plant' }); add('yoroi', { skin: 'metal' }); add('owl birds', { skin: 'feather' });
  add('lion door', { skin: 'stone' }); add('portrait', { skin: 'wood' }); add('chainbook', { skin: 'paper' }); add('scarecrow', { skin: 'cloth' });
  const FACE = { mokujin: [0, -.77, .13], hokori: [-.04, -.45, .21], shimi: [-.6, -.42, .27], usagi: [-.12, -.41, .2], kaeru: [0, -.72, .46], kabu: [0, -.32, .22], dake: [0, -.16, .17], hino: [-.5, -.55, .3], mogu: [-.2, -.45, .26], shika: [-.24, -.62, .1], yoroi: [-.02, -.69, .1], kage: [-.42, -.6, .22], libra: [-.5, -.63, .2], cow: [-.38, -.55, .24], sheep: [-.38, -.54, .25], owl: [0, -.64, .27], jarfrog: [0, -.46, .25], lion: [-.42, -.52, .22], portrait: [0, -.46, .15], chainbook: [0, -.48, .27], scarecrow: [0, -.64, .12], door: [0, -.44, .16], mogo: [0, -.62, .19], borg: [0, -.78, .13], hegel: [-.05, -.88, .1] };
  for (const k in FACE) add(k, { face: FACE[k] });
  // 姿で顔の場所が変わるもの。関数にすると、そのつど (e) => [[x,y,r], …] を呼ぶ
  add('cat', { face: e => e.s?.sleep && !e.s.stone ? [[-.4, -.38, .34]] : [[-.06, -.67, .16]] });
  add('birds', { face: () => [[-.42, -.68, .24], [.38, -.68, .24]] });
  add('hegel', { skin: 'feather' }); add('mogo', { skin: 'fur' }); add('borg', { tune: { bristle: 0 } });
  // 人物は、原画の目の高さと顔の幅（Folio）から決める。新しい人物も Folio にあれば登録は要らない
  const folk = id => { const d = window.Folio?.data?.[id]; return d && [0, (d.eye - 1004) / 1000 + .022, d.face * .00058]; };
  // ---- 環境物 ----
  add('crate barrel barrels chair cart signpost ladder box easel trunk broom log pole duck windmill musicbox tree bigtree', { skin: 'wood' });
  add('book bookpile dict scroll nest feather', { skin: 'paper' }); add('kite roofkite fluff basket sack hooks', { skin: 'cloth' });
  add('can anvil globe brooch nameplate torch lamp oldlamp rlamp forge', { skin: 'metal' }); add('teacup pot bowl', { skin: 'clay' }); add('bubble', { skin: 'glass' });
  add('rock stone slab pillar gravestone well fountain fireplace dragonbone bridge', { skin: 'stone' }); add('soup roast dough candle', { skin: 'food' });
  add('bush flowerbed sunflower tulip fern cactus pumpkin bigkabu hedge mushroom mushring', { skin: 'plant' }); add('puddle pond river', { skin: 'water' });
})(MagicArt);
