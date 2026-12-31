/* 必ず通る謎 十二。成否は 各場面の test（世界が どうなったか）だけで 決まる。ここは その判定の説明と、通ることを確かめた手順の一覧。
 * ways[].do は tools/walk.cjs が そのまま 実行する。must:1 は、必須の十語（＋ミラ・必ずもらう名札）だけで できる手。
 *   { who:{id|sel|name|place|map|gap}, fx:'non ig', to:{id|name|sel}, letter:'lumi' } … 唱える ／ go 場所 ／ talk・seen・read もの ／ ask+opt・ask+tag 選ぶ ／ fight:'ko|calm|name' 戦う */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const on = (id, fx, to, letter) => ({ who: { id }, fx, to: typeof to === 'string' ? { id: to } : to, letter }), all = (sel, fx, to, letter) => ({ who: { sel: sel.split(' ') }, fx, to, letter }), name = (n, fx, to, letter) => ({ who: { name: n }, fx, to: typeof to === 'string' ? { id: to } : to, letter });
  C.MUST = ['ruf', 'ig', 'ak', 'non', 'sil', 'sana', 'ami', 'vel', 'tor', 'nil'];
  C.puzzles = {
    w1: { name: '雪で ふさがった 戸', judge: '戸の前に 雪が ない（とけた・消えた・浮いた・どいた）', ways: [
      { must: 1, t: 'とかす', do: [on('snowdoor', 'ig')] }, { must: 1, t: '水気を なくす', do: [on('snowdoor', 'non ak')] }, { must: 1, t: '浮かせる', do: [on('snowdoor', 'ruf')] }, { must: 1, t: 'どかす', do: [on('snowdoor', 'vel', 'musicbox')] }, { must: 1, t: 'なにもかも とかす', do: [all('ak', 'ig')] }] },
    w4: { name: 'どこかで 寝ている オーケ', judge: 'オーケが 返事を して、居場所が 分かった', ways: ['ruf', 'ig', 'ak', 'sana', 'ami', 'tor', 'non ig'].map((fx, i) => ({ must: 1, t: ['浮かぶ', '「あちっ」', 'びしょぬれ', 'らくになる', '「……おう」', 'びりっ', 'ひんやり'][i], do: [name('pupilB', fx)] })).concat([{ t: 'いびきが 大きくなる', do: [name('pupilB', 'som')] }, { t: '光る', do: [name('pupilB', 'lumi')] }]) },
    o1: { name: '名前を聞く扉', judge: '三人とも 名のった', end: 'o1b', ways: [
      { must: 1, t: 'フィンから', do: [{ ask: 'door', tag: 'fin' }, { ask: 'door', tag: 'lotta' }, { ask: 'door', opt: 'three' }] }, { must: 1, t: 'ロッタから', do: [{ ask: 'door', tag: 'lotta' }, { ask: 'door', tag: 'odile' }, { ask: 'door', tag: 'fin' }, { ask: 'door', opt: 'voice' }, { ask: 'door', opt: 'three' }] }] },
    o2: { name: '影だけの 落としもの', judge: '八つとも 影でなくなった', ways: [
      { must: 1, t: 'かくれているもの ぜんぶ', do: [all('nil', 'non nil')] }, { must: 1, t: '一つずつ', do: ['lostsock', 'lostglove', 'lostcrown', 'lostflute', 'lostlens', 'losthammer', 'lostreel', 'lostspoon'].map(i => on(i, 'non nil')) }] },
    o2c: { name: 'くつ下の持ち主', judge: 'くつ下が 持ち主へ 引かれた', ways: [{ must: 1, t: 'オーケの名札へ', do: [on('lostsock', 'vel', { name: 'odile' }), on('lostsock', 'vel', { name: 'pupilB' })] }] },
    o3: { name: 'あて先のない 小びん', judge: 'どれか一本の ふたが あいた（または、前髪のびんに 言葉を かけた）', ways: [
      { must: 1, t: 'パンの粉 → モルテン先生', do: [on('vialbread', 'vel', { name: 'morten' })] }, { must: 1, t: '蝋の塔 → 校長先生', do: [on('vialseven', 'vel', { name: 'odile' })] }, { must: 1, t: '潮の結び目 → フィン', do: [on('vialsea', 'vel', { name: 'fin' })] }, { must: 1, t: 'まちがえてから', do: [on('vialbread', 'vel', { name: 'lotta' }), on('vialbread', 'vel', { name: 'morten' })] }, { must: 1, t: '前髪のびんを さわがせる', do: [on('vialrow', 'ruf')] }] },
    q1: { name: '四つの鐘', judge: '一の鐘から 四の鐘まで、だんだん ひくい', ways: [
      { must: 1, t: '水を ならす', do: [on('bell1', 'non ak'), on('bell2', 'ak'), on('bell3', 'non ak'), on('bell4', 'ak')] }, { must: 1, t: '鐘を 入れかえる', do: [on('bell1', 'vel', 'bell2'), on('bell3', 'vel', 'bell4')] }, { must: 1, t: '熱で 水を とばす', do: [on('bell1', 'ig'), on('bell2', 'ak'), on('bell3', 'non ak'), on('bell4', 'ak')] }, { t: '大きさを かえる', do: [on('bell1', 'non gran'), on('bell3', 'non gran'), on('bell2', 'gran'), on('bell4', 'gran'), on('bell4', 'gran')] }] },
    q2: { name: '灯りの消えた 九つの家', judge: '九つの家が、同時に 光っている', from: 'q2c', end: 'q2d', ways: [
      { must: 1, t: '「イグでない もの」へ 写す', do: [on('everflame', 'mira', 'house1', 'lumi'), on('everflame', 'mira', { sel: ['non', 'ig'] }, 'lumi')] }, { must: 1, t: '一けんずつ 写す', do: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => on('everflame', 'mira', 'house' + i, 'lumi')) }, { must: 1, t: '家から 家へ', do: [on('everflame', 'mira', 'house1', 'lumi'), on('house1', 'mira', { sel: ['non', 'lumi'] }, 'lumi')] }, { t: 'ルミを じかに', do: [all('non ig', 'lumi')] }] },
    q4: { name: '鏡の中にだけ 立つ杖', judge: '杖が、うつっているだけで なくなった', ways: [{ must: 1, t: '本物に もどす', do: [on('oldmirror', 'ruf'), on('oldmirror', 'non mira')] }] },
    j1: { name: 'はなれない 約束の手', judge: '手が ほどけた', from: 'j1b', ways: [{ must: 1, t: '部屋の名を 告げる', do: [{ fight: 'name' }] }, { must: 1, t: 'さいごまで', do: [{ fight: 'ko' }] }] },
    j2: { name: '吹雪の町', judge: '町の街灯が 明るい', ways: [
      { must: 1, t: '町に イグ', do: [{ who: { place: 'town' }, fx: 'ig' }] }, { must: 1, t: '手もとの灯りを 写す', do: [on('fire5', 'mira', { place: 'town' }, 'ig')] }, { t: '町に ルミ', do: [{ who: { place: 'town' }, fx: 'lumi' }] }, { t: 'オーレを 起こす', need: { has: 'lamper' }, do: [name('lamper', 'tor')] }, { must: 1, t: 'ニルを とめられてから', do: [{ who: { place: 'town' }, fx: 'nil' }, { who: { place: 'town' }, fx: 'ig' }] }] },
    j5: { name: '無いはずの 六層', judge: '部屋が あらわれた', ways: [{ must: 1, t: '部屋の名を 呼ぶ', do: [name('room', 'ig')] }, { must: 1, t: '断面図の すきまを あらわす', do: [{ who: { gap: 6 }, fx: 'non nil' }] }, { must: 1, t: 'なかまと 呼ぶ', do: [name('room', 'ami')] }] },
    j6: { name: 'なにも うつらない 鏡', judge: '鏡に、三人が そろって うつった', from: 'j6b', ways: [{ must: 1, t: 'ニルスの名前を 写す', do: [name('nils', 'mira', 'greatmirror', 'name')] }, { must: 1, t: 'まちがえてから', do: [name('nils', 'mira', 'greatmirror', 'nil'), name('nils', 'mira', 'greatmirror', 'name')] }] },
    y1: { name: '雪で 通れない 帰り道', judge: '地図に 湖が 出た', ways: [{ must: 1, t: '羅針盤を どかす', do: [{ who: { map: 'compass' }, fx: 'vel' }] }, { must: 1, t: '羅針盤の下を あらわす', do: [{ who: { map: 'compass' }, fx: 'non nil' }] }, { must: 1, t: '羅針盤を 浮かせる', do: [{ who: { map: 'compass' }, fx: 'ruf' }] }, { t: '小さくする', do: [{ who: { map: 'compass' }, fx: 'non gran' }] }] },
    y1b: { name: '湖を すべる', judge: '荷車が 岸を はなれた', ways: [{ must: 1, t: 'すべらせる', do: [on('wintercart', 'vel', 'icehole')] }, { must: 1, t: '浮かせる', do: [on('wintercart', 'ruf')] }] }
  };
  // ミラの字が 読めるところ。三つ見つけ、inkMira（二層の夜）のあとなら よみとける。四層の水盤で かならず 三つ そろう
  C.miraSeen = { frostpane: 'lounge', icefountain: 'court', classpane: 'class', handmirror: 'hall', vialrow: 'tw2', basin: 'tw4', icefall: 'gorge' };
  // 任意の五語が 二章で 読めるところ（三つで よみとける）
  C.sightOf = { som: ['tw2cat', 'bed', 'choir'], tera: ['terapost', 'lion', 'gpillar'], lumi: ['lumilamp', 'everflame', 'oldlamp'], gran: ['granstone', 'bigkabu', 'bigtree'], vita: ['bellbeam', 'mike', 'owl'] };
  // その部分で 判定する謎。from は 解きはじめ、end は 判定する部分（同じなら from だけ）
  C.puzzleAt = id => Object.entries(C.puzzles).filter(([k, q]) => (q.end || q.from || k) === id).map(([, q]) => q)[0] || null;
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
