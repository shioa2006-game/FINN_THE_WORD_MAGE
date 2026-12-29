/* 左右それぞれの画面。操作画面（index.html の app.js）から、台本と時刻を受け取って描く。
   stage.html?pane=old / ?pane=new として、iframe の中で動く。道具（?tool）から開いたときは何もしない */
(() => {
  'use strict';
  const q = new URLSearchParams(location.search), pane = q.get('pane'); if (!pane) return;
  document.body.classList.add('pane'); Lab.mode(pane); const send = m => parent.postMessage({ from: pane, ...m }, '*');
  let busy = Promise.resolve(), want = null, id = 0;
  const run = f => { busy = busy.then(f).catch(e => { LabGuard.errors.push(String(e)); send({ error: String(e) }); }); };
  addEventListener('message', ({ data: m, source }) => {
    if (source !== parent || !m || !m.cmd) return;
    if (m.cmd === 'load') run(async () => { Lab.load(m.spec, m.events); await Lab.to(m.T || 0); send({ T: Lab.film.T, id: m.id }); });
    // まだ順番の来ていない時刻の指示は、いちばん新しいものだけに従う
    if (m.cmd === 'time') { want = m; const mine = ++id; run(async () => { if (mine !== id) return; await Lab.to(want.T, want.step); send({ T: Lab.film.T, id: want.id }); }); }
  });
  send({ ready: 1, words: HV.WORD_ORDER.map(w => [w, HV.WORDS[w].kana, HV.WORDS[w].gloss]), kinds: [...new Set([...Object.keys(HV.things), ...Object.keys(HV.beasts)])].map(k => { const d = HV.thing(k, 'q', 0, 0), b = HV.stage.dim({ kind: k, d, s: {}, size: d.size ?? 1, lost: [] }); return [k, d.name, d.person ? 'person' : HV.beasts[k] || HV.castArt.has({ kind: k, d }) ? 'beast' : 'thing', b[0], b[1]]; }), events: window.MagicArt.catalog?.() || null });
})();
