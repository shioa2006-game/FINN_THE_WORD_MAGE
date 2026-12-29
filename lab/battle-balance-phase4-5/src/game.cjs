/* 本編の規則（js/*.js）を、そのまま別の「部屋」に読みこむ。
 *   loadGame()            … 現行版（V0）。文字列には一切 手を加えない
 *   loadGame(variant)     … 調整案。variant.patches の「前 → 後」を、読みこむ直前の文字列にだけ当てる
 * 本編のファイルは読むだけで、書きかえない。「前」が ちょうど1か所に見つからなければ 止まる
 * （本編が変わったのに気づかず、ちがうものを測ることを防ぐ）。 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.FINN_ROOT ? path.resolve(process.env.FINN_ROOT) : path.resolve(__dirname, '../../..');
const RULES = ['lexicon.js', 'laws.js', 'battle.js', 'bestiary.js', 'gear.js', 'things.js', 'places.js'];
const cache = {};
const raw = f => cache[f] || (cache[f] = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').replace(/\r\n/g, '\n'));

function patched(f, patches) {
  let t = raw(f);
  for (const p of patches || []) {
    if (p.file !== f) continue;
    const n = t.split(p.from).length - 1;
    if (n !== (p.count || 1)) throw new Error(`差しかえの「前」が ${n}か所（${p.count || 1}か所の はず）：js/${f} ${p.id || ''}\n${p.from.slice(0, 160)}`);
    t = t.split(p.from).join(p.to);
  }
  return t;
}
function loadGame(variant) {
  variant = variant || {};
  const ctx = vm.createContext({ console, Math, JSON });
  for (const f of RULES) vm.runInContext(patched(f, variant.patches), ctx, { filename: 'js/' + f });
  const HV = ctx.HV; HV.variant = variant.id || 'V0';
  if (variant.setup) variant.setup(HV);
  return HV;
}
module.exports = { loadGame, patched, raw, ROOT, RULES };
