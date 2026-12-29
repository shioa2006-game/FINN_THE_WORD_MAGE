"""状態変化の検査。壊れていたら例外の内容を出して 1 で終わる。およそ1分半。
  python -B tools/check.py            全部を並べて実行
  python -B tools/check.py all 0/4    1つだけ
all   … 全対象 × 単独の状態と、法則で成立する組み合わせ（reach.mjs の一覧から対象ごとに多い順）を実際に描き、例外と読み込み失敗がない
face  … 単独の状態と主な重なりで、顔のある対象の目もとが描く前から変わりすぎない（隠れない）
clear … 状態を外して時間がたつと、旧版（状態なし）と1画素も違わない。場面をまたいでも残らない
pure  … 状態の値・選択の判定・乱数・法則に触れない
ev    … 着弾 123 種。例外なし、終わったあと1画素も残らない、揺れ・光・音・状態が現行と同じ、乱数0回。人・小物・大木・池・魔物にも当てる
spell … 発動の長さが現行と同じ。飛んでいる途中の場面転換・対象の消滅・戦闘の終わりで残らない。画面の部品を増やさない
modes … 早送り・動きを抑える・拡大と縮小・左右反転・戦闘の終わりで壊れない"""
import json
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

from lab import LAB, OUT, lab

ONE = ['fire', 'burnt', 'shock', 'wet', 'cold', 'ice', 'up', 'vine', 'flower', 'stone', 'light', 'born', 'dim', 'heavy', 'soft', 'hurt', 'pal', 'sleep']
HEAD = r"""const {H,K,W,G,scene,add,draw,frames,mode,view}=Lab,L=H.laws;const kinds=[...new Set([...Object.keys(H.things),...Object.keys(H.beasts)])];
const pix=(e,pad=1)=>{const b=G.box(e),r=Lab.rect(b.x-b.w*.8*pad,b.y-(e._h||0)-b.h*1.3*pad,b.w*1.6*pad,b.h*1.45*pad).map(Math.round);return view.getContext('2d').getImageData(...r)};const gap=(a,b)=>{let n=0,m=0;for(let i=0;i<a.data.length;i+=4){const d=Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2]);if(d>12)n++;m=Math.max(m,d)}return [n,m,a.data.length/4]};"""

ALL = "async ([one,sets,part,parts])=>{" + HEAD + r"""let n=0;const bad=[];Lab.bare(1);scene('class',{only:[]});
  for(const [i,k] of kinds.entries()){if(i%parts!==part)continue;const e=add(k,'q',800,610);frames(2);const base={...e.s};
    for(const s of [...one.map(f=>({[f]:1})),...(sets[k]||[])]){Object.assign(e.s,base,s);try{draw(.05);draw(.3);n+=2}catch(x){bad.push(k+' '+JSON.stringify(s)+' '+x.message);break}}
    W.drop('q')}
  return {n,bad}}"""
FACE = "async ([part,parts])=>{" + HEAD + r"""const out=[];Lab.bare(1);const cases=[{},{fire:1},{burnt:1},{shock:1},{wet:1},{cold:1},{vine:1},{flower:1},{light:1},{born:1},{vine:1,flower:1},{wet:1,shock:1},{light:1,flower:1},{burnt:1,fire:1}];
  for(const [i,k] of ['mokujin','hokori','kabu','shika','yoroi','lotta','cow','tilda','usagi','dake','fin','nils','kaeru','hino','mogu','axel','gale','odile','sheep','cat','owl'].entries()){if(i%parts!==part||!H.things[k]&&!H.beasts[k])continue;scene('class',{only:[]});const e=add(k,'q',800,610);frames(3);const m=K.matter.of(e),f=m.face;if(!f)continue;
    const F=typeof f==='function'?f(e):[f],h=G.dim(e)[1];
    // 目もとの細かさ（となりの画素との差の合計）を、元の絵とくらべる。隠れると細かさが失われる
    const edge=()=>F.map(([x,y,r])=>{const b=G.box(e),z=(e._k||1)*h,R=Lab.rect(b.x+(e.flip?-1:1)*x*z-r*z*.8,b.y+y*z-r*z*.5,r*z*1.6,r*z).map(Math.round),d=view.getContext('2d').getImageData(...R).data;let s=0;const w=R[2]*4;for(let i=0;i<d.length-w-4;i+=4){const a=d[i]*.3+d[i+1]*.6+d[i+2]*.1;s+=Math.abs(a-(d[i+4]*.3+d[i+5]*.6+d[i+6]*.1))+Math.abs(a-(d[i+w]*.3+d[i+w+1]*.6+d[i+w+2]*.1))}return s/(d.length/4)}).reduce((a,b)=>a+b)/F.length;
    const base={...e.s};for(const s of cases){Object.assign(e.s,base,s);mode('new');frames(8);const body=K.skin,st=K.debug;const now=edge();K.debug={under:0,over:0};K.skin=(g,j)=>j.paint(g);draw(0);const raw=edge();K.debug=st;K.skin=body;out.push([k,Object.keys(s).join('+')||'なし',+(now/raw).toFixed(2)])}}
  return out}"""
CLEAR = "async ([part,parts])=>{" + HEAD + r"""const bad=[];let n=0;Lab.bare(1);const rnd=Math.random;Math.random=()=>.99;
  for(const [i,k] of ['mokujin','yoroi','cow','barrel','chair','rock','lotta','well','tree','sheep'].entries())if(i%parts===part)for(const f of ['fire','burnt','shock','wet','cold','vine','flower','stone','light','born','dim','heavy','soft','up']){scene('class',{only:[]});const e=add(k,'q',800,610);if(!e)continue;H.opts.calm=1;frames(6,.3);const was=e.s[f];
    // 状態が無くなれば、旧版と同じ絵に戻る（姿勢の戻りは本編が動かすので、同じ体・同じ時刻で新旧をくらべる）
    e.s[f]=1;frames(5,.3);e.s[f]=was;frames(8,.3);const hold=()=>{e._r=0;e._sq=0;e._h=0;e._sh=0},shot=m=>{hold();mode(m);draw(0);return pix(e)};shot('old');const a=shot('old'),b=shot('new'),a2=shot('old');n++;const d=gap(a,b),q=gap(a,a2);if(d[0]>q[0])bad.push([k,f,d,'旧版どうしの差',q,K.mind(e,G.t).amt]);W.drop('q');H.opts.calm=0}
  // 場面を替えると、前の場面の効き具合や着弾が残らない。K.reset を呼ばなくても、まっさらな場面と同じ絵になる
  if(!part){const whole=()=>{const c=view.getContext('2d');return c.getImageData(0,0,view.width,view.height)};H.opts.calm=1;scene('class');frames(6,.3);const t=G.t,a=whole(),keep=K.reset;scene('court');W.ents.forEach(e=>L.apply(e,{w:'ig'},{}));frames(6,.3);K.reset=()=>{};scene('class');frames(6,.3);K.reset=keep;G.t=t;draw(0);const d=gap(a,whole());n++;if(d[0]>d[2]*.004)bad.push('場面を替えても残る '+d);H.opts.calm=0}
  Math.random=rnd;
  return {n,bad}}"""
PURE = "async ()=>{" + HEAD + r"""const bad=[];let n=0;Lab.bare(1);const rnd=Math.random;let used=0;
  for(const room of ['class','court','town','village','gorge']){scene(room);const words=['ig','ak','tor','sil','lumi','vita','ruf','tera'];W.ents.forEach((e,i)=>L.apply(e,{w:words[i%8]},{}));frames(3);
    const snap=()=>JSON.stringify(W.ents.map(e=>[e.id,e.s,e.size,e.lost,e.x,e.y,e.gone,e._h?.toFixed?.(3),e._k?.toFixed?.(4)])),picks=()=>{const o=[];for(let x=60;x<1600;x+=70)for(let y=120;y<880;y+=60)o.push(G.pick(x,y,8)?.id||'');return o.join()};
    mode('old');draw(0);const s0=snap(),p0=picks();mode('new');Math.random=()=>{used++;return rnd()};draw(0);const u1=used;Math.random=rnd;const s1=snap(),p1=picks();n+=2;if(s0!==s1)bad.push(room+' 状態が変わった');if(p0!==p1)bad.push(room+' 選択の判定が変わった')}
  return {n,bad,random:used}}"""
MODES = "async ()=>{" + HEAD + r"""const bad=[];let n=0;const go=(name,fn)=>{try{fn();n++}catch(x){bad.push(name+' '+x.message)}};Lab.bare(0);
  for(const calm of [0,1])for(const fast of [0,1])go('calm'+calm+' fast'+fast,()=>{H.opts.calm=calm;H.opts.fast=fast;scene('town');W.ents.forEach((e,i)=>L.apply(e,{w:['ig','ak','tor','sil','lumi','vita','ruf','tera'][i%8]},{}));frames(30)});H.opts.calm=H.opts.fast=0;
  for(const size of [0,1,2,3])for(const flip of [0,1])go('大きさ'+size+' 反転'+flip,()=>{scene('class',{only:[]});for(const [i,k] of ['mokujin','cow','rock','hokori'].entries()){const e=add(k,'q'+i,300+i*330,620);e.size=size;e.flip=flip;Object.assign(e.s,{fire:i%2,wet:!(i%2)?1:0,vine:1,flower:1,shock:1,light:1})}frames(20)});
  go('途中で消える',()=>{scene('class',{only:[]});const e=add('mokujin','q',800,610);e.s.fire=1;frames(3);W.drop('q');frames(3)});
  go('時計が戻る',()=>{G.t=1;frames(3)});go('倍率0に近い体',()=>{const e=add('cow','z',800,610);e._k=.01;e.s.fire=e.s.vine=e.s.stone=1;frames(2)});
  return {n,bad}}"""

EV = "async ([part,parts])=>{" + HEAD + r"""const bad=[];let n=0;Lab.bare(1);const X=H.fx,cat=K.catalog(),se=[],keep=H.audio.se;H.audio.se=k=>se.push(k);
  if(!part&&(cat.length!==123||cat.some(q=>!X.has(q.ev))))bad.push('一覧の数が合わない '+cat.length);
  for(const [i,q] of cat.entries()){if(i%parts!==part)continue;const spec={room:'class',only:[],subjects:[{kind:q.on,id:'q',x:860,y:600}]},flags=(l,at)=>(l||[]).map(([f,v])=>({at,do:'flag',id:'q',f,v})),base=[...flags(q.pre,0),...flags(q.post,.3)];
    // 揺れ・光・音・状態は、現行と同じ
    const once=m=>{mode(m);Lab.load(spec,flags(q.pre,0));const e=W.get('q');flags(q.pre,0).forEach(a=>e.s[a.f]=a.v);se.length=0;G.shake=G.flash=0;X.rainbow=null;const st=JSON.stringify([e.s,e.size,e.lost,H.S.f]);X.ev(q.ev,H.objects.impact(e));const r=[G.shake,G.flash,!!X.rainbow,se.join()].join('/');if(JSON.stringify([e.s,e.size,e.lost,H.S.f])!==st)bad.push(q.ev+' 状態が変わった');return r};const a=once('old'),b=once('new');if(a!==b)bad.push(q.ev+' 揺れ・光・音がちがう '+a+' → '+b);
    // 終わったあとに残らない。揺れと虹は本編のものなので、止めてくらべる
    // 着弾がなくても、まれに数画素だけ描画がゆれる（同じ台本を24回描いて確かめた）。違ったら両方を撮り直し、完全に同じ組が1つもなければ不合格
    const run=async ev=>{Lab.load(spec,[...base,...ev]);const T=.3+Math.max(q.life,1.9)+.25;await Lab.to(T,.05);G.shake=G.flash=0;X.rainbow=null;const e=W.get('q');e._r=e._sq=e._sh=0;draw(0);return pix(e,1.5)};mode('new');const hit=[{at:.3,do:'ev',id:'q',ev:q.ev}],U=[await run([])],V=[await run(hit)],same=()=>U.some(u=>V.some(v=>!gap(u,v)[0]));n++;for(let k=0;k<3&&!same();k++){U.push(await run([]));V.push(await run(hit))}if(!same())bad.push(q.ev+' 残っている '+gap(U[0],V[0]));if(K.hits())bad.push(q.ev+' 一覧に残っている')}
  // いろいろな体に当てる。体の寸法だけの呼び方と、動きを抑える設定も。乱数は使わない
  const old=Clock.on;Clock.stop();for(const [i,k] of ['lotta','teacup','bigtree','pond','kaeru','cart'].entries()){if(i%parts!==part)continue;for(const calm of [0,1]){H.opts.calm=calm;scene('class',{only:[]});const e=add(k,'q',800,610);for(const q of cat){if(q.cls[0]==='A'||q.ev==='guard')continue;let used=0;const r=Math.random;try{Math.random=()=>{used++;return r()};X.ev(q.ev,calm?G.body(e):H.objects.impact(e));K.finish(view.getContext('2d'),G.t);Math.random=r;for(const t of [.02,.1,.2,.4])draw(t);n++}catch(x){bad.push(k+' '+q.ev+' '+x.message)}Math.random=r;if(used)bad.push(q.ev+' 乱数 '+used)}}}H.opts.calm=0;
  H.audio.se=keep;return {n,bad}}"""
SPELL = "async ()=>{" + HEAD + r"""const bad=[];let n=0;Lab.bare(1);const M=H.magic,X=H.fx;
  const long=async(m,fast,w,neg,num)=>{mode(m);Clock.start(3);H.opts.fast=fast;scene('class');const T=W.ents.filter(e=>e.id!=='fin').slice(0,num);let end=0;const t0=Clock.now;M.launch(W.get('fin'),w,T,neg).then(()=>{end=Clock.now});for(let i=0;i<80&&!end;i++){await Clock.run(16);draw(.016)}return end-t0};
  for(const fast of [0,1])for(const [w,neg,num] of [['ig',0,1],['ruf',1,1],['ak',0,9]]){const a=await long('old',fast,w,neg,num),b=await long('new',fast,w,neg,num);n++;if(!a||a!==b)bad.push(['発動の長さ',w,fast,a,b].join(' '))}
  H.opts.fast=0;const whole=()=>view.getContext('2d').getImageData(0,0,view.width,view.height);
  // 途中で場面が替わる・戦闘が終わる・相手が消える
  for(const [name,at] of [['飛んでいる途中',250],['当たった直後',560]]){mode('new');Clock.start(3);scene('class');const f=W.get('fin'),T=W.ents.filter(e=>e.id!=='fin').slice(0,5);Lab.cast(T.map(e=>e.id),'ig vel',{fly:true,to:T[0].id});for(let i=0;i<at/16;i++){await Clock.run(16);draw(.016)}
    Clock.q=[];X.clear();scene('court');H.opts.calm=1;draw(.3);const a=whole();if(K.hits())bad.push(name+' 着弾が残った');K.clearHits();draw(0);const d=gap(a,whole());n++;if(d[0])bad.push(name+' 画面に残った '+d);H.opts.calm=0}
  for(const at of [250,460,600]){mode('new');Clock.start(3);scene('class');const T=['lotta','nils'].map(W.get);Lab.cast(['lotta','nils'],'ig',{fly:true});for(let i=0;i<at/16;i++){await Clock.run(16);draw(.016)}try{W.drop('lotta');for(let i=0;i<60;i++){await Clock.run(16);draw(.016)}n++}catch(x){bad.push('相手が消える '+at+' '+x.message)}}
  // 画面の部品（DOM）を増やさない。クリックやタッチをさえぎらない
  mode('new');Clock.start(3);scene('class');const count=document.querySelectorAll('*').length,p0=G.pick(800,500,8)?.id;Lab.cast(['lotta'],'lumi tor',{fly:true});for(let i=0;i<20;i++){await Clock.run(33);draw(.033)}n++;if(document.querySelectorAll('*').length!==count)bad.push('部品が増えた');if(G.pick(800,500,8)?.id!==p0)bad.push('選択が変わった');
  // 続けて唱えても、着弾の数は上限を超えない
  Clock.stop();scene('town');for(let i=0;i<40;i++){W.ents.forEach(e=>X.ev(['burn','wet','spark'][i%3],H.objects.impact(e)));draw(.03);if(K.hits()>48)bad.push('着弾が '+K.hits())}n++;for(let i=0;i<40;i++)draw(.06);if(K.hits())bad.push('着弾が消えない');
  return {n,bad}}"""


def show(name, r, bad):
    print(('NG ' if bad else 'OK ') + name, r)
    if bad:
        print('   ', *bad[:12], sep='\n    ')
    return bool(bad)


def run(name, part='0/1', kit=False):
    with lab(view='1280x720', dpr=1, kit=kit) as (p, err):
        if name == 'all':
            i, n = map(int, part.split('/'))
            sets = {}
            path = OUT / 'reach.json'
            if path.exists():
                data = json.loads(path.read_text(encoding='utf-8'))
                for k, v in data.items():
                    rows = (data[v['like']] if 'like' in v else v)['sets']
                    step = max(1, len(rows) // 24)
                    sets[k] = [q[1]['s'] for q in rows[::step]][:26]
            r = p.evaluate(ALL, [ONE, sets, i, n])
            return show(f'全対象 × 状態 {part}', f"{r['n']}コマ" + ('' if sets else '（組み合わせの一覧なし。先に node tools/reach.mjs）'), r['bad'] + err[:3])
        if name == 'face':
            r = p.evaluate(FACE, [int(q) for q in part.split('/')])
            low = [q for q in r if q[2] < .62]
            return show(f'顔が読める {part}', f'{len(r)}通り。目もとの細かさは元の絵の {min(q[2] for q in r)}〜{max(q[2] for q in r)} 倍', low + err[:3])
        r = p.evaluate({'clear': CLEAR, 'pure': PURE, 'modes': MODES, 'ev': EV, 'spell': SPELL}[name], [int(q) for q in part.split('/')])
        return show({'clear': '外すと元へ戻る', 'pure': '状態・選択・法則に触れない', 'modes': '早送り・抑える・大小・反転・途中で消える', 'ev': f'着弾 123 種 {part}', 'spell': '発動の長さ・途中の切り替え'}[name], f"{r['n']}通り" + (f" 乱数を使った回数 {r['random']}" if 'random' in r else ''), r['bad'] + err[:3])


if __name__ == '__main__':
    kit = 'kit' in sys.argv
    args = [a for a in sys.argv[1:] if a != 'kit']
    if args:
        sys.exit(run(*args[:2], kit=kit))
    jobs = [['face', f'{i}/4'] for i in range(4)] + [['all', f'{i}/6'] for i in range(6)] + [['clear', '0/2'], ['clear', '1/2'], ['pure'], ['modes'], *[['ev', f'{i}/4'] for i in range(4)], ['spell']]
    began = time.time()

    def go(j):
        q = subprocess.run([sys.executable, '-B', str(LAB / 'tools' / 'check.py'), *j] + (['kit'] if kit else []), stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding='utf-8')
        print(q.stdout.strip(), f'（{time.time() - began:.0f} 秒まで）', flush=True)
        return q.returncode

    with ThreadPoolExecutor(5) as pool:  # 同時に動かすのは5つまで。空いたら次を始める
        sys.exit(any(list(pool.map(go, jobs))))
