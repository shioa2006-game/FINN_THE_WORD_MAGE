/* 中庭の実際の舞台で測る。画面更新の間隔と、Canvas に命令を渡す時間を分ける。 */
window.Meter = (() => {
  'use strict';
  const frame = () => new Promise(requestAnimationFrame);
  const now = () => performance.now();
  const heap = () => performance.memory?.usedJSHeapSize ?? null;
  const digits = x => Math.round(x * 1000) / 1000;
  function stats(values) {
    const q = values.slice().sort((a, b) => a - b), n = q.length;
    const at = p => q[Math.ceil(p * n) - 1];
    return {
      mean: digits(q.reduce((a, b) => a + b, 0) / n),
      median: digits((q[(n - 1) >> 1] + q[n >> 1]) / 2),
      p95: digits(at(.95)), p99: digits(at(.99)), max: digits(q[n - 1])
    };
  }
  const memory = () => ({
    heap: heap(), sprites: RenderBench.keep.store.size,
    spriteBytes: RenderBench.keep.pixels * 4
  });
  // 各条件は前の画面の設定に依存させない。後半用の条件は自動計測からだけ呼ぶ。
  const cases = {
    back: ['B', 6, { people: false, objects: false }],
    things: ['C', 6, { people: false }],
    idle: ['D', 6, {}],
    walk: ['D', 6, { action: 'walk' }],
    talk: ['D', 6, { action: 'talk' }],
    cast: ['D', 6, { action: 'cast' }],
    six: ['D', 6, { count: 6 }],
    nine: ['D', 6, { count: 9 }],
    trunk: ['G', 22, { ui: true }],
    explore: ['E', 6, { ui: true }],
    dialogue: ['F', 12, { ui: true }],
    relay: ['D', 18, { action: 'relay' }],
    dusk: ['E', 6, { ui: true, dusk: true }],
    rise: ['I', 7, { story: 'rise', dusk: true, people: false, objects: false }],
    load: ['E', 6, { ui: true, layout: 'load', count: 9 }],
    many: ['H', 3, { ui: true }]
  };
  function state(key, way) {
    const [mode, , extra] = cases[key];
    const ids = key === 'many' ? ['stone', 'lotta', 'nils'] : ['stone'];
    return { mode, people: true, objects: true, ui: false, size: 145, count: 3,
      action: 'idle', layout: 'garden', spell: 'ruf', selected: ids, way,
      fx: { history: key === 'many' ? [{ at: 0, ids: ids.slice(), spell: 'ruf' }] : [] },
      dusk: false, story: 'shadows', t: 0, play: false, zoom: 1, dx: 0, dy: 0, compare: 'none', ...extra };
  }
  // 準備を先取りせず、状態変更の入口から操作可能になるまでを測る。
  async function enter(lab, key, { way = 'B', width, cold = false } = {}) {
    const input = state(key, way), options = { width, cold };
    const start = now();
    const metrics = await lab.apply(input, options);
    const elapsed = digits(now() - start);
    return { key, way, elapsed, metrics, ...memory(), width: lab.canvas.width, height: lab.canvas.height };
  }
  async function sample(lab, key, options = {}) {
    const { frames = 120, seconds = 0, warm = 8 } = options;
    const first = await enter(lab, key, options);
    const gap = [], js = [], marks = [], duration = cases[key][1];
    const before = { ...RenderBench.keep.meter }, known = new Map(RenderBench.keep.store);
    let moved, regenerated = 0, misses = before.misses;
    function checkCache() {
      const keep = RenderBench.keep;
      if (keep.meter.misses === misses) return;
      misses = keep.meter.misses;
      // 先読みされなかった絵の初回生成と、同じ鍵の絵の作り直しを区別。
      for (const [name, p] of keep.store) {
        if (known.has(name) && known.get(name) !== p) regenerated++;
        known.set(name, p);
      }
    }
    for (let i = 0; i < warm; i++) {
      await frame();
      lab.paint(0);
      checkCache();
    }
    const coldMiss = misses - before.misses;
    const base = { ...RenderBench.keep.meter };
    const mark = () => marks.push([js.length, heap()]);
    mark();
    const start = await frame();
    let prev = start;
    do {
      if (document.hidden) throw Error('画面が非表示になったため計測を中断しました。');
      const time = seconds ? ((prev - start) / 1000) % duration : js.length * duration / frames;
      const t0 = now();
      const result = lab.paint(time);
      js.push(now() - t0);
      if (result?.moving != null) moved = result.moving;
      checkCache();
      if (js.length % 180 === 0) mark();
      // 最後の1枚が重いときにも、その直後の待ちを含める。
      const next = await frame();
      gap.push(next - prev);
      prev = next;
    } while (seconds ? prev - start < seconds * 1000 : js.length < frames);
    mark();
    const diff = k => RenderBench.keep.meter[k] - base[k];
    const hits = diff('hits'), made = diff('misses'), direct = diff('direct'), n = hits + made + direct;
    const late = [33.3, 50, 100].map(ms => gap.filter(x => x > ms + 1e-6).length);
    return {
      ...first, moving: moved, frames: js.length, ms: digits(prev - start),
      fps: digits(js.length * 1000 / (prev - start)), gap: stats(gap), js: stats(js), late,
      cache: { coldMiss, hits, made, direct, evicted: diff('evicted'), regenerated,
        rate: n ? digits(hits * 100 / n) : null },
      end: memory(), marks
    };
  }
  // デモでは物語後半を除く。操作者が選んでいた条件と再生位置を戻す。
  async function run(lab, progress = () => {}) {
    const saved = JSON.parse(JSON.stringify(lab.s)), lines = [];
    const list = [['背景', 'back'], ['探索', 'explore'], ['9人', 'nine'],
      ['複数魔法', 'many'], ['探索', 'explore', 'C']];
    try {
      for (const [label, key, way = 'B'] of list) {
        const title = label + ' ' + way + '′';
        progress('計測中 ' + (lines.length + 1) + ' / ' + list.length + '　' + title);
        const r = await sample(lab, key, { frames: 60, warm: 5, way, cold: true });
        if (r.metrics.fallback) lines.push(title + '　画像取得失敗のため比較対象外');
        else lines.push(title + '　' + r.fps.toFixed(1) + ' fps\n準備込み ' + Math.round(r.elapsed) +
          ' ms ／ 間隔 p95 ' + r.gap.p95.toFixed(1) + ' ms ／ 最大 ' + r.gap.max.toFixed(1) + ' ms');
      }
      return lab.canvas.width + '×' + lab.canvas.height + '　各60枚\n' + lines.join('\n');
    } finally {
      await lab.apply(saved);
    }
  }
  return { run, sample, enter, memory };
})();
