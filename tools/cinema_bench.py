"""本編のタイトルと村で同条件の描画を計測し、必要時に上映も計測する。"""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from statistics import median
from threading import Thread
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class Host(ThreadingHTTPServer):
    request_queue_size = 128


# 初回の舞台描画を終えたフレームで #prelude が消える。自動操作の待ち時間は含めない。
READY = """{
  const watch=new MutationObserver(()=>{
    if(!document.querySelector('[data-g=new]')||document.getElementById('prelude'))return;
    watch.disconnect(); window.readyAt=performance.now();
  });
  watch.observe(document,{childList:true,subtree:true});
}"""

STAGE = """async ms=>{
  const g=HV.stage,draw=g.draw,frames=[];
  try{
    g.draw=dt=>{
      const now=performance.now();
      draw(dt);
      frames.push([now,performance.now()-now]);
    };
    await HV.wait(ms);
  }finally{g.draw=draw}
  return {frames,cache:HV.plates.stats().used,quality:g.quality};
}"""


def heap(session):
    session.send('HeapProfiler.collectGarbage')
    return round(session.send('Runtime.getHeapUsage')['usedSize']/1048576, 2)


def report(name, result):
    frames = result['frames']
    assert len(frames) > 10, name
    delta = sorted(b[0]-a[0] for a, b in zip(frames, frames[1:]))
    costs = sorted(a[1] for a in frames)
    print(name, 'fps', round(1000*len(delta)/sum(delta), 2), '枚', len(frames),
          '間隔 p95 最大 ms', round(delta[int(.95*len(delta))], 2), round(max(delta), 2),
          '描画 平均 p95 最大 ms', round(sum(costs)/len(costs), 2),
          round(costs[int(.95*len(costs))], 2), round(max(costs), 2),
          '作画面 MiB', round(result['cache']/1048576, 2), '画質', result.get('quality', '固定'))


# 本編の接続処理を中庭と遺跡で直接呼ぶ。会話の走査は別の試験。
SCREEN = """async id=>{
  const home=id==='home', place=home?'ruin2':'court';
  HV.S.step=home?'b2':'a1';
  HV.S.phase=HV.story.cur().ph;
  if(home)HV.S.f.g_libra=1;
  await HV.play.enter(place,{noTitle:1,noStory:1,quick:1});
  if(HV.world.place!==place)throw Error('場面誤り');
  const t0=performance.now();
  await HV.movie.prepare(id);
  const prep=performance.now()-t0;
  const g=HV.stage,draw=g.draw,frames=[],proto=Film.Render.prototype,paint=proto.frame;
  let cache=0,stage=0,art=null,result;
  const start=performance.now();
  try{
    g.draw=dt=>{if(HV.movie.player?.playing)stage++;draw(dt)};
    proto.frame=function(...args){
      const now=performance.now();
      paint.apply(this,args);
      art=this;
      if(HV.movie.player?.playing)frames.push([now,performance.now()-now,args[0]]);
      cache=Math.max(cache,this.bytes);
    };
    result=await HV.hold(()=>HV.ui.show(()=>HV.movie.show(id)));
  }finally{proto.frame=paint;g.draw=draw}
  if(result?.reason!=='end'||HV.movie.player||HV.movie.active||!art||
    art.layers.size||art.job||art.next||art.ahead)throw Error('通常終了または解放の失敗');
  return {frames,cache,prep,stage,duration:performance.now()-start};
}"""


def screen(page, cdp):
    for name in ['departure', 'home']:
        print('上映前 GC後 JS MiB', heap(cdp))
        result = page.evaluate("""id=>Promise.race([
          (""" + SCREEN + """)(id),
          new Promise((_,reject)=>setTimeout(()=>reject(Error('上映の時間超過')),70000))
        ])""", name)
        report(name, result)
        for i in sorted({x[2] for x in result['frames']}):
            rows = [x for x in result['frames'] if x[2] == i]
            print('カット', i+1, 'fps', round(1000*(len(rows)-1)/(rows[-1][0]-rows[0][0]), 2))
        print('準備 ms', round(result['prep'], 1), '呼出から復帰 ms', round(result['duration'], 1),
              '上映中の舞台描画回数', result['stage'], '終了後 GC後 JS MiB', heap(cdp))


def measure(browser, url, runs, movies, field=False):
    times, errors, sizes = [], [], set()
    for i in range(runs):
        page = browser.new_page(viewport={'width': 1366, 'height': 768})
        cdp = page.context.new_cdp_session(page)
        cdp.send('Network.enable')
        cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('requestfailed', lambda r: errors.append(r.url))
        page.on('response', lambda r: errors.append(r.url) if not r.ok else None)
        page.add_init_script(READY)
        page.goto(url)
        page.wait_for_function('window.readyAt')
        assert not errors, errors
        times.append(round(page.evaluate('readyAt'), 1))
        sizes.add(page.evaluate("""()=>{
          const res=performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource'));
          if(res.some(r=>r.name.includes('/lab/cinematics/')))throw Error('初期ロード時に原画を取得');
          return res.reduce((n,r)=>n+r.decodedBodySize,0);
        }"""))
        if i < runs-1:
            page.close()
    print('タイトル ms', times, '中央値', median(times), '応答本文 B', sorted(sizes))
    print('描画先', page.evaluate("""()=>{
      const gl=document.createElement('canvas').getContext('webgl');
      return gl?.getExtension('WEBGL_debug_renderer_info')?gl.getParameter(37446):'不明';
    }"""))
    for scene in ['タイトル', '村']:
        if scene == '村':
            page.evaluate("""async()=>{
              HV.speed=40;HV.auto=1;await HV.begin(null);HV.auto=0;HV.speed=1;
              if(HV.world.place!=='village'||HV.S.step!=='v1')throw Error('場面誤り');
            }""")
        page.wait_for_timeout(600)
        report(scene, page.evaluate(STAGE, 5000))
        print('GC後 JS MiB', heap(cdp))
    if movies:
        screen(page, cdp)
    if field:
        for name in ['forest', 'town']:
            print(name, page.evaluate("""async place=>{
              HV.noSave=1; HV.speed=40; HV.S.step='zz'; HV.S.phase='free';
              await HV.play.enter(place,{noStory:1,quick:1,noTitle:1});
              HV.speed=1;
              if(place==='town')for(const e of HV.world.ents)Object.assign(e.s,{fire:1,up:1});
              return HV.world.ents.length;
            }""", name))
            page.wait_for_timeout(1200)
            report(name, page.evaluate(STAGE, 5000))
            print('物の作画面 B', page.evaluate('HV.objects.bytes()'), 'GC後 JS MiB', heap(cdp))
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--runs', type=int, default=5)
    parser.add_argument('--field', action='store_true', help='森と、町の全対象に火・浮遊を付けた合成負荷')
    parser.add_argument('--movies', action='store_true')
    parser.add_argument('--software', action='store_true')
    args = parser.parse_args()
    if args.runs < 1:
        parser.error('起動回数は1以上を指定してください')
    handler = partial(Quiet, directory=args.root.resolve())
    with Host(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw, pw.chromium.launch(channel='msedge', args=['--disable-gpu'] if args.software else []) as b:
                print('Edge', b.version)
                measure(b, 'http://127.0.0.1:'+str(server.server_port)+'/', args.runs, args.movies, args.field)
        finally:
            server.shutdown()
