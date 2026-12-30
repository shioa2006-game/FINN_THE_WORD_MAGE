"""章別の表と作画の切替。仮定義はこの試験でだけ配信し、保存しない。"""
from functools import partial
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from cinema_bench import Quiet, Host, heap

# 同じ場所・手順ID、別の段階・解放条件。新しい美術を用意せず、既存の絵を使う。
TABLE = """HV.chapters.provide(99,{
  PH:['probe','done'],
  steps:[{id:'v1',ph:'probe',at:'court',intro:()=>{HV.S.f.count=(HV.S.f.count||0)+1},test:()=>HV.F('move')},
         {id:'zz',ph:'done',at:'court',test:()=>false}],
  access:{select:()=>true,group:()=>true,pals:()=>true,palKnown:()=>true,showPal:()=>true,
          readable:w=>w!=='vita'||HV.F('vitaOpen')},
  talks:{TALK:{lotta:()=>['-|検査用']},PALTALK:{}},fightCfg:()=>({env:['probe']}),
  sides:{acts:()=>[],act(){},after(){if(!HV.F('paid')){HV.setF('paid');HV.S.coin+=3}},
    marks(){},dress(){},talk:()=>false,list:()=>[],badge:()=>'',keep:()=>false,nameOf:k=>k,nextFor:()=>''}
});"""
ROOM = """HV.chapters.provide(99,{
  scenes:{court:{name:'検査用',out:true}},
  places:{court:{map:[455,294],landmark:[455,227,146,92],open:()=>true,points:{cst:[1060,570]},ents:()=>[
    ...HV.party3(525,555),HV.thing('stone','cst',640,610),HV.thing('fountain','fountain',780,500)]}}
});"""

START = """async()=>{
  const H=HV,C=H.chapters,W=H.world,G=H.stage;
  const ok=(q,msg)=>{if(!q)throw Error(msg)};
  H.noSave=true;H.speed=40;H.auto=1;
  await H.begin(null);G.stop=true;
  const autumn=C.get(1),old=H.S;
  ok(autumn.steps.length===35&&autumn.PH.length===18&&Object.keys(autumn.places).length===13,'第一章の登録');
  ok(!H.at('unknown')&&!H.ph('unknown'),'未登録段階');
  const phase=old.phase;old.phase='unknown';
  ok(!H.at('village')&&!H.ph('unknown'),'現在が未登録段階');
  old.phase=phase;
  const blocked=s=>{try{C.select(s)}catch{return true}};
  for(const bad of [{step:'unknown'},{phase:'missing'},{place:'bogus'},{ch:99}]){
    ok(blocked({...old,...bad})&&C.current===autumn,'未登録の進行');
  }
  const fail=async files=>{try{await C.load(99,files)}catch{return !C.get(99)&&C.current===autumn}};
  for(const files of [['table','fail'],['table','empty'],['table'],['table','same'],['wrong'],['twice'],['table','bad']]){
    ok(await fail(files.map(x=>'test/'+x+'.js')),'失敗後の元章 '+files);
    ok(H.story.cur().id==='v1'&&H.places.village.open(),'失敗後に再開できない');
    G.draw(0);
  }
  ok(await fail(['data:text/plain,foreign']),'本編外のパス');
  const a=C.load(99,['test/table.js','test/room.js']), b=C.load(99,['test/room.js']);
  ok(!C.get(99)&&H.places===autumn.places,'途中公開');
  ok((await a)===(await b)&&C.get(99)!==autumn&&C.current===autumn,'遅延・同時登録');
  const one=Object.assign(H.newState(),{ch:1,step:'zz',phase:'free',place:'court',words:['ruf'],
    f:{tower7:1,nil:1,crossed:1,sel:1,ami:1,in_v1:1,in_zz:1},side:{duel:2}});
  const two=Object.assign(H.newState(),{ch:99,step:'v1',phase:'probe',place:'court',words:['ruf'],f:{tower7:1}});
  const activate=s=>{
    W.ents=[];W.place='';G.hot=null;
    C.select(s);H.S=s;
    ok(!H.plates.stats().used&&!H.objects.bytes()&&!ObjectArt.bank.bytes&&!ObjectArt.vivid.gorge.stats().bytes,'前の作画が残留');
    W.build(s.place); H.ui.clearSpell();H.ui.refresh();G.draw(0);
  };
  H.S=one;
  for(const k in H.places){W.build(k);ok(W.scene&&W.get('fin'),'場所 '+k)}
  W.build('gorge');G.draw(0);ok(ObjectArt.vivid.gorge.stats().bytes,'川を描いていない');
  activate(two);
  await H.story.enter();await H.story.enter();
  ok(two.f.count===1&&two.f.in_v1&&Object.keys(two.side).length===0,'初回会話');
  ok(H.story.fightCfg('kaeru').env[0]==='probe'&&H.story.talks.TALK.lotta()[0]==='-|検査用','戦闘・会話の表');
  await H.story.talk(W.get('lotta'));
  ok(H.ui.history.at(-1)[1]==='検査用','通常会話');
  ok(!H.at('free')&&!H.ph('free')&&H.at('probe')&&H.access.select()&&H.access.group(),'段階と入力');
  ok(!document.querySelector('[data-k=multi]').hidden&&W.get('lotta').d.trueFriend,'複数と同行');
  const words=()=>H.play.info(W.get('lotta')).words.map(it=>it.w);
  ok(!words().includes('vita')&&words().includes('ami')&&H.play.readable('ami'),'読解前');
  H.setF('vitaOpen');ok(words().includes('vita')&&H.play.readable('vita'),'読解後');
  H.sides.after();H.sides.after();ok(two.coin===13&&one.coin===10&&!one.f.paid,'報酬の越境');
  H.setF('move');await H.story.check('check');
  ok(two.step==='zz'&&two.phase==='done'&&two.f.ok_v1&&!one.f.ok_v1,'進行と印');
  const closed=H.book.map(), sheet=document.querySelector('.map-base');
  ok(document.querySelectorAll('.pin').length===1&&document.querySelector('#map-court .place-name').textContent==='検査用','同名の地図');
  document.querySelector('#over').close();await closed;
  C.select(two);ok(H.plates.stats().entries&&sheet.width,'同じ章の再選択');
  activate(one);ok(!sheet.width&&H.story.steps===autumn.steps&&H.sides===autumn.sides,'地図・表の復帰');
  ok(H.sides.list().length===1&&H.story.fightCfg('kaeru').env[0]==='stone','秋のたのまれごと・戦闘');
  window.cycle=()=>{
    const stats=[];
    for(const s of [two,one]){
      activate(s);
      const e=W.get('cst'),b=G.body(e),other=s===two;
      ok(b.cx===(other?1060:694)&&G.pick(b.cx,b.cy)===e,'補正と押下 '+b.cx);
      ok(G.tower7===Number(!other)&&!!W.get('shadow7')===!other,'塔・影');
      const proto=CanvasRenderingContext2D.prototype,oldText=proto.fillText;
      let name=false;
      proto.fillText=function(t,...a){if(t===e.name)name=true;return oldText.call(this,t,...a)};
      try{G.hot=e;G.draw(0)}finally{proto.fillText=oldText}
      ok(name,'名前札');
      const p=H.plates.stats();
      stats.push([p.used,H.objects.bytes(),ObjectArt.bank.bytes,p.lastMs]);
      ok(stats.at(-1).slice(0,3).every(n=>n>0),'作画量 '+stats.at(-1));
    }
    return stats;
  };
}"""


def run(browser, url):
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    cdp = page.context.new_cdp_session(page)
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    scripts = dict(table=TABLE, room=ROOM, empty='', wrong='HV.chapters.provide(3,{})',
                   twice=TABLE + TABLE, same=TABLE, bad=ROOM.replace('ents:', 'missing:'))

    def serve(route):
        part = route.request.url.split('/')[-1][:-3]
        requests.append(part)
        if part == 'fail':
            route.abort()
        else:
            route.fulfill(content_type='text/javascript; charset=utf-8', body=scripts[part])

    page.route('**/test/*.js', serve)
    page.goto(url)
    assert not requests
    page.evaluate(START)
    assert requests[-2:] == ['table', 'room'] and requests.count('room') == 1, requests
    print('第一章35段・18段階・13地点、未登録・失敗・重複・遅延・再試行、仮の同名地点、進行と報酬、読解、川・地図の解放 OK')
    stats, memory = [], []
    for i in range(10):
        sample = page.evaluate('()=>cycle()')
        stats.append([row[:3] for row in sample])
        if i in (0, 4, 9):
            memory.append(heap(cdp))
            print(i+1, '往復 [背景B, 判定B, 物B, 初回作画ms] 仮章・第一章', sample)
    assert all(s == stats[0] for s in stats), stats
    print('1・5・10往復 GC後JSヒープ MiB', memory)
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    with Host(('127.0.0.1', 0), partial(Quiet, directory=root)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
                print('Edge', browser.version)
                run(browser, 'http://127.0.0.1:'+str(server.server_port)+'/')
        finally:
            server.shutdown()
