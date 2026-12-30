"""保存を全項目比較する。基準と今回それぞれ natural の main / alt を1組ずつ指定。"""
from argparse import ArgumentParser
from collections import Counter
import json
from math import isfinite
from pathlib import Path


def compare(before, after, route):
    expected = {p.name for p in before.glob(route+'_auto_*.json')}
    assert expected and expected == {p.name for p in after.glob(route+'_auto_*.json')}
    expected.add(route+'_end.json')
    if route=='main':
        expected.add('main_free.json')
    diff = Counter()
    for name in sorted(expected):
        a,b = [json.loads((d/name).read_bytes()) for d in (before,after)]
        if 'ch' not in a:
            assert b.pop('ch') == 1
            diff['ch'] += 1
        if 'box_fbox' not in a['f'] and a['ents'].get('forest',{}).get('fbox',{}).get('open'):
            assert b['f'].pop('box_fbox') == 1
            diff['f.box_fbox'] += 1
        # 位置は毎フレーム変わる。個体、存在、上下位置、状態、報酬などは比較に残す。
        for key in ('k1','k2','k3'):
            u,v = (s['ents'].get('hill',{}).get(key,{}) for s in (a,b))
            if u.get('x') != v.get('x'):
                for obj in (u,v):
                    x=obj.pop('x')
                    assert isfinite(x) and 0 <= x <= 1600, (name,key,x)
                diff['hill.'+key+'.x'] += 1
        assert a==b, (name,[k for k in a.keys()|b.keys() if a.get(k)!=b.get(k)])
    print(route, len(expected),'件 一致。別途照合した差',dict(diff))


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    for route in ('main','alt'):
        for name in ('before','after'):
            parser.add_argument(name+'_'+route,type=Path)
    args=parser.parse_args()
    compare(args.before_main,args.after_main,'main')
    compare(args.before_alt,args.after_alt,'alt')
