/* 絵地図の下絵。座標は 1000 × 520。地形と建物は同じ光源と遠近で描く。 */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen, H = HV.hash, art = HV.mapArt = {};
  const shadow = art.shadow = (c, x, y, rx, ry) => {
    P.e(c, x + rx * .16, y + ry * .22, rx, ry, '#4c422d38', null, 0, .07);
    P.e(c, x, y, rx * .79, ry * .68, '#58402c2c');
  };

  // 樹冠のふちと日向。落葉樹・生垣・崖の灌木で色を共有する。
  const greens = [
    ['#375446', '#517744', '#85ab49', '#c4cf58', '#f5e68a'],
    ['#324e45', '#386c50', '#62974a', '#98bf55', '#e1df71'],
    ['#3e5541', '#6a843c', '#a3b848', '#d8d65d', '#f9eaa0']
  ];
  function crown(c, x, y, r, seed) {
    const g = greens[Math.floor(H(seed) * greens.length)];
    P.at(c, x, y, r / 14, 0, () => {
      P.p(c, 'M-12 5Q-17-1-12-5Q-13-11-6-11Q-1-18 6-12Q12-12 12-5Q18 0 13 6Q14 11 6 11Q1 15-5 11Q-13 12-12 5Z', g[1], g[0], 1.6);
      P.p(c, 'M-12 5Q-17-1-12-5Q-13-11-6-11Q-1-18 6-12Q12-12 11-4Q6-6 6-1Q1-4 0 2Q-6 0-6 6Z', g[2]);
      P.p(c, 'M-11-4Q-12-11-6-10Q-2-17 6-11Q1-12 1-8Q-6-9-5-4Q-10-5-10 0Z', g[3]);
      for (let i = 0; i < 13; i++) {
        const a = 6.28 * H(i + seed * 2), d = Math.sqrt(H(i * 23 + seed)) * 12;
        const u = Math.cos(a) * d, v = Math.sin(a) * d;
        P.e(c, u, v, 2.2, 1.2, g[HV.clamp(Math.round(2.5 - (u + v) * .14 + H(i) - .5), 1, 4)], null, 0, -.6);
      }
    });
  }
  art.bush = (c, x, y, r, seed = 0) => {
    shadow(c, x, y, r * 1.16, r * .35);
    P.at(c, x, y, [1, .75], 0, () => crown(c, 0, -r * .87, r, seed));
  };
  art.tree = (c, x, y, h, seed = 0) => {
    shadow(c, x + h * .1, y, h * .36, h * .087);
    P.at(c, x, y, h / 40, 0, () => {
      P.p(c, 'M-4 0L-2-10L-9-18L-2-14L0-27L2-14L10-18L2-9L4 0Z', '#93603a', '#58452e', 1.25);
      P.line(c, [[-1, -9], [-1.7, -2]], '#e7b05c', 1);
      crown(c, 0, -26, 13 + H(seed + 11), seed);
      crown(c, -8, -19, 7, seed);
      if (seed % 2) crown(c, 9, -21, 8, seed);
    });
  };
  art.pine = (c, x, y, h, seed = 0) => {
    shadow(c, x + h * .08, y, h * .24, h * .075);
    P.at(c, x, y, [h / 42 * (.85 + H(seed) * .36), h / 42], 0, () => {
      P.line(c, [[0, -12], [0, 0]], '#613e2f', 3);
      P.p(c, 'M0-42Q-2-34-7-28L-4-29L-10-18L-6-19L-13-7L-7-8L-9-5L-2-7L1-4L5-7L12-6L7-11L13-10L6-20L10-19L4-29L7-28Z', '#315e4c', '#374e3c', 1.3);
      P.p(c, 'M0-41L2-29L0-30L5-21L1-23L5-15L1-17L4-9L-2-12L-9-9L-4-19L-9-18L-3-30L-6-29Z', seed % 3 ? '#598e53' : '#618f68');
      P.p(c, 'M0-41L0-33L-2-32L0-28L-3-27L-1-23L-6-20L-3-29L-6-28ZM-4-18L-2-17L-2-14L-8-11Z', seed % 3 ? '#b4c864' : '#9cb979');
    });
  };

  // 北の山並み。稜線を境に暖色の岩肌と紫がかった北斜面を塗り分ける。
  function peak(c, x, y, w, h, flip) {
    P.at(c, x, y, [w / (flip ? -100 : 100), h / 100], 0, () => {
      P.p(c, 'M-95 3L-66-24L-56-27L-41-54L-30-59L-25-70L-20-70L0-100L10-91L13-82L23-75L34-51L48-46L60-25L92 1Z',
        P.lg(c, 0, -100, 0, 3, '#fce4b3', '#dba980', '#a68e76'), '#7f6661', 1.7);
      P.p(c, 'M0-99L10-90L12-82L22-75L33-50L48-45L60-24L90 1L18 1L-9-21L0-20L-10-40L4-32L-4-57L1-53L-4-73Z',
        P.lg(c, 0, -97, 0, 0, '#7b6b85', '#8c7e8c', '#788479'));
      P.p(c, 'M-89 0L-65-23L-55-26L-40-53L-28-59L-24-69L-19-69L-2-94L-11-66L-22-57L-16-57L-35-34L-30-37L-52-9L-49-18ZM15-74L32-48L46-44L59-22L83-2L66-6L43-33L48-20L28-42L33-36Z', '#ffe3aa');
      P.p(c, 'M-38-55L-30-59L-25-70L-20-70L0-99L10-90L13-82L23-75L34-51L21-65L24-56L7-72L4-66L-4-82L-16-59L-16-67L-27-52L-23-60Z', '#fff9df');
      P.p(c, 'M0-99L10-90L13-82L23-75L34-51L18-69L13-69L7-81L7-74L1-87L-4-82Z', '#dddce3');
      P.p(c, 'M-34-43L-52-21M-26-40L-42-19M-28-29L-35-18M-23-28L-26-19M7-58L25-32M21-48L31-30M32-34L41-21M-9-52L-17-36', null, '#74575a8a', 1.3);
    });
  }
  function hills(c) {
    c.fillStyle = P.lg(c, 0, 10, 0, 500, '#ffedbc', '#ffe5a9', '#dbe094', '#cad57a', '#f1d883', '#cfc774');
    c.fillRect(0, 0, 1000, 520);
    c.save();
    c.globalAlpha = .56;
    for (let i = 0; i < 14; i++) peak(c, -4 + 78 * i, 98, 55 + H(i + 4) * 58, 38 + H(i + 8) * 46, i % 2);
    c.restore();
    // 学院旗の背後は空を残す。雲の重なる遠い峰は輪郭を弱める。
    c.fillStyle = P.lg(c, 0, 58, 0, 106, '#ffefc4aa', '#ffe7b500');
    c.fillRect(0, 0, 1000, 106);
    for (const p of [[-9,129,88,84],[119,112,59,55,1],[172,131,101,103],[74,125,99,106],
      [314,95,85,53,1],[603,101,85,65],[711,109,79,89],[950,135,113,98,1]]) peak(c, ...p);
    for (const [x,y,w] of [[34,64,48],[118,85,65],[240,57,57],[365,38,54],[572,48,82],[694,78,94],[928,62,64]]) {
      P.e(c,x,y,w,3,'#fff8dc91');
      P.e(c,x-10,y-3,w*.55,3,'#fff7d8ac');
      P.e(c,x+20,y+9,w*.52,1.5,'#fffbd982');
    }
    c.fillStyle = P.lg(c, 0, 52, 0, 130, '#ffeece00', '#ffeac084', '#f5dfa5');
    c.fillRect(0, 52, 1000, 86);
    const bank = (d, y, colors, edge) => P.p(c, d, P.lg(c, 0, y, 0, y + 78, ...colors), edge, 1.25);
    bank('M-20 141Q50 72 130 103Q168 115 220 92Q318 51 428 108Q536 76 627 91C752 41 806 163 954 103L1020 88V230H-20Z', 82, ['#82a378','#aec578','#e1d788'], '#707f5d');
    bank('M-10 122Q46 110 94 158Q164 220 266 158C487 191 757 131 855 198Q939 121 1010 138V350H-10Z', 119, ['#dcdc83','#afc16c','#94ad5d'], '#879559');
    bank('M-15 273Q84 203 149 233C298 304 350 159 553 222Q708 249 785 204Q911 134 1021 224V368H-15Z', 210, ['#eee799','#c4d476','#9db85e'], '#81934d');
    bank('M-10 273C98 255 137 352 287 300S541 289 634 293Q825 334 1020 242V472H-10Z', 270, ['#feeb96','#d4d878','#dcd17a'], '#a5a359');
    bank('M-17 365Q121 310 213 354Q315 419 405 376C538 300 645 379 731 401Q848 351 1010 374V542H-17Z', 337, ['#f6ec98','#c7d575','#96b45d'], '#99a157');
    bank('M-20 489C104 397 143 480 265 433S543 473 658 432Q830 493 1024 388V540H-20Z', 420, ['#eee084','#c4c762','#719450'], '#a0a058');
    for (let i = 0; i < 1150; i++) {
      const x = H(i * 1.1) * 1000, y = 103 + H(i * 3.17) * 417;
      if (x > 190 && x < 720 && y < 294) continue;
      P.e(c, x, y, 2 + H(i * 4) * 14, .7 + H(i + 3) * 3, i % 2 ? '#fff5a937' : '#497c4122', null, 0, .12 * Math.sin(x * .085));
      if (i % 5 === 0) P.at(c, x, y, .5 + H(i + 1), 0, () => {
        P.p(c, 'M0 1L-3-2M1 0L2-4M4 1L6-1', null, '#6b883eb0', 1.1);
        P.e(c, 1, -3, 1.4, 1.2, i % 3 ? '#fff8be' : '#d58144');
      });
    }
  }

  // 斜面に沿って区切った麦畑、あぜ道と柵。
  function fields(c) {
    const rows = [
      [23,276,55,36,-.12], [82,269,56,30,.08], [141,277,46,36,.32],
      [154,304,63,29,.22], [216,324,44,23,-.1], [306,321,61,42,-.21],
      [159,430,56,46,-.13], [215,417,82,50,.12], [303,452,66,43,-.35],
      [896,357,66,39,.2], [919,405,67,36,-.08], [532,458,58,47,.26]
    ];
    for (const [x,y,w,h,a] of rows) P.at(c,x,y,[w/60,h/36],a,()=>{
      const d='M-5 29Q4 17 6 1Q31-7 62 2Q61 13 52 33Q29 26-5 29Z';
      const harvest=x%3!==0;
      P.p(c,d,harvest ? P.lg(c,0,0,6,35,'#f8dc69','#edbd54','#b57834') :
        P.lg(c,0,0,6,35,'#d7d85a','#adba41','#859330'), '#998040',1.2);
      c.save();
      c.clip(P.path(d));
      for(let i=1;i<=67;i+=6){
        P.at(c,i,0,1,0,()=>{
          P.p(c,'M0-3Q-2 16-12 35',null,harvest?'#ab5b2399':'#618127aa',3);
          P.p(c,'M2-3Q0 16-10 35',null,'#fff099',1.4);
          for(let j=0;j<9;j++){
            const t=j*4+H(i+j)*2;
            P.e(c,4-t*(.1+.007*t),t,1.1,2.9,j%2?'#fff099':'#e7ce59',null,0,j%2?.55:-.25);
          }
        });
      }
      c.restore();
      P.p(c,'M-5 29Q4 17 6 1Q31-7 62 2',null,'#fff2a3',1.8);
    });
    for(const [x,y,r] of [[36,303,6],[49,304,5],[136,307,5],[149,308,7],[218,334,5],[213,336,3],[215,456,6],[224,453,4],[328,496,5],[917,389,7],[930,390,5]])art.bush(c,x,y,r,x);
    for(const [x,y,n,a] of [[19,314,6,-.13],[153,344,7,.22],[305,374,4,-.14],[160,470,6,-.16],[922,454,6,-.24]]) P.at(c,x,y,1,a,()=>{
      for(const dy of [-7,-3]) P.line(c,[[0,dy],[n*10,dy]],'#925c33',2.5);
      for(let i=0;i<=n;i++) P.rr(c,i*10-1,-10,2.6,12,1,'#f2cb89','#70492d',1);
    });
  }
  function roads(c) {
    const d = 'M106 397C182 366 206 418 274 397S375 437 466 428S579 376 658 407C724 426 703 320 758 306M276 397C335 388 321 352 382 341S455 327 455 303M463 428C379 404 518 338 455 314M455 314C510 354 583 308 625 361Q656 396 658 407';
    for(const [width,col] of [[14,'#978044'],[11.8,'#e3a962'],[8.3,'#ffe9aa']]) P.p(c,d,null,col,width);
    c.save();
    c.setLineDash([1.2,5,3,12,1,7]);
    P.p(c,d,null,'#c48754',2);
    c.restore();
  }
  function woods(c) {
    const grove = [];
    // 山すそから川辺へ。植生の奥行き順を保ち、丘の間には街道を通す。
    for (const [cx,cy,rx,ry,h,n] of [
      [112,127,104,25,24,23], [27,186,35,63,32,18], [162,188,28,66,35,19],
      [112,257,34,13,24,7], [741,103,28,82,29,23], [750,230,38,56,30,19],
      [928,121,61,50,37,26], [967,245,34,97,42,28], [634,383,74,34,48,36],
      [721,421,62,45,53,38], [764,476,76,41,47,32], [625,496,78,28,32,26],
      [555,368,36,19,28,7], [346,424,29,20,25,6], [56,390,47,42,29,7],
      [73,497,89,26,26,21], [400,507,47,20,33,12], [958,491,40,40,36,15]
    ]) for(let i=0;i<n;i++){
      const seed = cx + i * 37 + cy * 3, angle = H(seed) * P.TAU, r = Math.sqrt(H(seed + 9));
      const x = cx + Math.cos(angle)*r*rx, y = cy + Math.sin(angle)*r*ry;
      grove.push([x,y,h * (.57 + .62*H(seed+6)),seed]);
    }
    grove.sort((a,b)=>a[1]-b[1]);
    for(const [x,y,h,s] of grove) (H(s+1) < (x > 570 ? .68 : .33) ? art.pine : art.tree)(c,x,y,h,s);
  }
  function compass(c) {
    const gold = '#e9b657', ink = '#67402e', blue = '#214464';
    P.at(c, 92, 190, .84, 0, () => {
      shadow(c, 0, 3, 53, 51);
      P.e(c, 0, 0, 51, 51, P.lg(c, -24, -44, 10, 44, '#fff4ac', gold, '#bf7642'), ink, 2);
      P.e(c, 0, 0, 47, 47, '#fff2c6', ink, 1.4);
      P.e(c, 0, 0, 38, 38, '#edce8a', '#c59859', 1.5);
      for (let i = 0; i < 32; i++) P.at(c, 0, 0, 1, i * Math.PI / 16, () =>
        P.line(c, [[0, -46], [0, i % 2 ? -43 : -39]], ink, 1.3));
      for (const dir of [1,3,5,7,0,2,4,6]) P.at(c, 0, 0, dir % 2 ? .57 : 1, dir * Math.PI / 4, () => {
        P.p(c, 'M0-61L10-9L0 1L-10-9Z', dir === 0 ? '#c84136' : blue, ink, 1.8);
        P.p(c, 'M0-57L8-10L0-2Z', dir === 0 ? '#ffab58' : '#ffdc84');
      });
      P.e(c, 0, 0, 10, 10, gold, ink, 2);
      P.e(c, 0, 0, 6, 6, blue, ink, 1);
      P.star(c, -1, -1, 5, '#fffad5');
      c.font = 'bold 20px Georgia, serif';
      c.textAlign = 'center';
      c.lineWidth = 4; c.strokeStyle = '#ffedb0'; c.strokeText('N', 0, -66);
      c.fillStyle = ink; c.fillText('N', 0, -66);
    });
  }

  function border(c) {
    // 有彩色の端を薄い羊皮紙に溶かし、四隅に星の金具を留める。
    for (const [width, col] of [[70, '#fee09e28'], [52, '#fff0bf38'], [38, '#fbd38e55'],
      [28, '#61452b'], [25, '#ebba68'], [19, '#80543b'], [16, '#ffebaa'], [12, '#925536'], [6, '#4b2c33']]) {
      c.strokeStyle = col; c.lineWidth = width; c.strokeRect(0, 0, 1000, 520);
    }
    for (const x of [11, 989]) for (const y of [11, 509]) {
      P.at(c, x, y, [x < 500 ? 1 : -1, y < 260 ? 1 : -1], 0, () => {
        P.p(c, 'M0 62V0H62Q44 7 36 6Q32 15 22 17Q20 22 17 22Q15 32 6 36Q7 44 0 62Z', '#643931', '#fcd77c', 1.5);
        P.p(c, 'M4 33Q19 24 10 20Q6 19 7 25M33 4Q24 19 20 10Q19 6 25 7', null, '#e5ab51', 1.6);
        P.star(c, 9, 9, 11.6, '#ffda73');
        P.star(c, 9, 9, 6, '#fffbd1');
      });
    }
  }

  // 最後の絵を一枚だけ持つ。札と残数は開くたびに更新し、絵に関わる状態が変わった時だけ描き直す。
  let plate, last;
  art.clear = () => { if (plate) plate.width = 0; plate = last = null; window.WinterMaps?.clear(); };
  art.paint = w => {
    const restored = HV.S.white;
    const state = {
      wet: !HV.at('depart') || !!restored.fountain,
      fire: !HV.at('depart') || !!restored.fireplace,
      crossed: HV.F('crossed'), inner: !!HV.places.ruin2?.open(), tower7: !!HV.places.court?.tower7?.(),
      cleared: HV.S.step === 'zz'
    };
    const key = JSON.stringify(state);
    if (!plate || key !== last) {
      if (!plate) {
        plate = P.canvas(2000, 1040);
        plate.className = 'map-base';
        plate.setAttribute('aria-hidden', 'true');
      }
      const c = plate.getContext('2d');
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.lineCap = c.lineJoin = 'round';
      hills(c); fields(c); woods(c); roads(c);
      // DEC-126。大広間の星を七本目の塔に置き換える。札は冬の地図から。
      const seventh = state.tower7 && state.cleared && window.WinterMaps?.seventh;
      art.campus(c, seventh ? {...state, tower7:false} : state);
      if (seventh) seventh(c);
      art.gorge(c, state); art.country(c, state);
      compass(c); border(c);
      last = key;
    }
    w.appendChild(plate);
    const moving = !(HV.opts.calm || HV.opts.low);
    state.mill = !!restored.windmill;
    const sails = P.canvas(144, 144);
    sails.className = 'map-sails' + (moving && state.mill ? ' turns' : '');
    sails.setAttribute('aria-hidden', 'true');
    const pen = sails.getContext('2d');
    pen.setTransform(2, 0, 0, 2, 72 - 276 * 2, 72 - 352 * 2);
    art.sails(pen, state, .5);
    w.appendChild(sails);
    if (!moving) return;
    const detail = (cls, x, y, delay) => {
      const d = HV.el('span', cls);
      d.style.left = x / 10 + '%'; d.style.top = y / 5.2 + '%';
      d.style.animationDelay = -delay + 's';
      w.appendChild(d);
    };
    for (const [x,y] of [[776,68],[753,149],[814,321],[831,388],[854,459],[904,493]]) detail('water-star', x, y, H(x) * 4);
    if (state.wet) detail('water-star', 443, 245, 1);
    for (const delay of [0, 1.7]) {
      if (state.fire) detail('map-smoke', 667, 46, delay);
      if (restored.forge) detail('map-smoke', 410, 356, delay + .9);
    }
  };
})();
