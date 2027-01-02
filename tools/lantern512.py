"""v0.8.1 の winter56.py の記録から、呼びかけと返事を実画面で検査・収録。"""
import argparse
import base64
import json
import os
import subprocess
import sys
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright
import world512

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'lab/visual-phase5-3-a2/tools'))
from room import local

parser = argparse.ArgumentParser()
parser.add_argument('records', type=Path, help='winter56.py の記録。resume のみ v0.8.1 を使用')
parser.add_argument('--size', default='1280x720')
parser.add_argument('--scene', nargs='+', choices=['w5', 'j7'], default=['w5', 'j7'])
parser.add_argument('--mode', choices=['normal', 'fast', 'calm', 'resume'], default='normal')
parser.add_argument('--ffmpeg', help='通常の速度で録画するときだけ、ffmpeg の場所を指定')
args = parser.parse_args()
out = Path(os.environ['TMPDIR'])
width, height = map(int, args.size.split('x'))
touch = width < 1180
if args.ffmpeg and args.mode != 'normal':
    parser.error('録画は通常速度で行ってください。')


class Recorder:
    """ブラウザーが実際に描いたフレームの時刻と、ゲームの音声出力を使う。"""
    def __init__(self, page, scene):
        self.page = page
        self.name = scene
        self.files = out / (scene + '-frames')
        self.files.mkdir(exist_ok=True)
        self.times = []
        self.session = page.context.new_cdp_session(page)
        self.session.on('Page.screencastFrame', self.frame)
        self.origin = page.evaluate("""() => {
          HV.audio.start();
          const rec = new MediaRecorder(qaOutput.stream,{mimeType:'audio/webm;codecs=opus'});
          const chunks=[];
          rec.ondataavailable = e => chunks.push(e.data);
          window.qaStop = () => new Promise(done=>{
            rec.onstop=()=>{const f=new FileReader(); f.onload=()=>done(f.result.split(',')[1]);
              f.readAsDataURL(new Blob(chunks));};
            rec.stop();
          });
          rec.start(1000);
          return Date.now()/1000;
        }""")
        self.session.send('Page.startScreencast', {'format':'jpeg', 'quality':93, 'everyNthFrame':1})

    def frame(self, data):
        serial = len(self.times)
        self.times.append(data['metadata']['timestamp'] - self.origin)
        (self.files / f'{serial}.jpg').write_bytes(base64.b64decode(data['data']))
        self.session.send('Page.screencastFrameAck', {'sessionId':data['sessionId']})

    def finish(self):
        self.session.send('Page.stopScreencast')
        end, sound = self.page.evaluate('async()=>[Date.now()/1000,await qaStop()]')
        self.session.detach()
        duration = end - self.origin
        assert self.times and duration > 0
        (self.files / 'sound.webm').write_bytes(base64.b64decode(sound))
        # 可変間隔の取得画を実時間軸で並べる。24fps は配信用の出力形式。
        rows = []
        prev = -1
        for i, t in enumerate(self.times):
            n = round(max(0, t) * 24)
            if i and n <= prev:
                continue
            if i:
                rows.append(f'duration {(n-prev)/24:.8f}')
            rows += [f'file {i}.jpg', 'option framerate 24']
            prev = n if i else 0
        rows += [f'duration {max(.042,duration-prev/24):.8f}',f'file {len(self.times)-1}.jpg','option framerate 24']
        (self.files / 'frames.txt').write_text('\n'.join(rows)+'\n',encoding='ascii')
        log = dict(duration=duration, frames=len(self.times), rate=len(self.times)/duration, times=self.times)
        (out / (self.name+'.timing.json')).write_text(json.dumps(log),encoding='utf8')
        subprocess.run([args.ffmpeg,'-v','error','-y','-threads','2','-f','concat','-safe','0','-i','frames.txt',
                        '-i','sound.webm','-filter_threads','2','-vf','fps=24,scale=in_range=full:out_range=tv,format=yuv420p',
                        '-c:v','libx264','-crf','16','-threads','3','-preset','veryfast','-c:a','aac','-b:a','160k',
                        '-af','aresample=async=1000:first_pts=0','-movflags','+faststart',str(out/(self.name+'.mp4'))],
                       cwd=self.files,check=True)
        print('収録',self.name,round(duration,2),'秒',len(self.times),'画面',round(log['rate'],2),'枚/秒',flush=True)


def open_record(scene):
    data = json.loads((args.records/(scene+'.json')).read_text(encoding='utf8'))
    old = json.loads(data['opw.beyond9.finn.ch2'])
    assert old['step']==scene
    if old['f'].get('lanternScene'):
        assert args.mode!='resume', '移行試験は v0.8.1 の資料を指定'
        # 現行の操作直前のテスト記録から、導入の会話も再生する。
        old['f'].pop('in_'+scene,None)
        data['opw.beyond9.finn.ch2']=json.dumps(old,ensure_ascii=False)
    p.evaluate('d=>{HV.store.close?.();localStorage.clear();Object.assign(localStorage,d)}',data)
    p.reload()
    return old


def start(mode):
    p.evaluate("""mode=>{
        const H=HV,B=H.winter;
        H.opts.fast=+(mode==='fast');H.opts.calm=+(mode==='calm');
        H.speed=mode==='resume'?50:1;H.auto=mode!=='normal';H.autoPick=0;
        window.trace=[];window.zoomed=[];
        let current;
        const frame=B.art.lanternFrame;
        B.art.lanternFrame=(...a)=>{
          if(frame(...a)&&!zoomed.includes(current))zoomed.push(current);
        };
        const mark=(k,s)=>trace.push([Date.now()/1000,H.S?.step,k,s]);
        const cue=B.cue;
        window.welcome=[];
        const raised=()=>!!B.world().g('marketLamp')?.s.up;
        B.cue=async id=>{
          if(id==='welcomeLight')welcome.push(raised());
          current=id;mark('開始',id);await cue(id);mark('終了',id);current=null;
          if(id==='welcomeLight')welcome.push(raised());
        };
        const line=H.ui.line;
        let since=0;
        H.ui.line=(k,m,t,...rest)=>{mark(k||'地の文',t);since=performance.now();return line(k,m,t,...rest);};
        // 文字送りが終わってから次へ。文字速度・アニメーション速度は変えない。
        if(mode==='normal')setInterval(()=>{
          const t=document.querySelector('#talk:not([hidden])'),n=t?.querySelector('.nx');
          if(n?.style.opacity==='1'&&H.ui._next&&performance.now()-since>Math.max(1550,690+t.querySelector('p').textContent.length*64)){
            since=performance.now();n.click();
          }
        },70);
    }""",mode)
    world512.press(p,'[data-g=cont]',touch)
    ready()


def ready():
    p.wait_for_function("HV.S.ch===2 && !HV.busy() && !HV.world.fighting && !!HV.world.place",timeout=200000)
    assert not errors,errors


def state():
    return p.evaluate("""()=>{
      const s=HV.S,w=HV.winter.world();
      return [s.step,s.place,s.exp,[s.phase,s.f.day??1],s.tags,s.f.lanternScene,s.f.signal??null,
        ...['marketLamp','towerLamp','lampwindow'].map(k=>w.g(k)?[!!w.s(k).fire,!!w.s(k).light,!!w.s(k).up,!!w.s(k).hid]:null)];
    }""")


def compatibility():
    for k in ['w5','w5b','w5c','w5d','o1c','j7','x1','x1b','xx']:
        old=open_record(k)
        start('resume')
        a=state()
        if k in ('w5','j7','x1'):
            p.wait_for_timeout(650)
            p.screenshot(path=out/(k+'-migrated.png'))
        assert a[:7]==['w5' if k.startswith('w5') else k,old['place'],old['exp'],[old['phase'],old['f'].get('day',1)],old['tags'],1,None],(k,a)
        if k=='x1':assert a[7]==[True,False,True,False]
        if k=='j7':assert a[8][0] and a[9][1] and not a[9][3]
        assert p.evaluate("""()=>{
          const s=HV.store.read().state;
          return !('signal' in s.f) && !Object.values(s.ents).some(o=>Object.keys(o).some(k=>/^lamp(Round|Moon|Star)$/.test(k)));
        }""")
        p.reload()
        start('resume')
        assert state()==a and not p.evaluate("trace.some(e=>['replyUp','towerWindow','dormCall','dormJoy'].includes(e[3]))")
        print('移行と再開', k, a, flush=True)
    open_record('y2')
    start('resume')
    world512.choose(p,'y2',touch,advance=True)
    ready()
    assert state()[0]=='x1' and p.evaluate('welcome')==[False,True] and state()[7][2],state()
    print('帰還時はオーケの呼びかけの後に上がり、浮いたまま保存')
    p.reload()
    start('resume')
    assert p.evaluate('welcome.length===0') and state()[7][2]


def perform(scene):
    open_record(scene)
    rec=Recorder(p,scene) if args.ffmpeg else None
    start(args.mode)
    assert p.evaluate('HV.speed===1 && !HV.ui.ff')
    if args.mode=='normal':
        assert p.evaluate('!HV.auto&&!HV.opts.fast&&!HV.opts.calm')
    seq = [('w5','ig','w5b'),('w5b','ruf','w5c'),('w5c','non ruf','w5d'),('w5d','ruf','o1b')] if scene=='w5' else [('j7','ruf','y2')]
    for step,words,dest in seq:
        assert state()[0]==step,state()
        p.wait_for_timeout(820)
        p.screenshot(path=out/(step+'-ready.png'))
        lamp='marketLamp' if scene=='w5' else 'towerLamp'
        world512.stage(p,lamp,touch)
        assert p.evaluate('HV.ui.cardOf?.id')==lamp
        p.wait_for_timeout(770)
        for key in words.split():
            world512.press(p,f'.tile[data-w="{key}"]',touch)
            p.wait_for_timeout(470)
        world512.press(p,'#panel .cast',touch)
        ready()
        print(step,words,state(),flush=True)
        assert state()[0]==dest
    p.wait_for_timeout(1200)
    events=p.evaluate('trace')
    shots=[v for _,_,k,v in events if k=='開始']
    expected=['towerWindow','replyUp','replyDown','replyAgain'] if scene=='w5' else ['dormCall','dormJoy','wick','shift','sunrise']
    assert [x for x in shots if x in expected]==expected,shots
    zoomed=p.evaluate('zoomed')
    print('窓の拡大',zoomed)
    assert zoomed==(['replyUp'] if scene=='w5' else ['dormCall','dormJoy']),zoomed
    origin=rec.origin if rec else events[0][0]
    (out/(scene+'.tsv')).write_text(''.join(f'{t-origin:.2f}\t{k}\t{cue}\t{line}\n' for t,k,cue,line in events),encoding='utf8')
    if rec:rec.finish()


with local() as url,sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
    errors=[]
    p=browser.new_page(viewport={'width':width,'height':height},has_touch=touch)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    if args.ffmpeg:
        p.add_init_script("""const connect=AudioNode.prototype.connect;
          AudioNode.prototype.connect=function(dst,...args){
            if(dst===this.context.destination&&!window.qaOutput){
              window.qaOutput=this.context.createMediaStreamDestination();connect.call(this,qaOutput);
            }
            return connect.call(this,dst,...args);
          }""")
    p.goto(urljoin(url,'../../'))
    try:
        if args.mode=='resume':
            compatibility()
        else:
            for scene in args.scene:perform(scene)
        assert not errors,errors
        print('合格',args.size,args.mode,browser.version)
    except Exception:
        p.screenshot(path=out/'error.png')
        print('エラー',errors,p.evaluate('window.trace?.slice(-6)'))
        raise
