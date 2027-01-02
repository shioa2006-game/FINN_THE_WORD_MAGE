/* 西口、二頭のトナカイ。右向き、蹄の下端が y=900。馬銜と引き革の金具をそりに渡す。 */
(() => {
  'use strict';
  const H = window.HV, P = H.pen, { sin, cos, PI } = Math;
  const ink = '#311d37', snow = '#fff7dc', copper = '#7a3d27';
  const chestnut = { rim:'#ffdfaa', lit:'#f69245', fur:'#bb512a', shade:'#80312a', dark:'#592833',
    low:'#452339', sock:'#764443', trim:'#bc352a', piping:'#ffb448', mane:'#fff0da', ivory:'#ffd2a5', tuft:'#efb78f' };
  const silver = { rim:'#fff4d6', lit:'#e6cfcf', fur:'#ae97aa', shade:'#77617e', dark:'#554861',
    low:'#372d4b', sock:'#847388', trim:'#3354ac', piping:'#ffe096', mane:'#fffaf3', ivory:'#e9d7e0', tuft:'#b39fb0' };

  // 体の揺れと別に蹄を運ぶ。支持期には地面に沿って後ろへ、離地時は爪先を下げて畳む。
  function stride(front, far, speed, phase, dy) {
    const u = ((phase / P.TAU + (far ? .5 : 0) + (front ? .5 : 0)) % 1 + 1) % 1;
    const stance = .415, sweep = Math.max(0, (u - stance) / (1 - stance));
    const lift = sin(PI * sweep) ** 2;
    const reach = u < stance ? .5 - u/stance : -.5*cos(sweep*PI) - .18*sin(sweep*P.TAU);
    const root = front ? (far ? 1293 : 1252) : (far ? 1010 : 963);
    const heel = root + (front ? (far ? 35 : -24) : (far ? -29 : -86));
    const x = H.lerp(heel, root + (front ? 10 : -44) + reach * 267, speed);
    const y = 900 - (far ? 15 : 0) - 108*speed*lift;
    const tilt = speed*(lift*.97 - Math.max(0,reach)*.5*lift);
    const ax = x + 33*sin(tilt), ay = y - 33*cos(tilt) - dy;
    const kx = H.lerp(root, ax, .54) + (front ? 7 + 86*speed*lift : -36 - 12*speed*lift);
    const ky = (ay + 598)/2 + (front ? 6 : 18) - (front ? 25 : 15)*speed*lift;
    return { front, far, u, root, x, y, ax, ay, tilt, kx, ky };
  }
  function leg(c, a, o) {
    const {root:r, front, far, ax:x, ay:y, tilt, kx:k, ky:j} = o;
    const path = (d, fill, line, w) => P.p(c,d,fill,line,w);
    // 左右の裾をつなぎ、手根と飛節は逆向きに曲げる。後肢の膝を腹のほうに折る。

    // 管骨の向きで左右の幅を取る。振り出した前脚が水平に近くても脚の太さを保つ。
    const rot = Math.atan2(k-x,y-j), dx = cos(rot), dy = sin(rot);
    const edge = (w, f) => [k+(x-k)*f+w*dx,j+(y-j)*f+w*dy];
    const upper = front ?
      `M${r-29} 573 Q${r-52} 610 ${r-37} 658 L${r-50} 684 L${r-32} 676
       Q${k-23} ${j+5} ${edge(-22,.14)}` :
      `M${r-48} 572 Q${r-39} 604 ${r-58} 644 L${r-41} 636
       Q${r-41} 665 ${k-6} ${j-21} Q${k-32} ${j-12} ${edge(-24,.12)}`;
    const shape = upper + ` Q${edge(-15,.56)} ${edge(-22,.78)}
      L${edge(-31,.94)} ${edge(-18,.9)} L${edge(-15,1.035)} ${edge(18,1.055)}
      Q${edge(20,.55)} ${edge(25,.11)} ` +
      (front ?
        `Q${k+33} ${j-7} ${k+15} ${j-25} Q${r+37} 643 ${r+43} 583` :
        `Q${r+68} 680 ${r+62} 607 Q${r+59} 581 ${r+35} 565`);
    path(shape,far ? P.lg(c,r,614,x,y,a.low,a.sock,a.low) :
      P.lg(c,r,542,r,841,a.fur+'00',a.fur,a.fur,a.lit,a.fur,a.shade));
    c.save(); c.clip(P.path(shape));
    path(`M${r-116} 632 Q${r-66} 651 ${r+2} 617 Q${r+(front?-24:32)} 677 ${k-11} ${j-19}
      L${k+2} ${j-20} Q${k-4} ${j+7} ${x-4} ${y-22} L${x-85} ${y+37}Z`, '#3b173c4d');
    P.at(c,x,y,1,rot,()=>{
      path('M-58-42L-8-29L11-47L9-38L58-76V40H-74Z',far?a.low:a.dark);
      path('M-52 1Q17-17 43-40V23H-51Z',far?a.sock:a.ivory);
    });
    c.restore();
    path(shape,null,far?ink:P.lg(c,0,568,0,610,ink+'00',ink),4);
    P.at(c,x,y,1,tilt,()=>{
      path('M-17 1 Q-9-7 14-5 Q30 1 38 30 Q21 36-11 31 Q-19 14-17 1Z',P.lg(c,-13,6,36,10,'#271d32','#6e545e','#352136'),ink,4);
      path('M-9 3 Q4-3 14 1 L22 16 Q6 11-8 15Z','#fff7e533');
      path('M10-1 Q20 9 24 31',null,'#26172e',3);
      path('M14 0 L22 4 29 16 20 10Z',a.ivory);
    });
  }
  // 雪は後ろへ蹴りだした蹄だけから舞う。離地直前にそろって現れないよう立ち上がりをとる。
  function drift(c, o, speed) {
    const t = ((o.u+.68)%1) * 2.45;
    if (t >= 1 || !speed) return;
    c.save();
    c.globalAlpha *= (1-t)**1.5*speed*Math.min(1,t*10);
    const x = o.root - (o.front?58:114) - t*168, y = o.far?884:900;
    for (let i=0;i<13;i++) {
      const q = H.hash(i+o.root), l = H.hash(17*i+o.root);
      const px = x+52-77*q-154*l*t, py = y-7-380*t*(1-t)*q;
      const r = i<5 ? 18+40*t*l : 2+4*l;
      P.e(c,px,py,r,r*.68,i<5?P.rg(c,px,py,1,r,'#f6ffffcf','#d4e6ff00'):'#f5faff',null,0,-.54);
    }
    c.restore();
  }
  function buckle(c,x,y,s,angle) {
    P.at(c,x,y,s,angle,()=>{
      P.rr(c,-19,-20,38,40,6,P.lg(c,-11,-20,16,20,'#fffacc','#e9952f','#fff1a6','#ad5121'),ink,3.8);
      P.rr(c,-11,-12,22,24,2,'#562638',copper,2);
      P.e(c,-1,-2,3.6,3.6,'#ffd76e');
      P.p(c,'M-15 8V-13Q-15-16-11-16H12',null,'#fff7d6',2.4);
    });
  }

  function trunk(c,a,tail) {
    const p = (d,fill,line,w=4) => P.p(c,d,fill,line,w);
    const fur = P.lg(c,985,455,965,639,a.lit,a.fur,a.shade);
    P.at(c,957,517,1,tail,()=>{
      p('M6-38Q-23-61-51-96Q-62-85-51-60L-65-73Q-77-1-6 10Z',a.mane,ink);
      p('M-24-44Q-56-53-63-62Q-56-4-8 0L0-22Z',a.ivory);
      p('M-50-87L-43-58L-37-62L-28-39L8-16L4-32Z',fur);
    });
    p('M916 599 Q897 454 1057 455 C1117 457 1169 487 1219 440 L1269 372 L1335 424 Q1386 569 1294 651 Q1207 694 1042 642 L982 641 L926 629 Z',fur,ink);
    p('M993 595 Q1131 650 1213 581 L1202 620 L1313 603 L1277 647 Q1203 686 1041 639Z',
      P.lg(c,1090,627,1081,680,a.ivory,a.tuft));
    p('M923 520 Q951 447 1074 460 Q984 458 923 520Z',a.rim);
    p('M917 569 Q951 517 1033 548 L1025 554 Q1053 581 1030 626 Q1005 650 983 666 L1003 621 L918 614Z',P.lg(c,999,528,999,648,a.fur,a.fur+'00'));
    p('M1252 589 L1319 585 Q1315 666 1244 664 L1252 652 L1214 668 L1215 645Z',P.lg(c,1239,588,1271,679,a.fur,a.shade+'00'));
    [[1007,528,14],[1046,536,21],[1079,547,11]].forEach(([x,y,r])=>{
      p(`M${x} ${y-r}q2 ${r} ${r*.76} ${r}q${-r*.65} 2 ${-r*.76} ${r}q-3 ${-r} ${-r*.74} ${-r}q${r*.63}-3 ${r*.74} ${-r}Z`,snow);
    });
    // 雪白の胸毛。首の上端は顎の内側まで残してうなずきを受ける。
    p('M1260 352 Q1251 397 1199 425 L1215 429 Q1203 461 1173 483 L1205 479 Q1202 490 1188 510 Q1228 512 1239 496 Q1242 529 1270 546 L1260 522 Q1306 542 1319 599 L1338 557 L1353 578 L1355 538 L1385 565 Q1378 520 1354 477 L1377 494 Q1347 456 1347 404Z',
      P.lg(c,1210,356,1322,568,a.tuft,a.mane,'#fffdf9'),ink);
    p('M1260 383 Q1250 419 1224 444 L1241 442 L1211 484 Q1263 468 1269 446 L1285 483 L1284 458 L1323 476 L1318 454 L1347 460 L1340 388Z',
      P.lg(c,1256,400,1322,470,a.shade,a.fur,a.tuft));
    p('M1261 468 L1259 449 Q1254 481 1227 497 L1241 489 Q1240 502 1258 519 L1251 501 Q1289 504 1316 552 Q1291 496 1261 468Z',a.ivory);
    p('M1322 484 L1344 519 L1341 501 L1372 543 Q1350 496 1322 484Z',a.ivory);
    // 革には光る縁と、体に落とす影を分けて置く。
    function strap(d,shine,w,color) {
      p(d,null,'#4d20354d',w+11);
      p(d,null,ink,w+6);
      p(d,null,color,w);
      p(shine,null,a.piping,2.8);
    }
    strap('M1186 478 Q1223 531 1245 538 Q1304 551 1334 591','M1192 474 Q1223 523 1247 530 Q1309 543 1339 585',22,a.trim);
    strap('M1095 614 Q1222 581 1252 540','M1095 607 Q1215 577 1248 534',23,P.lg(c,1095,614,1253,540,'#542733',a.trim));
    strap('M1160 468 Q1116 551 1130 661','M1153 468 Q1109 551 1123 661',24,P.lg(c,1150,468,1130,661,'#754134','#ac6640','#4c2230'));
    buckle(c,1095,614,.92,-.22);
    buckle(c,1150,492,.85,.35);
    buckle(c,1126,637,.87,-.03);
    buckle(c,1252,541,1.16,-.25);
  }

  function antlers(c) {
    const p = (d,fill,line,w=4) => P.p(c,d,fill,line,w);
    const horn = P.lg(c,1340,91,1309,310,'#fff2bd','#ffca74','#eba043','#8b3f25');
    p('M1348 308 C1378 258 1359 227 1325 201 Q1286 172 1299 124 C1308 107 1308 158 1338 168 Q1368 161 1386 116 C1393 99 1401 129 1392 143 Q1383 162 1366 181 C1356 194 1380 209 1388 242 Q1411 232 1420 182 C1425 159 1437 181 1430 218 L1420 242 Q1450 238 1477 195 C1495 185 1481 242 1442 252 Q1385 263 1377 304Z',horn,ink);
    p('M1301 143 C1301 198 1388 195 1373 269 L1393 249 L1374 309 L1350 313 Q1377 248 1333 211 Q1295 182 1301 143Z','#79302761');
    p('M1335 169 Q1359 170 1389 118 Q1379 160 1342 181Z M1420 241 Q1460 236 1478 197 Q1457 244 1416 250Z M1423 182 Q1425 209 1407 230Z','#fff4ce');
    p('M1280 315 C1260 267 1194 299 1159 236 C1140 203 1085 238 1076 159 C1075 144 1082 148 1089 159 Q1102 193 1138 195 Q1140 171 1129 155 C1112 128 1124 89 1132 89 Q1140 89 1138 111 L1149 140 Q1171 107 1207 89 C1222 84 1226 94 1206 107 Q1140 164 1194 226 Q1216 248 1241 249 Q1218 215 1225 180 C1236 146 1236 235 1264 252 Q1284 258 1297 217 Q1307 207 1309 230 Q1311 251 1292 266 L1315 302Z',horn,ink);
    p('M1081 162 Q1094 207 1159 207 Q1184 188 1150 156 Q1189 185 1170 201 Q1184 257 1241 261 Q1275 265 1288 300 L1305 304 L1285 311 Q1267 274 1215 274 Q1185 271 1159 232 Q1092 208 1081 162Z','#953c266e');
    p('M1129 98 Q1120 141 1152 161 L1136 129Z M1150 143 Q1177 106 1212 93 Q1176 120 1158 151Z M1085 160 Q1103 195 1139 196 L1148 202 Q1104 201 1085 160Z M1229 181 Q1228 237 1262 257 Q1239 244 1229 181Z M1269 255 Q1288 252 1300 219 Q1293 256 1277 260Z M1170 205 Q1195 244 1237 250 Q1191 249 1170 205Z','#fff5ce');
  }

  function face(c,a,t,speed) {
    const p = (d,fill,line,w=4) => P.p(c,d,fill,line,w);
    antlers(c);
    p('M1379 302 Q1400 282 1429 278 Q1425 335 1398 350Z',a.mane,ink);
    p('M1387 312 L1422 286 L1397 336Z','#e79873');
    const d = 'M1247 362 Q1248 312 1320 296 Q1386 278 1399 336 Q1407 370 1428 385 Q1453 390 1450 403 Q1441 441 1399 442 L1351 434 Q1281 436 1247 362Z';
    p(d,P.lg(c,1329,295,1312,427,a.lit,a.fur,a.shade),ink);
    c.save(); c.clip(P.path(d));
    p('M1265 335 Q1301 326 1324 305 L1307 325 Q1371 296 1398 354 Q1383 295 1352 290 L1264 290Z',a.shade);
    p('M1271 371 Q1324 401 1376 379 L1396 369 Q1417 369 1428 374 L1465 385 L1454 445 L1341 459Z',P.lg(c,1381,383,1373,435,'#fffef8',a.mane,a.ivory));
    p('M1401 416 Q1427 396 1439 420 L1450 413 Q1422 445 1371 429Z','#fffcf6');
    p('M1424 379 Q1426 407 1454 410 L1460 380Z',ink);
    p('M1431 392 Q1438 396 1446 395 Q1446 389 1431 392Z','#d7d6f0');
    p('M1404 417 Q1419 426 1431 419 L1437 422',null,ink,2.7);
    // 目頭と瞳は鼻の方へ。睫毛だけ残して閉じる。
    const shut = Math.max(0,1-Math.abs((t+1.23)%3.84-2.26)*10);
    P.at(c,1338,357,[1,1-shut*.994],0,()=>{
      const eye = 'M-30-8 Q5-37 27 11 Q-8 28-30-8Z';
      p(eye,'#fffdf7',ink,2.4);
      c.save(); c.clip(P.path(eye));
      P.e(c,5,1,17,21,P.lg(c,0,-18,0,22,'#201532','#7e3222','#ffae32','#fff78e'),ink,2);
      P.e(c,5,-2,9,12,ink);
      P.e(c,10,-5,5.7,6,'#fff');
      P.e(c,-4,4,2.1,2,'#fffad5');
      p('M-8 11 Q-1 17 11 12 Q-1 24-8 11Z','#ffed86');
      c.restore();
    });
    const lid = shut*12;
    p(`M1303 ${345+lid} Q1339 ${317+lid*3.4} 1367 ${370-lid*.8} Q1344 ${337+lid*2.5} 1311 ${354+lid*.65}Z`,ink);
    p('M1307 335 Q1329 314 1355 330 Q1327 320 1307 335Z',a.dark);
    p('M1308 363 Q1328 387 1359 375 Q1322 392 1308 363Z',a.shade);
    p('M1396 362 Q1392 333 1380 322 L1392 334 Q1400 350 1396 362Z',a.rim);
    p('M1300 344 L1291 358 L1307 351 L1296 363 L1314 358 Q1307 355 1300 344Z',a.lit+'8c');
    p('M1267 331 Q1294 371 1343 396 L1301 369 L1310 388Z',a.shade);
    c.restore();
    // 金色の留め具を鼻革と頬革の合流点に置く。
    p('M1248 342 Q1296 383 1365 405 L1349 428 Q1277 395 1241 363Z',P.lg(c,1245,350,1357,419,'#4d2331','#995438','#441e2a'),ink);
    p('M1255 351 Q1302 389 1358 408',null,'#e7a56a',2.6);
    buckle(c,1289,380,.67,.64);
    p('M1341 412 Q1368 354 1416 379 L1424 386 Q1394 368 1368 426Z',a.trim,ink);
    p('M1346 414 Q1377 365 1407 380',null,a.piping,2.7);
    buckle(c,1357,418,.95,.36);
    p('M1335 285 Q1376 283 1399 326 L1386 317 Q1393 335 1374 350 Q1373 326 1348 319 L1358 326 Q1339 323 1316 306 Q1346 309 1335 285Z',P.lg(c,1330,290,1371,340,a.mane,'#fffdf5',a.ivory),ink,3.7);
    p('M1374 344 Q1386 325 1364 310 L1384 318 Q1380 303 1359 291 Q1400 305 1374 344Z',a.ivory);
    const ear = sin(t*2)*.062+Math.pow(Math.max(0,cos(t*3.84)),10)*.18-speed*.07;
    P.at(c,1265,350,1,ear,()=>{
      p('M17-10 Q-28-69-99-74 Q-89-19-49-2 Q-18 13 16-5Z',P.lg(c,-59,-70,-36,0,a.mane,a.ivory,a.mane),ink);
      p('M-84-61 Q-28-55 6-9 Q-53 1-84-61Z',P.lg(c,-75,-55,-11,-10,'#fda97a','#c06c56',a.shade));
      p('M-84-61 Q-51-28-14-17 L-31-14 Q-65-21-84-61Z','#ffc6a1');
      p('M-59-25Q-39-14-29-15L-34-20L-12-9Q-40-7-59-25Z',a.mane);
    });
  }

  // 時刻は秒。走行位相（ラジアン）を分けて渡すと、停車に合わせて歩幅も脚の回転も減衰できる。
  H.westDeer = (c, blue, t=0, speed=0, phase=t*12) => {
    const a = blue ? silver : chestnut;
    const breath = sin(t*2.68), beat = sin(phase*2-.5);
    const dy = H.lerp(breath*4,beat*16-6,speed);
    const legs = [stride(false,true,speed,phase,dy),stride(true,true,speed,phase,dy),
      stride(false,false,speed,phase,dy),stride(true,false,speed,phase,dy)];
    const angle = .032*breath + speed*(.043+.04*sin(phase*2-.9));
    const nod = sin(t*1.5)*3 + speed*cos(phase*2)*5;
    c.save();
    for (const o of legs) {
      const fade = 1-(900-o.y)/145;
      P.e(c,o.x+8,o.far?886:900,41,6,'rgba(43,32,69,'+.3*fade+')');
    }
    c.translate(0,dy);
    leg(c,a,legs[0]); leg(c,a,legs[1]);
    trunk(c,a,.11*sin(t*4)+speed*.19*cos(phase));
    leg(c,a,legs[2]); leg(c,a,legs[3]);
    P.at(c,1284,392+nod,1,angle,()=>{
      c.translate(-1284,-392);
      face(c,a,blue?t+.9:t,speed);
      const puff = ((t*1.18+(blue ? .3 : 0))%1+1)%1;
      c.globalAlpha *= .34*sin(puff*PI);
      for(let i=0;i<3;i++){
        const r = (1+i*.21)*(8+puff*26);
        P.e(c,1450+puff*(107-19*i),404-puff*(i*19),r,r*.8,
          P.rg(c,1450+puff*(107-19*i),404-puff*(i*19),0,r,'#fffffa','#f5fbff00'));
      }
    });
    c.restore();
    for(const o of legs) drift(c,o,speed);
    return {bit:[1284+73*cos(angle)-26*sin(angle),392+nod+dy+73*sin(angle)+26*cos(angle)],tug:[1095,614+dy]};
  };
})();
