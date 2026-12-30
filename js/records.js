/* 手動のひかえ、前の冒険、はじめから。読みこんだ文字をそのまま画面に出さない。 */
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
    if (!s || !safe(s)) return false;
    const allowed = new Set([...Object.keys(H.newState()),'seen','talk','heard','hint','pets','reads']);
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
  R.parse = text => {
    try {
      if (typeof text !== 'string' || new Blob([text]).size > limit) return null;
      const f = JSON.parse(text);
      if (!keys(f,k=>['game','version','date','rows'].includes(k)) || f.game !== game ||
          f.version !== 1 || typeof f.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(f.date) ||
          !Number.isFinite(Date.parse(f.date)) || !map(f.rows) || !verify(f.rows.now)) return null;
      const state = S.decode(f.rows.now).state;
      for (const [slot,raw] of Object.entries(f.rows)) {
        if (slot === 'now') continue;
        if (slot === 'col') {
          const col = JSON.parse(raw);
          if (typeof raw !== 'string' || !safe(col) || !keys(col,k=>['rec','beasts','white','shade'].includes(k) && map(col[k]))) return null;
        } else if (!/^ch[1-6]$/.test(slot) || +slot.slice(2) >= state.ch || !verify(raw) ||
            S.decode(raw).state.ch !== +slot.slice(2)) return null;
      }
      return f;
    } catch { return null; }
  };
  R.file = playing => {
    const date = new Date().toISOString().slice(0,10);
    const text = JSON.stringify({game,version:1,date,rows:S.exportRows(playing)});
    if (!R.parse(text)) throw Error('控えの照合失敗');
    return text;
  };

  const message = text => H.ui.modal('<h2>記録</h2><p>'+text+'</p><div class="opts"><button type="button" class="btn gold" data-x>とじる</button></div>');
  const failed = () => message('記録を のこせませんでした。いまの冒険は、そのままです。');
  const label = s => s ? '第'+s.ch+'章　Lv'+H.gear.lvOf(s.exp) : '読めない記録';
  function confirm(title, text, action, yes) {
    const o = H.ui.modal(`<h2>${title}</h2><p>${text}</p><div class="opts"><button type="button" class="btn gold" data-x>やめる</button><button type="button" class="btn" data-y>${action}</button></div>`);
    const cancel = o.querySelector('.opts [data-x]');
    queueMicrotask(()=>cancel.focus({preventScroll:true}));
    o.querySelector('[data-y]').onclick = e => { e.stopPropagation(); o.close(); yes(); };
  }
  function replace(plan, rows, done) {
    const run = () => S.replace(plan, rows) ? done() : failed();
    if (!plan.previous) return run();
    confirm('まえの冒険','まえに のこした冒険（'+label(plan.previous.state)+'）は、これで 消えます。','入れかえる',run);
  }
  R.restart = (r, start) => {
    if (r.kind === 'blocked') return confirm('はじめから','記録を のこさずに、はじめから あそびますか？','はじめから はじめる',()=>start(r));
    const plan = S.plan(r, true);
    if (!plan) return failed();
    const text = plan.village ? '村での記録を まっさらにします。まえの冒険は、そのままです。' :
      r.face ? 'いまの冒険は、まえの冒険として のこります。' : 'もとの記録は、そのまま のこります。';
    confirm('はじめから',text,'はじめから はじめる',()=>{
      if (!S.same(r,S.read())) return H.title();
      replace(plan,{now:JSON.stringify(H.newState())},()=>start(S.read()));
    });
  };
  R.download = playing => {
    try {
      const text = R.file(playing);
      const url = URL.createObjectURL(new Blob([text], {type:'application/json'}));
      const a = document.createElement('a');
      a.href = url; a.download = 'finn-kiroku-'+JSON.parse(text).date.replaceAll('-','')+'.json';
      document.body.appendChild(a);
      try { a.click(); } finally { a.remove(); setTimeout(()=>URL.revokeObjectURL(url),30000); }
      message('ファイルを つくりました。のこっているか、たしかめてください。');
    } catch { message('ファイルを つくれませんでした。'); }
  };
  async function restore(file, button) {
    if (!file) return;
    const r = S.read(), plan = S.plan(r);
    let f;
    try { if (file.size <= limit) f = R.parse(await file.text()); } catch { /* 読めない場合も保存しない */ }
    if (!button.isConnected) return;
    if (!f || !plan) return message('この ファイルからは もどせません。いまの冒険は、そのままです。');
    const text = 'ひかえ　'+label(S.decode(f.rows.now).state)+'　'+f.date+'<br>いまの冒険　'+(r.kind==='empty'?'なし':label(r.state));
    confirm('ひかえから もどす',text,'もどす',()=>replace(plan,f.rows,H.title));
  }
  R.settings = (o, title) => {
    const r = S.read(), prev = title && S.previous();
    const row = H.el('div','opts');
    const button = (id,text,fn) => {
      const b = H.el('button','btn',text);
      b.type = 'button'; b.dataset.record = id;
      b.onclick = e => { e.stopPropagation(); fn(b); };
      row.appendChild(b);
    };
    if (title ? r.state : !H.world.fighting) button('export','記録を ひかえる',()=>R.download(!title));
    if (title) {
      const input = document.createElement('input');
      input.type = 'file'; input.accept = '.json,application/json'; input.hidden = true;
      row.appendChild(input);
      button('import','ひかえから もどす',b=>{
        input.value=''; input.onchange=()=>restore(input.files[0],b); input.click();
      });
      if (prev) button('previous','まえの冒険に もどす',()=>confirm('まえの冒険に もどす',
        label(prev.state)+(prev.saved ? ' の ひかえがある冒険に もどします。' : ' に もどします。')+'いまの冒険も のこります。','もどす',()=>S.swap(r,prev)?H.title():failed()));
    }
    if (row.children.length) o.querySelector('.sheet').appendChild(row);
  };
})(window.HV);
