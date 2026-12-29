"""本編の4ファイルに、Phase 4.3 の接続だけを差し込んだ写しを gallery/host/ に作る。研究室はこの写しで動く（本編は書き換えない）。
差し込む行がそのまま、本編へ統合するときの変更点になる。
  python -B tools/host.py           写しを作り直す
  python -B tools/host.py --check   いまの本編と写しが合っているか調べる
  python -B tools/host.py --diff    本編との差分を表示する"""
import difflib
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[1]
MAIN = LAB.parents[1] / 'js'
OUT = LAB / 'gallery' / 'host'

# (ファイル, 本編の行の一部, 置き換え後)。1か所にだけ当たることを確かめてから置き換える
EDITS = [
    # ---- 状態変化：描画の入口 ----
    ('stage.js', "    const tn = tintOf(e,view); if (!tn) art(g, e, t,false,view); else {",
     "    // Phase 4.3：状態の見た目は MagicArt が、体の奥・体の面・体の手前に分けて一度に描く。\n"
     "    const K=window.MagicArt, kit=!!K?.on&&K.takes(e);\n"
     "    if(kit){\n"
     "      K.wear(g,e,{view,t,w:b[0],h:b[1],k,lift:(e._h||0)/k,paint:q=>art(q,e,t,false,view)});\n"
     "      HV.magic.anchor(g,e);\n"
     "      g.restore();\n"
     "      if (s.sleep && !e.down && ((t * 60 | 0) % 70) === (e.x | 0) % 70) HV.fx.add('zzz', G.box(e).x + b[0] * k * .3, G.box(e).y - b[1] * k, { vy: -34, life: 1.8, col: '#f0f2ff' });\n"
     "      return;\n"
     "    }\n"
     "    const tn = tintOf(e,view); if (!tn) art(g, e, t,false,view); else {"),
    ('stage.js', "    O.begin();lights.clear();", "    O.begin();lights.clear();window.MagicArt?.begin(W,t);"),
    # ---- 着弾：効果音のあと、専用の絵があればそちらへ ----
    ('fx.js', "if(HV.plates?.impact(ev,e))return;", "if(window.MagicArt?.on&&MagicArt.impact(ev,e))return;if(HV.plates?.impact(ev,e))return;"),
    ('fx.js', "HV.magic.reset(); HV.plates?.clearEffects();", "HV.magic.reset(); HV.plates?.clearEffects(); window.MagicArt?.clearHits();"),
    ('plates.js', "  function finish(c){\n    const G=H.stage;", "  function finish(c){\n    const G=H.stage;\n    window.MagicArt?.finish(c,G.t);"),
    # ---- 発動と飛翔 ----
    ('magic.js', "    const line = stroke = {who, w, targets, neg, u:0};", "    const K = window.MagicArt?.on && window.MagicArt.trail && window.MagicArt;\n    const line = stroke = {who, w, targets, neg, u:0, t0:H.stage.t, at:H.stage.t};"),
    ('magic.js', "      line.u = i / 10;", "      line.u = i / 10; line.step = H.stage.t - line.at; line.at = H.stage.t;"),
    ('magic.js', "    stroke = null;\n    targets.forEach(target => {", "    stroke = null;\n    if (K) { K.arrive(line, H.stage.t); return; }\n    targets.forEach(target => {"),
    ('magic.js', "    if (!stroke) return;\n    const {who, w, targets, neg, u} = stroke, G = H.stage;",
     "    if (!stroke) return;\n    const {who, w, targets, neg, u} = stroke, G = H.stage;\n    const K = window.MagicArt?.on && window.MagicArt.trail && window.MagicArt;"),
    ('magic.js', "    const col = pigment[w], pulse = Math.min(1, u*5), a = H.opts.calm ? .35 : 1;",
     "    if (K) { K.trail(c, stroke, x, y, G.t); return; }\n    const col = pigment[w], pulse = Math.min(1, u*5), a = H.opts.calm ? .35 : 1;"),
    ('magic.js', "    const kind=paint[ev]; if(!kind || !b) return;", "    if(window.MagicArt?.on && MagicArt.impact(ev,b)) return;\n    const kind=paint[ev]; if(!kind || !b) return;"),
]
FILES = sorted({f for f, *_ in EDITS})


def build(name):
    text = (MAIN / name).read_text(encoding='utf-8')
    for f, old, new in EDITS:
        if f != name:
            continue
        if text.count(old) != 1:
            sys.exit(f'{name}: 差し込む場所が {text.count(old)} か所見つかった → {old[:70]}')
        text = text.replace(old, new)
    return text


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    OUT.mkdir(parents=True, exist_ok=True)
    bad = 0
    for name in FILES:
        text = build(name)
        if '--diff' in sys.argv:
            a = (MAIN / name).read_text(encoding='utf-8').splitlines()
            print('\n'.join(difflib.unified_diff(a, text.splitlines(), 'js/' + name, 'js/' + name + '（4.3 接続後）', lineterm='', n=1)))
        elif '--check' in sys.argv:
            f = OUT / name
            same = f.exists() and f.read_text(encoding='utf-8') == text
            bad |= not same
            print('一致' if same else '古い。python -B tools/host.py を動かす', name)
        else:
            (OUT / name).write_text(text, encoding='utf-8', newline='\n')
            print('作成', name)
    sys.exit(bad)
