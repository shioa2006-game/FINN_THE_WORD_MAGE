/* 本編から、第一章の すべての戦闘の しつらえを 取り出す： node tools/extract.cjs
 * story.js・sides.js・places.js を本物のまま動かし、HV.fight.start に渡された設定を そのまま書きとめる（書き写しをしない）。 */
const fs = require('fs'), path = require('path'), { open } = require('../src/native.cjs');
const ALL = ['ruf', 'ig', 'ak', 'non', 'gran', 'som', 'sil', 'tera', 'sana', 'vel', 'lumi', 'ami', 'tor', 'vita', 'nil'];
const step = id => HV => HV.story.steps.find(s => s.id === id).retry();
const field = (place, grp) => HV => { HV.world.build(place); return HV.play.battle(grp); };
const duel = n => async HV => { HV.S.f.duelN = n; if (n) HV.S.side.duel = 2; HV.world.build('court'); await HV.sides.talk(HV.world.get('axel')); };
const LIST = [
  ['drill', step('d1'), 'drill', {}], ['kaeru', field('hill', 'kaeru'), 'hill', {}], ['usagi', field('hill', 'usagi'), 'hill', {}], ['library', step('l3'), 'library', {}], ['kabu', step('g2'), 'greenhouse', {}],
  ['axel0', duel(0), 'library', {}], ['usagi2', field('hill', 'usagi2'), 'forest', {}], ['dake', field('forest', 'dake'), 'forest', {}], ['hino', field('gorge', 'hino'), 'gorge', {}], ['shika', field('gorge', 'shika'), 'gorge', { crossed: 1 }],
  ['yoroi', field('ruin1', 'yoroi'), 'ruin1', { ruinlit: 1 }], ['libra', field('ruin2', 'libra'), 'ruin2', {}], ['axel1', duel(1), 'free', {}], ['axel2', duel(2), 'free', {}], ['axel3', duel(3), 'free', {}], ['axel4', duel(4), 'free', {}], ['kage', field('forest', 'kage'), 'free', {}],
];
(async () => {
  const out = {};
  for (const [id, start, phase, f] of LIST) {
    const a = open({ state: HV => { HV.S.exp = 1200; HV.S.words = ALL.slice(); HV.S.phase = phase; Object.assign(HV.S.f, f); } });
    const r = await a.fight(start, () => ({ k: 'flee' })), c = a.cfg; if (!c) throw new Error('戦闘が はじまらない：' + id);
    out[id] = { foes: c.foes, env: c.env || ['stone'], solo: c.solo ? 1 : 0, scale: c.scale || 1, noFlee: c.noFlee ? 1 : 0, noReward: c.noReward ? 1 : 0, events: ['intro', 'onTurn', 'after1', 'onFoe'].filter(k => c[k]) };
  }
  const file = path.join(__dirname, '../data/encounters.json'), t = '{\n' + Object.keys(out).map(k => ` ${JSON.stringify(k)}: ${JSON.stringify(out[k])}`).join(',\n') + '\n}';
  if (process.argv.includes('--check')) { const same = JSON.stringify(JSON.parse(fs.readFileSync(file, 'utf8'))) === JSON.stringify(out); console.log(same ? '✓ 戦闘の しつらえは 本編と同じ' : '✗ 本編の しつらえが 変わっている'); process.exit(same ? 0 : 1); }
  fs.writeFileSync(file, t + '\n'); console.log(t);
})();
