/* 第二章の原文資料を作る。data/ の定義から story/chapters/ch02/ の SCRIPT・OPTIONAL・REACTIONS と台帳 generated/lines.jsonl を書き出す。
 *   node tools/story.cjs [--check | --write | --find 検索語]
 * ID の引きつぎは 第一章と おなじ tools/story/catalog.cjs。表の形も render.cjs に そろえた。本編へ 移した後は、出典を js/ へ 切りかえる（docs/INTEGRATION.md） */
'use strict';
const fs = require('fs'), path = require('path'), { C, HV, ORDER, HERE, ROOT } = require('./load.cjs'), { reconcile } = require(path.join(ROOT, 'tools/story/catalog.cjs'));
const DIR = path.join(ROOT, 'story/chapters/ch02'), B = C.beasts(HV), SRC = Object.fromEntries(ORDER.map(f => [f, fs.readFileSync(path.join(HERE, 'data', f + '.js'), 'utf8').split('\n')])), rows = [], seen = new Map();
// 原文の行。おなじ文が 何度も あれば、出てきた順に 割りあてる
const find = (t, files) => { const k = t.split('\n')[0].trim(); if (!k) return null; const key = files + k, from = seen.get(key); let any = null; for (const f of files.length ? files : ORDER) for (let i = 0; i < SRC[f].length; i++) if (SRC[f][i].includes(k)) { any = any || [f, i + 1]; if (!from || ORDER.indexOf(f) > ORDER.indexOf(from[0]) || f === from[0] && i + 1 > from[1]) { seen.set(key, [f, i + 1]); return [f, i + 1]; } } return any; };
const literals = f => [...String(f).matchAll(/'((?:[^'\\]|\\.)*)'|`([^`]*)`/g)].map(m => (m[1] ?? m[2]).replace(/\\n/g, '\n')).filter(t => /[ぁ-んァ-ヶ一-龠]/.test(t)), names = { fin: 'フィン', lotta: 'ロッタ', nils: 'ニルス' };
let part, group, files = []; const nameOf = k => names[k] || (C.tags[k] && C.tags[k].label) || (C.things[k] && C.things[k].name) || (B[k] && B[k].name) || (HV.things[k] && HV.things[k].name) || k, place = id => (C.places[id] || {}).name || (HV.scenes && HV.scenes[id] || {}).name || { class: 'ウル語教室', library: '大図書館', greenhouse: '大温室', lounge: '談話室', court: '中庭', hall: '大広間', hill: '風車の丘', town: 'ソルベリの町', village: 'ミルデ村', forest: 'シダルの森', gorge: '石橋の谷', ruin1: '遺跡', ruin2: '遺跡の書庫' }[id] || id;
const row = (tag, kind, text, o = {}) => { if (text === undefined || text === null || text === '') return; if (typeof text === 'function') { literals(text).forEach(t => (/\|/.test(t) && /^\s*(-|[a-zA-Z0-9]+)(:|\|)/.test(t) ? script(tag, t, (o.when ? o.when + '　' : '') + '（進みぐあいで かわる）') : row(tag, kind, t, { ...o, when: (o.when ? o.when + '　' : '') + '（進みぐあいで かわる）' }))); return; } const at = find(o.source || String(text), o.files || files) || find(String(text), []) || [ORDER[0], 1]; rows.push({ part, group, tag, kind, who: o.who || '', mood: o.mood || '', alias: o.alias || '', text: String(text), when: o.when || '', file: at[0], line: at[1] }); };
const script = (tag, t, when) => { if (!t) return; if (typeof t === 'function') { literals(t).forEach(x => script(tag, x, (when ? when + '　' : '') + '（進みぐあいで かわる）')); return; } const cond = []; C.lines(t).forEach(ln => { const w = [when, ...cond].filter(Boolean).join('　'); if (ln[0] === '@') { const [k, ...a] = ln.slice(1).split(' '); if (k === 'if') { cond.push('もし ' + a.join(' ')); return; } if (k === 'else') { cond.push('ちがえば（' + (cond.pop() || '').replace('もし ', '') + '）'); return; } if (k === 'end') { cond.pop(); return; } row(tag, '指示', ln, { when: w }); return; } const p = C.parse(ln); row(tag, p.who === '-' ? '地の文' : '台詞', p.text, { who: p.who === '-' ? '' : p.who, mood: p.mood, alias: p.name, when: w }); }); };
const auto = (tag, kind, t, when) => typeof t === 'string' && /^\s*(-|@|[a-zA-Z0-9]+(:[^|]*)?\|)/.test(t) ? script(tag, t, when) : row(tag, kind, t, { when }), sect = {}, open = (p, g, title, src) => { part = p; group = g; files = src || []; (sect[p] = sect[p] || []).push([g, title]); };

// ---- 台本 ----
// ランタンは同じ段でも点灯・消灯や魔法の状態に合わせて手掛かりが変わる。
// しるべは表示時と同じ関数で各段を求める。文中の登場順とヒントの段数は一致しない。
function hintsOf(p) {
  if(typeof p.hints!=='function')return [].concat(p.hints||[]).map((t,i)=>[i,t]);
  const out=[],seen=new Set();
  function sample(flags=[],tags=[],s={},lumi=false) {
    const w={step:p.id,place:'lounge',F:k=>flags.includes(k),has:k=>tags.includes(k),
      s:()=>s,g:()=>({s}),knows:k=>k==='lumi'&&lumi};
    const hints=p.hints(w);
    if(!Array.isArray(hints)||hints.length!==3)throw Error('しるべの段数 '+p.id);
    hints.forEach((t,i)=>{
      const key=i+' '+t;
      if(seen.has(key))return;
      seen.add(key);out.push([i,t,t.split('　ルミの光でも')[0]]);
    });
  }
  switch(p.id){
    case 'w3c':sample();sample(['sorted']);break;
    case 'w4':
      sample();sample(['okeReply']);sample(['okeReply'],['fin'],{hid:1});
      sample(['okeReply'],['fin','lotta']);break;
    case 'm1':sample(['paleAsk']);sample();sample(['starLit']);break;
    case 'j2':sample();sample([],[],{wet:1});sample([],[],{fire:1});sample(['blocked']);break;
    case 'w5':case 'w5b':case 'w5c':case 'w5d':case 'j7':
      for(const s of [{fire:+(p.id!=='w5'),up:+(p.id==='w5c')},{fire:1},{fire:1,heavy:1},{},{up:1},{wet:1},{ice:1},{hid:1}]){
        sample([],[],s);sample([],[],s,true);
      }
      break;
    default:throw Error('しるべの分岐を台帳に登録してください '+p.id);
  }
  return out;
}
function decision(p) {
  const d = C.decisions[p.id];
  if (!d) return;
  const tag = p.id + '.decision', when = (d.people || d.objects).join(' / '), o = { when, files: ['act7'] };
  if (d.objects) row(tag, '調べる', d.label, o);
  if (!d.ask) return;
  row(tag, '台詞', d.ask, { ...o, who: d.speaker || 'fin', mood: d.mood || 'normal' });
  for (const label of [d.stay, d.accept || d.label]) row(tag, '選択肢', label, o);
}
C.scenes.forEach(s => { open('SCRIPT', s.id, `${s.id}　${s.title || ''}　${s.ph} / ${s.at}`, ORDER.filter(f => f.startsWith('act'))); s.parts.forEach(p => { const T = k => p.id + '.' + k; row(T('goal'), 'めあて', p.goal); hintsOf(p).forEach(([n,t,source]) => {row(T('hints'), 'しるべ', t, { source, when: ['一つめ', '二つめ', '三つめ'][n] });}); row(T('go'), '道案内', p.go); if (p.coach) { row(T('coach'), 'お手本', p.coach.title, { when: '押した時だけ' }); p.coach.lines.forEach(t => row(T('coach'), 'お手本', t, { when: '押した時だけ' })); } script(T('intro'), p.intro, 'はじめ'); Object.entries(p.talks || {}).forEach(([k, t]) => script(T('talk'), t.txt, nameOf(k) + 'に話す')); [].concat(p.calls || []).forEach((t, i) => auto(T('calls'), '反応', t, '呼んだ時 ' + (i + 1))); if (p.near) literals(p.near).forEach(t => auto(T('near'), '惜しい時', t, '惜しい結果のあと')); decision(p); if (C.puzzleAt?.(p.id)) { row(T('puzzle'), '成立条件', C.puzzleAt(p.id).judge, { files: ['puzzles'] }); C.puzzleAt(p.id).ways.forEach(q => row(T('ways'), q.must ? '必須語の解' : '別解', q.t, { files: ['puzzles'] })); } script(T('outro'), p.outro, 'できたあと'); }); });
// ---- 任意の文 ----
open('OPTIONAL', 'talk', 'いつもの会話', ['talks']); Object.entries(C.talk).forEach(([k, g]) => g.forEach(([x, l]) => l.forEach(t => script(k, t, typeof x === 'function' ? '条件つき' : x || 'いつでも'))));
open('OPTIONAL', 'duo', '人どうしの会話', ['talks']); C.duo.forEach(d => script('duo.' + d.id, d.txt, `${place(d.at)}　${d.if || ''}`));
open('OPTIONAL', 'tags', '名札（字・おぼえ書き・もらう会話）', ['tags']); C.TAGS.forEach(k => { const t = C.tags[k]; row('tag.' + k, '名札', t.label, { when: `${t.from}　${place(t.at)}` }); row('tag.' + k, '字の様子', t.hand); row('tag.' + k, 'しるし', t.sign); (t.notes || []).forEach(x => row('tag.' + k, 'おぼえ書き', x)); script('tag.' + k + '.ask', t.ask, '名札を書いてもらう'); script('tag.' + k + '.refuse', t.refuse, 'ことわられる'); }); row('lastPage', '名札帳', C.lastPage, { when: 'さいごのページ' }); Object.entries(C.noTag).forEach(([k, t]) => script('noTag.' + k, t, '名札の ないもの'));
open('OPTIONAL', 'sides', '寄り道', ['sides']); Object.entries(C.sides).forEach(([k, s]) => { const T = 'side.' + k; row(T, '題', s.name, { when: `${place(s.at)}　${nameOf(s.who)}　${s.open || ''}` }); row(T + '.t', 'めあて', s.t); s.hints.forEach(h => row(T + '.hints', 'しるべ', h)); row(T + '.now', 'しるべ', s.now); script(T + '.ask', s.ask, 'たのまれる'); (s.on || []).forEach(o => script(T + '.on', o.txt, 'とちゅう ' + o.set)); script(T + '.end', s.end, 'おわり'); script(T + '.perfect', s.perfect, 'みごとな おわり'); });
open('OPTIONAL', 'snow', '雪かざりの審査', ['sides', 'growth', 'talks']); Object.entries(C.snowshow.judges).forEach(([k, j]) => ['likes', 'good', 'so'].forEach(q => row('snowshow.' + k, { likes: 'すきなもの', good: 'ほめ言葉', so: 'おしい時' }[q], j[q], { who: k })));
open('OPTIONAL', 'lost', '落としもの・小びん・うつりもの', ['sides', 'act2', 'things', 'tags']); Object.entries(C.lost).forEach(([k, l]) => { l.clue.forEach(t => script('lost.' + k + '.clue', t, nameOf(k) + 'の手がかり')); script('lost.' + k + '.back', l.back, nameOf(l.owner) + 'へ 返す'); }); Object.entries(C.vials).forEach(([k, l]) => { row('vial.' + k, 'びんの声', l.voice, { when: nameOf(k) }); script('vial.' + k + '.after', l.after, 'とどけたあと'); }); Object.entries(C.voices || {}).forEach(([k, v]) => ['cut', 'clue', 'read'].forEach(q => row('voice.' + k, { cut: 'とぎれた声', clue: '手がかり', read: '読めた声' }[q], v[q], { when: nameOf(k) + 'あて' }))); Object.entries(C.mirages).forEach(([k, l]) => { script('mirage.' + k, l.txt, 'あらわした時'); script('mirage.' + k, l.give); }); script('heaps', C.heaps.txt, '雪かき');
open('OPTIONAL', 'reads', '読みもの・紙きれ', ['sides', 'talks', 'act1']); Object.keys(C.reads).forEach(k => [].concat(Array.isArray(C.reads[k]) ? C.reads[k].map(([x, t]) => [x, t]) : [['', C.reads[k].t]]).forEach(([x, t]) => row('read.' + k, '読みもの', t, { when: x }))); Object.entries(C.memo).forEach(([k, t]) => row('memo.' + k, '紙きれ', t));
open('OPTIONAL', 'secrets', 'かくれた小さなできごと', ['sides', 'talks']); Object.entries(C.secrets).forEach(([k, q]) => { row('secret.' + k, 'きっかけ', q.do); script('secret.' + k, q.txt); if (q.later) script('secret.' + k, q.later.txt, 'つぎの日'); }); Object.entries(C.look).forEach(([k, l]) => l.forEach(t => script('look.' + k, t, '自分を しらべる')));
open('OPTIONAL', 'growth', '成長・装備・記録', ['growth','sides']); Object.entries(C.level.up).forEach(([k, u]) => { auto('level.' + k, '知らせ', u.t, 'Lv' + k); script('level.' + k, u.talk, 'Lv' + k); }); Object.entries(C.gear).forEach(([k, g]) => { row('gear.' + k, '装備', g.name); row('gear.' + k, '説明', g.t); }); Object.entries(C.items).forEach(([k, g]) => { row('item.' + k, '道具', g.name); row('item.' + k, '説明', g.t); }); C.records.forEach(r => { row('rec.' + r[0], 'じっけん記録', r[1]); row('rec.' + r[0], 'しるべ', r[2]); });
open('OPTIONAL', 'things', '物と場所の説明', ['things', 'places']); Object.entries(C.things).forEach(([k, d]) => { row('thing.' + k, '名', d.name); row('thing.' + k, '説明', d.t); }); Object.entries(C.places).forEach(([k, p]) => { row('place.' + k, '場所の名', p.name); p.ents.forEach(e => { const o = e[4] || {}; row(`place.${k}.${e[1]}`, '名', o.name, { when: o.if }); row(`place.${k}.${e[1]}`, '説明', o.t, { when: o.if }); }); });
// ---- 反応 ----
const R = C.react, list = (tag, kind, o, when) => Object.entries(o).forEach(([ev, l]) => [].concat(l).forEach(t => auto(tag, kind, t, (when ? when + '　' : '') + (ev || 'そのほか'))));
open('REACTIONS', 'it', 'ものへの魔法', ['reacts']); Object.entries(R.it).forEach(([k, o]) => list('it.' + k, nameOf(k), o)); open('REACTIONS', 'self', 'かけられた本人', ['reacts']); Object.entries(R.self).forEach(([k, o]) => Object.entries(o).forEach(([ev, l]) => [].concat(l).forEach(t => row('self.' + k, '台詞', t, { who: k, when: ev || 'そのほか' })))); open('REACTIONS', 'see', 'そばで見ていた人', ['reacts']); R.see.forEach(([a, b, ev, t]) => row('see', '台詞', t, { who: a, when: `${nameOf(b)}　${ev || 'なんでも'}` }));
open('REACTIONS', 'say', '名札で呼んだ返事', ['tags']); C.TAGS.forEach(k => list('say.' + k, C.tags[k].label, C.tags[k].say || {})); Object.entries(C.reply).forEach(([k, o]) => typeof o === 'object' ? list('reply.' + k, '共通の返事', o) : row('reply.' + k, '共通の返事', o)); row('faint', '遠い返事', C.faint.t); C.faint.say.forEach(t => row('faint', '遠い返事', t));
open('REACTIONS', 'compass', '羅針盤へ かけた時', ['sides']); Object.entries(C.mapArt).forEach(([k, q]) => row('mapArt.' + k, '地図の絵', q.else));
open('REACTIONS', 'copy', '写しの文・できごとの文', ['reacts', 'things']); Object.entries(R.copyOf).forEach(([a, t]) => row('copyOf.' + a, '写した時', t)); Object.entries(C.EV).forEach(([k, q]) => row('EV.' + k, 'できごと', q.t));
open('REACTIONS', 'fight', '戦いの台詞', ['fights', 'act1', 'act3', 'act4', 'act5']); Object.entries(C.fights).forEach(([k, f]) => { ['open', 'loseTip', 'command'].forEach(q => typeof f[q] !== 'object' && auto(`fight.${k}.${q}`, { open: '開戦', loseTip: '負けた時の助言', command: '助言' }[q], f[q])); ['intro', 'onHalf', 'win', 'lose', 'prize', 'after1'].forEach(q => typeof f[q] === 'string' && script(`fight.${k}.${q}`, f[q], { intro: 'はじまる前', onHalf: '半分', win: '勝ったあと', lose: '負けたあと', prize: 'ほうび', after1: 'はじめて勝ったあと' }[q]));
  if (f.guest) { script(`fight.${k}.guest`, f.guest.say, '途中で来た人'); script(`fight.${k}.guest`, f.guest.hit.txt, '来た人に当てた時'); }
  // 作戦から選ぶ一手（紙を読む・名を告げる）と、途中で仲間が口にする気づき
  for (const q of ['look', 'command']) if (typeof f[q] === 'object') { row(`fight.${k}.${q}`, '作戦', f[q].label); row(`fight.${k}.${q}`, '説明', f[q].t); script(`fight.${k}.${q}`, f[q].txt, 'えらんだ時'); script(`fight.${k}.${q}`, f[q].hurt, '先に傷つけていた時'); script(`fight.${k}.${q}`, f[q].known, '読んだあとの再戦'); }
  for (const m of String(f.notice || '').matchAll(/\['(\w+)', '([^']+)'\]/g)) row(`fight.${k}.notice`, '台詞', m[2], { who: m[1], when: '戦いの途中' }); });
open('REACTIONS', 'beasts', '相手の説明と戦いの文', ['beasts']); Object.entries(B).forEach(([k, b]) => ['name', 'desc', 'why', 'tip', 'see', 'hint', 'koText'].forEach(q => typeof b[q] === 'string' && row('beast.' + k, { name: '名', desc: '図鑑', why: 'わけ', tip: '手がかり', see: '見た感じ', hint: '助言', koText: 'たおれた時' }[q], b[q]))); open('REACTIONS', 'battle', '戦いの中の反応', ['reacts']); Object.entries(R.battle).forEach(([k, o]) => list('battle.' + k, (B[k] || {}).name || k, o));

// ---- 書き出し ----
const cell = s => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('|', '&#124;').replace(/([\\\x60*_[\]~])/g, '\\$1').replaceAll('\n', '<br>'), START = '<!-- story:auto:start -->', END = '<!-- story:auto:end -->', url = r => `../../../lab/content-phase5-3-a1/data/${r.file}.js#L${r.line}`;
const TITLE = { SCRIPT: ['第二章　台本原文', '[章の索引](README.md) ・ [場面の設計](SCENES.md) ・ [任意会話](OPTIONAL.md) ・ [反応](REACTIONS.md)\n\n各行の ID は出典へのリンク。引用には `SCRIPT.md#ch02-番号` を使う。話者は表示名・内部 ID・表情。右端は、台本のどこで流れるかと条件。「もし」は `@if`、条件の書き方は [データの書式](../../../lab/content-phase5-3-a1/docs/FORMAT.md) を参照。\n\n原文は本編からも参照する制作室の定義（`lab/content-phase5-3-a1/data/`）。修正はそちらへ行い、`node lab/content-phase5-3-a1/tools/story.cjs --write` で作り直す。'], OPTIONAL: ['第二章　任意会話・名札・寄り道・読みもの', '[章の索引](README.md) ・ [進行台本](SCRIPT.md) ・ [反応](REACTIONS.md) ・ [寄り道の設計](SIDE.md)\n\n引用には `OPTIONAL.md#ch02-番号` を使う。条件は右端。'], REACTIONS: ['第二章　魔法への反応・戦いの文', '[章の索引](README.md) ・ [進行台本](SCRIPT.md) ・ [任意会話](OPTIONAL.md) ・ [戦いの設計](BATTLE.md)\n\n引用には `REACTIONS.md#ch02-番号` を使う。右端は できごとの名（`js/laws.js` の EV と、二章で足した `C.EV`）。物の文は「物の文 → できごとの文 → 第一章の文」の順に さがす。'] };
const body = (p, all) => { const g = Object.groupBy(all.filter(r => r.part === p), r => r.group), buf = [sect[p].map(([k, t]) => `[${t.split('　').slice(0, 2).join('　')}](#${k})`).join(' ・ ')]; for (const [k, t] of sect[p]) { buf.push('', `<a id="${k}"></a>`, '', '## ' + t, ''); const l = g[k] || []; if (!l.length) continue; buf.push('| ID・出典 | 区分／話者 | 原文・指示 | 呼出箇所・条件 |', '|---|---|---|---|'); let prior; for (const r of l) { const sp = r.who ? [r.alias || nameOf(r.who), r.who, r.mood].filter(Boolean).map(cell).join(' / ') : '', c = [r.tag, r.when].filter(Boolean).map(cell).join('<br>'); buf.push(`| <a id="${r.id}"></a>[${r.id}](${url(r)}) | ${r.kind === '台詞' && sp ? sp : cell(r.kind)} | ${cell(r.text)} | ${c && c === prior ? '同上' : c} |`); prior = c; } } return buf.join('\n').trim(); };
const load = f => { const q = path.join(DIR, f); return fs.existsSync(q) ? fs.readFileSync(q, 'utf8').replace(/\r\n?/g, '\n') : ''; }, prior = load('generated/lines.jsonl'), rec = reconcile('ch02', prior.trim().split('\n').filter(Boolean).map(s => JSON.parse(s)), rows), out = { 'generated/lines.jsonl': rec.ledger };
for (const p of Object.keys(TITLE)) { const old = load(p + '.md'), b = body(p, rec.rows), head = `# ${TITLE[p][0]}\n\n${TITLE[p][1]}\n\n以下は自動生成。\n\n`; if (old && old.split(START).length !== 2) throw Error('自動生成の境界が不正です ' + p); out[p + '.md'] = (old ? old.split(START)[0] : head) + START + '\n\n' + b + '\n\n' + END + (old ? old.split(END)[1] : '\n'); }
const [mode = '--check', term] = process.argv.slice(2); if (mode === '--find') { rec.rows.filter(r => JSON.stringify(r).includes(term)).forEach(r => console.log(r.id, r.part, r.tag, r.who, r.text, `${r.file}.js:${r.line}`)); return; }
const changed = Object.keys(out).filter(f => out[f] !== load(f)), tally = Object.groupBy(rec.rows, r => r.part); console.log('ch02', rec.rows.length + ' レコード', Object.entries(tally).map(([k, l]) => `${k} ${l.length}`).join('、'), Object.entries(Object.groupBy(rec.changes, c => c.op)).map(([k, l]) => `${k} ${l.length}`).join('、') || '台帳差分なし'); if (!changed.length) console.log('全資料一致'); else { console.log('更新対象　' + changed.join('、')); if (mode === '--write') { fs.mkdirSync(path.join(DIR, 'generated'), { recursive: true }); changed.forEach(f => fs.writeFileSync(path.join(DIR, f), out[f])); } else process.exitCode = 1; }
