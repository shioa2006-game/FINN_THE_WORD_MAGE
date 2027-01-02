"""第一章の冒頭だけを本編未接続で検査。専用ブラウザで「旅立ち」と「夜」も切り替える。"""
from check import GEOMETRY, SETUP, SIZES
from stills import ROOT, URL, sync_playwright


def check(page):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)

    def ready(movie):
        page.wait_for_function('id=>window.studio?.ready && studio.entry.id===id', arg=movie)
        page.wait_for_function('[...document.images].every(i=>i.complete && i.naturalWidth)')
        assert page.evaluate('!HV.S && !HV.save && !HV.begin')

    page.goto(URL + '?movie=words')
    ready('words')
    page.evaluate(SETUP)
    saved = page.evaluate('JSON.stringify(localStorage)')
    film = page.evaluate('studio.player.film')
    assert len(film['cuts']) == 4 and abs(film['duration'] - 22.4) < .001
    assert len(film['lines']) == 6
    # 台詞や地の文を変更せず、元の四段落を字幕の間で割ったことを確かめる。
    story = (ROOT.parent.parent / 'js/story.js').read_text(encoding='utf8')
    for j in range(4):
        text = ''.join(l['text'].replace('\n', '') for l in film['lines'] if l['cut'] == j)
        assert '-|' + text in story.replace('\\n', ''), text
    print('4カット・22.4秒・台本4段落と字幕6区間が一致')
    for w, h in SIZES:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_timeout(110)
        _, _, ratio, bad = page.evaluate(GEOMETRY)
        assert ratio < .001 and not bad, (w, h, bad)
    page.set_viewport_size(dict(width=1366, height=768))
    for i in range(4):
        page.locator('.thumb').nth(i).click()
        assert page.evaluate('state()')[1:] == [i, False, False]
    page.click('#settings')
    page.click('#forward')
    moved = page.evaluate('studio.player.time')
    page.click('#back')
    assert abs(moved - page.evaluate('studio.player.time') - 1/30) < .001
    page.keyboard.press('Escape')
    # 画面の往復で、頭出し時に作る層と前のカットから先読みした層を比較。
    delta = page.evaluate("""()=>{
      const a=studio.player,c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      c.canvas.width=400;c.canvas.height=225;
      const read=t=>{
        a.seek(t);c.drawImage(a.art.canvas,0,0,400,225);
        return c.getImageData(0,0,400,225).data;
      };
      let max=0;
      for(const calm of [true,false]){
        a.set('calm',calm);
        const times=[.6,2.95,4.4,5.1,8.83,10.1,11.7,12.34,13,14.8,15.84,17,17.6,18.9,20.9,21.6];
        const refs=times.map(read);
        for(let i=times.length-1;i>=0;i--){
          a.art.release();
          const next=read(times[i]);
          max=Math.max(max,next.reduce((n,x,j)=>n+Math.abs(x-refs[i][j]),0)/next.length);
        }
      }
      return max;
    }""")
    assert delta < .6, delta
    print('6画面・一覧・通常と演出軽減の再描画32点　平均絶対差の最大', delta)
    for movie in ['departure', 'home', 'words']:
        page.select_option('#movie', movie)
        ready(movie)
    page.click('#auto')
    page.select_option('#speed', '2')
    page.click('#play')
    for line in film['lines']:
        page.wait_for_function('studio.player.waiting')
        assert abs(page.evaluate('studio.player.time') - line['end'] + .4) < .001
        page.click('#play')
    page.wait_for_function('studio.player.finished')
    page.click('#auto')
    page.click('#sound')
    page.select_option('#speed', '1')
    page.evaluate("""()=>{
      const s=studio.player.sound,cue=s.cue.bind(s);
      window.heard=[];
      s.cue=(n,t)=>{heard.push(n);cue(n,t)};
    }""")
    page.click('#again')
    page.wait_for_function('studio.player.finished', timeout=45000)
    assert page.evaluate("heard.join()===studio.player.film.cuts.flatMap(c=>c.sound.map(e=>e[1])).join()")
    assert page.evaluate('!studio.player.sound.ctx&&!studio.player.sound.nodes.size&&!studio.player.art.layers.size')
    assert not page.evaluate('badSubtitles')
    assert saved == page.evaluate('JSON.stringify(localStorage)')
    assert not errors, errors[:5]
    print('コマ送り・既存2作との切替・2倍手送り・等速完走・発音と解放・字幕幅・保存不変 OK')


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as browser:
        print('Edge', browser.version)
        check(browser.new_page(viewport=dict(width=1366, height=768)))
