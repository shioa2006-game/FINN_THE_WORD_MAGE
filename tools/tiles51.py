"""札の順序・費用・配置の回帰検査。--before 改修前ルート で15枚の実画素も照合。"""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SIZES = [(1920,1080),(1366,768),(1280,720),(1180,820),(1024,768),(1180,680),(820,1180),(844,390)]

# 4種類の実際の表記を測り、同じ最長幅の札が増えた際の段数を試算。
LAYOUT = """before=>{
  const H=HV,U=H.ui,Q=H.sp,$=H.$,grid=$('.tiles'),order=H.WORD_ORDER;
  const assert=(ok,note)=>{if(!ok)throw Error(note)};
  const sizes=[], compact=$('#app').matches('.small,.mid');
  let minTile=0;
  for(const n of [1,8,9,10,11,12,13,14,15]){
    H.S.words=order.slice(0,n).reverse();
    for(const focus of ['who','fx'])for(const neg of n===1?[false]:[true,false]){
      const a=neg?['non']:[];
      Q.who=focus==='who'?{sel:a}:{id:'cstone'}; Q.fx=focus==='fx'?a:[]; Q.focus=focus; U.refresh();
      const buttons=[...grid.children];
      assert(buttons.map(t=>t.dataset.w).join()===order.slice(0,n).join(),'語順 '+n);
      const current=buttons.map(t=>{
        const r=t.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        assert(r.left>=-.5&&r.top>=-.5&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5&&t.contains(hit),t.dataset.w+' '+n);
        if(n===15)for(const el of t.children)minTile=Math.max(minTile,el.offsetWidth+4);
        return [t.offsetLeft,t.offsetTop,t.offsetWidth,t.offsetHeight];
      });
      if(!sizes[n])sizes[n]=current;
      assert(JSON.stringify(sizes[n])===JSON.stringify(current),'選択中に移動 '+n);
      assert(new Set(current.map(t=>t[1])).size===(compact&&n>8?2:1),'段数 '+n);
    }
  }
  if(before)return {sizes};
  const width=grid.clientWidth,gap=parseFloat(getComputedStyle(grid).columnGap);
  const plans=[16,18,20,22,24,26].map(n=>{
    const {columns,rows}=U.tileLayout(n,{width,gap,minTile,compact});
    assert(rows===(compact||n*(minTile+gap)>width+gap?2:1),'折返し '+n);
    assert(columns===Math.ceil(n/rows)&&columns*rows>=n,'列数 '+n);
    return rows+'×'+columns;
  });
  assert(U.tileLayout(16,{width:16*64+15*5,minTile:64,gap:5}).rows===1,'ちょうど');
  assert(U.tileLayout(16,{width:16*64+15*5-1,minTile:64,gap:5}).rows===2,'1px不足');
  return {sizes,plans,minTile};
}"""

BATTLE = """()=>{
  const H=HV,B=H.battle,U=H.ui,$=H.$,Q=H.sp,W=H.world;
  const assert=(ok,note)=>{if(!ok)throw Error(note)};
  const hero=H.gear.hero(H.S);
  const test=(who,fx,to,error='')=>{
    const b=H.bt=B.create({hero,foes:['kaeru'],env:[H.thing('stone','cstone',720,590)]});
    W.ents=b.ents; W.fighting=1;
    if(error==='voice')b.voice=1;
    if(error==='eaten')b.eaten.ig=1;
    Object.assign(Q,{who,fx,to,focus:'fx'});U.refresh();
    const sp=U.spell(),n=(who.sel||[]).length+fx.length;
    assert(U.cost()===n&&$('.box.fx label span').innerText.startsWith(n+' ／'),'語数 '+n);
    assert(B.check(b,sp)===error&&!!$('.cast').dataset.no===!!error,'可否 '+error);
    if(error)return;
    const initial=b.voice, ids=U.targets().map(e=>e.id);
    const used=$('.stat .use').style.width;
    assert(Math.abs(parseFloat(used)-100*n/b.maxVoice)<.01,'声の予告 '+used);
    const [aim]=[...B.castG(b,sp)];
    assert(initial-b.voice===n&&ids.join()===aim.targets.join(),'消費・対象 '+fx);
  };
  test({id:'kaeru1'},['ig','ig']);
  test({sel:[]},['ak']);
  test({sel:['non','tera']},['non','vel']);
  test({id:'cstone'},['ig','vel'],'kaeru1');
  test({id:'kaeru1'},Array(hero.breath+1).fill('ig'),null,'breath');
  test({id:'kaeru1'},['ak','ig'],null,'voice');
  test({sel:['ig']},['ak'],null,'eaten');
}"""


def inspect(browser, path, before=False):
    errors, frames = [], []
    with browser.new_context(has_touch=True) as context:
        page=context.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto((path.resolve()/'index.html').as_uri())
        page.evaluate("""async()=>{
          const H=HV; H.noSave=true; H.speed=40; H.auto=1;
          await H.begin(Object.assign(H.newState(),{phase:'free',step:'zz',place:'class',
            f:{in_zz:1,sel:1},exp:1080,words:H.WORD_ORDER.slice()}));
          await document.fonts.ready;
        }""")
        for w,h in SIZES:
            page.set_viewport_size(dict(width=w,height=h))
            page.evaluate('HV.stage.resize()')
            data=page.evaluate(LAYOUT,before)
            png=page.locator('.tiles').screenshot(animations='disabled',timeout=5000)
            frames.append((data['sizes'],sha256(png).hexdigest()))
            if not before:
                print(w,h,'最小幅',data['minTile'],'試算',*data['plans'])
                page.locator('.tile[data-w=ami]').tap()
                assert page.evaluate("HV.sp.fx.join()==='ami'")
                # 一時的に既存札を別IDで複製。未採用の語彙・追加の法則は用意しない。
                page.evaluate("""()=>{
                  HV.WORDS.qa={...HV.WORDS.ami,id:'qa'};
                  HV.WORD_ORDER.push('qa');HV.S.words.push('qa');
                  HV.sp.fx=['non'];HV.ui.refresh();
                  if(document.querySelectorAll('.tile').length!==16)throw Error('16枚目');
                }""")
                page.locator('.tile[data-w=qa]').tap()
                assert page.evaluate("""()=>{
                  const ok=HV.sp.fx.join()==='non,qa'&&HV.ui.cost()===2;
                  HV.sp.fx=[];HV.WORD_ORDER.pop();HV.S.words.pop();delete HV.WORDS.qa;
                  HV.ui.refresh();return ok;
                }""")
        if not before:
            page.evaluate(BATTLE)
        assert not errors,errors
    return frames


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--before',type=Path)
    args=parser.parse_args()
    with sync_playwright() as pw,pw.chromium.launch(channel='msedge',args=['--disable-gpu']) as browser:
        after=inspect(browser,ROOT)
        if args.before:
            old=inspect(browser,args.before,True)
            for size,(a,b) in zip(SIZES,zip(after,old)):
                assert a[0]==b[0],(size,'配置の差')
                assert a[1]==b[1],(size,'15枚の画像差')
            print('旧版との配置・画像差0')
        print('Edge',browser.version,'戦闘・タップ・段数 OK')