/* 置き場所の試写。A-2 の背景（読むだけ）の上に、places.js のとおりに今回の物をならべる。人物は背丈と立ち位置の影で示す。
   物の状態は、本編と同じ HV.laws.make（札 → 状態）と A.resolve（状態 → 姿）で決める */
window.SceneStage = (() => {
  'use strict';
  const A = ObjectArt, C = Ch2, H = window.HV, L = H.laws, DARK = new Set(['tw1/idle', 'tw2/idle', 'tw3/idle', 'tw4/dark', 'tw5/storm', 'tw5/idle', 'tw5/road', 'tw7/night', 'tw7/mirror', 'court/night', 'court/lit', 'town/festival']);
  if (!H.WORDS.mira) { H.WORDS.mira = { id: 'mira', kana: 'ミラ', hue: '#4378bd', adj: '写っている', do: '写す', nadj: '写っていない' }; H.WORD_ORDER.push('mira'); L.TAG.mira = 'mira'; }
  Object.keys(C.things).forEach(k => { H.things[k] = Object.assign({ kind: k }, C.things[k]); });
  H.S = Object.assign(H.S || {}, { f: {}, ents: {}, white: {}, shade: {}, side: {}, words: C.MUST.concat('mira'), beasts: {}, exp: 0 }); H.F = H.F || (() => 0); H.ph = H.ph || (() => false); H.at = H.at || (() => false);
  const make = (kind, id, x, y, o = {}) => { const d = H.thing(kind, id, x, y, o), e = L.make(d, id); e.kind = kind; Object.assign(e.s, d.st || {}); if ((d.mirage || d.mira) && !(d.st && 'mira' in d.st)) e.s.mira = 1; e.seed = A.tower.seedOf(kind, id, o); return e; };
  // 見せるための窓口。step まで進んだものとして、印を推しはかる
  const world = step => {
    const f = { ch1: {shade:{}} }, w = {
      step, ph:C.part(step).ph, F:k=>f[k], has:()=>true,
      knows:k=>k!=='mira'||C.order(step)>=C.order('m1'), n:()=>0, later:()=>true,
      g:id=>w.ents.find(e=>e.id===id), s:id=>w.g(id)?.s||{}, ents:[]
    };
    for(const p of C.parts().slice(0,C.order(step))){
      for(const txt of [p.intro,p.outro]) if(typeof txt==='string'){
        for(const m of txt.matchAll(/@set (\w+)/g))f[m[1]]=1;
      }
      if(p.fight)f['f_'+p.fight]=1;
      if(p.id==='w5d')f.signal=5;
      if(p.id==='m1')f.stars=[{light:1},{fly:1,light:1},{}];
      if(p.id==='j4')delete f.hiding;
    }
    if(step==='xx'){f.white_pupilB=1;f.lake=1;}
    return w;
  };
  // 本編の小物と背景の描画のみを利用。制作室用の状態にセーブ機能は持たせない。
  const sample={}, context=H.world={};
  H.stage={box:e=>e};
  H.objects={pos:H.stage.box}; // 一層の隠れた物の輪にも、制作室の配置座標を使う
  H.winter={ready:true,world:()=>sample};
  H.opts={calm:true};
  const backdrop=WinterGrounds.list.map(g=>g.id==='lounge' ? {
    ...g,actions:g.actions.concat('signal','signalDay'),labels:{...g.labels,signal:'寮の窓・夜',signalDay:'寮の窓・昼'}
  }:g).concat({id:'west',name:'ソルベリの西口',actions:['day','storm','night'],labels:{day:'昼',storm:'吹雪',night:'夜'}});
  const special=(id,act)=>id==='west'||act.startsWith('signal');
  let layer;
  const ready=async(id,act)=>{
    const art=H.winter.art;
    if(special(id,act)){
      const plate=await art.plate(id,act);
      layer={id,act,plate};return plate;
    }
    return WinterGrounds.prepare(id,act);
  };
  const prop=e=>!e.d.person&&H.winter.art?.props.get(e.d.art||e.kind);
  const kept = id => { const p = C.places[id]; if (!p.keep || !p.keep.length || !H.places[id]) return []; try { return C.kept(p, H.places[id]).map(d => { const e = L.make(d, d.id); e.kind = d.kind; Object.assign(e.s, d.st || {}); e.old = 1; const q = (p.points || {})[d.id]; if (q) { e.x = q[0]; e.y = q[1]; e.k = q[2]; } e.seed = d.seed || ((d.kind === 'torch' || d.kind === 'mushroom') && A.WHERE_ID ? A.WHERE_ID[d.kind].indexOf(d.id) + 1 : 1) || 1; return e; }); } catch (x) { return []; } };
  const people = e => !!(e.d.person || H.beasts && H.beasts[e.kind] || C.beastKeys.has(e.kind)); C.beastKeys = new Set(Object.keys(C.beasts(H)));
  const ents = (id, w, old = true) => { const P = C.places[id], l = C.entsOf(w, id).map(q => { const e = make(q.kind, q.id, q.x, q.y, q.o), at = (P.points || {})[q.id]; if (at) { e.x = at[0]; e.y = at[1]; e.k = at[2]; } return e; }); if (old) l.push(...kept(id)); [['fin', 'フィン', 205, 0, 0], ['lotta', 'ロッタ', 192, 128, -38], ['nils', 'ニルス', 190, 250, 12]].forEach(([k, n, h, dx, dy]) => { const e = make(k, k, P.party[0] - dx, P.party[1] + dy); e.name = n; e.d.h = e.d.h || h; e.party = 1; l.push(e); }); w.ents=l;w.place=id;l.world=w;return l; };
  const type = e => e.kind === 'lamp' ? 'pole' : e.kind, z = e => e.d.z ?? (e.kind === 'pond' || e.kind === 'puddle' ? e.y - 400 : e.y);
  const figure = (c, x, y, h = 265, col = '#1c1a3a80') => { c.save(); c.translate(x, y); c.scale(h / 265, h / 265); c.fillStyle = col; c.beginPath(); c.ellipse(0, -216, 44, 48, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-30, -166); c.quadraticCurveTo(0, -180, 30, -166); c.lineTo(46, -60); c.lineTo(22, -56); c.lineTo(20, 0); c.lineTo(-20, 0); c.lineTo(-22, -56); c.lineTo(-46, -60); c.closePath(); c.fill(); c.restore(); };
  window.WinterPeople ||= {draw:(c)=>figure(c,0,0)};
  const view = (e, o = {}) => { const s = { ...e.s }; if (o.reveal && C.lost[e.id]) s.hid = 0; const r = A.resolve(type(e), s, { pale: !!(e.lost && e.lost.length), open: !!e.open, grown: e.size - e.size0, size: e.size }); return { state: r.state, up: r.up, noVane: e.d.noVane, role: 'target', mag: 1.46 ** (e.size - e.size0), lod: 2, dark: !!o.dark, small: !!o.small, hid: !!s.hid }; };
  const paint = (c, e, t, o = {}) => { const k = type(e), v = view(e, o), q = e.k || A.scaleOf(k, 265); c.save(); c.translate(e.x, e.y - (e.s.up > 0 ? 26 + 5 * Math.sin(t * 1.7) : 0)); c.scale(q, q); if (v.hid) { c.globalAlpha *= .16; } A.paint(c, k, e.seed, v); A.live(c, k, e.seed, { ...v, t, calm: o.calm }); if (o.dark && A.glow && !v.hid && !o.flat) A.glow(c, k, e.seed, { ...v, t }); c.restore(); };
  const label = (c, e) => { const s = e.name || e.id; c.font = '600 15px "Yu Gothic UI",sans-serif'; const w = c.measureText(s).width + 12; c.fillStyle = '#2b2140d0'; c.fillRect(e.x - w / 2, e.y + 5, w, 22); c.fillStyle = '#fff6e2'; c.textAlign = 'center'; c.fillText(s, e.x, e.y + 21); c.textAlign = 'left'; };
  let page = null; const night = () => { if (!page) { const v = document.createElement('canvas'); v.width = 1600; v.height = 900; page = v.getContext('2d'); } page.clearRect(0, 0, 1600, 900); return page; };
  const draw = (c, id, act, t, list, o = {}) => {
    A.bank.enter('制作室:' + id); A.bank.tick(); c.save(); Object.assign(sample,list.world);Object.assign(context,{place:id,ents:list});
    if(special(id,act)){
      if(layer?.id===id && layer.act===act)c.drawImage(layer.plate,0,0);
    }else WinterGrounds.draw(c, id, t, act, { snow: o.snow ?? true });
    if(H.winter.art)H.winter.art.under(c,t,act);
    const dark = DARK.has(id + '/' + act), l = list.slice().sort((a, b) => z(a) - z(b));
    // 夜の場面。本編の明かりの重ね（乗算）のかわりに、物の層だけを夜の色へ寄せ、火や灯りを上から足す
    const shade = dark && (id === 'court' || id === 'town' ? .44 : .2), lay = shade ? night() : null; if (lay) { for (const e of l) if (!prop(e) && A.kinds[type(e)] && !people(e)) paint(lay, e, t, { ...o, dark, flat: 1 }); lay.save(); lay.globalCompositeOperation = 'source-atop'; lay.fillStyle = `rgba(38,42,104,${shade})`; lay.fillRect(0, 0, 1600, 900); lay.restore(); c.drawImage(lay.canvas, 0, 0, 1600, 900); for (const e of l) if (!prop(e) && A.kinds[type(e)] && !people(e) && !e.s.hid) { const k = type(e), q = e.k || A.scaleOf(k, 265); c.save(); c.translate(e.x, e.y); c.scale(q, q); A.glow(c, k, e.seed, { ...view(e, { ...o, dark }), t }); c.restore(); } }
    for (const e of l) {
      const a=prop(e);
      if(a) {
        c.save();c.translate(e.x,e.y-(e.s.up?25:0));c.scale(e.k||1,e.k||1);
        a.draw(c,e,t);c.restore();
      }else if (A.kinds[type(e)] && !people(e)) { if (!lay) paint(c, e, t, { ...o, dark }); } else if (o.who !== false) figure(c, e.x, e.y, Math.min(300, (e.d.h || 200) * 1.22) * (e.k || 1), e.party ? '#2b2f558c' : '#6b2f5580'); }
    if (o.names) l.forEach(e => { if (!e.d.person || o.who !== false) label(c, e); }); c.restore(); return l.length;
  };
  return { make, world, ents, draw, paint, view, figure, people, type, z, DARK, ready,backdrop,prop };
})();
