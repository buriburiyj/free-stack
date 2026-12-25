/**
 * free-stack — Cloudflare Pages advanced-mode worker
 * EMAIL CAPTURE + SPONSOR INQUIRIES (KV binding FREESTACK_KV)
 *   POST /api/subscribe        {email, lang} → sub:<email> (dedupe) + total_subscribers
 *   POST /api/sponsor-inquiry  {company, email, area, message, lang} → sponsor:<id>
 * AUTH (KV binding FREESTACK_KV, HMAC secret AUTH_SECRET)
 *   POST /api/auth/signup · POST /api/auth/login · POST /api/auth/logout · GET /api/auth/me
 *   POST /api/user/sync  (preset / options / language / theme)
 *   GET  /api/auth/google/start · GET /api/auth/google/callback  (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)
 * GET /api/health
 * 나머지 요청은 정적 자산(env.ASSETS)으로 그대로 전달한다.
 */
import { createAdminSuite } from "./_lib/passkey-admin.js";

/* Passkey admin + VIP invite links (reusable module public/_lib/passkey-admin.js) */
const adminSuite = createAdminSuite({
  siteName: "free-stack",
  rpId: "yjun-free-stack.pages.dev",
  origin: "https://yjun-free-stack.pages.dev",
  kvBinding: "FREESTACK_KV",
  cookiePrefix: "fs",
  setupTokenEnv: "ADMIN_SETUP_TOKEN",
  secretEnvs: ["ADMIN_SESSION_SECRET", "AUTH_SECRET"],
  vipPages: ["/", "/index.html"]
});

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
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff"
  });
  if (origin) h.set("Access-Control-Allow-Origin", origin);
  return new Response(JSON.stringify(obj), { status: status || 200, headers: h });
}

/* ================================================================== auth
 * Email + password (PBKDF2-SHA256) and Google OAuth, HMAC-SHA256 session tokens,
 * cloud sync of the selected stack (preset + options), language and theme.
 * KV binding FREESTACK_KV: user:<email>, oauth_state:<state>.
 */
const AUTH_ITER = 100000;
const SESSION_TTL_SEC = 60 * 60 * 24 * 30; /* 30 days */
const SYNC_MAX_BYTES = 8192;
const SITE_URL = "https://yjun-free-stack.pages.dev/";
const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_TOKENINFO_ENDPOINT = "https://oauth2.googleapis.com/tokeninfo";
const authRateMap = new Map();
const AUTH_RATE_LIMIT = 40;
const AUTH_RATE_WINDOW_MS = 60000;
const textEnc = new TextEncoder();
const textDec = new TextDecoder();

function checkRate(ip, map, limit) {
  const now = Date.now();
  let arr = map.get(ip) || [];
  arr = arr.filter((t) => now - t < AUTH_RATE_WINDOW_MS);
  if (arr.length >= limit) { map.set(ip, arr); return false; }
  arr.push(now);
  map.set(ip, arr);
  if (map.size > 500) {
    for (const [k, v] of map) {
      if (!v.length || now - v[v.length - 1] > AUTH_RATE_WINDOW_MS) map.delete(k);
    }
  }
  return true;
}

function normalizeEmail(s) {
  return String(s == null ? "" : s).trim().toLowerCase();
}

function validEmail(e) {
  return typeof e === "string" && e.length >= 5 && e.length <= 254 && EMAIL_RE.test(e);
}

function bytesToHex(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, "0");
  return s;
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

function b64urlEncode(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function b64urlEncodeText(str) {
  return b64urlEncode(textEnc.encode(str));
}

function b64urlDecodeText(str) {
  let s = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
  s += "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return textDec.decode(bytes);
}

function randomHex(nBytes) {
  const b = new Uint8Array(nBytes);
  crypto.getRandomValues(b);
  return bytesToHex(b);
}

function constantTimeEqual(a, b) {
  const x = String(a || "");
  const y = String(b || "");
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

async function pbkdf2Hex(password, saltHex, iterations) {
  const keyMaterial = await crypto.subtle.importKey("raw", textEnc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: hexToBytes(saltHex), iterations: iterations || AUTH_ITER, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

async function hmacSign(data, secret) {
  const key = await crypto.subtle.importKey("raw", textEnc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, textEnc.encode(data));
  return b64urlEncode(new Uint8Array(sig));
}

async function issueSessionToken(env, email, pv) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64urlEncodeText(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64urlEncodeText(JSON.stringify({ sub: email, iat: now, exp: now + SESSION_TTL_SEC, pv: pv || 1 }));
  const body = header + "." + payload;
  const sig = await hmacSign(body, env.AUTH_SECRET);
  return {
    token: body + "." + sig,
    expiresAt: new Date((now + SESSION_TTL_SEC) * 1000).toISOString()
  };
}

async function verifySessionToken(env, token) {
  if (!token || !env.AUTH_SECRET || !env.FREESTACK_KV) return null;
  const parts = String(token).split(".");
  if (parts.length !== 3) return null;
  const expected = await hmacSign(parts[0] + "." + parts[1], env.AUTH_SECRET);
  if (!constantTimeEqual(parts[2], expected)) return null;
  let payload = null;
  try { payload = JSON.parse(b64urlDecodeText(parts[1])); } catch (_) { return null; }
  if (!payload || !payload.sub) return null;
  const now = Math.floor(Date.now() / 1000);
  if (!payload.exp || payload.exp < now) return null;
  const user = await env.FREESTACK_KV.get("user:" + payload.sub, "json");
  if (!user || !user.email) return null;
  if ((user.pv || 1) !== (payload.pv || 1)) return null;
  return { email: user.email, user, payload };
}

function bearerToken(request) {
  const auth = request.headers.get("Authorization") || "";
  if (!/^Bearer\s+/i.test(auth)) return "";
  return auth.replace(/^Bearer\s+/i, "").trim();
}

async function readJsonBody(request, maxBytes) {
  const raw = await request.text();
  if (raw.length > (maxBytes || 8192)) return { error: "payload_too_large" };
  try {
    const body = JSON.parse(raw || "{}");
    if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "invalid_json" };
    return { body };
  } catch (_) {
    return { error: "invalid_json" };
  }
}

function publicUser(user) {
  const provider = user.provider || (user.hash ? "password" : (user.googleSub ? "google" : "password"));
  return {
    email: user.email,
    provider,
    name: user.name || "",
    picture: user.picture || "",
    createdAt: user.createdAt || null,
    has_password: !!user.hash,
    google_linked: !!user.googleSub
  };
}

const PRESETS = ["ai", "saas", "bot", "static"];

function sanitizeCloudState(input) {
  const out = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return out;
  if (["ko", "en", "ja"].includes(input.lang)) out.lang = input.lang;
  if (input.theme === "light" || input.theme === "dark") out.theme = input.theme;
  if (PRESETS.includes(input.preset)) out.preset = input.preset;
  if (input.opts && typeof input.opts === "object" && !Array.isArray(input.opts)) {
    out.opts = {
      freeOnly: !!input.opts.freeOnly,
      alwaysOn: !!input.opts.alwaysOn,
      easySignup: !!input.opts.easySignup
    };
  }
  return out;
}

async function handleSignup(request, env, cors) {
  const parsed = await readJsonBody(request, 8192);
  if (parsed.error) return json({ ok: false, error: parsed.error }, parsed.error === "payload_too_large" ? 413 : 400, cors);
  const email = normalizeEmail(parsed.body.email);
  const password = String(parsed.body.password == null ? "" : parsed.body.password);
  if (!validEmail(email)) return json({ ok: false, error: "invalid_email" }, 400, cors);
  if (password.length < 6) return json({ ok: false, error: "password_too_short" }, 400, cors);
  if (password.length > 200) return json({ ok: false, error: "password_too_long" }, 400, cors);

  const key = "user:" + email;
  let existing = null;
  try { existing = await env.FREESTACK_KV.get(key, "json"); } catch (_) {}
  if (existing) {
    if (existing.googleSub && !existing.hash) return json({ ok: false, error: "use_google" }, 409, cors);
    return json({ ok: false, error: "email_taken" }, 409, cors);
  }
  const salt = randomHex(16);
  const hash = await pbkdf2Hex(password, salt, AUTH_ITER);
  const now = new Date().toISOString();
  const record = {
    email,
    provider: "password",
    salt,
    hash,
    iter: AUTH_ITER,
    pv: 1,
    createdAt: now,
    updatedAt: now,
    state: {},
    stateUpdatedAt: null
  };
  await env.FREESTACK_KV.put(key, JSON.stringify(record));
  const session = await issueSessionToken(env, email, record.pv);
  return json({
    ok: true,
    email,
    token: session.token,
    expiresAt: session.expiresAt,
    user: publicUser(record),
    state: record.state
  }, 200, cors);
}

async function handleLogin(request, env, cors) {
  const parsed = await readJsonBody(request, 8192);
  if (parsed.error) return json({ ok: false, error: parsed.error }, parsed.error === "payload_too_large" ? 413 : 400, cors);
  const email = normalizeEmail(parsed.body.email);
  const password = String(parsed.body.password == null ? "" : parsed.body.password);
  if (!validEmail(email) || !password) return json({ ok: false, error: "invalid_credentials" }, 401, cors);

  const user = await env.FREESTACK_KV.get("user:" + email, "json");
  if (!user || !user.hash || !user.salt) {
    if (user && user.googleSub) return json({ ok: false, error: "use_google" }, 401, cors);
    return json({ ok: false, error: "invalid_credentials" }, 401, cors);
  }
  const hash = await pbkdf2Hex(password, user.salt, user.iter || AUTH_ITER);
  if (!constantTimeEqual(hash, user.hash)) return json({ ok: false, error: "invalid_credentials" }, 401, cors);

  const session = await issueSessionToken(env, email, user.pv || 1);
  return json({
    ok: true,
    email,
    token: session.token,
    expiresAt: session.expiresAt,
    user: publicUser(user),
    state: user.state || {}
  }, 200, cors);
}

async function handleLogout(request, env, cors) {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405, cors);
  const v = await verifySessionToken(env, bearerToken(request));
  if (v) {
    const user = v.user;
    user.pv = (user.pv || 1) + 1;
    user.updatedAt = new Date().toISOString();
    await env.FREESTACK_KV.put("user:" + user.email, JSON.stringify(user));
  }
  return json({ ok: true }, 200, cors);
}

async function handleMe(request, env, cors) {
  const v = await verifySessionToken(env, bearerToken(request));
  if (!v) return json({ ok: false, error: "unauthorized" }, 401, cors);
  return json({
    ok: true,
    user: publicUser(v.user),
    state: v.user.state || {}
  }, 200, cors);
}

async function handleUserSync(request, env, cors) {
  const v = await verifySessionToken(env, bearerToken(request));
  if (!v) return json({ ok: false, error: "unauthorized" }, 401, cors);
  const parsed = await readJsonBody(request, SYNC_MAX_BYTES);
  if (parsed.error) return json({ ok: false, error: parsed.error }, parsed.error === "payload_too_large" ? 413 : 400, cors);
  const cleanState = sanitizeCloudState(parsed.body.state);
  const now = new Date().toISOString();
  const user = v.user;
  user.state = cleanState;
  user.stateUpdatedAt = now;
  user.updatedAt = now;
  await env.FREESTACK_KV.put("user:" + user.email, JSON.stringify(user));
  return json({ ok: true, state: cleanState, stateUpdatedAt: now }, 200, cors);
}

function googleConfigured(env) {
  return !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.AUTH_SECRET && env.FREESTACK_KV);
}

function googleRedirectUri(env, request) {
  return env.GOOGLE_REDIRECT_URI || (new URL(request.url).origin + "/api/auth/google/callback");
}

function siteOriginAllowed(origin) {
  if (!origin) return false;
  return ALLOWED.indexOf(origin) !== -1 || LOCAL_RE.test(origin);
}

function authRedirect(target, extra) {
  const sep = /[#&]$/.test(target) ? "" : (target.indexOf("#") >= 0 ? "&" : "#");
  return new Response(null, { status: 302, headers: { Location: target + sep + extra, "Cache-Control": "no-store" } });
}

async function handleGoogleStart(request, url, env, cors) {
  if (!env.FREESTACK_KV) return json({ ok: false, error: "kv_not_bound" }, 500, cors);
  if (!googleConfigured(env)) return json({ ok: false, error: "google_not_configured" }, 503, cors);
  const state = randomHex(24);
  let target = SITE_URL + "#";
  const ro = url.searchParams.get("origin") || "";
  const rp = url.searchParams.get("path") || "";
  if (ro && siteOriginAllowed(ro)) {
    const path = rp && /^\/(?!\/)/.test(rp) ? rp : "/";
    target = ro + path + "#";
  }
  await env.FREESTACK_KV.put("oauth_state:" + state, JSON.stringify({ target, ts: Date.now() }), { expirationTtl: 600 });
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: googleRedirectUri(env, request),
    response_type: "code",
    scope: "openid email profile",
    state,
    include_granted_scopes: "true",
    prompt: "select_account"
  });
  return new Response(null, { status: 302, headers: { Location: GOOGLE_AUTH_ENDPOINT + "?" + params.toString(), "Cache-Control": "no-store" } });
}

async function handleGoogleCallback(request, url, env) {
  const err = url.searchParams.get("error");
  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";
  let record = null;
  if (state && env.FREESTACK_KV) {
    try { record = await env.FREESTACK_KV.get("oauth_state:" + state, "json"); } catch (_) {}
    try { await env.FREESTACK_KV.delete("oauth_state:" + state); } catch (_) {}
  }
  const target = (record && record.target) || (SITE_URL + "#");
  if (!googleConfigured(env)) return authRedirect(target, "auth_error=google_not_configured");
  if (err) return authRedirect(target, "auth_error=" + encodeURIComponent(err));
  if (!code || !state || !record) return authRedirect(target, "auth_error=invalid_state");

  const form = new URLSearchParams({
    code,
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    redirect_uri: googleRedirectUri(env, request),
    grant_type: "authorization_code"
  });
  let tokenData = null;
  try {
    const r = await fetch(GOOGLE_TOKEN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString()
    });
    tokenData = await r.json();
    if (!r.ok) return authRedirect(target, "auth_error=token_exchange_failed");
  } catch (_) {
    return authRedirect(target, "auth_error=token_exchange_failed");
  }
  const idToken = tokenData && tokenData.id_token;
  if (!idToken) return authRedirect(target, "auth_error=missing_id_token");

  let info = null;
  try {
    const r = await fetch(GOOGLE_TOKENINFO_ENDPOINT + "?id_token=" + encodeURIComponent(idToken));
    info = await r.json();
    if (!r.ok) return authRedirect(target, "auth_error=invalid_id_token");
  } catch (_) {
    return authRedirect(target, "auth_error=invalid_id_token");
  }
  if (String(info.aud || "") !== String(env.GOOGLE_CLIENT_ID)) return authRedirect(target, "auth_error=aud_mismatch");
  const emailVerified = info.email_verified === true || info.email_verified === "true";
  const email = normalizeEmail(info.email);
  if (!emailVerified || !validEmail(email)) return authRedirect(target, "auth_error=email_not_verified");

  const key = "user:" + email;
  let user = null;
  try { user = await env.FREESTACK_KV.get(key, "json"); } catch (_) {}
  const now = new Date().toISOString();
  if (!user) {
    user = {
      email,
      provider: "google",
      googleSub: String(info.sub || ""),
      pv: 1,
      createdAt: now,
      updatedAt: now,
      state: {},
      stateUpdatedAt: null
    };
  } else {
    user.googleSub = String(info.sub || user.googleSub || "");
    if (!user.hash) user.provider = "google";
    user.pv = user.pv || 1;
    user.updatedAt = now;
  }
  if (info.name) user.name = String(info.name).slice(0, 80);
  if (info.picture) user.picture = String(info.picture).slice(0, 400);
  if (!user.state) user.state = {};
  await env.FREESTACK_KV.put(key, JSON.stringify(user));
  const session = await issueSessionToken(env, email, user.pv || 1);
  return authRedirect(target, "auth=" + encodeURIComponent(session.token));
}

async function handleAuthRoute(request, url, env) {
  const origin = corsOrigin(request);
  const path = url.pathname;
  if (request.method === "OPTIONS") {
    const h = new Headers({
      "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    });
    if (origin) h.set("Access-Control-Allow-Origin", origin);
    return new Response(null, { status: 204, headers: h });
  }
  if (path === "/api/auth/google/start") {
    if (request.method !== "GET") return json({ ok: false, error: "method_not_allowed" }, 405, origin);
    return handleGoogleStart(request, url, env, origin);
  }
  if (path === "/api/auth/google/callback") {
    if (request.method !== "GET") return json({ ok: false, error: "method_not_allowed" }, 405, origin);
    return handleGoogleCallback(request, url, env);
  }
  if (!env.FREESTACK_KV) return json({ ok: false, error: "kv_not_bound" }, 500, origin);
  if (!env.AUTH_SECRET) return json({ ok: false, error: "auth_not_configured" }, 503, origin);

  if (path === "/api/auth/signup" || path === "/api/auth/login") {
    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405, origin);
    const ip = request.headers.get("CF-Connecting-IP") || "anon";
    if (!checkRate(ip, authRateMap, AUTH_RATE_LIMIT)) return json({ ok: false, error: "rate_limited" }, 429, origin);
    return path === "/api/auth/signup" ? handleSignup(request, env, origin) : handleLogin(request, env, origin);
  }
  if (path === "/api/auth/logout") {
    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405, origin);
    return handleLogout(request, env, origin);
  }
  if (path === "/api/auth/me") {
    if (request.method !== "GET") return json({ ok: false, error: "method_not_allowed" }, 405, origin);
    return handleMe(request, env, origin);
  }
  if (path === "/api/user/sync") {
    if (request.method !== "POST" && request.method !== "PUT") return json({ ok: false, error: "method_not_allowed" }, 405, origin);
    return handleUserSync(request, env, origin);
  }
  return json({ ok: false, error: "not_found" }, 404, origin);
}

/* ================================================================== email capture + sponsor inquiries
 * POST /api/subscribe        {email, lang} → FREESTACK_KV sub:<email> (dedupe, stores only email/lang)
 * POST /api/sponsor-inquiry  {company, email, area, message, lang} → FREESTACK_KV sponsor:<id>
 */
const SUB_RATE_LIMIT = 20;
const SPONSOR_RATE_LIMIT = 12;
const subRateMap = new Map();
const sponsorRateMap = new Map();
const SPONSOR_EMAIL = "yjunclaude@gmail.com";
const SPONSOR_AREAS = ["slot", "plan", "other"];

function cleanText(value, maxLen) {
  return String(value == null ? "" : value)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .trim()
    .slice(0, maxLen);
}

function apiPreflight(origin) {
  const h = new Headers({
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  });
  if (origin) h.set("Access-Control-Allow-Origin", origin);
  return new Response(null, { status: 204, headers: h });
}

async function subscriberCount(env) {
  let total = 0;
  let cursor;
  for (let i = 0; i < 10; i++) {
    const res = await env.FREESTACK_KV.list({ prefix: "sub:", cursor });
    total += (res.keys || []).length;
    if (res.list_complete || !res.cursor) break;
    cursor = res.cursor;
  }
  return total;
}

async function handleSubscribe(request, env, origin) {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405, origin);
  if (!env.FREESTACK_KV) return json({ ok: false, error: "kv_not_bound" }, 500, origin);
  const ip = request.headers.get("CF-Connecting-IP") || "anon";
  if (!checkRate(ip, subRateMap, SUB_RATE_LIMIT)) return json({ ok: false, error: "rate_limited" }, 429, origin);
  const parsed = await readJsonBody(request, 4096);
  if (parsed.error) return json({ ok: false, error: parsed.error }, parsed.error === "payload_too_large" ? 413 : 400, origin);

  const email = normalizeEmail(parsed.body.email);
  if (!validEmail(email)) return json({ ok: false, error: "invalid_email" }, 400, origin);
  const lang = ["ko", "en", "ja"].includes(parsed.body.lang) ? parsed.body.lang : "ko";

  const key = "sub:" + email;
  let existing = null;
  try { existing = await env.FREESTACK_KV.get(key, "json"); } catch (_) {}
  const now = new Date().toISOString();
  let duplicate = false;
  if (existing) {
    duplicate = true;
    if (existing.lang !== lang) {
      existing.lang = lang;
      existing.updatedAt = now;
      try { await env.FREESTACK_KV.put(key, JSON.stringify(existing)); } catch (_) {}
    }
  } else {
    await env.FREESTACK_KV.put(key, JSON.stringify({
      email,
      lang,
      topics: ["freestack-weekly"],
      source: "freestack",
      createdAt: now,
      updatedAt: now
    }));
  }
  let total = 0;
  try { total = await subscriberCount(env); } catch (_) {}
  return json({
    ok: true,
    subscribed: true,
    duplicate,
    updated: duplicate,
    email,
    total_subscribers: total
  }, 200, origin);
}

async function handleSponsorInquiry(request, env, origin) {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405, origin);
  if (!env.FREESTACK_KV) return json({ ok: false, error: "kv_not_bound" }, 500, origin);
  const ip = request.headers.get("CF-Connecting-IP") || "anon";
  if (!checkRate(ip, sponsorRateMap, SPONSOR_RATE_LIMIT)) return json({ ok: false, error: "rate_limited" }, 429, origin);
  const parsed = await readJsonBody(request, 8192);
  if (parsed.error) return json({ ok: false, error: parsed.error }, parsed.error === "payload_too_large" ? 413 : 400, origin);

  const company = cleanText(parsed.body.company, 120);
  const email = normalizeEmail(parsed.body.email);
  const message = cleanText(parsed.body.message, 1500);
  const area = SPONSOR_AREAS.includes(parsed.body.area) ? parsed.body.area : "other";
  const lang = ["ko", "en", "ja"].includes(parsed.body.lang) ? parsed.body.lang : "ko";

  if (company.length < 1) return json({ ok: false, error: "invalid_company" }, 400, origin);
  if (!validEmail(email)) return json({ ok: false, error: "invalid_email" }, 400, origin);
  if (message.length < 2) return json({ ok: false, error: "invalid_message" }, 400, origin);

  const id = "sp_" + Date.now().toString(36) + "_" + randomHex(5);
  const record = {
    id,
    company,
    email,
    area,
    message,
    lang,
    source: "freestack",
    createdAt: new Date().toISOString()
  };
  await env.FREESTACK_KV.put("sponsor:" + id, JSON.stringify(record));
  return json({ ok: true, received: true, id, mailto: SPONSOR_EMAIL }, 200, origin);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    /* passkey admin + VIP invite links */
    const adminApiRes = await adminSuite.handleApi(request, env, url);
    if (adminApiRes) return adminApiRes;
    const adminDocRes = await adminSuite.handleDocument(request, env, url);
    if (adminDocRes) return adminDocRes;

    if (url.pathname === "/api/health") {
      return json({
        ok: true,
        service: "free-stack",
        auth_configured: !!(env && env.FREESTACK_KV && env.AUTH_SECRET),
        google_configured: !!(env && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.AUTH_SECRET && env.FREESTACK_KV),
        subscribe_configured: !!(env && env.FREESTACK_KV),
        sponsor_configured: !!(env && env.FREESTACK_KV),
        admin_configured: !!(env && env.FREESTACK_KV && env.ADMIN_SETUP_TOKEN && (env.AUTH_SECRET || env.ADMIN_SESSION_SECRET)),
        vip_configured: !!(env && env.FREESTACK_KV && (env.AUTH_SECRET || env.ADMIN_SESSION_SECRET))
      }, 200, corsOrigin(request));
    }

    if (url.pathname === "/api/subscribe" || url.pathname === "/api/sponsor-inquiry") {
      const origin = corsOrigin(request);
      if (request.method === "OPTIONS") return apiPreflight(origin);
      if (url.pathname === "/api/subscribe") return handleSubscribe(request, env, origin);
      return handleSponsorInquiry(request, env, origin);
    }

    if (url.pathname.indexOf("/api/auth/") === 0 || url.pathname === "/api/user/sync") {
      return handleAuthRoute(request, url, env);
    }

    return env.ASSETS.fetch(request);
  }
};
