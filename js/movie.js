/* 物語の一場面を制作室と同じ原画で上映する。進行・報酬・記録は台本側が管理する。 */
(() => {
  'use strict';
  const H=window.HV, root=new URL('../lab/cinematics/',document.currentScript.src);
  const movie=H.movie={active:false,player:null};
  const pending=new Map();
  const scripts=new Map();
  function script(path){
    if(scripts.has(path))return scripts.get(path);
    const task=new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src=new URL(path+'?v=515de',root);
      tag.onload=resolve;
      tag.onerror=()=>{scripts.delete(path);tag.remove();reject(new Error(path));};
      document.head.appendChild(tag);
    });
    scripts.set(path,task);
    return task;
  }
  // 会話中に通信を始める。読み込みだけでは作画も音源の生成もしない。
  movie.prepare=id=>{
    if(!pending.has(id)){
      const kit=script('kit/film.js').then(()=>Promise.all([
        'kit/render.js','kit/player.js','kit/sound.js','chapters/catalog.js'
      ].map(script)));
      pending.set(id,kit.then(()=>{
        const entry=Film.catalog.find(f=>f.id===id);
        return Film.load(entry);
      }).catch(()=>null));
    }
    return pending.get(id);
  };

  movie.show=async id=>{
    const failed={reason:'error',read:[]};
    if(movie.active)return failed;
    movie.active=true;
    let timeout,player,restore,layer,canvas,previous,stopped;
    const events=new AbortController(),hidden=[];
    const listen=(node,type,fn,capture=false)=>node.addEventListener(type,fn,{capture,signal:events.signal});
    try{
      const film=await Promise.race([movie.prepare(id),new Promise(r=>{timeout=setTimeout(r,6500);})]);
      if(!film)return failed;
      clearTimeout(timeout);
      const app=H.$('#app');
      previous=document.activeElement;
      stopped=H.stage.stop;
      layer=H.el('div','cinema',`
        <canvas tabindex="0" role="button" aria-label="つぎの字幕へ"></canvas>
        <div class="cinema-tools">
          <button type="button" data-film="auto" aria-pressed="true">自動送り</button>
          <button type="button" data-film="pause">一時停止</button>
          <button type="button" data-film="skip">スキップ ≫</button>
        </div>
        <span class="cinema-spoken" aria-live="polite"></span>`);
      layer.setAttribute('role','dialog');
      layer.setAttribute('aria-label',Film.catalog.find(f=>f.id===id).name);
      layer.setAttribute('aria-modal','true');
      canvas=layer.querySelector('canvas');
      const [auto,pause,skip]=layer.querySelectorAll('button'), spoken=layer.querySelector('span');
      const controls=[canvas,auto,pause,skip];
      let finish,closed=false,read=0,lastCutTime=0;
      const done=new Promise(r=>{finish=reason=>{
        if(closed)return;
        closed=true;
        r({reason,read:film.lines.slice(0,read).map(l=>l.text),lastCutTime});
      };});
      const fail=()=>finish('error');
      function update(p){
        // skip が合成する最終フレームは、実際に見た章題の時間に含めない。
        if(!p.finished)lastCutTime=Math.max(0,p.time-film.cuts.at(-1).start);
        const label=p.playing?'一時停止':p.waiting?'つぎへ':'再開';
        if(pause.textContent!==label)pause.textContent=label;
        const line=film.lines.find(l=>p.time>=l.start&&p.time<l.end);
        const text=line?(line.who||'')+line.text:'';
        if(spoken.textContent!==text)spoken.textContent=text;
        // 読める長さを確保した字幕までを、故障時の復帰位置にする。
        while(read<film.lines.length&&p.time>=film.lines[read].end-.4)read++;
      }
      player=movie.player=new Film.Player(canvas,film,{
        calm:!!H.opts.calm,sound:!!H.opts.se,speed:H.speed*(H.opts.fast?1.5:1),
        onFrame:update,onFinish:finish,onError:fail
      });
      const action=f=>e=>{
        e.stopPropagation();
        if(closed)return;
        try{f();}catch{fail();}
      };
      listen(canvas,'click',action(()=>player.advance()));
      listen(auto,'click',action(()=>{
        player.set('auto',!player.options.auto);
        auto.setAttribute('aria-pressed',String(player.options.auto));
        auto.textContent=player.options.auto?'自動送り':'手動送り';
      }));
      listen(pause,'click',action(()=>player.playing?player.pause():player.play()));
      listen(skip,'click',action(()=>player.skip()));
      listen(canvas,'contextlost',fail);
      listen(document,'keydown',e=>{
        if(e.ctrlKey||e.metaKey||e.altKey)return;
        e.stopImmediatePropagation();
        if(e.key==='Tab'){
          e.preventDefault();
          const i=controls.indexOf(document.activeElement),n=controls.length;
          controls[(i+(e.shiftKey?n-1:1))%n].focus({preventScroll:true});
        }else if(['Escape','Enter',' '].includes(e.key)){
          e.preventDefault();
          if(!e.repeat)(e.key==='Escape'?skip:controls.includes(e.target)?e.target:canvas).click();
        }
      },true);
      // 画面を覆う前に最初の一枚を描く。タブが隠れている間は開始しない。
      player.seek(0);
      for(const node of app.children)if(!node.inert){node.inert=true;hidden.push(node);}
      app.appendChild(layer);
      H.stage.stop=true;
      canvas.focus({preventScroll:true});
      restore=H.audio.movie(player.sound);
      if(!document.hidden)player.play();
      return await done;
    }catch{return failed;}
    finally{
      clearTimeout(timeout);events.abort();
      try{player?.destroy();}catch{/* 描画に失敗した場合も入力を戻す。 */}
      try{restore?.();}catch{/* 音声出力が失われても続行する。 */}
      if(layer?.isConnected){layer.remove();H.stage.stop=stopped;}
      if(canvas)canvas.width=canvas.height=0;
      for(const node of hidden)node.inert=false;
      movie.player=null;movie.active=false;
      if(previous?.isConnected)previous.focus({preventScroll:true});
      pending.delete(id);
    }
  };
})();
