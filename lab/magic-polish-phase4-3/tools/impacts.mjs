/* 着弾の表（art/events.js）から IMPACTS.md の一覧を作り直す。node tools/impacts.mjs
   「一覧ここから」と「一覧ここまで」の間だけを書き換える */
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const LAB = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, LAB), 'utf-8');
const K = { recipes: {} }, box = { MagicArt: K, HV: {} }; box.window = box; vm.runInNewContext(read('art/events.js'), box);
const all = K.catalog(), seen = new Set(JSON.parse(read('docs/seen.json')).events);
const PART = { ring: '広がる輪', close: '閉じる輪', scan: 'なぞる光', wind: '風の帯', whirl: 'つむじ風', dust: '土けむり', cracks: '地面のひび', motes: '粒', shards: 'かけら', lines: '集中線', flames: '炎', steam: '湯気・煙', crown: '水の冠', bolt: '落雷', arcs: '放電', shoots: '芽とつる', canopy: '葉のおおい', rays: '光のすじ', snuff: 'しぼむ光', dusk: '夕闇', sleep: '眠りの粉', beat: '鼓動', unravel: 'ほどける輪', bubbles: '泡', hit: '衝撃の星', speed: '速さの線', boing: 'はずむ弧', shade: '影', flood: '七色の帯' };
const FATE = { sink: 'しみこむ', bounce: 'はじかれる', pass: '素通り', crumble: 'くずれる' };
const names = [...new Set(all.map(q => q.cls))].sort(), out = [];
const missing = [...new Set(all.flatMap(q => q.parts))].filter(p => !PART[p]); if (missing.length) throw new Error('部品の名前がない：' + missing);
out.push('| 分類 | 数 | うち第一章の通しプレイと寄り道で出たもの |', '|---|---:|---:|', ...names.map(c => { const q = all.filter(e => e.cls === c); return `| ${c} | ${q.length} | ${q.filter(e => seen.has(e.ev)).length} |`; }), `| 合計 | ${all.length} | ${all.filter(e => seen.has(e.ev)).length} |`, '');
for (const c of names) {
  out.push(`### ${c}`, '', '| できごと | 名前 | ねらい・理由 | 絵の部品 | 字 | 長さ | 出た |', '|---|---|---|---|---|---:|:-:|');
  for (const q of all.filter(e => e.cls === c)) { const kept = q.cls[0] === 'A' || q.ev === 'guard', bare = !q.parts.length; out.push(`| ${q.name} | \`${q.ev}\` | ${q.why} | ${kept ? '現行の絵' : bare ? '字だけ' : [...new Set(q.parts)].map(p => PART[p]).join('・')} | ${FATE[q.fate]} | ${kept ? '現行' : bare ? '0.50' : q.life.toFixed(2)} | ${seen.has(q.ev) ? '○' : ''} |`); }
  out.push('');
}
const f = new URL('IMPACTS.md', LAB), text = readFileSync(f, 'utf-8'), a = '<!-- 一覧ここから -->', b = '<!-- 一覧ここまで -->';
writeFileSync(f, text.slice(0, text.indexOf(a) + a.length) + '\n\n' + out.join('\n') + '\n' + text.slice(text.indexOf(b)));
console.log(names.map(c => c[0] + all.filter(e => e.cls === c).length).join(' '), '記録に出た数', all.filter(e => seen.has(e.ev)).length, '表にない記録', [...seen].filter(e => !all.some(q => q.ev === e)).join(' ') || 'なし');
