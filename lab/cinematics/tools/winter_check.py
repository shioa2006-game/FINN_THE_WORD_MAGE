"""冬至の三列比較を専用Edgeで操作する。画像は --out 指定時だけ一時保存する。"""
import argparse
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright
from shorts import serve

SHOTS = [('2-j4-name', 1.33, 180), ('2-j3-share', .61, 144), ('2-j2-cheek', .78, 180)]


def check(page, base, key, at, end, out):
    page.goto(urljoin(base, 'lab/cinematics/shorts.html') + f'?id={key}&compare=3&t={at}&play=0')
    page.wait_for_selector('#pair.triple #firstCanvas')
    page.evaluate("""()=>{
      const $=id=>document.getElementById(id);
      const j=$('stage').querySelector('iframe').contentWindow.Projector;
      window.current=()=>Math.round(j.time*60);
      window.synced=f=>!$('compare').disabled && current()===f &&
        ['pairTime','firstName','pairName'].every(id=>$(id).textContent.endsWith(' /  '+f+' f')) &&
        !$('pairNote').textContent.includes('描けません');
      window.sample=()=>{
        const c=document.createElement('canvas');c.width=320;c.height=180;
        const g=c.getContext('2d');
        return ['firstCanvas','proof'].map(id=>{g.drawImage($(id),0,0,320,180);return g.getImageData(0,0,320,180).data});
      };
      window.times=[];
      const drafts=Studio.drafts[j.entry.id];
      const render=drafts.improved;
      drafts.improved=(g,s)=>{
        render(g,s);
        times.push(s.frame);
      };
    }""")
    f = page.evaluate('current()')
    page.wait_for_function('f=>synced(f)', arg=f)
    assert page.evaluate("document.querySelector('#variant').value==='triple'")
    assert page.evaluate('Object.keys(Studio.drafts).length===3')
    assert page.locator('#original .pairName').inner_text().startswith('本編現行版')
    assert page.locator('#firstName').inner_text().startswith('5.13-F 自己修正版')
    assert page.locator('#pairName').inner_text().startswith('再改善版')
    assert '初稿' not in page.locator('#variant').inner_text()
    assert page.evaluate("""()=>{window.diff=(a,b)=>{
      let n=0;
      for(let i=0;i<a.length;i+=4){
        if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>24)n++;
      }
      return n/(320*180);
    };window.baseline=sample();return diff(...baseline)>.01}""")
    page.click('#forward')
    page.wait_for_function('f=>synced(f+1)', arg=f)
    page.click('#back')
    page.wait_for_function('f=>synced(f)', arg=f)
    difference = page.evaluate('sample().map((v,i)=>diff(v,baseline[i]))')
    print(key, '戻した時の差率',difference)
    assert max(difference)<.002, key+' 1コマ戻し'
    page.click('#settings')
    page.eval_on_selector('#zoom', "q=>{q.value=2;q.dispatchEvent(new Event('input'))}")
    page.click('#settings')
    assert page.evaluate("""['firstCanvas','proof'].every(id=>document.getElementById(id).style.transform.includes('scale(2)'))""")
    if out:
        page.locator('#pair').screenshot(path=out/(key+'-zoom.png'))
    page.eval_on_selector('#zoom', "q=>{q.value=1;q.dispatchEvent(new Event('input'))}")
    for speed in ['.5','1']:
        page.select_option('#speed', speed)
        page.evaluate('times.length=0')
        page.click('#again')
        page.wait_for_function("f=>synced(f)", arg=end)
        frames = page.evaluate('times')
        assert len(set(frames)) >= 15 and all(a <= b for a,b in zip(frames,frames[1:])), key
        print(key, speed+'倍',len(set(frames)), '描画時点、終端', end, 'f')
    page.eval_on_selector('#time', "q=>{q.value=0.55;q.dispatchEvent(new Event('input'))}")
    page.wait_for_function('synced(33)')
    page.select_option('#variant','first')
    assert not page.is_visible('#firstView')
    page.select_option('#variant','triple')
    page.wait_for_function('synced(33)')
    page.set_viewport_size(dict(width=390,height=844))
    assert page.evaluate("""()=>{
        const [a,b,c]=['original','firstView','alternate'].map(id=>document.getElementById(id).getBoundingClientRect());
        return a.bottom<=b.top && b.bottom<=c.top && c.right<=390;
    }""")
    page.set_viewport_size(dict(width=1600,height=900))
    assert page.evaluate("localStorage.getItem('opw.beyond9.finn.ch2')==='test' && localStorage.length===1")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', help='末尾が / の公開本編URL。省略時はローカル配信')
    parser.add_argument('--out', type=Path)
    args = parser.parse_args()
    server, base = (None, args.url) if args.url else serve()
    errors = []
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='msedge')
            page = browser.new_page(viewport=dict(width=1600,height=900),reduced_motion='no-preference')
            page.set_default_timeout(45000)
            page.add_init_script("if(window===top)localStorage.setItem('opw.beyond9.finn.ch2','test')")
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('response', lambda r: errors.append(r.url) if r.status>=400 else None)
            page.on('request', lambda r: errors.append(r.url) if r.resource_type=='media' else None)
            for params in SHOTS:
                check(page, base, *params, args.out)
            browser.close()
        assert not errors,errors
        print('三列同期、自己修正版と再改善版の差、コマ戻し、2倍拡大、縦配置、保存不変 OK')
    finally:
        if server:
            server.shutdown()
