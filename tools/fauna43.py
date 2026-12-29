"""Phase 4.3-A　第一章の生き物12種の新旧比較と連続描画。専用の Edge で実行。

python -B tools/fauna43.py           tmp/fauna43/ に比較図を出力
python -B tools/fauna43.py --save    docs/phase4-3/astra/images/ に代表図を出力
"""
import base64
import re
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = '4d85232'
OUT = ROOT / 'tmp' / 'fauna43'
DOC = ROOT / 'docs/phase4-3/astra/images'

SETUP = r"""() => {
  HV.ui={history:[]};
  HV.stage={t:0,quality:1};
  const draw=HV.castArt.draw;
  const attack=[
    ['kaeru','カラカラガエル',105],['kage','カゲヒョウ',97],['hino','ヒノコトカゲ',108],
    ['mogu','イワモグラ',132],['dake','ネムレズダケ',132],
    ['usagi','ツノウサギ',126],['kabu','カブっこ',125]
  ];
  const fly=[
    ['sheep','ヒツジ',115],['cat','ネコ　寝姿',94,1],['cat','ミケ　目覚め',128],
    ['owl','フクロウ',128],['birds','オシドリ',78],['lion','石の獅子　生身',112]
  ];
  const rows={attack,fly};
  const make=([kind,label,h,sleep],flip=false)=>{
    const s={};
    if(kind==='mogu')s.stone=1;
    if(kind==='hino')s.fire=1;
    if(kind==='dake')s.light=1;
    if(sleep)s.sleep=1;
    return {id:kind,kind,no:1,s,d:{tags:kind==='mogu'?'tera':''},lost:[],flip,
      intent:{k:kind==='hino'?'breath':kind==='dake'?'spore':'hit'}};
  };
  function signal(e,mode,dt){
    if(mode==='attack')e.act=dt>=0 && dt<.5;
    else if(e.kind!=='lion')e.s.up=dt>=0 && dt<1;
  }
  const stamp=(g,e,t,h,flip=false)=>{
    g.save();
    const k=h/HV.castArt.dim(e)[1];
    g.scale(flip?-k:k,k);
    const before=JSON.stringify(e), m=g.getTransform().toString();
    const tip=draw(g,e,t);
    if(tip&&(!Number.isFinite(tip.x)||!Number.isFinite(tip.y)))throw Error('支点 '+e.kind);
    if(g.getTransform().toString()!==m || JSON.stringify(e)!==before)throw Error('復元 '+e.kind);
    g.restore();
  };
  const scratch=HV.pen.canvas(368,290).getContext('2d',{willReadFrequently:true});
  function frame(row,mode,dt,flip=false){
    const e=make(row,flip);
    scratch.clearRect(0,0,368,290);
    scratch.save();scratch.translate(184,219);
    signal(e,mode,0);stamp(scratch,e,0,row[2],flip);
    if(dt>=1){signal(e,mode,1);stamp(scratch,e,1,row[2],flip);}
    scratch.restore();scratch.clearRect(0,0,368,290);
    scratch.save();scratch.translate(184,219);
    signal(e,mode,dt);stamp(scratch,e,dt,row[2],flip);
    scratch.restore();
    return scratch.canvas;
  }
  const png=c=>c.toDataURL();
  function picks(){
    return Object.fromEntries(Object.entries(rows).map(([mode,list])=>[mode,list.map(row=>
      png(frame(row,mode,compareTime(row,mode))))]));
  }
  function compareTime([id],mode){
    return mode==='attack'?(id==='mogu'||id==='dake'?.13:.20):id==='lion'?1.16:.56;
  }
  async function sheet(mode,prev){
    const list=rows[mode],times=mode==='attack'?[0,.06,.13,.2,.28,.37,.44,.52]:[0,.12,.28,.56,.83,1,1.16,1.54];
    const old=await Promise.all(prev.map(async url=>{let img=new Image();img.src=url;await img.decode();return img;}));
    const w=246,h=202,left=154,top=95;
    const canvas=HV.pen.canvas(w*(times.length+1)+left+10,top+h*list.length+10),g=canvas.getContext('2d');
    const text=(x,y,label,size,col,align='center')=>{
      g.textAlign=align;g.font='bold '+size+'px "Yu Gothic UI",sans-serif';g.fillStyle=col;g.fillText(label,x,y);
    };
    g.fillStyle='#f7f0df';g.fillRect(0,0,canvas.width,canvas.height);
    g.fillStyle='#172f48';g.fillRect(0,0,canvas.width,51);
    text(18,34,mode==='attack'?'戦う生き物　｜　攻撃の予備動作・踏み込み・反動':'暮らしの動物　｜　浮遊から着地へ　　獅子は石が解けた後の仕草',23,'#fff5d8','left');
    text(canvas.width-20,34,'第一章　4.3-A　　足もと固定　／　秒',19,'#faf4e5','right');
    text(left+w/2,80,'従来',19,'#9f4b40');
    times.forEach((t,i)=>text(left+(i+1.5)*w,80,'新　'+t.toFixed(2),19,'#236654'));
    list.forEach((row,j)=>{
      const y=top+h*j,compare=compareTime(row,mode);
      text(left/2,y+h*.44,row[1],16,'#2b3350');
      text(left/2,y+h*.59,'従来　'+compare.toFixed(2)+' 秒',14,'#9f4b40');
      for(let i=0;i<=times.length;i++){
        const x=left+i*w,base=y+172;
        g.fillStyle=i?'#e5eced':'#ede1d0';g.fillRect(x,y,w-4,h-4);
        g.save();g.beginPath();g.rect(x,y,w-4,h-4);g.clip();
        g.fillStyle='#5843473f';g.fillRect(x+3,base,w-10,1);
        const image=i?frame(row,mode,times[i-1]):old[j];
        g.drawImage(image,x+w/2-184,base-219);
        g.restore();
      }
    });
    return canvas.toDataURL('image/webp',.91).split(',')[1];
  }
  const verify=()=>{
    let stamps=0;
    for(const name of ['scale','rotate','transform','translate','ellipse','arc']){
      const fn=scratch[name];
      scratch[name]=function(...args){
        if(args.some(n=>!Number.isFinite(n)))throw Error(name+' 非有限値 '+args);
        return fn.apply(this,args);
      };
    }
    for(const [mode,list] of Object.entries(rows))for(const row of list){
      for(const flip of [true,false])for(const quality of [1,.75]){
        HV.stage.quality=quality;
        const e=make(row,flip);
        for(let i=0;i<=108;i++){
          const t=i/60;
          signal(e,mode,t);
          if(i===94)e.s.ice=1;
          if(i===99)e.s.ice=0;
          scratch.clearRect(0,0,368,290);scratch.save();scratch.translate(184,219);
          stamp(scratch,e,t,row[2],flip);scratch.restore();stamps++;
        }
      }
    }
    HV.stage.quality=1;
    return stamps;
  };
  const play=async()=>{
    const canvas=HV.pen.canvas(1320,720), g=canvas.getContext('2d');
    document.body.appendChild(canvas);
    const cast=[...attack,...fly].map(row=>({row,e:make(row)}));
    const tick=()=>new Promise(requestAnimationFrame);
    let frames=0,start=await tick(),t=0;
    while(t<2.1){
      g.fillStyle='#e5eced';g.fillRect(0,0,1320,720);
      cast.forEach(({row,e},j)=>{
        const mode=j<attack.length?'attack':'fly';
        signal(e,mode,t-.16);
        g.save();g.translate(132+j%5*262,192+Math.floor(j/5)*216);
        stamp(g,e,t,row[2]);g.restore();
      });
      frames++;
      t=((await tick())-start)/1000;
    }
    return frames;
  };
  const poses=()=>{
    const result={};
    for(const [id,d] of Object.entries(Atlas.data))for(const state of ['base',...Object.keys(d.variants)]){
      scratch.clearRect(0,0,368,290);
      const {width,height}=Atlas.bounds(id,state);
      Atlas.draw(scratch,id,184,254,Math.min(212,height*338/width),{state,lod:2});
      result[id+'/'+state]=png(scratch.canvas);
    }
    return result;
  };
  window.test={sheet,picks,verify,poses,play};
}"""


def inspect(browser, errors, old):
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    html = (ROOT / 'index.html').read_text(encoding='utf8')
    for path in re.findall(r'<script(?: defer)? src="([^"?]+)(?:\?[^"]*)?"', html):
        if not path.startswith(('lab/character-', 'lab/creature-')) and path not in ['js/core.js', 'js/lexicon.js', 'js/pen.js', 'js/cast.js']:
            continue
        if old and (path == 'js/cast.js' or path.startswith('lab/creature-')):
            src = subprocess.check_output(['git', 'show', BASE + ':' + path], cwd=ROOT).decode('utf8')
            page.add_script_tag(content=src)
        else:
            page.add_script_tag(path=ROOT / path)
    assert not errors, errors
    page.evaluate(SETUP)
    return page


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        errors = []
        old = inspect(browser, errors, True)
        prev = old.evaluate('test.picks()')
        poses = old.evaluate('test.poses()')
        old.context.close()
        page = inspect(browser, errors, False)
        for mode, images in prev.items():
            data = page.evaluate('([mode,old])=>test.sheet(mode,old)', [mode, images])
            path = OUT / ('fauna-' + mode + '.webp')
            path.write_bytes(base64.b64decode(data))
            print(path, path.stat().st_size)
        diffs = page.evaluate("""async before=>{
          const after=test.poses(), errors={};
          for(const key in before){
            if(before[key]===after[key])continue;
            const a=await Promise.all([before[key],after[key]].map(async src=>{
              const image=new Image();image.src=src;await image.decode();
              const c=HV.pen.canvas(368,290).getContext('2d');c.drawImage(image,0,0);
              return c.getImageData(0,0,368,290).data;
            }));
            const delta=a[0].reduce((sum,v,i)=>sum+Math.abs(a[1][i]-v),0);
            errors[key]=Math.round(delta/(4*255)*100)/100;
          }
          return errors;
        }""", poses)
        print(browser.version, '静止画', len(poses), '差分・画素換算', diffs)
        print('連続描画', page.evaluate('test.verify()'), '実時間再生', page.evaluate('test.play()'))
        page.goto((ROOT / 'lab/creature-art-phase2-8/index.html').as_uri() + '?id=kaeru')
        page.wait_for_function("window.gallery?.draws>0 && gallery.state.id==='kaeru'")
        print('図鑑', page.title(), page.evaluate('gallery.state.id'))
        assert not errors, errors
        assert all(v < 8 for v in diffs.values()), diffs
        if '--save' in sys.argv:
            DOC.mkdir(exist_ok=True, parents=True)
            for mode in prev:
                path = OUT / ('fauna-' + mode + '.webp')
                (DOC / path.name).write_bytes(path.read_bytes())


if __name__ == '__main__':
    main()
