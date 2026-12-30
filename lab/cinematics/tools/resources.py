"""ローカルHTTP上の鑑賞モードで初回の読込量とプレイヤーの寿命を調べる。"""
from argparse import ArgumentParser
from statistics import median
from urllib.parse import urlsplit
from stills import sync_playwright


def measure(browser, url, movie, runs, delay):
    starts, sizes = [], []
    for _ in range(runs):
        page = browser.new_page(viewport={'width': 1366, 'height': 768})
        session = page.context.new_cdp_session(page)
        session.send('Network.enable')
        session.send('Network.setCacheDisabled', {'cacheDisabled': True})
        session.send('Network.emulateNetworkConditions', {
            'offline': False, 'latency': delay, 'downloadThroughput': -1, 'uploadThroughput': -1})
        results = []
        page.on('response', lambda r: results.append(r))
        page.goto(url+'?movie='+movie+'&view=1')
        page.wait_for_function('window.studio?.ready')
        page.wait_for_function('[...document.images].every(i=>i.complete&&i.naturalWidth>0)')
        starts.append(round(page.evaluate('studio.ready'), 1))
        assert all(r.ok for r in results)
        sizes.append(sum(len(r.body()) for r in results))
        posters = sum(urlsplit(r.url).path.endswith('.webp') for r in results)
        page.keyboard.press('Escape')
        page.wait_for_function("""()=>document.querySelectorAll('.thumb img').length===4 &&
            [...document.images].every(i=>i.complete&&i.naturalWidth>0)""")
        page.close()
    print(movie, '表示準備ms', starts, '中央値', median(starts), '応答本文B', sorted(set(sizes)), '一覧画像', posters)


# 本編の時間を変更せず、先読み結果の画素だけを同じ時刻の同期描画と直接照合する。
PORTRAITS = """async pose=>{
  const close=pose==='close',day=pose==='farewell';
  const canvas=document.createElement('canvas');
  canvas.width=day?1536:close?1200:1600;canvas.height=900;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const read=()=>ctx.getImageData(0,0,canvas.width,canvas.height).data;
  let peak=0,frames=0,mean=0,ratio=0;
  // 透明な画素のRGBは合成時に消える。明暗両方の背景で見える差の大きい側を使う。
  function compare(actual,expected){
    let sum=0,over=0;
    for(let i=0;i<actual.length;i+=4){
      const a=actual[i+3],b=expected[i+3];
      for(let j=i;j<i+3;j++){
        const black=(actual[j]*a-expected[j]*b)/255;
        const delta=Math.max(Math.abs(black),Math.abs(black+b-a));
        peak=Math.max(peak,delta);
        if(delta>5)over++;
        sum+=delta;
      }
    }
    const count=canvas.width*canvas.height*3;
    mean=Math.max(mean,sum/count);
    ratio=Math.max(ratio,over/count);
  }
  const times=day?[.72,4.3,6.16]:close?[3.1,6.1,10.8]:[1.25,4.7,7.2];
  for(const t of times){
    const worker=new Worker(Film.url('kit/portrait-worker.js?v=48b3'));
    try{
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('先読みタイムアウト')),5000);
        worker.onerror=()=>reject(Error('並列描画の読込失敗'));
        worker.onmessage=({data:{n,image}})=>{
          ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0);image.close();
          const actual=read();
          const cache=(key,paint,w,h=900)=>{
            if(key==='portraits')return canvas;
            const layer=new OffscreenCanvas(w,h);
            paint(layer.getContext('2d'));
            return layer;
          };
          const v={t:n/30,light:true,still:false,cache};
          if(day)CineArt.farewell(v);else CineArt.portrait(v,close);
          const expected=read();
          compare(actual,expected);
          clearTimeout(timer);frames++;resolve();
        };
        const index=Math.round(t*30);
        worker.postMessage({origin:performance.timeOrigin+performance.now()-t*1000+900,index,count:1000,end:index,pose});
      });
    }finally{worker.terminate();}
  }
  return {peak,frames,mean,ratio};
}"""


def lifetime(browser, url):
    p = browser.new_page()
    p.set_default_timeout(12000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('requestfailed', lambda r: errors.append(r.url))
    p.goto(url+'?movie=home&view=1')
    p.wait_for_function('window.studio?.ready')
    p.evaluate("async()=>{await Film.load(Film.catalog.find(f=>f.id==='departure'))}")
    for pose in ['trio', 'close', 'farewell']:
        result = p.evaluate(PORTRAITS, pose)
        print(pose, result)
        assert result['mean'] < .1 and result['ratio'] < .001 and result['frames'] == 3
    session = p.context.new_cdp_session(p)
    usage = []
    for movie in ['home', 'departure']*3:
        if p.evaluate('studio.entry.id') != movie:
            p.locator('#movie').select_option(movie)
            p.wait_for_function('id=>studio.ready&&studio.entry.id===id', arg=movie)
        if movie == 'home':
            p.evaluate('()=>{const p=studio.player;p.goto(2);p.play()}')
            p.wait_for_function('studio.player.art.ahead?.frames.size>0')
            p.evaluate('()=>{window.jobs=studio.player.art.ahead;studio.player.pause()}')
            assert p.evaluate('!jobs.frames.size&&!jobs.workers.length&&!studio.player.art.ahead')
            p.evaluate('studio.player.play()')
            p.wait_for_function('studio.player.art.ahead?.frames.size>0')
        assert p.evaluate("""()=>{
          const p=studio.player,job=p.art.ahead;
          p.seek(p.cut.end-3);p.skip();p.set('text',false);p.set('sound',true);
          return (!job||(!job.workers.length&&!job.frames.size))&&!p.art.ahead&&!p.art.layers.size&&
            !p.art.job&&!p.art.next&&!p.sound.ctx&&!p.sound.nodes.size&&!p.playing;
        }""")
        session.send('HeapProfiler.collectGarbage')
        usage.append(round(session.send('Runtime.getHeapUsage')['usedSize']/1048576, 2))
    print('終了後のメインJSヒープ MiB', usage)
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    ap = ArgumentParser(description=__doc__)
    ap.add_argument('--url', default='http://127.0.0.1:8000/lab/cinematics/')
    ap.add_argument('--before', help='比較元の制作室URL')
    ap.add_argument('--runs', type=int, default=5)
    ap.add_argument('--delay', type=int, default=45, help='HTTPの模擬遅延ms')
    args = ap.parse_args()
    with sync_playwright() as pw:
        with pw.chromium.launch(channel='msedge') as b:
            for path in filter(None, [args.before, args.url]):
                print(path)
                for movie in ['home', 'departure']:
                    measure(b, path, movie, args.runs, args.delay)
        with pw.chromium.launch(channel='msedge', args=['--disable-gpu']) as b:
            lifetime(b, args.url)
