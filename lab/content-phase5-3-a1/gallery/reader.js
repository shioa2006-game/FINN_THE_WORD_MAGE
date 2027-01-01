/* 台本と資料。data/ の定義を、そのまま読める形にする。ここには文を持たない */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), C = Ch2, H = window.HV, S = SceneStage, el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k.flat().filter(x => x !== null && x !== undefined && x !== '')); return e; }, wEnd = S.world('xx');
  const txt = t => { if (typeof t !== 'function') return t; try { return String(t(wEnd)); } catch (x) { return '（進みぐあいで 文が かわる）'; } }, kana = k => k.split(/[ +]/).map(q => q === 'non' ? 'ノン' : q[0] === '-' ? 'ノン・' + kana(q.slice(1)) : (H.WORDS[q] || { kana: q }).kana).join('・');
  const names = { fin: 'フィン', lotta: 'ロッタ', nils: 'ニルス', '-': '' }, who = k => names[k] ?? (C.tags[k] && C.tags[k].label || C.things[k] && C.things[k].name || H.things[k] && H.things[k].name || k), FACE = { normal: '', smile: 'にっこり', happy: 'うれしい', laugh: '笑う', wow: 'おどろく', sad: 'かなしい', worry: '心配', angry: 'おこる', pout: 'むくれる', smug: '得意', sleepy: 'ねむい', shy: 'てれる', think: '考える', pain: 'つらい', brave: '決心', cry: '泣く', calm: 'しずか', blank: 'ぼんやり', mad: '怒る' };
  const CMD = { set: '印を立てる', tag: '名札をもらう', give: '装備をもらう', item: '道具をもらう', word: '言葉をおぼえる', cue: '演出', se: '音', bgm: '曲', wait: '間', shake: 'ゆれる', st: '状態', if: 'もし', else: 'ちがえば', end: '（ここまで）', read: '読みもの', exp: '経験', coin: 'コイン', fade: '暗くする', move: '動く', look: '向く', map: '地図をひらく', heal: '回復', open: 'ひらく', flash: '光る', mood: '表情', drop: '消える', add: 'あらわれる', stop: '曲を止める', title: '題', poke: 'はねる', log: '記録' };
  const script = t => C.lines(txt(t) || '').map(ln => { if (ln[0] === '@') { const [k, ...a] = ln.slice(1).split(' '), f = ['if', 'else', 'end'].includes(k); return el('div', { className: 'ln ' + (f ? 'if' : 'cmd') }, el('b'), el('span', { textContent: `${CMD[k] || k}　${a.join(' ')}` })); } const i = ln.indexOf('|'), [a, f, n] = ln.slice(0, i).split(':'), nar = a === '-'; return el('div', { className: 'ln' + (nar ? ' nar' : '') }, el('b', {}, nar ? '' : n || who(a), !nar && FACE[f] ? el('small', { textContent: FACE[f] }) : ''), el('span', { textContent: ln.slice(i + 1) })); });
  const h2 = (t, id) => el('h2', { textContent: t, id: id || '' }), h3 = t => el('h3', { textContent: t }), p = t => el('p', { textContent: t }), ul = l => el('ul', {}, l.map(t => el('li', {}, t))), table = (head, rows) => el('table', {}, el('tr', {}, head.map(t => el('th', { textContent: t }))), rows.map(r => el('tr', {}, r.map((c, i) => el('td', { className: i ? '' : 'k' }, ...(c && c.nodeType ? [c] : Array.isArray(c) ? c : [String(c ?? '')]))))));
  const GR = new Map(WinterGrounds.list.map(e => [e.id, e.name])), where = id => C.places[id] ? C.places[id].name || GR.get(id) || id : id;
  const hints = q => typeof q.hints === 'function' ? q.hints(wEnd) || [] : q.hints || [];
  const PAGES = {};
  const page = (id, name, make, group) => { PAGES[id] = { name, make, group }; };

  // 本編と同じ表を読む。制作室の試写や保存には触れず、灯具の組み合わせだけを変えて問いを並べる。
  function decision(s,q){
    const d=C.decisions[q.id];
    const place=q.at||s.at, w=Object.assign(S.world(q.id),{place});
    const objects=C.entsOf(w,place);
    const name=id=>objects.find(e=>e.id===id)?.o.name||who(id);
    const names=(d.people||d.objects).map(name).join(' ／ ');
    const action=q.id==='w3c'?'「！」の先生に話しかける':'「'+(d.people?'話す':d.label)+'」';
    const rows=[el('div',{},el('b',{textContent:'進行の選択肢　'}),where(place)+'　'+names+' → '+action)];
    if(q.id==='w3c')rows.push(p('選り分けができた時に一度たずねる。その後も先生に話しかけられる。'));
    if(q.id==='m1')rows.push(p('本に字を返し、星を一つでも光らせた後、どの星からでも仕上げられる。'));
    if(d.ask){
      const speaker=el('b',{textContent:who(d.speaker||'fin')+'　'});
      if(q.id==='w5d'){
        const questions=[];
        for(let mask=1;mask<(1<<C.lamps.length);mask++){
          const sample={...w,s:id=>({light:mask & (1<<C.lamps.indexOf(id))})};
          if(C.decision(sample,d.people[0]))questions.push(d.ask(sample));
        }
        rows.push(el('div',{},speaker,questions[0]),el('details',{},el('summary',{},'ほかの灯りの組み合わせ'),ul(questions.slice(1))));
      }else rows.push(el('div',{},speaker,typeof d.ask==='function'?d.ask(w):d.ask));
      rows.push(p('「'+d.stay+'」 ／ 「'+(d.accept||d.label)+'」'));
    }
    if(q.id==='x1b')rows.push(p('名札帳でオーケの札を選ぶと代筆する。'));
    return el('div',{className:'goal'},rows);
  }
  C.scenes.forEach(s => page('s-' + s.id, s.id+'　'+s.title, () => {
    const out=[p(where(s.at)+'（'+s.at+'）　段階 '+s.ph)];
    for(const q of s.parts){
      out.push(h2(q.id,'p-'+q.id));
      if(q.goal)out.push(el('div',{className:'goal'},el('b',{textContent:'めあて　'}),txt(q.goal),
        ...hints(q).map((t,n)=>el('div',{},el('b',{textContent:'しるべ '+(n+1)+'　'}),txt(t))),
        q.coach?el('div',{},el('b',{textContent:'お手本（押した時だけ）　'}),'「'+q.coach.title+'」 '+q.coach.lines.join(' ')):''));
      if(q.intro)out.push(...script(q.intro));
      if(C.decisions[q.id])out.push(decision(s,q));
      if(q.fight)out.push(p('戦い　'+who(q.fight)+'（'+C.fights[q.fight].foes.length+'体）'));
      if(q.outro)out.push(h3('できたあと'),...script(q.outro));
    }
    return out;
  },'場面'));
  page('decisions','進行の選択肢',()=>C.scenes.flatMap(s=>s.parts.filter(q=>C.decisions[q.id]).flatMap(q=>[
    h2(q.id+'　'+s.title,'d-'+q.id),decision(s,q),
    el('a',{href:'#book/s-'+s.id+'/p-'+q.id,textContent:'この場面の台本へ'})
  ])),'資料');
  page('puzzles', '謎としるべ', () => C.scenes.flatMap(s => s.parts.flatMap(q => {
    const h=hints(q);
    return h.length ? [h2(q.id+'　'+s.title), p(txt(q.goal)), ul(h)] : [];
  })), '資料');
  page('tags', '名札', () => { const R = Object.keys(C.tags); return [p(`${R.length}枚。「名札を たのむ」で書いてもらう。ほかに本筋、依頼、冬げいこで受け取る札がある。`), ...R.flatMap(k => { const t = C.tags[k]; return [h2(`${t.label}`), table(['', ''], [['字', t.hand], ['しるし', t.sign || ''], ['もらう時', `${t.from || ''}　${where(t.at) || ''}${t.askBy ? '　' + C.sides[t.askBy.slice(5)].name : t.earned ? '　冬げいこに勝つ' : t.ask ? '　名札をたのむ' : '　本筋'}`], ['おぼえ書き', ul((t.notes || []).map(txt))], ['呼んだ返事', ul(Object.entries(t.say || {}).map(([a, b]) => `${kana(a)}　${[].concat(txt(b)).join('／')}`))], ...(t.ask ? [['もらう会話', el('div', {}, script(t.ask))]] : [])])]; })]; }, '資料');
  page('sides', '寄り道', () => Object.entries(C.sides).flatMap(([k, q]) => [h2((k==='reading'?'S10　':k==='homework'?'S23　':'')+q.name), p(`${where(q.at)}　${who(q.who)}　はじまる条件 ${q.open || 'いつでも'}　経験 ${q.exp}`), el('div', { className: 'goal' }, el('b', { textContent: 'めあて　' }), txt(q.t), ...hints(q).map((t, n) => el('div', {}, el('b', { textContent: `しるべ ${n + 1}　` }), txt(t)))), ...script(q.ask), ...(q.on || []).flatMap(o => [h3('とちゅう'), ...script(o.txt)]), h3('おわり'), ...script(q.end)]), '資料');
  page('talks', '人との会話', () => Object.entries(C.talk).flatMap(([k, l]) => [h2(who(k), 't-' + k), ...l.flatMap(([c, t]) => [h3(c ? '進みぐあい ' + (typeof c === 'function' ? '（条件つき）' : c) : 'ふだん'), ...[].concat(t).flatMap(x => script(x))])]).concat(h2('人どうしの会話'), C.duo.flatMap(d => [h3(`${where(d.at)}　${d.if || ''}`), ...script(d.txt)])), '資料');
  const B = C.beasts(H), num = u => `HP ${u.hp}　攻 ${u.atk}　経験 ${u.exp ?? 0}　コイン ${u.coin ?? 0}`;
  page('fights', '戦い', () => [p('本筋の七戦と任意の七戦。本編と同じ定義から、技による補正をかける前の数値を表示。'), ...Object.entries(C.fights).flatMap(([k, f]) => { const fs = [...new Set(f.foes)]; return [h2(`${fs.map(x => (B[x] || H.beasts[x] || {}).name || x).join('・')}　${f.must ? '必須' : '任意'}`), p(`${where(f.at)}　${f.foes.length}体`), table(['', '', '', ''], fs.map(x => { const b = B[x] || H.beasts[x] || {}; return [b.name, num(b), b.tip || '', b.why || '']; })), f.open ? p(txt(f.open)) : '', ...script(f.intro), f.loseTip ? p('負けた時のことば：' + txt(f.loseTip)) : '', ...(f.lose ? [h3('負けたあと'), ...script(f.lose)] : []), ...(f.win ? [h3('勝ったあと'), ...script(f.win)] : [])]; })], '資料');
  page('growth', '成長・装備・字の濃さ', () => [h2('レベル'), table(['Lv', '要る経験', 'HP', '声', '息', 'できること'], [10, 11, 12, 13, 14, 15].map(n => { const b = C.level.base(n); return [n, C.level.need[n] || 1080, b.hp, b.voice, b.breath, C.level.up[n] ? C.level.up[n].ink ? '字の変化' : txt(C.level.up[n].t) || '会話' : '']; })), h2('装備'), table(['名', '部位', 'きき目', 'もらう所'], Object.values(C.gear).map(g => [g.name, { staff: '杖', robe: '服', charm: 'お守り' }[g.slot], txt(g.t), g.price ? `${where('town')}　${g.price}コイン（${g.open || ''}）` : where(g.at) === g.at ? g.at : where(g.at)])), h2('道具'), table(['名', '', '値'], Object.values(C.items).map(g => [g.name, txt(g.t), g.price ?? ''])), h2('字の濃さ'), ul(C.ink.names.map((n,i)=>n+'　'+C.ink.effect(i))), h2('じっけん記録'), table(['名', 'しるべ'], C.records.map(r => [r[1], r[2]]))], '資料');
  page('lost', '落としもの・小びん・読みもの', () => [h2('落としもの'), ...Object.entries(C.lost).flatMap(([k, l]) => [h3(`${C.things[k].name} → ${l.owner?who(l.owner):'手もとに残る'}`), ...l.clue.flatMap(script), ...script(l.back)]), h2('小びん'), ...Object.entries(C.vials).flatMap(([k, l]) => [h3(`${C.things[k].name}${l.to ? ' → ' + who(l.to) : ''}`), p(txt(l.voice || '')), ...script(l.after)]), h2('読みもの'), ...Object.keys(C.reads).flatMap(k => { const r = C.reads[k]; return [h3(k), ...(Array.isArray(r) ? r.map(([c, t]) => el('p', { style: 'white-space:pre-line' }, (c ? '〔' + c + '〕\n' : '') + txt(t))) : [el('p', { style: 'white-space:pre-line' }, txt(r.t))])]; }), h2('紙きれ'), ...Object.values(C.memo).map(t => el('p', { style: 'white-space:pre-line' }, txt(t))), h2('かくれた小さなできごと'), ...Object.values(C.secrets).flatMap(q => [h3(q.do), ...script(q.txt), ...(q.later ? script(q.later.txt) : [])])], '資料');
  page('reacts', '魔法への反応文', () => { const R = C.react, n = C.countReacts(); return [p(`全 ${n.total} 件（もの ${n.it}、本人 ${n.self}、そばの人 ${n.see}、戦い ${n.battle}、写し ${n.copyOf}、名札の返事 ${n.tags}）。`), h2('もの'), ...Object.entries(R.it).flatMap(([k, t]) => [h3(`${who(k)}（${k}）`), table(['できごと', '文'], Object.entries(t).map(([a, b]) => [a || 'そのほか', [].concat(txt(b)).join('／')]))]), h2('かけられた本人'), ...Object.entries(R.self).flatMap(([k, t]) => [h3(who(k)), table(['できごと', '文'], Object.entries(t).map(([a, b]) => [a || 'そのほか', [].concat(txt(b)).join('／')]))]), h2('そばで見ていた人'), table(['人', '相手', 'できごと', '文'], R.see.map(([a, b, c, t]) => [who(a), who(b), c || 'なんでも', txt(t)])), h2('戦い'), ...Object.entries(R.battle).flatMap(([k, t]) => [h3((B[k] || C.fights[k] && B[C.fights[k].foes[0]] || { name: k }).name), table(['', '文'], Object.entries(t).map(([a, b]) => [a, [].concat(txt(b)).join('／')]))]), h2('写した時'), table(['字', '文'], Object.entries(R.copyOf).map(([a, b]) => [a, b]))]; }, '資料');
  page('carry', '第一章からの引きつぎ', () => [p('第一章の記録の読みかたと、もらいそびれた物のおぎない。'), h2('影の忘れもの'), ul(C.SHADES.map(k => who(k))), h2('第一章でした親切の字'), table(['印', '字'], Object.entries(C.KIND)), h2('はじめの場面'), p(JSON.stringify(C.START))], '資料');

  const toc = () => { const r = $('toc'); if (r.childElementCount) return; let g = ''; const n = '一二三四五'; Object.entries(PAGES).forEach(([id, q]) => {
    const s=id.slice(2);
    const act = s[0]==='w'?1:s[0]==='o'?2:/^[mq]/.test(s)?3:/^(e|j[123])/.test(s)?4:s[0]==='j'?5:0;
    const head=q.group==='資料'?'資料':act?'第'+n[act-1]+'幕':'エピローグ';
    if (head !== g) { g = head; r.append(el('h2', { textContent: head })); } r.append(el('a', { href: '#book/' + id, textContent: q.name })); }); };
  Studio.read = (id, at) => { toc(); if (!PAGES[id]) id = 's-w1'; const q = PAGES[id], b = $('page'); document.querySelectorAll('#toc a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#book/' + id)); $('bname').textContent = q.name; b.textContent = ''; b.append(...q.make().filter(Boolean)); $('find').value = ''; const t = at && document.getElementById(at); t ? t.scrollIntoView() : scrollTo(0, 0); };
  Studio.pages = PAGES;
  $('find').oninput = e => { const k = e.target.value.trim(), n = [...$('page').children]; let head = null, hit = false; n.forEach(x => { if (!k) { x.hidden = false; return; } if (x.tagName === 'H2') { if (head) head.hidden = !hit; head = x; hit = false; } if (x.tagName === 'TABLE') { let any = false; x.querySelectorAll('tr').forEach((r, i) => { const ok = r.textContent.includes(k); r.hidden = i > 0 && !ok; if (i && ok) any = true; }); x.hidden = !any; hit = hit || any; return; } if (x.tagName === 'H3') { x.hidden = false; return; } const ok = x.textContent.includes(k); x.hidden = x.tagName !== 'H2' && !ok; hit = hit || ok; }); if (k && head) head.hidden = !hit; if (!k) $('page').querySelectorAll('[hidden]').forEach(x => { x.hidden = false; }); };
})();
