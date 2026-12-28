/* 操作盤（Phase 3.0-G）。画面の状態は s にまとめ、URL の検索文字列と行き来させる。保存領域は使わない。 */
((A, H) => {
  'use strict';
  const $ = id => document.getElementById(id), canvas = $('picture'), ctx = canvas.getContext('2d'), V = A.view, W = A.stage, { round, min, max, hypot } = Math, clamp = A.clamp, s = V.base();
  const TABS = { all: '一覧', place: '置き場所', state: '状態', scale: '縮尺', small: '小さい表示', reach: '選択' }, KIND = Object.fromEntries(A.UNIT1.map(k => [k, W.NAMES[k]]));
  const TITLES = { all: '屋根の凧と、古いランプと、おばけカボチャ', place: '', state: '', scale: '人と並べた大きさ', small: '小さく見えるとき', reach: '見えている物を、選べるように' }, SUBS = { all: '見比べ方', place: '場所と時刻', state: '素材', scale: '人物の大きさ', small: '表示の条件', reach: '状態' };
  const NOTES = { all: '本編の今の絵と見比べられます。凧の後ろの軒は、姿勢を見るための見本で、素材には含みません。素材を押すと、全部の状態を見られます。', place: '背景も、置いてある場所も、本編と同じです。倍率は今回の推奨値、「本編の今」は今の倍率です。背景の絵は変えていません。', state: '本編の法則に言葉を渡して作った結果です。その物に起きない変化は並びません。', scale: '点線はフィンの体の高さ、丸は手や体がふれる所です。立ち姿に並べた仮の確認で、実際の動作ではまだ確かめていません。', small: '左が本編の今の絵、右が3.0-Gです。同じ大きさにそろえて並べています。', reach: '桃色は輪郭、水色はすき間、青緑は硝子ごし、紫は魔法の命中点です。最終的な選び方は、共通基盤の担当が決めます。' };
  const ICON = { play: 'M6 4v16l13-8Z', pause: 'M7 5h3v14H7ZM14 5h3v14h-3Z', hide: 'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6', show: 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6', png: 'M4 15v6h16v-6M12 3v12m-5-5 5 5 5-5', plus: 'M4 12h16M12 4v16', minus: 'M4 12h16', link: 'M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1.5 1.5M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l1.5-1.5' }, icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  for (const k in ICON) if ($(k)) { $(k).innerHTML = icon(k) + ({ png: 'PNG', link: 'URL' }[k] || ''); $(k).ariaLabel = $(k).title; }

  // ---- URL ----
  const VER = { f: '3.0-G', now: '本編の今', both: '並べる' }, STN = { normal: '通常', ice: '凍結', hurt: 'ひび', light: '発光', burnt: '焦げ', up: '浮遊' }, PICK = { tab: TABS, ver: VER, kind: KIND, spot: V.SPOTS, time: V.TIMES, bg: V.BGS, pct: V.PCT, st: STN }, NUM = { lod: [0, 2], z: [.42, 6], dx: [-3, 3], dy: [-3, 3], t: [0, 600] }, BOOL = ['after', 'ring', 'names', 'grey', 'still'];
  function query() { const d = V.base({ tab: s.tab }), q = new URLSearchParams(); d.tab = 'all'; for (const k in PICK) if (String(s[k]) !== String(d[k])) q.set(k, s[k]); for (const k in NUM) if (k !== 't' && +s[k] !== +d[k]) q.set(k, +(+s[k]).toFixed(3)); BOOL.forEach(k => { if (s[k] !== d[k]) q.set(k, s[k] ? 1 : 0); }); if (s.still && s.t) q.set('t', s.t.toFixed(2)); return q.toString(); }
  function read(str) { const q = new URLSearchParams(str); for (const k in PICK) { const v = q.get(k); if (v && Object.hasOwn(PICK[k], v)) s[k] = typeof s[k] === 'number' ? +v : v; } for (const k in NUM) { const v = parseFloat(q.get(k)); if (Number.isFinite(v)) s[k] = clamp(k === 'lod' ? round(v) : v, ...NUM[k]); } BOOL.forEach(k => { if (q.has(k)) s[k] = q.get(k) === '1'; }); }
  let urlTimer; const remember = () => { clearTimeout(urlTimer); urlTimer = setTimeout(() => { const q = query(); try { history.replaceState(null, '', q ? '?' + q : location.pathname); } catch { /* file:// では書き換えられないことがある */ } }, 250); };

  // ---- 部品 ----
  const all = (o, f) => Object.entries(o).map(([k, v]) => f(k, v)).join(''), btn = (k, v, label, on) => `<button data-key="${k}" data-value="${v}" aria-pressed="${!!on}">${label}</button>`, many = (k, o = PICK[k]) => all(o, (x, n) => btn(k, x, n, x === String(s[k]))), box = (n, h) => `<div class="box"><div class="label">${n}</div>${h}</div>`, grid = (k, n, c = 3, o = PICK[k]) => box(n, `<div class="choices" style="--n:${c}">${many(k, o)}</div>`), ticks = (...a) => `<div class="switch">${a.join('')}</div>`, tick = (k, n) => btn(k, '!', n, s[k]);
  const AFTER = { kite: '空へ上がったあと', pumpkin: '花が咲いたあと', lamp: '灯りが戻ったあと' };
  function controls() {
    const m = s.tab, scenic = V.scenic(s); let h = ''; $('tabs').innerHTML = many('tab'); $('plate').textContent = 'Plate ' + String(Object.keys(TABS).indexOf(m) + 1).padStart(2, '0'); $('title').textContent = m === 'state' ? KIND[s.kind] : m === 'place' ? V.SPOTS[s.spot] : TITLES[m]; $('subtitle').textContent = SUBS[m]; $('note').textContent = NOTES[m]; $('mat').className = scenic || s.bg === 'night' ? 'dark' : ''; document.querySelector('section').classList.toggle('scene', scenic);
    if (m === 'state') h += grid('kind', '素材', 1); if (m === 'place') h += grid('spot', '場所', 1) + (s.spot === 'lamp' ? '' : grid('time', '時刻', 3)) + ticks(tick('after', AFTER[s.spot])); if (m === 'scale') h += grid('pct', '人物の大きさ', 3); if (['small', 'reach'].includes(m)) h += grid('st', '状態', 3); if (m === 'small') h += ticks(tick('ring', '選択中の線'));
    if (['all', 'state', 'small'].includes(m)) h += grid('bg', '背景', 3); h += grid('lod', '描画品質', 3, { 2: 'High', 1: 'Standard', 0: 'Light' }) + ticks(tick('names', '名前'), tick('grey', '色なしで見る'));
    $('views').innerHTML = ['all', 'place', 'state'].includes(m) ? many('ver') : m === 'scale' ? many('ver', { f: VER.f, now: VER.now }) : ''; $('controls').innerHTML = h; sync();
  }
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, last = 0, raf = 0, dirty = true, projection, drag, timer; s.still = !playing;
  function sync() { $('play').innerHTML = icon(playing ? 'pause' : 'play'); $('play').ariaLabel = playing ? '一時停止' : '再生'; $('fit').textContent = round(s.z * 100) + '%'; }
  function message(str) { clearTimeout(timer); $('message').textContent = str; $('message').hidden = false; timer = setTimeout(() => { $('message').hidden = true; }, 2300); }
  function paint() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const r = min(2.25, 3840 / w, 2600 / h, max(devicePixelRatio, s.tab === 'small' ? 1 : s.lod === 2 ? 1.6 : 1.2)), W1 = round(w * r), H1 = round(h * r); if (canvas.width !== W1 || canvas.height !== H1) { canvas.width = W1; canvas.height = H1; } ctx.setTransform(W1 / w, 0, 0, H1 / h, 0, 0); projection = V.art(ctx, w, h, s, W1 / w); dirty = false; }
  const alive = () => ['all', 'state', 'place'].includes(s.tab); // 小さい表示・縮尺・選択は、条件が変わったときだけ描く
  function refresh() { dirty = true; if (!raf) raf = requestAnimationFrame(step); }
  function step(now) { raf = 0; const run = playing && !document.hidden && alive(), dt = run && last ? min((now - last) / 1000, .1) : 0; last = run ? now : 0; if (dt) { s.still = false; s.t += dt; } if (dirty || run) paint(); if (run) raf = requestAnimationFrame(step); }
  const updated = () => { last = 0; controls(); refresh(); remember(); }, fit = () => { s.z = 1; s.dx = s.dy = 0; };
  function change(k, v) {
    if (k === 'tab') { const { kind, lod, ver, names, grey } = s; Object.assign(s, V.base({ kind, lod, ver, names, grey, tab: v }), { still: !playing }); if (v !== 'place') W.clearBoards(); } else { s[k] = typeof s[k] === 'boolean' ? (v === '!' ? !s[k] : v === 'true') : typeof s[k] === 'number' ? +v : v; if (k === 'spot') s.after = false; if (['kind', 'spot'].includes(k)) fit(); }
    updated();
  }
  function zoom(f, x = 0, y = 0) { const z = clamp(s.z * f, .42, 6); s.dx = x + (s.dx - x) * z / s.z; s.dy = y + (s.dy - y) * z / s.z; s.z = z; sync(); refresh(); remember(); }
  const point = e => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return { x, y, u: (x - projection.ox) / projection.k, v: (y - projection.oy) / projection.k }; };
  const hud = b => { document.body.classList.toggle('clean', b); $('show').hidden = !b; refresh(); };
  canvas.onpointerdown = e => { if (!projection) return; const p = point(e); drag = { ...p, hit: projection.hit.find(r => p.u >= r.x && p.u < r.x + r.w && p.v >= r.y && p.v < r.y + r.h), dx: s.dx, dy: s.dy }; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if (!drag) return; const p = point(e), x = p.x - drag.x, y = p.y - drag.y; if (hypot(x, y) < 5 && !drag.moved) return; drag.moved = true; s.dx = drag.dx + x / canvas.clientWidth; s.dy = drag.dy + y / canvas.clientHeight; refresh(); };
  canvas.onpointerup = () => { if (!drag) return; const { moved, hit } = drag; drag = null; if (moved) remember(); else if (hit) { change('tab', 'state'); change('kind', hit.kind); } }; canvas.onpointercancel = () => { drag = null; };
  canvas.onwheel = e => { if (e.ctrlKey) return; e.preventDefault(); const p = point(e); zoom(Math.exp(-e.deltaY * .0012), p.x / canvas.clientWidth - .5, p.y / canvas.clientHeight - .5); };
  document.addEventListener('click', e => { const b = e.target.closest('button[data-key]'); if (b) change(b.dataset.key, b.dataset.value); });
  $('play').onclick = () => { playing = !playing; last = 0; s.still = !playing; sync(); refresh(); remember(); }; $('fit').onclick = () => { fit(); sync(); refresh(); remember(); }; $('plus').onclick = () => zoom(1.25); $('minus').onclick = () => zoom(.8); $('hide').onclick = () => hud(true); $('show').onclick = () => hud(false);
  $('png').onclick = () => { paint(); canvas.toBlob(b => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = `beyond9-unit1-${s.tab}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); message(`PNG 保存　${canvas.width} × ${canvas.height}`); }); };
  $('link').onclick = () => { const q = query(), no = () => message('コピーできませんでした。アドレス欄の URL をお使いください'); navigator.clipboard ? navigator.clipboard.writeText(location.origin + location.pathname + (q ? '?' + q : '')).then(() => message('この表示の URL をコピーしました'), no) : no(); };
  $('reset').onclick = () => { const { tab } = s; for (const k in s) delete s[k]; Object.assign(s, V.base({ tab }), { still: !playing }); A.bank.clear(); updated(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hud(false); if (e.ctrlKey || e.altKey || e.metaKey) return; if (e.key.toLowerCase() === 'h') hud(!document.body.classList.contains('clean')); if (e.key === '0') $('fit').click(); if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); $('play').click(); } });
  new ResizeObserver(refresh).observe(canvas); document.addEventListener('visibilitychange', () => { last = 0; refresh(); });
  // 検査と撮影のための入口。同じ条件なら、いつでも同じ静止画になる
  window.lab = { s, change, paint, query, TABS, render(o = {}) { playing = false; for (const k in s) delete s[k]; Object.assign(s, V.base({ tab: o.tab || 'all' }), o, { still: true }); controls(); paint(); }, get projection() { return projection; } };
  read(location.search); if (new URLSearchParams(location.search).has('still')) playing = !s.still; else s.still = !playing; updated(); void H;
})(ObjectArt, HV);
