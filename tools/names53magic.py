"""本編の名前札検査を冬の舞台にも適用。起動は check53magic.py --names から。"""
from nameplates import PROBE

# 23か所。人の増える冬至の市と章末も比較。周回条件の模擬であり、全組合せではない。
PLACES = [
    ('w1','lounge'),('w2','court'),('w3b','class'),('w5','hall'),('m1','library'),
    ('m1','greenhouse'),('m1','town'),('m1','hill'),('m1','forest'),('m1','gorge'),
    ('m1','ruin1'),('m1','ruin2'),('o2b','tw1'),('o3','tw2'),('q1','tw3'),
    ('q2c','tw4'),('q4','landing'),('j2','tw5'),('j5b','tw6'),('j6b','tw7'),
    ('y1b','lake'),('y2','village'),('y2','home'), ('j3b','town'),('xx','court'),('x2','class')
]

# 名前札・人物の顔・画面端を同じ画角のCSS pxで見る。
LABELS = """()=>{
 const G=HV.stage,W=HV.world, rows=tags(null,true), {w}=G.view, deck=rows[0].deck;
 const faces=W.ents.filter(o=>o.d.person&&!o.gone&&!o.ghost&&!o.s.hid&&o.alpha!==0).map(o=>{
   const b=G.box(o),u=G.screen(b.x-b.w*.24,b.y-b.h*.9),z=G.screen(b.x+b.w*.24,b.y-b.h*.67);
   return {id:o.id,l:u.x,t:u.y,r:z.x,b:z.y};
 });
 const clashes=[];
 for(const row of rows)if(row.box){
   const [l,t,r,b]=row.box;
   for(const f of faces)if(l<f.r&&r>f.l&&t<f.b&&b>f.t)clashes.push([row.id,f.id]);
 }
 return {
   count:rows.length, outside:rows.filter(o=>o.bad).map(o=>o.id),
   edge:faces.filter(f=>f.l<0||f.r>w||f.t<0||f.b>deck).map(f=>f.id),
   clashes, covered:rows.filter(o=>!o.pt).map(o=>[o.id,o.hit]),
   hud: [...document.querySelectorAll('#where b,#where span')].filter(o=>o.scrollWidth>o.clientWidth+1&&o.clientWidth).map(o=>o.textContent)
 };
}"""

# 各話者の長い台詞を一つずつ表示。文字送りを飛ばしても話者名・顔窓・本文の組版は変わらない。
LINES = """()=>{
 const seen=new Map();
 for(const p of Ch2.parts())for(const text of [p.intro,p.outro]){
   if(typeof text!=='string')continue;
   for(const line of Ch2.lines(text)){
     const q=Ch2.parse(line);
     if(q.cmd||q.who==='-'||!q.text)continue;
     const id=q.name||q.who, old=seen.get(id);
     if(!old||old.text.length<q.text.length)seen.set(id,q);
   }
 }
 return [...seen.values()];
}"""
DIALOG = """q=>{
 const U=HV.ui,G=HV.stage,$=HV.$;
 HV.auto=false;
 U.line(q.who,q.mood,q.text,{name:q.name});U._next?.();
 const rect=node=>{
   const a=node.getBoundingClientRect();
   return G.view.port?[a.top,innerWidth-a.right,a.bottom,innerWidth-a.left]:[a.left,a.top,a.right,a.bottom];
 };
 const intersects=([l,t,r,b],[x,y,u,v])=>l<u&&r>x&&t<v&&b>y;
 const view=rect($('#talk .tb')), portrait=$('#talk .speaker canvas'),nm=$('#talk .nm'),ln=$('#talk .lines');
 const art=!portrait.hidden, ink=art?portrait.getContext('2d').getImageData(0,0,320,320).data:null;
 const inside=([l,t,r,b])=>l>=view[0]-.5&&t>=view[1]-.5&&r<=view[2]+.5&&b<=view[3]+.5;
 const fail=!inside(rect(nm))||art&&(!inside(rect(portrait))||!ink.some((v,i)=>i%4===3&&v>0))||
    intersects(rect(nm),rect(ln))||intersects(rect(nm),rect($('#talk .tbt')))||ln.scrollWidth>ln.clientWidth+1;
 return {id:q.who,name:nm.textContent,art,fail,scroll:ln.scrollHeight>ln.clientHeight+1};
}"""


def verify(page, stage, size, report, shot):
    page.evaluate(PROBE)
    labels, dialogs = [], []
    for step, place in PLACES:
        page.evaluate(stage, [step,place])
        page.evaluate('HV.ui.hush()')
        row = page.evaluate(LABELS)
        labels.append(dict(step=step,place=place,**row))
        if any(row[k] for k in ('outside','edge','clashes','covered','hud')):
            print(size, step, place, row, flush=True)
        if place == 'greenhouse':
            page.evaluate("HV.stage.hot=HV.world.get('seedling');HV.stage.draw(0)")
            shot('plate-seedling')
            seedling = page.evaluate("tags('seedling')[0]")
            assert seedling['pt'], seedling
            if page.evaluate('navigator.maxTouchPoints'):
                page.touchscreen.tap(*seedling['pt'])
            else:
                page.mouse.click(*seedling['pt'])
            assert page.evaluate("HV.sp.who?.id==='seedling'"), page.evaluate('HV.sp.who')
        if step in ('j3b','j6b','q2c') or place=='home':
            page.evaluate("HV.stage.hot=HV.world.get('fin');HV.stage.draw(0)")
            shot('plate-'+step)
    for line in page.evaluate(LINES):
        row=page.evaluate(DIALOG, line)
        if row['fail'] or row['id'] in ('greta','einar','pupilB','kagebito','nils'):
            shot('talk-'+row['id'])
        page.evaluate("HV.ui._next?.();HV.ui.talkClose()")
        dialogs.append(row)
    report.append(dict(size=size,labels=labels,dialogs=dialogs))
    print(size,'名前札',sum(x['count'] for x in labels),'会話',len(dialogs),'要確認',
          [x for x in dialogs if x['fail'] or x['scroll']],'顔窓なし',[x['id'] for x in dialogs if not x['art']],flush=True)
    assert not any(x['outside'] or x['edge'] or x['clashes'] for x in labels)
    assert not any(x['fail'] for x in dialogs)
