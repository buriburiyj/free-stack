/**
 * free-stack — Cloudflare Pages advanced-mode worker
 * /api/subscribe  →  free-ai-notify Worker(/subscribe)로 서버 측 프록시.
 * 브라우저의 CORS 프리플라이트를 피하고, 구독 응답에서 필요한 필드만 돌려준다.
 * 나머지 요청은 정적 자산(env.ASSETS)으로 그대로 전달한다.
 */
const NOTIFY_UPSTREAM = "https://free-ai-notify.buriburiyejun.workers.dev/subscribe";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LOCAL_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const ALLOWED = [
  "https://yjun-free-stack.pages.dev",
  "https://buriburiyj.github.io"
];

function corsOrigin(request) {
  const origin = request.headers.get("Origin") || "";
  if (!origin) return "";
  if (ALLOWED.indexOf(origin) !== -1 || LOCAL_RE.test(origin)) return origin;
  return "";
}

function json(obj, status, origin) {
  const h = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin"
  });
  if (origin) h.set("Access-Control-Allow-Origin", origin);
  return new Response(JSON.stringify(obj), { status: status || 200, headers: h });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/subscribe") {
      const origin = corsOrigin(request);

      if (request.method === "OPTIONS") {
        const h = new Headers({
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        });
        if (origin) h.set("Access-Control-Allow-Origin", origin);
        return new Response(null, { status: 204, headers: h });
      }
      if (request.method !== "POST") {
        return json({ ok: false, error: "method_not_allowed" }, 405, origin);
      }

      let body = null;
      try {
        body = await request.json();
      } catch (_) {
        return json({ ok: false, error: "invalid_json" }, 400, origin);
      }
      const email = String((body && body.email) || "").trim().toLowerCase();
      if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
        return json({ ok: false, error: "invalid_email" }, 400, origin);
      }
      const lang = (body && (body.lang === "en" || body.lang === "ja" || body.lang === "ko")) ? body.lang : "ko";

      let up;
      try {
        up = await fetch(NOTIFY_UPSTREAM, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email, topics: ["changes"], lang: lang })
        });
      } catch (_) {
        return json({ ok: false, error: "upstream_unreachable" }, 502, origin);
      }

      let data = null;
      try { data = await up.json(); } catch (_) { data = null; }
      if (!data || typeof data !== "object") {
        return json({ ok: false, error: "upstream_bad_response" }, 502, origin);
      }
      if (!up.ok || !data.ok) {
        const err = data.error || ("upstream_http_" + up.status);
        return json({ ok: false, error: String(err).slice(0, 80) }, up.status >= 400 && up.status < 500 ? up.status : 502, origin);
      }
      return json({
        ok: true,
        subscribed: true,
        welcome: data.welcome || "pending",
        resend_configured: !!data.resend_configured,
        updated: !!data.updated,
        topics: Array.isArray(data.topics) ? data.topics : ["changes"],
        lang: data.lang || lang
      }, 200, origin);
    }

    return env.ASSETS.fetch(request);
  }
};
