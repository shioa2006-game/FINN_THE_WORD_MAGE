/* 真鍮の細工とエナメル。札の芯には黒板と同じ本編の字を彫る。 */
window.Inlay=(()=>{
  'use strict';
  const simple={
    full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
    spark:'M10 3C9 9 8 11 2 12Q9 13 10 21Q11 13 18 12Q11 11 10 3ZM19 2V8M16 5H22M19 16V21M16.5 18.5H21.5',
    multi:'M8 8H21V21H8ZM3 15V3H15M11 14L14 17 19 11',
    scroll:'M18 3C21 3 22 5 22 8H16C16 5 16 3 18 3H7C5 3 4 5 4 8V16M16 6V18C16 22 12 22 10 20M9 20C11 18 9 16 8 16H1Q1 21 5 21H13M8 8H12M8 12H12',
    lens:'M17 10A7 7 0 1 0 3 10A7 7 0 1 0 17 10M15 15L21.5 21.5M7 10Q7 7 10 7',
    undo:'M9 4L3 10 9 16M4 10H15Q21 10 21 15T15 20H12',
    erase:'M4 7H20M8 7V4H16V7M6 7L7.5 21H16.5L18 7M10 11V17M14 11V17',
    down:'M5 9L12 16 19 9',up:'M5 15L12 8 19 15',
    left:'M15 5L8 12 15 19',right:'M9 5L16 12 9 19',
    close:'M6 6L18 18M6 18L18 6',
    pin:'M10 4L20 14M12 6L6 11H3L13 21V18L18 12M8 16L2 22',
    quill:'M2 22L16 8M5 18C5 10 10 3 22 2L20 9L15 10 18 12C15 17 11 18 5 18ZM12 22H22',
    book:'M12 6Q6 2 2 5V20Q6 17 12 20Q18 17 22 20V5Q17 2 12 6V20M5 9H8M5 12H8M16 9H19M16 12H19',
    match:'M2 13L8 19 22 5',hint:'M12 7V13M12 17H12.1M12 2L22 12 12 22 2 12Z'
  };
  const svg=(d,w=24,h=w)=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+d+'</svg>';
  const star='<path d="M0-10C1-3 3-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10" fill="currentColor"/>';
  const brass='<linearGradient id="gold33" x2="16%" y2="100%"><stop stop-color="#ffecc1"/><stop offset=".25" stop-color="#d79a48"/><stop offset=".55" stop-color="#fff6bd"/><stop offset="1" stop-color="#ac6324"/></linearGradient>';
  const ray=Array.from({length:16},(_,i)=>'<path transform="rotate('+22.5*i+')" d="M0-41L2-32 0-28 -2-32Z" fill="'+(i%2?'#73b9cf':'#ffe287')+'"/>').join('');
  const tome='<path d="M-31-13Q-12-16 0-8Q12-16 31-13L34 25Q16 20 0 29Q-16 20-34 25Z" fill="#552c32" stroke="url(#gold33)" stroke-width="3"/>'+
    [-1,1].map(s=>'<g transform="scale('+s+' 1)"><path d="M0-7Q13-18 28-16L30 20Q14 17 0 25" fill="#fff2c7" stroke="#c28542" stroke-width="2"/><path d="M5 1Q13-5 23-5M5 7Q13 2 23 2M5 13Q13 9 23 9" fill="none" stroke="#a27351" stroke-width="1.6"/><path d="M2-6L2 21" stroke="#eac393" stroke-width="2"/></g>').join('');
  const ring='<circle r="47" fill="#142742" stroke="url(#gold33)" stroke-width="3"/><circle r="43" fill="#245575" stroke="#3b1716" stroke-width="2"/><circle r="36" fill="#172b53" stroke="#fbe1a1"/>'+ray;
  const art={
    crest:svg('<defs>'+brass+'</defs><g transform="translate(50 50)">'+ring+tome+'<g color="#ffde7f" transform="translate(0 -19) scale(1.25)">'+star+'</g></g>',100),
    seal:svg('<g transform="translate(50 50)" color="#fff4b2"><circle r="46" stroke="currentColor" stroke-width="1.5" fill="none"/><circle r="38" stroke="currentColor" stroke-dasharray="2 5" stroke-width="3" fill="none"/><path d="M0-45L10-10 33-26 18 0 41 6 11 11 0 46 -10 10 -35 26 -16 0 -40-7 -10-10Z" fill="none" stroke="currentColor" stroke-width="2.6"/><g transform="scale(2.8)">'+star+'</g></g>',100),
    atlas:svg('<g transform="translate(62,45)"><g transform="scale(1.02 .9) translate(0 -5)">'+ring+'</g><g transform="translate(0 2) scale(1.52 1.15)">'+tome+'</g><g color="#fff4a2" transform="translate(0 -24) scale(1.5)">'+star+'</g><path d="M17 23V49L24 43 30 46V21Z" fill="#a72b3c" stroke="#e7ab45"/></g>',124,97),
    trim:svg('<g stroke="currentColor" fill="none"><path d="M0 20H85Q100 20 100 11T90 10Q90 16 97 13M11 17H52Q58 17 65 11C77-1 89 15 99 17L118 12M4 22H103L118 12H152"/><path d="M47 17Q56 17 66 12Q57 18 66 17T81 9Q71 20 47 17M8 17L24 14 37 17" fill="currentColor"/></g><g transform="translate(119 12) scale(.9)">'+star+'</g>',152,24)
  };
  function icon(k){
    return art[k]||svg('<path d="'+simple[k]+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>');
  }
  function mark(w){return '<i class="rune" style="--hue:'+HV.WORDS[w].hue+'">'+HV.pen.svg(w,'currentColor',2.2)+'</i>';}
  for(const el of document.querySelectorAll('[data-icon]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
  return {icon,mark};
})();
