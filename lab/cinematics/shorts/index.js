/* ショートムービーの作品台帳。並びは物語の順。書きかたは docs/SHORTS.md。 */
window.Shorts={
  list:[],
  // 一覧の絵を撮り直したら替える。
  thumbs:'0.8.3',
  add(chapter,entries){for(const e of entries)this.list.push({chapter,lines:1,poster:e.dur*.6,...e});},
  get(id){return this.list.find(e=>e.id===id);}
};
