"""比較パネルを隠した舞台で、3案に同じ7課題を実行。標準出力に自動操作数を記録。"""
from common import ROOT, TMP, launch, open_lab, serve, sync_playwright
import argparse
import json

OUT = ROOT/'docs/scenarios.json'
STATE = """()=>{
  const g=lab.game,s=lab.s, p=g.preview(), box=document.querySelector('#popover');
  return {ids:g.ids,sel:g.sel,fx:g.fx,to:g.to,idsNow:p.ids,error:p.error,warning:p.warning,
    open:s.ui!=='A'&&!!s.open,popup:!box.hidden,translation:p.translation,
    result:document.querySelector('#result').textContent,hits:(s.cast?.hits||[]).flatMap(
      h=>h.results.map(r=>[r.id,r.ev,r.type])),
    text:document.querySelector('#translate span').textContent};
}"""
FRAME = """()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))"""
AT = """([id,xy])=>{
  const c=document.querySelector('#view'), r=c.getBoundingClientRect(),v=lab.lens();
  const q=Company.targets().find(a=>a.id===id);
  const [x,y]=xy||[q.x,q.y-.5*q.h];
  const px=r.left+(v.x+v.z*x)*r.width/1600,py=r.top+(v.y+v.z*y)*r.width/1600;
  const hit=document.elementFromPoint(px,py);
  if(hit!==c)throw Error('舞台が隠れています '+id+' '+px+','+py+' '+hit?.outerHTML.slice(0,96));
  return [px,py];
}"""


class Trial:
    def __init__(self,page,ui,touch):
        self.p=page
        self.ui=ui
        self.touch=touch
        self.p.set_default_timeout(5500)

    def setup(self,room='class',level='all'):
        self.p.evaluate("""async opts=>{
          await lab.apply({...opts,reset:true,multi:false,target:false,pinned:false});
          lab.rate=4;
        }""",dict(ui=self.ui,room=room,level=level,panel=False,open=False,size=145))
        self.p.wait_for_function('!lab.busy')
        self.p.evaluate(FRAME)
        self.s=self.p.evaluate(STATE)
        assert not self.s['open'] and not self.s['fx'] and not self.s['ids'],self.s
        assert not self.p.locator('#lab').is_visible()

    def start(self,n,room='class',level='all'):
        self.setup(room,level)
        self.row=dict(n=n,room=room,level=level,steps=[],opens=0,closes=0,
                      panels=0,parts={},casts=[])
        self.last=0
        return self.row

    def note(self,label):
        before=self.s
        self.s=self.p.evaluate(STATE)
        self.row['steps'].append(label)
        for key,event in [('opens','open'),('closes','open'),('panels','popup')]:
            if self.s[event]!=before[event] and bool(self.s[event])==(key!='closes'):
                self.row[key]+=1

    def mark(self,key):
        n=len(self.row['steps'])
        self.row['parts'][key]=n-self.last
        self.last=n

    def press(self,selector,label=None,casting=False):
        el=self.p.locator(selector)
        (el.tap if self.touch else el.click)()
        if casting:
            self.p.wait_for_function('!lab.busy')
        self.note(label or selector)
        if selector=='#book' or casting:
            self.p.wait_for_timeout(310)

    def target(self,obj,xy=None,hold=False):
        x,y=self.p.evaluate(AT,[obj,xy])
        if hold and self.touch:
            cdp=self.p.context.new_cdp_session(self.p)
            cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=x,y=y)]))
            self.p.wait_for_timeout(490)
            cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            cdp.detach()
        elif hold:
            self.p.mouse.move(x,y)
            self.p.mouse.down()
            self.p.wait_for_timeout(490)
            self.p.mouse.up()
        else:
            (self.p.touchscreen.tap if self.touch else self.p.mouse.click)(x,y)
        self.note(('長押し ' if hold else '舞台 ')+obj)

    def verify(self,key,item):
        assert self.s[key]==item,(key,item,self.s)

    def ensure(self):
        if self.ui=='B' and not self.s['open']:
            self.press('#book')

    def word(self,w):
        self.ensure()
        if self.ui=='C' and not self.s['open'] and not self.p.locator(f'#words [data-w="{w}"]').count():
            self.press('#book')
        self.press(f'#palette [data-w="{w}"]',w)

    def edit(self,i,d):
        self.ensure()
        self.press(f'[data-line="fx"][data-index="{i}"]','命令'+str(i+1))
        self.press(f'[data-move="{d}"]',{-1:'左',0:'削除',1:'右'}[d])

    def cast(self,*evs):
        s=self.s
        assert not s['error'],s
        if self.ui=='B' and not s['open']:
            assert self.p.locator('#quick').is_visible()
            control='#quick'
        else:
            control='#cast'
            assert s['translation'] in s['text'],s
        self.press(control,casting=True)
        events=self.s['hits']
        assert [v[1] for v in events]==list(evs),(evs,self.s)
        self.row['casts'].append(dict(translation=s['translation'],hits=events))
        assert self.s['result'],self.s

    def run(self,n):
        fn=getattr(self,'case'+str(n))
        try:
            fn()
            self.row['count']=len(self.row['steps'])
            print(self.ui,n,self.row['count'],self.row['opens'],self.row['closes'],self.row['parts'],flush=True)
            return self.row
        except Exception:
            TMP.mkdir(parents=True,exist_ok=True)
            self.p.screenshot(path=TMP/f'check-{self.ui}{n}.jpg')
            print('停止',self.ui,n,getattr(self,'row',{}).get('steps'),flush=True)
            print(self.p.evaluate(STATE),flush=True)
            raise

    def case1(self):
        self.start(1,level='early')
        self.press('#marks')
        for actor in ['lotta','cstone']:
            self.press('#inspect')
            self.target(actor)
            assert self.s['popup']
            detail=self.p.locator('#popover').inner_text()
            assert self.p.evaluate('id=>lab.game.name(id)',actor) in detail
            self.press('#popover [data-close]','閉じる')
        self.mark('inspect')
        self.press('#marks')
        self.target('cstone')
        self.verify('ids',['cstone'])
        self.target('余白',[801,283])
        self.verify('ids',[])
        self.mark('selectClear')

    def case2(self):
        self.start(2,level='early')
        self.target('cstone')
        self.word('ig')
        self.verify('translation','石を、燃やす')
        self.cast('hotstone')
        self.mark('first')
        self.cast('bigfire')
        self.mark('repeat')

    def case3(self):
        self.start(3)
        for i,(spell,evs,part) in enumerate([
            (['ig','ak'],['hotstone','crack'],'crack'),
            (['ak','ig'],['wet','steam'],'steam'),
            (['ak','non','ig'],['wet','freeze'],'freeze')]):
            if i:self.setup()
            self.target('cstone')
            for w in spell:self.word(w)
            self.cast(*evs)
            self.mark(part)
            s=self.p.evaluate("lab.game.ents.find(e=>e.id==='cstone').s")
            assert (s['hurt'],s['wet'],s['ice'])==[(1,0,0),(0,0,0),(0,1,1)][i]
        self.ensure()
        self.press('#clear')
        self.word('ig')
        self.cast('melt')
        self.mark('melt')

    def case4(self):
        self.start(4)
        self.target('cstone')
        self.word('ruf')
        self.cast('float')
        self.mark('first')
        self.target('teacup')
        self.verify('ids',['teacup'])
        self.cast('float')
        self.mark('another')
        self.ensure()
        self.press('#clear')
        self.word('non')
        assert self.s['error'] and 'ノン' in self.s['error']
        self.word('ak')
        self.press('#undo')
        self.verify('fx',['non'])
        self.word('ig')
        self.edit(0,1)
        self.verify('fx',['ig','non'])
        self.edit(1,0)
        self.verify('fx',['ig'])
        self.cast('skyfire')
        self.mark('correct')

    def case5(self):
        self.start(5)
        self.target('pot')
        self.word('gran')
        self.cast('grow')
        self.cast('grow')
        self.mark('growTwice')
        for id_ in ['teacup','jarfrog','pot']:
            self.target(id_)
            self.verify('ids',[id_])
        self.mark('behind')
        self.ensure()
        self.press('#clear')
        self.word('ruf')
        self.cast('float')
        self.mark('float')
        self.target('鉢と茶わん',[1034,420],hold=True)
        both=self.p.locator('#popover [data-pick]').evaluate_all('a=>a.map(e=>e.dataset.pick)')
        assert 'teacup' in both and 'pot' in both,both
        self.press('#popover [data-pick="teacup"]','候補 茶わん')
        self.verify('ids',['teacup'])
        self.mark('hold')

    def case6(self):
        self.start(6,room='library')
        self.target('bowl')
        if getattr(self,'keep_open',False):
            self.ensure()
            self.press('#pin')
        self.word('non')
        self.word('ig')
        self.cast('freeze')
        self.mark('freeze')
        self.edit(0,0)
        self.cast('melt')
        self.mark('melt')
        self.ensure()
        self.press('#clear')
        self.word('gran')
        self.word('gran')
        self.cast('grow','grow')
        self.mark('grow')
        self.target('chainbook')
        self.verify('ids',['chainbook'])
        self.press('#multi')
        self.target('bowl')
        self.verify('ids',['chainbook','bowl'])
        self.target('chainbook')
        self.verify('ids',['bowl'])
        self.target('chainbook')
        self.verify('ids',['bowl','chainbook'])
        self.mark('multi')
        self.ensure()
        self.press('#clear')
        self.word('ak')
        self.cast('splash','wetwake')
        assert [v[2] for v in self.s['hits']]==['same','success']
        self.mark('mixed')

    def case7(self):
        self.start(7)
        self.ensure()
        self.press('#switch')
        self.word('vita')
        self.verify('sel',['vita'])
        self.press('#write')
        self.word('som')
        assert self.s['warning']
        self.cast('deeper','sleep','sleep','sleep','sleep')
        self.mark('condition')
        self.setup()
        self.target('cstone')
        self.word('vel')
        assert self.s['error']
        self.target('teacup')
        self.verify('to','teacup')
        self.cast('crash')
        self.mark('travel')

    # 七つの本試験とは別に、開いたまま・比較パネル・二種の取り消しを確認。
    def compare(self):
        self.start('比較')
        self.target('pot')
        self.word('gran')
        self.cast('grow')
        self.word('ruf')
        self.press('#panelToggle')
        sample="""()=>{const g=lab.game;return [g.room,g.words,g.ids,g.fx,g.sel,g.to,
          g.ents.map(e=>[e.id,e.s,e.size,e.x,e.y,e.lost])] }"""
        previous=self.p.evaluate(sample)
        for ui in 'BCA':
            self.press(f'#plans [data-ui="{ui}"]')
            assert self.p.evaluate('lab.s.ui')==ui
            assert self.p.evaluate(sample)==previous
        self.press('#undo')
        self.verify('fx',['gran'])
        scale="(()=>{const e=lab.game.ents.find(a=>a.id==='pot');return e.size-e.size0})()"
        assert self.p.evaluate(scale)==1
        self.press('#back')
        self.verify('fx',['gran'])
        assert self.p.evaluate(scale)==0
        print('A→B→C→A・編集戻し・世界戻し OK',flush=True)


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--ui',default='ABC')
    ap.add_argument('--case',default='1234567')
    ap.add_argument('--touch',action='store_true')
    ap.add_argument('--record',action='store_true')
    args=ap.parse_args()
    if args.record:
        assert args.ui=='ABC' and args.case=='1234567' and not args.touch
    with serve() as home,sync_playwright() as pw,launch(pw) as b:
        p,errors=open_lab(b,home+'?ui=A&room=class&level=early&panel=0',wh=(1366,768),has_touch=args.touch)
        report=dict(edge=b.version,screen=[1366,768],rate=4,controls='mouse',results={})
        for ui in args.ui:
            test=Trial(p,ui,args.touch)
            report['results'][ui]=[test.run(int(n)) for n in args.case]
            assert not errors,errors
            assert not p.evaluate('localStorage.length')
        if args.ui=='ABC' and args.case=='1234567':
            test=Trial(p,'B',args.touch)
            test.keep_open=True
            report['pinnedB']=test.run(6)
            assert report['pinnedB']['closes']==0
            Trial(p,'A',args.touch).compare()
            assert not errors,errors
            assert not p.evaluate('localStorage.length')
        if args.record:
            OUT.parent.mkdir(exist_ok=True)
            OUT.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
        print('OK',len(args.ui)*len(args.case))

if __name__=='__main__':
    main()
