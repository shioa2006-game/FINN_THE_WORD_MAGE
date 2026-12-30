# 画面の予告の数字と、じっさいに うける痛みが 同じかを 本編の画面で たしかめる（Phase 4.5-C）
#   python -B tools/forecast.py [場面…] [--root 本編のフォルダー] [--shot 画像の置き場]
# 舞台に かかれた「こうげき 41 → フィン」「ぜんいんに 39」を 描画の文字から ひろい、相手が動く直前の数字で 痛みを 計算しなおして くらべる。
# 盤の札から 通常の速さで となえる。まもり・身がまえ・石などの へりかたも ふくむ。保存は しない。
import sys, os, argparse
from playwright.sync_api import sync_playwright
A = argparse.ArgumentParser(); A.add_argument('scene', nargs='*'); A.add_argument('--root', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); A.add_argument('--shot'); A = A.parse_args()
SC = {  # 相手・場所・一巡ごとの手（'breath' は 息をつく）
    'kage': ('kage', 'forest', [['gran'], 'breath', 'breath', ['non', 'gran'], 'breath', 'breath']),
    'small': ('kage', 'forest', [['non', 'gran'], ['non', 'gran'], 'breath', ['gran']]),
    'shika': ('shika', 'gorge', [['gran'], 'breath', 'breath', ['non', 'ig']]),
    'libra': ('libra', 'ruin2', [['gran'], 'breath', 'breath', 'breath']),
    'hino': ('hino', 'gorge', [['gran'], 'breath', 'breath', ['som']]),
    'axel': ('axel', 'court', [['som'], 'breath', ['non', 'ig'], ['gran'], 'breath']),
}
START = r"""async ([k, at]) => { const S = HV.newState(); S.exp = HV.gear.NEED[7]; S.words = HV.WORD_ORDER.slice(); S.step = 'zz'; S.phase = 'free'; S.eq = { staff: 'kashi', robe: 'tabi', charm: 'none' };
  Object.assign(S.f, { crossed: 1, ruinlit: 1, selAsk: 1, shikaTalk: 1, ami: 1, watchTip: 1 }); for (const q of ['kage', 'libra', 'shika', 'hino', 'axel']) S.beasts[q] = { w: 1, c: 1 };
  HV.noSave = true; S.place = at; HV.S = S; await HV.begin(S); for (let i = 0; i < 200 && HV.busy(); i++) await new Promise(r => setTimeout(r, 50)); HV.speed = 1;
  let told = null; window.ROWS = []; const C = CanvasRenderingContext2D.prototype, f0 = C.fillText; C.fillText = function (t, ...a) { const m = /^(?:強い )?(?:こうげき|ぜんいんに) (\d+)/.exec(t); if (m) told = +m[1]; return f0.call(this, t, ...a); };
  const B = HV.battle, act = B.enemyAct; B.enemyAct = (b, u) => { const it = u.intent, n = told, c = B.clone(b), st = act(b, u); if (it && (it.k === 'hit' || it.k === 'breath') && st) st.hits.filter(h => h.ev === 'hit').forEach(h => ROWS.push({ turn: b.turn, k: it.k, size: u.size - u.size0, zzz: u.t.drowsy ? 1 : 0, cold: u.t.cold ? 1 : 0, told: n, want: B.strike(c, B.get(c, h.id), n, {enemy:true}), dmg: h.dmg, to: h.id })); told = null; return st; };
  // 本編と同じく登場演出中の入力を止める。fighting は初手を受け取れる前に立つ。
  if (k === 'axel') { S.f.duelN = 1; S.side.duel = 2; }
  HV.hold(() => HV.fight.start(k === 'axel' ? { foes: ['axel'], solo: 1, noFlee: 0, noReward: 1 } : { foes: [k], noReward: 1, bgm: 'duel' })); }"""
READY = "()=>HV.world.fighting&&HV.bt&&!HV.bt.over&&!HV.busy()"; END = "()=>!HV.world.fighting||!!document.querySelector('#over [data-r]')"
bad = 0; n = 0; odd = 0
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='msedge')
    for name in A.scene or SC:
        foe, at, acts = SC[name]; p = b.new_page(viewport=dict(width=1280, height=720)); p.set_default_timeout(20000); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
        p.goto('file:///' + os.path.abspath(A.root).replace('\\', '/') + '/index.html'); p.wait_for_timeout(600); p.evaluate(START, [foe, at]); p.wait_for_function(READY); p.wait_for_timeout(300)
        for i, a in enumerate(acts, 1):
            if p.evaluate(END): break
            if A.shot: p.screenshot(path=f'{A.shot}/{name}_{i}.jpg', type='jpeg', quality=88)
            turn = p.evaluate('()=>HV.bt.turn')  # 重いときに 先へ進まないよう、狙い・言葉・巡の進みを ひとつずつ たしかめる
            if a == 'breath': p.click('[data-s=breath]')
            else:
                p.evaluate("()=>{const f=HV.battle.foes(HV.bt)[0];if(!HV.sp.who||HV.sp.who.id!==f.id)HV.onStage(f)}"); p.wait_for_function("()=>HV.sp.who&&HV.sp.who.id===HV.battle.foes(HV.bt)[0].id")
                for w in a: p.click(f'.tile[data-w={w}]')
                p.wait_for_function("a=>HV.sp.fx.join()===a", arg=','.join(a)); p.click('.cast')
            p.wait_for_function(f"t=>({END})()||(({READY})()&&HV.bt.turn>t)", arg=turn)
        R = p.evaluate('()=>ROWS'); n += len(R); o = sum(1 for r in R if r['size'] or r['zzz'] or r['cold']); odd += o; w = [r for r in R if r['want'] != r['dmg']] + ([] if o else ['状態の かわった一撃が ない']); bad += len(w) + len(errs)
        print('✗' if w or errs else '✓', name, f'{len(R)}撃', ' '.join(f"{r['turn']}巡{'+' if r['size'] > 0 else ''}{r['size'] or ''} 予告{r['told']}→{r['dmg']}" + ('' if r['want'] == r['dmg'] else f"（予告どおりなら {r['want']}）") for r in R), errs or ''); p.close()
    b.close()
ok = not bad; print('✓' if ok else '✗', f'予告と痛みの照合：{n}撃（うち 相手の状態が かわっていたもの {odd}）、ちがい {bad}件'); sys.exit(0 if ok else 1)
