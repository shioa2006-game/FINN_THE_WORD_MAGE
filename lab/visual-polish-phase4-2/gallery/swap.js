/* 研究室の「統合前」では新素材の登録と本編の Phase 4.2 描画を一緒に外す。
   「統合後」は本編の描画をそのまま通し、同じものに演出を二重にかけない。 */
const Swap42 = (() => {
  'use strict';
  const A = window.ObjectArt, V = A.vivid;
  let mode = 'new';
  function set(m) {
    if (m === mode) return;
    mode = m;
    A.vivid = m === 'new' ? V : undefined;
    for (const k of V.kinds) {
      if (m === 'new') A.SCALE[k] = V.SCALE[k];
      else delete A.SCALE[k];
    }
  }
  return { set, get mode() { return mode; } };
})();
