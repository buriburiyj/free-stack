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
    ko: "카드 등록 없이 0원으로 조립하는 풀스택 스택 빌더. Cloudflare·Supabase·Neon·Resend·Groq·Gemini 등 무료 티어 36종의 한도와 함정을 공식 문서로 확인해 정리했습니다.",
    en: "Zero-cost full-stack builder with no credit card. 36 free tiers — Cloudflare, Supabase, Neon, Resend, Groq, Gemini and more — with quotas and traps checked against official docs.",
    ja: "カード登録なしで0円に組むフルスタック構成ビルダー。Cloudflare・Supabase・Neon・Resend・Groq・Gemini など無料枠36種の上限と罠を公式ドキュメントで確認してまとめました。"
  };

  var state = {
    lang: "ko",
    theme: "light",
    preset: "ai",
    opts: { freeOnly: false, alwaysOn: false, easySignup: false },
    tab: "wrangler",
    cat: "all",
    filters: { card: false, alwaysOn: false, easySignup: false },
    q: ""
  };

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
  }
  function applyTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    try { localStorage.setItem("freestack_theme", state.theme); } catch (e) {}
    updateThemeLabel();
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
    var files = buildFiles(state.preset, state.opts);
    var active = files.filter(function (f) { return f.id === state.tab; })[0] || files[0];
    copyText(active.content);
  }
  function copyAllFiles() {
    var files = buildFiles(state.preset, state.opts);
    var text = files.map(function (f) { return "// ===== " + f.name + " =====\n" + f.content; }).join("\n");
    copyText(text);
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
    renderChrome();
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
  }
  function wireSubscribe() {
    var form = $("#sub-form");
    if (!form) return;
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
          if (d.welcome === "sent") setSubStatus(t("alertsOkSent"), false);
          else if (d.welcome === "failed") setSubStatus(t("alertsOkFailed"), false);
          else setSubStatus(t("alertsOk"), false);
          input.value = "";
        } else {
          var code = (d && d.error) || "error";
          if (code === "invalid_email" || code === "invalid_topics") setSubStatus(t("alertsErrEmail"), true);
          else setSubStatus(t("alertsErrNet"), true);
        }
      }).catch(function () {
        btn.disabled = false;
        btn.textContent = oldLabel || t("alertsBtn");
        setSubStatus(t("alertsErrNet"), true);
      });
    });
  }

  /* ---------- wiring ---------- */
  function wire() {
    var langSel = $("#lang-select");
    langSel.value = state.lang;
    langSel.addEventListener("change", function () {
      var v = langSel.value;
      state.lang = (v === "en" || v === "ja" || v === "ko") ? v : "ko";
      try { localStorage.setItem("freestack_lang", state.lang); } catch (e) {}
      renderAll();
    });
    $("#theme-btn").addEventListener("click", function () { applyTheme(state.theme === "dark" ? "light" : "dark"); });

    $("#preset-row").addEventListener("click", function (ev) {
      var b = ev.target.closest(".preset");
      if (!b) return;
      state.preset = b.getAttribute("data-preset");
      renderBuilder();
    });
    $("#opt-row").addEventListener("click", function (ev) {
      var b = ev.target.closest(".opt");
      if (!b) return;
      var k = b.getAttribute("data-opt");
      state.opts[k] = !state.opts[k];
      renderBuilder();
    });
    $("#starter-tabs").addEventListener("click", function (ev) {
      var b = ev.target.closest(".tab");
      if (!b) return;
      state.tab = b.getAttribute("data-file");
      renderBuilder();
    });
    $("#copy-active").addEventListener("click", copyActiveFile);
    $("#copy-all").addEventListener("click", copyAllFiles);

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
    } catch (e) {}
    document.documentElement.setAttribute("data-theme", state.theme);
    wire();
    renderAll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
