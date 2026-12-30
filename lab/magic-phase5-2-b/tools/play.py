"""専用の Edge で全10題をマウス・タッチで進める。--url を省くとローカル配信。"""
import argparse
from contextlib import nullcontext
import os
from pathlib import Path
import time
import uuid

from playwright.sync_api import sync_playwright

from compare import NO_STORAGE, ROOT, local, watch


def play(page, url, out, touch, expiry):
    errors = watch(page)
    page.set_default_timeout(8000)
    page.add_init_script(NO_STORAGE)
    page.goto(url, timeout=60000)
    page.wait_for_selector("#panel .tile")
    page.evaluate("document.fonts.ready")
    # 待ち時間だけ短縮する。選択・詠唱・リセットに内部関数を呼ばない。
    page.evaluate("HV.speed = 6")
    at = page.locator

    def press(*seq):
        for op in seq:
            if op.startswith("@"):
                # 本編の絵の中心を画面の CSS px に直し、座標を実際に押す。
                page.wait_for_function("id => HV.stage.order.includes(HV.world.get(id))", arg=op[1:])
                x, y = page.evaluate("""id => {
                  const g=HV.stage, {cx,cy}=g.body(HV.world.get(id)), p=g.screen(cx,cy);
                  return [p.x,p.y];
                }""", op[1:])
                if touch:
                    page.touchscreen.tap(x, y)
                else:
                    page.mouse.click(x, y)
            else:
                b = at(f".tile[data-w={op[1:]}]" if op.startswith(":") else op)
                b.tap() if touch else b.click()
            assert not errors, (op, errors)

    def cast(*seq):
        press(*seq)
        assert at(".cast").get_attribute("data-no") == "", (seq, at(".tr").inner_text())
        press(".cast")
        page.wait_for_function("!HV.busy() && !HV.sp.fx.length")
        assert not errors, (seq, errors)

    def state(actor, key):
        return page.evaluate("([id,key]) => HV.world.get(id).s[key]", [actor, key])

    def shot(name):
        page.wait_for_timeout(400)
        page.screenshot(path=out / f"{name}.jpg", quality=90)

    def done(n, *extra):
        assert at("#lesson.done").count(), (n, at("#where").inner_text(), at("#log").inner_text())
        if n < 10:
            press("#more")
            assert not at("#lesson.done").count()
            for seq in extra:
                cast(*seq)
            assert at("#lesson.done").count(), (n, "応用", at("#where").inner_text(), at("#log").inner_text())
            press("#next")
            if n != 9:
                press("#stop")
            page.wait_for_selector("#demo", state="hidden")
            assert not at("#lesson.done").count()
        print(f"実習{n}を確認", flush=True)

    def count(n):
        assert at(".tiles .tile").count() == n, at(".tiles").inner_text()

    try:
        count(15)
        if touch:
            press("#where", '[data-mode="10"]')
        words = 10 if touch else 15
        count(words)
        assert at(".tile[data-w=tera]").count() == (not touch)
        if not touch:
            cast("@book", ":tera")
            assert state("book", "stone") and not at("#lesson.done").count()
            press("#retry")
            assert not state("book", "stone")
        cast("@book", ":ruf")
        assert state("book", "up")
        done(1, ("@cup", ":ruf"))

        cast(".who [data-sw=sel]", ":sil", ".box.fx", ":ruf")
        assert state("p1", "up") and state("p2", "up")
        done(2, ("[data-k=multi]", "@p1", "@p2", ":ak"))

        def name(tag):
            press(".who [data-names]")
            assert at("[data-tag]").count() == 4
            press(f"[data-tag={tag}]")

        name("lotta")
        cast(":ruf")
        assert state("lotta", "up")
        done(3, (".who [data-names]", "[data-tag=nils]", ":ruf"))
        # 条件だと二人とも現れ、「ニルスだけ」は達成できない。
        cast(".who [data-sw=sel]", ":nil", ".box.fx", ":non", ":nil")
        assert not state("nils", "hid") and not state("lotta", "hid")
        assert not at("#lesson.done").count()
        press("#retry")
        assert state("nils", "hid") and state("lotta", "hid")
        name("nils")
        cast(":non", ":nil")
        assert not state("nils", "hid")
        done(4, (".who [data-names]", "[data-tag=lotta]", ":non", ":nil"))

        press("@book", ":vel", ".to [data-names]")
        shot("name")
        cast("[data-tag=lotta]")
        done(5, ("@cup", ":vel", ".to [data-names]", "[data-tag=nils]"))

        count(words + 1)
        cast("@book", ":mira", "@cup")
        assert state("book", "up") and state("cup", "up") and state("cup", "mira")
        # 成功後も続けられる。消去と取り消しを往復し、写しと元の字を比較。
        page.wait_for_timeout(400)
        cast("@cup", ":non", ":mira")
        assert state("book", "up") and not state("cup", "up")
        press("[data-s=undo]")
        assert state("cup", "up") and state("cup", "mira")
        done(6, ("@book", ":mira", ".to [data-names]", "[data-tag=lotta]"))

        press("@candle", ":mira")
        shot("choose")
        cast("[data-letter=ig]", "@cup")
        assert state("cup", "fire") and not state("cup", "light")
        assert not at("#lesson.done").count()
        press("#retry")
        cast("@candle", ":mira", "[data-letter=lumi]", "@cup")
        assert not state("cup", "fire") and state("cup", "light")
        done(7, ("@candle", ":mira", "[data-letter=lumi]", "@book"))

        press("@lamp", ":mira", "[data-condition]", "[data-cond=sil]", "[data-accept]")
        shot("group")
        cast()
        for actor in ("p1", "p2"):
            assert state(actor, "light") and state(actor, "mira")
        assert not state("lamp", "mira")
        # ミラ自体を条件に使う。写しだけを一括消去し、ランプは光ったまま。
        cast(".who [data-sw=sel]", ":mira", ".box.fx", ":non", ":mira")
        assert not state("p1", "light") and not state("p2", "light") and state("lamp", "light")
        # 先にランプにルフを加え、その字を草木へ渡す。
        done(8, ("@lamp", ":ruf"),
             (":mira", "[data-letter=ruf]", "[data-condition]", "[data-cond=sil]", "[data-accept]"))

        assert not at(".tile[data-w=tera]").count()
        cast("@stone", ":mira", "@cup")
        assert state("cup", "stone") and not at(".tile[data-w=tera]").count()
        done(9, ("@stone", ":mira", "@book"))

        count(words + 1)
        if expiry:
            page.evaluate("HV.speed = 1")
        cast("@lamp", ":mira", "@stone")
        start = time.monotonic()
        assert state("stone", "light") and not at("#lesson.done").count()
        cast("@stone", ":ruf")
        assert state("stone", "up")
        done(10)
        shot("final")
        # 元の性質と、あとから自分で足した字は残る。
        if expiry:
            page.wait_for_function("!HV.world.get('stone').s.mira", timeout=65000)
            seconds = time.monotonic() - start
            assert seconds >= 43, seconds
            assert at("#lesson.done").count()
            print(f"詠唱後 {seconds:.1f} 秒で光の写しが消え、達成は残った。", flush=True)
        else:
            cast("@stone", ":non", ":mira")
        assert state("stone", "up") and state("stone", "stone") and not state("stone", "light")
        if not touch:
            press("#retry")
            cast("@stone", ":lumi", ":ruf")
            assert not state("stone", "mira")
            done(10)
        assert not errors, errors
        print(f"{words}語　全10題と応用9題、名札、消去、取り消し、再挑戦、自由実験を確認。エラー0", flush=True)
    except Exception:
        print(errors, page.evaluate("document.body.innerText"), flush=True)
        page.screenshot(path=out / "error.png")
        raise


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--url", help="実習トップの公開URL")
    parser.add_argument("--expiry", action="store_true", help="PCで光の写しが消えるまで実時間で待つ")
    args = parser.parse_args()
    out = (args.out or ROOT / "tmp/phase5-2-b" / f"play-{uuid.uuid4().hex[:12]}").resolve()
    out.mkdir(parents=True, exist_ok=True)
    for key in ("TEMP", "TMP", "TMPDIR"):
        os.environ[key] = str(out)
    source = nullcontext() if args.url else local()
    with source as base, sync_playwright() as pw, pw.chromium.launch(channel="msedge") as browser:
        url = args.url or base + "lab/magic-phase5-2-b/"
        print(url, browser.version, out, flush=True)
        for width, touch in [(1366, False), (1024, True)]:
            with browser.new_context(viewport={"width": width, "height": 768}, has_touch=touch) as ctx:
                play(ctx.new_page(), url, out / str(width), touch, args.expiry and not touch)


if __name__ == "__main__":
    main()
