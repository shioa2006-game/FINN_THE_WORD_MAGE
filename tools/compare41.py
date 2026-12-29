"""第一章の環境物を同条件で比較する。専用のEdgeで舞台を直接用意し、保存と通信は行わない。"""
import argparse
import io
import mimetypes
import subprocess
from pathlib import Path
from urllib.parse import unquote, urlsplit

from PIL import Image
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
OLD = '8d78619'
OUT = ROOT/'tmp/compare41'
IMAGES = ROOT/'docs/phase4-1/images'
ROOMS = {
    'village': 'v1', 'court': 'a1', 'hall': 'c1', 'class': 'k1',
    'hill': 'h1', 'town': 't1', 'library': 'l2', 'greenhouse': 'g1', 'lounge': 'n1',
    'forest': 'f1', 'gorge': 'r1', 'ruin1': 'i1', 'ruin2': 'b1'
}
EXTRAS = {
    'growth': ('greenhouse', {'bigkabu':'gran gran', 'sunflower':'sil', 'tulip':'sil', 'cactus':'sil'}),
    'ice': ('greenhouse', {'sunflower':'sil ak -ig', 'tulip':'sil ak -ig', 'can':'-sana ak -ig'}),
    'puff': ('town', {'dough':'gran', 'roofkite':'ruf'}),
    'rise': ('town', {'dough':'gran gran', 'anvil':'ig', 'pole1':'lumi'}),
    'burn': ('forest', {'hedge':'ig'}),
    'pass': ('forest', {'hedge':'ig -ig', 'mushring':'lumi'}),
    'lift': ('forest', {'hedge':'ruf'}),
    'firm': ('gorge', {'gpillar':'tera'}),
    'lit': ('ruin1', {'tor1':'ig', 'tor2':'ig', 'tor3':'ig', 'tor4':'ig', 'oldlamp':'lumi'}),
    'feast': ('hall', {}), 'music': ('lounge', {'musicbox':'vel', 'fireplace':'ig', 'easel':'-nil'}),
    'meal': ('hall', {'roast':'ak -ig', 'soup':'ig'}),
    'cast': ('greenhouse', {}), 'pillar': ('gorge', {}),
    'battle': ('gorge', {})
}
SHADES = dict(hall='brooch', greenhouse='duck', lounge='easel', forest='gravestone', gorge='nameplate', **{'class':'chair'})
PREP = """([room, step, name, changes, free]) => {
  const H=HV, G=H.stage, W=H.world, U=H.ui;
  G.stop=true; H.noSave=true; H.lock=0;
  document.querySelector('.ttl')?.remove();
  document.querySelector('#log').replaceChildren();
  const s=H.S=H.newState(), st=H.story.steps.find(z=>z.id===step);
  s.place=room; s.step=step; s.phase=free?'free':st.ph;
  if(free)s.f.nil=1;
  if(step==='f2')s.f.g_dake=1;
  if(name==='pass')s.f.hedge=1;
  s.words=H.WORD_ORDER.slice(); s.exp=520;
  document.querySelector('#panel').hidden=document.querySelector('#hud').hidden=false;
  G.t=1.85; W.build(room); if(!free)H.story.dress();
  U.talkClose(); H.play.hud(); U.clearSpell(); U.refresh(); G.resize(); G.snap();
  const states=[];
  for(const [id,words] of Object.entries(changes)){
    const e=W.get(id);
    const events=words.split(' ').map(w=>H.laws.apply(e,{w:w.replace('-',''),neg:w[0]==='-'},{}));
    const info=H.objects.owns(e)?H.objects.info(e):null;
    states.push([id,events.join(' '),info?.o.state,!!info?.o.up,e.size-e.size0]);
  }
  if(name==='lit')s.f.ruinlit=1;
  if(name==='pass')W.get('fbox').open=1;
  const scale=H.objects.scale;
  if(name==='pillar'){
    // 石柱の比較だけ、個別補正の代わりに素材の推奨倍率を使用する。
    H.objects.scale=e=>e.id==='gpillar'?ObjectArt.scaleOf('pillar',265):scale(e);
    states.push(['gpillar',H.objects.scale(W.get('gpillar'))]);
  }
  H.play.hud();
  for(let i=0;i<8;i++)G.step(.05);
  H.objects.scale=scale;
  return states;
}"""


def git(*args):
    return subprocess.check_output(['git',*args],cwd=ROOT)


def stack(images, vertical=True, gap=4):
    """画像を加工せず、同一寸法の切り出しを金色の罫線で区切る。"""
    w,h=images[0].size
    assert all(im.size==(w,h) for im in images)
    dx,dy=(0,h+gap) if vertical else (w+gap,0)
    out=Image.new('RGB',(w+dx*(len(images)-1),h+dy*(len(images)-1)),'#e7bd7a')
    for i,im in enumerate(images):
        out.paste(im,(i*dx,i*dy))
    return out


def save(image,path,quality=82):
    path.parent.mkdir(parents=True,exist_ok=True)
    image.save(path,quality=quality,method=4)


def open_game(browser,old=False,pad=False):
    size=(1024,768) if pad else (1366,768)
    p=browser.new_page(viewport=dict(zip(('width','height'),size)), has_touch=pad, device_scale_factor=2 if pad else 1)
    p.errors=[]
    p.on('pageerror',lambda e:p.errors.append(e.stack or str(e)))
    p.on('requestfailed',lambda req:p.errors.append(req.url))
    # 仮想URLへのリクエストにはローカルファイルで応答。旧版だけ変更分をGitから読む。
    # 転送の途中で git show を待つと、旧版の初期化時間だけが長くなる。
    changed={}
    if old:
        paths=git('diff','--name-only','--diff-filter=MD',OLD,'--','index.html','js','css','lab')
        for rel in paths.decode().splitlines():
            if rel.endswith(('.html','.css','.js')):
                changed[rel]=git('show',OLD+':'+rel)
    def local(route):
        url=urlsplit(route.request.url)
        rel=unquote(url.path).lstrip('/') or 'index.html'
        path=(ROOT/rel).resolve()
        if url.netloc!='scene.test' or ROOT not in path.parents:
            route.abort()
            return
        body=changed[rel] if rel in changed else path.read_bytes()
        mime='text/javascript' if rel.endswith('.js') else mimetypes.guess_type(rel)[0]
        route.fulfill(content_type=mime,body=body)
    p.route('**/*',local)
    p.goto('http://scene.test/',timeout=90000)
    p.wait_for_selector('[data-g=new]')
    assert p.evaluate('!!ObjectArt.releaseH')!=old
    return p


def capture(p,name):
    free=name.startswith('shade-') or name=='music'
    room,changes=EXTRAS.get(name,(name,{}))
    if name.startswith('shade-'):
        room=name[6:]
        changes={SHADES[room]:'-nil'}
    step='zz' if free else 'e2' if name=='feast' else ROOMS[room]
    if name in ('pass','burn','lift'):
        step='f2'
    report=p.evaluate(PREP,[room,step,name,changes,free])
    if name=='cast':
        p.evaluate("""async ()=>{
          const H=HV, G=H.stage, fin=H.world.get('fin'), e=H.world.get('tulip');
          H.sp.who={id:e.id}; H.sp.fx=['ak']; H.sp.focus='fx'; H.ui.refresh(); H.play.preview();
          fin.cast=1; await H.play.fly('ak',[e],false);
          await H.play.applyWord([e],{w:'ak',neg:false});
          for(let i=0;i<5;i++)G.step(.045);
        }""")
    if name=='battle':
        p.evaluate("""()=>{HV.stage.stop=false; HV.speed=6;
          HV.fight.start({foes:['hino','mogu','hino'],...HV.story.fightCfg('hino'),noFlee:1,bgm:'battle'})}""")
        p.wait_for_function("!!HV.bt&&document.querySelector('#log .ln')",timeout=15000)
        # 予告の目盛りが読み取れる最初の手番で、開始通知と仲間のふきだしが消えるのを待つ。
        p.wait_for_function("!document.querySelector('#bubs .bub,#log .ln')",timeout=10000)
        p.evaluate("HV.stage.stop=true; HV.speed=1; HV.stage.t=2.25; HV.stage.draw(0)")
    if report:
        print(name,report,flush=True)
    edge=p.evaluate('HV.stage.view.h-HV.stage.ph')
    im=Image.open(io.BytesIO(p.screenshot(scale='css'))).convert('RGB')
    assert not p.errors,p.errors
    return im,im.crop((0,0,im.width,round(edge)))


def sheet(rooms,frames,name,width=740):
    rows=[]
    for key in rooms:
        if key not in frames:
            continue
        im=frames[key]
        rows.append(im.resize((width,round(width*im.height/im.width)),Image.Resampling.LANCZOS))
    if rows:
        if len(rows)%2:
            rows.append(Image.new('RGB',rows[0].size,'#13203b'))
        save(stack([stack(rows[i:i+2],False) for i in range(0,len(rows),2)]),OUT/(name+'.jpg'),90)


def export_images(old,new,pc,pad):
    for room,before in old.items():
        folder=IMAGES/'story' if room in ('ruin1','ruin2','feast') else IMAGES
        compact=room in ('village','court','hill','class','library','ruin2')
        pair=stack([before,new[room]])
        if compact:
            pair=pair.resize((920,round(920*pair.height/pair.width)),Image.Resampling.LANCZOS)
        save(pair,folder/(room+'.webp'),78 if compact else 81)

    def crops(names,rect,vertical=False):
        return stack([new[k].crop(rect) for k in names],vertical)

    save(crops(['greenhouse','growth','ice'],(382,165,1320,522),True),IMAGES/'plants.webp',87)
    save(crops(['forest','lift','burn','pass'],(735,83,1290,457),True),IMAGES/'hedge.webp',86)
    save(crops(['pillar','gorge','firm'],(202,85,570,457)),IMAGES/'pillar.webp',88)
    save(crops(['ruin1','lit'],(120,104,1260,505),True),IMAGES/'story/torch.webp',87)
    save(stack([crops(['town','puff','rise'],(1002,269,1252,516)),
                crops(['town','puff'],(764,56,1141,303))]),IMAGES/'town-detail.webp',88)
    save(stack([crops(['hall','meal'],rect) for rect in [(0,250,224,460),(1142,250,1366,460)]]),IMAGES/'meal.webp',91)
    shade_rects={
        'hall':(775,292,1135,522), 'greenhouse':(772,277,1132,507),
        'lounge':(1006,277,1366,507), 'forest':(971,298,1331,528),
        'gorge':(1006,265,1366,495), 'class':(887,195,1247,425)
    }
    detail=[new['shade-'+room].crop(rect) for room,rect in shade_rects.items()]
    save(stack([stack(detail[:3],False),stack(detail[3:],False)]),IMAGES/'story/shades.webp',88)
    save(crops(['shade-lounge','music'],(594,220,1170,516),True),IMAGES/'story/music.webp',89)
    for name in pc:
        save(pc[name],IMAGES/(name+'-pc.webp'))
        save(pad[name],IMAGES/(name+'-pad.webp'))


def run(browser,export,only):
    old,new,pc,pad={},{},{},{}
    for label,frames in [('old',old),('new',new)]:
        p=open_game(browser,old=label=='old')
        names=[*ROOMS,'feast','battle']
        if label=='new':
            names=[*ROOMS,*[n for n in EXTRAS if n!='battle'],*['shade-'+k for k in SHADES],'battle']
        for name in names:
            if only and name not in only:
                continue
            full,frames[name]=capture(p,name)
            if label=='new' and name in ('cast','forest','battle'):
                pc[name]=full
            if not export:
                save(frames[name],OUT/(label+'-'+name+'.jpg'),93)
        p.context.close()
        sheet(list(ROOMS)[:8],frames,label+'-1')
        sheet([*list(ROOMS)[8:],'feast','battle'],frames,label+'-2')
        sheet([n for n in EXTRAS if n not in ('feast','battle')],frames,label+'-3')
        sheet(['shade-'+n for n in SHADES],frames,label+'-4')
        print(label,'OK',flush=True)
    if not export:
        return
    p=open_game(browser,pad=True)
    for room in pc:
        pad[room],_=capture(p,room)
    p.context.close()
    export_images(old,new,pc,pad)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--export',action='store_true')
    parser.add_argument('--only',nargs='+')
    args=parser.parse_args()
    if args.export and args.only:
        parser.error('書き出しは全件のみ')
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']) as browser:
        run(browser,args.export,args.only)
