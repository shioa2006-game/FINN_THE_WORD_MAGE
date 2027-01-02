/* URLを変えず、従来の長編試写と一覧のどちらか一方だけを起動する。 */
(() => {
  'use strict';
  const query=new URLSearchParams(location.search);
  const desk=['movie','chapter','cut','t','view','play','auto','text','calm'].some(k=>query.has(k));
  const styles=desk?['screen','compare']:['gallery'];
  const scripts=desk?
    ['kit/render','kit/player','kit/sound','studio/parts','studio/drafts','studio/compare','studio/desk']:
    ['shorts/index','shorts/ch01','shorts/ch02','studio/sequence','studio/gallery'];
  document.body.replaceChildren(document.getElementById(desk?'filmPage':'galleryPage').content);
  const fail=()=>{
    document.body.textContent='制作室の部品を読み込めませんでした。通信を確認して再読み込みしてください。';
    document.body.style.visibility='';
  };
  document.body.style.visibility='hidden';
  // この入口では同じ配信版にそろえる。脚本・原画は個別の上映時に Film.load が読む。
  const version=document.currentScript.src.split('?')[1];
  const css=styles.map(name=>new Promise((resolve,reject)=>{
    const link=document.createElement('link');
    link.rel='stylesheet';link.href='studio/'+name+'.css?'+version;
    link.onload=resolve;link.onerror=reject;document.head.append(link);
  }));
  Promise.all(css).then(()=>{
    document.body.style.visibility='';
    for(const name of scripts){
      const s=document.createElement('script');
      s.async=false;s.src=name+'.js?'+version;s.onerror=fail;document.head.append(s);
    }
  },fail);
})();
