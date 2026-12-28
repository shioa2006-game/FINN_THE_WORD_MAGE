/* 操作盤。画面の状態は s にまとめ、URL の検索文字列と行き来させる。保存領域は使わない。 */
((A, H) => {
  'use strict';
  const $ = id => document.getElementById(id), canvas = $('picture'), ctx = canvas.getContext('2d'), V = A.view, W = A.stage, B = A.bench, { round, min, max, hypot, floor, ceil } = Math, clamp = A.clamp, KIND = W.NAMES;
  const s = V.base(), TABS = { all: '一覧', one: '個別', versus: '新旧', kin: '個体差', people: '人物', scene: '場面', magic: '魔法', matter: '材質', bench: '計測' };
  const TITLES = { all: '冒険の舞台を作る物たち', one: '', versus: '今までの絵と、新しい絵', kin: '同じ物は、二つとない', people: '人物のとなりに置く', scene: '冒険の風景に置く', magic: '魔法をかけると', matter: '材質の描き分け', bench: '描画の計測' };
  const SUBS = { all: '並べ方', one: '素材帳', versus: '比べる素材', kin: '番号を選ぶ', people: '組み合わせ', scene: '舞台と配置', magic: '魔法をかける物', matter: '材質', bench: '計測条件' };
  const NOTES = {
    all: 'どの素材も同じ縮尺で並べています。フィンの身長は274。素材を押すと、個別の画面へ移ります。',
    one: '左は拡大、右は通常の大きさです。← → で番号を送れます。生成番号が違えば、形も使い込み方も変わります。',
    versus: '接地点・状態・明るさをそろえています。構造物は、同じ倍率どうしと、配置倍率を変えた場合の両方を比べられます。',
    kin: '広葉樹の代表番号は、葉のかたまりが離れて見えた45番と、15番・81番から始まります。絵を押すと個別の画面へ移ります。',
    people: '「人物だけ」は物の大きさを変えません。「人物と物」は両方を同じ割合で変えます。',
    scene: '物を押すと選べます。選んだ物には、本編の法則で実際に起きる変化だけを試せます。ドラッグで動かすこともできます。',
    magic: '状態は、本編の法則に言葉を渡して作った結果です。その物に起きない変化は並びません。',
    matter: '六つの色の段を材質ごとに決めています。濡れる・凍る・石になる・焦げる姿は、この段を入れ替えて描きます。',
    bench: '計測中はこのタブを前面にしてください。数値はこのブラウザーでの描画命令の時間とフレーム間隔で、ほかの環境の性能を示すものではありません。'
  };
  const ICON = { play: 'M6 4v16l13-8Z', pause: 'M7 5h3v14H7ZM14 5h3v14h-3Z', hide: 'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6', show: 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6', png: 'M4 15v6h16v-6M12 3v12m-5-5 5 5 5-5', plus: 'M4 12h16M12 4v16', minus: 'M4 12h16', link: 'M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1.500 1.500M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l1.500-1.500' };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  for (const k in ICON) if ($(k)) { $(k).innerHTML = icon(k) + ({ png: 'PNG', link: 'URL' }[k] || ''); $(k).ariaLabel = $(k).title; }

  // ---- URL ----
  const DUO = Object.fromEntries([['0', 'すべて'], ...V.DUOS.map((d, i) => [String(i + 1), d[0]])]), STUFF = { all: 'すべて', ...Object.fromEntries(Object.entries(V.STUFF).map(([k, d]) => [k, d.name])) };
  const PICK = { tab: TABS, kind: KIND, ver: W.VERS, rate: { new: '採用・提案', now: '現在の本編' }, time: V.TIMES, bg: V.BGS, list: { pick: '代表の番号', run: '続き番号' }, grow: { who: '人物だけ', all: '人物と物' }, place: V.PLACES, plan: { main: '本編に近い配置', more: '比較用に追加' }, stuff: STUFF, task: B.TASKS, res: Object.fromEntries(B.SIZES.map(k => [k, k])) };
  const NUM = { lod: [0, 2], first: [1, 9000], duo: [0, V.DUOS.length], pct: [80, 160], n: [1, 100], z: [.42, 6], dx: [-3, 3], dy: [-3, 3], t: [0, 600] }, BOOL = ['who', 'names', 'guide', 'was', 'comp', 'cache', 'still'], WHOLE = ['lod', 'first', 'duo', 'n'];
  function query() {
    const d = V.base({ tab: s.tab }), q = new URLSearchParams(); d.tab = 'all'; d.bg = s.tab === 'scene' || s.duo ? 'place' : 'paper'; for (const k in PICK) if (s[k] !== d[k]) q.set(k, s[k]); if (s.st !== 'normal') q.set('st', s.st);
    for (const k in NUM) if (k !== 't' && +s[k] !== d[k]) q.set(k, +(+s[k]).toFixed(3)); BOOL.forEach(k => { if (s[k] !== d[k]) q.set(k, s[k] ? 1 : 0); });
    const no = Object.keys(s.no).filter(k => s.no[k] !== d.no[k]).map(k => k + '.' + s.no[k]).join(), mg = Object.entries(s.mg).filter(e => e[1] !== 'normal').map(e => e.join('.')).join(), at = Object.entries(s.at).map(([k, p]) => `${k}.${round(p.x)}.${round(p.y)}`).join();
    if (no) q.set('no', no); if (mg) q.set('mg', mg); if (at) q.set('at', at); if (s.still && s.t) q.set('t', s.t.toFixed(2)); return q.toString();
  }
  function read(str) {
    const q = new URLSearchParams(str), split = k => (q.get(k) || '').split(',').filter(Boolean).map(v => v.split('.'));
    for (const k in PICK) { const v = q.get(k); if (v && Object.hasOwn(PICK[k], v)) s[k] = v; } for (const k in NUM) { const v = parseFloat(q.get(k)); if (Number.isFinite(v)) s[k] = clamp(WHOLE.includes(k) ? floor(v) : v, ...NUM[k]); } BOOL.forEach(k => { if (q.has(k)) s[k] = q.get(k) === '1'; });
    if (Object.hasOwn(W.STATES[s.kind], q.get('st') || '')) s.st = q.get('st'); split('no').forEach(([k, v]) => { if (Object.hasOwn(s.no, k) && +v > 0) s.no[k] = clamp(floor(+v), 1, 9999); });
    const ids = new Map(V.sceneItems({ ...s, plan: 'more', mg: {}, at: {} }).map(it => [it.id, it])); split('mg').forEach(([k, v]) => { const it = ids.get(k); if (it && it.kind && Object.hasOwn(W.STATES[it.kind], v)) s.mg[k] = v; }); split('at').forEach(([k, x, y]) => { if (ids.has(k) && +x && +y) s.at[k] = { x: clamp(+x, 40, 1560), y: clamp(+y, 420, 640) }; });
  }
  let urlTimer; const remember = () => { clearTimeout(urlTimer); urlTimer = setTimeout(() => { const q = query(); try { history.replaceState(null, '', q ? '?' + q : location.pathname); } catch { /* file:// では書き換えられないことがある */ } }, 250); };

  // ---- 部品 ----
  const all = (o, f) => Object.entries(o).map(([k, v]) => f(k, v)).join(''), btn = (k, v, label, on, attr = '') => `<button data-key="${k}" data-value="${v}" ${on == null ? '' : `aria-pressed="${!!on}"`} ${attr}>${label}</button>`;
  const many = (k, o = PICK[k], val = s[k]) => all(o, (x, n) => btn(k, x, n, x === String(val))), box = (n, h) => `<div class="box"><div class="label">${n}</div>${h}</div>`, grid = (k, n, o = PICK[k], c = 3) => box(n, `<div class="choices" style="--n:${c}">${many(k, o)}</div>`), chips = (n, h) => box(n, `<div class="tags">${h}</div>`);
  const choose = (k, n, o = PICK[k]) => `<label>${n}<select data-key="${k}" id="f-${k}">${all(o, (x, v) => `<option value="${x}" ${x === String(s[k]) ? 'selected' : ''}>${v}</option>`)}</select></label>`, pickKind = n => `<label>${n}<select data-key="kind" id="f-kind">${[['nature', '自然物'], ['build', '構造物'], ['ware', '家具と小物']].map(([set, l]) => `<optgroup label="${l}">${all(W.KINDS, (k, d) => d.set === set ? `<option value="${k}" ${k === s.kind ? 'selected' : ''}>${d.name}</option>` : '')}</optgroup>`).join('')}</select></label>`;
  const line = (...a) => `<div class="line">${a.join('')}</div>`, ticks = (...a) => `<div class="switch">${a.join('')}</div>`, tick = (k, n) => btn(k, '!', n, s[k]);
  const number = (k, n) => `<div class="page">${btn('step', -1, '‹', null, 'aria-label="前の番号"')}<label>${n}<input type="number" min="1" max="9999" data-key="num" data-kind="${k}" value="${k === 'first' ? s.first : s.no[s.kind]}"></label>${btn('step', 1, '›', null, 'aria-label="次の番号"')}${btn('dice', 1, '別の番号')}</div>`;
  const statesOf = (kind, key, cur, id = '') => all(W.STATES[kind], (x, v) => btn(key, id + x, v[0], cur === x));

  function controls() {
    const m = s.tab, k = s.kind; let h = '', top = '';
    $('tabs').innerHTML = many('tab'); $('plate').textContent = 'Plate 0' + (Object.keys(TABS).indexOf(m) + 1); $('title').textContent = m === 'one' ? KIND[k] : TITLES[m]; $('subtitle').textContent = SUBS[m]; $('note').textContent = NOTES[m]; $('stats').hidden = m !== 'bench'; $('mat').className = V.full(s) || s.bg === 'night' || m === 'bench' ? 'dark' : s.bg === 'alpha' ? 'alpha' : ''; document.querySelector('section').classList.toggle('scene', V.full(s));
    const light = () => line(choose('bg', '背景', ['scene', 'people'].includes(m) ? V.BGS : V.PLAIN), choose('time', '明るさ')), size = () => grid('rate', '構造物・家具の倍率', PICK.rate, 2), seeds = number(k, '生成番号');
    if (m === 'all') { top = many('ver'); h += size() + light(); }
    if (m === 'one') { top = many('ver'); h += line(pickKind('素材')) + chips('状態', statesOf(k, 'st', s.st)) + seeds + size() + light() + box('素材だけを透過PNGで保存', ticks(btn('part', 1, '等倍'), btn('part', 2, '2倍'), btn('part', 4, '4倍'))); }
    if (m === 'versus') { h += line(pickKind('素材')) + chips('状態', statesOf(k, 'st', s.st)) + number(k, '新しい絵の番号') + light(); }
    if (m === 'kin') { top = A.old[k] ? many('was', { false: '3.0-D', true: '3.0-Bと上下に' }, s.was) : ''; h += line(pickKind('素材')) + grid('list', '番号の選び方', PICK.list, 2) + (s.list === 'run' ? number('first', '最初の番号') : '') + chips('状態', statesOf(k, 'st', s.st)) + light(); }
    if (m === 'people') { top = many('ver', { d: '3.0-D', now: '現在の本編' }); h += line(choose('duo', '組み合わせ', DUO)) + grid('pct', '大きさ', V.PCT, 4) + grid('grow', '大きくする範囲', PICK.grow, 2) + size() + light(); if (s.duo && s.bg !== 'place') h += ticks(btn('bg', 'place', '本編の背景で見る')); }
    if (m === 'scene') {
      top = many('time'); h += grid('place', '場所', V.PLACES, 2) + grid('plan', '置く物', PICK.plan, 2) + grid('ver', '絵', { d: '3.0-D', now: '現在の本編' }, 2) + size(); const it = V.sceneItems(s).find(q => q.id === s.pick);
      h += it && it.kind ? chips(`選んだ物：${KIND[it.kind]}`, statesOf(it.kind, 'mg', s.mg[it.id] || 'normal', it.id + '.')) : '<p class="hint">絵の中の物を押すと、魔法をかけられます。</p>';
      h += ticks(btn('home', 1, '配置を戻す'), btn('home', 2, '状態を戻す')) + (s.place === 'town' ? ticks(btn('lamps', 'lit', '6本とも点灯'), btn('lamps', 'normal', '6本とも消灯')) : '') + grid('pct', '人物の大きさ', V.PCT, 4) + line(choose('grow', '大きくする範囲'), choose('bg', '背景', { place: '本編の背景', paper: 'なし' }));
    }
    if (m === 'magic') { top = many('ver', A.old[k] ? W.VERS : { d: '3.0-D', now: '現在の本編' }); h += line(pickKind('素材')) + seeds + ticks(tick('comp', '左に現在の本編を並べる')) + light(); }
    if (m === 'matter') { h += grid('stuff', '材質', STUFF) + light(); }
    if (m === 'bench') { h += line(choose('task', '描く物')) + line(choose('n', '数（並べるとき）', { 1: '1点', 10: '10点', 30: '30点', 60: '60点' }), choose('res', '解像度')) + line(choose('ver', '絵', { d: '3.0-D', now: '現在の本編' })) + ticks(tick('cache', '画像を保存して使い回す')) + ticks(btn('measure', 1, busy ? '計測中…' : 'この条件で計測', null, `class="primary" ${busy ? 'disabled' : ''}`), btn('copy', 1, '結果をコピー')); }
    h += grid('lod', '描画品質', { 2: 'High', 1: 'Standard', 0: 'Light' }) + (m === 'bench' || m === 'matter' ? '' : ticks(tick('names', '名前'), ...(m === 'versus' || m === 'all' || m === 'one' || m === 'people' || m === 'scene' ? [tick('who', '人物')] : []), tick('guide', '接地点と範囲')) + (s.guide ? '<p class="keys"><i style="--c:#d6304a"></i>接地点<i style="--c:#2f7fd6"></i>登録寸法<i style="--c:#d88a1f"></i>選択範囲<i style="--c:#7d7796"></i>絵の範囲</p>' : ''));
    $('views').innerHTML = top; $('controls').innerHTML = h; sync();
  }
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, last = 0, raf = 0, dirty = true, projection, drag, timer, busy = false, report = ''; s.still = !playing;
  function sync() { $('play').innerHTML = icon(playing ? 'pause' : 'play'); $('play').ariaLabel = playing ? '一時停止' : '再生'; $('fit').textContent = round(s.z * 100) + '%'; ['play', 'fit', 'plus', 'minus'].forEach(k => { $(k).disabled = s.tab === 'bench'; }); }
  function message(str) { clearTimeout(timer); $('message').textContent = str; $('message').hidden = false; timer = setTimeout(() => { $('message').hidden = true; }, 2300); }

  function paint() {
    if (busy) return; const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (s.tab === 'bench') { const [W0, H0] = s.res.split('×').map(Number); if (canvas.width !== W0 || canvas.height !== H0) { canvas.width = W0; canvas.height = H0; } B.paint(ctx, s, s.t); dirty = false; return; }
    const r = min(2.25, 3840 / w, 2600 / h, max(devicePixelRatio, s.lod === 2 ? 1.6 : 1.2)), W1 = round(w * r), H1 = round(h * r); if (canvas.width !== W1 || canvas.height !== H1) { canvas.width = W1; canvas.height = H1; }
    ctx.setTransform(W1 / w, 0, 0, H1 / h, 0, 0); projection = V.art(ctx, w, h, s); dirty = false;
  }
  function refresh() { dirty = true; if (!raf) raf = requestAnimationFrame(step); }
  function step(now) { raf = 0; const run = playing && !document.hidden && s.tab !== 'bench', dt = run && last ? min((now - last) / 1000, .1) : 0; last = run ? now : 0; if (dt) { s.still = false; s.t += dt; } if (dirty || run) paint(); if (run) raf = requestAnimationFrame(step); }
  const updated = () => { last = 0; controls(); refresh(); remember(); }, fit = () => { s.z = 1; s.dx = s.dy = 0; };
  async function measure() { if (busy) return; busy = true; controls(); $('stats').textContent = '計測中…'; try { const r = await B.measure(canvas, s, 180); report = B.report(r); $('stats').textContent = report; } finally { busy = false; controls(); } }
  const KEEP = ['kind', 'no', 'lod', 'time', 'rate', 'place', 'who', 'guide'];
  function change(k, v) {
    if (busy) return;
    if (k === 'tab') { const keep = Object.fromEntries(KEEP.map(q => [q, s[q]])); Object.assign(s, V.base({ ...keep, tab: v, bg: v === 'scene' ? 'place' : 'paper' }), { still: !playing }); $('stats').textContent = v === 'bench' ? '「この条件で計測」を押すと測ります。' : ''; if (!['scene', 'people', 'bench'].includes(v)) W.clearBoards(); }
    else if (k === 'step' || k === 'dice') { const d = k === 'dice' ? 0 : +v; if (s.tab === 'kin') s.first = d ? max(1, s.first + d * (s.was ? 6 : 12)) : 1 + floor(Math.random() * 900); else s.no[s.kind] = d ? max(1, s.no[s.kind] + d) : 1 + floor(Math.random() * 900); }
    else if (k === 'home') { if (v === '1') s.at = {}; else s.mg = {}; } else if (k === 'lamps') for (let i = 1; i <= 6; i++) s.mg['pole' + i] = v; else if (k === 'mg') { const [id, st] = v.split('.'); s.mg[id] = st; } else if (k === 'part') return part(+v);
    else if (k === 'measure') return void measure(); else if (k === 'copy') { if (!report) return message('先に計測してください'); return copy(report, '計測結果をコピーしました'); }
    else { const b = typeof s[k] === 'boolean', n = typeof s[k] === 'number'; s[k] = b ? (v === '!' ? !s[k] : v === 'true') : n ? +v : v; if (k === 'place') { s.at = {}; s.mg = {}; s.pick = ''; fit(); } if (k === 'kind') { if (!W.STATES[v][s.st]) s.st = 'normal'; if (!A.old[v] && s.ver === 'b') s.ver = 'd'; if (!A.old[v]) s.was = false; } if (['kind', 'duo', 'stuff'].includes(k)) fit(); if (k === 'duo') s.bg = +v ? 'place' : 'paper'; }
    updated();
  }
  function zoom(f, x = 0, y = 0) { if (s.tab === 'bench') return; const z = clamp(s.z * f, .42, 6); s.dx = x + (s.dx - x) * z / s.z; s.dy = y + (s.dy - y) * z / s.z; s.z = z; sync(); refresh(); remember(); }
  const point = e => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return { x, y, u: (x - projection.ox) / projection.k, v: (y - projection.oy) / projection.k }; };
  const copy = (str, ok) => { const no = () => message('コピーできませんでした。アドレス欄の URL をお使いください'); navigator.clipboard ? navigator.clipboard.writeText(str).then(() => message(ok), no) : no(); };
  const hud = b => { document.body.classList.toggle('clean', b); $('show').hidden = !b; refresh(); };
  const save = (cv, name) => cv.toBlob(b => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); message(`PNG 保存　${cv.width} × ${cv.height}`); });
  // 1点だけを、背景も影もない透過画像にする。k は配置倍率を掛けたあとの倍率
  function sprite(kind = s.kind, k = 2, o = {}) { const it = { kind, seed: s.no[kind], state: s.st, ver: 'd', still: true, flat: true, x: 0, y: 0, ...o }, v = W.view(it), q = k * v.k, b = A.bounds(kind, it.seed), m = 10, cv = H.pen.canvas(ceil(b.w * q + m * 2), ceil(b.h * q + m * 2)), g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.translate(m - b.x * q, m - b.y * q); g.scale(q, q); const op = W.options(it, { lod: s.lod, cache: false }); A.paint(g, kind, it.seed, { ...op, shadow: false }); A.live(g, kind, it.seed, { ...op, t: 0 }); return cv; }
  function part(k) { save(sprite(s.kind, k * V.rate(s, s.kind)), `beyond9-${s.kind}-no${s.no[s.kind]}-${s.st}-${k}x.png`); }

  canvas.onpointerdown = e => { if (s.tab === 'bench' || !projection) return; const p = point(e), hit = projection.hit.slice().reverse().find(r => p.u >= r.x && p.u < r.x + r.w && p.v >= r.y && p.v < r.y + r.h); drag = { ...p, hit, dx: s.dx, dy: s.dy, from: hit && hit.id === 'move' ? { x: hit.it.x, y: hit.it.y } : null }; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if (!drag) return; const p = point(e), x = p.x - drag.x, y = p.y - drag.y; if (hypot(x, y) < 5 && !drag.moved) return; drag.moved = true; if (drag.from) s.at[drag.hit.it.id] = { x: round(clamp(drag.from.x + x / projection.k, 40, 1560)), y: round(clamp(drag.from.y + y / projection.k, 420, 640)) }; else { s.dx = drag.dx + x / canvas.clientWidth; s.dy = drag.dy + y / canvas.clientHeight; } refresh(); };
  canvas.onpointerup = () => { if (!drag) return; const { moved, hit } = drag; drag = null; if (moved) return remember(); if (!hit) { if (s.pick) { s.pick = ''; updated(); } return; } if (hit.id === 'kind') { change('tab', 'one'); change('kind', hit.kind); } else if (hit.id === 'no') { const { st, was } = s; s.no[s.kind] = hit.no; change('tab', 'one'); if (!was) change('st', st); } else if (hit.id === 'st') { change('tab', 'one'); change('st', hit.st); } else if (hit.id === 'duo') change('duo', hit.i); else if (hit.id === 'stuff') change('stuff', hit.key); else if (hit.id === 'move') { s.pick = s.pick === hit.it.id ? '' : hit.it.id; updated(); } };
  canvas.onpointercancel = () => { drag = null; };
  canvas.onwheel = e => { if (e.ctrlKey || s.tab === 'bench') return; e.preventDefault(); const p = point(e); zoom(Math.exp(-e.deltaY * .0012), p.x / canvas.clientWidth - .5, p.y / canvas.clientHeight - .5); };
  document.addEventListener('click', e => { const b = e.target.closest('button[data-key]'); if (b) change(b.dataset.key, b.dataset.value); });
  $('controls').onchange = e => { const k = e.target.dataset.key; if (k === 'num') { const v = clamp(floor(+e.target.value) || 1, 1, 9999); if (e.target.dataset.kind === 'first') s.first = v; else s.no[s.kind] = v; updated(); } else if (e.target.matches('select')) change(k, e.target.value); };
  $('play').onclick = () => { playing = !playing; last = 0; s.still = !playing; sync(); refresh(); remember(); };
  $('fit').onclick = () => { fit(); sync(); refresh(); remember(); }; $('plus').onclick = () => zoom(1.25); $('minus').onclick = () => zoom(.8); $('hide').onclick = () => hud(true); $('show').onclick = () => hud(false);
  $('png').onclick = () => { paint(); save(canvas, `beyond9-${s.tab}.png`); }; $('link').onclick = () => { const q = query(); copy(location.origin + location.pathname + (q ? '?' + q : ''), 'この表示の URL をコピーしました'); };
  $('reset').onclick = () => { const tab = s.tab; for (const k in s) delete s[k]; Object.assign(s, V.base({ tab, bg: tab === 'scene' ? 'place' : 'paper' }), { still: !playing }); A.bank.clear(); updated(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hud(false); if (e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,select')) return; if (e.key.toLowerCase() === 'h') hud(!document.body.classList.contains('clean')); if (e.key === '0') $('fit').click(); if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); $('play').click(); } if (['one', 'versus', 'kin', 'magic'].includes(s.tab) && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); change('step', e.key === 'ArrowLeft' ? -1 : 1); } });
  new ResizeObserver(refresh).observe(canvas); document.addEventListener('visibilitychange', () => { last = 0; refresh(); });
  // 検査と撮影のための入口。同じ条件なら、いつでも同じ静止画になる
  window.lab = { s, change, paint, query, sprite, TABS, render(o = {}) { playing = false; for (const k in s) delete s[k]; const { no, ...rest } = o, d = V.base({ tab: o.tab }); Object.assign(s, d, { bg: o.tab === 'scene' || o.duo ? 'place' : 'paper' }, rest, { no: { ...d.no, ...no }, still: true }); controls(); paint(); }, get projection() { return projection; }, get playing() { return playing; } };
  const q0 = new URLSearchParams(location.search); if ((q0.get('tab') === 'scene' || +q0.get('duo')) && !q0.has('bg')) s.bg = 'place'; if (q0.get('tab') === 'scene') s.names = false; read(location.search); if (q0.has('still')) playing = !s.still; else s.still = !playing; if (s.tab === 'bench') $('stats').textContent = '「この条件で計測」を押すと測ります。'; updated();
})(ObjectArt, HV);
