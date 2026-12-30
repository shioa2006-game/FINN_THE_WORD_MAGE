"""テスト専用のブラウザで操作と保存の独立性を検査。--url で公開版も同じ検査を行う。"""
import argparse
import struct
from pathlib import Path
from stills import ROOT, URL, sync_playwright

SIZES = [(1920,1080),(1536,864),(1366,768),(1180,820),(1024,768),(820,1180)]
SETUP = """()=>{
  const g=CanvasRenderingContext2D.prototype,write=g.fillText;
  window.badSubtitles=[];
  g.fillText=function(str,x,y,width){
    if(this.canvas.id==='picture'){
      const w=this.measureText(str).width;
      if(x-w/2<0 || x+w/2>1600 || y-34<0 || y+34>900 || w>width)badSubtitles.push(str);
    }
    return write.apply(this,arguments);
  };
  window.state=()=>[studio.player.time,studio.player.index,studio.player.playing,studio.player.waiting];
}"""
GEOMETRY = """()=>{
  const box=document.querySelector('#picture').getBoundingClientRect();
  const bad=Array.from(document.querySelectorAll('button,select,input,#picture')).filter(e=>{
    if(!e.offsetWidth || e.disabled)return false;
    const r=e.getBoundingClientRect();
    return r.left<-.1 || r.right>innerWidth+.1 || r.top<-.1 || r.bottom>innerHeight+.1 ||
      !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }).map(e=>e.id||e.textContent);
  return [Math.round(box.width),Math.round(box.height),Math.abs(box.width/box.height-16/9),bad];
}"""
COMPARE = """()=>{
  const p=studio.player, cvs=document.createElement('canvas');cvs.width=400;cvs.height=225;
  const c=cvs.getContext('2d',{willReadFrequently:true});
  const sample=t=>{
    p.seek(t);c.drawImage(p.art.canvas,0,0,400,225);
    return c.getImageData(0,0,400,225).data;
  };
  const check=t=>{
    const a=sample(t);
    p.art.release();
    const b=sample(t);
    return a.reduce((sum,x,i)=>sum+Math.abs(x-b[i]),0)/a.length;
  };
  const diffs=p.film.cuts.map(q=>check(q.start+q.poster));
  for(const t of [6.9,8.91,9.49,9.99,10,20.42,21,33.55,34,43.2,45]){
    const a=sample(t);
    if(a.reduce((sum,x,i)=>sum+(i%4<3?x:0),0)/a.length<12)throw Error('暗転 '+t);
  }
  return diffs;
}"""


def check(p,url,out,quick):
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.on('requestfailed',lambda r:errors.append(r.url))
    p.on('response',lambda r:errors.append((r.url,r.status)) if r.status>=400 else None)
    def go(args):
        p.goto(url+'?movie=home'+args,wait_until='load',timeout=45000)
        p.wait_for_function('window.studio?.ready')
        p.wait_for_function('[...document.images].every(i=>i.complete&&i.naturalWidth>0)')
        p.evaluate(SETUP)
    def tap(id):
        p.locator('#'+id).tap()
    go('&play=1&view=1')
    p.wait_for_function('studio.player.time>.65')
    assert p.evaluate('document.body.classList.contains("watching")')
    p.keyboard.press('Escape')
    tap('play')
    assert not p.evaluate('state()[2]')
    saved=p.evaluate('JSON.stringify(localStorage)')
    assert p.evaluate("!HV.save&&!HV.S&&!HV.begin")
    assert p.evaluate("studio.player.film.lines.length===6&&studio.player.duration===48")
    source=(ROOT.parent.parent/'js/story.js').read_text(encoding='utf8')
    lines=p.evaluate('studio.player.film.lines.map(l=>l.text)')
    for text in lines:
        assert text.replace('\n','') in source, text
    print('直接再生・停止・字幕原文6件 OK')
    for w,h in (SIZES[:1] if quick else SIZES):
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(100)
        bw,bh,ratio,bad=p.evaluate(GEOMETRY)
        assert ratio<.001 and not bad,(w,h,bad)
        for i in range(4):
            p.locator('.thumb').nth(i).tap()
            assert p.evaluate('state()')[1:]==[i,False,False]
        if out:
            p.screenshot(path=out/f'{w}.jpg',quality=85)
        tap('watch')
        assert p.evaluate("Math.abs(document.querySelector('#picture').getBoundingClientRect().width-Math.min(innerWidth,innerHeight*16/9))<1")
        p.keyboard.press('Escape')
        tap('play')
        print(w,h,'画面',bw,bh,'OK')
    if not quick:
        p.set_viewport_size(dict(width=1366,height=768))
        diffs=p.evaluate(COMPARE)
        print('同時刻の再描画・平均絶対差', [round(x,4) for x in diffs])
        assert max(diffs)<.6
        tap('prev'); tap('next')
        assert p.evaluate('state()[1]')==3
        tap('text')
        assert not p.evaluate('studio.player.options.text')
        tap('text')
        tap('settings')
        for name in ['people','background','light','camera','calm']:
            el=p.locator('[data-option='+name+']')
            el.tap()
            assert p.evaluate('k=>studio.player.options[k]',name)==el.is_checked()
            el.tap()
        tap('grid'); assert p.locator('#guides').is_visible()
        tap('grid')
        start=p.evaluate('state()[0]')
        tap('forward')
        assert abs(p.evaluate('state()[0]')-start-1/30)<.001
        tap('back')
        p.locator('#zoom').fill('2')
        assert p.evaluate("document.querySelector('#picture').style.transform.includes('scale(2)')")
        p.locator('#zoom').fill('1')
        p.keyboard.press('Escape')
        with p.expect_download() as event:
            tap('download')
        download=event.value
        with download.path().open('rb') as f:
            header=f.read(24)
            assert header[:4]==b'\x89PNG' and struct.unpack('>II',header[16:])==(1600,900)
        print('表示層・拡大・コマ送り・PNG OK')
        tap('full')
        p.wait_for_function('!!document.fullscreenElement')
        tap('full')
        p.wait_for_function('!document.fullscreenElement')
        p.locator('#time').fill('8.6')
        assert p.evaluate('state()[0]===8.6')
        p.locator('#speed').select_option('2')
        tap('loop'); tap('play')
        p.wait_for_function('studio.player.time<4')
        tap('play');tap('loop')
        assert p.evaluate('state()[1]')==0
        tap('auto');tap('sound')
        tap('again')
        p.wait_for_function('studio.player.sound.nodes.size>0')
        p.wait_for_function('studio.player.waiting')
        a=p.evaluate('state()')
        p.wait_for_timeout(340)
        assert a==p.evaluate('state()') and a[0]==8.25
        p.locator('#picture').tap()
        p.wait_for_function('studio.player.time>10.8')
        assert p.evaluate('state()[1]')==1
        tap('auto')
        p.evaluate('''()=>{
          window.ends=[];const p=studio.player,old=p.onFinish;
          p.onFinish=r=>{ends.push(r);old(r)};
          for(let n=0;n<12;n++)p.advance();
        }''')
        assert p.evaluate('state()[1]')==2
        tap('skip'); tap('skip')
        assert p.evaluate("ends.join()==='skip'&&!studio.player.sound.nodes.size&&!studio.player.sound.ctx&&!studio.player.art.layers.size&&!studio.player.art.job")
        tap('again')
        p.wait_for_function('studio.player.time>.35')
        tap('sound');tap('play')
        print('全画面・速度・ループ・手動待ち・送り・連打・音・スキップと再開 OK')
    assert not p.evaluate('badSubtitles')
    for i in range(1,5):
        go('&cut='+str(i))
        assert p.evaluate('state()')[1:]==[i-1,False,False]
        assert not p.evaluate('badSubtitles')
    go('&t=24.75&text=0')
    assert p.evaluate('state()[0]===24.75&&!studio.player.options.text')
    assert saved==p.evaluate('JSON.stringify(localStorage)')
    assert not errors,errors[:4]
    print('カット別URL・時刻・保存不変・例外と読み込みエラー0 OK')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url',default=URL)
    parser.add_argument('--out',type=Path)
    parser.add_argument('--quick',action='store_true')
    args=parser.parse_args()
    if args.out:args.out.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw,pw.chromium.launch(channel='msedge') as b:
        page=b.new_page(viewport=dict(width=1366,height=768),has_touch=True)
        page.set_default_timeout(16000)
        print('Edge',b.version,args.url)
        check(page,args.url,args.out,args.quick)
