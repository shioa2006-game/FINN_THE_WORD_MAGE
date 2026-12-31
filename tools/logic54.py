# v0.5.x の旧第二章専用。v0.6.2 の手順は docs/phase5-8/BATTLE-TESTS.md を参照。
"""第二章の進行・依頼・夜の区間・複合魔法を、本編の画面で確かめる（Phase 5.4-D-1）。専用Edgeで、保存は無効。
  python -B tools/logic54.py [項目…] [--url 別の版の index.html] [--shots 出力先]
node の検査（tools/check54logic.cjs）が見る規則を、本編の進行・画面・戦いを通しても同じ結果になるかで見る。"""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
A = argparse.ArgumentParser()
A.add_argument('only', nargs='*')
A.add_argument('--url', default=(ROOT/'index.html').as_uri())
A.add_argument('--size', default='1366x768')
A.add_argument('--shots')
A.add_argument('--part', default='1/1', help='項目を n 組に分けた うちの 何番目か（2/3 など）。別々の窓で 同時に流す')
args = A.parse_args()
width, height = map(int, args.size.split('x'))

SETUP = """()=>{const H=HV,C=Ch2;H.noSave=true;H.auto=true;H.autoPick=0;H.speed=60;H.opts.fast=1;
 window.logs=[];const keep=(o,k,f)=>{const old=o[k];o[k]=function(...a){logs.push(f(...a));return old.apply(this,a)}};
 keep(H.ui,'log',t=>[].concat(t).join('/'));keep(H.ui,'line',(w,m,t)=>(w||'-')+'|'+t);
 window.check=(v,m)=>{if(!v)throw Error(m)};window.flag=k=>H.S.f[k];window.said=t=>logs.some(l=>l.includes(t));
 const SET={took:'o2c',f_snowball:'w2',f_katappo:'o2b',f_mogomogo:'o3b',f_brun1:'m2',f_tsurara:'q1b',village_lit:'q2d',f_karasu:'q3',f_yubikiri:'j1b',f_kagami:'j6',dawn:'j7b',lake:'y1',spoon_kept:'y2c',inkMira:'o4',towermap:'o4'};
 window.start=async(step,place,f={},o={})=>{const s=C.carry(H.newState()),p=C.part(step),at=C.order(step);logs.length=0;
  Object.assign(s,{step,phase:C.scenes.find(q=>q.parts.includes(p)).ph,place,exp:1650,words:H.WORD_ORDER.slice(),tags:C.TAGS.filter(k=>k!=='hidekids')},o);
  Object.assign(s.f,{day:5,tagbook:1,snowout:1,selAsk:1,watchTip:1,skill_nobashi:1,skill_nanori:1});
  for(const k in SET)if(at>C.order(SET[k]))s.f[k]=1;if(at>C.order('m1'))s.f.back_lostsock=1;
  for(const q of C.parts())if(C.order(q.id)<=at)s.f['in_'+q.id]=1;if(step==='xx')s.f.cleared=1;Object.assign(s.f,f);await H.begin(s);};
 window.resume=async()=>{H.world.stow();const s=JSON.parse(JSON.stringify(H.S));await H.begin(s);}; // 保存と おなじ中身から はじめなおす
 window.cast=async(from,fx,to,letter)=>{const Q=H.sp;H.ui.clearSpell();
  Object.assign(Q,{who:typeof from==='string'?{id:from}:Array.isArray(from)?{sel:from}:from,fx:fx.split(' '),to});H.ui.refresh();H.play.preview();
  if(letter){Q.letter=letter;Q.to=to;H.ui.refresh();}const b=document.querySelector('#panel .cast');check(!b.dataset.no,b.dataset.no);
  if(H.world.fighting){const v=H.bt.voice,cost=H.battle.voiceCost(H.bt,H.ui.spell());window.bill=null;H.fight.cast(H.ui.spell());window.bill=[v,cost];}else await H.play.cast();};
 window.go=p=>H.play.enter(p);window.act=(a,id)=>H.winter.act(a,H.world.get(id));window.talk=id=>H.story.talk(H.world.get(id));
 window.take=async(id,k)=>{for(let n=0;n<9&&!flag('q_'+k);n++)await talk(id);check(flag('q_'+k),'受けられない '+k)};
 window.rest=async()=>{await go('lounge');await act('rest','fireplace')};
 window.ids=()=>H.world.ents.filter(e=>!e.gone).map(e=>e.id);
 window.sky=id=>[H.places[id].time(),C.view(H.winter.world(),id)].join();
}"""
READY = "()=>document.querySelector('#over.on [data-r]')||HV.world.fighting&&HV.bt&&!HV.bt.over&&!HV.busy()"

JOBS = {
'かくれんぼ：先に ぜんぶ あらわす': """async()=>{await start('xx','court');await take('hidekids','hide');await cast(['nil'],'non nil');check(!flag('q_hide2'),'早すぎる');const x=HV.S.exp;
 await cast({name:'hidekids'},'lumi');check(flag('q_hide2'),'達成しない');check(HV.S.charms.moiikai,'まじない');check(HV.S.exp===x+15,'経験');await go('lounge');await go('court');check(HV.S.exp===x+15,'二重')}""",
'かくれんぼ：つまった記録を つづきから': """async()=>{await start('xx','court',{q_hide:4});HV.world.get('hk7').s.hid=0;HV.S.f.hide6=4;await resume();check(flag('q_hide2'),'中庭で 再開しても おわらない')}""",
'雪だるま：力で止めて、次の日に 名札で 会わせる': """async()=>{await start('xx','hill');await take('inga','korobi');const h=()=>HV.S.items.hoshi||0,n=h(),real=HV.fight.start;HV.S.beasts.korobi={s:1,w:0,c:0};
 HV.fight.start=async()=>{HV.fight.last=[{k:'korobi',g:'ko'}];return 'win'};try{await HV.winter.fight('korobi')}finally{HV.fight.start=real}
 check(flag('q_korobi2')&&h()===n+1,'達成と 星鉄');check(flag('f_korobi')===5,'印に 日が 入っていない '+flag('f_korobi'));check(!ids().includes('korobi'),'その日は いない');await go('lounge');await go('hill');check(!ids().includes('korobi'),'出入りしただけで 立った');
 await rest();await go('hill');check(ids().includes('korobi'),'次の日に 立っていない');await resume();check(ids().includes('korobi'),'再開で 消えた');check(!HV.winter.acts(HV.world.get('korobi')).some(a=>a.a==='fight_korobi'),'もう一度は たたかえない');
 await cast('korobi','vel',{name:'pupilA'});check(flag('korobi_home')&&flag('c_korobi')&&!ids().includes('korobi'),'会わせられない');check(h()===n+1,'星鉄が 二つ');await rest();await go('hill');check(!ids().includes('korobi'),'また 立った')}""",
'糸まき：送ったあとの 案内と 次の日': """async()=>{await start('xx','hill');await take('petter','reel');const tips=()=>{HV.book.guide();const o=[...document.querySelectorAll('.side-tips')].filter(q=>q.textContent.includes('糸まき の')).at(-1);check(o,'手がかりが ない');for(let b;b=o.querySelector('button');)b.click();const t=o.textContent;document.querySelectorAll('dialog[open],.modal').forEach(q=>q.close?.());return t};
 check(tips().includes('トマス'),'送る前');await cast({bag:'lostreel'},'vel',{name:'petterbro'});check(flag('back_lostreel')&&!flag('q_reel2'),'送る');const t=tips();check(!t.includes('トマス')&&t.includes('ひと晩'),'送った日の 案内：'+t);
 logs.length=0;await talk('petter');check(said('もう ついたかな')||said('返事、あした'),'送った日の ペッテル');await rest();await go('hill');await talk('petter');check(flag('q_reel2'),'次の日')}""",
'じいちゃんの「あれ」：ちがう物': """async()=>{await start('y2','home');const see=async id=>{logs.length=0;HV.play.showCard(HV.world.get(id));for(let n=0;n<200&&(n<8||HV.busy());n++)await new Promise(r=>setTimeout(r,10))};
 await see('heightpost');check(said('ちがうのう'),'返事が ない');await see('heightpost');check(!said('ちがうのう')&&HV.ui.cardOf,'二度目は 札が 読める');await see('yorn');check(!said('ちがうのう'),'人に さわっただけ');await see('taggedpot');check(HV.S.step==='y2b','なべ '+HV.S.step)}""",
'校長の雪玉：机に のるのは 次の日': """async()=>{await start('m1','court',{snowball_odile:5});await go('class');check(!flag('desk'),'その日に のった');await rest();await go('class');check(flag('desk'),'次の日に のらない')}""",
'冬至の夜：町は 朝まで 市。オーレの「ゆうべ」は あくる日': """async()=>{await start('j2','tw5');await cast({place:'town'},'ig');check(HV.S.step==='j3'&&flag('far_town')===5,'町が 返事を '+HV.S.step);await go('town');check(!said('ゆうべ'),'その夜に「ゆうべ」');check(sky('town')==='night,festival',sky('town'));
 await start('j5','town',{far_town:5});check(sky('town')==='night,festival','決めた直後 '+sky('town'));logs.length=0;await talk('lamper');check(!said('ゆうべ'),'オーレ');
 await start('y1b','lake',{far_town:5,day:6});logs.length=0;await go('town');check(said('ゆうべ、だれか'),'あくる日の お礼');check(sky('town')==='day,after',sky('town'))}""",
'第一の夜：中庭は 夜の まま': """async()=>{for(const s of ['o2','o2c','o3']){await start(s,'tw1',{f_katappo:1,f_mogomogo:1});await go('court');check(sky('court')==='night,night',s+' '+sky('court'));check(ids().includes('towerdoor')&&!ids().includes('icefountain'),s+' '+ids())}}""",
'第二の夜：のぼったら 中庭と 塔だけ。町で 保存した記録も もどれる': """async()=>{await start('q1','court',{in_q1:0});const P=HV.places;check(P.town.open()&&sky('court')==='day,day','のぼる前');await go('tw3');check(!P.town.open()&&P.court.open(),'のぼった あと');await go('court');check(sky('court')==='night,night',sky('court'));
 await start('q2b','town');check(HV.S.place==='town','町の 記録');check(P.court.open()&&P.tw4.open()&&P.tw1.open(),'行き先');await go('tw4');check(HV.S.place==='tw4'&&HV.S.phase==='night2',HV.S.step);await start('j1','court');check(P.town.open()&&sky('court')==='day,day','夜が明けた')}""",
}
# 戦い。[相手, 段階と場所, 言葉（だれを, 文, どこへ, 字）, 確かめること]
FIGHTS = {
'大鏡へ「ルフ・ミラ」で ろうそくの火': ('kagami', ('env', 'ruf mira', 'FOE', 'ig'), "e=>check(HV.bt.ents.find(q=>q.id===e).s.up&&said('写った'),'うく・写る '+logs.join('／'))"),
'大鏡へ「ミラ・ルフ」で ろうそくの火': ('kagami', ('env', 'mira ruf', 'FOE', 'ig'), "e=>check(HV.bt.ents.find(q=>q.id===e).s.up&&said('写った'),'写る・うく '+logs.join('／'))"),
'大鏡へ「アク・ミラ」は 字が 先に 消える': ('kagami', ('env', 'ak mira', 'FOE', 'ig'), "e=>check(!HV.bt.ents.find(q=>q.id===e).s.fire&&said('写せない'),'消えた字 '+logs.join('／'))"),
'もごもごへ「イグ・ヴェル」で 名札': ('mogomogo', ('FOE', 'ig vel', 'NAME', None), "e=>{const u=HV.bt.ents.find(q=>q.id===e);check(u.gone==='calm'&&u.hp<u.max&&said('がとう'),'燃えて、読める '+u.gone+' '+u.hp+'/'+u.max+' '+logs.join('／'))}"),
}

def main():
    bad = count = 0; turn, parts = map(int, args.part.split('/'))
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='msedge', args=['--disable-gpu'])
        def page():
            p = b.new_page(viewport={'width': width, 'height': height})
            p.errors = []; p.on('pageerror', lambda e: p.errors.append(str(e)))
            p.set_default_timeout(30000); p.goto(args.url); p.evaluate(SETUP); return p
        def run(name, work):
            nonlocal bad, count
            count += 1
            if count % parts != turn % parts: return
            if args.only and not any(k in name for k in args.only): return
            p = page()
            try:
                work(p)
                if p.errors: raise AssertionError('実行時の例外 ' + p.errors[0])
                print('✓', name, flush=True)
            except Exception as e:
                bad += 1; print('✕', name, '\n     ', str(e).split('\n')[0][:400], flush=True)
            if args.shots:
                Path(args.shots).mkdir(parents=True, exist_ok=True)
                p.screenshot(path=Path(args.shots)/(name.split('：')[0].replace('「','').replace('」','').replace('・','')+f'-{width}.png'))
            p.close()
        for name, js in JOBS.items():
            run(name, lambda p, js=js: p.evaluate(js))
        for name, (foe, (who, fx, to, letter), ok) in FIGHTS.items():
            def work(p):
                p.evaluate("""async foe=>{const f=Ch2.fights[foe];await start('xx',f.at,{['f_'+foe]:0});HV.hold(()=>HV.winterFight.start(foe)).catch(e=>logs.push(e.stack));}""", foe)
                p.wait_for_function(READY)
                e = p.evaluate("""([who,fx,to,letter])=>{const b=HV.bt,foe=HV.battle.foes(b)[0],env=b.ents.find(e=>e.kind==='candle'),id=k=>k==='FOE'?foe.id:k==='env'?env.id:k;
                  logs.length=0;const from=id(who),dest=to==='NAME'?{name:foe.m.to}:id(to);return cast(from,fx,dest,letter).then(()=>from)}""", [who, fx, to, letter])
                p.wait_for_function(READY)
                p.evaluate(ok, e)
            run(name, work)
        b.close()
    print('失敗', bad); raise SystemExit(bool(bad))
main()
