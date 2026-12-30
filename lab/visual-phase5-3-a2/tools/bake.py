"""第一章の建築や植生を含む冬背景を、原寸 WebP にする。"""
import base64
from room import session, watch, ROOM

out = ROOM / 'grounds/plates'
out.mkdir(exist_ok=True)
with session() as (browser, base, dest):
    page = browser.new_page()
    errors = watch(page)
    page.goto(base + '?art')
    plates = page.evaluate('WinterGrounds.plates')
    for key, state in plates:
        data, cost = page.evaluate("""([id,action])=>{
            const start=performance.now(), cv=WinterGrounds.bake(id,action);
            cv.getContext('2d').getImageData(0,0,1,1);
            const ms=performance.now()-start;
            return [cv.toDataURL('image/webp',.94),Math.round(ms)];
        }""", [key, state])
        assert data.startswith('data:image/webp;base64,')
        body = base64.b64decode(data.split(',')[1])
        (out / (key + '-' + state + '.webp')).write_bytes(body)
        print(key, state, cost, 'ms', len(body), 'B', flush=True)
    assert not errors, errors[:5]
