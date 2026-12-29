(function () {
  "use strict";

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

  if (!("IntersectionObserver" in window)) {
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
        target.scrollIntoView({ behavior: "smooth" });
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

  function isVenom() {
    return document.documentElement.getAttribute("data-theme") === "venom";
  }

  /* ---------------------------------------------------------
     4B. Venom Voice ("We Are Venom") & Spider-Man Web SFX Engine
  --------------------------------------------------------- */
  var sfxMuted = false;
  try {
    sfxMuted = localStorage.getItem("my_portfolio_sfx") === "muted";
  } catch (e) {}

  var venomAudio = null;
  var audioCtx = null;

  function initVenomAudio() {
    if (venomAudio) return venomAudio;
    try {
      venomAudio = new Audio("audio/we-are-venom.mp3?v=20261229h");
      venomAudio.preload = "auto";
      venomAudio.volume = 0.92;
    } catch (e) {
      venomAudio = null;
    }
    return venomAudio;
  }

  function getAudioCtx() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(function () {});
      }
      return audioCtx;
    }
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    } catch (e) {
      audioCtx = null;
    }
    return audioCtx;
  }

  function stopVenomVoice() {
    if (!venomAudio) return;
    try {
      venomAudio.pause();
      venomAudio.currentTime = 0;
    } catch (e) {}
  }

  function playVenomVoice() {
    if (sfxMuted) return;
    var a = initVenomAudio();
    if (!a) return;
    try {
      a.currentTime = 0;
      var p = a.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) {}
  }

  function playWebSfx(venomStyle) {
    if (sfxMuted) return;
    var ac = getAudioCtx();
    if (!ac) return;
    try {
      var now = ac.currentTime;
      var dur = venomStyle ? 0.28 : 0.16;
      var bufSize = Math.floor(ac.sampleRate * dur);
      var buffer = ac.createBuffer(1, bufSize, ac.sampleRate);
      var ch = buffer.getChannelData(0);
      for (var i = 0; i < bufSize; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * (venomStyle ? 0.45 : 0.3)));
      }
      var noise = ac.createBufferSource();
      noise.buffer = buffer;

      var filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      if (venomStyle) {
        filter.frequency.setValueAtTime(950, now);
        filter.frequency.exponentialRampToValueAtTime(160, now + dur);
        filter.Q.value = 2.4;
      } else {
        filter.frequency.setValueAtTime(2400, now);
        filter.frequency.exponentialRampToValueAtTime(4800, now + dur * 0.5);
        filter.frequency.exponentialRampToValueAtTime(1100, now + dur);
        filter.Q.value = 3.2;
      }

      var gain = ac.createGain();
      gain.gain.setValueAtTime(venomStyle ? 0.28 : 0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      noise.start(now);

      // Add a quick deep thump for Venom tendril or crisp snap for Spider THWIP
      var osc = ac.createOscillator();
      var oscGain = ac.createGain();
      osc.type = venomStyle ? "sawtooth" : "triangle";
      if (venomStyle) {
        osc.frequency.setValueAtTime(115, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.24);
        oscGain.gain.setValueAtTime(0.18, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      } else {
        osc.frequency.setValueAtTime(720, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.11);
        oscGain.gain.setValueAtTime(0.14, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      }
      osc.connect(oscGain);
      oscGain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + (venomStyle ? 0.26 : 0.13));
    } catch (e) {}
  }

  var sfxMuteBtn = document.getElementById("sfxMuteBtn");
  var mobileSfxMuteBtn = document.getElementById("mobileSfxMuteBtn");

  function syncMuteUI() {
    if (sfxMuteBtn) {
      sfxMuteBtn.classList.toggle("is-muted", sfxMuted);
      sfxMuteBtn.setAttribute("aria-pressed", sfxMuted ? "true" : "false");
      sfxMuteBtn.title = sfxMuted ? "Unmute Venom voice & web SFX" : "Mute Venom voice & web SFX";
    }
    if (mobileSfxMuteBtn) {
      mobileSfxMuteBtn.textContent = sfxMuted ? "SFX: MUTED" : "SFX: ON";
    }
  }

  function toggleMute() {
    sfxMuted = !sfxMuted;
    try {
      localStorage.setItem("my_portfolio_sfx", sfxMuted ? "muted" : "on");
    } catch (e) {}
    if (sfxMuted) stopVenomVoice();
    syncMuteUI();
    showToast(sfxMuted ? "SOUND FX MUTED" : "SOUND FX ENABLED");
  }

  syncMuteUI();
  initVenomAudio();
  if (sfxMuteBtn) sfxMuteBtn.addEventListener("click", toggleMute);
  if (mobileSfxMuteBtn) mobileSfxMuteBtn.addEventListener("click", toggleMute);

  function copyEmailToClipboard(email) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(email)
        .then(function () {
          showToast((isVenom() ? "SYMBIOTE COPIED: " : "THWIP! COPIED: ") + email);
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
     5. Spider-Verse Web-Shooter / Venom Symbiote Tendril FX
  --------------------------------------------------------- */
  var canvas = document.getElementById("webFxCanvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var popLayer = document.getElementById("comicPopLayer");
  var activeWebs = [];
  var spiderSfxWords = ["THWIP!", "POW!", "ZAP!", "AUTOMATED!", "SHIPPED!", "SNAPPED!"];
  var venomSfxWords = ["WE ARE VENOM!", "SYMBIOTE!", "CHOMP!", "TAKEOVER!", "UNSTOPPABLE!", "DARK SHIP!"];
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
    var pool = isVenom() ? venomSfxWords : spiderSfxWords;
    var badge = document.createElement("div");
    badge.className = "comic-pop-badge";
    badge.textContent = text || pool[sfxCursor++ % pool.length];
    badge.style.left = Math.min(window.innerWidth - 78, Math.max(78, x)) + "px";
    badge.style.top = Math.min(window.innerHeight - 54, Math.max(64, y)) + "px";
    popLayer.appendChild(badge);
    setTimeout(function () {
      if (badge.parentNode) badge.parentNode.removeChild(badge);
    }, 1120);
  }

  function shootWeb(originX, originY, targetX, targetY, forceVenom) {
    if (!ctx) return;
    activeWebs.push({
      x1: originX,
      y1: originY,
      x2: targetX,
      y2: targetY,
      bend: (Math.random() - 0.5) * 90,
      venom: typeof forceVenom === "boolean" ? forceVenom : isVenom(),
      life: 1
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

      if (w.venom) {
        var cx = (w.x1 + w.x2) / 2 + w.bend;
        var cy = (w.y1 + w.y2) / 2 - w.bend * 0.45;
        ctx.lineCap = "round";

        // Outer toxic violet symbiote aura
        ctx.strokeStyle = "#9333ea";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.quadraticCurveTo(cx, cy, w.x2, w.y2);
        ctx.stroke();

        // Core pitch-black symbiote tendril
        ctx.strokeStyle = "#090a0f";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.quadraticCurveTo(cx, cy, w.x2, w.y2);
        ctx.stroke();

        // Crisp lavender/white highlight filament
        ctx.strokeStyle = "#e9d5ff";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.quadraticCurveTo(cx + 4, cy - 3, w.x2, w.y2);
        ctx.stroke();

        // Jagged symbiote impact splatter spikes
        var spread = 1.25 - w.life * 0.25;
        for (var s = 0; s < 6; s++) {
          var sAng = (Math.PI * 2 * s) / 6 + 0.35;
          var len = (s % 2 === 0 ? 40 : 26) * spread;
          var sx = w.x2 + Math.cos(sAng) * len;
          var sy = w.y2 + Math.sin(sAng) * len;
          ctx.strokeStyle = s % 2 === 0 ? "#090a0f" : "#c084fc";
          ctx.lineWidth = s % 2 === 0 ? 4.5 : 2.5;
          ctx.beginPath();
          ctx.moveTo(w.x2, w.y2);
          ctx.quadraticCurveTo(
            w.x2 + Math.cos(sAng + 0.35) * len * 0.55,
            w.y2 + Math.sin(sAng + 0.35) * len * 0.55,
            sx,
            sy
          );
          ctx.stroke();
        }
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.arc(w.x2, w.y2, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Spider-Man white web strand with cyan comic outline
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
          ctx.strokeStyle = "rgba(255,255,255,0.82)";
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
      playWebSfx(isVenom());
    });
  }

  document.querySelectorAll(".comic-sfx-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var rect = btn.getBoundingClientRect();
      var originX = rect.left + rect.width / 2;
      var originY = rect.top + rect.height / 2;
      shootWeb(originX - 140, originY + 80, originX, originY);
      spawnComicPop(originX, originY - 12, btn.getAttribute("data-sfx") || (isVenom() ? "CHOMP!" : "POW!"));
      if (btn.id === "heroPowBtn" && isVenom()) {
        playVenomVoice();
      } else {
        playWebSfx(isVenom());
      }
    });
  });

  /* ---------------------------------------------------------
     5B. Venom Symbiote Dark Mode Toggle & Live Comic Copy
  --------------------------------------------------------- */
  var symbioteToggle = document.getElementById("symbioteToggle");
  var mobileSymbioteToggle = document.getElementById("mobileSymbioteToggle");
  var symbioteFlash = document.getElementById("symbioteFlash");
  var topbarIssue = document.getElementById("topbarIssue");
  var topbarTitle = document.getElementById("topbarTitle");
  var heroCaption = document.getElementById("heroCaption");
  var heroPowBtn = document.getElementById("heroPowBtn");
  var thwipLabel = document.getElementById("thwipLabel");
  var idTopTag = document.getElementById("idTopTag");
  var originSpeech = document.getElementById("originSpeech");

  function applyTheme(mode, animate) {
    var venomMode = mode === "venom";
    if (venomMode) {
      document.documentElement.setAttribute("data-theme", "venom");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }

    try {
      localStorage.setItem("my_portfolio_theme", venomMode ? "venom" : "spider");
    } catch (e) {}

    if (symbioteToggle) {
      symbioteToggle.setAttribute("aria-pressed", venomMode ? "true" : "false");
      var symLabel = symbioteToggle.querySelector(".sym-label");
      if (symLabel) symLabel.textContent = venomMode ? "SPIDER MODE" : "VENOM MODE";
    }
    if (mobileSymbioteToggle) {
      mobileSymbioteToggle.textContent = venomMode ? "SPIDER-MAN MODE" : "VENOM DARK MODE";
    }
    if (topbarIssue) {
      topbarIssue.textContent = venomMode
        ? "SYMBIOTE ISSUE #02 · WE ARE AUTOMATION"
        : "ISSUE #02 · ALSAEH EDITION";
    }
    if (topbarTitle) {
      topbarTitle.textContent = venomMode
        ? "THE SYMBIOTE CHRONICLES"
        : "THE AUTOMATION CHRONICLES";
    }
    if (heroCaption) {
      heroCaption.textContent = venomMode
        ? "WE DON'T JUST AUTOMATE. WE TAKE OVER THE WORKFLOW."
        : "WITH GREAT CODE COMES GREAT AUTOMATION.";
    }
    if (heroPowBtn) {
      heroPowBtn.textContent = venomMode ? "CHOMP!" : "POW!";
      heroPowBtn.setAttribute("data-sfx", venomMode ? "WE ARE VENOM!" : "THWIP!");
    }
    if (thwipLabel) {
      thwipLabel.textContent = venomMode ? "TENDRIL!" : "THWIP!";
    }
    if (idTopTag) {
      idTopTag.textContent = venomMode ? "SYMBIOTE HOST" : "ISSUE #02 STAR";
    }
    if (originSpeech) {
      originSpeech.innerHTML = venomMode
        ? "WE DON'T JUST CONNECT TOOLS.<strong>WE BUILD UNSTOPPABLE SYSTEMS.</strong>"
        : "I DON'T JUST CONNECT TOOLS.<strong>I BUILD SYSTEMS THAT NEVER DROP THE BALL.</strong>";
    }

    if (animate) {
      if (symbioteFlash) {
        symbioteFlash.classList.remove("active");
        void symbioteFlash.offsetWidth;
        symbioteFlash.classList.add("active");
        setTimeout(function () {
          symbioteFlash.classList.remove("active");
        }, 620);
      }
      var cx = window.innerWidth * 0.5;
      var cy = Math.min(window.innerHeight * 0.42, 340);
      shootWeb(0, window.innerHeight * 0.25, cx - 55, cy, venomMode);
      shootWeb(window.innerWidth, window.innerHeight * 0.25, cx + 55, cy, venomMode);
      spawnComicPop(cx, cy, venomMode ? "WE ARE VENOM!" : "THWIP! BACK IN RED!");
      if (venomMode) {
        playVenomVoice();
      } else {
        stopVenomVoice();
        playWebSfx(false);
      }
    }
  }

  applyTheme(isVenom() ? "venom" : "spider", false);

  if (symbioteToggle) {
    symbioteToggle.addEventListener("click", function () {
      applyTheme(isVenom() ? "spider" : "venom", true);
    });
  }
  if (mobileSymbioteToggle) {
    mobileSymbioteToggle.addEventListener("click", function () {
      setDrawerOpen(false);
      applyTheme(isVenom() ? "spider" : "venom", true);
    });
  }

  /* ---------------------------------------------------------
     5C. Interactive Desktop Hero Depth Parallax, 3D Tilt & Click-to-Web
  --------------------------------------------------------- */
  var heroSection = document.getElementById("home");
  var heroStage = document.getElementById("heroStage");
  var heroSkyline = document.querySelector("#heroStage .skyline");
  var heroSun = document.querySelector("#heroStage .sun");
  var spiderRigEl = document.getElementById("spiderRig");
  var heroIdCard = document.getElementById("heroIdCard");
  var heroStickerEl = document.getElementById("heroSticker");

  if (heroSection) {
    var parallaxRaf = 0;
    heroSection.addEventListener("mousemove", function (e) {
      if (window.innerWidth <= 920) return;
      var rect = heroSection.getBoundingClientRect();
      var dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      var dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (parallaxRaf) cancelAnimationFrame(parallaxRaf);
      parallaxRaf = requestAnimationFrame(function () {
        if (heroStage) {
          var sRect = heroStage.getBoundingClientRect();
          var mx = Math.max(0, Math.min(100, ((e.clientX - sRect.left) / sRect.width) * 100));
          var my = Math.max(0, Math.min(100, ((e.clientY - sRect.top) / sRect.height) * 100));
          heroStage.style.setProperty("--mx", mx.toFixed(1) + "%");
          heroStage.style.setProperty("--my", my.toFixed(1) + "%");
        }
        if (heroSkyline) heroSkyline.style.translate = (dx * -28).toFixed(1) + "px " + (dy * -12).toFixed(1) + "px";
        if (heroSun) heroSun.style.translate = (dx * 24).toFixed(1) + "px " + (dy * 16).toFixed(1) + "px";
        if (spiderRigEl) spiderRigEl.style.translate = (dx * 22).toFixed(1) + "px " + (dy * 12).toFixed(1) + "px";
        if (heroStickerEl) heroStickerEl.style.translate = (dx * -12).toFixed(1) + "px " + (dy * -8).toFixed(1) + "px";
        if (heroIdCard) {
          heroIdCard.style.setProperty("--tilt-x", (dy * -8).toFixed(2) + "deg");
          heroIdCard.style.setProperty("--tilt-y", (dx * 10).toFixed(2) + "deg");
        }
      });
    });

    heroSection.addEventListener("mouseleave", function () {
      if (parallaxRaf) cancelAnimationFrame(parallaxRaf);
      if (heroSkyline) heroSkyline.style.translate = "0px 0px";
      if (heroSun) heroSun.style.translate = "0px 0px";
      if (spiderRigEl) spiderRigEl.style.translate = "0px 0px";
      if (heroStickerEl) heroStickerEl.style.translate = "0px 0px";
      if (heroIdCard) {
        heroIdCard.style.setProperty("--tilt-x", "0deg");
        heroIdCard.style.setProperty("--tilt-y", "0deg");
      }
    });
  }

  // Click anywhere on the Hero stage background to fire a web / Venom tendril from the rig!
  if (heroStage) {
    heroStage.addEventListener("click", function (e) {
      if (e.target.closest("button, a")) return;
      var originX = window.innerWidth * 0.85;
      var originY = 180;
      if (spiderRigEl) {
        var r = spiderRigEl.getBoundingClientRect();
        originX = r.left + r.width * 0.5;
        originY = r.top + r.height * 0.58;
      }
      shootWeb(originX, originY, e.clientX, e.clientY);
      spawnComicPop(e.clientX, e.clientY - 12);
      playWebSfx(isVenom());
    });
  }

  // Tactile 3D hover tilt on desktop cards (Powers & Personality DNA cards)
  var tiltCards = Array.prototype.slice.call(document.querySelectorAll(".power-grid article, .trait-card"));
  tiltCards.forEach(function (card) {
    card.addEventListener("mousemove", function (e) {
      if (window.innerWidth <= 920) return;
      var rect = card.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform =
        "perspective(650px) rotateX(" + (y * -9).toFixed(1) + "deg) rotateY(" + (x * 10).toFixed(1) + "deg) translate(-3px, -5px)";
    });
    card.addEventListener("mouseleave", function () {
      card.style.transform = "";
    });
  });

  /* ---------------------------------------------------------
     5D. Stat Count-Up Animation on Scroll
  --------------------------------------------------------- */
  var countTargets = Array.prototype.slice.call(document.querySelectorAll(".count-up[data-target]"));

  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-target"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var suffix = el.getAttribute("data-suffix") || "";
    if (isNaN(target)) return;
    var duration = 850;
    var start = performance.now();
    function tick(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      var current = target * eased;
      el.textContent = (t >= 1 ? target : current).toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if (countTargets.length && "IntersectionObserver" in window) {
    var countIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    countTargets.forEach(function (el) {
      countIO.observe(el);
    });
  }

  /* ---------------------------------------------------------
     6. Mission Category Filters
  --------------------------------------------------------- */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var allMissionCards = Array.prototype.slice.call(document.querySelectorAll(".panel[data-project]"));
  var flagshipSubChapter = document.querySelector("#projects .sub-chapter:not(.alt)");
  var secondarySubChapter = document.querySelector("#projects .sub-chapter.alt");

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
      if (secondarySubChapter) secondarySubChapter.classList.toggle("is-hidden", !hasSecondary);

      var r = btn.getBoundingClientRect();
      spawnComicPop(r.left + r.width / 2, r.top - 8, cat === "all" ? "ALL MISSIONS!" : btn.textContent.replace(/[0-9]/g, "").trim());
    });
  });

  /* ---------------------------------------------------------
     7. Unified Lightbox (Case Study + Live User Experience + Certificates)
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
  var lbSimMount = document.getElementById("lightboxSimMount");

  var lightboxExp =
    lbSimMount && lbPaneSim && window.LiveAppExperience
      ? window.LiveAppExperience.createInstance({
          themeTarget: lbPaneSim,
          stageHost: lbSimMount,
          showInlineLangToggle: true
        })
      : null;

  var activeGroup = [];
  var activeIndex = -1;
  var activeTab = "case";
  var activeProjectKey = null;
  var lastFocusedEl = null;

  function setLightboxTab(tabName) {
    var hasLive = Boolean(activeProjectKey && window.LiveAppExperience && window.LiveAppExperience.hasApp(activeProjectKey));
    activeTab = tabName === "sim" && hasLive ? "sim" : "case";

    if (lbTabCase && lbTabSim) {
      lbTabCase.classList.toggle("active", activeTab === "case");
      lbTabCase.setAttribute("aria-selected", activeTab === "case" ? "true" : "false");
      lbTabSim.classList.toggle("active", activeTab === "sim");
      lbTabSim.setAttribute("aria-selected", activeTab === "sim" ? "true" : "false");
    }

    if (lbPaneCase) lbPaneCase.hidden = activeTab !== "case";
    if (lbPaneSim) lbPaneSim.hidden = activeTab !== "sim";

    if (activeTab === "sim" && lightboxExp && activeProjectKey) {
      lightboxExp.load(activeProjectKey, { instant: true });
    } else if (lightboxExp) {
      lightboxExp.stop();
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
    var hasLive = Boolean(activeProjectKey && window.LiveAppExperience && window.LiveAppExperience.hasApp(activeProjectKey));

    if (lightboxExp) lightboxExp.stop();
    lbMedia.innerHTML = "";
    lbLinks.innerHTML = "";

    var imgSrc = el.getAttribute("data-img");
    if (imgSrc) {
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

    if (missionData && missionData.caseStudy && hasLive) {
      if (lbTabs) lbTabs.classList.remove("is-hidden");
      renderCaseStudyBlocks(missionData.caseStudy);
      lbCaseStudy.classList.remove("is-hidden");
      lbDetail.style.display = "none";

      var launchLiveBtn = document.createElement("button");
      launchLiveBtn.type = "button";
      launchLiveBtn.className = "comic-btn red small-btn";
      launchLiveBtn.textContent = "⚡ TRY LIVE EXPERIENCE →";
      launchLiveBtn.addEventListener("click", function () {
        setLightboxTab("sim");
      });
      lbLinks.appendChild(launchLiveBtn);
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
    if (lightboxExp) lightboxExp.stop();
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
      var bfm = document.getElementById("buildForMeModal");
      if (bfm && bfm.classList.contains("open")) return;
      if (lb.classList.contains("open")) closeLightbox();
      if (mobileDrawer && mobileDrawer.classList.contains("open")) setDrawerOpen(false);
    } else if (lb.classList.contains("open")) {
      var bfm2 = document.getElementById("buildForMeModal");
      if (bfm2 && bfm2.classList.contains("open")) return;
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    }
  });
})();
