"""本編のUI回帰試験。Playwright と Edge の新規コンテキストでのみ実行。
python -B tools/ui_check.py [--shots]    画像の出力先は tmp/ui4
"""
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
SHOTS = ROOT/'tmp/ui4' if '--shots' in sys.argv else None
SCREENS = ((1920, 1080), (1536, 864), (1366, 768), (1280, 720),
           (1366, 1024), (1180, 820), (1024, 768), (844, 390), (390, 844))
# 本編の途中と別の状態を用意する。導入からこの地点まで遊ぶ試験ではない。
SETUP = """
()=>{
 const H=HV,G=H.stage,W=H.world,U=H.ui;
 document.querySelector('.ttl')?.remove(); H.lock=0;H.speed=16;H.noSave=true;U.hush();U.closeCard();
 H.S=Object.assign(H.newState(),{words:H.WORD_ORDER.slice(),exp:1080,
  step:'zz',phase:'free',place:'class',f:{sel:1,in_zz:1}});
 H.$('#panel').hidden=H.$('#hud').hidden=false;
 W.build('class');H.play.hud();U.clearSpell();H.play.preview();G.resize();
}
"""
# 端末ごとの位置と、札面・操作ボタンのはみ出しを検査。縮小画面ではアプリを90度回転する。
LAYOUT = """
()=>{
 const H=HV,U=H.ui,G=H.stage,$=H.$,S=H.S;
 const base=$('#panel').offsetTop, err=[];
 function inspect(kind){
   for(const elem of document.querySelectorAll('#panel .tile, .side button, .cast, .tool')){
     if(!elem.offsetWidth)continue;
     const r=elem.getBoundingClientRect();
     if(r.left < -.5 || r.top < -.5 || r.right > innerWidth+.5 || r.bottom > innerHeight+.5)
       err.push([kind,elem.textContent,'画面外']);
     // 斜めに張り出す縁飾りは除き、読む文字と印が枠からはみ出していないかを調べる。
     for(const child of elem.querySelectorAll(':scope > b,:scope > small,:scope > span,:scope > i.rune')){
       const a=child.getBoundingClientRect();
       if(a.left < r.left-.5 || a.right > r.right+.5 || a.top < r.top-.5 || a.bottom > r.bottom+.5)
         err.push([kind,elem.textContent,child.tagName]);
     }
   }
   if($('#panel').offsetTop!==base || Math.abs(G.view.h-base-G.ph)>1)err.push([kind,'境界']);
 }
 const words=S.words.slice();
 for(const count of [1,4,8,9,15]){
   S.words=words.slice(0,count);U.clearSpell();inspect(count);
 }
 H.sp.who={id:'cstone'};H.sp.fx=['non'];U.refresh();inspect('否定');
 H.sp.fx=['vel','non'];U.refresh();inspect('飛ぶ');
 H.sp.who={sel:['non']};H.sp.fx=[];H.sp.focus='who';U.refresh();inspect('条件');
 U.clearSpell();U.line('lotta','smile','授業で ならった、ふしぎな【ことば】。'.repeat(5));
 // 下線の描画は、文字送りで不透明度が変わる一字ごとの要素に限る。
 const mark=$('.lines mark'), glyph=mark.querySelector('s');
 if(getComputedStyle(mark).backgroundImage!=='none' || getComputedStyle(glyph).backgroundImage==='none')
   err.push(['会話','強調の下線']);
 U._next();
 const name=getComputedStyle($('.nm')), line=getComputedStyle($('.lines p'));
 if(name.fontFamily!==line.fontFamily || name.fontWeight!==line.fontWeight)err.push(['会話','書体']);
 const sample=document.createElement('span');
 sample.style.font=H.pen.font(22);document.body.append(sample);
 if(getComputedStyle(sample).fontFamily!==line.fontFamily)err.push(['Canvas','書体']);
 sample.remove();
 if($('.tb').offsetTop!==base)err.push(['会話','境界']);
 if($('.lines').scrollHeight > $('.lines').clientHeight+1)err.push(['会話','長文']);
 U._next();U.talkClose();
 const t=$('.tile');
 return [base,G.ph,t.offsetWidth,t.offsetHeight,err];
}
"""

# 同じ時刻で舞台の向きだけを変える。顔の中心が原点から離れた牛も検査する。
PORTRAITS = """
()=>{
 const H=HV,W=H.world,canvas=document.createElement('canvas');
 canvas.width=canvas.height=160;
 const c=canvas.getContext('2d',{willReadFrequently:true});
 function difference(a,b){
   let total=0;
   for(let i=0;i<a.length;i++)total+=Math.abs(a[i]-b[i]);
   return total/a.length;
 }
 for(const id of ['axel','cow']){
   const e=W.add(H.thing(id,id,800,500));
   function picture(flip,reverse){
     e.flip=flip;
     c.resetTransform();c.clearRect(0,0,160,160);
     c.translate(80,80);c.scale(reverse?-1.6:1.6,1.6);
     if(!H.castArt.portrait(c,id,'normal',2.25))throw Error('顔なし '+id);
     return c.getImageData(0,0,160,160).data;
   }
   // 反転した顔を円窓の中心で反転し直すと、通常の顔に重なる。
   const normal=picture(false,false), flipped=difference(normal,picture(true,false));
   const aligned=difference(normal,picture(true,true)), restored=difference(normal,picture(false,false));
   // 描画環境による縁の小さな差は許し、向きを合わせたときに差が十分小さくなるかを見る。
   if(!(aligned<flipped*.1 && restored<flipped*.1))
     throw Error('会話の顔の向き '+[id,flipped,aligned,restored]);
   W.drop(id);
 }
}
"""


def assert_popup(page, target, *, detail=False):
    # 画面を回転する端末でも、舞台の境界はアプリ内座標、操作との重なりは画面座標で比べる。
    issues = page.evaluate("""([id,detail])=>{
        const d=HV.$('#card'), panel=HV.$('#panel'), err=[];
        if(HV.ui.cardOf?.id!==id || !d.dataset.side || !d.offsetHeight ||
           d.classList.contains('peek')===detail) err.push('対象・表示方式');
        if(d.offsetTop<0 || d.offsetTop+d.offsetHeight>panel.offsetTop ||
           d.offsetLeft<0 || d.offsetLeft+d.offsetWidth>HV.$('#app').clientWidth)
            err.push(['舞台外',d.offsetLeft,d.offsetTop,d.offsetWidth,d.offsetHeight,panel.offsetTop]);
        const body=d.querySelector('.cardBody');
        if(body.scrollWidth>body.clientWidth+1)err.push('横にはみ出し');
        const r=d.getBoundingClientRect();
        if(HV.world.fighting){
            const G=HV.stage;
            for(const e of HV.bt.ents){
                if(!e.max||e.gone) continue;
                const q=HV.fight.labelBox(e);
                if(!q){err.push(['HP・予告 未描画',e.id]);continue;}
                const a=G.screen(q.x-q.half,q.top),b=G.screen(q.x+q.half,q.y);
                if(d.offsetLeft<b.x && d.offsetLeft+d.offsetWidth>a.x &&
                   d.offsetTop<b.y && d.offsetTop+d.offsetHeight>a.y)err.push(['HP・予告と重なる',e.id]);
            }
        }
        for(const bar of document.querySelectorAll('#app:not(.fight) #hud:not(.away) :is(#where,#tools)')){
            const b=bar.getBoundingClientRect();
            if(b.width && b.height && r.left<b.right && b.left<r.right && r.top<b.bottom && b.top<r.bottom)
                err.push(['操作に重なる',bar.id]);
        }
        return err;
    }""", [target, detail])
    assert not issues, (target, '詳細' if detail else '要約', issues)


def check(browser, touch):
    page = browser.new_page(viewport=dict(width=1024 if touch else 1366, height=768),
                            has_touch=touch, device_scale_factor=2 if touch else 1)
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack or str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: errors.append(r.url))
    page.goto((ROOT/'index.html').as_uri())

    def press(selector):
        loc = page.locator(selector)
        loc.tap() if touch else loc.click()

    def shot(key):
        if SHOTS:
            SHOTS.mkdir(exist_ok=True, parents=True)
            page.wait_for_timeout(280)
            page.screenshot(path=SHOTS/(('touch-' if touch else 'pc-')+key+'.jpg'), quality=88)

    def point(key, hold=False):
        # 実際の絵の中心付近。ブラウザーのポインター入力を経由させる。
        xy = page.evaluate("""k=>{
           const G=HV.stage,b=G.body(HV.world.get(k)),p=G.screen(b.cx,b.cy);
           return [p.x,p.y];
        }""", key)
        if hold:
            page.mouse.click(*xy, delay=530)
        elif touch:
            page.touchscreen.tap(*xy)
        else:
            page.mouse.click(*xy)

    try:
        assert not errors, errors
        press('[data-g=opt]')
        press('[data-quality]')
        assert page.evaluate('HV.stage.quality===.6')
        press('[data-quality]')
        assert page.evaluate('HV.opts.low===0')
        press('.sheet > .x')
        if not touch:
            # 導入の実画面。時間だけ短縮し、読み取り後の台詞に入るまで保存や自動応答を行わない。
            page.evaluate('()=>{HV.noSave=true; HV.speed=8;}')
            press('[data-g=new]')
            press('.cinema [data-film=skip]')
            page.wait_for_function("document.querySelector('#talk .nm')?.textContent.includes('ヨルン')")
            press('#talk [data-t=ff]')
            page.wait_for_function("!HV.busy() && HV.S.step==='v1' && HV.ui._next===null")
            shot('village')
            press('[data-k=book]')
            assert not page.locator('.words .wc').count()
            press('.sheet > .x')
            for kind in ('fluff','kite','bubble'):
                point(kind)
                assert_popup(page, kind, detail=True)
            shot('read')
            press('#card [data-a=read]')
            press('.opts [data-i="0"]')
            shot('learn')
            assert page.evaluate("HV.S.words.join()==='ruf'")
            press('.learn [data-x]')
            press('#talk [data-t=ff]')
            page.wait_for_function("!HV.busy() && HV.S.step==='v2'")
            page.wait_for_function("HV.world.get('barrels')._h>=185 && Math.abs(HV.stage.cam.z-1.18)<.01")
            point('barrels')
            press('.tile[data-w=ruf]')
            shot('first')
            assert page.evaluate("HV.sp.who.id==='barrels' && !HV.$('.cast').dataset.no")
        page.evaluate(SETUP)
        page.wait_for_function('HV.stage.order?.length>4')
        shot('class')
        press('[data-k=marks]')
        assert page.evaluate('HV.ui.marks')
        if not touch:
            point('cstone', hold=True)
            assert '石' in page.inner_text('.picker')
            press('.picker [data-pick="0"]')
        else:
            point('cstone')
        assert page.evaluate('HV.sp.who.id==="cstone"')
        shot('peek')
        assert_popup(page, 'cstone')
        press('[data-k=inspect]')
        assert_popup(page, 'cstone', detail=True)
        press('#card [data-a=back]')
        point('cstone')
        press('[data-drop=cstone]')
        assert page.evaluate("HV.$('#card').hidden && !HV.sp.who")
        # 対象を指定せず「調べる」を先に押した場合、その場で詳細を読み、指名は空のまま。
        press('[data-k=inspect]')
        point('cstone')
        assert_popup(page, 'cstone', detail=True)
        assert page.evaluate('!HV.sp.who && !HV.ui.inspect')
        press('#card .x')
        point('cstone')
        press('.tile[data-w=ak]')
        assert page.evaluate("HV.$('#card').hidden && HV.sp.who.id==='cstone'")
        press('.tile[data-w=ig]')
        assert 'ぬらして、燃やす' in page.inner_text('.tr')
        press('.fx .chip[data-i="1"]')
        press('.pop [data-p=l]')
        assert page.evaluate("HV.sp.fx.join()==='ig,ak'")
        press('.fx .chip[data-i="0"]')
        shot('cast')
        press('.cast')
        page.wait_for_function("!HV.busy() && HV.world.get('cstone').s.hurt")
        press('[data-s=undo]')
        assert not page.evaluate("HV.world.get('cstone').s.hurt")
        press('[data-s=repeat]')
        point('pot')
        assert page.evaluate("HV.sp.who.id==='pot' && HV.sp.fx.join()==='ig,ak'")
        press('[data-s=clear]')
        press('[data-k=multi]')
        point('cstone')
        assert page.evaluate("HV.ui.targets().length===2")
        press('[data-drop=pot]')
        assert page.evaluate("HV.sp.who.id==='cstone' && HV.ui.targets().length===1")
        press('[data-k=multi]')
        press('[data-k=inspect]')
        assert_popup(page, 'cstone', detail=True)
        press('[data-a=x]')
        press('[data-sw=sel]')
        press('.tile[data-w=tera]')
        press('.box.fx')
        press('.tile[data-w=ak]')
        assert page.evaluate("HV.sp.who.sel[0]==='tera' && HV.sp.fx[0]==='ak'")
        # 条件に合わない鉢植えの説明を見るだけなら、組み立てた文は変わらない。
        point('pot')
        assert_popup(page, 'pot')
        press('#card [data-a=more]')
        assert_popup(page, 'pot', detail=True)
        assert page.is_visible('#card [data-a=aim]')
        assert page.evaluate("HV.sp.who.sel[0]==='tera' && HV.sp.fx[0]==='ak'")
        press('#card [data-a=aim]')
        assert page.evaluate("HV.$('#card').hidden && HV.sp.who.id==='pot' && HV.sp.fx[0]==='ak'")
        press('[data-k=map]')
        assert page.is_visible('.pin[data-p=library]')
        shot('map')
        press('.sheet > .x')
        press('[data-k=book]')
        for tab in ('word','rec','mono','beast','gear','log'):
            press('[data-tb='+tab+']')
            assert page.is_visible('.sheet .bd')
        press('.sheet > .x')
        for w,h in SCREENS[4:] if touch else SCREENS[:4]:
            page.set_viewport_size(dict(width=w,height=h))
            page.wait_for_function('HV.stage.view.w===Math.max(innerWidth,innerHeight)&&HV.stage.view.port===(innerWidth<innerHeight)')
            results=page.evaluate(LAYOUT)
            print(w, h, results, flush=True)
            shot(str(w))
            if results[-1]: errors.append((w,h,results))
        page.evaluate(PORTRAITS)
        assert not errors, errors
    except Exception:
        shot('error')
        if errors:
            print(errors[:3])
        raise
    finally:
        page.context.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge',args=[
         '--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']) as browser:
        for touch in (False,True):
            check(browser,touch)
        print('UI OK')
