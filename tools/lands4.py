"""本編の屋外原画、河川の状態差分、仮の合成を独立した Edge で検査する。"""
from argparse import ArgumentParser
from base64 import b64decode
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tmp/land4'
SCENES = ['village', 'town', 'hill', 'forest', 'gorge', 'gorgeB']


def save(name, data):
    (OUT / (name + '.jpg')).write_bytes(b64decode(data))


def checked(page, place):
    data = page.evaluate("""place => {
        const c = document.querySelector('canvas').getContext('2d');
        const t = performance.now();
        c.clearRect(0,0,1600,900);
        HV.lands.paint(c,place,'day',place==='gorgeB');
        const draw = performance.now();
        HV.lands.live(c,place,1.4,place==='gorgeB');
        const url = c.canvas.toDataURL('image/jpeg',.94);
        const alpha = c.getImageData(0,0,1600,900).data;
        let holes = 0;
        for(let i=3;i<alpha.length;i+=4)if(!alpha[i])holes++;
        return {time:draw-t,image:url.split(',')[1],holes};
    }""", place)
    save(place, data['image'])
    print(place, round(data['time'], 2), 'ms', data['holes'], 'holes')
    assert data['holes'] == 0


def states(page):
    data = page.evaluate("""()=>{
        const variants = [
          [{},{}], [{ice:1},{}], [{wet:0},{}], [{stone:1},{}], [{move:0},{}],
          [{},{vine:1}], [{},{},3], [{},{ice:1}], [{plant:1,flower:1},{plant:1}]
        ];
        const buffer = document.createElement('canvas');
        buffer.width = 1600; buffer.height = 900;
        HV.lands.paint(buffer.getContext('2d'),'gorge');
        const c=document.querySelector('canvas').getContext('2d');
        const sheet=document.createElement('canvas');
        sheet.width=1980;sheet.height=1200;
        const g=sheet.getContext('2d');
        const sig=[];
        for(const [j,[river,bridge,k]] of variants.entries()){
            const f={
                river:{s:{wet:1,move:1,...river}},
                bridge:{s:bridge,size:k||2,size0:2}
            };
            HV.world.get=id=>f[id];
            ObjectArt.vivid.gorge.reset();
            const before=JSON.stringify(f);
            c.drawImage(buffer,0,0);
            HV.lands.live(c,'gorge',1.4);
            if(JSON.stringify(f)!==before)throw Error('描画による状態変更');
            g.drawImage(c.canvas,560,328,660,400,j%3*660,Math.floor(j/3)*400,660,400);
            sig.push(c.canvas.toDataURL('image/jpeg',.62));
        }
        return {n:new Set(sig).size,actual:variants.length,image:sheet.toDataURL('image/jpeg',.91).split(',')[1]};
    }""")
    save('states', data['image'])
    print('states', data['n'], 'distinct, unchanged inputs')
    assert data['n'] == data['actual']


def bridge_targets(page):
    # キャラクターと石版を残し、実際の本編の座標変換と候補優先度を使う
    for w, h in [(1366, 768), (1024, 768)]:
        page.set_viewport_size({'width': w, 'height': h})
        checks = page.evaluate("""()=>{
            const G=HV.stage, W=HV.world;
            G.resize();W.build('gorge');G.draw(.08);
            const seen=[];
            const check=(state,x,y,want)=>{
                const pt=G.screen(x,y),stage=G.pt({offsetX:pt.x,offsetY:pt.y});
                for(const pad of [6,14]){
                    const hit=G.pick(stage.x,stage.y,pad);
                    seen.push([state,x,y,pad,want,hit?.id||null]);
                }
            };
            // 新しい左の柱は先が欠けている。以前の頂点は空中、少し下に実物がある。
            check('broken-top',700,406,null);
            check('bank',690,416,'bridge');
            check('bank',1114,410,'bridge');
            check('bank',1199,385,'bridge');
            check('water',907,464,'river');
            check('water',1017,604,'river');
            check('overlap',904,543,'slab');
            const b=W.get('bridge'),r=W.get('river');
            r.s.ice=1;G.draw(.08);check('ice',907,464,'river');
            r.s.ice=0;b.s.vine=1;G.draw(.08);check('vine',900,504,'bridge');
            b.s.vine=0;b.size=b.size0+1;G.draw(.08);check('span',907,464,'bridge');
            return seen;
        }""")
        wrong = [v for v in checks if v[-2] != v[-1]]
        print('pick', w, h, len(checks), 'samples, failed', wrong)
        assert not wrong, wrong


def hidden_bridge(page):
    # 戦闘の終わった岸。魔法法則を呼び、場面の再生成なしで姿と選択が切り替わるか
    data = page.evaluate("""()=>{
        const G=HV.stage,W=HV.world,L=HV.laws;
        HV.S.f.g_hino=1;
        W.build('gorge');
        const b=W.get('bridge'),cv=document.querySelector('#view');
        const sample=()=>{
            G.draw(.016);
            const p=G.screen(1199,385);
            const color=cv.getContext('2d').getImageData(Math.round(p.x),Math.round(p.y),1,1).data;
            const hit=[[720,510],[1100,510],[750,470],[1199,385]].map(([x,y])=>G.pick(x,y,6)?.id||null);
            const ends=[6,14].flatMap(pad=>[[638,498],[1200,504]].map(([x,y])=>G.pick(x,y,pad)?.id||null));
            return {color:[...color],hit,ends};
        };
        const before=sample();
        const hide=L.apply(b,{w:'nil',neg:false},{});
        const after=sample();
        const shot=cv.toDataURL('image/jpeg',.94).split(',')[1];
        const reveal=L.apply(b,{w:'nil',neg:true},{});
        const restored=sample();
        return {before,after,restored,hide,reveal,shot};
    }""")
    save('hidden-bridge', data.pop('shot'))
    print('bridge', data)
    assert (data['hide'], data['reveal']) == ('vanish', 'reveal')
    assert data['after']['hit'] == ['bridge', 'bridge', 'river', None]
    assert data['after']['ends'] == ['bridge']*4
    assert data['before']['hit'][2:] == ['bridge', 'bridge']
    assert data['before']['color'] != data['after']['color']
    assert data['before'] == data['restored']


def stage(browser, names):
    # 通常操作の通し試験とは別に仮の場面を直接指定し、人物と地形の関係を観察する
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((ROOT / 'index.html').as_uri())
    for place in names:
        if place == 'gorgeB':
            continue
        data = page.evaluate("""place=>{
            HV.stage.stop=true;
            HV.S={...HV.newState(),place,phase:place};
            HV.world.build(place);
            HV.stage.t=1.4;
            HV.stage.draw(.08);
            const cv=document.querySelector('#view');
            return {size:[cv.width,cv.height],image:cv.toDataURL('image/jpeg',.93).split(',')[1]};
        }""", place)
        print('stage', place, data['size'])
        save('stage-' + place, data['image'])
    if 'gorge' in names:
        bridge_targets(page)
        hidden_bridge(page)
    page.close()
    assert not errors, errors[:3]


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('places', nargs='*', default=SCENES)
    parser.add_argument('--states', action='store_true', help='谷川と橋の状態別シートを生成')
    parser.add_argument('--stage', action='store_true', help='本編の実装で場面を直接指定して確認')
    args = parser.parse_args()
    assert all(n in SCENES for n in args.places)
    OUT.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge')
        page = browser.new_page(viewport=dict(width=1600, height=900))
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_content('<canvas width="1600" height="900"></canvas>')
        page.add_script_tag(path=str(ROOT / 'js/core.js'))
        page.evaluate("""()=>{
            const valley={river:{s:{wet:1,move:1}},bridge:{s:{},size:2,size0:2}};
            HV.opts={}; HV.world={get:id=>valley[id]};
        }""")
        for f in ['js/pen.js', 'lab/object-art-phase3-0-h/kit/objects.js',
                  'lab/visual-polish-phase4-2/kit/vivid.js', 'js/scenes/lands.js']:
            page.add_script_tag(path=str(ROOT / f))
        assert not errors, errors
        for place in args.places:
            checked(page, place)
        if args.states:
            states(page)
        if args.stage:
            stage(browser, args.places)
        browser.close()
