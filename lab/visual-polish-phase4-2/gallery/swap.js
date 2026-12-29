/* 現行版と制作版の切り替え（Phase 4.2）。本編のファイルは書き換えず、実行中の接続だけを差し替える。
   ここで差し替えている所が、統合のときに本編側で変える所と1対1で対応する（INTEGRATION_GUIDE.md の表）。
     ① 11種の縮尺 A.SCALE      … 登録があれば、本編 js/objects.js の描画・選択・着弾・光源が素材側へ切り替わる
     ② 谷の橋と川 HV.lands      … paint / live / target
     ③ 人物・生き物の氷塊       … js/magic.js の surface の「氷」の分岐
     ④ 変化のつなぎ HV.objects.draw … 前の姿から次の姿へ。無くても絵は成り立つ
     ⑤ 地図の小さな風車 HV.propArt.windmill */
const Swap42 = (() => {
  'use strict';
  const H = window.HV, A = window.ObjectArt, V = A.vivid, was = { paint: H.lands.paint, live: H.lands.live, target: H.lands.target, surface: H.magic.surface, draw: H.objects.draw, plates: H.plates.paint, mill: H.propArt.windmill, anchor: H.magic.anchor, links: H.castArt.links };
  let mode = 'new';
  const set = m => {
    if (m === mode) return; mode = m; const on = m === 'new';
    for (const k of V.kinds) if (on) A.SCALE[k] = V.SCALE[k]; else delete A.SCALE[k];
    for (const [o, n] of hooks) { o[n[0]] = on ? n[1] : n[2]; }
  };
  const hooks = [];
  const hook = (o, name, fn) => { hooks.push([o, [name, fn, o[name]]]); if (mode === 'new') o[name] = fn; };
  // ③ 氷塊
  if (V.block4) hook(H.magic, 'surface', (c, obj, w, h, t) => { const s = obj.s; if (s.ice && (obj.kind === 'river' || obj.kind === 'bridge')) return was.surface(c, { ...obj, s: { ...s, ice: 0, wet: 0 } }, w, h, t); if (!s.ice) return was.surface(c, obj, w, h, t); V.block4(c, obj, w, h, t); was.surface(c, { ...obj, s: { ...s, ice: 0, wet: 0 } }, w, h, t); });
  // ② 橋と川
  if (V.gorge) {
    const Z = V.gorge, real = { hid: 0 }; let deep = false;
    // 背景には橋頭を焼き込まない。影だけのときと同じ「橋頭のない谷」を敷き、橋は毎コマ上に置く
    hook(H.plates, 'paint', (c, w, title) => { const b = !title && H.world.place === 'gorge' && !H.world.fighting && H.world.get('bridge'); if (!b) return was.plates(c, w, title); real.hid = b.s.hid; b.s.hid = 1; deep = true; try { was.plates(c, w, title); } finally { b.s.hid = real.hid; deep = false; } });
    hook(H.lands, 'live', (c, place, t, battle) => { const b = place === 'gorge' && !battle && H.world.get('bridge'); if (!b) return was.live(c, place, t, battle); if (deep) b.s.hid = real.hid; try { Z.live(c, { river: H.world.get('river'), bridge: b, slab: H.world.get('slab') }, t, { calm: V.calm(), falls: k => { const r = H.world.ents; H.world.ents = []; k.save(); k.beginPath(); k.rect(0, 0, 1600, 489); k.clip(); try { was.live(k, place, t, false); } finally { H.world.ents = r; k.restore(); } } }); } finally { if (deep) b.s.hid = 1; } });
    hook(H.lands, 'target', (x, y) => H.world.place !== 'gorge' || H.world.fighting ? null : Z.target(x, y, { bridge: H.world.get('bridge'), river: H.world.get('river') }));
  }
  // ②の続き：川と橋に重なる共通の炎と花を外す。湯は湯気で、花は橋の上の花で見せる（統合では js/stage.js の drawEnt の s を1か所変えるだけ）
  if (V.gorge) {
    const held = []; let own = null; const mine = e => e.d?.art === 'none' && (e.kind === 'river' || e.kind === 'bridge'), hide = (e, k) => { if (e.s[k]) { held.push([e.s, k, e.s[k]]); e.s[k] = 0; } }, back = () => { while (held.length) { const [s, k, v] = held.pop(); s[k] = v; } };
    hook(H.magic, 'anchor', (g, e) => { back(); own = null; was.anchor(g, e); if (mine(e)) { own = e; hide(e, 'flower'); hide(e, 'fire'); } });
    hook(H.castArt, 'links', (...a) => { back(); return was.links?.(...a); });
  }
  // ④ 変化のつなぎ
  if (V.shift) { hook(H.objects, 'draw', (c, e, t, view) => { const v = view || H.objects.info(e); if (!V.kinds.includes(v.k)) return was.draw(c, e, t, v); V.shift(c, e, v, t); }); H.swap = { reset: () => V.shift.reset() }; }
  // ⑤ 地図の小図
  if (A.kinds.windmill) hook(H.propArt, 'windmill', (g, o) => V.icon(g, 'windmill', o));
  return { set, get mode() { return mode; }, was };
})();
