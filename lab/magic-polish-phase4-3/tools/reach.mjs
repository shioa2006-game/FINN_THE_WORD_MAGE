/* 魔法の法則（js/laws.js）で実際に成立する状態の組み合わせを、全対象・全部の言葉について数え上げる。
   node tools/reach.mjs        数と、同時に成立しない状態の対を表示し、一覧を tmp/magic-lab/reach.json に書く（検査で使う）
   なかま（アミ）とかくす（ニル）は、ほかの性質を変えず、ほかからも変えられないので外してある */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
import vm from 'node:vm';

const ROOT = new URL('../../../', import.meta.url), F = 'fire wet ice up heavy light stone cold soft vine flower burnt born dim hurt shock sleep plant life move'.split(' ');
const DEEP = { fire: 2, up: 2, light: 2 }; // 段階のある性質。火の3段目は2段目と同じ絵なので分けない
const RULE = 'person fixed water fluff flyer min max wheel bag noGrow noSize stoneArmor weak wary tough trueFriend soft'.split(' ');
const CAP = 25000;
function game() {
  const box = { console }; box.window = box.globalThis = box; vm.createContext(box);
  for (const f of ['core', 'lexicon', 'laws', 'battle', 'bestiary', 'gear', 'things']) { try { vm.runInContext(readFileSync(new URL(`js/${f}.js`, ROOT), 'utf-8'), box); } catch (e) { if (['laws', 'things', 'lexicon'].includes(f)) throw e; } }
  return box.HV;
}
const HV = game(), L = HV.laws, words = HV.WORD_ORDER.filter(w => !['non', 'ami', 'nil'].includes(w)).flatMap(w => [{ w, neg: false }, { w, neg: true }]);

function walk(kind) {
  const d = HV.thing(kind, 'q', 800, 600, {}), base = L.make(d, 'q'), lost0 = base.lost.slice();
  const pack = e => { let n = 0; for (const f of F) { const b = DEEP[f] ? 4 : 2; n = n * b + Math.min(b - 1, e.s[f] || 0); } return (n * 8 + e.size) * 2 + (e.lost.length ? 1 : 0); };
  const open = k => { const e = { ...base, s: { ...base.s }, lost: k % 2 ? lost0.slice() : [] }; k = Math.floor(k / 2); e.size = k % 8; k = Math.floor(k / 8); for (let i = F.length - 1; i >= 0; i--) { const b = DEEP[F[i]] ? 4 : 2; e.s[F[i]] = k % b; k = Math.floor(k / b); } return e; };
  // 言葉の少ない順に広げる。CAP に達したら止め、何語まで調べ切ったかを残す
  const first = pack(base), seen = new Map([[first, 0]]), todo = [first], sets = new Map(); let i = 0;
  for (; i < todo.length && seen.size < CAP; i++) {
    const k = todo[i], e = open(k), deep = seen.get(k), on = F.slice(0, 17).filter(f => e.s[f]).join('+'); if (!sets.has(on)) sets.set(on, { s: Object.fromEntries(F.filter(f => e.s[f]).map(f => [f, e.s[f]])), size: e.size });
    for (const w of words) { const n = open(k); L.apply(n, w, {}); if (n.s.fire > 2) n.s.fire = 2; const q = pack(n); if (!seen.has(q)) { seen.set(q, deep + 1); todo.push(q); } }
  }
  return { states: seen.size, full: i === todo.length, depth: i < todo.length ? seen.get(todo[i]) - 1 : 99, sets: [...sets] };
}

if (!isMainThread) { for (const k of workerData) parentPort.postMessage([k, walk(k)]); } else {
  const out = {}, same = {}, jobs = [];
  for (const k of new Set([...Object.keys(HV.things), ...Object.keys(HV.beasts)])) { const d = HV.thing(k, 'q', 0, 0, {}), rule = JSON.stringify([(d.tags || '').split(' ').sort(), d.size, d.lost || 0, RULE.map(q => (d[q] ? 1 : 0)), d.min, d.max]); if (same[rule]) out[k] = { like: same[rule] }; else { same[rule] = k; jobs.push(k); } }
  const n = Math.min(6, Math.max(2, cpus().length >> 1));
  await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok, ng) => { const w = new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, j) => j % n === i) }); w.on('message', ([k, v]) => { out[k] = v; }); w.on('error', ng); w.on('exit', ok); })));
  const pairs = new Set(), kinds = new Set(); for (const v of Object.values(out)) for (const [name] of v.sets || []) { kinds.add(name); const on = name.split('+'); on.forEach((a, i) => on.slice(i + 1).forEach(b => pairs.add(a + '×' + b))); }
  const names = F.slice(0, 17), never = names.flatMap((a, i) => names.slice(i + 1).filter(b => !pairs.has(a + '×' + b)).map(b => a + '×' + b));
  const half = Object.entries(out).filter(([, v]) => v.full === false).map(([k]) => k);
  console.log(Object.keys(out).length, '対象', jobs.length, '通りの性質', kinds.size, '種類の組み合わせ', half.length ? `全部たどれた性質 ${jobs.length - half.length}、残りも ${Math.min(...half.map(k => out[k].depth))} 語の魔法までは全部` : '全部たどれた'); console.log('同時に成立しない対：' + never.join('、'));
  const dir = new URL('tmp/magic-lab/', ROOT); mkdirSync(dir, { recursive: true }); writeFileSync(new URL('reach.json', dir), JSON.stringify(out));
}
