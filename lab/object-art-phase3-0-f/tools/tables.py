"""制作の進捗一覧と、縮尺・接触点・分類・選ぶ形の表を、素材のコードから書き出す。数値を手で写さないための道具。
  python -B tools/tables.py        PROGRESS.md と SCALE_AND_CLASS.md を作り直す（10秒ほど）
台帳は art/catalog.js が元で、あとの工程で作った物は、その工程の join.js が「制作済み」に書き換える。いちばん新しい工程の画面を開いて読む。"""
import sys
from lab import lab, ROOT

READ = r'''() => { const A = ObjectArt, W = A.stage, KINDS = A.view.KINDS, name = k => W.NAMES[k] || k;
  // 絵として別の状態の数。大きさ・浮く高さ・影だけの姿は、同じ絵の変形なので数えない
  const looks = k => new Set(Object.keys(W.STATES[k]).map(st => { const f = W.flags(k, st), r = A.resolve(k, f.s, f); return r.state; }).filter(s => s !== 'normal' && !/shade|gone/.test(s))).size;
  const kinds = KINDS.map(k => { const q = A.reach(k, 1, { state: 'normal' }), T = A.kinds[k], S = A.SCALE[k]; return { k, name: name(k), size: A.size(k), scale: S.k, k265: A.scaleOf(k, 265), held: S.held || 0, src: S.src, why: S.why || '自然物は基準の大きさ。個体差は番号で付ける', mat: A.frost.MAT[A.frost.SPEC[k].mat].name, cls: A.ROLE[k], looks: looks(k), seeds: (T.seeds || []).length, unique: !!T.unique, reach: { pts: q.outline.length, simple: q.simple.length, holes: q.holes.length, parts: q.parts.length, clear: q.clear.length > 0, hit: q.hit, fill: q.fill, slim: q.slim, box: q.box }, touch: (A.CONTACT[k] || []).map((c, i) => ({ ...c, v: A.contactOf(k, i) })) }; });
  return { kinds, ledger: A.LEDGER.map(q => ({ ...q, cls: A.ROLE[q.id] || A.ROLE[q.base], variety: A.VARIETY[q.id] || 1 })), units: A.UNITS, cls: A.CLASS, frost: A.frost.MAT }; }'''
STATE = {'ice': '凍結', 'burnt': '焦げ', 'hurt': '割れ', 'light': '発光', 'wet': '水ぬれ', 'warm': '温かい', 'open': '開く', 'pale': '色が抜ける', 'bloom': '開花', 'dry': '乾き', 'lit': '点灯', 'off': '消灯', 'move': '動く', 'sleep': '眠る', 'hid': '隠れる', 'vine': 'つる', 'life': '目を覚ます', 'up': '浮遊', 'big': '巨大化'}
PLACE = {'battle': '戦闘', 'lounge': '談話室', 'ruin1': 'しずかな書庫', 'ruin2': '名のない間'}
MOTION = {'up', 'big'}  # 同じ絵の変形で済むもの
OTHER = [('魔法演出・場面と同時に決める物', 'Astra', 'puddle 水たまり、fluff わたげ、bubble シャボン玉、fountain 噴水、hooks 壁の鉤、fireplace 暖炉、windmill 風車、pond 池、forge 鍛冶の炉、river 谷川、bridge 石橋、slab 橋のかけら、nest 紙の巣、shadow7 影', 14), ('動物・魔法道具（人物・魔物扱い）', 'Astra', 'cow 牛、sheep ヒツジ、cat ネコ、stonecat ネコの石像、owl フクロウ、birds オシドリ、jarfrog びんのカエル、lion 石の獅子、portrait 肖像画、chainbook 眠る禁書、scarecrow かかし、door 眠る扉', 12), ('保留', '制作しない提案', 'rockfall 岩（描画も配置もない）', 1)]
BACK = [('広葉樹', '済み（3.0-B の `tree`）', 'C'), ('低木', '済み（しげみと共用。`role:\'scenery\'`）', 'C'), ('小石', '石の部品で作れる', 'D'), ('草むらと野花', '新規（株の形を数種類）', 'C・D'), ('シダ', '新規（鉢のシダと葉を共用。制作単位4と同時）', 'C・D'), ('つる植物', '新規（魔法のつるを Astra と共用）', 'D'), ('露店', '新規（村に2つ。前後に人物が立つ）', 'C')]


def main():
    with lab(url=(ROOT.parent / 'object-art-phase3-0-g' / 'index.html').as_uri()) as page:
        d = page.evaluate(READ)
        if page.errors:
            raise SystemExit(page.errors[:3])
    K, L = d['kinds'], d['ledger']; done, derive, new = ([q for q in L if q['work'] == w] for w in ('done', 'derive', 'new')); by = {q['k']: q for q in K}
    cls = lambda r: r['base'] + ''.join(f"（{'・'.join(PLACE[p] for p in r['at'])}では{c}）" for c in dict.fromkeys((r['at'] or {}).values()))
    look = lambda q: [s for s in q['states'].split() if s not in MOTION]
    # 基本形状・個体差・状態差分は、別々に数える。同じ形を使う登録は1つと数える
    shapes = sorted({q['base'] for q in done}); seeds = sum(1 if by[b]['unique'] else max(1, by[b]['seeds']) for b in shapes); looks = sum(by[b]['looks'] for b in shapes)
    n_new = len(new); v_rest = sum(q['variety'] for q in derive + new); s_rest = sum(len(look(q)) for q in derive + new)
    t = ['# 第一章のオブジェクト制作進捗', '', '`python -B tools/tables.py` が [art/catalog.js](art/catalog.js) の `A.LEDGER` から書き出した表です。あとの工程で作った物は、その工程の `join.js`（今は [3.0-G](../object-art-phase3-0-g/art/join.js)）が「制作済み」へ書き換えます。手で直さず、この道具で作り直してください。', '',
         '**これは 3.0-G までの記録です。** 残りの26件は [3.0-H](../object-art-phase3-0-h/README.md) で作り、58件すべてが制作済みになりました。今の一覧は [3.0-H の最終一覧](../object-art-phase3-0-h/CATALOG.md) です。', '',
         '元の台帳は [3.0-A の一覧](../object-art/OBJECT_LIST.md) です。本編の登録85件のうち、58件がこの担当の候補です。', '', '## 1. まとめ', '',
         '| 区分 | 登録の件数 |', '|---|---:|', f'| 制作済み・3.0-F の基準の適用まで完了 | **{len(done)}** |', f'| 今ある素材の部品から派生して作れる | {len(derive)} |', f'| 専用の形を新しく作る | {n_new} |', f'| **残り** | **{len(derive) + n_new}** |', f'| 担当候補の合計 | {len(L)} |', '',
         '「作る量」は、次の3つを別々に数えます。足し合わせた数に意味はありません。', '', '| | 基本形状 | 個体差（番号） | 状態差分 |', '|---|---:|---:|---:|', f'| 制作済み | {len(shapes)} | {seeds} | {looks} |', f'| 残り | {n_new}＋派生{len(derive)} | {v_rest} | {s_rest} |', '',
         f'- **基本形状**：別々に描いた形。登録{len(done)}件に対して{len(shapes)}なのは、`lamp` が街灯、`barrels` が樽、`roofkite` が凧、`oldlamp` が読書ランプの部品と同じ形を使うため', '- **個体差**：素材に見本として登録した番号（`seeds`）の数。物語の品は1つ。残りの分は、本編の1つの場面に同時に並ぶ数から決めた', '- **状態差分**：通常と違う絵の数。浮遊・巨大化・縮小・影だけの姿は、同じ絵の変形なので数えない。残りの分は見込み', '',
         '## 2. 制作済み', '', '| 登録 | 名前 | 基本形状 | 分類 | 材質（凍結） | 個体差 | 状態差分 |', '|---|---|---|---|---|---:|---:|']
    for q in done:
        b = by[q['base']]; own = q['id'] == q['base']; t.append(f"| `{q['id']}` | {q['name']} | {'専用' if own else '`' + q['base'] + '` と共用'} | {cls(q['cls'])} | {b['mat']} | {('1（物語の品）' if b['unique'] else b['seeds']) if own else '—'} | {b['looks'] if own else '—'} |")
    t += ['', '共用の行の「—」は、もとの形の行で数えています。', '', '## 3. 残り', '', '制作単位の番号は、[推奨制作順序](ROADMAP.md) の順番です。', '']
    for u, title in d['units'].items():
        rows = [q for q in L if q['unit'] == int(u) and q['work'] != 'done']
        if not rows:
            t += [f'### 単位{u}　{title}', '', 'すべて制作済みです。', '']; continue
        t += [f'### 単位{u}　{title}（{len(rows)}件）', '', '| 登録 | 名前 | 作り方 | 分類 | 個体差 | 状態差分（見込み） | 使う部品・注意 |', '|---|---|---|---|---:|---|---|']
        t += [f"| `{q['id']}` | {q['name']} | {'派生（`' + q['base'] + '`）' if q['work'] == 'derive' else '新規'} | {cls(q['cls'])} | {q['variety']} | {'・'.join(STATE[s] for s in look(q)) or '—'} | {q['note'] or '—'} |" for q in rows] + ['']
    t += ['## 4. この担当で作らないもの（27件）', '', '| 区分 | 担当 | 登録 | 件数 |', '|---|---|---|---:|'] + [f'| {a} | {b} | {c} | {n} |' for a, b, c, n in OTHER]
    t += ['', '橋のかけら（`slab`）は、形と材質を Opus、配置と橋の断面を Astra にする提案を 3.0-A から続けています。決まれば残りに1件加わります。', '', '## 5. 登録外の背景用素材（7組）', '', '選べない物なので、上の58件には含みません。', '', '| 素材 | 状況 | 分類 |', '|---|---|---|'] + [f'| {a} | {b} | {c} |' for a, b, c in BACK]
    t += ['', '針葉樹、岩壁、柵、建物の看板、本棚、机、長椅子、瓶、燭台、旗と幕は、建物や地形と一体なので背景に含めます。描き方の部品だけ `A.matter` から使えます。', '']
    (ROOT / 'PROGRESS.md').write_text('\n'.join(t), encoding='utf-8', newline='\n')

    f = lambda v: f'{v:.2f}'
    s = ['# 縮尺・接触点・分類・選ぶ形の一覧', '', '`python -B tools/tables.py` が [art/catalog.js](art/catalog.js) と [art/reach.js](art/reach.js) から書き出した表です。考え方は [PRODUCTION_GUIDE.md](PRODUCTION_GUIDE.md) にあります。', '', '## 1. 推奨倍率', '', '`ObjectArt.scaleOf(種類, 人物の高さ)` が返す値です。本編の人物は高さ274、3.1・3.2 の145%は265です。', '', '| ID | 名前 | 本編274 | 145%（265） | 手に持つとき（274） | 決めた段階 | 根拠 |', '|---|---|---:|---:|---:|---|---|']
    s += [f"| `{q['k']}` | {q['name']} | {f(q['scale'])} | {f(q['k265'])} | {f(q['held']) if q['held'] else '—'} | {q['src']} | {q['why']} |" for q in K]
    s += ['', '## 2. 体がふれる所', '', '高さは、フィンの背丈を100としたときの値です。目安の体の位置：足首14、ひざ26、手40、腰骨45、腰53、ひじ58、肩68、目82。', '', '「動作」は 2.10 の実際の動作で確かめたもの、「仮」は立ち姿と目盛りで確かめただけのものです。', '', '| ID | 所 | 使い方 | ねらい | 結果 | 確かめ方 |', '|---|---|---|---:|---:|---|']
    s += [f"| `{q['k']}` | {c['part']} | {c['use']} | {round(c['body'][0] * 100)}〜{round(c['body'][1] * 100)} | {c['v'] * 100:.1f} | {'動作' if c['by'] == 'motion' else '仮'} |" for q in K for c in q['touch']]
    s += ['', '## 3. 分類', '', '| 分類 | 役割 | 推奨画質 | 個体差 | 作り方 |', '|---|---|---:|---|---|'] + [f"| {k} | {v['name']} | {v['lod']} | {v['seeds']} | {v['note']} |" for k, v in d['cls'].items()]
    s += ['', '| ID | 既定 | 場所での例外 | 背景として使うとき |', '|---|---|---|---|'] + [f"| `{q['k']}` | {q['cls']['base']} | {'、'.join(f'{PLACE[p]}では{c}' for p, c in q['cls']['at'].items()) or '—'} | {q['cls'].get('scenery') or '—'} |" for q in K]
    s += ['', f'残り{len(derive) + n_new}件の分類は [PROGRESS.md](PROGRESS.md) にあります。', '', '## 4. 選ぶ形', '', '`ObjectArt.reach(種類, 1, { state: \'normal\' })` の値です。「充てん」は、外接する四角のうち実際に絵がある割合です。0.6より小さい物は、四角で選ぶと誤りやすくなります。', '', '| ID | 命中点 | 充てん | 輪郭の点 | 簡略の点 | すき間 | 離れた部分 | 硝子ごし | 細い物の補助 |', '|---|---|---:|---:|---:|---:|---:|---|---:|']
    s += [f"| `{q['k']}` | ({int(q['reach']['hit'][0])}, {int(q['reach']['hit'][1])}) | {f(q['reach']['fill'])} | {q['reach']['pts']} | {q['reach']['simple']} | {q['reach']['holes'] or '—'} | {q['reach']['parts'] or '—'} | {'あり' if q['reach']['clear'] else '—'} | {q['reach']['slim'] or '—'} |" for q in K]
    (ROOT / 'SCALE_AND_CLASS.md').write_text('\n'.join(s) + '\n', encoding='utf-8', newline='\n')
    print(f'制作済み{len(done)} 派生{len(derive)} 新規{n_new}　形{len(shapes)} 個体{seeds} 状態{looks}　残りの個体{v_rest} 状態{s_rest}')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); main()
