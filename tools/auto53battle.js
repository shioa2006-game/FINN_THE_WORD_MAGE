// 本編の検証用。手番が来たら一手だけ、プレイヤーと同じ入口から選ぶ。
// p.add_script_tag(path='tools/auto53battle.js')、p.evaluate('auto53battle()')
// peace は 紙を読んで名を告げ、鏡には やさしい言葉を写す。half は 力が半分になってから告げる。left／right は 力だけで進む
window.auto53battle = (hands='peace') => {
  const H=HV,B=H.battle,b=H.bt,retry=document.querySelector('#over.on [data-r="3"]');
  if (retry) { retry.click(); return 'retry'; }
  if (!b?.opt.winter || b.over || H.busy() || !H.world.fighting) return '';
  const id=b.opt.winter,u=B.foes(b).at(hands==='left'?-1:0),fin=B.get(b,'fin'),Q=H.sp;
  if (!u || fin.down) return '';
  H.ui.clearSpell();
  const cast=(who,fx,to,letter)=>{
    Object.assign(Q,{who,fx,to});H.ui.refresh();
    if (letter) { Q.letter=letter; Q.to=to; H.ui.refresh(); }
    H.play.cast();
    return JSON.stringify({who,fx,to,letter});
  };
  if (b.canName ? ['peace','half'].includes(hands) : hands==='peace' && Ch2.fights[id].look) { H.fight.special({k:'command'}); return b.canName ? 'command' : 'look'; }
  if (id==='katappo' && B.foes(b).length===2) return cast({id:u.id},['vel'],'katappo2');
  if (id==='mogomogo') return cast({id:u.id},['vel'],{name:u.m.to});
  if (id==='snowball') {
    if (b.turn===1) return cast({sel:['ruf']},['ig']);
    if (b.turn===2 && B.get(b,'bigSnow')) return cast({id:'bigSnow'},['ruf']);
    const shot=b.ents.find(e=>e.d.snowShot&&!e.gone);
    if (shot && B.get(b,'morten')) return cast({id:shot.id},['vel'],'morten');
  }
  if (id==='tsurara') return cast({id:'env0'},['ak']);
  if (id==='karasu') return cast({id:'env0'},['mira'],{sel:['ruf']},'lumi');
  if (id==='korobi' && H.S.tags.includes('pupilA')) return cast({id:u.id},['vel'],{name:'pupilA'});
  if (b.voice < 4) { H.fight.side('breath'); return 'breath'; }
  if (fin.hp < fin.max*.48) return cast({id:'fin'},['sana','sana']);
  if (u.intent?.mirror==='copy') return cast({id:u.id},hands==='peace' ? ['sana','ami','nil'].filter(k=>!u.m.glad.includes(k)).slice(0,2) : ['sana']);
  if (u.m?.copy && u.intent.k==='hit') return cast({id:u.id},['non','mira']);
  if (u.s.hid) return cast({sel:['nil']},['non','nil']);
  const fx=Array(Math.min(b.breath,b.voice)).fill(b.turn%2?'tor':'ig');
  return cast({id:u.id},fx);
};
