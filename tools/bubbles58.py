"""本編の吹き出しを各フレームで計測。専用の Edge とテスト用の記録だけを使う。"""
import argparse
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root/'lab/visual-phase5-3-a2/tools'))
from room import local

opt = argparse.ArgumentParser()
opt.add_argument('records', type=Path, help='冬の実走で保存した x2.json と j2.json のディレクトリ')
opt.add_argument('--url', default='/')
opt.add_argument('--before', action='store_true')
opt.add_argument('--sizes', nargs='+', default=['1363x936','1024x768'])
opt.add_argument('--roll-only', action='store_true')
args = opt.parse_args()
out = Path(os.environ['TMPDIR'])

# 画面上に描かれた四辺を比較し、吹き出しの先端にも余白を取る。配置処理とは別の計測。
observer = """()=>{
  const H=HV, U=H.ui, G=H.stage, W=H.world, $=H.$;
  window.stats={frames:0,max:0,hits:{},speakers:[]};
  const frame=U.frame;
  U.frame=function(...a){
    frame(...a);
    const v=G.view;
    function rect(d){
      const b=d.getBoundingClientRect();
      return v.port?[b.top,v.h-b.right,b.bottom,v.h-b.left]:[b.left,b.top,b.right,b.bottom];
    }
    const bubbles=[...document.querySelectorAll('#bubs .bub')].filter(d=>d.offsetWidth&&getComputedStyle(d).visibility==='visible');
    stats.speakers=bubbles.map(d=>d.dataset.speaker||d.textContent);
    if(!bubbles.length)return;
    stats.frames++;stats.max=Math.max(stats.max,bubbles.length);
    const blocks=[];
    for(const d of document.querySelectorAll('#hud:not(.away) :is(#where,#tools),#card,#log .ln,#toast .tst,.tst.victory,#panel:not(.away),#talk .tb')){
      if(!d.offsetWidth||getComputedStyle(d).opacity==='0')continue;
      const b=rect(d);
      if(d.matches('#where.unsaved')){
        const a=getComputedStyle(d,'::after');
        b[3]+=parseFloat(a.top)-d.clientHeight+parseFloat(a.height)+parseFloat(a.paddingTop)+parseFloat(a.paddingBottom);
      }
      blocks.push([d.id||d.className,b]);
    }
    for(const e of W.ents){
      if(e.gone||e.ghost||e.alpha===0)continue;
      if(!U.cine&&H.sp.marks?.includes(e)){
        const h=G.head(e),a=G.screen(h.x-16,h.y-55),b=G.screen(h.x+16,h.y-12);
        blocks.push(['矢印 '+e.id,[a.x,a.y,b.x,b.y]]);
      }
      if(!e.d.person||e.s.hid)continue;
      const b=G.box(e), p=G.screen(b.x-b.w/2,b.y-.91*b.h), q=G.screen(b.x+b.w/2,b.y-.62*b.h);
      blocks.push(['顔 '+e.id,[p.x,p.y,q.x,q.y]]);
    }
    function error(k){stats.hits[k]=(stats.hits[k]||0)+1}
    for(const d of bubbles){
      const b=rect(d);
      const text=document.createRange();text.selectNodeContents(d);
      const q=text.getBoundingClientRect(),r0=d.getBoundingClientRect();
      if(q.left<r0.left||q.top<r0.top||q.right>r0.right||q.bottom>r0.bottom)error('文字切れ');
      const tip=getComputedStyle(d,'::after');
      if(tip.display!=='none'&&tip.content!=='none')b[3]+=10;
      if(b[0]<0||b[1]<0||b[2]>v.w||b[3]>v.h)error('画面外');
      for(const [k,r] of blocks)
        if(b[0]<r[2]&&r[0]<b[2]&&b[1]<r[3]&&r[1]<b[3])error(k);
      blocks.push(['吹き出し',b]);
    }
  };
}"""


def run(s, arg=None):
    return page.evaluate("""async a=>{
      const H=HV,U=H.ui,W=H.world,G=H.stage,Q=H.sp,Y=H.play;
      const cast=async(ids,fx)=>{
        U.closeCard();U.clearSpell();Q.who=Array.isArray(ids)?{id:ids[0],ids}:{id:ids};Q.fx=fx.split(' ');
        U.refresh();await Y.cast();
      };
    """+s+"}",arg)


def start(key):
    if key=='zz':
        data={'opw.beyond9.finn.v1':(root/'tools/fixtures/saves/v021/main_free.json').read_text(encoding='utf8')}
    else:
        data=json.loads((args.records/(key+'.json')).read_text(encoding='utf8'))
    page.evaluate('a=>{HV.store.close?.();localStorage.clear();Object.assign(localStorage,a)}',data)
    page.reload()
    result=run("""H.auto=1;H.speed=50;H.opts.fast=1;H.opts.se=H.opts.bgm=0;
      const s=H.store.title().now;await H.begin(s.state,s);
      U.hush();G.snap();H.speed=1;H.opts.fast=0;
      return [H.S.step,W.place,W.ents.map(e=>e.id)]""")
    assert result[0]==key,result
    page.evaluate(observer)


def sample(label, least=1):
    page.wait_for_function('n=>window.stats.speakers.length>=n',arg=least,timeout=3500)
    row=run('await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));return stats')
    print(size,label,row,flush=True)
    page.screenshot(path=out/(size+'-'+label+'.jpg'),quality=88)
    if args.before:
        if label=='roll':
            assert row['hits'].get('吹き出し'),row
    else:
        assert len(row['speakers'])>=least,row
        assert not row['hits'],row
    assert not errors,errors[:3]


def tap(sel):
    d=page.locator(sel).first
    (d.tap if touch else d.click)(timeout=4500)


def conversation():
    assert run("""const before=U.history.length;
        await U.line('lotta','think','……フィン？');
        const cleared=!H.$('#bubs').children.length && U.history.length===before+1;
        U.talkClose();return cleared""")
    run("""U.say('fin','今のは？',1800);U.say('fin','今のは なんだろう。',1800);
        U.say('nils','……聞こえた？',1800);U.say('lotta','うん、聞こえたよ！',1800);
        Y.showCard(W.get('fin'))""")
    sample('talk-'+str(run("return H.S.ch")),3)
    assert run("return H.$('#bubs').children.length===3 && !H.$('#bubs').textContent.includes('今のは？')")
    run("U.closeCard();U.hush('move');U.say('lotta','……。',100)")
    page.wait_for_function("!document.querySelector('#bubs .bub')",timeout=3500)
    if not args.before:
        assert not run("return Object.keys(stats.hits).length")


def rotate():
    # 四人目の発言で最も古い一言だけが退く。掲示中に回転・拡大して再配置を試す。
    run("""U.say('yorn','風が 出てきたな。',15000);
        U.say('lotta','ねえ、あの風船、こっちに 飛んでこない？',15000);
        U.say('nils','……あの。ぼくの すぐ上。',15000);
        U.say('fin','二人とも、上を見て！',15000);
        U.toast('おしらせ','',15000);U.log('みんなで 空を 見上げた。',15000);
        G.look(485,40,1.18)""")
    page.wait_for_function("stats.speakers.length===3")
    assert run("""return U.history.slice(-5,-1).map(x=>x[1][0]).join('')==='風ね…二' &&
        !H.$('#bubs').textContent.includes('風が') && H.$('#bubs').children.length===3""")
    for width,height in [(768,1024),(1024,768)]:
        page.set_viewport_size({'width':width,'height':height})
        page.wait_for_function("portrait=>HV.stage.view.port===portrait",arg=width<height)
        sample('turn-'+str(width),3)
    run("U.showLog()")
    page.wait_for_function("stats.speakers.length===0")
    tap('#top .x')
    page.wait_for_function("stats.speakers.length===3")
    assert not run("return Object.keys(stats.hits).length")
    run('U.hush();G.look();G.snap()')


def check():
    start('x2')
    tap('[data-k=map]')
    xy=run("const b=G.body(W.get('pupilB'));return G.screen(b.cx,b.cy)")
    x,y=xy['x'],xy['y']
    if w<h:
        x,y=w-y,x
    (page.touchscreen.tap if touch else page.mouse.click)(x,y)
    assert run("return Q.who?.id==='pupilB'")
    tap('.tile[data-w=ami]')
    tap('#panel .cast')
    sample('roll',2)
    assert run("""return H.S.step==='x2'&&U.history.slice(-2).map(x=>x[1]).join('').includes('点呼の途中') &&
        H.$('#bubs').textContent.includes('一枚目で')""")
    if not args.before:
        assert run("""const list=()=>Array.from(document.querySelectorAll('#bubs .bub'),d=>d.dataset.speaker).join();
            const old=U.history.length, first=list();
            await cast('pupilB','ami');
            return first==='ロッタ,ニルス' && first===list() && U.history.length===old+1 &&
                U.history.at(-1)[1].includes('一枚目で') && H.S.step==='x2'""")
        sample('repeat',2)
    if args.roll_only:
        return
    if not args.before:
        # 警告の描画状態だけを模擬し、実際の保存処理は変えない。
        run("H.$('#where').classList.add('unsaved')")
        sample('notice',2)
        run("H.$('#where').classList.remove('unsaved')")
    conversation()
    start('j2')
    run("""H.speed=5;await cast(['arrow4','sledge'],'lumi');H.speed=1;
      U.say('lamper','氷だからなあ！　予備なら まだあるぞ。');U.say('nils','……鈴の音。')""")
    sample('west',3)
    start('zz')
    run("H.speed=5;await cast(['lotta','nils'],'ruf');H.speed=1")
    sample('autumn',2)
    run("H.speed=5;await cast(['lotta','nils'],'non ruf');await cast('fin','ami');H.speed=1")
    sample('rapid',2)
    conversation()
    if not args.before and size=='1024x768':
        rotate()


with local() as base,sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    for size in args.sizes:
        w,h=map(int,size.split('x'))
        touch=min(w,h)<=820
        errors=[]
        page=browser.new_page(viewport={'width':w,'height':h},has_touch=touch)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        page.on('requestfailed',lambda r:errors.append(r.url))
        page.goto(urljoin(base,args.url))
        try:
            check()
            assert not errors,errors[:3]
        except Exception:
            page.screenshot(path=out/(size+'-error.jpg'))
            print('停止',size,errors[:3],run("return [H.S.step,W.place,W.ents.map(e=>e.id),Q.who]"),flush=True)
            raise
        finally:
            page.context.close()
    browser.close()
    print('完了',args.sizes)
