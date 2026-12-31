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
A.add_argument('--url',default=(ROOT/'index.html').as_uri())
args = A.parse_args()
out = Path(tempfile.gettempdir())/'winter-battle'
out.mkdir(parents=True,exist_ok=True)
width,height = map(int,args.size.split('x'))
touch = width <= 1180

# 入口・報酬は本編のまま。対戦を独立に再現し、通しプレイとは区別する。
START = """async id=>{
 const H=HV,C=Ch2,f=C.fights[id],s=C.carry(H.newState());
 const i=Object.keys(C.fights).indexOf(id);
 s.exp=[500,560,640,730,830,960,1080,1300][i]||2600;
 s.eq={staff:i>=6?'kage':'inazuma',robe:i>=7?'hofu':'seifuku',charm:'ring'};
 s.bag=['mebae','seifuku','ring','kage','inazuma','hofu'];
 s.coin=200; s.items.hoshi=2; s.items.cookie=1;
 s.words=i<5?C.MUST.slice():f.must?C.MUST.concat('mira'):H.WORD_ORDER.slice();
 s.tags=i?C.TAGS.filter(k=>k!=='nils'||i>=7):[];
 s.slots=i>=3?['pupilB']:[]; s.hist=[{sel:0,fx:['sana']},{sel:0,fx:['ami']}];
 s.place=f.at;s.step=C.parts().find(x=>x.fight===id)?.id||'xx';
 s.phase=C.scenes.find(x=>x.parts.some(p=>p.id===s.step)).ph;
 Object.assign(s.f,{in_m2:i>=3,tagbook:i>0,help_oke:1,skill_nobashi:i>=4,skill_nanori:i>=8,watchTip:1,selAsk:1});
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

def gear_sheet():
    counts=p.evaluate("""()=>{
      const H=HV,I=WinterIcons,s=H.S,f=H.world.get('fin'),keys=Object.keys(Ch2.forge.best);
      const cv=document.createElement('canvas'),c=cv.getContext('2d');
      cv.width=keys.length*200;cv.height=3*335;cv.id='gear-test';
      document.body.append(cv);cv.style='position:fixed;inset:0;z-index:99999;width:100%;height:100%;background:#d9eef4';
      c.fillStyle='#d9eef4';c.fillRect(0,0,cv.width,cv.height);
      const mods=s.mods,{staff,forge}=I,n=[0,0];
      I.staff=(...a)=>{n[0]++;staff(...a)};I.forge=(...a)=>{n[1]++;forge(...a)};
      try {
        for(const [i,k] of keys.entries())for(let j=0;j<3;j++){
          s.mods={[k]:j};
          const fin={...f,staff:H.gear.EQ[k].look,robe:['cape','sail','snow'][j]};
          c.save();c.translate(100+i*200,315+j*335);const scale=285/H.castArt.dim(fin)[1];
          c.scale(scale,scale);const tip=H.castArt.draw(c,fin,0,{});
          if(!Number.isFinite(tip?.x+tip?.y))throw Error('杖頭 '+k);
          c.restore();
        }
      }finally{s.mods=mods;I.staff=staff;I.forge=forge;}
      return n;
    }""")
    assert counts==[6,12],counts
    if args.shots:
        import base64
        (out/(args.size+'-staff.png')).write_bytes(base64.b64decode(p.evaluate(
            "document.querySelector('#gear-test').toDataURL().split(',')[1]")))
    p.evaluate("document.querySelector('#gear-test').remove()")

def play(key):
    p.evaluate(START,key)
    tried=0
    for num in range(75):
        p.wait_for_function(READY)
        res=p.evaluate("window.result")
        if res:
            assert res in ('win','lose'),res
            assert p.evaluate("id=>!!HV.S.f['f_'+id]",key)
            if key=='snowball':
                assert p.evaluate("HV.F('snowball_odile')")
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
            b=p.evaluate("""()=>{const H=HV,F=H.fight;
              const bars=H.bt.ents.filter(e=>e.max&&!e.gone).map(e=>F.labelBox(e)).filter(Boolean);
              return {n:H.S.words.length,tiles:document.querySelectorAll('.tiles .tile').length,
                labels:bars.length,collisions:bars.reduce((n,q,i)=>n+bars.slice(i+1).filter(r=>Math.abs(q.x-r.x)<q.half+r.half&&q.top<r.y&&r.top<q.y).length,0)};}""")
            assert b['tiles']==b['n'],b
            if b['collisions']: print('予告の重なり',key,b)
        if key=='katappo':
            tap('[data-w="vel"]');stage('katappo1');stage('katappo2');tap('#panel .cast')
        elif key=='mogomogo':
            who,name=p.evaluate("()=>{const f=HV.battle.foes(HV.bt)[0];return [f.id,f.m.to]}")
            tap('[data-w="vel"]');stage(who);tap('[data-names="to"]')
            tap('[data-tag="'+name+'"]');tap('#panel .cast')
        elif key=='tsurara':
            tap('[data-w="ak"]');stage('env0');tap('#panel .cast')
        elif key=='karasu':
            tap('[data-w="mira"]');stage('env0');tap('[data-letter="lumi"]')
            tap('[data-condition]');tap('[data-cond="non"]');tap('[data-cond="ami"]');tap('[data-accept]');shot('copy');tap('#panel .cast')
        elif key=='brun1' and not num:
            tap('[data-names="who"]');shot('book');tap('[data-call="pupilB"]')
        elif key=='yubikiri' and p.evaluate("!!HV.bt.canName"):
            tap('[data-s="party"]');shot('room');tap('[data-i="command"]')
        elif key=='snowball' and p.evaluate("HV.bt.turn<3"):
            tap('[data-s="breath"]')
        elif key=='snowball':
            tap('[data-w="vel"]');stage('env1');stage('odile');tap('#panel .cast')
        elif key=='korobi':
            tap('[data-w="vel"]');stage('korobi1');tap('[data-names="to"]');tap('[data-tag="pupilA"]');tap('#panel .cast')
        else:
            p.evaluate("auto53battle()")
        p.wait_for_timeout(25)
        assert not errors,errors
        if key not in ('brun1','kagami'):
            assert p.evaluate("t=>window.result||HV.busy()||!HV.bt||HV.bt.turn!==t",old),key
    raise RuntimeError('手数超過 '+key)

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    print('Edge',browser.version,args.size,flush=True)
    p=browser.new_page(viewport={'width':width,'height':height},has_touch=touch)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e.stack)))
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
        p.evaluate("()=>{HV.S.step='xx';HV.S.phase='after';HV.winterFight.shop('uncle')}")
        tap('[data-forge="mebae"]');tap('[data-do]')
        p.wait_for_function('()=>!HV.busy()')
        assert p.evaluate("HV.S.mods.mebae===1&&HV.S.items.hoshi===1")
        p.evaluate("()=>{HV.winterFight.shop('uncle')}")
        shot('forge');tap('[data-e="tsurara"]')
        assert p.evaluate("HV.S.bag.includes('tsurara')&&HV.S.coin>=0")
        tap('#over .x');p.evaluate("()=>{HV.winterFight.shop('hanne')}")
        tap('[data-i="toji"]');p.wait_for_function('()=>!HV.busy()')
        assert p.evaluate("HV.F('help_hanne')&&HV.S.items.toji>0")
        gear_sheet()
        assert not errors,errors
        print('店・鍛冶・杖の描画 合格',flush=True)
    except Exception:
        print(errors[:4],flush=True)
        print(p.evaluate("()=>[window.result,window.HV?.S?.step,HV.bt?.turn,HV.lock,HV.sp?.who,HV.sp?.fx,HV.sp?.to,document.body.innerText.slice(-340)]"),flush=True)
        p.screenshot(path=out/'error.png')
        raise
    finally:
        browser.close()
