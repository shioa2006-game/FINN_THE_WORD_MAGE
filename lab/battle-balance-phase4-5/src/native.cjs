/* 本編の「進行」まで そのまま動かす台。
 * fight.js・story.js・sides.js・play.js・places.js を 本物のまま読みこみ、絵・音・窓だけを 空の部品に差しかえる。
 *  使いみち 1) 戦闘の しつらえ（相手・まわりのもの・開幕の会話・リブラの段階移行）を、書き写さずに取り出す
 *           2) 速い計算（round.cjs）が、本物の進行と 同じ結果になるかを確かめる
 * 差しかえたもの：pen / audio / fx / magic / castArt / objects / ui / book / scenes / stage の描画部分。
 * 規則・台本・進行には 手を加えない。待ち時間は 0 にする。 */
const vm = require('vm'), { patched, raw } = require('./game.cjs');

// なにをしても なにも起きない部品
function hole(name) {
  const f = function () { return me; };
  const me = new Proxy(f, {
    get: (t, k) => k === 'then' ? undefined : k === Symbol.toPrimitive ? h => (h === 'string' ? '' : 0) : k === Symbol.iterator ? function* () { } : k === 'length' ? 0 : k === 'toString' ? () => '' : k in t && ['prototype'].includes(k) ? t[k] : (Object.prototype.hasOwnProperty.call(t, '$' + String(k)) ? t['$' + String(k)] : me),
    set: (t, k, v) => { t['$' + String(k)] = v; return true; }, has: () => true, apply: () => me, construct: () => me,
  });
  return me;
}
// 窓の中の ボタンだけを まねる
function sheet(html) {
  const made = {}, find = s => {
    const m = /\[data-([a-z]+)(?:="?([^"\]]+)"?)?\]/.exec(s); if (!m) return [];
    const key = m[1] + '=' + (m[2] || '*'); if (made[key]) return made[key]; const out = [];
    const re = new RegExp('data-' + m[1] + '(?:="([^"]*)")?', 'g'); let q;
    while ((q = re.exec(html))) if (!m[2] || q[1] === m[2]) out.push({ dataset: { [m[1]]: q[1] || '' }, disabled: false, onclick: null, click() { this.onclick && this.onclick({ stopPropagation() { } }); } });
    return (made[key] = out);
  };
  const o = { html, hidden: false, innerHTML: html, classList: { add() { }, remove() { }, toggle() { } }, close() { }, querySelector: s => find(s)[0] || hole(), querySelectorAll: s => find(s) };
  return o;
}

class Lost extends Error { }
class Stuck extends Error { } // 決着がつかないまま 巡が進みつづけた（全員が眠ったまま など）

/* opts: { variant, state(HV) … 開始時の HV.S を ととのえる } */
function open(opts) {
  opts = opts || {}; const { patches, main, at } = opts.variant || {};
  const win = { console, Math, JSON, performance: { now: () => 0 }, setTimeout: f => { Promise.resolve().then(f); return 0; }, clearTimeout() { }, requestAnimationFrame() { return 0; }, addEventListener() { }, localStorage: { getItem: () => null, setItem() { } }, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1 };
  win.window = win; win.document = { querySelector: () => hole(), querySelectorAll: () => [], createElement: () => hole(), addEventListener() { }, body: hole() }; win.HV = {};
  const ctx = vm.createContext(win), run = f => vm.runInContext(patched(f, patches, main, at), ctx, { filename: 'js/' + f });
  ['core.js', 'lexicon.js', 'laws.js', 'battle.js', 'bestiary.js', 'gear.js', 'things.js', 'react.js', 'places.js'].forEach(run);
  const HV = ctx.HV, api = { HV, log: [], act: null, onRound: null };
  if (opts.variant && opts.variant.setup) opts.variant.setup(HV);
  // 空の部品
  HV.noSave = 1; HV.pen = hole(); HV.fx = hole(); HV.magic = hole(); HV.castArt = hole(); HV.objects = hole(); HV.book = hole(); HV.chars = hole(); HV.beastArt = hole(); HV.propArt = hole(); HV.inlay = hole(); HV.plates = hole();
  HV.scenes = {}; Object.keys(HV.places).forEach(k => { HV.scenes[k] = { name: k, bgm: '' }; });
  HV.audio = { se: n => { if (n === 'lose') throw new Lost('まけ'); }, play() { }, stop() { }, start() { }, word() { }, now: '' };
  // 舞台：本物の stage.js から「世界」の部分だけを使う
  const st = raw('stage.js', main, at), i = st.indexOf('  // ---- 世界 ----'), j = st.indexOf('})();', i); if (i < 0 || j < 0) throw new Error('stage.js の「世界」の部分が 見つからない');
  HV.stage = Object.assign(Object.create(null), { cam: {}, move: (e, x, y) => { if (e) { e.x = x; e.y = y; } return Promise.resolve(); }, look() { }, snap() { }, poke() { }, body: () => ({ cx: 0, cy: 0, w: 1, h: 1, f: 0 }), box: () => ({ x: 0, y: 0, w: 1, h: 1 }), head: () => ({ x: 0, y: 0 }), pt: () => ({ x: 0, y: 0 }), dim: () => [1, 1], resize() { }, t: 0 });
  HV.world = { ents: [], place: '', scene: null };
  vm.runInContext(`(function(){const HV=window.HV,W=HV.world,G=HV.stage,L=HV.laws;\n${st.slice(i, j)}\n})()`, ctx, { filename: 'js/stage.js#世界' });
  // 呪文の盤・会話・窓
  HV.sp = { who: null, fx: [], to: null, focus: 'fx', marks: [] };
  const U = HV.ui = Object.assign(Object.create(null), { history: [], esc: s => s, log: t => { api.said && api.said.push([].concat(t).join('／')); }, say() { }, tip() { }, toast() { }, hush() { }, closeCard() { }, clearSpell() { HV.sp.who = null; HV.sp.fx = []; HV.sp.to = null; }, talkClose() { }, badge() { }, fade: async () => { }, title: async () => { }, line: async () => { }, ask: async () => opts.answer || 0, show: async f => f(), remember() { }, card() { }, targets: () => HV.laws.targets(HV.world.ents, HV.sp.who), spell: () => ({ who: HV.sp.who, fx: HV.sp.fx.slice(), to: HV.sp.to }), needTo: () => false });
  U.hasPartner = b => b.ents.some(e => e.side === 'a' && e.id !== 'fin');
  U.modal = html => (api.sheet = sheet(html));
  U.refresh = () => {
    if (!HV.world.fighting || HV.lock || !HV.bt || api.busy) return; const b = HV.bt, fin = HV.battle.get(b, 'fin'); if (!fin || fin.s.sleep || fin.s.ice) return;
    api.busy = 1; Promise.resolve().then(() => {
      api.busy = 0; if (!HV.world.fighting || HV.bt !== b || HV.lock) return;
      // Phase 4.7 以降は単独戦に「作戦」がない。両方で開ける「どうぐ」で手番を確認する。
      api.sheet = null; HV.fight.side('item'); if (!api.sheet) return;
      give(api.act ? api.act(b) : { k: 'breath' });
    });
  };
  const give = a => {
    const F = HV.fight; if (a.stance && a.stance !== HV.bt.stance) { F.side('party'); api.sheet.querySelectorAll('[data-i]').find(q => q.dataset.i === a.stance).click(); }
    if (a.k === 'cast') F.cast(a.sp); else if (a.k === 'breath') F.side('breath'); else if (a.k === 'item') { F.side('item'); api.sheet.querySelectorAll('[data-i]').find(q => q.dataset.i === a.i).click(); } else if (a.k === 'flee') { F.side('flee'); api.sheet.querySelector('[data-y]').click(); }
  };
  ['play.js', 'fight.js', 'story.js', 'sides.js'].forEach(run);
  HV.auto = 1; HV.S = HV.newState(); if (opts.state) opts.state(HV);
  /* 戦闘を ひとつ 最後まで。start(HV) … 本編の どの入口から始めるか */
  api.fight = async (start, act) => {
    let res = null, last = null; api.act = b => { last = b; return act(b); }; const f0 = HV.fight.start; api.cfg = null;
    HV.fight.start = async cfg => { api.cfg = cfg; const r = await f0(cfg); res = r; return r; };
    const B = HV.battle, c0 = B.create, e0 = B.endRound, cap = opts.cap || 80; B.create = q => { const b = c0(q); last = b; api.created = q; return b; };
    B.endRound = b => { if (b.turn >= cap) throw new Stuck('とまらない'); return e0(b); };
    try { await start(HV); } catch (e) { if (e instanceof Lost) res = 'lose'; else if (e instanceof Stuck) res = 'stuck'; else throw e; HV.lock = 0; } finally { HV.fight.start = f0; B.create = c0; B.endRound = e0; }
    return { res, b: last };
  };
  return api;
}
module.exports = { open, hole };
