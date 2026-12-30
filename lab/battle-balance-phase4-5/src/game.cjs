/* 本編の規則（js/*.js）を、そのまま別の「部屋」に読みこむ。
 *   loadGame()            … V0 ＝ 調べはじめたときの版（v0.3.0、コミット BASE）。文字列には一切 手を加えない
 *   loadGame(variant)     … V1〜V4。V0 に variant.patches の「前 → 後」を、読みこむ直前の文字列にだけ当てる
 *   loadGame({ main: 1 }) … いまの本編（v0.3.1 から。作業フォルダーの js/）。文字列には手を加えない
 *   loadGame({ at: '版' }) … 履歴の その版の js/ に、patches を当てる（V5〜V9。Phase 4.5-D を はじめたときの本編 b82ec82 が 土台）
 * 本編が V4 をもとに書きかわったので、V0〜V4 は 履歴（git show）から読む。FINN_ROOT を指すと、そのフォルダーを 両方の読み元にする。
 * 本編のファイルは読むだけで、書きかえない。「前」が ちょうど1か所に見つからなければ 止まる
 * （本編が変わったのに気づかず、ちがうものを測ることを防ぐ）。 */
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const ROOT = process.env.FINN_ROOT ? path.resolve(process.env.FINN_ROOT) : path.resolve(__dirname, '../../..');
const RULES = ['lexicon.js', 'laws.js', 'battle.js', 'bestiary.js', 'gear.js', 'things.js', 'places.js'];
const BASE = '32b0db5', old = !process.env.FINN_ROOT, cache = {};
const raw = (f, main, at) => { const k = (main ? '*' : at || '') + f; return cache[k] || (cache[k] = (main || !old ? fs.readFileSync(path.join(ROOT, 'js', f), 'utf8') : execFileSync('git', ['show', (at || BASE) + ':js/' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 })).replace(/\r\n/g, '\n')); };

function patched(f, patches, main, at) {
  let t = raw(f, main, at);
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
  for (const f of RULES) vm.runInContext(patched(f, variant.patches, variant.main, variant.at), ctx, { filename: 'js/' + f });
  const HV = ctx.HV; HV.variant = variant.id || 'V0';
  if (variant.setup) variant.setup(HV);
  return HV;
}
module.exports = { loadGame, patched, raw, ROOT, RULES, BASE };
