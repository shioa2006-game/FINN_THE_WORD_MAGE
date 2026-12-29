/* 結果を見るだけの画面。計算はしない（data/ の JSON を読む）。本編の保存には触れない。 */
(async () => {
  const $ = s => document.querySelector(s), el = (t, a, ...c) => { const e = document.createElement(t); Object.entries(a || {}).forEach(([k, v]) => k === 'on' ? Object.entries(v).forEach(([n, f]) => e.addEventListener(n, f)) : k === 'css' ? Object.entries(v).forEach(([n, q]) => e.style.setProperty(n, q)) : v === undefined || v === false || e.setAttribute(k, v)); e.append(...c.flat(9).filter(x => x !== null && x !== undefined)); return e; };
  const NS = 'http://www.w3.org/2000/svg', sv = (t, a, ...c) => { const e = document.createElementNS(NS, t); Object.entries(a || {}).forEach(([k, v]) => k === 'on' ? Object.entries(v).forEach(([n, f]) => e.addEventListener(n, f)) : e.setAttribute(k, v)); e.append(...c.flat()); return e; };
  const load = f => fetch('data/' + f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
  let M; try { M = await load('meta.json'); } catch (e) { $('main').prepend(el('section', {}, 'データを読めませんでした。ローカルでは python -m http.server などで配信して開いてください。')); return; }
  const obj = t => t.rows.map(r => Object.fromEntries(t.cols.map((c, i) => [c, r[i]]))), R = {}, LOG = {}, LV = obj(await load('levels.json'));
  await Promise.all(Object.keys(M.variants).map(async v => { R[v] = {}; obj(await load(`results/${v}.json`)).forEach(r => (R[v][r.id + r.g + r.p] = r)); LOG[v] = await load(`logs/${v}.json`); }));
  const q0 = new URLSearchParams(location.hash.slice(1)), S = { v: q0.get('v') || 'V4', g: q0.get('g') || 'std', id: q0.get('id') || 'libra', p: q0.get('p') || 'P4-attack', m: 'minFin', mv: q0.get('v') || 'V4', lp: 'P4-attack', t: 0 };
  const COL = { V0: 'var(--base)', V4: 'var(--s1)', V1: 'var(--s2)', V2: 'var(--s3)', V3: 'var(--s4)' }, pc = x => Math.round(x * 100) + '%', get = (v, id, g, p) => R[v][id + g + p], short = n => n.replace(/（.*?）/g, '');
  const NAME = { drill: '木人', kaeru: 'カエル', usagi: 'ウサギ', library: '大図書館', kabu: 'カブっこ', axel0: 'アクセル 初戦', usagi2: 'ウサギ二匹', dake: '森の入口', hino: '谷の入口', shika: 'カミナリジカ', yoroi: 'よろい', libra: 'リブラ', axel1: '再戦1', axel2: '再戦2', axel3: '再戦3', axel4: '再戦4', kage: 'カゲヒョウ' };

  // ---- ふきだし ----
  const tip = $('#tip'), show = (e, nodes) => { tip.replaceChildren(...nodes); tip.hidden = false; const b = e.target.getBoundingClientRect(), x = e.clientX || b.left + b.width / 2, y = e.clientY || b.bottom, w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, x + 14)) + 'px'; tip.style.top = (y + 16 + h > innerHeight ? y - h - 12 : y + 16) + 'px'; }, hide = () => { tip.hidden = true; }, hov = f => ({ pointermove: e => show(e, f()), focus: e => show(e, f()), pointerleave: hide, blur: hide });
  const key = (c, v, t) => el('div', {}, el('i', { css: { '--c': c } }), el('b', {}, String(v)), el('small', {}, t));

  // ---- 条件 ----
  const seg = (box, list, k, after) => { box = $(box); box.replaceChildren(...list.map(([v, t, title]) => el('button', { type: 'button', 'aria-pressed': S[k] === v, title, on: { click: () => { S[k] = v; if (after) after(); draw(); } } }, t))); };
  const opt = (box, list, k) => { box = $(box); box.replaceChildren(...list.map(([v, t]) => el('option', { value: v }, t))); box.value = S[k]; box.onchange = () => { S[k] = box.value; S.t = 0; draw(); }; };
  const VS = Object.keys(M.variants), legend = (box, l) => $(box).replaceChildren(...l.map(([c, t, k]) => el('span', {}, el('i', { class: k || '', css: { '--c': c } }), t)));

  function draw() {
    history.replaceState(null, '', '#' + new URLSearchParams({ v: S.v, g: S.g, id: S.id, p: S.p }));
    seg('#f-v', VS.slice(1).map(v => [v, v + ' ' + short(M.variants[v].name).replace('型', ''), M.variants[v].about]), 'v', () => { S.mv = S.v; });
    seg('#f-g', Object.entries(M.grow), 'g'); opt('#f-id', M.order.map(i => [i, M.battles[i].name]), 'id'); opt('#f-p', Object.entries(M.policies).filter(([k]) => k !== 'P10-lock' || S.g === 'std'), 'p'); if (S.g !== 'std' && S.p === 'P10-lock') { S.p = 'P5'; $('#f-p').value = 'P5'; }
    seg('#f-m', [['minFin', '最低HP'], ['win', '勝率'], ['turns', '巡数'], ['voice', '残った声']], 'm'); seg('#f-mv', VS.map(v => [v, v]), 'mv'); seg('#f-lp', ['P1', 'P2-ig', 'P4-attack', 'P5'].map(p => [p, M.policies[p]]), 'lp');
    tiles(); curve(); map(); battle(); hp(); share(); levels();
  }

  // ---- 要点 ----
  const LATE = ['dake', 'hino', 'shika', 'yoroi', 'libra', 'kage'];
  function tiles() {
    const cnt = (v, p, ids) => ids.filter(i => get(v, i, S.g, p).win >= .5).length, avg = (v, ps, f) => { const l = LATE.flatMap(i => ps.map(p => get(v, i, S.g, p)[f])); return l.reduce((a, b) => a + b, 0) / l.length; };
    $('#t-tiles').textContent = `森から先の六戦（${M.grow[S.g]}）　V0 → ${S.v}`;
    const T = [['仲間任せで勝てる', v => cnt(v, 'P1', LATE) + ' / 6'], ['イグだけで勝てる', v => cnt(v, 'P2-ig', LATE) + ' / 6'], ['初心者三種の平均勝率', v => pc(avg(v, ['P4-attack', 'P4-curious', 'P4-careful'], 'win'))], ['標準の人の 最低HP', v => pc(avg(v, ['P5'], 'minFin'))]];
    $('#tiles').replaceChildren(...T.map(([t, f]) => el('div', { class: 'tile' }, el('span', {}, t), el('i', {}, f('V0') + ' →'), el('b', {}, f(S.v)))));
  }

  // ---- 難易度の流れ ----
  function curve() {
    const W = 1160, H = 290, L = 34, T = 14, B = 52, n = M.order.length, x = i => L + 34 + i * (W - L - 80) / (n - 1), y = v => T + (5 - v) / 4 * (H - T - B), show2 = ['V0', S.v], g = sv('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': '推定難易度の流れ' });
    [1, 2, 3, 4, 5].forEach(k => g.append(sv('line', { x1: L, x2: W - 8, y1: y(k), y2: y(k), stroke: 'var(--grid)' }), sv('text', { x: L - 10, y: y(k) + 4, 'text-anchor': 'end' }, String(k))));
    M.order.forEach((id, i) => { const [a, b] = M.battles[id].goal, w = 26; g.append(sv('rect', { x: x(i) - w / 2, width: w, y: y(b) - 6, height: y(a) - y(b) + 12, rx: 6, fill: 'var(--band)' })); const t = sv('text', { x: x(i), y: H - B + 24 + (i % 2) * 15, 'text-anchor': 'middle' }, NAME[id]); if (id === S.id) t.setAttribute('class', 'v'); g.append(t); });
    show2.forEach(v => { const D = M.level[v][S.g]; g.append(sv('path', { d: D.map((q, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(q)).join(''), fill: 'none', stroke: COL[v], 'stroke-width': 2, 'stroke-linejoin': 'round' })); D.forEach((q, i) => g.append(sv('circle', { cx: x(i), cy: y(q), r: 4.5, fill: COL[v], stroke: 'var(--card)', 'stroke-width': 2 }))); });
    M.order.forEach((id, i) => { const w = (W - L - 80) / (n - 1); g.append(sv('rect', { x: x(i) - w / 2, width: w, y: 0, height: H, fill: 'transparent', tabindex: 0, style: 'cursor:pointer', 'aria-label': `${M.battles[id].name} V0 ${M.level.V0[S.g][i]} ${S.v} ${M.level[S.v][S.g][i]}`, on: Object.assign({ click: () => { S.id = id; S.t = 0; draw(); } }, hov(() => [el('b', {}, M.battles[id].name), ...show2.map(v => key(COL[v], M.level[v][S.g][i].toFixed(1), v)), key('var(--band)', M.battles[id].goal[0] === M.battles[id].goal[1] ? M.battles[id].goal[0] : M.battles[id].goal.join('〜'), '目標'), el('small', {}, `${M.battles[id].when}・Lv${M.battles[id].lv[S.g]}`)])) })); });
    $('#curve').replaceChildren(g); legend('#lg-curve', [...show2.map(v => [COL[v], v + ' ' + M.variants[v].name]), ['var(--band)', '決められた目標', 'box']]);
    $('#curve-t').replaceChildren(table(['戦闘', 'Lv', '目標', ...VS], M.order.map((id, i) => [M.battles[id].name, M.battles[id].lv[S.g], M.battles[id].goal.join('〜'), ...VS.map(v => M.level[v][S.g][i].toFixed(1))])));
  }
  const table = (h, rows) => el('table', {}, el('thead', {}, el('tr', {}, h.map(t => el('th', { scope: 'col' }, t)))), el('tbody', {}, rows.map(r => el('tr', {}, r.map((c, i) => el(i ? 'td' : 'th', i ? {} : { scope: 'row' }, String(c)))))));

  // ---- 遊びかた × 戦闘 ----
  const RAMP = ['#cce3fd', '#b6d5f8', '#9dc8f7', '#84b9f3', '#6aabf1', '#519ced', '#338ced', '#257de0', '#2370cd', '#1b64be', '#1757ac', '#0f4a96', '#0e3d7e'], tone = k => { const i = Math.max(0, Math.min(12, Math.round(k * 12))); return [RAMP[i], i > 5 ? '#fff' : '#191919']; };
  const how = { minFin: [r => 1 - r.minFin, r => Math.round(r.minFin * 100), '数字は、一戦でいちばん減ったときのフィンの体力（％）の平均。負けた戦いは 0 と数えます。濃いほど危ない。'], win: [r => 1 - r.win, r => Math.round(r.win * 100), '数字は勝率（％）。濃いほど勝てない。穏やかな解決も勝ちに数えます。'], turns: [r => Math.min(1, r.turns / 25), r => Math.round(r.turns), '数字は決着までの平均の巡数。濃いほど長い。40巡で打ち切り。'], voice: [r => 1 - r.voice, r => Math.round(r.voice * 100), '数字は、終わったときに残っていた声（％）。濃いほど使った。'] };
  function map() {
    const [k, t, note] = how[S.m], ps = Object.keys(M.policies).filter(p => p !== 'P10-lock'); $('#map-note').textContent = `${S.mv}　${note}`;
    $('#map').replaceChildren(el('table', { class: 'map' }, el('thead', {}, el('tr', {}, el('th', {}, ''), M.order.map(i => el('th', { scope: 'col' }, NAME[i])))), el('tbody', {}, ps.map(p => el('tr', {}, el('th', { scope: 'row' }, M.policies[p]), M.order.map(id => { const r = get(S.mv, id, S.g, p), [c, tx] = tone(k(r)); return el('td', {}, el('button', { type: 'button', class: id === S.id && p === S.p ? 'on' : '', css: { '--c': c, '--t': tx }, 'aria-label': `${M.battles[id].name} ${M.policies[p]} ${t(r)}`, on: Object.assign({ click: () => { S.id = id; S.p = p; S.t = 0; hide(); draw(); } }, hov(() => { const a = get('V0', id, S.g, p); return [el('b', {}, `${NAME[id]}・${M.policies[p]}`), ...[...new Set(['V0', S.mv])].map(v => { const q = get(v, id, S.g, p); return key(COL[v], `勝率${pc(q.win)}・${q.turns}巡・最低HP${pc(q.minFin)}`, v); })]; })) }, String(t(r)))); }))))));
  }

  // ---- 選んだ戦闘 ----
  function battle() {
    const b = M.battles[S.id], ps = Object.keys(M.policies).filter(p => get('V0', S.id, S.g, p)), two = ['V0', S.v]; $('#t-battle').textContent = `${b.name}　勝敗・巡・最低HP・声`;
    $('#about').textContent = `${b.place}・${b.when}（${b.need ? '必ず通る' : '寄り道'}）。Lv${b.lv[S.g]}。ここで学ぶこと：${b.learn}。`;
    const cell = r => [el('td', { class: r.win < .5 ? 'lose g' : 'g' }, pc(r.win)), el('td', {}, r.cap ? `${r.turns}（終わらず${pc(r.cap)}）` : r.turns.toFixed(1)), el('td', {}, pc(r.minFin)), el('td', {}, pc(r.voice)), el('td', {}, r.calm ? pc(r.calm) : '–')];
    $('#battle').replaceChildren(el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, ''), two.map(v => el('th', { colspan: 5, class: 'g', style: 'text-align:left' }, v + ' ' + M.variants[v].name))), el('tr', {}, el('th', {}, '遊びかた'), two.map(() => ['勝率', '巡', '最低HP', '声', '穏やか'].map((t, i) => el('th', { scope: 'col', class: i ? '' : 'g' }, t))))), el('tbody', {}, ps.map(p => el('tr', { 'data-p': p, class: p === S.p ? 'on' : '', on: { click: () => { S.p = p; S.t = 0; draw(); } } }, el('th', { scope: 'row' }, M.policies[p]), two.map(v => cell(get(v, S.id, S.g, p))))))));
  }

  // ---- 体力の うごきと 記録 ----
  const WHO = { fin: ['フィン', 'var(--s1)'], lotta: ['ロッタ', 'var(--s2)'], nils: ['ニルス', 'var(--s3)'], foe: ['相手（合計）', 'var(--ink)'] }, RES = { win: '勝ち', lose: '負け', cap: '決着せず', flee: 'にげた' };
  const near = p => { const has = Object.keys((LOG.V4[S.id] || {})); if (has.includes(p)) return p; const g = p.split('-')[0]; return has.find(q => q.startsWith(g)) || 'P5'; };
  function hp() {
    const p = near(S.p); $('#t-hp').textContent = `${NAME[S.id]}・${M.policies[p]}　体力のうごき`; const box = [], logs = []; let duo = true;
    ['V0', S.v].forEach(v => {
      const r = (LOG[v][S.id] || {})[p]; if (!r) { box.push(el('div', {}, el('h3', {}, v), el('p', { class: 'sub' }, 'V1〜V3 の記録は、カミナリジカ・よろい・リブラ・カゲヒョウだけ残しています。'))); logs.push(el('div', {})); return; }
      const ids = ['fin', 'lotta', 'nils'].filter(k => r.max[k]); if (ids.length < 3) duo = false; const ally = k => k in WHO || /^(fin|lotta|nils)$/.test(k), foe = h => { let a = 0, b = 0; Object.entries(h).forEach(([k, [x, m]]) => { if (!ally(k) && !/^env/.test(k)) { a += Math.max(0, x); b += m; } }); return b ? a / b : 0; };
      const P = [Object.assign(Object.fromEntries(ids.map(k => [k, r.hp0[k] / r.max[k]])), { foe: 1 }), ...r.log.map(t => Object.assign(Object.fromEntries(ids.map(k => [k, Math.max(0, t.hp[k][0] / t.hp[k][1])])), { foe: foe(t.hp) }))];
      const W = 560, H = 210, L = 38, B = 26, n = Math.max(P.length - 1, 1), x = i => L + i * (W - L - 16) / n, y = q => 10 + (1 - q) * (H - B - 10), g = sv('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': `${v} の体力のうごき ${RES[r.res]}` }); [0, .5, 1].forEach(k => g.append(sv('line', { x1: L, x2: W - 8, y1: y(k), y2: y(k), stroke: 'var(--grid)' }), sv('text', { x: L - 6, y: y(k) + 4, 'text-anchor': 'end' }, pc(k)))); const st = Math.ceil(n / 12); for (let i = 0; i <= n; i += st) g.append(sv('text', { x: x(i), y: H - 6, 'text-anchor': 'middle' }, i ? String(i) : '初め'));
      const h = sv('line', { y1: 6, y2: H - B, stroke: 'var(--ink2)', 'stroke-width': 1, visibility: 'hidden' }); g.append(h); [...ids, 'foe'].forEach(k => { g.append(sv('path', { d: P.map((q, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(q[k])).join(''), fill: 'none', stroke: WHO[k][1], 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), sv('circle', { cx: x(n), cy: y(P[n][k]), r: 4, fill: WHO[k][1], stroke: 'var(--card)', 'stroke-width': 2 })); });
      const ol = el('ol', {}, r.log.map((t, i) => entry(t, i))), pick = (e, i) => { h.setAttribute('x1', x(i)); h.setAttribute('x2', x(i)); h.setAttribute('visibility', 'visible'); show(e, [el('b', {}, i ? i + '巡目のあと' : 'はじまり'), ...[...ids, 'foe'].map(k => key(WHO[k][1], pc(P[i][k]), WHO[k][0]))]); if (i) { [...ol.children].forEach((c, z) => c.classList.toggle('on', z === i - 1)); const c = ol.children[i - 1]; ol.scrollTop = c.offsetTop - ol.offsetTop - 40; } };
      P.forEach((q, i) => { const w = (W - L - 16) / n; g.append(sv('rect', { x: x(i) - w / 2, width: w, y: 0, height: H, fill: 'transparent', tabindex: 0, 'aria-label': `${i}巡 ` + [...ids, 'foe'].map(k => WHO[k][0] + pc(q[k])).join(' '), on: { pointermove: e => pick(e, i), focus: e => pick(e, i), pointerleave: () => { hide(); h.setAttribute('visibility', 'hidden'); }, blur: hide } })); });
      box.push(el('div', {}, el('h3', {}, `${v}　${RES[r.res]}（${r.turns}巡）`), g)); logs.push(el('div', {}, el('h3', {}, `${v}　${RES[r.res]}（${r.turns}巡）`), ol));
    });
    $('#hp').replaceChildren(...box); $('#log').replaceChildren(...logs); legend('#lg-hp', Object.entries(WHO).filter(([k]) => duo || !['lotta', 'nils'].includes(k)).map(([, [t, c]]) => [c, t]));
  }
  const ACT = { smash: 'ハンマー', fire: 'イグ', cheer: '応援', guard: 'かばう', heal: '手当て', sneak: '不意打ち', look: 'ようすを見る', skip: '動けない', bump: '体当たり' }, KIND = { hit: 'こうげき', breath: '全体こうげき', charge: '力をためている', eat: '言葉を食べる', spore: '胞子', idle: 'なにもしない', skip: '動けない', eatfail: '食べそこねた' }, STOP = { stun: 'しびれ', bind: 'しばり', blind: '目つぶし', sleep: '眠り', ice: '氷', air: '宙に浮く', high: 'とどかない', lostsight: '見うしなう', fizzle: '不発', wake: '' };
  const ST = { fire: '火', wet: 'ぬれ', ice: '氷', shock: '雷', up: 'うき', light: '光', stone: '石', soft: 'やわらか', hurt: '傷', burnt: 'こげ', sleep: '眠り', hid: 'かくれ', heavy: '重い', cold: 'こごえ', vine: 'つる', drowsy: 'うとうと', slow: 'のろのろ', might: '力がわく', bind: '身うごき不可', stun: 'くらくら', blind: '目くらみ', guard: 'かばわれ', brace: '身がまえ', steady: '身がまえずみ', fizzle: '不発', awake: '目がさめた' };
  const state = t => { let a = 0, b = 0; Object.entries(t.hp).forEach(([k, q]) => { if (!(k in WHO)) { a += Math.max(0, q[0]); b += q[1]; } }); const st = t.now.map(q => { const [n, l] = q.split('：'), z = [...new Set(l.split(' '))].map(k => ST[k]).filter(Boolean); return z.length ? `${n}（${z.join('・')}）` : ''; }).filter(Boolean).join('　'); return el('p', {}, el('em', {}, '戦況'), ['fin', 'lotta', 'nils'].filter(k => t.hp[k]).map(k => `${WHO[k][0]} ${Math.max(0, t.hp[k][0])}/${t.hp[k][1]}`).join('　') + `　相手 ${a}/${b}` + (st ? '　' + st : '')); };
  function entry(t) {
    const line = (h, ...c) => el('p', {}, el('em', {}, h), ...c), f = t.fin, pals = t.pals.map(q => `${q.by === 'lotta' ? 'ロッタ' : q.by === 'nils' ? 'ニルス' : '呼びだし'}：${ACT[q.act] || q.act}${q.t ? ' ' + q.t : ''}`).join('　');
    return el('li', {}, el('p', { class: 'h' }, el('b', {}, `${t.t}巡`), `　声${t.v}${t.p2 ? '　第二段階' : ''}${t.s === 'watch' ? '　作戦：手を出さない' : ''}`),
      line('予告', t.plan.map(q => `${q.by} ${KIND[q.k] || q.k || '？'}${q.n ? ' ' + q.n : ''}${q.to ? ' → ' + q.to : ''}${q.stop ? `（${STOP[q.stop] || q.stop}）` : ''}`).join('／') || '–'),
      line('フィン', el('b', {}, f.k === 'cast' ? `「${f.say}」` : { breath: '息をつく', item: '道具', flee: 'にげる', skip: '動けない', none: '動けない' }[f.k] || f.k), f.k === 'cast' ? ` → ${f.to}${f.fly ? ' を ' + f.fly + ' へ' : ''}　${t.hits.map(h => /[−＋+]/.test(h.t) || !h.n ? h.t : h.n).join('／')}` : f.i ? ' ' + ({ pan: 'パン', drop: '声のドロップ', kona: 'めくらまし粉' }[f.i] || f.i) : ''),
      pals ? line('仲間', pals) : null, t.foes.length ? line('相手', t.foes.map(q => `${q.by} ${q.k === 'skip' ? '動けない' + (q.why ? `（${STOP[q.why] || q.why}）` : '') : KIND[q.k] || q.k}${q.t ? ' ' + q.t : ''}`).join('／')) : null, t.time.length ? line('とき', t.time.join('、')) : null, state(t));
  }

  // ---- だれの はたらきか ----
  const PART = [['フィンの呪文', r => r.dFin + r.dBurn, 'var(--s1)'], ['フィンが使った まわりのもの', r => r.dEnv, 'var(--s1)', 'hatch'], ['ロッタ', r => r.dLotta, 'var(--s2)'], ['ニルス', r => r.dNils, 'var(--s3)'], ['呼びだし・相手の自滅', r => r.dAlly + r.dSelf, 'var(--base)']];
  function share() {
    $('#t-share').textContent = `${NAME[S.id]}　だれのはたらきか`; legend('#lg-share', PART.map(([t, , c, k]) => [c, t, 'box ' + (k || '')]));
    $('#share').replaceChildren(...['P1', 'P2-ig', 'P4-attack', 'P5', 'P6'].map(p => el('div', { class: 'grp' }, ['V0', S.v].map(v => { const r = get(v, S.id, S.g, p), T = PART.reduce((a, q) => a + q[1](r), 0) || 1; return el('div', { class: 'bar' }, el('span', { class: 't' }, el('b', {}, v), ' ' + short(M.policies[p])), el('div', Object.assign({ class: 's', tabindex: 0, 'aria-label': PART.map(q => q[0] + pc(q[1](r) / T)).join(' '), on: hov(() => [el('b', {}, `${v}・${M.policies[p]}`), ...PART.filter(q => q[1](r) > 0).map(q => key(q[2], `${pc(q[1](r) / T)}（${Math.round(q[1](r))}）`, q[0]))]) }), PART.filter(q => q[1](r) > 0).map(q => el('i', { class: q[3] || '', css: { '--c': q[2], flex: q[1](r) + ' 1 0' } }))), el('span', { class: 'x' }, `フィン ${pc((PART[0][1](r) + PART[1][1](r)) / T)}　連携 ${Math.round(r.assist)}　防いだ ${Math.round(r.prevented)}`)); }))));
  }

  // ---- Lv × 装備 ----
  function levels() {
    const rows = LV.filter(r => r.id === S.id && r.p === S.lp); $('#t-lv').textContent = `${NAME[S.id]}　Lv と装備のちがい`; if (!rows.length) { $('#lv').replaceChildren(el('p', { class: 'sub' }, 'この表は、森の入口・谷の入口・カミナリジカ・よろい・リブラ・アクセル再戦4・カゲヒョウだけ計算しています。')); return; }
    const G = { weak: '見習いの杖と制服', init: '物語でもらう杖', std: 'ふつう', strong: 'その時点の最強', final: '第一章の最終' }; $('#lv').replaceChildren(...['V0', 'V4'].map(v => el('div', { class: 'scroll' }, el('h3', {}, `${v}　最低HP（％）`), el('table', { class: 'map' }, el('thead', {}, el('tr', {}, el('th', {}, ''), [3, 4, 5, 6, 7, 8, 9, 10].map(l => el('th', { scope: 'col' }, 'Lv' + l)))), el('tbody', {}, Object.keys(G).map(g => el('tr', {}, el('th', { scope: 'row' }, G[g]), [3, 4, 5, 6, 7, 8, 9, 10].map(l => { const r = rows.find(q => q.v === v && q.gear === g && q.lv === l), [c, t] = tone(1 - r.minFin); return el('td', {}, el('button', { type: 'button', css: { '--c': c, '--t': t }, 'aria-label': `${G[g]} Lv${l} 勝率${pc(r.win)}`, on: hov(() => [el('b', {}, `${G[g]}・Lv${l}`), key(COL[v], `勝率${pc(r.win)}・${r.turns}巡・最低HP${pc(r.minFin)}`, v)]) }, String(Math.round(r.minFin * 100)))); })))))))); // 横に V0・V4
  }
  draw(); addEventListener('scroll', hide, { passive: true });
})();
