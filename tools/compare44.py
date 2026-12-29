"""Phase 4.4 の本編を変更前と同じ時刻で比較する。Edge + Playwright。
python -B tools/compare44.py [--write] [launch gear states mix fates crowd battle phone adjust trail]
変更前は Git の 5828ca5。資料を上書きしない場合は tmp/compare44 に出力。
"""
import argparse
from base64 import b64decode, b64encode
from subprocess import check_output

from playwright.sync_api import sync_playwright

from acting43 import opened, ROOT
from objects41 import FIXTURE, ROOMS

OLD = '5828ca5'
GUARD = ROOT / 'lab/magic-polish-phase4-3/gallery/guard.js'


# 時計だけ研究室と共通。絵、発射、着弾、姿勢、戦闘、画面構成は各版の本編を使う。
SETUP = r"""({H,G,U,W,get,scene})=>{
  const view=H.$('#view');
  H.opts.fast=H.opts.calm=0; H.speed=1;
  Object.assign(LabGuard.fake, LabGuard.real);
  Object.defineProperty(performance,'now',{value:()=>Clock.now});
  let now, events;
  function setup(room){
    Clock.start(77); G.quality=1; H.bt=null; G.shake=G.flash=0;
    scene(room,'zz'); window.MagicArt?.reset();
    now=0; events=[];
    H.S.exp=512; U.hush();
  }
  const warm=()=>{ G.resize(); G.snap(); for(let i=0;i<5;i++)G.step(.04) };
  async function to(ms){
    while(now<ms){
      const d=Math.min(20,ms-now);
      await Clock.run(d); G.step(d/1000); now+=d;
    }
  }
  function gear(staff='hiuchi',robe='seifuku',flip=false){
    const f=get('fin');
    Object.assign(H.S.eq,{staff,robe});
    f.staff=H.gear.EQ[staff].look;f.robe=H.gear.EQ[robe].look;f.flip=+flip;
  }
  function target(kind,id,x,y){
    return W.add(H.thing(kind,id,x,y,{plan:null,temp:1}));
  }
  async function cast(caster,targets,words,dest,fly=true){
    if(fly)caster.cast=1;
    for(const [i,w] of words.split(' ').entries()){
      if(i)await H.wait(430);
      const tok={w:w.replace('-',''),neg:w.startsWith('-')};
      if(fly)await H.play.fly(tok.w,targets,tok.neg,caster);
      const hits=await H.play.applyWord(targets,tok,dest);
      events.push(hits.map(q=>q.ev).join(' '));
    }
    if(fly)caster.cast=0;
  }
  function start(q){
    setup(q.room||'court');
    const f=get('fin');
    gear(q.staff,q.robe,q.flip);
    if(q.staff)G.look(800,-20,2);
    if(q.all){
      warm();
      cast(f,W.ents.filter(e=>!e.gone&&!e.s.hid),q.words);
      return;
    }
    W.ents=[f]; f.x=q.fx??525; f.y=580;
    const t=target(q.kind,'subject',q.x??880,q.y??590);
    if(q.dest)target(q.dest,'dest',1235,595);
    if(q.init)Object.assign(t.s,q.init);
    if(q.friend)target('lotta','friend',q.friend[0],q.friend[1]);
    warm();
    if(q.pose){
      for(let i=0;i<12;i++)G.step(.04);
      t.down=1; t.hp=0;
      return;
    }
    cast(f,[t],q.words,q.dest?'dest':null,q.fly!==false);
  }
  // テスト用の中盤の体力と既知の敵を指定。入力から先は本編の一巡をそのまま進める。
  async function fight(){
    setup('forest');
    gear('inazuma','seven');
    const foes=['yoroi','dake','usagi'];
    for(const k of foes)H.S.beasts[k]={w:1,c:1};
    H.fight.start({foes,env:['stone','puddle']});
    await to(1600);
    if(!W.fighting||H.busy())throw Error('開戦できない');
    get('fin').hp=12;
    Object.assign(H.sp,{who:{id:'yoroi1'},fx:['tor']});
    U.refresh(); H.play.preview(); warm();
    H.fight.cast({who:{id:'yoroi1'},fx:['tor']});
    await Clock.run(0); now=0;
  }
  function phone(){
    setup('class');gear('kazakiri','koke');
    Object.assign(H.sp,{who:{id:'teacup'},fx:['vita','ruf']});
    U.refresh(); H.play.preview(); warm();
    H.play.cast();
  }
  // 画角は論理座標の中心と横幅で指定。コマ全体の場合は CSS も含めて Playwright で撮る。
  function shot(cx,cy,span,w,h,detail){
    const cv=H.pen.canvas(w,h),c=cv.getContext('2d');
    const k=view.width/G.view.w;
    function crop(x0,y0,span,offset,height){
      const {x,y}=G.screen(x0,y0),sw=G.screen(x0+span,y0).x-x,sh=sw*height/w;
      c.drawImage(view,(x-sw/2)*k,(y-sh/2)*k,sw*k,sh*k,0,offset,w,height);
    }
    crop(cx,cy,span,0,detail?214:h);
    if(detail){
      const f=get('fin'),tip=f._inverse.inverse().transformPoint(f._tip);
      c.fillStyle='#173653'; c.fillRect(0,214,w,3);
      crop(tip.x+(f.flip?16:-16),tip.y,160,217,h-217);
    }
    return cv.toDataURL();
  }
  return {start,fight,phone,to,shot,stats:()=>({
    events,errors:LabGuard.errors,run:H.speed,frame:G.view,teacup:get('teacup')?.s,
    group:W.fighting?W.ents.map(e=>[e.id,e.hp,e.cast,e.s.fire]):null
  })};
}"""


# 横一列または上下の二段に同じ場面を置き、左上から読む。写真の中に文字を重ねない。
BOARD = r"""({title,subtitle,cols,rows,w,h,stack,trial})=>{
  const cv=document.createElement('canvas'),c=cv.getContext('2d');
  const margin=18,gap=12,bar=74,row=stack?h*2+103:h+78,col=(stack?w:w*2+4)+gap;
  const old='#925139',fresh='#116964',ink='#1b3047';
  cv.width=margin*2+cols*col-gap;cv.height=bar+row*rows+14;
  function fill(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function text(x,y,str,col,size,align='left',maxWidth=cv.width-50){
    c.fillStyle=col;c.textAlign=align;c.font='bold '+size+'px "Yu Gothic UI",sans-serif';
    c.fillText(str,x,y,maxWidth);
  }
  fill(0,0,cv.width,cv.height,'#fcf9f1');fill(0,0,cv.width,bar,ink);
  fill(0,bar-4,cv.width,4,'#d5a455');
  text(margin,31,title,'#fff3d9',23);text(margin,56,subtitle,'#d0e7eb',16);
  return {
    async put([i,label,src,after]){
      const image=new Image();image.src=src;await image.decode();
      let x=margin+i%cols*col,y=bar+Math.floor(i/cols)*row;
      const cw=col-gap;
      text(x+cw/2,y+27,label,ink,18,'center',cw-8);
      if(after){if(stack)y+=h+30;else x+=w+4}
      c.drawImage(image,x,y+37,w,h);
      const tone=after?fresh:old;
      fill(x,y+37+h,w,24,tone);
      text(x+w/2,y+55+h,trial?(after?'調整後':'仮統合'):after?'統合後':'統合前','#ffffff',15,'center');
    },
    save:()=>cv.toDataURL('image/webp',.93).split(',')[1]
  };
}"""


def row(label, kind, words, t, crop, **opt):
    return dict(label=label, kind=kind, words=words, t=t, crop=crop, **opt)


def series(label, kind, words, times, crop, **opt):
    return [row(f'{label}　{ms/1000:.2f} 秒',kind,words,ms,crop,**opt) for ms in times]


def boards():
    flight=(710,455,638)
    yield 'launch', 'フィンの魔法　杖先から相手の体へ', '森　｜　同じ木人に、火と冷却。左から右へ、発動を起点に見る。', 3, 216, 148, (
        series('イグ','mokujin','ig',[100,260,360,480,620,1280],flight,room='forest')
        +series('ノン・イグ','mokujin','-ig',[100,260,360,480,620,1280],flight,room='forest'))
    names=['見習いの杖','樫の杖','火打ちの杖','風切りの杖','いかずちの枝','影ぼうしの杖']
    staffs=['mebae','kashi','hiuchi','kazakiri','inazuma','kage']
    robes=['seifuku','tabi','koke','seven','seifuku','tabi']
    yield 'gear', 'フィンの持ち替え　杖６本と外套４着', '森　｜　ルフの発動から 0.10 秒。各欄の下に杖先を拡大。下段は左右反転。', 3, 216, 341, [
        row(names[i],'mokujin','ruf',100,(800 + (44 if i<3 else -44),465,330),
            room='forest',fx=800,x=1150 if i<3 else 450,staff=k,robe=robes[i],flip=i>=3)
        for i,k in enumerate(staffs)]
    yield 'states','魔法が残る姿　火・雷・水と素材の変化','魔物・人物・道具　｜　一語が届いてから約１秒後。個体ごとに同じ倍率で比べる。',3,216,196,[
        row('木人くんに火','mokujin','ig',1420,(880,485,274)),
        row('さまようよろいに雷','yoroi','tor',1420,(880,460,345)),
        row('ホコリンに水','hokori','ak',1420,(880,548,152)),
        row('ロッタの石化','lotta','tera',1420,(880,465,330)),
        row('カゲヒョウの光','kage','lumi',1420,(880,503,380),init={'hid':0},room='forest'),
        row('茶わんに命','teacup','vita',1420,(880,550,166)),
        row('ヒツジが浮く','sheep','ruf',1420,(880,485,265)),
        row('ニルスに花','nils','sil',1420,(880,434,423)),
        row('カブっこを冷やす','kabu','-ig',1420,(880,540,179))]
    yield 'mix','複合魔法　同じ相手へ次の一語を重ねる','発動からの経過時間。２語目は約 1.27 秒、３語目は約 2.12 秒で着弾。',3,216,178,(
        series('水と雷','yoroi','ak tor',[1060,1400,2400],(880,450,392))
        +series('命と浮遊','teacup','vita ruf',[1060,1520,2400],(880,522,223))
        +series('草と拡大','cow','sil gran',[1060,1760,2580],(880,455,438))
        +series('石・火・飛翔','rock','tera ig vel',[1760,2400,2800],(1012,489,765),x=776,dest='mokujin'))
    yield 'fates','届いた言葉の行方','一語の発動を０秒にそろえた。崩れる場合と素通りする場合の違いを追う。',3,216,158,(
        series('しみこむ','mokujin','ak',[440,560,760],(880,494,360))
        +series('はね返る','bigtree','-sana',[440,560,760],(880,427,444))
        +series('素通り','rock','som',[440,560,760],(880,539,235))
        +series('崩れる','lotta','-vita',[440,560,760],(880,456,428)))
    yield 'crowd','町全体に魔法をかける','全員に同時に「アク」。一度の発動から、飛翔・着弾・落ち着いた姿へ。',1,644,213,(
        series('町','none','ak',[300,540,1480],(800,431,1600),all=True,room='town'))
    yield 'battle','戦闘　味方の連携','森　｜　体力が減ったフィン、ロッタの炎、ニルスの手当て。',1,720,405,[
        dict(label=t,t=ms,mode='fight') for ms,t in [(560,'フィンの雷'),(1640,'ロッタの火'),(2320,'ニルスの回復')]]
    yield 'phone','横画面のウル語教室　844 × 390','ブラウザでの画面寸法の模擬　｜　茶わんに「ヴィタ・ルフ」。',1,844,390,[
        dict(label=t,t=ms,mode='phone') for ms,t in [(320,'発動と飛翔'),(1680,'命を得た茶わんが浮く')]]
    yield 'trail','調整の前後　飛ぶ字と途中の人物','町全体への水と、途中にロッタが立つ練習用の配置。発動から 0.30 秒。',1,592,239,[
        row('町の22体に水　中央部を拡大','none','ak',300,(484,403,800),all=True,room='town'),
        row('ロッタの向こうへ火を飛ばす','mokujin','ig',300,(801,405,853),room='forest',x=1060,friend=(806,561))]
    yield 'adjust', '調整の前後　戦闘不能と魔法の重なり', '浮遊・火・花を与えた検査用の姿勢。膝をついた後も顔と足元を追う。',3,216,224,(
        series('ロッタ','lotta','',[40,260,620],(880,416,426),room='forest',pose=True,init={'up':1,'fire':1})
        +series('ニルス','nils','',[40,260,620],(880,416,426),room='forest',pose=True,init={'up':1,'flower':1}))


def trial(page):
    """仮統合の姿勢も比較できるよう、当時の4ファイルとキットだけを Git から配信。"""
    base='lab/magic-polish-phase4-3/'
    def source(path):
        return check_output(['git','show',OLD+':'+path],cwd=ROOT)
    def script(data):
        return lambda route:route.fulfill(body=data,content_type='text/javascript')
    for name in ('fx.js','magic.js','stage.js','plates.js'):
        code=source(base+'gallery/host/'+name)
        page.route('**/js/'+name+'*',script(code))
    kit=source(base+'kit/magic.js')
    page.route('**/'+base+'kit/magic.js',lambda route:route.fulfill(body=kit,content_type='text/javascript'))
    index=source('index.html').decode()
    marker='<script defer src="js/stage.js'
    assert index.count(marker)==1
    index=index.replace(marker,'<script defer src="'+base+'kit/magic.js"></script>'+marker)
    page.route('http://finn.test/',lambda route:route.fulfill(body=index,content_type='text/html; charset=utf-8'))
    page.reload()
    page.wait_for_selector('[data-g=new]')
    assert page.evaluate('window.MagicArt?.on')
    return page.evaluate_handle(FIXTURE, ROOMS)


def ready(browser,rev,size,temporary):
    page,fixture=opened(browser,rev,size)
    if temporary:
        fixture=trial(page)
    page.evaluate('()=>{'+GUARD.read_text('utf8')+'}')
    h=fixture.evaluate_handle(SETUP)
    return page,h


def snapshots(page,h,series,w,hgt):
    previous=None
    result=[]
    for i,q in enumerate(series):
        group={k:v for k,v in q.items() if k not in ('t','label','crop')}
        if previous!=group:
            if 'mode' in q:
                h.evaluate('(f,m)=>f[m]()',q['mode'])
            else:
                h.evaluate('(f,q)=>f.start(q)',q)
            previous=group
        h.evaluate('(f,t)=>f.to(t)',q['t'])
        status=h.evaluate('f=>f.stats()')
        assert not (status['errors'] or page.errors),(status,page.errors)
        assert status['run']==1
        if q.get('mode')=='fight':
            fin,lotta,*_=status['group']
            if q['t']==1640:
                assert lotta[2],status
            if q['t']==2320:
                assert fin[1]>12,status
        if q.get('mode')=='phone' and q['t']==1680:
            assert status['teacup']['up'] and status['teacup']['born'],status
        if 'crop' in q:
            image=h.evaluate('(f,args)=>f.shot(...args)',[*q['crop'],w,hgt,bool(q.get('staff'))])
        else:
            image='data:image/png;base64,'+b64encode(page.screenshot(animations='disabled')).decode()
        if i+1==len(series) or q.get('mode') or series[i+1]['words']!=q['words']:
            print(q['label'],status['group'] or status['events'])
        result.append((q['label'],image,(status['events'],status['group'],status['teacup'],status['frame'])))
    return result


def run(browser,args,out):
    canvas=browser.new_page()
    frames=list(boards())
    for key,title,subtitle,cols,w,h,entries in frames:
        if args.scenes and key not in args.scenes:
            continue
        print(key,flush=True)
        stack=key=='phone'
        temporary=key in ('adjust','trail')
        size=(844,390) if stack else (1600,900)
        art=canvas.evaluate_handle(BOARD,dict(title=title,subtitle=subtitle,cols=cols,
                   rows=len(entries)//cols,w=w,h=h,stack=stack,trial=temporary))
        baseline=[]
        for j,rev in enumerate([OLD,None]):
            page,f=ready(browser,rev,size,temporary and not j)
            if j:
                assert page.evaluate('!!window.MagicArt?.on'), '本編への統合を確認してください'
            captured=snapshots(page,f,entries,w,h)
            page.context.close()
            for i,(label,image,events) in enumerate(captured):
                if not j:
                    baseline.append(events)
                else:
                    assert events==baseline[i],(key,i,events,baseline[i])
                art.evaluate('(a,row)=>a.put(row)',[i,label,image,j])
        path=out/f'compare-{key}.webp'
        path.write_bytes(b64decode(art.evaluate('a=>a.save()')))
        art.dispose()
        print(path.name,path.stat().st_size,flush=True)
    canvas.context.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('scenes',nargs='*')
    parser.add_argument('--write',action='store_true')
    args=parser.parse_args()
    out=ROOT/('docs/phase4-4/images' if args.write else 'tmp/compare44')
    out.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        print(browser.version)
        run(browser,args,out)
