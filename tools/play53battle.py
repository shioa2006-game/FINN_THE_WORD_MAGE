# 第二章の全対戦を本編の Edge で再現する。専用プロファイルで保存しない。
# python -B tools/play53battle.py [対戦ID…] [--size 1024x768] [--shots]
import argparse
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
A = argparse.ArgumentParser()
A.add_argument('ids', nargs='*')
A.add_argument('--size',default='1366x768')
A.add_argument('--shots',action='store_true')
A.add_argument('--rich',action='store_true')
A.add_argument('--hands',choices=['peace','half','left','right','both'],default='peace')
A.add_argument('--meter',action='store_true')
A.add_argument('--other',action='store_true',help='雪合戦の敗北、配達しない勝利、つかまりと飛行、反射解除も試す')
A.add_argument('--nanori',action='store_true',help='中庭で手本を見た状態で、名のりの予約・取消・再使用と反射を検査')
A.add_argument('--url',default=(ROOT/'index.html').as_uri())
args = A.parse_args()
out = Path(tempfile.gettempdir())/'winter-battle'
out.mkdir(parents=True,exist_ok=True)
width,height = map(int,args.size.split('x'))
touch = width <= 1180

# 入口・報酬は本編のまま。対戦を独立に再現し、通しプレイとは区別する。
START = """async ([id,rich,other,nanori])=>{
 const H=HV,C=Ch2,f=C.fights[id],s=C.carry(H.newState());
 const i=Object.keys(C.fights).indexOf(id);
 s.exp=([500,545,615,699,787,887,1047][i]||2190)+(rich?432:0);
 s.eq={staff:i>=5?'kage':'inazuma',robe:i>=6?'hofu':rich?'koke':'seifuku',charm:'ring'};
 s.bag=['mebae','seifuku','ring','kage','inazuma','hofu'];
 s.coin=200;
 if(nanori) s.f.skill_nanori=s.f.skill_nobashi=1;
 s.words=(rich?H.WORD_ORDER.filter(k=>k!=='mira'):C.MUST.slice()).concat(i<3?[]:['mira']);
 s.tags=i?(i>=7?C.TAGS.slice():['pupilB','lotta','fin'].concat(i>=6?['nils']:[])):[];
 s.hist=other?[{sel:0,fx:Array(9).fill('tor')},{sel:0,fx:['ig']}]:[{sel:0,fx:['sana']},{sel:0,fx:['ami']}];
 s.place=f.at;s.step=C.parts().find(x=>x.fight===id)?.id||'xx';
 s.phase=C.scenes.find(x=>x.parts.some(p=>p.id===s.step)).ph;
 Object.assign(s.f,{tagbook:i>0,inkMira:i>=3,watchTip:1,selAsk:1,day:i+1});
 H.ui.clearSpell();H.world.place='';H.world.scene=null;H.$('#toast').replaceChildren();H.$('#log').replaceChildren();
 H.$('.tst.victory')?.click();H.chapters.select(s);H.S=s;H.play.undo=[];
 await H.play.enter(f.at,{fresh:true,noTitle:true,quick:true,noStory:true});
 window.result='';window.count=0;
 H.hold(()=>H.winterFight.start(id)).then(r=>window.result=r).catch(e=>{window.result=e.stack;});
}"""
READY = "()=>window.result||document.querySelector('#over.on [data-r]')||(HV.world.fighting&&HV.bt&&!HV.bt.over&&!HV.busy())"
# 一部は実際に指で盤上を押し、他の巡は同じ詠唱の入口へ操作を渡す。
def tap(sel):
    q=p.locator(sel)
    if touch: q.tap()
    else: q.click()

def stage(key):
    x,y = p.evaluate("""key=>{const g=HV.stage,u=HV.world.get(key),v=g.body(u);
      const q=g.screen(v.cx,v.cy);return [q.x,q.y];}""",key)
    if height>width:
        x,y=width-y,x
    if touch: p.touchscreen.tap(x,y)
    else: p.mouse.click(x,y)

def shot(key):
    if args.shots:
        p.wait_for_timeout(120)
        p.screenshot(path=out/(args.size+'-'+key+'.png'))

def play(key):
    p.evaluate(START,[key,args.rich,args.other,args.nanori])
    tried=0
    opened=False
    for num in range(75):
        p.wait_for_function(READY)
        res=p.evaluate("window.result")
        if res:
            assert res in ('win','lose'),res
            assert p.evaluate("id=>!!HV.S.f['f_'+id]",key)
            if key=='snowball':
                if args.other:
                    assert res=='lose' and p.evaluate("HV.F('l_snowball')&&HV.S.exp===500+"+str(432 if args.rich else 0)+"+45")
                else: assert p.evaluate("HV.F('snowball_morten')")
            if key=='mogomogo':
                assert p.evaluate("!!HV.F('voice_sent')")!=args.other
            if key in ('yubikiri','kagami') and not args.other:
                calm=args.hands=='peace' or key=='yubikiri' and args.hands=='half'
                assert p.evaluate("k=>!!HV.F('c_'+k)",key)==calm,(key,args.hands)
            if key=='yubikiri' and args.hands=='peace':
                assert num==2 and p.evaluate("HV.fight.last.every(q=>q.g==='calm')"),num
            if key=='yubikiri' and args.hands=='both':
                assert not opened and p.evaluate("HV.fight.last.every(q=>q.g==='ko')")
            print(key,res,num,'手','手助け',tried,flush=True)
            return
        if p.locator('#over.on [data-r]').count():
            assert tried < 2,key
            tried+=1
            tap('[data-r="3"]')
            continue
        old=p.evaluate("HV.bt.turn")
        if not num:
            shot(key)
            if args.meter:
                print('描画',key,p.evaluate('''async()=>{
                  const H=HV;
                  const dt=[];
                  let t=await new Promise(requestAnimationFrame);
                  for(let i=0;i<60;i++){
                    const now=await new Promise(requestAnimationFrame);
                    dt.push(now-t);
                    t=now;
                  }
                  dt.sort((a,b)=>a-b);
                  return {hz:(60000/dt.reduce((a,v)=>a+v)).toFixed(1),median:dt[29].toFixed(1),p95:dt[56].toFixed(1),quality:H.stage.quality};
                }'''),flush=True)
            b=p.evaluate("""()=>{const H=HV,F=H.fight;
              const bars=H.bt.ents.filter(e=>e.max&&!e.gone).map(e=>F.labelBox(e)).filter(Boolean);
              return {n:H.S.words.length,tiles:document.querySelectorAll('.tiles .tile').length,
                labels:bars.length,collisions:bars.reduce((n,q,i)=>n+bars.slice(i+1).filter(r=>Math.abs(q.x-r.x)<q.half+r.half&&q.top<r.y&&r.top<q.y).length,0)};}""")
            assert b['tiles']==b['n'],b
            if b['collisions']: print('予告の重なり',key,b)
        if key=='yubikiri' and not opened and p.evaluate("HV.battle.foes(HV.bt).length===1"):
            if args.shots: p.wait_for_timeout(950)
            shot('open'+args.hands)
            opened=True
        if args.nanori and not tried and ((key=='brun2' and old<=4) or (key=='kagami' and old==2)):
            tap('[data-s="party"]')
            button=p.locator('[data-i="nils"]')
            shot('nanori-'+key+'-'+str(old))
            if key=='brun2' and old in (1,4):
                assert button.is_enabled()
                tap('[data-i="nils"]')
                if old==1:
                    tap('[data-s="party"]')
                    assert 'よやく' in button.inner_text()
                    tap('[data-i="nils"]')
                    assert p.evaluate('!HV.bt.request.nils && !HV.bt.nextNanori')
                    tap('[data-s="party"]')
                    tap('[data-i="nils"]')
                assert p.evaluate('HV.bt.request.nils==="nanori"')
            else:
                assert button.is_disabled()
                expected='唱えた本人' if key=='kagami' else f'あと {4-old}巡'
                assert expected in button.inner_text(),button.inner_text()
                tap('[data-i="fight"]')
        if args.other and key=='snowball':
            if old==1:
                tap('[data-s="party"]');tap('[data-i="watch"]')
            tap('[data-s="breath"]')
        elif args.other and key in ('katappo','mogomogo','karasu'):
            p.evaluate('''()=>{const H=HV,b=H.bt,u=H.battle.foes(b)[0],Q=H.sp;
                H.ui.clearSpell();
                if (b.voice<4 || b.eaten.ig&&b.eaten.tor) return H.fight.side('breath');
                const w=b.eaten.ig?'tor':b.eaten.tor?'ig':b.turn%2?'ig':'tor';
                Q.who={id:u.id};Q.fx=[w,w,w,w];
                H.ui.refresh();H.play.cast();
            }''')
        elif args.other and key=='tsurara' and old==1:
            assert p.evaluate("Ch2.rules.find(HV,HV.bt,{sel:['ruf']}).length===2")
            tap('[data-w="ruf"]');stage('tsurara1');tap('#panel .cast')
        elif args.other and key=='tsurara':
            assert p.evaluate("Ch2.rules.find(HV,HV.bt,{sel:['ruf']}).length===4")
            shot('fly')
            tap('[data-w="ak"]');stage('env0');tap('#panel .cast')
        elif args.other and key=='kagami' and old==1:
            tap('[data-w="tor"]');stage('kagami1');tap('#panel .cast')
        elif args.other and key=='kagami' and old==2:
            assert p.evaluate("HV.world.get('kagami1').m.copy[0]==='tor'")
            shot('tor')
            tap('[data-w="non"]');tap('[data-w="mira"]');stage('kagami1');tap('#panel .cast')
        elif key=='katappo':
            tap('[data-w="vel"]');stage('katappo1');stage('katappo2');tap('#panel .cast')
        elif key=='mogomogo':
            who,name=p.evaluate("()=>{const f=HV.battle.foes(HV.bt)[0];return [f.id,f.m.to]}")
            tap('[data-w="vel"]');stage(who);tap('[data-names="to"]')
            tap('[data-tag="'+name+'"]');tap('#panel .cast')
        elif key=='tsurara':
            tap('[data-w="ak"]');stage('env0');tap('#panel .cast')
        elif key=='karasu':
            tap('[data-w="mira"]');stage('env0');tap('[data-letter="lumi"]')
            tap('[data-condition]');tap('[data-cond="ruf"]');tap('[data-accept]');shot('copy');tap('#panel .cast')
        elif key=='yubikiri' and args.hands=='both':
            assert args.rich, '両手を同時に選ぶグランを使うため --rich を指定する'
            if old==1:
                tap('[data-s="party"]');tap('[data-i="watch"]')
            assert p.evaluate('''()=>{const H=HV,b=H.bt,q=H.sp;
              const hands=H.battle.foes(b);
              if(hands.length!==2 || hands[0].hp!==hands[1].hp) return false;
              H.ui.clearSpell();
              if(b.voice<8){H.fight.side('breath');return true;}
              if(H.world.get('fin').hp<48){
                 q.who={id:'fin'};q.fx=['sana','sana','sana'];
              }else{
                 q.who={sel:['gran']};
                 q.fx=b.turn%2?['non','sana','non','sana','non','sana']:['tor','non','sana','non','sana','non','sana'];
              }
              H.ui.refresh();H.play.cast(); return true;
            }''')
        elif key=='yubikiri' and (args.hands=='peace' or args.hands=='half' and p.evaluate("!!HV.bt.canName")):
            tap('[data-s="party"]');shot('room'+str(old))
            want='紙の字を 読む' if not p.evaluate("!!HV.bt.canName") else '部屋の名を 告げる'
            assert want in p.locator('[data-i="command"]').inner_text()
            tap('[data-i="command"]')
        elif key=='snowball':
            if old==1:
                assert p.evaluate("Ch2.rules.find(HV,HV.bt,{sel:['ruf']}).length===3")
                p.evaluate("auto53battle()")
            elif old==2:
                shot('rolling')
                assert p.evaluate("!Ch2.rules.find(HV,HV.bt,{sel:['ruf']}).length")
                tap('[data-w="ruf"]');stage('bigSnow');tap('#panel .cast')
            elif old==3:
                if args.shots:
                    p.wait_for_timeout(2300)
                    p.evaluate("HV.auto=false")
                shot('morten')
                tap('[data-w="vel"]');stage('bigSnow');stage('morten');tap('#panel .cast')
                if args.shots:
                    p.wait_for_function("()=>!HV.$('#talk').hidden&&HV.world.get('morten')?.snowHat")
                    p.wait_for_timeout(500)
                    shot('hat')
                    p.evaluate("()=>{HV.auto=true; HV.ui._next();}")
            else:
                raise RuntimeError('雪合戦で先生に届かない')
        elif key=='yubikiri':
            if args.hands=='left' and old==1:
                tap('[data-w="nil"]');stage('yubikiriL1');tap('#panel .cast')
            else:
                if args.hands=='left' and old==2: shot('shadow')
                p.evaluate("hands=>auto53battle(hands)",args.hands)
        elif key=='kagami':
            if old in (2,3): shot('returned' if old==2 else 'warp')
            p.evaluate("hands=>auto53battle(hands)",args.hands)
        elif key=='korobi':
            tap('[data-w="vel"]');stage('korobi1');tap('[data-names="to"]');tap('[data-tag="pupilA"]');tap('#panel .cast')
        else:
            p.evaluate("auto53battle()")
        p.wait_for_timeout(25)
        assert not errors,errors
        if key!='kagami':
            assert p.evaluate("t=>window.result||HV.busy()||!HV.bt||HV.bt.turn!==t",old),key
    raise RuntimeError('手数超過 '+key)

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    print('Edge',browser.version,args.size,flush=True)
    p=browser.new_page(viewport={'width':width,'height':height},has_touch=touch)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e.stack)))
    p.on('requestfailed',lambda r:errors.append(str(r.url)))
    p.set_default_timeout(12000)
    try:
        p.goto(args.url)
        p.add_script_tag(path=str(ROOT/'tools/auto53battle.js'))
        p.wait_for_timeout(400)
        assert not errors,errors
        p.evaluate("""async()=>{HV.noSave=true; HV.auto=true; HV.speed=100;
          const s=HV.newState();s.step='zz';s.phase='free';s.place='court';s.words=Ch2.MUST.slice();
          await HV.begin(s);}""")
        for key in args.ids or p.evaluate("Object.keys(Ch2.fights)"):
            play(key)
        assert not errors,errors
        print('全戦終了',flush=True)
    except Exception:
        print(errors[:4],flush=True)
        print(p.evaluate("()=>[window.result,window.HV?.S?.step,HV.bt?.turn,HV.lock,HV.sp?.who,HV.sp?.fx,HV.sp?.to,document.body.innerText.slice(-340)]"),flush=True)
        p.screenshot(path=out/'error.png')
        raise
    finally:
        browser.close()
