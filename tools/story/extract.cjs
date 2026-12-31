'use strict';
const {source,visit,key,get,string,vals} = require('./source.cjs');
const files = 'story sides things places gear lexicon book play react bestiary fight battle laws scenes/indoor scenes/outdoor'.split(' ');
const jp = /[ぁ-ゖァ-ヺ一-龠々…！？。]/;
const helpers = {drill:'d1',decodeNon:'l1',libfight:'l2',kabu:'g1',letter:'e1',credits:'s2',libra:'b1'};
const cue = /^(go|up|down|se|W\.(add|drop)|G\.(look|move|poke)|X\.(add|ev|burst)|HV\.(give|gain|wait|audio\.(play|stop)|castArt\.cue)|U\.(fade|title)|Y\.(battle|learn)|drill|libfight|kabu|letter|decodeNon|credits)$/;
const join = parts => parts.filter(Boolean).join(' / ');
// 共通コードにある第二章だけの行動・印。第一章でも立つ noFlee 等は残す。
const winterBattle = new Set([
  'b.opt.winter','cfg.winter','fin.t.still','e.t.still','u.t.still','h.linked','e.m?.pop',
  "g.t.dodge===b.turn&&it.k==='hit'&&it.mirror!=='back'",'st.shield','it?.sign','reflection','st.snow',
  "b.opt.winter==='snowball'","u.d.pair==='yubikiri'","e.d.pair==='yubikiri'","act==='snow'",
  "act.k==='command'","act.k==='tag'","st.act==='sing'","st.act==='nanori'","act==='sing'","act==='nanori'"
]);
const autumn = file => expr => {
  const key=expr.replace(/\s+/g,'');
  if (key==='HV.S.ch===2') return false;
  if (key==='HV.S.ch!==2') return true;
  if ((file==='fight' || file==='battle') && winterBattle.has(key)) return false;
};
function extract(read) {
  const rows=[], steps=[], review=[], names={}, places={};
  for (const file of files) {
    const {ast,raw,compact,context,parts} = source(read(file).replace(/\r\n?/g,'\n'),autumn(file));
    if (file.startsWith('scenes/')) {
      visit(ast,n=>{
        if (n.type!=='AssignmentExpression' || !raw(n.left).startsWith('S.')) return;
        const bgm=get(n.right,'bgm');
        if (bgm) places[n.left.property.name]={file,line:bgm.loc.start.line,bgm:bgm.value};
      });
      continue;
    }
    const callsAt = {}, phases = {}, local = {};
    // 呼出元の順で補助関数を差し込む。再戦時も同じ台詞には同じ ID を使う。
    if (file === 'story') visit(ast,(n,path)=>{
      if (n.type === 'CallExpression' && raw(n.callee)==='step') {
        const step = n.arguments[0];
        steps.push({id:get(step,'id').value,ph:get(step,'ph').value,at:get(step,'at')?.value,
          test:compact(get(step,'test')),skip:compact(get(step,'skip')),line:n.loc.start.line});
      }
      if (n.type === 'CallExpression' && path.some(v=>v.type==='CallExpression' && raw(v.callee)==='step')) {
        const k = raw(n.callee);
        const name = k==='Y.battle' ? n.arguments[0].value : k;
        if (Object.hasOwn(helpers,name) || name==='shika') {
          callsAt[name] ??= n.end;
          phases[name] ??= context(n,path).keys[0];
        }
      }
      if (n.type==='VariableDeclarator' && n.id.name==='t' && context(n,path).group==='k1') local.t=n.init;
    });
    visit(ast,(n,path)=>{
      const isCall = n.type==='CallExpression', isString = string(n)||n.type==='TemplateLiteral';
      const assignment = n.type==='AssignmentExpression' &&
        /^(G\.(flash|shake|time|win7)|.+\.(act|mood|flip|hang|tilt|up))$/.test(raw(n.left));
      if (!(isString || file==='story' && (assignment || isCall && cue.test(raw(n.callee))))) return;
      const music = ['story','sides'].includes(file) && string(n) && path.at(-1)?.key?.name==='bgm';
      if (isString && !music && !jp.test(raw(n)) && !/(?:^|[\x60'"\s\\]|\\n)@\w|[a-z-]\||\$\{/.test(raw(n))) return;
      const {scope,keys,calls,cond,group,array,visible} = context(n,path);
      if (!visible || file==='play' && scope==='TR.mira') return false;
      const [a,b] = keys, last=keys.at(-1), av=vals(array);
      const helper = scope==='ST.fightCfg' && a==='shika' ? 'shika' : Object.hasOwn(helpers,scope) ? scope : '';
      const id = group || (helper==='shika'?'r3':helpers[helper]);
      const field = helper ? join([helper===a?'':helper,...keys]) : keys.join('.');
      const loc = n.loc.start.line;
      let part,section,tag;
      const set = (p,g,t) => { part=p; section=g; tag=t; };
      function add(kind,text,who='',mood='',when=[],line=loc,alias='') {
        if (!text) return;
        const row = {part,group:section,tag,kind,who,mood,alias,text,
          when:join([...cond,...when]),file,line};
        if (id==='k1' && local.t && text && raw(local.t).includes(text)) row.definition=local.t.loc.start.line;
        if (part==='SCRIPT') {
          const phase = ({before:0,go:1,goal:2,between:4,near:5,talk:6,retry:7,outro:8})[phases[helper]||a] ?? 3;
          row.sort=[steps.findIndex(s=>s.id===id),phase,
            callsAt[helper] ?? n.start,n.start];
        }
        rows.push(row);
      }
      const warn = (reason,text)=>review.push({file,line:loc,tag:join([id,scope,field]),reason,text});
      if (music && file==='sides') {
        set('OPTIONAL','quest',scope); add('演出','bgm '+n.value); return;
      }
      if (music && !id) {
        set('REACTIONS','guide',field); add('演出','bgm '+n.value); return;
      }
      if (file==='story' && id) {
        set('SCRIPT',id,field);
        if (music && (keys.length===1 || helper)) { add('演出','bgm '+n.value);return; }
        if (!isString) {
          if (assignment || raw(n.callee)!=='U.title') add('演出',compact(n));
          return;
        }
        if (group==='k1' && path.some(v=>v.type==='VariableDeclarator' && v.init===local.t)) return;
      }
      if (!isString) return;
      const {text,rows:lines} = parts(n,id==='k1'?local:{});
      const call = k => calls.findLast(v=>raw(v.callee)===k);
      const arg = (c,i) => c.arguments[i]?.value || raw(c.arguments[i]);
      const script = /(^|\n)\s*(?:[a-zA-Z0-9_-]+(?::[^|\n]*)?\||@\w+)/.test(text) ||
        lines.some(v=>/^[a-zA-Z0-9_-]+(?::[^|\n]*)?\|/.test(v.text));
      if (!jp.test(text) && !script) return false;
      if (file==='story' && !id) {
        if (scope==='TALK') set('OPTIONAL','talk',a);
        else if (scope==='PALTALK') set('OPTIONAL','talk','PALTALK.'+a);
        else if (scope==='ST.talk') set('OPTIONAL','talk',scope);
        else if (scope==='D') { warn('内部エラー',text); return false; }
        else set('REACTIONS','guide',join([scope,field]));
      }
      if (file==='sides') {
        set('OPTIONAL',({Q:'quest',duel:'quest','SD.talk':'quest',BACK:'white',SHADE:'shade',
          'SD.after':'restore',gifts:'gifts',PET:'pet',WN:'white'})[scope]||'side',join([scope,field]));
        if (scope==='SD.talk' && text.startsWith('libra:')) section='after';
        if (scope==='Q') {
          const q=path.find(p=>p.type==='Property' && key(p)===a).value;
          cond.push(...['at','who','open','self',...(b==='end'?['done']:[])].filter(k=>get(q,k)).map(k=>k+'='+compact(get(q,k))));
        }
      }
      if (script && part) {
        // 字幕が複数のカットに分かれても、台帳には本編の会話ログ単位で載せる。
        const movie=file==='story' && call('movie');
        if (movie) cond.push('上映 '+arg(movie,0)+'・会話ログ');
        for (const {text:t,cond:c,line} of lines) {
          if (t[0]==='@') { add('指示',t,'','',c,line); continue; }
          const i=t.indexOf('|');
          if (i<0) { warn('台本の連結を確認',t); continue; }
          const [who,mood,alias] = t.slice(0,i).split(':');
          let body=t.slice(i+1);
          if (!body) continue;
          if (id==='k2' && call(raw(n)+'.replace')) body=body.replace(/<<(.*?)>>/g,'【$1】');
          if (/^\$\{(SHADE\[r.e.kind\]|PALTALK\[e.kind\])\}$/.test(body)) continue;
          if (who==='-') add('地の文',body,'','',c,line);
          else add('台詞',body,who,mood||'normal',c,line,alias);
        }
        return false;
      }

      const say=call('U.say')||call('tell');
      if (file==='story') {
        if (scope==='letter'||scope==='credits') {
          for (const m of text.matchAll(/<(p|button)\b[^>]*>(.*?)<\/\1>/gs))
            add(m[1]==='button'?'操作':scope==='letter'?'手紙':'終幕',m[2].replace(/<br>/g,'\n'));
        } else if (scope==='decodeNon' && call('U.modal')) {
          for (const m of text.matchAll(/>([^<>$]+)</g)) if (jp.test(m[1])) add('読解',m[1]);
          const options = n.expressions.find(e=>raw(e).startsWith('['));
          if (!options) warn('選択肢の構造変更',text);
          else visit(options,v=>{if(string(v)&&jp.test(v.value)) add('選択肢',v.value);});
        } else if (scope==='decodeNon') add('誤答',text);
        else if (id==='r2' && a==='outro' && b) add('地の文',text);
        else if (a==='near' && array) add('助言',text,av[0]||raw(array.elements[0]),av[1]||raw(array.elements[1]));
        else if (scope==='PALTALK') add('地の文',text);
        else if (say) add('吹き出し',text,arg(say,0));
        else if (call('U.title')) add('幕間',text);
        else if (['goal','go','coach','hints','stay'].includes(a)) add('操作',text);
        else if (last==='open'||last==='lose') add(last==='open'?'開戦':'敗北',text);
        else if (call('U.toast')||!id) add('案内',text);
        else {warn('本編の未分類',text);add('要確認',text);}
      } else if (file==='sides') {
        const ask=call('U.ask');
        if (ask && array) add('選択肢',text);
        else if (ask) add('台詞',text,arg(ask,0),arg(ask,1));
        else if (say) add('吹き出し',text,arg(say,0));
        else if (last==='open'||last==='lose') add(last==='open'?'開戦':'敗北',text);
        else if (scope==='SHADE') add('台詞',text,'nils','sad',['初回 reveal']);
        else if (scope==='BACK') add('地の文',text,'','',['regain']);
        else if (scope==='PET') add('吹き出し',text,a);
        else if (scope==='gifts') add('贈り物',text,'','',[av[0],compact(array.elements[1])]);
        else if (['SD.badge','SD.acts','SD.nextFor'].includes(scope)) warn('表示部品',text);
        else add(last==='name'||scope==='WN'?'名称':last==='t'?'説明':'案内',text);
      } else if (file==='react') {
        if (scope==='T') {
          set('REACTIONS','target',a+'.'+(b||'既定'));
          add('吹き出し',text,a);
        } else if (scope==='O' && av.length===4) {
          set('REACTIONS','observer',(av[1]||'共通')+'.'+(av[2]||'任意'));
          add('吹き出し',text,av[0],'happy');
        } else warn('反応表外',text);
      } else if (file==='things') {
        const def = call('who')||call('add');
        if (!def) warn('定義外',text);
        else {
          const k=arg(def,0);
          set('OPTIONAL','things',k);
          if (def.arguments[1]===n) { names[k]=text; add('名称',text); }
          else add('説明',text);
        }
      } else if (file==='places') {
        const c=call('T');
        set('OPTIONAL','places',join([a,c && arg(c,1),last]));
        add(last==='name'?'名称':last==='lostText'?'白抜け':'説明',text);
      } else if (file==='gear') {
        set('OPTIONAL','gear',join([scope,a]));
        add(last==='name'?'名称':'説明',text);
      } else if (file==='lexicon') {
        if (scope==='W' && ['kana','gloss'].includes(last)) {
          set('OPTIONAL','words',field); add('語彙',text);
        } else warn('語形・翻訳',text);
      } else if (file==='book') {
        if (scope==='K.shop') {
          set('OPTIONAL','side',scope);
          for (const m of text.matchAll(/<p>(.*?)<\/p>/gs)) add('店頭',m[1]);
        } else warn('魔法書・画面操作',text);
      } else if (file==='play') {
        if (['NOW','Y.info','TR','Y.read','Y.learn'].includes(scope)) {
          set('OPTIONAL','inspect',join([scope,field]));
          if (scope==='NOW' && array) cond.push(compact(array.elements[0]));
          add(scope==='TR'?'読解':scope==='NOW'?'説明':'調査',text);
        } else {
          set('REACTIONS','explore',join([scope,field]));
          if (scope==='WARN'||scope==='Y.preview') add('吹き出し',text,a||'警告対象');
          else if (say) add('吹き出し',compact(say.arguments[1]),arg(say,0));
          else add('通知',text);
        }
      } else if (file==='bestiary') {
        set('REACTIONS',scope==='TALK'?'advice':'beasts',field);
        if (scope==='TALK' && ['see','hint','near'].includes(b))
          add('助言',text,b==='see'?'nils':b==='hint'?'lotta':av[0]);
        else {
          if (last==='name') names[a]=text;
          add(last==='name'?'名称':['t','desc'].includes(last)?'説明':'戦闘',text);
        }
      } else if (file==='laws' && scope==='REC') {
        set('OPTIONAL','records',av[0]);add(array.elements[1]===n?'名称':'説明',text);
      } else {
        if (file==='fight' && scope==='LN' && field==='snow') return false;
        set('REACTIONS',file,join([scope,field]));
        if (call('U.say')) add('吹き出し',say.arguments[1].type==='BinaryExpression'?compact(say.arguments[1]):text,arg(say,0));
        else if (say) add('助言',text,arg(say,0));
        else add(file==='laws'?'魔法結果':scope==='LN'?'行動':'戦闘',text);
      }
      return false;
    });
  }
  // 同一命令の台詞・分岐の順はソース順を保つ。
  const main = rows.filter(r=>r.sort).sort((x,y)=>{
    for (const i of [0,1,2,3]) if (x.sort[i]!==y.sort[i]) return x.sort[i]-y.sort[i];
    return 0;
  });
  const ordered = main.concat(rows.filter(r=>!r.sort));
  for (const r of main) delete r.sort;
  return {steps,rows:ordered,review,names,places};
}
module.exports = {extract,files};
