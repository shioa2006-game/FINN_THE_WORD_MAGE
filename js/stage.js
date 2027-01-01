/* 舞台：背景の層、もの、状態の見た目、灯り、カメラ、ゆびさし */
(function () {
  'use strict';
  const HV = window.HV, O=HV.objects, P = HV.pen, L = HV.laws, p = P.p, INK = P.INK, sin = Math.sin, clamp = HV.clamp;
  const G = HV.stage = { shake: 0, flash: 0, cam: { x: 800, y: 0, z: 1, tx: 800, ty: 0, tz: 1 }, time: 'day', hot: null, marks: {}, t: 0, tower7: 0, quality: 1 };
  const W = HV.world = { ents: [], place: '', scene: null };
  let cv, c, lm, lc, sc, sg, vw = 1600, vh = 900, S = 1, R = 1, ox = 0, oy = 0, last = 0;
  G.init = () => { cv = HV.$('#view'); c = cv.getContext('2d', { alpha: false }); lm = P.canvas(200, 113); lc = lm.getContext('2d'); sc = P.canvas(760, 760); sg = sc.getContext('2d'); addEventListener('resize', G.resize); cv.addEventListener('pointermove', e => { const q = G.pt(e); if (e.pointerType==='mouse'&&!HV.busy()&&e.timeStamp-(G.hoverAt||0)>45) { G.hoverAt=e.timeStamp;G.hot=G.pick(q.x,q.y,0); } }); cv.addEventListener('pointerleave', () => { G.hot = null; }); let start,consumed=false;
    cv.addEventListener('contextmenu',e=>e.preventDefault());
    // 指を離すと候補が開き、続く合成クリックの宛先が候補の幕に変わる端末がある。
    // 同じ押下のクリックだけを幕の手前で止め、次の押下やキーボード操作は通す。
    document.addEventListener('pointerdown',e=>{if(e.isPrimary)consumed=false;},true);
    document.addEventListener('click',e=>{
      if(!consumed||!e.detail)return;
      consumed=false;e.preventDefault();e.stopImmediatePropagation();
    },true);
    cv.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)start=e;});
    cv.addEventListener('pointercancel',()=>{start=null;});
    cv.addEventListener('pointerup',e=>{
      const a=start;start=null;
      if(!a||HV.busy()||a.pointerId!==e.pointerId)return;
      if(Math.hypot(e.clientX-a.clientX,e.clientY-a.clientY)>12){consumed=true;return;}
      if(e.timeStamp-a.timeStamp>=430&&HV.ui.candidates){
        const q=G.pt(e);consumed=true;HV.ui.candidates(G.hitList(q.x,q.y,15),q);
      }
    });
    cv.addEventListener('click',e=>{
      const q=G.pt(e);HV.onStage?.(G.pick(q.x,q.y,e.pointerType==='mouse'?6:14),q);
    }); G.resize(); requestAnimationFrame(frame); };
  G.resize = () => {
    const app = HV.$('#app'), port = innerHeight > innerWidth * 1.05; app.classList.toggle('port', port); const w = port ? innerHeight : innerWidth, h = port ? innerWidth : innerHeight; app.style.width = w + 'px'; app.style.height = h + 'px'; app.classList.toggle('small', h < 520); app.classList.toggle('mid', h >= 520 && h < 700);
    const u = clamp(Math.min(w / 1280, h / 720), h < 520 ? .62 : .7, 1.7); app.style.setProperty('--u', u.toFixed(3) + 'px'); G.u = u;
    const ph = HV.$('#deckHeight')?.offsetHeight || h*.29;
    vw=w; vh=h;
    S=Math.min(w/1600,(h-ph)/536);
    ox=(1600-w/S)/2;oy=Math.max(0,684-(h-ph)/S);
    const dpr = Math.min(window.devicePixelRatio || 1, 2), maxW = G.quality >= 1 ? 2560 : 1600; R = Math.min(dpr, maxW / w);
    // 札が折り返すだけでも ResizeObserver が来る。画布や静止層を初期化するのは画素数が変わった時だけ。
    const px = Math.round(w * R), py = Math.round(h * R);
    if (cv.width !== px) cv.width = px;
    if (cv.height !== py) cv.height = py;
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; G.ph = ph; app.style.setProperty('--ph', Math.round(ph) + 'px'); G.view = { w, h, S, ox, oy, port };
  };
  // 画面の点 → 舞台の点
  G.pt = e => { let X = e.offsetX, Y = e.offsetY; const m = cam(); return { x: (X / S + ox - m.x) / m.z, y: (Y / S + oy - m.y) / m.z }; };
  G.screen = (x, y) => { const m = cam(); return { x: (x * m.z + m.x - ox) * S, y: (y * m.z + m.y - oy) * S }; };
  const cam = () => { const q = G.cam, fy = 470, z = q.z; let x=800-q.x*z, y=fy-(fy+q.y)*z;
    const l=1600-ox-1600*z;
    x=l<=ox?clamp(x,l,ox):(1-z)*800;
    if(Math.abs(q.y)<.25&&z>1)y=Math.max(y,oy+(vh-G.ph)/S-656*z);
    if (W.fighting && vh < 520) y += Math.min(35,oy*.23); // 前列の頭上にHPと吹き出しの余白をとる
    // 第二章の談話室。横長の画面でも上窓をしるべの下、手前のカップを札の上に収める。
    if (oy > 85 && W.place === 'lounge' && HV.S.ch === 2 && /^w5/.test(HV.S.step) && !W.fighting && Math.abs(z - 1) < .001)
      y += Math.min(56, oy - 85);
    // 塔を見上げても、中庭手前の水たまりと足元（622＋余白）までは舞台に残す。
    // 戦闘は通常の隊列用カメラ、物語の見上げは台本の指定を優先する。
    if(W.place==='court'&&G.tower7&&!W.fighting&&Math.abs(q.y)<.25){
      const top=Math.max(12,646-(vh-G.ph)/S);
      y+=Math.max(0,oy-y-top)*G.tower7;
    }
    if (W.place === 'court' && q.y < 0) y += Math.max(0, oy - y) * HV.ease(clamp(-q.y / 60, 0, 1));
    y = clamp(y,Math.min(oy,oy+(vh-G.ph)/S-900*z),oy); return { z, x: x + G.sx, y: y + G.sy }; }; /* 絵の外が 見えないように おさえる */ G.sx = G.sy = 0;
  G.look = (x, y, z) => { const q = G.cam; q.tx = x === undefined ? 800 : x; q.ty = y || 0; q.tz = z || 1; }; G.snap = () => { const q = G.cam; q.x = q.tx; q.y = q.ty; q.z = q.tz; };

  // ---- ものの大きさ・位置 ----
  const depth = y => clamp(.9 + (y - 430) / 200 * .16, .84, 1.1);
  G.scaleOf = e => O.scale(e) * (W.fighting&&HV.castArt?.has(e) ? .88 : 1) * Math.pow(e.d.person ? 1.42 : 1.46, clamp(e.size - e.size0, -3, 3)) * depth(e.y);
  const BW = { hino: [130, 110], usagi: [84, 100], kaeru: [104, 84], shimi: [90, 70], hokori: [62, 54], kabu: [70, 74], dake: [104, 120], mogu: [120, 90], shika: [200, 230], yoroi: [110, 190], libra: [360, 250], kage: [220, 130], mokujin: [90, 150], axel: [84, 212] };
  G.dim = e => { if (HV.castArt?.has(e))return HV.castArt.dim(e); if(O.owns(e))return O.dim(e);const b = BW[e.kind] || [e.d.w || 80, e.d.h || 80]; return b; };
  G.box = e => {
    const k = e._k || G.scaleOf(e), b = G.dim(e), h = e._h || 0, a=O.pos(e);
    // 遠景の塔は手前の屋根に隠れる。見えている部分で札と魔法の中心を求める。
    if(e.kind==='shadow7'&&G.tower7)return {x:a.x,y:a.y,w:b[0]*k,h:a.y-18-(G.towerDrop||0)};
    return { x: a.x + (e._dx || 0), y: a.y - h + (e._dy || 0), w: b[0] * k, h: b[1] * k };
  };
  G.body = e => { const b = G.box(e); return { entity:e, cx: b.x, cy: b.y - b.h * .5, w: b.w, h: b.h, f: b.y }; };
  G.head = e => { const b = G.box(e); return { x: b.x, y: b.y - b.h }; };
  G.hitList=(x,y,pad=6)=>O.candidates(x,y,Math.min(44,pad/(S*G.cam.z)),art);
  G.pick=(x,y,pad)=>G.hitList(x,y,pad)[0]||null;

  // ---- 絵をえらぶ ----
  function art(g, e, t,probe=false,view,pose) {
    if(W.fighting && HV.bt?.opt.winter && HV.winterFight.paint(g,e,t,probe))return;
    if(HV.castArt?.has(e)){
      const tip=HV.castArt.draw(g,e,t,pose); if(!probe)e._tip=tip;
      return;
    }
    if(view||O.owns(e)){O.draw(g,e,t,view);return;}
    const d = e.d, k = d.art || e.kind, s = e.s, o = e._o || (e._o = {}); o.t = t + (e.no || 0) * .7; o.s = s; o.d = d; o.size = 1 + (e.size - e.size0); o.pale = e.lost.length; o.lostC = 0; o.seed = e.seed || e.no || 0; o.open = e.open;
    if (HV.chars[k] && d.person) {
      o.mood = e.temp && e.tempT > t ? e.temp : s.sleep ? 'sleepy' : s.stone ? 'wow' : s.fire ? 'pain' : s.shock ? 'wow' : s.hurt || e.down ? 'pain' : s.up ? (e.id === 'nils' ? 'worry' : e.id === 'lotta' ? 'laugh' : 'wow') : e.mood || 'normal'; if (s.stone) o.t = 0; o.sleep = s.sleep; o.wet = s.wet; o.talk = e.talk; o.cast = e._cast || 0; o.look = e.look || 0; o.staff = e.staff; o.robe = e.robe; o.noBun = e.noBun; o.walk = e._walk || 0;
      HV.chars[k](g, o); return;
    }
    const A = HV.beastArt[k] || HV.propArt[k]; o.mood = s.sleep ? 'sleep' : (e.t && (e.t.blind || e.t.stun)) ? 'daze' : (e.calmed || e.d.noHurt || e.gone === 'calm') ? 'calm' : e.mood || 'mad'; o.act = e._act || 0; o.charge = e.m && e.m.charge; o.noNil = e.noNil; if (s.stone && !/tera/.test(d.tags || '')) o.t = 0; if (s.up && HV.beastArt[k] && o.mood === 'calm') o.mood = 'open'; A && A(g, o);
  }
  const tintOf = (e,view) => { const s = view?view.r.veil:e.s, own = ' ' + (e.d.tags || '') + ' '; if (e.lost.length&&!O.owns(e)) return ['rgba(246,246,255,.86)', 1]; if (s.stone && !own.includes(' tera ')) return ['rgba(150,146,164,.86)']; if (s.burnt) return ['rgba(48,34,40,.72)']; if (s.stone && s.fire) return ['rgba(255,96,36,.5)']; if (s.ice) return ['rgba(150,214,246,.42)']; if (s.dim) return ['rgba(30,24,64,.6)']; if (s.cold) return ['rgba(130,180,235,.36)']; if (s.shock) return [`rgba(255,240,150,${(.2 + .2 * Math.abs(sin(G.t * 16))).toFixed(2)})`]; if (s.wet && !/\bak\b/.test(e.d.tags || '') && !e.d.water) return ['rgba(70,130,210,.22)']; if (s.light && !/lumi/.test(own)) return ['rgba(255,244,170,.42)']; return null; };
  const low = e => e.d.z ?? (e.kind==='bigtree'?e.y-150:O.pos(e).y - (e.kind === 'puddle' || e.kind === 'pond' ? 400 : 0)); // 地面の水は、人の足もとより 下に描く
  function shadow(g, e, t) { if ((e.kind==='roofkite'&&e.y<=405) || e.d.art === 'none' || e.kind === 'pond' || e.d.noShadow ||
      e.id==='towerdoor'&&HV.S.ch===2&&HV.winter?.art?.dusk) return; const b = G.box(e), h = e._h || 0, k = clamp(1 - h / 420, .4, 1), hid = e.s.hid; if (!hid) {
      // 遠くの影は広く薄く、接地部だけくっきり。光を持つものは床にも色を写す。
      const ground = Math.max(12,b.w*.56*k);
      const light = O.owns(e) ? null : e.s.fire ? '#ff8737' : e.s.light ? '#ffdc6c' : e.s.shock ? '#ecd363' : null;
      if (light) P.at(g,b.x,O.pos(e).y, [1,.31],0,()=>P.glow(g,0,0,ground*2.8,light,.46*k));
      if (h < 18 && b.h > 30 && !O.owns(e)) P.e(g,b.x+ground*.22,O.pos(e).y+4,ground*1.12,ground*.24,'rgba(47,28,70,.12)',null,0,.11);
      if(O.owns(e)&&!e.s.up&&h<2)return; // 素材の接地影を使う
      P.e(g,b.x,O.pos(e).y+1,ground*.72,Math.max(4,ground*.16),P.a('#241534',.3*k*k));
      return;
    }
    g.fillStyle = `rgba(30,28,80,${(.42 + sin(t * 2 + e.x) * .1).toFixed(2)})`; g.beginPath(); g.ellipse(b.x, O.pos(e).y + 2, Math.max(16, b.w * .46 * k), Math.max(5, b.w * .11 * k), 0, 0, 7); g.fill(); }
  // 影だけのもの：地面に のびた すがた
  function ghost(g, e, t) {
    // 中庭のかくれんぼだけは、長い人影の代わりに雪に残る二歩を冬の舞台で描く。
    if (HV.S.ch === 2 && !W.fighting && W.place === 'court' && HV.S.step === 'j4' && e.id === 'nils') return;
    if (HV.S.ch === 2 && !W.fighting && W.place === 'tw1' && (e.d.lostItem || e.d.high))
      return HV.winter.art.shelfShadow(g,e,t,art);
    const k = e._k;
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, 760, 760);
    // 拡大した街灯や古木の影も、支点から先端まで作業用の画布に収める。
    const b=O.owns(e)&&O.bounds(O.info(e));
    const q=b?Math.min(1.6,375/(k*Math.max(1,-b.x0,b.x1)),695/(k*Math.max(1,-b.y0)),55/(k*Math.max(1,b.y1))):1.6;
    sg.setTransform(q * k, 0, 0, q * k, 380, 700); art(sg, e, t); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#23205a'; sg.fillRect(0, 0, 760, 760); sg.globalCompositeOperation = 'source-over'; g.save(); g.translate(O.pos(e).x, O.pos(e).y); g.globalAlpha = .4 + sin(t * 1.6 + e.x) * .08; g.transform(1, 0, -.75, -.42, 0, 0); g.drawImage(sc, -380 / q, -700 / q, 760 / q, 760 / q); g.restore(); }

  function drawEnt(g, e, t) {
    if(e.kind==='shadow7')return;
    const view=O.owns(e)?O.info(e):null;
    const b = G.dim(e), k = e._k; if (e.s.hid && e.kind !== 'greatmirror') { ghost(g, e, t); return; }
    // 谷の湯気・水草・橋の花は川と橋の輪郭に沿って描く。
    const gorge=(e.kind==='river'||e.kind==='bridge') && window.ObjectArt?.vivid?.gorge;
    const s=view ? view.r.rest : gorge && (e.s.flower||e.s.fire) ? {...e.s,flower:0,fire:0} : e.s;
    g.save(); g.translate(O.pos(e).x + (e._dx || 0), O.pos(e).y - (e._h || 0) + (e._dy || 0)); if (e._sh > 0) g.translate(sin(t * 70) * e._sh, 0); if (e._r) { g.translate(0, -b[1] * k * .5); g.rotate(e._r); g.translate(0, b[1] * k * .5); } const sq = e._sq || 0; g.scale(k * (1 + sq * .5) * (e.flip ? -1 : 1), k * (1 - sq)); if (s.soft && !e.down) g.scale(1 + sin(t * 7) * .05, 1 - sin(t * 7) * .05); if (e.alpha !== undefined) g.globalAlpha = e.alpha;
    e._inverse=g.getTransform().inverse().multiply(G.matrix);
    // 光源は炎や灯芯の座標で受け取り、周囲の照明に一度だけ合成する。
    if(view&&(e.s.fire||e.s.light)){
      const sources=O.lights(view,t);
      if(sources.length){
        const projected=[];
        for(const l of sources){
          const at=O.point(e,[l.x,l.y]);
          projected.push({...l,x:at.x,y:at.y,r:l.r*k});
          P.glow(g,l.x,l.y,l.r*.84,l.col,l.al*.66);
          if(l.pool && !e.d.noShadow && !e.s.up)
            P.at(g,l.x,2,[1,.26],0,()=>P.glow(g,0,0,l.pool,l.col,l.al*.66));
        }
        lights.set(e,projected);
      }
    }
    // Phase 4.3：状態の見た目は MagicArt が、体の奥・体の面・体の手前に分けて一度に描く。
    const K=window.MagicArt, kit=!!K?.on&&K.takes(e);
    // 氷の道標は氷の輪郭まで、毛糸は水滴とぬれ色まで専用の絵で表現済み。
    // 毛糸を浮かせたり燃やしたりしたときは通常の演出を使う。
    if(HV.S.ch===2 && (e.d.iceArrow && e.s.ice ||
        e.d.owner && s.wet && Object.keys(s).every(k=>!s[k]||k==='wet'||k==='returned'))){
      art(g,e,t); HV.magic.anchor(g,e); g.restore(); return;
    }
    if(kit){
      K.wear(g,e,{view,t,w:b[0],h:b[1],k,lift:(e._h||0)/k,paint:(q,pose)=>art(q,e,t,false,view,pose)});
      HV.magic.anchor(g,e);
      g.restore();
      if (s.sleep && !e.down && ((t * 60 | 0) % 70) === (e.x | 0) % 70) HV.fx.add('zzz', G.box(e).x + b[0] * k * .3, G.box(e).y - b[1] * k, { vy: -34, life: 1.8, col: '#f0f2ff' });
      return;
    }
    const tn = tintOf(e,view); if (!tn) art(g, e, t,false,view); else {
      const q = clamp(520 / Math.max(b[0] * 1.5, b[1] * 1.25, 120), .8, 2.4) ; sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, 760, 760); sg.setTransform(q, 0, 0, q, 380, 640); sg.globalAlpha = 1; art(sg, e, t,false,view); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-atop'; sg.fillStyle = tn[0]; sg.fillRect(0, 0, 760, 760); if (tn[1]) { sg.fillStyle = `rgba(200,206,240,${(.2 + sin(t * 2) * .1).toFixed(2)})`; sg.fillRect(0, (t * 120) % 900 - 100, 760, 40); } sg.globalCompositeOperation = 'source-over'; g.drawImage(sc, -380 / q, -640 / q, 760 / q, 760 / q);
    }
    HV.magic.anchor(g, e);
    const w = b[0], h = b[1];
    if (s.vine && e.kind !== 'bridge' && e.kind !== 'river') { for (let i = 0; i < (e.d.person ? 2 : 3); i++) { const y = -h * (.18 + i * .26); p(g, `M${-w * .5 | 0} ${y + 8 | 0}C${-w * .2 | 0} ${y - 14 | 0} ${w * .2 | 0} ${y + 18 | 0} ${w * .5 | 0} ${y - 4 | 0}`, null, INK, 8); p(g, `M${-w * .5 | 0} ${y + 8 | 0}C${-w * .2 | 0} ${y - 14 | 0} ${w * .2 | 0} ${y + 18 | 0} ${w * .5 | 0} ${y - 4 | 0}`, null, '#5a9a4a', 4.6); P.leaves(g, 0, y, w * .5, 8, '#8acb5a', i + 2, 7, 15); } }
    if (s.flower && !/sil/.test(e.d.tags || '')) P.at(g, 4, -h + (e.d.person ? 8 : 4), 1, sin(t * 2) * .1, () => { p(g, 'M0 4V-16', null, '#5a9a4a', 4); for (let i = 0; i < 5; i++) { const a = i * 1.257; P.e(g, Math.cos(a) * 9, -24 + Math.sin(a) * 9, 7, 7, '#ff9ab4', INK, 1.6); } P.e(g, 0, -24, 5.5, 5.5, '#ffe27a', INK, 1.6); });
    HV.magic.surface(g, s===e.s?e:{...e,s}, w, h, t);
    if (s.hurt && !HV.castArt?.has(e) && !e.max && e.kind !== 'lotta') p(g, `M${-w * .12 | 0} ${-h * .8 | 0}L${w * .06 | 0} ${-h * .55 | 0}L${-w * .1 | 0} ${-h * .36 | 0}L${w * .1 | 0} ${-h * .1 | 0}`, null, 'rgba(40,20,50,.8)', 4);
    if (s.fire && e.kind!=='odile' && !e.d.fireBody && !(e.kind === 'forge') && !(s.stone && !s.life)) { const n = e.kind==='hedge' ? 2 : w > 150 ? 3 : w > 90 ? 2 : 1; for (let i = 0; i < n; i++) { const small = e.d.w < 60, top = ['candle', 'torch', 'chandel'].includes(e.kind), y = top ? -h * .86 : e.kind === 'fireplace' ? -8 : e.kind === 'lamp' || e.kind === 'pole' ? -128 : e.d.person ? -h * .86 : -h * .45; HV.beastArt.flame(g, n === 1 ? 0 : (i - (n - 1) / 2) * w * (e.kind === 'fireplace' ? .17 : .34), y, (small ? .55 : top ? .7 : 1) * (s.fire > 1 ? 1.5 : 1), t + i); } }
    if (s.light && !/lumi/.test(e.d.tags || '')) P.glow(g, 0, -h * .5, Math.max(w, h) * .8 + sin(t * 4) * 5, '#ffe890', .5);
    if (s.shock) { for (let i = 0; i < 3; i++) if (HV.hash(Math.floor(t * 14) + i * 9) > .4) { const x = (HV.hash(Math.floor(t * 14) + i) - .5) * w, y = -HV.hash(Math.floor(t * 14) + i * 3) * h; p(g, `M${x | 0} ${y | 0}l9-14l3 10l10-13`, null, '#ffe24a', 4); } }
    g.restore();
    if (s.wet && !s.ice && !e.d.water && !/\bak\b/.test(e.d.tags || '') && ((t * 60 | 0) % 26) === 0 && Math.random() < .5) HV.fx.add('drop', G.box(e).x + (Math.random() - .5) * b[0] * k, G.box(e).y - Math.random() * b[1] * k * .6, { r: 5, col: '#8ad0f4', life: .6 });
    if (s.sleep && !e.down && ((t * 60 | 0) % 70) === (e.x | 0) % 70) HV.fx.add('zzz', G.box(e).x + b[0] * k * .3, G.box(e).y - b[1] * k, { vy: -34, life: 1.8, col: '#f0f2ff' });
    if (s.fire && Math.random() < .12) HV.fx.add('ember', G.box(e).x + (Math.random() - .5) * b[0] * k * .7, G.box(e).y - b[1] * k * .6, { r: 5, vy: -80, col: '#ff9a4a', life: .9 });
  }
  function ease(e, dt) {
    const response = 1 - Math.exp(-dt*28);
    e._cast = (e._cast || 0) + ((e.cast || 0) - (e._cast || 0))*response;
    e._act = (e._act || 0) + ((e.act || 0) - (e._act || 0))*response;
    const s = e.s, up = s.up && !e.down && !e.d.flyer ? (s.up > 1 ? 150 : 74) + (e.kind==='hedge'?76:e.size > 2 ? -20 : 0) + (e.lift || 0) : e.d.flyer && !s.heavy && !s.perch && !e.down ? 56 : e.hang || 0, w = up && !e.hang ? sin(G.t * 1.7 + (e.x || 0) * .01) * 9 : 0, kk = 1 - Math.exp(-dt * 7); if (e._h === undefined) e._h = up; if (!Number.isFinite(e._k)) e._k = G.scaleOf(e); e._h += (up + w - e._h) * (up ? kk * .7 : Math.min(1, kk * 2.6)); e._k += (G.scaleOf(e) - e._k) * kk * 1.4; e._r = up && !e.d.flyer ? sin(G.t * 1.2 + e.x) * .07 : e.tilt !== undefined && !(up && !e.tilt) ? (e._r || 0) + (e.tilt - (e._r || 0)) * .3 : (e._r || 0) * .85; if (e.tilt && up) e._r = e.tilt; if (e.down) e._r=0; e._sq = (e._sq || 0) * Math.pow(.0025, dt); if (s.heavy) e._sq = Math.max(e._sq, .09); e._sh = Math.max(0, (e._sh || 0) - dt * 26); if (e._tw) { const q = e._tw; q.a += dt * HV.speed; const u = clamp(q.a / q.d, 0, 1), m = HV.ease(u); e.x = HV.lerp(q.x0, q.x1, m); e.y = HV.lerp(q.y0, q.y1, m); e._dy = -sin(u * Math.PI) * (q.arc || 0); e._walk = q.walk ? 1 : 0; if (u >= 1) { e._tw = null; e._dy = 0; e._walk = 0; q.r(); } } }
  // 動かす（終わるまで待てる）
  G.move = (e, x, y, ms, arc, walk) => new Promise(r => { if (!e) return r(); e._tw = { x0: e.x, y0: e.y, x1: x, y1: y, a: 0, d: Math.max(.01, ms / 1000 * (HV.opts.fast ? .5 : 1)), arc, walk, r }; });
  G.poke = (e, sq, sh) => { e._sq = sq || 0; e._sh = sh || 0; };

  // ---- 灯り ----
  const AMB = { day: null, dusk: '#f2b48e', night: '#5560a4', dark: '#34366c' };
  const lights=new Map();
  function lightmap(t) {
    const sc2 = W.scene, out = sc2.out; let amb = out ? AMB[G.time] : G.time === 'night' && sc2.amb !== '#6a62a0' ? P.mix(sc2.amb || '#ffffff', '#4a4e90', .6) : G.time === 'dusk' ? P.mix(sc2.amb || '#ffffff', '#f0a878', .4) : sc2.amb; if(W.place==='ruin1')amb=HV.F('ruinlit')?null:'#78769b';
    else if(W.place==='ruin2'||W.place==='library'||W.place==='lounge'||W.place==='hall'&&G.time==='day')amb=null;
    if (G.amb) amb = G.amb; if (!amb) return false; const m = cam(), z = 200 / vw;
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.fillStyle = amb; lc.fillRect(0, 0, 200, 113); lc.setTransform(z * S * m.z, 0, 0, z * S * m.z, z * (m.x - ox) * S, z * (m.y - oy) * S); lc.globalCompositeOperation = 'lighter';
    const add = (x, y, r, col, al) => P.glow(lc, x, y, r, col, al); if (!(out && G.time !== 'night')) (sc2.lights || []).forEach(q => add(q[0], q[1], q[2], q[3], .8));
    W.ents.forEach(e => {
      if(e.gone||e.s.hid)return;
      if(lights.has(e)){
        for(const l of lights.get(e))add(l.x,l.y,l.r*1.68,l.col,Math.min(1,l.al*1.5));
        return;
      }
      const b = G.body(e), s = e.s; if (s.fire) add(b.cx, b.cy, 230 + s.fire * 60 + sin(t * 11 + e.x) * 10, '#ffb060', .9); if (s.light) add(b.cx, b.cy, (250 + e.size * 70) * (s.light > 1 ? 1.6 : 1), '#fff0c0', .9); if (e.id === 'fin' || e.id === 'lotta' || e.id === 'nils') add(b.cx, b.cy - 20, 170, '#d0c4f0', .42); }); return true;
  }
  let slow = 0;
  function frame(now) {
    requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = clamp(raw, 0, .05); if (!W.scene || G.stop) return; G.t += dt; G.draw(dt);
    // 重い機械では 解像度を ひとつ下げる
    if (raw > 0 && raw < .3 && !document.hidden) { slow = raw > .034 ? slow + 1 : Math.max(0, slow - 1); if (slow > 90 && G.quality >= 1) { G.quality = .6; slow = 0; G.resize(); } }
  }
  G.step = (dt) => { G.t += dt; G.draw(dt); };
  G.draw = dt => {
    const t = G.t, q = G.cam, kk = 1 - Math.exp(-dt * 4); q.x += (q.tx - q.x) * kk; q.y += (q.ty - q.y) * kk; q.z += (q.tz - q.z) * kk; G.shake = Math.max(0, G.shake - dt * 34); const sh = HV.opts.calm ? 0 : G.shake; G.sx = sin(t * 61) * sh; G.sy = sin(t * 73 + 1) * sh * .7;
    W.ents.forEach(e => ease(e, dt)); HV.fx.step(dt);
    O.begin();lights.clear();window.MagicArt?.begin(W,t);
    const m=cam(),z=S*R,sc2=W.scene;
    // 横長の窓で不足した空の分だけ遠景を下げる。舞台と人物の縮尺は変えない。
    G.towerDrop=G.tower7&&W.place==='court' ? clamp((oy-m.y+G.sy)/m.z-12,0,110) : 0;
    c.setTransform(1,0,0,1,0,0);c.fillStyle='#17223c';c.fillRect(0,0,cv.width,cv.height);
    c.lineCap=c.lineJoin='round';
    if(sc2===HV.scenes.title){
      const sx=cv.width/1600,sy=cv.height/900;
      c.setTransform(sx,0,0,sy,0,0);HV.plates.paint(c,Math.round(vw*R),true);HV.paintCover(c,t,sy/sx);return;
    }
    c.setTransform(z*m.z,0,0,z*m.z,(m.x-ox)*z,(m.y-oy)*z);
    G.matrix=c.getTransform();
    const winter = HV.S.ch === 2 && HV.winter;
    const ground = winter && winter.background(c,t,dt);
    if (!ground) HV.plates.paint(c,Math.round(1600*z),false);
    if(W.fighting && HV.bt?.opt.winter) HV.winterFight.behind(c,t);
    if (G.behind) G.behind(c, t); const E = W.ents.filter(e => !e.gone || e.fade > 0).sort((a, b) => low(a) - low(b)); G.order=E; E.forEach(e => shadow(c, e, t)); if (HV.ui && HV.ui.under) HV.ui.under(c, t); E.forEach(e => { if (e.gone && e.fade !== undefined) { e.fade -= dt * 1.6; c.save(); c.globalAlpha = Math.max(0, e.fade); drawEnt(c, e, t); c.restore(); } else drawEnt(c, e, t); });
    HV.castArt.links?.(c);
    const rb = HV.fx.rainbow; if (rb) { rb.a += dt; if (rb.a > 2.4) HV.fx.rainbow = null; else { c.save(); c.globalAlpha = sin(rb.a / 2.4 * Math.PI) * .7; ['#ff7a7a', '#ffb45e', '#ffe87a', '#8ae08a', '#7ab8ff', '#b08aff'].forEach((q2, i) => { c.beginPath(); c.arc(rb.x, rb.y + 30, rb.r - i * 8, Math.PI, 0); c.strokeStyle = q2; c.lineWidth = 8; c.stroke(); }); c.restore(); } }
    if (!ground && lightmap(t)) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.imageSmoothingEnabled = true; c.drawImage(lm, 0, 0, 200, 200 * vh / vw, 0, 0, cv.width, cv.height); c.restore(); E.forEach(e => { if (e.gone||e.s.hid||lights.has(e)) return; if (e.s.fire || e.s.light) { const b = G.body(e); P.glow(c, b.cx, b.cy, 70 + b.w * .3, e.s.fire ? '#ff9040' : '#ffeaa0', .34); } }); if (W.place === 'court' && G.time !== 'day') night(c, t); }
    c.setTransform(z * m.z, 0, 0, z * m.z, (m.x - ox) * z, (m.y - oy) * z); if (ground) winter.foreground(c,t); else HV.plates.finish(c); HV.fx.draw(c); if (HV.ui && HV.ui.over) HV.ui.over(c, t);
    HV.illustrations?.lineFrame?.(c);
    if (G.flash > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,253,240,${Math.min(HV.opts.calm ? .12 : .75, G.flash).toFixed(2)})`; c.fillRect(0, 0, cv.width, cv.height); G.flash -= dt * 2.4; } if (HV.ui && HV.ui.frame) HV.ui.frame(t);
  };
  const night = (g, t) => { if (G.win7 && G.tower7) P.glow(g,800,156,58,'#ffe68b',.72); [[630, 372], [890, 372], [680, 372], [842, 372]].forEach(q => P.glow(g, q[0], q[1] - 26, 44, '#ffcf70', .7)); if (G.time === 'night') for (let i = 0; i < 40; i++) P.star(g, HV.hash(i * 3) * 1600, HV.hash(i * 7) * 190, 3 + HV.hash(i) * 4 * (1 + sin(t * 2 + i) * .4), 'rgba(255,250,220,.8)'); };

  // ---- 世界 ----
  W.get = id => W.ents.find(e => e.id === id);
  W.add = def => { const e = L.make(def, def.id); e.x = def.x; e.y = def.y; ['flip', 'mood', 'seed', 'noPick', 'open', 'staff', 'robe', 'grp', 'talkTo', 'lift', 'noNil', 'noBun', 'tone', 'wander', 'calmed', 'hang', 'tilt', 'mark'].forEach(k => { if (def[k] !== undefined) e[k] = def[k]; }); if (def.st) Object.assign(e.s, def.st); if (def.init && def.plan) { e.m = {}; def.init(e, {}); } W.ents.push(e); return e; };
  W.drop = id => { W.ents = W.ents.filter(e => e.id !== id); };
  const PERSIST = ['s', 'size', 'lost', 'x', 'y', 'open', 'gone', 'calmed'];
  W.stow = () => HV.S.ch === 2 ? Ch2.withoutCopies(HV,W.ents,stow) : stow();
  const stow = () => { if (!W.place || W.fighting) return; const o = {}; W.ents.forEach(e => { if (e.d.person || e.d.temp || e.kind === 'libra' || e.kind === 'shika') return; const q = {}; let ch = 0; const z = L.make(e.d, e.id); if (HV.S.ch === 2) Object.assign(z.s,e.d.st);
      Object.keys(HV.S.ch === 2 ? e.s : z.s).forEach(k => { if (e.s[k] !== z.s[k]) { (q.s = q.s || {})[k] = e.s[k]; ch = 1; } }); if (e.size !== z.size) { q.size = e.size; ch = 1; } if (e.lost.length !== z.lost.length) { q.lost = e.lost; ch = 1; } const X = e._tw ? e._tw.x1 : e.x, Y = e._tw ? e._tw.y1 : e.y; if (Math.abs(X - e.d.x) > 2 || Math.abs(Y - e.d.y) > 2) { q.x = X; q.y = Y; ch = 1; } if (e.open && !e.d.open) { q.open = 1; ch = 1; } if (e.gone) { q.gone = e.gone; ch = 1; } if (e.calmed) { q.calmed = 1; ch = 1; } if (ch) o[e.id] = q; }); HV.S.ents[W.place] = o; };
  W.build = place => { const def = HV.places[place], sv = HV.S.ents[place] || {}; W.place = place; G.order=[];G.hot=null; W.scene = HV.scenes[place]; W.ents = []; W.fighting = 0; G.amb = null; HV.fx.clear(); G.time = def.time ? def.time(HV.S) : 'day'; def.ents(HV.S).filter(Boolean).forEach(d => { const e = W.add(d), q = sv[e.id]; if (q && !d.temp && !d.person) { Object.keys(q).forEach(k => { if (k === 's') Object.assign(e.s, q.s); else e[k] = Array.isArray(q[k]) ? q[k].slice() : q[k]; }); } }); W.ents = W.ents.filter(e => !e.gone); G.look(); G.snap(); G.tower7 = G.win7 = def.tower7?.() ? 1 : 0; };
  // ひとつ前へ もどすための 写し
  W.snap = () => W.ents.map(e => ({ e, copies:e.copies && JSON.parse(JSON.stringify(e.copies)), s: Object.assign({}, e.s), size: e.size, lost: e.lost.slice(), x: e._tw ? e._tw.x1 : e.x, y: e._tw ? e._tw.y1 : e.y, gone: e.gone, open: e.open, calmed: e.calmed }));
  W.back = z => { W.ents = z.map(q => { const e = q.e; e.copies = q.copies && JSON.parse(JSON.stringify(q.copies)); e.s = Object.assign({}, q.s); e.size = q.size; e.lost = q.lost.slice(); e._tw = null; e._dy = 0; e.x = q.x; e.y = q.y; e.gone = q.gone; e.fade = undefined; e.open = q.open; e.calmed = q.calmed; return e; }); };
})();
