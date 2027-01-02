/* ショートムービーの作品台帳。並びは物語の順。書きかたは docs/SHORTS.md。 */
window.Shorts={
  list:[],
  // 一覧の絵を撮り直したら替える。
  thumbs:'0.8.8',
  add(chapter,entries){for(const e of entries){
    // 057 は廃止。既存のレビュー番号は欠番を詰めず、検索にも使う。
    const index=this.list.length+1,number=String(index+(index>=57?1:0)).padStart(3,'0');
    this.list.push({chapter,number,lines:1,poster:e.dur*.6,...e});}},
  get(id){return this.list.find(e=>e.id===id);}
};
