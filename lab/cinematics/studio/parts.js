/* 通常ムービーとショートムービーの画面で共有する小物。 */
window.Studio=(() => {
  'use strict';
  const quick=window.parent!==window&&new URLSearchParams(location.search).get('quick')==='1';
  if(quick)document.body.classList.add('quick');
  const back=location.hash.startsWith('#gallery&')?location.hash:'';
  if(back){
    document.querySelector('.gallery-link').href='./'+back;
    for(const a of document.querySelectorAll('.reels a'))a.hash=back;
  }
  const icons={
    play:'M6 3L21 12 6 21Z',pause:'M5 4H10V20H5ZM14 4H19V20H14Z',
    again:'M3 11a9 9 0 1 1 2 7 M3 4v7h7',
    prev:'M5 5V19 M19 5L9 12 19 19Z',next:'M19 5V19 M5 5L15 12 5 19Z',
    skip:'M21 5V19M3 5L11 12 3 19ZM12 5L20 12 12 19Z',
    loop:'M4 10V7Q4 5 7 5H19L16 2M19 5L16 8 M20 14V17Q20 19 17 19H5L8 22M5 19L8 16',
    link:'M10 14L14 10M8 10L6 12A4 4 0 0 0 12 18L15 15M9 9L12 6A4 4 0 0 1 18 12L16 14',
    full:'M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',
    layers:'M12 3L22 8L12 13L2 8ZM2 12L12 17L22 12M2 16L12 21L22 16',
    mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
    sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M18 5Q25 12 18 19',
    close:'M5 5L19 19M5 19L19 5',
    cc:'M2 5H22V19H2ZM10 10Q6 8 6 12T10 14M18 10Q14 8 14 12T18 14',
    save:'M12 3V15L7 10M12 15L17 10M3 15V20H21V15',
    view:'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0'
  };
  function icon(b,key,desc){
    if(b.dataset.active!==key){
      b.querySelector('svg')?.remove();
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
      const path=document.createElementNS(svg.namespaceURI,'path');
      path.setAttribute('d',icons[key]);if(key==='play'||key==='pause')path.setAttribute('fill','currentColor');
      svg.append(path);b.prepend(svg);b.dataset.active=key;
    }
    if(desc&&desc!==b.title)b.title=desc;
    if(b.title&&b.getAttribute('aria-label')!==b.title)b.setAttribute('aria-label',b.title);
  }
  const pad=n=>String(n).padStart(2,'0'), time=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
  document.querySelectorAll('[data-icon]').forEach(b=>icon(b,b.dataset.icon));
  return {icon,pad,time,quick,back};
})();
