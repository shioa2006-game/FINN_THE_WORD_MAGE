/* 案を当てた「本編の写し」を、リポジトリの外に つくる： node tools/trial.cjs <案=V4> <出力フォルダー>
 * 本編のフォルダーには 書きこまない。できた写しで 既存の検査（rules_test・play.py など）や tools/browser_parity.py を動かし、
 * 「仮に本編へ入れたら こわれないか」を確かめるためのもの。前後の差は git diff --no-index js/battle.js <写し>/js/battle.js で見られる。 */
const fs = require('fs'), path = require('path'), { ROOT, RULES, raw, patched } = require('../src/game.cjs'), V = require('../src/variants.cjs').get(process.argv[2] || 'V4'), out = process.argv[3];
if (!out) throw new Error('出力フォルダーを 指定してください'); const O = path.resolve(out); if (O === ROOT || O.startsWith(ROOT + path.sep)) throw new Error('本編の中には 書き出せません：' + O);
['index.html', 'js', 'css', 'tools'].forEach(f => fs.cpSync(path.join(ROOT, f), path.join(O, f), { recursive: true }));
// index.html が 絵の部品として読む 研究室のフォルダーも そろえる（このフォルダー自身は 含まない）
[...new Set([...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/src="(lab\/[^/"]+)\//g)].map(m => m[1]))].forEach(d => fs.cpSync(path.join(ROOT, d), path.join(O, d), { recursive: true, filter: f => fs.statSync(f).isDirectory() || /\.(js|webp|json)$/.test(f) }));
let n = 0; RULES.forEach(f => { const a = raw(f), b = patched(f, V.patches); if (a !== b) { n++; fs.writeFileSync(path.join(O, 'js', f), b); } });
console.log(`${V.id} の写し：${O}（変わったファイル ${n}：${RULES.filter(f => raw(f) !== patched(f, V.patches)).join('、')}）`);
