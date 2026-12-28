/* 受け渡し口（Phase 3.0-F）。この工程の art/ を全部読んだ最後に読み込む。
   名前と引数は 3.0-D・3.0-E のまま。増えたのは次の指定だけで、渡さなければ通常の絵になる。
     paint の o.dark  … 夜・暗い部屋。左上の縁に細い光
     paint の o.small … 画面上で小さい。目安は A.isSmall(1単位あたりの画面の画素数)
     paint の o.deep  … 岩の深い割れ目（背景用の姿）を、選べる岩にも使う
   どれも form に含めて保存の鍵になるので、昼と夜の絵が混ざることはない。 */
(A => {
  'use strict';
  const K = A.kinds, Z = A.before, { min } = Math, N = A.nature, NATURE = { rock: 1, stone: 1, bush: 1, log: 1 };
  const words = s => new Set(String(s || '').split('+').filter(Boolean)), has = (o, k) => words(o.state).has(k);

  // ---- 状態の旗 → 素材の姿 ----
  /* 自然物。上から「もとの姿」を1つ選び、凍結・ぬれ・ひび・発光を重ねる。重ねた旗は共通演出へ渡さない。
     しずく(wet)と炎(fire)だけは、動く演出なので rest に残す */
  const FORM = {
    rock: [['hot', s => s.fire, ['fire', 'burnt']]], stone: [['hot', s => s.fire, ['fire', 'burnt']]],
    bush: [['stone', s => s.stone, ['stone', 'flower']], ['burnt', s => s.burnt || s.fire, ['burnt', 'flower']], ['bloom', s => s.flower, ['flower']]],
    log: [['stone', s => s.stone, ['stone', 'flower']], ['fire', s => s.fire, ['burnt', 'flower']], ['burnt', s => s.burnt, ['burnt', 'flower']], ['bloom', s => s.flower, ['flower']]]
  };
  A.resolve = (kind, s = {}, extra = {}) => {
    if (!NATURE[kind]) {
      const r = Z.resolve(kind, s, extra); if (!K[kind] || kind === 'tree') return r; const st = words(r.state), cut = (...k) => k.forEach(q => { delete r.rest[q]; delete r.veil[q]; }); r.rest = { ...r.rest }; r.veil = { ...r.veil }; st.delete('normal');
      // 石や焦げの姿の上から凍ったとき。氷塊にせず、その姿のまま霜を付ける
      if (st.has('stone')) cut('burnt'); // 石になった物は、焦げ色を重ねない
      if (r.rest.ice) { st.add('ice'); cut('ice', 'wet'); st.delete('wet'); }
      if (kind === 'pot' && st.has('ice') && s.flower) { st.add('bloom'); cut('flower'); } // 咲いたまま凍る。花壇と同じ扱い
      if (r.rest.light) { st.add('aglow'); cut('light'); }
      return { ...r, state: [...st].join('+') || 'normal' };
    }
    const rest = { ...s }, veil = { ...s }, st = [], cut = (...k) => k.forEach(q => { delete rest[q]; delete veil[q]; }), hit = FORM[kind].find(r => r[1](s)); if (kind === 'rock' || kind === 'stone') cut('stone'); if (extra.pale && kind !== 'rock' && kind !== 'stone') st.push('pale'); else if (hit) { st.push(hit[0]); cut(...hit[2]); if (hit[0] === 'stone') cut('burnt'); }
    if (s.ice) { st.push('ice'); cut('ice', 'wet'); } else if (s.wet && !s.fire) { st.push('wet'); delete veil.wet; } if (s.hurt) { st.push('hurt'); cut('hurt'); } if (s.light) { st.push('aglow'); cut('light'); }
    return { state: st.join('+') || 'normal', up: !!s.up, rest, veil };
  };

  // ---- 仕上げを重ねる ----
  const dress = (kind, T) => (c, G, o = {}) => {
    const st = words(o.state), form = words(o.form), nat = NATURE[kind], ice = st.has('ice') && A.frost.SPEC[kind], petri = !nat && st.has('stone'), wet = nat && st.has('wet'), glow = st.has('aglow'), shut = form.delete('dark'), lit = glow || kind !== 'pole' && T.lights && T.lights(G, o).length > 0, dark = shut && !lit, /* 自分で光っている物には、空の色の縁を付けない。街灯は柱が暗いままなので付ける */ small = form.delete('small'), q = { ...o, lod: small ? min(o.lod ?? 2, 1) : o.lod, form: [...form].join('+') || undefined }, paint = nat ? (g, p) => N[kind](g, G, p) : (g, p) => A.craft.draw(kind, g, G, p);
    if (!ice && !wet && !glow && !dark && !small && !petri) return paint(c, q);
    A.studio(c, T.reach && o.up ? T.reach : T.box(G, o), S => {
      const p = S.page(0); paint(p.g, q); if (petri) A.light.petrify(S, p, kind, G, q); const bare = [...st].filter(k => k !== 'ice').join('+') || 'normal';
      if (ice) A.frost.apply(S, p, kind, G, { ...o, lod: q.lod }, nat ? null : g => paint(g, { ...q, state: bare }));
      if (wet) N.wet(S, p, kind, G, q); if (glow) A.light.aglow(S, p, kind, G, o); if (dark) A.light.dark(S, p, kind, G, o); if (small) A.light.small(S, p, kind, G, o, dark); return p;
    });
  };
  /* 割れた姿と氷がはみ出すぶんの余白 [左, 右, 上, 下]。保存の仕組みは状態を知らずに範囲だけで切り取るので、
     いちばん大きい姿に合わせる。検査(form)が、足りないときに知らせる */
  const ROOM = { bush: [0, 8, 0, 9], log: [0, 4, 0, 0], pole: [3, 0, 0, 0], cart: [3, 0, 0, 0], barrels: [9, 0, 0, 3], chair: [4, 3, 7, 0], book: [3, 2, 0, 6], bookpile: [5, 6, 0, 2], pot: [0, 0, 0, 3], basket: [4, 0, 8, 3], trunk: [5, 0, 3, 0], flowerbed: [11, 4, 7, 0], broom: [0, 0, 0, 3], rlamp: [0, 0, 3, 4], ladder: [0, 9, 3, 0], candle: [0, 0, 0, 4] };
  const SOFT = { rlamp: .6 }; // 夜の床で白くとばないよう、まわりへの光だけを弱める。硝子の中の明るさは変えない
  // 形を作る関数へは、夜・小さい表示・深い割れ目の札を外して渡す。木の樹形や、低いろうそくの指定と取り違えないため
  const plain = o => { if (!o || !o.form) return o; const f = words(o.form); let cut = false; ['dark', 'small', 'deep'].forEach(k => { cut = f.delete(k) || cut; }); return cut ? { ...o, form: f.size ? [...f].join('+') : undefined } : o; };
  for (const kind in Z.kinds) { const T = Z.kinds[kind]; if (!T.draw) continue; const shape = (seed, o) => T.shape(seed, plain(o)); if (kind === 'tree') { K.tree = { ...T, shape }; continue; } K[kind] = { ...T, shape, box: (G, o) => { const b = T.box(G, o), m = ROOM[kind]; return m ? { x0: b.x0 - m[0], x1: b.x1 + m[1], y0: b.y0 - m[2], y1: b.y1 + m[3] } : b; }, draw: dress(kind, T), lights: (G, o = {}) => [...(T.lights ? T.lights(G, o).map(l => SOFT[kind] ? { ...l, al: l.al * SOFT[kind] } : l) : []), ...(has(o, 'aglow') ? [A.light.source(kind, G, o)] : [])] }; }

  // ---- 描く ----
  const tokens = o => { const f = words(o.form); ['dark', 'small', 'deep'].forEach(k => { if (o[k]) f.add(k); }); return f.size ? [...f].join('+') : undefined; };
  A.paint = (c, kind, seed, o = {}) => Z.paint(c, kind, seed, o.dark || o.small || o.deep ? { ...o, form: tokens(o) } : o);
  // 1単位が画面の何画素か。これより小さければ small を渡す（つまみの往復でちらつかないよう、戻るときは .8 まで待つ）
  A.isSmall = (scale, now = false) => scale < (now ? .8 : .7);
  /* 2つの姿の間をなめらかにつなぐ（凍っていく・とけていく・光が消える）。u は 0〜1。
     霜の姿はもとの形を変えないので、保存した2枚を重ねるだけで足りる。割れる・咲く変化には使わない */
  A.blend = (c, kind, seed, a, b, u) => { if (u <= 0) return A.paint(c, kind, seed, a); if (u >= 1) return A.paint(c, kind, seed, b); const icy = o => /ice/.test((o.state || '') + (o.form || '')), melt = icy(a) && !icy(b); /* 氷のない絵を下に敷き、氷の絵だけを濃くしたり薄くしたりする。逆に重ねると、足もとの氷が最後まで残る */ A.paint(c, kind, seed, melt ? b : a); c.save(); c.globalAlpha *= melt ? 1 - u : u; A.paint(c, kind, seed, melt ? a : b); c.restore(); };
  A.releaseF = '3.0-F';
})(ObjectArt);
