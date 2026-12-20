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
import random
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


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def http_noredir(url, timeout=20):
    opener = urllib.request.build_opener(NoRedirect)
    req = urllib.request.Request(url, headers={"User-Agent": "free-stack-verify/1.0"})
    try:
        with opener.open(req, timeout=timeout) as r:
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
            st, _ = http_get(base + "manifest.webmanifest")
            check("manifest.webmanifest 200", st == 200, st)
            st, _ = http_get(base + "sw.js")
            check("sw.js 200", st == 200, st)
            for ic in ["icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"]:
                st, _ = http_get(base + ic)
                check(f"{ic} 200", st == 200, st)
            for meta in ['rel="manifest"', 'name="apple-mobile-web-app-capable"', 'name="apple-mobile-web-app-title"', 'rel="apple-touch-icon"']:
                check(f"html has {meta}", meta in body)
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
            if mode == "ok":
                route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "subscribed": True, "duplicate": False, "updated": False, "email": body.get("email"), "total_subscribers": 3}))
            elif mode == "ok_dup":
                route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "subscribed": True, "duplicate": True, "updated": True, "email": body.get("email"), "total_subscribers": 3}))
            elif mode == "err_server":
                route.fulfill(status=500, content_type="application/json", body=json.dumps({"ok": False, "error": "kv_not_bound"}))
            elif mode == "err_email":
                route.fulfill(status=400, content_type="application/json", body=json.dumps({"ok": False, "error": "invalid_email"}))
            else:
                route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "subscribed": True, "duplicate": False, "total_subscribers": 1}))
        ctx.route("**/api/subscribe", route_sub)
        sp_mock = {"mode": "ok", "requests": []}

        def route_sponsor(route):
            if route.request.method == "OPTIONS":
                route.fulfill(status=204)
                return
            try:
                body = json.loads(route.request.post_data or "{}")
            except Exception:
                body = {}
            sp_mock["requests"].append(body)
            mode = sp_mock["mode"]
            if mode == "abort":
                route.abort()
                return
            if mode == "ok":
                route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "received": True, "id": "sp_test_1", "mailto": "yjunclaude@gmail.com"}))
            else:
                route.fulfill(status=500, content_type="application/json", body=json.dumps({"ok": False, "error": "kv_not_bound"}))
        ctx.route("**/api/sponsor-inquiry", route_sponsor)

        page = ctx.new_page()
        b = new_bucket()
        attach(page, b)
        page.goto(base, wait_until="networkidle")
        page.wait_for_selector("#catalog-grid .card", timeout=15000)

        # hero + meta
        check("desktop title ko", "0원 풀스택 조합기" in page.title(), page.title())
        check("hero stat items=38", page.inner_text("#stat-items").strip() == "38", page.inner_text("#stat-items"))
        check("hero stat cats=5", page.inner_text("#stat-cats").strip() == "5")
        check("hero stat presets=4", page.inner_text("#stat-presets").strip() == "4")
        check("desktop header login button visible", page.is_visible("#authBtn") and page.inner_text("#authBtn").strip() == "로그인", page.inner_text("#authArea"))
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
        check("catalog initial 38 cards", page.locator("#catalog-grid .card").count() == 38, page.locator("#catalog-grid .card").count())
        check("catalog count text 38/38", "38 / 38" in page.inner_text("#catalog-count"), page.inner_text("#catalog-count"))
        page.screenshot(path=str(shots / "desktop_04_catalog.png"), full_page=False)

        page.click('#cat-row [data-cat="ai"]')
        check("ai cat 7 cards", page.locator("#catalog-grid .card").count() == 7, page.locator("#catalog-grid .card").count())
        check("ai cross banner visible", page.is_visible("#ai-cross"))
        page.screenshot(path=str(shots / "desktop_05_catalog_ai.png"), full_page=False)

        page.click('#cat-row [data-cat="database"]')
        check("database cat 10 cards", page.locator("#catalog-grid .card").count() == 10)
        page.click('#filter-row [data-filter="card"]')
        check("database + no card = 9 cards", page.locator("#catalog-grid .card").count() == 9, page.locator("#catalog-grid .card").count())
        check("no-card filter hides r2", page.locator('#catalog-grid .card[data-id="r2"]').count() == 0)
        page.click('#filter-row [data-filter="card"]')
        page.click('#filter-row [data-filter="alwaysOn"]')
        check("database + alwaysOn = 7 cards", page.locator("#catalog-grid .card").count() == 7, page.locator("#catalog-grid .card").count())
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
        check("search cleared back to 38", page.locator("#catalog-grid .card").count() == 38)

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
        check("en catalog count", "/ 38" in page.inner_text("#catalog-count"), page.inner_text("#catalog-count"))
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
        check("subscribe box title", "매주 신규 0원 스택·한도 변경 알림" in page.inner_text("#subTitle"), page.inner_text("#subTitle"))
        check("subscribe box sits at bottom after excluded", page.evaluate("()=>{const a=document.getElementById('alerts'), e=document.getElementById('excluded'); return !!(e.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING);}"))
        check("subscribe box single row on desktop", abs(page.locator("#sub-form").bounding_box()["y"] - page.locator(".sub-copy").bounding_box()["y"]) < 70, (page.locator(".sub-copy").bounding_box(), page.locator("#sub-form").bounding_box()))
        n_before = len(sub_mock["requests"])
        page.fill("#sub-email", "not-an-email")
        page.click("#sub-btn")
        page.wait_for_timeout(200)
        check("invalid email shows error, no request", "이메일 주소를 확인" in page.inner_text("#sub-status") and len(sub_mock["requests"]) == n_before, page.inner_text("#sub-status"))
        sub_mock["mode"] = "ok"
        page.fill("#sub-email", "tester@example.com")
        page.click("#sub-btn")
        page.wait_for_timeout(500)
        check("subscribe ok message", "구독 완료" in page.inner_text("#sub-status"), page.inner_text("#sub-status"))
        check("subscribe request body", len(sub_mock["requests"]) == n_before + 1 and sub_mock["requests"][-1].get("email") == "tester@example.com" and sub_mock["requests"][-1].get("lang") == "ko", sub_mock["requests"][-1:])
        check("email input kept after success", page.input_value("#sub-email") == "tester@example.com", page.input_value("#sub-email"))
        check("sub email remembered", page.evaluate("localStorage.getItem('freestack_sub_email')") == "tester@example.com")
        sub_mock["mode"] = "ok_dup"
        page.click("#sub-btn")
        page.wait_for_timeout(500)
        check("subscribe duplicate message", "이미 구독 중" in page.inner_text("#sub-status"), page.inner_text("#sub-status"))
        sub_mock["mode"] = "err_server"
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

        # ---------- sponsor inquiry (mocked) ----------
        page.locator("#sponsorOpenBtn").scroll_into_view_if_needed()
        check("footer sponsor button label", page.inner_text("#sponsorOpenBtn").strip() == "스폰서·광고 문의", page.inner_text("#sponsorOpenBtn"))
        page.click("#sponsorOpenBtn")
        page.wait_for_timeout(200)
        check("sponsor dialog opens", page.evaluate("document.getElementById('sponsorDialog').open"))
        check("sponsor dialog shows 4 fields", all(page.is_visible(s) for s in ["#sponsorCompany", "#sponsorEmail", "#sponsorArea", "#sponsorMessage"]))
        check("sponsor mailto fallback link", "mailto:yjunclaude@gmail.com" in (page.get_attribute("#sponsorMailto", "href") or ""), page.get_attribute("#sponsorMailto", "href"))
        page.screenshot(path=str(shots / "desktop_13_sponsor_dialog.png"), full_page=False)
        page.click("#sponsorSubmit")
        page.wait_for_timeout(150)
        check("sponsor empty company error, no request", "회사·서비스명" in page.inner_text("#sponsorError") and len(sp_mock["requests"]) == 0, page.inner_text("#sponsorError"))
        page.fill("#sponsorCompany", "테스트 스타트업")
        page.fill("#sponsorEmail", "bad-email")
        page.click("#sponsorSubmit")
        page.wait_for_timeout(150)
        check("sponsor bad email error", "이메일 형식" in page.inner_text("#sponsorError"), page.inner_text("#sponsorError"))
        page.fill("#sponsorEmail", "partner@example.com")
        page.fill("#sponsorMessage", "a")
        page.click("#sponsorSubmit")
        page.wait_for_timeout(150)
        check("sponsor short message error", "2자 이상" in page.inner_text("#sponsorError"), page.inner_text("#sponsorError"))
        page.fill("#sponsorMessage", "상단에 스폰서 슬롯을 제안드립니다.")
        page.select_option("#sponsorArea", "slot")
        sp_mock["mode"] = "ok"
        page.click("#sponsorSubmit")
        page.wait_for_timeout(500)
        check("sponsor submit ok message", "접수" in page.inner_text("#sponsorStatus"), page.inner_text("#sponsorStatus"))
        check("sponsor request body", len(sp_mock["requests"]) == 1 and sp_mock["requests"][-1].get("company") == "테스트 스타트업" and sp_mock["requests"][-1].get("email") == "partner@example.com" and sp_mock["requests"][-1].get("area") == "slot" and sp_mock["requests"][-1].get("lang") == "ko" and "스폰서 슬롯" in sp_mock["requests"][-1].get("message", ""), sp_mock["requests"][-1:])
        check("sponsor company+message cleared after ok", page.input_value("#sponsorCompany") == "" and page.input_value("#sponsorMessage") == "")
        page.fill("#sponsorCompany", "테스트 스타트업2")
        page.fill("#sponsorMessage", "제휴 제안 내용입니다.")
        sp_mock["mode"] = "err_server"
        page.click("#sponsorSubmit")
        page.wait_for_timeout(500)
        check("sponsor server error shows mailto guidance", "직접 보내" in page.inner_text("#sponsorError"), page.inner_text("#sponsorError"))
        check("sponsor submit button re-enabled", not page.is_disabled("#sponsorSubmit"))
        page.click("#sponsorClose")
        page.wait_for_timeout(150)
        check("sponsor dialog closes", not page.evaluate("document.getElementById('sponsorDialog').open"))

        # excluded
        check("excluded 7 items", page.locator("#excluded-list li").count() == 7, page.locator("#excluded-list li").count())

        # console errors desktop (expected 502/abort from mocked subscribe failure tests ignored)
        unexpected = [m for m in b["console"] if "502" not in m and "500" not in m and "ERR_FAILED" not in m]
        check("desktop console errors (excluding mocked subscribe failures) == 0", len(unexpected) == 0, unexpected[:5])
        check("desktop page errors == 0", len(b["pageerror"]) == 0, b["pageerror"][:5])

        # full-page desktop screenshot
        page.evaluate("window.scrollTo(0,0)")
        page.screenshot(path=str(shots / "desktop_full.png"), full_page=True)
        ctx.close()

        # ================= AUTH + PWA (desktop) =================
        pctx = browser.new_context(locale="ko-KR", viewport={"width": 1280, "height": 900})
        ppage = pctx.new_page()
        pb = new_bucket()
        resp_bad = []
        ppage.on("response", lambda r: resp_bad.append(f"{r.status} {r.url}") if r.status >= 400 else None)
        attach(ppage, pb)
        ppage.goto(base, wait_until="networkidle")
        ppage.wait_for_selector("#catalog-grid .card", timeout=15000)

        # PWA install banner (Chromium / Android beforeinstallprompt)
        ppage.evaluate("""() => new Promise((res) => {
          window.__pwaPrompted = 0;
          const ev = new Event('beforeinstallprompt');
          ev.prompt = function () { window.__pwaPrompted += 1; };
          ev.userChoice = Promise.resolve({ outcome: 'accepted' });
          window.dispatchEvent(ev);
          setTimeout(res, 80);
        })""")
        check("pwa install bar visible after beforeinstallprompt", ppage.is_visible("#pwaBar") and ppage.get_attribute("#pwaBar", "data-mode") == "install", ppage.get_attribute("#pwaBar", "hidden"))
        check("pwa install btn label", "앱으로 설치" in ppage.inner_text("#pwaInstallBtn"), ppage.inner_text("#pwaInstallBtn"))
        check("pwa no overflow desktop", overflow(ppage) <= 0, overflow(ppage))
        ppage.screenshot(path=str(shots / "desktop_08_pwa_install.png"), full_page=False)
        ppage.click("#pwaInstallBtn")
        ppage.wait_for_timeout(250)
        check("pwa install button calls prompt and hides bar", ppage.evaluate("window.__pwaPrompted") == 1 and not ppage.is_visible("#pwaBar"), ppage.evaluate("window.__pwaPrompted"))
        # close/dismiss persists
        ppage.evaluate("""() => {
          const ev = new Event('beforeinstallprompt');
          ev.prompt = function () {};
          ev.userChoice = Promise.resolve({ outcome: 'dismissed' });
          window.dispatchEvent(ev);
        }""")
        ppage.wait_for_timeout(100)
        check("pwa bar re-shown for dismiss test", ppage.is_visible("#pwaBar"))
        ppage.click("#pwaCloseBtn")
        ppage.wait_for_timeout(100)
        check("pwa close sets dismissed flag and hides", ppage.evaluate("localStorage.getItem('freestack_pwa_dismissed')") == "1" and not ppage.is_visible("#pwaBar"))
        ppage.reload(wait_until="networkidle")
        ppage.wait_for_selector("#catalog-grid .card", timeout=15000)
        ppage.evaluate("""() => { const ev = new Event('beforeinstallprompt'); ev.prompt = function(){}; ev.userChoice = Promise.resolve({}); window.dispatchEvent(ev); }""")
        ppage.wait_for_timeout(100)
        check("pwa dismissed stays hidden after reload", not ppage.is_visible("#pwaBar"))
        ppage.evaluate("localStorage.removeItem('freestack_pwa_dismissed')")

        if not args.serve:
            email = f"authtest-{int(time.time())}-{random.randint(100, 999)}@example.com"
            password = "freestack-test-1234"
            (shots / "test_account.json").write_text(json.dumps({"email": email, "password": password}), encoding="utf-8")
            ppage.click("#authBtn")
            ppage.wait_for_timeout(200)
            check("auth dialog opens on login tab", ppage.evaluate("document.getElementById('authDialog').open") and ppage.is_visible("#authSignedOut"))
            check("auth dialog title", "free-stack 로그인" in ppage.inner_text("#authTitle"), ppage.inner_text("#authTitle"))
            ghref = ppage.get_attribute("#googleBtn", "href") or ""
            check("google login link has start route + origin/path", "/api/auth/google/start?" in ghref and "origin=" in ghref and "path=" in ghref, ghref[:140])
            ppage.screenshot(path=str(shots / "desktop_09_auth_dialog.png"), full_page=False)
            ppage.click('#authDialog [data-auth-tab="signup"]')
            ppage.wait_for_timeout(100)
            check("signup tab shows confirm password", ppage.is_visible("#authConfirmWrap"))
            ppage.fill("#authEmail", "bad-email")
            ppage.fill("#authPassword", "123456")
            ppage.fill("#authPassword2", "123456")
            ppage.click("#authSubmit")
            ppage.wait_for_timeout(150)
            check("signup invalid email error", "이메일 형식" in ppage.inner_text("#authError"), ppage.inner_text("#authError"))
            ppage.fill("#authEmail", email)
            ppage.fill("#authPassword", "123")
            ppage.fill("#authPassword2", "123")
            ppage.click("#authSubmit")
            ppage.wait_for_timeout(150)
            check("signup short password error", "6자 이상" in ppage.inner_text("#authError"), ppage.inner_text("#authError"))
            ppage.fill("#authPassword", password)
            ppage.fill("#authPassword2", password + "x")
            ppage.click("#authSubmit")
            ppage.wait_for_timeout(150)
            check("signup mismatch error", "서로 달라요" in ppage.inner_text("#authError"), ppage.inner_text("#authError"))
            ppage.fill("#authPassword2", password)
            ppage.click("#authSubmit")
            ppage.wait_for_selector("#authSignedIn:not([hidden])", timeout=15000)
            token = ppage.evaluate("localStorage.getItem('freestack_token')")
            check("email signup succeeds + token stored", bool(token) and token.count(".") == 2, (token or "")[:24])
            check("signed-in dialog shows email", ppage.inner_text("#accountEmail").strip() == email, ppage.inner_text("#accountEmail"))
            check("signed-in dialog provider email", "이메일" in ppage.inner_text("#accountProvider"), ppage.inner_text("#accountProvider"))
            ppage.wait_for_timeout(600)
            check("signup sync label ok", "☁️" in ppage.inner_text("#accountSync"), ppage.inner_text("#accountSync"))
            ppage.click("#authClose")
            ppage.wait_for_timeout(150)
            check("header shows account chip + email + logout", ppage.is_visible("#accountChip") and ppage.inner_text("#accountChip .auth-email").strip() == email and ppage.is_visible("#authLogoutBtnTop"))
            ppage.screenshot(path=str(shots / "desktop_10_loggedin.png"), full_page=False)
            # change stack / language / theme -> cloud sync (debounced)
            ppage.click('#preset-row [data-preset="saas"]')
            ppage.click('#opt-row [data-opt="alwaysOn"]')
            ppage.click('#opt-row [data-opt="freeOnly"]')
            ppage.select_option("#lang-select", "en")
            ppage.click("#theme-btn")
            ppage.wait_for_timeout(1500)
            cloud = ppage.evaluate("""async () => {
              const t = localStorage.getItem('freestack_token');
              const r = await fetch('/api/auth/me', { headers: { Authorization: 'Bearer ' + t } });
              return await r.json();
            }""")
            cst = (cloud or {}).get("state") or {}
            copts = cst.get("opts") or {}
            check("cloud sync saved stack+lang+theme", cst.get("preset") == "saas" and cst.get("lang") == "en" and cst.get("theme") == "dark" and copts.get("alwaysOn") is True and copts.get("freeOnly") is True and copts.get("easySignup") is False, cst)
            ppage.click("#accountChip")
            ppage.wait_for_timeout(150)
            check("account dialog sync label synced (en)", "☁️" in ppage.inner_text("#accountSync"), ppage.inner_text("#accountSync"))
            ppage.screenshot(path=str(shots / "desktop_11_auth_synced.png"), full_page=False)
            ppage.click("#authClose")
            # reload restores session + cloud state
            ppage.reload(wait_until="networkidle")
            ppage.wait_for_selector("#accountChip", timeout=15000)
            ppage.wait_for_timeout(350)
            check("reload keeps logged-in session", ppage.is_visible("#accountChip") and email in ppage.inner_text("#accountChip"))
            check("reload restores lang en", ppage.evaluate("document.documentElement.lang") == "en" and ppage.input_value("#lang-select") == "en")
            check("reload restores theme dark", ppage.evaluate("document.documentElement.getAttribute('data-theme')") == "dark")
            check("reload restores preset saas + opts", ppage.get_attribute('#preset-row [data-preset="saas"]', "aria-pressed") == "true" and ppage.get_attribute('#opt-row [data-opt="alwaysOn"]', "aria-pressed") == "true" and ppage.get_attribute('#opt-row [data-opt="freeOnly"]', "aria-pressed") == "true" and ppage.get_attribute('#opt-row [data-opt="easySignup"]', "aria-pressed") == "false")
            # logout keeps local prefs
            ppage.click("#authLogoutBtnTop")
            ppage.wait_for_timeout(300)
            check("logout clears token and shows login", ppage.evaluate("localStorage.getItem('freestack_token')") is None and ppage.is_visible("#authBtn"))
            check("logout keeps local prefs", ppage.get_attribute('#preset-row [data-preset="saas"]', "aria-pressed") == "true" and ppage.evaluate("localStorage.getItem('freestack_theme')") == "dark")
            # change local while logged out -> relogin restores cloud over local
            ppage.click('#preset-row [data-preset="bot"]')
            ppage.select_option("#lang-select", "ko")
            ppage.click("#theme-btn")
            ppage.wait_for_timeout(150)
            ppage.click("#authBtn")
            ppage.wait_for_timeout(150)
            ppage.fill("#authEmail", email)
            ppage.fill("#authPassword", password)
            ppage.click("#authSubmit")
            ppage.wait_for_selector("#authSignedIn:not([hidden])", timeout=15000)
            ppage.wait_for_timeout(350)
            ppage.click("#authClose")
            ppage.wait_for_timeout(150)
            check("relogin restores cloud settings over local", ppage.get_attribute('#preset-row [data-preset="saas"]', "aria-pressed") == "true" and ppage.evaluate("document.documentElement.lang") == "en" and ppage.evaluate("document.documentElement.getAttribute('data-theme')") == "dark")
            ppage.screenshot(path=str(shots / "desktop_12_relogin_restored.png"), full_page=False)
            ppage.click("#authLogoutBtnTop")
            ppage.wait_for_timeout(250)
            check("desktop auth/pwa console errors == 0", len(pb["console"]) == 0, pb["console"][:5])
            check("desktop auth/pwa page errors == 0", len(pb["pageerror"]) == 0, pb["pageerror"][:5])
            check("desktop auth/pwa no 4xx/5xx responses", len(resp_bad) == 0, resp_bad[:5])
        else:
            check("pwa desktop console errors == 0", len(pb["console"]) == 0, pb["console"][:5])
        pctx.close()

        # ================= MOBILE =================
        IPHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
        mctx = browser.new_context(locale="ko-KR", viewport={"width": 390, "height": 844}, user_agent=IPHONE_UA, is_mobile=True, has_touch=True, device_scale_factor=2)
        mctx.route("**/api/subscribe", route_sub)
        mctx.route("**/api/sponsor-inquiry", route_sponsor)
        mpage = mctx.new_page()
        mb = new_bucket()
        attach(mpage, mb)
        mpage.goto(base, wait_until="networkidle")
        mpage.wait_for_selector("#catalog-grid .card", timeout=15000)
        check("mobile overflow initial == 0", overflow(mpage) <= 0, overflow(mpage))
        mpage.screenshot(path=str(shots / "mobile_01_hero.png"))
        check("mobile iOS pwa bar visible with share hint", mpage.is_visible("#pwaBar") and mpage.get_attribute("#pwaBar", "data-mode") == "ios" and "공유(↑)" in mpage.inner_text("#pwaBar") and "홈 화면에 추가" in mpage.inner_text("#pwaBar"), mpage.inner_text("#pwaBar")[:100])
        check("mobile iOS pwa bar hides install button", not mpage.is_visible("#pwaInstallBtn"))
        pbox = mpage.locator("#pwaBar .pwa-bar-in").bounding_box()
        check("mobile iOS pwa bar inside viewport", pbox is not None and pbox["x"] >= 0 and pbox["x"] + pbox["width"] <= 390 and pbox["y"] + pbox["height"] <= 844, pbox)
        mpage.screenshot(path=str(shots / "mobile_07_pwa_ios.png"))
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
        check("mobile catalog 38 cards", mpage.locator("#catalog-grid .card").count() == 38)
        mpage.screenshot(path=str(shots / "mobile_04_catalog.png"))
        mpage.click('#cat-row [data-cat="ai"]')
        mpage.wait_for_timeout(150)
        check("mobile ai overflow == 0", overflow(mpage) <= 0, overflow(mpage))
        mpage.screenshot(path=str(shots / "mobile_05_catalog_ai.png"))

        mpage.locator("#alerts").scroll_into_view_if_needed()
        check("mobile alerts overflow == 0", overflow(mpage) <= 0, overflow(mpage))
        check("mobile subscribe box title", "매주 신규 0원 스택·한도 변경 알림" in mpage.inner_text("#subTitle"), mpage.inner_text("#subTitle"))
        sbox = mpage.locator(".subscribe-box").bounding_box()
        check("mobile subscribe box inside viewport", sbox is not None and sbox["x"] >= 0 and sbox["x"] + sbox["width"] <= 390, sbox)
        mpage.screenshot(path=str(shots / "mobile_06_alerts.png"))

        # PWA dismiss persists
        mpage.click("#pwaCloseBtn")
        mpage.wait_for_timeout(150)
        check("mobile pwa close hides + remembers", not mpage.is_visible("#pwaBar") and mpage.evaluate("localStorage.getItem('freestack_pwa_dismissed')") == "1")
        mpage.reload(wait_until="networkidle")
        mpage.wait_for_selector("#catalog-grid .card", timeout=15000)
        check("mobile pwa stays hidden after reload", not mpage.is_visible("#pwaBar"))
        mpage.locator("#sponsorOpenBtn").scroll_into_view_if_needed()
        mpage.click("#sponsorOpenBtn")
        mpage.wait_for_timeout(200)
        sdbox = mpage.locator("#sponsorDialog").bounding_box()
        check("mobile sponsor dialog opens + fits viewport", mpage.evaluate("document.getElementById('sponsorDialog').open") and sdbox is not None and sdbox["x"] >= 0 and sdbox["x"] + sdbox["width"] <= 390 and sdbox["y"] >= 0 and sdbox["y"] + sdbox["height"] <= 844 and overflow(mpage) <= 0, sdbox)
        mpage.screenshot(path=str(shots / "mobile_10_sponsor_dialog.png"))
        mpage.click("#sponsorClose")
        mpage.wait_for_timeout(150)
        check("mobile sponsor dialog closes", not mpage.evaluate("document.getElementById('sponsorDialog').open"))

        if not args.serve:
            ta_path = shots / "test_account.json"
            ta = json.loads(ta_path.read_text(encoding="utf-8"))
            mpage.click("#authBtn")
            mpage.wait_for_timeout(200)
            dbox = mpage.locator("#authDialog").bounding_box()
            check("mobile auth dialog fits viewport", mpage.evaluate("document.getElementById('authDialog').open") and dbox is not None and dbox["x"] >= 0 and dbox["x"] + dbox["width"] <= 390 and overflow(mpage) <= 0, dbox)
            mpage.screenshot(path=str(shots / "mobile_08_auth_dialog.png"))
            mpage.fill("#authEmail", ta["email"])
            mpage.fill("#authPassword", ta["password"])
            mpage.click("#authSubmit")
            mpage.wait_for_selector("#authSignedIn:not([hidden])", timeout=15000)
            mpage.wait_for_timeout(300)
            mpage.click("#authClose")
            mpage.wait_for_timeout(150)
            check("mobile logged-in header chip visible", mpage.is_visible("#accountChip") and mpage.is_visible("#authLogoutBtnTop") and overflow(mpage) <= 0, overflow(mpage))
            mpage.screenshot(path=str(shots / "mobile_09_loggedin.png"))
            mpage.click("#authLogoutBtnTop")
            mpage.wait_for_timeout(250)
            check("mobile logout back to login pill", mpage.is_visible("#authBtn") and overflow(mpage) <= 0)

        # standalone mode hides the PWA bar
        sctx = browser.new_context(locale="ko-KR", viewport={"width": 390, "height": 844}, user_agent=IPHONE_UA, is_mobile=True, has_touch=True, device_scale_factor=2)
        sctx.add_init_script("""(() => {
          const orig = window.matchMedia.bind(window);
          window.matchMedia = (q) => q === '(display-mode: standalone)' ? { matches: true, media: q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} } : orig(q);
        })()""")
        spage = sctx.new_page()
        sb = new_bucket()
        attach(spage, sb)
        spage.goto(base, wait_until="networkidle")
        spage.wait_for_selector("#catalog-grid .card", timeout=15000)
        check("standalone hides PWA bar", not spage.is_visible("#pwaBar"))
        sctx.close()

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
        # auth / sync API
        st, hd, body = http_req(base + "api/health")
        check("live API health auth+google+subscribe+sponsor configured", st == 200 and '"auth_configured":true' in body and '"google_configured":true' in body and '"subscribe_configured":true' in body and '"sponsor_configured":true' in body, (st, body[:200]))
        # sponsor inquiry API (non-mutating)
        sp_api = base + "api/sponsor-inquiry"
        st, hd, body = http_req(sp_api, "GET")
        check("live sponsor GET -> 405 json", st == 405 and "method_not_allowed" in body, (st, body[:120]))
        st, hd, body = http_req(sp_api, "OPTIONS", headers={"Origin": "https://yjun-free-stack.pages.dev", "Access-Control-Request-Method": "POST"})
        acao = {k.lower(): v for k, v in hd.items()}.get("access-control-allow-origin", "")
        check("live sponsor OPTIONS -> 204 + ACAO", st == 204 and acao == "https://yjun-free-stack.pages.dev", (st, acao))
        st, hd, body = http_req(sp_api, "POST", data=json.dumps({"company": "", "email": "a@b.co", "message": "hello"}).encode(), headers={"Content-Type": "application/json", "Origin": "https://yjun-free-stack.pages.dev"})
        check("live sponsor POST empty company -> 400 invalid_company", st == 400 and "invalid_company" in body, (st, body[:120]))
        st, hd, body = http_req(sp_api, "POST", data=json.dumps({"company": "Test", "email": "bad", "message": "hello"}).encode(), headers={"Content-Type": "application/json", "Origin": "https://yjun-free-stack.pages.dev"})
        check("live sponsor POST bad email -> 400 invalid_email", st == 400 and "invalid_email" in body, (st, body[:120]))
        st, hd, body = http_req(sp_api, "POST", data=json.dumps({"company": "Test", "email": "a@b.co", "message": "a"}).encode(), headers={"Content-Type": "application/json", "Origin": "https://yjun-free-stack.pages.dev"})
        check("live sponsor POST short message -> 400 invalid_message", st == 400 and "invalid_message" in body, (st, body[:120]))
        st, hd, body = http_req(base + "api/auth/me")
        check("live API me without token -> 401", st == 401 and "unauthorized" in body, (st, body[:120]))
        st, hd, body = http_req(base + "api/user/sync", "POST", data=b"{}", headers={"Content-Type": "application/json"})
        check("live API sync without token -> 401", st == 401 and "unauthorized" in body, (st, body[:120]))
        gst, ghd, gbody = http_noredir(base + "api/auth/google/start?origin=https%3A%2F%2Fyjun-free-stack.pages.dev&path=%2F")
        gloc = {k.lower(): v for k, v in ghd.items()}.get("location", "")
        check("live API google start -> 302 accounts.google.com with callback", gst == 302 and gloc.startswith("https://accounts.google.com/o/oauth2/v2/auth") and "yjun-free-stack.pages.dev%2Fapi%2Fauth%2Fgoogle%2Fcallback" in gloc and "client_id=1078489061668-aibi937hhordii6jb5ph1dgb9i00nk4o" in gloc, (gst, gloc[:160]))
        st, hd, body = http_req(base + "api/auth/signup", "POST", data=json.dumps({"email": "bad", "password": "123456"}).encode(), headers={"Content-Type": "application/json"})
        check("live API signup invalid email -> 400", st == 400 and "invalid_email" in body, (st, body[:100]))
        st, hd, body = http_req(base + "api/auth/signup", "POST", data=json.dumps({"email": "authtest-x@example.com", "password": "123"}).encode(), headers={"Content-Type": "application/json"})
        check("live API signup short pw -> 400", st == 400 and "password_too_short" in body, (st, body[:100]))
        ta_path = shots / "test_account.json"
        if ta_path.exists():
            ta = json.loads(ta_path.read_text(encoding="utf-8"))
            st, hd, body = http_req(base + "api/auth/signup", "POST", data=json.dumps({"email": ta["email"], "password": ta["password"]}).encode(), headers={"Content-Type": "application/json"})
            check("live API duplicate signup -> 409 email_taken", st == 409 and "email_taken" in body, (st, body[:100]))
            st, hd, body = http_req(base + "api/auth/login", "POST", data=json.dumps({"email": ta["email"], "password": "wrong-password"}).encode(), headers={"Content-Type": "application/json"})
            check("live API wrong password -> 401", st == 401 and "invalid_credentials" in body, (st, body[:100]))
            st, hd, body = http_req(base + "api/auth/login", "POST", data=json.dumps({"email": ta["email"], "password": ta["password"]}).encode(), headers={"Content-Type": "application/json"})
            ld = {}
            try: ld = json.loads(body)
            except Exception: pass
            lst = ld.get("state") or {}
            check("live API login returns token + cloud state", st == 200 and ld.get("ok") and ld.get("token") and lst.get("preset") == "saas" and lst.get("lang") == "en" and lst.get("theme") == "dark", (st, str(lst)[:160]))
            tok = ld.get("token") or ""
            if tok:
                st, hd, body = http_req(base + "api/auth/me", headers={"Authorization": "Bearer " + tok})
                check("live API me with token -> state", st == 200 and '"preset":"saas"' in body, (st, body[:160]))
                st, hd, body = http_req(base + "api/user/sync", "POST", data=json.dumps({"state": {"lang": "ja", "theme": "light", "preset": "static", "opts": {"freeOnly": False, "alwaysOn": False, "easySignup": True}, "evil": "x"}}).encode(), headers={"Content-Type": "application/json", "Authorization": "Bearer " + tok})
                sd = {}
                try: sd = json.loads(body)
                except Exception: pass
                sst = sd.get("state") or {}
                check("live API sync sanitizes whitelist", st == 200 and "evil" not in sst and sst.get("preset") == "static" and (sst.get("opts") or {}).get("easySignup") is True, (st, body[:160]))
                st, hd, body = http_req(base + "api/auth/logout", "POST", headers={"Authorization": "Bearer " + tok})
                check("live API logout -> ok", st == 200 and '"ok":true' in body, (st, body[:100]))
                st, hd, body = http_req(base + "api/auth/me", headers={"Authorization": "Bearer " + tok})
                check("live API me after logout -> 401", st == 401, (st, body[:100]))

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
