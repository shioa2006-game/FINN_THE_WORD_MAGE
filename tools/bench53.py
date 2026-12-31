"""本編の起動と描画を同じ Edge で比較。--baseline に統合前のルートを指定できる。"""
import argparse
import json
import sys
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'lab/visual-phase5-3-a2/tools'))
import room

opts = argparse.ArgumentParser()
opts.add_argument('--baseline',type=Path)
opts.add_argument('--size', default='1366x768')
args = opts.parse_args()
width,height = map(int,args.size.split('x'))
autumn = json.loads((ROOT/'tools/fixtures/saves/v021/main_free.json').read_text(encoding='utf8'))
# 入室直後の初期描画を分離。ソフトウェア描画のフレーム間隔とヒープは端末固有。
SAMPLE = """async () => {
  const times=[], H=HV;
  for(let i=0;i<41;i++)times.push(await new Promise(requestAnimationFrame));
  const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
  return {fps:+(40000/(times[40]-times[0])).toFixed(1),
    p95:+intervals[37].toFixed(1),plates:H.plates.stats().used,masks:H.objects.bytes(),
    winter:window.WinterGrounds?.size()*1600*900*4||0,atlas:window.WinterMaps?.bytes()||0};
}"""
def measure(browser,root):
    room.ROOT = root.resolve()
    with room.local() as url:
        pg = browser.new_page(viewport={'width':width,'height':height},has_touch=width<=1180)
        log = []
        pg.on('pageerror',lambda e:log.append(e.message))
        pg.on('response',lambda r:log.append(r.url) if r.status>=400 else None)
        session = pg.context.new_cdp_session(pg)
        pg.add_init_script('performance.setResourceTimingBufferSize(800)')
        pg.goto(urljoin(url,'../../'))
        print(args.size,pg.evaluate("""() => {
          const [n]=performance.getEntriesByType('navigation'),r=performance.getEntriesByType('resource');
          return {v:document.querySelector('[name=version]').content,ms:Math.round(n.loadEventEnd),
          resources:r.length,bodyBytes:r.reduce((s,v)=>s+v.decodedBodySize,n.decodedBodySize)}
        }"""))
        def take(scene,start):
            elapsed=pg.evaluate('t=>Math.round(performance.now()-t)',start)
            pg.wait_for_timeout(900)
            perf=pg.evaluate(SAMPLE)
            heap=session.send('Runtime.getHeapUsage')['usedSize']
            print(scene,elapsed,perf,'JS MiB',round(heap/1048576,1),flush=True)
        start=pg.evaluate('performance.now()')
        pg.evaluate("""s=>{const H=HV;H.auto=1;H.autoPick=0;H.speed=80;H.noSave=true;
          s.place='court';return H.begin(s)}""",autumn)
        take('秋 court',start)
        if root == ROOT:
            start=pg.evaluate('performance.now()')
            pg.evaluate("""s=>{const w=Ch2.carry(s);Object.assign(w,{place:'court',phase:'after',step:'xx'});
              w.f.in_xx=w.f.cleared=1;return HV.begin(w)}""",autumn)
            take('冬 court',start)
            for scene in ['tw4','town','tw7','lake']:
                start=pg.evaluate('performance.now()')
                pg.evaluate("id=>HV.play.enter(id,{noStory:1,quick:1})",scene)
                take('冬 '+scene,start)
        assert not log,log
        pg.context.close()

with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    print(b.version)
    if args.baseline:measure(b,args.baseline)
    measure(b,ROOT)
    b.close()
