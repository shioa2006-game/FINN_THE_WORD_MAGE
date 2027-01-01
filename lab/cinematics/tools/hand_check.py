"""手元比較の画面検査。既存の試写用 Edge と新しいコンテキストだけを使う。

  python -B lab/cinematics/tools/hand_check.py QAの出力先
先に hand_study.py で見本を含むローカル版を作る。
"""
import argparse
import json
from pathlib import Path
import struct

from playwright.sync_api import sync_playwright
from hand_study import IDS, ROOT, serve

# 作画見本との対応点をフレーム単位で固定。開始・終端も別途確認する。
POSES = {'043': [6, 49, 122], '087': [11, 65, 182], '090': [25, 114]}
LAST = {'043': 144, '087': 276, '090': 252}
# 比較UIや現行の舞台を含めず、改善版1枚の描画を計測。1画素の同期読取を含める。
BENCH = """([key,last])=>{
  const c=document.createElement('canvas');c.width=1536;c.height=768;
  const g=c.getContext('2d',{willReadFrequently:true}), ms=[];
  for(let i=-8;i<=last;i++){
    const start=performance.now();
    HandStudy.draw(g,key,Math.max(i,0)/last);
    if(g.getImageData(768,384,1,1).data[3]!==255)throw Error('透明な画面');
    if(i>=0)ms.push(performance.now()-start);
    if(!g.getTransform().isIdentity||g.globalAlpha!==1)throw Error('状態が次のコマに残る');
  }
  ms.sort((a,b)=>a-b);
  return {count:ms.length,median:+ms[Math.floor(ms.length/2)].toFixed(2),
          p95:+ms[Math.ceil(ms.length*.95)-1].toFixed(2),max:+ms.at(-1).toFixed(2)};
}"""
READY = """([key,f])=>{
  const canvas=document.getElementById('new');
  return canvas.dataset.work===key && Number(canvas.dataset.frame)===f
         && !document.querySelector('#status.warn');
}"""


# 動作が終わったコマから終端まで、手や道具も含めて全画素を比較する。
STILL = """([key,first,last,pose])=>{
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d',{willReadFrequently:true});
  function pixels(f){
    HandStudy.draw(g,key,f/last);
    return new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer);
  }
  const ref=pixels(last);
  if(pixels(25).every((v,i)=>v===ref[i]))throw Error(key+' 開始時から静止');
  if(pixels(pose).some((v,i)=>v!==ref[i]))throw Error(key+' 終端と指定姿勢が異なる');
  for(let f=first;f<=last;f++){
    if(pixels(f).some((v,i)=>v!==ref[i]))throw Error(key+' 静止後の動き '+f);
  }
}"""


def ready(page,key,f):
    page.wait_for_function(READY,arg=[key,f],timeout=12000)
    if page.url.startswith('http:'):
        assert page.evaluate("Math.round(document.querySelector('#reel').contentWindow.Projector.time*60)")==f


def verify(page,url,out,local):
    mode='file' if local else 'http'
    playback={}
    for i,(key,entry) in enumerate(IDS.items()):
        poses=POSES[key]
        if local:
            if not i:
                page.goto((out/'index.html').as_uri())
            else:
                page.locator('#works button').nth(i).click()
        else:
            page.goto(url+'lab/cinematics/shorts.html?id='+entry+'&play=0')
            link=page.locator('#studyLink')
            page.wait_for_function("id=>document.querySelector('#studyLink').href.endsWith('?id='+id)",arg=entry)
            page.wait_for_function("document.querySelector('#frame').getAttribute('aria-busy')==='false'")
            link.click()
            page.wait_for_url('**/study.html*')
            ready(page,key,poses[1])
            assert page.locator('#empty').is_visible()
            page.set_input_files('#files',[out/'samples'/f'{k}.png' for k in IDS])
        ready(page,key,poses[1])
        page.locator('#model').evaluate('img=>img.decode()')
        assert page.locator('#model').evaluate('img=>2*img.naturalHeight/img.naturalWidth')==len(poses)
        assert page.locator('#poses button').count()==len(poses)
        for n,f in enumerate(poses,1):
            page.locator('#poses button').nth(n-1).click()
            ready(page,key,f)
            assert page.locator('#stageNo').inner_text()==f'{n} / {len(poses)}'
            if local:
                page.screenshot(path=out/'comparison'/f'{key}-{n}.png', full_page=True)
        page.locator('#follow').uncheck()
        page.click('#start')
        ready(page,key,0)
        assert page.locator('#stageNo').inner_text().startswith(str(len(poses)))
        page.locator('#follow').check()
        assert page.locator('#stageNo').inner_text().startswith('1')
        page.click('#next')
        ready(page,key,1)
        page.click('#prev')
        ready(page,key,0)
        page.select_option('#speed','.25')
        page.click('#play')
        page.wait_for_function("Number(document.querySelector('#frame').value)>=5")
        page.click('#play')
        f=int(page.input_value('#frame'))
        ready(page,key,f)
        page.wait_for_timeout(100)
        assert 5<=f<30 and int(page.input_value('#frame'))==f
        page.click('#start')
        ready(page,key,0)
        if not i:
            for rate in ('.1','.5'):
                page.select_option('#speed',rate)
                page.click('#play')
                page.wait_for_function("Number(document.querySelector('#frame').value)>=3")
                page.click('#start')
                ready(page,key,0)
        page.select_option('#speed','1')
        # 描画済みコマ番号の更新を数える。実モニターの更新回数とは異なる。
        page.evaluate("""()=>{
          const canvas=document.querySelector('#new');
          window.times=[];
          window.counter=new MutationObserver(()=>times.push([performance.now(),+canvas.dataset.frame]));
          counter.observe(canvas,{attributes:true,attributeFilter:['data-frame']});
        }""")
        page.click('#play')
        ready(page,key,LAST[key])
        frames=page.evaluate('()=>{counter.disconnect();return times;}')
        assert all(a[1]<b[1] for a,b in zip(frames,frames[1:]))
        playback[key]=[len(frames),round(frames[-1][0]-frames[0][0])]
        assert page.locator('#play').get_attribute('data-active')=='play'
        if local and key=='043':
            # 末節が柄の奥に抜けるところと、親指を開く間の重なりを見比べる。
            for f in [66, 74, 82, 90, 98]:
                page.fill('#frame',str(f))
                page.press('#frame','Enter')
                ready(page,key,f)
                page.screenshot(path=out/'comparison'/f'043-release-{f}.png',full_page=True)
        if local and key=='087':
            page.screenshot(path=out/'comparison'/'087-end.png',full_page=True)
            page.fill('#frame','233')
            page.press('#frame','Enter')
            ready(page,key,233)
            page.screenshot(path=out/'comparison'/'087-both.png',full_page=True)
        page.click('[data-layout=pair]')
        assert not page.is_visible('#old')
        page.click('[data-focus=new]')
        assert not page.is_visible('#crop')
        page.click('#new')
        assert page.input_value('#zoom')=='2'
        box=page.locator('#new').bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+80,y-20,steps=4)
        page.mouse.up()
        assert page.evaluate("""()=>{
          const tr=['new','crop','old'].map(id=>document.getElementById(id).style.transform);
          return new Set(tr).size===1 && !tr[0].startsWith('translate(0%, 0%)');
        }""")
        page.keyboard.press('Escape')
        assert page.input_value('#zoom')=='1' and page.is_visible('#crop')
        page.click('[data-layout=change]')
        assert page.is_visible('#old') and not page.is_visible('#crop')
        page.click('[data-layout=all]')
        rail=page.locator('#time')
        rail.click()
        ready(page,key,LAST[key]//2)
        page.fill('#frame','38')
        page.press('#frame','Enter')
        ready(page,key,38)
        with page.expect_download() as dl:
            page.click('#save')
        buf=Path(dl.value.path()).read_bytes()
        assert struct.unpack('>II',buf[16:24])==(3072,1536)
        assert dl.value.suggested_filename==f'FINN-{key}-038.png'
        print(mode,key,'段送り・固定・1コマ・低速・通常・拡大・列切替・指定時刻・PNG 合格',flush=True)

    page.click('#start')
    ready(page,key,0)
    page.click('#loop')
    page.fill('#frame','249')
    page.press('#frame','Enter')
    ready(page,key,249)
    page.click('#play')
    page.wait_for_function("Number(document.querySelector('#new').dataset.frame)<100")
    page.click('#play')
    page.click('#loop')
    page.keyboard.press('2')
    ready(page,key,POSES[key][1])
    for w,h in [(1920,1080),(1366,768),(1024,768),(844,390),(390,844),(320,640)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(mode,w)
        if local and w==390:
            page.screenshot(path=out/'comparison'/'mobile.png',full_page=True)
    print(mode,'等速の描画コマ数・最初の更新から最後の更新までのミリ秒',playback)
    return playback


def main(out):
    assert ROOT not in out.parents and out!=ROOT
    (out/'comparison').mkdir(exist_ok=True)
    server,url=serve()
    try:
        with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
            result={'Edge':browser.version}
            errors=[]
            for local in (False,True):
                page=browser.new_page(viewport={'width':1920,'height':1000})
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
                page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
                result['file' if local else 'http']=verify(page,url,out,local)
                assert not errors,errors
                if local:
                    for key,first in [('087',182),('090',104)]:
                        pose=POSES[key][-1]
                        page.evaluate(STILL,[key,first,LAST[key],pose])
                        print(f'{key} {first}〜{LAST[key]}コマは{pose}コマ目と全画素一致')
                    for key,last in LAST.items():
                        result[key]=page.evaluate(BENCH,[key,last])
                    (out/'timing.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
                    print(result)
                page.close()
    finally:
        server.shutdown()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path)
    main(parser.parse_args().output.resolve())
