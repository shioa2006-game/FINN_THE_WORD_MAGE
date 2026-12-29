"""第一章の実際の進行から、等速で効果と全画面を観察する。
python -B tools/story44.py tmp/story44/beyond9_ck
入力には tools/play.py main、tools/free.py の専用記録を使う。
"""
import argparse
import base64
import io
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tmp/story44'
DOC = ROOT / 'docs/phase4-4/images'
BASE = '5828ca5'
# 検査用ボットの待ち時間だけ延ばす。クリック時の「！」の書き換えは外す。
BOT = (ROOT / 'tools/bot.js').read_text(encoding='utf8').replace('9000', '60000')
BOT = BOT.replace("if (m === '!') e.mark = ''; ", '').replace('e.mark = m; ', '')

# 進行用の変数やタイマーを置き換えず、詠唱ボタンの押下に合わせて舞台を写す。
# 各コマは画面の上部。札などを含む全画面は別にスクリーンショットを撮る。
OBSERVE = r"""() => {
  const r=window.here44={frames:[], feed:true}, $=s=>document.querySelector(s);
  setInterval(()=>{
    if(r.feed && !$('#talk').hidden) {
      if(HV.ui._next) $('#talk').click();
      else $('#talk [data-c="0"]')?.click();
    }
  },160);
  document.addEventListener('click',ev=>{
    if (!ev.target.closest('.cast') || r.start) return;
    r.start=performance.now();
    const due=[100,285,560,1080];
    function observe(){
      const ms=performance.now()-r.start;
      if(ms>=due[0]){
        const cv=document.createElement('canvas'), v=$('#view');
        cv.width=768;cv.height=304;
        cv.getContext('2d').drawImage(v,0,0,v.width,v.width*304/768,0,0,768,304);
        r.frames.push({cv,ms:Math.round(ms)});
        due.shift();
      }
      if(due.length)requestAnimationFrame(observe);
    }
    requestAnimationFrame(observe);
  },true);
}"""

# 地図へ移る前に保存された段では地図から訪問する。
# 最終列は検査の時間の目安（押下からのミリ秒）。画面の描画は rAF に任せる。
SCENES = {
    'learn': ('v1', None, 'ミルデ村　はじめて読めた字', None, None, 0),
    'village': ('v2', None, 'ミルデ村　樽の山', 'barrels', ['ruf'], 620),
    'court': ('a1', None, '学院中庭　トランクを浮かす', 'trunk', ['ruf'], 570),
    'class': ('k2', None, 'ウル語教室　燃えているものに水', ['ig'], ['ak'], 540),
    'town': ('t1', 'town', 'ソルベリの町　炉に火を戻す', 'forge', ['ig'], 760),
    'library': ('l2', None, '大図書館　水鉢の氷', 'bowl', ['non','ig'], 760),
    'forest': ('f2', None, 'シダルの森　いばらを浮かす', 'hedge', ['ruf'], 590),
    'help': ('end', 'town', '寄り道　ハンネのパン生地', 'dough', ['gran'], 660),
    'drill': ('d1', 'court', '実技　木人くんに火', 'mokujin1', ['ig'], 570),
    'battle': ('f1', 'forest', '森の通常戦闘　ネムレズダケ', 'dake1', ['ig'], 650),
    'duel': ('end', None, '決闘　アクセルに水', 'axel1', ['ak'], 700),
    'deer': ('r3', None, '石橋の谷　カミナリジカ', 'shika1', ['ak'], 750),
    'final': ('b1', 'ruin2', '最終戦　大紙魚リブラ', 'libra1', ['ig','ami'], 1270),
    'kind': ('b2', None, '戦いのあと　リブラに手当て', 'libra', ['sana'], 620),
    'ending': ('s2', 'court', '結末　夕暮れの中庭', 'shadow7', ['non','nil'], 570),
    'free': ('free', 'hill', '自由探索　かかしに命と風', 'scarecrow', ['vita','ruf'], 1860)
}


def baseline(trial):
    """旧版は当時の Git オブジェクトをブラウザへ返す。作業ファイルは変更しない。"""
    source = subprocess.check_output(['git','show',BASE+':index.html'],cwd=ROOT).decode()
    aliases={}
    if trial:
        # 4.3-D の仮統合を再現する。研究室のファイルには書き込まない。
        lab='lab/magic-polish-phase4-3'
        vivid='<script defer src="lab/visual-polish-phase4-2/kit/vivid.js?v=4.2"></script>'
        assert source.count(vivid)==1
        source=source.replace(vivid,vivid+f'\n<script defer src="{lab}/kit/magic.js"></script>')
        aliases={f'js/{k}.js':f'{lab}/gallery/host/{k}.js' for k in ('fx','magic','plates','stage')}
    names=re.findall(r'(?:src|href)="([^"?]+\.(?:js|css))', source)
    names=[aliases.get(path,path) for path in names]
    files = ZipFile(io.BytesIO(subprocess.check_output(
        ['git','archive','--format=zip',BASE,'--',*names],cwd=ROOT)))

    def serve(route):
        path=urlsplit(route.request.url).path.lstrip('/') or 'index.html'
        mime={'.js':'text/javascript','.css':'text/css','.html':'text/html'}
        body=source.encode('utf8') if path=='index.html' else files.read(aliases.get(path,path))
        route.fulfill(body=body,content_type=mime[Path(path).suffix]+'; charset=utf-8')
    return serve


def take(browser, data, folder, key, previous):
    stage, room, label, target, words, delay = SCENES[key]
    save=json.loads((data/f'main_{stage}.json').read_text('utf8'))
    errors=[]
    with browser.new_context(viewport={'width':1280,'height':720}) as context:
        p=context.new_page()
        p.on('pageerror',lambda e:errors.append(e.stack or str(e)))
        p.on('requestfailed',lambda r:errors.append(r.url))
        p.set_default_timeout(45000)
        p.add_init_script("localStorage.setItem('opw.beyond9.finn.v1',"+json.dumps(json.dumps(save))+")")
        if previous:
            p.route('**/*',previous)
            p.goto('http://finn.test/')
        else:
            p.goto((ROOT/'index.html').as_uri())
        assert p.evaluate('!!window.MagicArt?.on') == (folder.name!='before'), '新旧の接続を確認'
        p.add_script_tag(content=BOT)
        p.evaluate(OBSERVE)
        p.locator('[data-g=cont]').click()
        p.wait_for_function('HV.world.place && !HV.busy()')
        assert p.evaluate('HV.S.step') == save['step']
        if room:
            p.evaluate('room=>BOT.go(room)',room)
            assert p.evaluate('HV.world.place') == room
        if key == 'learn':
            p.evaluate("async()=>{for(const k of ['fluff','kite','bubble']) await BOT.card(k)}")
            p.locator('#card [data-a=read]').click()
            p.locator('.opts [data-i="0"]').click()
            p.wait_for_selector('.learn [data-x]')
            p.wait_for_timeout(430)
            assert p.evaluate("HV.knows('ruf')")
        else:
            if key == 'help':
                p.evaluate("async()=>{await BOT.card('hanne');await BOT.act('talk')}")
            if key == 'duel':
                p.evaluate("async()=>{await BOT.card('axel');await BOT.act('talk')}")
            if key in ('battle','deer'):
                p.evaluate("id=>BOT.enc(id)",'d1' if key=='battle' else 'shika')
            if key in ('battle','deer','duel','drill','final'):
                p.wait_for_function('HV.world.fighting && !HV.busy()')
            p.wait_for_timeout(400)
            p.evaluate("""([target,words])=>{
              here44.feed=false;
              BOT.cast(target,words).catch(e=>here44.error=String(e));
            }""",[target,words])
            p.wait_for_function('()=>here44.start || here44.error || BOT.log.length',timeout=6500)
            assert p.evaluate('!!here44.start'),p.evaluate('[here44.error,BOT.log]')
            p.wait_for_function('ms=>performance.now()-here44.start>=ms',arg=delay)
        p.screenshot(path=folder/(key+'.png'))
        if target:
            p.wait_for_function('here44.frames.length===4')
            assert p.evaluate('HV.S.casts') == save['casts']+1
            frames=p.evaluate("""here44.frames.map(({cv,ms})=>[ms,
                cv.toDataURL('image/webp',.93).split(',')[1]])""")
            for i,(ms,url) in enumerate(frames):
                (folder/f'{key}-{i}.webp').write_bytes(base64.b64decode(url))
            (folder/f'{key}.json').write_text(json.dumps([t for t,_ in frames]),encoding='utf8')
            if any(t-ref>65 for (t,_),ref in zip(frames,[100,285,560,1080])):
                print('連続図の撮影時刻がずれたので、掲載前に再生を確認',key,[t for t,_ in frames])
        if key=='help':
            p.wait_for_function("HV.ui.history.at(-1)?.[1]?.includes('ふくらんだ')")
            p.wait_for_timeout(860)
            p.screenshot(path=folder/'baker.png')
            p.evaluate('here44.feed=true')
            p.wait_for_function("HV.S.side.dough===2 && !HV.busy()")
        if key=='ending':
            p.wait_for_function("HV.stage.tower7===1 && HV.ui.history.at(-1)?.[1]?.includes('塔が、あった')")
            p.wait_for_timeout(770)
            p.screenshot(path=folder/'tower.png')
            p.evaluate('here44.feed=true')
            p.locator('.credit').click()
            p.wait_for_function("HV.S.step==='zz' && !HV.busy()")
        assert p.evaluate('HV.speed===1 && !HV.opts.calm && !HV.opts.fast && !HV.ui.ff')
        assert not errors,errors
        assert not p.evaluate('here44.error'),p.evaluate('here44.error')
        print(stage,label,p.evaluate("[HV.S.step,HV.world.place,HV.S.casts,HV.ui.history.at(-1)?.[0]]"))


SHEET = r"""async ({rows,title,w,h})=>{
  const pad=16, top=68, gap=18, line=40;
  const cv=document.createElement('canvas'),c=cv.getContext('2d');
  cv.width=w*2+pad*3;cv.height=top+pad+(h+line+gap)*rows.length;
  c.fillStyle='#f5edda';c.fillRect(0,0,cv.width,cv.height);
  c.fillStyle='#1d304e';c.fillRect(0,0,cv.width,top);
  c.fillStyle='#fff3d4';c.font='bold 28px "Yu Gothic",sans-serif';
  c.fillText(title,24,44);
  c.imageSmoothingQuality='high';
  c.font='bold 21px "Yu Gothic",sans-serif';
  let y=top+pad;
  for(const row of rows){
    for(const [i,[name,src,crop]] of row.entries()){
      const img=new Image();img.src=src;await img.decode();
      const x=pad+(w+pad)*i;
      if(crop)c.drawImage(img,...crop,x,y,w,h);
      else c.drawImage(img,x,y,w,h);
      c.fillStyle='#fffcf3';c.fillRect(x,y+h,w,line);
      c.fillStyle='#24375b';c.fillText(name,x+14,y+h+28,w-24);
    }
    y+=line+gap+h;
  }
  return cv.toDataURL('image/webp',.91).split(',')[1]
}"""


def gallery(browser, publish):
    """撮影後の画像だけを並べる。ゲームの座標・画角・時刻は変更しない。"""
    out=DOC if publish else OUT
    out.mkdir(parents=True,exist_ok=True)
    page=browser.new_page()

    def photo(label, path):
        mime='image/'+path.suffix[1:]
        return [label,'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()]

    def draw(name, title, rows, w=704, h=396):
        image=page.evaluate(SHEET,dict(title=title,rows=rows,w=w,h=h))
        (out/f'story-{name}.webp').write_bytes(base64.b64decode(image))

    def spread(name, title, cases):
        pictures=[photo(label,OUT/'after'/(k+'.png')) for k,label in cases]
        draw(name,title,[pictures[i:i+2] for i in range(0,len(cases),2)])

    labels=[(k,row[2]) for k,row in SCENES.items()]
    spread('fields','第一章　習得・探索・人助け　｜　通常速度　1280 × 720',labels[:8])
    spread('battle','第一章　戦いから結末と自由探索へ　｜　通常速度　1280 × 720',labels[8:])
    spread('voices','第一章　魔法を受けてから　｜　通常速度　1280 × 720',
           [('baker','寄り道　パン屋のハンネ'),('tower','結末　塔を見上げる三人')])
    for key in ('class','duel'):
        rows=[]
        for i in range(4):
            row=[]
            for side,name in [('before','統合前'),('after','統合後')]:
                folder=OUT/side
                t=json.loads((folder/f'{key}.json').read_text('utf8'))[i]
                assert abs(t-[100,285,560,1080][i])<=65, (side,key,'コマの再撮影が必要',t)
                row.append(photo(f'{name}　押してから {t} ms',folder/f'{key}-{i}.webp'))
            rows.append(row)
        draw(key,SCENES[key][2]+'　｜　通常速度　舞台の連続図',rows,768,304)
    fixes=[]
    for key,file,crop in [('court','court-1.webp',[122,68,320,180]),
                          ('class','class-2.webp',[448,54,320,180]),
                          ('duel','duel.png',[708,220,320,180])]:
        pair=[]
        for folder,stage in [('provisional','仮統合'),('after','修正後')]:
            source=OUT/folder
            if key in ('court','class'):
                idx,expected,who=(1,285,'ロッタ') if key=='court' else (2,560,'モルテン先生')
                t=json.loads((source/f'{key}.json').read_text('utf8'))[idx]
                assert abs(t-expected)<=40, (folder,key,'コマの再撮影が必要',t)
                label=f'{who}　押してから {t} ms'
            else:
                label='アクセル　水を受けた姿'
            pair.append([*photo(f'{stage}　{label}',source/file),crop])
        fixes.append(pair)
    draw('fixes','第一章　経路と濡れた輪郭の調整　｜　同じ範囲を拡大',fixes,640,360)
    page.context.close()


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('data',type=Path)
    versions=parser.add_mutually_exclusive_group()
    versions.add_argument('--baseline',action='store_true')
    versions.add_argument('--trial',action='store_true',help='4.3-D 当時の仮統合の写しで再生')
    parser.add_argument('--cases',nargs='+',choices=SCENES,default=list(SCENES))
    parser.add_argument('--sheets',action='store_true',help='撮影済みの図を並べる')
    parser.add_argument('--publish',action='store_true',help='図の出力先を docs にする')
    args=parser.parse_args()
    previous=baseline(args.trial) if args.baseline or args.trial else None
    folder=OUT/('provisional' if args.trial else 'before' if args.baseline else 'after')
    folder.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        if args.sheets:
            return gallery(browser,args.publish)
        print(browser.version, folder)
        for key in args.cases:
            print(key,flush=True)
            take(browser,args.data,folder,key,previous)


if __name__=='__main__':
    main()
