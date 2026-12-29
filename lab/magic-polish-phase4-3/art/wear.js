/* 状態の見た目の親方。1つの体について、どの状態を、どの順に、どの深さで描くかを決める。
   K.state(名前, { order, when, amount, rate, under, skin, over })
     when(s, e, view) … 描く強さ（0 なら描かない）。s は「共通の演出に任された旗」
     under / over     … (g, job, a) 体の奥／手前。a は 0〜1 の効き具合（かかり始めと消え際になめらかに変わる）
     skin             … (S, a, job) 体の面
     veil             … 環境物のうち、素材が自分で姿を描き切っている状態では面の処理をしない（既定 true）
   新しい状態は、この登録を1つ足せば全部の対象に効く。 */
(K => {
  'use strict';
  const { A } = K, { clamp } = A, { max, min } = Math, states = new Map(); let order = [], minds = new WeakMap(), clock = 0, count = 0;
  K.state = (name, o) => { states.set(name, { name, order: 50, rate: [.32, .26], ...o }); order = [...states.values()].sort((a, b) => a.order - b.order); };
  K.states = () => order.map(q => q.name);
  // 描き方を持っている対象か。影だけの七番目の塔など、体を描かないものは元の処理に任せる
  K.takes = e => e.kind !== 'shadow7' && e.d?.art !== 'none';
  K.mind = (e, t) => { let m = minds.get(e); if (!m) minds.set(e, m = { amt: {}, at: -9, born: t, seed: (e.no || e.seed || [...(e.id || e.kind || 'x')].reduce((q, c) => (q * 7 + c.charCodeAt(0)) % 97, 0)) + 1 }); return m; };
  /* 混み具合。変化している体が10を超えたら busy。縁の光の2本めから先や、火の粉の数を省く。7より減ったら戻す */
  K.busy = false;
  K.begin = (W, t) => { K.busy = count > (K.busy ? 7 : 10); count = 0; K.form.frame(); if (t < clock - .01) K.reset(); clock = t; };
  K.reset = () => { minds = new WeakMap(); K.busy = false; count = clock = 0; K.clearHits?.(); };

  /* 顔のある所。複数の顔や専用の姿を持つ体には台帳の割合を使う。 */
  function facesOf(e, k, h, p) {
    const f = k.face; if (!f) return [];
    if (typeof f === 'function') return f(e).map(q => q.map(v => v * h));
    return [p ? [p.x, p.y, f[2] * h] : [f[0] * h, f[1] * h, f[2] * h]];
  }
  K.wear = (g, e, { view, t, w, h, k = 1, lift = 0, paint }) => {
    K.stats.wear++; K.behind?.(g, e); const m = K.mind(e, t), s = view ? view.r.rest : e.s, veil = view ? view.r.veil : e.s, calm = K.calm(), gap = t - m.at, live = [];
    for (const q of order) {
      const want = q.when(s, e, view, w, h) || 0, now = m.amt[q.name] || 0; if (!want && !now) continue;
      // はじめて見る体と、しばらく描いていなかった体は、変化の途中を見せない
      let a = want ? 1 : 0; if (gap >= 0 && gap < .5 && !calm) a = want ? min(1, now + gap / q.rate[0]) : max(0, now - gap / q.rate[1]);
      m.amt[q.name] = a; if (want) { if (!m['on' + q.name]) m['on' + q.name] = gap < .5 ? t : t - 9; m['lv' + q.name] = want; } else if (!a) m['on' + q.name] = 0;
      if (a > 0) live.push([q, a]);
    }
    m.at = t; if (!live.length) return paint(g,m); count++;
    // 大勢が同時に変わったコマは、形の測定を数コマに分ける。順番を待つ間（長くて .1 秒）は元の姿のまま描く
    if (!m.form && gap < .5 && K.form.full()) { for (const [q] of live) { m.amt[q.name] = 0; m['on' + q.name] = 0; } return paint(g,m); }
    // 同じコマの奥・面・手前で輪郭の測定と補間を共有する。
    let shape;
    const mat = K.matter.of(e), job = { e, view, w, h, k, t, m, s, mat, calm, busy: K.busy, seed: m.seed, lift, faces: facesOf(e, mat, h, m.eyes), level: n => m['lv' + n] || 1, age: n => t - (m['on' + n] || t), get form() { return shape ||= K.form(job); },
      paint(q) {
        paint(q, m);
        // 面を塗る直前に更新する。大きく屈んだコマでも目と口をよける。
        if (m.eyes && job.faces.length === 1 && typeof mat.face !== 'function') {
          const f = job.faces[0];
          f[0] = m.eyes.x; f[1] = m.eyes.y;
        }
      }
    };
    if (K.debug?.under !== 0) for (const [q, a] of live) q.under?.(g, job, a);
    const skins = live.filter(([q]) => q.skin && (!view || veil[q.flag || q.name] || q.always));
    if (skins.length) K.skin(g, job, skins.map(([q, a]) => S => q.skin(S, a, job))); else job.paint(g);
    if (K.debug?.over !== 0) for (const [q, a] of live) q.over?.(g, job, a);
  };
  // 顔に重なるか。余白 r を足して調べる
  K.onFace = (job, x, y, r = 0) => job.faces.some(([a, b, q]) => (x - a) ** 2 + (y - b) ** 2 < (q + r) ** 2);
})(MagicArt);
