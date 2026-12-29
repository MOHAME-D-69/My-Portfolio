(function () {
  "use strict";

  var apps = window.SANDBOX_APPS;
  if (!Array.isArray(apps) || !apps.length) return;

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

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (typeof text === "string") n.textContent = text;
    return n;
  }

  function findApp(id) {
    for (var i = 0; i < apps.length; i++) {
      if (apps[i].id === id) return apps[i];
    }
    return null;
  }

  function findPrompt(app, pid) {
    for (var i = 0; i < app.prompts.length; i++) {
      if (app.prompts[i].id === pid) return app.prompts[i];
    }
    return app.prompts[0];
  }

  function applyThemeVars(targetEl, app, lang) {
    if (!targetEl || !app) return;
    var t = app.theme;
    targetEl.style.setProperty("--sb-accent", t.accent);
    targetEl.style.setProperty("--sb-accent-2", t.accent2);
    targetEl.style.setProperty("--sb-bg", t.bg);
    targetEl.style.setProperty("--sb-surface", t.surface);
    targetEl.style.setProperty("--sb-surface-2", t.surface2);
    targetEl.style.setProperty("--sb-border", t.border);
    targetEl.style.setProperty("--sb-glow", t.glow);
    targetEl.setAttribute("data-sb-project", app.id);
    targetEl.setAttribute("data-sb-lang", lang);
  }

  /* ---------------------------------------------------------
     Shared "Build This For My Business" Modal Controller
  --------------------------------------------------------- */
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

  var modalContext = { app: apps[0], prompt: apps[0].prompts[0], lang: "en" };

  function getBriefText() {
    var app = modalContext.app;
    var prompt = modalContext.prompt;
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

  function openBuildModal(app, prompt, lang) {
    if (!bfmModal || !app || !prompt) return;
    modalContext = { app: app, prompt: prompt, lang: lang || "en" };
    var c = copy[modalContext.lang] || copy.en;
    if (bfmTitle) bfmTitle.textContent = c.modalTitle;
    if (bfmSub) bfmSub.textContent = c.modalSub;
    if (bfmConfigSummary) {
      bfmConfigSummary.textContent = app.tabName[modalContext.lang] + " · " + prompt.chip[modalContext.lang];
    }
    bfmModal.classList.add("open");
    bfmModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (bfmClose) bfmClose.focus();
  }

  function closeBuildModal() {
    if (!bfmModal) return;
    bfmModal.classList.remove("open");
    bfmModal.setAttribute("aria-hidden", "true");
    var lb = document.getElementById("missionLightbox");
    if (!lb || !lb.classList.contains("open")) {
      document.body.style.overflow = "";
    }
  }

  if (bfmClose) bfmClose.addEventListener("click", closeBuildModal);
  if (bfmModal) {
    bfmModal.addEventListener("click", function (e) {
      if (e.target === bfmModal) closeBuildModal();
    });
  }
  if (bfmWaBtn) {
    bfmWaBtn.addEventListener("click", function () {
      window.open("https://wa.me/201038511009?text=" + encodeURIComponent(getBriefText()), "_blank", "noopener,noreferrer");
    });
  }
  if (bfmEmailBtn) {
    bfmEmailBtn.addEventListener("click", function () {
      window.location.href =
        "mailto:mohamedyassergaber2005@gmail.com?subject=" +
        encodeURIComponent("AI Automation Inquiry — " + modalContext.app.tabName.en) +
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
      e.stopImmediatePropagation();
      closeBuildModal();
    }
  });

  /* ---------------------------------------------------------
     Reusable Live App Experience Renderer (Page & Lightbox)
  --------------------------------------------------------- */
  function createExperienceInstance(opts) {
    var themeTarget = opts.themeTarget;
    var stageHost = opts.stageHost;
    var onRenderMeta = opts.onRenderMeta || null;
    var showInlineLangToggle = Boolean(opts.showInlineLangToggle);

    var state = {
      lang: "en",
      appId: apps[0].id,
      promptId: apps[0].prompts[0].id,
      showTech: false,
      timers: [],
      token: 0
    };

    function clearTimers() {
      state.timers.forEach(function (t) { clearTimeout(t); });
      state.timers = [];
      state.token += 1;
    }

    function buildOutcomeCard(prompt, pending) {
      var card = el("div", "ux-outcome-card" + (pending ? " pending" : "") + (prompt.outcome.tone === "warn" ? " is-warn" : ""));

      if (prompt.outcomeType === "kv-ticket") {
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
        if (o.badge) card.appendChild(el("div", "ux-highlight-foot", o.badge[state.lang]));
      } else if (prompt.outcomeType === "action-feed") {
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
      } else if (prompt.outcomeType === "score-card") {
        var co = prompt.outcome;
        var top = el("div", "ux-crm-head");
        top.appendChild(el("span", "ux-status-pill" + (co.tone === "warn" ? " warn" : ""), co.stage[state.lang]));
        top.appendChild(el("span", "ux-crm-value", co.rightMetric));
        card.appendChild(top);
        card.appendChild(el("h3", "ux-outcome-title", co.headline));

        var scoreWrap = el("div", "ux-score-wrap");
        var scoreHead = el("div", "ux-score-head");
        scoreHead.appendChild(el("span", "", co.scoreLabel[state.lang]));
        scoreHead.appendChild(el("strong", "", co.score + " / 100"));
        var bar = el("div", "ux-score-bar");
        var fill = el("div", "ux-score-fill");
        fill.style.width = (pending ? 22 : co.score) + "%";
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
      } else if (prompt.outcomeType === "slots-board") {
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
        if (clo.note) card.appendChild(el("div", "ux-highlight-foot", clo.note[state.lang]));
      }

      return card;
    }

    function buildStepStrip(steps, activeIndex, complete) {
      var strip = el("div", "ux-step-strip");
      strip.setAttribute("aria-label", "Automation flow progress");
      steps.forEach(function (label, idx) {
        var cls = "ux-step";
        if (complete || idx < activeIndex) cls += " done";
        else if (idx === activeIndex) cls += " running";
        var pill = el("div", cls);
        pill.appendChild(el("span", "ux-step-dot"));
        pill.appendChild(el("span", "", label));
        strip.appendChild(pill);
      });
      return strip;
    }

    function buildTechDrawer(prompt) {
      var drawer = el("div", "ux-tech-drawer");
      drawer.hidden = !state.showTech;
      if (!state.showTech) return drawer;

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

      drawer.appendChild(head);
      drawer.appendChild(nodesRow);
      drawer.appendChild(pre);
      return drawer;
    }

    function buildPhone(app, prompt, typing) {
      var phone = el("div", "ux-phone style-" + app.appChrome.style);

      var head = el("div", "ux-phone-head");
      head.appendChild(el("div", "ux-phone-avatar", app.appChrome.avatar));
      var info = el("div", "ux-phone-info");
      info.appendChild(el("strong", "", app.appChrome.title[state.lang]));
      info.appendChild(el("span", "", app.appChrome.status[state.lang]));
      head.appendChild(info);
      head.appendChild(el("span", "ux-phone-live-dot"));
      phone.appendChild(head);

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
      phone.appendChild(chat);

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
          render(false);
        });
        chips.appendChild(btn);
      });
      composer.appendChild(chips);
      phone.appendChild(composer);
      return phone;
    }

    function paintStage(app, prompt, typing, stepIndex, complete) {
      if (!stageHost) return;
      stageHost.innerHTML = "";
      var c = copy[state.lang];

      var stage = el("div", "ux-stage");
      var phoneWrap = el("div", "ux-phone-wrap");
      phoneWrap.appendChild(buildPhone(app, prompt, typing));

      var outcomeCol = el("div", "ux-outcome-col");
      var outcomePanel = el("div", "ux-outcome-panel");

      var kickerRow = el("div", "ux-outcome-kicker-row");
      var kicker = el("div", "ux-outcome-kicker");
      kicker.appendChild(el("span", "pulse-dot"));
      kicker.appendChild(el("span", "", app.outcomeTitle[state.lang]));
      kickerRow.appendChild(kicker);

      if (showInlineLangToggle) {
        var miniLang = el("button", "ux-mini-lang-btn", c.langBtn);
        miniLang.type = "button";
        miniLang.addEventListener("click", function () {
          state.lang = state.lang === "en" ? "ar" : "en";
          render(true);
        });
        kickerRow.appendChild(miniLang);
      }

      outcomePanel.appendChild(kickerRow);
      outcomePanel.appendChild(buildOutcomeCard(prompt, typing));
      outcomePanel.appendChild(buildStepStrip(prompt.steps, stepIndex, complete));

      var footerCard = el("div", "ux-footer-card");
      footerCard.appendChild(el("p", "ux-impact-line", app.impactLine[state.lang]));

      var actions = el("div", "ux-footer-actions");
      var cta = el("button", "sb-cta-btn", c.ctaBtn);
      cta.type = "button";
      cta.addEventListener("click", function () {
        openBuildModal(app, prompt, state.lang);
      });

      var techBtn = el("button", "ux-tech-toggle", state.showTech ? c.techOpen : c.techClosed);
      techBtn.type = "button";
      techBtn.setAttribute("aria-expanded", state.showTech ? "true" : "false");
      techBtn.addEventListener("click", function () {
        state.showTech = !state.showTech;
        paintStage(app, prompt, false, prompt.steps.length, true);
      });

      actions.appendChild(cta);
      actions.appendChild(techBtn);
      footerCard.appendChild(actions);
      footerCard.appendChild(buildTechDrawer(prompt));

      outcomeCol.appendChild(outcomePanel);
      outcomeCol.appendChild(footerCard);

      stage.appendChild(phoneWrap);
      stage.appendChild(outcomeCol);
      stageHost.appendChild(stage);
    }

    function render(instant) {
      clearTimers();
      var myToken = state.token;
      var app = findApp(state.appId) || apps[0];
      var prompt = findPrompt(app, state.promptId);

      applyThemeVars(themeTarget, app, state.lang);
      if (onRenderMeta) onRenderMeta(app, prompt, state.lang);

      if (instant || prefersReducedMotion) {
        paintStage(app, prompt, false, prompt.steps.length, true);
        return;
      }

      paintStage(app, prompt, true, 0, false);

      prompt.steps.forEach(function (_, idx) {
        var t = setTimeout(function () {
          if (myToken !== state.token) return;
          var strip = stageHost.querySelector(".ux-step-strip");
          if (strip && strip.parentNode) {
            strip.parentNode.replaceChild(buildStepStrip(prompt.steps, idx, false), strip);
          }
        }, idx * 170);
        state.timers.push(t);
      });

      var tDone = setTimeout(function () {
        if (myToken !== state.token) return;
        paintStage(app, prompt, false, prompt.steps.length, true);
      }, prompt.steps.length * 170 + 80);
      state.timers.push(tDone);
    }

    return {
      load: function (projectId, optsLoad) {
        var app = findApp(projectId);
        if (!app) return false;
        state.appId = app.id;
        state.promptId = app.prompts[0].id;
        state.showTech = false;
        if (optsLoad && optsLoad.lang) state.lang = optsLoad.lang;
        render(Boolean(optsLoad && optsLoad.instant));
        return true;
      },
      toggleLang: function () {
        state.lang = state.lang === "en" ? "ar" : "en";
        render(true);
      },
      getLang: function () {
        return state.lang;
      },
      stop: clearTimers
    };
  }

  window.LiveAppExperience = {
    hasApp: function (id) { return Boolean(findApp(id)); },
    createInstance: createExperienceInstance,
    openBuildModal: openBuildModal
  };

  /* ---------------------------------------------------------
     Mount Main Page Featured Live Experience (#workflowSandbox)
  --------------------------------------------------------- */
  var root = document.getElementById("workflowSandbox");
  var stageHost = document.getElementById("sbStageHost");
  var tabsEl = document.getElementById("sbProjectTabs");
  var eyebrowEl = document.getElementById("sbEyebrow");
  var headlineEl = document.getElementById("sbHeadline");
  var subEl = document.getElementById("sbSub");
  var langBtn = document.getElementById("sbLangToggle");

  if (!root || !stageHost) return;

  var featuredApps = apps.filter(function (a) { return a.featured; });
  var pageExp = null;

  function renderFeaturedTabs(activeId, lang) {
    if (!tabsEl) return;
    tabsEl.innerHTML = "";
    featuredApps.forEach(function (app) {
      var active = app.id === activeId;
      var btn = el("button", "ux-tab" + (active ? " active" : ""));
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.style.setProperty("--tab-accent", app.theme.accent);

      btn.appendChild(el("span", "ux-tab-ico", app.appChrome.avatar));
      var textWrap = el("span", "ux-tab-copy");
      textWrap.appendChild(el("strong", "", app.tabName[lang]));
      textWrap.appendChild(el("small", "", app.tabTag[lang]));
      btn.appendChild(textWrap);

      btn.addEventListener("click", function () {
        if (pageExp) pageExp.load(app.id, { instant: false });
      });
      tabsEl.appendChild(btn);
    });
  }

  pageExp = createExperienceInstance({
    themeTarget: root,
    stageHost: stageHost,
    showInlineLangToggle: false,
    onRenderMeta: function (app, prompt, lang) {
      var c = copy[lang];
      if (eyebrowEl) eyebrowEl.textContent = c.eyebrow;
      if (headlineEl) headlineEl.textContent = c.headline;
      if (subEl) subEl.textContent = c.sub;
      if (langBtn) langBtn.textContent = c.langBtn;
      renderFeaturedTabs(app.id, lang);
    }
  });

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      pageExp.toggleLang();
    });
  }

  pageExp.load(featuredApps[0].id, { instant: true });
})();
