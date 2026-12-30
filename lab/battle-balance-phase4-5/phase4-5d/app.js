/* Phase 4.5-D の結果を見るだけの画面。計算はしない（../data/d/ を読む）。本編の保存には触れない。 */
(async () => {
  const $ = s => document.querySelector(s), mk = (e, a, c) => { Object.entries(a || {}).forEach(([k, v]) => k === 'on' ? Object.entries(v).forEach(([n, f]) => e.addEventListener(n, f)) : k === 'css' ? Object.entries(v).forEach(([n, q]) => e.style.setProperty(n, q)) : v === undefined || v === false || e.setAttribute(k, v)); e.append(...c.flat(9).filter(x => x !== null && x !== undefined)); return e; };
  const el = (t, a, ...c) => mk(document.createElement(t), a, c), sv = (t, a, ...c) => mk(document.createElementNS('http://www.w3.org/2000/svg', t), a, c), load = f => fetch('../data/d/' + f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
  const obj = t => t.rows.map(r => Object.fromEntries(t.cols.map((c, i) => [c, r[i]]))), VS = ['V5', 'V6', 'V7', 'V8', 'V9'], R = {}; let M, LOG, SE, AB, HE, LV;
  try { [M, LOG, SE, AB, HE, LV] = await Promise.all(['meta', 'logs', 'sense', 'ablation', 'help', 'levels'].map(f => load(f + '.json'))); await Promise.all(VS.map(async v => { R[v] = {}; obj(await load(v + '.json')).forEach(r => (R[v][r.id + r.g + r.p] = r)); })); } catch (e) { $('main').prepend(el('section', {}, 'データを読めませんでした（' + e.message + '）。ローカルでは python -m http.server などで配信して開いてください。')); return; }
  [SE, AB, HE, LV] = [SE, AB, HE, LV].map(obj);
  const h0 = new URLSearchParams(location.hash.slice(1)), S = { v: h0.get('v') || 'V9', g: h0.get('g') || 'std', id: h0.get('id') || 'libra', m: 'win', t: 0 }; if (!VS.includes(S.v)) S.v = 'V9'; if (!M.grow[S.g]) S.g = 'std'; if (!M.battles[S.id]) S.id = 'libra';
  const pc = x => Math.round(x * 100) + '%', NOV = ['P4-attack', 'P4-curious', 'P4-careful'], mean = l => l.reduce((a, b) => a + b, 0) / l.length, get = (v, id, p, g) => R[v][id + (g || S.g) + p], nov = (v, id, k, g) => mean(NOV.map(p => get(v, id, p, g)[k || 'win']));
  const NAME = { drill: '木人', kaeru: 'カエル', usagi: 'ウサギ', library: '大図書館', kabu: 'カブっこ', axel0: 'アクセル 初戦', usagi2: 'ウサギ二匹', dake: '森の入口', hino: '谷の入口', shika: 'カミナリジカ', yoroi: 'さまようよろい', libra: '大紙魚リブラ', axel1: 'アクセル再戦1', axel2: 'アクセル再戦2', axel3: 'アクセル再戦3', axel4: 'アクセル最終', kage: 'カゲヒョウ' }, BOSS = ['shika', 'yoroi', 'libra', 'axel4', 'kage'];
  const A = 'var(--s1)', B = 'var(--s2)', C = 'var(--s3)', KEY3 = [[A, 'A　予告を見ない経験者', 'dot'], [B, 'B　予告を見る経験者', 'dot'], [C, '初心者3種の平均', 'dot']], BAND = ['var(--band)', '目安の範囲', 'band'], legend = (box, l) => $(box).replaceChildren(...l.map(([c, t, k]) => el('span', {}, el('i', { class: k || '', css: { '--c': c } }), t)));
  const tip = $('#tip'), show = (e, n) => { tip.replaceChildren(...n); tip.hidden = false; const b = e.target.getBoundingClientRect(), x = e.clientX || b.left + b.width / 2, y = e.clientY || b.bottom, w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, x + 14)) + 'px'; tip.style.top = (y + 16 + h > innerHeight ? y - h - 12 : y + 16) + 'px'; }, hide = () => { tip.hidden = true; }, hov = f => ({ pointermove: e => show(e, f()), focus: e => show(e, f()), pointerleave: hide, blur: hide }), key = (c, v, t) => el('div', {}, el('i', { css: { '--c': c } }), el('b', {}, String(v)), el('small', {}, t));
  const seg = (box, l, k) => $(box).replaceChildren(...l.map(([v, t, title]) => el('button', { type: 'button', 'aria-pressed': String(S[k] === v), title, on: { click: () => { S[k] = v; S.t = 0; draw(); } } }, t)));
  const table = (box, head, rows) => $(box).replaceChildren(el('table', {}, el('thead', {}, el('tr', {}, head.map(h => el('th', { scope: 'col' }, h)))), el('tbody', {}, rows.map(r => el('tr', {}, r.map((c, i) => i ? el('td', {}, c) : el('th', { scope: 'row' }, c)))))));

  // 横に 0〜100% の点。rows: [名前, [[色, 値, 名前]…], 目安]
  function dots(box, rows, label) {
    const W = Math.max(320, $(box).clientWidth || 900), L = W < 560 ? 112 : 190, RR = 46, H = 40, T = 22, x = v => L + v * (W - L - RR), g = sv('svg', { width: W, height: T + rows.length * H + 6, class: 'dots', role: 'img', 'aria-label': label });
    [0, .25, .5, .75, 1].forEach(v => g.append(sv('line', { x1: x(v), x2: x(v), y1: T, y2: T + rows.length * H, stroke: 'var(--grid)' }), sv('text', { x: x(v), y: 14, 'text-anchor': 'middle' }, pc(v))));
    rows.forEach(([name, pts, goal], i) => { const y = T + i * H + H / 2, q = pts.map(p => p[1]);
      if (goal) goal.slice(0, 2).forEach((r, k) => g.append(sv('rect', { class: 'goal', x: x(r[0] / 100), width: Math.max(4, x(r[1] / 100) - x(r[0] / 100)), y: k ? y + 2 : y - 12, height: 10, rx: 2 })));
      g.append(sv('text', { class: 'n', x: 0, y: y + 4 }, name), sv('line', { x1: x(Math.min(...q)), x2: x(Math.max(...q)), y1: y, y2: y, stroke: 'var(--line)', 'stroke-width': 2 }));
      const near = pts.length > 1 && Math.abs(pts[0][1] - pts[1][1]) < .012; pts.forEach(([c, v], k) => g.append(sv('circle', { cx: x(v), cy: y + (near && k < 2 ? (k ? 5 : -5) : 0), r: 6, fill: c, stroke: 'var(--card)', 'stroke-width': 2 })));
      g.append(sv('rect', { x: 0, y: y - H / 2, width: W, height: H, fill: 'transparent', tabindex: 0, 'aria-label': name + ' ' + pts.map(p => p[2] + pc(p[1])).join('、'), on: hov(() => [el('b', {}, name), ...pts.map(p => key(p[0], pc(p[1]), p[2])), goal ? el('small', {}, `目安 A ${goal[0].join('〜')}%・B ${goal[1].join('〜')}%`) : null].filter(Boolean)) })); });
    $(box).replaceChildren(g);
  }
  const P3 = (v, id) => [[A, get(v, id, 'VA').win, 'A'], [B, get(v, id, 'VB').win, 'B'], [C, nov(v, id), '初心者']];

  function draw() {
    history.replaceState(null, '', '#' + new URLSearchParams({ v: S.v, g: S.g, id: S.id })); hide();
    seg('#f-v', VS.map(v => [v, v, M.variants[v].name]), 'v'); seg('#f-g', Object.entries(M.grow).map(([k, t]) => [k, t.replace(/（.*/, '')]), 'g'); const sel = $('#f-id'); sel.replaceChildren(...M.order.map(i => el('option', { value: i }, NAME[i]))); sel.value = S.id; sel.onchange = () => { S.id = sel.value; S.t = 0; draw(); };
    tiles(); goal(); cmp(); battle(); map(); hp(); sense(); abl(); help(); levels();
  }
  function tiles() {
    $('#t-tiles').textContent = `${S.v}　${M.variants[S.v].name}`; $('#about').textContent = M.variants[S.v].about;
    $('#tiles').replaceChildren(...BOSS.map(id => { const g = M.goal[id]; return el('div', { class: 'tile' }, el('span', {}, NAME[id]), el('b', {}, pc(get(S.v, id, 'VA').win), el('small', {}, 'A'), pc(get(S.v, id, 'VB').win), el('small', {}, 'B')), el('em', {}, g ? `目安 A ${g[0].join('〜')}・B ${g[1].join('〜')}` : '')); }));
  }
  function goal() {
    const ids = M.order.slice(M.order.indexOf('usagi2')); $('#t-goal').textContent = `予告を見る人・見ない人（${S.v}、${M.grow[S.g]}）`; legend('#lg-goal', KEY3.concat([BAND]));
    dots('#goal', ids.map(id => [NAME[id], P3(S.v, id), M.goal[id]]), '戦闘ごとの勝率'); table('#goal-t', ['戦闘', 'A', 'B', '初心者', '目安 A', '目安 B'], ids.map(id => [NAME[id], ...P3(S.v, id).map(p => pc(p[1])), ...(M.goal[id] ? M.goal[id].map(g => g.join('〜') + '%') : ['—', '—'])]));
  }
  function cmp() {
    $('#t-cmp').textContent = `案くらべ：${NAME[S.id]}（${M.grow[S.g]}）`; legend('#lg-cmp', KEY3.concat(M.goal[S.id] ? [BAND] : []));
    dots('#cmp', VS.map(v => [`${v} ${{ V5: 'いまの本編', V6: '敵の力 +30%', V7: 'ニルス弱体化', V8: 'V6＋V7', V9: '最適化案' }[v]}`, P3(v, S.id), M.goal[S.id]]), '案ごとの勝率');
    table('#cmp-t', ['案', 'A 勝率', 'B 勝率', '初心者', 'A 巡数', 'B 巡数', 'A 最低HP', 'B 最低HP'], VS.map(v => { const a = get(v, S.id, 'VA'), b = get(v, S.id, 'VB'); return [v, pc(a.win), pc(b.win), pc(nov(v, S.id)), a.turns, b.turns, pc(a.minFin), pc(b.minFin)]; }));
  }
  function battle() {
    $('#t-battle').textContent = `${NAME[S.id]}：V5 → ${S.v}（${M.grow[S.g]}）`; const f1 = x => x === null ? '—' : String(x), K = [['勝率', 'win', pc], ['巡数', 'turns', f1], ['フィン最低HP', 'minFin', pc], ['仲間もふくむ最低HP', 'minAny', pc], ['通常攻撃', 'normAct', f1], ['大技', 'bigAct', f1], ['止めた大技', 'bigStop', f1], ['かばった', 'guardN', f1], ['手当て', 'healN', f1], ['守りの割合', 'nilsPart', pc], ['残った声', 'voice', pc], ['道具を使った', 'itemUse', pc]];
    table('#battle', ['行動モデル', ...K.map(k => k[0])], ['VA', 'VB', 'VA-i', 'VB-i', ...NOV, 'P5'].map(p => [M.policies[p], ...K.map(([, k, f]) => { const a = get('V5', S.id, p)[k], b = get(S.v, S.id, p)[k]; return S.v === 'V5' ? f(b) : [el('i', {}, f(a)), f(b)]; })]));
  }
  const MM = [['win', '勝率', pc, v => v], ['minFin', '最低HP', pc, v => v], ['turns', '巡数', v => v, v => Math.min(1, v / 20)], ['bigAct', '大技の回数', v => v, v => Math.min(1, v / 4)], ['nilsPart', '守りの割合', pc, v => v / .6]];
  function map() {
    seg('#f-m', MM.map(m => [m[0], m[1]]), 'm'); const [k, , f, c] = MM.find(m => m[0] === S.m), P = Object.keys(M.policies);
    $('#map').replaceChildren(el('table', { class: 'map' }, el('thead', {}, el('tr', {}, el('th', {}, ''), M.order.map(i => el('th', { scope: 'col' }, NAME[i])))), el('tbody', {}, P.map(p => el('tr', {}, el('th', { scope: 'row' }, M.policies[p]), M.order.map(i => { const r = get(S.v, i, p), q = Math.max(0, Math.min(1, c(r[k]))); return el('td', {}, el('button', { type: 'button', class: S.id === i ? 'on' : '', css: { '--c': `color-mix(in oklab, var(--s1) ${Math.round(q * 88)}%, var(--r0))`, '--t': q > .85 ? '#fff' : 'var(--ink)' }, 'aria-label': `${M.policies[p]} ${NAME[i]} ${f(r[k])}`, on: Object.assign({ click: () => { S.id = i; S.t = 0; draw(); } }, hov(() => [el('b', {}, `${NAME[i]}・${M.policies[p]}`), el('div', {}, `勝率 ${pc(r.win)}　${r.turns}巡　最低HP ${pc(r.minFin)}`), el('small', {}, `大技 ${r.bigAct}回・止めた ${r.bigStop}回・${r.n}戦`)])) }, f(r[k]))); }))))));
  }
  function hp() {
    const v = LOG[S.v] ? S.v : 'V9', has = LOG[v] && LOG[v][S.id]; $('#t-hp').textContent = has ? `代表の一戦：${NAME[S.id]}（${v}）` : '代表の一戦'; const none = $('#hp-note'); $('#log').replaceChildren(); $('#hp').replaceChildren(); $('#lg-hp').replaceChildren();
    if (!has) { none.textContent = 'この戦闘の記録はありません。カミナリジカ・さまようよろい・大紙魚リブラ・アクセル最終・カゲヒョウを選ぶと出ます。'; return; }
    none.textContent = `${v === S.v ? '' : S.v + ' の記録はないので V9 を出しています。'}育ちは「ふつうの寄り道」。A と B は、手持ちの技も迷いかたも同じ二人です。${has.split ? 'A が負け、B が勝った組を選びました（A の勝率は ' + pc(get(v, S.id, 'VA', 'std').win) + '）。ちがいは予告を見るかどうかだけです。' : 'A がもっとも多い結果になった組のうち、長さが中くらいの一戦です。'}`;
    const solo = !has.VA.log[0].hp.lotta; legend('#lg-hp', [[A, 'フィン'], ...(solo ? [] : [[B, 'ロッタ'], [C, 'ニルス']]), ['var(--bad)', 'だれかに大技が当たった巡', 'dot']]); const max = Math.max(has.VA.log.length, has.VB.log.length, 2);
    ['VA', 'VB'].forEach(p => { const r = has[p], bx = el('div', {}), W = Math.min(580, Math.max(300, ($('#hp').clientWidth - (innerWidth > 820 ? 20 : 0)) / (innerWidth > 820 ? 2 : 1))), H = 190, L = 40, Rr = 48, x = t => L + t / max * (W - L - Rr), y = q => 12 + (1 - q) * (H - 40), g = sv('svg', { width: W, height: H, role: 'img', 'aria-label': `${M.policies[p]} の残りHP` });
      [0, .5, 1].forEach(q => g.append(sv('line', { x1: L, x2: W - Rr, y1: y(q), y2: y(q), stroke: 'var(--grid)' }), sv('text', { x: L - 6, y: y(q) + 4, 'text-anchor': 'end' }, pc(q)))); for (let t = 0; t <= max; t += max > 12 ? 4 : 2) g.append(sv('text', { x: x(t), y: H - 8, 'text-anchor': 'middle' }, t ? t + '巡' : '0'));
      const line = (id, c) => { const P = [[0, (r.hp0 && r.hp0[id] !== undefined ? r.hp0[id] : r.max[id]) / r.max[id]], ...r.log.map((q, i) => [i + 1, q.hp[id][0] / q.hp[id][1]])]; g.append(sv('path', { d: P.map((q, i) => (i ? 'L' : 'M') + x(q[0]).toFixed(1) + ' ' + y(q[1]).toFixed(1)).join(''), fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-linejoin': 'round' })); return P; };
      if (!solo) { line('nils', C); line('lotta', B); } const F = line('fin', A); r.log.forEach((q, i) => { if (bigAt(q)) g.append(sv('circle', { cx: x(i + 1), cy: y(F[i + 1][1]), r: 5, fill: 'var(--bad)', stroke: 'var(--card)', 'stroke-width': 2 })); });
      r.log.forEach((q, i) => g.append(sv('rect', { x: x(i + .5), y: 0, width: x(1) - x(0), height: H - 22, fill: 'transparent', tabindex: 0, on: Object.assign({ click: () => pick(i) }, hov(() => [el('b', {}, `${i + 1}巡め　${q.fin.say || '息をつく'}`), ...Object.entries(q.hp).filter(([k]) => ['fin', 'lotta', 'nils'].includes(k)).map(([k, h]) => key(k === 'fin' ? A : k === 'lotta' ? B : C, `${h[0]}/${h[1]}`, { fin: 'フィン', lotta: 'ロッタ', nils: 'ニルス' }[k])), el('small', {}, q.foes.map(f => f.t ? `${f.by} → ${f.t}` : `${f.by} ${f.n || 'うごけない'}`).join('／'))])) })));
      bx.append(el('h3', {}, `${M.policies[p]}：${r.res === 'win' ? '勝ち' : r.res === 'lose' ? '負け' : 'おさめた'}・${r.turns}巡`), g); $('#hp').append(bx);
      $('#log').append(el('div', {}, el('h3', {}, M.policies[p]), el('ol', {}, r.log.map((q, i) => el('li', { 'data-t': i }, el('p', { class: 'h' }, el('b', {}, `${i + 1}巡め`), `　声 ${q.v}${q.p2 ? '　空腹' : ''}`), el('p', {}, el('em', {}, '予告'), q.plan.map(told).join('／')), el('p', {}, el('em', {}, 'フィン'), el('b', {}, q.fin.say || (q.fin.k === 'item' ? '道具' : '息をつく')), ` → ${q.fin.to || ''}　`, q.hits.map(h => h.n).filter(Boolean).slice(0, 2).join(' ')), q.pals.length ? el('p', {}, el('em', {}, '仲間'), q.pals.map(a => `${{ lotta: 'ロッタ', nils: 'ニルス' }[a.by] || a.by} ${ACT[a.act] || a.act}${a.t ? '：' + a.t : ''}`).join('／')) : null, el('p', {}, el('em', {}, '相手'), q.foes.map(f => f.t ? `${f.by} → ${f.t}` : f.n || `${f.by} うごけない`).join('／')), q.time && q.time.length ? el('p', {}, el('em', {}, 'とき'), q.time.join('／')) : null))))); });
  }
  const ACT = { heal: '手当て', guard: 'かばう', sneak: 'ふいうち', fire: '炎', smash: 'ハンマー', cheer: '声援', look: 'ようすを見る', bump: 'たいあたり', skip: 'うごけない' }, bigAt = q => q.foes.some((f, i) => f.t && /−/.test(f.t) && (f.k === 'breath' || (f.k === 'hit' && q.plan.some(p => p.by === f.by && p.big)))) , told = p => { const n = p.n === undefined || p.n === null ? '' : ' ' + p.n; return `${p.by}：${{ hit: p.big ? '大技' : 'こうげき', charge: '力をためる', breath: '全員へ', eat: '言葉を食べる', idle: 'ようす見', spore: '胞子' }[p.k] || p.k || '—'}${n}${p.to ? ' → ' + p.to : ''}${p.stop ? '（止まっている）' : ''}`; };
  const pick = i => document.querySelectorAll('#log ol').forEach(o => o.querySelectorAll('li').forEach(l => { const on = +l.dataset.t === i; l.classList.toggle('on', on); if (on) o.scrollTop = l.offsetTop - o.offsetTop; }));
  function sense() {
    const v = LOG[S.v] ? S.v : 'V9', id = BOSS.includes(S.id) ? S.id : 'libra', L = SE.filter(r => r.v === v && r.id === id), T = [...new Set(L.map(r => r.tag))], at = (t, p) => (L.find(r => r.tag === t && r.p === p) || {}).win; $('#t-sense').textContent = `仮定をふる：${NAME[id]}（${v}、ふつうの寄り道）`; legend('#lg-sense', KEY3.slice(0, 2));
    const rows = T.map(t => [t, [[A, at(t, 'VA'), 'A'], [B, at(t, 'VB'), 'B']].filter(p => p[1] !== undefined)]); dots('#sense', rows.map(([t, p]) => [innerWidth < 640 ? t.replace(/（.*/, '') : t.replace(/（(.*)）/, ' $1').slice(0, 15), p]), '仮定ごとの勝率'); table('#sense-t', ['仮定', 'A', 'B'], T.map(t => [t, ...['VA', 'VB'].map(p => at(t, p) === undefined ? '—' : pc(at(t, p)))]));
  }
  function abl() {
    const g = S.g === 'min' ? 'min' : 'std', T = [...new Set(AB.map(r => r.tag))], w = (t, id, P) => Math.round(mean(P.map(p => AB.find(r => r.tag === t && r.id === id && r.g === g && r.p === p).win)) * 100);
    table('#abl', ['戻したもの', ...BOSS.map(i => NAME[i])], T.map(t => [t, ...BOSS.map(id => `${w(t, id, ['VA'])} / ${w(t, id, ['VB'])} / ${w(t, id, NOV)}`)]));
  }
  function help() {
    legend('#lg-help', [[C, '初心者　手をかりた再挑戦', 'dot'], ['var(--base)', '初心者　はじめの挑戦', 'dot']]); $('#help').replaceChildren(...['min', 'std'].map(g => el('div', {}, el('h3', {}, M.grow[g]), el('div', { id: 'help-' + g })))); const w = (g, id, h) => mean(HE.filter(r => r.g === g && r.id === id && r.tag === h && NOV.includes(r.p)).map(r => r.win));
    ['min', 'std'].forEach(g => dots('#help-' + g, ['shika', 'yoroi', 'libra', 'axel1', 'axel2', 'axel3', 'axel4', 'kage'].map(id => [NAME[id], [['var(--base)', w(g, id, 0), 'はじめ'], [C, w(g, id, 1), '手をかりた']]]), M.grow[g] + ' の勝率'));
  }
  function levels() {
    const id = BOSS.includes(S.id) ? S.id : 'libra', X = [4, 5, 6, 7, 8, 9, 10]; $('#t-lv').textContent = `育てる手ごたえ：${NAME[id]}`; legend('#lg-lv', KEY3.slice(0, 2)); $('#lv').replaceChildren();
    ['V5', 'V9'].forEach(v => { const W = Math.min(580, Math.max(300, ($('#lv').clientWidth - 20) / (innerWidth > 820 ? 2 : 1))), H = 190, L = 40, x = l => L + (l - 4) / 6 * (W - L - 50), y = q => 12 + (1 - q) * (H - 40), g = sv('svg', { width: W, height: H, role: 'img', 'aria-label': v + ' Lvごとの勝率' }), at = (p, l) => LV.find(r => r.v === v && r.id === id && r.p === p && r.lv === l).win; [0, .5, 1].forEach(q => g.append(sv('line', { x1: L, x2: W - 50, y1: y(q), y2: y(q), stroke: 'var(--grid)' }), sv('text', { x: L - 6, y: y(q) + 4, 'text-anchor': 'end' }, pc(q)))); X.forEach(l => g.append(sv('text', { x: x(l), y: H - 8, 'text-anchor': 'middle' }, 'Lv' + l)));
      const apart = Math.abs(at('VA', 10) - at('VB', 10)) > .08; [['VB', B, 'B'], ['VA', A, 'A']].forEach(([p, c, n]) => { g.append(sv('path', { d: X.map((l, i) => (i ? 'L' : 'M') + x(l) + ' ' + y(at(p, l))).join(''), fill: 'none', stroke: c, 'stroke-width': 2 }), ...X.map(l => sv('circle', { cx: x(l), cy: y(at(p, l)), r: 4, fill: c, stroke: 'var(--card)', 'stroke-width': 2 }))); if (apart) g.append(sv('text', { class: 'v', x: x(10) + 9, y: y(at(p, 10)) + 4 }, n)); });
      X.forEach(l => g.append(sv('rect', { x: x(l) - 18, y: 0, width: 36, height: H, fill: 'transparent', tabindex: 0, on: hov(() => [el('b', {}, `${v}　Lv${l}`), key(A, pc(at('VA', l)), 'A'), key(B, pc(at('VB', l)), 'B')]) }))); $('#lv').append(el('div', {}, el('h3', {}, v === 'V5' ? 'V5 いまの本編' : 'V9 最適化案'), g)); });
  }
  draw(); let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(draw, 150); });
})();
