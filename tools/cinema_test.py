"""本編の上映と物語への復帰を検査。play.py main が作るテスト用の記録を使う。"""
from argparse import ArgumentParser
import json
from pathlib import Path
from tempfile import gettempdir
from playwright.sync_api import sync_playwright

TOOLS = Path(__file__).resolve().parent
# 物語全体は既存の自動送り。上映は操作試験では等速、障害・再開試験だけ短縮。
WATCH = """([mode,rate])=>{
  const H=HV,M=H.movie,U=H.ui;
  H.auto=1;H.autoPick=0;H.speed=40;
  H.opts.fast=mode==='fast';H.opts.calm=mode==='touch'; H.opts.se=mode==='touch'?0:.65;
  window.report={titles:[],results:[],spoken:[],gains:[],end:[],cuts:[]};
  const title=U.title,gain=H.gain,line=U.line,show=M.show;
  U.title=(a,b)=>{report.titles.push([a,b]);return title(a,b)};
  H.gain=(n,...rest)=>{report.gains.push(n);return gain(n,...rest)};
  U.line=(k,m,t,o)=>{report.spoken.push(t);return line(k,m,t,o)};
  if(mode==='timeout')M.prepare=()=>new Promise(()=>{});
  M.show=async id=>{
    const speed=H.speed;H.speed=rate;
    const film=mode==='timeout'?null:await M.prepare(id);
    if(film){
      const frame=Film.Render.prototype.frame;
      Film.Render.prototype.frame=function(i,t,...args){
        if(!report.cuts.includes(i))report.cuts.push(i);
        if(mode==='fault'&&t>(id==='home'?10.1:8.1))throw Error('描画失敗の検査');
        if(M.player)window.lastPlayer=M.player;
        return frame.call(this,i,t,...args);
      };
    }
    const result=await show(id);H.speed=speed;
    const p=window.lastPlayer;
    report.end.push(!M.active&&!M.player&&!H.stage.stop&&!document.querySelector('.cinema')&&
       (!p||(!p.art.layers.size&&!p.art.ahead&&!p.art.next&&!p.art.job&&!p.sound.nodes.size&&
       !p.sound.ctx&&!p.sound.output&&!p.art.canvas.width)));
    report.results.push([id,result.reason,result.read.length]);
    return result;
  };
}"""


def inspect_controls(page, touch, shots, name):
    p = page
    p.wait_for_function('HV.movie.player?.playing && document.querySelector(".cinema")')
    canvas = p.locator('.cinema canvas')
    pause = p.locator('[data-film=pause]')
    auto = p.locator('[data-film=auto]')
    assert p.evaluate("""()=>{const h=HV.movie.player;
      return h.options.calm===!!HV.opts.calm&&h.options.sound===!!HV.opts.se&&
      document.querySelector('#view').inert&&HV.busy()&&HV.stage.stop&&
      h.art.canvas.width===1600&&h.art.canvas.height===900&&
      getComputedStyle(h.art.canvas).objectFit==='contain'}""")
    p.wait_for_function('HV.movie.player.time>1')
    if shots:
        p.screenshot(path=shots/(name+'.png'))
    if touch:
        pause.tap()
    else:
        p.keyboard.press('Tab')
        assert auto.evaluate('e=>e===document.activeElement')
        p.keyboard.press('Shift+Tab')
        assert canvas.evaluate('e=>e===document.activeElement')
        pause.click()
    t = p.evaluate('HV.movie.player.time')
    p.wait_for_timeout(180)
    assert t == p.evaluate('HV.movie.player.time')
    if touch:
        p.set_viewport_size(dict(width=820, height=1180))
        p.wait_for_function('document.querySelector("#app").classList.contains("port")')
        assert all(b.is_visible() for b in [pause, auto, canvas])
        pause.tap()
        p.set_viewport_size(dict(width=1024, height=768))
        p.wait_for_function('!document.querySelector("#app").classList.contains("port")')
    else:
        pause.click()
    p.wait_for_function('t=>HV.movie.player.time>t', arg=t)
    # ブラウザがバックグラウンドへ移ったときと同じ通知。復帰時はユーザーが再開する。
    p.evaluate("""()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'))}""")
    assert p.evaluate('!HV.movie.player.playing&&!HV.movie.player.sound.nodes.size')
    p.evaluate("""()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}""")
    assert not p.evaluate('HV.movie.player.playing')
    if touch:
        canvas.tap()
        auto.tap()
    else:
        canvas.click()
        auto.click()
    assert not p.evaluate('HV.movie.player.options.auto')
    p.evaluate('HV.movie.player.set("speed",5)')
    p.wait_for_function('HV.movie.player.waiting')
    t = p.evaluate('HV.movie.player.time')
    if shots:
        p.screenshot(path=shots/(name+'-wait.png'))
    if touch:
        canvas.tap()
    else:
        canvas.focus()
        p.keyboard.press('Enter')
    p.wait_for_function('t=>HV.movie.player.time>t', arg=t)
    if touch:
        p.locator('[data-film=skip]').tap()
    else:
        p.keyboard.press('Escape')


def compare(browser,args):
    from base64 import b64decode
    from io import BytesIO
    from PIL import Image,ImageChops
    game,lab=browser.new_page(),browser.new_page()
    game.goto(args.url)
    for movie in ['words','departure','home','autumn','road','founders']:
        lab.goto(args.url.rstrip('/')+'/lab/cinematics/?movie='+movie+'&view=1')
        lab.wait_for_function('window.studio?.ready')
        game.evaluate("id=>{window.showing=HV.movie.show(id)}", movie)
        game.wait_for_function('HV.movie.player && document.querySelector(".cinema")')
        times=game.evaluate('()=>{const p=HV.movie.player;p.pause();return p.film.cuts.map(c=>c.start+c.poster)}')
        for text in [False,True]:
            diff=[]
            for t in times:
                frames=[]
                for page in (lab,game):
                    data=page.evaluate("""([t,text])=>{
                        const p=window.studio?.player||HV.movie.player;
                        p.set('text',text);p.seek(t);
                        return p.art.canvas.toDataURL().split(',')[1];
                    }""",[t,text])
                    with Image.open(BytesIO(b64decode(data))) as im:
                        assert im.size==(1600,900)
                        frames.append(im.convert('RGB'))
                diff.append(max(v[1] for v in ImageChops.difference(*frames).getextrema()))
            print(movie,'字幕',text,'最大階調差',diff,flush=True)
            assert max(diff)<=1
        game.evaluate('()=>{HV.movie.player.skip();return showing}')
    game.close()
    lab.close()


def case(browser, args, movie, mode, word):
    day = movie == 'departure'
    step = 'v2' if day else 'b2'
    touch = mode == 'touch'
    rate = 1 if mode in ('touch', 'keys', 'full') else 15
    size = (1180, 820) if touch else (1366, 768)
    p = browser.new_page(viewport=dict(zip(('width','height'), size)), has_touch=touch)
    p.set_default_timeout(75000 if mode == 'full' else 18000)
    errors, requests = [], []
    p.on('pageerror', lambda e: errors.append(e.stack))
    p.on('request', lambda r: requests.append(r.url))
    p.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    p.on('requestfailed', lambda r: errors.append(r.url) if mode != 'missing' else None)
    p.on('console', lambda m: errors.append(m.text) if m.type=='error' and mode!='missing' else None)
    p.goto(args.url)
    assert not any('/lab/cinematics/' in u and '/cinematics/study/' not in u for u in requests)
    if mode=='missing':
        path = 'kit/player.js' if day else 'art/backgrounds/orrery.js'
        p.route('**/lab/cinematics/'+path+'*', lambda r: r.abort(), times=1)
    data = (args.saves/('main_'+step+'.json')).read_text('utf8')
    # 標準ルートで未習得の場合、ソム分岐の検査に限り手元の複製に一語足す。
    if word == 'som':
        state = json.loads(data)
        if word not in state['words']:
            state['words'].append(word)
            data = json.dumps(state, ensure_ascii=False)
    p.evaluate('s=>localStorage.setItem(HV.SAVE_KEY,s)', data)
    p.reload()

    def start():
        p.evaluate(WATCH, [mode, rate])
        p.add_script_tag(path=str(TOOLS/'bot.js'))
        p.evaluate("""()=>{const idle=BOT.idle;BOT.idle=()=>idle(90000)}""")
        p.locator('[data-g=cont]').click()

    start()
    p.wait_for_function('!HV.busy()&&HV.world.place')
    p.evaluate("""([target,word])=>{BOT.cast(target,[word]).catch(e=>console.error(e.message))}""",
               ['barrels', 'ruf'] if day else ['libra', word])
    if mode in ('touch','keys'):
        inspect_controls(p, touch, args.shots, movie+'-'+mode)
    if mode=='reload':
        p.wait_for_function('HV.movie.player?.playing')
        assert p.evaluate("HV.load().step") == ('a1' if day else 'b2')
        p.reload()
        start()
    p.wait_for_function('report.results.length&&!HV.busy()')
    result = p.evaluate("""()=>({...report,history:HV.ui.history.map(a=>a[1]),step:HV.S.step,
      w:HV.S.f.kindw,exp:HV.S.exp,bag:HV.S.bag,done:!!HV.S.f.libraDone,
      ready:!document.querySelector('#view').inert&&!document.querySelector('#fade').classList.contains('on')})""")
    expected = 'skip' if mode in ('keys','touch') else 'error' if mode in ('missing','fault','timeout') else 'end'
    print(movie, mode, word, result['results'], result['step'], result['exp'], result['gains'], errors, flush=True)
    assert not errors and result['ready'] and result['end']==[True], result
    assert len(result['results'])==1 and result['results'][0][:2]==[movie,expected], result
    if expected=='end':
        assert result['cuts']==[0,1,2,3]
    if mode=='fault':
        assert result['results'][0][2]==1
    if day:
        assert result['step']=='a1' and result['bag']==['mebae','seifuku']
        assert result['titles']==[['それから ひと月','旅立ちの朝']]
        assert result['gains'].count(4)==(0 if mode=='reload' else 1)
        labels=['……行ってきます、','ふりむくたびに','そして、丘を','ハルヴェルン魔法学院','（じいちゃん。ぼく、','うわあ……。一、']
    else:
        assert result['step']=='e2' and result['w']==word and result['done']
        assert result['gains'].count(30)==1
        labels=['何千という字が','きれーーーい！！','（じいちゃんの言葉！','フィンは、最後の一文字が','…………。','……ソノ、イエノ']
    indices=[]
    for prefix in labels:
        hits=[i for i,t in enumerate(result['history']) if t.startswith(prefix)]
        assert len(hits)==1,(prefix,result['history'])
        indices.append(hits[0])
    assert indices==sorted(indices)
    assert any(t.startswith(labels[0]) for t in result['spoken'])==(mode in ('missing','timeout'))
    if mode=='fault' and not day:
        assert any(t.startswith('丘へ。町へ。') for t in result['spoken'])
    if mode=='missing' and day:
        assert p.evaluate("async()=>!!await HV.movie.prepare('home')")
    assert not any('/cinematics/studio/' in u or '/cinematics/images/' in u for u in requests)
    assert p.evaluate("HV.load().step===HV.S.step&&HV.load().exp===HV.S.exp")
    if mode=='reload':
        p.reload()
        start()
        p.wait_for_function('!HV.busy()&&HV.world.place')
        assert p.evaluate('()=>[HV.S.step,HV.S.exp,report.results.length]')==[result['step'],result['exp'],0]
    p.close()


if __name__=='__main__':
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('--url',default=(TOOLS.parent/'index.html').as_uri())
    ap.add_argument('--saves',type=Path,default=Path(gettempdir())/'beyond9_ck')
    ap.add_argument('--shots',type=Path)
    ap.add_argument('--mode',choices=['full','keys','touch','fault','reload','missing','timeout','fast'])
    ap.add_argument('--compare',action='store_true',help='ローカルHTTPの本編と制作室を原寸で照合（Pillow使用）')
    ap.add_argument('--movie',choices=['home','departure'])
    args=ap.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True,exist_ok=True)
    flags = ['--disable-gpu'] if args.compare else []
    with sync_playwright() as pw,pw.chromium.launch(channel='msedge',args=flags) as browser:
        if args.compare:
            compare(browser,args)
            raise SystemExit(0)
        for name in ([args.movie] if args.movie else ['departure','home']):
            for mode in ([args.mode] if args.mode else ['fast','keys','touch','missing','timeout','fault','reload']):
                case(browser,args,name,mode,{'keys':'som','touch':'ami'}.get(mode,'sana') if name=='home' else '-')
