"""Phase 4.2 統合後に残る旧い絵と、動きの差を示す図版を作る。
python -B tools/remaining42.py            5枚を tmp/remaining42/ に出力
python -B tools/remaining42.py --measure  44対象の輪郭の変化も測って表示
場面と魔法の状態は撮影用に作る。通しプレイの記録とは区別する。
"""
import sys
from base64 import b64decode
from concurrent.futures import ThreadPoolExecutor

from playwright.sync_api import sync_playwright

from objects41 import FIXTURE, ROOMS, ROOT

OUT = ROOT / 'tmp' / 'remaining42'

# 紙面の部品。左端に行の見出し、各枠の下に説明を書く。
PAPER = r"""
  const out=document.createElement('canvas'), c=out.getContext('2d');
  const face='"BIZ UDPGothic","Yu Gothic UI",sans-serif';
  const word=(s,x,y,size=17,col='#2b2440',align='left',bold=600)=>{
    c.font=bold+' '+size+'px '+face; c.fillStyle=col; c.textAlign=align; c.fillText(s,x,y);
  };
  function sheet(title,cols,rows,w,h,left=112){
    out.width=left+cols*(w+8)+12; out.height=62+rows*(h+36)+6;
    c.fillStyle='#f6f1e6'; c.fillRect(0,0,out.width,out.height);
    c.fillStyle='#182f48'; c.fillRect(0,0,out.width,46);
    word(title,16,31,21,'#fff6de');
    c.imageSmoothingQuality='high';
    return (i,j)=>[left+i*(w+8),58+j*(h+36)];
  }
  const tag=(x,y,w,s,fresh)=>word(s,x+w/2,y,16,fresh?'#1d6b52':'#2b2440','center');
  const view=document.querySelector('#view'), dpr=view.width/innerWidth;
  // 論理座標の中心と横幅を指定して、いまの画面を枠に写す。
  function copy(x,y,w,h,cx,cy,span){
    const p=G.screen(cx,cy), q=(G.screen(cx+span,cy).x-p.x)*dpr;
    c.drawImage(view,p.x*dpr-q/2,p.y*dpr-q*h/w/2,q,q*h/w,x,y,w,h);
  }
  // 画面の札や頭上の印を外し、撮る対象だけを残す。
  const clean=id=>{
    H.$('#panel').hidden=H.$('#hud').hidden=true; H.ui.over=H.ui.under=null;
    for(const e of [...W.ents])if(id&&e.id!==id)W.drop(e.id);
  };
  const done=()=>out.toDataURL('image/webp',.86).split(',')[1];
"""

SHEETS = {
    # 同じ言葉をかけた人物・生き物・環境物。凍結だけは人物と生き物も新しい絵。
    'states': r"""({H,W,G,get,scene,apply,frame},rooms)=>{""" + PAPER + r"""
      const list=[['ふつう',''],['草 シル','sil'],['石 テラ','tera'],['雷 トール','tor'],['火 イグ','ig'],
        ['水 アク','ak'],['浮く ルフ','ruf'],['光 ルミ','lumi'],['冷え ノン・イグ','-ig'],['氷 アク→ノン・イグ','ak -ig']];
      const rows=[['人物','ティルダ','village','tilda',236,.55],['生き物','牛','village','cow',280,.52],
        ['環境物','おばけカボチャ','town','pumpkin',235,.42]];
      const cell=sheet('同じ言葉をかけた姿　緑の字＝新しい絵、黒の字＝移植時からの共通の絵を重ねたもの',10,3,176,196);
      rows.forEach(([kind,name,room,id,span,up],j)=>{
        list.forEach(([label,words],i)=>{
          scene(room,'zz'); clean(id);
          if(words)apply(id,words);
          ObjectArt.vivid?.shift.reset?.();
          frame(26);
          const b=G.box(get(id)),[x,y]=cell(i,j);
          copy(x,y,176,196,b.x,b.y-b.h*up,span*(words==='ruf'?1.12:1));
          tag(x,y+216,176,label,!i||i===9||j===2&&[1,2,7].includes(i));
        });
        const [,y]=cell(0,j); word(kind,14,y+92,20); word(name,14,y+118,14,'#5b5470');
      });
      return done();
    }""",
    # 通しプレイで記録した組み合わせ（シカの火だけは別解の経路）。腰の顔は、よろいの初期状態（born）に付く。
    'battle': r"""({H,W,G,get,scene,frame},rooms)=>{""" + PAPER + r"""
      const list=[['木人くん　火','court','mokujin',{fire:1},130],['木人くん　こげ','court','mokujin',{burnt:1},130],
        ['ホコリン　火','library','hokori',{fire:2},84],['カブっこ　火','greenhouse','kabu',{fire:2},84],
        ['よろい　腰に重なる顔','ruin1','yoroi',{born:1},44,.45],['よろい　火','ruin1','yoroi',{fire:2,born:1},150],
        ['カミナリジカ　雷とぬれ','gorge','shika',{shock:1,wet:1},190],['カミナリジカ　火','gorge','shika',{fire:2},190]];
      const cell=sheet('通しプレイで実際に出る、共通の旧い絵',8,1,226,226,12);
      list.forEach(([label,room,kind,state,r,up=.52],i)=>{
        scene(room,'zz'); H.S.f.ruinlit=1;
        const e=W.add(H.thing(kind,'shot',room==='gorge'?420:800,600,{plan:null,temp:1}));
        clean('shot'); Object.assign(e.s,state); frame(9);
        const b=G.box(e),[x,y]=cell(i,0);
        copy(x,y,226,226,b.x,b.y-b.h*up,r*2); tag(x,y+248,226,label);
      });
      return done();
    }""",
    # 着弾から .1 秒と .35 秒。稲妻は点滅するので、見えている瞬間に合わせた。上段は共通の粒、下段は専用の絵。
    'impacts': r"""({H,W,G,get,scene,frame},rooms)=>{""" + PAPER + r"""
      const old=[['草がからむ','vines'],['石になる','petrify'],['雷が走る','zap'],['傷がなおる','heal']];
      const fresh=[['ぬれる','wet'],['凍る','freeze'],['ひびが入る','crack'],['熱い石','hotstone']];
      const cell=sheet('着弾の効果　左＝0.1秒後、右＝0.35秒後',8,2,212,196,104);
      [old,fresh].forEach((l,j)=>{
        l.forEach(([label,ev],i)=>{
          scene('class','zz'); clean('cstone');
          frame(6);
          const b=H.objects.impact(get('cstone'));
          H.fx.ev(ev,b,1);
          for(const [k,n] of [[0,2],[1,5]]){
            frame(n);
            const [x,y]=cell(i*2+k,j);
            copy(x,y,212,196,b.cx,b.cy-34,250);
            tag(x,y+216,212,label,j===1);
          }
        });
        const [,y]=cell(0,j); word(j?'専用の絵':'専用なし',12,y+92,18); word(j?'7種':'116種',12,y+118,15,'#5b5470');
      });
      return done();
    }""",
    # 魔法書・店の小図と、同じ品を身につけた舞台のフィン。
    'items': r"""({H,W,G,get,scene,frame},rooms)=>{""" + PAPER + r"""
      const EQ=H.gear.EQ, IT=H.gear.ITEMS, by=s=>Object.keys(EQ).filter(k=>EQ[k].slot===s&&k!=='none');
      const gear=[...by('staff'),...by('robe')], rest=[...by('charm'),...Object.keys(IT)];
      const cell=sheet('持ち物の挿絵（上・下段）と、舞台で身につけた姿（中段）',10,3,176,176);
      const box=document.createElement('div');
      box.innerHTML=[...gear,...by('charm')].map(k=>`<i class="it" data-e="${k}"></i>`).join('')+
        Object.keys(IT).map(k=>`<i class="it" data-i="${k}"></i>`).join('');
      H.paintItems(box);
      const icons=[...box.querySelectorAll('canvas')];
      gear.forEach((k,i)=>{
        let [x,y]=cell(i,0); c.drawImage(icons[i],x+14,y+14,148,148); tag(x,y+194,176,EQ[k].name);
        scene('court','zz'); clean('fin');
        const e=get('fin'); e.staff=EQ[k].slot==='staff'?EQ[k].look:'plain'; e.robe=EQ[k].slot==='robe'?EQ[k].look:'cape';
        frame(8);
        const b=G.box(e); [x,y]=cell(i,1);
        if(EQ[k].slot==='staff'){
          // 詠唱で掲げた杖の先を、背景なしで大きく描く。
          e.cast=1; frame(16);
          c.save(); c.beginPath(); c.rect(x,y,176,176); c.clip();
          c.fillStyle='#dfe3e6'; c.fillRect(x,y,176,176);
          c.translate(x+128,y+66); c.scale(2.3,2.3); c.translate(-e._tip.x,-e._tip.y);
          H.castArt.draw(c,e,G.t); c.restore();
        }else copy(x,y,176,176,b.x,b.y-b.h*.6,b.h*.86);
        tag(x,y+194,176,EQ[k].slot==='staff'?'手に持つ杖の先':'着た姿',1);
      });
      rest.forEach((k,i)=>{const [x,y]=cell(i,2); c.drawImage(icons[10+i],x+14,y+14,148,148); tag(x,y+194,176,(EQ[k]||IT[k]).name)});
      ['挿絵','舞台','挿絵'].forEach((s,j)=>word(s,14,cell(0,j)[1]+94,20));
      return done();
    }""",
    # 同じきっかけを与えた連続コマ。歩く場面は台本と同じ移動命令で動かす。
    'motion': r"""({H,W,G,get,scene,frame},rooms)=>{""" + PAPER + r"""
      const talk=e=>{H.ui.history.push([e.name,'はじめ！ よくやった。',e.kind]);e.talk=1};
      const rows=[
        ['歩く','ニルス＊','court','p1','nils',e=>G.move(e,e.x+330,e.y,900,0,1),3,1],
        ['歩く','アクセル','court','p1','axel',e=>G.move(e,e.x-330,e.y,900,0,1),3],
        ['歩く','ヨルン','village','v1','yorn',e=>G.move(e,e.x-330,e.y,900,0,1),3],
        ['話す','ブリュン先生＊','court','d1','brun',talk,4,1],
        ['話す','ハンネ','town','t1','hanne',talk,4],
        ['浮く','ティルダ＊','village','v1','tilda',e=>{e.s.up=1},5,1],
        ['浮く','ペッテル','town','t1','petter',e=>{e.s.up=1},5],
        ['攻撃','木人くん＊','court','d1','mokujin',e=>{e.act=1},2,1],
        ['攻撃','ヒノコトカゲ','gorge','r1','hino',e=>{e.act=1},2]];
      const cell=sheet('同じきっかけを与えた6コマ　＊＝関節から動く対象',6,rows.length,196,160,170);
      rows.forEach(([what,name,room,step,kind,act,n,rich],j)=>{
        scene(room,step); clean();
        let e=W.ents.find(q=>q.kind===kind);
        if(!e){ e=W.add(H.thing(kind,kind,800,590,{plan:null,temp:1})); }
        if(kind==='axel'){ e.flip=1; e.mood='shy'; }
        clean(e.id); e.x=what==='歩く'?(name==='ニルス＊'?620:950):room==='gorge'?420:800; e.y=600;
        frame(8); act(e);
        for(let i=0;i<6;i++){
          if(i)frame(n);
          const b=G.box(e),[x,y]=cell(i,j);
          copy(x,y,196,160,b.x,b.y-b.h*.5,Math.max(b.h,b.w*.86)*1.62);
        }
        e.act=0; H.ui.history.length=0;
        const [,y]=cell(0,j); word(what,14,y+74,20); word(name,14,y+100,16,rich?'#1d6b52':'#a0373c');
      });
      return done();
    }""",
}

# 足元と寸法をそろえ、始めの1コマから輪郭が最も離れた時の面積比（%）を測る。
MEASURE = r"""()=>{
  const H=HV,C=H.castArt,N=240,o=document.createElement('canvas');o.width=o.height=N;
  const c=o.getContext('2d',{willReadFrequently:true}),out={};
  const beasts='mokujin hokori shimi usagi kaeru kabu dake hino mogu shika yoroi kage cow sheep cat owl birds jarfrog lion portrait chainbook scarecrow door libra';
  function shot(e,t){
    const [w,h]=C.dim(e),q=Math.min(170/h,190/w);
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,N,N);c.setTransform(q,0,0,q,N/2,N-24);C.draw(c,e,t);
    const d=c.getImageData(0,0,N,N).data;return Uint8Array.from({length:N*N},(_,i)=>d[i*4+3]>110?1:0);
  }
  const gap=(a,b)=>{let x=0,n=0;a.forEach((v,i)=>{x+=v^b[i];n+=v});return x/n*100};
  const tests={待機:[0,.5,12],話す:[e=>{e.talk=1},.18,12],攻撃:[e=>{e.act=1},.05,10],歩く:[e=>{e._walk=1},.12,10],うかぶ:[e=>{e.s.up=1},.12,8]};
  for(const k of [...Folio.chapter,...beasts.split(' ')]){
    out[k]={名:(H.things[k]||H.beasts[k]).name};
    for(const [name,[act,dt,n]] of Object.entries(tests)){
      const e=H.laws.make(H.thing(k,k,0,0),k);e.x=e.y=0;
      if(k==='fin'){e.staff='plain';e.robe='cape'}
      if(k==='scarecrow')e.s.life=1;
      H.ui.history.push([e.name,'はじめ。これを見て、まかせて。',k]);
      const first=shot(e,10);act&&act(e);
      let top=0;for(let i=1;i<=n;i++)top=Math.max(top,gap(first,shot(e,10+i*dt)));
      H.ui.history.pop();out[k][name]=Math.round(top);
    }
  }
  return out;
}"""


def run(name):
    with sync_playwright() as p, p.chromium.launch(channel='msedge') as browser:
        page = browser.new_page(viewport=dict(width=1600, height=900), device_scale_factor=1.25)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto((ROOT / 'index.html').as_uri())
        page.wait_for_selector('[data-g=new]')
        if name == 'measure':
            return name, page.evaluate(MEASURE), errors
        data = page.evaluate_handle(FIXTURE, ROOMS).evaluate(SHEETS[name], ROOMS)
        (OUT / f'{name}.webp').write_bytes(b64decode(data))
        return name, f'{OUT / name}.webp', errors


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = [*SHEETS, *(['measure'] if '--measure' in sys.argv else [])]
    with ThreadPoolExecutor(3) as pool:
        for name, result, errors in pool.map(run, jobs):
            assert not errors, (name, errors)
            if name == 'measure':
                for k, v in result.items():
                    print(k, v)
            else:
                print(result)


if __name__ == '__main__':
    main()
