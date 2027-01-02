"""制作室の描画命令、実フレーム間隔と描画資源を別々に測る。"""
from argparse import ArgumentParser
from statistics import mean
from stills import URL, ROOT, sync_playwright

TRACE = """async speed=>{
  const p=studio.player, frames=[], paint=p.art.frame.bind(p.art);
  p.pause();p.seek(0);p.set('speed',speed);
  let prev=performance.now(), start=prev;
  p.art.frame=(i,t,o,w)=>{
    const now=performance.now();
    paint(i,t,o,w);
    frames.push([i,t,now-prev,performance.now()-now,p.art.bytes]);
    prev=now;
  };
  await new Promise(done=>{
    const end=p.onFinish;
    p.onFinish=r=>{end(r);p.onFinish=end;done()};
    p.play();
  });
  p.art.frame=paint;
  return {duration:(performance.now()-start)/1000,frames,remaining:p.art.layers.size};
}"""


def row(a):
    dt=sorted(b[2] for b in a)
    cost=sorted(b[3] for b in a)
    print(len(a),round(1000/mean(dt),1),*(round(v,2) for v in
          [mean(dt),dt[int(len(a)*.95)],max(dt),mean(cost),cost[int(len(a)*.95)],max(cost),
           max(b[4] for b in a)/1048576]))


def bench(p, url, rounds):
    session=p.context.new_cdp_session(p)
    def heap():
        session.send('HeapProfiler.collectGarbage')
        return round(session.send('Runtime.getHeapUsage')['usedSize']/1048576,2)
    p.goto(url if '?' in url else url+'?movie=departure')
    p.wait_for_function("window.studio?.ready")
    print('開始 ms',p.evaluate('studio.ready'),p.evaluate("""()=>{
        const gl=document.createElement('canvas').getContext('webgl');
        return gl?.getExtension('WEBGL_debug_renderer_info')?gl.getParameter(37446):'不明';
    }"""))
    print('最初の描画と読出し完了まで ms',p.evaluate("""()=>{
        const p=studio.player,out=[];
        for(const c of p.film.cuts){
          p.art.release();const start=performance.now();p.seek(c.start+c.poster);
          const paint=performance.now();p.art.ctx.getImageData(0,0,1600,900);
          out.push([Math.round(paint-start),Math.round(performance.now()-start)]);
        }
        return out;
    }"""))
    print('開始前ヒープ MiB',heap())
    for j in range(rounds):
        res=p.evaluate(TRACE,1 if not j else 2)
        assert not res['remaining']
        rows=res['frames']
        print('回',j+1,'秒',round(res['duration'],2),'GC後ヒープMiB',heap(),'キャッシュ',res['remaining'])
        print('枚数 fps 間隔ms(平均 p95 最大) 描画ms(平均 p95 最大) 最大MiB')
        row(rows)
        if not j:
            for n in range(p.evaluate('studio.player.film.cuts.length')):
                group=[b for b in rows if b[0]==n]
                if group:row(group)
                else:print('描画なし',n+1)
            print('遅い時点',[round(r[1],2) for r in sorted(rows,key=lambda a:-a[2])[:8]])
    return session


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--rounds',type=int,default=3)
    parser.add_argument('--url',default=URL)
    parser.add_argument('--software',action='store_true',help='GPU無効の参考値を取る')
    args=parser.parse_args()
    size=sum(f.stat().st_size for f in ROOT.rglob('*') if f.suffix in ('.js','.css','.html','.svg'))
    print('制作室コード',size)
    flags=['--disable-gpu'] if args.software else []
    with sync_playwright() as pw,pw.chromium.launch(channel='msedge',args=flags) as b:
        page=b.new_page(viewport=dict(width=1366,height=768))
        print('Edge',b.version)
        page.on('pageerror',lambda e:print(e.stack))
        bench(page,args.url,args.rounds)
