"""旅立ちの四景と、上映中に別の作品に切り替えたときの検査。--url で公開版も対象。"""
import argparse
from check import SIZES, GEOMETRY, SETUP
from stills import ROOT, URL, sync_playwright

# 通常の送り、途中からのシーク、背景を作り直した時の絵を比べる。
SAMPLE = """()=>{
  const p=studio.player, c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  c.canvas.width=400;c.canvas.height=225;
  const read=t=>{
    p.seek(t);
    c.drawImage(p.art.canvas,0,0,400,225);
    const d=c.getImageData(0,0,400,225).data;
    if(d.reduce((s,x,i)=>s+(i%4===3?0:x),0)/d.length<22)throw Error('暗転 '+t);
    return d;
  };
  const diffs=[];
  for(const t of [4.3,6.22,7.88,9.5,10,15.3,16.2,17.5,19.65,20,22.25,27.4,32.5,33,36.07,39.3]){
    const a=read(t);
    p.art.release();
    const b=read(t);
    diffs.push(a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0)/a.length);
  }
  return Math.max(...diffs);
}"""


def verify(p,url):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.on('requestfailed',lambda r:errors.append(r.url))
    p.on('response',lambda r:errors.append((r.url,r.status)) if r.status>=400 else None)

    def ready(movie):
        p.wait_for_function('id=>window.studio?.ready && studio.player.film.id===id',arg=movie)
        p.wait_for_function('[...document.images].every(i=>i.complete&&i.naturalWidth>0)')
        assert not p.evaluate('!!(HV.save||HV.S||HV.begin)')

    def go(args):
        p.goto(url+'?movie=departure'+args,timeout=45000)
        ready('departure')
        p.evaluate(SETUP)

    def tap(key):
        p.locator('#'+key).tap()

    go('&view=1&play=1')
    p.wait_for_function('studio.player.time>.7')
    assert p.evaluate('document.body.classList.contains("watching")')
    p.keyboard.press('Escape')
    tap('play')
    saved=p.evaluate('JSON.stringify(localStorage)')
    assert p.evaluate('studio.player.duration===43&&studio.player.film.lines.length===5')
    titles=p.evaluate('studio.player.film.lines.filter(l=>l.cut===2).map(l=>l.text)')
    story=(ROOT.parent.parent/'js/story.js').read_text(encoding='utf8')
    assert titles==['そして、丘を こえると――','ハルヴェルン魔法学院']
    # 本編は出発前の幕間だけで時間経過を示し、校名は丘の字幕と共通の台本に置く。
    arrival=story.split("id: 'a1'",1)[1].split("id: 'c1'",1)[0]
    assert arrival.count('ひと月')==1 and arrival.count(titles[1])==1
    assert arrival.index("U.title('それから ひと月', '旅立ちの朝')") < arrival.index("await movie('departure'")
    assert '-|'+titles[1] in arrival
    assert all('ひと月' not in t for t in p.evaluate('studio.player.film.lines.map(l=>l.text)'))
    for w,h in SIZES:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(120)
        bw,bh,ratio,bad=p.evaluate(GEOMETRY)
        assert ratio<.001 and not bad,(w,h,bad)
        for i in range(4):
            p.locator('.thumb').nth(i).tap()
            assert p.evaluate('state()')[1:]==[i,False,False]
        tap('watch')
        assert p.evaluate("Math.abs(document.querySelector('#picture').getBoundingClientRect().width-Math.min(innerWidth,innerHeight*16/9))<1")
        p.keyboard.press('Escape')
        tap('play')
        print(w,h,'制作室',bw,bh,'鑑賞・タップ OK')
    p.set_viewport_size(dict(width=1366,height=768))
    diff=p.evaluate(SAMPLE)
    print('同時刻の再描画16点　平均絶対差の最大',round(diff,4))
    assert diff<.6
    tap('settings')
    p.locator('[data-option=calm]').tap()
    p.evaluate('studio.player.seek(20.75)')
    assert p.evaluate('studio.player.options.calm')
    p.locator('#zoom').fill('2')
    tap('grid')
    p.keyboard.press('Escape')
    tap('sound')
    tap('again')
    p.wait_for_function('studio.player.sound.nodes.size>0')
    p.evaluate('()=>{window.previous=studio.player}')
    for movie in ['home','departure']:
        p.locator('#movie').select_option(movie)
        ready(movie)
        assert p.evaluate('state().join()==="0,0,false,false"')
        assert p.evaluate("document.querySelector('#guides').hidden&&document.querySelector('#zoom').value==1")
        assert p.evaluate("!previous.art.layers.size&&!previous.sound.ctx&&!previous.sound.nodes.size&&!previous.playing")
        p.locator('.thumb').nth(2).tap()
    assert p.evaluate("document.querySelectorAll('script[src*=\"/trio.js\"]').length===1")
    print('演目往復・表示設定初期化・共有原画の重複なし OK')
    tap('auto')
    p.locator('#speed').select_option('2')
    tap('again')
    p.wait_for_function('studio.player.waiting')
    assert p.evaluate('state()[0]===7.5')
    tap('picture')
    p.wait_for_function('studio.player.time>10')
    tap('skip')
    tap('auto')
    tap('sound')
    p.evaluate("""()=>{
      const s=studio.player.sound,cue=s.cue.bind(s);
      window.heard=[];
      s.cue=(k,t)=>{cue(k,t);if(s.nodes.size)heard.push(k)};
    }""")
    tap('again')
    p.wait_for_function('studio.player.finished',timeout=40000)
    assert p.evaluate('studio.player.time===43 && heard.join()===studio.player.film.cuts.flatMap(c=>c.sound.map(e=>e[1])).join()')
    cleared='!studio.player.sound.ctx&&!studio.player.sound.nodes.size&&!studio.player.art.layers.size&&!studio.player.art.next&&!studio.player.art.job'
    assert p.evaluate(cleared)
    tap('again')
    p.wait_for_function('studio.player.sound.nodes.size>0')
    tap('skip')
    assert p.evaluate(cleared)
    assert not p.evaluate('badSubtitles')
    print('手送り・全編再生・音の発火と解放・再開・スキップ OK')
    for i,t in enumerate([4.3,15.3,27.4,39.3],1):
        go('&cut='+str(i))
        assert p.evaluate('state()')==[t,i-1,False,False]
        assert not p.evaluate('badSubtitles')
    assert saved==p.evaluate('JSON.stringify(localStorage)')
    assert not errors,errors[:5]
    print('直接URL・保存不変・字幕・読込・例外なし OK')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url',default=URL)
    args=parser.parse_args()
    with sync_playwright() as pw,pw.chromium.launch(channel='msedge') as b:
        verify(b.new_page(viewport=dict(width=1366,height=768),has_touch=True),args.url)
