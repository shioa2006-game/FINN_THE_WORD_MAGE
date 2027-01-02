/* ショートの個別試写用台帳。ギャラリーの章内順と表示番号は studio/sequence.js。 */
window.Shorts={
  list:[],
  // 一覧の絵を撮り直したら替える。
  thumbs:'5.16-b1',
  add(chapter,entries){
    // number は過去のレビューで使用した固定番号。以後の追加分には付けない。
    for(const e of entries)this.list.push({chapter,number:'',lines:1,poster:e.dur*.6,...e});
  },
  get(id){return this.list.find(e=>e.id===id);}
};
