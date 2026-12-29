"""制作中の確認。1つの場面を、現行版と制作版で撮って横に並べる。
  python -B tools/shot.py 出力.png room id cx cy w h '言葉1|言葉2|…' [外す人物,…]
言葉の列は '' が通常。1行に1状態、左が現行、右が制作版。--new を付けると制作版だけを横に並べる"""
import io
import sys

from PIL import Image

from lab import lab
import base64

args = [a for a in sys.argv[1:] if not a.startswith('--')]
only = '--new' in sys.argv
q = next((float(a[4:]) for a in sys.argv if a.startswith('--q=')), 2)
step = next((a[7:] for a in sys.argv if a.startswith('--step=')), None)
out, room, target, cx, cy, w, h, states = args[:8]
drop = args[8].split(',') if len(args) > 8 and args[8] else []
cx, cy, w, h = map(float, (cx, cy, w, h))
rows = []
with lab() as (page, errors):
    for words in states.split('|'):
        shots = page.evaluate("""([room,id,words,drop,cx,cy,w,h,only,q,step])=>{
          Lab.scene(room,{drop,...(step?{step}:{})});
          for(const part of words.split(';')){const [k,ws]=part.includes(':')?part.split(':'):[id,part];if(ws)Lab.apply(k,ws);}
          Lab.frames(30,.05);
          const out=[];for(const m of only?['new']:['old','new']){Swap42.set(m);Lab.draw(0);Lab.draw(0);out.push(Lab.crop(cx,cy,w,h,q));}
          Swap42.set('new');return out;}""", [room, target, words, drop, cx, cy, w, h, only, q, step])
        rows.append([Image.open(io.BytesIO(base64.b64decode(s.split(',', 1)[1]))) for s in shots])
    print('errors:', errors)
W, H = rows[0][0].size
if only:
    cols = min(len(rows), next((int(a[7:]) for a in sys.argv if a.startswith('--cols=')), 3)); n = -(-len(rows) // cols)
    sheet = Image.new('RGB', (W * cols, H * n))
    for i, r in enumerate(rows):
        sheet.paste(r[0], (i % cols * W, i // cols * H))
else:
    sheet = Image.new('RGB', (W * 2, H * len(rows)))
    for j, r in enumerate(rows):
        for i, s in enumerate(r):
            sheet.paste(s, (i * W, j * H))
sheet.save(out)
print(sheet.size)
