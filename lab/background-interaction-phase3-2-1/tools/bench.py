"""3.2 と 3.2.1 を同じ端末・画布で順に計測する。保存先はこの研究室だけ。"""
from datetime import datetime
from hashlib import sha256
from importlib.metadata import version
from math import ceil
from statistics import median
from urllib.parse import urljoin
import argparse
import json
import platform
import re
from common import ROOT, launch, serve, sync_playwright

OLD = ROOT.parent/'background-interior-phase3-2'
DATA = ROOT/'docs'/'perf.json'
REPORT = ROOT/'PERFORMANCE.md'
SIZES = [(1920, 1080, 1, 1600), (844, 390, 2, 1280)]
# 名称、開始、終了、対象、語順。時刻の区間は [開始,終了)。
TESTS = {
    'class': [('探索', 0, 4, None, ''), ('蒸発', 3.9, 7.5, 'cstone', 'ak ig'),
              ('鉢植え', 8.1, 11, 'pot', 'gran gran ruf')],
    'library': [('探索', 0, 4, None, ''), ('融解', 3.9, 7.5, 'bowl', 'cold ig'),
                ('水鉢', 8.1, 11, 'bowl', 'gran gran ruf'), ('紙魚', 10.8, 15.3, None, ''),
                ('紙魚再演', 10.8, 15.3, None, '')],
}


def digest(root):
    path=root/'index.html'
    linked=re.findall(r'(?:src|href)="([^"]+\.(?:js|css))"',path.read_text(encoding='utf-8'))
    h=sha256()
    for name in ['index.html',*linked]:
        h.update(name.encode('utf-8'))
        h.update((root/name).read_bytes().replace(b'\r\n', b'\n'))
    return h.hexdigest()


BOOT="""window.measure = new Promise((resolve,reject)=>{
  window.addEventListener('DOMContentLoaded',async ()=>{
    try{await lab.ready;resolve(performance.now());}catch(e){reject(e);}
  });
});"""

SWITCH="""async room=>{
  const button=document.querySelector('#rooms [data-room="'+room+'"]');
  if(!button)throw Error('移動先がない '+room);
  const ready=new Promise(resolve=>window.addEventListener('roomready',resolve,{once:true}));
  const t=performance.now();
  button.click();
  await ready;
  return [performance.now()-t,lab.s.room,lab.s.mode];
}"""

CACHE="""()=>{
  const {retained}=lab.metrics;
  const bank=ObjectArt.bank;
  const old=window.RenderBench?.keep;
  const mask=window.Selection321?.stats()||{bytes:0,count:0,hits:0,builds:0,patches:0,scratch:0};
  const totals={};
  for(const k of ['hits','misses','direct','evicted'])totals[k]=bank.meter[k]+(old?.meter[k]||0);
  return {retained,bank:bank.bytes,legacy:(old?.pixels||0)*4,mask,totals};
}"""

DRAW="""async ([n,start,end])=>{
  const frame=()=>new Promise(requestAnimationFrame);
  for(let i=0;i<8;i++){await frame();lab.paint(start);}
  let prev=await frame();
  const gap=[],js=[];
  for(let i=0;i<n;i++){
    if(document.hidden||lab.s.play)throw Error('再生中または非表示');
    const now=performance.now();
    lab.paint(start+(end-start)*i/n);
    js.push(performance.now()-now);
    const next=await frame();gap.push(next-prev);prev=next;
  }
  return {gap,js};
}"""

# 1回の処理は時計の分解能より短い場合がある。連続して判定し区間の平均を取る。
PICK="""([time,touch,repeat])=>{
  const {targets}=lab.paint(time),school=lab.s.room==='class';
  const target=id=>targets.find(q=>q.id===id);
  const ref=target(school?'teacup':'bowl');
  const pos=(q,u=0,v=.5)=>[q.x+u*q.w,q.y-v*q.h];
  const points={center:pos(ref),edge:pos(ref,-.37,.22),empty:[805,35],
    near:pos(target(school?'jarfrog':'chainbook')),person:pos(target('fin'),0,.82)};
  const scale=lab.canvas.clientWidth/1600;
  const out={};
  for(const [kind,[x,y]] of Object.entries(points)){
    const tap=()=>Company.pick(x,y,scale,touch);
    const start=performance.now(),selected=tap(),first=performance.now()-start;
    const batch=kind==='person'?3:24,ms=[];
    for(let i=0;i<repeat;i++){
      const pre=performance.now();
      for(let j=0;j<batch;j++)tap();
      ms.push((performance.now()-pre)/batch);
    }
    out[kind]={selected,x,y,first,ms,batch};
  }
  return {scale,out};
}"""


def stats(seq):
    a=sorted(seq)
    return dict(mean=sum(a)/len(a),med=median(a),p95=a[ceil(.95*len(a))-1],
                p99=a[ceil(.99*len(a))-1],peak=a[-1])


def record_boot(page, elapsed):
    row=page.evaluate("""()=>{const {wall,make,first,total,hit}=lab.metrics;
      return {wall,make,first,total,hit,canvas:lab.canvas.width,css:lab.canvas.clientWidth};}""")
    return dict(elapsed=elapsed,**row)


def measure(browser,home,old,size,smoke):
    w,h,dpr,width=size
    url=urljoin(home,'../background-interior-phase3-2/') if old else home
    page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=dpr>1)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    page.on('requestfailed',lambda r:errors.append(r.url))
    ev=page.evaluate
    page.add_init_script(script=BOOT)
    page.goto(f'{url}?room=class&play=0&mode=D&width={width}&size=145',timeout=60000)
    assert not errors,errors
    ready=ev('window.measure')
    group=dict(size=size,edition='3.2' if old else '3.2.1',start=record_boot(page,ready),switches=[],samples=[])
    assert group['start']['canvas']==width and not group['start']['hit']
    group['gpu']=ev("""()=>{const g=document.createElement('canvas').getContext('webgl');
        const ext=g?.getExtension('WEBGL_debug_renderer_info');
        return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):'不明';}""")
    ev('document.fonts.ready.then(()=>true)')
    for dest in ['library','class','library','class']:
        elapsed,room,mode=ev(SWITCH,dest)
        assert (room,mode)==(dest,'D'),(room,mode)
        group['switches'].append(dict(room=room,**record_boot(page,elapsed)))
    n=6 if smoke else 90
    for room,items in TESTS.items():
        for label,start,end,target,words in items:
            mode='G' if words else 'I' if label.startswith('紙魚') else 'D'
            opts=dict(room=room,mode=mode,t=start,play=False,size=145)
            if words:
                opts['selected']=[target]
                opts['spell']=words.split()[-1]
                opts['fx']=dict(history=[dict(ids=[target],at=i*3,spell=k) for i,k in enumerate(words.split())])
            ev('o=>lab.apply(o)',opts)
            assert ev('lab.canvas.width')==width and ev('lab.s.mode')==mode
            first=ev(CACHE)
            raw=ev(DRAW,[n,start,end])
            done=ev(CACHE)
            gap,js=raw['gap'],raw['js']
            assert not errors and len(gap)==len(js)==n,errors
            row=dict(room=room,label=label,mode=mode,n=n,start=start,end=end,
                     fps=1000*n/sum(gap),gap=stats(gap),js=stats(js),
                     late=[sum(x>k+1e-6 for x in gap) for k in [33.3,50,100]],
                     peakTime=start+(end-start)*gap.index(max(gap))/n,jsAtPeak=js[gap.index(max(gap))],
                     maskBuilds=done['mask']['builds']-first['mask']['builds'],
                     maskPatches=done['mask']['patches']-first['mask']['patches'])
            if mode=='D' or words.endswith('ruf'):
                t=1.4 if mode=='D' else 9.5
                if mode=='G':
                    measure_target=ev("""([t,id])=>{
                        const q=lab.paint(t).targets.find(it=>it.id===id);
                        return {delta:q.e.size-q.e.size0,lift:q.ground-q.y};
                    }""",[t,target])
                    assert measure_target['delta']==2 and measure_target['lift']>0,measure_target
                    row['state']=measure_target
                trace=ev(PICK,[t,dpr>1,2 if smoke else 20])
                row['scale']=trace['scale']
                row['pick']={k:dict(stats(v.pop('ms')),**v) for k,v in trace['out'].items()}
            row['cache']=ev(CACHE)
            group['samples'].append(row)
            print(group['edition'],w,room,label,round(row['fps'],1),'fps',round(row['gap']['peak'],1),
                  row['maskBuilds'],row['maskPatches'],flush=True)
    assert not errors,errors
    page.close()
    return group


def neat(a):
    if isinstance(a,list):return [neat(x) for x in a]
    if isinstance(a,dict):return {k:neat(v) for k,v in a.items()}
    return round(a,6) if isinstance(a,float) else a


def run(smoke):
    signature=lambda:{r.name:digest(r) for r in (OLD,ROOT)}
    data=dict(stamp=datetime.now().astimezone().isoformat(timespec='seconds'),
              os=platform.platform(),pw=version('playwright'),files=signature(),cases=[])
    with serve() as home,sync_playwright() as pw,launch(pw) as browser:
        data['edge']=browser.version
        for i,size in enumerate(SIZES):
            for old in ([False,True] if i else [True,False]):
                data['cases'].append(measure(browser,home,old,size,smoke))
    assert smoke or signature()==data['files'],'試験中に描画ファイルの変更あり'
    return neat(data)


def report(data):
    n=data['cases'][0]['samples'][0]['n']
    marker='## 考察'
    before=REPORT.read_text(encoding='utf-8') if REPORT.exists() else ''
    notes=before.partition(marker)[2] if data['stamp'] in before else ''
    groups=data['cases']
    out=[
        '# 描画と選択の負荷　Phase 3.2.1',
        '',
        f"{data['stamp']} に {data['os']}、Edge {data['edge']} ヘッドレス、Playwright {data['pw']} でローカル実測。",
        f"WebGL で照合した描画環境は {groups[0]['gpu']}。ゲームは Canvas 2D。",
        '',
        '[集計値](docs/perf.json) ｜ [計測コード](tools/bench.py) ｜ [Phase 3.2 の記録](../background-interior-phase3-2/PERFORMANCE.md)',
        '',
        '## 比較条件',
        '',
        '- 研究室フォルダで Python 3.10 以上、Playwright、Edge、Pillow を用意し、`python -B tools/bench.py` で再測定。'
        '`--smoke` は各6枚の試走、`--report` は集計値から表の再生成。再測定で考察は初期化される。'
        '集計値には各版の HTML と参照する JS・CSS の改行を統一した合計の SHA-256 を記録。',
        '- 表示面と DPR は模擬。PC 側はマウス用の判定、横長の小画面はタッチ用の判定。両版とも人物145%、標準画角。'
        'ブラウザー内の比較用画布の幅を揃えた。PC は旧→新、小画面は新→旧の順に、各版を新規コンテキストで1回ずつ実行。'
        '4ケースとも同一プロセスで、最初の1ケースだけ Edge 起動直後。'
        'iPad・Safari・内蔵GPUのみのPCでの実機検証、公開先の回線速度、長時間連続再生は含まない。',
        f'- 各条件の開始時刻で8枚描いてから、停止中の `lab.paint` で対象区間を {n} 等分して描画する。'
        '端から端までの等速再生とは時間の刻みが異なる。'
        'fps は枚数を画面更新の要求から次の更新までの間隔の総和（秒）で割った値。間隔とJS時間は ms。'
        'JS時間は命令の発行までで、画面への反映時間は含まない。p95、p99 は昇順の切り上げ順位。'
        '90回の p99 は最大値に一致する。'
        '超過件数は 33.3、50、100 ms を厳密に超えた回数。',
        '- 探索は D の0〜4秒。G の魔法は教室の石にアク→イグ、図書館の水鉢にノン・イグ→イグの3.9〜7.5秒。'
        '鉢植え・水鉢はグラン2回後にルフを唱えた8.1〜11秒。命令を3秒間隔で指定。'
        '紙魚は I の10.8〜15.3秒を続けて2回。二体のホコリンを含む。各区間末の時刻は含まない。'
        '新版は I の準備時に紙魚とホコリンを64×40の画布で予備描画する。この処理は定常描画の計時外。',
        '- 同時に人物・家具・魔法の処理も更新されたため、版どうしのfps差を選択判定単体の費用とはみなせない。'
        '判定の追加負荷は、描画を止めた後の `Company.pick` を独立して計時した。',
        '',
        '## 起動と切替',
        '',
        '教室の初回はナビゲーション開始から `lab.ready` まで。静止は三層の準備、物は独立物の準備、'
        '一枚は初回の描画処理で、いずれも初回に含まれる。切替の4列は部屋ボタンのクリック開始から'
        '操作可能になる roomready イベントまでを順に測った。背景保持の有無は集計値の hit を参照。全て ms。',
        '',
        '|表示幅|版|初回|静止|物|一枚|図書館へ|教室へ|図書館へ|教室へ|',
        '|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|',
    ]
    def school(sample):
        return ('教室' if sample['room']=='class' else '図書館')+' '+sample['label']
    series=sorted(groups,key=lambda v:(-v['size'][0],v['edition']))
    for g in series:
        start=g['start']
        values=[start[k] for k in ('elapsed','wall','make','first')]+[m['elapsed'] for m in g['switches']]
        out.append(f"|{g['size'][0]}|{g['edition']}|"+'|'.join(f'{v:.1f}' for v in values)+'|')
    for width,height,dpr,canvas in SIZES:
        batch=[g for g in series if g['size'][0]==width]
        css='、'.join(f"{g['edition']} は {g['start']['css']} px" for g in batch)
        out+=['',f'## {width}×{height}　DPR {dpr}　画布 {canvas}×{canvas*9//16}','',
              '初回の CSS 表示幅　'+css+'。','',
              '|条件|版|fps|中央|p95|p99|最大|超過件数|JS平均|JS p95|',
              '|---|---|---:|---:|---:|---:|---:|---|---:|---:|']
        for pair in zip(*(q['samples'] for q in batch)):
            for g,s in zip(batch,pair):
                a=s['gap'];js=s['js'];late='/'.join(map(str,s['late']))
                out.append(f"|{school(s)}|{g['edition']}|{s['fps']:.1f}|{a['med']:.1f}|{a['p95']:.1f}|"
                           f"{a['p99']:.1f}|{a['peak']:.1f}|{late}|{js['mean']:.1f}|{js['p95']:.1f}|")
    out+=['','## 判定処理だけの費用','',
          'D の1.4秒と G の拡大・浮遊後9.5秒で静止。教室は茶わん、図書館は水鉢の中央と左下の縁付近を取り、'
          '空白は上部中央、隣はカエルの瓶・眠る禁書の中央、人物はフィンの顔付近を押した。'
          '各対象の判定はその時点の描画支点から計算。実際の CSS 幅とタッチ有無を渡す。'
          'この検査の座標と選ばれた ID は集計値の pick に記録。選択の正誤の評価は別の操作試験で行う。',
          '',
          '初回はその条件の中央1回（ms、事前に作ったマスクが残る場合もある）。以降は同じ座標への呼び出し平均（µs）。'
          'タイマーの分解能の影響を減らすため、人物は3回、それ以外は24回連続して、各20組の平均をとった。'
          '画面更新や長押し、イベント配送、周辺 UI は含まない。0.0 は分解能未満を含む。',
          '',
          '|表示幅|版|場面|初回 ms|中央 µs|縁 µs|空白 µs|隣 µs|人物 µs|',
          '|---:|---|---|---:|---:|---:|---:|---:|---:|']
    for g in series:
        for s in g['samples']:
            if 'pick' not in s:continue
            k=s['pick']
            values=[k[x]['mean']*1000 for x in ('center','edge','empty','near','person')]
            out.append(f"|{g['size'][0]}|{g['edition']}|{school(s)}|{k['center']['first']:.1f}|"+
                       '|'.join(f'{v:.1f}' for v in values)+'|')
    out+=['','## キャッシュの保持量','',
          '二室を行き来し、表の試験を順に実行した末尾での保持量。静止3層と独立物は RGBA で見積もった MiB。'
          '物は RenderBench.keep と ObjectArt.bank の合計。マスク・作業面はバイト。'
          '描画中は計測区間で選択マスクを生成・小窓に再描画した延べ回数。'
          '全体は各判定試験を含め全試験終了時の生成・小窓再描画の累計で、負荷試験のため同じ点を繰り返し押した数を含む。'
          '表示画布、別管理の机と台、生成時の一時画像、GPU 側の複製、JS ヒープなどは含まない。',
          '',
          '|表示幅|版|静止 MiB|物 MiB|マスク点数|マスク B|作業面 B|描画中 生成/再描画|全体 生成/再描画|',
          '|---:|---|---:|---:|---:|---:|---:|---:|---:|']
    for g in series:
        k=g['samples'][-1]['cache'];a=k['mask']
        b=sum(s['maskBuilds'] for s in g['samples']);p=sum(s['maskPatches'] for s in g['samples'])
        out.append(f"|{g['size'][0]}|{g['edition']}|{k['retained']/1048576:.2f}|"
                   f"{(k['bank']+k['legacy'])/1048576:.2f}|{a['count']}|{a['bytes']}|{a['scratch']}|"
                   f"{b}/{p}|{a['builds']}/{a['patches']}|")
    out+=['','独立物のキャッシュカウンタは次の通り。場面の準備、待機中、入力時も含んだ全計測の末尾。'
          '保存を依頼した素材や点数、描画方式が異なる。ヒット数はリクエスト総数に依存する。','',
          '|表示幅|版|再利用|初生成・再生成|容量超過による直接描画|追い出し|',
          '|---:|---|---:|---:|---:|---:|']
    for g in series:
        k=g['samples'][-1]['cache']['totals']
        out.append(f"|{g['size'][0]}|{g['edition']}|{k['hits']}|{k['misses']}|{k['direct']}|{k['evicted']}|")
    return '\n'.join(out+['',marker])+notes.rstrip()+'\n'


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--smoke',action='store_true')
    parser.add_argument('--report',action='store_true')
    flags=parser.parse_args()
    if flags.report:
        rows=json.loads(DATA.read_text(encoding='utf-8'))
    else:
        rows=run(flags.smoke)
        if flags.smoke:raise SystemExit
        DATA.parent.mkdir(exist_ok=True)
        DATA.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
    REPORT.write_text(report(rows),encoding='utf-8',newline='\n')
