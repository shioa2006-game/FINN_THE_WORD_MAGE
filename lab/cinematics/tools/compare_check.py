"""制作室の比較を専用ブラウザで検査。案はこのページのメモリ内に限る。"""
import argparse
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
from shorts import serve, IMAGES


def check(page, base, key, short, shots):
    path = 'shorts.html?id=' if short else '?movie='
    page.goto(urljoin(base, 'lab/cinematics/') + path + key + '&t=0.8&play=0')
    page.wait_for_selector('#compare:enabled')
    clock = 'document.querySelector("#stage iframe").contentWindow.Projector' if short else 'studio.player'
    page.evaluate('() => {window.clock = () => ' + clock + '.time}')
    snapshot = 'JSON.stringify(Object.entries(localStorage).sort())'
    before = page.evaluate(snapshot)
    page.click('#compare')
    assert page.input_value('#variant') == 'held'
    page.click('#compare')
    # 案のない公開状態での動作を確認してから、判別できる色の印を右だけに描く。
    page.evaluate("""key=>{
        const draw=kind=>(g,s)=>{
            window.probe={kind,time:s.time,frame:s.frame,mode:s.mode};
            g.fillStyle=kind==='first'?'#123456':'#abcdef';
            g.fillRect(0,0,6,6);
        };
        Studio.drafts[key]={first:draw('first'),improved:draw('improved')};
    }""", key)
    page.click('#compare')
    fps = 60 if short else 30

    def sync(kind='improved', expected=None):
        page.wait_for_function("""([kind,fps,expected])=>{
            const p=window.probe;
            return p?.kind===kind && p.time===clock() && Math.round(clock()*fps)===p.frame
               && (expected===null || p.frame===expected)
               && document.querySelector('#proof').getContext('2d').getImageData(1,1,1,1).data[0]
                   ===(kind==='first'?18:171);
        }""", arg=[kind, fps, expected])

    if short:
        # 採用済みの案を残さず、共通の三列機能を印だけで検査する。
        page.evaluate("key=>Studio.drafts[key].triple=true", key)
        page.click('#compare')
        page.click('#compare')
        page.select_option('#variant', 'triple')
        sync()
        assert page.locator('#firstView').is_visible()
        assert page.evaluate("document.querySelector('#firstCanvas').getContext('2d').getImageData(1,1,1,1).data[0]===18")
    page.select_option('#variant', 'first')
    sync('first')
    page.select_option('#variant', 'improved')
    sync()
    page.select_option('#speed', '.5')
    page.click('#play')
    page.wait_for_function('clock()>1.02')
    page.click('#play')
    sync()
    start = page.evaluate('probe.frame')
    page.wait_for_timeout(160)
    sync(expected=start)
    if not short:
        page.click('#settings')
    page.click('#forward')
    sync(expected=start+1)
    page.click('#back')
    sync(expected=start)
    if not short:
        page.click('#settings')
    page.eval_on_selector('#time', "t=>{t.value=0.5;t.dispatchEvent(new Event('input'))}")
    sync(expected=fps//2)
    if shots:
        page.screenshot(path=shots/(key+'.png'))
    page.click('#pin')
    assert page.input_value('#variant') == 'held'
    page.set_input_files('#reference', IMAGES/'2-o4-hammer.webp')
    page.wait_for_function("document.querySelector('#variant').value==='image'")
    # 段ごとに色の異なる2段の見本をメモリ上で作る。
    page.evaluate("""()=>{
        const c=document.createElement('canvas');c.width=c.height=64;
        const g=c.getContext('2d');
        g.fillStyle='blue';g.fillRect(0,0,64,32);
        g.fillStyle='red';g.fillRect(0,32,64,32);
        c.toBlob(b=>{
            const dt=new DataTransfer();
            dt.items.add(new File([b],'sample.png',{type:'image/png'}));
            const input=document.querySelector('#reference');
            input.files=dt.files;input.dispatchEvent(new Event('change'));
        });
    }""")
    page.select_option('#variant','row2')
    assert page.evaluate("document.querySelector('#proof').getContext('2d').getImageData(800,450,1,1).data[0]===255")
    page.click('#forget')
    sync()
    if short:
        page.click('[data-mode=play]')
        page.wait_for_function("probe.mode==='play'")
        sync()
    page.set_viewport_size(dict(width=390, height=844))
    page.wait_for_timeout(200)
    assert page.evaluate('document.querySelector("#alternate").getBoundingClientRect().top >= document.querySelector("#frame").getBoundingClientRect().bottom')
    if shots:
        page.screenshot(path=shots/(key+'-small.png'))
    if short:
        page.click('#cuts [data-id="2-x1b-write"]')
    else:
        page.select_option('#movie','home')
    page.wait_for_function("""()=>!document.querySelector('#compare').disabled &&
        document.querySelector('#variant').value==='held' &&
        document.querySelector('#variant').options.length===1""")
    page.click('#compare')
    assert not page.is_visible('#alternate')
    if short:
        # 旧画に戻る代替経路を通っても、単なる再生検査は通るため呼び出し先を確かめる。
        page.evaluate("""()=>{
            const h=document.querySelector('#stage iframe').contentWindow.HandStudy;
            const draw=h.draw;
            window.calls=new Set();
            h.draw=(g,id,t)=>{calls.add(id);return draw(g,id,t);};
        }""")
        for number, shot in [('043','2-o4-hammer'),('061','2-j2-cheek'),('063','2-j3-share'),
                             ('067','2-j4-name'),('087','2-x1b-write'),('090','2-x2-white')]:
            page.click(f'#cuts [data-id="{shot}"]')
            page.wait_for_function('n=>calls.has(n)', arg=number)
        print('本編の採用原画 043・061・063・067・087・090 の描画呼び出し OK')
    assert before == page.evaluate(snapshot)
    print(key, '固定・初稿・改善版・時刻・再生停止・速度・前後1コマ・参考画像・縦配置・保存不変 OK')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', help='末尾が / の公開ゲームURL')
    parser.add_argument('--shots', type=Path, help='指定時だけ画面を一時保存')
    args = parser.parse_args()
    server, url = (None, args.url) if args.url else serve()
    errors = []
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='msedge')
            for key, short in [('departure', False), ('2-o4-hammer', True)]:
                page = browser.new_page(viewport=dict(width=1440, height=900), reduced_motion='no-preference')
                page.set_default_timeout(30000)
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
                page.on('request', lambda r: errors.append(r.url) if '_QA' in r.url or r.resource_type == 'media' else None)
                page.add_init_script("if(window===top)localStorage.setItem('opw.beyond9.finn.ch2','TEST')")
                check(page, url, key, short, args.shots)
                page.close()
            browser.close()
        assert not errors, errors
    finally:
        if server:
            server.shutdown()
