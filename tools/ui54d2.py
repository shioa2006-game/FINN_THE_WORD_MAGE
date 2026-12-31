# v0.5.x の旧第二章専用。v0.6.2 の手順は docs/phase5-8/BATTLE-TESTS.md を参照。
"""5.4-D-2。第一章と冬の選択肢、連続移動、遠よび、鏡戦の長文を本編で確認する。"""
import argparse
import json
import os
from pathlib import Path
import sys
from urllib.parse import urljoin
from uuid import uuid4

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'lab/visual-phase5-3-a2/tools'))
import room

opts = argparse.ArgumentParser()
opts.add_argument('--before',type=Path,help='比較時だけ、変更前の本編のルートを指定')
opts.add_argument('--size',default='1363x936,1024x768,820x1180')
args = opts.parse_args()
if args.before:
    room.ROOT = args.before.resolve()
out = ROOT/'tmp/phase5-4-d2'/('ui-'+uuid4().hex[:10])
out.mkdir(parents=True)
for k in ('TEMP','TMP','TMPDIR'):
    os.environ[k]=str(out)
print(out,flush=True)

COLD = """async()=>{
    const H=HV;
    H.noSave=true; H.auto=true; H.speed=60;
    const s=H.newState();
    Object.assign(s,{phase:'free',step:'zz',place:'court',words:Ch2.MUST.slice()});
    await H.begin(s);
    await document.fonts.ready;
}"""
STAGE = """async ([step,place])=>{
    const H=HV,C=Ch2,s=C.carry(H.newState());
    s.exp=2050;s.words=H.WORD_ORDER.slice();s.tags=C.TAGS.slice();s.slots=['pupilB'];
    s.eq={staff:'kage',robe:'hofu',charm:'ring'};
    s.bag=['mebae','seifuku','ring','kage','inazuma','hofu'];
    s.place=place;s.step=step;s.phase=C.scenes.find(c=>c.parts.some(p=>p.id===step)).ph;
    Object.assign(s.f,{tagbook:1,in_m2:1,sel:1,help_oke:1,in_w2:1,watchTip:1,selAsk:1});
    s.f['in_'+step]=1;
    H.$('#toast').replaceChildren();H.ui.clearSpell();H.chapters.select(s);H.S=s;
    await H.play.enter(place,{fresh:true,noStory:true,noTitle:true,quick:true});
    H.stage.resize();H.ui.refresh();
}"""
TRANSLATE = """()=>{
    const H=HV,C=Ch2,t={};
    for(const [place,f] of Object.entries(C.far)){
        for(const k of [...f.ok,'-ig','ak','som','nil']){
            if(k.startsWith('copy:'))continue;
            H.sp.who={place};H.sp.fx=k.startsWith('-')?['non',k.slice(1)]:[k];
            H.ui.refresh();
            t[place+' '+k]=H.$('.tr .ln').textContent;
        }
    }
    H.sp.who={place:'town'};H.sp.fx=['ig','nil'];H.ui.refresh();
    t['town ig nil']=H.$('.tr .ln').textContent;
    H.ui.clearSpell();return t;
}"""


def verify(b,url,sz):
    w,h=map(int, sz.split('x'))
    touch=w<=1180
    p=b.new_page(viewport={'width':w,'height':h},has_touch=touch)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.set_default_timeout(15000)

    def press(s):
        loc=p.locator(s).first
        if touch:loc.tap()
        else:loc.click()

    def shot(k):
        p.evaluate("()=>{const G=HV.stage; G.stop=true;G.t=2;G.draw(0)}")
        p.screenshot(path=out/(sz+'-'+k+'.jpg'),quality=78,animations='disabled')
        p.evaluate('HV.stage.stop=false')

    def stage(step,place):
        p.evaluate(STAGE,[step,place])

    def choose(k,i=1,keyboard=False):
        btn=p.locator('#talk .ch button')
        btn.nth(1).wait_for()
        styles=btn.evaluate_all("""a=>a.map(b=>{
            const r=b.getBoundingClientRect(),s=getComputedStyle(b);
            if(!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||
                r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight)throw Error('選択肢 '+b.innerText);
            return [s.color,s.backgroundImage];
        })""")
        print(sz,k,[s[0] for s in styles],flush=True)
        if not args.before:
            assert all(s[0]=='rgb(35, 54, 84)' and '255, 251, 237' in s[1] for s in styles[1:]),styles
        if keyboard:
            btn.first.focus()
            p.keyboard.press('Tab')
            assert btn.nth(i).evaluate("e=>e===document.activeElement&&e.matches(':focus-visible')")
            shot(k)
            p.keyboard.press('Enter')
        else:
            shot(k)
            press('#talk .ch [data-c="'+str(i)+'"]')

    try:
        p.goto(url)
        p.evaluate(COLD)
        p.evaluate("()=>{HV.sides.talk(HV.world.get('axel'))}")
        choose('01-autumn')
        p.wait_for_function("HV.$('#talk').hidden")
        press('.tile[data-w=ak]')
        press('#panel .tr')
        if not args.before:
            assert 'アク' in p.locator('#over .sheet').inner_text()
            press('#over .opts [data-x]')
        else:
            press('#over .x')
        assert p.evaluate("HV.sp.fx.join()")=='ak'
        stage('j4','town')
        p.evaluate("()=>{HV.ui.show(()=>HV.winter.ask('j4'))}")
        choose('01')
        choose('01-repeat',2)
        p.wait_for_function("HV.$('#talk').hidden")
        stage('x1','lounge')
        p.evaluate("()=>{HV.ui.show(()=>HV.winter.ask('bed'))}")
        choose('01-bed',keyboard=not touch)
        p.wait_for_function("HV.$('#talk').hidden")
        stage('xx','hall')
        p.evaluate("HV.ui.toast('経験 +2','gold',20000)")
        for at in ['hill','town','forest']:
            press('[data-k=map]')
            press('[data-p="'+at+'"]')
            p.wait_for_function("k=>HV.S.place===k && !HV.busy()",arg=at)
            current=p.evaluate("HV.world.scene.name")
            shown=p.locator('#toast .tst b').all_text_contents()
            print(sz,'移動',at,shown,flush=True)
            if at=='town':shot('09')
            if not args.before:assert shown==[current],shown
            assert p.locator('#toast .gold').count()==1
        stage('j2','tw5')
        press('[data-k=map]');press('[data-p=town]');press('.tile[data-w=ig]')
        shot('04')
        line=p.locator('.tr .ln').text_content()
        print(sz,'遠よび',line,flush=True)
        if not args.before:assert '街灯' in line and 'ともす' in line
        press('#panel .cast')
        p.wait_for_function("!HV.busy() && HV.F('far_town') && HV.S.step==='j3'")
        stage('j2','tw5')
        cases=p.evaluate(TRANSLATE)
        (out/(sz+'.json')).write_text(json.dumps(cases,ensure_ascii=False,indent=2),encoding='utf8')
        if not args.before:
            assert not any('燃やす' in v for v in cases.values())
            assert 'ともす' not in cases['town ig nil']
            for name,key in [('village vel','時計塔'),('library som','大辞典'),('hill vel','風車'),
                             ('court ig','噴水'),('forest som','大木')]:
                assert key in cases[name],cases[name]
        stage('q2d','tw4')
        p.evaluate("""()=>{HV.sp.who={id:'everflame'};HV.sp.fx=['mira'];HV.ui.refresh();
            HV.sp.letter='lumi';HV.sp.to={place:'town'};HV.ui.refresh()}""")
        line=p.locator('.tr .ln').text_content()
        print(sz,'写し',line,flush=True)
        if not args.before:assert '街灯' in line
        press('#panel .tr')
        if not args.before:
            s=p.locator('#over .sheet').inner_text()
            assert all(k in s for k in ('写す字','ルミ','ミラ','どこへ','ソルベリの町',line))
        press('#over .x')
        stage('j6','tw7')
        p.evaluate("()=>{HV.hold(()=>HV.winterFight.start('kagami'))}")
        p.wait_for_function("HV.world.fighting&&HV.bt&&!HV.busy()")
        p.evaluate("()=>{HV.onStage(HV.world.ents.find(e=>e.kind==='kagami'))}")
        n=p.evaluate('HV.bt.breath')
        press('.tile[data-w=ak]')
        for _ in range(n-1):press('.tile[data-w=tor]')
        snap="JSON.stringify([HV.sp.who,HV.sp.fx,HV.sp.focus,HV.sp.to,HV.ui.cost(),HV.bt.voice])"
        orig=p.evaluate(snap)
        assert p.evaluate('HV.sp.fx.length')==n
        shot('11')
        line=p.locator('.tr .ln').text_content()
        press('#panel .tr')
        shot('11-open')
        print(sz,n,'語',line,flush=True)
        if not args.before:
            sheet=p.locator('#over .sheet')
            s=sheet.inner_text()
            assert s.count('トール')==n-1 and line in s and 'アク' in s
            assert sheet.evaluate("e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1")
        press('#over .x')
        assert p.evaluate(snap)==orig
        assert not errors,errors
        print(sz,'OK',flush=True)
    except Exception:
        p.screenshot(path=out/(sz+'-error.jpg'))
        print('エラー',errors[:3],p.evaluate("[HV.S.step, HV.world.place, HV.busy(), HV.$('#talk')?.innerText.slice(0,160)]"),flush=True)
        raise
    finally:p.context.close()


with room.local() as u,sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    print(browser.version)
    for size in args.size.split(','):
        verify(browser,urljoin(u,'../../'),size)
    browser.close()
