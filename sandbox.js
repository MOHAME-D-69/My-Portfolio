(function () {
  "use strict";

  var apps = window.SANDBOX_APPS;
  var root = document.getElementById("workflowSandbox");
  if (!root || !Array.isArray(apps) || !apps.length) return;

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var copy = {
    en: {
      eyebrow: "LIVE EXPERIENCE · TRY IT AS A USER",
      headline: "FEEL THE AUTOMATION BEFORE YOU BUILD IT.",
      sub: "Pick a project below and tap any message inside the app — watch how the customer experiences it and what your team gets live.",
      promptHint: "TAP A MESSAGE TO TRY:",
      techClosed: "⚙️ Behind the Scenes (n8n & JSON)",
      techOpen: "✕ Hide Technical View",
      ctaBtn: "BUILD THIS FOR MY BUSINESS ↗",
      langBtn: "عربي (RTL)",
      modalTitle: "BUILD THIS FOR MY BUSINESS",
      modalSub: "The experience you just tested is pre-loaded below — send it directly via WhatsApp or Email."
    },
    ar: {
      eyebrow: "تجربة حية · جرّبها بنفسك كمستخدم",
      headline: "عيش تجربة المشروع قبل ما تبنيه.",
      sub: "اختار أي مشروع واضغط على أي رسالة جوه التطبيق — وشوف بعينك تجربة العميل والنتيجة اللي بتوصل لفريقك لحظياً.",
      promptHint: "اضغط على أي رسالة للتجربة:",
      techClosed: "⚙️ تفاصيل الكواليس (n8n & JSON)",
      techOpen: "✕ إخفاء التفاصيل التقنية",
      ctaBtn: "ابني النظام ده لشغلي ↗",
      langBtn: "ENGLISH",
      modalTitle: "اطلب بناء نفس النظام لبيزنسك",
      modalSub: "التجربة اللي جربتها متجهّزة تلقائياً تحت — ابعتها مباشرة على واتساب أو الإيميل."
    }
  };

  var state = {
    lang: "en",
    appId: apps[0].id,
    promptId: apps[0].prompts[0].id,
    showTech: false,
    timers: [],
    token: 0
  };

  function getApp() {
    for (var i = 0; i < apps.length; i++) {
      if (apps[i].id === state.appId) return apps[i];
    }
    return apps[0];
  }

  function getPrompt(app) {
    for (var i = 0; i < app.prompts.length; i++) {
      if (app.prompts[i].id === state.promptId) return app.prompts[i];
    }
    return app.prompts[0];
  }

  function clearTimers() {
    state.timers.forEach(function (t) { clearTimeout(t); });
    state.timers = [];
    state.token += 1;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (typeof text === "string") n.textContent = text;
    return n;
  }

  function applyTheme(app) {
    var t = app.theme;
    root.style.setProperty("--sb-accent", t.accent);
    root.style.setProperty("--sb-accent-2", t.accent2);
    root.style.setProperty("--sb-bg", t.bg);
    root.style.setProperty("--sb-surface", t.surface);
    root.style.setProperty("--sb-surface-2", t.surface2);
    root.style.setProperty("--sb-border", t.border);
    root.style.setProperty("--sb-glow", t.glow);
    root.setAttribute("data-sb-project", app.id);
    root.setAttribute("data-sb-lang", state.lang);
  }

  // DOM Elements
  var eyebrowEl = document.getElementById("sbEyebrow");
  var headlineEl = document.getElementById("sbHeadline");
  var subEl = document.getElementById("sbSub");
  var langBtn = document.getElementById("sbLangToggle");
  var tabsEl = document.getElementById("sbProjectTabs");
  var phoneEl = document.getElementById("sbPhoneMockup");
  var outcomeTitleEl = document.getElementById("sbOutcomeTitle");
  var outcomeStageEl = document.getElementById("sbOutcomeStage");
  var stepStripEl = document.getElementById("sbStepStrip");
  var impactEl = document.getElementById("sbImpactLine");
  var techToggleBtn = document.getElementById("sbTechToggle");
  var techDrawerEl = document.getElementById("sbTechDrawer");
  var ctaBtn = document.getElementById("sbCtaBtn");

  // Modal Elements
  var bfmModal = document.getElementById("buildForMeModal");
  var bfmClose = document.getElementById("bfmClose");
  var bfmTitle = document.getElementById("bfmTitle");
  var bfmSub = document.getElementById("bfmSub");
  var bfmConfigSummary = document.getElementById("bfmConfigSummary");
  var bfmNameInput = document.getElementById("bfmName");
  var bfmBizInput = document.getElementById("bfmBusiness");
  var bfmNotesInput = document.getElementById("bfmNotes");
  var bfmWaBtn = document.getElementById("bfmSendWa");
  var bfmEmailBtn = document.getElementById("bfmSendEmail");
  var bfmCopyBtn = document.getElementById("bfmCopyBrief");

  function renderTabs() {
    if (!tabsEl) return;
    tabsEl.innerHTML = "";
    apps.forEach(function (app) {
      var active = app.id === state.appId;
      var btn = el("button", "ux-tab" + (active ? " active" : ""));
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.style.setProperty("--tab-accent", app.theme.accent);

      btn.appendChild(el("span", "ux-tab-ico", app.appChrome.avatar));
      var textWrap = el("span", "ux-tab-copy");
      textWrap.appendChild(el("strong", "", app.tabName[state.lang]));
      textWrap.appendChild(el("small", "", app.tabTag[state.lang]));
      btn.appendChild(textWrap);

      btn.addEventListener("click", function () {
        if (state.appId === app.id) return;
        state.appId = app.id;
        state.promptId = app.prompts[0].id;
        renderExperience(false);
      });
      tabsEl.appendChild(btn);
    });
  }

  function renderStepStrip(steps, activeIndex, complete) {
    if (!stepStripEl) return;
    stepStripEl.innerHTML = "";
    steps.forEach(function (label, idx) {
      var cls = "ux-step";
      if (complete || idx < activeIndex) cls += " done";
      else if (idx === activeIndex) cls += " running";
      var pill = el("div", cls);
      pill.appendChild(el("span", "ux-step-dot"));
      pill.appendChild(el("span", "", label));
      stepStripEl.appendChild(pill);
    });
  }

  function renderOutcomeCard(app, prompt, pending) {
    if (!outcomeStageEl) return;
    outcomeStageEl.innerHTML = "";

    var card = el("div", "ux-outcome-card" + (pending ? " pending" : "") + (prompt.outcome.tone === "warn" ? " is-warn" : ""));

    if (prompt.outcomeType === "alsaeh-booking") {
      var o = prompt.outcome;
      card.appendChild(el("span", "ux-status-pill" + (o.tone === "warn" ? " warn" : ""), o.status[state.lang]));
      card.appendChild(el("h3", "ux-outcome-title", o.headline[state.lang]));
      var list = el("div", "ux-kv-list");
      o.rows.forEach(function (r) {
        var row = el("div", "ux-kv-row");
        row.appendChild(el("span", "ux-kv-k", r.k[state.lang]));
        row.appendChild(el("strong", "ux-kv-v", r.v));
        list.appendChild(row);
      });
      card.appendChild(list);
      card.appendChild(el("div", "ux-highlight-foot", o.badge[state.lang]));
    } else if (prompt.outcomeType === "edith-actions") {
      var eo = prompt.outcome;
      card.appendChild(el("span", "ux-status-pill" + (eo.tone === "warn" ? " warn" : ""), eo.status[state.lang]));
      var feed = el("div", "ux-action-feed");
      eo.actions.forEach(function (act) {
        var item = el("div", "ux-action-item");
        item.appendChild(el("span", "ux-action-ico", act.icon));
        var txt = el("div", "ux-action-txt");
        txt.appendChild(el("strong", "", act.title));
        txt.appendChild(el("span", "", act.detail));
        item.appendChild(txt);
        item.appendChild(el("span", "ux-action-check", "✓"));
        feed.appendChild(item);
      });
      card.appendChild(feed);
    } else if (prompt.outcomeType === "crm-card") {
      var co = prompt.outcome;
      var top = el("div", "ux-crm-head");
      top.appendChild(el("span", "ux-status-pill" + (co.tone === "warn" ? " warn" : ""), co.stage[state.lang]));
      top.appendChild(el("span", "ux-crm-value", co.dealValue));
      card.appendChild(top);
      card.appendChild(el("h3", "ux-outcome-title", co.leadName));

      var scoreWrap = el("div", "ux-score-wrap");
      var scoreHead = el("div", "ux-score-head");
      scoreHead.appendChild(el("span", "", state.lang === "ar" ? "درجة تأهيل العميل" : "Lead Qualification Score"));
      scoreHead.appendChild(el("strong", "", co.score + " / 100"));
      var bar = el("div", "ux-score-bar");
      var fill = el("div", "ux-score-fill");
      fill.style.width = (pending ? 25 : co.score) + "%";
      bar.appendChild(fill);
      scoreWrap.appendChild(scoreHead);
      scoreWrap.appendChild(bar);
      card.appendChild(scoreWrap);

      var clist = el("div", "ux-kv-list");
      co.details.forEach(function (d) {
        var row = el("div", "ux-kv-row");
        row.appendChild(el("span", "ux-kv-k", d.k[state.lang]));
        row.appendChild(el("strong", "ux-kv-v", d.v));
        clist.appendChild(row);
      });
      card.appendChild(clist);
    } else if (prompt.outcomeType === "clinic-slots") {
      var clo = prompt.outcome;
      card.appendChild(el("span", "ux-status-pill" + (clo.tone === "warn" ? " warn" : ""), clo.status[state.lang]));
      card.appendChild(el("h3", "ux-outcome-title", clo.doctor));
      var grid = el("div", "ux-slots-grid");
      clo.slots.forEach(function (s) {
        var box = el("div", "ux-slot-tile " + s.state);
        box.appendChild(el("strong", "", s.time));
        box.appendChild(el("span", "", s.label));
        grid.appendChild(box);
      });
      card.appendChild(grid);
      card.appendChild(el("div", "ux-highlight-foot", clo.note[state.lang]));
    }

    outcomeStageEl.appendChild(card);
  }

  function renderTechDrawer(prompt) {
    if (!techDrawerEl) return;
    techDrawerEl.hidden = !state.showTech;
    if (techToggleBtn) {
      techToggleBtn.textContent = state.showTech ? copy[state.lang].techOpen : copy[state.lang].techClosed;
      techToggleBtn.setAttribute("aria-expanded", state.showTech ? "true" : "false");
    }
    if (!state.showTech) return;

    techDrawerEl.innerHTML = "";
    var head = el("div", "ux-tech-head");
    head.appendChild(el("span", "ux-tech-branch", prompt.tech.branch));
    var nodesRow = el("div", "ux-tech-nodes");
    prompt.tech.nodes.forEach(function (n, idx) {
      nodesRow.appendChild(el("span", "ux-tech-node", n));
      if (idx < prompt.tech.nodes.length - 1) {
        nodesRow.appendChild(el("span", "ux-tech-arrow", "→"));
      }
    });
    var pre = el("pre", "ux-tech-json", JSON.stringify(prompt.tech.json, null, 2));
    pre.setAttribute("dir", "ltr");

    techDrawerEl.appendChild(head);
    techDrawerEl.appendChild(nodesRow);
    techDrawerEl.appendChild(pre);
  }

  function renderPhone(app, prompt, typing) {
    if (!phoneEl) return;
    phoneEl.className = "ux-phone style-" + app.appChrome.style;
    phoneEl.innerHTML = "";

    // Phone App Header
    var head = el("div", "ux-phone-head");
    head.appendChild(el("div", "ux-phone-avatar", app.appChrome.avatar));
    var info = el("div", "ux-phone-info");
    info.appendChild(el("strong", "", app.appChrome.title[state.lang]));
    info.appendChild(el("span", "", app.appChrome.status[state.lang]));
    head.appendChild(info);
    head.appendChild(el("span", "ux-phone-live-dot"));
    phoneEl.appendChild(head);

    // Chat Messages Area
    var chat = el("div", "ux-phone-chat");

    var greet = el("div", "ux-bubble bot greet", app.appChrome.greeting[state.lang]);
    greet.setAttribute("dir", "auto");
    chat.appendChild(greet);

    var uMsg = el("div", "ux-bubble user", prompt.userMsg[state.lang]);
    uMsg.setAttribute("dir", "auto");
    chat.appendChild(uMsg);

    if (typing) {
      var dots = el("div", "ux-bubble bot typing");
      dots.appendChild(el("span", "dot"));
      dots.appendChild(el("span", "dot"));
      dots.appendChild(el("span", "dot"));
      chat.appendChild(dots);
    } else {
      var bMsg = el("div", "ux-bubble bot reply", prompt.botReply[state.lang]);
      bMsg.setAttribute("dir", "auto");
      chat.appendChild(bMsg);
    }
    phoneEl.appendChild(chat);

    // Quick-Tap Prompt Chips inside phone footer
    var composer = el("div", "ux-phone-prompts");
    composer.appendChild(el("span", "ux-prompts-label", copy[state.lang].promptHint));
    var chips = el("div", "ux-prompts-list");
    app.prompts.forEach(function (p) {
      var active = p.id === prompt.id;
      var btn = el("button", "ux-prompt-chip" + (active ? " active" : ""), p.chip[state.lang]);
      btn.type = "button";
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.addEventListener("click", function () {
        state.promptId = p.id;
        renderExperience(false);
      });
      chips.appendChild(btn);
    });
    composer.appendChild(chips);
    phoneEl.appendChild(composer);
  }

  function renderExperience(instant) {
    clearTimers();
    var myToken = state.token;
    var app = getApp();
    var prompt = getPrompt(app);
    var c = copy[state.lang];

    applyTheme(app);
    if (eyebrowEl) eyebrowEl.textContent = c.eyebrow;
    if (headlineEl) headlineEl.textContent = c.headline;
    if (subEl) subEl.textContent = c.sub;
    if (langBtn) langBtn.textContent = c.langBtn;
    if (outcomeTitleEl) outcomeTitleEl.textContent = app.outcomeTitle[state.lang];
    if (impactEl) impactEl.textContent = app.impactLine[state.lang];
    if (ctaBtn) ctaBtn.textContent = c.ctaBtn;

    renderTabs();
    renderTechDrawer(prompt);

    if (instant || prefersReducedMotion) {
      renderPhone(app, prompt, false);
      renderStepStrip(prompt.steps, prompt.steps.length, true);
      renderOutcomeCard(app, prompt, false);
      return;
    }

    // Smooth typing + step-by-step live feel (~720ms total)
    renderPhone(app, prompt, true);
    renderOutcomeCard(app, prompt, true);
    renderStepStrip(prompt.steps, 0, false);

    prompt.steps.forEach(function (_, idx) {
      var t = setTimeout(function () {
        if (myToken !== state.token) return;
        renderStepStrip(prompt.steps, idx, false);
      }, idx * 170);
      state.timers.push(t);
    });

    var tDone = setTimeout(function () {
      if (myToken !== state.token) return;
      renderPhone(app, prompt, false);
      renderStepStrip(prompt.steps, prompt.steps.length, true);
      renderOutcomeCard(app, prompt, false);
    }, prompt.steps.length * 170 + 80);
    state.timers.push(tDone);
  }

  // Modal helpers
  function getBriefText() {
    var app = getApp();
    var prompt = getPrompt(app);
    var name = bfmNameInput ? bfmNameInput.value.trim() : "";
    var biz = bfmBizInput ? bfmBizInput.value.trim() : "";
    var notes = bfmNotesInput ? bfmNotesInput.value.trim() : "";

    var lines = [
      "Hi Mohamed, I just tried the live experience on your portfolio and want something similar:",
      "• System: " + app.tabName.en + " (" + app.tabTag.en + ")",
      "• Scenario Tried: " + prompt.chip.en
    ];
    if (name) lines.push("• Name: " + name);
    if (biz) lines.push("• Business: " + biz);
    if (notes) lines.push("• Notes: " + notes);
    return lines.join("\n");
  }

  function openModal() {
    if (!bfmModal) return;
    var app = getApp();
    var prompt = getPrompt(app);
    var c = copy[state.lang];
    if (bfmTitle) bfmTitle.textContent = c.modalTitle;
    if (bfmSub) bfmSub.textContent = c.modalSub;
    if (bfmConfigSummary) {
      bfmConfigSummary.textContent = app.tabName[state.lang] + " · " + prompt.chip[state.lang];
    }
    bfmModal.classList.add("open");
    bfmModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (bfmClose) bfmClose.focus();
  }

  function closeModal() {
    if (!bfmModal) return;
    bfmModal.classList.remove("open");
    bfmModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      state.lang = state.lang === "en" ? "ar" : "en";
      renderExperience(true);
    });
  }
  if (techToggleBtn) {
    techToggleBtn.addEventListener("click", function () {
      state.showTech = !state.showTech;
      renderTechDrawer(getPrompt(getApp()));
    });
  }
  if (ctaBtn) ctaBtn.addEventListener("click", openModal);
  if (bfmClose) bfmClose.addEventListener("click", closeModal);
  if (bfmModal) {
    bfmModal.addEventListener("click", function (e) {
      if (e.target === bfmModal) closeModal();
    });
  }
  if (bfmWaBtn) {
    bfmWaBtn.addEventListener("click", function () {
      window.open("https://wa.me/201038511009?text=" + encodeURIComponent(getBriefText()), "_blank", "noopener,noreferrer");
    });
  }
  if (bfmEmailBtn) {
    bfmEmailBtn.addEventListener("click", function () {
      var app = getApp();
      window.location.href =
        "mailto:mohamedyassergaber2005@gmail.com?subject=" +
        encodeURIComponent("AI Automation Inquiry — " + app.tabName.en) +
        "&body=" +
        encodeURIComponent(getBriefText());
    });
  }
  if (bfmCopyBtn) {
    bfmCopyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(getBriefText()).then(function () {
          bfmCopyBtn.textContent = "BRIEF COPIED ✓";
          setTimeout(function () { bfmCopyBtn.textContent = "COPY BRIEF"; }, 2000);
        }).catch(function () {});
      }
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && bfmModal && bfmModal.classList.contains("open")) {
      closeModal();
    }
  });

  renderExperience(true);
})();
