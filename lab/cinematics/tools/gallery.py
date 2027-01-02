"""専用Edgeで上映順・検索・簡易再生・詳細試写との往復を確認。--all は全作品を送る。"""
import argparse
from collections import Counter
from urllib.parse import parse_qs, urljoin, urlsplit

from playwright.sync_api import sync_playwright


def numbers(first, last):
    return [f'{n:03}' for n in range(first, last + 1)]


# 台帳から並びを引き写さず、物語上の差し込み位置を旧番号（ない作品は管理ID）で固定する。
ORDER = {
    1: ['①', *numbers(1, 4), '②', *numbers(5, 9), '1-t1-slip', '018', '1-n1-papers', *numbers(10, 15),
        '③', '1-e1-cords', '016', '017'],
    2: ['④', *numbers(20, 23), '025', '024', *numbers(26, 46), '097', *numbers(47, 51), *numbers(98, 110),
        *numbers(52, 56), '⑤', *numbers(58, 72), '⑥', *numbers(73, 79),
        *numbers(81, 86), '080', *numbers(87, 96)],
}
ORDER[2] = [v for v in ORDER[2] if v not in set('026 027 035 037 039 041 042 048 064 065 068 075 078 082 083 085 104'.split())]
CARDS = '#gallery button.work[data-id]'
VISIBLE = f"""() => Array.from(document.querySelectorAll('{CARDS}'))
    .filter(b=>b.getClientRects().length).map(b=>b.dataset.id)"""
STORE = "JSON.stringify(Object.entries(localStorage).sort())"


def check_catalog(page):
    page.wait_for_selector(CARDS)
    rows = page.evaluate('window.GalleryEntries')
    ids = [r['id'] for r in rows]
    assert len(ids) == len(set(ids)) == 100
    assert Counter(r['kind'] for r in rows) == {'stage': 78, 'window': 16, 'film': 6}
    assert [r['chapter'] for r in rows] == [1]*24 + [2]*76
    winter = [r for r in rows if r['chapter']==2]
    assert Counter(r['kind'] for r in winter)=={'stage':58,'window':15,'film':3}
    assert [r['legacy'] for r in winter if r['kind']=='window']==(
        '021 025 044 049 055 061 063 067 069 076 084 087 089 090 094'.split())
    for ch, expected in ORDER.items():
        section = [r for r in rows if r['chapter'] == ch]
        order = [r['legacy'] or r['id'] for r in section]
        assert order == expected, order
        assert [r['number'] for r in section] == [f'{n:02}' for n in range(1, len(section)+1)]
    labels = {'任意': ['018', '080', '081', '084', *numbers(96, 103), *numbers(105, 110)],
              '分岐': ['012', '013', '014', '023', '056', '070'], '代替': ['058', '059']}
    for tag, expected in labels.items():
        assert sorted(r['legacy'] for r in rows if tag in r['tags']) == expected, tag
    registry = page.evaluate("""() =>
        [...Film.catalog, ...Shorts.list].map(e=>[e.id,e.name,e.kind||'film',e.number||''])""")
    assert sorted(registry) == sorted([r['id'], r['name'], r['kind'], r['legacy'] if r['kind'] != 'film' else '']
                                      for r in rows)
    assert page.evaluate(VISIBLE) == ids
    assert page.locator('iframe,video').count() == 0
    assert not page.evaluate(r"""performance.getEntriesByType('resource').some(
        r=>/\/art\/backgrounds\/|\/shorts\/stage\.html/.test(r.name))""")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    # 画面外のものも、同時に読み込む枚数を抑えながら実寸が取れることを確認する。
    result = page.locator(CARDS).evaluate_all("""async cards=>{
      const images=cards.map(b=>b.querySelector('img'));
      const lazy=images.filter(i=>i.loading==='lazy').length;
      for(let i=0;i<images.length;i+=4)await Promise.all(images.slice(i,i+4).map(async img=>{
        img.loading='eager';await img.decode();
      }));
      const bad=cards.filter((b,i)=>{
        const r=GalleryEntries[i],img=images[i];
        return !img.naturalWidth||!b.textContent.includes(r.name)||b.dataset.style!==r.kind
          ||!b.textContent.includes(r.chapter+'-'+r.number)
          ||!img.currentSrc.includes('/'+r.id+(r.kind==='film'?'-':'.webp'))
          ||new URL(img.currentSrc).pathname!==new URL(r.image,location.href).pathname
          ||!r.tags.every(t=>b.textContent.includes(t));
      });
      return [lazy,bad.map(b=>b.dataset.id)];
    }""")
    assert result[0] > len(rows)//2 and not result[1], result
    print('順序・登録・章内連番・ラベル・代表画像', len(rows), '件、遅延読込', result[0], '件', flush=True)
    return rows


def filters(page, rows, all_items):
    for chapter in ('1', '2', 'all'):
        page.click(f'button[data-chapter="{chapter}"]')
        for kind in ('window', 'stage', 'film', 'all'):
            page.click(f'button[data-kind="{kind}"]')
            expected = [r['id'] for r in rows if (chapter == 'all' or int(chapter) == r['chapter'])
                        and (kind == 'all' or kind == r['kind'])]
            assert page.evaluate(VISIBLE) == expected, (chapter, kind)
    search = page.locator('#search')
    search.fill('存在しない作品_000000')
    page.wait_for_function(f'({VISIBLE})().length===0')
    selected = rows if all_items else [r for r in rows if r['legacy'] in ('①', '⑤', '006', '043', '087', '110') or not r['legacy']]
    # 各作品の検索の前後を異なる作品にし、直前のヒットが残っただけでは通らないようにする。
    for field in ('name', 'legacy', 'number'):
        for row in selected:
            if not row[field]:
                continue
            query = f"{row['chapter']}-{row['number']}" if field == 'number' else row[field]
            search.fill(query)
            try:
                page.wait_for_function(f'id=>({VISIBLE})().includes(id)', arg=row['id'], timeout=4000)
            except Exception:
                print('検索失敗', query, row['id'], page.evaluate(VISIBLE), flush=True)
                raise
    search.fill('2-o4-hammer')
    page.wait_for_function(f"({VISIBLE})().join()==='2-o4-hammer'")
    search.fill('')
    page.wait_for_function(f'({VISIBLE})().length===100')
    print('章と種類の12組・検索', len(selected), '作品（題名・旧番号・表示番号）・管理ID OK', flush=True)


# 子画面の実際の時計を監視する。前の作品を映したままや、静止画での代用は通さない。
CLOCK = """() => {
  const box=document.querySelector('#preview[open]');
  if(!box || box.querySelectorAll('iframe').length!==1)return;
  const w=box.querySelector('iframe').contentWindow,d=w.document;
  const j=d.querySelector('#stage iframe')?.contentWindow?.Projector;
  if(j && j.ready && d.querySelector('#frame')?.getAttribute('aria-busy')==='false')
    return {id:j.entry?.id,t:j.time,d:j.entry?.dur};
  if(w.studio?.ready) {
    const p=w.studio.player;
    return {id:p.film.id,t:p.time,d:p.duration};
  }
}"""


def watch(page, row, finish):
    key = row['id']
    page.wait_for_function(f"""id=>{{
      const p=({CLOCK})();
      return p?.id===id && p.t>.12 && document.querySelector('#preview').dataset.id===id;
    }}""", arg=key)
    state = page.evaluate(CLOCK)
    assert abs(state['d'] - row['dur']) < .01, state
    query = parse_qs(urlsplit(page.locator('#detail').get_attribute('href')).query)
    assert query['movie' if row['kind'] == 'film' else 'id'] == [key], query
    if not finish:
        return
    # シーク直後の静止を終端と誤認しないように、残り0.2秒を再生してから判定する。
    frame = page.frame_locator('#preview iframe')
    frame.locator('#time').evaluate("""el=>{
      el.value=+el.max-.2;el.dispatchEvent(new Event('input'));
    }""")
    page.wait_for_function(f"""()=>{{const p=({CLOCK})();return p && Math.abs(p.d-p.t-.2)<.02}}""")
    frame.locator('#play').click()
    page.wait_for_function(f"""()=>{{const p=({CLOCK})();return p && p.t>=p.d-.01}}""")
    # 統合した6組は後半の合図が実際に台本から呼ばれたかを見る。
    pairs = {'036': ['dusk','door_night'], '047': ['bells4','lotta_fifth'],
             '066': ['sleeve','sleeveEnd'], '067': ['nils_tag','chest'],
             '074': ['waveWindow','dormJoy'], '077': ['shift','ふたを取り']}
    expected = pairs.get(row['legacy'])
    if expected:
        lines = frame.locator('#stage iframe').evaluate(
            "e=>e.contentWindow.Projector.lines.filter(l=>l.t>=0).map(l=>l.cue||l.text)")
        assert expected[0] == lines[0] and any(expected[1] in l for l in lines[1:]), (key,lines)
    print('簡易再生・末尾', key, flush=True)


def card(page, row):
    return page.locator(CARDS+f'[data-id="{row["id"]}"]')


def playback(page, rows, all_items):
    if all_items:
        for index, row in enumerate(rows):
            if index:
                page.click('#next')
            else:
                card(page, row).click()
            watch(page, row, True)
        page.click('#dismiss')
    else:
        for ch in ORDER:
            for kind in ('film', 'stage', 'window'):
                row = next(r for r in rows if r['chapter'] == ch and r['kind'] == kind)
                card(page, row).click()
                watch(page, row, True)
                page.click('#dismiss')
        # 旧番号のない新作は、毎回すべて末尾まで送る。
        for row in rows:
            if not row['legacy']:
                card(page, row).click()
                watch(page, row, True)
                page.click('#dismiss')
    page.wait_for_selector('#preview[open]', state='detached')


def round_trip(page, rows, kind):
    page.click('button[data-chapter="2"]')
    page.click(f'button[data-kind="{kind}"]')
    search = page.locator('#search')
    value = '2-' if kind != 'film' else ''
    search.fill(value)
    shown = [r for r in rows if r['chapter'] == 2 and r['kind'] == kind]
    page.wait_for_function(f'count=>({VISIBLE})().length===count', arg=len(shown))
    row = shown[-2]
    button = card(page, row)
    button.evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
    y = page.evaluate('scrollY')
    button.click()
    watch(page, row, False)
    page.click('#next')
    watch(page, shown[-1], False)
    page.click('#previous')
    watch(page, row, False)
    page.click('#detail')
    page.wait_for_selector('#compare:enabled')
    if kind == 'film':
        assert page.evaluate('studio.entry.id') == row['id']
    else:
        assert page.inner_text('#tags code') == row['id']
    page.click('#compare')
    page.wait_for_selector('#proof')
    page.click('#compare')
    page.click('a.gallery-link')
    # 一覧の先頭の第一章は非表示。戻った作品そのものが見えるまで待つ。
    button.wait_for(state='visible')
    assert search.input_value() == value and page.evaluate(VISIBLE) == [r['id'] for r in shown]
    assert not page.locator('#preview[open]').count()
    page.wait_for_function('y=>Math.abs(y-scrollY)<3', arg=y, timeout=4000)
    print('絞り込み内の前後・個別試写・作画比較・復帰', kind, 'スクロール', y, flush=True)
    search.fill('')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default='http://127.0.0.1:8162/', help='本編の配信ルート。末尾は /')
    parser.add_argument('--size', default='1366x768')
    parser.add_argument('--all', action='store_true', help='全作品で検索と簡易再生を確認')
    args = parser.parse_args()
    width, height = map(int, args.size.split('x'))
    with sync_playwright() as pw, pw.chromium.launch(channel='msedge') as edge:
        print('Edge', edge.version, args.size, flush=True)
        page = edge.new_page(viewport={'width': width, 'height': height}, has_touch=width <= 1024)
        page.set_default_timeout(60000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response', lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
        page.on('request', lambda r: errors.append(r.url) if r.resource_type == 'media' else None)
        page.goto(urljoin(args.url, 'lab/cinematics/'))
        before = page.evaluate(STORE)
        rows = check_catalog(page)
        filters(page, rows, args.all)
        try:
            playback(page, rows, args.all)
            for kind in ('film', 'window'):
                round_trip(page, rows, kind)
        except Exception:
            print('中断', page.url, page.evaluate(CLOCK), errors[:8], flush=True)
            raise
        assert page.evaluate(STORE) == before
        assert not errors, errors[:8]
        print('合格　記録の変化・メディア取得・HTTPエラー・例外なし', flush=True)
