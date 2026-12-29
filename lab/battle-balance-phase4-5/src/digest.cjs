/* 戦況を 比べられる文字列にする（本物の進行・速い台・ブラウザの三つで 同じものを使う） */
module.exports = b => {
  const bag = o => Object.keys(o).filter(k => o[k]).sort().map(k => k + ':' + (typeof o[k] === 'object' ? JSON.stringify(o[k]) : o[k])).join(',');
  return [`T${b.turn}`, `声${b.voice}/${b.maxVoice}`, '食' + bag(b.eaten), '金' + b.gold.length, b.stance].concat(b.ents.map(e => `${e.id}=${e.max ? e.hp + '/' + e.max : '-'}${e.gone ? '!' + e.gone : ''}${e.down ? '!down' : ''} z${e.size} {${bag(e.s)}} [${bag(e.t)}]${e.intent && !e.gone ? ` <${e.intent.k}${e.intent.n === undefined ? '' : e.intent.n}${e.intent.t ? '>' + e.intent.t : ''}>` : ''}${e.m ? ' (' + bag(e.m) + ')' : ''}`)).join(' | ');
};
