/* 操作盤。画面の状態は s にまとめ、URL の検索文字列と行き来させる。保存領域は使わない。 */
((A, H) => {
  'use strict';
  const $ = id => document.getElementById(id), canvas = $('picture'), ctx = canvas.getContext('2d'), V = A.view, W = A.stage, B = A.bench, { round, min, max, hypot, floor, ceil } = Math, clamp = A.clamp, KIND = W.NAMES;
  const s = V.base(), TABS = { all: '一覧', rock: '岩', ice: '凍結', state: '状態', mix: '重なり', scale: '縮尺', light: '明るさ', lamp: '街灯', small: '小さい表示', reach: '選択', role: '分類', bench: '計測' };
  const TITLES = { all: 'かかった魔法が、ひと目でわかる', rock: '自然の割れ目と、魔法のひび', ice: '材質が残ったまま、凍る', state: '', mix: '状態が重なったとき', scale: '人が使える大きさ', light: '昼、夕方、夜', lamp: '街灯と看板', small: '小さく見えるとき', reach: '見えている物を、選べるように', role: '描き込む量を、役割で決める', bench: '描画の計測' };
  const SUBS = { all: '並べ方', rock: '見比べ方', ice: '材質', state: '素材', mix: '重なり', scale: '人物と物', light: '場面と灯り', lamp: '配置', small: '表示の条件', reach: '素材と場面', role: '分類の基準', bench: '計測条件' };
  const NOTES = {
    all: '横に状態、縦に材質の違う6種を並べました。「色なし」にしても、形だけで状態が読み取れるかを確かめられます。素材を押すと、全部の状態を見られます。',
    rock: '割れ目は3段階に分けました。魔法で割れた岩は、塊がずれて輪郭に段ができ、明るい断面と破片が出ます。光や記号は使っていません。',
    ice: 'どの材質にも、寒色の線・上を向いた縁の霜・氷の結晶・斜めの反射・足もとの薄い氷を同じ手つきで付けています。もとの色と模様は材質ごとの割合で残します。',
    state: '本編の法則に言葉を渡して作った結果です。その物に起きない変化は並びません。',
    mix: '重なった状態も、本編の法則で実際に起きる順番で作っています。「解ける途中」は、保存した2枚の絵を重ねる割合だけを変えています。',
    scale: '点線はフィンのひざ・手・腰・肩の高さです。丸は体がふれる所。「仮の位置」は立ち姿と目盛りでの確認、「実際の動作」は制作済みの動作の手に持たせた確認です。',
    light: '背景は本編の絵です。本編の町に夜はなく、ここだけの比較です。直す前は、左下の樽と右下の草が照明のあとに描かれ、夜でも昼の明るさで残ります。',
    lamp: '赤い枠は、街灯の頭が看板に重なっている所です。並び順と大きさは変えていません。本編での最終的な配置は、背景の担当が決めます。',
    small: '左が直す前、右が3.0-Fです。小さいときは、輪郭を画面の1画素ぶん太くし、細かい筋を省いて、面の明暗を強めます。',
    reach: '左は素材が渡す形です。水色はすき間、紫は魔法の命中点。右の点の色は、そこを押したときに選ばれる物です。最終的な選び方は、共通基盤の担当が決めます。',
    role: '同じ岩でも、魔法をかける岩はB、遠くに置く岩はC、道ばたの小石はDです。場所によって分類が変わります。',
    bench: '計測中はこのタブを前面にしてください。数値はこのブラウザーでの描画命令の時間とフレーム間隔で、ほかの環境の性能を示すものではありません。'
  };
  const ICON = { play: 'M6 4v16l13-8Z', pause: 'M7 5h3v14H7ZM14 5h3v14h-3Z', hide: 'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6', show: 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6', png: 'M4 15v6h16v-6M12 3v12m-5-5 5 5 5-5', plus: 'M4 12h16M12 4v16', minus: 'M4 12h16', link: 'M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1.5 1.5M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l1.5-1.5' };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  for (const k in ICON) if ($(k)) { $(k).innerHTML = icon(k) + ({ png: 'PNG', link: 'URL' }[k] || ''); $(k).ariaLabel = $(k).title; }

  // ---- URL ----
  const VER = { f: '3.0-F', prev: '直す前', both: '並べる' }, LIT = { none: '灯りなし', lamp: '灯りをつける', magic: '魔法で光らせる' };
  const PICK = { tab: TABS, ver: VER, kind: Object.fromEntries(V.KINDS.map(k => [k, KIND[k]])), rock: { step: '3つの段階', pair: '岩の新旧', stone: '石の新旧' }, mat: V.MATS, mix: { list: '重なり', thaw: '解ける途中' }, group: Object.fromEntries(Object.entries(V.GROUPS).map(([k, v]) => [k, v[0]])), pct: V.PCT, by: { pose: '仮の位置', motion: '実際の動作' }, place: V.PLACES, time: V.TIMES, lit: LIT, front: { after: '今の順（照明のあと）', lit: '提案（照明の前）' }, plan: W.LAMP_PLANS, bg: V.BGS, small: { auto: '自動', on: '入', off: '切' }, trial: V.TRIALS, how: W.HOWS, task: B.TASKS, res: Object.fromEntries(B.SIZES.map(k => [k, k])) };
  const NUM = { lod: [0, 2], first: [1, 9000], n: [1, 100], z: [.42, 6], dx: [-3, 3], dy: [-3, 3], t: [0, 600] }, BOOL = ['guide', 'cover', 'ring', 'crowd', 'names', 'grey', 'cache', 'still'], WHOLE = ['lod', 'first', 'n'];
  function query() { const d = V.base({ tab: s.tab }), q = new URLSearchParams(); d.tab = 'all'; for (const k in PICK) if (String(s[k]) !== String(d[k])) q.set(k, s[k]); if (s.st !== 'normal') q.set('st', s.st); for (const k in NUM) if (k !== 't' && +s[k] !== +d[k]) q.set(k, +(+s[k]).toFixed(3)); BOOL.forEach(k => { if (s[k] !== d[k]) q.set(k, s[k] ? 1 : 0); }); const no = Object.keys(s.no).filter(k => s.no[k] !== d.no[k]).map(k => k + '.' + s.no[k]).join(); if (no) q.set('no', no); if (s.still && s.t) q.set('t', s.t.toFixed(2)); return q.toString(); }
  function read(str) {
    const q = new URLSearchParams(str); if (Object.hasOwn(TABS, q.get('tab') || '')) Object.assign(s, V.base({ tab: q.get('tab') }), { still: s.still }); for (const k in PICK) { const v = q.get(k); if (v && Object.hasOwn(PICK[k], v)) s[k] = typeof s[k] === 'number' ? +v : v; } for (const k in NUM) { const v = parseFloat(q.get(k)); if (Number.isFinite(v)) s[k] = clamp(WHOLE.includes(k) ? floor(v) : v, ...NUM[k]); } BOOL.forEach(k => { if (q.has(k)) s[k] = q.get(k) === '1'; });
    if (Object.hasOwn(W.STATES[s.kind], q.get('st') || '') || ['ice', 'hurt', 'light', 'wet'].includes(q.get('st'))) s.st = q.get('st'); (q.get('no') || '').split(',').filter(Boolean).map(v => v.split('.')).forEach(([k, v]) => { if (Object.hasOwn(s.no, k) && +v > 0) s.no[k] = clamp(floor(+v), 1, 9999); });
  }
  let urlTimer; const remember = () => { clearTimeout(urlTimer); urlTimer = setTimeout(() => { const q = query(); try { history.replaceState(null, '', q ? '?' + q : location.pathname); } catch { /* file:// では書き換えられないことがある */ } }, 250); };

  // ---- 部品 ----
  const all = (o, f) => Object.entries(o).map(([k, v]) => f(k, v)).join(''), btn = (k, v, label, on, attr = '') => `<button data-key="${k}" data-value="${v}" ${on == null ? '' : `aria-pressed="${!!on}"`} ${attr}>${label}</button>`;
  const many = (k, o = PICK[k], val = s[k]) => all(o, (x, n) => btn(k, x, n, x === String(val))), box = (n, h) => `<div class="box"><div class="label">${n}</div>${h}</div>`, grid = (k, n, c = 3, o = PICK[k]) => box(n, `<div class="choices" style="--n:${c}">${many(k, o)}</div>`), chips = (n, h) => box(n, `<div class="tags">${h}</div>`);
  const choose = (k, n, o = PICK[k]) => `<label>${n}<select data-key="${k}" id="f-${k}">${all(o, (x, v) => `<option value="${x}" ${x === String(s[k]) ? 'selected' : ''}>${v}</option>`)}</select></label>`, line = (...a) => `<div class="line">${a.join('')}</div>`, ticks = (...a) => `<div class="switch">${a.join('')}</div>`, tick = (k, n) => btn(k, '!', n, s[k]);
  const number = (k, n) => `<div class="page">${btn('step', -1, '‹', null, 'aria-label="前の番号"')}<label>${n}<input type="number" min="1" max="9999" data-key="num" data-kind="${k}" value="${k === 'first' ? s.first : s.no[s.kind]}"></label>${btn('step', 1, '›', null, 'aria-label="次の番号"')}${btn('dice', 1, '別の番号')}</div>`, STN = { normal: '通常', ice: '凍結', hurt: 'ひび', light: '発光', wet: '水ぬれ' };
  function controls() {
    const m = s.tab; let h = '', top = ''; $('tabs').innerHTML = many('tab'); $('plate').textContent = 'Plate ' + String(Object.keys(TABS).indexOf(m) + 1).padStart(2, '0'); $('title').textContent = m === 'state' ? KIND[s.kind] : TITLES[m]; $('subtitle').textContent = SUBS[m]; $('note').textContent = NOTES[m]; $('stats').hidden = m !== 'bench'; $('mat').className = V.full(s) || m === 'bench' || s.bg === 'night' ? 'dark' : ''; document.querySelector('section').classList.toggle('scene', V.full(s)); const bg = choose('bg', '背景');
    if (['all', 'ice', 'state', 'mix', 'light', 'lamp'].includes(m)) top = many('ver'); if (m === 'scale') top = many('ver', { f: VER.f, prev: VER.prev }); if (m === 'rock') top = many('rock');
    if (m === 'all') h += line(bg); if (m === 'rock') h += number('first', '最初の番号') + line(bg); if (m === 'ice') h += chips('材質', many('mat')) + line(bg) + (s.ver === 'both' ? '<p class="hint">左が直す前の凍結、右が3.0-Fの凍結です。</p>' : '<p class="hint">左が通常、右が凍結です。</p>');
    if (m === 'state') h += line(choose('kind', '素材')) + number(s.kind, '生成番号') + line(bg); if (m === 'mix') h += grid('mix', '見るもの', 2) + line(bg);
    if (m === 'scale') h += grid('pct', '人物の大きさ', 3) + grid('group', '物の種類', 2) + (['hand'].includes(s.group) ? grid('by', '確かめ方', 2) : '') + ticks(tick('guide', '体の高さとふれる所'));
    if (m === 'light') h += grid('place', '場所', 2) + grid('time', '時刻', 3) + grid('lit', '灯り', 1) + (s.ver === 'prev' ? '' : grid('front', '前景を描く順', 1)); if (m === 'lamp') h += grid('plan', '置き方', 1) + grid('time', '時刻', 3) + ticks(tick('cover', '隠す範囲を表示')) + ticks(btn('lit', s.lit === 'lamp' ? 'none' : 'lamp', '灯りをつける', s.lit === 'lamp'));
    if (m === 'small') h += line(bg) + chips('状態', all(STN, (k, n) => btn('st', k, n, s.st === k))) + grid('small', '小さい表示の補正', 3) + ticks(tick('ring', '選択中'), tick('crowd', '密集'));
    if (m === 'reach') { top = many('how'); h += line(choose('kind', '左に置く素材')) + chips('状態', all(W.STATES[s.kind], (x, v) => btn('st', x, v[0], s.st === x))) + grid('trial', '右の場面', 2); }
    if (m === 'bench') h += line(choose('task', '描く物')) + line(choose('n', '数（並べるとき）', { 1: '1点', 12: '12点', 24: '24点', 60: '60点' }), choose('res', '解像度')) + line(choose('ver', '絵', { f: VER.f, prev: VER.prev })) + ticks(tick('cache', '画像を保存して使い回す')) + ticks(btn('measure', 1, busy ? '計測中…' : 'この条件で計測', null, `class="primary" ${busy ? 'disabled' : ''}`), btn('copy', 1, '結果をコピー'));
    h += grid('lod', '描画品質', 3, V.LODS && { 2: 'High', 1: 'Standard', 0: 'Light' }) + (m === 'bench' ? '' : ticks(tick('names', '名前'), tick('grey', '色なしで見る'))) + (m === 'reach' ? '<p class="keys"><i style="--c:#d6308a"></i>輪郭<i style="--c:#1b7ed0"></i>すき間<i style="--c:#1b9e90"></i>硝子ごし<i style="--c:#7a3fc0"></i>命中点<i style="--c:#c2541f"></i>ふれる所<i style="--c:#d6304a"></i>接地点</p>' : '');
    $('views').innerHTML = top; $('controls').innerHTML = h; sync();
  }
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, last = 0, raf = 0, dirty = true, projection, drag, timer, busy = false, report = ''; s.still = !playing;
  function sync() { $('play').innerHTML = icon(playing ? 'pause' : 'play'); $('play').ariaLabel = playing ? '一時停止' : '再生'; $('fit').textContent = round(s.z * 100) + '%'; ['play', 'fit', 'plus', 'minus'].forEach(k => { $(k).disabled = s.tab === 'bench'; }); }
  function message(str) { clearTimeout(timer); $('message').textContent = str; $('message').hidden = false; timer = setTimeout(() => { $('message').hidden = true; }, 2300); }
  function paint() {
    if (busy) return; const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (s.tab === 'bench') { const [W0, H0] = s.res.split('×').map(Number); if (canvas.width !== W0 || canvas.height !== H0) { canvas.width = W0; canvas.height = H0; } W.look.ratio = 1; W.look.small = 'auto'; B.paint(ctx, s, s.t); dirty = false; return; }
    const r = min(2.25, 3840 / w, 2600 / h, max(devicePixelRatio, s.tab === 'small' ? 1 : s.lod === 2 ? 1.6 : 1.2)), W1 = round(w * r), H1 = round(h * r); if (canvas.width !== W1 || canvas.height !== H1) { canvas.width = W1; canvas.height = H1; } ctx.setTransform(W1 / w, 0, 0, H1 / h, 0, 0); projection = V.art(ctx, w, h, s, W1 / w); dirty = false;
  }
  // 動く絵は、状態・明るさ・一覧だけ。ほかは条件が変わったときに1回だけ描く
  const alive = () => ['state', 'light'].includes(s.tab);
  function refresh() { dirty = true; if (!raf) raf = requestAnimationFrame(step); }
  function step(now) { raf = 0; const run = playing && !document.hidden && alive(), dt = run && last ? min((now - last) / 1000, .1) : 0; last = run ? now : 0; if (dt) { s.still = false; s.t += dt; } if (dirty || run) paint(); if (run) raf = requestAnimationFrame(step); }
  const updated = () => { last = 0; controls(); refresh(); remember(); }, fit = () => { s.z = 1; s.dx = s.dy = 0; };
  async function measure() { if (busy) return; busy = true; controls(); $('stats').textContent = '計測中…'; try { const r = await B.measure(canvas, s, 180); report = B.report(r); $('stats').textContent = report; } finally { busy = false; controls(); } }
  const KEEP = ['kind', 'no', 'lod', 'ver', 'names', 'grey'];
  function change(k, v) {
    if (busy) return;
    if (k === 'tab') { const keep = Object.fromEntries(KEEP.map(q => [q, s[q]])); if (['scale', 'bench'].includes(v) && keep.ver === 'both') keep.ver = 'f'; Object.assign(s, V.base({ ...keep, tab: v }), { still: !playing }); $('stats').textContent = v === 'bench' ? '「この条件で計測」を押すと測ります。' : ''; if (!['light', 'lamp', 'bench'].includes(v)) W.clearBoards(); }
    else if (k === 'step' || k === 'dice') { const d = k === 'dice' ? 0 : +v; if (s.tab === 'rock') s.first = d ? max(1, s.first + d * 5) : 1 + floor(Math.random() * 900); else s.no[s.kind] = d ? max(1, s.no[s.kind] + d) : 1 + floor(Math.random() * 900); }
    else if (k === 'measure') return void measure(); else if (k === 'copy') { if (!report) return message('先に計測してください'); return copy(report, '計測結果をコピーしました'); }
    else { const b = typeof s[k] === 'boolean', n = typeof s[k] === 'number'; s[k] = b ? (v === '!' ? !s[k] : v === 'true') : n ? +v : v; if (k === 'kind' && s.tab !== 'small' && !W.STATES[v][s.st]) s.st = 'normal'; if (k === 'group') s.by = 'pose'; if (['kind', 'place', 'trial', 'group'].includes(k)) fit(); }
    updated();
  }
  function zoom(f, x = 0, y = 0) { if (s.tab === 'bench') return; const z = clamp(s.z * f, .42, 6); s.dx = x + (s.dx - x) * z / s.z; s.dy = y + (s.dy - y) * z / s.z; s.z = z; sync(); refresh(); remember(); }
  const point = e => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return { x, y, u: (x - projection.ox) / projection.k, v: (y - projection.oy) / projection.k }; };
  const copy = (str, ok) => { const no = () => message('コピーできませんでした。アドレス欄の URL をお使いください'); navigator.clipboard ? navigator.clipboard.writeText(str).then(() => message(ok), no) : no(); };
  const hud = b => { document.body.classList.toggle('clean', b); $('show').hidden = !b; refresh(); }, save = (cv, name) => cv.toBlob(b => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); message(`PNG 保存　${cv.width} × ${cv.height}`); });

  canvas.onpointerdown = e => { if (s.tab === 'bench' || !projection) return; const p = point(e), hit = projection.hit.slice().reverse().find(r => p.u >= r.x && p.u < r.x + r.w && p.v >= r.y && p.v < r.y + r.h); drag = { ...p, hit, dx: s.dx, dy: s.dy }; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if (!drag) return; const p = point(e), x = p.x - drag.x, y = p.y - drag.y; if (hypot(x, y) < 5 && !drag.moved) return; drag.moved = true; s.dx = drag.dx + x / canvas.clientWidth; s.dy = drag.dy + y / canvas.clientHeight; refresh(); };
  canvas.onpointerup = () => { if (!drag) return; const { moved, hit } = drag; drag = null; if (moved) return remember(); if (hit && hit.id === 'kind') { change('tab', 'state'); change('kind', hit.kind); } };
  canvas.onpointercancel = () => { drag = null; };
  canvas.onwheel = e => { if (e.ctrlKey || s.tab === 'bench') return; e.preventDefault(); const p = point(e); zoom(Math.exp(-e.deltaY * .0012), p.x / canvas.clientWidth - .5, p.y / canvas.clientHeight - .5); };
  document.addEventListener('click', e => { const b = e.target.closest('button[data-key]'); if (b) change(b.dataset.key, b.dataset.value); });
  $('controls').onchange = e => { const k = e.target.dataset.key; if (k === 'num') { const v = clamp(floor(+e.target.value) || 1, 1, 9999); if (e.target.dataset.kind === 'first') s.first = v; else s.no[s.kind] = v; updated(); } else if (e.target.matches('select')) change(k, e.target.value); };
  $('play').onclick = () => { playing = !playing; last = 0; s.still = !playing; sync(); refresh(); remember(); };
  $('fit').onclick = () => { fit(); sync(); refresh(); remember(); }; $('plus').onclick = () => zoom(1.25); $('minus').onclick = () => zoom(.8); $('hide').onclick = () => hud(true); $('show').onclick = () => hud(false);
  $('png').onclick = () => { paint(); save(canvas, `beyond9-${s.tab}.png`); }; $('link').onclick = () => { const q = query(); copy(location.origin + location.pathname + (q ? '?' + q : ''), 'この表示の URL をコピーしました'); };
  $('reset').onclick = () => { const tab = s.tab; for (const k in s) delete s[k]; Object.assign(s, V.base({ tab }), { still: !playing }); A.bank.clear(); updated(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hud(false); if (e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,select')) return; if (e.key.toLowerCase() === 'h') hud(!document.body.classList.contains('clean')); if (e.key === '0') $('fit').click(); if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); $('play').click(); } if (['rock', 'state'].includes(s.tab) && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); change('step', e.key === 'ArrowLeft' ? -1 : 1); } });
  new ResizeObserver(refresh).observe(canvas); document.addEventListener('visibilitychange', () => { last = 0; refresh(); });
  // 検査と撮影のための入口。同じ条件なら、いつでも同じ静止画になる
  window.lab = { s, change, paint, query, TABS, render(o = {}) { playing = false; for (const k in s) delete s[k]; const { no, ...rest } = o, d = V.base({ tab: o.tab || 'all' }); Object.assign(s, d, rest, { no: { ...d.no, ...no }, still: true }); controls(); paint(); }, get projection() { return projection; }, get playing() { return playing; } };
  const q0 = new URLSearchParams(location.search); read(location.search); if (q0.has('still')) playing = !s.still; else s.still = !playing; if (s.tab === 'bench') $('stats').textContent = '「この条件で計測」を押すと測ります。'; updated(); void ceil; void H;
})(ObjectArt, HV);
