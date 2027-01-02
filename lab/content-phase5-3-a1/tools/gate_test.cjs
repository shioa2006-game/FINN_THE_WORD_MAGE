/* node tools/gate_test.cjs。関門の手前で別解と失敗を試し、そのまま次の場面へ進める。 */
'use strict';
const assert=require('node:assert/strict');
const {C,stage}=require('./walk.cjs');
const {walk}=require('./walk_test.cjs');
async function check(route){
  const ctx=await walk({full:true,hook:async(k,ctx)=>{
    const {S,H,w,cast,act,log,choose}=ctx;
    const stay=()=>assert.equal(w.step,k,'誤って通った '+k);
    switch(k){
      case 'w3':
        await cast('pupilA','ruf');stay();
        break;
      case 'w3b':
        for(const e of C.clothes(w,'pupilA'))await cast(e.id,'ruf');
        assert.equal(C.clothes(w,'pupilA').filter(e=>e.s.up).length,3);
        stay();break;
      case 'w3c': {
        const [e]=C.clothes(w,'axel');
        await cast(e.id,'ruf');await cast(e.id,'vel',{name:'lotta'});
        assert(!e.s.returned&&!C.decision(w,'morten'));stay();break;
      }
      case 'w5':
        assert(!C.lanternLit(w.g('marketLamp'))&&!w.s('marketLamp').up);
        assert(!C.decision(w,'lotta')&&!C.decision(w,'nils'));
        if(route==='先に浮上'){
          await cast('marketLamp','ruf');stay();
          assert(w.s('marketLamp').up&&!C.lanternLit(w.g('marketLamp')));
          await cast('marketLamp','ig');
        }else if(route==='複合')await cast('marketLamp','lumi ruf');
        else {
          await cast('marketLamp','ak');stay();assert(w.s('marketLamp').wet);
          await cast('marketLamp','ig');stay();
          assert(!w.s('marketLamp').wet&&!C.lanternLit(w.g('marketLamp')));
          break;
        }
        assert.equal(w.step,'w5c');break;
      case 'w5b':
        await cast('marketLamp','non lumi');
        assert(!C.lanternLit(w.g('marketLamp')));stay();
        await cast('marketLamp','ig');stay();break;
      case 'w5c':
        assert(C.lanternLit(w.g('marketLamp'))&&w.s('marketLamp').up);
        await cast('marketLamp','nil');stay();
        assert(!C.lanternLit(w.g('marketLamp')));
        assert.match(C.lanternHint(w).join(''),/ノン・ニル/);
        await cast('marketLamp','non nil');stay();
        await cast('marketLamp','ruf');stay();break;
      case 'w5d':
        assert(C.lanternLit(w.g('marketLamp'))&&!w.s('marketLamp').up);
        assert(!C.decision(w,'lotta')&&!C.decision(w,'nils'));
        // すでに置いたものにもう一度ノン・ルフをかけると、次のルフは重さの解除に使う。
        await cast('marketLamp','non ruf');stay();assert(w.s('marketLamp').heavy);
        await cast('marketLamp','ruf');stay();assert(!w.s('marketLamp').heavy);break;
      case 'o3b':
        await cast('vialbread','vel',{name:'fin'});
        assert(!w.F('voice_sent'));stay();break;
      case 'm1':
        // v0.7.0 までに 始めた記録は、本の相談を 聞いていない。そのまま 星だけで進める
        const old=JSON.parse(JSON.stringify(S));delete old.f.paleAsk;
        const before=stage(undefined,{resume:old});await before.enter('class');
        assert(!before.w.g('pale2')&&!C.pale(before.w));
        await before.cast('readLamp','mira','star1','lumi');
        assert(C.decision(before.w,'star1'));await before.choose();assert.notEqual(before.w.step,'m1');
        before.S.step='x1';Object.assign(before.S.f,{q_libra:1,in_x1:1});await before.enter('library');assert(before.w.g('pale2'));
        // 本へは、同じ字を 写した時だけ。明るくする・ちがう字を 写す では 直らず、先に 星へ写しても 本は残る
        await cast('pale2','lumi');assert(C.pale(w));
        assert.match(C.part(k).near(w,{kind:'cast',words:[{w:'lumi'}],R:[{e:w.g('pale2'),ev:'shine'}]})[2],/うすいまま/);
        await cast('featherPen','mira','pale2','ruf');assert(C.pale(w));
        assert.match(C.part(k).near(w,{kind:'cast',letter:'ruf',words:[{w:'mira'}],R:[{e:w.g('pale2'),ev:'copy'}]})[2],/ちがう/);
        await cast('readLamp','mira','star3','lumi');
        assert(w.F('starLit')&&C.pale(w)&&!C.decision(w,'star3'));stay();
        await cast('readLamp','mira','pale2','lumi');
        assert(!C.pale(w)&&C.stars.every(id=>C.decision(w,id)));stay();
        assert.match(w.g('pale2').d.t,/ひかり/);
        await cast('star3','non mira');
        await cast('star1','ig');
        await cast('readLamp','mira',{owner:'fin'},'lumi');
        assert(C.stars.every(id=>w.s(id).light)&&!C.decision(w,'readLamp'));break;
      case 'q1':
        await cast('bell1','nil');
        assert(w.s('bell1').hid);
        assert.match(C.part(k).near(w,{kind:'cast'})[2],/足りない|影/);
        await cast('bell1','non nil');stay();break;
      case 'q2':{
        const count=()=>C.HOMES.filter(id=>w.s(id).light).length;
        const copied=()=>log.slice(i).filter(s=>s.includes('写しが薄れても')).length;
        const i=log.length;
        if(route==='順番'){
          await cast('house1','lumi');
          assert.equal(count(),1);assert(w.F('catchLight')&&!w.F('copiedLight'));
          assert.equal(copied(),0);
          await cast('house1','mira','house2','lumi');
        }else{
          await cast('everflame','mira','house1','lumi');
          assert.equal(count(),1);assert.equal(copied(),1);
          await cast('house2','lumi');
        }
        assert(w.F('copiedLight'));assert.equal(count(),2);
        await cast('everflame','mira','house3','lumi');
        assert.equal(copied(),1);assert.equal(count(),3);stay();break;
      }
      case 'j2': {
        const wick=w.s('westPole');
        assert(wick.wet&&!wick.fire);
        await cast('westPole','ig');assert(!wick.wet&&!wick.fire);
        await cast('westPole','ig');assert(!wick.wet&&wick.fire);
        const lit=n=>{assert.equal(C.arrowsLit(w),n);stay();};
        lit(0);
        // 火を写す・直接かける、砕く、水を打ち消す。どれも予備に替わり、暗い矢印に戻る。
        for(const melt of [()=>cast('arrow4','ig'),()=>cast('arrow1','ig'),()=>cast('arrow4','non ak'),
          ()=>cast('westPole','mira','arrow2','ig')]){
          await melt();lit(0);
        }
        for(const id of ['arrow1','arrow2','arrow4'])assert(w.s(id).spare&&w.s(id).ice&&!w.s(id).light&&!w.s(id).fire);
        // 台から外れない。隠した矢印は、光っていても数えない。
        await cast('arrow1','vel','arrow2');lit(0);assert(!C.moved(w.g('arrow1')));
        await cast('handLamp','mira','arrow1','lumi');lit(1);
        assert(!w.g('arrow1').copies&&w.F('arrowGlow'));
        await cast('arrow1','nil');lit(0);
        assert.match(C.part(k).hints(w)[1],/ノン・ニル/);
        await cast('arrow1','non nil');lit(1);
        await cast('arrow1','ig');lit(0);
        // 写しの時間が過ぎても消えず、読み直しても残る。高さや大きさは問わない。
        await cast('handLamp','mira','arrow1','lumi');
        H.winter.clock+=500;C.fade(H,w);lit(1);
        await cast('arrow1','mira','arrow2','lumi');lit(2);
        await cast('arrow2','ruf');lit(2);
        if(route==='順番'){
          await cast('arrow2','mira','arrow3','lumi');lit(3);
          await cast('arrow3','mira','arrow4','lumi');
        }else if(route==='先に浮上'){
          // ランプそのものを台のそばへ運ぶ。離せばまた暗い。
          await cast('handLamp','vel','arrow3');lit(3);
          await cast('handLamp','vel','arrow4');lit(3);
          await cast('arrow1','mira','arrow3','lumi');
        }else await cast(['ak'],'lumi');
        assert.equal(w.step,'j3');break;
      }
      case 'j6b':
        await cast('nils','mira','greatmirror','nil');assert(!w.F('mirror3'));stay();break;
      case 'j7': {
        assert(C.lanternLit(w.g('towerLamp'))&&!w.s('towerLamp').up);
        for(const spell of ['ruf','ak','non ig','non lumi','nil']){
          await cast('lampwindow',spell);
          assert(!w.s('lampwindow').up&&C.lanternLit(w.g('lampwindow'))&&!w.F('answered'));stay();
        }
        await cast('towerLamp','mira','lampwindow','ig');stay();
        assert(!w.g('lampwindow').copies&&C.lanternLit(w.g('lampwindow')));
        await cast('towerLamp','non ig');
        assert(!C.lanternLit(w.g('towerLamp')));stay();
        await cast('towerLamp','ruf');
        assert(w.s('towerLamp').up&&!w.F('answered'));stay();
        if(route==='複合'){
          await cast('lampwindow','mira','towerLamp','lumi');
          assert(w.F('answered'));break;
        }
        if(route==='先に浮上'){
          await cast('towerLamp','lumi');
          assert(w.F('answered'));
        }else{
          await cast('towerLamp','non ruf');stay();
          await cast('towerLamp','ig');stay();
        }
        break;
      }
      case 'x1':{
        assert(C.canRest(w)&&C.night(w));
        await act('rest','fireplace');assert(!C.night(w));stay();
        const resumed=stage(undefined,{resume:JSON.parse(JSON.stringify(S))});
        await resumed.enter(S.place);
        assert(!C.night(resumed.w)&&C.canRest(resumed.w));
        assert(resumed.w.F('answered'));
        assert.deepEqual(resumed.fights,[]);
        await act('rest','fireplace');assert(C.night(w));stay();break;
      }
      case 'x1b':
        // お手本を 選ばずに閉じても、ほかの人の札でも、書かずに 選び直せる
        for(const model of [undefined,'lotta']){
          ctx.model=model;await choose();stay();assert(!w.F('wroteArm'));
        }
        assert.match(log.at(-1),/ロッタの 札/);
        ctx.model='pupilB';stay();break;
      case 'x2':
        await cast('pupilB','ami');stay();
        await cast(['vita'],'ami');stay();
        assert(!w.F('white_pupilB'));break;
    }
  }});
  assert(ctx.w.F('passed1')&&ctx.w.F('passed2'));
  assert.deepEqual(ctx.cues.filter(k=>k.startsWith('replace_')),['replace_arrow4','replace_arrow1','replace_arrow4','replace_arrow2','replace_arrow1']);
}
(async()=>{
  for(const route of ['順番','先に浮上','複合'])await check(route);
  console.log('名ざし、持ち物、鐘、直接点灯と転写の両順、西口の芯・予備・四つの矢印（一つずつ・運ぶ・一括）、ランタンの点灯・消灯・先に浮上・複合、道の灯り、昼夜、点呼 OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
