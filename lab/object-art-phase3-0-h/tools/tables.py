"""数値の表が中心の資料を、素材のコードから書き出す。手で写さないための道具。
  python -B tools/tables.py [--check]     CATALOG.md・STATE_SPEC.md・SCALE_AND_CONTACT.md・PICKING_SPEC.md を作り直す（15秒ほど）
--check は書かずに、今の資料がコードと一致しているかだけを調べる。"""
import sys
from lab import lab, ROOT, shared

READ = r'''const seen = new Set(), bases = [...A.LEDGER.map(q => q.base), ...A.UNITS_H].filter(b => !seen.has(b) && seen.add(b));
  const looks = k => new Set(Object.keys(W.STATES[k]).map(st => { const f = W.flags(k, st); return A.resolve(k, f.s, f).state; }).filter(s => s !== 'normal' && !/shade|gone/.test(s))).size, r1 = v => Math.round(v * 10) / 10;
  const kinds = bases.map(k => { const T = A.kinds[k], S = A.SCALE[k], q = A.reach(k, 1, { state: 'normal' }), rest = {}, own = new Set(), names = []; for (const st of Object.keys(W.STATES[k])) { const f = W.flags(k, st), r = A.resolve(k, f.s, f); names.push(W.STATES[k][st][0]); for (const g in f.s) if (f.s[g]) { if (r.rest[g]) rest[g] = 1; else own.add(g); } } const ls = []; for (const st of Object.keys(W.STATES[k])) { const f = W.flags(k, st), r = A.resolve(k, f.s, f), l = A.lights(k, 1, { state: r.state, up: r.up })[0]; if (l) ls.push([W.STATES[k][st][0], Math.round(l.x), Math.round(l.y), Math.round(l.r)]); }
    const an = A.anchors(k, 1, { state: "normal" }) || {}, b = A.bounds(k, 1, { state: 'normal' }); return { k, name: A.kinds[k].name, size: A.size(k), k274: S.k, k265: A.scaleOf(k, 265), held: S.held || 0, why: S.why || '自然物は基準の大きさ。個体差は番号で付ける', src: S.src, mat: A.frost.MAT[A.frost.SPEC[k].mat].name, looks: looks(k), seeds: (T.seeds || []).length, unique: !!T.unique, names, rest: Object.keys(rest), own: [...own], lights: ls.length ? [ls.length, ls.find(l => /灯|ふつう|通常|光る|輪/.test(l[0])) || ls[0]] : null, reach: { pts: q.outline.length, holes: q.holes.length, parts: q.parts.length, clear: q.clear.length > 0, hit: q.hit.map(Math.round), fill: q.fill, slim: q.slim }, box: [b.x, b.y, b.w, b.h].map(Math.round), anchors: Object.entries(an).filter(([, v]) => Array.isArray(v) && typeof v[0] === 'number').map(([n, v]) => [n, Math.round(v[0]) + 0 || 0, Math.round(v[1]) + 0 || 0]), touch: (A.CONTACT[k] || []).map((c, i) => ({ ...c, v: A.contactOf(k, i) })) }; });
  const bg = A.SCENERY.map(k => { const b = A.bounds(k, 1, {}); return { k, name: A.kinds[k].name, seeds: A.kinds[k].seeds.length, box: [b.x, b.y, b.w, b.h].map(Math.round) }; });
  return { kinds, bg, neu: A.UNITS_H, ledger: A.LEDGER.map(q => ({ ...q })), units: A.UNITS, where: A.WHERE, ids: A.WHERE_ID, space: A.SPACE, vary: A.VARIETY, places: A.view.SPOTS }; '''
FLAG = {'wet': 'しずく', 'fire': '炎', 'light': '光の星', 'born': '目', 'up': '浮く輪と影', 'sleep': '眠りの字', 'vine': 'つる', 'flower': '花', 'move': '動きの線', 'shock': '稲妻', 'hid': '影だけ', 'soft': 'やわらかいゆれ', 'burnt': '焦げの色', 'life': '命の合図', 'ice': '氷', 'stone': '石の色', 'plant': '草木の合図'}
KEEP = lambda q: '、'.join(FLAG.get(f, f'`{f}`') for f in q['rest'] if f not in ('plant', 'hid', 'up', 'life', 'heavy')) or '—'


def build(d):
    K, L = {q['k']: q for q in d['kinds']}, d['ledger']; new = d['neu']; f = lambda v: f'{v:.2f}'; seeds = lambda q: 1 if q['unique'] and q['k'] not in d['vary'] else max(1, q['seeds']); name = lambda k: K[k]['name']
    done = [q for q in L if q['work'] == 'done']; old = [q for q in d['kinds'] if q['k'] not in new]; hh = [K[k] for k in new]; total = lambda qs, g: sum(g(q) for q in qs); src = lambda q: q.get('phase') or ('3.0-G' if q['id'] in ('roofkite', 'oldlamp', 'pumpkin') else K[q['base']]['src'])
    head = lambda title, text: [f'# {title}', '', '`python -B tools/tables.py` がコードから書き出した表です。手で直さず、この道具で作り直してください。', '', text, '']
    # ---- 最終一覧と進捗 ----
    c = head('第一章の環境オブジェクト　最終一覧と進捗', '台帳は [3.0-A の一覧](../object-art/OBJECT_LIST.md) から始めたもので、本編の登録85件のうち、この担当の58件です。残りの27件は Astra の担当か、作らないことにした物です（4節）。') + ['## 1. 進捗', '', '| 工程 | 作った登録 | 累計 |', '|---|---:|---:|']
    n = 0
    for p, w in (('3.0-B〜3.0-F', lambda q: src(q) not in ('3.0-G', '3.0-H')), ('3.0-G', lambda q: src(q) == '3.0-G'), ('**3.0-H（今回）**', lambda q: src(q) == '3.0-H')):
        m = len([q for q in done if w(q)]); n += m; c.append(f'| {p} | {m} | {n} |')
    c += [f'| 残り | {len(L) - n} | {len(L)} |', '', '「作った量」は次の三つを別々に数えます。足し合わせた数に意味はありません。', '', '| | 登録 | 基本形状 | 個体差（番号） | 状態差分 |', '|---|---:|---:|---:|---:|', f'| これまで | {len(done) - len(new)} | {len(old)} | {total(old, seeds)} | {total(old, lambda q: q["looks"])} |', f'| 今回 | {len(new)} | {len({q['base'] for q in L if q['id'] in new and q['id'] == q['base']})}＋派生1 | {total(hh, seeds)} | {total(hh, lambda q: q["looks"])} |', f'| **合計** | **{len(done)}** | **{len({q['base'] for q in L})}** | **{total(K.values(), seeds)}** | **{total(K.values(), lambda q: q["looks"])}** |', '',
          '- **登録**：本編の台帳の数。同じ形を共用する登録（樽の山、街灯の別IDなど）も1件', '- **基本形状**：別々に描いた形の数。きのこの輪は、ヒカリダケの一本を七本ならべた派生なので数えない（個体差と状態差分は、絵が違うので数える）', '- **個体差**：見本として登録した番号の数。物語の品は1つ', '- **状態差分**：通常と違う絵の数。大きさだけの変化、浮く高さ、影だけの姿は数えない。複合状態は1つの絵として数える', '',
          '## 2. 今回の26件', '']
    for u, title in d['units'].items():
        rows = [q for q in L if q['id'] in new and q['unit'] == int(u)]
        if rows:
            c += [f'### 単位{u}　{title}', '', '| 登録 | 名前 | 本編の場所（同時に置かれる数） | 材質 | 個体差 | 状態差分 | 覚え書き |', '|---|---|---|---|---:|---:|---|']
            for q in rows:
                w = d['where'][q['id']]; spots = {s[0]: sum(1 for z in w if z[0] == s[0]) for s in w}; c.append(f"| `{q['id']}` | {q['name']} | {'、'.join(f'{d['places'].get(p, p)}（{m}）' for p, m in spots.items()) or 'なし（背景の飾りだけ。要確認）'} | {K[q['id']]['mat']} | {seeds(K[q['id']])} | {K[q['id']]['looks']} | {q['note'] or '—'} |")
            c.append('')
    c += ['## 3. 全58件', '', '| 登録 | 名前 | 分類 | 基本形状 | 作った工程 |', '|---|---|---|---|---|'] + [f"| `{q['id']}` | {q['name']} | {q['group']} | {'専用' if q['id'] == q['base'] else '`' + q['base'] + '` と共用'} | {src(q)} |" for q in L]
    c += ['', '## 4. この担当で作らないもの（27件）', '', '| 区分 | 登録 | 件数 |', '|---|---|---:|', '| 魔法演出・場面と同時に決める物（Astra） | puddle、fluff、bubble、fountain、hooks、fireplace、windmill、pond、forge、river、bridge、slab、nest、shadow7 | 14 |', '| 人物・魔物と同じ扱いの物（Astra） | cow、sheep、cat、stonecat、owl、birds、jarfrog、lion、portrait、chainbook、scarecrow、door | 12 |', '| 描画も配置も無い登録（作らない） | rockfall | 1 |', '', '## 5. 背景用の共通素材（10種）', '', '選べない飾りなので、58件には含みません。`A.paint(c, 種類, 番号, {})` で描けます。', '', '| 種類 | 名前 | 番号の数 | 範囲（x, y, 幅, 高さ） |', '|---|---|---:|---|'] + [f"| `{q['k']}` | {q['name']} | {q['seeds']} | {', '.join(map(str, q['box']))} |" for q in d['bg']] + ['', '低木と小石の群れは、これまでの `bush`・`stone` を `role: \'scenery\'` で使えます。', '']
    # ---- 状態 ----
    s = head('状態変化仕様書', '魔法の法則は変えていません。何が起きるかは本編の `js/laws.js` が決め、この文書は「起きたあと、物にどう残るか」だけを決めます。共通の見せ方は [3.0-F の仕様](../object-art-phase3-0-f/STATE_SPEC.md) のままで、人間が採用済みです。ここには、26件で増えた姿と、本編側で重ねる物の境目を書きます。') + [
        '## 1. 旗と担当', '', '`A.resolve(種類, e.s, 付帯)` が、旗を「素材が描く」と「共通演出に渡す」に分けます。`rest` に残った旗だけを共通演出で描けば、二重にも描き忘れにもなりません。', '',
        '| 旗 | 素材（Opus）が描く | 本編（Astra）が描く |', '|---|---|---|', '| `wet` | ぬれた暗い色、照り、足もとの水。植物は立ち上がる | 命中の水しぶき、したたるしずく |', '| `fire` | 焼けた色。松明の火と、沸いたスープの泡は素材 | 炎。火の粉、まわりを照らす光 |', '| `burnt` | 焦げ、しおれ、葉の落ちた枝 | 燃える途中、煙 |', '| `ice` | 上の面の霜、下の縁のつらら、足もとの結晶、凍った水面 | 着弾の冷気と、短い結晶。**氷塊は「動けない」の合図だけ**。霜に重ねない |', '| `stone` | 色を抜いた石の姿。模様と字の彫りは残す | 石になる途中の広がり |', '| `light` | 縁から黄色い光。光源の位置（`A.lights`） | 光の星、画面全体の照らし |', '| `hurt` | 割れ目、開いた口、断面、足もとの破片 | 飛び散る破片、音 |', '| `flower`・`plant` | 花、伸びた茎、芽 | 芽ぶく瞬間の粒 |', '| `up` | 接地の草や土を外す。根が見える、羽がびんから抜けるなど | 浮く輪、影、上下のゆれ |', '| `size`（段） | 生地だけは段ごとに別の姿。ほかは同じ絵 | 1段1.46倍の拡大縮小と、その動き |', '| `lost`（言葉を失う） | 色のない輪郭だけの姿（`pale`）。石の柱は綿になる | 言葉が抜ける演出 |', '| `hid` | なし。影は本編が `A.paint` の絵から作る | 影だけの姿 |', '| `born`・`life` | 起きた顔 | 目を覚ます動き、台詞 |', '',
        '## 2. 渡す付帯', '', '```js', 'A.resolve(e.kind, e.s, {', '  pale: !!e.lost?.length,   // 言葉を失った姿', '  open: !!e.open,           // 宝箱のふた', '  grown: e.size - e.size0,  // もとの大きさからの段。生地と草花が使う', '  size: e.size', '})', '```', '', '渡さなくてもエラーにはなりません。`open` が無いと宝箱は閉じたまま、`grown` が無いと生地はいつも平らな姿になります。', '',
        '## 3. 26件の状態', '', '本編の法則で実際に起きる姿だけです。「共通演出に残る旗」は、どれかの状態で `rest` に残るものです。', '', '| 種類 | 描ける姿 | 共通演出に残る旗 |', '|---|---|---|'] + [f"| {q['name']} `{q['k']}` | {'　／　'.join(q['names'])} | {KEEP(q)} |" for q in hh] + ['',
        '## 4. 注意がいる物', '', '| 物 | 内容 |', '|---|---|', '| 宝箱 | 本編では割れない（`noHurt`）。旗が立っても絵が壊れないよう、割れた姿も用意した |', '| 巻物 | 台帳にあった「開く」は本編に無い。はじめからほどけている |', '| サボテン | はじめから水をためている。ぬらすとふくらむ。1回の火では水が抜けるだけで、燃えるのは2回目 |', '| スープ | はじめから入っている。水気が無くなると空のなべ。冷やすと水面ごと凍る |', '| 生地 | 大きさの段で「平ら・ふくらむ・はちきれそう」。火の上では、どの段でも焼き上がりの姿 |', '| 松明 | 火は素材が描く。`rest.fire` は残らないので、共通の炎を重ねない。ぬれたあと、折れたあとも灯せる |', '| 石碑・石の柱 | もとから石なので、`stone` の旗では絵が変わらない。焦げは起きない |', '| 石の柱 | 言葉を失った姿は、ふわふわの綿の柱 |', '| ヒカリダケ・きのこの輪 | もとから光る。光を失う・石・枯れで弱まり、`A.lights` の強さも下がる |', '| いばらの壁 | 枯れると向こうが透け、割れるとまん中が人の幅だけ開く。焼けた姿では、巣のひなは飛び立ったあと |', '| 森の古木 | うろは空けてある。フクロウは別の対象なので、本編がうろの位置に置く。影だけの姿にはならない |', '| オルゴール | はじめから回っている。`move` が消えると止まる |', '',
        '## 5. 重なる順と、もとに戻すとき', '', '1. もとの姿（言葉を失う ＞ 石化 ＞ 焦げ ＞ 凍結 ＞ 発火 ＞ 水ぬれ ＞ 通常）から一つ', '2. その物だけの変化（開く、灯る、芽が出る、花が咲く、段が上がる）を足す', '3. 割れを重ねる。断面にも1の材質を使う', '4. 発光、夜の縁、小さい表示の線', '', '一つの変化で、ほかの続いている状態を消しません。凍った姿に割れを足しても、霜は残ります。すべての姿は `e.s` と番号だけから決まるので、旗を戻せば画素まで同じ絵に戻ります（検査済み）。', '', '![重なった状態](docs/images/mix.webp)', '']
    # ---- 縮尺 ----
    g = head('縮尺と接触位置の一覧', '第一章の全58件の推奨倍率と、体がふれる所です。考え方は [3.0-F の制作基準](../object-art-phase3-0-f/PRODUCTION_GUIDE.md) にあります。') + ['## 1. 推奨倍率', '', '`A.scaleOf(種類, 画面でのフィンの背丈, 手に持つか)` の値です。背丈は本編の登録で274、いまの舞台（145%）で265。人物が100%・130%になっても、この関数に背丈を渡せば比は変わりません。奥行きの倍率は、この上に掛けます。', '', '| 種類 | 名前 | 274のとき | **145%（265）** | 手に持つとき（265） | 根拠 |', '|---|---|---:|---:|---:|---|'] + [f"| `{q['k']}` | {q['name']}{'　🆕' if q['k'] in new else ''} | {f(q['k274'])} | **{f(q['k265'])}** | {f(q['held'] * 265 / 274) if q['held'] else '—'} | {q['why']} |" for q in d['kinds']] + ['', '🆕 は今回の26件です。', '', '![人物との比較](docs/images/scale.webp)', '', '## 2. 体がふれる所（今回の26件）', '', '高さと長さは、フィンの背丈を100とした値です。目安：足首14、ひざ26、手40、腰骨45、腰53、ひじ58、肩68、目82。', '', '**すべて「仮」です。** 立ち姿と目盛りで確かめただけで、実際の動作では確かめていません。人物の演技コードには手を入れていないため、動作を作るときは下の点に手を合わせてください。', '', '| 種類 | 所 | 点（素材の座標） | 使い方 | ねらい | 結果 |', '|---|---|---|---|---:|---:|'] + [f"| `{q['k']}` | {c0['part']} | ({c0['at'][0]}, {c0['at'][1]}) | {c0['use']} | {round(c0['body'][0] * 100)}〜{round(c0['body'][1] * 100)} | {c0['v'] * 100:.1f} |" for q in hh for c0 in q['touch']]
    tilt = {'scroll': ('巻き軸の両端', '0°。読むときは下を手前へ20°'), 'feather': ('ペン先から1/3', '軸を右へ35〜50°'), 'torch': ('皮を巻いた柄', '前へ10〜20°。炎は `live` が上へ立てる'), 'soup': ('両わきの輪', '0°。傾けない'), 'roast': ('皿の両ふち', '0°'), 'dough': ('板の右の柄と左のふち', '0°'), 'can': ('上の取っ手。そそぐときは後ろの取っ手も', '注ぎ口の側へ25〜40°'), 'musicbox': ('箱の底', '0°'), 'brooch': ('裏の金具', '0°。胸の前'), 'duck': ('背と腹', '0°')}
    g += ['', '## 3. 手に持つとき', '', '持ち替えの動作は作っていません。動作を作るときの、にぎる所と角度の提案です。', '', '| 種類 | にぎる所 | 傾き | 倍率（265） | 点 |', '|---|---|---|---:|---|'] + [f"| `{k}` | {a} | {b} | {f(K[k]['held'] * 265 / 274)} | {'、'.join(f'{n} ({x}, {y})' for n, x, y in K[k]['anchors'])} |" for k, (a, b) in tilt.items()]
    g += ['', '## 4. 大型の物が使う範囲', '', '素材の座標（足もとが原点、倍率1）。画面では、置いた場所の倍率を掛けます。', '', '| 種類 | 空けておく範囲 x | y | つながる点 |', '|---|---|---|---|'] + [f"| `{k}` {name(k)} | {q['keep']['x0']}〜{q['keep']['x1']} | {q['keep']['y0']}〜{q['keep']['y1']} | {'、'.join(f'({x}, {y})' for x, y in q['join'])} |" for k, q in d['space'].items()] + [''] + [f"- **{name(k)}**　{'手前：' + q['front'] + '。' if q['front'] else ''}奥：{q['back']}" for k, q in d['space'].items()] + ['', '横幅などを変えた形は、番号を決めて登録してから使います。', '', '```js', "ObjectArt.parts.briar.preset(101, { w: 380, h: 170, thick: 1.1, trail: 1, nest: true }); // 幅、高さ、茎の太さ、左右へ伸びる長さ、巣の有無", "ObjectArt.parts.oldtree.preset(101, { spread: 1.34, height: .94, root: 1.25, lush: 1 });   // 枝の広がり、高さ、根の張り、葉の量", "ObjectArt.paint(c, 'hedge', 101, { state: 'normal' });", '```', '', '![形を変えた見本](docs/images/variety.webp)', '']
    # ---- 選択 ----
    p = head('選択判定仕様書', '選び方のルール（何を優先するか、長押し、一覧）は Astra の担当です。ここには、素材から渡せる形と、26件の値を書きます。') + ['## 1. 渡せる形', '', '| 呼び方 | 返すもの |', '|---|---|', '| `A.body(種類, 番号, 姿, {scale: 2, glass})` | 本体だけの不透明面。影・床の薄い氷・湯気・炎・にじむ光は入らない。本編の `js/objects.js` の `mask` が使っている形 |', '| `A.reach(種類, 番号, 姿, {x, y, k, flip})` | 輪郭 `outline`・点を減らした `simple`、離れた部分 `parts`、すき間 `holes`、硝子ごし `clear`、描いた範囲 `box`、接地点 `ground`、命中点 `hit`、ふれる点 `hold`、細い物の補助 `slim` |', '| `A.reaching(q, x, y, 指の太さ)` | `solid`（本体）・`clear`（硝子ごし）・`hole`（すき間）・`near`（近い）・なし |', '| `A.anchors(種類, 番号, 姿)` | 名前の付いた点（取っ手、注ぎ口、巣など）。状態で動く物は、動いた先を返す |', '| `A.lights(種類, 番号, 姿)` | 光の位置・半径・色・強さ |', '| `A.bounds(種類, 番号, 姿)` | 描く範囲。どの状態でも、この中に収まる |', '', '座標は素材の座標（足もとが原点、上が負）です。`A.reach` は置いた場所を渡すと舞台の座標で返します。', '', '## 2. 決めごと', '', '- **影だけの物**は `A.body` に入りません。本編がいま使っている「足もとの楕円」のままで選べます', '- **命中点**は、どの状態でも必ず本体の上にあります。まん中が開いたいばらでは、開いた口の右のふちへ移ります', '- **接地点**はどの状態でも (0, 0) です。松明だけは壁の物で、(0, 0) が柄の下の端、(0, -22) が壁の金具です', '- **すき間**は、およそ6×6より大きいものだけを返します。じょうろの二つの取っ手、画架の脚のあいだ、きのこの輪の内がわは、奥の物を選べます', '- **スープの持ち手の穴**は小さいので、すき間として返しません。持ち手ごと本体です', '- **いばらの壁**は通れない壁なので、葉のあいだも本体です。すき間になるのは、上へはみ出した茎の輪の中だけです。枯れた姿と割れた姿では、開いた所が抜けます', '- **古木のうろ**は本体です。中のフクロウは本編の別の対象で、手前に描けば先に選ばれます', '- **硝子**は26件にありません（羽ペンのインクびんは、中が見えないので本体）', '', '![選ぶ形](docs/images/reach.webp)', '', '## 3. 26件の値（通常の姿、番号1、倍率1）', '', '「充てん」は、外接する四角のうち絵がある割合です。0.6より小さい物は、四角で選ぶと誤りやすくなります。', '', '| 種類 | 範囲（x, y, 幅, 高さ） | 命中点 | 充てん | 離れた部分 | すき間 | 補助半径 | 光る位置（半径） | 点 |', '|---|---|---|---:|---:|---:|---:|---|---|']
    p += [f"| `{q['k']}` | {', '.join(map(str, q['box']))} | ({q['reach']['hit'][0]}, {q['reach']['hit'][1]}) | {f(q['reach']['fill'])} | {q['reach']['parts'] or '—'} | {q['reach']['holes'] or '—'} | {q['reach']['slim'] or '—'} | {(lambda l: f'{l[1][0]}：({l[1][1]}, {l[1][2]})、{l[1][3]}')(q['lights']) if q['lights'] else '—'} | {'、'.join(f'{n} ({x}, {y})' for n, x, y in q['anchors'])} |" for q in hh]
    p += ['', '光る位置は、その物が光る姿のうち代表の一つです。ほかの姿は `A.lights` で取れます。これまでの32件の値は [3.0-F の一覧](../object-art-phase3-0-f/SCALE_AND_CLASS.md) にあり、変わっていません。', '']
    return {'CATALOG.md': c, 'STATE_SPEC.md': s, 'SCALE_AND_CONTACT.md': g, 'PICKING_SPEC.md': p}


def docs():
    F = shared()
    with lab(args=F.SOFT) as page:
        d = F.ask(page, READ)
        if page.errors:
            raise SystemExit(page.errors[:3])
    return {k: '\n'.join(v) for k, v in build(d).items()}


def stale():
    return [k for k, t in docs().items() if not (ROOT / k).exists() or (ROOT / k).read_text(encoding='utf-8') != t]


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if '--check' in sys.argv:
        bad = stale(); print('古い資料：', bad or 'なし'); sys.exit(bool(bad))
    for k, t in docs().items():
        (ROOT / k).write_text(t, encoding='utf-8', newline='\n'); print(k, len(t))
