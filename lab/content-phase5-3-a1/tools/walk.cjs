/* 制作室の試走。ゲームの進行は本編の ch2.js、詠唱後の処理は ch2-play.js を使う。
 * DOM、描画、音、実時間、保存媒体を使わない。戦闘の勝敗だけを与え、報酬の配布まで本編に任せる。 */
'use strict';
const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'), path=require('node:path');
const {C,HV,ROOT}=require('./load.cjs'), L=HV.laws;
const BASE1={exp:500,coin:40,eq:{staff:'inazuma',robe:'seifuku',charm:'ring'},
  bag:['mebae','seifuku','inazuma','ring'],items:{pan:1},words:C.MUST.slice(),rec:{freeze:1,melt:1},
  beasts:{},white:{},shade:{},side:{},f:{kindw:'sana'},sight:{},hist:[],wins:0,calms:0,casts:0};
HV.S={...BASE1,phase:'free'};
for(const [kind,d] of Object.entries(C.things)) HV.things[kind]={kind,...d};
Object.assign(HV.beasts,C.beasts(HV));
HV.WORDS.mira={id:'mira',kana:'ミラ',adj:'写っている',do:'写す',nadj:'写っていない'};
HV.WORD_ORDER.push('mira'); L.TAG.mira='mira';
function add(d) {
  const e=L.make(d,d.id);
  Object.assign(e.s,d.st);
  for(const k of ['open','mood','calmed','grp'])if(d[k]!=null)e[k]=d[k];
  return e;
}

// build_test と copy_test 用。写した字そのものの寿命を、窓が光を留める演出の前に検査する。
function make(s1=BASE1) {
  const S=C.carry(s1), M={S,ents:[],clock:0};
  const w=M.w={F:k=>S.f[k],has:k=>S.tags.includes(k),knows:k=>S.words.includes(k),
    g:id=>M.ents.find(e=>e.id===id&&!e.gone),s:id=>w.g(id)?.s||{},n:k=>S.f['n_'+k]||0,
    later:k=>S.f[k]&&S.f[k]<(S.f.day||1),get ents(){return M.ents;},get ph(){return S.phase;},
    get step(){return S.step;},get place(){return S.place;},get now(){return M.clock;}};
  const table=C.build(HV,{world:()=>w});
  M.dress=()=>{ M.ents=table.places[S.place].ents().map(add); };
  M.go=id=>{ C.settle(HV,w); M.ents.forEach(e=>C.uncopy(HV,e)); S.place=id;M.dress(); };
  M.act=a=>{
    if(a.sec){M.clock+=a.sec;return C.fade(HV,w);}
    const c=C.cast(HV,w,a), p=C.part(S.step);
    if(p.test?.(w,c) && p.outro) {
      const txt=typeof p.outro==='function'?p.outro(w):p.outro;
      for(const line of C.flow(txt,w)) {
        const q=C.parse(line);
        if(q.cmd==='set') S.f[q.a[0]]=1;
      }
    }
    return c;
  };
  M.dress();return M;
}

function stage(s1=BASE1,options={}) {
  const S=options.resume || C.carry(s1), noop=()=>{}, log=[], fights=[],trace=[], cues=[];
  const ctx={pick:0,model:'pupilB'}; // 腕の字の お手本に 選ぶ札
  const save=()=>{if(trace.at(-1)!==S.step)trace.push(S.step);};
  const W={ents:[],get:id=>W.ents.find(e=>e.id===id&&!e.gone),snap:()=>[],
    add:d=>W.ents.push(add(d)),drop:id=>{W.ents=W.ents.filter(e=>e.id!==id);}};
  const ST={cur:()=>ST.steps.find(p=>p.id===S.step),dress:noop,play:line=>{
    const q=C.parse(line), [id,k,v]=q.a||[];
    switch(q.cmd){
      case 'st': W.get(id).s[k]=+v;break;
      case 'give': assert(C.gear[id]||HV.gear.EQ[id],id);S.bag.push(id);break;
      case 'word': if(!S.words.includes(id))S.words.push(id);break;
      case 'se':case 'wait':break;
      default:assert(!q.cmd,'未対応の指示 '+line);log.push(line);
    }
  }};
  const Y={undo:[],hud:noop,remember:noop,record:noop,fly:noop,
    see:(e,k)=>{const a=S.sight[k] ||= [];if(!a.includes(e.kind))a.push(e.kind);}};
  const U={show:fn=>fn(),ask:()=>ctx.pick,line:(...a)=>log.push(a.join(' ')),say:noop,toast:noop,log:noop,tip:noop,
    refresh:save,badge:noop,remember:noop,closeCard:noop,clearSpell:noop,hush:noop,fade:noop,talkClose:noop,esc:s=>s};
  const tables={1:{sides:{gifts:noop}}};
  const H={...HV,S,world:W,play:Y,story:ST,ui:U,stage:{move:(e,x,y)=>Object.assign(e,{x,y}),look:noop,poke:noop,body:e=>({cx:e.x,cy:e.y})},
    opts:{},sp:{fx:[]},save,hold:fn=>fn(),wait:noop,busy:()=>false,knows:k=>S.words.includes(k),
    gain:n=>{S.exp+=n;},setF:(k,v=1)=>{S.f[k]=v;},F:k=>!!S.f[k],
    $:s=>s==='#log'?{replaceChildren:noop}:null,clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),
    audio:{se:noop,play:noop},fx:{ev:noop,add:noop},objects:{impact:noop},castArt:{result:noop},
    chapters:{get:i=>tables[i],register:(i,d)=>{tables[i]=d;}},
    magic:{launch:noop},winterMagic:{tags:slot=>slot==='copy'?ctx.model:undefined,map:noop,answer:noop,transfer:noop,restorePage:noop,returnPage:noop}};
  // 各試走で登録表と章のフックを分離し、本編データを重複登録しない。
  H.WORD_ORDER=HV.WORD_ORDER.filter(k=>k!=='mira');
  const box=vm.createContext({HV:H,Ch2:C,document:{},WinterPeople:{},WinterGrounds:{},WinterMaps:{},
    WinterCreatures:{},WinterIcons:{},ObjectArt:{tower:{seedOf:()=>0}}});
  box.window=box;
  for(const file of ['ch2','ch2-side','ch2-play','ch2-battle']){
    const name=path.join(ROOT,'js',file+'.js');
    vm.runInContext(fs.readFileSync(name,'utf8'),box,{filename:name});
  }
  const B=H.winter,w=B.world(), table=tables[2];
  assert(B.ready);
  Object.assign(H,{places:table.places,scenes:table.scenes,access:table.access,sides:table.sides});
  ST.steps=table.steps;
  Object.assign(B,{cloaked:()=>false,prepare:noop,art:{replaceArrow:e=>cues.push('replace_'+e.id)},cue:key=>{
    cues.push(key);
    if(key==='awake') B.set('awake');
  }});
  H.fight={start:async cfg=>{
    const id=cfg.winter;
    fights.push(id);
    H.fight.last=cfg.foes.map(k=>{S.beasts[k] ||= {w:0,c:0};return {k,g:'ko'};});
    return options.lose?.includes(id)?'lose':'win';
  }};
  const enter=Y.enter=async (id,o={})=>{
    if(!o.noStory)assert(C.openNow(w,id),'移動できない '+S.step+' → '+id);
    W.place=S.place=id; W.scene=table.scenes[id]; W.ents=[];
    B.sync();
    if(!o.noStory)await ST.enter();
  };
  async function cast(from,words,to,letter) {
    if(typeof to==='string')to={id:to};
    const who=typeof from==='string'?{id:from}:Array.isArray(from)?{sel:from}:from;
    const fx=words.split(' ');
    for(const k of fx)assert(H.knows(k),S.step+' 未習得 '+k);
    for(const q of [who,to]) {
      if(q?.name)assert(C.callable(w).some(t=>t.name===q.name),'名札がない '+q.name);
      if(q?.id)assert(w.g(q.id),S.step+' 対象がいない '+q.id);
    }
    const targets=who.owner?C.belongings(w,who.owner):who.name?C.callee(H,w,who.name):
      who.bag||who.map?[]:L.targets(W.ents,who);
    if(who.owner)assert(targets.length,'持ち物がない '+who.owner);
    await B.cast({who,fx,to,letter},targets,HV.lang.read(fx).list);
  }
  const get=id=>{const e=w.g(id);assert(e,S.step+' '+S.place+' にいない '+id);return e;};
  const act=(key,id)=>{
    const e=get(id);assert(B.acts(e).some(q=>q.a===key),S.step+' 操作できない '+id+' '+key);
    return B.act(key,e);
  };
  const choose=async(pick=1,who)=>{
    const d=C.decisions[S.step], id=who||(d.people||d.objects)[0];
    assert(C.decision(w,id),S.step+' ここでは選べない '+id);
    ctx.pick=pick;
    try{return await (d.people?B.talk(get(id)):act(d.flag,id));}
    finally{ctx.pick=0;}
  };
  return Object.assign(ctx,{S,H,B,w,log,fights,cues,trace,enter,cast,act,choose,talk:id=>B.talk(get(id))});
}
module.exports={make,stage,C,HV,BASE1};
