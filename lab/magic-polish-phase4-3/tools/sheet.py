"""状態と演出の比較画像を作る。
  python -B tools/sheet.py state fire,burnt mokujin,cow   手もとの確認用。tmp/magic-lab/ に出る（git の対象外）
  python -B tools/sheet.py ev burn,blaze 名前                   着弾を並べる（手もとの確認用）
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
FILM = r"""async ([rows,times,w,h,title,cols])=>{const {G,W}=Lab;Lab.bare(1);const n=Math.max(...rows.map(r=>(r.times||times).length)),S=Sheet(n,rows.length*2,w,h,{left:158,title});
  for(const [r,row] of rows.entries())for(const [j,m] of ['old','new'].entries()){Lab.mode(m);Lab.load(row.spec,row.events);const T=row.times||times;for(const [i,t] of T.entries()){await Lab.to(t);const [cx,cy,span]=row.look;S.shot(i,r*2+j,cx,cy,span,row.caps?.[i]||t.toFixed(2)+' 秒',j?'#1d6b52':'#7a3a3a')}S.row(r*2+j,row.name,j?'改善':'現行')}
  Lab.mode('new');return S.url('image/webp',.88)}"""
# 着弾の一覧。1行に1つのできごとを、左に現行、右に改善。同じ時刻で並べる
EVENTS = r"""async ([names,times,w,h,title])=>{const {G}=Lab;Lab.bare(1);const cat=Object.fromEntries(MagicArt.catalog().map(q=>[q.ev,q])),n=times.length,S=Sheet(n*2,names.length,w,h,{left:150,title});
  for(const [r,ev] of names.entries()){const q=cat[ev],pre=q.pre||[],post=q.post||[];for(const [j,m] of ['old','new'].entries()){Lab.mode(m);
      Lab.load({room:'class',only:[],subjects:[{kind:q.on,id:'q',x:860,y:612}]},[...pre.map(([f,v])=>({at:0,do:'flag',id:'q',f,v})),{at:.7,do:'ev',id:'q',ev},...post.map(([f,v])=>({at:.7,do:'flag',id:'q',f,v}))]);
      const b=G.box(Lab.W.get('q')),lift=pre.some(p=>p[0]==='up')||post.some(p=>p[0]==='up'&&p[1])?60:0,span=Math.max(b.w*1.75,(b.h+lift)*1.7*w/h,170);
      for(const [i,t] of times.entries()){await Lab.to(.7+t);S.shot(i+j*n,r,860,612-(b.h+lift)*.56,span,j||i?'':'',0)}}
    const [x,y]=S.at(0,r);S.word(q.name.length>9?q.name.slice(0,9):q.name,8,y+h/2-12,14);if(q.name.length>9)S.word(q.name.slice(9),8,y+h/2+6,14);S.word(q.cls[0]+'　'+ev,8,y+h/2+26,12,'#6b6480');
    for(const [i,t] of times.entries())for(const j of [0,1]){const [a,c]=S.at(i+j*n,r);S.word((j?'改善 ':'現行 ')+t.toFixed(2),a+2,c+h+16,12,j?'#1d6b52':'#7a3a3a')}}
  Lab.mode('new');return S.url('image/webp',.86)}"""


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


def T1(kind, words):
    tall = {'bigtree': 330, 'lotta': 175, 'rock': 90}[kind]
    return dict(cast(kind, words, tall, fly=True, only=['fin']), look=[850, 612 - tall * .55, max(330, tall * 1.7)])


def ALL(room, words):
    return dict(spec=dict(room=room), events=[dict(at=.2, do='cast', ids='all', words=words, fly=True)], look=[800, 450, 1600])


def states(names, title, ids=PEOPLE):
    return lambda p: p.evaluate(STATE, [[[n, ONE[n]] for n in names], ids.split(','), 14, 176, 190, title])


def events(names, title='', times=(.05, .15, .3, .5, .8), w=132, h=122):
    return lambda p: p.evaluate(EVENTS, [names, list(times), w, h, title])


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
    # ---- 4.3-D ----
    'impacts-1': events('burn,blaze,scorch,bigfire,boil,skyfire,balloon,douse,sizzle,wet,hotstone,steam,crack,melt'.split(','), '着弾 1　火と熱'),
    'impacts-2': events('freeze,chill,icy,sprout,drink,splash,slick,rainbow,soggy,wetwake,dry,icedry,wilt,drain'.split(','), '着弾 2　水と氷'),
    'impacts-3': events('float,higher,dreamfloat,rattle,unheavy,bigballoon,land,slam,bounce,heavy,grounded,sunk,grow,shrink,capbig,capsmall,burstice'.split(','), '着弾 3　浮く・落ちる・重さ・大きさ'),
    'impacts-4': events('sleep,deeper,toohot,tooshock,wake,awake,drowsy,shine,dazzle,jewel,icelight,dim,shade'.split(','), '着弾 4　眠りと光'),
    'impacts-5': events('mend,heal,refresh,regrow,brk,shatter,tough,ouch,petrify,stonefall,harden,unstone,soften,floppy,petal'.split(','), '着弾 5　なおす・こわす・石'),
    'impacts-6': events('vines,bloom,leafshade,flowerhead,moss,ashes,coldseed,wither,unvine,fly,crash,stuck,spin,pin,nowhere'.split(','), '着弾 6　草木・飛ばす'),
    'impacts-7': events('born,lively,quiet,zap,bigzap,spark,ground,thunderlamp,calmdown,pal,warm,notyet,unpal,vanish,reveal,regain'.split(','), '着弾 7　命・雷・心・見え方'),
    'impacts-8': events('resist,hit,smash,sneak,burning,guard'.split(','), '着弾 8　戦闘だけのできごと'),
    'launch': film([(n, dict(cast('mokujin', w, 150, fly=True, only=['fin']), look=[720, 452, 470])) for n, w in [('火', 'ig'), ('水', 'ak'), ('雷', 'tor'), ('重く', '-ruf'), ('なおす', 'sana')]], [.28, .36, .44, .52, .6, .68, .8, 1], '発動から着弾まで（長さは現行と同じ）', 196, 140),
    'fates': film([('大木に「こわす」', T1('bigtree', '-sana')), ('石に「眠り」', T1('rock', 'som')), ('人に「命をとる」', T1('lotta', '-vita')), ('大木に「大きく」', T1('bigtree', 'gran'))], [.56, .62, .7, .8, .92, 1.1], 'とどかなかった言葉　はね返る・素通りする・くずれる', 220, 150),
    'mix-1': film([('雷だけ', cast('mokujin', 'tor', 150, k=2)), ('ぬらして雷', dict(cast('mokujin', 'ak tor', 150, k=2), times=[.24, .5, .72, .86, 1, 1.3])), ('冷やすだけ', cast('mokujin', '-ig', 150, k=2)), ('ぬらして冷やす', dict(cast('mokujin', 'ak -ig', 150, k=2), times=[.24, .5, .72, .9, 1.2, 1.8])), ('落とすだけ', cast('barrel', '-ruf', 110, k=2.6)), ('高く浮かせて落とす', dict(cast('barrel', 'ruf ruf -ruf', 110, k=2.9), times=[.4, .9, 1.12, 1.2, 1.32, 1.6]))], [.24, .32, .42, .55, .75, 1.1], '単発と、組み合わせ 1', 190, 180),
    'mix-2': film([('石を飛ばす', dict(cast('rock', 'vel', 90, fly=True, only=['fin'], to='mokujin'), look=[1010, 480, 620], times=[.6, .72, .84, .96, 1.12, 1.4])), ('石を熱して飛ばす', dict(cast('rock', 'tera ig vel', 90, fly=True, only=['fin'], to='mokujin'), look=[1010, 480, 620], times=[1.9, 2.4, 2.5, 2.6, 2.9, 3.2])), ('草', cast('cow', 'sil', 140, 190, k=2)), ('草と水と拡大', dict(cast('cow', 'sil ak gran', 200, 270), times=[.3, .6, .85, 1.12, 1.3, 1.9])), ('命', cast('bowl', 'vita', 100, k=2.2)), ('命と、なかま', dict(cast('bowl', 'vita ami', 100, k=2.2), times=[.4, .65, .75, .9, 1.1, 1.5])), ('眠らせておだやかに', dict(spec=dict(room='class', only=[], subjects=[dict(kind='hokori', id='q', x=860, y=612)]), events=[dict(at=.2, do='cast', ids=['q'], words='som', fly=False), dict(at=1.2, do='accent', id='q', ev='calm')], look=look(80, k=2.6), times=[.5, 1, 1.3, 1.5, 1.8, 2.2]))], [.24, .34, .46, .6, .8, 1.1], '単発と、組み合わせ 2', 230, 170),
    'crowd': film([('町で水', dict(ALL('town', 'ak'))), ('教室で雷', dict(ALL('class', 'tor'))), ('村で草花', dict(ALL('village', 'sil')))], [.48, .56, .72, 1.1], '全員へ同時に', 420, 236),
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
    elif sys.argv[1] == 'ev':
        with lab() as (page, errors):
            print(save(events(sys.argv[2].split(','))(page), OUT / f'ev-{sys.argv[3]}.webp'), errors[:4] or '誤りなし')
    else:
        with lab() as (page, errors):
            for spec in sys.argv[2].split(','):
                print(state(page, spec, *(sys.argv[3:4] or [SET])))
            print(errors[:4] or '誤りなし')
