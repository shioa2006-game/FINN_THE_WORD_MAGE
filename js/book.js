/* 地図・魔法書・設定・しるべ・店 */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, U = HV.ui, WD = HV.WORDS, W = HV.world, G = HV.stage, K = HV.book = {}, se = n => HV.audio.se(n);
  const esc = U.esc;
  // ---- 地図 ----
  K.map = () => HV.S.ch === 2 ? HV.winterMagic.map() : new Promise(resolve => {
    const goal = HV.story.where();
    const title = esc(HV.story.goal() || '行きたい場所を えらぶ');
    const o = U.modal(`<h2>地図<small>${title}</small></h2><div class="mapw"></div>`, 'atlas', '', resolve);
    const w = o.querySelector('.mapw');
    HV.mapArt.paint(w);

    for (const [k, p] of Object.entries(HV.places)) {
      if (!p.open()) continue;
      const here = W.place === k, next = goal === k && !here;
      const name = HV.scenes[k].name.replace('ハルヴェルン魔法学院・', '').replace('ミルデ村・市の広場', 'ミルデ村');
      const counts = HV.sides.badge(k);
      const classes = 'pin' + (here ? ' here' : next ? ' goal' : '');
      const b = HV.el('button', classes, `<span class="place-name">${esc(name)}</span>` +
        (counts || (here ? '<small>いま ここ</small>' : '')));
      b.type = 'button';
      b.id = 'map-' + k;
      b.dataset.p = k;
      if (here) b.setAttribute('aria-current', 'location');
      const details = Array.from(b.querySelectorAll('[title]'), e => e.title).join('、');
      b.setAttribute('aria-label', (here ? 'いま ここ、' : next ? '次の目的地、' : '') + name + (details ? '、' + details : ''));
      const [x, y] = p.map;
      b.style.left = x / 10 + '%';
      b.style.top = y / 5.2 + '%';

      // 絵を同じボタンのラベルにする。狭い画面で札の下に絵が入っても、手前の札が必ず押せる。
      const [cx, cy, width, height] = p.landmark;
      const hit = HV.el('label', 'landmark');
      hit.htmlFor = b.id;
      hit.setAttribute('aria-hidden', 'true');
      hit.style.left = (cx - width / 2) / 10 + '%';
      hit.style.top = (cy - height / 2) / 5.2 + '%';
      hit.style.width = width / 10 + '%';
      hit.style.height = height / 5.2 + '%';
      b.onclick = async e => {
        e.stopPropagation();
        if (here) return;
        const no = HV.story.stay(k);
        if (no) { se('ng'); U.tip(no); o.close(); return; }
        se('page');
        o.close();
        await HV.play.enter(k);
      };
      w.append(hit, b);
    }
  });
  // ---- しるべ（めあてと ヒント） ----
  K.guide = () => { const g = HV.story.hints(), key = HV.story.key(), n = (HV.S.hint || (HV.S.hint = {}))[key] || 0; const o = U.modal(`<h2>しるべ<small>見ても、なにも 減らない</small></h2><p style="font-weight:800;font-size:1.15em">★ ${esc(HV.story.goal() || 'すきなところへ 行こう')}</p><div class="hn">${g.slice(0, n).map((t, i) => `<div class="it" style="margin:6px 0"><b>${['手がかり', 'もうすこし', 'こたえに 近い しるべ'][i] || 'しるべ'}</b>${esc(t)}</div>`).join('')}</div><div class="opts">${n < g.length ? `<button type="button" class="btn gold" data-n>${n ? 'もうすこし くわしく' : '手がかりを 見る'}</button>` : ''}<button type="button" class="btn" data-re>この場所の ものを はじめの姿に もどす</button></div>`); HV.flow?.guide(o); if (HV.S.ch === 2) { HV.winterMagic.guide(o); HV.winter.guide(o); } const nb = o.querySelector('[data-n]'); if (nb) nb.onclick = e => { e.stopPropagation(); HV.S.hint[key] = n + 1; se('page'); K.guide(); }; o.querySelector('[data-re]').onclick = async e => { e.stopPropagation(); o.close(); await K.resetPlace(); }; };
  K.resetPlace = async () => { W.stow(); const S = HV.S, z = S.ents[W.place] || {}, q = {}; Object.keys(z).forEach(k => { const o = {}; if (S.white[k]) { o.lost = []; const e = W.get(k); o.s = {}; const w = S.white[k], tg = HV.laws.TAG[w]; if (tg) o.s[tg] = 1; if (w === 'gran' && e) o.size = Math.min(4, e.size0 + 1); q[k] = o; } if (z[k].gone) q[k] = Object.assign(q[k] || {}, { gone: z[k].gone }); if (z[k].calmed) q[k] = Object.assign(q[k] || {}, { calmed: 1 }); if (HV.sides.keep(k)) q[k] = z[k]; }); S.ents[W.place] = q; await HV.play.enter(W.place, { fresh: 1, noStory: 1, noTitle: 1 }); U.log('ものは みな、もとの場所に もどった。'); };
  // ---- 魔法書 ----
  let tab = 'word'; const TB = { word: 'ことば', rec: 'じっけん', mono: 'しらべもの', beast: 'いきもの', gear: 'もちもの', log: '会話ログ' };
  K.open = t => { if (t) tab = t; const o = U.modal(`<div class="tabs">${Object.keys(TB).map(k => `<button type="button" data-tb="${k}" class="${k === tab ? 'on' : ''}">${TB[k]}</button>`).join('')}</div><div class="bd"></div>`, 'big'); o.querySelectorAll('[data-tb]').forEach(b => { b.onclick = e => { e.stopPropagation(); se('page'); K.open(b.dataset.tb); }; }); const b=o.querySelector('.bd'); if(HV.S.ch!==2 || !['rec','mono','beast'].includes(tab)) PG[tab](b,o); if(HV.S.ch===2) HV.winter.pages(tab,b,o); };
  const PG = {
    log: b => {b.innerHTML=U.journal();const l=b.querySelector('.logs');l.scrollTop=l.scrollHeight;},
    word: b => { const S = HV.S;
      const found=HV.WORD_ORDER.filter(w=>S.words.includes(w)||S.sight[w]?.length);
      if(!found.length){b.innerHTML='<h2>ことばの手帳</h2><p>まだ、まっしろだ。人やものを さわって、ふしぎな字を さがしてみよう。</p>';return;}
      b.innerHTML = `<p>ひとつの言葉に、ふたつの顔。<b>「どれを」</b>に置けば その性質をもつもの、<b>「どうする」</b>に置けば そうなれという命令。${HV.knows('non') ? '<b>ノン</b>は、すぐ後ろの一語を 裏がえす。' : ''}</p><div class="words">${found.map(w => { const o = WD[w]; if (!S.words.includes(w)) { const n = (S.sight[w] || []).length; return `<div class="wc un">${P.svg(w,'#8d86a0')}<div><b>？？？</b></div><div class="two">見つけた ${Math.min(3, n)}/3：${(S.sight[w] || []).slice(0, 4).map(k => esc((HV.things[k] || HV.beasts[k]).name)).join('、')}${n < 3 && HV.sides.nextFor(w) ? `<br>……「${HV.sides.nextFor(w)}」のあたりにも、ありそうだ。` : ''}${n >= 3 && HV.play.readable(w) && !HV.world.fighting ? `<br><button type="button" class="btn gold" data-read="${w}">この字を よみとく</button>` : ''}</div></div>`; } return `<div class="wc" style="--h:${o.hue}">${P.svg(w)}<div><b>${o.kana}</b><i>${o.noun}</i></div><div class="two">${w === 'non' ? '<em data-l="どこでも">〜でない・逆にする</em>' : `<em data-l="どれを">${o.adj}</em><em data-l="どうする">${o.do}</em>${HV.knows('non') ? `<em data-l="ノン＋どれを">${o.nadj}</em><em data-l="ノン＋どうする">${o.ndo}</em>` : ''}`}</div><p>${o.gloss}</p></div>`; }).join('')}</div>`; b.querySelectorAll('[data-read]').forEach(q => { q.onclick = e => { e.stopPropagation(); const o = document.querySelector('#over'); (o.close || (() => {}))(); HV.play.read(q.dataset.read); }; }); },
    rec: b => { const S = HV.S, R = HV.laws.REC, n = Object.keys(S.rec).length; b.innerHTML = `<h2>じっけん記録<small>${n} / ${R.length}</small></h2><p>おもしろいことが 起きると、しぜんに 書きこまれる。</p><div class="list">${R.map(r => S.rec[r[0]] ? `<div class="it"><b>${r[1]}</b>${r[2]}</div>` : '<div class="it no"><b>？？？</b>まだ 起きていない できごと。</div>').join('')}</div>`; },
    mono: b => { const S = HV.S, wn = Object.keys(S.white).length, sn = Object.keys(S.shade).length, sd = HV.sides.list(); b.innerHTML = `<h2>白ぬけ<small>もどした言葉 ${wn}</small></h2><p>言葉が ひとつ ぬけて、まっしろになったもの。${wn ? '' : 'まだ ひとつも もどしていない。'}</p><div class="list">${Object.keys(S.white).map(k => `<div class="it"><b>${esc(HV.sides.nameOf(k))}</b>「${WD[S.white[k]].kana}」を もどした。</div>`).join('')}</div>${sn || HV.at('dusk') ? `<h2 style="margin-top:16px">影だけの忘れもの<small>${sn} / 6</small></h2><div class="list">${Object.keys(S.shade).map(k => `<div class="it"><b>${esc(HV.things[k].name)}</b>${esc(HV.things[k].t)}</div>`).join('') || '<p>影だけが のこっている ものが、どこかに ある。</p>'}</div>` : ''}<h2 style="margin-top:16px">たのまれごと<small>${sd.filter(q => q.done).length} / ${sd.length}</small></h2><div class="list">${sd.map(q => `<div class="it ${q.done ? 'eqd3' : ''}"><b>${q.done ? '✓ ' : ''}${esc(q.name)}</b>${esc(q.t)}</div>`).join('') || '<p>まだ、だれからも たのまれていない。</p>'}</div>`; },
    beast: b => { const S = HV.S, A = Object.keys(HV.beasts).filter(k => HV.autumnBeasts?.has(k) !== false && (k !== 'kage' || S.beasts.kage)); b.innerHTML = `<h2>いきもの図鑑<small>${Object.keys(S.beasts).length} / ${A.length}</small></h2><p>たたかうのには、わけがある。わけを なくせば、たたかわずに すむこともある。</p><div class="list">${A.map(k => { const d = HV.beasts[k], q = S.beasts[k]; return q ? `<div class="it"><canvas width="168" height="168" data-k="${k}"></canvas><b>${esc(d.name)}</b>${esc(d.desc)}<br><em>わけ：</em>${esc(d.why)}<br><small>しりぞけた ${q.w}　おだやかに ${q.c}</small></div>` : '<div class="it no"><b>？？？</b>まだ 出会っていない。</div>'; }).join('')}</div>`; b.querySelectorAll('canvas').forEach(c => HV.play.pic(c, c.dataset.k)); },
    gear: (b, o) => { const S = HV.S, h = HV.gear.hero(S), E = HV.gear.EQ, sl = { staff: '杖', robe: 'ローブ', charm: 'おまもり' }; b.innerHTML = `<h2>もちもの<small>Lv${h.lv}　HP ${h.hp}　声 ${h.voice}　息 ${h.breath}語　魔法の力 ${h.power}　${S.coin}コイン</small></h2>${Object.keys(sl).map(s => `<p style="font-weight:800;margin-top:10px">${sl[s]}</p><div class="list">${S.bag.concat(s === 'charm' ? ['none'] : []).filter(k => E[k].slot === s).map(k => `<button type="button" class="it ${S.eq[s] === k ? 'eqd' : ''}" data-e="${k}"><b>${E[k].name}</b>${HV.gear.desc(k)}</button>`).join('')}</div>`).join('')}<p style="font-weight:800;margin-top:10px">どうぐ（戦いで つかう）</p><div class="list">${HV.gear.stock().map(k => `<div class="it" data-stock="${k}"><b>${HV.gear.ITEMS[k].name} ×${S.items[k] || 0}</b>${HV.gear.ITEMS[k].t}</div>`).join('')}</div>`; HV.paintItems(b); b.querySelectorAll('[data-e]').forEach(q => { q.onclick = e => { e.stopPropagation(); const k = q.dataset.e; S.eq[E[k].slot] = k; se('item'); K.wear(); PG.gear(b, o); b.querySelector('[data-e="' + k + '"]')?.focus({preventScroll:true}); HV.save(); }; }); },
  };
  K.wear = () => { const f = W.get('fin'), S = HV.S, E = HV.gear.EQ; if (f && !HV.ph('village')) { f.staff = (E[S.eq.staff] || {}).look; f.robe = (E[S.eq.robe] || {}).look; } U.refresh(); };
  K.gearModal = () => new Promise(r => { const o = U.modal('<div class="bd"></div><div class="opts"><button type="button" class="btn" data-ribbons hidden>しおりを はさみなおす</button><button type="button" class="btn gold" data-x>これで いく</button></div>', 'big', '', () => r()); PG.gear(o.querySelector('.bd'), o);
    if (HV.S.ch === 2 && HV.F('in_m2')) {
      const btn = o.querySelector('[data-ribbons]');
      btn.hidden = false;
      btn.onclick = e => { e.stopPropagation(); HV.winterMagic.tags('manage','top'); };
    }
  });
  HV.give = (k, quiet) => { const S = HV.S, e = HV.gear.EQ[k]; if (S.bag.includes(k)) return; S.bag.push(k); se('item'); U.toast(`<b>${e.name}</b>を 手に入れた！<br>${e.t}`, 'gold', 4200); const cur = HV.gear.EQ[S.eq[e.slot]], v = q => (q.power || 0) * 6 + (q.hp || 0) * .5 + (q.voice || 0) + (q.breath || 0) * 8 + (q.regen || 0) * 5; if (!quiet && v(e) > v(cur)) { S.eq[e.slot] = k; K.wear(); HV.later(() => U.toast(`さっそく 身につけた。（かえるときは 魔法書の「もちもの」）`), 900 / HV.speed); } };
  // ---- 店 ----
  K.shop = () => { if (HV.S.ch === 2) return HV.winterFight.shop("borg"); const S = HV.S, E = HV.gear.EQ, I = HV.gear.ITEMS, eq = Object.keys(E).filter(k => E[k].price && !E[k].open && !S.bag.includes(k)); const o = U.modal(`<h2>ボルグの どうぐ屋<small>もっているコイン ${S.coin}</small></h2><p>「……いらっしゃい……（とても ちいさい声）」</p><div class="list">${eq.map(k => `<button type="button" class="it ${S.coin < E[k].price ? 'no' : ''}" data-e="${k}"><b>${E[k].name}　${E[k].price}コイン</b>${E[k].t}</button>`).join('')}${HV.gear.stock().map(k => `<button type="button" class="it ${S.coin < I[k].price ? 'no' : ''}" data-i="${k}"><b>${I[k].name}　${I[k].price}コイン</b>${I[k].t}（いま ${S.items[k] || 0}こ）</button>`).join('')}</div>`, 'wide'); HV.paintItems(o); o.querySelectorAll('[data-e],[data-i]').forEach(b => { b.onclick = ev => { ev.stopPropagation(); const k = b.dataset.e || b.dataset.i, pr = b.dataset.e ? E[k].price : I[k].price; if (S.coin < pr) { se('ng'); return; } S.coin -= pr; if (b.dataset.e) HV.give(k); else { S.items[k] = (S.items[k] || 0) + 1; se('item'); } HV.save(); K.shop(); }; }); };
  // ---- 設定 ----
  if(HV.opts.low)HV.stage.quality=.6;
  K.opt = title => { const O = HV.opts, o = U.modal(`<h2>設定</h2><div class="row"><label for="musicVol">音楽</label><input id="musicVol" type="range" min="0" max="1" step="0.05" value="${O.bgm}" data-o="bgm"></div><div class="row"><label for="seVol">効果音</label><input id="seVol" type="range" min="0" max="1" step="0.05" value="${O.se}" data-o="se"></div><div class="row"><label>すべての音</label><button type="button" class="btn" data-m>${O.bgm || O.se ? '消す' : 'つける'}</button></div><div class="row"><label>文字と演出の速さ</label><button type="button" class="btn" data-f>${O.fast ? 'はやい' : 'ふつう'}</button></div><div class="row"><label>ゆれ・光の演出</label><button type="button" class="btn" data-c>${O.calm ? 'ひかえめ' : 'ふつう'}</button></div><div class="row"><label>描画の細かさ</label><button type="button" class="btn" data-quality>${O.low ? 'ひかえめ' : '自動'}</button></div>${title ? '' : `<div class="row"><label>記録</label><span style="flex:1">ひとりでに 保存される。</span><button type="button" class="btn" data-t>タイトルへ</button></div>`}`); o.querySelectorAll('[data-o]').forEach(i => { i.oninput = () => { O[i.dataset.o] = +i.value; HV.audio.vol(); HV.saveOpts(); }; }); const re = () => { HV.saveOpts(); K.opt(title); }; o.querySelector('[data-m]').onclick = e => { e.stopPropagation(); if (O.bgm || O.se) { O.bgm0 = O.bgm; O.se0 = O.se; O.bgm = O.se = 0; } else { O.bgm = O.bgm0 || .7; O.se = O.se0 || .8; } HV.audio.vol(); re(); }; o.querySelector('[data-f]').onclick = e => { e.stopPropagation(); O.fast = O.fast ? 0 : 1; re(); }; o.querySelector('[data-c]').onclick = e => { e.stopPropagation(); O.calm = O.calm ? 0 : 1; re(); }; o.querySelector('[data-quality]').onclick=e=>{e.stopPropagation();O.low=O.low?0:1;HV.stage.quality=O.low ? .6 : 1;HV.stage.resize();re();}; HV.records.settings(o, title);
    const t = o.querySelector('[data-t]');
    if (t) t.onclick = e => {
      e.stopPropagation();
      const result = HV.save();
      o.close();
      if (result === 'failed') {
        const q = U.modal('<h2>記録</h2><p>記録できていない分が きえます。タイトルに もどりますか？</p><div class="opts"><button class="btn gold" data-x>やめる</button><button class="btn" data-copy>ひかえる</button><button class="btn" data-return>タイトルへ</button></div>');
        q.querySelector('[data-copy]').onclick = () => HV.records.download(true);
        q.querySelector('[data-return]').onclick = () => { q.close(); HV.title(); };
      } else if (result !== 'conflict') HV.title();
    }; };
})();
