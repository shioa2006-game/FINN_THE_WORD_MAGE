"""採用済み087の右手だけを、原画に公開APIを追加せず制作室で使う。既定は照合のみ。"""
import argparse
from pathlib import Path

lab = Path(__file__).resolve().parents[1]
source = (lab / 'study/writing.js').read_text('utf-8')
target = lab / 'studio/winter/grip087.js'


def section(start, end):
    a = source.index(start)
    return source[a:source.index(end, a)]


def generate():
    # 087の登録、腕と文字の描画、バックバッファは含めない。
    return ("""/* tools/grip087.py --write で study/writing.js から抽出。制作室専用。 */
(() => {
  'use strict';
  const {path:p,ellipse:e,at,clip,linear:lg,radial:rg}=window.HandStudy;
""" + section("  const outline=", "  function cuff(")
        + section("  // 金の縁", "  register('087'")
        + """  Studio.winter.grip087=(g,x,y,scale,tilt,press,rest)=>{
"""
        + section("    at(g,x,y,scale,tilt", "  },182/276)")
        + """  };
})();
""")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    if args.write:
        target.write_bytes(generate().encode('utf-8'))
    if target.read_text('utf-8') != generate():
        raise SystemExit('087と抜粋の差分を確認してから --write で更新してください。')
    print('087の右手・金ペン・袖・描画順が原画と一致')
