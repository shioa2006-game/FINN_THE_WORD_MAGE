"""推奨倍率・接続点・状態対応の表を、素材のコードから書き出す。数値を手で写さないための道具。
  python -B tools/tables.py        SCALE_AND_POINTS.md と STATE_TABLE.md を作り直す（5秒ほど）"""
import sys
from lab import lab, ROOT

READ = r'''() => { const A = ObjectArt, W = A.stage, r1 = v => Math.round(v * 10) / 10, pt = v => `(${r1(v[0])}, ${r1(v[1])})`;
  return A.SCHOOL.map(kind => { const T = A.kinds[kind], q = A.touch(kind, 1, { state: kind === 'rlamp' ? 'shine' : 'normal', up: kind === 'kite' }), an = A.anchors(kind), l = A.lights ? A.lights(kind, 1, { state: kind === 'candle' ? 'lit' : kind === 'rlamp' ? 'shine' : 'normal', t: 0 }) : [];
    return { kind, name: T.name, size: A.size(kind), k: A.FIT[kind].k, why: A.FIT[kind].why, fit: [183, 265, 274].map(h => A.fit(kind, h)), drawn: q.drawn, points: q.outline.length, clear: q.clear.length, slim: q.slim, unique: !!T.unique,
      anchors: Object.fromEntries(Object.entries(an).map(([n, v]) => [n, typeof v[0] === 'number' ? pt(v) : v.length > 4 ? `${v.length}点。${pt(v[0])} から ${pt(v[v.length - 1])}` : v.map(pt).join(' ')])),
      lights: l.map(x => [r1(x.x), r1(x.y), r1(x.r), x.color || x.c || '']),
      states: Object.entries(W.STATES[kind]).map(([st, [label]]) => { const f = W.flags(kind, st), s = Object.fromEntries(Object.entries(f.s).filter(([, v]) => v)), r = A.resolve(kind, s, f); return { label, flags: Object.keys(s), grown: f.grown || 0, pale: !!f.pale, state: r.state, up: r.up, rest: Object.keys(r.rest).filter(k => r.rest[k]) }; }) }; }); }'''
MEAN = {'face': '顔の中心', 'hold': '指を掛ける輪', 'pour': '水をかける所', 'rim': '縁石の手前', 'soil': '土の中心', 'tie': '結び目', 'knot': '二本の釣り糸を結んだ所', 'top': 'いちばん上', 'bottom': '底', 'grip': '持ち手の真ん中', 'gripLow': '持ち手の下', 'rope': 'ひもを通す金具の輪', 'lock': '錠前', 'center': '中心', 'light': '光の中心', 'ring': '提げる輪', 'mouth': '口', 'water': '水面', 'scar': '海の白いところ', 'axisTop': '軸の上', 'axisBottom': '軸の下', 'touch': '手を添える所', 'head': '頭', 'eye': '目', 'jaw': 'あご', 'back': '背', 'tail': '尾の先', 'wing': '翼のつけ根', 'plate': '札', 'left': '左ページの四隅', 'right': '右ページの四隅', 'gutter': 'のど（上・下）', 'fore': '手前の縁', 'steps': '踏み板（下から）', 'flame': '炎の中心', 'wick': '芯の先', 'handle': '取っ手', 'brush': '穂', 'seat': '座る・乗る所', 'glass': '硝子の四隅', 'base': '台', 'rimL': '口の左端', 'rimR': '口の右端', 'grabL': '左の持ち所', 'grabR': '右の持ち所', 'footL': '左の足', 'footR': '右の足', 'hookL': '左の鉤', 'hookR': '右の鉤', 'handL': '左手', 'handR': '右手'}
OWN = {('kite', 'left'): '左の骨の先', ('kite', 'right'): '右の骨の先', ('kite', 'tail'): '尾のつけ根', ('basket', 'left'): '取っ手の左のつけ根', ('basket', 'right'): '取っ手の右のつけ根', ('basket', 'top'): 'パンの上', ('flowerbed', 'left'): '縁石の左端', ('flowerbed', 'right'): '縁石の右端', ('broom', 'tie'): '締め紐'}
FLAG = {'up': '浮く輪と影', 'fire': '炎', 'wet': 'しずく', 'light': '光る色と星', 'ice': '氷の塊', 'hid': '姿を消す', 'pal': 'ハート', 'born': '目と口', 'flower': '花', 'hurt': 'ひび線', 'move': '動き', 'life': '（絵なし）', 'burnt': '焦げの色', 'stone': '石の色'}


def main():
    with lab(query='?tab=bench') as page:
        rows = page.evaluate(READ)
        if page.errors:
            raise SystemExit(page.errors[:3])
    miss = sorted({n for r in rows for n in r['anchors'] if n not in MEAN})
    if miss:
        raise SystemExit(f'意味を書いていない接続点：{miss}')
    f = lambda v: f'{v:.2f}'
    t = ['# 推奨倍率・接地点・接続点の一覧', '', '`python -B tools/tables.py` が素材のコードから書き出した表です。数値を変えるときは [art/link.js](art/link.js) の `FIT` か各素材の `anchors` を直し、この道具で作り直してください。', '',
         '## 1. 推奨倍率（提案）', '', '基準は人物100%（フィンの背丈183）の舞台です。人物が大きい舞台では、背丈に比例させます。`ObjectArt.fit(種類, 背丈, 巨大化の段数)` が同じ値を返します。', '',
         '| ID | 名前 | 登録寸法（変更なし） | 人物183 | 人物265（3.1・3.2の145%） | 人物274（現在の本編） | 根拠 |', '|---|---|---|---:|---:|---:|---|']
    t += [f"| `{r['kind']}` | {r['name']} | {r['size'][0]}×{r['size'][1]} | {f(r['fit'][0])} | {f(r['fit'][1])} | {f(r['fit'][2])} | {r['why']} |" for r in rows]
    t += ['', '- `roofkite` は `kite`、`oldlamp` は `rlamp` と同じ値です', '- 倍率は提案です。人物の大きさの方針と一緒に、人間が決めてください', '- 法則上の大きさ（巨大化・縮小）は1段1.46倍のままです。推奨倍率には含めません', '',
          '## 2. 接地点と描かれる範囲', '', '接地点はどの素材も原点 (0, 0)、足もとの中央です。上が負の y。範囲は影と光のにじみを除いた、見えている絵の外枠です（番号1）。', '',
          '| ID | 左 | 上 | 幅 | 高さ | 輪郭の点の数 | 透ける範囲 | 番号による違い |', '|---|---:|---:|---:|---:|---:|---|---|']
    t += [f"| `{r['kind']}` | {r['drawn']['x']} | {r['drawn']['y']} | {r['drawn']['w']} | {r['drawn']['h']} | {r['points']} | {'あり' if r['clear'] else '—'} | {'なし（物語の品）' if r['unique'] else 'あり'} |" for r in rows]
    t += ['', '- 凧は、地面にあるときの範囲です。空では尾が下へ伸びます', '- 机の上に置くときは `form:\'table\'` を渡し、天板の高さを y に入れます。床へ伸びる影は落とさないでください', '',
          '## 3. 接続点', '', '素材の座標です。舞台の座標へは `ObjectArt.anchors(種類, 番号, 設定, {x, y, k, flip, h, r})` が移します。左右反転・浮く高さ・傾きも含みます。', '', '| ID | 点 | 意味 | 位置 |', '|---|---|---|---|']
    t += [f"| `{r['kind']}` | `{n}` | {OWN.get((r['kind'], n), MEAN[n])} | {v} |" for r in rows for n, v in r['anchors'].items()]
    t += ['', '- 凧の点は地面にあるときの位置です。`{ up: true }` を渡すと、空の姿の位置になります', '- 大辞典は `form:\'table\'` で本だけになり、点も下がります', '', '## 4. 光', '', '`ObjectArt.lights(種類, 番号, {state, t})` が返す値です（`t=0`）。炎とランプのゆらぎも含みます。', '', '| ID | 位置 | 届く半径 |', '|---|---|---:|']
    t += [f"| `{r['kind']}` | ({l[0]}, {l[1]}) | {l[2]} |" for r in rows for l in r['lights']]
    (ROOT / 'SCALE_AND_POINTS.md').write_text('\n'.join(t) + '\n', encoding='utf-8')
    name = lambda k: f'`{k}` {FLAG[k]}' if k in FLAG else f'`{k}`'
    u = ['# 状態変化の対応表', '', '`python -B tools/tables.py` が、本編の法則（`js/laws.js`）で作った状態を `ObjectArt.resolve` に通して書き出した表です。その物に成り立たない変化は載せていません。', '',
         '- **素材が描く**：保存する絵、または `live` が描き切る姿（`state`）', '- **共通演出へ渡す**：`rest` に残る旗。本編の `HV.magic.surface` などが描く', '- 大きさは段数。1段で1.46倍', '- 魔法の成立条件は変えていません', '']
    for r in rows:
        u += [f"## {r['name']}（`{r['kind']}`）", '', '| 状態 | 法則の旗 | 大きさ | 素材が描く | 共通演出へ渡す |', '|---|---|---:|---|---|']
        u += [f"| {s['label']} | {'、'.join('`' + k + '`' for k in s['flags']) or '—'}{'＋言葉を失う' if s['pale'] else ''} | {s['grown'] or '—'} | `{s['state']}`{'（浮いた姿）' if s['up'] else ''} | {'、'.join(name(k) for k in s['rest']) or '—'} |" for s in r['states']] + ['']
    u += ['## 二重に描かないための決まり', '', '1. 素材が引き受けた旗は、`resolve` が `rest` と `veil` の両方から抜きます。`e.s` を共通演出へ直接渡さないでください',
          '2. 凍結は、人工物・花・水鉢とも素材が霜とつららで描きます。氷の塊は重ねません', '3. 命の目は、素材が置く場所を決めます。竜の骨は自分の目を使います。水鉢とランプは、共通演出の目が絵の中央に収まるので、そのまま任せます',
          '4. 浮く輪、しずく、ふつうの炎、ハート、光の星は共通演出のままです。ランプとろうそくの火、水鉢の湯は素材が描きます', '5. 大辞典が失うのは字だけです。紙と表紙は白くしません', '']
    (ROOT / 'STATE_TABLE.md').write_text('\n'.join(u), encoding='utf-8'); print('SCALE_AND_POINTS.md', len(t), '行　STATE_TABLE.md', len(u), '行')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); main()
