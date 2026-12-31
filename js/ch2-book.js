/* 章ごとに決めることと、合本で見る印を区別する。 */
((H,C,B)=>{
  'use strict';
  if(!B?.ready)return;
  B.guide=o=>{
    const step=H.story.cur();
    for(const [id,side] of Object.entries(C.sides)){
      const hints=H.F('q_'+id)&&!H.F('q_'+id+'2')?C.hintsOf(B.world(),id):[];
      if(!hints.length)continue;
      const box=H.el('details','side-tips');
      box.append(H.el('summary','',side.name+' の 手がかり'));
      const more=H.el('button','btn','もうすこし くわしく');
      let n=0;
      function next(){
        box.insertBefore(H.el('p','',hints[n++]),more);
        if(n===hints.length)more.remove();
      }
      more.onclick=next;box.append(more);next();o.querySelector('.opts').after(box);
    }
    if(step?.fight && step.at===H.world.place && !H.F('f_'+step.fight)){
      const retry=H.el('button','btn gold','もう一度 いどむ');
      retry.onclick=()=>{o.close();B.after(B.event('retry'));};o.querySelector('.opts').append(retry);
    }
  };

  const U=H.ui, esc=U.esc, keys=Object.keys;
  const autumn=(outside)=>outside?' <small class="leaf">❧ 秋で 見つけた</small>':'';
  const section=(title,rows,count='')=>`<h2>${title}<small>${count}</small></h2><div class="list">${rows.join('')}</div>`;
  const item=(name,t='',leaf=false,icon='')=>`<div class="it">${icon}<b>${esc(name)}${autumn(leaf)}</b>${esc(t||'')}</div>`;
  const missing='<div class="it no"><b>？？？</b>まだ 見つけていない。</div>';
  function count(total,own,shared){
    const extra=keys(shared).filter(k=>!own[k]).length;
    return keys(own).length+(extra?' ＋'+extra:'')+' ／ '+total;
  }
  B.pages=(tab,b,o)=>{
    const S=H.S, w=B.world(), col=H.flow.collection(), past=S.f.ch1;
    if(tab==='word'){
      const stages=C.ink.count(C.ink.seen(S)), nums=S.ink;
      const found=H.WORD_ORDER.filter(k=>S.words.includes(k)||S.sight[k]?.length);
      b.querySelectorAll('.wc').forEach((box,i)=>{
        const k=found[i];
        if(!S.words.includes(k)||!stages[k])return;
        const stage=nums[k]||0, mood=C.ink.names[stage], extra=C.ink.effect(stage);
        box.insertAdjacentHTML('beforeend','<p class="ink-level">字の濃さ　<b>'+mood+'</b>　できごと '+stages[k]+(extra?'<br>'+extra:'')+'</p>');
      });
      if(S.tags.length||H.F('tagbook')){
        const borrowed=w.has('petterbro') && !w.F('q_reel2'), blank=!!w.F('white_pupilB');
        const btn=H.el('button','btn gold','名札帳　'+(S.tags.length-Number(borrowed))+'枚'+
          (borrowed?'（ほかに 一枚 かりている）':'')+(blank?'（白い紙 一枚）':''));
        btn.onclick=()=>{o.close();H.winterMagic.tags('manage');};b.prepend(btn);
      }
    }
    if(tab==='rec'){
      const records=H.laws.REC.concat(C.records);
      b.innerHTML=section('じっけん記録',records.map(([k,n,t])=>S.rec[k]||col.rec[k]?item(n,t,!S.rec[k]):missing),count(records.length,S.rec,col.rec));
    }
    if(tab==='beast'){
      const list=keys(H.beasts).filter(k=>k!=='kage'||S.beasts[k]||col.beasts[k]);
      b.innerHTML=section('いきもの図鑑',list.map(k=>{
        const d=H.beasts[k],q=S.beasts[k];
        if(!q&&!col.beasts[k])return missing;
        const n=esc(d.name), desc=esc(d.desc||''), why=esc(d.why||d.tip||'');
        const calm=col.calmed[k]&&!q?.c?'　❧ 秋に おだやかに':'';
        return `<div class="it"><canvas width="168" height="168" data-k="${k}"></canvas><b>${n}${autumn(!q)}</b>${desc}<br>${why?'わけ　'+why:''}<br><small>しりぞけた ${q?.w||0}　おだやかに ${q?.c||0}${calm}</small></div>`;
      }),count(list.length,S.beasts,col.beasts));
      b.querySelectorAll('canvas').forEach(cv=>H.play.pic(cv,cv.dataset.k));
    }
    if(tab==='mono'){
      const sides=H.sides.list(), ownShade={...past.shade,...S.shade};
      let html=section('たのまれごと',sides.map(s=>item((s.done?'✓ ':'')+s.name,s.t)),sides.filter(s=>s.done).length+' ／ '+(w.step==='xx'?keys(C.sides).length:sides.length));
      if(!sides.length)html+='<p>まだ、だれからも たのまれていない。</p>';
      if(w.step==='xx'){
        const missing=[];
        for(const [id,s] of Object.entries(C.sides)){
          if(w.F('q_'+id))continue;
          const who=id==='memo'?'かみきれ':C.tags[s.who]?.label;
          const lead=id==='crown'&&!w.F('back_lostcrown')?'髪かざりの 落としもの':who;
          missing.push(item(H.scenes[s.at].name,lead));
        }
        if(missing.length)html+=section('まだ 見つけていない たのまれごと',missing);
      }
      if(w.F('snowtitle'))html+=section('雪像くらべ',[item(w.F('snowtitle'),'最高点　'+(w.F('snowscore')||0)+'点')]);
      const show=(title,table,pick)=>{
        const rows=keys(table).map(k=>pick(k,table[k])).filter(Boolean);
        if(rows.length)html+=section(title,rows,rows.length+' ／ '+keys(table).length);
      };
      if(w.F('took')){
        const lost=keys(C.lost).map(id=>{
          const q=C.lost[id], owner=w.F('own_'+id)&&C.tags[q.owner]?.label;
          const status=w.F('back_'+id)?'✓ 返した':owner?owner+'のもの':
            id==='lostspoon'&&w.F('spoon_kept')?'じいちゃんから 預かった':q.note||'かごの中';
          return item(H.things[id].name,status);
        });
        html+=section('落としもの',lost,'返したもの '+C.lostCount(w)+' ／ 7');
      }
      show('アクセルの 紙きれ',C.memo,(id,t)=>w.F('memo'+id)&&item(id+'枚目',typeof t==='function'?t(w):t));
      show('小びん',C.vials,(id,q)=>w.F(q.flag)&&item(H.things[id]?.name||'小びん',q.voice));
      show('うつりもの',C.mirages,(id,q)=>w.F(q.flag||id)&&item(q.what,H.scenes[q.at].name));
      const pages=keys(C.reads).filter(k=>w.F('read_'+k));
      if(pages.length)html+=section('読みもの',pages.map(k=>item(H.things[k]?.name||({tildaletter:'ティルダの 手紙',broletter:'トマスの 手紙',marenletter:'ニルスへの 手紙',winterbook:'冬至の席の したく',noticeboard:'掲示板'})[k]||'紙きれ',C.readOf(w,k).t)));
      html+=section('影だけの忘れもの',keys(col.shade).map(k=>item(H.things[k].name,ownShade[k]?H.things[k].t:'この冬では、まだ。',!ownShade[k])),count(6,ownShade,col.shade));
      if(keys(col.white).length)html+=section('白ぬけ',keys(col.white).map(k=>item(H.chapters.get(1).sides.nameOf(k),'「'+H.WORDS[col.white[k].word].kana+'」を もどした。',!past.white.includes(k))));
      b.innerHTML=html;
    }
  };
})(window.HV,window.Ch2,HV.winter);
