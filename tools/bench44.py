"""4.4 本編の実時間再生と研究室の同条件比較。旧版は Git 5828ca5 から読む。
python -B tools/bench44.py lab    研究室の全19条件とピーク、場面切替。既存の測定資料は上書きしない。
python -B tools/bench44.py live   本編の起動と旧新版各60秒のフレーム間隔
python -B tools/bench44.py switch  場面転換・メモリだけを新規起動直後に再測定
python -B tools/bench44.py tiles  すす・石・霜の模様の全画素を旧版と照合
"""
import io
import json
import re
import statistics
import subprocess
import sys
from urllib.parse import urlsplit
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from objects41 import ROOT, ROOMS, FIXTURE
from acting43 import BATTLE

LAB = ROOT/'lab/magic-polish-phase4-3'
sys.path.insert(0,str(LAB/'tools'))
import bench
from lab import lab

OUT = ROOT/'tmp/phase44perf'
BASE = '5828ca5'


def save(key, data):
    OUT.mkdir(parents=True,exist_ok=True)
    (OUT/(key+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=1),encoding='utf8')


def measure():
    # 研究室はページ生成時に本編と同期した4ファイルと配布版を使う。
    with lab(view='1600x900', dpr=1.5, kit=True,
             args=['--js-flags=--expose-gc','--enable-precise-memory-info']) as (p, errors):
        out={'env':p.evaluate("""()=>{
          const g=document.createElement('canvas').getContext('webgl'),e=g?.getExtension('WEBGL_debug_renderer_info');
          return [navigator.userAgent,navigator.hardwareConcurrency,Lab.view.width,Lab.view.height,e&&g.getParameter(e.UNMASKED_RENDERER_WEBGL)]
        }"""),'ms':{},'peak':{}}
        print(out['env'])
        for name, code in bench.CASES.items():
            r=p.evaluate(bench.RUN,[code,40,5])
            out['ms'][name]=r
            print(name,r['ents'],*[round(statistics.median(r[k]),2) for k in ('old','new')],flush=True)
        for ev in ('burn','bigzap','spark','vines','born','slam'):
            v=p.evaluate(bench.PEAK,ev)
            print(ev,*[max(v[k]) for k in ('old','new')],flush=True)
            out['peak'][ev]=v
        out['long']=p.evaluate(bench.LONG)
        print(out['long'])
        assert not errors,errors
        save('lab',out)


# 旧新版のリソースをどちらもメモリから配信。履歴取得、実際のネットワーク待ちは計測に含めない。
def resources(rev):
    def git(*args):
        return subprocess.check_output(['git',*args],cwd=ROOT)
    html=(git('show',rev+':index.html') if rev else (ROOT/'index.html').read_bytes()).decode()
    files=['index.html']+re.findall(r'(?:src|href)="((?:lab|css|js)/[^"?]+\.(?:js|css))',html)
    if rev:
        data=ZipFile(io.BytesIO(git('archive','--format=zip',rev,'--',*files)))
        return {k:data.read(k) for k in files}
    return {k:(ROOT/k).read_bytes() for k in files}


def open_game(browser,files,errors):
    p=browser.new_page(viewport={'width':1366,'height':768})
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('requestfailed',lambda r:errors.append(r.url))
    def serve(route):
        path=urlsplit(route.request.url).path[1:] or 'index.html'
        types={'css':'text/css','js':'text/javascript','html':'text/html'}
        if path not in files:
            return route.abort()
        route.fulfill(body=files[path],content_type=types[path.split('.')[-1]]+'; charset=UTF-8')
    p.route('**/*',serve)
    p.goto('http://finn.test/')
    p.wait_for_selector('[data-g=new]')
    return p


LIVE=r"""async ({H,G,W,U,get,scene},test)=>{""" + BATTLE + r"""
  const {name,seconds}=test;
  H.fx.clear();
  if(name==='battle')battle();else scene(name==='talk'||name==='crowd'?'town':'class','zz');
  if(name==='talk')U.line('hanne','happy','まあ、まあ、まあ！ ふくらんだ！ ふっくら！');
  const f=get('fin'), fo=get('lotta');
  if(name==='battle') {fo.s.up=1; get('yoroi1').s.fire=1;}
  const tick=()=>new Promise(requestAnimationFrame), steps=[], gaps=[];
  const orig=G.draw;
  G.draw=dt=>{const t=performance.now();orig(dt);steps.push(performance.now()-t)};
  G.stop=false;
  try{
    for(let i=0;i<20;i++)await tick();
    steps.length=0;
    const start=await tick(); let prev=start,next=start+100,casts=0;
    while(prev-start<seconds*1000){
      if(prev>=next){
        if(name==='spell'){
          const w=casts%2?'ak':'ig';f.cast=1;
          H.play.fly(w,[fo],false).then(()=>{f.cast=0;H.play.applyWord([fo],{w,neg:false})});
          casts++;
        }else if(name==='crowd'){
          for(const e of W.ents)H.fx.ev(casts%2?'bigzap':'burn',H.objects.impact(e),true);
          casts++;
        }else if(name==='battle'){
          const e=get('yoroi1'); e.act=1; f.cast=1;
          H.fx.ev('bigzap',H.objects.impact(e),true);
          setTimeout(()=>{e.act=f.cast=0},380);
        }
        next+=1400;
      }
      const t=await tick();
      gaps.push(t-prev);prev=t;
    }
    const stats=arr=>{
      const a=arr.slice().sort((x,y)=>x-y),n=a.length;
      return [n,a.reduce((s,x)=>s+x,0)/n,...[.5,.95,.99].map(q=>a[Math.floor(n*q)]),a[n-1],a.filter(x=>x>33.4).length].map(v=>+v.toFixed(2));
    };
    return {ms:stats(gaps),draw:stats(steps),casts,hz:+(1000*gaps.length/(prev-start)).toFixed(1),
      first:stats(gaps.slice(0,120)),last:stats(gaps.slice(-120))};
  }finally{
    G.draw=orig;
    if(name==='talk'){U._next();U._next?.();U.talkClose()}
    await new Promise(r=>setTimeout(r,650));G.stop=true;W.fighting=0;H.fx.clear();
  }
}"""

MEM="""()=>[ObjectArt.bank.bytes,HV.objects.bytes(),HV.plates.stats().used,
  window.MagicArt?.sheets(),window.MagicArt?.stamps(),window.MagicArt?.hits()]"""


def live():
    versions={'old':resources(BASE),'new':resources(None)}
    report={k:{'boot':[],'size':sum(map(len,v.values()))} for k,v in versions.items()}
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as b:
        print(b.version)
        errors=[]
        for i in range(5):
            for k in (['old','new'] if i%2==0 else ['new','old']):
                p=open_game(b,versions[k],errors)
                report[k]['boot'].append(round(p.evaluate("performance.getEntriesByType('navigation')[0].loadEventEnd"),1))
                p.context.close()
        print(report,flush=True)
        for k,v in versions.items():
            p=open_game(b,v,errors)
            h=p.evaluate_handle(FIXTURE,ROOMS)
            session=p.context.new_cdp_session(p)
            def memory():
                session.send('HeapProfiler.collectGarbage')
                return [round(session.send('Runtime.getHeapUsage')['usedSize']/1048576,2),p.evaluate(MEM)]
            for key,seconds in [('class',6),('talk',6),('battle',8),('spell',30),('crowd',10)]:
                r=h.evaluate(LIVE,dict(name=key,seconds=seconds))
                r['memory']=memory()
                report[k][key]=r
                print(k,key,r,flush=True)
            if k=='new':
                p.evaluate('MagicArt.skin.drop()')
                assert p.evaluate('MagicArt.sheets()===0')
            p.context.close()
        assert not errors,errors
    save('live',report)


def switches():
    with lab(view='1600x900', dpr=1.5, kit=True,
             args=['--js-flags=--expose-gc','--enable-precise-memory-info']) as (p, errors):
        data=p.evaluate(bench.LONG)
        print(data)
        assert not errors,errors
        save('switch',data)


def tiles():
    # 本編に渡す前の制作物を、同じ Edge と同じ PNG 出力で比較する。
    path='lab/magic-polish-phase4-3/art/base.js'
    old=subprocess.check_output(['git','show',BASE+':'+path],cwd=ROOT).decode()
    new=(ROOT/path).read_text(encoding='utf8')
    with lab(kit=True) as (p,errors):
        r=p.evaluate("""([old,cur])=>{
          const saved=window.MagicArt;
          function take(js) {
            try {
              eval(js);
              MagicArt.warm();
              return ['stone','frost','soot'].map(k=>MagicArt.tile(k).toDataURL());
            } finally { window.MagicArt=saved; }
          }
          const a=take(old),b=take(cur);
          return a.map((s,i)=>s===b[i]);
        }""",[old,new])
        print('石・霜・すすの一致',r)
        assert all(r) and not errors,errors


if __name__=='__main__':
    {'live':live,'tiles':tiles,'switch':switches,'lab':measure}[sys.argv[1]]()
