/* free-stack — 0원 풀스택 조합기 프런트엔드 (외부 의존성 없음) */
(function () {
  "use strict";
  var D = window.FS_DATA;
  if (!D) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var byId = {};
  D.items.forEach(function (it) { byId[it.id] = it; });
  var catLabelKey = {};
  D.categories.forEach(function (c) { catLabelKey[c.id] = c.labelKey; });

  var TITLES = {
    ko: "free-stack — 0원 풀스택 조합기 · 카드 없이 호스팅·DB·메일·AI 조합",
    en: "free-stack — zero-cost full-stack builder · hosting, DB, email, AI without a card",
    ja: "free-stack — 0円フルスタック構成ビルダー · カードなしでホスティング・DB・メール・AI"
  };
  var DESCS = {
    ko: "카드 등록 없이 0원으로 조립하는 풀스택 스택 빌더. Cloudflare·Supabase·Neon·Resend·Groq·Gemini 등 무료 티어 38종의 한도와 함정을 공식 문서로 확인해 정리했습니다.",
    en: "Zero-cost full-stack builder with no credit card. 38 free tiers — Cloudflare, Supabase, Neon, Resend, Groq, Gemini and more — with quotas and traps checked against official docs.",
    ja: "カード登録なしで0円に組むフルスタック構成ビルダー。Cloudflare・Supabase・Neon・Resend・Groq・Gemini など無料枠38種の上限と罠を公式ドキュメントで確認してまとめました。"
  };

  var state = {
    lang: "ko",
    theme: "light",
    preset: "ai",
    opts: { freeOnly: false, alwaysOn: false, easySignup: false },
    tab: "wrangler",
    cat: "all",
    filters: { card: false, alwaysOn: false, easySignup: false },
    q: "",
    pwa: { deferred: null },
    auth: { token: null, user: null, syncState: "off", syncTimer: null, authTab: "login" },
    vip: { active: false, label: "" }
  };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  /* ---------- guest trial gate (무료 체험 2회 → 로그인) ---------- */
  var GUEST_KEY = "freestack_guest_v1";
  var GUEST_MAX = 2;
  function isAuthed() { return !!(state.auth && (state.auth.user || state.auth.token)); }
  function guestUsed() {
    var n = parseInt(lsGet(GUEST_KEY) || "0", 10);
    return isFinite(n) && n > 0 ? n : 0;
  }
  function guestLeft() { return Math.max(0, GUEST_MAX - guestUsed()); }
  function bumpGuest() { var n = guestUsed() + 1; lsSet(GUEST_KEY, String(n)); return n; }
  function updateGateUI() {
    var el = $("#guestBadge");
    if (!el) return;
    if (isAuthed() || isVipActive()) { el.hidden = true; return; }
    var left = guestLeft();
    el.hidden = false;
    el.classList.toggle("is-done", left <= 0);
    el.textContent = left > 0 ? t("gateLeft").replace("{n}", String(left)) : t("gateDone");
  }
  function openAuthGate() {
    openAuthDialog("signup");
    var msg = $("#authGateMsg");
    if (msg) { msg.textContent = t("gateLoginMsg"); msg.hidden = false; }
  }
  function gateAllow() {
    if (isAuthed() || isVipActive()) return true;
    if (guestLeft() > 0) { bumpGuest(); updateGateUI(); return true; }
    openAuthGate();
    return false;
  }

  /* ---------- VIP pass (ad-free, promo-free, bypasses the guest trial gate) ---------- */
  function isVipActive() { return !!(state.vip && state.vip.active); }
  function vipMsgKey(code) {
    return {
      invalid: "vipNoticeInvalid",
      used: "vipNoticeUsed",
      expired: "vipNoticeExpired",
      revoked: "vipNoticeRevoked"
    }[code] || "vipNoticeInvalid";
  }
  var vipNoticeCode = "";
  function applyVipUi() {
    var serverOn = document.documentElement.classList.contains("vip-clean");
    var on = isVipActive() || serverOn;
    if (on) document.documentElement.classList.add("vip-clean");
    var chip = $("#vipChip");
    if (chip) {
      chip.hidden = !on;
      if (on) chip.title = t("vipChipTitle").replace("{label}", state.vip.label || "VIP");
    }
    var nb = $("#vipNotice");
    if (nb) {
      if (vipNoticeCode) {
        nb.textContent = t(vipMsgKey(vipNoticeCode));
        nb.hidden = false;
      } else if (!on) {
        nb.hidden = true;
      }
    }
    if (on) {
      ["sponsorDialog", "sponsorOpenBtn"].forEach(function (id) {
        var n = $("#" + id);
        if (n) n.hidden = true;
      });
    }
    updateGateUI();
  }
  function initVip() {
    try {
      var params = new URLSearchParams(window.location.search);
      var code = params.get("vip_msg");
      if (code) {
        vipNoticeCode = code;
        params.delete("vip_msg");
        var qs = params.toString();
        window.history.replaceState(window.history.state, "", window.location.pathname + (qs ? "?" + qs : "") + window.location.hash);
      }
    } catch (_) {}
    fetch("/api/vip/status", { cache: "no-store", credentials: "same-origin" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.vip) state.vip = { active: true, label: d.label || "VIP" };
        else if (document.documentElement.classList.contains("vip-clean")) state.vip = { active: true, label: "VIP" };
        else state.vip = { active: false, label: "" };
        applyVipUi();
      })
      .catch(function () { applyVipUi(); });
  }

  /* ---------- i18n ---------- */
  function t(key) {
    var l = D.ui[state.lang] || D.ui.ko;
    if (l && Object.prototype.hasOwnProperty.call(l, key)) return l[key];
    if (D.ui.ko && Object.prototype.hasOwnProperty.call(D.ui.ko, key)) return D.ui.ko[key];
    return key;
  }
  function applyI18n() {
    document.documentElement.setAttribute("lang", state.lang);
    document.title = TITLES[state.lang] || TITLES.ko;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", DESCS[state.lang] || DESCS.ko);
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
    $$("[data-i18n-title]").forEach(function (el) { el.setAttribute("title", t(el.getAttribute("data-i18n-title"))); });
    $$("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });
    updateThemeLabel();
    updateGateUI();
  }
  function applyTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    lsSet("freestack_theme", state.theme);
    updateThemeLabel();
    if (state.auth && state.auth.user) scheduleSync();
  }
  function updateThemeLabel() {
    var btn = $("#theme-btn");
    if (btn) btn.textContent = state.theme === "dark" ? t("themeToLight") : t("themeToDark");
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function pick(obj) { return obj ? (obj[state.lang] || obj.ko || "") : ""; }
  function countByCat() {
    var out = { all: D.items.length };
    D.categories.forEach(function (c) { out[c.id] = 0; });
    D.items.forEach(function (it) { out[it.cat] = (out[it.cat] || 0) + 1; });
    return out;
  }

  /* ---------- builder ---------- */
  var SLOTS = [
    { key: "hosting", labelKey: "slotHosting", emptyKey: "" },
    { key: "backend", labelKey: "slotBackend", emptyKey: "emptyBackend" },
    { key: "database", labelKey: "slotDatabase", emptyKey: "emptyDb" },
    { key: "auth", labelKey: "slotAuth", emptyKey: "emptyAuth" },
    { key: "email", labelKey: "slotEmail", emptyKey: "" },
    { key: "ai", labelKey: "slotAi", emptyKey: "" }
  ];
  var PRESET_LABEL = { ai: "presetAi", saas: "presetSaas", bot: "presetBot", static: "presetStatic" };
  var PRESET_SUM = { ai: "presetSumAi", saas: "presetSumSaas", bot: "presetSumBot", static: "presetSumStatic" };

  function getStack(preset, opts) {
    var stack = { slots: {}, extras: [], limits: [], notes: [] };
    if (preset === "saas") {
      var always = !!opts.alwaysOn;
      stack.slots = {
        hosting: ["cf-pages"],
        backend: ["cf-workers"],
        database: always ? ["d1"] : ["supabase"],
        auth: always ? ["clerk"] : ["supabase-auth"],
        email: ["resend"],
        ai: ["gemini", "openrouter-free"]
      };
      stack.extras = ["oracle-af", "r2", "instabox", "altare"];
      stack.limits = always
        ? ["limWorkersCpu", "limD1Write", "limClerk", "limResend", "limGemini", "limOpenrouter"]
        : ["limSupabasePause", "limSupabaseSize", "limWorkersCpu", "limResend", "limGemini", "limOpenrouter"];
      if (always) stack.notes.push("noteAlwaysOn");
    } else if (preset === "bot") {
      stack.slots = {
        hosting: ["cf-pages"],
        backend: ["cf-workers"],
        database: ["upstash-redis"],
        auth: [],
        email: ["brevo"],
        ai: ["groq", "gemini"]
      };
      stack.extras = ["instabox", "altare", "oracle-af"];
      stack.limits = ["limCron", "limWorkersCpu", "limWorkersQuota", "limGroq", "limGemini", "limBrevo", "limLongBot"];
    } else if (preset === "static") {
      stack.slots = {
        hosting: ["cf-pages"],
        backend: [],
        database: [],
        auth: [],
        email: ["cf-email-routing"],
        ai: ["pollinations"]
      };
      stack.extras = ["gh-pages", "vercel-hobby", "netlify-free", "r2"];
      stack.limits = ["limPagesBuild", "limEmailRouting", "limPollinations"];
    } else {
      stack.slots = {
        hosting: ["cf-pages"],
        backend: ["cf-workers"],
        database: ["d1"],
        auth: ["clerk"],
        email: ["resend"],
        ai: ["groq", "gemini"]
      };
      stack.extras = ["oracle-af", "r2", "instabox", "altare"];
      stack.limits = ["limWorkersCpu", "limWorkersQuota", "limD1Write", "limGroq", "limGemini", "limResend", "limClerk"];
    }
    /* apply option filters to extras */
    stack.extras = stack.extras.filter(function (id) {
      var it = byId[id];
      if (!it) return false;
      if (opts.freeOnly && it.card !== "none") return false;
      if (opts.easySignup && (it.signup === "phone" || it.signup === "discord")) return false;
      if (opts.alwaysOn && it.sleep !== "none") return false;
      return true;
    });
    if (opts.freeOnly) stack.notes.push("noteFreeOnly");
    if (opts.easySignup) stack.notes.push("noteEasySignup");
    if (stack.limits.indexOf("limAlwaysNote") === -1) stack.limits.push("limAlwaysNote");
    return stack;
  }

  function cardBadgeClass(card) { return card === "none" ? "ok" : (card === "optional" ? "warn" : "bad"); }
  function cardBadgeKey(card) { return card === "none" ? "badgeCardNone" : (card === "optional" ? "badgeCardOptional" : "badgeCardRequired"); }
  function sleepBadgeClass(sleep) { return sleep === "none" ? "ok" : (sleep === "scale0" ? "warn" : "bad"); }
  function sleepBadgeKey(sleep) {
    return ({ none: "badgeSleepNone", scale0: "badgeSleepScale0", idle: "badgeSleepIdle", pause: "badgeSleepPause" })[sleep] || "badgeSleepNone";
  }
  function signupBadgeClass(signup) { return signup === "email" || signup === "none" ? "ok" : "bad"; }
  function signupBadgeKey(signup) {
    return ({ email: "badgeSignupEmail", phone: "badgeSignupPhone", discord: "badgeSignupDiscord", none: "badgeSignupNone" })[signup] || "badgeSignupEmail";
  }

  function miniBadges(it) {
    var out = "";
    if (it.card !== "none") out += '<span class="badge mini ' + cardBadgeClass(it.card) + '">' + esc(t(cardBadgeKey(it.card))) + "</span>";
    if (it.sleep !== "none") out += '<span class="badge mini ' + sleepBadgeClass(it.sleep) + '">' + esc(t(sleepBadgeKey(it.sleep))) + "</span>";
    return out;
  }

  function slotItemsHtml(ids) {
    var html = "";
    ids.forEach(function (id, i) {
      var it = byId[id];
      if (!it) return;
      var alt = (ids.length > 1 && i > 0);
      html += '<div class="stack-item" data-item="' + esc(id) + '">' +
        '<div class="stack-item-head">' +
          '<span class="stack-item-name">' + esc(it.name) + "</span>" +
          (alt ? '<span class="alt-mark">' + (state.lang === "ko" ? "폴백" : state.lang === "ja" ? "フォールバック" : "fallback") + "</span>" : "") +
          miniBadges(it) +
        "</div>" +
        '<span class="stack-item-free">' + esc(pick(it.free)) + "</span>" +
      "</div>";
    });
    return html;
  }

  function slotEmptyKey(preset, slotKey) {
    if (slotKey === "auth" && preset === "bot") return "emptyAuthBot";
    var def = SLOTS.filter(function (s) { return s.key === slotKey; })[0];
    return def && def.emptyKey ? def.emptyKey : "";
  }

  function renderBuilder() {
    var stack = getStack(state.preset, state.opts);
    $$("#preset-row .preset").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-preset") === state.preset)); });
    $$("#opt-row .opt").forEach(function (b) { b.setAttribute("aria-pressed", String(!!state.opts[b.getAttribute("data-opt")])); });
    $("#preset-sum").textContent = t(PRESET_SUM[state.preset] || "presetSumAi");

    var slotsHtml = "";
    SLOTS.forEach(function (sl) {
      var ids = stack.slots[sl.key] || [];
      slotsHtml += '<div class="slot" data-slot="' + sl.key + '">' +
        '<span class="slot-label">' + esc(t(sl.labelKey)) + "</span>" +
        '<div class="slot-items">' +
          (ids.length ? slotItemsHtml(ids) : '<span class="slot-empty">' + esc(t(slotEmptyKey(state.preset, sl.key) || "emptyAuth")) + "</span>") +
        "</div></div>";
    });
    $("#stack-slots").innerHTML = slotsHtml;

    var extrasEl = $("#stack-extras");
    if (stack.extras.length) {
      var chips = stack.extras.map(function (id) {
        var it = byId[id];
        if (!it) return "";
        return '<span class="extra-chip" data-item="' + esc(id) + '"><b>' + esc(it.name) + '</b><span>' + esc(pick(it.free)) + "</span></span>";
      }).join("");
      extrasEl.innerHTML = '<h4>' + esc(t("extrasTitle")) + '</h4><p class="hint">' + esc(t("extrasHint")) + '</p><div class="extra-chips">' + chips + "</div>";
      extrasEl.hidden = false;
    } else {
      extrasEl.innerHTML = "";
      extrasEl.hidden = true;
    }

    var notesEl = $("#stack-notes");
    notesEl.innerHTML = stack.notes.map(function (k) { return "<li>" + esc(t(k)) + "</li>"; }).join("");

    $("#limits-list").innerHTML = stack.limits.map(function (k) { return "<li>" + esc(t(k)) + "</li>"; }).join("");

    /* starter tabs */
    var files = buildFiles(state.preset, state.opts);
    $$("#starter-tabs .tab").forEach(function (b) {
      var id = b.getAttribute("data-file");
      b.setAttribute("aria-selected", String(id === state.tab));
      if (id === "arch") b.textContent = t("tabArch");
      if (id === "wrangler") b.textContent = t("tabWrangler");
      if (id === "env") b.textContent = t("tabEnv");
    });
    var active = files.filter(function (f) { return f.id === state.tab; })[0] || files[0];
    $("#code-view").textContent = active.content;
    clearCopyStatus();
  }

  function buildFiles(preset, opts) {
    var stack = getStack(preset, opts);
    var presetName = t(PRESET_LABEL[preset] || "presetAi");
    var header = t("tomlHeader").replace("{preset}", presetName);
    var always = !!opts.alwaysOn;
    var wrangler, env, flow;

    if (preset === "saas") {
      if (always) {
        wrangler = header + '\n\nname = "my-saas"\nmain = "src/index.js"\ncompatibility_date = "2026-12-20"\n\n[[d1_databases]]\nbinding = "DB"\ndatabase_name = "my-saas-db"\ndatabase_id = "<D1_DATABASE_ID>"\n\n[vars]\nAPP_ENV = "production"\n';
        env = t("cmCloudflare") + "\nCLOUDFLARE_ACCOUNT_ID=\n\n" + t("cmD1") + "\n\n" + t("cmClerk") + "\nCLERK_PUBLISHABLE_KEY=\nCLERK_SECRET_KEY=\n\n" + t("cmResend") + "\nRESEND_API_KEY=\n\n" + t("cmAiGemini") + "\nGEMINI_API_KEY=\n\n" + t("cmOpenrouter") + "\nOPENROUTER_API_KEY=\n";
        flow = t("flowSaasOn");
      } else {
        wrangler = header + '\n\nname = "my-saas"\nmain = "src/index.js"\ncompatibility_date = "2026-12-20"\n\n[vars]\nAPP_ENV = "production"\n';
        env = t("cmSupabase") + "\nSUPABASE_URL=\nSUPABASE_ANON_KEY=\nSUPABASE_SERVICE_ROLE_KEY=\n\n" + t("cmResend") + "\nRESEND_API_KEY=\n\n" + t("cmAiGemini") + "\nGEMINI_API_KEY=\n\n" + t("cmOpenrouter") + "\nOPENROUTER_API_KEY=\n";
        flow = t("flowSaas");
      }
    } else if (preset === "bot") {
      wrangler = header + '\n\nname = "my-bot"\nmain = "src/index.js"\ncompatibility_date = "2026-12-20"\n\n[triggers]\ncrons = ["*/5 * * * *"]\n';
      env = t("cmCloudflare") + "\nCLOUDFLARE_ACCOUNT_ID=\n\n" + t("cmUpstash") + "\nUPSTASH_REDIS_REST_URL=\nUPSTASH_REDIS_REST_TOKEN=\n\n" + t("cmAiGroq") + "\nGROQ_API_KEY=\n\n" + t("cmAiGemini") + "\nGEMINI_API_KEY=\n\n" + t("cmBrevo") + "\nBREVO_API_KEY=\n";
      flow = t("flowBot");
    } else if (preset === "static") {
      wrangler = header + '\n\nname = "my-site"\ncompatibility_date = "2026-12-20"\npages_build_output_dir = "public"\n';
      env = t("cmStatic") + "\n\n" + t("cmPasswordless") + "\n";
      flow = t("flowStatic");
    } else {
      wrangler = header + '\n\nname = "my-ai-app"\nmain = "src/index.js"\ncompatibility_date = "2026-12-20"\n\n[[d1_databases]]\nbinding = "DB"\ndatabase_name = "my-ai-app-db"\ndatabase_id = "<D1_DATABASE_ID>"\n';
      env = t("cmCloudflare") + "\nCLOUDFLARE_ACCOUNT_ID=\n\n" + t("cmD1") + "\n\n" + t("cmAiGroq") + "\nGROQ_API_KEY=\n\n" + t("cmAiGemini") + "\nGEMINI_API_KEY=\n\n" + t("cmClerk") + "\nCLERK_PUBLISHABLE_KEY=\nCLERK_SECRET_KEY=\n\n" + t("cmResend") + "\nRESEND_API_KEY=\n";
      flow = t("flowAi");
    }

    var slotLines = SLOTS.map(function (sl) {
      var ids = stack.slots[sl.key] || [];
      var val;
      if (ids.length) {
        val = ids.map(function (id) { var it = byId[id]; return it ? it.name : id; }).join(" → ");
      } else {
        val = t(slotEmptyKey(preset, sl.key) || "emptyAuth");
      }
      return "- " + t(sl.labelKey) + ": " + val;
    }).join("\n");

    var limitsLines = stack.limits.map(function (k) { return "- " + t(k); }).join("\n");
    var arch = t("archTitle").replace("{preset}", presetName) + "\n\n" + slotLines + "\n\n" + t("archCost") + "\n" + t("archVerified") + "\n\n" + t("archFlowHead") + "\n" + flow + "\n\n" + t("archLimitsHead") + "\n" + limitsLines + "\n";

    return [
      { id: "wrangler", name: "wrangler.toml", content: wrangler },
      { id: "env", name: ".env.example", content: env },
      { id: "arch", name: "ARCHITECTURE.md", content: arch }
    ];
  }

  /* ---------- copy ---------- */
  var copyTimer = null;
  function clearCopyStatus() {
    var el = $("#copy-status");
    if (!el) return;
    el.classList.remove("err");
  }
  function setCopyStatus(ok) {
    var el = $("#copy-status");
    if (!el) return;
    el.classList.toggle("err", !ok);
    el.textContent = ok ? t("copied") : t("copyFail");
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(function () { el.textContent = ""; }, 2400);
  }
  function copyText(text) {
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        setCopyStatus(!!ok);
      } catch (e) { setCopyStatus(false); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { setCopyStatus(true); }, fallback);
    } else {
      fallback();
    }
  }
  function copyActiveFile() {
    if (!gateAllow()) return;
    var files = buildFiles(state.preset, state.opts);
    var active = files.filter(function (f) { return f.id === state.tab; })[0] || files[0];
    copyText(active.content);
  }
  function copyAllFiles() {
    if (!gateAllow()) return;
    var files = buildFiles(state.preset, state.opts);
    var text = files.map(function (f) { return "// ===== " + f.name + " =====\n" + f.content; }).join("\n");
    copyText(text);
  }

  function downloadActiveFile() {
    if (!gateAllow()) return;
    var files = buildFiles(state.preset, state.opts);
    var active = files.filter(function (f) { return f.id === state.tab; })[0] || files[0];
    try {
      var blob = new Blob([active.content], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = active.name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 500);
      toast(t("downloaded"));
    } catch (e) { toast(t("copyFail")); }
  }

  /* ---------- catalog ---------- */
  function matches(it, cat, f, q) {
    if (cat !== "all" && it.cat !== cat) return false;
    if (f.card && it.card !== "none") return false;
    if (f.alwaysOn && it.sleep !== "none") return false;
    if (f.easySignup && !(it.signup === "email" || it.signup === "none")) return false;
    if (q) {
      var hay = [it.name, it.vendor, pick(it.free), pick(it.trap), it.cat].join(" ").toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  }
  function renderCatalog() {
    var q = state.q.trim().toLowerCase();
    var list = D.items.filter(function (it) { return matches(it, state.cat, state.filters, q); });
    $("#catalog-count").textContent = t("resultsCount").replace("{n}", String(list.length)).replace("{total}", String(D.items.length));
    var grid = $("#catalog-grid");
    if (!list.length) {
      grid.innerHTML = "";
      $("#catalog-empty").hidden = false;
      return;
    }
    $("#catalog-empty").hidden = true;
    grid.innerHTML = list.map(function (it) {
      return '<article class="card item" data-id="' + esc(it.id) + '">' +
        '<div class="card-top"><div><h4>' + esc(it.name) + '</h4><div class="vendor">' + esc(it.vendor) + '</div></div>' +
        '<span class="cat-tag">' + esc(t(catLabelKey[it.cat])) + "</span></div>" +
        '<p class="item-free">' + esc(pick(it.free)) + "</p>" +
        '<p class="item-trap"><b>' + esc(t("trapLabel")) + "</b>" + esc(pick(it.trap)) + "</p>" +
        '<div class="badges">' +
          '<span class="badge ' + cardBadgeClass(it.card) + '">' + esc(t(cardBadgeKey(it.card))) + "</span>" +
          '<span class="badge ' + sleepBadgeClass(it.sleep) + '">' + esc(t(sleepBadgeKey(it.sleep))) + "</span>" +
          '<span class="badge ' + signupBadgeClass(it.signup) + '">' + esc(t(signupBadgeKey(it.signup))) + "</span>" +
        "</div>" +
        '<div class="card-meta"><span>' + esc(t("verifiedLabel")) + " " + esc(it.verified) + "</span>" +
        (it.source ? '<a href="' + esc(it.source) + '" target="_blank" rel="noopener">' + esc(t("sourceLink")) + "</a>" : "") +
        "</div></article>";
    }).join("");
    var aiCross = $("#ai-cross");
    if (aiCross) aiCross.hidden = state.cat !== "ai";
  }

  function renderExcluded() {
    var el = $("#excluded-list");
    if (!el) return;
    el.innerHTML = D.excluded.map(function (x) {
      return "<li><b>" + esc(x.name) + "</b>" + esc(pick(x.reason)) + "</li>";
    }).join("");
  }

  function renderChrome() {
    var c = countByCat();
    $("#stat-items").textContent = String(D.items.length);
    $("#stat-cats").textContent = String(D.categories.length);
    $("#stat-presets").textContent = "4";
    $$("#cat-row .cat").forEach(function (b) {
      var id = b.getAttribute("data-cat");
      var base = t(b.getAttribute("data-i18n"));
      b.textContent = base + " · " + (c[id] || 0);
      b.setAttribute("aria-pressed", String(id === state.cat));
    });
    $$("#filter-row .filter").forEach(function (b) {
      b.setAttribute("aria-pressed", String(!!state.filters[b.getAttribute("data-filter")]));
    });
  }

  function renderAll() {
    applyI18n();
    var ls = $("#lang-select");
    if (ls) ls.value = state.lang;
    renderChrome();
    renderAuthHeader();
    renderBuilder();
    renderCatalog();
    renderExcluded();
  }

  /* ---------- subscribe ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function setSubStatus(text, isErr) {
    var el = $("#sub-status");
    el.textContent = text;
    el.classList.toggle("err", !!isErr);
    el.classList.toggle("ok", !isErr && !!text);
  }
  function wireSubscribe() {
    var form = $("#sub-form");
    if (!form) return;
    var subInput = $("#sub-email");
    var savedSub = lsGet("freestack_sub_email");
    if (subInput && savedSub && !subInput.value) subInput.value = savedSub;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var input = $("#sub-email");
      var email = (input.value || "").trim().toLowerCase();
      if (!EMAIL_RE.test(email) || email.length > 254) {
        setSubStatus(t("alertsErrEmail"), true);
        input.focus();
        return;
      }
      var btn = $("#sub-btn");
      btn.disabled = true;
      var oldLabel = btn.textContent;
      btn.textContent = t("alertsWorking");
      setSubStatus("", false);
      fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, lang: state.lang })
      }).then(function (r) {
        return r.json().catch(function () { return { ok: false, error: "bad_response" }; });
      }).then(function (d) {
        btn.disabled = false;
        btn.textContent = t("alertsBtn");
        if (d && d.ok) {
          lsSet("freestack_sub_email", email);
          input.value = email;
          setSubStatus(t(d.duplicate ? "alertsDup" : "alertsOk"), false);
        } else {
          var code = (d && d.error) || "error";
          if (code === "invalid_email") setSubStatus(t("alertsErrEmail"), true);
          else setSubStatus(t("alertsErrNet"), true);
        }
      }).catch(function () {
        btn.disabled = false;
        btn.textContent = oldLabel || t("alertsBtn");
        setSubStatus(t("alertsErrNet"), true);
      });
    });
  }

  /* ---------- sponsor inquiry ---------- */
  var SPONSOR_EMAIL = "yjunclaude@gmail.com";
  function openSponsorDialog() {
    var dlg = $("#sponsorDialog");
    if (!dlg) return;
    var err = $("#sponsorError"); if (err) { err.hidden = true; err.textContent = ""; }
    var st = $("#sponsorStatus"); if (st) { st.hidden = true; st.textContent = ""; }
    var em = $("#sponsorEmail");
    if (em && !em.value && state.auth.user && state.auth.user.email) em.value = state.auth.user.email;
    var ml = $("#sponsorMailto");
    if (ml) ml.setAttribute("href", "mailto:" + SPONSOR_EMAIL + "?subject=" + encodeURIComponent("free-stack sponsor inquiry"));
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
    var co = $("#sponsorCompany"); if (co) co.focus();
  }
  function closeSponsorDialog() {
    var dlg = $("#sponsorDialog");
    if (!dlg) return;
    if (dlg.close) dlg.close(); else dlg.removeAttribute("open");
  }
  function showSponsorError(key) {
    var err = $("#sponsorError");
    if (!err) return;
    err.textContent = t(key || "sponsorErrNet");
    err.hidden = false;
  }
  function submitSponsorInquiry() {
    var companyEl = $("#sponsorCompany"), emailEl = $("#sponsorEmail"), areaEl = $("#sponsorArea"), msgEl = $("#sponsorMessage");
    var btn = $("#sponsorSubmit");
    if (!companyEl || !emailEl || !msgEl || !btn) return;
    var company = String(companyEl.value || "").trim();
    var email = String(emailEl.value || "").trim().toLowerCase();
    var area = areaEl ? areaEl.value : "other";
    var message = String(msgEl.value || "").trim();
    var err = $("#sponsorError"); if (err) { err.hidden = true; err.textContent = ""; }
    var st = $("#sponsorStatus"); if (st) st.hidden = true;
    if (!company) { showSponsorError("sponsorErrCompany"); companyEl.focus(); return; }
    if (!EMAIL_RE.test(email) || email.length > 254) { showSponsorError("sponsorErrEmail"); emailEl.focus(); return; }
    if (message.length < 2) { showSponsorError("sponsorErrMessage"); msgEl.focus(); return; }
    btn.disabled = true;
    btn.textContent = t("sponsorWorking");
    fetch("/api/sponsor-inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company: company, email: email, area: area, message: message, lang: state.lang })
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: "bad_response" }; });
    }).then(function (d) {
      btn.disabled = false;
      btn.textContent = t("sponsorSend");
      if (d && d.ok) {
        companyEl.value = "";
        msgEl.value = "";
        if (st) { st.hidden = false; st.textContent = t("sponsorOk"); }
      } else if (d && d.error === "invalid_email") showSponsorError("sponsorErrEmail");
      else if (d && d.error === "invalid_company") showSponsorError("sponsorErrCompany");
      else if (d && d.error === "invalid_message") showSponsorError("sponsorErrMessage");
      else showSponsorError("sponsorErrNet");
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = t("sponsorSend");
      showSponsorError("sponsorErrNet");
    });
  }
  function wireSponsor() {
    var openBtn = $("#sponsorOpenBtn");
    if (openBtn) openBtn.addEventListener("click", openSponsorDialog);
    var slotBtn = $("#sponsorSlotBtn");
    if (slotBtn) slotBtn.addEventListener("click", openSponsorDialog);
    var dlg = $("#sponsorDialog");
    var closeBtn = $("#sponsorClose");
    if (closeBtn) closeBtn.addEventListener("click", closeSponsorDialog);
    if (dlg) dlg.addEventListener("click", function (e) { if (e.target === dlg) closeSponsorDialog(); });
    var form = $("#sponsorForm");
    if (form) form.addEventListener("submit", function (e) { e.preventDefault(); submitSponsorInquiry(); });
  }

  /* ---------- cloud sync (auth) ---------- */
  function persistPrefs() {
    lsSet("freestack_lang", state.lang);
    lsSet("freestack_theme", state.theme);
    lsSet("freestack_preset", state.preset);
    lsSet("freestack_opts", JSON.stringify(state.opts));
  }

  function cloudStatePayload() {
    return {
      lang: state.lang,
      theme: state.theme,
      preset: state.preset,
      opts: {
        freeOnly: !!state.opts.freeOnly,
        alwaysOn: !!state.opts.alwaysOn,
        easySignup: !!state.opts.easySignup
      }
    };
  }

  function setSyncLabel() {
    var el = $("#accountSync");
    if (!el) return;
    if (!state.auth.user) { el.textContent = ""; return; }
    if (state.auth.syncState === "saving") el.textContent = t("auth.sync_saving");
    else if (state.auth.syncState === "error") el.textContent = t("auth.sync_off");
    else el.textContent = t("auth.sync_ok");
  }

  function scheduleSync() {
    if (!state.auth.token || !state.auth.user) return;
    state.auth.syncState = "saving";
    setSyncLabel();
    clearTimeout(state.auth.syncTimer);
    state.auth.syncTimer = setTimeout(syncNow, 650);
  }

  function syncNow() {
    var token = state.auth.token;
    if (!token) return;
    var payload = JSON.stringify({ state: cloudStatePayload() });
    fetch("/api/user/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: payload
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false }; }).then(function (d) { if (d && typeof d === "object") d._status = r.status; return d; });
    }).then(function (data) {
      if (state.auth.token !== token) return;
      if (data && data.ok) {
        state.auth.syncState = "ok";
        setSyncLabel();
      } else if (data && data._status === 401) {
        clearAuthLocal();
      } else {
        state.auth.syncState = "error";
        setSyncLabel();
      }
    }).catch(function () {
      if (state.auth.token === token) { state.auth.syncState = "error"; setSyncLabel(); }
    });
  }

  /* ---------- auth UI ---------- */
  function avatarHtml(user) {
    var initial = String((user && (user.name || user.email)) || "?").trim().charAt(0).toUpperCase() || "?";
    if (user && user.picture) return '<img src="' + esc(user.picture) + '" alt="" referrerpolicy="no-referrer">';
    return esc(initial);
  }

  function bindAvatarFallback(scope, user) {
    if (!scope || !user || !user.picture) return;
    var img = scope.querySelector("img");
    if (!img) return;
    img.addEventListener("error", function () {
      var parent = img.parentNode;
      if (parent) parent.textContent = String((user.name || user.email) || "?").trim().charAt(0).toUpperCase() || "?";
    });
  }

  function renderAuthHeader() {
    var area = $("#authArea");
    if (!area) return;
    updateGateUI();
    var u = state.auth.user;
    document.documentElement.classList.toggle("is-authed", !!u);
    if (!u) {
      area.innerHTML = '<button type="button" class="auth-pill" id="authBtn">' + esc(t("auth.login")) + "</button>";
      var b = $("#authBtn");
      if (b) b.addEventListener("click", function () { openAuthDialog("login"); });
      return;
    }
    area.innerHTML = '<button type="button" class="account-chip" id="accountChip" aria-label="' + esc(t("auth.account_aria")) + '">' +
      '<span class="avatar" aria-hidden="true">' + avatarHtml(u) + "</span>" +
      '<span class="auth-email">' + esc(u.email) + "</span>" +
      "</button>" +
      '<button type="button" class="auth-out" id="authLogoutBtnTop">' + esc(t("auth.logout")) + "</button>";
    bindAvatarFallback(area, u);
    var chip = $("#accountChip");
    if (chip) chip.addEventListener("click", openAccountDialog);
    var out = $("#authLogoutBtnTop");
    if (out) out.addEventListener("click", doLogout);
  }

  function updateAuthDialogView() {
    var signedIn = !!state.auth.user;
    if (signedIn) { var gm = $("#authGateMsg"); if (gm) gm.hidden = true; }
    var so = $("#authSignedOut"), si = $("#authSignedIn");
    if (so) so.hidden = signedIn;
    if (si) si.hidden = !signedIn;
    var title = $("#authTitle");
    if (title) title.textContent = t(signedIn ? "auth.account_title" : "auth.title");
    if (signedIn) {
      var u = state.auth.user;
      var em = $("#accountEmail"); if (em) em.textContent = u.email;
      var pr = $("#accountProvider"); if (pr) pr.textContent = t(u.provider === "google" ? "auth.provider_google" : "auth.provider_password");
      var av = $("#accountAvatar");
      if (av) { av.innerHTML = avatarHtml(u); bindAvatarFallback(av, u); }
      setSyncLabel();
    }
    $$(".auth-tab").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-auth-tab") === state.auth.authTab);
    });
    var cw = $("#authConfirmWrap");
    if (cw) cw.hidden = state.auth.authTab !== "signup";
    var submit = $("#authSubmit");
    if (submit) submit.textContent = t(state.auth.authTab === "signup" ? "auth.tab_signup" : "auth.tab_login");
    var pw = $("#authPassword");
    if (pw) pw.setAttribute("autocomplete", state.auth.authTab === "signup" ? "new-password" : "current-password");
  }

  function openAuthDialog(tab) {
    if (tab) state.auth.authTab = tab;
    var gm = $("#authGateMsg"); if (gm) gm.hidden = true;
    var err = $("#authError"); if (err) { err.hidden = true; err.textContent = ""; }
    updateAuthDialogView();
    var g = $("#googleBtn");
    if (g) g.setAttribute("href", "/api/auth/google/start?origin=" + encodeURIComponent(location.origin) + "&path=" + encodeURIComponent(location.pathname + location.search));
    var dlg = $("#authDialog");
    if (dlg) {
      if (dlg.showModal) { if (!dlg.open) dlg.showModal(); }
      else dlg.setAttribute("open", "");
    }
  }

  function openAccountDialog() { openAuthDialog(state.auth.authTab || "login"); }

  function closeAuthDialog() {
    var dlg = $("#authDialog");
    if (!dlg) return;
    if (dlg.close) dlg.close(); else dlg.removeAttribute("open");
  }

  function showAuthError(key) {
    var err = $("#authError");
    if (!err) return;
    err.textContent = t(key || "auth.err_generic");
    err.hidden = false;
  }

  function authErrKey(code) {
    var map = {
      invalid_email: "auth.err_invalid_email",
      password_too_short: "auth.err_password_too_short",
      password_mismatch: "auth.err_password_mismatch",
      email_taken: "auth.err_email_taken",
      use_google: "auth.err_use_google",
      invalid_credentials: "auth.err_invalid_credentials",
      rate_limited: "auth.err_rate_limited",
      auth_not_configured: "auth.err_not_configured",
      kv_not_bound: "auth.err_not_configured"
    };
    return map[code] || "auth.err_generic";
  }

  function setAuthBusy(busy) {
    var btn = $("#authSubmit");
    if (!btn) return;
    btn.disabled = !!busy;
    btn.textContent = busy ? t("auth.working") : t(state.auth.authTab === "signup" ? "auth.tab_signup" : "auth.tab_login");
  }

  function applyUserData(user, cloud) {
    state.auth.user = user || null;
    if (cloud && typeof cloud === "object") {
      if (["ko", "en", "ja"].indexOf(cloud.lang) !== -1) state.lang = cloud.lang;
      if (cloud.theme === "light" || cloud.theme === "dark") state.theme = cloud.theme;
      if (["ai", "saas", "bot", "static"].indexOf(cloud.preset) !== -1) state.preset = cloud.preset;
      if (cloud.opts && typeof cloud.opts === "object") {
        state.opts = { freeOnly: !!cloud.opts.freeOnly, alwaysOn: !!cloud.opts.alwaysOn, easySignup: !!cloud.opts.easySignup };
      }
    }
    persistPrefs();
    document.documentElement.setAttribute("data-theme", state.theme);
    state.auth.syncState = "ok";
    renderAll();
    renderAuthHeader();
    updateAuthDialogView();
  }

  function clearAuthLocal() {
    state.auth.token = null;
    state.auth.user = null;
    state.auth.syncState = "off";
    clearTimeout(state.auth.syncTimer);
    lsDel("freestack_token");
    renderAuthHeader();
    updateAuthDialogView();
  }

  function submitAuth() {
    var tab = state.auth.authTab === "signup" ? "signup" : "login";
    var email = String($("#authEmail").value || "").trim().toLowerCase();
    var pw = String($("#authPassword").value || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { showAuthError("auth.err_invalid_email"); return; }
    if (pw.length < 6) { showAuthError("auth.err_password_too_short"); return; }
    if (tab === "signup" && pw !== String($("#authPassword2").value || "")) { showAuthError("auth.err_password_mismatch"); return; }
    var errEl = $("#authError"); if (errEl) { errEl.hidden = true; errEl.textContent = ""; }
    setAuthBusy(true);
    fetch("/api/auth/" + tab, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, password: pw })
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: "bad_response" }; }).then(function (d) { if (d && typeof d === "object") d._status = r.status; return d; });
    }).then(function (data) {
      setAuthBusy(false);
      if (data && data.ok && data.token) {
        state.auth.token = data.token;
        lsSet("freestack_token", data.token);
        var pw1 = $("#authPassword"); if (pw1) pw1.value = "";
        var pw2 = $("#authPassword2"); if (pw2) pw2.value = "";
        applyUserData(data.user, data.state);
        state.auth.syncState = "saving"; setSyncLabel();
        clearTimeout(state.auth.syncTimer);
        state.auth.syncTimer = setTimeout(function () {
          fetch("/api/user/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + state.auth.token },
            body: JSON.stringify({ state: cloudStatePayload() })
          }).then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
            .then(function (d) {
              if (d && d.ok) state.auth.syncState = "ok";
              else state.auth.syncState = "error";
              setSyncLabel();
            }).catch(function () { state.auth.syncState = "error"; setSyncLabel(); });
        }, 300);
        updateAuthDialogView();
        toast(t(tab === "signup" ? "auth.welcome" : "auth.welcome_back"));
      } else {
        showAuthError(authErrKey(data && data.error));
      }
    }).catch(function () {
      setAuthBusy(false);
      showAuthError("auth.err_generic");
    });
  }

  function doLogout() {
    var token = state.auth.token;
    if (token) {
      fetch("/api/auth/logout", { method: "POST", headers: { "Authorization": "Bearer " + token } }).catch(function () {});
    }
    clearAuthLocal();
    closeAuthDialog();
    toast(t("auth.logged_out"));
  }

  function consumeAuthHash() {
    var h = String(location.hash || "").replace(/^#/, "");
    if (!h) return false;
    var parts = h.split("&");
    var token = null, errCode = null;
    parts.forEach(function (p) {
      if (p.indexOf("auth=") === 0) token = decodeURIComponent(p.slice(5));
      else if (p.indexOf("auth_error=") === 0) errCode = decodeURIComponent(p.slice(11));
    });
    if (!token && !errCode) return false;
    if (token) {
      state.auth.token = token;
      lsSet("freestack_token", token);
    }
    if (errCode) toast(t("auth.err_google"));
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    return true;
  }

  function bootstrapAuth() {
    if (!state.auth.token) return;
    var token = state.auth.token;
    fetch("/api/auth/me", { headers: { "Authorization": "Bearer " + token } })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (d) { if (d && typeof d === "object") d._status = r.status; return d; }); })
      .then(function (data) {
        if (state.auth.token !== token) return;
        if (data && data.ok && data.user) {
          applyUserData(data.user, data.state);
          scheduleSync();
        } else if (data && data._status === 401) {
          clearAuthLocal();
        }
      })
      .catch(function () {});
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }

  /* ---------- PWA install banner ---------- */
  function isStandalone() {
    try {
      return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
    } catch (e) { return false; }
  }
  function isIOS() {
    var ua = navigator.userAgent || "";
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  }
  function pwaDismissed() { return lsGet("freestack_pwa_dismissed") === "1"; }
  function showPwaBar(mode) {
    var bar = $("#pwaBar");
    if (!bar) return;
    if (isStandalone() || pwaDismissed()) return;
    bar.setAttribute("data-mode", mode);
    bar.hidden = false;
    document.body.classList.add("pwa-open");
  }
  function hidePwaBar() {
    var bar = $("#pwaBar");
    if (bar) bar.hidden = true;
    document.body.classList.remove("pwa-open");
  }
  function initPwa() {
    window.addEventListener("beforeinstallprompt", function (e) {
      if (e && e.preventDefault) e.preventDefault();
      state.pwa.deferred = e;
      showPwaBar("install");
    });
    window.addEventListener("appinstalled", function () {
      state.pwa.deferred = null;
      hidePwaBar();
    });
    var bar = $("#pwaBar");
    if (!bar) return;
    var close = $("#pwaCloseBtn");
    if (close) close.addEventListener("click", function () {
      lsSet("freestack_pwa_dismissed", "1");
      hidePwaBar();
    });
    var install = $("#pwaInstallBtn");
    if (install) install.addEventListener("click", function () {
      var ev = state.pwa.deferred;
      if (!ev || typeof ev.prompt !== "function") { hidePwaBar(); return; }
      state.pwa.deferred = null;
      try {
        ev.prompt();
        var ch = ev.userChoice;
        if (ch && ch.then) ch.then(hidePwaBar, hidePwaBar);
        else hidePwaBar();
      } catch (e) { hidePwaBar(); }
    });
    if (isIOS() && !isStandalone() && !pwaDismissed()) showPwaBar("ios");
  }

  /* ---------- wiring ---------- */
  function wire() {
    var langSel = $("#lang-select");
    langSel.value = state.lang;
    langSel.addEventListener("change", function () {
      var v = langSel.value;
      state.lang = (v === "en" || v === "ja" || v === "ko") ? v : "ko";
      lsSet("freestack_lang", state.lang);
      renderAll();
      if (state.auth.user) scheduleSync();
    });
    $("#theme-btn").addEventListener("click", function () { applyTheme(state.theme === "dark" ? "light" : "dark"); });

    $("#preset-row").addEventListener("click", function (ev) {
      var b = ev.target.closest(".preset");
      if (!b) return;
      state.preset = b.getAttribute("data-preset");
      lsSet("freestack_preset", state.preset);
      renderBuilder();
      if (state.auth.user) scheduleSync();
    });
    $("#opt-row").addEventListener("click", function (ev) {
      var b = ev.target.closest(".opt");
      if (!b) return;
      var k = b.getAttribute("data-opt");
      state.opts[k] = !state.opts[k];
      lsSet("freestack_opts", JSON.stringify(state.opts));
      renderBuilder();
      if (state.auth.user) scheduleSync();
    });
    $("#starter-tabs").addEventListener("click", function (ev) {
      var b = ev.target.closest(".tab");
      if (!b) return;
      state.tab = b.getAttribute("data-file");
      renderBuilder();
    });
    $("#copy-active").addEventListener("click", copyActiveFile);
    $("#copy-all").addEventListener("click", copyAllFiles);
    var dlBtn = $("#download-active");
    if (dlBtn) dlBtn.addEventListener("click", downloadActiveFile);
    var spBtn = $("#save-preset");
    if (spBtn) spBtn.addEventListener("click", function () {
      if (!isAuthed()) { openAuthGate(); return; }
      persistPrefs();
      scheduleSync();
      toast(t("savePresetDone"));
    });
    var gb = $("#guestBadge");
    if (gb) gb.addEventListener("click", function () { if (!isAuthed()) openAuthGate(); });

    $("#cat-row").addEventListener("click", function (ev) {
      var b = ev.target.closest(".cat");
      if (!b) return;
      state.cat = b.getAttribute("data-cat");
      renderChrome();
      renderCatalog();
    });
    $("#filter-row").addEventListener("click", function (ev) {
      var b = ev.target.closest(".filter");
      if (!b) return;
      var k = b.getAttribute("data-filter");
      state.filters[k] = !state.filters[k];
      renderChrome();
      renderCatalog();
    });
    $("#catalog-search").addEventListener("input", function (ev) {
      state.q = ev.target.value || "";
      renderCatalog();
    });
    wireSubscribe();
    wireSponsor();

    /* auth dialog */
    var authDlg = $("#authDialog");
    var authClose = $("#authClose");
    if (authClose) authClose.addEventListener("click", closeAuthDialog);
    if (authDlg) authDlg.addEventListener("click", function (e) { if (e.target === authDlg) closeAuthDialog(); });
    $$(".auth-tab").forEach(function (b) {
      b.addEventListener("click", function () {
        state.auth.authTab = b.getAttribute("data-auth-tab") === "signup" ? "signup" : "login";
        var err = $("#authError"); if (err) { err.hidden = true; err.textContent = ""; }
        updateAuthDialogView();
      });
    });
    var authForm = $("#authForm");
    if (authForm) authForm.addEventListener("submit", function (e) { e.preventDefault(); submitAuth(); });
    var logoutBtn = $("#authLogoutBtn");
    if (logoutBtn) logoutBtn.addEventListener("click", doLogout);
  }

  function init() {
    try {
      var savedTheme = localStorage.getItem("freestack_theme");
      var attrTheme = document.documentElement.getAttribute("data-theme");
      state.theme = (savedTheme || attrTheme) === "dark" ? "dark" : "light";
      var savedLang = localStorage.getItem("freestack_lang");
      if (savedLang === "ko" || savedLang === "en" || savedLang === "ja") state.lang = savedLang;
      else {
        var nav = (navigator.language || "ko").toLowerCase();
        state.lang = nav.indexOf("ja") === 0 ? "ja" : (nav.indexOf("ko") === 0 ? "ko" : (nav.indexOf("en") === 0 ? "en" : "ko"));
      }
      var savedPreset = localStorage.getItem("freestack_preset");
      if (["ai", "saas", "bot", "static"].indexOf(savedPreset) !== -1) state.preset = savedPreset;
      var savedOpts = localStorage.getItem("freestack_opts");
      if (savedOpts) {
        var o = JSON.parse(savedOpts);
        if (o && typeof o === "object") {
          state.opts = { freeOnly: !!o.freeOnly, alwaysOn: !!o.alwaysOn, easySignup: !!o.easySignup };
        }
      }
      var savedToken = localStorage.getItem("freestack_token");
      if (savedToken) state.auth.token = savedToken;
    } catch (e) {}
    document.documentElement.setAttribute("data-theme", state.theme);
    wire();
    renderAll();
    renderAuthHeader();
    updateAuthDialogView();
    initPwa();
    consumeAuthHash();
    bootstrapAuth();
    initVip();
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
