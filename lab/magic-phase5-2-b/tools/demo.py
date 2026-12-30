"""授業一覧から見本を再生。採点・生徒側への持ち越し・紙の途中での中断も調べる。"""
import argparse
import os
from pathlib import Path
import uuid
from playwright.sync_api import sync_playwright
from compare import ROOT, NO_STORAGE, local, watch


def run(browser, url, out):
    with browser.new_context(viewport={"width":1024, "height":768}, has_touch=True) as ctx:
        page = ctx.new_page()
        page.set_default_timeout(12000)
        errors = watch(page)
        page.add_init_script(NO_STORAGE)
        page.goto(url, timeout=60000)
        page.wait_for_selector("#panel .tile")
        page.evaluate("HV.speed=8")
        def press(sel):
            page.locator(sel).tap()

        def go(n):
            press("#where")
            press(f"[data-lesson='{n}']")

        def shot(name):
            page.screenshot(path=out / f"{name}.jpg", quality=91)

        def goal():
            return page.evaluate("!!HV.lessons[HV.practice.number-1].test()")

        def start(n):
            go(n)
            assert not goal()
            press("#show")

        try:
            for n in range(1,11):
                start(n)
                page.wait_for_selector("#demo.end")
                assert goal() == (n != 10), (n, page.locator("#log").inner_text())
                assert not page.locator("#lesson.done").count()
                if n == 8:
                    shot("teacher")
                    assert len(page.locator("#log .ln").all()) == 2
                    assert "ルミ" in page.locator("#log .ln").first.inner_text()
                press("#stop")
                assert not goal()
                assert page.evaluate("!HV.play.undo.length && !HV.S.casts && !HV.sp.who && !HV.sp.fx.length")
                assert not errors, errors
                print(f"お手本 {n}、状態と採点の分離 OK", flush=True)
            page.evaluate("HV.speed=2")
            for n, selector in [(3,"[data-tag=lotta]"), (7,"[data-letter=ig]"), (8,"[data-cond=sil]")]:
                start(n)
                page.wait_for_selector(selector)
                assert page.evaluate("!document.querySelector('#demo').inert")
                press("#stop")
                assert not page.locator("#over.on").count()
                assert page.evaluate("!HV.practice.demo")
            go(1)
            press("#hint")
            a = page.locator("#bubs").inner_text()
            press("#hint")
            assert a != page.locator("#bubs").inner_text()
            press("#skip")
            assert page.evaluate("HV.practice.number === 2 && !HV.practice.demo")
            press("[data-k=book]")
            page.wait_for_selector("#over .words")
            press("[data-tb=log]")
            press("#over .x")
            # 自分で組みかけた文を失わず再生を中断できる。停止中は次の札へ進まない。
            go(5)
            press(".who [data-names]")
            press("[data-tag=fin]")
            press(".tile[data-w=vel]")
            press("#show")
            press("#pause")
            page.wait_for_timeout(2500)
            assert page.evaluate("!HV.sp.who")
            press("#pause")
            page.wait_for_function("HV.sp.who?.id === 'book'")
            press("#stop")
            assert page.evaluate("HV.sp.who?.id==='fin' && HV.sp.fx.join()==='vel'")
            assert "名札" in page.locator(".who .pt").inner_text()
            assert not errors, errors
            print("紙を開いた途中での中断、ヒント2段、スキップ、魔法書 OK", flush=True)
        except Exception:
            shot("teacher-error")
            print(errors[:5],page.locator("#app").inner_text(),flush=True)
            raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url")
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    out = (args.out or ROOT / "tmp/phase5-2-b" / f"demo-{uuid.uuid4().hex[:12]}").resolve()
    out.mkdir(parents=True, exist_ok=True)
    for k in ("TEMP","TMP","TMPDIR"):
        os.environ[k] = str(out)
    with local() as base, sync_playwright() as pw, pw.chromium.launch(channel="msedge") as browser:
        print(out,browser.version,flush=True)
        run(browser, args.url or base + "lab/magic-phase5-2-b/", out)
