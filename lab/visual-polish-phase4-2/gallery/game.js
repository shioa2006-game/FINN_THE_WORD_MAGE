/* 本編の舞台を研究室の中で動かす（Phase 4.2）。
   場面を作り、時刻を1コマずつ進め、「統合前」と「統合後」を同じ時刻で描く。画面の部品（index.html の操作盤）は view.js にある */
const Lab = (() => {
  'use strict';
  const H = window.HV, A = window.ObjectArt, V = A.vivid, W = H.world, G = H.stage, L = H.laws, X = H.fx;
  const ROOMS = { village: 'v1', court: 'a1', hall: 'c1', class: 'k1', hill: 'h1', town: 't1', library: 'l2', greenhouse: 'g1', lounge: 'n1', forest: 'f1', gorge: 'r1', ruin1: 'i1', ruin2: 'b1' };
  H.noSave = 1; G.stop = true; H.opts.calm = 0;
  document.querySelector('.ttl')?.remove();
  H.ui.toast = () => {}; H.ui.log = () => {}; // 研究室では、できごとの文を舞台の外に出す
  const view = document.querySelector('#view'), state = { room: '', step: '', drops: [], t0: 2.25 };

  /* 場面を作る。step を 'zz' にすると、物語が進んだあとの自由な状態になる */
  function scene(room, { step = ROOMS[room], drop = [], t = 2.25, time } = {}) {
    const free = step === 'zz', s = H.S = H.newState();
    Object.assign(state, { room, step, drops: drop, t0: t });
    s.place = room; s.step = step; s.phase = H.story.steps.find(q => q.id === step)?.ph; s.words = H.WORD_ORDER.slice();
    if (free) Object.assign(s.f, { nil: 1, sel: 1 });
    H.lock = 0; X.clear(); W.build(room); if (!free) H.story.dress(); drop.forEach(W.drop);
    if (time) G.time = time;
    G.t = t; G.look(); G.resize(); G.snap(); V?.shift.reset(); draw(.05); return W.ents.map(e => e.id);
  }
  const words = list => (list || '').split(' ').filter(Boolean).map(w => ({ w: w.replace('-', ''), neg: w[0] === '-' }));
  // 演出なしで、すぐに状態だけを変える
  const apply = (id, list) => words(list).map(k => L.apply(W.get(id), k, {}));
  // 本編と同じ着弾の演出つき。戻り値は起きたできごとの名前
  async function cast(id, list) { const out = []; for (const k of words(list)) { const e = W.get(id); if (!e) continue; const r = await H.play.applyWord([e], k, null); out.push(...r.map(q => q.ev)); if (r[0]?.ev === 'regain') G.flash = .35; } return out; }

  /* 1コマ。dt だけ時刻を進めて、いまの組（統合前か統合後）で描く */
  const draw = dt => { G.t += dt; G.draw(dt); };
  const frames = (n = 1, dt = .05) => { for (let i = 0; i < n; i++) draw(dt); };
  /* 同じ時刻のまま、両方を描いて受け取る。進めるのは1度だけなので、2枚の時計はずれない */
  function both(dt, take) { G.t += dt; for (const [i, mode] of ['old', 'new'].entries()) { Swap42.set(mode); G.draw(i ? 0 : dt); take(mode, view); } }
  // 舞台の座標の四角を、#view の画素の四角へ
  function rect(x, y, w, h) { const a = G.screen(x, y), b = G.screen(x + w, y + h), k = view.width / G.view.w; return [a.x * k, a.y * k, (b.x - a.x) * k, (b.y - a.y) * k]; }
  // 撮影用。中心 (cx,cy)・幅 w・高さ h の範囲を q 倍で切り出した画像の文字列
  function crop(cx, cy, w, h, q = 2) { const [x, y, a, b] = rect(cx - w / 2, cy - h / 2, w, h), cv = document.createElement('canvas'); cv.width = Math.round(w * q); cv.height = Math.round(h * q); const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(view, x, y, a, b, 0, 0, cv.width, cv.height); return cv.toDataURL('image/png'); }
  return { H, A, W, G, ROOMS, view, state, scene, apply, cast, words, draw, frames, both, rect, crop };
})();
