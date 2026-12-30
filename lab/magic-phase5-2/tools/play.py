"""実習を最初から画面だけで進める。外部URLの指定がなければ一時的なローカル配信。"""
import argparse
import functools
import http.server
import os
import threading
from contextlib import contextmanager
from pathlib import Path

from playwright.sync_api import sync_playwright

from viewport import WATCH_STORAGE

ROOT = Path(__file__).resolve().parents[3]
LAB = "lab/magic-phase5-2/"


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


@contextmanager
def serve(url):
    if url:
        yield url
        return
    handler = functools.partial(Handler, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/{LAB}"
        finally:
            server.shutdown()


def play(page, url, out, touch, full, extended):
    errors = []
    page.set_default_timeout(4500)
    page.add_init_script(WATCH_STORAGE)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("requestfailed", lambda req: errors.append(f"{req.failure} {req.url}"))
    page.on("response", lambda res: errors.append(f"{res.status} {res.url}") if res.status >= 400 else None)
    response = page.goto(url, timeout=30000)
    assert response.ok, response.status
    page.evaluate("document.fonts.ready")
    at = page.locator

    def shot(name):
        page.wait_for_timeout(500)
        page.screenshot(path=out / (name + ".jpg"), quality=90, scale="css")

    def press(*seq):
        for key in seq:
            if key.startswith("@"):
                key = "[data-id=" + key[1:] + "]"
            elif key.startswith(":"):
                key = "[data-w=" + key[1:] + "]"
            button = at(key)
            button.tap() if touch else button.click()
            assert not errors, errors

    def text(key, word):
        value = at(key).inner_text()
        assert word in value, (key, word, value, errors)

    def check_targets():
        misses = at("#actors button,#actors span").evaluate_all("""nodes=>nodes.filter(n=>{
          const r=n.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          return !n.closest('button').contains(hit);
        }).map(n=>n.textContent)""")
        assert not misses, misses

    def solved():
        text("#step", "達成")

    if full:
        press("#mode")
    n = 15 if full else 10
    assert at("[data-w]").count() == n
    check_targets()
    shot("class")
    press("#names", "[data-act=bread]")
    text(".answer", "返事がない")
    press("#close")
    if full:
        press("#condition", ":tera", "#fx")
    else:
        press("[data-act=stone]")
    text("#who", "5件")
    press(":ruf", "#cast")
    text("#message", "五つ")
    press("[data-act=demo]")
    text("#message", "あくび")
    press("[data-act=borrow]", "#names", "[data-tag=johanna]")
    assert not at("#actors .who").count()
    press(":ak", "#cast")
    solved()
    press("[data-act=w4]")
    check_targets()
    press("@liv", "[data-act=receive]", "#names", "[data-tag=oke]", ":som" if full else ":ruf", "#cast")
    text("#message", "オーケ")
    shot("voice")
    assert at(".calling").count() == 1
    press("#actors button:not(.calling)[data-id^=basket] >> nth=0")
    text("#message", "洗濯物")
    press(".calling", "#action", "[data-act=sign-liv]", "#action", "[data-act=sign-hegel]")
    text("#names", "7")
    press("@sock", ":vel", "#names")
    shot("book")
    press("[data-tag=liv]", "#cast")
    text("#message", "戻って")
    press("#again")
    text("#to", "行き先")
    press("#names", "[data-tag=oke]", "#cast")
    solved()
    check_targets()
    shot("delivery")
    press("[data-act=q2]")
    check_targets()
    press("@house1", ":ig", "#cast")
    text("#message", "油")
    press("@basin", "[data-answer=ig]")
    text(".answer", "霜")
    press("[data-answer=mira]")
    assert at("[data-w]").count() == n + 1
    press("@candle", ":mira")
    if not full:
        text("[data-letter=lumi]", "借りる")
    shot("choice")
    press("[data-letter=ig]", "@house1", "#cast")
    text("#message", "こげ")
    text("#progress", "0 / 9")
    press("#clear", "@house1", ":non", ":mira", "#cast")
    text("#message", "消えた")
    press("#retry", "[data-act=restore]")
    assert at("[data-w=mira]").count() == 1
    press("@candle", ":mira", "[data-letter=lumi]", "@house2", "#cast")
    text("#progress", "1 / 9")
    assert at("#timer").is_visible()
    press("#condition", ":non", ":ig")
    shot("condition")
    press("#cast")
    solved()
    text("#progress", "9 / 9")
    shot("village")
    if not full:
        assert not at("[data-w=lumi]").count()
    press("#clear", "#condition", ":mira", "#fx", ":non", ":mira", "#cast")
    text("#progress", "0 / 9")
    solved()
    press("@rock", ":mira", "@fin", "#cast", "#clear", "@fin", ":tor", "#cast")
    text("#message", "とおさない")
    press("#log")
    text("#paper", "写しの石")
    press("#close", "#names", "[data-tag=johanna]", ":ak", "#cast")
    text("#message", "とおい")
    press("#retry", "[data-act=reset]")
    assert at("[data-w]").count() == n
    if full:
        # 解読より先に、第一章の語だけで解く。
        press("#condition", ":non", ":lumi", "#fx", ":lumi", "#cast")
        solved()
        text("#progress", "9 / 9")
        assert not at("[data-w=mira]").count()
    else:
        # 実時間で一軒ずつ。じゅうぶんに早ければ九軒がそろう。
        press("@basin", "[data-answer=mira]", "@candle", ":mira", "[data-letter=lumi]")
        for i in range(1, 10):
            press(f"@house{i}", "#cast")
            text("#progress", f"{i} / 9")
        solved()
        if extended:
            press("#timer")
            before = at("#timer").inner_text()
            page.wait_for_timeout(2100)
            assert before == at("#timer").inner_text()
            press("#close")
            page.wait_for_function("()=>document.querySelector('#timer').hidden", timeout=35000)
            text("#progress", "0 / 9")
            solved()
    press("[data-room=w4]", "#retry", "[data-act=reset]")
    text("#names", "0")
    press("[data-room=w3]", "#retry", "[data-act=reset]")
    text("#goal", "いっぺん")
    assert not errors, errors
    print(out.name, response.status, n, "語から三室クリア、自由実験、やり直し、ページ・通信エラーなし", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--wait-expiry", action="store_true", help="実時間の期限と紙を開いた時の停止も確認")
    args = parser.parse_args()
    root = args.out.resolve()
    root.mkdir(parents=True, exist_ok=True)
    for key in ("TEMP", "TMP", "TMPDIR"):
        os.environ[key] = str(root)
    with serve(args.url) as url, sync_playwright() as pw, pw.chromium.launch(
        channel="msedge", args=["--disable-gpu"]
    ) as browser:
        print("Edge", browser.version, url, flush=True)
        for width, height, touch, full in [(1366, 768, False, False), (1024, 768, True, True)]:
            out = root / f"{width}x{height}"
            out.mkdir(exist_ok=True)
            with browser.new_context(viewport=dict(width=width, height=height), has_touch=touch) as ctx:
                page = ctx.new_page()
                try:
                    play(page, url, out, touch, full, args.wait_expiry)
                except Exception:
                    page.screenshot(path=out / "failed.png")
                    raise


if __name__ == "__main__":
    main()
