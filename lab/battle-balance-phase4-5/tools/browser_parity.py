# 突きあわせ２：実際のブラウザの本編と、計算用の台を くらべる
#   python tools/browser_parity.py [組ごとの回数=6] [案=V0] [本編の index.html（案を当てた写しを試すとき）]
# 本物の index.html を 使い捨ての記録（プレイヤーの保存には触れない）で開き、同じ初期状態から 同じ手を ボタンで入れ、
# 一巡ごとの体力・声・状態・予告・大きさ・段階と 勝敗を ひと文字ずつ比べる。
import sys,os,json,subprocess,tempfile,time
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); H=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.normpath(os.path.join(H,'..','..','..')); N=sys.argv[1] if len(sys.argv)>1 else '6'; V=sys.argv[2] if len(sys.argv)>2 else 'V0'
PART=[int(x) for x in os.environ.get('PART','0/1').split('/')]; PAGE=sys.argv[3] if len(sys.argv)>3 else os.path.join(ROOT,'index.html'); url='file:///'+os.path.abspath(PAGE).replace('\\','/')
f=os.path.join(tempfile.gettempdir(),f'finn_cases_{V}_{PART[0]}.json'); print(subprocess.run(['node',os.path.join(H,'browser_cases.cjs'),f,N,V],capture_output=True,text=True,encoding='utf-8').stdout.strip())
C=json.load(open(f,encoding='utf-8'))[PART[0]::PART[1]]; DG=open(os.path.join(H,'..','src','digest.cjs'),encoding='utf-8').read().split('module.exports = ')[1].rstrip().rstrip(';')
PLAY=r"""async c=>{
 const B=BOT,W=HV.world,$=s=>document.querySelector(s),sl=ms=>new Promise(r=>setTimeout(r,ms)); const digest=%s;
 const S=HV.newState(); S.exp=c.S.exp; S.words=c.S.words.slice(); S.eq=Object.assign({},c.S.eq); S.items=Object.assign({pan:0,drop:0,kona:0},c.S.items); S.step='zz';
 const PH={drill:'drill',library:'library',kabu:'greenhouse',kaeru:'hill',usagi:'hill',usagi2:'forest',dake:'forest',hino:'gorge',shika:'gorge',yoroi:'ruin1',libra:'ruin2',kage:'free'}, AT={kaeru:'hill',usagi:'hill',usagi2:'hill',dake:'forest',hino:'gorge',shika:'gorge',yoroi:'ruin1',libra:'ruin2',kage:'forest'}, ST={drill:'d1',library:'l3',kabu:'g2'};
 S.phase=c.id.startsWith('axel')?(c.id==='axel0'?'library':'free'):PH[c.id]; Object.assign(S.f,{crossed:1,ruinlit:1,selAsk:1,shikaTalk:1},c.S.ami?{ami:1}:{}); HV.S=S;
 let end=null,res=null,last=null; const c0=HV.battle.create; HV.battle.create=q=>(last=c0(q)); const f0=HV.fight.start; HV.fight.start=async q=>{const r=await f0(q);res=r;end=digest(last);return r};
 let go; if(c.id.startsWith('axel')){const n=+c.id.slice(4);S.f.duelN=n;if(n)S.side.duel=2;W.build('court');go=HV.sides.talk(W.get('axel'))} else if(ST[c.id]) go=HV.story.steps.find(s=>s.id===ST[c.id]).retry(); else {W.build(AT[c.id]);go=HV.play.battle(c.id)}
 Promise.resolve(go).catch(e=>{window.__e=String(e&&e.stack||e)}); const t0=performance.now(); let i=0,direct=0,why='';
 const fail=m=>{why=m}; const wait=async()=>{let ok=0;for(;;){if(window.__e)throw new Error(window.__e);if(res)return 'end';if($('#over [data-r]'))return 'lose';if(W.fighting&&!HV.busy()&&HV.bt&&!HV.bt.over){if(++ok>1)return 'turn'}else ok=0;if(performance.now()-t0>50000)throw new Error('時間切れ '+c.id+' '+i+' '+JSON.stringify([HV.lock,W.fighting,$('#over').innerText.slice(0,60)]));await sl(4)}};
 for(;;){ if(c.res==='stuck'&&i>=c.acts.length){await sl(1500);res=HV.lock&&W.fighting&&!$('#over [data-r]')?'stuck':'?';break} const w=await wait(); if(w!=='turn'){ if(w==='lose'){res='lose';end=digest(last);$('#over [data-r="2"]')?.click()} break }
  let d=digest(HV.bt); if(i&&d===c.states[i-1])i--; // 会話に さえぎられて 届かなかった手は、もう一度
  for(let z=0;z<150&&d!==c.states[i]&&!res;z++){await sl(20);if(HV.bt)d=digest(HV.bt)} // 段階移行の語りの とちゅうなら、終わるまで待つ
  if(d!==c.states[i]){fail(`${i+1}手目のまえ\n  画面 ${d}\n  計算 ${c.states[i]}`);break}
  const a=c.acts[i++], n0=HV.bt.turn, took=()=>res||HV.busy()||!HV.bt||HV.bt.turn!==n0||$('#over [data-r]');
  for(let z=0;a.stance&&HV.bt.stance!==a.stance&&z<40;z++){$('[data-s=party]').click();await sl(8);$(`#over [data-i=${a.stance}]`)?.click();await sl(8)}
  for(let z=0;z<40;z++){ // 開幕の会話の すきまで まだ番が来ていないときは、押しなおす
   if(a.k==='cast'){ const w=a.sp.who.id||a.sp.who.sel; let ok=0; try{ok=await B.cast(w,a.sp.fx,a.sp.to)}catch(e){} if(!ok&&!took()){if(!z)direct++;HV.ui.clearSpell();HV.fight.cast(a.sp)} }
   else if(a.k==='breath') $('[data-s=breath]').click(); else if(a.k==='item'){$('[data-s=item]').click();await sl(8);$(`#over [data-i=${a.i}]`)?.click()} else if(a.k==='flee'){$('[data-s=flee]').click();await sl(8);$('#over [data-y]')?.click()}
   if(took())break; await sl(25); if(took())break; }
  await sl(6); }
 const t1=performance.now(); while(W.fighting&&performance.now()-t1<8000)await sl(5); HV.fight.start=f0; HV.battle.create=c0;
 if(!why&&res!==c.res)fail(`勝敗 画面=${res} 計算=${c.res}`); if(!why&&c.end&&end!==c.end)fail(`終わり\n  画面 ${end}\n  計算 ${c.end}`);
 return {why,turns:i,direct,res};
}"""%DG
def work(k):
    out=[]
    with sync_playwright() as p:
        b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
        pg=None
        for c in C[k::JOBS]:
            er=[]
            if not pg: pg=b.new_page(viewport={'width':800,'height':480})
            pg.on('pageerror',lambda e:er.append(str(e)))
            try: pg.goto(url); pg.evaluate("()=>{HV.auto=1;HV.autoPick=0;HV.speed=400;HV.noSave=1;const s=HV.newState();s.step='zz';s.phase='free';s.f.in_zz=1;s.exp=215;HV.S=s;HV.begin(HV.S)}"); time.sleep(.15); pg.add_script_tag(path=os.path.join(ROOT,'tools','bot.js')); r=pg.evaluate(PLAY,c)
            except Exception as e: r={'why':'例外 '+str(e)[:600],'turns':0,'direct':0,'res':None}
            if er and not r['why']: r['why']='画面の誤り '+er[0][:300]
            out.append((c,r))
            if r['why']: pg.close(); pg=None
        b.close()
    return out
JOBS=5; t0=time.time()
with ThreadPoolExecutor(JOBS) as ex: R=[q for l in ex.map(work,range(JOBS)) for q in l]
bad=[q for q in R if q[1]['why']]
for c,r in bad[:6]: print('✗',c['id'],'#',c['n'],c['grow'],r['why'])
t={}
for c,r in R: t[r['res']]=t.get(r['res'],0)+1
print(('✗' if bad else '✓'),f"ブラウザとの突きあわせ {V}：{len(R)}戦・{sum(r['turns'] for _,r in R)}手、ちがい {len(bad)}件（盤のボタンで組めず 直接わたした手 {sum(r['direct'] for _,r in R)}）　結果 {t}　{time.time()-t0:.0f}秒")
sys.exit(1 if bad else 0)
