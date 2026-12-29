/* 比較画面。見えない所で動いている本編の舞台（#view）を、「統合前」と「統合後」で同じ時刻に描き、同じ範囲を切り出して並べる */
(() => {
  'use strict';
  const { G, W, H, scene, apply, cast, rect, view } = Lab, $ = (s, r = document) => r.querySelector(s), root = $('#lab');
  const K = ['k1', 'k2', 'k3', 'hu1', 'hu2'], S = ['gh1', 'gh2', 'gm1'];
  // 水のある物／谷／火のある物／小物。[ボタンの文, かける言葉, 物語の段]。'zz' は、物語が進んで色を失った姿などが見られる段
  const WATER = [['流れる・水がある', 'ak'], ['止まる', 'ak -vel'], ['凍る', 'ak -ig'], ['湯になる', 'ak ig'], ['水がない', '-ak'], ['石になる', 'ak tera'], ['草花', 'ak sil sil'], ['命', 'ak vita']];
  const THING = [['はじめ', ''], ['ぬれる', 'ak'], ['凍る', 'ak -ig'], ['石になる', 'tera'], ['草花', 'sil sil'], ['光る', 'lumi'], ['きず', '-sana'], ['命', 'vita']];
  const LIST = [
    { id: 'fountain', name: '噴水', room: 'court', at: [797, 432, 440], st: [...WATER, ['色を失う', '', 'zz']] },
    { id: 'cpd', name: '水たまり', room: 'court', at: [1125, 590, 280], st: [...WATER.slice(0, 1), ...WATER.slice(2), ['うかぶ', 'ruf']] },
    { id: 'pond', name: '池', room: 'hill', at: [640, 555, 500], drop: K, st: [['はじめ（色を失う）', ''], ...WATER.slice(0, 1), ...WATER.slice(2)] },
    { id: 'river', name: '谷川', room: 'gorge', at: [907, 535, 760], drop: S, st: [['流れる', ''], ['凍る', '-ig'], ['止まる', '-vel'], ['干上がる', '-ak'], ['石になる', 'tera'], ['湯になる', 'ig'], ['水草と花', 'sil sil'], ['凍った水草', 'sil -ig']] },
    { id: 'bridge', name: '石橋', room: 'gorge', at: [907, 500, 760], drop: S, st: [['落ちたまま', ''], ['のびる', 'gran'], ['欄干もできる', 'gran gran'], ['つるの橋', 'sil'], ['花のつる橋', 'sil sil'], ['凍る', 'ak -ig'], ['のびて凍る', 'gran ak -ig'], ['影になる', 'nil']] },
    { id: 'slab', name: '橋のかけら', room: 'gorge', at: [905, 530, 330], drop: S, st: [['はじめ', ''], ['大きく', 'gran'], ['もっと大きく', 'gran gran'], ['うかぶ', 'ruf'], ['凍る', 'ak -ig'], ['熱くなる', 'ig'], ['草花', 'sil sil'], ['命', 'vita']] },
    { id: 'windmill', name: '風車', room: 'hill', at: [1210, 346, 792], drop: ['scarecrow'], st: [['はじめ（色を失う）', ''], ['まわる', 'vel'], ['止まる', 'vel -vel'], ['凍る', 'vel ak -ig'], ['石になる', 'vel tera'], ['草花', 'vel sil sil'], ['光る', 'vel lumi'], ['命', 'vel vita']] },
    { id: 'forge', name: '鍛冶の炉', room: 'town', at: [190, 392, 380], drop: ['nils'], st: [['はじめ（色を失う）', ''], ['火がつく', 'ig'], ['火が消える', 'ig -ig'], ['凍る', 'ig ak ak -ig'], ['石になる', 'tera'], ['草花', 'ig -ig sil sil'], ['命', 'ig vita']] },
    { id: 'fireplace', name: '暖炉', room: 'lounge', at: [800, 360, 440], st: [['燃える', ''], ['消える', '-ig'], ['ぬれる', 'ak ak'], ['凍る', 'ak ak -ig'], ['石になる', '-ig tera'], ['草花', '-ig sil sil'], ['命', 'vita']] },
    { id: 'hooks', name: '壁の鉤', room: 'hall', at: [800, 260, 440], st: [...THING.slice(0, 6), THING[7]] },
    { id: 'fluff', name: 'わたげ', room: 'village', at: [535, 375, 250], st: THING },
    { id: 'bubble', name: 'シャボン玉', room: 'village', at: [250, 390, 240], st: THING },
    { id: 'nest', name: '紙の巣', room: 'ruin2', at: [1289, 548, 360], drop: ['libra'], st: THING },
    { id: 'fin', name: '人物の氷塊', room: 'court', at: [430, 430, 560], st: [['はじめ', ''], ['凍る', 'ak -ig']] },
    { id: 'lion', name: '生き物の氷塊', room: 'court', at: [1200, 440, 620], st: [['はじめ', ''], ['凍る', 'ak -ig']] },
  ];
  const now = { s: LIST[0], st: 0, mode: innerWidthReal() < 760 ? 'wipe' : 'pair', near: true, all: false, run: true, speed: 1, night: false, wipe: .5, note: '' };
  function innerWidthReal() { return LabGuard.real.w; }

  root.innerHTML = `
    <header><h1>第一章のビジュアル強化 <small>作画研究室 Phase 4.2</small></h1><p>本編の統合前と統合後を、同じ場面・同じ時刻で見比べます。遊びの記録には触れません。</p></header>
    <nav id="who" aria-label="見る物"></nav>
    <section id="show"><figure data-m="old"><canvas></canvas><figcaption>統合前</figcaption></figure><figure data-m="new"><canvas></canvas><figcaption>統合後</figcaption></figure></section>
    <p id="say" role="status"></p>
    <section id="state" aria-label="魔法による変化"></section>
    <section id="ctl">
      <div role="group" aria-label="並べ方"><button data-mode="pair">並べる</button><button data-mode="wipe">重ねて境目を動かす</button><button data-mode="old">統合前だけ</button><button data-mode="new">統合後だけ</button></div>
      <div role="group" aria-label="範囲"><button data-near="1">近くで</button><button data-near="0">場面全体</button></div>
      <div role="group" aria-label="動き"><button data-run>止める</button><button data-slow>ゆっくり</button><button data-calm>動きをおさえる</button></div>
      <div role="group" aria-label="場面"><button data-all>人物・生き物も出す</button><button data-night>夜にする</button></div>
    </section>
    <footer>絵の中を押すと、本編と同じ選び方で「そこを押すと何が選ばれるか」と着弾点（＋印）が出ます。状態のボタンは、着弾の演出つきで魔法をかけます。</footer>`;
  const figs = [...root.querySelectorAll('figure')], cvs = { old: figs[0].firstElementChild, new: figs[1].firstElementChild };
  $('#who').innerHTML = LIST.map((s, i) => `<button data-i="${i}">${s.name}</button>`).join('');

  const area = () => now.near ? [now.s.at[0], now.s.at[1], now.s.at[2], now.s.at[2] * .75] : [800, 475, 1600, 850];
  const size = () => { const [, , w, h] = area(); for (const m in cvs) { const c = cvs[m], wide = Math.min(1600, Math.round((c.clientWidth || 600) * Math.min(2, LabGuard.real.dpr))); c.style.aspectRatio = w + '/' + h; const H2 = Math.round(wide * h / w); if (c.width !== wide || c.height !== H2) { c.width = wide; c.height = H2; } } };
  let ticket = 0; const mark = { x: 0, y: 0, left: 0 };
  function build(settle = true) { const s = now.s, st = s.st[now.st]; scene(s.room, { step: st?.[2] || undefined, drop: now.near && !now.all ? s.drop || [] : [], time: now.night ? 'night' : undefined }); if (now.night) { G.time = 'night'; } mark.left = 0; if (settle && st[1]) { apply(s.id, st[1]); for (let i = 0; i < 12; i++) Lab.draw(.2); H.fx.clear(); } }
  // 状態のボタン。はじめの姿に戻してから、言葉を1つずつ、着弾の演出つきでかける
  async function play(i) { const id = ++ticket, st = now.s.st[i]; now.st = i; paintButtons(); build(false); say(st[1] ? '魔法をかけています' : ''); const ws = st[1].split(' ').filter(Boolean); for (const w of ws) { if (id !== ticket) return; const done = cast(now.s.id, w); await Promise.race([done, new Promise(r => setTimeout(r, 1500))]).catch(() => {}); await new Promise(r => setTimeout(r, ws.length > 1 ? 420 : 0)); } if (id === ticket) say(''); }
  const say = t => { $('#say').textContent = t; };
  function paintButtons() {
    root.querySelectorAll('#who button').forEach((b, i) => b.setAttribute('aria-pressed', LIST[i] === now.s)); $('#state').innerHTML = now.s.st.map((s, i) => `<button data-st="${i}" aria-pressed="${i === now.st}">${s[0]}</button>`).join('');
    root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === now.mode)); root.querySelectorAll('[data-near]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.near === '1') === now.near));
    const on = (q, v) => $(q).setAttribute('aria-pressed', !!v); on('[data-run]', !now.run); on('[data-slow]', now.speed < 1); on('[data-calm]', H.opts.calm); on('[data-all]', now.all); on('[data-night]', now.night); $('[data-all]').disabled = !now.near;
    $('#show').dataset.mode = now.mode; figs[1].querySelector('figcaption').textContent = now.mode === 'wipe' ? '左が統合前、右が統合後（境目を動かせます）' : '統合後'; size();
  }
  root.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.i) { now.s = LIST[d.i]; now.st = 0; ticket++; say(''); build(); } else if (d.st) return void play(+d.st); else if (d.mode) now.mode = d.mode; else if (d.near) { now.near = d.near === '1'; ticket++; build(); }
    else if ('run' in d) now.run = !now.run; else if ('slow' in d) now.speed = now.speed < 1 ? 1 : .25; else if ('calm' in d) H.opts.calm = H.opts.calm ? 0 : 1; else if ('all' in d) { now.all = !now.all; build(); } else if ('night' in d) { now.night = !now.night; build(); }
    paintButtons();
  });
  // 絵の中を押す。重ねる表示では、境目を動かす
  const where = (c, ev) => { const r = c.getBoundingClientRect(), [cx, cy, w, h] = area(); return { u: (ev.clientX - r.left) / r.width, x: cx - w / 2 + (ev.clientX - r.left) / r.width * w, y: cy - h / 2 + (ev.clientY - r.top) / r.height * h }; };
  for (const m in cvs) {
    const c = cvs[m]; let drag = false, from = 0;
    c.addEventListener('pointerdown', ev => { const p = where(c, ev); from = ev.clientX; if (now.mode === 'wipe') { drag = true; c.setPointerCapture(ev.pointerId); if (Math.abs(p.u - now.wipe) > .06) drag = 'far'; } });
    c.addEventListener('pointermove', ev => { if (!drag) return; if (drag === 'far' && Math.abs(ev.clientX - from) < 6) return; now.wipe = Math.min(1, Math.max(0, where(c, ev).u)); });
    c.addEventListener('pointerup', ev => { drag = false; if (Math.abs(ev.clientX - from) > 5) return; const p = where(c, ev), side = now.mode === 'wipe' ? (p.u < now.wipe ? 'old' : 'new') : m; Swap42.set(side); G.draw(0); const e = G.pick(p.x, p.y, ev.pointerType === 'mouse' ? 6 : 14), q = e && H.objects.impact(e); say(`${side === 'old' ? '統合前' : '統合後'}で選ばれる物：${e ? e.name || e.d.n || e.d.name || e.id : 'なし'}`); if (q) Object.assign(mark, { x: q.cx, y: q.cy, left: 2.2 }); });
    c.addEventListener('pointercancel', () => { drag = false; });
  }
  addEventListener('resize', size);

  function copy(c, from, to) { const g = c.getContext('2d'), [cx, cy, w, h] = area(), [x, y, a, b] = rect(cx - w / 2, cy - h / 2, w, h); g.imageSmoothingQuality = 'high'; g.save(); g.beginPath(); g.rect(from * c.width, 0, (to - from) * c.width, c.height); g.clip(); g.fillStyle = '#0c1024'; g.fillRect(0, 0, c.width, c.height); g.drawImage(view, x, y, a, b, 0, 0, c.width, c.height); g.restore(); }
  function over(c) { const g = c.getContext('2d'), k = c.width / 600; if (mark.left > 0) { const [cx, cy, w, h] = area(), x = (mark.x - cx + w / 2) / w * c.width, y = (mark.y - cy + h / 2) / h * c.height; g.save(); g.globalAlpha = Math.min(1, mark.left); for (const [col, lw] of [['#2a1c4a', 6], ['#ffe27a', 2.6]]) { g.strokeStyle = col; g.lineWidth = lw * k; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, 13 * k, 0, 7); g.moveTo(x - 20 * k, y); g.lineTo(x + 20 * k, y); g.moveTo(x, y - 20 * k); g.lineTo(x, y + 20 * k); g.stroke(); } g.restore(); } }
  let last = 0; const sides = { pair: ['old', 'new'], wipe: ['old', 'new'], old: ['old'], new: ['new'] };
  function tick(t) {
    requestAnimationFrame(tick); const raw = Math.min(.05, (t - last) / 1000); last = t; if (window.LabTool || document.hidden) return; const dt = now.run ? raw * now.speed : 0; mark.left -= raw; G.t += dt; let first = true;
    for (const m of sides[now.mode]) { Swap42.set(m); G.draw(first ? dt : 0); first = false; if (now.mode === 'wipe') copy(cvs.new, m === 'old' ? 0 : now.wipe, m === 'old' ? now.wipe : 1); else copy(cvs[m], 0, 1); }
    if (now.mode === 'wipe') { const c = cvs.new, g = c.getContext('2d'), x = now.wipe * c.width, k = c.width / 600; g.fillStyle = '#fff6da'; g.fillRect(x - 1.2 * k, 0, 2.4 * k, c.height); g.beginPath(); g.arc(x, c.height * .5, 13 * k, 0, 7); g.fill(); g.fillStyle = '#3a2c58'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * 9 * k, c.height * .5); g.lineTo(x + d * 3.4 * k, c.height * .5 - 5 * k); g.lineTo(x + d * 3.4 * k, c.height * .5 + 5 * k); g.fill(); } over(c); } else for (const m of sides[now.mode]) over(cvs[m]);
  }
  const want = new URLSearchParams(location.search).get('see'), pick = LIST.find(s => s.id === want); if (pick) now.s = pick;
  build(); paintButtons(); requestAnimationFrame(tick); window.LabView = { now, play, LIST };
})();
