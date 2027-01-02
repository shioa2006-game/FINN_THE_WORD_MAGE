// Phase 5.0-A-2。章内の進行点を再現し、会話・記録・報酬・解読・配置・図鑑を照合する。
// Node の一時状態だけを使用。画面・音・待ち時間と、次のシーンへの自動遷移を代替。
'use strict';
const assert = require('node:assert/strict');
const H = require('../load.cjs');
global.window = global;
require('../../js/core.js');
const S = H.S, noop = () => {}, page = {querySelectorAll: () => []}, lines = [];
const world = {ents: [], scene: {}, get: id => world.ents.find(e => e.id === id), stow: noop,
  build, drop: id => { world.ents = world.ents.filter(e => e.id !== id); }};
Object.assign(H, {
  noSave: true, world, scenes: {}, sp: {}, wait: noop, gain: noop,
  $: id => { assert.equal(id, '#fade'); return {classList: {contains: () => false}}; },
  audio: {se: noop, play: noop}, pen: {svg: noop}, magic: {accent: noop},
  stage: {body: () => ({}), move: noop, look: noop, snap: noop, poke: noop,
    head: () => ({x:600,y:450}), pt: () => ({y:0})},
  objects: {impact: noop}, fx: {burst: noop, clear: noop, ev: noop, add: noop, text: noop}, castArt: {react: noop, opening: noop},
  ui: {esc: s => s, line: (who,mood,text) => lines.push({who,mood,text}), log: noop, toast: noop, show: f => f(), closeCard: noop,
    hush: noop, tip: noop,
    refresh: noop, talkClose: noop, clearSpell: noop, fade: noop,
    modal: (html, size, style, close) => { close?.(); return {querySelectorAll: () => [], querySelector: () => page}; }}
});
for (const f of ['play','story','sides','book','fight']) require('../../js/'+f+'.js');
H.story.check = noop;
H.play.hud = noop;
function step(id) {
  const st = H.story.steps.find(s => s.id === id);
  S.step = id;
  S.phase = st.ph;
  return st;
}
function enter(place) {
  S.place = place;
  build(place);
}
function build(place) {
  assert(H.places[place].open(), place);
  world.place = place;
  world.ents = H.places[place].ents().filter(Boolean).map(d => {
    const e = H.laws.make(d);
    Object.assign(e.s, d.st);
    e.grp = d.grp;
    return e;
  });
}
const info = id => H.play.info(world.get(id));
const canRead = (id, w) => info(id).acts.some(a => a.a === 'read' && a.w === w);
async function restore(id, tokens) {
  const e = world.get(id);
  const r = await H.play.applyWord([e], H.lang.read(tokens).list[0]);
  assert.equal(r[0].ev, 'regain');
  await H.play.regain(e, r[0].tok.w);
  await H.sides.after(r);
}
async function dialogue() {
  step('g1'); enter('greenhouse');
  const ending = H.story.steps.find(s => s.id === 'g2').outro;
  for (const restored of [false,true]) {
    if (restored) await restore('bigkabu',['gran']);
    lines.length = 0;
    await ending();
    assert.deepEqual(lines.map(l=>l.who),['mogo','mogo','fin','nils']);
    assert.match(lines[1].text,restored ? /大きいのう/ : /白いまんま/);
    assert.match(lines[2].text,restored ? /スプーン/ : /白いもの/);
  }
  enter('library');
  async function pair() {
    lines.length = 0;
    for (let i=0;i<2;i++) await H.story.talk(world.get('hegel'));
    return lines.map(l=>l.text).join(' ');
  }
  assert.match(await pair(),/白いまま.*くさり/);
  await restore('dict',['non','ruf']);
  assert.equal(S.white.dict,'non');
  await H.story.talk(world.get('hegel')); // 奇数回からでも巡回できる
  const after = await pair();
  assert.match(after,/くさり.*おかえり/);
  assert(!after.includes('白いまま'));
  step('zz'); enter('library');
  assert.match(await pair(),/目録の 白いページ/);
  console.log('R02・03　大カブと辞典の復元前後、会話巡回・自由探索の目録 OK');
}
async function libra() {
  const scene = step('b2');
  H.setF('g_libra');
  for (const [tokens,word] of [
    [['non','ami','sana'],'sana'], [['non','sana','ami'],'ami'], [['non','som','sana'],'sana'],
    [['ami','sana'],'ami'], [['sana'],'sana'], [['ami'],'ami'], [['som'],'som'], [['non','ami'],null]
  ]) {
    delete S.f.kind; delete S.f.kindw; delete S.f.libraDone;
    enter('ruin2');
    const e=world.get('libra'), R=[];
    for(const tok of H.lang.read(tokens).list) R.push(...await H.play.applyWord([e],tok));
    assert.equal(scene.test({kind:'cast',R}),!!word);
    if (!word) { assert(!S.f.kindw && !e.mended); continue; }
    assert.equal(S.f.kindw,word);
    assert(e.mended && scene.test({kind:'enter'}));
    lines.length = 0;
    await scene.outro();
    assert(lines[0].text.startsWith('『'+H.WORDS[word].kana+'』'));
    assert(H.F('libraDone'));
  }
  // 発生順の先頭に、他の対象への成功と、リブラに効かなかった肯定語を置く。
  const good = {e:world.get('libra'), tok:{w:'ami'}, ev:'pal'};
  assert(scene.test({kind:'cast',R:[
    {e:world.get('fin'),tok:{w:'sana'},ev:'heal'},
    {e:good.e,tok:{w:'som'},ev:'resist'},good
  ]}));
  assert.equal(S.f.kindw,'ami');
  console.log('R04　否定混在3通り、肯定複数・単語3種・否定のみ・別対象と無効語、記録と地の文 OK');
}
async function cinema() {
  const {line, title, rememberLine} = H.ui, {movie, gain} = H;
  const seen=[], log=[], calls=[], rewards=[], porch=[];
  H.ui.title = (...args) => calls.push(args);
  H.ui.rememberLine = (who,text) => log.push([who,text]);
  H.ui.line = (who,mood,text,{historyText}) => {
    seen.push(text);
    if (world.place==='village') porch.push([who,S.phase,S.place,world.ents.some(e=>e.id==='kite')]);
    H.ui.rememberLine(who,historyText || text);
  };
  H.gain = n => rewards.push(n);
  try {
    // 冒頭は字幕2〜4を元の第2段落にまとめる。途中で失敗したら未読分だけを表示する。
    const opening=step('v1');
    enter('village');
    let original, parts;
    const film = require.resolve('../../lab/cinematics/chapters/ch01/words.js');
    require('node:vm').runInNewContext(require('node:fs').readFileSync(film,'utf8'), {
      CineArt:{}, Film:{register:(_,cuts)=>{ parts=cuts.flatMap(c=>c.lines.map(l=>l[2].replaceAll('\n',''))); }}
    });
    for(let count=0;count<=parts.length;count++) {
      calls.length=log.length=seen.length=0;
      H.movie={show:id=>{
        assert.equal(id,'words');
        return {reason:'error', read:parts.slice(0,count)};
      }};
      await opening.intro();
      original ??= log.slice();
      assert.deepEqual(log,original);
      assert.deepEqual(calls,[['第一章','塔は六つ、影は七つ']]);
      if(count)assert.equal(seen.join('').replaceAll('\n',''),parts.slice(count).join('')+original.slice(4).map(l=>l[1]).join(''));
    }
    for(const id of ['departure','home']) {
      const home=id==='home', scene=step(home?'b2':'a1');
      enter(home?'ruin2':'court');
      const run=home?scene.outro:scene.intro;
      let full;
      const prefix=home?'何千という字が、窓から、天井から、\n夜空へ 飛びたっていった。':'……行ってきます、じいちゃん。';
      for(const reason of ['error','end','skip','partial']) {
        calls.length=log.length=seen.length=rewards.length=porch.length=0;
        delete S.f.libraDone;
        H.movie={prepare:key=>assert.equal(key,id),show:key=>{
          assert.equal(key,id);
          return reason==='partial'?{reason:'error',read:[prefix]}:{reason,read:[]};
        }};
        await run();
        // 頭から通常会話で代替した結果と、完走・スキップ・途中失敗のログを比較。
        full ??= log.slice();
        assert.deepEqual(log,full,id+' '+reason);
        assert.deepEqual(calls,home?[]:[['それから ひと月','旅立ちの朝']]);
        assert.deepEqual(rewards,home?[30]:[]);
        // 見送りは村の舞台で。居場所の記録は中庭のまま、上映の前に もとへ もどす。
        assert.deepEqual(porch,home?[]:['tilda','fin','yorn'].map(who=>[who,'village','court',false]));
        assert.deepEqual([world.place,S.place,S.phase],home?['ruin2','ruin2','ruin2']:['court','court','arrive']);
        assert.equal(!!S.f.libraDone,home);
        if (reason==='partial') {
          assert(!seen.some(t=>t.startsWith(prefix.replace('\n',''))));
          assert(seen.some(t=>t.startsWith(home?'丘へ。町へ。学院へ。':'ふりむくたびに、')));
        } else if (reason!=='error') assert.equal(seen.length,log.length-(home?4:5));
      }
    }
  } finally {
    Object.assign(H.ui,{line,title,rememberLine});
    Object.assign(H,{movie,gain});
  }
  console.log('上映　冒頭の全字幕境界での復帰、完走・スキップ・読込失敗・途中失敗で旅立ち・夜のログ・報酬・復帰位置 OK');
}
async function rewards() {
  step('h1'); enter('hill');
  const d = H.beasts.kaeru, calmXP = Math.round(d.exp*1.3);
  const delta = async f => {
    const xp=S.exp, coins=S.coin;
    await f();
    return [S.exp-xp,S.coin-coins];
  };
  assert.deepEqual(await delta(()=>H.play.calm(world.ents.find(e=>e.kind==='kaeru'))),[calmXP,d.coin]);
  for(const g of ['ko','calm','flee']) {
    // 終了状態だけをセット。F.over が描画時に渡す集計用の配列も再現して実際の reward を通す。
    const gain = await delta(()=>H.fight.start({foes:['kaeru'], solo:true, onTurn:b=>{
      H.battle.foes(b)[0].gone=g;
      H.fight.last=[{k:'kaeru',g}];
      setImmediate(()=>H.fight.side('breath'));
    }}));
    assert.deepEqual(gain,[g==='ko'?d.exp:calmXP,d.coin]);
  }
  console.log('R05　探索鎮静、戦闘の通常勝利・鎮静・相手の逃走の経験とコイン OK');
}
async function gates() {
  const ceremony = step('c1');
  enter('hall');
  await ceremony.outro();
  const hill = step('h1');
  enter('hill');
  assert(H.knows('ak') && !H.knows('non') && !H.play.readable('non'));
  const pond = world.get('pond');
  assert.equal(H.laws.apply(pond, {w:'ak'}), 'regain');
  await H.play.regain(pond, 'ak');
  await hill.between();
  assert(hill.test() && S.beasts.kaeru.c === 3);
  assert(!H.play.readable('vel'));
  step('t1');
  assert(H.play.readable('vel'));
  assert(!info('windmill').words.some(q => q.w === 'vel'));
  info('hu1');
  enter('court');
  info('fountain');
  step('l1');
  await H.play.learn('non', 1);
  step('n1');
  enter('lounge');
  assert(canRead('musicbox','vel'));
  assert.deepEqual(S.sight.vel, ['usagi','fountain','musicbox']);
  for (const k of ['f2','i3','e2']) {
    step(k);
    assert(!H.play.readable('nil'));
  }
  console.log('R06　池にアクでカエル3体を鎮静。ノン未習得、白い風車を除くヴェルの3種、ニル解禁前 OK');
}
const shades = {hall:'brooch', class:'chair', greenhouse:'duck', lounge:'easel', forest:'gravestone', gorge:'nameplate'};
async function collect() {
  const dusk = step('s1');
  enter('court');
  info('nils');
  info('shadow7');
  enter('hall');
  assert(!world.get('brooch') && canRead('hooks','nil'));
  await H.play.learn('nil', 1);
  assert(dusk.test());
  await dusk.outro();
  step('s2');
  S.seen = {};
  for (const [place,id] of Object.entries(shades)) {
    enter(place);
    S.seen[place] = 1;
    assert.equal(!!world.get(id), id === 'brooch');
    assert(!H.sides.badge(place).includes('class="shade"'));
    assert(!world.get('kage'));
  }
  async function reveal(id) {
    const r = await H.play.applyWord([world.get(id)], H.lang.read(['non','nil']).list[0]);
    assert.equal(r[0].ev, 'reveal');
    await H.sides.after(r);
    assert(S.shade[id]);
  }
  enter('hall');
  await reveal('brooch');
  assert(!H.F('tower7'));
  H.setF('tower7');
  step('zz');
  enter('forest');
  assert(world.get('kage'));
  assert(!H.sides.freeGoal().includes('森'));
  for (const [place,id] of Object.entries(shades)) {
    enter(place);
    const hidden = id !== 'brooch';
    assert.equal(!!world.get(id).s.hid, hidden);
    assert.equal(H.sides.badge(place).includes('class="shade"'), hidden);
    if (hidden) await reveal(id);
    assert(!H.sides.badge(place).includes('class="shade"'));
  }
  assert.equal(Object.keys(S.shade).length, 6);
  assert(H.F('seven') && S.bag.includes('seven'));
  assert(!H.sides.freeGoal().includes('森'));
  for (const id of Object.keys(H.sides.WN)) S.white[id] = 1;
  assert(H.sides.freeGoal().includes('森'));
  H.setF('g_kage');
  enter('forest');
  assert(!world.get('kage') && !H.sides.freeGoal().includes('森'));
  console.log('R08　塔の前に徽章、自由探索で残り5件と報酬。カゲヒョウの配置・案内・解決後 OK');
}
async function book() {
  step('zz');
  const show = () => { H.book.open('beast'); return page.innerHTML; };
  S.beasts = {libra:{w:0,c:1}};
  assert.equal(Object.keys(H.beasts).length, 14);
  assert(show().includes('1 / 13') && show().includes('data-k="libra"') && !show().includes('data-k="kage"'));
  // 開戦直後に止め、撃破や和解による図鑑登録との違いを検査。
  enter('forest');
  const stop = Error('開戦を確認');
  await assert.rejects(H.fight.start({foes:['kage'], intro: () => { throw stop; }}), e => e === stop);
  assert.deepEqual(S.beasts.kage, {w:0,c:0});
  assert(show().includes('2 / 14') && show().includes('data-k="libra"') && show().includes('data-k="kage"'));
  console.log('R09　リブラを含む図鑑表示、カゲヒョウ開戦で分母13→14、勝利・鎮静とも0 OK');
}
async function main() {
  for (const run of [dialogue,libra,cinema,rewards,gates,collect,book]) {
    Object.assign(S,H.newState(),{talk:{}});
    await run();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
