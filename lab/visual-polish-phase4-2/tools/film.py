"""変化の途中を、同じ間隔のコマで並べる。
  python -B tools/film.py 出力.png room id cx cy w h '前の言葉' '次の言葉' 秒,秒,… [外す人物,…] [--q=倍率] [--old]
次の言葉は着弾の演出つきでかける。--old は現行版"""
import base64
import io
import sys

from PIL import Image

from lab import lab

args = [a for a in sys.argv[1:] if not a.startswith('--')]
q = next((float(a[4:]) for a in sys.argv if a.startswith('--q=')), 2)
out, room, target, cx, cy, w, h, before, after, times = args[:10]
drop = args[10].split(',') if len(args) > 10 else []
with lab() as (page, errors):
    shots = page.evaluate("""([room,id,cx,cy,w,h,before,after,times,drop,q,mode])=>{
      Swap42.set(mode);Lab.scene(room,{drop});for(const p of before.split(';')){const [k,ws]=p.includes(':')?p.split(':'):[id,p];if(ws)Lab.apply(k,ws);}Lab.frames(40,.05);
      const [k,ws]=after.includes(':')?after.split(':'):[id,after];Lab.cast(k,ws);let at=0;const out=[];
      for(const t of times){while(at<t-1e-6){const d=Math.min(1/30,t-at);Lab.draw(d);at+=d;}out.push(Lab.crop(cx,cy,w,h,q));}return out;}""",
      [room, target, *map(float, (cx, cy, w, h)), before, after, [float(t) for t in times.split(',')], drop, q, 'old' if '--old' in sys.argv else 'new'])
    print('errors:', errors)
ims = [Image.open(io.BytesIO(base64.b64decode(s.split(',', 1)[1]))) for s in shots]
W, H = ims[0].size
cols = next((int(a[7:]) for a in sys.argv if a.startswith('--cols=')), len(ims)); n = -(-len(ims) // cols)
sheet = Image.new('RGB', (W * cols, H * n))
for i, im in enumerate(ims):
    sheet.paste(im, (i % cols * W, i // cols * H))
sheet.save(out)
print(sheet.size)
