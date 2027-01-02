"""第一章の記録・冬の記録・共有印。独立した Edge の保存領域のみ使う。

引数に検査の名前（matrix court ending 1366x768 1024x768 768x1024 844x390）を渡すと、その分だけを行う。
"""
from pathlib import Path
import json
import sys
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = (ROOT / 'index.html').as_uri()
OLD = (ROOT / 'tools/fixtures/saves/v021/main_free.json').read_text(encoding='utf8')
OUT = Path(tempfile.gettempdir())


def prepare(browser, dim=(1366,768)):
    p = browser.new_page(viewport=dict(zip(('width','height'),dim)),has_touch=True)
    p.set_default_timeout(45000)
    p.on('pageerror', lambda e: ERRORS.append((str(e),e.stack)))
    p.add_init_script("document.addEventListener('DOMContentLoaded',()=>{HV.speed=50; HV.opts.fast=1; HV.opts.bgm=HV.opts.se=0})")
    p.goto(URL)
    assert p.evaluate("HV.flow.ready()"), '第二章の登録'
    return p


def matrix(p):
    print(p.evaluate("""async () => {
      const H = HV, S = H.store, F = H.flow, C = Ch2, B = H.winter, R = H.records;
      const check = (n,x) => { if (!x) throw Error('点検 '+n); };
      const autumn = extra => ({...H.newState(),phase:'free',step:'zz',place:'court',words:[...C.MUST], ...extra});
      const prefix='opw.beyond9.finn.', a=prefix+'a.', carry=s=>H.chapters.get(2).carry(s);
      const set = s => {
        localStorage.clear();
        localStorage[prefix+'ch1']=JSON.stringify(s); localStorage[prefix+'last']='1';
        H.chapters.select(s); H.S=s; S.open(S.read(1));
      };
      const winter = first => {
        set(first);
        const r=S.restart(S.look(),2,carry(first));
        check('移行',r && r.raw===localStorage[prefix+'ch2'] && r.raw===localStorage[prefix+'ch2.bak'] && S.read(1).raw===JSON.stringify(first));
        H.chapters.select(r.state); H.S=r.state; S.open(r);
        return B.world();
      };
      let w = winter(autumn({f:{sel:1}}));
      const memo=()=>C.memo[5](w);
      check(1,memo().includes('一度も、やっていない') && H.S.words.length===10 && !H.S.tags.length);
      H.S.step='m1'; H.S.place='town';
      check('1 ミケ',C.entsOf(w,'town').some(q=>q.id==='mike'));
      check('1 装備',H.story.talks.TALK.inga().some(t=>t.includes('@give muffler')));
      H.S.place='court';
      check('1 装備',H.story.talks.TALK.lion().some(t=>t.includes('@give tategami')));
      w = winter(autumn({side:{duel:1}}));
      check(2,memo().includes('決着が、まだだ。'));
      const fixed=H.winterFight.setup('axel2',H.S).foes;
      w = winter(autumn({f:{duelN:5},side:{duel:2}}));
      check(3,memo().includes('五本') && JSON.stringify(fixed)===JSON.stringify(H.winterFight.setup('axel2',H.S).foes));
      const four=Object.fromEntries(C.SHADES.slice(0,4).map(k=>[k,1]));
      w = winter(autumn({shade:four}));
      check(4,C.entsOf(w,'tw1').filter(q=>C.SHADES.includes(q.id)).length===2 && !C.shadeDone(w));
      for (const k of C.SHADES.slice(4)) H.S.f['shade_'+k]=1;
      check(4,C.shadeDone(w) && C.owes(H.S,'seven'));
      for (const [k,q,part] of [['won',{w:1},'前足'],['calm',{c:1},'ごろごろ'],['',null,'三歩']]) {
        w = winter(autumn({beasts:q?{kage:q}:{}}));
        check(5,H.S.f.ch1.kage===k && C.when(w,'ch1:kagemet')===!!q && C.when(w,'ch1:kagecalm')===(k==='calm'));
      }
      w = winter(autumn({exp:1401}));
      check(6,H.gear.lvOf(1401,1)===10 && H.gear.lvOf(1401)===11 && !('slots' in H.S));
      for (const n of [1,14]) {
        const hist=Array.from({length:n},(_,i)=>({fx:i%2?['ruf']:['ig']}));
        w = winter(autumn({hist}));
        const cfg=H.winterFight.setup('three',H.S), battle=H.battle.create({...cfg,hero:H.gear.hero(H.S)});
        check(7,battle.opt.hist.length===n && H.battle.foes(battle).length===3);
        for (let i=1;i<=15;i++) { battle.turn=i; H.battle.plan(battle); }
      }
      set(H.newState());
      H.title(); H.menu.chapters(S.look());
      check(8,!S.cleared(S.read(1).state) && document.querySelector('[data-start="1"]') && !document.querySelector('[data-start="2"]'));
      document.querySelector('#over .x').click();
      w = winter(autumn({words:C.MUST, hist:[{fx:['ruf']}]}));
      const before=S.read(2).raw, past=S.read(1), p=past.state;
      H.chapters.select(p); H.S=p; S.open(past);
      p.words=H.WORD_ORDER.filter(k=>k!=='mira'); p.f.duelN=5; p.hist.push({fx:['ig']});
      p.shade.brooch=1; p.white.pond='ak'; p.beasts.kage={c:1}; p.rec[H.laws.REC[0][0]]=1;
      H.give('seven'); H.give('seven');
      check(10,H.save()==='ok' && S.read(2).raw===before);
      const col=S.collection(), now=S.read(2);
      check('10 共有',col.shade.brooch===1 && col.white.pond.word==='ak' && col.calmed.kage===1 &&
        col.words.tera===1 && Object.keys(col.rec).length===1 && now.state.words.length===10 && now.state.hist.length===1);
      H.chapters.select(now.state); H.S=now.state; S.open(now); H.give('seven'); H.give('seven');
      check(11,H.save()==='ok' && [S.read(1),S.read(2)].every(r=>r.state.bag.filter(k=>k==='seven').length===1));
      const r=S.read(1), get=Storage.prototype.getItem;
      H.chapters.select(r.state); H.S=r.state; S.open(r); H.S.coin++;
      Storage.prototype.getItem=()=>{ throw Error('読取拒否'); };
      try {
        const copy=JSON.parse(R.file(true)).rows;
        check('10 手元の控え',JSON.parse(copy.ch1).coin===H.S.coin && JSON.parse(copy.ch2).ch===2);
      } finally { Storage.prototype.getItem=get; }
      localStorage[prefix+'col']='{'; S.title();
      check('10 復旧',JSON.parse(localStorage[prefix+'col']).words.tera===1);
      w = winter(autumn({f:{kindw:'non'}}));
      check(12,C.kindWord(w)==='' && H.S.f.ch1.kindw==='');
      for (const n of [10,20,30]) {
        const rec=Object.fromEntries(H.laws.REC.slice(0,n).map(q=>[q[0],1]));
        set(autumn({rec,f:{sel:1}}));
        await H.sides.gifts(); check('13 受取',H.save()==='ok' && H.S.f['g'+n]);
        const funds=s=>[s.coin,s.items.pan,s.items.drop,s.bag.join('/')].join(' ');
        const once=funds(H.S);
        w=winter(S.read(1).state);
        await H.chapters.get(1).sides.gifts(true);
        check(13,funds(H.S)===once && H.S.f['g'+n] && S.read(1).state.f['g'+n]);
        check(14,H.S.f.sel===1 && H.access.select());
      }
      const fresh=autumn({f:{sel:1}});
      // 直前の記録が残る時も、新しい冬の時も、どこで書けなくなっても元のまま。
      for (const key of ['ch1.bak','ch2','ch2.bak','col','last']) {
        set(fresh);
        const original=JSON.stringify(localStorage), put=Storage.prototype.setItem;
        Storage.prototype.setItem=function(k,v){ if(k===prefix+key) throw Error('容量不足'); return put.call(this,k,v); };
        try { check('書けない '+key,!S.restart(S.look(),2,carry(fresh))); }
        finally { Storage.prototype.setItem=put; }
        check('書けない '+key,JSON.stringify(localStorage)===original);
      }
      // 旧冬はファイル・両面とも、保存済みの第一章だけを再利用する。旧版の鍵は読むだけ。
      const raw=JSON.stringify(fresh), opt='{"se":0}', initial=H.newState();
      for(const done of [false,true])for(const source of ['ch1','bak','']){
        const old=C.carry(fresh);
        delete old.f.winter;
        Object.assign(old,{slots:['fin'],mods:{mebae:1},charms:{futatsu:1},step:done?'xx':'w4'});
        const text=JSON.stringify(old), src=source==='bak'?JSON.stringify(initial):raw;
        localStorage.clear();
        Object.assign(localStorage,{[prefix+'set']:'a',[a+'now']:text,[a+'ch2']:text,[a+'bak']:text,
          [a+'col']:JSON.stringify({words:{ig:1,mira:2},charms:{futatsu:2}}),
          [prefix+'opt']:opt,[prefix+'b.now']:raw,[H.SAVE_KEY]:raw});
        if(source)localStorage[a+source]=src;
        const was={...localStorage}, r=S.title();
        check('Q6 読込',source?r.now.raw===src&&r.now.n===1:r.kind==='retired'&&!r.now);
        const after=JSON.stringify(localStorage);
        S.title();
        check('Q6 反復',JSON.stringify(localStorage)===after && Object.keys(was).every(k=>localStorage[k]===was[k]) &&
          !localStorage[prefix+'ch2'] && !!localStorage[prefix+'ch1']===!!source);
        if(source){
          const col=JSON.parse(localStorage[prefix+'col']);
          check('Q6 印',col.words.ig===1 && !col.words.mira && !col.charms);
        }
        const bundle=R.parse(JSON.stringify({game:'opw.beyond9.finn',version:1,date:'2026-12-30',
          rows:{now:text,ch1:source==='ch1'?src:undefined}}));
        check('Q6 秋の原本だけ',source==='ch1'?bundle?.autumnOnly&&bundle.rows.ch1===raw&&!bundle.rows.ch2:!bundle);
        if(source==='ch1'){
          const n=S.restart(S.look(),2,carry(r.now.state));
          check('Q6 新しい冬の再読込',n.state.step==='w1'&&S.title().now.raw===n.raw&&S.read(1).raw===src);
        }
      }
      w=winter(fresh);
      const s=H.S;
      s.tags=['pupilB','lotta']; s.tagLines.pupilB={ig:1};
      s.f.lanternScene=1;
      s.ink.ruf=1; s.f.own_lostreel=1; s.f.back_lostreel=1;
      s.ents.lounge={snowdoor:{s:{ice:0},x:780,y:530},marketLamp:{s:{fire:1,up:1}}}; s.words.push('mira');
      check('C2',H.save()==='ok' && S.read(2).kind==='ok');
      const file=R.file(false), rows=JSON.parse(file).rows, all=JSON.stringify(localStorage);
      // 旧版だけが書き込んだ値の上限を、書き出しデータの取込側で検査する。
      const old=JSON.parse(file), legacy=JSON.parse(old.rows.ch2);
      const lamp=legacy.ents.lounge.marketLamp.s;
      check('C2 ランタンを点けたまま浮かせて保存',lamp.fire===1 && lamp.up===1);
      delete legacy.f.lanternScene;
      delete legacy.ents.lounge.marketLamp;
      legacy.f.signal=7;
      old.rows.ch2=JSON.stringify(legacy);
      check('C2 旧版の上限',!!R.parse(JSON.stringify(old)));
      legacy.f.signal=8;
      old.rows.ch2=JSON.stringify(legacy);
      check('C2 旧版の範囲外',!R.parse(JSON.stringify(old)));
      for (const [key,v] of [['other',1],['f',{...s.f,lanternScene:2}],['f',{...s.f,stars:[]}],['tags',['ghost']],['slots',['unknown']],['mods',{unknown:1}],
        ['tagLines',{ghost:{ig:1}}],['ink',{unknown:1}],['charms',{unknown:1}],['ents',{lounge:{snowdoor:{evil:1}}}]]) {
        const changed=JSON.parse(file);
        changed.rows.ch2=JSON.stringify({...s,[key]:v});
        check('C2 '+key,!R.parse(JSON.stringify(changed)));
      }
      for (const v of [{other:{}},{tags:{ghost:2}},{words:{ig:3}},{words:{unknown:1}},{tags:{lotta:'<b>'}}]) {
        const changed=JSON.parse(file); changed.rows.col=JSON.stringify(v);
        check('C2 col',!R.parse(JSON.stringify(changed)));
      }
      check('C2 保護',all===JSON.stringify(localStorage));
      return '第一章の分岐1〜8・10〜14、二章の参照、履歴、共有、旧冬6組と秋の原本、書込失敗5箇所、不正な控えを確認';
    }"""),flush=True)
    return p.evaluate("HV.records.file(false)")


def court(p):
    # 秋の後日談で見つけた四種の印。冬にはまだ持っていない状態から同じ中庭を往復する。
    p.evaluate("""() => {
      const H=HV, S=H.store, C=Ch2;
      const a={...H.newState(),phase:'free',step:'zz',place:'court',words:[...C.MUST],
        f:{sel:1,tower7:1,ruinlit:1,vitaOpen:1,in_zz:1},autumnVisit:1};
      const s=C.carry(a);
      Object.assign(s,{step:'m1',phase:'errand',place:'court'});s.f.in_w2=1;s.f.in_w1=1;
      a.white.fountain='ak'; a.shade.brooch=1; a.beasts.kage={w:0,c:1}; a.rec[H.laws.REC[0][0]]=1; a.words.push('tera');
      const prefix='opw.beyond9.finn.';
      localStorage[prefix+'ch1']=JSON.stringify(a);
      localStorage[prefix+'ch2']=JSON.stringify(s);
      localStorage[prefix+'col']='{';
      localStorage[prefix+'last']='2';
    }""")
    p.reload()
    p.evaluate("HV.auto=1")
    resume(p)
    for i,ch in enumerate((2,1,2)):
        assert p.evaluate("HV.S.ch") == ch
        assert p.evaluate("HV.world.place")== 'court'
        expected = [True,False,True,True] if ch==1 else [False,True,False,False]
        state=p.evaluate("[!!HV.world.get('fountain'),!!HV.world.get('icefountain'),HV.F('ruinlit'),HV.access.readable('vita')]")
        assert state==expected,(state,expected,p.evaluate("[HV.S.step,HV.world.ents.map(e=>e.id)]"),ERRORS)
        p.wait_for_timeout(280)
        p.screenshot(path=str(OUT/f'court-{ch}.png'))
        p.locator('[data-k=book]').tap()
        for k,n in [('rec',1),('beast',1),('mono',2),('word',0)]:
            p.locator(f'[data-tb={k}]').tap()
            assert p.locator('.bd .leaf').count()==(n if ch==2 else 0),(ch,k,p.locator('.bd').inner_text())
            if k=='word':
                assert p.evaluate("HV.S.words.includes('tera')")== (ch==1)
            elif k=='mono':
                assert ('この冬では、まだ' in p.locator('.bd').inner_text())==(ch==2)
        p.locator('#over .x').tap()
        p.evaluate("""() => {
          const a=HV.mapArt,old=a.campus;
          a.campus=(c,s)=>{window.autumnMap=s; return old(c,s)};
        }""")
        p.locator('[data-k=map]').tap()
        p.wait_for_timeout(300)
        p.screenshot(path=str(OUT/f'map-{ch}.png'))
        if ch==1:
            assert p.evaluate("autumnMap.wet && !autumnMap.fire && HV.places.court.tower7()")
        else:
            assert p.evaluate("HV.winterMagic.mapState().current==='court'")
        p.locator('#over .x').tap()
        if i==2: break
        if ch==2:
            p.reload()
            p.locator('[data-g=chapters]').tap()
            p.locator('[data-resume="1"]').tap()
        else:
            p.locator('#where.past').tap()
            p.locator('[data-flow=back]').tap()
        p.wait_for_function('ch=>!HV.busy() && HV.S.ch!==ch && HV.world.place==="court"',arg=ch)
    print('C3 冬→秋→冬の中庭・地図、読解、共有四種の葉と章別手帳',flush=True)


def resume(p):
    p.locator('[data-g=cont]').tap()
    p.wait_for_function("!HV.busy() && HV.world.place && !document.querySelector('.ttl')")


def restore(p, file):
    p.locator('[data-g=data]').tap()
    with p.expect_file_chooser() as fc:
        p.locator('[data-record=import]').tap()
    fc.value.set_files(dict(name='finn.json',mimeType='application/json',buffer=file.encode()))
    p.locator('.opts [data-y]').tap()
    p.wait_for_selector('[data-g=cont]')
    for n in (1,2):
        assert p.evaluate('n=>HV.store.read(n).raw',n) == json.loads(file)['rows'][f'ch{n}']
    assert p.evaluate('HV.store.collection()') == json.loads(json.loads(file)['rows']['col'])
    p.evaluate("""() => {
      const k='opw.beyond9.finn.ch2', s=JSON.parse(localStorage[k]);
      s.f.in_w2=1; s.step='w2'; s.place='court'; localStorage[k]=JSON.stringify(s);
      HV.title();
    }""")
    p.wait_for_timeout(800)
    p.screenshot(path=str(OUT/'winter-cover.png'))
    print('C2 新規ブラウザでひかえから復元、現在・過去・合本一致',flush=True)


def boot(p):
    def raw(): return p.evaluate('JSON.stringify(localStorage)')
    # 冬を最後に遊んだ時も、秋を歩いたあとも、冬の台本が届かなければ記録に触れない。
    for last in '21':
        p.evaluate("n=>localStorage.setItem('opw.beyond9.finn.last',n)",last)
        p.reload()
        p.locator('[data-g=cont]').wait_for()
        before=raw()
        for name in ['ch2','ch2-side','ch2-art','ch2-acting','ch2-stage',
                     'west-land','west-deer','west-sled','west-road']:
            mask='**/js/'+name+'.js*'
            p.route(mask, lambda r: r.abort())
            p.reload()
            assert '読みこめません' in p.locator('.ttl .m').inner_text(),name
            assert raw()==before and not p.locator('[data-g=cont],[data-g=new],[data-g=chapters],[data-g=data]').count(),name
            p.unroute(mask)
        p.locator('[data-g=reload]').tap()
        p.locator('[data-g=cont]').wait_for()
    p.evaluate("localStorage.setItem('opw.beyond9.finn.ch2',JSON.stringify({v:2,ch:2}))")
    before=raw(); p.reload()
    assert 'あたらしい版' in p.locator('.ttl .m').inner_text() and raw()==before
    print('C1 秋・冬どちらの後でも、台本と原画の切断・再読込・将来版で記録を保護',flush=True)


def ending(p):
    # 最後の会話の途中で読み込んだ時は、会話を読み終えて初めて二択が出る。
    p.evaluate("""old=>{
      const s=JSON.parse(old);
      s.step='z1'; s.place='court'; delete s.f.be_z1; delete s.f.in_z1; delete s.f.in_zz;
      localStorage.setItem(HV.SAVE_KEY,JSON.stringify(s));
    }""",OLD)
    p.reload()
    p.locator('[data-g=cont]').tap()
    p.locator('#talk').wait_for(state='visible')
    assert not p.locator('[data-flow=review]').count()
    p.locator('#talk [data-t=ff]').tap()
    p.locator('[data-flow=review]').wait_for()
    assert p.evaluate("HV.S.step==='zz' && HV.S.ch===1 && HV.world.place==='court'")
    p.locator('[data-flow=review]').tap()
    p.locator('[data-flow=stay]').tap()
    assert p.evaluate("HV.store.read(1).state.autumnChoice===1 && HV.store.read(2).kind==='empty'")
    print('z1 の会話後 zz で選択、ふりかえりから秋に戻る',flush=True)


def walk(p, dim):
    p.evaluate("s=>localStorage.setItem(HV.SAVE_KEY,s)",OLD)
    p.reload()
    resume(p)
    p.locator('[data-flow=review]').wait_for()
    p.touchscreen.tap(8,8)
    p.locator('[data-flow=stay]').tap()
    assert p.evaluate("HV.store.read().state.autumnChoice") == 1
    p.reload()
    resume(p)
    p.wait_for_timeout(260)
    assert not p.locator('[data-flow=review]').count()
    p.locator('#where').tap()
    p.locator('[data-flow=review]').tap()
    p.wait_for_timeout(300)
    rect=p.locator('.season').evaluate('n=>[n.scrollHeight,n.clientHeight,n.scrollWidth,n.clientWidth]')
    assert rect[0]<=rect[1]+1 and rect[2]<=rect[3]+1,rect
    p.screenshot(path=str(OUT/f'recap-{dim[0]}.png'))
    # 戦闘中の十個目相当を立て、場で唱えず次の章へ。受け取る前に一度再開する。
    before=p.evaluate("""() => {
      const s=HV.S, R=HV.laws.REC;
      delete s.f.g10;
      s.rec=Object.fromEntries(R.slice(0,9).map(q=>[q[0],1]));
      HV.bt=HV.battle.create({hero:HV.gear.hero(s),foes:['kaeru']}); HV.world.fighting=1;
      HV.play.record([{ev:R[9][0]}]);
      HV.world.fighting=0; HV.bt=null; HV.ui.refresh();
      HV.save();
      return s.items.drop;
    }""")
    p.reload(); resume(p)
    p.locator('#where').tap(); p.locator('[data-flow=review]').tap()
    p.evaluate('HV.auto=1;HV.autoPick=0')
    p.locator('[data-flow=advance]').tap()
    p.wait_for_function("HV.S.ch===2 && HV.S.f.in_w1 && !HV.busy() && HV.world.place==='lounge'")
    for n in (1,2):
        assert p.evaluate("n=>{const s=HV.store.read(n).state;return [s.f.g10,s.items.drop]}",n)==[1,before+2]
    assert p.evaluate("HV.store.read(1).state.place")==json.loads(OLD)['place']
    assert p.evaluate("localStorage.getItem(HV.SAVE_KEY)")==OLD
    p.reload()
    p.wait_for_timeout(220)
    p.screenshot(path=str(OUT/f'cover-{dim[0]}.png'))
    assert '第二章' in p.locator('.ttl .chapter').inner_text(), (p.locator('.ttl').inner_text(),ERRORS)
    now=p.evaluate('HV.store.read(2).raw')
    p.locator('[data-g=chapters]').tap()
    p.locator('[data-col]').tap()
    p.locator('[data-flow=chapters]').tap()
    p.locator('[data-resume="1"]').tap()
    p.locator('[data-flow=walk]').tap()
    p.locator('#where.past').tap()
    assert not p.locator('[data-flow=review]').count() and p.evaluate('HV.store.read(2).raw')==now
    assert p.evaluate('HV.S.items.drop')==before+2
    p.locator('[data-flow=back]').tap()
    p.wait_for_function("HV.S.ch===2 && !HV.busy() && HV.world.place==='lounge'")
    assert p.evaluate('HV.S.items.drop')==before+2
    p.reload(); resume(p)
    assert p.evaluate("HV.S.ch") == 2
    p.evaluate("HV.auto=1;HV.onStage(HV.world.get('fin'));HV.ui.closeCard()")
    count=p.evaluate('HV.S.casts')
    p.locator('#panel .tile[data-w=sana]').tap()
    p.locator('#panel .cast').tap()
    p.wait_for_function('n=>HV.S.casts===n+1 && !HV.busy()',arg=count)
    assert p.evaluate('HV.S.items.drop')==before+2
    print(dim,'旧版9・秋でとどまる→しるべ→冬→秋→冬→再開、C5 受取',before,'→',before+2,'ふりかえり',rect,flush=True)


if __name__ == '__main__':
    ERRORS=[]
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as b:
        print('Edge',b.version,flush=True)
        for name in sys.argv[1:] or ['matrix','court','ending','1366x768','1024x768','768x1024','844x390']:
            if name=='matrix':
                p=prepare(b)
                file=matrix(p)
                p.close()
                p=prepare(b)
                restore(p,file)
                boot(p)
            elif name=='court':
                p=prepare(b,(1024,768))
                court(p)
            elif name=='ending':
                p=prepare(b)
                ending(p)
            else:
                dim=tuple(map(int,name.split('x')))
                p=prepare(b,dim)
                walk(p,dim)
            p.close()
        assert not ERRORS,ERRORS
