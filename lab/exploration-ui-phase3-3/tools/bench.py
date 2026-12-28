"""Phase 3.3 共通のブラウザーで比べる UI 寸法・応答・描画・連続操作。"""
from datetime import datetime
from hashlib import sha256
from importlib.metadata import version
from math import ceil
from statistics import median
import argparse
import json
import platform
import re
from common import ROOT, launch, serve, sync_playwright

DATA = ROOT / 'docs' / 'bench.json'
REPORT = ROOT / 'PERFORMANCE.md'
PC = [(1920, 1080), (1536, 864), (1366, 768), (1280, 720)]
PAD = [(1366, 1024), (1180, 820), (1024, 768)]
PHONE = [(844, 390), (390, 844)]
SCREENS = PC + PAD + PHONE
TESTS = [PC[0], PAD[-1]]


def digest():
    linked = re.findall(r'(?:src|href)="([^"]+\.(?:js|css))"', (ROOT/'index.html').read_text(encoding='utf-8'))
    h = sha256()
    for name in ['index.html', *linked]:
        h.update(name.encode('utf-8'))
        h.update((ROOT/name).read_bytes().replace(b'\r\n', b'\n'))
    return h.hexdigest()


def stats(a):
    s = sorted(a)
    return dict(n=len(s), avg=round(sum(s)/len(s), 3), med=round(median(s), 3),
                p95=round(s[ceil(.95*len(s))-1], 3), p99=round(s[ceil(.99*len(s))-1], 3),
                peak=round(s[-1], 3))


def frames(gaps):
    dt = sum(gaps)
    return dict(**stats(gaps), ms=round(dt, 2), fps=round(1000*len(gaps)/dt, 2),
                late=[sum(g > k + .00001 for g in gaps) for k in (33.3, 50, 100)])


# 画面内で見える矩形の和集合。重なりや画面外にはみ出す部分を二重に数えない。
RECT = """
  const box=el=>{
    if(!el||!el.getClientRects().length)return null;
    const r=el.getBoundingClientRect();
    return [r.left,r.top,r.right,r.bottom];
  };
  const area=([x,y,a,b])=>Math.max(0,a-x)*Math.max(0,b-y);
  const cut=([x,y,r,s],[a,b,c,d])=>[Math.max(x,a),Math.max(y,b),Math.min(r,c),Math.min(s,d)];
  const union=boxes=>{
    const list=boxes.filter(r=>r&&area(r)>0);
    const xs=[...new Set(list.flatMap(([x,y,r])=>[x,r]))].sort((a,b)=>a-b);
    let sum=0;
    for(let i=1;i<xs.length;i++){
      const x=xs[i-1],dx=xs[i]-x;
      let wall=-Infinity;
      for(const [l,t,r,b] of list.filter(([l,t,r])=>l<=x&&x<r).sort((a,b)=>a[1]-b[1])){
        sum+=dx*Math.max(0,b-Math.max(t,wall));
        wall=Math.max(wall,b);
      }
    }
    return sum;
  };
  const dim=e=>{
    if(!e)return null;
    const b=e.getBoundingClientRect();
    return [round(b.width),round(b.height)];
  };
  const font=e=>e&&round(parseFloat(getComputedStyle(e).fontSize));
"""

CLOCK = """
  const now=()=>performance.now(), round=v=>Math.round(v*100)/100;
  const raf=()=>new Promise(requestAnimationFrame);
  const frame=async n=>{let t;while(n-->0)t=await raf();return t};
  const wait=async(check,ms=8000)=>{
    const start=now();
    while(!check()){
      if(document.hidden||now()-start>ms)throw Error('待機に失敗 '+check);
      await raf();
    }
  };
  const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
  const click=q=>{
    const el=$(q);
    if(!el||el.disabled||!el.getClientRects().length)throw Error('操作できない '+q);
    el.click();
  };
  const gaps=marks=>marks.slice(1).map((t,i)=>t-marks[i]);
"""


MEASURE = CLOCK + """
  const ready=()=>!lab.busy;
  const word='[data-w="ig"]';
  const settle=async ()=>{
    await wait(ready);
    await frame(2);
    // UI切替が終わった姿を採る。無限の待機演出は除く。
    const list=document.getAnimations().filter(a=>a.playState==='running'&&
        a.effect.getComputedTiming().endTime<800);
    await Promise.all(list.map(a=>a.finished.catch(()=>null)));
    return await frame(2);
  };
  const memory=()=>{
    const mask=Selection321.stats(),bank=ObjectArt.bank,buffers=Company.stats();
    return {
      heap:performance.memory?.usedJSHeapSize || 0, static:lab.metrics.retained,
      canvas:$('#view').width*$('#view').height*4, objects:bank.bytes,mask:mask.bytes,scratch:buffers.scratch,furniture:buffers.furniture,
      nodes:all('*').length, builds:mask.builds, evictions:bank.meter.evicted
    };
  };
"""

BOOT = """
  window.whenReady = new Promise((resolve,reject)=>{
    addEventListener('DOMContentLoaded',async()=>{
      try{await lab.ready;resolve(performance.now())}catch(e){reject(e)}
    });
  });
"""

OPEN = """async ()=>{""" + MEASURE + """
  const start=await window.whenReady;
  await document.fonts.ready;
  await settle();
  const m=lab.metrics,cv=$('#view');
  return {start:round(start),width:cv.width,height:cv.height,wall:round(m.wall),make:round(m.make),mem:memory()};
}"""

GEOMETRY = """async opts=>{""" + MEASURE + RECT + """
  await lab.apply(opts);
  await settle();
  const full=cut(box($('#game')),[0,0,innerWidth,innerHeight]),canvas=$('#view');
  const world=cut(box(canvas),full);
  const ui=all('#dock,#place,#tools,#book,#quick,#pin').filter(el=>el.checkVisibility({opacityProperty:true,visibilityProperty:true}))
    .map(box).filter(Boolean).map(b=>cut(b,full));
  const denominator=area(full),overlay=union(ui);
  const covered=union(ui.map(b=>cut(b,world)));
  const shown=area(world)-covered;
  const inside=el=>el&&el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
    area(cut(full,box(el)))>0;
  const cards=all('[data-w]').filter(inside);
  const card=cards.find(el=>el.dataset.w==='ig');
  const controls=all('[data-w],#book,#cast,#pin,#marks,#inspect,#multi,#undo,#clear,#record,#list,#switch,#write,#translate').filter(inside);
  const blocked=controls.filter(el=>{
    const [x,y,r,b]=box(el);
    const top=document.elementFromPoint((x+r)/2,(y+b)/2);
    return !el.contains(top);
  }).map(el=>el.id||el.dataset.w);
  const small=arr=>arr.length?[0,1].map(i=>Math.min(...arr.map(el=>dim(el)[i]))):null;
  if(lab.s.ui!==opts.ui||lab.game.level!==opts.level||lab.s.panel)throw Error('比較条件の不一致');
  if((opts.ui!=='B'||opts.open)&&!card)throw Error('イグが見えない '+JSON.stringify(opts));
  const fin=Company.targets().find(t=>t.id==='fin');
  const k=canvas.getBoundingClientRect().width/1600,l=lab.lens();
  const hidden=Company.targets().filter(q=>{
    const x=canvas.getBoundingClientRect().left+k*(l.x+l.z*q.x);
    const y=canvas.getBoundingClientRect().top+k*(l.y+l.z*(q.y-q.h/2));
    return document.elementFromPoint(x,y)!==canvas;
  }).map(q=>q.id);
  const feet=Company.targets().map(q=>{
    const x=canvas.getBoundingClientRect().left+k*(l.x+l.z*q.x);
    const y=canvas.getBoundingClientRect().top+k*(l.y+l.z*q.y);
    const floor=Math.min(world[3],...ui.filter(([a,,c])=>a<=x&&x<=c).filter(b=>b[3]>y).map(b=>b[1]));
    return [q.id,round(floor-y)];
  });
  const foot=feet.find(([id])=>id==='fin')[1];
  return {
    ...opts,hidden,blocked,controls:controls.length,smallTile:small(cards),area:round(denominator),uiPct:round(overlay*100/denominator),
    world:round(shown),worldPct:round(100*shown/denominator),fin:round(fin.h*l.z*k),
    floor:foot,below:feet.filter(([k,v])=>v<0),cards:cards.length,
    tile:dim(card),kana:font(card?.querySelector('b')),gloss:font(card?.querySelector('small')),
    cast:inside($('#cast'))?dim($('#cast')):null,book:inside($('#book'))?dim($('#book')):null,
    translation:inside($('#translate'))?font($('#translate')):null,
  };
}"""

EXPLORE = """async ([ui,count])=>{""" + MEASURE + """
  await lab.apply({ui,open:false});
  await settle();
  const marks=[await frame(6)], t0=lab.s.t;
  for(let i=0;i<count;i++)marks.push(await raf());
  if(!(lab.s.t>t0))throw Error('描画時計が停止');
  return {gaps:gaps(marks),seconds:round(lab.s.t-t0)};
}"""

EXPAND = """async ([ui,n])=>{""" + MEASURE + """
  if(ui==='A')return null;
  const marks=[await raf()];
  let last=marks[0];
  for(let i=0;i<n;i++){
    click('#book');
    if(lab.s.open!==(i%2===0))throw Error('開閉の失敗');
    while(marks.at(-1)-last<450)marks.push(await raf());
    last=marks.at(-1);
  }
  await settle();
  return {gaps:gaps(marks),n};
}"""

INPUT = """async ([ui,n])=>{""" + MEASURE + """
  await lab.apply({ui,level:'all',open:true});
  await settle();
  lab.choose('cstone');
  const sync=[],next=[],seen=[];
  for(let i=0;i<n;i++){
    await frame(3);
    const t0=now();click(word);
    const t1=now();
    if(!lab.game.fx.includes('ig'))throw Error('イグが追加されなかった');
    await raf();
    const t2=now();await raf();
    sync.push(t1-t0);next.push(t2-t0);seen.push(now()-t0);
    click('#undo');
    if(lab.game.fx.length)throw Error('編集取り消し');
  }
  return {sync,next,seen};
}"""

MAGIC = """async room=>{""" + MEASURE + """
  await lab.reset();
  await lab.apply({room,open:true});
  await settle();
  lab.choose(room==='class'?'cstone':'bowl');
  const tokens=room==='class'?['ak','ig']:['non','ig','ig'];
  for(const k of tokens)lab.add(k);
  if(lab.game.fx.join()!=tokens.join())throw Error('語順が一致しない');
  const marks=[await frame(8)];
  click('#cast');
  if(!lab.busy)throw Error('詠唱が始まらない');
  while(lab.busy){
    marks.push(await raf());
    if(marks.at(-1)-marks[0]>10000)throw Error('詠唱が終わらない');
  }
  const events=lab.s.cast.hits.map(h=>h.results[0].ev);
  if(events.join()!==(room==='class'?'wet,steam':'freeze,melt'))throw Error('命中順 '+events);
  return {room,tokens,events,gaps:gaps(marks)};
}"""


# 連続試験では描画を止めず、案切替・札の編集・詠唱を繰り返す。
SOAK = """async seconds=>{""" + MEASURE + """
  await lab.reset();await lab.apply({room:'class',ui:'A',open:true});
  await settle();
  const snapshots=[],marks=[],switches=[],t0=now();
  let done=false,actions=0;
  const tick=t=>{if(!done){marks.push(t);requestAnimationFrame(tick)}};
  requestAnimationFrame(tick);
  const save=()=>snapshots.push({s:round((now()-t0)/1000),...memory()});
  save();
  while(now()-t0<seconds*1000){
    const ui='BCA'[actions%3],a=now();
    await lab.apply({ui,open:true});await wait(ready);await frame(2);
    switches.push(now()-a);
    if(lab.game.fx.length)click('#clear');
    if(!lab.game.ids.includes('cstone'))lab.choose('cstone');
    await frame(2);
    for(const k of (actions%2?['ig','ak']:['ak','ig']))lab.add(k);
    await frame(3);lab.cast();
    if(!lab.busy)throw Error('連続操作中に詠唱に入れない');
    await wait(ready);
    actions++;
    if(now()-t0>=snapshots.length*15000)save();
  }
  if(now()-t0-snapshots.at(-1).s*1000>500)save();
  done=true;
  if(lab.s.panel)throw Error('比較用のパネルが閉じていない');
  return {actions,snapshots,switches,gaps:gaps(marks)};
}"""


def sample(page, js, arg):
    result = page.evaluate(js, arg)
    if result:
        result.update(frames(result.pop('gaps')))
    return result


def exercise(page, size):
    # 閲覧画面の寸法が変わった後、再生成と再配置を待つ。
    def view():
        return page.evaluate("""async()=>{""" + MEASURE + """
          await settle();
          return [innerWidth,innerHeight,$('#view').width,$('#view').height,!!document.fullscreenElement];
        }""")
    values=[view()]
    for w,h in [(1280,720),(1366,1024),size]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(450)
        values.append(view())
    assert values[0]==values[-1],values
    return values


def fullscreen(page):
    page.locator('#panelToggle').click()
    page.locator('#full').wait_for(state='visible')
    values=[]
    for i in range(2):
        if not page.locator('#full').is_visible():
            page.locator('#panelToggle').click()
        page.locator('#full').click()
        page.wait_for_timeout(500)
        values.append(page.evaluate("""async()=>{""" + MEASURE + """
          await settle();
          return {fullscreen:!!document.fullscreenElement,w:innerWidth,h:innerHeight,
                  cw:$('#view').width,ch:$('#view').height};
        }"""))
    if page.locator('#full').is_visible():
        page.locator('#panelToggle').click()
    page.wait_for_timeout(400)
    return values


def start(b, url, size, ui):
    w,h=size
    touch=size not in PC
    p=b.new_page(viewport=dict(width=w,height=h),has_touch=touch,device_scale_factor=2 if touch else 1)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
    p.on('requestfailed',lambda r:errors.append(r.url))
    p.add_init_script(script=BOOT)
    p.goto(url+f'?ui={ui}&room=class&level=all&panel=0',timeout=60000)
    assert not errors,errors
    boot=p.evaluate(OPEN)
    assert not errors,errors
    return p,errors,dict(screen=[w,h],ui=ui,dpr=2 if touch else 1,boot=boot)


def profile(b,url,size,ui,quick,extended):
    p,errors,row=start(b,url,size,ui)
    print('profile',size,ui,round(row['boot']['start']),flush=True)
    row['idle']=sample(p,EXPLORE,[ui,10 if quick else 120])
    row['expand']=sample(p,EXPAND,[ui,2 if quick else 4])
    inputs=p.evaluate(INPUT,[ui,2 if quick else 12])
    row['input']={k:stats(v) for k,v in inputs.items()}
    for room in ['class','library']:
        row[room]=sample(p,MAGIC,room)
    row['end']=p.evaluate("()=>{"+MEASURE+"return memory();}")
    if extended:
        row['resize']=exercise(p,size)
        row['full']=fullscreen(p)
        print('soak',flush=True)
        row['soak']=sample(p,SOAK,4 if quick else 60)
        row['soak']['switches']=stats(row['soak']['switches'])
    assert not errors,errors
    p.close()
    return row


def geometry(b,url,size,quick):
    p,errors,_=start(b,url,size,'A')
    results=[]
    for ui in 'ABC':
        for level in (['all'] if quick else ['early','all']):
            for expanded in ([False] if ui=='A' or (ui=='C' and level=='early') else [False,True]):
                x=p.evaluate(GEOMETRY,dict(ui=ui,level=level,open=expanded))
                results.append(x)
    for x in results:
        if x['hidden'] or x['below']:
            print('overlap?',size,x['ui'],x['level'],x['open'],x['hidden'],x['below'],flush=True)
        if x['blocked']:
            print('blocked?',size,x['ui'],x['level'],x['open'],x['blocked'],flush=True)
    print('geometry',size,[(x['ui'],x['uiPct'],x['worldPct'],x['smallTile']) for x in results if x['level']=='all'],flush=True)
    assert not errors,errors
    p.close()
    return dict(screen=list(size),dpr=1 if size in PC else 2,rows=results)


def run(args):
    rows=dict(created=datetime.now().astimezone().isoformat(timespec='seconds'),digest=digest(),
              system=platform.platform(),playwright=version('playwright'),profiles=[],layouts=[])
    with serve() as home,sync_playwright() as pw:
        if not args.layout:
            for size,order in zip(TESTS,['ABC','CBA']):
                for ui in order:
                    # 初回だけに偏る描画系の準備をどの案にも含める。
                    with launch(pw) as browser:
                        row=profile(browser,home,size,ui,args.smoke,size==TESTS[-1] and ui=='A')
                        rows['profiles'].append(row)
        with launch(pw) as browser:
            rows['browser']=browser.version
            page=browser.new_page()
            rows['gpu']=page.evaluate("""()=>{const g=document.createElement('canvas').getContext('webgl');
             const ext=g?.getExtension('WEBGL_debug_renderer_info');
             return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):'不明'}""")
            page.close()
            for size in ([PC[2],PAD[-1],*PHONE] if args.smoke else SCREENS):
                rows['layouts'].append(geometry(browser,home,size,args.smoke))
    if digest()!=rows['digest']:
        if args.smoke or args.layout:print('trial only: sources changed',flush=True)
        else:raise AssertionError('測定途中に描画ファイルが更新された')
    return rows


def fmt(v):
    return '—' if v is None else f'{v:.1f}'.removesuffix('.0')


def size(v):
    return '×'.join(map(fmt,v)) if v else '—'


def profile_name(v):
    return size(v['screen'])+' '+v['ui']


def mib(v):
    return f'{v/1048576:.2f}'


def report(data):
    src=data['profiles']
    out=[
        '# 探索と魔法の操作負荷　Phase 3.3',
        '',
        '[計測データ](docs/bench.json) ｜ [再計測コード](tools/bench.py) ｜ [3案の比較](UI_COMPARISON.md) ｜ [検証記録](VERIFICATION.md)',
        '',
        '## 検証条件',
        '',
        f"- {data['created']}、{data['system']}、Edge {data['browser']} ヘッドレス、Playwright {data['playwright']}。"
        f"WebGLで照合した描画環境は {data['gpu']}。ゲームの舞台は Canvas 2D。",
        '- 専用ブラウザーでローカル配信。PCはDPR 1、タブレットとスマートフォンの表示面はDPR 2・タッチありで模擬。'
        'iPad実機、Safari、内蔵GPUだけのPC、実際の指での狙いやすさ、Pagesからの転送時間は未測定。',
        '- フィン145%、比較用パネル非表示、授業開始前の教室から開始。性能表は全語で統一。'
        'PCはA、B、C、タブレットはC、B、Aの順に、1試行ごとにブラウザーを起動。'
        'OSやドライバーの準備状況によるばらつきは残る。小差で順位は決められない。',
        '- 画面更新要求の時刻差を集計。平均fpsは更新回数を区間の合計秒数で割った値。p95とp99は昇順の切り上げ順位。'
        '処理待ちを含むブラウザーの更新間隔であり、液晶でユーザーが見た絵や入力遅延の実機測定とは異なる。',
        '',
        '## 開始までの時間',
        '',
        'ページのナビゲーション開始から lab.ready まで。背景生成と物の準備は初回に含む。時刻は ms。'
        '画布は描画バッファーの寸法、後半の操作面と文字は CSS px。',
        '',
        '|表示面と案|描画画布|初回|背景|独立物など|',
        '|---|---:|---:|---:|---:|',
    ]
    for r in src:
        m=r['boot']
        out.append(f"|{profile_name(r)}|{m['width']}×{m['height']}|{fmt(m['start'])}|{fmt(m['wall'])}|{fmt(m['make'])}|")
    out.extend([
        '',
        '## 探索、展開、詠唱',
        '',
        '探索は通常表示で120回。展開はBの魔法欄とCの全語を、開く・閉じる各2回、1操作につき450 ms以上。'
        'Aは常時展開のため該当しない。魔法は教室の石にアク→イグ、図書館の水鉢にノン→イグ→イグ。'
        '詠唱ボタンから次の入力が可能になるまでを測り、結果表示の余韻は含めない。'
        '超過件数はそれぞれ33.3、50、100 msを厳密に超えた回数。',
        '',
        '|表示面と案|条件|更新数|fps|中央値 ms|p95|p99|最大|超過件数|',
        '|---|---|---:|---:|---:|---:|---:|---:|---|'
    ])
    for r in src:
        for kind,label in [('idle','探索'),('expand','開閉'),('class','蒸発'),('library','凍結・解氷')]:
            v=r[kind]
            if not v:
                continue
            stats='|'.join(f"{v[k]:.1f}" for k in ['fps','med','p95','p99','peak'])
            out.append(f"|{profile_name(r)}|{label}|{v['n']}|{stats}|{'/'.join(map(str,v['late']))}|")
    out.extend([
        '',
        '## 札の反応',
        '',
        '全語を開いて石を選び、イグの札を押して編集を戻す操作を12回。'
        '押下はDOMの click() 呼び出し開始から復帰まで。次フレームは呼び出し開始から次の画面更新コールバックまで、'
        'その次はさらにもう1回待った時刻。ミリ秒単位の目安。各回の押下は画面更新コールバックの直後に行う。OSからの入力配送と実際の表示完了時刻は含まない。',
        '',
        '|表示面と案|押下中央値|押下p95|次フレーム中央値|次フレームp95|その次のp95|',
        '|---|---:|---:|---:|---:|---:|',
    ])
    for r in src:
        v=r['input']
        out.append(f"|{profile_name(r)}|{fmt(v['sync']['med'])}|{fmt(v['sync']['p95'])}|{fmt(v['next']['med'])}|{fmt(v['next']['p95'])}|{fmt(v['seen']['p95'])}|")
    out.extend([
        '',
        '## 画面とキャッシュ',
        '',
        '初回と二室での操作後のJSヒープ、操作後の静止層、表示画布、ObjectArt、机と台、選択マスク、共用の作業領域をMiBで示す。'
        '静止層・表示画布・素材はRGBAの概算。ブラウザーやGPUの複製、生成途中の作業領域等は含まない。'
        'JSヒープには回収前の領域を含む。列を合計してプロセス全体の使用量にはできない。',
        '',
        '|表示面と案|JS開始|JS操作後|静止層|画布|物|家具|判定|作業|',
        '|---|---:|---:|---:|---:|---:|---:|---:|---:|'
    ])
    for r in src:
        out.append('|'+profile_name(r)+'|'+mib(r['boot']['mem']['heap'])+'|'+'|'.join(mib(r['end'][k]) for k in ('heap','static','canvas','objects','furniture','mask','scratch'))+'|')
    ex=next(v for v in src if 'soak' in v)
    positions=[x for s in data['layouts'] for x in s['rows']]
    count=sum(x['controls'] for x in positions)
    blocked=sum(len(x['blocked']) for x in positions)
    hidden=sum(len(x['hidden']) for x in positions)
    a=ex['soak']
    out.extend([
        '',
        '## 繰り返し操作',
        '',
        f"1024×768から1280×720、1366×1024を経て元の寸法に復帰。表示画布は {' → '.join(size(v[2:4]) for v in ex['resize'])}。",
        '',
        f"全画面操作は検証用パネルのボタンから実行。ブラウザーの fullscreenElement で判定し、"
        f"1回目は{ex['full'][0]['fullscreen']}、2回目は{ex['full'][1]['fullscreen']}。",
        '',
        f"教室で案をB→C→Aと替えながら、石にアク→イグとイグ→アクを交互に詠唱。"
        f"連続 {a['ms']/1000:.2f} 秒、案切替と詠唱を各{a['actions']}回。"
        f"切替要求から入力可能になって更新を2回待つまでの中央値は{fmt(a['switches']['med'])} ms、p95は{fmt(a['switches']['p95'])} ms。"
        f"区間全体の平均{a['fps']:.1f} fps、p95 {fmt(a['p95'])} ms、最大{fmt(a['peak'])} ms。",
        '',
        '|秒|JS MiB|静止層 MiB|物 MiB|判定 MiB|DOM要素数|',
        '|---:|---:|---:|---:|---:|---:|'
    ])
    for r in a['snapshots']:
        out.append('|'+fmt(r['s'])+'|'+'|'.join(mib(r[k]) for k in ('heap','static','objects','mask'))+'|'+str(r['nodes'])+'|')
    out.extend([
        '',
        '## 操作面と舞台の実寸',
        '',
        '全語習得後の教室。分母はゲーム領域のうち表示面内にある部分。'
        'UIは場所、上部操作、下部操作、開閉・固定ボタンの外接矩形の和集合を用いた占有率。'
        '世界は表示画布が見える領域からUIとの重なりを除いた面積。余白があれば合計は100%未満になる。'
        '角の透けや装飾は各矩形内に含める。フィンは素材の指定高にカメラ倍率とCSS縮尺を掛けた値。'
        '札はイグと表示中の全札の最小幅・最小高を併記。名と意味はイグ、訳は翻訳欄のCSS文字サイズ。B・Cの「閉→開」は通常と全語表示。'
        '序盤との全比較は集計ファイルの layouts に収録。Cは序盤の全語が常設なので展開の行は省いた。',
        '',
        f"序盤と全語を合わせて{len(positions)}構図。札・開閉・詠唱・固定・しるし・調べる・複数・編集・記録・対象一覧・条件と命令の切替・翻訳の表示された"
        f"要素の中心を document.elementFromPoint で延べ{count}点確認し、他の要素が手前にあったのは{blocked}点。"
        f"教室の11対象の中心で舞台画布以外が入力を受けるのは延べ{hidden}点、下の操作面に接地点がかかるのは延べ{sum(len(x['below']) for x in positions)}点。操作を繰り返した回数や輪郭の検査とは異なる。",
        '',
        '|表示面と案|UI %|世界 %|世界 千px²|フィン高|イグの幅×高|札の最小幅×最小高|名 / 意味 / 訳|詠唱|',
        '|---|---:|---:|---:|---:|---:|---:|---:|---:|'
    ])
    for s in data['layouts']:
        for ui in 'ABC':
            rows=[x for x in s['rows'] if x['ui']==ui and x['level']=='all']
            opened=rows[-1]
            def both(k,scale=1):
                return '→'.join(str(x[k]) if k.endswith('Pct') else fmt(x[k]/scale) for x in rows)
            out.append(f"|{size(s['screen'])} {ui}|{both('uiPct')}|{both('worldPct')}|{both('world',1000)}|{both('fin')}|{size(opened['tile'])}|{size(opened['smallTile'])}|{fmt(opened['kana'])} / {fmt(opened['gloss'])} / {fmt(opened['translation'])}|{size(opened['cast'])}|")
    out.extend([
        '',
        '## 再計測',
        '',
        '研究室のフォルダで Python 3.10以上、Playwright、Edge を使い、他の描画試験を停止して '
        '`python -B tools/bench.py` を実行する。試走は `--smoke`、表示寸法だけの確認は `--layout`。'
        '保存したJSONから表だけを再生成する場合は `--report`。計測中の変更は集約ハッシュで検査する。'
        '再測定後は考察も見直す。'
    ])
    marker='\n\n## 制作側の考察\n'
    prior=REPORT.read_text(encoding='utf-8') if REPORT.exists() else ''
    remarks=prior.split(marker,1)[1] if marker in prior else ''
    return '\n'.join(out)+marker+remarks


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--smoke', action='store_true')
    parser.add_argument('--layout', action='store_true')
    parser.add_argument('--report', action='store_true')
    args=parser.parse_args()
    if args.report:
        result=json.loads(DATA.read_text(encoding='utf-8'))
    else:
        result=run(args)
        if args.smoke or args.layout:
            raise SystemExit
        DATA.parent.mkdir(exist_ok=True)
        DATA.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
    REPORT.write_text(report(result),encoding='utf-8',newline='\n')
