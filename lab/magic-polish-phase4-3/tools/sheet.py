"""状態と演出の比較画像を作る。
  python -B tools/sheet.py state fire,burnt mokujin,cow   手もとの確認用。tmp/magic43/ に出る（git の対象外）
  python -B tools/sheet.py release                        images/ の比較画像を全部作り直す（4つ並列、1分弱）
  python -B tools/sheet.py release states-1               1枚だけ
台本（場面・時刻・乱数）が決まっているので、何度作っても同じ絵になる"""
import subprocess
import sys

from lab import LAB, OUT, lab, save

IMAGES = LAB / 'images'
SET = 'mokujin,hokori,kabu,shika,yoroi,lotta,cow,pumpkin,barrels,tilda,usagi,dake'
STATE = r"""([rows,ids,n,w,h,title])=>{const {H,G,W}=Lab;Lab.bare(1);const S=Sheet(ids.length,rows.length*2,w,h,{left:92,title});
  rows.forEach(([name,state],r)=>{ids.forEach((k,i)=>{Lab.scene('class',{only:[]});const e=Lab.add(k,'q',800,610);Lab.frames(4);const b0=G.box(e),span=Math.max(b0.w*1.4,b0.h*1.5*w/h,90);Object.assign(e.s,state);
    for(const [j,m] of ['old','new'].entries()){Lab.mode(m);Lab.frames(j?n:n);const b=G.box(e);S.shot(i,r*2+j,b0.x,b0.y-(e._h||0)-b0.h*.57,span,e.name,j?'#1d6b52':'#7a3a3a')}Lab.mode('new')});S.row(r*2,name,'現行');S.row(r*2+1,name,'改善')});
  return S.url('image/webp',.88)}"""
# 台本を、旧・新それぞれ同じ時刻で撮って、2段に並べる
FILM = r"""async ([rows,times,w,h,title,cols])=>{const {G,W}=Lab;Lab.bare(1);const n=Math.max(...rows.map(r=>(r.times||times).length)),S=Sheet(n,rows.length*2,w,h,{left:112,title});
  for(const [r,row] of rows.entries())for(const [j,m] of ['old','new'].entries()){Lab.mode(m);Lab.load(row.spec,row.events);const T=row.times||times;for(const [i,t] of T.entries()){await Lab.to(t);const [cx,cy,span]=row.look;S.shot(i,r*2+j,cx,cy,span,row.caps?.[i]||t.toFixed(2)+' 秒',j?'#1d6b52':'#7a3a3a')}S.row(r*2+j,row.name,j?'改善':'現行')}
  Lab.mode('new');return S.url('image/webp',.88)}"""


def look(tall, wide=0, x=860, y=612, k=1.6):
    return [x, y - tall * .6, max(tall * k, wide * 1.4, 120)]


def flag(kind, on, tall, wide=0, off=2.6, **o):
    ev = [dict(at=.2, do='flag', id='q', f=f, v=v) for f, v in on.items()] + [dict(at=off, do='flag', id='q', f=f, v=0) for f in on]
    return dict(spec=dict(room=o.get('room', 'class'), only=[], subjects=[dict(kind=kind, id='q', x=860, y=612)]), events=ev, look=look(tall, wide, k=o.get('k', 1.6)))


def cast(kind, words, tall, wide=0, fly=False, only=(), at=.2, **o):
    s = [dict(kind=kind, id='q', x=860, y=612, **({'size': o['size']} if 'size' in o else {}))] + ([dict(kind=o['to'], id='to', x=1240, y=606)] if 'to' in o else [])
    return dict(spec=dict(room=o.get('room', 'class'), only=list(only), subjects=s), events=[dict(at=at, do='cast', ids=['q'], words=words, fly=fly, to='to' if 'to' in o else None)], look=o.get('look') or look(tall, wide, k=o.get('k', 1.6)))


ONE = {'火': {'fire': 1}, 'こげ': {'burnt': 1}, '雷': {'shock': 1}, 'ぬれ': {'wet': 1}, '冷え': {'cold': 1}, '浮遊': {'up': 1}, 'つる': {'vine': 1}, '花': {'flower': 1}, '石化': {'stone': 1}, '光': {'light': 1}, '命': {'born': 1}, '重い': {'heavy': 1}, 'やわらかい': {'soft': 1}, '光が消える': {'dim': 1}, 'なかま': {'pal': 1}}
PEOPLE = 'mokujin,hokori,kabu,shika,yoroi,lotta,cow,usagi'
THINGS = 'pumpkin,barrels,cart,rlamp,tree,rock,bowl,book'


def states(names, title, ids=PEOPLE):
    return lambda p: p.evaluate(STATE, [[[n, ONE[n]] for n in names], ids.split(','), 14, 176, 190, title])


def film(rows, times, title, w=210, h=210):
    return lambda p: p.evaluate(FILM, [[dict(r, name=n) for n, r in rows], times, w, h, title, 0])


REL = {
    'states-1': states(['火', 'こげ', '雷'], '状態変化 1　火・こげ・雷'),
    'states-2': states(['ぬれ', '冷え', '浮遊'], '状態変化 2　ぬれ・冷え・浮遊'),
    'states-3': states(['つる', '花', '石化'], '状態変化 3　つる・花・石化'),
    'states-4': states(['光', '命'], '状態変化 4　光・命'),
    'states-5': states(['重い', 'やわらかい', '光が消える', 'なかま'], '状態変化 5　重い・やわらかい・光が消える・なかま', 'mokujin,hokori,kabu,yoroi,cow,usagi,dake,barrel'),
    'states-things': states(['火', 'ぬれ', '石化', '命', 'つる', '浮遊'], '物と自然の素材。素材が自分で姿を持つ状態（火・ぬれ・石化など）は、元の作画をそのまま使う', THINGS),
    'film-states': film([('火', flag('mokujin', {'fire': 1}, 150)), ('つると花', flag('cow', {'vine': 1, 'flower': 1}, 140, 190)), ('浮遊と着地', flag('kabu', {'up': 1}, 150, k=2)), ('石化', flag('lotta', {'stone': 1}, 175))], [.25, .4, .6, .9, 1.4, 2.4, 2.75, 3.1], 'かかり始めから、消えるまで（0.2 秒に付けて、2.6 秒に外す）', 176, 190),
    'overlap': film([('ぬれ＋雷', cast('yoroi', 'ak tor', 190)), ('浮遊＋火', cast('barrel', 'ruf ig', 110, k=2.4)), ('浮遊＋草', cast('cow', 'ruf sil', 140, 190, k=2)), ('石化＋光', cast('yoroi', 'tera lumi', 190)), ('命＋浮遊', cast('teacup', 'vita ruf', 70, 90, k=2.8)), ('ぬれ→冷え', cast('kaeru', 'ak -ig', 90, 120)), ('凍結→解除', cast('mokujin', 'ak -ig ig', 150))], [.25, .5, .8, 1.1, 1.5, 2.4], '重なりと移り変わり 1（法則のとおりに、順に唱える）', 200, 200),
    'overlap-2': film([('火→消火', cast('hokori', 'ig ak', 60, k=2.4)), ('草→成長', cast('cow', 'sil gran', 180, 260)), ('拡大＋燃焼', cast('mokujin', 'gran ig', 210)), ('縮小＋浮遊', cast('pumpkin', '-gran ruf', 110, 150, k=2)), ('火→影→戻る', cast('cow', 'ig nil -nil', 140, 190)), ('石＋火→水', cast('rock', 'tera ig ak', 90, 130)), ('4つの重なり', cast('fin', 'ak tor lumi sil', 175))], [.25, .5, .8, 1.1, 1.5, 2.4], '重なりと移り変わり 2（法則のとおりに、順に唱える）', 200, 200),
}


def state(p, spec, ids=SET, n=12):
    st = {k.split('=')[0]: int(k.split('=')[1]) if '=' in k else 1 for k in spec.split('+')}
    return save(p.evaluate(STATE, [[[spec, st]], ids.split(','), n, 170, 190, '']), OUT / f'state-{spec.replace("=", "")}.webp')


def release(names):
    with lab() as (page, errors):
        for n in names:
            print(save(REL[n](page), IMAGES / f'{n}.webp').name, flush=True)
        if errors:
            print(errors[:4])
            sys.exit(1)


if __name__ == '__main__':
    if sys.argv[1] == 'release' and len(sys.argv) > 2:
        release(sys.argv[2].split(','))
    elif sys.argv[1] == 'release':
        names = list(REL)
        ps = [subprocess.Popen([sys.executable, '-B', __file__, 'release', ','.join(names[i::4])]) for i in range(4)]
        sys.exit(max(p.wait() for p in ps))
    else:
        with lab() as (page, errors):
            for spec in sys.argv[2].split(','):
                print(state(page, spec, *(sys.argv[3:4] or [SET])))
            print(errors[:4] or '誤りなし')
