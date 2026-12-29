/* 羊皮紙の絵地図：ハルヴェルン魔法学院。建物の正面に札を置く余白を残す。 */
(function () {
  'use strict';
  const HV = window.HV, P = HV.pen;
  const ink = '#603d39', stone = '#a06445', gold = '#ffc45a', light = '#fff4bb';
  const slate = '#426391', jade = '#287b7c', wine = '#ac4841';

  HV.mapArt.campus = function (c, state) {
    const { tree, pine, bush, shadow } = HV.mapArt;
    const at = (x, y, s, draw) => P.at(c, x, y, s, 0, draw);
    const path = (d, fill, line, w = 1.5) => P.p(c, d, fill, line, w);
    const oval = (x, y, rx, ry, fill, line, w = 1.3) => P.e(c, x, y, rx, ry, fill, line, w);
    const rect = (x, y, w, h, fill, line, lw = 1) => P.rr(c, x, y, w, h, .7, fill, line, lw);
    const vert = (a, b, ...cols) => P.lg(c, 0, a, 0, b, ...cols);
    const sides = draw => { for (const s of [-1, 1]) at(0, 0, [s, 1], draw); };
    const windowGlass = '#245781';

    // 小さなアーチ窓と控え柱。羽目板の窓は、火が戻るとほのかに灯る。
    function lancet(x, y, w, h, col = windowGlass) {
      at(x, y, [w / 10, h / 20], () => {
        path('M-5 0V-13Q-5-18 0-20Q5-18 5-13V0Z', vert(-18, 0, ink, col, P.mix(col, light, .42)), ink);
        path('M0-18V-1M-5-11H5', null, '#ffdf99', 1.1);
        path('M-6 0H6', null, '#ffe8bb', 1.8);
      });
    }
    function column(x, y, h) {
      rect(x - 2.5, y - h, 5, h, P.lg(c, x - 2, 0, x + 3, 0, '#fff8cd', '#e2ae77', '#98745b'), stone);
      for (const b of [y - h, y - 3]) rect(x - 3.5, b, 7, 3, '#ffdf9f', stone);
    }
    function door(x, y, s) {
      at(x, y, s, () => {
        path('M-11 0V-13Q-11-22 0-25Q11-22 11-13V0Z', '#ffdda2', stone);
        path('M-8 0V-13Q-8-20 0-22Q8-20 8-13V0Z', vert(-19, 0, '#281f42', '#7d4432'), ink);
        path('M0-20V0M-8-13H8M-8-3H8', null, '#c47d48', 1);
        P.star(c, 0, -16, 3.5, gold);
        rect(-12, 0, 24, 2.5, '#eec389', stone);
        rect(-14, 2.5, 28, 2.5, '#ffe3b1', stone);
      });
    }
    // 屋根は勾配の陰と瓦の列を重ね、棟と軒を金色で拾う。
    function roof(x, y, w, h, col) {
      at(x, y, [w / 100, h / 30], () => {
        path('M-50 0L-34-30H35L50 0Z', vert(-31, 0, P.mix(col, light, .57), col, P.mix(col, '#271e43', .45)), ink, 1.8);
        path('M-49-1L-34-29L-39-1Z', '#fff0b343');
        path('M48-1L34-29L35-1Z', '#261d4655');
        for (let j = 1; j < 5; j++) {
          const b = j * 6 - 30, a = 34 + j * 3;
          P.line(c, [[-a, b], [a, b]], '#30223f77', 1.15);
          for (let i = -31 + (j % 2) * 4; i < 35; i += 8) {
            P.line(c, [[i, b - 5], [i - .8, b - 1]], '#ffe6be66', .85);
          }
        }
        path('M-34-29H35M-49-1H49', null, '#ffdda2', 1.5);
        rect(-50, 0, 100, 3, '#ad734d', ink);
      });
    }
    function gable(x, y, scale, col) {
      at(x, y, scale, () => {
        path('M-22 0V-40L0-61L22-40V0Z', vert(-56, 0, '#cd936e', '#fff5c9', '#eab57b'), ink);
        path('M-27-40L0-67L27-40L24-36L0-59L-24-36Z', col, ink);
        path('M-24-40L0-63L24-40', null, '#ffd37c', 1.6);
        for (const a of [-20, 20]) column(a, 0, 37);
        oval(0, -67, 2.5, 2.5, gold, ink);
      });
    }
    function rose(x, y, r, book) {
      at(x, y, r / 12, () => {
        oval(0, 0, 13, 13, gold, ink);
        oval(0, 0, 11, 11, '#233968', ink, 1);
        for (let i = 0; i < 12; i++) P.at(c, 0, 0, 1, i * Math.PI / 6, () => {
          path('M0-1L-2.5-8L0-10L2.5-8Z', ['#4bd3ec', '#f3bd69', '#9f9ce8'][i % 3], '#273764', .6);
        });
        if (book) {
          path('M-8-5Q-3-6 0-3Q3-6 8-5V5Q2 4 0 6Q-2 4-8 5Z', '#fff5c7', ink, 1.1);
          path('M0-3V5', null, '#bb7a3e', 1.6);
        } else P.star(c, 0, 0, 6.5, light);
      });
    }

    // 低い回廊、石畳の参道、両翼を結ぶ小径。
    function grounds() {
      const lawn = 'M226 88Q443 68 677 88L715 242Q731 277 670 287Q458 317 239 287Q181 280 192 243Z';
      path(lawn, vert(88, 297, '#7c9b61', '#c4ce78', '#98ba66'), '#7f854b', 2);
      path(lawn, null, '#ffec9f88', 5);
      c.save();
      c.clip(P.path(lawn));
      for (let i = 0; i < 260; i++) {
        const x = 188 + HV.hash(i * 13) * 540, y = 120 + HV.hash(i * 3) * 174;
        oval(x, y, 2 + HV.hash(i) * 9, 1.4, i % 2 ? '#fff7b62c' : '#4983421c');
      }
      c.restore();
      const avenue = 'M455 105V309M267 115Q295 175 260 261M635 116Q607 163 635 260M260 254Q458 234 635 254M274 116H634';
      path(avenue, null, '#89733a8f', 21);
      path(avenue, null, '#ffe9b5', 18);
      path(avenue, null, '#e2b983', 13);
      c.save();
      c.setLineDash([1, 6]);
      path(avenue, null, '#fff3cd', 12);
      c.restore();
      for (const x of [355, 516]) {
        rect(x - 27, 91, 98, 22, '#e6ba7c', ink);
        for (let i = 0; i < 8; i++) lancet(x - 20 + i * 12, 112, 8, 15, '#607c60');
        roof(x + 21, 92, 106, 11, slate);
      }
      for (const [x, y, h] of [[212, 100, 34], [198, 158, 44], [368, 146, 40], [345, 202, 32],
        [556, 145, 37], [554, 211, 45], [702, 128, 50], [707, 195, 41]]) {
        tree(c, x, y, h, x);
        pine(c, x - 11, y + 5, h * .78, y);
      }
      for (const [x, y] of [[219, 176], [331, 168], [397, 177], [511, 177], [580, 165], [668, 172]]) {
        bush(c, x, y, 11, y);
        bush(c, x + 13, y + 4, 8, x);
        P.flowers(c, x - 8, x + 16, y - 10, y - 5, ['#e95b55', '#fff7b3', '#fda244'], x, 8, 1.3);
      }
    }
    // 六つの塔は中庭から見た色順。最も高い紫の塔に学院旗を掲げる。
    function tower(x, top, w, col, flag) {
      at(x, top, [w / 24, 1], () => {
        const h = 109 - top;
        rect(-11, 25, 22, h - 25, P.lg(c, -11, 0, 11, 0, '#d5986e', '#fff5ca', '#ffdb9a', '#956154'), ink, 1.4);
        rect(-12, 27, 24, 4, '#f8cc8a', stone);
        lancet(0, 47, 8, 14);
        rect(-11, 49, 22, 2, '#edbd7a', stone, .8);
        path('M-15 26Q-8 16 0 0Q8 16 15 26Q0 30-15 26Z',
          P.lg(c, -12, 0, 13, 0, P.mix(col, light, .48), col, P.mix(col, '#281439', .57)), ink);
        path('M-10 25L0 2L-4 25Z', '#fff6d64f');
        path('M-5 10Q0 12 5 10M-8 16Q0 18 8 16M-11 21Q0 24 11 21', null, '#422b488e', 1);
        path('M-14 26Q0 29 14 26', null, '#ffe4a5', 1.1);
        if (flag) {
          path('M0 0V-7', null, ink);
          path('M0-7Q7-10 12-6L24-7L17-3L21 1Q13 2 9-2L0-2Z', '#d94654', ink, 1);
          P.star(c, 6, -5, 3, light);
        }
        oval(0, 0, 2, 2, gold, ink, 1.1);
      });
    }
    function hall() {
      shadow(c, 459, 114, 102, 13);
      tower(382, 47, 21, '#d0503d');
      tower(410, 35, 22, '#427ec0');
      tower(439, 25, 26, '#8754bb', true);
      tower(472, 31, 24, '#369a79');
      tower(501, 38, 22, '#ea9b34');
      tower(529, 48, 21, '#c64f7e');
      at(455, 115, 1, () => {
        rect(-86, -23, 172, 23, vert(-23, 0, '#b36b4f', '#ffebaf', '#ecb379'), ink, 1.5);
        roof(0, -24, 177, 15, '#40578c');
        sides(() => {
          for (let j = 0; j < 5; j++) lancet(31 + j * 12, -3, 7.5, 15);
          column(84, 0, 21);
        });
        gable(0, 0, [1.08, .94], slate);
        rose(0, -35, 11, true);
        door(0, 0, .89);
      });
      if (state.tower7) {
        P.glow(c, 455, 54, 36, '#b9c9ff', .66);
        P.star(c, 455, 53, 9, '#fbfaff');
      }
    }
    function wing(x, dorm) {
      at(x, 116, 1, () => {
        const col = dorm ? wine : slate, glass = dorm && state.fire ? '#ff962b' : windowGlass;
        shadow(c, 3, 0, 72, 11);
        rect(-60, -36, 120, 36, vert(-36, 0, '#a97755', '#ffe8b3', '#edbb7e'), ink, 1.5);
        roof(0, -36, 131, 31, col);
        if (dorm) {
          if (state.fire) {
            path('M30-68C25-77 40-79 48-81Q60-83 64-94Q70-80 52-77Q35-75 35-68',
              vert(-94, -70, '#fffdea22', '#fffaecca'), '#fffaeb51', 2);
          }
          rect(28, -70, 9, 21, '#bd6f48', ink, 1.4);
          rect(25, -71, 15, 5, '#f1c281', ink);
          path('M29-59H36M33-65V-59M35-55H30', null, '#ffd5a2', 1);
        }
        sides(() => {
          if (dorm) {
            rect(22, -18, 37, 3, '#764436');
            for (const xx of [27, 39, 51]) {
              for (const yy of [-19, -2]) lancet(xx, yy, 8, 12, glass);
            }
          } else {
            for (const xx of [31, 47]) {
              lancet(xx, -5, 11, 23);
              path(`M${xx - 5}-13h10`, null, '#ffd599', 1);
            }
          }
          column(59, 0, 34);
          gable(45, -36, .36, col);
          lancet(45, -38, 8, 11, glass);
        });
        gable(0, 0, 1, col);
        door(0, 0, 1);
        if (dorm) {
          for (const a of [-11, 0, 11]) lancet(a, -27, 8, a === 0 ? 23 : 16, glass);
          if (state.fire) P.glow(c, 0, -35, 25, '#ffac43', .42);
        } else {
          // 教室の妻壁には「ルフ」の字。
          oval(0, -39, 11, 11, '#194b74', stone, 2);
          P.glyph(c, 'ruf', 0, -39, 20, gold, 2.6);
        }
        for (const a of [-57, -47, 51, 62]) bush(c, a, 4, 7, 90 + a);
      });
    }

    // 温室の奥の木々に半透明の空と反射を重ねる。円蓋と両翼の鉄骨は緑青色。
    function conservatory() {
      at(260, 257, 1, () => {
        shadow(c, 3, -1, 76, 12);
        const frame = '#295952', glass = vert(-75, 0, '#edfff6', '#8ee5cf', '#268471');
        const dome = 'M-67 0V-30L-51-44H-33Q-26-67 0-70Q26-67 33-44H51L67-30V0Z';
        path(dome, glass, frame, 2);
        c.save();
        c.clip(P.path(dome));
        for (let i = 0; i < 18; i++) {
          const x = i * 8 - 68;
          const h = (22 + HV.hash(112 + i) * 16) * (Math.abs(x) < 30 ? 1.4 : 1);
          tree(c, x, 3, h, i);
        }
        P.flowers(c, -65, 65, -20, 0, ['#fccf42', '#ff8062', '#fff4c1'], 27, 32, 2);
        path(dome, vert(-65, 0, '#abfffc88', '#53fbe633'));
        path('M-52-57L-6-72L-61 4H-78ZM-7-74L9-74L-46 1H-53ZM39-56H59L23 1H7Z', '#fffbdc51');
        c.restore();
        sides(() => {
          path('M0-70Q36-66 36-30V0M0-70Q20-63 20-30V0M27-55H0M36-30H0M33-43H0M36-26H66M36-14H66M20-15H36M20-15H0M48 0V-29L40-44M59 0V-29L46-44',
            null, frame, 1.7);
          path('M0-69Q34-65 35-30V0M0-69Q19-63 19-30V0M35-31H0M66-31H36', null, light, 1);
        });
        path('M0-69V-27M-66-30H66', null, frame, 1.8);
        rect(-69, -5, 138, 6, '#e6b973', stone);
        rect(-8, -73, 16, 5, gold, frame);
        path('M-8-73L0-79L8-73Z', jade, frame);
        oval(0, -80, 2, 2, gold, ink);
        gable(0, 0, .6, jade);
        door(0, 0, .85);
        P.star(c, -21, -55, 8, '#fffdea');
        P.star(c, -29, -48, 4, '#fffdea');
        for (const a of [-62, -50, -40, 44, 54, 66]) bush(c, a, 5, 8, 88 + a);
        for (const a of [-68, 40]) P.flowers(c, a, a + 28, -4, 3, ['#ff8243', '#ec5081', light], 98, 14, 2);
      });
    }
    function library() {
      at(635, 257, 1, () => {
        shadow(c, 4, -1, 75, 12);
        rect(-65, -37, 130, 37, vert(-37, 0, '#bd8867', '#ffeaba', '#f4b47d'), ink, 1.5);
        roof(0, -38, 139, 21, jade);
        sides(() => {
          for (const a of [38, 54]) {
            lancet(a, -4, 11, 27, '#2eb8ba');
            column(a + 8, 0, 35);
          }
        });
        gable(0, 0, [1.35, 1.14], '#215775');
        // 青緑のステンドグラス。白い鷺が両翼を伸ばす。
        path('M-19-18V-40Q-19-51 0-63Q19-51 19-40V-18Z',
          vert(-61, -18, '#269eaa', '#13466c', '#4ad4cc'), ink, 2);
        path('M0-62V-20M-8-57V-19M8-57V-19M-19-39H19M-19-27H19M-18-30L0-53L18-30M-19-20L0-41L19-20',
          null, '#f4cb6b9f', 1);
        oval(0, -46, 8.5, 8.5, null, gold, 1.1);
        path('M-3-36Q-10-36-17-48L-16-39L-13-40L-15-35L-10-36L-12-32L-4-32L-1-25L4-32L12-32L10-36L15-35L13-40L16-39L17-48Q9-36 2-36Q-3-40 2-45Q5-47 6-43L9-44L6-48Q1-53-3-45Q-6-41-3-36Z',
          '#ffffea', '#435070', .8);
        path('M-20-18H20M-18-14H18', null, stone, 2);
        door(0, 0, .72);
        for (const a of [-65, -53, 52, 64]) bush(c, a, 3, 7, a + 66);
      });
    }
    function courtyard() {
      at(455, 248, 1, () => {
        oval(0, -9, 94, 40, '#edd09a', '#967246', 2);
        oval(0, -10, 88, 36, '#ffe9b1', '#c79762', 1);
        for (let i = 0; i < 28; i++) {
          const a = i * Math.PI / 14, x = Math.cos(a), y = Math.sin(a);
          P.line(c, [[35 * x, 13 * y], [88 * x, 36 * y - 10]], '#cc986455', 1);
        }
        oval(0, -2, 52, 20, '#f2cb8c', '#c89859', 1);
        sides(() => {
          for (const [x, y] of [[41, -42], [54, -37], [66, -31], [76, -20], [80, -10]]) {
            bush(c, x, y, 9, x);
          }
          for (const [x, y] of [[67, -6], [55, 15]]) {
            oval(x, y, 16, 7, '#61844b', '#876343');
            P.flowers(c, x - 13, x + 13, y - 7, y + 1, ['#ed5371', '#ff943c', light], x, 18, 2);
          }
        });
        shadow(c, 4, 8, 42, 9);
        const marble = r => P.lg(c, -r, 0, r, 0, ...(state.wet
          ? ['#61638c', '#c8ddfa', '#9fa7d2', '#7374a0', '#485378']
          : ['#baa996', '#fff9e8', '#efe7dc', '#d7cbb8', '#998579']));
        const pool = (y, r) => state.wet ? vert(y - r, y + r, '#286ba2', '#3db5d8', '#c1fffa')
          : vert(y - r, y + r, '#bba797', '#e4d4c2', '#fff2de');
        path('M-41 0Q-42 6-38 11Q0 24 38 11Q42 6 41 0Z', marble(41), ink, 1.6);
        path('M-39 8Q0 20 39 8', null, '#4f3a59', 1.5);
        path('M-39 10Q0 22 39 10', null, '#f6c469', 1.4);
        for (let i = -2; i < 3; i++) {
          at(i * 15, 12.6 - i * i, .88, () => {
            path('M0-4L3 0L0 4L-3 0Z', gold, ink, .9);
            path('M0-3L2 0H-2Z', light);
          });
        }
        oval(0, 0, 41, 9, '#ffe19c', ink, 1.5);
        oval(0, 0, 38, 7, pool(0, 7), '#575c78', 1);
        oval(0, .5, 12, 3, '#3d396654');
        path('M-9 0V-3L-6-5L-4-17L-7-19V-23H7V-19L4-17L6-5L9-3V0Q0 3-9 0Z', marble(8), ink, 1.3);
        path('M-7-4Q0-2 7-4M-6-18Q0-16 6-18', null, '#ffcf70', 1.8);
        path('M-19-28Q-17-20 0-20Q17-20 19-28Z', marble(19), ink, 1.2);
        oval(0, -28, 19, 4.7, '#ffda83', ink, 1.3);
        oval(0, -28, 16.8, 3.3, pool(-28, 3.3));
        path('M-4-28L-2-39L0-45L2-39L4-28Z', marble(4), ink, 1.2);
        path('M0-53L5-45L0-39L-5-45Z', gold, ink, 1.4);
        P.star(c, 0, -45, 4, light);
        if (state.wet) {
          const jets = 'M2-42Q12-65 15-29M11-26Q27-33 33-1';
          sides(() => {
            path(jets, null, '#30719d', 3.9);
            path(jets, null, '#6fe8fc', 2.9);
            path(jets, null, '#ffffff', 1.1);
            path('M16-26Q26-24 28-1M4-38Q10-47 12-29', null, '#cbffff', 1.4);
            oval(30, 0, 6, 1.6, '#f0ffff');
            path('M11 4Q23 4 29 2M29-6L26-9M35-4L37-7', null, '#fff', 1.25);
            oval(23, -36, 1.4, 2.2, '#e9ffff', '#5588bc', .8);
            oval(17, -42, 1, 1.5, '#fff');
            P.star(c, 31, -4, 3.5, '#ffffea');
          });
          P.star(c, -2, -49, 6, '#fffbdc');
        }
      });
    }
    function gate() {
      at(455, 308, 1, () => sides(() => {
        path('M21 0L107-16V-29L21-13Z', '#d4a46e', stone, 1.3);
        path('M21-13L107-29', null, stone, 5);
        path('M21-14L107-30', null, '#ffdf9b', 3);
        for (const x of [22, 61, 98]) {
          const y = (22 - x) * .18;
          rect(x - 5, y - 20, 10, 20, '#f3d293', stone, 1.3);
          rect(x - 7, y - 21, 14, 4, '#ba8852', ink);
          oval(x, y - 24, 3.5, 3.5, gold, ink);
        }
        for (const x of [35, 48, 76, 89, 108]) bush(c, x, 4 + (22 - x) * .18, 8, x);
      }));
    }

    c.save();
    grounds();
    hall();
    wing(275, false);
    wing(635, true);
    conservatory();
    library();
    courtyard();
    gate();
    c.restore();
  };
})();
