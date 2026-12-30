/* 実習ごとに舞台と時計を保持。札を閉じたり、よその部屋にいる間は進めない。 */
(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const {WORDS:W,lang,pen,inlay:{icon,mark},ui}=HV;
  const S=Spells, L=Lessons, book=$('dialog'), ctx=$('canvas').getContext('2d');
  const rooms={}, entries=[], finds=new Set();
  let g, full=false, mira=false, sp, focus, lastFrame=performance.now(), painted=0;
  let view={who:[],to:[],pulse:[],age:Infinity,calm:HV.opts.calm};
  let effectAt=-Infinity;
  const ent=id=>L.get(g,id), targets=sel=>S.targets(g.world,sel);
  const ids=sel=>targets(sel).map(e=>e.id);
  const knows=w=>L.known(full,mira).includes(w);
  const active=w=>lang.read(sp.fx).list.some(tok=>tok.w===w&&!tok.neg);
  const needTo=()=>active('mira')||active('vel');
  const field=()=>focus==='to'?'to':'who';
  const choosing=()=>focus!=='fx'&&!!sp[focus]?.sel;
  const words=()=>choosing()?sp[focus].sel:sp.fx;
  const count=()=>sp.fx.length+(sp.who?.sel?.length||0)+(sp.to?.sel?.length||0);
  const keyOf=tag=>L.keys(g).find(key=>L.dest(g,key)===tag);
  const nameOf=sel=>sel?.tag ? L.names[keyOf(sel.tag)][0] : sel?.sel ? lang.phrase(sel.sel) :
    sel?.id ? L.title(g,ent(sel.id)) : '';
  const cards=sel=>sel?.sel ? lang.kana(sel.sel)||'すべて' : (sel?.tag?'名札・':'')+nameOf(sel);
  const farTag=()=>[sp.who,sp.to].find(sel=>sel?.tag&&!ent(sel.tag));
  function problem() {
    if (!farTag()) return S.problem(g.world,sp);
    if (!sp.who) return 'どれに魔法をかける？';
    if (!sp.fx.length) return '「どうする」に言葉を置こう。';
    if ([sp.fx,sp.who.sel,sp.to?.sel].some(a=>lang.read(a).dangling)) return 'ノンに続く言葉を置こう。';
    if (needTo() && !sp.to) return '行き先を選ぼう。';
    return '';
  }
  const shownWords=e=>S.words(e).map(w=>w==='mira'&&!mira?'？':W[w].kana+(knows(w)?'':'＊')).join('・')||'字なし';
  const btn=(key,txt,cls='')=>`<button data-act="${key}" class="${cls}">${txt}</button>`;
  const line=(w,text)=>`<span class="mark">${mark(w)} ${text}</span>`;
  const fresh=()=>{sp={who:null,fx:[],to:null,letter:null};focus='fx';};
  const setMsg=text=>{g.msg=text;$('#message').textContent=text;};
  function open(title,body) {
    $('#paper').innerHTML=`<h2 id="heading">${title}</h2>${body}`;
    if (!book.open) book.showModal();
    book.scrollTop=0;
  }
  function close() {
    book.close();
    lastFrame=performance.now();
  }
  function enter(room,reset=false) {
    if (reset) delete rooms[room];
    g=rooms[room]??=L.create(room,rooms.w4?.pages);
    if (room==='q2' && rooms.w4?.pages.length>=7) {
      g.pages=[...rooms.w4.pages];
      if (g.previous?.who.tag&&!keyOf(g.previous.who.tag)) g.previous=null;
    }
    fresh();
    view.pulse=[];effectAt=-Infinity;
    lastFrame=performance.now();
    refresh();
  }
  // 連打やノンのたびに札の位置が動かないよう、4通りの訳のうち最長を先に測る。
  const ruler=document.createElement('canvas').getContext('2d');
  function arrange() {
    const tiles=$('#tiles'), small=tiles.querySelector('small');
    const style=getComputedStyle(small);
    ruler.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
    const known=L.known(full,mira);
    const minTile=12+Math.ceil(Math.max(...known.flatMap(w=>
      ['as','nas','cmd','ncmd'].map(key=>ruler.measureText(W[w][key]||W[w].as).width))));
    const layout=ui.tileLayout(known.length,{width:tiles.clientWidth,
      gap:parseFloat(getComputedStyle(tiles).columnGap),minTile});
    tiles.classList.toggle('two',layout.rows>1);
    tiles.style.setProperty('--columns',layout.columns);
  }
  function deck() {
    const tiles=$('#tiles'), known=L.known(full,mira);
    const neg=lang.read([...words(),'ruf']).list.at(-1).neg;
    const label=(neg?'n':'')+(choosing()?'as':'cmd');
    const order=known.join();
    if (order!==tiles.dataset.order) {
      tiles.dataset.order=order;
      tiles.innerHTML=known.map(w=>`<button data-w="${w}">${mark(w)}<b>${W[w].kana}</b><small></small></button>`).join('');
      arrange();
    }
    for (const b of tiles.children) {
      const w=b.dataset.w;
      b.classList.toggle('used',words().includes(w));
      b.querySelector('small').textContent=W[w][label]||W[w][choosing()?'as':'cmd'];
    }
  }
  function translation() {
    const a=nameOf(sp.who), b=nameOf(sp.to);
    if (!a && !sp.fx.length) return '相手をさわって、言葉を並べよう。';
    if (active('mira')) return `${a||'…'}の「${sp.letter?W[sp.letter].noun:'？'}」を ${b||'…'}へ写す`;
    return (a||'…')+'を、'+(lang.deed(sp.fx,b)||'…');
  }
  function slot(id,label,content,empty,condition) {
    const b=$('#'+id);
    const n=id==='to'?view.to.length:view.who.length;
    b.innerHTML=`<b>${label}${condition?'　'+n+'件':''}</b><span>${content||empty}</span>`;
    b.className=(focus===id?'current ':'')+(content?'':'empty');
  }
  function sentence() {
    const copy=active('mira'), need=needTo();
    if (!copy) sp.letter=null;
    else if (!sp.letter && targets(sp.who).length===1) {
      const available=S.copyable(targets(sp.who)[0]);
      if (available.length===1) sp.letter=available[0];
    }
    if (!need) {
      sp.to=null;
      if (focus==='to') focus='fx';
    }
    view.who=ids(sp.who);
    view.to=ids(sp.to).filter(id=>!copy||!view.who.includes(id));
    // 名札を置いただけでは、箱の位置は分からない。返事を待つ。
    if (g.room==='w3'&&!g.done) {
      if (sp.who?.tag) {
        view.who=[];
        if (sp.to?.sel) view.to=ids(sp.to);
      }
      if (sp.to?.tag) view.to=[];
    }
    slot('who',copy?'どれを・写すもと':'どれを',cards(sp.who),'相手を選ぶ',sp.who?.sel);
    slot('fx','どうする',lang.kana(sp.fx),'魔法札を選ぶ');
    $('#letter').hidden=!copy;
    if (copy) slot('letter','写す字',W[sp.letter]?.kana,'字を選ぶ');
    $('#to').disabled=!need;
    slot('to','どこへ',cards(sp.to),need?'行き先を選ぶ':mira?'ヴェル・ミラ':'ヴェル',sp.to?.sel);
    $('#cast').classList.toggle('ready',!problem());
    $('#condition').textContent=focus==='to'?'行き先を条件で':'条件で選ぶ';
    $('#condition').classList.toggle('on',choosing());
    $('#names').innerHTML=icon('book')+(g.room==='w3'?'授業の札':'名札帳 '+g.pages.length);
    $('#again').disabled=!g.previous;
    $('#log').innerHTML=icon('scroll')+'実験帳'+(finds.size?' '+finds.size:'');
    $('#translation').textContent=translation();
    $('#mode').innerHTML=(full?'全15語':'必須10語')+(mira?' ＋ ミラ':'')+icon('down');
  }
  function stage() {
    const layout=Theatre.layout(g);
    $('#actors').innerHTML=Object.entries(layout).map(([id,b])=>{
      const e=ent(id);
      const style=`left:${b.x/16}%;top:${b.y/6}%;width:${b.w/16}%;height:${b.h/6}%`;
      const cls=[view.who.includes(id)?'who':'',view.to.includes(id)?'to':'',
        Object.keys(e.copies).length?'copied':'',id===g.spot&&g.heard&&!g.found?'calling':''].join(' ');
      return `<button data-id="${id}" class="${cls}" style="${style}" aria-label="${L.title(g,e)}"><span>${e.s.hid?'影':L.title(g,e)}</span></button>`;
    }).join('');
  }
  function goal() {
    if (g.room==='w3') {
      if (!g.chorus) return ['実践','五つの箱をいっぺんに鳴らそう','先生の「石」の条件','stone'];
      if (!g.shown) return ['お手本','先生なら、一つだけを呼べる？','先生のお手本','demo'];
      if (!g.loan) return ['実践','今度はフィンの番。授業の札を借りよう','札を借りる','borrow'];
      if (!g.done) return ['実践','箱が入れかわった。ヨハンナだけを呼ぼう','授業の札を見る','names'];
      return ['達成','一つだけが返事をした。続けて自由に試せるよ','札を返して次へ','w4'];
    }
    if (g.room==='w4') {
      if (!g.pages.length) return ['実践','リヴに話しかけて、最初の名札をもらおう','リヴに話す','liv'];
      if (!g.heard) return ['応用','どこかにいるオーケを声で探そう','名札帳を開く','names'];
      if (!g.found) return ['応用','返事のしたかごをのぞいてみよう'];
      if (g.pages.length<3) return ['実践','あと'+(3-g.pages.length)+'人に名札を書いてもらおう','みんなに会う','sign'];
      if (!g.delivered) return ['応用','落としもののくつ下を持ち主に届けよう','くつ下を調べる','sock'];
      return ['達成','持ち主に届いた！　ほかの名前も呼んでみよう','村へ進む','q2'];
    }
    if (!mira) return [g.done?'達成':'発見',g.done?'窓がそろった！　水盤の字も読んでみよう':'九軒の窓を一緒に灯そう。水盤に見覚えのある字が…','水盤を見る','basin'];
    if (g.done) return ['達成','自由実験　ほかの部屋でもミラを使えるよ','実験の種','ideas'];
    if (!L.lit(g) && g.world.some(e=>e.kind==='house'&&e.s.burnt))
      return ['実践','熱が屋根に残った。窓にほしいのはどっちの字？','水盤のお手本','model'];
    return L.lit(g)?['応用','写しが薄れる前に、九軒を同時に灯そう','実験の種','ideas']:
      ['実践','ろうそくの字を小さな家に写してみよう','水盤のお手本','model'];
  }
  function refresh() {
    if (g.room==='w4') g.done=!!(g.found&&g.delivered&&g.pages.length>=3);
    const [step,goalText,action,key]=goal();
    $('#step').textContent=step;$('#goal').textContent=goalText;
    $('#action').hidden=!action;$('#action').textContent=action||'';$('#action').dataset.act=key||'';
    $('#progress').textContent=g.room==='q2'?L.lit(g)+' / 9 軒':'';
    for (const b of all('[data-room]')) {
      const r=b.dataset.room, done=rooms[r]?.done;
      b.toggleAttribute('aria-current',r===g.room);
      b.classList.toggle('done',!!done);
      b.querySelector('i').textContent=done?'✓':Object.keys(L.rooms).indexOf(r)+1;
    }
    setMsg(g.msg);
    sentence();deck();stage();clock();
  }
  function clock() {
    const until=Math.min(...g.world.flatMap(e=>Object.values(e.copies).map(c=>c.until)));
    const timer=$('#timer');
    timer.hidden=!isFinite(until);
    if (!timer.hidden) {
      const left=Math.max(0,Math.ceil(until-g.now));
      const label='写し '+left+'秒';
      if (timer.textContent!==label) timer.textContent=label;
      timer.classList.toggle('urgent',left<=5);
    }
  }
  function frame(now) {
    const dt=Math.max(0,(now-lastFrame)/1000);
    lastFrame=now;
    if (!book.open && !document.hidden) {
      g.now+=dt;
      if (now-painted>=30) {
        painted=now;
        if (S.tick(g.world,g.now)) {
          finds.add('字のうすれ');
          g.msg='写した字がすうっと薄れた。もとの字は残っている。';
          refresh();
        } else clock();
        view.age=g.now-effectAt;
        Theatre.draw(ctx,g,view,g.now);
      }
    }
    requestAnimationFrame(frame);
  }

  function help() {
    open('魔法実習室の遊び方',`<p>上の三つの見出しで、好きな実習に行けます。部屋を移ると、前の部屋の時間は止まります。ページを閉じると記録は残りません。</p>
      <h3>相手に言葉をかける</h3>
      <p>絵や名前を押すと「どれを」に入ります。「どうする」に札を並べて「となえる」。ノンは次の一語を裏返します。条件と命令を合わせて一度に八語までです。</p>
      <h3>まとめて選ぶ・名前で呼ぶ</h3>
      <p>「条件で選ぶ」で性質を並べたら「どうする」を押します。空の条件は見えているもの全部。名札は本人に書いてもらいます。「どれを」か「どこへ」を押して名札帳を開いてみましょう。</p>
      <h3>選び直す</h3>
      <p>「どれを」「どうする」「どこへ」を押して入力先を変えられます。前の文を呼び出したら行き先をもう一度選んでください。「やり直す」で今の実習だけを最初から試せます。</p>
      <p class="fine">第一章の必須10語と全15語は右上で切り替え。＊はまだ覚えていない字です。Enter で詠唱、Backspace で一字消去、Esc で紙を閉じるか文を消します。</p>
      ${btn('close','実習にもどる','primary')}`);
  }
  function hint(level=0) {
    const [,text,,act]=goal();
    const tips={
      stone:['五本の骨に共通する字を調べよう。先生が黒板に描いたのも、同じ字だ。','先生から「石」の条件だけ借りられるよ。「どうする」に好きな語を置いてみよう。'],
      demo:['一度に五つ。もし、その中の一つだけに用があったら？','「先生のお手本」を押して、音のした箱に注目しよう。'],
      borrow:['人の名前は勝手に書けない。授業でだけ使える札があるよ。','先生から札を借りたら、授業の札を開こう。'],
      names:g.room==='w3'?['どの箱も同じ顔。紙に書いた本人の名前なら、どこにいても届くよ。','授業の札でヨハンナを選んで、ルフを置いてみよう。']:
        ['かごの中にいる人には、性質の条件が届かない。','「どれを」にオーケの名札を置き、ルフをとなえてみよう。どのかごが揺れるかな。'],
      liv:['リヴは誰かの書きかけの紙を持っているみたい。','左のリヴを押して名札を受け取ろう。'],
      sign:['名前は本人の字で書いてもらおう。','「みんなに会う」で、好きな人に頼んでみよう。'],
      sock:['くつ下の字と、名札帳の一枚目を見くらべてみて。','くつ下を選び、ヴェルを置こう。「どこへ」に持ち主の名札を入れてとなえよう。'],
      basin:['火はついても、油がなければ長くはもたない。火のほかに、ろうそくが持っているのは？','水盤の中に、もう一本のろうそくがあるように見えるね。霜や氷にも、そういうことが起きる。'],
      model:['火の字を写すと、熱までついてくる。窓にほしいのはどっち？','ろうそくを押してミラ。光を選んで、家を押そう。写したあとも「どこへ」を変えて続けられるよ。'],
      ideas:['書き写す先にも、性質を並べられる。家に共通して「ない」ものを探そう。','ろうそくから光を選んだら「行き先を条件で」。ノン・イグなら、燃えていないもの全部へ。火が残ったらまず水で消そう。']
    };
    const steps=tips[act]||(!g.done?['返事の出たところが、青く光っているよ。','光っているかごを直接押そう。']:['覚えた魔法を別の相手にも試してみよう。']);
    open('手がかり',`<h3>${text}</h3>${steps.slice(0,level+1).map(t=>'<p>'+t+'</p>').join('')}${level+1<steps.length?btn('nextHint','もう少し聞く','primary'):btn('close','試してみる','primary')}`);
  }
  function names() {
    const at=field(), keys=L.keys(g);
    const rows=keys.map(key=>{
      const [name,clue,w]=L.names[key];
      const far=!ent(L.dest(g,key));
      return `<button class="tag" data-tag="${key}">${mark(w)}<span><b>${name}${far?'　· 遠く':''}</b><small>${clue}</small></span></button>`;
    }).join('');
    if (g.room==='w3') {
      open('授業の札',`<p>${g.loan?'先生から借りている。「'+(at==='who'?'どれを':'どこへ')+'」に置こう。':'先生が一枚、手に持っている。五つの箱を一緒に鳴らしたら、お手本を見せてもらおう。'}</p><div class="grid">${rows}${btn('bread','パンを呼ぶ？')}</div><p class="answer"></p>`);
    } else {
      open('ニルスの名札帳',`<p>${keys.length?'「'+(at==='who'?'どれを':'どこへ')+'」に置く名札を選ぼう。遠くの人は声だけが届くよ。':'まだ真っ白だ。リヴに声をかけてみよう。'}</p><div class="grid">${rows}</div>
        ${g.room==='w4'&&keys.length&&L.classmates.some(k=>!keys.includes(k))?btn('sign','みんなに会う','primary'):''}`);
    }
  }
  function sign() {
    const list=L.classmates.filter(id=>!g.pages.includes(id));
    open('名札を書いてもらう',`<p>学院で会った人に、本人の字で一枚ずつ。</p><div class="grid">${list.map(id=>btn('sign-'+id,L.names[id][0]+' に頼む')).join('')}</div>`);
  }
  function basin() {
    if (!ent('basin').s.wet) {
      fresh();select({id:'basin'});
      setMsg('水盤はからっぽだ。水を戻せば、また何かが映りそう。');
      return;
    }
    open('三つめの字',`<p>フィン「窓の霜に、ぼくの顔。凍った噴水に、逆さまの塔。今度は、水の中にもう一本のろうそく……」</p>
      <div class="grid">${['窓の霜','凍った噴水','水盤'].map(n=>line('mira',n)).join('')}</div>
      <h3>三つに共通する、この字の意味は？</h3><div class="grid">
      ${[['ig','燃えている'],['ak','凍っている'],['mira','うつっている'],['som','眠っている']].map(([id,t])=>`<button data-answer="${id}">${t}</button>`).join('')}</div>
      <p class="answer" aria-live="polite"></p>`);
  }
  function chooseLetter() {
    const src=targets(sp.who);
    if (src.length!==1) {
      setMsg('写すもとを一つ選んでね。');focus='who';return;
    }
    const e=src[0], opts=S.copyable(e);
    if (!opts.length) { setMsg('写せる字がないよ。名前といのちは写せない。');focus='who';return; }
    open('どの字を写す？',`<p>${sp.who.tag?nameOf(sp.who):L.title(g,e)}の札から、一つ選ぼう。もとの字は残るよ。</p>
      <div class="grid">${opts.map(w=>`<button data-letter="${w}">${mark(w)}<span><b>${W[w].kana}　${W[w].noun}</b><small>${knows(w)?'覚えた字':'まだ知らない字を借りる'}</small></span></button>`).join('')}</div>
      <p class="fine">写しは${S.duration}秒。名前やいのち、写しのしるしは写せない。</p>`);
  }
  function afterSource() {
    sp.letter=null;
    if (!active('mira')) {focus=active('vel')?'to':'fx';return;}
    const src=targets(sp.who);
    if (src.length!==1) {focus='who';setMsg('写すもとを一つ選んでね。');return;}
    const opts=S.copyable(src[0]);
    if (opts.length!==1) {chooseLetter();return;}
    selectLetter(opts[0]);
  }
  function selectLetter(w) {
    sp.letter=w;focus='to';
    setMsg(W[w].kana+'（'+W[w].noun+'）'+(knows(w)?'を写そう。':'を借りた！　')+'行き先をさわるか、条件で選ぼう。');
  }
  function showLog() {
    const found=[...finds];
    open('実験帳',`<p>発見したこと　${found.length}種類</p><p>${found.join('　·　')||'いろいろな相手に言葉をかけてみよう。'}</p>
      <h3>最近の実験</h3>${entries.map(r=>`<details><summary>${r.place}　${r.spell}</summary><p>${r.msg}</p>${r.lines.map(s=>'<p class="fine">'+s+'</p>').join('')}</details>`).join('')||'<p>まだ何も書いていない。</p>'}
      <p class="fine">最近の20件を、このページを開いている間だけ残す。</p>`);
  }
  function showTimes() {
    open('写した字が消えるまで',`<p>いちばん早く消える字の時間を卓に表示。紙を開いている間は、薄くならないよ。</p>${g.world.flatMap(e=>Object.entries(e.copies).map(([w,c])=>`<p class="entry">${e.name}　${W[w].kana}　残り${Math.ceil(c.until-g.now)}秒</p>`)).join('')}`);
  }
  function details() {
    const info=[...new Set([...view.who,...view.to])].map(ent).filter(e=>!e.away);
    open('組み立てた文',`<p>${translation()}</p><p>${problem()||(farTag()?'遠くからの返事だけが届くよ。':'このまま唱えられるよ。')}　${count()} / 8語</p>
      ${info.map(e=>`<p class="entry">${L.title(g,e)}　${shownWords(e)}${e.s.burnt?'　こげあと':''}${e.s.ice?'　氷':''}</p>`).join('')}<p class="fine">＊はまだ覚えていない字</p>`);
  }
  function ideas() {
    open('実験の種',`<p>・小石の硬さをフィンが借りたら、雷はどうなる？</p><p>・写したものを元にして、もう一度写せるかな。</p><p>・「ミラなもの」だけに、ノン・ミラを唱えたら？</p><p>・写した光と水を合わせて、虹を作れるかな。</p><p>・眠る同級生の夢を、ほかの誰かにも分けてみよう。</p>${btn('close','試してみる','primary')}`);
  }

  function select(sel) {
    if (focus==='to') {
      sp.to=sel;
      setMsg('行き先は「'+nameOf(sel)+'」。ほかの相手をさわれば選び直せるよ。');
    } else {
      sp.who=sel;
      const e=targets(sel)[0];
      setMsg(sel.tag?'「'+nameOf(sel)+'」の名札を置いた。好きな言葉で呼んでみよう。':
        e.name+'　'+shownWords(e)+(e.kind==='bone'?'　箱の中から、硬いものがこすれる音。':
        e.kind==='sock'?'　ふちに書きかけの「オ」。':e.kind==='house'&&e.s.burnt?'　屋根がこげている。':''));
      afterSource();
    }
  }
  function clickActor(id) {
    if (id==='liv' && !g.pages.length) {action('liv');return;}
    if (id==='basin' && !mira) {basin();return;}
    if (g.room==='w4' && !g.found && g.heard && id.startsWith('basket') && focus!=='to') {
      if (L.inspectBasket(g,id)) {
        finds.add('かごの奥の声');
        fresh();
        pulse(['oke'],null,'som');
      } else setMsg('ここには洗濯物だけ。今もかすかに光っているのは、どのかご？');
      return;
    }
    select({id});
  }
  function tile(w) {
    if (count()>=8) {setMsg('ひと息で八語まで。長くなったら、二回に分けよう。');return;}
    if (choosing()) {
      words().push(w);
      if (focus==='who') sp.letter=null;
      setMsg(focus==='who'?'条件を足すか、「どうする」を押して命令を置こう。':'この条件に合う行き先すべてに届くよ。');
    } else {
      focus='fx';
      sp.fx.push(w);
      if (active('mira') && w==='mira' && lang.read(sp.fx).list.length===1) afterSource();
      else if (active('vel') && w==='vel') {
        focus='to';
        setMsg('どこへ飛ばす？　行き先をさわるか、名札帳から選ぼう。');
      }
    }
  }
  function back() {
    if (choosing() && words().length) words().pop();
    else if (focus==='to' && sp.to) sp.to=null;
    else if (focus==='who' && sp.who) {sp.who=null;sp.letter=null;}
    else if (sp.fx.length) {sp.fx.pop();focus='fx';}
    else sp.who=null;
  }
  function pulse(list,from,word) {
    effectAt=g.now;
    Object.assign(view,{pulse:list,from,word});
  }
  function cast() {
    const error=problem();
    if (error) {
      setMsg(error);
      if (active('mira')&&!sp.letter&&targets(sp.who).length===1) chooseLetter();
      return;
    }
    const far=farTag();
    if (far) {
      finds.add('とおい返事');
      setMsg(nameOf(far)+'「……声が、とおいよ」　ここからは返事だけ。魔法は届かなかった。');
      fresh();
      return;
    }
    const from=targets(sp.who)[0], spell=translation(), to=targets(sp.to)[0];
    const firstCopy=sp.letter && from.copies[sp.letter];
    const result=S.cast(g.world,sp,g.now);
    if (!result.ok) {setMsg(result.text);return;}
    const oldDone=g.done, wasHeard=g.heard;
    const hit=L.observe(g,sp,result,to);
    const copying=active('mira'), flying=result.flew.length;
    if (g.room==='w3' && !oldDone && g.done) finds.add('一つだけの返事');
    if (g.delivered) finds.add('持ち主のほうへ');
    if (sp.who.tag) finds.add('名前を呼ぶ');
    if (g.room==='q2' && g.done) finds.add('九軒の灯り');
    if (sp.letter && result.events.some(ev=>['copy','char','renew','boil'].includes(ev.ev))) {
      finds.add('写しの'+W[sp.letter].noun);
      if (!knows(sp.letter)) finds.add('知らない字を借りる');
      if (firstCopy) finds.add('写しの写し');
    }
    for (const {ev} of result.events) {
      if (ev==='clear') finds.add('写しを消す');
      const rec=HV.laws.REC.find(([k])=>k===ev);
      if (rec) finds.add(rec[1]);
    }
    const word=sp.letter||lang.read(sp.fx).list.at(-1).w;
    pulse(hit,copying||flying?from.id:null,word);
    entries.unshift({place:L.rooms[g.room],spell,msg:g.msg,lines:result.events.map(r=>ent(r.id).name+'　'+r.text)});
    if (entries.length>20) entries.pop();
    g.previous=structuredClone({...sp,to:null});
    if (copying && (wasHeard || !g.heard)) {
      sp.to=null;focus='to';
      if (g.room==='q2' && !g.done) g.msg+='　続けて写せるよ。別の実験は「文を消す」から。';
    } else {
      fresh();
    }
  }
  function action(k) {
    switch (k) {
      case 'w4':case 'q2': enter(k);break;
      case 'stone':
        fresh();sp.who={sel:['tera']};
        setMsg('先生の条件「石のもの」。五つとも当てはまるよ。次は好きな魔法札を置こう。');break;
      case 'demo':
        fresh();L.demo(g);pulse([g.johanna],'morten','som');break;
      case 'borrow':
        fresh();L.borrow(g);view.pulse=[];break;
      case 'bread':
        $('.answer').textContent='……返事がない。「パン」はものの種類。このパンが自分で書いた名前は、ないんだ。';
        finds.add('名前のないパン');break;
      case 'liv':
        open('リヴの預かりもの',`<p>「見て、これ！　オーケが書いてるうちに寝ちゃったの。起きたら渡すつもりだったのに、どこ行ったんだろ？」</p>
          <p>「ケ」の線が、紙のはしまで伸びている。</p>${btn('receive','一枚目を受け取る','primary')}`);break;
      case 'receive':
        close();fresh();g.pages=['oke'];setMsg('名札帳の一枚目に、オーケ。見えないところにいても、名前なら届くかな。');break;
      case 'sock':
        fresh();select({id:'sock'});break;
      case 'model':
        if (!ent('basin').s.wet) return basin();
        open('水盤のお手本',`<p>水盤の底で、火がもう一つゆれている。手を入れても、熱くない。</p><p>ろうそくの火は、もとのところにも残っている。何が水に写ったんだろう？</p>${btn('close','実験してみる','primary')}`);break;
      case 'basin':basin();break;
      case 'sign':sign();break;
      case 'names':names();break;
      case 'ideas':ideas();break;
      case 'nextHint':hint(1);break;
      case 'restore': {
        const orig=L.create(g.room);
        g.world=orig.world;
        if (g.found) ent('oke').away=false;
        g.previous=null;
        fresh();view.pulse=[];close();
        setMsg('実習の進み具合を残して、みんなにかかった魔法を元に戻した。');
        break;
      }
      case 'reset':
        if (g.room==='q2') {
          mira=false;
          for (const r of Object.values(rooms)) {
            if (r.previous && [r.previous.fx,r.previous.who?.sel||[]].flat().includes('mira')) r.previous=null;
          }
        }
        close();enter(g.room,true);break;
      case 'close':close();break;
      default:
        if (k.startsWith('sign-')) {L.sign(g,k.slice(5));close();}
    }
  }
  function input(b) {
    const d=b.dataset;
    if (d.room) {enter(d.room);return;}
    if (d.id) return clickActor(d.id);
    if (d.w) return tile(d.w);
    if (d.act) return action(d.act);
    if (d.answer) {
      if (d.answer!=='mira') {
        $('.answer').textContent={ig:'霜の中に火はないよ。',ak:'水盤の水は、まだ揺れているよ。',som:'塔は、起きても眠ってもいないよ。'}[d.answer]+'　向こう側に何が見えた？';
        return;
      }
      close();mira=true;fresh();
      setMsg('ミラを読みといた！　もとの字を一つ、別のものに写せる。まずはろうそくをさわってみよう。');
      finds.add('水面のミラ');pulse(['basin'],'candle','mira');return;
    }
    if (d.letter) {close();selectLetter(d.letter);return;}
    if (d.tag) {
      close();
      const id=L.dest(g,d.tag);
      select({tag:id});return;
    }
    switch (b.id) {
      case 'guide':help();break;
      case 'hint':hint();break;
      case 'mode':
        full=!full;fresh();
        for (const r of Object.values(rooms)) r.previous=null;
        setMsg((full?'第一章の全15語。':'第一章の必須10語。')+(mira?'ミラも使えるよ。':'')+'舞台の変化はそのまま。');break;
      case 'retry':
        open('どこまで戻す？',`<p>かけた魔法だけを元に戻せば、今の課題や名札、覚えた言葉を残して実験できます。</p>
          ${btn('restore','魔法だけ元に戻す','primary')}
          <p>「${L.rooms[g.room]}」の課題を最初からやり直すこともできます。${g.room==='q2'?'ミラも解読からやり直します。':''}実験帳とほかの部屋はそのままです。</p>
          ${btn('reset','課題をやり直す','primary')}`);break;
      case 'who':focus='who';setMsg('舞台をさわるか、条件や名札で選ぼう。');break;
      case 'to':focus='to';setMsg('行き先をさわるか、条件や名札で選ぼう。');break;
      case 'fx':
        if (focus==='who'&&active('mira')&&!sp.letter) afterSource();
        else focus='fx';break;
      case 'letter':chooseLetter();break;
      case 'names':names();break;
      case 'condition':
        focus=field();sp[focus]={sel:[]};
        if (focus==='who') sp.letter=null;
        setMsg('今は見えているもの全部。性質を並べてしぼろう。'+(focus==='who'?'次は「どうする」を押してね。':''));break;
      case 'clear':fresh();setMsg('文を消した。相手や条件を選んで、また試そう。');break;
      case 'again':
        sp=structuredClone(g.previous);focus=needTo()?'to':'fx';
        setMsg(needTo()?'行き先をもう一度選ぼう。':'前の文を置いた。相手や言葉を変えてもいいよ。');break;
      case 'back':back();break;
      case 'cast':cast();break;
      case 'log':case 'message': showLog();break;
      case 'timer':showTimes();break;
      case 'translation':details();break;
      case 'close':close();break;
    }
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if (b && !b.disabled) {input(b);refresh();}
  });
  document.addEventListener('keydown',event=>{
    if (book.open||event.altKey||event.ctrlKey||event.metaKey) return;
    const id={Enter:'cast',Backspace:'back',Escape:'clear'}[event.key];
    if (!id) return;
    event.preventDefault();
    if (!event.repeat) $('#'+id).click();
  });
  document.addEventListener('visibilitychange',()=>{lastFrame=performance.now();});
  book.addEventListener('close',()=>{lastFrame=performance.now();});
  all('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
  $('#back').innerHTML=ui.ICON.del+'1字消す';
  enter('w3');
  new ResizeObserver(arrange).observe($('#tiles'));
  new ResizeObserver(([entry])=>{
    const {width,height}=entry.contentRect;
    view.aspect=width?HV.clamp(1600*height/(600*width),.72,1.03):1;
  }).observe($('#board'));
  document.fonts.ready.then(arrange);
  requestAnimationFrame(frame);
})();
