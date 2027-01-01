/* セーブデータ管理。全章を一つのファイルに書き出し、読みこむ。ファイルの文字をそのまま画面に出さない。 */
(function (H) {
  'use strict';
  const R = H.records = {}, S = H.store;
  const game = 'opw.beyond9.finn', limit = 5 * 1024 * 1024;
  const map = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const known = table => k => typeof k === 'string' && Object.hasOwn(table, k);
  const list = (a, test) => Array.isArray(a) && a.every(test);
  const keys = (o, test) => map(o) && Object.keys(o).every(test);
  const count = n => Number.isFinite(n) && n >= 0;
  function safe(x, depth = 0) {
    if (depth > 12) return false;
    if (typeof x === 'string') return !/[<>]/.test(x);
    if (typeof x === 'number') return Number.isFinite(x);
    if (!x || typeof x !== 'object') return true;
    return Object.keys(x).every(k => !Object.hasOwn(Object.prototype,k) && k !== 'prototype' &&
      !/[<>]/.test(k) && safe(x[k],depth+1));
  }
  function verify(raw) {
    if (typeof raw !== 'string') return false;
    const {state:s} = S.decode(raw);
    // 未登録の目撃先や影を除く前の原文にも、危険な名前・文字を許さない。
    if (!s || !safe(JSON.parse(raw))) return false;
    const allowed = new Set([...Object.keys(H.newState()),'seen','talk','heard','hint','pets','reads']);
    if (s.ch === 1) for (const k of ['autumnChoice','autumnVisit']) allowed.add(k);
    if (s.ch === 2 && H.flow) for (const k of H.flow.fields) allowed.add(k);
    const word = known(H.WORDS), place = known(H.chapters?.get(s.ch)?.places || H.places), gear = known(H.gear.EQ);
    if (!keys(s,k=>allowed.has(k)) || !list(s.words,word) || !list(s.bag,gear) ||
        !keys(s.items,known(H.gear.ITEMS)) || !Object.values(s.items).every(count) ||
        !keys(s.eq,k=>['staff','robe','charm'].includes(k)) ||
        !['staff','robe','charm'].every(k=>gear(s.eq[k]) && H.gear.EQ[s.eq[k]].slot === k) ||
        !keys(s.ents,place) || !keys(s.seen ?? {},place) || !keys(s.sight,word) ||
        !['talk','heard','hint'].every(k=>s[k] === undefined || map(s[k])) ||
        !keys(s.shade,known(H.things)) ||
        !Object.values(s.sight).every(a=>list(a,k=>known(H.things)(k) || known(H.beasts)(k))) ||
        !list(s.hist,q=>map(q) && list(q.fx,word) && (!q.sel || list(q.sel,word))) ||
        !['side','white','shade','beasts','rec','notes','roam'].every(k=>map(s[k])) ||
        !Object.values(s.white).every(word) || !keys(s.beasts,known(H.beasts)) ||
        !Object.values(s.beasts).every(map) || ![s.casts,s.wins,s.calms].every(count)) return false;
    // W.build は各差分のフィールドを個体へ直接写すため、ここは許可したものだけ。
    const fields = new Set(['x','y','size','lost','s','open','gone','calmed']);
    return Object.values(s.ents).every(group => map(group) && Object.values(group).every(q =>
      keys(q,k=>fields.has(k)) && (!('s' in q) || map(q.s)) && (!('lost' in q) || list(q.lost,word)) &&
      ['x','y','size'].every(k=>!(k in q) || Number.isFinite(q[k]))));
  }
  const soundCol = (raw, top) => {
    const col = typeof raw === 'string' && JSON.parse(raw);
    return map(col) && safe(col) && (H.flow ? H.flow.validCollection(col,top) :
      keys(col,k=>['words','rec','beasts','calmed','white','shade','side'].includes(k) && map(col[k])));
  };
  // 形式 2 は章ごとの記録（ch1〜、col、last）。形式 1 は v0.6.3 までの now と、おわった章の写し。
  R.parse = text => {
    try {
      if (typeof text !== 'string' || new Blob([text]).size > limit) return null;
      const f = JSON.parse(text);
      if (!keys(f,k=>['game','version','date','rows'].includes(k)) || f.game !== game ||
          ![1,2].includes(f.version) || typeof f.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(f.date) ||
          !Number.isFinite(Date.parse(f.date)) || !map(f.rows)) return null;
      let rows = f.rows, autumnOnly = false;
      if (f.version === 1) {
        // 冬の旧版のひかえに同封された秋は独立した原本。秋だけを通常の検査に通す。
        if (S.oldWinter(rows.now)) {
          if (!verify(rows.ch1) || !S.cleared(S.decode(rows.ch1).state)) return null;
          rows = { now:rows.ch1 };
          autumnOnly = true;
        }
        const top = verify(rows.now) && S.decode(rows.now).state.ch;
        // 並べなおすと落ちてしまうものは、はじめから受けとらない。
        if (!top || !keys(rows,k=>k === 'now' || k === 'col' || (/^ch[1-6]$/.test(k) && +k.slice(2) < top)) ||
            (rows.col !== undefined && !soundCol(rows.col,top))) return null;
        rows = S.convert(rows).rows;
        for (const k of Object.keys(rows)) if (k.endsWith('.bak')) delete rows[k];
      }
      const list = Object.keys(rows).filter(k=>/^ch[1-7]$/.test(k)), top = Math.max(...list.map(k=>+k.slice(2)));
      if (!list.length || !keys(rows,k=>list.includes(k) || k === 'col' || k === 'last') || typeof rows.last !== 'string' || !list.includes('ch'+rows.last) ||
          (rows.col !== undefined && !soundCol(rows.col,top))) return null;
      for (const k of list) {
        const s = verify(rows[k]) && S.decode(rows[k]).state;
        if (!s || s.ch !== +k.slice(2) || (s.ch < top && !S.cleared(s))) return null;
      }
      return { date:f.date, rows, autumnOnly };
    } catch { return null; }
  };
  R.file = playing => {
    const now = new Date();
    const date = [now.getFullYear(), now.getMonth()+1, now.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
    const text = JSON.stringify({game,version:2,date,rows:S.exportRows(playing)});
    if (!R.parse(text)) throw Error('控えの照合失敗');
    return text;
  };

  // ---- 画面 ----
  const esc = text => H.ui.esc(text);
  const message = R.message = (text, more = '') => H.ui.modal('<h2>記録</h2><p>'+text+'</p>'+more+'<div class="opts"><button type="button" class="btn gold" data-x>とじる</button></div>');
  R.failed = () => message('記録を のこせませんでした。いまの記録は、そのままです。');
  const place = s => H.chapters.get(s.ch).scenes[s.place].name.replace('ハルヴェルン魔法学院・','').replace('ミルデ村・市の広場','ミルデ村');
  // 「クリア　Lv10　中庭」。q は store が返す一章分。
  R.state = q => {
    const s = q.state || q.saved?.state;
    return s ? (S.cleared(s) ? 'クリア' : '物語の とちゅう')+'　Lv'+H.gear.lvOf(s.exp,s.ch)+'　'+esc(place(s)) : '読めない記録';
  };
  R.list = list => '<ul class="records">'+list.filter(q=>q.kind !== 'empty').map(q=>'<li><b>'+H.chapters.name(q.n)+'</b>'+R.state(q)+'</li>').join('')+'</ul>';
  // はじめに選ばれているのは、いつも「やめる」。
  R.confirm = (title, body, action, yes) => {
    const o = H.ui.modal(`<h2>${title}</h2>${body}<div class="opts"><button type="button" class="btn gold" data-x>やめる</button><button type="button" class="btn" data-y>${action}</button></div>`, 'ask');
    queueMicrotask(()=>o.querySelector('.opts [data-x]')?.focus({preventScroll:true}));
    o.querySelector('[data-y]').onclick = e => { e.stopPropagation(); o.close(); yes(); };
  };
  // v0.6.3 までの二つの面が両方とも読めて、どちらがいまの冒険か分からない時だけ。
  R.choose = r => {
    const o = H.ui.modal('<h2>どの記録を つづける？</h2><p>えらばなかった記録も、消えません。</p><div class="opts stack"></div>', 'ask');
    r.faces.forEach((f,i)=>{
      const now = S.look(f.rows).now, b = H.el('button','btn',H.chapters.name(now.n)+'　'+R.state(now)+'　'+(now.state || now.saved.state).coin+'コイン');
      b.type = 'button'; b.dataset.target = i;
      b.onclick = e => { e.stopPropagation(); o.close(); S.adopt(r,i) || !S.same(r) ? H.title() : R.failed(); };
      o.querySelector('.opts').appendChild(b);
    });
  };
  R.download = playing => {
    try {
      const text = R.file(playing), f = JSON.parse(text);
      const url = URL.createObjectURL(new Blob([text], {type:'application/json'}));
      const a = document.createElement('a');
      a.href = url; a.download = 'finn-kiroku-'+f.date.replaceAll('-','')+'.json';
      document.body.appendChild(a);
      try { a.click(); } finally { a.remove(); setTimeout(()=>URL.revokeObjectURL(url),30000); }
      message('ファイルを つくりました。のこっているか、たしかめてください。',R.list(S.look(f.rows).list));
    } catch { message('ファイルを つくれませんでした。'); }
  };
  async function restore(r, file, button) {
    if (!file) return;
    let f;
    try { if (file.size <= limit) f = R.parse(await file.text()); } catch { /* 読めない場合も保存しない */ }
    if (!button.isConnected) return;
    if (!f) return message('この ファイルは 読みこめません。いまの記録は、そのままです。');
    const some = r.list.some(q=>q.kind !== 'empty');
    R.confirm('ファイルから 読みこむ',
      (f.autumnOnly ? '<p>古い冬のファイルです。第一章だけ もどします。</p>' : '')+
      '<h3>ファイルの記録　<small>'+f.date+'</small></h3>'+R.list(S.look(f.rows).list)+
      '<h3>いまの記録</h3>'+(some ? R.list(r.list)+'<p class="warn">いまの記録は すべて 消えて、ファイルの記録に 入れかわります。もとには もどせません。</p>' : '<p>ありません。</p>'),
      some ? '入れかえる' : '読みこむ', () => {
        const rows = {...f.rows};
        for (const k of Object.keys(f.rows)) if (k.startsWith('ch')) rows[k+'.bak'] = rows[k];
        if (S.replace(r,rows)) { H.title(); message('ファイルの記録を 読みこみました。'); }
        else if (S.same(r)) R.failed();
        else H.title();
      });
  }
  const button = (id, text, fn) => {
    const b = H.el('button','btn',text);
    b.type = 'button'; b.dataset.record = id;
    b.onclick = e => { e.stopPropagation(); fn(b); };
    return b;
  };
  const save = 'ファイルに 書き出す';
  R.manage = r => {
    const some = r.list.some(q=>q.kind !== 'empty');
    const o = H.ui.modal('<h2>セーブデータ管理</h2><h3>いまの記録</h3>'+(some ? R.list(r.list) : '<p>まだ ありません。</p>')+
      '<p>すべての章の記録を、一つのファイルに まとめます。<br>べつの端末で 読みこむと、つづきから 遊べます。</p><div class="opts"></div>');
    const input = document.createElement('input'), row = o.querySelector('.opts');
    input.type = 'file'; input.accept = '.json,application/json'; input.hidden = true;
    if (r.now) row.append(button('export',save,()=>R.download(false)));
    row.append(input, button('import','ファイルから 読みこむ',b=>{
      input.value = ''; input.onchange = () => restore(r,input.files[0],b); input.click();
    }));
  };
  // 遊んでいる間の設定からは、書き出しだけ。戦いの途中は記録に残らない。
  R.settings = o => {
    if (H.world.fighting) return;
    o.querySelector('[data-t]').before(button('export',save,()=>R.download(true)));
  };
})(window.HV);
