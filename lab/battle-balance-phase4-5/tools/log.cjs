/* 一戦を 文章で読む： node tools/log.cjs 案 戦闘 育ち 方針 [種] */
const { one, game } = require('../src/pool.cjs'); const [v, id, g, p, seed] = process.argv.slice(2), r = one({ v, id, g, p, n: +(seed || 0) + 1, raw: 1, log: 1 }).pop(), HV = game(v);
r.log.forEach(t => {
  console.log(`— ${t.turn}巡 声${t.voice} 予告：${t.plan.map(q => `${q.by} ${q.k}${q.n ? q.n : ''}${q.to ? '→' + q.to : ''}${q.stop ? '(' + q.stop + ')' : ''}`).join('／')}`);
  console.log('   フィン：' + (t.fin.k === 'cast' ? `${t.fin.say} → ${t.fin.to}${t.fin.fly ? '⇒' + t.fin.fly : ''}　${t.finHits.map(h => h.t).join('／')}` : t.fin.k + (t.fin.i || t.fin.why || '')) + (t.pals.length ? '　仲間：' + t.pals.map(q => q.by + ' ' + q.act + ' ' + q.t).join('／') : ''));
  console.log('   相手：' + t.foes.map(q => q.k + (q.why ? '(' + q.why + ')' : '') + ' ' + q.t).join('／') + (t.time.length ? '　とき：' + t.time.join('、') : '') + '　→ ' + Object.keys(t.hp).map(k => k + t.hp[k][0]).join(' '));
}); console.log(r.res, r.turns, JSON.stringify(r.dmg), 'assist', r.assist, 'prev', Math.round(r.prevented));
