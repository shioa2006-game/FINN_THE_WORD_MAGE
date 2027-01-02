/* ショートムービーの台帳と本編の食い違いを調べる。
 *   node lab/cinematics/tools/shorts_audit.cjs           目印切れ・登録漏れ・一覧の絵の不足を調べる
 *   node lab/cinematics/tools/shorts_audit.cjs --write   あわせて docs/SHORTS.md の作品一覧を書きなおす
 * 本編に新しい合図や挿絵が増えると「未登録」として知らせる。作品に加えるか、理由を添えて下の EXCLUDED に書く。 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '../../..'), LAB = 'lab/cinematics/', DOC = path.join(ROOT, LAB, 'docs/SHORTS.md');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// 独立した作品にしない演出と、その理由。
const GESTURE = '聞き手がうなずく・見上げるなど、どの会話でも使う短い仕草';
const EXCLUDED = {
  cue: {
    white: '長編④「秋から初雪へ」と上映できない場合の代替演出',
    winterdorm: '長編④の章題から白い幕を開ける場面転換',
    room6: '暗転だけの場面転換',
    field_gold: '朝の背景への切り替えだけ。今の台本からは呼ばれない',
  },
  line: {
    'ひらひら': GESTURE, '凧だよ': GESTURE, 'もえろ』？': GESTURE, 'ならべた順': GESTURE, 'もどせるんだ': GESTURE,
    '棚のおく': GESTURE, '実技だ': GESTURE, 'ようこそ': GESTURE, 'ぼくが、魔法学院に': GESTURE, '三代ぶんの炎': GESTURE,
    '指が': '2-x2-finger と同じ絵をクリア後にもう一度出す',
  },
  cut: {},
};

// ---- 台帳と本編の読み込み ----
const box = {window: {}};
box.Shorts = undefined;
vm.createContext(box);
const page = read(LAB + 'shorts.html');
for (const m of page.matchAll(/src="(shorts\/[^"?]+)/g)) {
  vm.runInContext(read(LAB + m[1]), box, {filename: m[1]});
  box.Shorts = box.window.Shorts;
}
const list = box.window.Shorts.list;
const files = [...read('index.html').matchAll(/<script[^>]+src="([^"?]+)/g)].map(m => m[1]).filter(f => fs.existsSync(path.join(ROOT, f)));
const code = new Map(files.map(f => [f, read(f)]));
const line = (text, i) => text.slice(0, i).split('\n').length;
const problems = [], bad = s => problems.push(s);

// ---- 台帳そのもの ----
const seen = new Set();
function place(ref) {
  const cut = ref.indexOf('#'), file = ref.slice(0, cut), mark = ref.slice(cut + 1);
  if (!fs.existsSync(path.join(ROOT, file))) return {file, mark};
  const text = code.get(file) ?? read(file), i = text.indexOf(mark);
  return {file, mark, at: i < 0 ? 0 : line(text, i)};
}
for (const e of list) {
  if (seen.has(e.id)) bad(`${e.id}　管理IDが重なっています`);
  seen.add(e.id);
  if(!['window','stage'].includes(e.kind))bad(`${e.id}　映しかたは金枠か舞台を指定してください`);
  if (!/^[12]-[a-z0-9]+-[a-z0-9-]+$|^[12]-s-[a-z0-9-]+$/.test(e.id) || +e.id[0] !== e.chapter) bad(`${e.id}　管理IDの形が違います`);
  for (const ref of [...e.art, ...e.call]) {
    const p = place(ref);
    if (!p.at) bad(`${e.id}　目印が見つかりません　${ref}`);
  }
  if (!fs.existsSync(path.join(ROOT, LAB, 'images/shorts', e.id + '.webp'))) bad(`${e.id}　一覧の絵がありません（tools/shorts.py --images ${e.id}）`);
}
for (const f of fs.readdirSync(path.join(ROOT, LAB, 'images/shorts')))
  if (!seen.has(f.replace('.webp', ''))) bad(`images/shorts/${f}　対応する作品がありません`);

// ---- 本編の合図を洗い出す ----
const found = {cue: new Map(), line: new Map(), cut: new Map()};
const note = (kind, id, file, i, text) => { if (!found[kind].has(id)) found[kind].set(id, `${file}:${line(text, i)}`); };
for (const [file, text] of code) {
  if (/^lab\/cinematics\//.test(file)) continue;
  for (const m of text.matchAll(/@cue (\w+)|\.cue\('(\w+)'/g)) note('cue', m[1] || m[2], file, m.index, text);
  for (const m of text.matchAll(/\b(?:vignette|insert|A\.cut)\((?:\w+,)?'(\w+)'/g)) note('cut', m[1], file, m.index, text);
  // 台詞の言葉をきっかけに出る絵
  for (const m of text.matchAll(/text\.includes\('([^']*[^\x00-\x7f][^']*)'\)/g)) note('line', m[1], file, m.index, text);
  const table = text.search(/\bcues\s*=\s*\{/);
  if (table >= 0) for (const m of text.slice(table).matchAll(/^ {4}(\w+):\s*(?:async\b|\()/gm)) note('cue', m[1], file, table + m.index, text);
}
const marks = list.map(e => [...Object.values(e.start), e.run.cue, ...e.art, ...e.call].filter(v => typeof v === 'string').join('\n')).join('\n');
const used = id => new RegExp(`(^|[^\\w])${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\w)`, 'm').test(marks);
let covered = 0;
for (const kind in found) for (const [id, at] of found[kind]) {
  // 台帳の合図は台詞の長い一節でもよい。
  if (used(id) || kind === 'line' && marks.includes(id)) covered++;
  else if (!EXCLUDED[kind][id]) bad(`未登録　${{cue: '合図', line: '台詞で出る絵', cut: '挿絵'}[kind]}「${id}」　${at}`);
}
for (const kind in EXCLUDED) for (const id in EXCLUDED[kind]) if (!found[kind].has(id)) bad(`除外の一覧にある「${id}」が本編にありません`);

// ---- 作品一覧 ----
const KIND = {window: '金枠', stage: '舞台'};
function table(chapter) {
  const rows = list.filter(e => e.chapter === chapter);
  return ['| 番号 | 管理ID | 名称 | 場面 | 映しかた | 秒 | 進行 | 本編の呼び出し位置 |', '|---|---|---|---|---|---:|---|---|',
    ...rows.map(e => {
      const calls = e.call.map(r => { const p = place(r); return `[${path.basename(p.file)}:${p.at}](../../../${p.file}#L${p.at})`; });
      const cells = [e.number,`\`${e.id}\``, (e.side ? '◇ ' : '') + e.name, e.scene, KIND[e.kind], e.dur.toFixed(1), `\`${e.step}\``, calls.join('<br>')];
      return '| ' + cells.map(c => String(c).replace(/\|/g, '｜')).join(' | ') + ' |';
    })].join('\n');
}
if (process.argv.includes('--write')) {
  let doc = fs.readFileSync(DOC, 'utf8');
  for (const n of [1, 2]) {
    const a = `<!-- 一覧${n} ここから -->`, b = `<!-- 一覧${n} ここまで -->`, i = doc.indexOf(a), j = doc.indexOf(b);
    if (i < 0 || j < i) throw Error('docs/SHORTS.md に一覧の位置がありません');
    doc = doc.slice(0, i + a.length) + '\n' + table(n) + '\n' + doc.slice(j);
  }
  const skip = Object.entries(EXCLUDED).flatMap(([k, o]) => Object.entries(o).map(([id, why]) => `| ${id} | ${why} |`));
  const a = '<!-- 除外 ここから -->', b = '<!-- 除外 ここまで -->';
  doc = doc.slice(0, doc.indexOf(a) + a.length) + '\n| 合図・台詞 | 理由 |\n|---|---|\n' + skip.join('\n') + '\n' + doc.slice(doc.indexOf(b));
  fs.writeFileSync(DOC, doc);
}
const count = n => list.filter(e => e.chapter === n).length;
console.log(`第一章 ${count(1)}作品・第二章 ${count(2)}作品　目印 ${list.reduce((n, e) => n + e.art.length + e.call.length, 0)}件`);
console.log(`本編の合図 ${found.cue.size}・台詞で出る絵 ${found.line.size}・挿絵 ${found.cut.size}　登録 ${covered}・除外 ${Object.values(EXCLUDED).reduce((n, o) => n + Object.keys(o).length, 0)}`);
for (const p of problems) console.log('× ' + p);
console.log(`問題 ${problems.length}件`);
process.exitCode = problems.length ? 1 : 0;
