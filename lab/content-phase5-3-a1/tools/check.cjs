/* 台本と表の総点検。node tools/check.cjs
 * 話し手・表情・命令・もの・装備・道具・曲・効果音・印が 実在するか、書かない約束の言葉が ないか、行と字の数が 上限の中か */
'use strict';
const fs = require('fs'), path = require('path'), { C, HV, ORDER, HERE, ROOT } = require('./load.cjs'), rd = f => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'), bad = [], ng = (...a) => bad.push(a.join(' '));
const chars = rd('chars.js'), story = rd('story.js'), audio = rd('audio.js'), B = C.beasts(HV);
const moods = new Set([...chars.matchAll(/\b([a-z]+): \['(?:[a-z]+)', -?[\d.]+/g)].map(m => m[1]).concat('mad')), cmds = new Set([...story.slice(0, story.indexOf('const go =')).matchAll(/\b([a-z0-9]+): (?:async )?(?:a|\(\)) =>/g)].map(m => m[1]));
const NEW = ['cue', 'tag', 'map', 'heal', 'open', 'read', 'if', 'else', 'end', 'give', 'item', 'set', 'coin'], used = {}, songs = new Set([...audio.matchAll(/^\s{4}([a-z0-9]+): \{ bpm/gm)].map(m => m[1])), ses = new Set([...audio.matchAll(/^\s{4,}([a-z0-9]+): (?:\(|async|t|\[|v|p|n|a|=>)/gm)].map(m => m[1]));
const who = new Set([...Object.keys(HV.things), ...Object.keys(HV.beasts), ...Object.keys(C.things), ...Object.keys(B), '-', 'mapart']); const setter = new Set(), getter = new Set(), cues = {}; let lines = 0, letters = 0;
const TELL = [[/おかえり/, 'おかえり'], [/リナ|ヴェルダ|絆|運命|選ばれし|伝説の|闇|光の力|三百年まえから|サンタ|クリスマス/, '書かない言葉'], [/七つ目の街灯/, '七つ目の街灯']], IDS = /rinara|rina|okaeri|kuni/i;
function text(id, src, where) {
  if (/おかえり/.test(src)) ng(where, '章内で言わない言葉', src); TELL.slice(1).forEach(([re, n]) => { if (re.test(src)) ng(where, n, src); });
  const plain = src.replace(/\{[a-z]+\}/g, '');
  if (/[A-Za-z]{2,}/.test(plain)) ng(where, '英字', src); if (!where.endsWith('.hints') && /[0-9]/.test(plain)) ng(where, '算用数字', src); const rows = plain.split('\n'); rows.forEach(r => { if (r.length > 78) ng(where, `長い（${r.length}字）`, src); }); if (/^[ 　]|  /.test(plain)) ng(where, '空き', src); if ((plain.match(/「/g) || []).length !== (plain.match(/」/g) || []).length) ng(where, 'かぎ', src);
}
function script(txt, where, count) {
  if (!txt) return 0; if (typeof txt === 'function') { try { txt = txt({ F: () => 0, has: () => 0 }); } catch (e) { ng(where, '関数', e.message); return 0; } } let n = 0, depth = 0;
  C.lines(txt).forEach(ln => {
    if (ln[0] === '@') { const a = ln.slice(1).split(' '), k = a.shift(); used[k] = (used[k] || 0) + 1; if (!cmds.has(k) && !NEW.includes(k)) ng(where, '命令', ln); if (k === 'if') { depth++; try { C.when(W0, a.join(' ')); getter.add(a.join(' ')); } catch (e) { ng(where, e.message); } } if (k === 'end') depth--;
      if (k === 'cue') cues[a[0]] = (cues[a[0]] || '') + ' ' + where; if (k === 'set') setter.add(a[0]); if (k === 'give' && !C.gear[a[0]] && !HV.gear.EQ[a[0]]) ng(where, '装備', ln); if (k === 'item' && !C.items[a[0]] && !HV.gear.ITEMS[a[0]]) ng(where, '道具', ln); if (k === 'tag' && !C.tags[a[0]]) ng(where, '名札', ln); if (k === 'read' && !C.reads[a[0]]) ng(where, '読みもの', ln); if (k === 'bgm' && !songs.has(a[0]) && !['tower', 'lampwindow', 'none'].includes(a[0])) ng(where, '曲', ln); if (k === 'se' && !new RegExp("\\b" + a[0] + "\\b").test(audio)) ng(where, '効果音', ln); return; }
    const p = C.parse(ln); if (!who.has(p.who)) ng(where, '話し手', ln); if (p.mood && !moods.has(p.mood)) ng(where, '表情', ln); text(p.who, p.text, where); n++; lines += count ? 1 : 0; letters += count ? p.text.replace(/\s/g, '').length : 0;
  }); if (depth) ng(where, '@if と @end'); return n;
}
const W0 = { F: () => 0, has: () => 0, knows: () => 0, step: 'w1', ph: 'snow', place: 'lounge', ents: [], g: () => null, s: () => ({}), n: () => 0, later: () => 0 };
// 場面
const table = []; let must = 0;
C.scenes.forEach(s => { let n = 0; s.parts.forEach(p => { [['intro', p.intro], ['outro', p.outro], ...Object.entries(p.talks || {}).map(([k, t]) => ['talk:' + k, t.txt]), ...(p.calls || []).map((t, i) => ['call' + i, t])].forEach(([k, t]) => { n += script(t, `${p.id}.${k}`, 1); }); (Array.isArray(p.hints) ? p.hints : []).forEach(h => text('-', h, p.id + '.hints')); if (typeof p.goal === 'string') text('-', p.goal, p.id + '.goal'); if (p.fight && !C.fights[p.fight]) ng(p.id, '戦い'); }); table.push([s.id, n, s.cap]); must += n; if (s.cap && n > s.cap) ng(s.id, `行の上限 ${n}/${s.cap}`); });
// 進行の確定は舞台の人物または物から。実際の配置・発言・選択肢・完了印を組にして調べる。
const decisions=Object.entries(C.decisions);
if(decisions.length!==10)ng('進行の選択肢',decisions.length,'か所（10か所必要）');
for(const [step,d] of decisions){
  const p=C.part(step), ids=d.people||d.objects;
  if(!p){ng(step,'進行IDがない');continue;}
  if(!!d.people===!!d.objects || !Array.isArray(ids) || !ids.length || new Set(ids).size!==ids.length){
    ng(step,'対象は人物か物のどちらか一方を重複なく指定する');continue;
  }
  const place=p.at||C.scenes.find(s=>s.id===p.scene).at;
  const flags={sorted:1,starLit:1,pale2:1}, w={...W0,step,place,ph:p.ph,F:k=>flags[k]};
  const room=C.places[place], here=new Set([...(room.keep||[]),...C.entsOf(w,place).map(e=>e.id)]);
  if(room.party)for(const id of ['lotta','nils'])here.add(id);
  const word=(field,t)=>{
    if(typeof t!=='string'||!t.trim())ng(step,field,'文がない');
    else text('-',t,step+'.'+field);
  };
  word('label',d.label);
  if(d.chat&&!d.people)ng(step,'通常会話の相手がいない');
  if(d.ask!==undefined){
    word('stay',d.stay);
    if(d.accept!==undefined)word('accept',d.accept);
    if(d.stay===(d.accept||d.label))ng(step,'両方の答えが同じ');
    if(!who.has(d.speaker||'fin'))ng(step,'話し手',d.speaker);
    if(!moods.has(d.mood||'normal'))ng(step,'表情',d.mood);
  }else if(d.people||d.stay||d.accept)ng(step,'問いがない');
  for(const id of ids){
    if(!here.has(id))ng(step,place,'対象がいない',id);
    if(d.people&&!C.talk[id])ng(step,'会話がない',id);
  }
  const count=step==='w5d'?(1<<C.lamps.length)-1:1;
  for(let mask=1;mask<=count;mask++){
    w.s=id=>({light:mask & (1<<C.lamps.indexOf(id))});
    if(d.ask!==undefined)word('ask',typeof d.ask==='function'?d.ask(w):d.ask);
    for(const id of ids)if(C.decision(w,id)!==d)ng(step,'確定できない',id);
  }
  const hints=typeof p.hints==='function'?p.hints(w):p.hints;
  if(!hints?.some(t=>t.includes(d.label)))ng(step,'しるべに選択肢がない',d.label);
  if(!d.flag || p.test(w))ng(step,'確定前の印',d.flag);
  flags[d.flag]=d.value?d.value(w):1;
  if(!p.test(w)||ids.some(id=>C.decision(w,id)))ng(step,'確定後の印',d.flag);
}
console.log('進行の選択肢',decisions.length,'か所');
const must0 = [lines, letters];
Object.entries(C.talk).forEach(([k, g]) => { if (!who.has(k) && !C.tags[k]) ng('talk', k); g.forEach(([x, l]) => { try { C.when(W0, x); } catch (e) { ng('talk.' + k, e.message); } l.forEach(t => script(t, 'talk.' + k, 1)); }); }); (C.duo || []).forEach(d => script(d.txt, 'duo.' + d.id, 1));
Object.entries(C.tags).forEach(([k, t]) => { script(t.ask, 'tag.' + k, 1); script(t.refuse, 'tag.' + k, 1); Object.values(t.say || {}).forEach(x => text('-', x, 'tag.say.' + k)); (t.notes || []).forEach(x => text('-', x, 'tag.notes.' + k)); if (t.battle && t.battle.open) try { C.when(W0, t.battle.open); } catch (e) { ng('tag', k, e.message); } });
Object.entries(C.sides).forEach(([k, s]) => { if (s.name.length > 12) ng('side', k, '名前が長い'); ['ask', 'end', 'perfect'].forEach(q => script(s[q], 'side.' + k + '.' + q, 1)); (s.on || []).forEach((o, i) => script(o.txt, 'side.' + k + '.on' + i, 1)); s.hints.forEach(h => text('-', h, 'side.' + k)); setter.add('q_' + k); });
Object.entries(C.lost).forEach(([k, l]) => { script(l.back, 'lost.' + k, 1); l.clue.forEach(t => script(t, 'lost.' + k, 1)); }); Object.entries(C.vials).forEach(([k, l]) => { script(l.after, 'vial.' + k, 1); text('-', l.voice || '', 'vial.' + k); }); Object.entries(C.mirages).forEach(([k, l]) => { script(l.txt, 'mirage.' + k, 1); script(l.give, 'mirage.' + k); }); script(C.leftover.shade.txt, 'leftover', 1); script(C.heaps.txt, 'heaps', 1); Object.entries(C.memo).forEach(([k, l]) => text('-', typeof l === 'function' ? l(W0) : l, 'memo' + k)); Object.entries(C.secrets).forEach(([k, l]) => script(l.txt, 'secret.' + k, 1)); Object.keys(C.reads).forEach(k => { const r = C.reads[k]; (Array.isArray(r) ? r.map(q => q[1]) : [r.t]).forEach(t => { text('-', t, 'reads.' + k); if (t.split('\n').length > 20) ng('reads', k, '二十行'); }); });
// 戦い
Object.entries(C.fights).forEach(([k, f]) => { f.foes.forEach(q => { if (!B[q]) ng('fight', k, q); }); (f.env || []).forEach(q => { const n = q.replace(/[0-9]$/, ''); if (!HV.things[q] && !C.things[q] && !HV.things[n]) ng('fight', k, '物', q); }); ['intro', 'win', 'lose', 'prize', 'onHalf'].forEach(q => typeof f[q] === 'string' && script(f[q], 'fight.' + k + '.' + q, 1)); ['open', 'loseTip'].forEach(q => f[q] && text('-', f[q], 'fight.' + k)); if (f.bgm && !songs.has(f.bgm)) ng('fight', k, '曲', f.bgm); });
Object.entries(C.fights).forEach(([k, f]) => f.guest && [f.guest.say, f.guest.hit.txt].forEach(t => script(t, 'fight.' + k + '.guest', 1)));
// 反応文
const EV = new Set([...Object.keys(HV.laws.EV), ...Object.keys(C.EV)]); let react = 0;
['it', 'self'].forEach(q => Object.entries(C.react[q]).forEach(([k, o]) => { if (!who.has(k) && !C.things[k] && !/^(bell|house|person|thing|any)/.test(k)) ng('react', q, k); Object.entries(o).forEach(([ev, l]) => { if (q === 'it' && !EV.has(ev) && ev !== '*' && ev !== '') ng('react', k, 'できごと', ev); [].concat(l).forEach(t => { text('-', t, `react.${q}.${k}.${ev}`); react++; }); }); }));
C.react.see.forEach(([a, b, ev, t]) => { if (!who.has(a)) ng('react.see', a); if (ev && !EV.has(ev)) ng('react.see', 'できごと', ev); text(a, t, 'react.see'); react++; });
// 物・場所・寄り道のデータ名
Object.entries(C.places).forEach(([k, p]) => { if (p.bgm && !songs.has(p.bgm) && !['tower', 'lampwindow'].includes(p.bgm)) ng('place', k, '曲', p.bgm); const ids = {}; p.ents.forEach(([kind, id, x, y, o]) => { if (!HV.things[kind] && !C.things[kind] && !B[kind] && !HV.beasts[kind]) ng('place', k, '種類', kind); if (x < 0 || x > 1600 || y < 150 || y > 700) ng('place', k, id, '位置'); (ids[id] = ids[id] || []).push((o || {}).if || ''); if (o && o.t) text('-', o.t, 'place.' + k + '.' + id); if (o && o.read && !C.reads[o.read]) ng('place', k, '読みもの', o.read); }); });
Object.entries(C.things).forEach(([k, d]) => text('-', d.t || '', 'thing.' + k));
// ファイルに 書かない約束の言葉（データ名と 注釈も）
ORDER.forEach(f => fs.readFileSync(path.join(HERE, 'data', f + '.js'), 'utf8').split('\n').forEach((l, i) => { if (IDS.test(l) || /リナラ|国の名は/.test(l)) ng(f, i + 1, '伏せる名', l.slice(0, 80)); if (/「おかえり」/.test(l)) ng(f, i + 1, 'おかえり', l.slice(0, 80)); }));
if (C.scenes.length !== 23 || !C.sides.reading) ng('本筋と任意のS10で24場面');
if (C.parts().length !== 46 || new Set(C.parts().map(p => p.id)).size !== 46) ng('進行IDは46個');
if (Object.values(C.fights).filter(f => f.must).length !== 7) ng('必須戦は7戦');
if (C.TAGS.length !== 31 || C.TAGS[0] !== 'pupilB') ng('一枚目の名札');
for (const [id,tag] of Object.entries(C.tags)) {
  if (C.order(tag.from) < 0 || !C.places[tag.at]) ng('名札の場所', id);
  if (tag.askBy?.startsWith('side:') && !C.sides[tag.askBy.slice(5)]) ng('名札の依頼',id);
}
for (const [id,s] of Object.entries(C.sides)) {
  if (!C.places[s.at]) ng('依頼場所',id);
  if (!C.tags[s.who] && !s.auto) ng('依頼主',id);
  try { C.when(W0, s.open); } catch(e) { ng('依頼',id,e.message); }
}
console.log('本筋',C.scenes.length,'場面',must,'行、任意のS10を含む依頼',Object.keys(C.sides).length,'件');
console.log(table.map(([id,n])=>id+' '+n).join('  ')); console.log(`せりふと地の文 ${lines} 行 ${letters} 字（本筋の場面 ${must0.join(' 行 ')} 字） ／ 反応文 ${react} ／ 名札の返事 ${Object.values(C.tags).reduce((a, t) => a + Object.keys(t.say || {}).length, 0)} ／ 演出 ${Object.keys(cues).length} 種`);
bad.forEach(b => console.log('✕', b)); console.log(bad.length ? 'あやまり ' + bad.length : '✓ すべて実在・約束どおり'); process.exitCode = bad.length ? 1 : 0; module.exports = { cues, used };
