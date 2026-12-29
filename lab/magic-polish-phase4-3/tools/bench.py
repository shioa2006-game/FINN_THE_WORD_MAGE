"""描画の重さを、旧版と新版で同じ場面・同じ時刻の並びで測る。結果は docs/bench.json。
1回の値は「40コマ描き、最後に画素を1度読み出して GPU の描き終わりまで待った時間 ÷ 40」。旧新を交互に測り、中央値を取る
  python -B tools/bench.py 0/2          前半。続けて 1/2 で後半（それぞれ1分以内。ほかの作業と同時に動かさない）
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
RUN = r"""async ([code,n,rounds])=>{const {H,K,W,G,scene,add,draw,mode,view}=Lab;Lab.bare(0);eval(code);const tiny=document.createElement('canvas');tiny.width=tiny.height=4;const tc=tiny.getContext('2d');const flush=()=>{tc.drawImage(view,0,0,4,4);return tc.getImageData(0,0,1,1).data[0]};
  for(const m of ['old','new']){mode(m);for(let i=0;i<12;i++)draw(1/60);flush()}
  const out={old:[],new:[]};for(let r=0;r<rounds;r++)for(const m of r%2?['new','old']:['old','new']){mode(m);draw(1/60);flush();await new Promise(f=>setTimeout(f,0));const a=performance.now();for(let i=0;i<n;i++)draw(1/60);flush();out[m].push((performance.now()-a)/n)}mode('new');return {...out,ents:W.ents.length}}"""


def measure(n=60, rounds=5, view='1600x900', dpr=1.5, cases=CASES):
    res = {}
    with lab(view=view, dpr=dpr) as (p, err):
        env = p.evaluate("()=>({ua:navigator.userAgent.match(/Edg\\/[\\d.]+/)?.[0],cores:navigator.hardwareConcurrency,canvas:[Lab.view.width,Lab.view.height],gpu:(()=>{const g=document.createElement('canvas').getContext('webgl'),e=g?.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):''})()})")
        for name, code in cases.items():
            r = p.evaluate(RUN, [code, n, rounds])
            res[name] = {'old': round(statistics.median(r['old']), 2), 'new': round(statistics.median(r['new']), 2), 'ents': r['ents']}
    return env, res, err


if __name__ == '__main__':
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
