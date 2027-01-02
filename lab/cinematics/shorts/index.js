/* ショートムービーの作品台帳。並びは物語の順。書きかたは docs/SHORTS.md。 */
window.Shorts={
  list:[],
  // 一覧の絵を撮り直したら替える。
  thumbs:'0.8.9',
  add(chapter,entries){for(const e of entries){
    // 019 は長編④に移行、057 は廃止。既存のレビュー番号と検索用の番号を保つ。
    let next=Number(this.list.at(-1)?.number||0)+1;
    if(next===19||next===57)next++;
    const number=String(next).padStart(3,'0');
    this.list.push({chapter,number,lines:1,poster:e.dur*.6,...e});}},
  get(id){return this.list.find(e=>e.id===id);}
};
