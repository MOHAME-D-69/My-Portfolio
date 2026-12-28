(function () {
  "use strict";

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     1. Reliable Scroll Reveal (Never leaves jumped cards invisible)
  --------------------------------------------------------- */
  var revealTargets = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function sweepVisibleReveals() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    revealTargets.forEach(function (el) {
      if (el.classList.contains("in")) return;
      var rect = el.getBoundingClientRect();
      if (rect.top <= vh + 80) {
        el.classList.add("in");
      }
    });
  }

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach(function (el) {
      el.classList.add("in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "120px 0px 120px 0px" }
    );

    revealTargets.forEach(function (el, idx) {
      el.style.transitionDelay = (idx % 4) * 50 + "ms";
      io.observe(el);
    });

    sweepVisibleReveals();
    window.addEventListener("scroll", sweepVisibleReveals, { passive: true });
    window.addEventListener("hashchange", function () {
      setTimeout(sweepVisibleReveals, 60);
    });
  }

  /* ---------------------------------------------------------
     2. Web Scroll Progress & Active Nav State
  --------------------------------------------------------- */
  var progressFill = document.getElementById("webProgressFill");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("#primaryNav a[href^='#']"));
  var trackedSections = navLinks
    .map(function (a) {
      var target = document.querySelector(a.getAttribute("href"));
      return target ? { link: a, el: target } : null;
    })
    .filter(Boolean);

  var scrollTicking = false;
  function updateScrollUI() {
    scrollTicking = false;
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    if (progressFill) {
      progressFill.style.width = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)).toFixed(2) + "%";
    }
    var marker = scrollTop + 140;
    var activeItem = null;
    trackedSections.forEach(function (item) {
      if (item.el.offsetTop <= marker) activeItem = item;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle("active", activeItem && activeItem.link === link);
    });
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ---------------------------------------------------------
     3. Smooth Anchor Navigation & Mobile Drawer
  --------------------------------------------------------- */
  var menuToggle = document.getElementById("menuToggle");
  var mobileDrawer = document.getElementById("mobileDrawer");

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    mobileDrawer.classList.toggle("open", open);
    mobileDrawer.setAttribute("aria-hidden", open ? "false" : "true");
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      var isOpen = mobileDrawer.classList.contains("open");
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        setDrawerOpen(false);
      });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1100 && mobileDrawer.classList.contains("open")) {
        setDrawerOpen(false);
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var href = a.getAttribute("href");
      if (!href || href === "#") return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        setDrawerOpen(false);
        target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
        setTimeout(sweepVisibleReveals, 280);
      }
    });
  });

  /* ---------------------------------------------------------
     4. Comic Toast & Email Copy Fallback
  --------------------------------------------------------- */
  var toastEl = document.getElementById("toastBanner");
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2600);
  }

  function copyEmailToClipboard(email) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(email)
        .then(function () {
          showToast("THWIP! COPIED: " + email);
        })
        .catch(function () {});
    }
  }

  document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
    var email = a.getAttribute("href").replace("mailto:", "").split("?")[0];
    a.addEventListener("click", function () {
      copyEmailToClipboard(email);
    });
  });

  document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyEmailToClipboard(btn.getAttribute("data-copy-email"));
    });
  });

  /* ---------------------------------------------------------
     5. Spider-Verse Web-Shooter FX Canvas + Comic Pop Badges
  --------------------------------------------------------- */
  var canvas = document.getElementById("webFxCanvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var popLayer = document.getElementById("comicPopLayer");
  var activeWebs = [];
  var sfxWords = ["THWIP!", "POW!", "ZAP!", "AUTOMATED!", "SHIPPED!", "SNAPPED!"];
  var sfxCursor = 0;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function spawnComicPop(x, y, text) {
    if (!popLayer) return;
    var badge = document.createElement("div");
    badge.className = "comic-pop-badge";
    badge.textContent = text || sfxWords[sfxCursor++ % sfxWords.length];
    badge.style.left = Math.min(window.innerWidth - 70, Math.max(70, x)) + "px";
    badge.style.top = Math.min(window.innerHeight - 50, Math.max(60, y)) + "px";
    if (prefersReducedMotion) {
      badge.style.animation = "none";
      badge.style.opacity = "1";
      badge.style.transform = "translate(-50%, -65%) rotate(-4deg) scale(1)";
    }
    popLayer.appendChild(badge);
    setTimeout(function () {
      if (badge.parentNode) badge.parentNode.removeChild(badge);
    }, 1120);
  }

  function shootWeb(originX, originY, targetX, targetY) {
    if (!ctx) return;
    activeWebs.push({
      x1: originX,
      y1: originY,
      x2: targetX,
      y2: targetY,
      life: prefersReducedMotion ? 0.5 : 1
    });
    if (activeWebs.length === 1) requestAnimationFrame(renderWebs);
  }

  function renderWebs() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var i = activeWebs.length - 1; i >= 0; i--) {
      var w = activeWebs[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, w.life);
      // Main white web strand with cyan comic outline
      ctx.strokeStyle = "#00e5ff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.stroke();

      // Web splash rings at impact point
      for (var r = 10; r <= 34; r += 12) {
        ctx.strokeStyle = "rgba(255,255,255,0.8)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(w.x2, w.y2, r * (1.25 - w.life * 0.25), 0, Math.PI * 2);
        ctx.stroke();
      }
      for (var a = 0; a < 6; a++) {
        var ang = (Math.PI * 2 * a) / 6;
        ctx.beginPath();
        ctx.moveTo(w.x2, w.y2);
        ctx.lineTo(w.x2 + Math.cos(ang) * 34, w.y2 + Math.sin(ang) * 34);
        ctx.stroke();
      }
      ctx.restore();

      w.life -= 0.032;
      if (w.life <= 0) activeWebs.splice(i, 1);
    }
    if (activeWebs.length > 0) {
      requestAnimationFrame(renderWebs);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  var shootWebBtn = document.getElementById("shootWebBtn");
  if (shootWebBtn) {
    shootWebBtn.addEventListener("click", function () {
      var rect = shootWebBtn.getBoundingClientRect();
      var tx = window.innerWidth * (0.28 + Math.random() * 0.44);
      var ty = window.innerHeight * (0.35 + Math.random() * 0.35);
      shootWeb(rect.left + rect.width / 2, rect.bottom, tx, ty);
      spawnComicPop(tx, ty);
    });
  }

  document.querySelectorAll(".comic-sfx-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var rect = btn.getBoundingClientRect();
      var originX = rect.left + rect.width / 2;
      var originY = rect.top + rect.height / 2;
      shootWeb(originX - 140, originY + 80, originX, originY);
      spawnComicPop(originX, originY - 12, btn.getAttribute("data-sfx") || "POW!");
    });
  });

  /* ---------------------------------------------------------
     6. Mission Category Filters
  --------------------------------------------------------- */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var allMissionCards = Array.prototype.slice.call(document.querySelectorAll(".panel[data-project]"));
  var flagshipSubChapter = document.querySelector("#projects .sub-chapter:not(.alt)");
  var secondarySubChapter = document.querySelector("#projects .sub-chapter.alt");
  var inlineSimShell = document.getElementById("alsaehInlineSim");

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });

      var hasFlagship = false;
      var hasSecondary = false;

      allMissionCards.forEach(function (card) {
        var cardCat = card.getAttribute("data-category");
        var visible = cat === "all" || cardCat === cat;
        card.classList.toggle("is-hidden", !visible);
        if (visible) {
          card.classList.add("in");
          if (card.classList.contains("flagship-panel")) hasFlagship = true;
          else hasSecondary = true;
        }
      });

      if (flagshipSubChapter) flagshipSubChapter.classList.toggle("is-hidden", !hasFlagship);
      if (inlineSimShell) inlineSimShell.classList.toggle("is-hidden", !hasFlagship);
      if (secondarySubChapter) secondarySubChapter.classList.toggle("is-hidden", !hasSecondary);

      var r = btn.getBoundingClientRect();
      spawnComicPop(r.left + r.width / 2, r.top - 8, cat === "all" ? "ALL MISSIONS!" : btn.textContent.replace(/[0-9]/g, "").trim());
    });
  });

  /* ---------------------------------------------------------
     7. Reusable Interactive Pipeline Simulator Engine
  --------------------------------------------------------- */
  function createPipelineSimulator(mountEl) {
    var timers = [];
    var runId = 0;
    var currentProjectKey = null;
    var currentScenarioIdx = 0;

    function clearTimers() {
      timers.forEach(function (t) {
        clearTimeout(t);
      });
      timers = [];
      runId += 1;
    }

    function createEl(tag, className, text) {
      var el = document.createElement(tag);
      if (className) el.className = className;
      if (typeof text === "string") el.textContent = text;
      return el;
    }

    function runScenario(scenario, opts) {
      clearTimers();
      var myRun = runId;
      var instant = Boolean((opts && opts.instant) || prefersReducedMotion);

      var triggerChannelEl = mountEl.querySelector(".sim-channel-tag");
      var triggerTextEl = mountEl.querySelector(".sim-trigger-text");
      var pipelineEl = mountEl.querySelector(".sim-pipeline");
      var stateStatusEl = mountEl.querySelector(".sim-state-status");
      var jsonEl = mountEl.querySelector(".sim-json");
      var outputCardEl = mountEl.querySelector(".sim-output-card");
      var outputTextEl = mountEl.querySelector(".sim-output-text");

      if (!pipelineEl) return;

      triggerChannelEl.textContent = scenario.channel || "WORKFLOW TRIGGER";
      triggerTextEl.textContent = scenario.triggerText || "";
      pipelineEl.innerHTML = "";

      var nodeEls = scenario.nodes.map(function (node, i) {
        var row = createEl("div", "sim-node");
        var step = createEl("span", "sim-node-step", String(i + 1));
        var info = createEl("div", "sim-node-info");
        info.appendChild(createEl("span", "sim-node-name", node.name));
        info.appendChild(createEl("span", "sim-node-role", node.role));
        var ms = createEl("span", "sim-node-ms", "QUEUED");
        row.appendChild(step);
        row.appendChild(info);
        row.appendChild(ms);
        pipelineEl.appendChild(row);
        return { row: row, ms: ms, data: node };
      });

      var totalMs = scenario.nodes.reduce(function (sum, n) {
        return sum + (n.ms || 120);
      }, 0);

      function finishAll() {
        if (myRun !== runId) return;
        nodeEls.forEach(function (item) {
          item.row.classList.remove("running");
          item.row.classList.add("done");
          if (item.data.status === "warn") item.row.classList.add("warn");
          item.ms.textContent = (item.data.ms || 120) + "ms";
        });
        stateStatusEl.textContent = "PIPELINE COMPLETE · " + totalMs + "ms (SIMULATED)";
        stateStatusEl.classList.add("ready");
        jsonEl.textContent = JSON.stringify(scenario.stateJson, null, 2);
        outputCardEl.classList.remove("pending");
        outputTextEl.textContent = scenario.outputText || "";
      }

      if (instant) {
        finishAll();
        return;
      }

      stateStatusEl.classList.remove("ready");
      stateStatusEl.textContent = "EXECUTING NODE 1 / " + nodeEls.length + "...";
      jsonEl.textContent = "{\n  \"status\": \"running\",\n  \"active_node\": \"" + scenario.nodes[0].name + "\"\n}";
      outputCardEl.classList.add("pending");
      outputTextEl.textContent = "Running workflow nodes and validating state...";

      var stepGap = 240;
      nodeEls.forEach(function (item, idx) {
        var tStart = setTimeout(function () {
          if (myRun !== runId) return;
          item.row.classList.add("running");
          item.ms.textContent = "RUNNING...";
          stateStatusEl.textContent = "EXECUTING NODE " + (idx + 1) + " / " + nodeEls.length + "...";
          jsonEl.textContent = JSON.stringify(
            {
              status: "executing",
              step: idx + 1 + " / " + nodeEls.length,
              active_node: item.data.name,
              action: item.data.role
            },
            null,
            2
          );
        }, idx * stepGap);

        var tDone = setTimeout(function () {
          if (myRun !== runId) return;
          item.row.classList.remove("running");
          item.row.classList.add("done");
          if (item.data.status === "warn") item.row.classList.add("warn");
          item.ms.textContent = (item.data.ms || 120) + "ms";
        }, idx * stepGap + 190);

        timers.push(tStart, tDone);
      });

      var tFinish = setTimeout(finishAll, nodeEls.length * stepGap + 90);
      timers.push(tFinish);
    }

    function load(projectKey, scenarioIdx, opts) {
      clearTimers();
      if (!mountEl) return;
      var data = window.MISSIONS_DATA && window.MISSIONS_DATA[projectKey];
      if (!data || !data.scenarios || !data.scenarios.length) {
        mountEl.innerHTML = "";
        return;
      }

      currentProjectKey = projectKey;
      currentScenarioIdx = typeof scenarioIdx === "number" ? scenarioIdx : 0;
      mountEl.innerHTML = "";

      var controls = createEl("div", "sim-controls");
      var scenariosWrap = createEl("div", "sim-scenarios");
      scenariosWrap.setAttribute("role", "group");
      scenariosWrap.setAttribute("aria-label", "Workflow simulation scenarios");

      var chipEls = data.scenarios.map(function (sc, idx) {
        var chip = createEl("button", "sim-chip" + (idx === currentScenarioIdx ? " active" : ""), sc.label);
        chip.type = "button";
        chip.setAttribute("aria-pressed", idx === currentScenarioIdx ? "true" : "false");
        chip.addEventListener("click", function () {
          currentScenarioIdx = idx;
          chipEls.forEach(function (c, cIdx) {
            var active = cIdx === idx;
            c.classList.toggle("active", active);
            c.setAttribute("aria-pressed", active ? "true" : "false");
          });
          runScenario(data.scenarios[idx], { instant: false });
        });
        scenariosWrap.appendChild(chip);
        return chip;
      });

      var replayBtn = createEl("button", "sim-replay-btn", "REPLAY ↻");
      replayBtn.type = "button";
      replayBtn.addEventListener("click", function () {
        if (currentProjectKey && window.MISSIONS_DATA[currentProjectKey]) {
          runScenario(window.MISSIONS_DATA[currentProjectKey].scenarios[currentScenarioIdx], { instant: false });
        }
      });

      controls.appendChild(scenariosWrap);
      controls.appendChild(replayBtn);
      mountEl.appendChild(controls);

      var grid = createEl("div", "sim-grid");

      // Left column: Trigger + Pipeline Nodes
      var leftCol = createEl("div", "sim-col");
      var triggerCard = createEl("div", "sim-trigger-card");
      var triggerHeader = createEl("div", "sim-card-label");
      triggerHeader.appendChild(createEl("span", "", "INCOMING TRIGGER"));
      triggerHeader.appendChild(createEl("span", "sim-channel-tag", ""));
      var triggerText = createEl("p", "sim-trigger-text", "");
      triggerText.setAttribute("dir", "auto");
      triggerCard.appendChild(triggerHeader);
      triggerCard.appendChild(triggerText);

      var pipeline = createEl("div", "sim-pipeline");
      leftCol.appendChild(triggerCard);
      leftCol.appendChild(pipeline);

      // Right column: State JSON + Agent Output
      var rightCol = createEl("div", "sim-col");
      var stateCard = createEl("div", "sim-state-card");
      var stateHeader = createEl("div", "sim-card-label");
      stateHeader.appendChild(createEl("span", "", "STATE / JSON TRACE"));
      stateHeader.appendChild(createEl("span", "sim-state-status", "READY"));
      var jsonPre = createEl("pre", "sim-json", "");
      stateCard.appendChild(stateHeader);
      stateCard.appendChild(jsonPre);

      var outputCard = createEl("div", "sim-output-card");
      var outputHeader = createEl("div", "sim-card-label");
      outputHeader.appendChild(createEl("span", "", "AGENT / SYSTEM OUTPUT"));
      var outputText = createEl("p", "sim-output-text", "");
      outputText.setAttribute("dir", "auto");
      outputCard.appendChild(outputHeader);
      outputCard.appendChild(outputText);

      rightCol.appendChild(stateCard);
      rightCol.appendChild(outputCard);

      grid.appendChild(leftCol);
      grid.appendChild(rightCol);
      mountEl.appendChild(grid);

      runScenario(data.scenarios[currentScenarioIdx], opts || { instant: false });
    }

    return {
      load: load,
      stop: clearTimers
    };
  }

  // Mount inline Alsaeh simulator directly below flagship card
  var inlineSimMount = document.getElementById("alsaehInlineSimMount");
  var inlineSim = inlineSimMount ? createPipelineSimulator(inlineSimMount) : null;
  if (inlineSim) {
    inlineSim.load("alsaeh", 0, { instant: true });
  }

  /* ---------------------------------------------------------
     8. Upgraded Lightbox (Case Study + Live Simulator + Certificates)
  --------------------------------------------------------- */
  var lb = document.getElementById("missionLightbox");
  if (!lb) return;

  var lbMedia = document.getElementById("lightboxMedia");
  var lbLabel = document.getElementById("lightboxLabel");
  var lbTitle = document.getElementById("lightboxTitle");
  var lbDetail = document.getElementById("lightboxDetail");
  var lbCaseStudy = document.getElementById("lightboxCaseStudy");
  var lbImpact = document.getElementById("lightboxImpact");
  var lbLinks = document.getElementById("lightboxLinks");
  var lbClose = document.getElementById("lightboxClose");
  var lbPrev = document.getElementById("lightboxPrev");
  var lbNext = document.getElementById("lightboxNext");
  var lbTabs = document.getElementById("lightboxTabs");
  var lbTabCase = document.getElementById("lbTabCase");
  var lbTabSim = document.getElementById("lbTabSim");
  var lbPaneCase = document.getElementById("lbPaneCase");
  var lbPaneSim = document.getElementById("lbPaneSim");
  var lbSimTitle = document.getElementById("lbSimTitle");
  var lbSimImpact = document.getElementById("lbSimImpact");
  var lbSimMount = document.getElementById("lightboxSimMount");
  var lightboxSim = lbSimMount ? createPipelineSimulator(lbSimMount) : null;

  var activeGroup = [];
  var activeIndex = -1;
  var activeTab = "case";
  var activeProjectKey = null;
  var lastFocusedEl = null;

  function setLightboxTab(tabName) {
    var hasSim = Boolean(activeProjectKey && window.MISSIONS_DATA && window.MISSIONS_DATA[activeProjectKey]);
    activeTab = tabName === "sim" && hasSim ? "sim" : "case";

    if (lbTabCase && lbTabSim) {
      lbTabCase.classList.toggle("active", activeTab === "case");
      lbTabCase.setAttribute("aria-selected", activeTab === "case" ? "true" : "false");
      lbTabSim.classList.toggle("active", activeTab === "sim");
      lbTabSim.setAttribute("aria-selected", activeTab === "sim" ? "true" : "false");
    }

    if (lbPaneCase) lbPaneCase.hidden = activeTab !== "case";
    if (lbPaneSim) lbPaneSim.hidden = activeTab !== "sim";

    if (activeTab === "sim" && lightboxSim && activeProjectKey) {
      lightboxSim.load(activeProjectKey, 0, { instant: false });
    } else if (lightboxSim) {
      lightboxSim.stop();
    }
  }

  function renderCaseStudyBlocks(cs) {
    lbCaseStudy.innerHTML = "";
    var sections = [
      { key: "problem", cls: "problem", title: "01 · THE PROBLEM" },
      { key: "architecture", cls: "arch", title: "02 · ARCHITECTURE & SAFEGUARDS" },
      { key: "impact", cls: "impact-card", title: "03 · OUTCOME / IMPACT" }
    ];
    sections.forEach(function (sec) {
      if (!cs[sec.key]) return;
      var card = document.createElement("div");
      card.className = "cs-card " + sec.cls;
      var heading = document.createElement("span");
      heading.className = "cs-card-title";
      heading.textContent = sec.title;
      var body = document.createElement("p");
      body.textContent = cs[sec.key];
      card.appendChild(heading);
      card.appendChild(body);
      lbCaseStudy.appendChild(card);
    });
  }

  function renderLightboxItem(el, group, requestedTab) {
    activeGroup = group || [el];
    activeIndex = activeGroup.indexOf(el);
    activeProjectKey = el.getAttribute("data-project");
    var missionData = activeProjectKey && window.MISSIONS_DATA ? window.MISSIONS_DATA[activeProjectKey] : null;

    if (lightboxSim) lightboxSim.stop();
    lbMedia.innerHTML = "";
    lbLinks.innerHTML = "";

    var imgSrc = el.getAttribute("data-img");
    var vectorArt = el.querySelector(".vector-art");

    if (vectorArt) {
      var clone = vectorArt.cloneNode(true);
      var zoomTag = clone.querySelector(".art-zoom-tag");
      if (zoomTag) zoomTag.remove();
      lbMedia.appendChild(clone);
    } else if (imgSrc) {
      var img = document.createElement("img");
      img.src = imgSrc;
      img.alt = el.getAttribute("data-title") || "Preview";
      img.onerror = function () {
        handleImgError(img, el.getAttribute("data-title") || "PREVIEW");
      };
      lbMedia.appendChild(img);
    }

    var titleText = el.getAttribute("data-title") || "";
    var impact = el.getAttribute("data-impact") || "";

    lbLabel.textContent = el.getAttribute("data-label") || "MISSION DOSSIER";
    lbTitle.textContent = titleText;
    lbImpact.textContent = impact;
    lbImpact.style.display = impact ? "inline-block" : "none";

    if (lbSimTitle) lbSimTitle.textContent = titleText;
    if (lbSimImpact) {
      lbSimImpact.textContent = impact;
      lbSimImpact.style.display = impact ? "inline-block" : "none";
    }

    if (missionData && missionData.caseStudy) {
      if (lbTabs) lbTabs.classList.remove("is-hidden");
      renderCaseStudyBlocks(missionData.caseStudy);
      lbCaseStudy.classList.remove("is-hidden");
      lbDetail.style.display = "none";

      var launchSimBtn = document.createElement("button");
      launchSimBtn.type = "button";
      launchSimBtn.className = "comic-btn red small-btn";
      launchSimBtn.textContent = "⚡ RUN LIVE SIMULATOR →";
      launchSimBtn.addEventListener("click", function () {
        setLightboxTab("sim");
      });
      lbLinks.appendChild(launchSimBtn);
    } else {
      if (lbTabs) lbTabs.classList.add("is-hidden");
      lbCaseStudy.innerHTML = "";
      lbCaseStudy.classList.add("is-hidden");
      lbDetail.textContent = el.getAttribute("data-detail") || "";
      lbDetail.style.display = "block";
    }

    var repo1 = el.getAttribute("data-repo");
    var repo2 = el.getAttribute("data-repo2");
    var repo2Label = el.getAttribute("data-repo2-label") || "SECONDARY REPO";

    if (repo1) {
      var a1 = document.createElement("a");
      a1.className = "comic-btn yellow small-btn";
      a1.href = repo1;
      a1.target = "_blank";
      a1.rel = "noopener noreferrer";
      a1.textContent = repo2 ? "WHATSAPP AI REPO ↗" : "VIEW ON GITHUB ↗";
      lbLinks.appendChild(a1);
    }
    if (repo2) {
      var a2 = document.createElement("a");
      a2.className = "comic-btn blue small-btn";
      a2.href = repo2;
      a2.target = "_blank";
      a2.rel = "noopener noreferrer";
      a2.textContent = repo2Label + " ↗";
      lbLinks.appendChild(a2);
    }

    var canStep = activeGroup.length > 1;
    lbPrev.style.display = canStep ? "inline-block" : "none";
    lbNext.style.display = canStep ? "inline-block" : "none";

    setLightboxTab(requestedTab || "case");
  }

  function openLightbox(el, group, initialTab) {
    lastFocusedEl = document.activeElement;
    renderLightboxItem(el, group, initialTab || "case");
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeLightbox() {
    if (lightboxSim) lightboxSim.stop();
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function stepLightbox(delta) {
    if (activeGroup.length <= 1) return;
    activeIndex = (activeIndex + delta + activeGroup.length) % activeGroup.length;
    renderLightboxItem(activeGroup[activeIndex], activeGroup, activeTab);
  }

  if (lbTabCase) {
    lbTabCase.addEventListener("click", function () {
      setLightboxTab("case");
    });
  }
  if (lbTabSim) {
    lbTabSim.addEventListener("click", function () {
      setLightboxTab("sim");
    });
  }

  function getVisibleMissions() {
    return allMissionCards.filter(function (c) {
      return !c.classList.contains("is-hidden");
    });
  }

  allMissionCards.forEach(function (card) {
    card.querySelectorAll(".panel-art, .view-btn").forEach(function (trigger) {
      trigger.addEventListener("click", function (e) {
        e.preventDefault();
        openLightbox(card, getVisibleMissions(), "case");
      });
    });

    card.querySelectorAll(".sim-btn").forEach(function (trigger) {
      trigger.addEventListener("click", function (e) {
        e.preventDefault();
        openLightbox(card, getVisibleMissions(), "sim");
      });
    });
  });

  var inlineExpandBtn = document.getElementById("inlineSimExpandBtn");
  var alsaehCard = document.getElementById("alsaeh-feature");
  if (inlineExpandBtn && alsaehCard) {
    inlineExpandBtn.addEventListener("click", function () {
      openLightbox(alsaehCard, getVisibleMissions(), "case");
    });
  }

  var certCards = Array.prototype.slice.call(document.querySelectorAll(".certificate-card"));
  certCards.forEach(function (card) {
    card.addEventListener("click", function () {
      openLightbox(card, certCards, "case");
    });
  });

  document.querySelectorAll(".cert-trigger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-cert-target");
      var targetCard = document.querySelector('.certificate-card[data-cert-id="' + targetId + '"]');
      if (targetCard) openLightbox(targetCard, certCards, "case");
    });
  });

  lbPrev.addEventListener("click", function () {
    stepLightbox(-1);
  });
  lbNext.addEventListener("click", function () {
    stepLightbox(1);
  });
  lbClose.addEventListener("click", closeLightbox);
  lb.addEventListener("click", function (e) {
    if (e.target === lb) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (lb.classList.contains("open")) closeLightbox();
      if (mobileDrawer && mobileDrawer.classList.contains("open")) setDrawerOpen(false);
    } else if (lb.classList.contains("open")) {
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    }
  });
})();
