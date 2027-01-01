"""第二章の序盤（霜の窓・雪玉・先生・最初の名札集め）を専用の Edge で操作し、別解・順番・保存と再開を確かめる。
python -B tools/opening512.py [window|throw|teacher|tags|order|saves|old …] [--size 844x390]
セーブは毎回まっさらな専用の入れ物に作る。遊ぶ人の記録には触れない。"""
import argparse
import json
import sys
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'lab/visual-phase5-3-a2/tools'))
from room import local
PARTS=['window','throw','teacher','tags','order','saves','old']
A=argparse.ArgumentParser()
A.add_argument('parts',nargs='*')
A.add_argument('--size',default='1366x768')
args=A.parse_args()
want=args.parts or PARTS
assert set(want)<=set(PARTS),want
width,height=map(int,args.size.split('x'))
touch=width<=1180
errors=[]

# 章の途中の記録を正規の置き場へ書き、表紙の「つづき」から入る。in_… を付けなければ導入の場面から始まる。
LAND="""([step,place,flags,more])=>{
  const H=HV,S=Ch2.carry({...H.newState(),phase:'free',step:'zz'});
  S.v=1;S.ch=2;S.step=step;S.phase=Ch2.part(step).ph;S.place=place;S.exp=620;S.words=Ch2.MUST.slice();
  S.f.sel=1;
  if(Ch2.order(step)>Ch2.order('w3c'))S.f.tagbook=1;
  for(const k of flags)S.f[k]=1;
  Object.assign(S,more);
  H.noSave=true;
  const key=HV.SAVE_KEY.replace(/v1$/,'');
  localStorage.setItem(key+'ch2',JSON.stringify(S));localStorage.setItem(key+'last','2');}"""

def ready(): p.wait_for_function('HV.S.ch===2 && !HV.busy() && !HV.world.fighting')
def turn(n): p.wait_for_function("n=>HV.world.fighting&&HV.bt?.turn===n&&!HV.busy()",arg=n)
def go(speed=60): p.evaluate("n=>{HV.auto=1;HV.speed=n;HV.opts.bgm=HV.opts.se=0}",speed)
def land(step,place,*flags,fight=False,**more):
    p.evaluate(LAND,[step,place,list(flags),more]); resume(fight)
def hit(q):
    n=p.locator(q).first; n.wait_for()
    n.tap() if touch else n.click()
def select(id): p.evaluate("k=>{HV.ui.clearSpell();HV.onStage(HV.world.get(k))}",id)
def sign(id): select(id); hit('#card [data-a=signature]'); ready()
def cast(id,fx,to=None):
    p.evaluate("""([id,fx,to])=>{HV.ui.clearSpell();Object.assign(HV.sp,{who:{id},fx:fx.split(' '),to});HV.ui.refresh();
      const b=document.querySelector('#panel .cast');if(b.dataset.no)throw Error(b.dataset.no)}""",[id,fx,to])
    hit('#panel .cast'); ready()
def resume(fight=False):
    """実際に読み込み直し、表紙の「つづき」から戻る。"""
    p.reload(); p.wait_for_function("window.HV&&HV.flow&&HV.flow.ready()"); go(); hit('[data-g=cont]')
    if fight: turn(1); return
    ready()
    assert not p.locator('#over.on').count(),p.locator('#over.on').inner_text()[:80]
def at(): return p.evaluate("[HV.S.step,HV.world.place]")
def tags(): return p.evaluate("HV.S.tags")
def marks(): return p.evaluate("HV.world.ents.filter(e=>e.mark==='!').map(e=>e.id).sort()")
def goal(): return p.evaluate("HV.$('#where').innerText.replace(/\\s/g,'')")
def actions(id):
    select(id); return p.evaluate("[...document.querySelectorAll('#card [data-a]')].map(b=>b.textContent.replace(/\\s/g,''))")
def window():
    for fx in ('ig','non ak','nil'):
        land('w1','lounge','in_w1'); assert '霜をとかして' in goal(),goal()
        assert not p.evaluate("!!HV.world.get('snowdoor')")
        cast('frostpane','ak'); assert at()[0]=='w1','アクで 解けた'
        cast('frostpane','sana'); assert at()[0]=='w1'
        cast('frostpane',fx)
        assert p.evaluate("HV.F('snowout')&&HV.F('seen_frost')&&HV.F('read_tildaletter')&&HV.F('ok_w1')"),fx
        assert at()[0]=='w2',(fx,at())
        # とけた窓に字が残り、三つの手がかりの一つとして数えられる
        assert p.evaluate("HV.S.sight.mira?.includes('frostpane')"),fx
        print('窓',fx,at(),p.evaluate("(HV.onStage(HV.world.get('frostpane')),document.querySelector('#card').innerText.replace(/\\s+/g,' '))")[:70] if at()[1]=='lounge' else '',flush=True)

def throw():
    """投げてから当たるまでと、窓の霜がとけるまでを実時間で計る。設定ごとに同じ台詞へ続く。"""
    TIME="""async ([cue,calm,fast])=>{const H=HV;H.speed=1;H.opts.calm=calm;H.opts.fast=fast;
      const a=H.world.get('axel')||{},f=H.world.get('fin'),pose=()=>JSON.stringify([f.x,f.y,a.flip,a.mood,f.mood,f.winterPose,f.winterStart]);
      const was=pose(),t=performance.now();await H.winter.cue(cue);const ms=performance.now()-t,now=pose();
      H.illustrations.lineFrame=null;H.opts.calm=H.opts.fast=0;H.speed=60;
      if(was!==now)throw Error('姿が戻らない '+was+now);return ms}"""
    limit={'snowthrow':{'通常':(2000,3200),'短縮':(700,1900),'演出軽減':(900,3000),'両方':(300,1700)},
           'frost':{'通常':(2000,3600),'短縮':(700,1900),'演出軽減':(900,3600),'両方':(300,1900)}}
    for name,cue,step,place in (('投球','snowthrow','w2','court'),('窓','frost','w1','lounge')):
        land(step,'lounge','in_'+step)
        # 場面や戦いを始めずに、その場所だけを開く
        p.evaluate("k=>HV.play.enter(k,{noStory:1,noTitle:1,quick:1})",place); ready()
        for mode,calm,fast in (('通常',0,0),('短縮',0,1),('演出軽減',1,0),('両方',1,1)):
            ms=p.evaluate(TIME,[cue,calm,fast]); print(name,mode,round(ms),'ms',flush=True)
            low,high=limit[cue][mode]; assert low<=ms<=high,(name,mode,ms)

TEACHERS="HV.world.ents.filter(e=>['morten','odile'].includes(e.kind)&&!e.gone).map(e=>e.kind)"
def fight(until):
    """雪合戦の途中の記録から入り、until 巡目まで 呼吸だけで進める。"""
    land('w2','court','in_w2',fight=True)
    # 決着のあと、手袋の場面で先生が何人いるかを控える
    p.evaluate("""()=>{window.seen=[];const old=HV.winter.cue;HV.winter.cue=async(...a)=>{const r=await old(...a);if(a[0]==='mortenIn')seen.push("""+TEACHERS+""".join());return r}}""")
    for n in range(2,until+1):
        p.evaluate("()=>{HV.fight.side('breath')}"); turn(n)
def after(name,hat,lose=False):
    p.wait_for_function("HV.S.step==='w3'&&!HV.busy()")
    got=p.evaluate("[HV.F('f_snowball'),HV.F('snow_morten'),HV.F('snowball_morten'),HV.F('l_snowball'),HV.F('seen_ice'),HV.F('snow_odile')].map(x=>!!x)")
    assert got==[True,True,hat,lose,True,False],(name,got)
    print(name,at(),'手袋の場面の先生',p.evaluate("seen"),flush=True); assert p.evaluate("seen")==['morten']
def teacher():
    fight(2); assert p.evaluate(TEACHERS)==[],'三巡目より前に いる'
    # 先生が来る前に勝つ
    p.evaluate("""()=>{const q=HV.bt.ents.filter(e=>e.side==='e');q.slice(1).forEach(e=>{e.hp=0;e.gone='ko'});q[0].hp=1;HV.ui.clearSpell();
      Object.assign(HV.sp,{who:{id:q[0].id},fx:['tor']});HV.ui.refresh();document.querySelector('#panel .cast').click()}""")
    after('二巡目で勝ち',False)
    fight(3); assert p.evaluate(TEACHERS)==['morten'] and p.evaluate("HV.F('snow_morten')")
    p.evaluate("""()=>{const s=HV.bt.ents.find(e=>e.d.snowShot&&!e.gone);HV.ui.clearSpell();
      Object.assign(HV.sp,{who:{id:s.id},fx:['vel'],to:HV.bt.ents.find(e=>e.kind==='morten').id});HV.ui.refresh();document.querySelector('#panel .cast').click()}""")
    after('先生に当てて決着',True)
    fight(3); p.evaluate("()=>{HV.bt.ents.filter(e=>e.side==='p').forEach(e=>e.hp=1);HV.fight.side('breath')}")
    for _ in range(12):
        p.wait_for_function("document.querySelector('#over.on [data-r]')||HV.S.step==='w3'||HV.world.fighting&&!HV.busy()")
        if at()[0]=='w3' or p.locator('#over.on [data-r]').count(): break
        p.evaluate("()=>{HV.bt.ents.filter(e=>e.side==='p').forEach(e=>e.hp=Math.min(e.hp,1));HV.fight.side('breath')}"); p.wait_for_timeout(150)
    if p.locator('#over.on [data-r]').count(): print('負けた画面',p.locator('#over.on').inner_text().replace('\n',' ')[:90]); p.locator('#over.on [data-r]').last.click()
    after('負けて進む',False,True)
    print('先生は どの決着でも 一人',flush=True)

def naming():
    land('w4','lounge','in_w4',tags=['pupilB'])
    p.evaluate("()=>{HV.ui.clearSpell();HV.ui.refresh()}")
    hit('.who [data-names=who]'); hit('[data-tag=pupilB]'); hit('.tile[data-w=ruf]'); hit('#panel .cast'); ready()
    assert p.evaluate("HV.F('okeReply')") and at()==['w4','lounge'] and tags()==['pupilB'],(at(),tags())
def tags_():
    naming()
    assert marks()==['fin','lotta'],marks(); assert 'フィンとロッタの名札も' in goal(),goal()
    # 先にニルスへ頼んでも、空欄の場面は始まらない
    sign('nils'); assert not p.evaluate("HV.F('nilsBlank')") and tags()==['pupilB'] and marks()==['fin','lotta']
    # 一覧では「オーケ」だけが見える
    p.evaluate("()=>{HV.ui.closeCard();HV.winterMagic.tags('manage')}"); p.wait_for_timeout(250)
    row=p.evaluate("""()=>{const q=document.querySelector('#over.on [data-tag=pupilB]'),b=q.querySelector('b')||q;return [b.textContent.trim(),getComputedStyle(b,':after').content,q.innerText]}""")
    assert row[0]=='オーケ' and row[1] in ('none','normal'),row
    hit('#over.on .x')
    assert '名前を書く' in actions('fin') and '名札をたのむ' in actions('lotta')
    sign('fin'); assert tags()==['pupilB','fin'] and marks()==['lotta'] and 'ロッタに名札を' in goal(),(tags(),marks(),goal())
    # 書き終えた人には二度頼めず、話しかければ会話になる
    assert not any('名' in t for t in actions('fin')),actions('fin')
    p.evaluate("()=>{HV.winter.act('signature',HV.world.get('fin'))}"); ready(); assert tags()==['pupilB','fin']
    hit('#card [data-a=look]') if p.locator('#card [data-a=look]').count() else None; ready()
    select('lotta'); hit('#card [data-a=talk]'); ready(); assert tags()==['pupilB','fin'] and at()[0]=='w4'
    for who in ('axel','pupilA','pupilB'):
        if p.evaluate("k=>!!HV.world.get(k)",who): assert not any('名札' in t for t in actions(who)),who
    sign('lotta'); assert tags()==['pupilB','fin','lotta'] and marks()==['nils'] and 'ニルスにも' in goal(),(tags(),marks())
    sign('nils'); assert p.evaluate("HV.F('nilsBlank')&&HV.F('ok_w4')") and at()[0]=='w5' and tags()==['pupilB','fin','lotta']
    assert not any('名札' in t for t in actions('nils')),'空けておくと言った直後に また頼める'
    print('フィン → ロッタ → ニルス',at(),tags(),flush=True)
def order():
    naming(); sign('lotta'); assert marks()==['fin'] and 'フィンの名札を' in goal(),(marks(),goal())
    sign('nils'); assert not p.evaluate("HV.F('nilsBlank')")
    sign('fin'); assert marks()==['nils']; sign('nils'); assert at()[0]=='w5' and tags()==['pupilB','lotta','fin']
    print('ロッタ → フィン → ニルス',tags(),flush=True)
    # 「！」を押すとカードが開く
    naming(); p.evaluate("()=>{const a=HV.world.get('lotta');HV.ui.clearSpell();HV.play.tap?HV.play.tap(a):HV.onStage(a)}"); assert p.locator('#card [data-a=signature]').count()
    # 姿を隠してから頼む場合。影のままでは「！」を出さず、戻せば頼める
    naming(); cast('lotta','nil'); assert marks()==['fin'],marks()
    cast('lotta','non nil'); assert marks()==['fin','lotta'],marks()
    for id in ('lotta','fin','nils'): sign(id)
    assert at()[0]=='w5'; print('隠れた人を戻してから',tags(),flush=True)

def saves():
    land('w1','lounge','in_w1'); cast('frostpane','ak'); resume(); assert at()==['w1','lounge']; cast('frostpane','ig'); assert at()[0]=='w2'
    resume(); assert at()[0]=='w2'; print('窓の途中と直後',at(),flush=True)
    # 導入の前・名ざしの前・一人書いたあと・二人書いたあと で読み直す
    naming(); resume(); assert marks()==['fin','lotta'],marks()
    sign('lotta'); resume(); assert tags()==['pupilB','lotta'] and marks()==['fin'],(tags(),marks())
    assert not any('名札' in t for t in actions('lotta'))
    sign('fin'); resume(); assert marks()==['nils'] and tags()==['pupilB','lotta','fin']
    # 別の部屋へ出て戻っても続きから
    p.evaluate("HV.play.enter('hall')"); ready(); assert marks()==[] or 'nils' not in marks()
    p.evaluate("HV.play.enter('lounge')"); ready(); assert marks()==['nils'],marks()
    sign('nils'); resume(); assert at()[0]=='w5' and 'nils' not in tags(); print('名札の途中',at(),tags(),flush=True)
def old():
    """v0.8.0 までの記録。雪の扉・校長・自動で進んだ名札。"""
    door={'lounge':{'snowdoor':{'s':{'ice':1,'wet':1,'up':0},'x':780,'y':530}}}
    land('w1','lounge','in_w1',ents=door); resume(); assert at()==['w1','lounge'] and not p.evaluate("!!HV.world.get('snowdoor')")
    cast('frostpane','ig'); assert at()[0]=='w2'; print('雪の扉の途中 → 窓',at(),flush=True)
    land('w2','court','in_w2','snow_odile',fight=True); assert p.evaluate(TEACHERS)==[],p.evaluate(TEACHERS)
    for n in (2,3): p.evaluate("()=>{HV.fight.side('breath')}"); turn(n)
    assert p.evaluate(TEACHERS)==['morten'],p.evaluate(TEACHERS)
    print('校長がいた雪合戦 → 先生に差しかわる',flush=True)
    land('w4','lounge','in_w4','okeReply',tags=['pupilB']); resume(); assert marks()==['fin','lotta'],marks()
    land('w4','lounge','in_w4','okeReply',tags=['pupilB','fin','lotta']); resume(); assert marks()==['nils'],marks(); sign('nils'); assert at()[0]=='w5'
    # 自動で登録済みの記録は、そのまま先へ。同じ札は増えない
    land('w5','lounge','in_w5','okeReply','ok_w4','evening',tags=['pupilB','fin','lotta']); resume()
    assert at()[0]=='w5' and tags()==['pupilB','fin','lotta'] and marks()==[],(tags(),marks()); print('旧記録の名札',tags(),flush=True)

with local() as url,sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    for name in PARTS:
        if name not in want: continue
        ctx=b.new_context(viewport={'width':width,'height':height},has_touch=touch); p=ctx.new_page(); p.set_default_timeout(20000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
        p.goto(urljoin(url,'../../')); p.wait_for_function("window.HV&&HV.flow&&HV.flow.ready()"); go()
        data=json.loads((ROOT/'tools/fixtures/saves/v021/main_free.json').read_text(encoding='utf8'))
        p.evaluate("s=>localStorage.setItem(HV.SAVE_KEY,JSON.stringify(s))",data); p.reload()
        p.wait_for_function("window.HV&&HV.flow&&HV.flow.ready()"); go(); hit('[data-g=cont]')
        p.wait_for_function("HV.S.step==='zz'&&!HV.busy()")
        {'tags':tags_}.get(name,globals().get(name))()
        assert not errors,errors
        print('合格',name,flush=True); ctx.close()
    b.close()
