/* 本編へ入れるときの差分ファイルを つくる： node tools/make_patch.cjs [案=V4] [出力=phase4-5b.patch]
 * 本編には 当てない。4.5-B で、リポジトリの根もとから git apply lab/battle-balance-phase4-5/phase4-5b.patch とすれば、js/ の3つに入る。
 * 本編と 案の どちらかが変わったら つくりなおす（「前」の文が見つからなければ 止まる）。 */
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync, spawnSync } = require('child_process'), { ROOT, RULES, raw, patched } = require('../src/game.cjs'), V = require('../src/variants.cjs').get(process.argv[2] || 'V4');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'finn-patch-')), out = path.resolve(__dirname, '..', process.argv[3] || 'phase4-5b.patch'), L = RULES.filter(f => raw(f) !== patched(f, V.patches));
['a', 'b'].forEach(d => fs.mkdirSync(path.join(T, d, 'js'), { recursive: true })); L.forEach(f => { fs.writeFileSync(path.join(T, 'a/js', f), raw(f)); fs.writeFileSync(path.join(T, 'b/js', f), patched(f, V.patches)); });
const r = spawnSync('git', ['-c', 'core.autocrlf=false', 'diff', '--no-index', '--no-prefix', '--no-color', 'a', 'b'], { cwd: T, encoding: 'utf8', maxBuffer: 1e8 }); if (!r.stdout) throw new Error(r.stderr || '差分がない');
fs.writeFileSync(out, r.stdout); fs.rmSync(T, { recursive: true, force: true }); // T は この道具が つくった一時フォルダーだけ
const c = spawnSync('git', ['apply', '--check', out], { cwd: ROOT, encoding: 'utf8' }); console.log(`${path.basename(out)} ${Math.round(r.stdout.length / 1024)}KB　${L.join('、')}　本編に当てられるか：${c.status ? '✗ ' + c.stderr : '✓（確かめただけで、当てていない）'}`); process.exit(c.status ? 1 : 0);
