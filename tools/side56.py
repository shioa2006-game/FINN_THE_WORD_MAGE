"""Phase 5.6　自由探索から本編で寄り道・再訪・収集を検査。専用Edgeで保存は無効。"""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--url', default=(ROOT/'index.html').as_uri())
parser.add_argument('--size', default='1366x768')
parser.add_argument('--only', nargs='+')
parser.add_argument('--full',action='store_true')
parser.add_argument('--ui',action='store_true')
parser.add_argument('--shots',action='store_true')
args = parser.parse_args()
width,height = map(int,args.size.split('x'))
SETUP = """async full=>{
 const H=HV,C=Ch2,B=H.winter,W=H.world,s=C.carry(H.newState());
 H.noSave=true;H.auto=true;H.autoPick=0;H.speed=100;H.opts.fast=1;
 Object.assign(s,{step:'xx',phase:'after',place:'lounge',exp:2130,coin:500,words:full?H.WORD_ORDER.slice():[...C.MUST,'mira'],
  tags:['pupilB','fin','lotta','nils','einar','greta','brun'],bag:['mebae','seifuku'],eq:{staff:'mebae',robe:'seifuku',charm:'none'}});
 Object.assign(s.f,{day:12,cleared:1,in_xx:1,white_pupilB:1,tagbook:1,lanternScene:1,answered:1,stars:[{fly:0,light:1},{fly:1,light:1},{fly:0,light:0}],mirror3:1,staff_real:1,
   read_tildaletter:1,read_marenletter:1,took:1,back_lostsock:1,watchTip:1,lake:1,w_brun2:1,f_brun2:1,selAsk:1,inkMira:1});
 for(const q of Object.values(C.vials))s.f[q.flag]=1;
 for(const [id,f] of Object.entries(C.fights)) if(f.must)s.f['f_'+id]=1;
 for(const [id,p] of Object.entries(C.places))if(p.tower)s.f['tower_'+id]=1;
 await H.begin(s);
 const who=id=>W.get(id)||(()=>{throw Error('いない '+id+'@'+W.place)})();
 const go=async p=>{
   if(!H.places[p]?.open())throw Error('行けない '+p);
   if(W.place!==p)await H.play.enter(p);
 };
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const act=(a,id)=>{
   const e=who(id);
   check(B.acts(e).some(b=>b.a===a),'操作がない '+a+' '+id);
   return B.act(a,e);
 };
 const talk=async (id,until)=>{
   for(let n=0;n<6;n++){
     if(until?.())return;await H.story.talk(who(id));if(!until)return;
   }
   check(until(),'会話で進まない '+id+' '+until);
 };
 const flag=k=>H.S.f[k];
 const cast=async (from,fx,to,letter)=>{
   const Q=H.sp;H.ui.clearSpell();
   Object.assign(Q,{who:typeof from==='string'?{id:from}:from,fx:fx.split(' '),to});
   H.ui.refresh();H.play.preview();
   if(letter){Q.letter=letter;Q.to=to;H.ui.refresh();}
   const btn=document.querySelector('#panel .cast');
   check(!btn.dataset.no,btn.dataset.no+JSON.stringify(H.ui.spell()));
   await H.play.cast();
 };
 const tag=async k=>{
   if(H.S.tags.includes(k))return;
   const id=k==='johanna'?'boxj':k;
   await go(C.where(B.world(),id)[0]);await act('signature',id);
   check(H.S.tags.includes(k),'名札 '+k);
 };
 const n=(name)=>({name});
 const jobs={
   reading:async()=>{
     await cast('classbowl','ig');
     check(!flag('q_reading2'),'湯気では 氷はできない');
     await cast('classbowl','non ig');
     if(!flag('q_reading2'))await cast('classbowl','non ig');
   },
   homework:async()=>{
     await act('spoon','yorn');check(flag('spoon_kept'),'花のスプーン');
     await cast('taggedpot','non ak');
   },
   crown:async()=>{
     await go('court');await cast('m_star','non mira');
     check(flag('m_star'),'噴水の星');
     await go('hall');await talk('odile');check(H.S.bag.includes('rousoku'),'ろうそく');
   },
   memo:async()=>{
     let i=1;
     for(const p of ['lounge','library','hall','class']){await go(p);await act('memo','memo'+(++i));}
     await go('court');await talk('axel');check(flag('duel2_open'),'再戦');
   },
   kittens:async()=>{
     for(const id of ['kitten1','kitten2','kittenX'])await cast(n(id),'ruf');
     await talk('borg',()=>flag('kit_right'));await cast(n('kitten3'),'ruf');
     check(H.S.bag.includes('suzu')&&['mike','kitten1','kitten2','kitten3'].every(k=>H.S.tags.includes(k)),'鈴・名札');
   },
   hide:async()=>{
     await cast(n('hidekids'),'ruf');await cast({sel:['nil']},'non nil');
     check(flag('kage_friend'),'七人目');
   },
   libra:async()=>{
     await cast('bowl','mira','pale1','ak');await cast('rl1','mira','pale2','lumi');await cast('nils','mira','pale3','nil');
     check(H.S.tags.includes('libra'),'名札');
   },
   reel:async()=>{
     const num=H.S.items.ringo;
     await cast({bag:'lostreel'},'vel',n('petterbro'));
     await talk('petter');
     check(flag('back_lostreel')&&H.S.items.ringo===num+1&&flag('read_broletter'),'焼きリンゴと返事');
   },
   korobi:async()=>{
     const num=H.S.items.toji, exp=H.S.exp;
     check(B.acts(who('korobi')).some(a=>a.a==='fight_korobi'),'雪だるまの対戦');
     await cast('korobi','vel',n('pupilA'));
     check(H.S.beasts.korobi?.c===1&&H.S.exp>=exp+H.beasts.korobi.exp,'雪だるまの経験と記録');
     check(flag('f_korobi')&&flag('c_korobi')&&H.S.items.toji===num+2,'冬至パン');
   },
   snow:async()=>{
     const num=H.S.items.ringo;
     if(full)await cast('snowwork','lumi gran tera');
     else {
       await cast('snowwork','ruf non ig');
       await cast('pole1','mira','snowwork','lumi');
     }
     await act('judge','snowwork');
     await act('judge','snowwork');
     check(flag('snowbest')===3&&H.S.items.ringo===num+1&&H.S.bag.filter(id=>id==='yukidama').length===1,'雪像 '+JSON.stringify([who('snowwork').s,who('snowwork').size,H.S.items,H.S.bag]));
   }
 };
 window.tasks=Object.keys(jobs);
 window.runSide=async k=>{
   const q=C.sides[k],done=()=>flag('q_'+k+'2')&&H.S.side[k]===2;
   if(k==='korobi')await tag('pupilA');
   await go(q.at);
   if(k==='crown'){await B.clue('lostcrown');await talk('odile',()=>flag('back_lostcrown'));}
   if(!q.auto)await talk(q.who,()=>flag('q_'+k));
   if(k==='memo')await act('memo','memo1');
   check(flag('q_'+k),'受注 '+k);
   H.book.guide();
   check(Array.from(document.querySelectorAll('.side-tips')).some(b=>b.textContent.includes(q.name)),'しるべ '+k);
   document.querySelector('#over').close();
   const exp=H.S.exp;
   await jobs[k]();
   check(done()&&H.S.exp>=exp+q.exp,'達成 '+k+' '+exp+'→'+H.S.exp); const earned=H.S.exp;
   await go('lounge');await go(q.at);
   check(done()&&H.S.exp===earned,'再訪 '+k);
   return [H.S.exp,H.S.tags.length,H.S.bag,H.S.items];
 };
 window.collect=async()=>{
   const w=B.world();
   for(const [person,id]of [['borg','lostglove'],['uncle','losthammer'],['morten','lostflute'],['hegel','lostlens']]){
     await go(C.where(w,person)[0]);await B.clue(id);await talk(person,()=>flag('back_'+id));
   }
   check(C.lostCount(w)===7,'落としもの');
   for(const k of C.TAGS)await tag(k);
   check(H.S.tags.length===C.TAGS.length&&flag('white_pupilB')&&!w.has('pupilB'),'白い名札も残る');
   await go('court');await act('lesson','brun');
   check(flag('skill_nobashi')&&flag('skill_nanori'),'二人の手本');
   await go('court');await act('paper','noticeboard');
   for(const [k,m] of Object.entries(C.mirages)){
     if(!flag(m.flag||k)){await go(m.at);await cast(k,'non mira');}
     check(flag(m.flag||k),'うつりもの '+k);
   }
   for(const [k,q] of Object.entries(C.starts)){
     if(flag('f_'+k))continue;
     await go(q.at);
     check(W.ents.some(e=>B.acts(e).some(a=>a.a==='fight_'+k)),'任意の戦いの入口 '+k);
   }
   for(let i=1;i<=5;i++){await go(C.heaps['heap'+i]);await cast('heap'+i,'ig');check(flag('dug'+i),'雪かき '+i);}
   await go('tw1');for(const k of C.SHADES)await cast(k,'non nil');check(C.shadeDone(w),'影');
   for(const [place,id] of [['court','lion'],['hill','inga']]){
     await go(place);for(let i=0;i<5;i++)await talk(id);
   }
   for(const k of ['tategami','muffler','seven'])check(H.S.bag.filter(id=>id===k).length===1,'前章の贈り物 '+k);
   for(const tab of ['rec','mono','word','gear','beast']){
     H.book.open(tab);
     check(document.querySelector('#over .bd').textContent.length>0,'魔法書 '+tab);
     document.querySelector('#over').close();
   }
   check(H.flow.validState(H.S),'冬の保存形式');
   await go('town');
   for(const [id,slot,key] of [['borg','i','ringo'],['hanne','i','toji'],['uncle','e','tsurara']]){
     const coins=H.S.coin,cnt=H.S.items[key]||0;
     await act('store',id);
     const selector='#over [data-'+slot+'="'+key+'"]', button=document.querySelector(selector);
     check(button&&!button.disabled,'店頭にない '+key);
     button.click();
     const price=(slot==='e'?H.gear.EQ:H.gear.ITEMS)[key].price;
     check(coins-H.S.coin===price,'金額 '+key);
     check(slot==='e'?H.S.bag.includes(key)&&!document.querySelector(selector):H.S.items[key]===cnt+1,'購入 '+key);
     document.querySelector('#over').close();
   }
   H.book.open('gear');
   document.querySelector('#over [data-e="tsurara"]').click();
   check(H.S.eq.staff==='tsurara','装備');
   document.querySelector('#over').close();
   const ash=H.S.ink.ak||0;
   check(H.gear.hero(H.S).gear['+ak']===3+ash,'装備と字の濃さ');
   check(C.ink.note(H).length>2,'字の知らせ');
   const copied=C.ink.count(C.ink.seen(H.S));
   check(copied.mira>0&&copied.ruf>0,'できごとで育つ');
   await go('class');
   await talk('pupilB');
   await act('sit','pupilB');
   check(!w.has('pupilB'),'白い名札');
   await cast(n('pupilA'),'ruf');
   check(H.S.tagLines.pupilA?.ruf,'探索の返事');
   check(H.flow.validState(H.S),'遊んだあとの冬の保存形式');
   return [H.S.tags.length,C.lostCount(w),Object.keys(C.vials).length,Object.keys(C.mirages).length,H.S.bag,H.S.items];
 };
}"""
def ui():
    """教室と家で、物の座標から実際に選んで依頼を進める。"""
    def idle():
        p.wait_for_function("()=>!HV.busy()&&!HV.world.fighting",timeout=8000)
    def use(selector):
        e=p.locator(selector).first
        if width<=1180:e.tap(timeout=5000)
        else:e.click(timeout=5000)
        idle()
    def pick(k):
        p.evaluate("()=>{HV.ui.clearSpell();HV.ui.closeCard();HV.ui.refresh()}")
        idle()
        q=p.evaluate("""k=>{
          const G=HV.stage;G.snap();G.draw(0);
          const e=HV.world.get(k),b=G.box(e);
          for(const i of [0,2,-2,4,-4])for(const j of [5,7,3,9,1]){
            const x=b.x+b.w*i/10,y=b.y-b.h*j/10,pt=G.screen(x,y);
            if(pt.y>66&&pt.y<G.view.h-G.ph&&G.pick(x,y,14)===e)return [pt.x,pt.y];
          }
          throw Error('選べない '+k+' '+JSON.stringify([G.view,G.ph,b,G.pick(b.x,b.y-b.h/2,14)?.id]));
        }""",k)
        if width<=1180:p.touchscreen.tap(*q)
        else:p.mouse.click(*q)
    def at(place):
        p.evaluate("place=>HV.play.enter(place)",place)
        p.wait_for_timeout(300)
        idle()
    def cast(k,word):
        pick(k)
        use('[data-a=x]')
        use('.tile[data-w="non"]')
        use('.tile[data-w="'+word+'"]')
        use('#panel .cast')
    at('class')
    pick('pupilA')
    use('[data-a=talk]')
    cast('classbowl','ig')
    assert p.evaluate("HV.S.side.reading===2")
    pick('pupilA')
    use('[data-a=signature]')
    assert p.evaluate("HV.S.tags.includes('pupilA')")
    pick('pupilB')
    use('[data-a=sit]')
    at('home')
    pick('tilda')
    use('[data-a=talk]')
    cast('taggedpot','ak')
    assert p.evaluate("HV.S.side.homework===2")
    pick('yorn')
    use('[data-a=spoon]')
    assert p.evaluate("!!HV.S.f.spoon_kept")
    use('[data-k=book]')
    use('[data-tb=mono]')
    assert 'なべのふだ' in p.locator('#over .bd').inner_text()
    if args.shots:
        p.screenshot(path=Path(os.environ['TMPDIR'])/(args.size+'-sides-ui.png'))
    print('画面からの選択・名札・S10・S23・そばに座る・手帳　OK')
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    print('Edge',browser.version,args.size,flush=True)
    p=browser.new_page(viewport={'width':width,'height':height},has_touch=width<=1180)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e.stack)))
    try:
        p.goto(args.url)
        p.wait_for_timeout(350)
        p.evaluate(SETUP,args.full)
        if args.ui:
            ui()
            assert not errors,errors
        for key in ([] if args.ui else args.only or p.evaluate('tasks')):
            print(key,p.evaluate('k=>runSide(k)',key),flush=True)
            assert not errors,errors
            if args.shots:
                p.screenshot(path=Path(os.environ['TMPDIR'])/(args.size+'-'+key+'.png'))
        if not args.only and not args.ui:
            print('収集',p.evaluate('collect()'),flush=True)
            assert not errors,errors
    except Exception:
        print(errors[:3],flush=True)
        print(p.evaluate("()=>[HV.S.step,HV.world.place,HV.S.side,HV.S.tags,HV.world.ents.map(e=>e.id),document.body.innerText.slice(-240)]"),flush=True)
        raise
    finally:
        browser.close()
