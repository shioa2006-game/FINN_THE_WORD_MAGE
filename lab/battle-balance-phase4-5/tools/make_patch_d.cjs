/* Phase 4.5-E で本編へ入れる差分ファイルを つくる： node tools/make_patch_d.cjs [案=V9] [出力=phase4-5d/phase4-5e.patch]
 * 本編には 当てない（当てられるかだけ確かめる）。戦闘の規則は 計算に使った from → to そのもの。画面（fight.js）は v45d.cjs の UI。
 * 当てるとき： リポジトリの根もとで  git apply lab/battle-balance-phase4-5/phase4-5d/phase4-5e.patch */
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process'), { ROOT } = require('../src/game.cjs'), V = require('../src/variants.cjs').get(process.argv[2] || 'V9'), { UI } = require('../src/v45d.cjs');
const all = V.patches.concat(UI(V.values)), files = [...new Set(all.map(q => q.file))].sort(), now = f => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').replace(/\r\n/g, '\n');
const put = f => all.filter(q => q.file === f).reduce((s, q) => { const n = s.split(q.from).length - 1; if (n !== 1) throw new Error(`「${q.id}」の 前の文が ${n}か所（1か所のはず）。本編が変わったなら、案を見なおす`); return s.replace(q.from, () => q.to); }, now(f));
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'finn-patch-d-')), out = path.resolve(__dirname, '..', process.argv[3] || 'phase4-5d/phase4-5e.patch');
['a', 'b'].forEach(d => fs.mkdirSync(path.join(T, d, 'js'), { recursive: true })); files.forEach(f => { fs.writeFileSync(path.join(T, 'a/js', f), now(f)); fs.writeFileSync(path.join(T, 'b/js', f), put(f)); });
const r = spawnSync('git', ['-c', 'core.autocrlf=false', 'diff', '--no-index', '--no-prefix', '--no-color', 'a', 'b'], { cwd: T, encoding: 'utf8', maxBuffer: 1e8 }); fs.rmSync(T, { recursive: true, force: true }); // T は この道具が つくった一時フォルダーだけ
if (!r.stdout) throw new Error(r.stderr || '差分がない'); fs.writeFileSync(out, r.stdout);
const c = spawnSync('git', ['apply', '--check', out], { cwd: ROOT, encoding: 'utf8' }); console.log(`${path.relative(path.join(__dirname, '..'), out)} ${Math.round(r.stdout.length / 1024)}KB　${files.join('、')}　変更 ${all.length}か所　本編に当てられるか：${c.status ? '✗ ' + c.stderr : '✓（確かめただけで、当てていない）'}`); process.exit(c.status ? 1 : 0);
