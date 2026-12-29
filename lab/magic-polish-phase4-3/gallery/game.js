/* 本編の舞台を研究室の中で動かす（Phase 4.3）。場面と対象を作り、時刻を1コマずつ進め、旧版と新版を同じ時刻で描く。
   画面の部品は app.js（操作）と pane.js（左右それぞれの画面）にある。gallery/ は研究室だけのもので、本編には持ち込まない */
const Lab = (() => {
  'use strict';
  const H = window.HV, K = window.MagicArt, W = H.world, G = H.stage, L = H.laws, X = H.fx;
  const ROOMS = { village: 'v1', court: 'a1', hall: 'c1', class: 'k1', hill: 'h1', town: 't1', library: 'l2', greenhouse: 'g1', lounge: 'n1', forest: 'f1', gorge: 'r1', ruin1: 'i1', ruin2: 'b1' };
  H.noSave = 1; G.stop = true; H.opts.calm = 0;
  document.querySelector('.ttl')?.remove();
  H.ui.toast = () => {}; H.ui.log = () => {}; H.audio.se = () => {}; // できごとの文と音は、研究室の外に出さない
  const view = document.querySelector('#view'), hud = { over: H.ui.over, under: H.ui.under };
  const bare = on => { H.ui.over = on ? null : hud.over; H.ui.under = on ? null : hud.under; };

  // 場面を作る。step を 'zz' にすると、物語が進んだあとの自由な状態になる
  function scene(room, { step = 'zz', t = 2.25, time, only } = {}) {
    const free = step === 'zz', s = H.S = H.newState(); s.place = room; s.step = step; s.phase = H.story.steps.find(q => q.id === step)?.ph; s.words = H.WORD_ORDER.slice(); if (free) Object.assign(s.f, { nil: 1, sel: 1, ruinlit: 1 });
    H.lock = 0; X.clear(); W.build(room); if (!free) H.story.dress(); if (time) G.time = time; if (only) for (const e of [...W.ents]) if (!only.includes(e.id)) W.drop(e.id);
    G.t = t; G.look(); G.resize(); G.snap(); K.reset(); H.objects && window.ObjectArt.vivid?.shift.reset(); draw(.05); return W.ents.map(e => e.id);
  }
  const words = list => (list || '').split(' ').filter(Boolean).map(w => ({ w: w.replace('-', ''), neg: w[0] === '-' }));
  // 演出なしで状態だけを変える
  const apply = (id, list) => words(list).map(k => L.apply(W.get(id), k, {}));
  // 対象を1つ足す。kind は本編の台帳の名前
  const add = (kind, id, x, y, o) => W.add(H.thing(kind, id, x, y, { plan: null, temp: 1, ...o }));
  // 本編と同じ唱え方（発動 → 飛翔 → 着弾）。時計は呼び出し側が進める
  const cast = async (ids, list, { fly = true, to = null } = {}) => { const T = ids.map(W.get).filter(Boolean), out = [], L2 = words(list), f = W.get('fin'); if (f && fly) f.cast = 1; for (const [i, k] of L2.entries()) { if (fly) await H.play.fly(k.w, T, k.neg); const r = await H.play.applyWord(T, k, to); out.push(...r.map(q => q.ev)); if (i < L2.length - 1) await H.wait(430); } if (f) f.cast = 0; Lab.last = out; return out; };

  const draw = dt => { G.t += dt; G.draw(dt); };
  const frames = (n = 1, dt = .05) => { for (let i = 0; i < n; i++) draw(dt); };
  const mode = m => { K.on = m !== 'old'; };
  // 同じ時刻のまま両方を描いて受け取る。時計を進めるのは1度だけ
  function both(dt, take) { G.t += dt; for (const [i, m] of ['old', 'new'].entries()) { mode(m); G.draw(i ? 0 : dt); take(m, view); } }
  function rect(x, y, w, h) { const a = G.screen(x, y), b = G.screen(x + w, y + h), k = view.width / G.view.w; return [a.x * k, a.y * k, (b.x - a.x) * k, (b.y - a.y) * k]; }
  /* ---- 台本 ---- 場面と、いつ何が起きるかを書いた表。どの時刻へも移れる（戻るときは最初から進め直す）。乱数も決まっているので、何度見ても同じ動き
     spec   … { room, time, only, subjects:[{kind,id,x,y,size,flip,s}], cam:[x,y,z], calm }
     events … [{ at, do:'cast', ids, words, fly } | { at, do:'flag', id, f, v } | { at, do:'ev', id, ev }] */
  const film = { spec: null, events: [], T: 0, next: 0 };
  function load(spec, events = film.events) {
    film.spec = spec; film.events = [...events].sort((a, b) => a.at - b.at); film.T = 0; film.next = 0; Clock.start(spec.seed || 7); H.opts.calm = spec.calm ? 1 : 0; H.opts.fast = spec.fast ? 1 : 0;
    scene(spec.room || 'class', { only: spec.only, time: spec.time, t: 2.25 }); for (const q of spec.subjects || []) { const e = W.get(q.id) || add(q.kind, q.id, q.x, q.y); if (q.x !== undefined) { e.x = q.x; e.y = q.y; } if (q.size !== undefined) e.size = q.size; if (q.flip) e.flip = 1; e._k = G.scaleOf(e); e._h = undefined; Object.assign(e.s, q.s); }
    G.look(...(spec.cam || [])); G.snap(); for (let i = 0; i < 3; i++) G.draw(.03);
  }
  function fire(q) { const e = q.id && W.get(q.id); if (q.do === 'cast') cast(q.ids === 'all' ? W.ents.filter(x => x.id !== 'fin' && !x.gone && !x.s.hid).map(x => x.id) : q.ids, q.words, { fly: q.fly !== false, to: q.to }); else if (q.do === 'flag' && e) { if (q.f === 'size') e.size = q.v; else e.s[q.f] = q.v; } else if (q.do === 'ev' && e) X.ev(q.ev, H.objects.impact(e)); else if (q.do === 'accent' && e) H.magic.accent(q.ev, G.body(e)); }
  async function to(T, step = 1 / 30) { if (T < film.T - 1e-4) load(film.spec, film.events); while (film.T < T - 1e-4) { while (film.next < film.events.length && film.events[film.next].at <= film.T + 1e-4) fire(film.events[film.next++]); const d = Math.min(step, T - film.T); await Clock.run(d * 1000); film.T += d; G.t += d; G.draw(d); } }
  return { H, K, W, G, ROOMS, view, scene, apply, add, cast, words, draw, frames, both, mode, rect, bare, film, load, to };
})();
