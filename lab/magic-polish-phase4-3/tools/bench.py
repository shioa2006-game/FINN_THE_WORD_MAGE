"""描画の重さを、旧版と新版で同じ場面・同じ時刻の並びで測る。結果は docs/bench.json。
1回の値は「40コマ描き、最後に画素を1度読み出して GPU の描き終わりまで待った時間 ÷ 40」。旧新を交互に測り、中央値を取る
  python -B tools/bench.py 0/2          前半。続けて 1/2 で後半（それぞれ1分ほど。ほかの作業と同時に動かさない）
  python -B tools/bench.py long         場面の切り替えと、くり返したあとのメモリ
  python -B tools/bench.py peak         全員に同時に当てた直後の重さ
  python -B tools/bench.py quick        少ない回数で様子を見る"""
import json
import statistics
import sys

from lab import LAB, lab

CASES = {
    '変化なし（教室）': "scene('class')",
    '単一：木人くんに火': "scene('court');add('mokujin','m',800,600);W.get('m').s.fire=1",
    '単一：牛に雷': "scene('village');W.get('cow').s.shock=1",
    '単一：石になったロッタ': "scene('class');W.get('lotta').s.stone=1",
    '単一：岩に火': "scene('gorge');W.get('grock').s.fire=1",
    '3人に火': "scene('class');for(const k of ['fin','lotta','nils'])W.get(k).s.fire=1",
    'ちがう状態が6つ（町）': "scene('town');[['borg','wet'],['uncle','fire'],['hanne','cold'],['petter','shock'],['lamper','light'],['tcat','stone']].forEach(([k,f])=>{const e=W.get(k);if(e)e.s[f]=1})",
    '全体に火（町）': "scene('town');for(const e of W.ents)H.laws.apply(e,{w:'ig'},{})",
    '全体に雷（町）': "scene('town');for(const e of W.ents)H.laws.apply(e,{w:'tor'},{})",
    '全体に浮く（中庭）': "scene('court');for(const e of W.ents)H.laws.apply(e,{w:'ruf'},{})",
    '全体に石（教室）': "scene('class');for(const e of W.ents)H.laws.apply(e,{w:'tera'},{})",
    '重なり：ぬれ・雷・光・花を3体': "scene('class');for(const k of ['fin','lotta','nils'])Object.assign(W.get(k).s,{wet:1,shock:1,light:1,flower:1})",
}
# 4.3-D。each(i) は1コマごとに呼ばれる。i はその回の何コマ目か
SHOTS = {
    '飛翔：1体へ（教室）': "scene('class');each=async i=>{if(!i){X.clear();H.magic.launch(W.get('fin'),'ig',[W.get('lotta')],0)}await Clock.run(1000/60)}",
    '飛翔：全員へ同時に（町）': "scene('town');each=async i=>{if(!i){X.clear();H.magic.launch(W.get('fin'),'ak',W.ents.filter(e=>e.id!=='fin'),0)}await Clock.run(1000/60)}",
    '着弾：1体に火がつく（教室）': "scene('class');each=i=>{if(!i){X.clear();X.ev('burn',H.objects.impact(W.get('lotta')))}}",
    '着弾：1体に大きな雷（教室）': "scene('class');each=i=>{if(!i){X.clear();X.ev('bigzap',H.objects.impact(W.get('lotta')))}}",
    '着弾：全員に火がつく（町）': "scene('town');each=i=>{if(!i){X.clear();W.ents.forEach(e=>X.ev('burn',H.objects.impact(e)))}}",
    '着弾：全員に大きな雷（町）': "scene('town');each=i=>{if(!i){X.clear();W.ents.forEach(e=>X.ev('bigzap',H.objects.impact(e)))}}",
    '連続：3体に状態を重ね、0.2秒ごとに着弾': "scene('class');for(const k of ['fin','lotta','nils'])Object.assign(W.get(k).s,{wet:1,shock:1,light:1});each=i=>{if(!i)X.clear();if(i%12===0)for(const k of ['fin','lotta','nils'])X.ev(['burn','bigzap','heal','slam'][i/12%4],H.objects.impact(W.get(k)))}",
}
CASES.update(SHOTS)
RUN = r"""async ([code,n,rounds])=>{const {H,K,W,G,scene,add,draw,mode,view}=Lab,X=H.fx;let each=null;Lab.bare(0);Clock.stop();X.clear();eval(code);const wait=Clock.later;if(code.includes('Clock.run'))Clock.start(5);const tiny=document.createElement('canvas');tiny.width=tiny.height=4;const tc=tiny.getContext('2d');const flush=()=>{tc.drawImage(view,0,0,4,4);return tc.getImageData(0,0,1,1).data[0]};
  for(const m of ['old','new']){mode(m);for(let i=0;i<12;i++)draw(1/60);flush()}
  const out={old:[],new:[]};for(let r=0;r<rounds;r++)for(const m of r%2?['new','old']:['old','new']){mode(m);draw(1/60);flush();await new Promise(f=>wait(f,0));const a=performance.now();for(let i=0;i<n;i++){if(each){const q=each(i);if(q)await q}draw(1/60)}flush();out[m].push((performance.now()-a)/n)}mode('new');Clock.stop();X.clear();return {...out,ents:W.ents.length}}"""


def measure(n=60, rounds=5, view='1600x900', dpr=1.5, cases=CASES):
    res = {}
    with lab(view=view, dpr=dpr) as (p, err):
        env = p.evaluate("()=>({ua:navigator.userAgent.match(/Edg\\/[\\d.]+/)?.[0],cores:navigator.hardwareConcurrency,canvas:[Lab.view.width,Lab.view.height],gpu:(()=>{const g=document.createElement('canvas').getContext('webgl'),e=g?.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):''})()})")
        for name, code in cases.items():
            r = p.evaluate(RUN, [code, n, rounds])
            res[name] = {'old': round(statistics.median(r['old']), 2), 'new': round(statistics.median(r['new']), 2), 'ents': r['ents']}
    return env, res, err


# 場面の切り替えと、くり返したあとのメモリ。GC を呼んでから測る
LONG = r"""async ()=>{const {H,K,W,G,scene,draw,mode,view}=Lab,X=H.fx,L=H.laws;Lab.bare(0);Clock.stop();const c=view.getContext('2d'),flush=()=>c.getImageData(0,0,1,1).data[0],rooms=['town','class','court','village','forest'],words=['ig','ak','tor','sil','lumi','vita','ruf','tera'];const med=a=>a.sort((x,y)=>x-y)[a.length>>1],mem=()=>{gc();gc();return +(performance.memory.usedJSHeapSize/1048576).toFixed(1)},res={};
  for(const r of rooms){scene(r);draw(.02)}flush();
  for(const m of ['old','new']){mode(m);const ms=[];for(let k=0;k<15;k++){const a=performance.now();scene(rooms[k%5]);W.ents.forEach((e,i)=>L.apply(e,{w:words[i%8]},{}));draw(.02);flush();ms.push(performance.now()-a)}res[m]={switch:+med(ms).toFixed(1)}}
  for(const m of ['old','new']){mode(m);scene('class');draw(.05);const a=mem();let casts=0;for(let k=0;k<40;k++){scene(rooms[k%5]);W.ents.forEach((e,i)=>{X.ev(L.apply(e,{w:words[(i+k)%8]},{}),H.objects.impact(e));casts++});for(let i=0;i<4;i++)draw(.1)}scene('class');X.clear();draw(.05);await new Promise(f=>setTimeout(f,50));Object.assign(res[m],{casts,before:a,after:mem()})}
  mode('new');return res}"""


# 全員に同時に当てた直後の、時刻ごとの重さ。4コマずつ測り、4回の中央値を取る
PEAK = r"""async ev=>{const {H,W,G,scene,draw,mode,view}=Lab,X=H.fx;Lab.bare(0);scene('town');const t=document.createElement('canvas');t.width=t.height=4;const tc=t.getContext('2d'),fl=()=>{tc.drawImage(view,0,0,4,4);return tc.getImageData(0,0,1,1).data[0]},out={};
  for(const m of ['old','new','old','new']){mode(m);const S=[...Array(12)].map(()=>[]);for(let r=0;r<5;r++){X.clear();for(let i=0;i<20;i++)draw(1/60);fl();W.ents.forEach(e=>X.ev(ev,H.objects.impact(e)));for(let k=0;k<12;k++){const a=performance.now();for(let i=0;i<4;i++)draw(1/60);fl();S[k].push((performance.now()-a)/4)}}out[m]=S.map(a=>+a.sort((x,y)=>x-y)[2].toFixed(1))}return out}"""


if __name__ == '__main__' and 'peak' in sys.argv:
    res = {}
    with lab(view='1600x900', dpr=1.5) as (p, err):
        for ev in ['burn', 'bigzap', 'spark', 'vines', 'born', 'slam']:
            q = p.evaluate(PEAK, ev)
            res[ev] = {m: {'max': max(v), 'mean': round(sum(v) / len(v), 1)} for m, v in q.items()}
            print(ev, res[ev], flush=True)
    print(err[:3] or '誤りなし')
    path = LAB / 'docs' / 'bench.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    path.write_text(json.dumps({**data, 'peak': res}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
elif __name__ == '__main__' and 'long' in sys.argv:
    with lab(args=['--js-flags=--expose-gc', '--enable-precise-memory-info']) as (p, err):
        r = p.evaluate(LONG)
    print(r, err[:3] or '誤りなし')
    path = LAB / 'docs' / 'bench.json'
    data = json.loads(path.read_text(encoding='utf-8'))
    path.write_text(json.dumps({**data, 'long': r}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
elif __name__ == '__main__':
    quick = 'quick' in sys.argv
    part = next((a for a in sys.argv[1:] if '/' in a), '0/1')
    i, n = map(int, part.split('/'))
    env, res, err = measure(*((30, 2) if quick else (40, 5)), cases=dict(list(CASES.items())[i::n]))
    print(env)
    for k, v in res.items():
        print(f"{v['old']:6.2f} → {v['new']:6.2f} ms  {k}（{v['ents']}体）")
    print(err[:3] or '誤りなし')
    if not quick:
        path = LAB / 'docs' / 'bench.json'
        path.parent.mkdir(exist_ok=True)
        data = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {}
        ms = {**data.get('ms', {}), **res}
        path.write_text(json.dumps({**data, 'env': env, 'ms': {k: ms[k] for k in CASES if k in ms}}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
