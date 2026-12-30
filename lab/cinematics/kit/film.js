/* 保管庫から指定の一本だけ読み込む。進行管理・保存処理は使わない。 */
(() => {
  'use strict';
  const base = new URL('../', document.currentScript.src);
  const paths = new Map(), films = new Map();
  const url = path => new URL(path, base).href;
  const add = path => {
    if (!paths.has(path)) paths.set(path, new Promise((resolve,reject)=>{
      const tag = document.createElement('script');
      tag.src = url(path);
      tag.onload = resolve;
      tag.onerror = () => { paths.delete(path); reject(Error('読み込めません　'+path)); };
      document.head.append(tag);
    }));
    return paths.get(path);
  };
  async function load(entry) {
    // 通信は選択した演目の中で重ね、実行順と失敗時の中断位置は保つ。
    const hints=[];
    if(/^https?:$/.test(base.protocol)){
      for(const path of new Set(entry.files.flat())){
        if(paths.has(path))continue;
        const hint=document.createElement('link');
        hint.rel='preload';hint.as='script';hint.href=url(path);
        document.head.append(hint);hints.push(hint);
      }
    }
    try{
      for (const item of entry.files) {
        if (typeof item === 'string') await add(item);
        else await Promise.all(item.map(add));
      }
    }finally{for(const hint of hints)hint.remove();}
    const film = films.get(entry.id);
    if (!film) throw Error('未登録の演目　'+entry.id);
    return film;
  }
  function register(id, cuts) {
    let duration=0;
    const lines=[];
    cuts.forEach((cut,i)=>{
      cut.start = duration;
      cut.end = duration += cut.d;
      cut.fade = i===cuts.length-1 ? 0 : 1.12;
      cut.lines.forEach(([a,b,text,who],n)=>{
        if (!(0<=a && a<b && b<=cut.d && (!n || cut.lines[n-1][1]<=a))) throw Error('字幕の時刻　'+text);
        lines.push({start:cut.start+a,end:cut.start+b,text,who,cut:i});
      });
    });
    films.set(id,{id,cuts,lines,duration});
  }
  window.CineArt = window.CineArt || {};
  window.Film = {url,load,register};
})();
