/* 第二章の場所。map・landmark の単位は絵地図（1000×520）、置くものは舞台（1600×900、足もと中央）。
 * ents は置くものの表。[kind, id, x, y, 追加]。追加の if は C.when の条件（&で つなぐ）。
 * 追加の then は、解いたあとの すがた。[[条件, 足す項目], …]。入りなおしても、前から できていたように 置く（st は足しあわせる）。
 * 追加の z は重なり順。足もとの y のかわりに使う（卓や炉の上の物は、その物より少し大きい値。床にひらたい物は小さい値）。
 * 塔の七層は断面の地図（window: 窓の中心）から えらぶ。前からある場所は、秋の物を消さず keep に残すものを書く。 */
(function (root) {
  'use strict';
  const C = root.Ch2 || (typeof require !== 'undefined' && require('./ch2.js'));
  const P = C.places = {};
  /* 三人の立ち位置は party。先頭はフィン。ほかの二人は第一章の HV.party3 と同じだけ離れる */
  const place = (id, name, o) => { P[id] = Object.assign({ id, name, ents: [] }, o); };

  // ---- 塔。背景は Phase 5.3-A-2 の grounds（tw1〜tw7、landing） ----
  const floor = (n, name, o) => place('tw' + n, name, Object.assign({ tower: n, time: 'night', bgm: 'tower' }, o));
  const time = w => C.night(w) ? 'night' : 'day';
  const SEEN = { if: '!took', then: [['step>o2', { st: { hid: 0 } }]] };
  floor(1, '一層　なくしたもの', { open: 'step>=o2', party: [400, 610], ents: [
    ['lostsock', 'lostsock', 470, 470, SEEN], ['lostglove', 'lostglove', 600, 478, SEEN], ['lostcrown', 'lostcrown', 730, 470, SEEN], ['lostflute', 'lostflute', 850, 474, SEEN],
    ['lostlens', 'lostlens', 970, 468, SEEN], ['losthammer', 'losthammer', 1090, 474, SEEN], ['lostreel', 'lostreel', 1210, 470, SEEN], ['lostspoon', 'lostspoon', 1330, 474, SEEN],
    ['slab', 'granstone', 1180, 630, { seed: 2, name: 'ふくらんだ小石', tags: 'gran', size: 1, t: '小石のはずなのに、ひと抱え ある。どまんなかに、字が 一つ。' }], ['pillar', 'terapost', 1450, 560, { t: '棚を ささえる 石の柱。三百年、びくとも しない。' }],
    // 第一章で あらわさなかった 影だけの忘れもの。高い棚に 流れついている。m1 から手がとどく
    ['brooch', 'brooch', 330, 236, { if: 'left:brooch', high: 1 }], ['chair', 'chair', 500, 232, { if: 'left:chair', high: 1 }], ['duck', 'duck', 680, 236, { if: 'left:duck', high: 1 }],
    ['easel', 'easel', 880, 232, { if: 'left:easel', high: 1 }], ['gravestone', 'gravestone', 1080, 234, { if: 'left:gravestone', high: 1 }], ['nameplate', 'nameplate', 1270, 236, { if: 'left:nameplate', high: 1 }]] });
  floor(2, '二層　言いそびれた言葉', { open: 'step>=o3', party: [400, 610], ents: [
    ['vialrow', 'vialrow', 789, 474, { if: '!vialfall' }], ['axel', 'axel', 1430, 600, { if: 'step=o3|step=o3b', mood: 'angry' }],
    ['vialbread', 'vialbread', 520, 474, { if: '!v_bread' }], ['vialseven', 'vialseven', 975, 474, { if: '!v_seven' }], ['vialsea', 'vialsea', 1120, 474, { if: '!v_sea' }], ['vialhush', 'vialhush', 1330, 474, { if: 'f_mogomogo&!v_hush' }],
    ['rlamp', 'lumilamp', 570, 622, { name: '書庫のあかり', t: '火ではない。光の字が、そのまま ともっている。' }], ['cat', 'tw2cat', 833, 634, { name: '眠りこけた 影の猫', tags: 'som', t: '影だけの猫。おなかに、字が 一つ。寝息に あわせて ふくらんだり、しぼんだり。', life0: 1 }]] });
  floor(3, '三層　歌われなくなった歌', { open: 'step>=q1', party: [345, 620], ents: [
    ...[[520, 500], [700, 440], [880, 380], [1060, 320]].map(([x, y], i) => ['bell' + (i + 1), 'bell' + (i + 1), x, y, { then: [['step>q1', { st: { level: i, wet: i ? 1 : 0 } }]] }]), ['bell5', 'bell5', 1250, 262],
    ['bowl', 'tubwater', 480, 646, { name: '水おけ', t: '鐘の下に置いてある 水おけ。ふちに、水の字が 見える。' }], ['bellbeam', 'bellbeam', 1430, 570, { read: 'bellbeam' }]] });
  const homes = [['a', 472, 470], ['b', 600, 456], ['c', 780, 470], ['a', 960, 456], ['b', 1140, 470], ['c', 500, 600], ['a', 660, 612], ['b', 960, 612], ['c', 1150, 600]];
  floor(4, '四層　消えた村', { open: 'step>=q2', party: [340, 597], ents: [
    ...homes.map(([k, x, y], i) => ['house' + k, 'house' + (i + 1), x, y, { st: { light: 0 }, t:'窓の金具は開いている。油皿はない。中には小さな食卓。', then: [['village_lit', { st: { light: 1 } }]] }]), ['everflame', 'everflame', 805, 548], ['basin', 'basin', 1330, 610]] });
  floor(5, '五層　忘れられた約束', { open: 'step>=j1b', party: [382, 607], ents: [
    ['roundtable','roundtable',800,590], ['halfpaper','halfpaper',800,501,{ z:591, then:[['f_yubikiri',{t:'お客の間　帰ってくる人のために。'}]] }],
    ['wall5','wall5',1235,480,{ if:'step>=j5', then:[['step>j5',{st:{hid:0}}]] }],
    ['candle','fire5',1120,621,{ st:{fire:1}, name:'持ってきたろうそく' }] ] });
  floor(6, '六層　だれも来ない部屋', { open: 'step>=j5b', party:[382,607], time:'lit', ents: [
    ['fireplace','fire6',1235,480,{ st:{fire:1}, t:'三百年前の薪が、まだ燃えている。' }],
    ['roundtable','table6',800,590],
    ...[[548,537],[633,482],[741,462],[856,462],[964,482],[1052,537],[800,647]].map(([x,y],i)=>
      ['sevenchair','chair'+(i+1),x,y,i===6 ? {name:'しるしのない いす',look:'plain',t:'高さはほかの六つと同じ。背もたれになにも彫っていない。'} : {}]),
    ['seventea','seventea',800,495,{z:591,noShadow:1}], ['guestbook','guestbook',1163,619,{ then:[['step>j5b',{st:{signed:1}}]] }] ] });
  floor(7, '七層　灯りの窓', { open:'step>=j6', party:[363,618], time, bgm:'lampwindow', ents: [
    ['greatmirror','greatmirror',800,560,{if:'!step>=j7'}],
    ['lampwindow','lampwindow',1190,470,{if:'!step>=j7'}],
    ['lampwindow','lampwindow',1218,395,{if:'step>=j7', noShadow:1}],
    ['kagebito','kagebito',1409,600,{if:'step>=j7', then:[['step>=j7b',{name:'名の塔の主'}]]}],
    ['marketLantern','towerLamp',555,493,{if:'step>=j7',z:540,st:{fire:1},t:'窓辺の 小さなランタン。真ちゅうの取っ手が、何度も みがかれている。'}],
    ['sevenchair','watchChair',1190,626,{if:'step>=j7b',z:602,look:'plain',name:'窓辺のいす',t:'ニルスが窓辺に寄せたいす。今度もここで話せる。'}]
  ] });
  place('landing', '影の踊り場', { tower: 4.5, time: 'day', bgm: 'tower', open: 'step>=q4', party: [360, 640], ents: [
    ['oldmirror', 'oldmirror', 980, 540, { mira: 1, then: [['step>q4', { mira: 0, mirage: 0, st: { mira: 0 } }]] }], ['kage', 'kage', 720, 600, { plan: null, noHurt: 1, t: '影に かくれるのが じょうずな けもの。' }]] });

  // ---- 新しい屋外と家 ----
  place('lake', 'みずうみ', { map: [150, 210], landmark: [150, 170, 210, 120], open: 'lake', time: 'day', party: [330, 640], ice: 1, ents: [
    ['icehole', 'icehole', 1240, 600], ['hegel', 'hegel', 1330, 560, { if: 'step>=y2', mood: 'calm' }], ['iceboat', 'iceboat', 760, 610, { if: '!m_boat', z: 210 }], ['iceboat', 'boat', 760, 610, { if: 'm_boat', mirage: 0, name: '小舟', t: '氷の上でも、よく すべる 小舟。これなら、沖まで 行ける。' }], ['iceblock', 'iceblock', 560, 640], ['hidekids', 'hidekids', 960, 476, { if: 'step>=y2' }],
  ] });
  // 西口の矢印は台だけを背景へ残す。車が去っても、通った方の道標と轍は残る。
  place('west','ソルベリの西口',{ map:[328,445], landmark:[347,393,76,52], open:'step>=e1b', party:[380,620], time, bgm:'town', ents:[
    ['lamper','lamper',563,586,{if:'step=e1b|step=j2',art:'keeper'}],
    ['rlamp','handLamp',563,462,{if:'step=e1b|step=j2',name:'オーレのランプ',t:'手の中の、小さな光。火は使っていない。',k:1.12,noShadow:1,z:590}],
    ['pole','westPole',743,591,{name:'西口の街灯',t:'芯が乾けば火がつく。轍を照らせそうだ。',then:[['step=j2',{st:{wet:1,fire:0}}],['step>j2',{st:{wet:0,fire:1}}]]}],
    ['arrowNear','arrowNear',992,534,{then:[['passed1',{st:{light:1}}]]}],
    ['arrowFar','arrowFar',830,341,{then:[['passed2',{st:{light:1}}]]}],
    ['snowheap','roadSnow',966,393,{if:'step=j2&!snowclear',name:'そりの前の吹きだまり',t:'そりのすわる所より高い。',k:1.16}],
    ['wintercart','wintercart',1365,567,{if:'step=j2&!passed1',art:'coveredCart',fixed:1,t:'荷台に赤い帆布。すぐ先の角で道が二つに分かれている。'}],
    ['sledge','sledge',1200,344,{if:'step=j2&!passed2',art:'bellSleigh',fixed:1,t:'鈴が二つ。座席は赤い荷車よりずっと低い。'}],
    ['einar','einar',1260,568,{if:'step=j2&passed1&passed2'}], ['greta','greta',1113,599,{if:'step=j2&passed1&passed2'}],
    ['maren','maren',1448,591,{if:'step=j2&passed1&passed2'}]
  ] });
  place('home','フィンの家',{door:'village',open:'step>=y2',time:w=>w.step==='y2'?'dusk':time(w),party:[379,610],bgm:'title',ents:[
    ['homehearth','homehearth',1120,480],['taggedpot','taggedpot',1120,444,{z:481,then:[['q_homework2',{seed:2}]]}],
    ['grandchair','grandchair',916,575],['oneseat','oneseat',1058,625],['heightpost','heightpost',490,493],['wallclock','wallclock',638,320],
    ['yorn','yorn',780,596],['tilda','tilda',590,621],
    ['einar','einar',1292,565,{if:'step=y2'}],['greta','greta',1450,596,{if:'step=y2'}],['maren','maren',1345,590,{if:'step=xx'}]
  ] });
  // 前からある場所の冬。keep は秋から残す配置、ents は冬の配置。
  const winter = (id, o) => { P[id] = Object.assign({ id, winter: 1, time, keep: [], ents: [] }, o); };
  const principal = '学院の校長先生。ひとりずつ、顔を 見ている。';
  const windowDuty='step>=w5&!step>=o1|step>=e1&!step>=j1|step>=j4&!step>=y1|step=x1&night';
  winter('lounge',{open:'',bgm:'lounge',party:[542,592],keep:['fireplace','musicbox','lcup','lcan'],ents:[
    ['snowdoor','snowdoor',1090,478,{if:'step=w1&!snowout'}],['frostpane','frostpane',300,330,{then:[['step>=w5',{st:{ice:0,hid:0},name:'談話室の窓',t:'霜のとけた ガラス。噴水の向こうまで、屋根が 真っ白だ。'}]]}],
    ['scroll','tildaletter',895,625,{if:'step=w1',name:'ティルダの手紙',t:'おとうさんと おかあさん、ことしも とうじに かえってくるって！　にいちゃんの まほう、たのしみだって！'}],
    ['scroll','memo2',796,617,{if:'step>=m1&!memo2',name:'アクセルの字の紙きれ',memo:2}],
    ['laundry','laundry',1366,427,{if:'step=w4&!found',inside:'pupilB',z:480,noShadow:1}],
    ['pupilA','pupilA',899,567,{if:'step=w4'}],
    ['pupilB','pupilB',1096,584,{if:'step=w4&found|step=o1|step=o4|step>=m1&!step>=e1|step=x1&!night|step=x1b',mood:'sleepy'}],
    ['pupilB','pupilB',748,571,{if:windowDuty,mood:'awake'}],
    ['marketLantern','marketLamp',392,540,{if:'step>=w5&!step>=o1|step>=e1&!step>=j1|step>=j4&!step>=y1|step=x1|step=x1b|step=xx',z:540}]
  ] });
  winter('court',{open:'step>=w2',bgm:'school',party:[434,593],keep:['lion'],ents:[
    ['icefountain','icefountain',800,502,{if:'!night'}],
    ['scroll','memo1',1384,629,{if:'step>=m1&!memo1',name:'アクセルの字の紙きれ',memo:1}],
    ['reflection','m_star',860,490,{z:503,if:'!night&knows:mira&!m_star',name:'氷の中の星',mirage:'star'}],
    ...[508,605,936,1040,1143,1393,88].map((x,i)=>['snowman','sm'+(i+1),x,483,{if:'step>w2',...(i===6?{look:'round',t:'ほかの六つと、少し離れて立っている。胸に、指で「ニ」。'}:{})}]),
    ['snowheap','heap1',631,631,{if:'!dug1'}],
    ['pupilA','pupilA',999,583,{if:'step=w2|step>=w5&!step>=m1&!night'}],
    ['pupilC','pupilC',577,562,{if:'step=w2'}], ['axel','axel',1128,590,{if:'step=w2|step>=m1&!night&!step=x2&!step=xx'}],
    ['axel','axel',1501,586,{if:'step=xx'}],['morten','morten',1440,568,{if:'step=w2'}],
    ['odile','odile',1100,576,{t:principal,if:'step=o1c|step=j3b'}],
    ['brun','brun',969,568,{if:'step>=m1&!night'}],['hidekids','hidekids',1156,645,{if:'free&!q_hide&!night'}],
    ...[[245,565],[503,625],[677,472],[1036,483],[1298,477],[1424,620]].map(([x,y],i)=>['hidekids','hk'+(i+1),x,y,{if:'q_hide&!q_hide2&!night',st:{hid:1},solo:i%3}]),
    ['kage','hk7',1163,638,{if:'q_hide&!q_hide2&!night',st:{hid:1},plan:null,noHurt:1,name:'七つめの「もういいよ」',t:'影に かくれるのが じょうずな けもの。'}],
    ['towerdoor','towerdoor',800,548,{if:'night&step>=o1c',then:[['doorOpen',{open:1}]]}],
    ['signpost','noticeboard',1521,500,{if:'step>w2',name:'掲示板',t:'学院の掲示板。紙が何枚も重なって、はってある。',read:'noticeboard'}]
  ] });
  winter('hall',{open:'step>=o1b',bgm:'school',party:[430,580],keep:['hooks','portrait','soup'],ents:[
    ['pupilC','pupilC',1453,611,{if:'step>=m1'}],['odile','odile',800,564,{t:principal,if:'!step=o1c&!step=j3b&!step=x2'}],['morten','morten',1038,561,{if:'step=o1b'}],
    ['fireplace','hallfire',1230,440,{st:{fire:1}}],['scroll','memo4',1320,640,{if:'step>=m1&!memo4',name:'アクセルの字の紙きれ',memo:4}],['stone','coldseat',1040,610,{name:'石の腰かけ',t:'すきま風の通り道。先生たちが、だれもすわりたがらない。'}]
  ] });
  const lesson='step>=w3&!step>=w4', handwork='step=m1&!stars', recess='step>=m1&stars&!step=x2';
  const pile=['L','Hat','R','R','L','Hat','Hat','R','L'].map((part,i)=>{
    const owner=['pupilA','axel','lotta','axel','lotta','pupilA','lotta','pupilA','axel'][i], k={L:'mittenL',R:'mittenR',Hat:'woolHat'}[part];
    const x={pupilA:831,axel:1066,lotta:553}[owner];
    const dest=part==='Hat'?[x,{pupilA:332,axel:310,lotta:318}[owner]]:owner==='axel'&&part==='R'?[x+31,463]:[x+(part==='L'?-47:47),488];
    return [k,owner+part,354+i*113,623-(i%2)*13,{if:lesson,owner,art:k,st:{wet:i%4===0?0:1},dest,z:670}];
  });
  winter('class',{open:'step>=w3',bgm:'class',party:[393,594],keep:['broom'],ents:[
    ['morten','morten',1320,578,{if:'!step=o1b'}],
    ['axel','axel',1066,553,{if:lesson}], ['pupilA','pupilA',831,553,{if:lesson}], ...pile,
    ['frostpane','classpane',195,340,{if:'step=m1',seed:2,noShadow:1}],
    ['rlamp','readLamp',770,430,{if:handwork}],['featherPen','featherPen',1111,429,{if:handwork}],
    ['book','pale2',940,431,{if:handwork+'&paleAsk',name:'うすれた 灯りの本',t:'リブラが 紙を 貼りなおした本。見出しの一字だけ、うすい。さし絵は、ランプ。',want:'lumi',then:[['pale2',{name:'灯りの本',t:'「ひかり」。見出しの字が、もとどおり 読める。'}]]}],
    ...[658,868,1078].map((x,i)=>['starPaper','star'+(i+1),x,617,{if:handwork,name:['左','中央','右'][i]+'の星',t:'フィンが あずかった 市の星。留め具のスプーンは 名札と同じ印だ。銀紙の下は、火に弱い 厚紙だ。'}]),
    ['pupilA','pupilA',634,565,{if:recess}],['bowl','classbowl',919,610,{if:recess,name:'実演用の水鉢',t:'こちらはただの水。星の型はもうできている。'}],
    ['teacup','teacup',1001,429,{if:recess}],['dragonbone','dragonbone',898,427,{if:recess}],
    ['jarfrog','jarfrog',1112,429,{if:recess}],['globe','globe',781,428,{if:recess}],
    ['bonebox','boxj',1128,623,{if:recess,name:'ヨハンナの箱',inside:'johanna'}],['scroll','memo5',515,639,{if:'memo1&memo2&memo3&memo4&!memo5',name:'フィンへ、と書いた紙',memo:5}],
    ['axel','axel',561,567,{if:'step=x2'}],['pupilA','pupilA',738,579,{if:'step=x2'}],
    ['pupilB','pupilB',1004,587,{if:'step=x2',mood:'blank'}],['pupilB','pupilB',786,595,{if:'step=xx',mood:'blank'}],['odile','odile',1480,611,{t:principal,if:'step=x2&white_pupilB'}]
  ] });
  winter('library', { open: 'step>=w5', bgm: 'library', party: [400, 590], keep: ['dict', 'rl1', 'rl2', 'lpile', 'ladder', 'chainbook'], ents: [
    ['hegel', 'hegel', 700, 500, { if: '!step>=y2' }], ['libra', 'libra', 1080, 560, { plan: null, noHurt: 1, mood: 'calm', tags: 'vita ruf ami', t: '本を なおす 見習い司書。紙の羽を そっと たたんでいる。' }], ['reflection', 'm_book', 300, 320, { if: 'knows:mira&!m_book', name: '窓の中の 本', mirage: 'book' }],
    ['book', 'pale1', 900, 620, { if: 'q_libra&!pale1', name: 'うすれた 水の本', t: '「　」の字だけ、うすれて ほとんど 見えない。となりの行は「みず」。', want: 'ak' }], ['book', 'pale2', 1210, 620, { if: 'q_libra&!pale2&!step=m1', name: 'うすれた 灯りの本', t: '見出しの一字が うすい。さし絵は、ランプ。', want: 'lumi' }], ['book', 'pale3', 1420, 610, { if: 'q_libra&!pale3', name: 'うすれた かくれんぼの本', t: '見出しの一字が ない。どの本にも、おなじ字が 残っていないという。', want: 'nil' }],
    ['bowl', 'bowl', 1032, 635], ['scroll', 'memo3', 560, 640, { if: 'step>=m1&!memo3', name: 'アクセルの字の 紙きれ', memo: 3 }]] });
  winter('greenhouse', { open: 'step>=w5', bgm: 'garden', party: [380, 590], keep: ['mogo', 'sunflower', 'tulip', 'fern', 'cactus', 'sack', 'can', 'bigkabu'], ents: [['pot', 'seedling', 1130, 620, { name: 'やせた 苗', t: 'ひょろりとした 苗。「ふとれ、ふとれ」と、モグ翁の 札。' }]] });
  winter('hill', { open: 'step>=m1', bgm: 'field', party: [350, 590], keep: ['windmill', 'inga', 'hcat', 'scarecrow', 'signpost'], ents: [
    ['pond', 'pond', 640, 600, { seed: 2, st: { ice: 1 }, t: '一面の 氷。空と、風車が うつっている。……風車の 上の、鳥も。' }], ['reflection', 'm_cock', 640, 590, { if: 'knows:mira&!m_cock', name: '池の中の 風見どり', mirage: 'cock' }], ['petter', 'petter', 860, 560], ['snowheap', 'heap2', 470, 640, { if: '!dug2' }],
    ['korobi', 'korobi', 980, 610, { if: 'stands:korobi', grp: 'korobi' }], ['fubuki', 'fubuki', 1330, 520, { if: 'step>=x1&!f_fubuki', grp: 'fubuki' }]] });
  const feast='step=j3|step=y1', regular='!step=j3&!step=y1';
  winter('town',{open:'step>=m1',bgm:'town',party:[450,611],ents:[
    ...[176,360,615,817,1040,1308].map((x,i)=>['pole','pole'+(i+1),x,447,{if:regular,name:'街灯'+'ＡＢＣＤＥＦ'[i],st:{light:i===0?1:0},then:[['step>=j1',{st:{fire:1},t:'オーレがともした街灯。'}]]}]),
    ['uncle','uncle',594,529,{if:regular}],['borg','borg',855,519,{if:regular,k:.78}],['well','well',989,503,{if:regular}],
    ['hanne','hanne',1446,583,{if:regular}],['lamper','lamper',703,594,{if:'!step=e1b&!step=j2&!step=j3&!step=y1'}],
    ['cat','mike',603,624,{if:regular,name:'ミケ'}],['reflection','m_bread',1467,350,{if:'knows:mira&!m_bread&!step=j3&!step=y1',name:'窓の中のかご',mirage:'bread'}],
    ['snowheap','heap3',298,640,{if:'!dug3&!step=j3&!step=y1'}],['snowheap','heap4',1250,648,{if:'!dug4&!step=j3&!step=y1'}],
    ['snowwork','snowwork',868,631,{if:'step>=j3b&!step=y1'}],['feastseat','feastseat',1396,642,{if:feast}],
    ['barrel','barrel',1539,657,{if:regular}],['ladder','olad',753,472,{if:regular,name:'オーレのはしご',t:'街灯の火を見るためのはしご。いちばん上に、だれかいる気配。'}],
    ['snowheap','roofsnow',1421,242,{if:regular,name:'屋根の雪',high:1,look:'roof'}],
    ...[['einar',959,526],['greta',1110,539],['yorn',1250,565],['tilda',785,562]].map(([k,x,y])=>[k,k,x,y,{if:feast}]),
    ['maren','maren',600,544,{if:'step=j3'}],['pupilB','pupilB',1488,527,{if:'step=j3'}],
    ['starPaper','giftStar',960,630,{if:'step=j3',name:'小さな星飾り',k:.8}],
    ['rlamp','readLamp',755,630,{if:'step=j3'}]
  ] });
  winter('village',{open:'step>=y2',bgm:'village',party:[400,580],keep:['cow','vcat','cart'],ents:[['snowman','vsnow',1040,610],['snowheap','heap5',1330,620,{if:'!dug5'}]]});
  winter('forest', { open: 'step>=m1', bgm: 'forest', party: [350, 590], keep: ['bigtree', 'owl', 'mr1', 'mr2', 'log'], ents: [['snowUsagi', 'u1', 760, 560, { if: '!f_usagi3', grp: 'usagi3' }], ['snowUsagi', 'u2', 900, 520, { if: '!f_usagi3', grp: 'usagi3' }], ['snowUsagi', 'u3', 860, 620, { if: '!f_usagi3', grp: 'usagi3' }]] });
  winter('gorge', { open: 'step>=m1', bgm: 'forest', party: [350, 590], keep: ['bridge', 'grock', 'gpillar', 'gbush'], ents: [['icefall', 'icefall', 1230, 452]] });
  winter('ruin1', { open: 'step>=m1', bgm: 'ruin', party: [350, 595], keep: ['tor1', 'tor2', 'tor3', 'tor4', 'oldlamp', 'door', 'rpil'], ents: [['scroll', 'papers', 1130, 620, { name: '紙くず', t: 'リブラが いたところの 紙くず。まだ 少し、あたたかい。' }]] });
  winter('ruin2', { open: 'step>=m1', bgm: 'ruin', party: [400, 590], keep: ['nest'], ents: [], nameless: 1 });
  /* 残した物の、絵の上の接地点 [x, y, 大きさ]。js/objects.js の第一章の補正表は 二章では使われず、かわりに places の points を読む（place(e)）。
   * 秋とおなじ所に見えるように、残す物の分だけを写した。足した物は ents の x・y が そのまま 接地点（大きさも 決めたい物だけ、ここに書く） */
  const POINT = {
    tw6: { seventea: [800,495,1.08] },
    class: { readLamp:[770,430,1.55], classbowl:[937,623,1.3], morten: [1314, 587], broom: [1490, 517, 1.44], dragonbone: [898, 427, .93], globe: [781, 428, 1.02], teacup: [1001, 429, 1.3], jarfrog: [1112, 429, .95] },
    library: { hegel:[1280,572,.87], libra:[1086,464,.45], ladder: [1496, 514, 1.66], dict: [805, 446, 1.54], rl1: [665, 451, 1.23], rl2: [944, 451, 1.23], lpile: [734, 631, 1.12], chainbook: [1150, 596, .92] },
    greenhouse: { seedling:[1028,656], mogo: [687, 557], sunflower: [540, 632], fern: [983, 588], tulip: [826, 632], cactus: [1132, 623], sack: [1493, 518], can: [705, 628], bigkabu: [1295, 583, .8] },
    hall: { hooks: [800, 273], portrait: [441, 270, .82], odile: [800, 564] }, court: { lion: [1270, 546] }, lounge: { musicbox: [1440, 612], lcan: [157, 593] },
    ruin1: { tor1: [273, 319], tor2: [628, 318], tor3: [972, 318], tor4: [1327, 319], door: [800, 451], oldlamp: [564, 621] }, ruin2: { nest: [1289, 573] }, village: { cow: [1230, 621], vcat: [1456, 621] },
    town: { readLamp:[762,636,1.25], uncle: [585, 487, .9], borg: [827, 527, .78], pole1: [190, 441], pole2: [392, 452], pole3: [655, 450], pole4: [905, 440], pole6: [1321, 457], well: [972, 513], hanne: [1454, 583], lamper: [704, 599, .91] },
    forest: { mr2: [580, 467], owl: [1017, 360], bigtree: [1045, 489, .9] }, gorge: { gpillar: [439, 452, 1.3], gbush: [54, 494] }, hill: { fubuki: [567, 514], petter: [764, 462], signpost: [877, 405], inga: [1050, 544], scarecrow: [1431, 535] }, home: { taggedpot: [1120, 444, .86] }
  };
  Object.keys(POINT).forEach(id => { P[id].points = POINT[id]; });
  /* 背景の絵（Phase 5.3-A-2 の grounds）の どの姿を出すか。C.view(w, 場所) → WinterGrounds の姿の名 */
  const V = {
    tw4: w=>w.F('village_lit')?'lit':'dark',
    tw5: w=>w.step==='j2'?'storm':C.done(w,'j2')?'road':'idle',
    tw7: w=>w.step==='j7b'&&w.F('dawn')?'dawn':C.night(w)?(C.done(w,'j6')?'mirror':'night'):w.F('dawn')?'morning':'night',
    home: w=>w.step==='y2'?'evening':'morning',
    lake: ()=>'morning',
    west: w=>w.step==='j2'?'storm':C.night(w)?'night':'day',
    court: w=>C.night(w)?'night':'day',
    town: w=>C.when(w,'step>=j2&!step>=y1')?'festival':C.done(w,'j3')?'after':'day'
  };
  C.view = (w,id) => V[id]?V[id](w):P[id].tower?'idle':'day';
  // 昨日までに発見した地点を閉じない。先の階は発見時から理由を表示する。
  C.openNow = (w,id) => !!P[id] && C.when(w,P[id].open);
  C.reason = (w,id) => {
    if(id==='tw3'&&w.F('towermap')&&!w.F('stars'))return '鍵を仕上げてから。教室で星の支度をしよう';
    if(id==='tw5'&&w.F('notice5')&&!C.openNow(w,id))return 'お客の間は 冬至に開く';
    if(id==='tw5'&&['j3b','j4'].includes(w.step))return '中庭で三人そろって出発';
    if(id==='tw6'&&w.step==='j5')return '五層の壁に もう一つの影';
    return '';
  };
  C.entsOf = (w, id) => P[id].ents.filter(e => C.when(w, (e[4] || {}).if)).map(([kind, eid, x, y, o]) => {
    const add = ((o || {}).then || []).filter(([q]) => C.when(w, q)).map(q => q[1]), all = Object.assign({}, o, ...add), base = C.things[kind] || {}, st = Object.assign({}, base.st, (o || {}).st, ...add.map(q => q.st));
    delete all.then; if (all.mirage !== undefined ? all.mirage || all.mira : base.mirage || all.mira) st.mira = 1; if (Object.keys(st).length) all.st = st; return { kind, id: eid, x, y, o: all }; // うつりものは、はじめから st.mira を もつ
  });
  // 秋から残すのは配置。白ぬけは解決済みで、本人が返した字の記録とは分ける。
  // 生成時の基準だけを変え、冬にかけた魔法の差分は通常どおり上から読む。
  C.kept = (place, old) => {
    if (!place.keep?.length || !old?.ents) return [];
    return old.ents().filter(e => e && place.keep.includes(e.id)).map(({lost, lostText, ...d}) => {
      // 風車・柱・ランプは元のタグに戻る。ノンは性質を持たない。
      if (lost?.includes('gran')) { d.baseSize = d.size; d.size += 1; }
      if (lost?.includes('vita')) d.tags = 'vita';
      if (d.id === 'lion') d.tags = 'tera';
      if (d.id === 'owl') Object.assign(d, {tags:'vita som', mood:'calm', t:'木のうろで、羽に くちばしを うずめている。'});
      if (d.id === 'mr1' || d.id === 'mr2') Object.assign(d, {tags:'sil', t:'木の根もとの ヒカリダケ。さわっても 熱くない。'});
      if (d.id === 'windmill') d.noVane = true; // 冬の風見どりは池の中だけ
      return d;
    });
  };
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
