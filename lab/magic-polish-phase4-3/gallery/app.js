/* 操作画面。左右の舞台へ、同じ台本と同じ時刻を送る。時刻は、こちらの時計がただ1つの基準。
   片方が描き終わるまで次の時刻を送らないので、左右がずれない */
(() => {
  'use strict';
  const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
  const S = { tab: 'state', kind: 'mokujin', room: 'class', size: null, zoom: 'near', show: 'both', rate: 1, calm: false, fast: false, on: ['fire'], combo: 0, word: 'ig', neg: false, mix: 0, ev: 'burn', play: true, T: 0, len: 5 };
  const panes = {}, back = {}; let info = null, id = 0, wait = 0, last = 0;

  // ---- 選べるもの ----
  const ROOMS = { class: '教室', court: '中庭', village: '村', town: '町', forest: '森', library: '図書館', hill: '丘', gorge: '谷', hall: '広間', lounge: '談話室' };
  const STATES = [['fire', '火'], ['burnt', 'こげ'], ['shock', '雷'], ['wet', 'ぬれ'], ['cold', '冷え'], ['ice', '凍結'], ['up', '浮遊'], ['vine', 'つる'], ['flower', '花'], ['stone', '石化'], ['light', '光'], ['born', '命'], ['heavy', '重い'], ['soft', 'やわらかい'], ['dim', '光が消える'], ['hurt', 'きず'], ['pal', 'なかま'], ['sleep', '眠り']];
  // 魔法を順に唱えて、法則のとおりに起きる重なりと移り変わり
  const COMBOS = [['ぬれ＋雷', 'ak tor', 'yoroi', 'ぬれた相手には、雷が水にも走る'], ['浮遊＋火', 'ruf ig', 'barrel', '炎は体といっしょに上がる'], ['浮遊＋草', 'ruf sil', 'cow', '風の帯は、つるの外側を回る'], ['石化＋光', 'tera lumi', 'yoroi', '石の肌を残したまま光る'], ['命＋浮遊', 'vita ruf', 'bowl', '顔は体といっしょに動く'], ['ぬれ → 冷え', 'ak -ig', 'kaeru', 'ぬれていると凍る。氷は4.2の作画'], ['凍結 → 解除', 'ak -ig ig', 'mokujin', '氷がとけて、水が残る'], ['火 → 消火', 'ig ak', 'hokori', '炎が縮み、湯気が上がる'], ['草 → 成長', 'sil gran', 'cow', 'つるは体の大きさに合わせて太る'], ['拡大＋燃焼', 'gran ig', 'mokujin', '炎の数と高さが体に合う'], ['縮小＋浮遊', '-gran ruf', 'pumpkin', '小さい体では、風の輪も小さい'], ['火 → 影 → 戻る', 'ig nil -nil', 'cow', '影の間は炎を描かず、戻ると続きから'], ['石＋火 → 水', 'tera ig ak', 'rock', '赤く焼けて、水で割れる'], ['ぬれ＋雷＋光＋花', 'ak tor lumi sil', 'fin', '4つ重なっても、顔は読める']];
  const MIXES = [['ぬらして、雷', 'ak tor', 'yoroi', '水が電気を通し、まわりのぬれた相手にも走る'], ['水を凍らせる', 'ak -ig', 'kaeru', 'しずくが止まり、足もとから氷が閉じる'], ['石を熱して、飛ばす', 'tera ig vel', 'rock', '赤く焼けたまま、光の尾を引いて飛ぶ', 'mokujin'], ['熱い石に、水', 'tera ig ak', 'rock', '急に冷えて割れ、湯気が上がる'], ['浮かせて、落とす', 'ruf gran', 'yoroi', '風が抜けて、地面へ落ちる'], ['草木を大きく', 'sil gran', 'mokujin', 'つるが伸びてから、体ごと育つ'], ['物に命', 'vita', 'teacup', '光がしみこんで、目が開く'], ['凍らせて、くだく', 'ak -ig -sana', 'barrel', '氷だけが割れて散る'], ['火を水で', 'ig ak', 'hokori', '炎が消えて、湯気に変わる'], ['かくして、見せる', 'nil -nil', 'cow', '影へ沈み、光といっしょに戻る'], ['眠らせて、照らす', 'som lumi', 'dake', 'おだやかに、まぶたがほどける'], ['おだやかに解決する', 'som', 'hokori', '戦わずに済んだとき。緊張の輪がほどけ、あたたかい輪とハートになる', null, 'calm']];
  const NEG = { ruf: '重く', ig: '冷やす', ak: 'かわかす', gran: '小さく', som: '起こす', sil: '枯らす', tera: 'やわらかく', sana: 'こわす', vel: '止める', lumi: '暗く', ami: '離れる', tor: 'しずめる', vita: '命をもどす', nil: '見せる' };
  const SIZES = [[null, 'ふつう'], [0, '小'], [1, '中'], [2, '大'], [3, '特大']];

  // ---- 台本を作る ----
  function script() {
    const who = info.kinds.find(k => k[0] === S.kind) || info.kinds[0], subj = { kind: who[0], id: 'q', x: 860, y: 612 }; if (S.size !== null) subj.size = S.size;
    const spec = { room: S.room, only: ['fin'], subjects: [subj], calm: S.calm, fast: S.fast }, ev = []; let len = 5, note = '';
    const grown = { 0: .62, 1: 1, 2: 1.4, 3: 1.8 }[S.size] || 1, tall = who[4] * grown, wide = who[3] * grown, near = Math.min(3, Math.max(.8, 560 / Math.max(tall * 1.5, wide * .85)));
    const chant = (ids, words, fly, to) => { ev.push({ at: .3, do: 'cast', ids, words, fly, to }); return .3 + words.split(' ').length * (fly ? .95 : .55) + 2.2; };
    if (S.tab === 'state') { S.on.forEach(f => { ev.push({ at: .4, do: 'flag', id: 'q', f, v: 1 }); ev.push({ at: 3.6, do: 'flag', id: 'q', f, v: 0 }); }); note = `${who[1]}に、0.4 秒で付けて、3.6 秒で外します。体が元から持っている性質は、そのまま描きます。`; }
    if (S.tab === 'combo') { const c = COMBOS[S.combo]; ev.push({ at: .3, do: 'cast', ids: ['q'], words: c[1], fly: false }); c[1].split(' ').length > 2 && (len = 6); note = `${c[0]}：${c[3]}。唱える順は「${kana(c[1])}」。`; if (!S.combo || c) len = 1.2 + c[1].split(' ').length * .5 + 3; }
    if (S.tab === 'cast') { len = chant(['q'], (S.neg ? '-' : '') + S.word, true); note = `${kana((S.neg ? '-' : '') + S.word)}：杖に字が集まり、飛んで、当たり、変わるまで。長さは本編と同じです。`; }
    if (S.tab === 'mix') { const m = MIXES[S.mix]; if (m[4]) { spec.subjects.push({ kind: m[4], id: 'to', x: 1240, y: 606 }); } len = chant(['q'], m[1], true, m[4] ? 'to' : null); if (m[5]) { ev.push({ at: 2.1, do: 'accent', id: 'q', ev: m[5] }); len = 4.5; } note = `${m[0]}：${m[3]}。唱える順は「${kana(m[1])}」。`; }
    if (S.tab === 'ev') { const v = info.events?.find(q => q.ev === S.ev); (v?.pre || []).forEach(([f, x]) => ev.push({ at: .1, do: 'flag', id: 'q', f, v: x })); ev.push({ at: .7, do: 'ev', id: 'q', ev: S.ev }); (v?.post || []).forEach(([f, x]) => ev.push({ at: .7, do: 'flag', id: 'q', f, v: x })); len = 3; note = v ? `${v.name}（${v.ev}）　${v.cls}：${v.why}` : ''; }
    if (S.tab === 'room') { delete spec.only; spec.subjects = []; const w = (S.neg ? '-' : '') + S.word; ev.push({ at: .4, do: 'cast', ids: 'all', words: w, fly: true }); len = 5; note = `${ROOMS[S.room]}にいる全員へ、同時に${kana(w)}。`; }
    spec.cam = S.tab === 'room' || S.zoom === 'far' ? [] : S.tab === 'cast' || S.tab === 'mix' ? [S.tab === 'mix' && MIXES[S.mix][4] ? 900 : 700, -30, 1.35] : [860, 142 - tall * .62, near];
    if (S.zoom === 'far') spec.cam = []; S.len = len; $('#seek').max = len; $('#note').textContent = note; return { spec, events: ev };
  }
  const kana = list => list.split(' ').map(w => { const q = w.replace('-', ''), k = info.words.find(x => x[0] === q)?.[1] || q; return w[0] === '-' ? `ノン・${k}` : k; }).join('、');

  // ---- 左右を動かす ----
  const post = m => { wait = 0; for (const n of ['old', 'new']) if (S.show === 'both' || S.show === n) { wait++; panes[n].postMessage(m, '*'); } };
  const reload = (T = 0) => { S.T = T; const s = script(); post({ cmd: 'load', id: ++id, T, ...s }); mark(); };
  const go = T => { S.T = Math.min(S.len, Math.max(0, T)); post({ cmd: 'time', id: ++id, T: S.T }); };
  addEventListener('message', ({ data: m, source }) => {
    const n = m?.from; if (!n || source !== panes[n]) return; if (m.error) $('#note').textContent = 'うまく描けませんでした：' + m.error;
    if (m.ready) { back[n] = 1; info ||= m; if (back.old && back.new) { $('#wait').hidden = true; build(); reload(); requestAnimationFrame(tick); } return; }
    if (m.id === id) wait--;
  });
  function tick(now) {
    requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); last = now; if (wait > 0 || !S.play) return;
    if (S.T >= S.len - .001) { if ($('#loop').checked) reload(); else { S.play = false; mark(); } return; } go(S.T + dt * S.rate); show();
  }
  const show = () => { $('#clock').textContent = S.T.toFixed(2) + ' 秒'; $('#seek').value = S.T; };

  // ---- 部品 ----
  const seg = (sel, list, key, after = reload) => { const box = $(sel); box.replaceChildren(...list.map(([v, n]) => el('button', { type: 'button', textContent: n, onclick: () => { S[key] = v; after(); mark(); } }))); box.mark = () => [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', S[key] === list[i][0])); };
  const TABS = () => [['state', '状態変化'], ['combo', '重なりと移り変わり'], ...(info.events ? [['cast', '発動から結果'], ['mix', '複合魔法'], ['ev', '着弾の一覧']] : []), ['room', '場面で同時に']];
  const keys = (list, on, pick) => el('div', { className: 'keys' }, ...list.map(([v, a, b]) => { const e = el('button', { type: 'button', onclick: () => { pick(v); draw(); reload(); } }, a, ...(b ? [el('small', { textContent: b })] : [])); e.setAttribute('aria-pressed', on(v)); return e; }));
  const cards = (list, on, pick) => { const d = keys(list, on, pick); d.className = 'list'; return d; };
  const wordKeys = () => [el('h2', { textContent: '言葉' }), keys(info.words.filter(w => w[0] !== 'non').map(([w, k]) => [w, k, S.neg ? NEG[w] : null]), w => S.word === w, w => { S.word = w; }), el('p', { className: 'row' }, keys([[true, 'ノン（裏返す）']], () => S.neg, () => { S.neg = !S.neg; }))];
  function draw() {
    const box = $('#magic'), t = S.tab;
    if (t === 'state') box.replaceChildren(el('h2', { textContent: '状態（いくつでも重ねられます）' }), keys(STATES, v => S.on.includes(v), v => { S.on = S.on.includes(v) ? S.on.filter(q => q !== v) : [...S.on, v]; }), el('p', { textContent: '同時には起きない組み合わせも試せます。本編で起きる重なりは、次の「重なりと移り変わり」にあります。' }));
    if (t === 'combo') box.replaceChildren(el('h2', { textContent: '魔法を順にかける' }), cards(COMBOS.map((c, i) => [i, c[0], c[3]]), i => S.combo === i, i => { S.combo = i; S.kind = COMBOS[i][2]; }));
    if (t === 'cast' || t === 'room') box.replaceChildren(...wordKeys());
    if (t === 'mix') box.replaceChildren(el('h2', { textContent: '言葉を続けて唱える' }), cards(MIXES.map((c, i) => [i, c[0], c[3]]), i => S.mix === i, i => { S.mix = i; S.kind = MIXES[i][2]; }));
    if (t === 'ev') { const cls = [...new Set(info.events.map(q => q.cls))].sort(); box.replaceChildren(el('h2', { textContent: `着弾 ${info.events.length} 種` }), ...cls.flatMap(c => [el('h3', { textContent: c }), cards(info.events.filter(q => q.cls === c).map(q => [q.ev, q.name, q.why]), v => S.ev === v, v => { S.ev = v; const k = info.events.find(q => q.ev === v).on; if (k) S.kind = k; })])); }
    const box2 = $('#kinds'), top = box2.scrollTop; box2.replaceChildren(...[['person', '人物'], ['beast', '魔物・動物'], ['thing', '物・自然']].flatMap(([g, n]) => [el('h3', { textContent: n }), keys(info.kinds.filter(k => k[2] === g && k[3] < 900).map(k => [k[0], k[1]]), v => S.kind === v, v => { S.kind = v; })])); box2.scrollTop = top; mark();
  }
  function mark() { for (const b of $$('.seg')) b.mark?.(); $('#play').textContent = S.play ? '止める' : '再生'; $('#screens').dataset.show = S.show; [...$('#tabs').children].forEach((b, i) => b.setAttribute('aria-selected', TABS()[i][0] === S.tab)); $('#who').hidden = false; $('#room').value = S.room; show(); }
  function build() {
    seg('#rate', [[.1, '1/10'], [.25, '1/4'], [.5, '1/2'], [1, '等速']], 'rate', () => {}); seg('#show', [['old', '統合前'], ['new', '統合後'], ['both', '左右']], 'show', () => reload(S.T)); seg('#zoom', [['near', '拡大'], ['far', '本編の大きさ']], 'zoom', () => reload(S.T)); seg('#size', SIZES, 'size');
    $('#room').replaceChildren(...Object.entries(ROOMS).map(([k, n]) => el('option', { value: k, textContent: n }))); $('#room').onchange = e => { S.room = e.target.value; reload(); };
    $('#tabs').replaceChildren(...TABS().map(([k, n]) => { const b = el('button', { type: 'button', textContent: n, onclick: () => { S.tab = k; if (k === 'combo') S.kind = COMBOS[S.combo][2]; if (k === 'mix') S.kind = MIXES[S.mix][2]; draw(); reload(); } }); b.setAttribute('role', 'tab'); return b; }));
    $('#play').onclick = () => { S.play = !S.play; if (S.play && S.T >= S.len - .01) reload(); mark(); }; $('#again').onclick = () => { S.play = true; reload(); }; const step = d => { S.play = false; go(S.T + d); mark(); }; $('#back').onclick = () => step(-1 / 30); $('#fore').onclick = () => step(1 / 30);
    $('#seek').oninput = e => { S.play = false; go(+e.target.value); mark(); }; for (const k of ['calm', 'fast']) $('#' + k).onchange = e => { S[k] = e.target.checked; reload(); };
    const q = new URLSearchParams(location.hash.slice(1)); if (q.get('tab') && TABS().some(t => t[0] === q.get('tab'))) S.tab = q.get('tab'); if (q.get('kind')) S.kind = q.get('kind'); if (q.get('on')) S.on = q.get('on').split(','); if (q.get('ev')) S.ev = q.get('ev'); if (S.tab === 'combo' && !q.get('kind')) S.kind = COMBOS[0][2]; if (S.tab === 'mix' && !q.get('kind')) S.kind = MIXES[0][2];
    draw(); window.LabApp = { S, reload, go, draw, get info() { return info; }, get idle() { return wait <= 0; } };
  }
  const dpr = innerWidth < 760 ? .6 : Math.min(1, (innerWidth / 2) * devicePixelRatio / 1600 * 1.15).toFixed(2);
  for (const f of $$('figure')) { const n = f.dataset.pane, i = f.querySelector('iframe'); i.src = `stage.html?v=0.3.0&pane=${n}&dpr=${dpr}`; panes[n] = i.contentWindow; }
})();
