/* 突きあわせ用：でたらめだが かならず唱えられる手。ふだんは出ない組み合わせまで 通すためのもの（人のまねではない） */
module.exports = (rng, words) => function (HV, b, items) {
  const r = rng(); if (r < .02) return b.ents.some(e => e.side === 'a' && e.id !== 'fin')
    ? { k: 'breath', stance: b.stance === 'watch' ? 'fight' : 'watch' } : { k: 'breath' };
  if (r < .1 && items) { const l = Object.keys(items).filter(k => items[k] > 0); if (l.length) return { k: 'item', i: rng.pick(l) }; }
  if (r < .2) return { k: 'breath' };
  const ws = words.filter(w => w !== 'non'), seq = m => { const a = []; const n = 1 + Math.floor(rng() * m); for (let i = 0; i < n; i++) { if (words.includes('non') && rng() < .35) a.push('non'); a.push(rng.pick(ws)); } return a; };
  for (let i = 0; i < 8; i++) {
    const live = b.ents.filter(e => !e.gone && !e.down && !e.s.hid); if (!live.length) break; const who = rng() < .3 ? { sel: rng() < .2 ? [] : seq(2) } : { id: rng.pick(live).id }, sp = { who, fx: seq(3) };
    if (HV.lang.read(sp.fx).list.some(t => t.w === 'vel' && !t.neg)) sp.to = rng.pick(live).id;
    if (!HV.laws.targets(b.ents.filter(e => !e.gone && !e.down), sp.who).length) continue; if (!HV.battle.check(b, sp)) return { k: 'cast', sp };
  }
  return { k: 'breath' };
};
