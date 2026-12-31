# v0.5.x の旧第二章専用。v0.6.2 の手順は docs/phase5-8/BATTLE-TESTS.md を参照。
"""第二章の自由探索から、実際の本編で寄り道・再訪・収集を検査。専用Edgeで保存は無効。"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--url', default=(ROOT/'index.html').as_uri())
parser.add_argument('--size', default='1366x768')
parser.add_argument('--only', nargs='+')
args = parser.parse_args()
width,height = map(int,args.size.split('x'))
SETUP = """async()=>{
 const H=HV,C=Ch2,B=H.winter,W=H.world,s=C.carry(H.newState());
 H.noSave=true;H.auto=true;H.autoPick=0;H.speed=100;H.opts.fast=1;
 Object.assign(s,{step:'xx',phase:'after',place:'lounge',exp:1930,words:H.WORD_ORDER.slice(),
  tags:[...C.TAGS.slice(0,13),'brun'],bag:['mebae','seifuku'],eq:{staff:'mebae',robe:'seifuku',charm:'none'}});
 Object.assign(s.f,{day:12,cleared:1,in_xx:1,in_m2:1,white_pupilB:1,tagbook:1,snowout:1,
  took:1,back_lostsock:1,spoon_kept:1,charm_nenneko:1,help_oke:1,help_axel:1,help_maren:1,
  skill_nobashi:1,skill_nanori:1,watchTip:1,lake:1,w_brun1:1,selAsk:1});
 for(const [id,f] of Object.entries(C.fights)) if(f.must)s.f['f_'+id]=1;
 for(const [id,p] of Object.entries(C.places))if(p.tower)s.f['tower_'+id]=1;
 await H.begin(s);
 const who=id=>W.get(id)||(()=>{throw Error('いない '+id+'@'+W.place)})();
 const go=async p=>{if(W.place!==p)await H.play.enter(p)};
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const act=(a,id)=>B.act(a,who(id));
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
   await go(C.where(B.world(),k)[0]);await talk(k,()=>H.S.tags.includes(k));
 };
 const n=(name)=>({name});
 const jobs={
   crown:async()=>{
     await go('tw2');await cast('vialseven','vel',n('odile'));
     await go('hall');await talk('odile');check(H.S.bag.includes('rousoku'),'ろうそく');
   },
   memo:async()=>{
     let i=0;
     for(const p of ['court','lounge','library','hall','class']){await go(p);await act('memo','memo'+(++i));}
     await go('court');await talk('axel');check(flag('duel2_open'),'再戦');
   },
   kittens:async()=>{
     for(const id of ['kitten1','kitten2','kittenX'])await cast(n(id),'ruf');
     await talk('borg',()=>flag('kit_right'));await cast(n('kitten3'),'ruf');
     check(H.S.bag.includes('suzu')&&['mike','kitten1','kitten2','kitten3'].every(k=>H.S.tags.includes(k)),'鈴・名札');
   },
   hide:async()=>{
     await cast(n('hidekids'),'ig');await cast({sel:['nil']},'non nil');
     check(flag('charm_moiikai')&&flag('kage_friend'),'まじない');
   },
   libra:async()=>{
     await cast('bowl','mira','pale1','ak');await cast('rl1','mira','pale2','lumi');await cast('nils','mira','pale3','nil');
     check(H.S.tags.includes('libra'),'名札');
   },
   reel:async()=>{
     const num=H.S.items.cookie;
     await cast({bag:'lostreel'},'vel',n('petterbro'));
     await go('lounge');await act('rest','fireplace');await go('hill');await talk('petter');
     check(flag('back_lostreel')&&H.S.items.cookie===num+1,'クッキー');
   },
   korobi:async()=>{
     const num=H.S.items.hoshi;
     check(B.acts(who('korobi')).some(a=>a.a==='fight_korobi'),'雪だるまの対戦');
     await cast('korobi','vel',n('pupilA'));
     check(flag('f_korobi')&&flag('c_korobi')&&H.S.items.hoshi===num+1,'星鉄');
   },
   snow:async()=>{
     const num=H.S.items.ringo;
     await cast('snowwork','lumi gran tera');await act('judge','snowwork');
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
   check(flag('q_'+k),'受注 '+k);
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
   await go('tw2');
   for(const [id,v] of Object.entries(C.vials)){
     if(!flag(v.flag)){
       if(v.to)await cast(id,'vel',n(v.to));else await act('hush',id);
     }
     check(flag(v.flag),'小びん '+id);
   }
   await go('lounge');await act('paper','marenletter');await go('court');await act('paper','noticeboard');
   for(const k in C.charms)check(flag('charm_'+k),'まじない '+k);
   for(const [k,m] of Object.entries(C.mirages)){await go(m.at);await cast(k,'non mira');check(flag(m.flag||k),'うつりもの '+k);}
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
   return [H.S.tags.length,C.lostCount(w),Object.keys(C.vials).length,Object.keys(C.mirages).length,H.S.bag,H.S.items];
 };
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    print('Edge',browser.version,args.size,flush=True)
    p=browser.new_page(viewport={'width':width,'height':height},has_touch=width<=1180)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e.stack)))
    try:
        p.goto(args.url)
        p.wait_for_timeout(350)
        p.evaluate(SETUP)
        for key in args.only or p.evaluate('tasks'):
            print(key,p.evaluate('k=>runSide(k)',key),flush=True)
            assert not errors,errors
        if not args.only:
            print('収集',p.evaluate('collect()'),flush=True)
            assert not errors,errors
    except Exception:
        print(errors[:3],flush=True)
        print(p.evaluate("()=>[HV.S.step,HV.world.place,HV.S.side,HV.S.tags,HV.S.f,HV.world.ents.map(e=>e.id),document.body.innerText.slice(-240)]"),flush=True)
        raise
    finally:
        browser.close()
