"""第一章の教室と実習の比較。Edge でマウス・タッチを入力する。iPad 実機は別途確認。

python -B lab/magic-phase5-2-b/tools/compare.py --out tmp/phase5-2-b/compare-001
--url は公開した実習の URL。比較元の第一章は常に手元のファイルを配信する。
"""
import argparse
from contextlib import contextmanager
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import threading
import uuid

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
SIZES = [(1366, 768, False), (1024, 768, True), (820, 1180, True)]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class ClassroomServer(ThreadingHTTPServer):
    # 教室が同時に読む多数の描画スクリプトをローカル配信で取りこぼさない。
    request_queue_size = 128


@contextmanager
def local():
    serve = functools.partial(Handler, directory=str(ROOT))
    with ClassroomServer(("127.0.0.1", 0), serve) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            thread.join()


def watch(page):
    """画面ごとのエラーと通信失敗。実習の通し検査とも共用する。"""
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("requestfailed", lambda r: errors.append((r.url, r.failure)))
    page.on("response", lambda r: errors.append((r.url, r.status)) if r.status >= 400 else None)
    return errors


# 既存のプレイヤーの記録を使わず、教室と15語だけを再現する。
CLASSROOM = """async () => {
  HV.noSave = 1;
  HV.speed = 30;
  await HV.begin({...HV.newState(), phase:'free', step:'zz', place:'class',
    f:{sel:1,ami:1}, words:HV.WORD_ORDER.slice()});
  HV.speed = 1;
}"""

# 読み込み時の設定参照、例外を握りつぶす処理、キー列挙も検出する。
NO_STORAGE = """Object.defineProperty(window, 'localStorage', {get(){
  console.error('実習が localStorage を参照しました');
  throw Error('localStorage');
}})"""

# 現行の人物描画関数を通った実体を記録。スクリーンショットも別に残す。
DRAW = """() => {
  if (window.drawn) return drawn.clear();
  const seen = window.drawn = new Set(), draw = HV.castArt.draw;
  HV.castArt.draw = function(ctx, e, ...args) {
    const tip = draw.call(this, ctx, e, ...args);
    if (ctx.canvas.id === 'view' && e === HV.world.get(e.id)) seen.add(e.id);
    return tip;
  };
}"""

# 実際の人物を指して一語唱える。画面内の座標を入力に使い、ゲーム状態は結果のみ読む。
FIN = """() => {
  const g = HV.stage, b = g.body(HV.world.get('fin')), p = g.screen(b.cx,b.cy);
  return g.view.port ? [innerWidth-p.y,p.x] : [p.x,p.y];
}"""

# 縦向きでは論理画面が90度回転する。幅・高さは回転前、中央の当たり判定は回転後。
METRICS = """mode => {
  const all = [...document.querySelectorAll('#panel .tile')], port = HV.stage.view.port;
  const labels = {}, clipped = [], blocked = [];
  let minMargin = Infinity, narrowest;
  const width = r => port ? r.height : r.width, height = r => port ? r.width : r.height;
  const boxes = all.map(t => t.getBoundingClientRect());
  for (const [i,t] of all.entries()) {
    const w = t.dataset.w, r = boxes[i], o = HV.WORDS[w];
    const pt = document.elementFromPoint(r.x+r.width/2, r.y+r.height/2);
    if (!pt || !t.contains(pt) || r.left<0 || r.top<0 ||
        r.right>innerWidth || r.bottom>innerHeight) blocked.push(w);
    const name=t.querySelector('b'), gloss=t.querySelector('small');
    labels[w] = [name.textContent, gloss.textContent];
    if (name.textContent !== o.kana || gloss.textContent !== (o[mode] || '打ち消す'))
      throw Error(mode + ' ' + w + ' の札の表示が辞書と一致しません');
    for (const text of [name, gloss]) {
      const range=document.createRange();
      range.selectNodeContents(text);
      const a=range.getBoundingClientRect();
      const x=Math.min(a.left-r.left, r.right-a.right);
      const y=Math.min(a.top-r.top, r.bottom-a.bottom);
      const margin=port ? y : x;
      if (margin < minMargin) { minMargin=margin; narrowest=text.textContent; }
      if (Math.min(x,y)<-.5 || !a.width || !a.height) clipped.push(text.textContent);
    }
  }
  return {labels, clipped, blocked, port, rows:new Set(all.map(t=>t.offsetTop)).size,
    width:Math.min(...boxes.map(width)), height:Math.min(...boxes.map(height)),
    minMargin, narrowest, panel:height(document.querySelector('#panel').getBoundingClientRect())};
}"""


def check_panel(page, touch, prefix, count, reference=None):
    def press(selector):
        button = page.locator(selector)
        button.tap() if touch else button.click()

    def measure(mode):
        data = page.evaluate(METRICS, mode)
        assert len(data["labels"]) == count, (prefix, data)
        assert not data["blocked"], (prefix, mode, data)
        assert data["port"] == page.evaluate("innerHeight>innerWidth")
        if reference:
            base = reference[mode]["labels"]
            assert list(data["labels"])[:15] == list(base)
            assert all(data["labels"][w] == base[w] for w in base)
            assert not data["clipped"], (prefix, mode, data)
            if count == 15:
                for key in ("rows", "width", "height", "panel"):
                    assert abs(data[key] - reference[mode][key]) < .5, (prefix, mode, key, data[key])
        return data

    page.wait_for_function("n=>!HV.busy() && document.querySelectorAll('#panel .tile').length===n", arg=count)
    page.evaluate("document.fonts.ready")
    page.evaluate(DRAW)
    page.wait_for_function("()=>drawn.has('fin') && drawn.has('morten')")
    page.wait_for_timeout(400)
    page.screenshot(path=f"{prefix}.jpg", quality=90)
    result = {}
    for normal, negative, expr in (("cmd", "ncmd", "HV.sp.fx"), ("as", "nas", "HV.sp.who.sel")):
        condition = normal == "as"
        if condition:
            press("[data-sw=sel]")
        result[normal] = measure(normal)
        press(".tile[data-w=non]")
        result[negative] = measure(negative)
        if normal == "cmd":
            page.screenshot(path=f"{prefix}-non.jpg", quality=90)
        press(".tile[data-w=ami]")
        assert page.evaluate(expr) == ["non", "ami"]
        press("[data-s=clear]")
        for word in result[normal]["labels"]:
            if condition:
                press("[data-sw=sel]")
            press(f".tile[data-w={word}]")
            assert page.evaluate(expr) == [word], (prefix, normal, word)
            press("[data-s=clear]")
    x, y = page.evaluate(FIN)
    if touch:
        page.touchscreen.tap(x, y)
    else:
        page.mouse.click(x, y)
    page.wait_for_function("()=>HV.sp.who?.id==='fin'")
    press(".tile[data-w=ruf]")
    assert not page.evaluate("HV.world.get('fin').s.up")
    press("#panel .cast")
    page.wait_for_function("()=>HV.world.get('fin').s.up && !HV.busy()")
    page.screenshot(path=f"{prefix}-ruf.jpg", quality=90)
    if count == 16:
        # 16枚を出したまま、今ついた「うかぶ」を二人の名札で写す。
        press(".who [data-names]")
        assert page.locator("[data-tag]").count() == 4
        page.wait_for_timeout(350)
        page.screenshot(path=f"{prefix}-names.jpg", quality=90)
        press("[data-tag=fin]")
        press(".tile[data-w=mira]")
        if page.locator("[data-letter=ruf]").is_visible():
            press("[data-letter=ruf]")
        press(".to [data-names]")
        press("[data-tag=lotta]")
        assert page.evaluate("HV.sp.who.id==='fin' && HV.sp.to==='lotta'")
        # 直前のルフのログと、これから唱える文の翻訳欄を取り違えない。
        translation = page.locator("#panel .tr .ln").inner_text()
        assert all(w in translation for w in ("フィン", "ルフ", "ロッタ", "写す")), translation
        page.screenshot(path=f"{prefix}-mira.jpg", quality=90)
        press("#panel .cast")
        page.wait_for_function("""()=>!HV.busy() && HV.world.get('fin').s.up &&
            HV.world.get('lotta').s.up && HV.world.get('lotta').s.mira""")
    data = result["cmd"]
    print(f"{prefix.name}  {data['rows']}段  {data['width']:.1f} × {data['height']:.1f} px"
          f"  最小横余白 {min(d['minMargin'] for d in result.values()):.1f} px", flush=True)
    return result


def check(browser, url, out, size, reference=None):
    width, height, touch = size
    demo = reference is not None
    label = f"{width}x{height}-" + ("lab" if demo else "main")
    with browser.new_context(viewport=dict(width=width, height=height), has_touch=touch) as ctx:
        page = ctx.new_page()
        page.set_default_timeout(10000)
        errors = watch(page)
        if demo:
            page.add_init_script(NO_STORAGE)
        try:
            page.goto(url, timeout=60000)
            if not demo:
                page.evaluate(CLASSROOM)
            page.wait_for_selector("#app #view")
            resources = page.evaluate("""Array.from(document.querySelectorAll('script[src], link[rel=stylesheet]'),
                s=>new URL(s.src || s.href).pathname)""")
            for path in ("/js/ui.js", "/js/cast.js", "/js/stage.js", "/js/laws.js",
                         "/js/magic.js", "/js/play.js", "/css/style.css", "/css/academy.css"):
                assert any(p.endswith(path) for p in resources), (label, path)
            if demo:
                assert not any(p.endswith("/js/chars.js") for p in resources)
            assert page.evaluate("Boolean(HV.noSave)")
            data = check_panel(page, touch, out/f"{label}-15", 15, reference)
            result = {f"{label}-15": data}
            if demo:
                for selector in ("#where", '[data-lesson="10"]'):
                    button = page.locator(selector)
                    button.tap() if touch else button.click()
                result[f"{label}-16"] = check_panel(page, touch, out/f"{label}-16", 16, reference)
            assert not errors, (label, errors)
            return result
        except Exception:
            print(label, errors)
            page.screenshot(path=out/f"{label}-error.png")
            raise


def metrics_json(report):
    # 一つの表記を一行で比較できるようにし、Windowsでも改行を統一する。
    def encode(value):
        return json.dumps(value, ensure_ascii=False, separators=(",", ":"))

    entries = []
    for key, data in report.items():
        if isinstance(data, dict):
            rows = [f"    {encode(mode)}: {encode(row)}" for mode, row in data.items()]
            value = "{\n" + ",\n".join(rows) + "\n  }"
        else:
            value = encode(data)
        entries.append(f"  {encode(key)}: {value}")
    return "{\n" + ",\n".join(entries) + "\n}\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="検証出力先。省略時は tmp/phase5-2-b 配下に新設")
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--url", help="公開した実習室のURL")
    source.add_argument("--main-only", action="store_true", help="比較元の撮影だけ行う")
    args = parser.parse_args()
    out = (args.out or ROOT / "tmp/phase5-2-b" / f"compare-{uuid.uuid4().hex[:12]}").resolve()
    out.mkdir(parents=True, exist_ok=True)
    for key in ("TEMP", "TMP", "TMPDIR"):
        os.environ[key] = str(out)
    with local() as url, sync_playwright() as pw, pw.chromium.launch(channel="msedge") as browser:
        demo = args.url or url + "lab/magic-phase5-2-b/"
        report = {"edge": browser.version, "demo": None if args.main_only else demo}
        print(browser.version, report["demo"], out, flush=True)
        for size in SIZES:
            baseline = check(browser, url, out, size)
            report.update(baseline)
            if not args.main_only:
                report.update(check(browser, demo, out, size, next(iter(baseline.values()))))
            (out/"metrics.json").write_text(metrics_json(report), "utf8", newline="\n")


if __name__ == "__main__":
    main()
