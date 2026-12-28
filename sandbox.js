(function () {
  "use strict";

  var projects = window.SANDBOX_PROJECTS;
  var root = document.getElementById("workflowSandbox");
  if (!root || !Array.isArray(projects) || !projects.length) return;

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var uiCopy = {
    en: {
      eyebrow: "LIVE WORKFLOW SANDBOX · INTERACTIVE EXPERIENCE",
      headline: "TEST MY AI AUTOMATION SYSTEMS LIVE.",
      sub: "Pick a system, customize your inputs & tools, run the n8n-style workflow, click any node to inspect raw JSON, and preview the exact output your business gets.",
      runBtn: "▶ RUN SIMULATION",
      ctaBtn: "BUILD THIS FOR MY BUSINESS ↗",
      scenarioLabel: "Test Scenario (Triggers Conditional Branching)",
      toolsLabel: "Connected Tools & Safeguards",
      canvasHint: "CLICK ANY NODE TO INSPECT RAW INPUT / OUTPUT JSON",
      roiSaved: "EST. TIME SAVED",
      roiCost: "COST / EXECUTION",
      roiSpeed: "EXECUTION SPEED",
      roiAcc: "GROUNDED ACCURACY",
      inspectorTitle: "NODE PAYLOAD INSPECTOR",
      inputJson: "INPUT PAYLOAD (JSON)",
      outputJson: "OUTPUT PAYLOAD (JSON)",
      outputHeading: "LIVE DOMAIN OUTPUT PREVIEW",
      honesty: "CLIENT-SIDE SANDBOX · BASED ON REAL PRODUCTION ARCHITECTURE",
      modalTitle: "BUILD THIS FOR MY BUSINESS",
      modalSub: "Your selected workflow configuration is pre-loaded below — send it directly via WhatsApp or Email."
    },
    ar: {
      eyebrow: "معمل أتمتة تفاعلي · تجربة حيّة للأنظمة",
      headline: "جرّب أنظمة الأتمتة والذكاء الاصطناعي بنفسك.",
      sub: "اختار المشروع، غيّر المجال أو الأدوات، شغّل مسار الـ n8n وشوف التفرّع الشرطي المباشر، واضغط على أي Node لعرض الـ JSON والنتيجة الفعلية لبيزنسك.",
      runBtn: "▶ تشغيل المحاكاة",
      ctaBtn: "ابني النظام ده لشغلي ↗",
      scenarioLabel: "اختر السيناريو (يغيّر التفرّع الشرطي في المسار)",
      toolsLabel: "الأدوات وحمايات التشغيل المتصلة",
      canvasHint: "اضغط على أي Node لمعاينة بيانات الـ Input / Output JSON",
      roiSaved: "الوقت الموفَّر شهرياً",
      roiCost: "تكلفة التشغيل",
      roiSpeed: "سرعة التنفيذ",
      roiAcc: "دقة البيانات",
      inspectorTitle: "فاحص بيانات الـ Node (JSON)",
      inputJson: "INPUT PAYLOAD (JSON)",
      outputJson: "OUTPUT PAYLOAD (JSON)",
      outputHeading: "معاينة النتيجة النهائية بشكل المشروع الفعلي",
      honesty: "محاكاة تفاعلية فورية · مبنية على معمارية الإنتاج الفعلية",
      modalTitle: "اطلب بناء نفس النظام لبيزنسك",
      modalSub: "تم تجهيز تفاصيل النظام والأدوات التي جربتها تلقائياً — أرسلها مباشرة عبر واتساب أو الإيميل."
    }
  };

  var state = {
    lang: "en",
    projectId: projects[0].id,
    selectorId: projects[0].selectorOptions[0].id,
    scenarioId: projects[0].scenarios[0].id,
    tools: {},
    selectedNodeId: "n2",
    timers: [],
    runToken: 0,
    lastGraph: null,
    lastActiveIds: []
  };

  function initToolsFor(proj) {
    var map = {};
    proj.tools.forEach(function (t) {
      map[t.id] = Boolean(t.defaultOn);
    });
    return map;
  }
  state.tools = initToolsFor(projects[0]);

  function getProject() {
    for (var i = 0; i < projects.length; i++) {
      if (projects[i].id === state.projectId) return projects[i];
    }
    return projects[0];
  }

  function getScenario(proj) {
    for (var i = 0; i < proj.scenarios.length; i++) {
      if (proj.scenarios[i].id === state.scenarioId) return proj.scenarios[i];
    }
    return proj.scenarios[0];
  }

  function clearTimers() {
    state.timers.forEach(function (t) { clearTimeout(t); });
    state.timers = [];
    state.runToken += 1;
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function applyTheme(proj) {
    var t = proj.theme;
    root.style.setProperty("--sb-accent", t.accent);
    root.style.setProperty("--sb-accent-2", t.accent2);
    root.style.setProperty("--sb-bg", t.bg);
    root.style.setProperty("--sb-surface", t.surface);
    root.style.setProperty("--sb-surface-2", t.surface2);
    root.style.setProperty("--sb-border", t.border);
    root.style.setProperty("--sb-glow", t.glow);
    root.style.setProperty("--sb-grid", t.grid);
    root.setAttribute("data-sb-project", proj.id);
    root.setAttribute("data-sb-lang", state.lang);
  }

  function computeMetrics(proj, graph, activeBranch) {
    var hours = proj.baseMetrics.hoursSaved;
    var cost = proj.baseMetrics.costPerRun;
    var activeToolCount = 0;
    proj.tools.forEach(function (t) {
      if (state.tools[t.id]) {
        hours += t.hoursSaved;
        cost += t.costDelta;
        activeToolCount += 1;
      }
    });
    var activeNodes = graph.shared.concat(activeBranch === "A" ? graph.branchA : graph.branchB);
    var totalMs = activeNodes.reduce(function (s, n) { return s + (n.ms || 120); }, 0);
    var accuracy = Math.min(99.8, proj.baseMetrics.accuracy - (proj.tools.length - activeToolCount) * 1.4);
    return {
      hoursSaved: hours,
      costPerRun: "$" + cost.toFixed(4),
      totalMs: totalMs,
      speedLabel: totalMs >= 1000 ? (totalMs / 1000).toFixed(2) + "s" : totalMs + "ms",
      accuracy: accuracy.toFixed(1) + "%"
    };
  }

  // DOM refs
  var eyebrowEl = document.getElementById("sbEyebrow");
  var headlineEl = document.getElementById("sbHeadline");
  var subEl = document.getElementById("sbSub");
  var honestyEl = document.getElementById("sbHonesty");
  var langToggleBtn = document.getElementById("sbLangToggle");
  var projectTabsEl = document.getElementById("sbProjectTabs");
  var controlsEl = document.getElementById("sbControls");
  var canvasHintEl = document.getElementById("sbCanvasHint");
  var canvasStageEl = document.getElementById("sbCanvasStage");
  var canvasSvgEl = document.getElementById("sbCanvasSvg");
  var canvasNodesEl = document.getElementById("sbCanvasNodes");
  var inspectorEl = document.getElementById("sbNodeInspector");
  var outputHeadingEl = document.getElementById("sbOutputHeading");
  var outputStageEl = document.getElementById("sbOutputStage");
  var roiBarEl = document.getElementById("sbRoiBar");
  var runBtnEl = document.getElementById("sbRunBtn");
  var ctaBtnEl = document.getElementById("sbCtaBtn");

  // Modal refs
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

  function renderHeaderCopy() {
    var c = uiCopy[state.lang];
    if (eyebrowEl) eyebrowEl.textContent = c.eyebrow;
    if (headlineEl) headlineEl.textContent = c.headline;
    if (subEl) subEl.textContent = c.sub;
    if (honestyEl) honestyEl.textContent = c.honesty;
    if (canvasHintEl) canvasHintEl.textContent = c.canvasHint;
    if (outputHeadingEl) outputHeadingEl.textContent = c.outputHeading;
    if (runBtnEl) runBtnEl.textContent = c.runBtn;
    if (ctaBtnEl) ctaBtnEl.textContent = c.ctaBtn;
    if (langToggleBtn) langToggleBtn.textContent = state.lang === "en" ? "عربي (RTL)" : "ENGLISH (LTR)";
  }

  function renderProjectTabs() {
    if (!projectTabsEl) return;
    projectTabsEl.innerHTML = "";
    projects.forEach(function (proj, idx) {
      var active = proj.id === state.projectId;
      var btn = el("button", "sb-proj-tab" + (active ? " active" : ""));
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.style.setProperty("--tab-accent", proj.theme.accent);

      var top = el("div", "sb-proj-tab-top");
      top.appendChild(el("span", "sb-proj-dot"));
      top.appendChild(el("span", "sb-proj-num", "0" + (idx + 1)));
      top.appendChild(el("span", "sb-proj-badge", proj.badge[state.lang]));
      btn.appendChild(top);

      btn.appendChild(el("strong", "sb-proj-name", proj.name[state.lang]));
      btn.appendChild(el("span", "sb-proj-desc", proj.shortDesc[state.lang]));

      btn.addEventListener("click", function () {
        if (state.projectId === proj.id) return;
        state.projectId = proj.id;
        state.selectorId = proj.selectorOptions[0].id;
        state.scenarioId = proj.scenarios[0].id;
        state.tools = initToolsFor(proj);
        state.selectedNodeId = "n2";
        renderAll(false);
      });

      projectTabsEl.appendChild(btn);
    });
  }

  function renderControls(proj, sc) {
    if (!controlsEl) return;
    var c = uiCopy[state.lang];
    controlsEl.innerHTML = "";

    // Group 1: Selector (Industry / Channel / Service)
    var g1 = el("div", "sb-ctrl-group");
    g1.appendChild(el("span", "sb-ctrl-label", proj.selectorLabel[state.lang]));
    var pills1 = el("div", "sb-pill-row");
    proj.selectorOptions.forEach(function (opt) {
      var active = opt.id === state.selectorId;
      var b = el("button", "sb-pill" + (active ? " active" : ""), opt[state.lang]);
      b.type = "button";
      b.setAttribute("aria-pressed", active ? "true" : "false");
      b.addEventListener("click", function () {
        state.selectorId = opt.id;
        renderAll(false);
      });
      pills1.appendChild(b);
    });
    g1.appendChild(pills1);

    // Group 2: Scenarios (triggers conditional branching)
    var g2 = el("div", "sb-ctrl-group");
    g2.appendChild(el("span", "sb-ctrl-label", c.scenarioLabel));
    var pills2 = el("div", "sb-pill-row");
    proj.scenarios.forEach(function (item) {
      var active = item.id === sc.id;
      var b = el("button", "sb-pill sb-pill-scenario" + (active ? " active" : ""));
      b.type = "button";
      b.setAttribute("aria-pressed", active ? "true" : "false");
      b.appendChild(el("span", "sb-branch-tag", item.branch));
      b.appendChild(document.createTextNode(item[state.lang]));
      b.addEventListener("click", function () {
        state.scenarioId = item.id;
        renderAll(false);
      });
      pills2.appendChild(b);
    });
    g2.appendChild(pills2);

    // Group 3: Tool Toggles
    var g3 = el("div", "sb-ctrl-group");
    g3.appendChild(el("span", "sb-ctrl-label", c.toolsLabel));
    var toggles = el("div", "sb-pill-row");
    proj.tools.forEach(function (tool) {
      var on = Boolean(state.tools[tool.id]);
      var b = el("button", "sb-toggle" + (on ? " on" : ""));
      b.type = "button";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.appendChild(el("span", "sb-toggle-box", on ? "✓" : ""));
      b.appendChild(document.createTextNode(tool.label));
      b.addEventListener("click", function () {
        state.tools[tool.id] = !state.tools[tool.id];
        renderAll(false);
      });
      toggles.appendChild(b);
    });
    g3.appendChild(toggles);

    controlsEl.appendChild(g1);
    controlsEl.appendChild(g2);
    controlsEl.appendChild(g3);
  }

  function findNodeById(graph, id) {
    var all = graph.shared.concat(graph.branchA, graph.branchB);
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return graph.shared[0];
  }

  function renderInspector(graph, activeIds) {
    if (!inspectorEl || !graph) return;
    var c = uiCopy[state.lang];
    var node = findNodeById(graph, state.selectedNodeId);
    var isActive = activeIds.indexOf(node.id) !== -1;

    inspectorEl.innerHTML = "";
    var head = el("div", "sb-insp-head");
    var titleWrap = el("div", "sb-insp-title-wrap");
    titleWrap.appendChild(el("span", "sb-insp-kicker", c.inspectorTitle));
    titleWrap.appendChild(el("strong", "sb-insp-name", node.title));
    head.appendChild(titleWrap);

    var badges = el("div", "sb-insp-badges");
    badges.appendChild(el("span", "sb-kind-badge", node.kind));
    var stateText = !isActive ? "SKIPPED BRANCH" : (node.status === "warn" ? "GUARD / WARN" : "SUCCESS ✓");
    var stateCls = !isActive ? "skipped" : (node.status === "warn" ? "warn" : "ok");
    badges.appendChild(el("span", "sb-status-badge " + stateCls, stateText));
    badges.appendChild(el("span", "sb-ms-badge", isActive ? node.ms + "ms" : "0ms"));
    head.appendChild(badges);
    inspectorEl.appendChild(head);

    var grids = el("div", "sb-insp-grid");
    var inBox = el("div", "sb-json-box");
    inBox.appendChild(el("span", "sb-json-label", c.inputJson));
    var inPre = el("pre", "sb-json-pre", JSON.stringify(node.input, null, 2));
    inPre.setAttribute("dir", "ltr");
    inBox.appendChild(inPre);

    var outBox = el("div", "sb-json-box");
    outBox.appendChild(el("span", "sb-json-label", c.outputJson));
    var outPayload = isActive
      ? node.output
      : { skipped: true, reason: "Conditional router took the alternate branch for this scenario." };
    var outPre = el("pre", "sb-json-pre", JSON.stringify(outPayload, null, 2));
    outPre.setAttribute("dir", "ltr");
    outBox.appendChild(outPre);

    grids.appendChild(inBox);
    grids.appendChild(outBox);
    inspectorEl.appendChild(grids);
  }

  function createNodeCard(node, activeIds) {
    var isActive = activeIds.indexOf(node.id) !== -1;
    var isSelected = node.id === state.selectedNodeId;
    var card = el("button", "sb-node" + (isSelected ? " selected" : "") + (!isActive ? " skipped" : ""));
    card.type = "button";
    card.setAttribute("data-node-id", node.id);
    card.setAttribute("dir", "ltr");

    var top = el("div", "sb-node-top");
    top.appendChild(el("span", "sb-node-kind", node.kind));
    top.appendChild(el("span", "sb-node-state", isActive ? "READY" : "SKIPPED"));
    card.appendChild(top);

    card.appendChild(el("strong", "sb-node-title", node.title));
    card.appendChild(el("span", "sb-node-sub", node.sub));

    var foot = el("div", "sb-node-foot");
    foot.appendChild(el("span", "sb-node-ms", isActive ? node.ms + "ms" : "—"));
    foot.appendChild(el("span", "sb-node-inspect-hint", "{ JSON }"));
    card.appendChild(foot);

    card.addEventListener("click", function () {
      state.selectedNodeId = node.id;
      canvasNodesEl.querySelectorAll(".sb-node").forEach(function (n) {
        n.classList.toggle("selected", n.getAttribute("data-node-id") === node.id);
      });
      renderInspector(state.lastGraph, state.lastActiveIds);
    });

    return card;
  }

  function drawConnectors(activeBranch) {
    if (!canvasSvgEl || !canvasStageEl || !canvasNodesEl) return;
    var stageRect = canvasStageEl.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;

    canvasSvgEl.setAttribute("viewBox", "0 0 " + stageRect.width + " " + stageRect.height);
    canvasSvgEl.innerHTML = "";

    var edges = [
      { from: "n1", to: "n2", branch: "shared" },
      { from: "n2", to: "a1", branch: "A" },
      { from: "a1", to: "a2", branch: "A" },
      { from: "n2", to: "b1", branch: "B" },
      { from: "b1", to: "b2", branch: "B" }
    ];

    var isStacked = window.innerWidth <= 920;

    edges.forEach(function (edge) {
      var fromEl = canvasNodesEl.querySelector('[data-node-id="' + edge.from + '"]');
      var toEl = canvasNodesEl.querySelector('[data-node-id="' + edge.to + '"]');
      if (!fromEl || !toEl) return;

      var r1 = fromEl.getBoundingClientRect();
      var r2 = toEl.getBoundingClientRect();
      var x1, y1, x2, y2, d;

      if (isStacked) {
        x1 = r1.left - stageRect.left + r1.width / 2;
        y1 = r1.bottom - stageRect.top;
        x2 = r2.left - stageRect.left + r2.width / 2;
        y2 = r2.top - stageRect.top;
        var midY = (y1 + y2) / 2;
        d = "M " + x1 + " " + y1 + " C " + x1 + " " + midY + ", " + x2 + " " + midY + ", " + x2 + " " + y2;
      } else {
        x1 = r1.right - stageRect.left;
        y1 = r1.top - stageRect.top + r1.height / 2;
        x2 = r2.left - stageRect.left;
        y2 = r2.top - stageRect.top + r2.height / 2;
        var dx = Math.max(32, Math.abs(x2 - x1) * 0.5);
        d = "M " + x1 + " " + y1 + " C " + (x1 + dx) + " " + y1 + ", " + (x2 - dx) + " " + y2 + ", " + x2 + " " + y2;
      }

      var isActive = edge.branch === "shared" || edge.branch === activeBranch;
      var ns = "http://www.w3.org/2000/svg";

      // Base track
      var track = document.createElementNS(ns, "path");
      track.setAttribute("d", d);
      track.setAttribute("class", "sb-edge-track" + (isActive ? " active" : " skipped"));
      canvasSvgEl.appendChild(track);

      // Animated data-flow stroke overlay on active edges
      if (isActive) {
        var flow = document.createElementNS(ns, "path");
        flow.setAttribute("d", d);
        flow.setAttribute("class", "sb-edge-flow");
        canvasSvgEl.appendChild(flow);
      }
    });
  }

  function renderDomainOutput(proj, sc, pending) {
    if (!outputStageEl) return;
    outputStageEl.innerHTML = "";
    var wrap = el("div", "sb-domain-card" + (pending ? " is-pending" : ""));

    var queryText = sc.query[state.selectorId] || "";
    var replyText = sc.reply[state.lang] || sc.reply.en;

    if (sc.previewType === "alsaeh-ticket" || sc.previewType === "alsaeh-alert") {
      // Domain 1: Realistic WhatsApp Chat + VIP Saudi Transport ERP Ticket
      var split = el("div", "sb-domain-split");

      var waBox = el("div", "sb-wa-chat");
      var waHead = el("div", "sb-wa-head");
      waHead.appendChild(el("span", "sb-wa-dot"));
      waHead.appendChild(el("strong", "", "Alsaeh WhatsApp AI · Live"));
      waBox.appendChild(waHead);

      var bUser = el("div", "sb-chat-bubble user", queryText);
      bUser.setAttribute("dir", "auto");
      var bBot = el("div", "sb-chat-bubble bot", pending ? "Validating ERP rates & state..." : replyText);
      bBot.setAttribute("dir", "auto");
      waBox.appendChild(bUser);
      waBox.appendChild(bBot);

      var ticket = el("div", "sb-ticket-card" + (sc.previewType === "alsaeh-alert" ? " is-alert" : ""));
      ticket.appendChild(el("span", "sb-ticket-status", sc.ticket.status));
      ticket.appendChild(el("strong", "sb-ticket-route", sc.ticket.route));
      var metaList = el("div", "sb-ticket-meta");
      metaList.appendChild(el("div", "", "VEHICLE: " + sc.ticket.vehicle));
      metaList.appendChild(el("div", "", "RATE / SLA: " + sc.ticket.price));
      metaList.appendChild(el("div", "sb-ticket-guard", sc.ticket.guard));
      ticket.appendChild(metaList);

      split.appendChild(waBox);
      split.appendChild(ticket);
      wrap.appendChild(split);
    } else if (sc.previewType === "edith-console") {
      // Domain 2: EDITH V4.0 Multi-Agent MCP Command Console
      var edHead = el("div", "sb-edith-top");
      edHead.appendChild(el("span", "sb-edith-mode", sc.consoleData.mode));
      var chips = el("div", "sb-edith-agents");
      sc.consoleData.agents.forEach(function (ag) {
        chips.appendChild(el("span", "sb-agent-chip", "⚡ " + ag));
      });
      edHead.appendChild(chips);
      wrap.appendChild(edHead);

      var edSplit = el("div", "sb-domain-split");
      var edAction = el("div", "sb-edith-action");
      edAction.appendChild(el("span", "sb-mini-kicker", "EXECUTED WORKSPACE ACTION"));
      edAction.appendChild(el("strong", "", sc.consoleData.primaryCardTitle));
      edAction.appendChild(el("p", "", sc.consoleData.primaryCardMeta));
      edAction.appendChild(el("span", "sb-ticket-guard", sc.consoleData.secondaryStatus));

      var edReply = el("div", "sb-edith-reply");
      edReply.appendChild(el("span", "sb-mini-kicker", "EDITH PWA RESPONSE"));
      var rp = el("p", "", pending ? "Orchestrating MCP sub-agents..." : replyText);
      rp.setAttribute("dir", "auto");
      edReply.appendChild(rp);

      edSplit.appendChild(edAction);
      edSplit.appendChild(edReply);
      wrap.appendChild(edSplit);
    } else if (sc.previewType === "crm-deal") {
      // Domain 3: Populated Node.js / MongoDB CRM Deal Card
      var crmSplit = el("div", "sb-domain-split");
      var dealCard = el("div", "sb-crm-card");
      var dTop = el("div", "sb-crm-top");
      dTop.appendChild(el("span", "sb-crm-stage", sc.deal.stage));
      dTop.appendChild(el("span", "sb-crm-score", "SCORE " + sc.deal.score));
      dealCard.appendChild(dTop);
      dealCard.appendChild(el("strong", "sb-crm-lead", sc.deal.leadName[state.selectorId]));
      dealCard.appendChild(el("div", "sb-crm-val", "DEAL VALUE: " + sc.deal.value[state.selectorId]));
      dealCard.appendChild(el("span", "sb-ticket-guard", sc.deal.syncBadge));

      var crmChat = el("div", "sb-edith-reply");
      crmChat.appendChild(el("span", "sb-mini-kicker", "AUTOMATED SALES ACTION (" + state.selectorId.toUpperCase() + ")"));
      var qP = el("p", "sb-crm-q", queryText);
      qP.setAttribute("dir", "auto");
      var aP = el("p", "", pending ? "Syncing lead & media with MongoDB CRM..." : replyText);
      aP.setAttribute("dir", "auto");
      crmChat.appendChild(qP);
      crmChat.appendChild(aP);

      crmSplit.appendChild(dealCard);
      crmSplit.appendChild(crmChat);
      wrap.appendChild(crmSplit);
    } else if (sc.previewType === "clinic-pass") {
      // Domain 4: Clinic Medical Appointment Pass / Conflict Guard
      var clSplit = el("div", "sb-domain-split");
      var passCard = el("div", "sb-clinic-card");
      passCard.appendChild(el("span", "sb-ticket-status", sc.pass.status));
      passCard.appendChild(el("strong", "sb-ticket-route", sc.pass.appointmentId + " · " + sc.pass.doctor[state.selectorId]));
      var cm = el("div", "sb-ticket-meta");
      cm.appendChild(el("div", "", "SLOT: " + sc.pass.slot));
      cm.appendChild(el("div", "", "SERVICE: " + state.selectorId.toUpperCase()));
      cm.appendChild(el("div", "sb-ticket-guard", sc.pass.guard));
      passCard.appendChild(cm);

      var clReply = el("div", "sb-edith-reply");
      clReply.appendChild(el("span", "sb-mini-kicker", "PATIENT TELEGRAM REPLY"));
      var cr = el("p", "", pending ? "Checking MongoDB doctor slots..." : replyText);
      cr.setAttribute("dir", "auto");
      clReply.appendChild(cr);

      clSplit.appendChild(passCard);
      clSplit.appendChild(clReply);
      wrap.appendChild(clSplit);
    }

    outputStageEl.appendChild(wrap);
  }

  function renderRoiBar(metrics) {
    if (!roiBarEl) return;
    var c = uiCopy[state.lang];
    roiBarEl.innerHTML = "";
    var items = [
      { label: c.roiSaved, val: metrics.hoursSaved + " hrs/mo" },
      { label: c.roiCost, val: metrics.costPerRun },
      { label: c.roiSpeed, val: metrics.speedLabel },
      { label: c.roiAcc, val: metrics.accuracy }
    ];
    items.forEach(function (it) {
      var box = el("div", "sb-roi-item");
      box.appendChild(el("span", "sb-roi-label", it.label));
      box.appendChild(el("strong", "sb-roi-val", it.val));
      roiBarEl.appendChild(box);
    });
  }

  function renderCanvasAndRun(proj, sc, instant) {
    clearTimers();
    var myToken = state.runToken;
    var graph = proj.buildGraph(state.selectorId, sc, state.tools);
    var activeBranch = sc.branch;
    var activeChain = graph.shared.concat(activeBranch === "A" ? graph.branchA : graph.branchB);
    var activeIds = activeChain.map(function (n) { return n.id; });

    state.lastGraph = graph;
    state.lastActiveIds = activeIds;

    if (activeIds.indexOf(state.selectedNodeId) === -1) {
      state.selectedNodeId = activeChain[activeChain.length - 1].id;
    }

    canvasNodesEl.innerHTML = "";

    var col1 = el("div", "sb-col-shared");
    col1.appendChild(createNodeCard(graph.shared[0], activeIds));

    var col2 = el("div", "sb-col-shared");
    col2.appendChild(createNodeCard(graph.shared[1], activeIds));

    var branchesWrap = el("div", "sb-branches-wrap");

    var rowA = el("div", "sb-branch-row" + (activeBranch === "A" ? " active" : " skipped"));
    rowA.appendChild(el("span", "sb-branch-row-label", proj.branchLabels.A[state.lang]));
    var rowANodes = el("div", "sb-branch-nodes");
    rowANodes.appendChild(createNodeCard(graph.branchA[0], activeIds));
    rowANodes.appendChild(createNodeCard(graph.branchA[1], activeIds));
    rowA.appendChild(rowANodes);

    var rowB = el("div", "sb-branch-row" + (activeBranch === "B" ? " active" : " skipped"));
    rowB.appendChild(el("span", "sb-branch-row-label", proj.branchLabels.B[state.lang]));
    var rowBNodes = el("div", "sb-branch-nodes");
    rowBNodes.appendChild(createNodeCard(graph.branchB[0], activeIds));
    rowBNodes.appendChild(createNodeCard(graph.branchB[1], activeIds));
    rowB.appendChild(rowBNodes);

    branchesWrap.appendChild(rowA);
    branchesWrap.appendChild(rowB);

    canvasNodesEl.appendChild(col1);
    canvasNodesEl.appendChild(col2);
    canvasNodesEl.appendChild(branchesWrap);

    var metrics = computeMetrics(proj, graph, activeBranch);
    renderRoiBar(metrics);
    renderInspector(graph, activeIds);

    requestAnimationFrame(function () {
      drawConnectors(activeBranch);
    });

    function markComplete() {
      if (myToken !== state.runToken) return;
      activeChain.forEach(function (node) {
        var card = canvasNodesEl.querySelector('[data-node-id="' + node.id + '"]');
        if (!card) return;
        card.classList.remove("running");
        card.classList.add("done");
        if (node.status === "warn") card.classList.add("warn");
        var st = card.querySelector(".sb-node-state");
        if (st) st.textContent = node.status === "warn" ? "GUARD ✓" : "SUCCESS ✓";
      });
      renderDomainOutput(proj, sc, false);
    }

    if (instant || prefersReducedMotion) {
      markComplete();
      return;
    }

    renderDomainOutput(proj, sc, true);
    var gap = 280;
    activeChain.forEach(function (node, idx) {
      var t1 = setTimeout(function () {
        if (myToken !== state.runToken) return;
        var card = canvasNodesEl.querySelector('[data-node-id="' + node.id + '"]');
        if (!card) return;
        card.classList.add("running");
        var st = card.querySelector(".sb-node-state");
        if (st) st.textContent = "EXECUTING...";
      }, idx * gap);

      var t2 = setTimeout(function () {
        if (myToken !== state.runToken) return;
        var card = canvasNodesEl.querySelector('[data-node-id="' + node.id + '"]');
        if (!card) return;
        card.classList.remove("running");
        card.classList.add("done");
        if (node.status === "warn") card.classList.add("warn");
        var st = card.querySelector(".sb-node-state");
        if (st) st.textContent = node.status === "warn" ? "GUARD ✓" : "SUCCESS ✓";
      }, idx * gap + 220);

      state.timers.push(t1, t2);
    });

    state.timers.push(setTimeout(markComplete, activeChain.length * gap + 80));
  }

  function renderAll(instant) {
    var proj = getProject();
    var sc = getScenario(proj);
    applyTheme(proj);
    renderHeaderCopy();
    renderProjectTabs();
    renderControls(proj, sc);
    renderCanvasAndRun(proj, sc, Boolean(instant));
  }

  // Contextual "Build This For My Business" Modal
  function getActiveBriefText() {
    var proj = getProject();
    var sc = getScenario(proj);
    var selOpt = proj.selectorOptions.filter(function (o) { return o.id === state.selectorId; })[0];
    var enabledTools = proj.tools.filter(function (t) { return state.tools[t.id]; }).map(function (t) { return t.label; });
    var name = bfmNameInput ? bfmNameInput.value.trim() : "";
    var biz = bfmBizInput ? bfmBizInput.value.trim() : "";
    var notes = bfmNotesInput ? bfmNotesInput.value.trim() : "";

    var lines = [
      "Hi Mohamed, I just tested your Interactive AI Automation Sandbox and want to build a similar system:",
      "• System: " + proj.name.en,
      "• " + proj.selectorLabel.en + ": " + (selOpt ? selOpt.en : state.selectorId),
      "• Tested Scenario: " + sc.en + " (Branch " + sc.branch + ")",
      "• Enabled Tools: " + (enabledTools.length ? enabledTools.join(", ") : "Core Workflow Only")
    ];
    if (name) lines.push("• Name: " + name);
    if (biz) lines.push("• Business: " + biz);
    if (notes) lines.push("• Notes: " + notes);
    return lines.join("\n");
  }

  function openBfmModal() {
    if (!bfmModal) return;
    var proj = getProject();
    var sc = getScenario(proj);
    var selOpt = proj.selectorOptions.filter(function (o) { return o.id === state.selectorId; })[0];
    var enabledTools = proj.tools.filter(function (t) { return state.tools[t.id]; }).map(function (t) { return t.label; });
    var c = uiCopy[state.lang];

    if (bfmTitle) bfmTitle.textContent = c.modalTitle;
    if (bfmSub) bfmSub.textContent = c.modalSub;
    if (bfmConfigSummary) {
      bfmConfigSummary.textContent =
        proj.name[state.lang] +
        " · " +
        (selOpt ? selOpt[state.lang] : state.selectorId) +
        " · " +
        sc[state.lang] +
        " · Tools: " +
        (enabledTools.length ? enabledTools.join(" + ") : "Core Only");
    }

    bfmModal.classList.add("open");
    bfmModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (bfmClose) bfmClose.focus();
  }

  function closeBfmModal() {
    if (!bfmModal) return;
    bfmModal.classList.remove("open");
    bfmModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (langToggleBtn) {
    langToggleBtn.addEventListener("click", function () {
      state.lang = state.lang === "en" ? "ar" : "en";
      renderAll(true);
    });
  }

  if (runBtnEl) {
    runBtnEl.addEventListener("click", function () {
      renderAll(false);
    });
  }

  if (ctaBtnEl) {
    ctaBtnEl.addEventListener("click", openBfmModal);
  }
  if (bfmClose) {
    bfmClose.addEventListener("click", closeBfmModal);
  }
  if (bfmModal) {
    bfmModal.addEventListener("click", function (e) {
      if (e.target === bfmModal) closeBfmModal();
    });
  }
  if (bfmWaBtn) {
    bfmWaBtn.addEventListener("click", function () {
      var url = "https://wa.me/201038511009?text=" + encodeURIComponent(getActiveBriefText());
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }
  if (bfmEmailBtn) {
    bfmEmailBtn.addEventListener("click", function () {
      var proj = getProject();
      var subject = "AI Automation Inquiry — " + proj.name.en;
      window.location.href =
        "mailto:mohamedyassergaber2005@gmail.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(getActiveBriefText());
    });
  }
  if (bfmCopyBtn) {
    bfmCopyBtn.addEventListener("click", function () {
      var text = getActiveBriefText();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          bfmCopyBtn.textContent = "BRIEF COPIED ✓";
          setTimeout(function () { bfmCopyBtn.textContent = "COPY BRIEF"; }, 2200);
        }).catch(function () {});
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && bfmModal && bfmModal.classList.contains("open")) {
      closeBfmModal();
    }
  });

  var resizeTimer = null;
  function handleCanvasResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var proj = getProject();
      var sc = getScenario(proj);
      drawConnectors(sc.branch);
    }, 60);
  }
  window.addEventListener("resize", handleCanvasResize);
  if ("ResizeObserver" in window && canvasStageEl) {
    var ro = new ResizeObserver(handleCanvasResize);
    ro.observe(canvasStageEl);
  }

  // Initial instant render so visitors immediately see a complete live canvas
  renderAll(true);
})();
