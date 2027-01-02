"""冬の再訪・修復記録・既存の冬を専用 Edge で確認。出力先は TMPDIR。"""
import argparse
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'lab/visual-phase5-3-a2/tools'))
from room import local

OUT = Path(os.environ['TMPDIR'])
parser = argparse.ArgumentParser()
parser.add_argument('--url', default='/', help='本編ルート。ローカル配信からの相対パスも可')
parser.add_argument('--size', default='1366x768')
parser.add_argument('--before', action='store_true', help='v0.6.0 の再現と保存のみ')
parser.add_argument('--resume', type=Path, help='winter56.py または本検査が出した専用 localStorage')
parser.add_argument('--short', type=Path, help='第一章必須ルートの short_end.json')
parser.add_argument('--full', type=Path, default=ROOT/'tools/fixtures/saves/v021/main_free.json')
parser.add_argument('--shots', action='store_true')
parser.add_argument('--only', nargs='+', help='full required partial empty から一部だけ。別々の出力先で並べて実行できる')
args = parser.parse_args()
width, height = map(int, args.size.split('x'))
rooms = {'library': ['dict', 'libra'], 'greenhouse': ['bigkabu'], 'hill': ['windmill', 'scarecrow'],
         'gorge': ['gpillar'], 'ruin1': ['oldlamp'], 'court': ['lion'], 'forest': ['owl', 'mr1', 'mr2'],
         'lounge': ['fireplace', 'musicbox'], 'hall': ['odile']}
six = {'dict', 'bigkabu', 'windmill', 'scarecrow', 'gpillar', 'oldlamp'}
errors = []


def read(path):
    return json.loads(path.read_text(encoding='utf8'))


def save(name, data):
    (OUT/name).write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf8')


def click(selector):
    node = p.locator(selector).first
    if width <= 1180:
        node.tap()
    else:
        node.click()


def ready():
    p.wait_for_function('!HV.busy() && !HV.world.fighting && !!HV.world.place')
    assert not p.locator('#fade.on').count()


def resume():
    p.reload()
    click('[data-g=cont]')
    ready()


def start():
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width <= 1180)
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on('requestfailed', lambda r: errors.append(r.url))
    page.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{
      HV.auto=true; HV.speed=60; HV.opts.fast=1; HV.autoPick=0; HV.opts.bgm=HV.opts.se=0;
    })""")
    page.goto(url)
    assert page.locator('meta[name=version]').get_attribute('content') == ('0.6.0' if args.before else '0.8.10')
    return page


def visit(room):
    if p.evaluate('HV.world.place') != room:
        click('[data-k=map]')
        click('[data-p="'+room+'"]')
        ready()
    assert p.evaluate('HV.world.place') == room, room


def snapshot():
    return p.evaluate("""() => {
      const H=HV, col=H.flow.collection(), past=(H.store.past||H.store.read)(1);
      return [past.raw,H.S.f.ch1,H.S.white,col.white,col.side,H.S.exp,H.S.coin,H.S.bag,
              H.S.f.white_pupilB||0,H.S.f.answered||0,H.S.f.stars,H.S.tags];
    }""")


# 第一章の実際の復元処理を基準にする。画面の発見用の文字と性質・条件選択は別々に調べる。
inspect = """([ids, before, fire]) => {
  const H=HV,L=H.laws,W=H.world,G=H.stage,room=W.place,C=Ch2;
  const check=(ok,msg)=>{if(!ok) throw Error(room+' '+msg)};
  const result={};
  for (const id of ids) {
    const e=W.get(id);
    check(e,id);
    const info=H.winter.examine(e,H.play.info(e));
    const words=L.wordsOf(e), letters=C.letters(H,e,false);
    const row=result[id]={lost:e.lost,words,letters,text:info.text,note:info.note,
      size:e.size,base:e.size0,scale:G.scaleOf(e),x:e.x,y:e.y};
    if(H.objects.owns(e))row.state=H.objects.info(e).o.state;
    if(before) continue;
    check(!e.lost.length && !e.d.lostText && !/まっしろ|ぬけている/.test(info.text+info.note),id+' 白');
    const original=H.chapters.get(1).places[room].ents().find(d=>d?.id===id);
    const word=original?.lost?.[0];
    if(word){
      const a=L.make(original);
      check(L.apply(a,{w:word})==='regain',id+' 秋の基準');
      check(e.size===a.size && e.size0===a.size0 && G.scaleOf(e)===G.scaleOf(a),id+' 縮尺');
      check(Object.keys(a.s).every(k=>e.s[k]===a.s[k]),id+' 性質');
      check(info.text===a.d.t,id+' 説明 '+info.text);
      if(word!=='non'){
        check(L.targets([e],{sel:[word]})[0]===e,id+' 条件');
        if(word!=='vita')check(letters.includes(word),id+' ミラ');
      }
      const copy=C.bare(H,e);
      check(L.apply(copy,{w:word==='non'?'ruf':word,neg:word==='non'})!=='regain',id+' 再発');
      if(['gran','tera','lumi'].includes(word)){
        const changed=C.bare(H,e);
        L.apply(changed,{w:word,neg:true});
        const card=H.winter.examine(changed,H.play.info(changed));
        check(!L.has(changed,word) && !C.letters(H,changed).includes(word) &&
              !card.words.some(q=>q.w===word),id+' 打消し後の札');
      }
    }
    switch(id){
      case 'libra':check(!H.play.isFoe(e)&&e.s.pal&&info.text.includes('見習い'),id);break;
      case 'lion':check(e.s.stone&&!e.s.sleep&&info.text.includes('目をあけ'),id);break;
      case 'owl':check(e.s.sleep && e.mood==='calm',id);break;
      case 'mr1':case 'mr2':check(!e.s.light,id);break;
      case 'odile':check(!info.text.includes('数えている'),id);break;
      case 'fireplace':check(e.s.fire===fire,id);break;
      case 'windmill':check(e.d.noVane && row.state.includes('run'),id);
      case 'musicbox':{
        check(e.s.move,id);
        const wheel=C.bare(H,e), other=C.bare(H,W.get(id==='windmill'?'hcat':'lcup'));
        const w={place:room,ents:[wheel,other,W.get('fin')]};
        L.apply(wheel,{w:'vel',neg:true});
        const c=C.cast(H,w,{who:{ids:[id,other.id]},fx:['vel'],to:{id:'fin'}});
        check(c.R.some(r=>r.ev==='spin')&&wheel.x===e.x&&wheel.y===e.y&&wheel.s.move,id+' 回転位置');
        check(c.R.some(r=>r.ev==='fly'),id+' 同時に飛ぶ物');
        break;
      }
    }
  }
  return result;
}"""


def picture(room, ids):
    # 時刻とカメラをそろえ、実際に押せる座標を探して札を開く。
    coords = p.evaluate("""ids=>{
      const H=HV,G=H.stage,W=H.world;
      H.$('#toast').replaceChildren(); H.ui.closeCard(); H.ui.clearSpell(); H.ui.refresh();
      const base=G.draw,t=G.t; G.snap(); G.t=5.2; base(0); G.draw=()=>{};
      window.unfreeze=()=>{G.t=t;G.draw=base};
      return ids.map(id=>{
        const e=W.get(id), b=G.box(e);
        for(const i of [0,-2,2,-4,4,-1,1,-3,3])for(const j of [5,3,7,1,9,2,4,6,8]){
          const x=b.x+i*b.w/10,y=b.y-j*b.h/10,pt=G.screen(x,y);
          if(pt.y>66&&pt.y<G.view.h-G.ph&&G.pick(x,y,0)===e)return pt;
        }
      });
    }""", ids)
    def shot(label):
        p.screenshot(path=OUT/(label+'.jpg'), type='jpeg', quality=92)
    try:
        shot(room)
        if room == 'hill':
            click('[data-k=map]')
            shot('map')
            click('#over.on .x')
        for key, pt in zip(ids, coords):
            assert pt, (room, key)
            if width <= 1180:
                p.touchscreen.tap(pt['x'], pt['y'])
            else:
                p.mouse.click(pt['x'], pt['y'])
            p.wait_for_function('id=>HV.ui.cardOf?.id===id', arg=key, timeout=3000)
            shot('card-'+key)
            p.evaluate('HV.ui.closeCard(); HV.ui.clearSpell();HV.ui.refresh()')
    finally:
        p.evaluate('unfreeze()')

def check_world(label):
    history = snapshot()
    assert p.evaluate('HV.S.ch===2')
    # 一斉消火で冬の暖炉を消した記録もある。白ぬけとは別。
    fire = p.evaluate('HV.S.ents.lounge?.fireplace?.s?.fire ?? 1')
    log = {}
    for room, ids in rooms.items():
        visit(room)
        log[room] = p.evaluate(inspect, [ids, args.before, fire])
        if args.shots and label in ('resume','full'):
            picture(room, ids)
        assert p.evaluate('HV.save()') == 'ok'
    save(label+'.json', log)
    lost = {k for rows in log.values() for k, v in rows.items() if v['lost']}
    assert lost == (six if args.before else set()), lost
    visit('hill')
    resume()
    assert p.evaluate('HV.world.place') == 'hill'
    assert history == snapshot()
    if args.before:
        # 旧版で実際に訪れた状態と、旧版で直したものが混在する状態の両方。
        save('untouched.json', p.evaluate('Object.assign({},localStorage)'))
        p.evaluate("""()=>{
          const H=HV,w=H.winter.world();
          for(const [id,word] of [['windmill','vel'],['scarecrow','vita']]){
            const c=Ch2.cast(H,w,{who:{id},fx:[word]});
            if(c.R[0].ev!=='regain')throw Error(id);
          }
          H.save();
        }""")
        save('mixed.json', p.evaluate('Object.assign({},localStorage)'))
    else:
        for room, ids in rooms.items():
            visit(room)
            assert log[room] == p.evaluate(inspect, [ids, False, fire]), room
        # 冬のプレイヤーが止めた羽は再開しても止まる。場所のリセットで回る。
        visit('hill')
        p.evaluate("""()=>{
          const H=HV;
          Ch2.cast(H,H.winter.world(),{who:{id:'windmill'},fx:['non','vel']});
          H.save();
        }""")
        resume()
        assert p.evaluate('!HV.world.get("windmill").s.move && !HV.world.get("windmill").lost.length')
        p.evaluate('HV.book.resetPlace()')
        ready()
        assert p.evaluate('HV.world.get("windmill").s.move')
        assert snapshot() == history
    print(label, '秋の白', len(history[1]['white']), '再発', sorted(lost),
          '再開', p.evaluate('HV.S.step'), '原本・実績・報酬を保持', flush=True)


def revisit_autumn():
    # 冬から「章をえらぶ」で秋へ戻り、未回収分を本人が返した時だけ図鑑に足す。
    winter = p.evaluate('HV.store.read(2).raw')
    p.reload()
    click('[data-g=chapters]')
    click('[data-resume="1"]')
    click('[data-flow=walk]')
    ready()
    p.add_script_tag(path=ROOT/'tools/bot.js')
    p.evaluate("BOT.go('library')")
    assert p.evaluate('HV.store.inPast() && HV.world.get("dict").lost.includes("non")')
    assert p.evaluate("BOT.cast('dict',['non','ruf'])")
    assert p.evaluate('HV.S.white.dict==="non" && HV.save()==="ok"')
    assert p.evaluate('HV.store.read(2).raw') == winter
    click('#where')
    click('[data-flow=back]')
    p.wait_for_function('HV.S.ch===2')
    ready()
    assert p.evaluate('''HV.S.ch===2 && !HV.S.f.ch1.white.includes("dict") &&
        HV.flow.collection().white.dict.word==="non" && HV.store.read(1).state.white.dict==="non"''')
    visit('library')
    assert not p.evaluate('HV.world.get("dict").lost.length')
    print('秋へ再訪して大辞典を回収、冬本体と引き継ぎ時の記録は不変、図鑑に追加', flush=True)


def advance(label, first):
    p.evaluate('s=>localStorage.setItem(HV.SAVE_KEY,JSON.stringify(s))', first)
    resume()
    assert p.evaluate('HV.S.step') == 'zz'
    if label == 'partial':
        # 必須の二件で終えた秋に、既存の操作で三件を追加。配置差分も実際に保存する。
        p.add_script_tag(path=ROOT/'tools/bot.js')
        for place, obj, words in [('court','fountain',['ak']), ('library','dict',['non','ruf']),
                                  ('hill','windmill',['vel'])]:
            p.evaluate('id=>BOT.go(id)', place)
            assert p.evaluate('([id,fx])=>BOT.cast(id,fx)', [obj, words])
        assert p.evaluate('HV.save()') == 'ok'
        first = p.evaluate('HV.store.read().state')
        assert set(first['white']) == {'pond','forge','fountain','dict','windmill'}
    click('#where')
    click('[data-flow=review]')
    click('[data-flow=advance]')
    p.wait_for_function('HV.S.ch===2&&!HV.busy()')
    past, ch1, white, col = snapshot()[:4]
    assert json.loads(past)['white'] == first['white']
    assert ch1['white'] == list(first['white']) and not white
    assert {k:v['word'] for k,v in col.items()} == first['white']
    # 移行直後は談話室のみ。再利用場所がすべて開く進行に移して個別検査。
    p.evaluate("""()=>{
      const H=HV;
      H.S.step='q1'; H.S.phase=Ch2.part('q1').ph; H.S.f.in_q1=1;
      H.S.f.stars=[{light:1,fly:0},{light:0,fly:1},{light:0,fly:0}];
      H.S.f.lanternScene=1; H.save();
    }""")
    check_world(label)
    if label == 'required':
        revisit_autumn()


with local() as local_url, sync_playwright() as pw:
    url = urljoin(local_url, args.url)
    browser = pw.chromium.launch(channel='msedge', args=['--disable-gpu'])
    if args.resume:
        p = start()
        p.evaluate('data=>Object.assign(localStorage,data)', read(args.resume))
        resume()
        check_world('resume')
        p.close()
    else:
        full = read(args.full)
        assert len(full['white']) == 12
        cases = {'full': full}
        if args.short:
            short = read(args.short)
            assert set(short['white']) == {'pond', 'forge'}
            cases.update(required=short, partial=short, empty={**short,'white':{},'ents':{}})
        for label, data in cases.items():
            if args.only and label not in args.only:
                continue
            p = start()
            advance(label, data)
            p.close()
    browser.close()
    assert not errors, errors[:4]
    print('OK', args.size, '例外・通信失敗・コンソールエラーなし')
