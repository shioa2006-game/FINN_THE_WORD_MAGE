/* 突きあわせ１： node tools/parity.cjs [組ごとの回数=20] [案=V0]
 * 本物の進行（fight.js・story.js・sides.js・play.js）と、速い台（src/round.cjs）に、同じ初期状態と 同じ手を与え、
 * 一巡ごとの戦況（体力・声・状態・持続・大きさ・予告・リブラの段階）と勝敗が ひと文字も違わないかを見る。 */
const { open } = require('../src/native.cjs'), { loadGame } = require('../src/game.cjs'), R = require('../src/round.cjs'), digest = require('../src/digest.cjs'), rngOf = require('../src/rng.cjs'), policy = require('../src/random-policy.cjs');
const ENC = require('../data/encounters.json'), N = +process.argv[2] || 20, V = (process.argv[3] && process.argv[3] !== 'V0') ? require('../src/variants.cjs').get(process.argv[3]) : null;
const ALL = ['ruf', 'ig', 'ak', 'non', 'gran', 'som', 'sil', 'tera', 'sana', 'vel', 'lumi', 'ami', 'tor', 'vita', 'nil'];
const HOW = { drill: ['d1'], library: ['l3'], kabu: ['g2'], kaeru: ['hill'], usagi: ['hill'], usagi2: ['hill'], dake: ['forest'], hino: ['gorge'], shika: ['gorge'], yoroi: ['ruin1'], libra: ['ruin2'], kage: ['forest'] };
const PHASE = { drill: 'drill', library: 'library', kabu: 'greenhouse', kaeru: 'hill', usagi: 'hill', usagi2: 'forest', dake: 'forest', hino: 'gorge', shika: 'gorge', yoroi: 'ruin1', libra: 'ruin2', kage: 'free' };
const begin = id => async HV => {
  if (id.startsWith('axel')) { const n = +id.slice(4); HV.S.f.duelN = n; if (n) HV.S.side.duel = 2; HV.world.build('court'); return HV.sides.talk(HV.world.get('axel')); }
  const h = HOW[id][0]; if (/^[a-z]\d$/.test(h)) return HV.story.steps.find(s => s.id === h).retry(); HV.world.build(h); return HV.play.battle(id);
};
(async () => {
  let fights = 0, turns = 0, bad = 0; const tally = {}, HV2 = loadGame(V);
  const only = process.argv[4]; for (const id of Object.keys(ENC)) if (!only || only.split(',').includes(id)) for (let n = 0; n < N; n++) {
    const rng = rngOf(rngOf.hash(id) + n * 7919), lv = 1 + Math.floor(rng() * 10), words = ALL.filter(w => ['ruf', 'ig', 'ak'].includes(w) || rng() < .7);
    const eq = { staff: rng.pick(['mebae', 'kashi', 'hiuchi', 'kazakiri', 'inazuma', 'kage']), robe: rng.pick(['seifuku', 'tabi', 'koke', 'seven']), charm: rng.pick(['none', 'tategami', 'muffler', 'ame', 'ring']) }, items = { pan: 2, drop: 2, kona: 2 }, ami = words.includes('ami') ? 1 : 0;
    const a = open({ variant: V, state: HV => { HV.S.exp = HV.gear.NEED[lv]; HV.S.words = words.slice(); HV.S.eq = Object.assign({}, eq); HV.S.items = Object.assign({}, items); HV.S.phase = id.startsWith('axel') ? (id === 'axel0' ? 'library' : 'free') : PHASE[id]; Object.assign(HV.S.f, { crossed: 1, ruinlit: 1 }, ami ? { ami: 1 } : {}); } });
    const acts = [], seen = [], pol = policy(rngOf(n * 31 + 5), words); a.log.length = 0; let k = 0;
    const r = await a.fight(begin(id), b => { seen.push(digest(b)); if (k++ > 60) { acts.push({ k: 'flee' }); return { k: 'flee' }; } const act = pol(a.HV, b, a.HV.S.items); acts.push(JSON.parse(JSON.stringify(act))); return act; });
    const f = R.start(HV2, Object.assign({}, ENC[id], { S: { exp: HV2.gear.NEED[lv], eq, words, items, ami } })); let i = 0, res = null, why = '';
    while (!res) { if (f.b.turn >= 80) { res = 'stuck'; break; } const fin = HV2.battle.get(f.b, 'fin'); if (fin.s.sleep || fin.s.ice) { res = R.round(f, { k: 'none' }); continue; } const d = digest(f.b); if (d !== seen[i]) { why = `${i + 1}手目の まえの戦況\n  本物 ${seen[i]}\n  速い ${d}`; break; } res = R.round(f, acts[i++]); turns++; }
    const end = !why && r.res !== 'flee' && r.res !== 'stuck' && digest(f.b) !== digest(r.b) ? `終わりの戦況\n  本物 ${digest(r.b)}\n  速い ${digest(f.b)}` : ''; fights++; tally[r.res] = (tally[r.res] || 0) + 1;
    if (why || end || res !== r.res) { bad++; if (bad < 6) console.log(`✗ ${id} #${n} Lv${lv} 本物=${r.res} 速い=${res} ${why || end}`); }
  }
  console.log(`${bad ? '✗' : '✓'} 突きあわせ ${V ? V.id : 'V0'}：${fights}戦・${turns}巡、ちがい ${bad}件　結果の内わけ ${JSON.stringify(tally)}`); process.exit(bad ? 1 : 0);
})();
