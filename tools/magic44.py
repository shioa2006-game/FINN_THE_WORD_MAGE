"""統合版の起動・配布ファイル・着弾経路を照合する。専用の一時ブラウザーで実行。
python -B tools/magic44.py
python -B tools/magic44.py --public   公開直後の確認用。手もとの公開ファイルと照合。
"""
import argparse
import re
import subprocess
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from objects41 import ROOT, FIXTURE, ROOMS

DEMO = 'lab/magic-polish-phase4-3/'
KIT = DEMO + 'kit/magic.js'
PAGE = 'https://shioa2006-game.github.io/FINN_THE_WORD_MAGE/'
LIVE = ['index.html', KIT, 'css/academy.css', *['js/'+n+'.js' for n in
        ['stage', 'magic', 'plates', 'cast', 'fx', 'main', 'fight']]]


def versions():
    def tags(html):
        return dict((s.split('?')[0], s) for s in re.findall(r'(?:src|href)="([^"]+)"', html))
    old = tags(subprocess.check_output(['git', 'show', '5828ca5:index.html'], cwd=ROOT).decode())
    now = tags((ROOT/'index.html').read_text(encoding='utf8'))
    for name in LIVE[1:]:
        assert now[name] != old.get(name), name


CHECK = r"""async ({H,G,W,get,scene,frame})=>{
  const K=MagicArt, F=H.fx, seen=[], audio=[], send=K.impact, sound=H.audio.se;
  scene('class');const a=get('fin'),e=get('lotta'),b=G.body(e);
  K.impact=(ev,...args)=>{seen.push(ev);return send(ev,...args)};
  H.audio.se=k=>audio.push(k);
  const cat=K.catalog();
  try {
    for(const {ev} of cat) {
      F.clear();seen.length=audio.length=0;
      F.ev(ev,b);
      if(seen.length!==1||seen[0]!==ev||audio.length>1)
        throw Error(JSON.stringify([ev,seen,audio]));
      frame();
    }
    F.clear();if(K.hits())throw Error('消去後に着弾が残存');
    seen.length=0; K.on=false;
    await H.magic.launch(a,'ig',[e],false);F.ev('burn',b);frame();
    if(seen.length||K.hits())throw Error('旧描画にも着弾');
    F.clear();K.on=true;
    const next=H.magic.launch(a,'ak',[e],false);
    F.clear();await next;frame();
    if(K.hits()||F.list().length)throw Error('場面変更後に詠唱が残存');
    const q=H.play.fly('ig',[e],false);
    for(let i=0;i<10;i++){await H.wait(44);frame()}
    await q;await H.play.applyWord([e],{w:'ig',neg:false});frame();
    if(!e.s.fire||!K.stats.skin||!K.hits())throw Error('火の着弾なし');
    G.t-=1;frame();
    if(K.hits())throw Error('時間を戻した後に着弾が残存');
    return [cat.length,K.states(),seen];
  } finally {K.impact=send;H.audio.se=sound;K.on=true;F.clear()}
}"""


def check(browser, public):
    errors=[]
    url=PAGE if public else ROOT.as_uri()+'/'
    def open_page(path, files, reload=False):
        p=browser.new_page(viewport={'width':1366,'height':768})
        got={}
        def record(r):
            if r.status>=400:
                errors.append((r.url,r.status))
            if r.url.startswith(url):
                key=urlsplit(r.url).path[len(urlsplit(url).path):]
                if not key or key.endswith('/'):
                    key+='index.html'
                if key in files:
                    got[key]=r
        p.on('response',record)
        p.on('requestfailed',lambda r:errors.append((r.url,r.failure)))
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(90000)
        for i in range(2 if reload else 1):
            got.clear()
            if i:
                p.reload()
            else:
                p.goto(url+path+('' if public else 'index.html'))
            if path:
                p.wait_for_function("window.LabApp?.S.T>0.1")
            else:
                p.wait_for_selector('[data-g=new]')
            def clean(s):
                return s.replace(b'\r\n',b'\n')
            bad=[k for k in files if k not in got or clean(got[k].body())!=clean((ROOT/k).read_bytes())]
            print(p.url,p.title(),len(got),'相違',bad,errors[:3])
            assert not bad and not errors,(bad,errors[:4])
        return p
    p=open_page('',LIVE,True)
    assert p.evaluate("document.querySelector('meta[name=version]').content==='0.3.1' && !!window.MagicArt?.on")
    p.locator('[data-g=new]').click()
    p.wait_for_function("HV.world.place==='village' && HV.ui.history.some(r=>r[1].includes('火にも、風にも'))")
    print('新規開始',p.evaluate('[HV.S.step,HV.world.place]'))
    p.context.close()
    p=open_page('',LIVE)
    result=p.evaluate_handle(FIXTURE,ROOMS).evaluate(CHECK)
    print('着弾・状態・詠唱',result)
    assert result[0]==123
    p.context.close()
    p=open_page(DEMO,[DEMO+f for f in ['index.html','gallery/app.js','stage.html','art/base.js','art/spell.js','gallery/host/stage.js']])
    p.locator('#play').click()
    p.locator('#fore').click()
    p.wait_for_function("LabApp.idle && !LabApp.S.play")
    assert 'うまく描けません' not in p.locator('#note').inner_text()
    print('比較デモ',p.locator('figcaption').all_text_contents(),p.evaluate('LabApp.S.T'))
    assert not errors,errors[:5]
    p.context.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--public',action='store_true')
    opts=parser.parse_args()
    versions()
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        check(browser,opts.public)
