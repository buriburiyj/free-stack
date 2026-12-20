#!/usr/bin/env python3
"""free-stack 라이브/로컬 검증 — Playwright(headless Chromium).

사용:
  python3 scripts/verify.py --base https://yjun-free-stack.pages.dev/ --shots shots_live
  python3 scripts/verify.py --base http://127.0.0.1:8788/ --shots shots_local --serve public
"""
import argparse
import functools
import http.server
import json
import socketserver
import sys
import threading
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent

results = []


def check(name, cond, extra=""):
    results.append({"name": name, "ok": bool(cond), "extra": str(extra)[:500] if extra != "" else ""})
    print(("PASS " if cond else "FAIL ") + name + ((" — " + str(extra)[:300]) if extra != "" and not cond else ""))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(directory):
    handler = functools.partial(Quiet, directory=directory)

    class S(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

    srv = S(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port


def http_get(url, timeout=20):
    req = urllib.request.Request(url, headers={"User-Agent": "free-stack-verify/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.status, r.read().decode("utf-8", "replace")


def http_req(url, method="GET", data=None, headers=None, timeout=20):
    h = {"User-Agent": "free-stack-verify/1.0"}
    if headers:
        h.update(headers)
    req = urllib.request.Request(url, data=data, headers=h, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, dict(r.headers), r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read().decode("utf-8", "replace")


def overflow(page):
    return page.evaluate(
        "()=>Math.max(document.documentElement.scrollWidth, document.body?document.body.scrollWidth:0) - window.innerWidth"
    )


def attach(page, bucket):
    page.on("console", lambda m: bucket["console"].append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: bucket["pageerror"].append(str(e)))
    page.on("requestfailed", lambda r: bucket["failed"].append(r.url + " :: " + str(r.failure)))


def new_bucket():
    return {"console": [], "pageerror": [], "failed": []}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="https://yjun-free-stack.pages.dev/")
    ap.add_argument("--shots", default=str(ROOT / "shots"))
    ap.add_argument("--serve", default="")
    ap.add_argument("--live-api", action="store_true", help="also run non-mutating checks against the real /api/subscribe")
    args = ap.parse_args()

    if args.serve:
        srv, port = serve(str((ROOT / args.serve).resolve()))
        base = f"http://127.0.0.1:{port}/"
        print("local server:", base)
    else:
        base = args.base if args.base.endswith("/") else args.base + "/"
        srv = None

    shots = Path(args.shots)
    shots.mkdir(parents=True, exist_ok=True)

    # ---------- static/SEO probes ----------
    if not args.serve or args.live_api:
        try:
            st, body = http_get(base)
            check("http index 200", st == 200 and "free-stack" in body, st)
            for key in ['rel="canonical"', 'property="og:title"', 'property="og:image"', 'name="twitter:card"', "application/ld+json"]:
                check(f"html has {key}", key in body)
            st, robots = http_get(base + "robots.txt")
            check("robots.txt 200 + sitemap", st == 200 and "Sitemap:" in robots, robots[:120])
            st, sm = http_get(base + "sitemap.xml")
            check("sitemap.xml 200 + loc", st == 200 and "<loc>" in sm, sm[:120])
            st, _ = http_get(base + "og-image.png")
            check("og-image.png 200", st == 200, st)
            st, _ = http_get(base + "assets/data.js")
            check("assets/data.js 200", st == 200, st)
        except Exception as e:
            check("static/SEO probes", False, repr(e))

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox"])

        # ================= DESKTOP =================
        ctx = browser.new_context(locale="ko-KR", viewport={"width": 1280, "height": 900})
        ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=base.rstrip("/"))
        sub_mock = {"mode": "ok_pending", "requests": []}

        def route_sub(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204)
                return
            try:
                body = json.loads(route.request.post_data or "{}")
            except Exception:
                body = {}
            sub_mock["requests"].append(body)
            mode = sub_mock["mode"]
            if mode == "abort":
                route.abort()
                return
            if mode == "ok_pending":
                route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "subscribed": True, "welcome": "pending_no_key", "updated": False}))
            elif mode == "ok_sent":
                route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "subscribed": True, "welcome": "sent", "updated": False}))
            elif mode == "ok_failed":
                route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "subscribed": True, "welcome": "failed", "updated": False}))
            elif mode == "err_upstream":
                route.fulfill(status=502, content_type="application/json", body=json.dumps({"ok": False, "error": "upstream_unreachable"}))
            elif mode == "err_email":
                route.fulfill(status=400, content_type="application/json", body=json.dumps({"ok": False, "error": "invalid_email"}))
            else:
                route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "welcome": "pending"}))
        ctx.route("**/api/subscribe", route_sub)

        page = ctx.new_page()
        b = new_bucket()
        attach(page, b)
        page.goto(base, wait_until="networkidle")
        page.wait_for_selector("#catalog-grid .card", timeout=15000)

        # hero + meta
        check("desktop title ko", "0원 풀스택 조합기" in page.title(), page.title())
        check("hero stat items=36", page.inner_text("#stat-items").strip() == "36", page.inner_text("#stat-items"))
        check("hero stat cats=5", page.inner_text("#stat-cats").strip() == "5")
        check("hero stat presets=4", page.inner_text("#stat-presets").strip() == "4")
        check("overflow desktop initial == 0", overflow(page) <= 0, overflow(page))
        page.screenshot(path=str(shots / "desktop_01_hero.png"), full_page=False)

        # ---------- builder ----------
        check("builder default preset ai pressed", page.get_attribute('#preset-row [data-preset="ai"]', "aria-pressed") == "true")
        check("builder 6 slots", page.locator("#stack-slots .slot").count() == 6, page.locator("#stack-slots .slot").count())
        check("builder cost ₩0", page.inner_text(".cost").strip() == "₩0")
        code0 = page.inner_text("#code-view")
        check("ai wrangler has d1 binding", 'name = "my-ai-app"' in code0 and "[[d1_databases]]" in code0, code0[:120])
        check("ai slots include Groq+Gemini", "Groq" in page.inner_text('#stack-slots [data-slot="ai"]') and "Gemini" in page.inner_text('#stack-slots [data-slot="ai"]'))
        check("ai extras has Oracle+R2 default", "Oracle Cloud Always Free" in page.inner_text("#stack-extras") and "Cloudflare R2" in page.inner_text("#stack-extras"))
        page.locator("#builder").scroll_into_view_if_needed()
        page.screenshot(path=str(shots / "desktop_02_builder.png"), full_page=False)

        # tabs
        page.click('#starter-tabs [data-file="env"]')
        check("env tab content", "GROQ_API_KEY=" in page.inner_text("#code-view") and "RESEND_API_KEY=" in page.inner_text("#code-view"))
        page.click('#starter-tabs [data-file="arch"]')
        arch0 = page.inner_text("#code-view")
        check("arch tab content", "아키텍처" in arch0 and "월 비용: ₩0" in arch0 and "요청 흐름" in arch0, arch0[:120])
        page.click('#starter-tabs [data-file="wrangler"]')

        # copy active
        page.click("#copy-active")
        page.wait_for_timeout(300)
        clip = page.evaluate("()=>navigator.clipboard.readText()")
        check("copy-active puts wrangler in clipboard", clip == code0, clip[:80])
        check("copy status shows 복사됨", "복사됨" in page.inner_text("#copy-status"), page.inner_text("#copy-status"))
        page.click("#copy-all")
        page.wait_for_timeout(300)
        clip_all = page.evaluate("()=>navigator.clipboard.readText()")
        check("copy-all includes 3 files", "// ===== wrangler.toml =====" in clip_all and "// ===== .env.example =====" in clip_all and "// ===== ARCHITECTURE.md =====" in clip_all, clip_all[:100])

        # preset saas + alwaysOn
        page.click('#preset-row [data-preset="saas"]')
        check("saas default db supabase", "Supabase Free" in page.inner_text('#stack-slots [data-slot="database"]'))
        check("saas auth supabase-auth", "Supabase Auth" in page.inner_text('#stack-slots [data-slot="auth"]'))
        check("saas limits mention 1주", "1주일" in page.inner_text("#limits-list"))
        page.click('#opt-row [data-opt="alwaysOn"]')
        db_after = page.inner_text('#stack-slots [data-slot="database"]')
        auth_after = page.inner_text('#stack-slots [data-slot="auth"]')
        check("saas alwaysOn swaps db to D1", "Cloudflare D1" in db_after and "Supabase Free" not in db_after, db_after[:80])
        check("saas alwaysOn swaps auth to Clerk", "Clerk Hobby" in auth_after, auth_after[:80])
        check("saas alwaysOn note shown", "24시간 무중단" in page.inner_text("#stack-notes"), page.inner_text("#stack-notes")[:80])
        check("saas alwaysOn wrangler gets d1", "[[d1_databases]]" in page.inner_text("#code-view") and 'name = "my-saas"' in page.inner_text("#code-view"))
        check("alwaysOn removes idle extras (InstaBox), keeps non-sleeping Altare", "InstaBox" not in page.inner_text("#stack-extras") and "Altare" in page.inner_text("#stack-extras"), page.inner_text("#stack-extras")[:100])

        # freeOnly
        page.click('#opt-row [data-opt="freeOnly"]')
        ex_txt = page.inner_text("#stack-extras")
        check("freeOnly removes card-required extras", "Oracle Cloud Always Free" not in ex_txt and "Cloudflare R2" not in ex_txt, ex_txt[:100])
        check("freeOnly note shown", "카드 불필요만" in page.inner_text("#stack-notes"))
        # easySignup on bot preset
        page.click('#preset-row [data-preset="bot"]')
        page.click('#opt-row [data-opt="alwaysOn"]')
        page.click('#opt-row [data-opt="freeOnly"]')
        page.click('#opt-row [data-opt="easySignup"]')
        ex_bot = page.inner_text("#stack-extras")
        check("bot easySignup drops Altare/NVIDIA/phone", "Altare" not in ex_bot and "InstaBox" in ex_bot, ex_bot[:100])
        check("bot easySignup note shown", "이메일/GitHub만" in page.inner_text("#stack-notes"))
        check("bot auth slot says 불필요", "불필요" in page.inner_text('#stack-slots [data-slot="auth"]'))
        check("bot cron in wrangler", 'crons = ["*/5 * * * *"]' in page.inner_text("#code-view"))
        # reset options, preset static
        page.click('#opt-row [data-opt="freeOnly"]')
        page.click('#opt-row [data-opt="easySignup"]')
        page.click('#preset-row [data-preset="static"]')
        check("static backend empty note", "정적 파일만" in page.inner_text('#stack-slots [data-slot="backend"]'))
        check("static wrangler pages_build_output_dir", "pages_build_output_dir" in page.inner_text("#code-view"))
        check("static ai pollinations", "Pollinations" in page.inner_text('#stack-slots [data-slot="ai"]'))
        check("overflow desktop builder states == 0", overflow(page) <= 0, overflow(page))
        page.locator(".starter-panel").scroll_into_view_if_needed()
        page.screenshot(path=str(shots / "desktop_03_starter.png"), full_page=False)
        # back to ai default for catalog tests
        page.click('#preset-row [data-preset="ai"]')

        # ---------- catalog ----------
        page.locator("#catalog").scroll_into_view_if_needed()
        check("catalog initial 36 cards", page.locator("#catalog-grid .card").count() == 36, page.locator("#catalog-grid .card").count())
        check("catalog count text 36/36", "36 / 36" in page.inner_text("#catalog-count"), page.inner_text("#catalog-count"))
        page.screenshot(path=str(shots / "desktop_04_catalog.png"), full_page=False)

        page.click('#cat-row [data-cat="ai"]')
        check("ai cat 7 cards", page.locator("#catalog-grid .card").count() == 7, page.locator("#catalog-grid .card").count())
        check("ai cross banner visible", page.is_visible("#ai-cross"))
        page.screenshot(path=str(shots / "desktop_05_catalog_ai.png"), full_page=False)

        page.click('#cat-row [data-cat="database"]')
        check("database cat 9 cards", page.locator("#catalog-grid .card").count() == 9)
        page.click('#filter-row [data-filter="card"]')
        check("database + no card = 8 cards", page.locator("#catalog-grid .card").count() == 8, page.locator("#catalog-grid .card").count())
        check("no-card filter hides r2", page.locator('#catalog-grid .card[data-id="r2"]').count() == 0)
        page.click('#filter-row [data-filter="card"]')
        page.click('#filter-row [data-filter="alwaysOn"]')
        check("database + alwaysOn = 6 cards", page.locator("#catalog-grid .card").count() == 6, page.locator("#catalog-grid .card").count())
        for hidden in ["supabase", "neon", "mongodb-atlas"]:
            check(f"alwaysOn hides {hidden}", page.locator(f'#catalog-grid .card[data-id="{hidden}"]').count() == 0)
        page.click('#filter-row [data-filter="alwaysOn"]')
        page.click('#cat-row [data-cat="backend"]')
        check("backend cat 8 cards", page.locator("#catalog-grid .card").count() == 8)
        page.click('#filter-row [data-filter="easySignup"]')
        check("backend + easySignup = 6 cards", page.locator("#catalog-grid .card").count() == 6, page.locator("#catalog-grid .card").count())
        check("easySignup hides oracle+altare", page.locator('#catalog-grid .card[data-id="oracle-af"]').count() == 0 and page.locator('#catalog-grid .card[data-id="altare"]').count() == 0)
        page.click('#filter-row [data-filter="easySignup"]')
        page.click('#cat-row [data-cat="all"]')

        # search
        page.fill("#catalog-search", "D1")
        page.wait_for_timeout(150)
        ids = page.eval_on_selector_all("#catalog-grid .card", "els=>els.map(e=>e.getAttribute('data-id'))")
        check("search D1 finds Cloudflare D1", "d1" in ids, ids[:10])
        page.fill("#catalog-search", "zzzz-nohit-9999")
        page.wait_for_timeout(150)
        check("empty state visible", page.is_visible("#catalog-empty") and page.locator("#catalog-grid .card").count() == 0)
        page.fill("#catalog-search", "")
        page.wait_for_timeout(150)
        check("search cleared back to 36", page.locator("#catalog-grid .card").count() == 36)

        # card badges sanity: first card cf-pages
        c0 = page.locator('#catalog-grid .card[data-id="cf-pages"]').inner_text()
        check("cf-pages card badges", "카드 불필요" in c0 and "유휴 슬립 없음" in c0 and "이메일·GitHub 가입" in c0 and "2026-12-20" in c0, c0[:120])
        c_r2 = page.locator('#catalog-grid .card[data-id="r2"]').inner_text()
        check("r2 card shows 카드 필요", "카드 필요" in c_r2)
        c_sup = page.locator('#catalog-grid .card[data-id="supabase"]').inner_text()
        check("supabase card shows 장기 미사용 정지", "장기 미사용 정지" in c_sup)

        # ---------- i18n ----------
        page.select_option("#lang-select", "en")
        page.wait_for_timeout(200)
        check("en html lang", page.evaluate("document.documentElement.lang") == "en")
        check("en brand sub", page.inner_text(".brand-sub").strip() == "Zero-cost full-stack builder", page.inner_text(".brand-sub"))
        check("en title", "zero-cost full-stack builder" in page.title().lower(), page.title())
        check("en preset label", "AI web app / chatbot" in page.inner_text('#preset-row [data-preset="ai"]'))
        check("en catalog count", "/ 36" in page.inner_text("#catalog-count"), page.inner_text("#catalog-count"))
        check("en limit text", "Cloudflare Workers free gives 10 ms CPU" in page.inner_text("#limits-list").replace("Cloudflare Workers free gives 10 ms CPU per request (128 MB). Past it you get Error 1102 — avoid heavy processing or long streaming transforms.", "Cloudflare Workers free gives 10 ms CPU per request (128 MB). Past it you get Error 1102 — avoid heavy processing or long streaming transforms.") or "Workers free" in page.inner_text("#limits-list"), page.inner_text("#limits-list")[:100])
        check("en slot label", page.inner_text('#stack-slots [data-slot="hosting"] .slot-label').strip() == "Hosting")
        page.select_option("#lang-select", "ja")
        page.wait_for_timeout(200)
        check("ja html lang", page.evaluate("document.documentElement.lang") == "ja")
        check("ja brand sub", page.inner_text(".brand-sub").strip() == "0円フルスタック構成ビルダー", page.inner_text(".brand-sub"))
        check("ja title", "0円フルスタック構成ビルダー" in page.title(), page.title())
        check("ja slot label", page.inner_text('#stack-slots [data-slot="hosting"] .slot-label').strip() == "ホスティング")
        check("ja tabs arch label", page.inner_text('#starter-tabs [data-file="arch"]').strip() == "アーキテクチャ概要")
        check("ja overflow big5 == 0", overflow(page) <= 0, overflow(page))
        page.select_option("#lang-select", "ko")
        page.wait_for_timeout(200)
        check("back to ko brand sub", page.inner_text(".brand-sub").strip() == "0원 풀스택 조합기")
        check("ko persisted lang", page.evaluate("localStorage.getItem('freestack_lang')") == "ko")

        # ---------- theme ----------
        bg_light = page.evaluate("getComputedStyle(document.body).backgroundColor")
        page.click("#theme-btn")
        page.wait_for_timeout(150)
        bg_dark = page.evaluate("getComputedStyle(document.body).backgroundColor")
        check("theme toggles dark", page.evaluate("document.documentElement.getAttribute('data-theme')") == "dark" and bg_light != bg_dark, (bg_light, bg_dark))
        check("theme btn label light in dark", page.inner_text("#theme-btn").strip() == "라이트", page.inner_text("#theme-btn"))
        page.screenshot(path=str(shots / "desktop_06_dark.png"), full_page=False)
        page.click("#theme-btn")
        page.wait_for_timeout(150)
        check("theme back to light", page.evaluate("document.documentElement.getAttribute('data-theme')") == "light")

        # ---------- subscribe (mocked) ----------
        check("desktop console errors before subscribe == 0", len(b["console"]) == 0, b["console"][:5])
        page.locator("#alerts").scroll_into_view_if_needed()
        n_before = len(sub_mock["requests"])
        page.fill("#sub-email", "not-an-email")
        page.click("#sub-btn")
        page.wait_for_timeout(200)
        check("invalid email shows error, no request", "이메일 주소를 확인" in page.inner_text("#sub-status") and len(sub_mock["requests"]) == n_before, page.inner_text("#sub-status"))
        sub_mock["mode"] = "ok_pending"
        page.fill("#sub-email", "tester@example.com")
        page.click("#sub-btn")
        page.wait_for_timeout(500)
        check("subscribe ok_pending message", "구독 저장 완료" in page.inner_text("#sub-status"), page.inner_text("#sub-status"))
        check("subscribe request body", len(sub_mock["requests"]) == n_before + 1 and sub_mock["requests"][-1].get("email") == "tester@example.com" and sub_mock["requests"][-1].get("lang") == "ko", sub_mock["requests"][-1:])
        check("email input cleared after success", page.input_value("#sub-email") == "")
        sub_mock["mode"] = "ok_sent"
        page.fill("#sub-email", "tester2@example.com")
        page.click("#sub-btn")
        page.wait_for_timeout(500)
        check("subscribe ok_sent message", "환영 메일" in page.inner_text("#sub-status"), page.inner_text("#sub-status"))
        sub_mock["mode"] = "ok_failed"
        page.fill("#sub-email", "tester3@example.com")
        page.click("#sub-btn")
        page.wait_for_timeout(500)
        check("subscribe ok_failed message", "보류" in page.inner_text("#sub-status"), page.inner_text("#sub-status"))
        sub_mock["mode"] = "err_upstream"
        page.fill("#sub-email", "tester4@example.com")
        page.click("#sub-btn")
        page.wait_for_timeout(500)
        check("subscribe server error message", "연결할 수 없어요" in page.inner_text("#sub-status"), page.inner_text("#sub-status"))
        sub_mock["mode"] = "abort"
        page.fill("#sub-email", "tester5@example.com")
        page.click("#sub-btn")
        page.wait_for_timeout(500)
        check("subscribe network abort message", "연결할 수 없어요" in page.inner_text("#sub-status"), page.inner_text("#sub-status"))
        check("sub button re-enabled", not page.is_disabled("#sub-btn"))
        page.screenshot(path=str(shots / "desktop_07_alerts.png"), full_page=False)

        # excluded
        check("excluded 6 items", page.locator("#excluded-list li").count() == 6, page.locator("#excluded-list li").count())

        # console errors desktop (expected 502/abort from mocked subscribe failure tests ignored)
        unexpected = [m for m in b["console"] if "502" not in m and "ERR_FAILED" not in m]
        check("desktop console errors (excluding mocked subscribe failures) == 0", len(unexpected) == 0, unexpected[:5])
        check("desktop page errors == 0", len(b["pageerror"]) == 0, b["pageerror"][:5])

        # full-page desktop screenshot
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(shots / "desktop_full.png"), full_page=True)
        ctx.close()

        # ================= MOBILE =================
        IPHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
        mctx = browser.new_context(locale="ko-KR", viewport={"width": 390, "height": 844}, user_agent=IPHONE_UA, is_mobile=True, has_touch=True, device_scale_factor=2)
        mctx.route("**/api/subscribe", route_sub)
        mpage = mctx.new_page()
        mb = new_bucket()
        attach(mpage, mb)
        mpage.goto(base, wait_until="networkidle")
        mpage.wait_for_selector("#catalog-grid .card", timeout=15000)
        check("mobile overflow initial == 0", overflow(mpage) <= 0, overflow(mpage))
        mpage.screenshot(path=str(shots / "mobile_01_hero.png"))
        # top actions inside viewport
        tb = mpage.locator("#theme-btn").bounding_box()
        check("mobile theme btn inside viewport", tb is not None and tb["x"] + tb["width"] <= 390, tb)
        lb = mpage.locator("#lang-select").bounding_box()
        check("mobile lang select inside viewport", lb is not None and lb["x"] + lb["width"] <= 390, lb)

        mpage.locator("#builder").scroll_into_view_if_needed()
        check("mobile builder overflow == 0", overflow(mpage) <= 0, overflow(mpage))
        mpage.screenshot(path=str(shots / "mobile_02_builder.png"))
        mpage.click('#preset-row [data-preset="saas"]')
        mpage.click('#opt-row [data-opt="alwaysOn"]')
        check("mobile builder state overflow == 0", overflow(mpage) <= 0, overflow(mpage))
        mpage.locator(".starter-panel").scroll_into_view_if_needed()
        check("mobile starter overflow == 0", overflow(mpage) <= 0, overflow(mpage))
        mpage.screenshot(path=str(shots / "mobile_03_starter.png"))

        mpage.locator("#catalog").scroll_into_view_if_needed()
        check("mobile catalog overflow == 0", overflow(mpage) <= 0, overflow(mpage))
        check("mobile catalog 36 cards", mpage.locator("#catalog-grid .card").count() == 36)
        mpage.screenshot(path=str(shots / "mobile_04_catalog.png"))
        mpage.click('#cat-row [data-cat="ai"]')
        mpage.wait_for_timeout(150)
        check("mobile ai overflow == 0", overflow(mpage) <= 0, overflow(mpage))
        mpage.screenshot(path=str(shots / "mobile_05_catalog_ai.png"))

        mpage.locator("#alerts").scroll_into_view_if_needed()
        check("mobile alerts overflow == 0", overflow(mpage) <= 0, overflow(mpage))
        mpage.screenshot(path=str(shots / "mobile_06_alerts.png"))

        check("mobile console errors == 0", len(mb["console"]) == 0, mb["console"][:5])
        check("mobile page errors == 0", len(mb["pageerror"]) == 0, mb["pageerror"][:5])
        mctx.close()
        browser.close()

    # ---------- live API non-mutating checks ----------
    if args.live_api:
        api = base + "api/subscribe"
        st, hd, body = http_req(api, "GET")
        check("live API GET -> 405 json", st == 405 and "method_not_allowed" in body, (st, body[:120]))
        st, hd, body = http_req(api, "OPTIONS", headers={"Origin": "https://yjun-free-stack.pages.dev", "Access-Control-Request-Method": "POST"})
        acao = {k.lower(): v for k, v in hd.items()}.get("access-control-allow-origin", "")
        check("live API OPTIONS -> 204 + ACAO", st == 204 and acao == "https://yjun-free-stack.pages.dev", (st, acao))
        st, hd, body = http_req(api, "POST", data=json.dumps({"email": "not-an-email", "lang": "ko"}).encode(), headers={"Content-Type": "application/json", "Origin": "https://yjun-free-stack.pages.dev"})
        check("live API POST invalid email -> 400 invalid_email", st == 400 and "invalid_email" in body, (st, body[:120]))
        # asset passthrough through the Worker/Pages routing
        st, body = http_get(base + "index.html")
        check("live index.html 200", st == 200 and "free-stack" in body)

    total = len(results)
    passed = sum(1 for r in results if r["ok"])
    print(f"\n==== {passed}/{total} passed ====")
    failed = [r for r in results if not r["ok"]]
    for r in failed:
        print("FAILED:", r["name"], "—", r["extra"])
    with open(shots / "verify_results.json", "w", encoding="utf-8") as f:
        json.dump({"passed": passed, "total": total, "results": results}, f, ensure_ascii=False, indent=1)
    if srv:
        srv.shutdown()
    sys.exit(0 if passed == total else 1)


if __name__ == "__main__":
    main()
