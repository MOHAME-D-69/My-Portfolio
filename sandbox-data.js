window.SANDBOX_PROJECTS = [
  {
    id: "alsaeh",
    theme: {
      accent: "#10b981",
      accent2: "#f59e0b",
      bg: "#061311",
      surface: "#0c201c",
      surface2: "#102a24",
      border: "#1f4d43",
      glow: "rgba(16, 185, 129, 0.32)",
      grid: "rgba(16, 185, 129, 0.12)"
    },
    badge: { en: "WHATSAPP · ERP · TRANSPORT", ar: "واتساب · ERP · نقل وسياحة" },
    name: { en: "Alsaeh AI Dispatch", ar: "نظام السايح للذكاء والحجز" },
    shortDesc: {
      en: "205-node WhatsApp & Telegram AI booking engine with live ERP pricing & optimistic locks.",
      ar: "محرك حجز ذكي (205 Nodes) بأسعار ERP حية وأقفال لمنع تكرار المتابعة."
    },
    selectorLabel: { en: "Input Channel", ar: "قناة الإدخال" },
    selectorOptions: [
      { id: "wa_text", en: "WhatsApp Text", ar: "رسالة واتساب نصية" },
      { id: "wa_voice", en: "Voice Note (STT)", ar: "رسالة صوتية (STT)" },
      { id: "cron_job", en: "Recovery Cron", ar: "جدولة استعادة العملاء" }
    ],
    scenarios: [
      {
        id: "booking",
        branch: "A",
        en: "Jeddah -> Makkah VIP Booking",
        ar: "حجز VIP مطار جدة ← مكة",
        query: {
          wa_text: "السلام عليكم، عايز سيارة GMC من مطار جدة لمكة بكرة الساعة 8 مساءً، 4 ركاب و5 شنط.",
          wa_voice: "[Voice Note 0:09 -> STT] محتاج توصيلة GMC من مطار الملك عبدالعزيز لمكة بكرة 8 بالليل لأربع أشخاص.",
          cron_job: "[Auto-Resume] Customer replied 'تمام اعتمد' after 45m quote reminder for Jeddah -> Makkah."
        },
        previewType: "alsaeh-ticket",
        ticket: {
          status: "VERIFIED · READY FOR ERP",
          route: "JEDDAH AIRPORT -> MAKKAH",
          vehicle: "GMC Yukon XL (7 Pax · 6 Bags)",
          price: "350 SAR (ERP Grounded)",
          guard: "Zero Hallucination · Rate Table #2026"
        },
        reply: {
          en: "Confirmed draft: GMC Yukon from Jeddah Airport to Makkah tomorrow at 8:00 PM (4 pax, 5 bags). Verified ERP rate: 350 SAR. Reply 'Confirm' to lock booking in Alsaeh ERP.",
          ar: "تم تجهيز حجزك بنجاح: سيارة GMC من مطار جدة إلى مكة غداً 8:00 مساءً (4 ركاب، 5 شنط) بالسعر المعتمد من النظام 350 ريال. أرسل (تأكيد) لاعتماد الحجز مباشرة في الـ ERP."
        }
      },
      {
        id: "quote",
        branch: "A",
        en: "Grounded Price Inquiry",
        ar: "سؤال سعر معتمد (منع الهلوسة)",
        query: {
          wa_text: "بكم توصيل سيدان من جدة للطائف ذهاب وعودة نفس اليوم؟",
          wa_voice: "[Voice Note 0:06 -> STT] لو سمحت بكام مشوار من جدة للطائف رايح جاي بعربية سيدان؟",
          cron_job: "[Follow-up Quote] Re-checking latest Jeddah <-> Taif seasonal sedan rate before nudging lead."
        },
        previewType: "alsaeh-ticket",
        ticket: {
          status: "SCOPED QUOTE · LEAD TRACKED",
          route: "JEDDAH <-> TAIF (ROUND TRIP)",
          vehicle: "Executive Sedan (4 Pax · 3 Bags)",
          price: "420 SAR (Live ERP Matrix)",
          guard: "Unverified LLM Guess Blocked ✓"
        },
        reply: {
          en: "Verified rate for Jeddah <-> Taif (Round Trip, Sedan): 420 SAR based on live ERP pricing. Share your pickup time to hold a driver.",
          ar: "السعر المعتمد من جدول السايح لمسار (جدة ↔ الطائف ذهاب وعودة - سيدان) هو 420 ريال. أرسل وقت التحرك المطلوب لنجهّز لك تأكيد السائق."
        }
      },
      {
        id: "escalation",
        branch: "B",
        en: "Driver Delay -> Human Takeover",
        ar: "تأخير سائق ← تحويل فوري لموظف",
        query: {
          wa_text: "السائق اتأخر 20 دقيقة عن المطار وعايز أكلم موظف خدمة العملاء فوراً!",
          wa_voice: "[Voice Note 0:08 -> Urgent Tone] يا جماعة السواق لسه مجاش المطار حولوني للمشرف حالاً!",
          cron_job: "[Recovery Lock Guard] Customer marked urgent complaint — Optimistic Lock prevents automated sales follow-up."
        },
        previewType: "alsaeh-alert",
        ticket: {
          status: "URGENT · HUMAN TAKEOVER ACTIVE",
          route: "LIVE TRIP ALERT · AI MUTED",
          vehicle: "Assigned Dispatch Queue #1",
          price: "Priority SLA: < 2 min",
          guard: "Optimistic Lock + Staff Group Alert ✓"
        },
        reply: {
          en: "Apologies for the delay. AI auto-booking is paused and your live trip & transcript have been escalated to our dispatch supervisor immediately.",
          ar: "نعتذر جداً عن التأخير. تم إيقاف الرد الآلي وتحويل محادثتك وبيانات رحلتك فوراً لمشرف التشغيل للتواصل معك خلال دقائق."
        }
      }
    ],
    tools: [
      { id: "erp_rates", label: "ERP Rate Grounding", defaultOn: true, msDelta: 160, costDelta: 0.001, hoursSaved: 45 },
      { id: "opt_lock", label: "Optimistic Lock Guard", defaultOn: true, msDelta: 110, costDelta: 0.0005, hoursSaved: 32 },
      { id: "staff_alert", label: "Staff Takeover Alert", defaultOn: true, msDelta: 90, costDelta: 0.0005, hoursSaved: 28 }
    ],
    baseMetrics: { hoursSaved: 68, costPerRun: 0.0032, accuracy: 99.4 },
    branchLabels: {
      A: { en: "Branch A: Grounded Booking / Quote", ar: "المسار A: حجز وتسعير معتمد" },
      B: { en: "Branch B: Escalation / Lock Guard", ar: "المسار B: تصعيد وحماية القفل" }
    },
    buildGraph: function (sel, sc, activeTools) {
      var hasErp = activeTools.erp_rates;
      var hasLock = activeTools.opt_lock;
      var hasAlert = activeTools.staff_alert;
      var isA = sc.branch === "A";

      return {
        shared: [
          {
            id: "n1",
            title: sel === "wa_voice" ? "WhatsApp Voice + STT" : sel === "cron_job" ? "Schedule Recovery Trigger" : "WhatsApp Webhook Trigger",
            sub: sel === "wa_voice" ? "Download audio & Whisper STT" : "Verify JID, receipt & debounce",
            kind: "TRIGGER",
            ms: sel === "wa_voice" ? 310 : 105,
            status: "ok",
            input: { channel: sel, message: sc.query[sel], chat_id: "wa|966501234567" },
            output: { normalized_text: sc.query[sel], debounce_ok: true, receipt_id: 88421 }
          },
          {
            id: "n2",
            title: "State Engine & Intent Router",
            sub: "Restore saeh_chat_history & route branch",
            kind: "ROUTER",
            ms: 175,
            status: "ok",
            input: { chat_id: "wa|966501234567", history_rows: 8 },
            output: { detected_branch: isA ? "BRANCH_A_COMMERCIAL" : "BRANCH_B_ESCALATION", draft_restored: true, language: "ar-SA" }
          }
        ],
        branchA: [
          {
            id: "a1",
            title: hasErp ? "ERP Live Rate Grounding" : "Static Fallback Rate Check",
            sub: hasErp ? "Fetch live Saudi route & vehicle matrix" : "ERP toggle OFF -> safe manual-quote flag",
            kind: "API",
            ms: hasErp ? 240 : 95,
            status: hasErp ? "ok" : "warn",
            input: { route: sc.ticket.route, vehicle: sc.ticket.vehicle, live_erp: hasErp },
            output: hasErp
              ? { price_source: "erp_live_rates", verified_price: sc.ticket.price, hallucination_blocked: true }
              : { price_source: "manual_quote_required", warning: "ERP Grounding disabled" }
          },
          {
            id: "a2",
            title: "ERP Ledger + WhatsApp Reply",
            sub: "Write saeh_erp_booking_ledger & send reply",
            kind: "ACTION",
            ms: 210,
            status: "ok",
            input: { booking_ready: true, erp_sync: hasErp, table: "saeh_erp_booking_ledger" },
            output: { ledger_id: "ERP-SAE-9041", whatsapp_delivered: true, lead_status: sc.id === "booking" ? "ready_to_confirm" : "quoted" }
          }
        ],
        branchB: [
          {
            id: "b1",
            title: hasLock ? "Optimistic Lock + Mute AI" : "Pause AI Auto-Booking",
            sub: hasLock ? "Acquire TTL lock in saeh_followup_control" : "Lock guard OFF -> direct pause",
            kind: "GUARD",
            ms: hasLock ? 155 : 80,
            status: "warn",
            input: { escalation_flag: true, optimistic_lock: hasLock },
            output: { ai_muted: true, lock_token: hasLock ? "lk_992a8f" : null, duplicate_followup_blocked: hasLock }
          },
          {
            id: "b2",
            title: hasAlert ? "Staff Dispatch Alert + Log" : "Log Operational Event Only",
            sub: hasAlert ? "Push urgent trip card to CS Telegram/WA" : "Staff alert OFF -> logged in table",
            kind: "ACTION",
            ms: hasAlert ? 190 : 110,
            status: hasAlert ? "warn" : "ok",
            input: { priority: "URGENT", notify_staff: hasAlert, table: "saeh_operational_events" },
            output: { staff_notified: hasAlert, event_logged: true, sla_timer_started: true }
          }
        ]
      };
    }
  },

  {
    id: "edith",
    theme: {
      accent: "#a78bfa",
      accent2: "#22d3ee",
      bg: "#0b0918",
      surface: "#14102b",
      surface2: "#1c173d",
      border: "#362b6e",
      glow: "rgba(167, 139, 250, 0.34)",
      grid: "rgba(167, 139, 250, 0.12)"
    },
    badge: { en: "MULTI-AGENT · MCP · PWA", ar: "وكلاء متعددون · MCP · PWA" },
    name: { en: "EDITH V4.0 Command", ar: "مركز قيادة EDITH V4.0" },
    shortDesc: {
      en: "Gemini orchestrator delegating to 5 MCP sub-agents, Data Tables & Windows Device Bridge.",
      ar: "منسّق ذكاء اصطناعي يوزّع المهام على 5 وكلاء MCP مع تنبيهات استباقية وربط الجهاز."
    },
    selectorLabel: { en: "Trigger Source", ar: "مصدر الأمر" },
    selectorOptions: [
      { id: "pwa_voice", en: "PWA Voice / Text", ar: "أمر صوتي / نصي PWA" },
      { id: "heartbeat", en: "Proactive Heartbeat", ar: "فحص استباقي تلقائي" },
      { id: "research_cmd", en: "Deep Research Mode", ar: "وضع البحث العميق" }
    ],
    scenarios: [
      {
        id: "mcp_ops",
        branch: "A",
        en: "Schedule Meeting + Email Agenda",
        ar: "حجز اجتماع + إرسال جدول الأعمال",
        query: {
          pwa_voice: "Book a 30-min Backend Architecture review with Ahmed tomorrow at 3 PM and email him the agenda.",
          heartbeat: "[Calendar 15m Watch] Meeting slot conflict detected -> reschedule & notify attendee via Gmail MCP.",
          research_cmd: "Attach our latest API latency benchmark to tomorrow's 3 PM calendar invite and email Ahmed."
        },
        previewType: "edith-console",
        consoleData: {
          mode: "MULTI-AGENT MCP EXECUTION",
          agents: ["Calendar Agent (MCP)", "Email Agent (MCP)", "PWA Sync API"],
          primaryCardTitle: "Google Calendar Event Created",
          primaryCardMeta: "Backend Architecture Review · Tomorrow 15:00 – 15:30",
          secondaryStatus: "Gmail Agenda Sent + Windows Bridge Synced ✓"
        },
        reply: {
          en: "Executed via 2 MCP sub-agents: created 'Backend Architecture Review' on Google Calendar for 3:00 PM tomorrow and sent Ahmed the agenda via Gmail.",
          ar: "تم التنفيذ عبر وكيلي MCP: تم إنشاء اجتماع 'Backend Architecture Review' غداً الساعة 3:00 م على تقويم جوجل وإرسال جدول الأعمال لأحمد عبر Gmail."
        }
      },
      {
        id: "deep_research",
        branch: "B",
        en: "Deep Web Research + Save Finding",
        ar: "بحث عميق + حفظ في الذاكرة",
        query: {
          pwa_voice: "Research production rate limits for n8n MCP servers and save a summary to my findings table.",
          heartbeat: "[Daily Monitor] Scan new AI agent orchestration releases and store delta insights.",
          research_cmd: "Run deep comparison: Supabase Vector vs pgvector scaling benchmarks and persist report."
        },
        previewType: "edith-console",
        consoleData: {
          mode: "DEEP RESEARCH & DISCOVERY MCP",
          agents: ["Deep Research Agent (MCP)", "Tavily Web Reader", "Memory Data Tables"],
          primaryCardTitle: "4 Verified Sources Synthesized",
          primaryCardMeta: "Stored in edith_findings · Indexed for Future Recall",
          secondaryStatus: "Zero Hallucinations · Citations Attached ✓"
        },
        reply: {
          en: "Synthesized 4 live documentation sources via Deep Research MCP, stored the structured finding in your n8n Data Table, and pushed the executive brief to EDITH PWA.",
          ar: "تم تحليل 4 مصادر حية عبر وكيل البحث العميق (MCP)، وحفظ الخلاصة المنظمة في جدول البيانات للرجوع لها مستقبلاً وإرسال الملخص لتطبيق EDITH PWA."
        }
      },
      {
        id: "device_bridge",
        branch: "A",
        en: "Proactive Alert + PC Device Bridge",
        ar: "تنبيه استباقي + ربط الجهاز",
        query: {
          pwa_voice: "Queue my local project backup script on Windows Bridge and alert me when done.",
          heartbeat: "[5m Gmail + 15m Calendar] Urgent client email arrived + call starts in 15m -> push to PC Bridge.",
          research_cmd: "Export today's saved findings to my local Windows workspace via Device Bridge."
        },
        previewType: "edith-console",
        consoleData: {
          mode: "PROACTIVE ALERT · DEVICE BRIDGE",
          agents: ["Proactive Alerts (5m/15m)", "Dedup Guard", "Device Bridge Queue"],
          primaryCardTitle: "Command Queued on Local Bridge",
          primaryCardMeta: "Dedup Check Passed · Push Notification Dispatched",
          secondaryStatus: "PWA State Webhook Updated ✓"
        },
        reply: {
          en: "Dedup guard verified no duplicate alert; queued action on your Windows Device Bridge and synced live status to EDITH PWA.",
          ar: "تم اجتياز فحص منع التكرار، وجدولة الأمر على Windows Device Bridge مع مزامنة الإشعار الفوري في تطبيق EDITH PWA."
        }
      }
    ],
    tools: [
      { id: "mcp_suite", label: "Calendar & Email MCP", defaultOn: true, msDelta: 220, costDelta: 0.0015, hoursSaved: 38 },
      { id: "tavily_deep", label: "Deep Research (Tavily)", defaultOn: true, msDelta: 340, costDelta: 0.002, hoursSaved: 42 },
      { id: "device_bridge", label: "Windows Device Bridge", defaultOn: true, msDelta: 120, costDelta: 0.0002, hoursSaved: 24 }
    ],
    baseMetrics: { hoursSaved: 52, costPerRun: 0.0045, accuracy: 98.7 },
    branchLabels: {
      A: { en: "Branch A: Ops & Device MCP", ar: "المسار A: وكلاء التشغيل والجهاز" },
      B: { en: "Branch B: Deep Research & Memory", ar: "المسار B: البحث العميق والذاكرة" }
    },
    buildGraph: function (sel, sc, activeTools) {
      var hasMcp = activeTools.mcp_suite;
      var hasResearch = activeTools.tavily_deep;
      var hasBridge = activeTools.device_bridge;
      var isA = sc.branch === "A";

      return {
        shared: [
          {
            id: "n1",
            title: sel === "heartbeat" ? "Proactive 5m/15m Trigger" : "Input Router (PWA Webhook)",
            sub: "Normalize voice/text + load user profile",
            kind: "TRIGGER",
            ms: 115,
            status: "ok",
            input: { source: sel, payload: sc.query[sel] },
            output: { context_loaded: true, profile_table: "edith_profile", dedup_ok: true }
          },
          {
            id: "n2",
            title: "EDITH Orchestrator (Gemini)",
            sub: "Reason over tools & select MCP branch",
            kind: "ROUTER",
            ms: 330,
            status: "ok",
            input: { model: "gemini-2.5", memory_window: 12 },
            output: { target_branch: isA ? "OPS_MCP_BRANCH" : "RESEARCH_MCP_BRANCH", tool_plan_valid: true }
          }
        ],
        branchA: [
          {
            id: "a1",
            title: hasMcp ? "Calendar & Gmail MCP Agents" : "Local Draft Queue (MCP Off)",
            sub: hasMcp ? "Execute verified Google Workspace MCP tools" : "MCP toggle OFF -> draft saved only",
            kind: "AGENT",
            ms: hasMcp ? 290 : 110,
            status: hasMcp ? "ok" : "warn",
            input: { mcp_enabled: hasMcp, actions: ["calendar.create", "gmail.send"] },
            output: { executed: hasMcp, calendar_id: "evt_8421", gmail_status: hasMcp ? "SENT" : "DRAFTED" }
          },
          {
            id: "a2",
            title: hasBridge ? "Device Bridge + PWA Sync API" : "PWA Response Only",
            sub: hasBridge ? "Queue PC command & push notification" : "Device Bridge OFF -> web reply only",
            kind: "ACTION",
            ms: hasBridge ? 170 : 95,
            status: "ok",
            input: { bridge_enabled: hasBridge, pwa_sync: true },
            output: { bridge_job_id: hasBridge ? "win_cmd_19" : null, pwa_notified: true }
          }
        ],
        branchB: [
          {
            id: "b1",
            title: hasResearch ? "Deep Research Agent (MCP)" : "Cached Memory Lookup",
            sub: hasResearch ? "Live Tavily search + Read Web Page" : "Tavily toggle OFF -> local cache only",
            kind: "AGENT",
            ms: hasResearch ? 480 : 130,
            status: hasResearch ? "ok" : "warn",
            input: { live_web: hasResearch, query: sc.query[sel] },
            output: { sources_verified: hasResearch ? 4 : 1, synthesis_ready: true }
          },
          {
            id: "b2",
            title: "Save Finding (Data Tables)",
            sub: "Persist insight & return citations to PWA",
            kind: "ACTION",
            ms: 165,
            status: "ok",
            input: { table: "edith_findings", overwrite: false },
            output: { record_id: "fnd_409", pwa_streamed: true }
          }
        ]
      };
    }
  },

  {
    id: "sales_crm",
    theme: {
      accent: "#f43f5e",
      accent2: "#fb923c",
      bg: "#16090d",
      surface: "#241016",
      surface2: "#30161e",
      border: "#5c2635",
      glow: "rgba(244, 63, 94, 0.34)",
      grid: "rgba(244, 63, 94, 0.12)"
    },
    badge: { en: "AI SALES · NODE.JS CRM · WEBHOOKS", ar: "مبيعات ذكية · CRM · تأكيد الدفع" },
    name: { en: "AI Sales & CRM Engine", ar: "محرك المبيعات والـ CRM" },
    shortDesc: {
      en: "Lead qualification, media dispatch, payment proof verification & MongoDB CRM sync.",
      ar: "تأهيل العملاء وإرسال الصور وتوثيق إيصالات التحويل مع ربط فوري بـ Node.js/MongoDB."
    },
    selectorLabel: { en: "Business Industry", ar: "مجال البيزنس" },
    selectorOptions: [
      { id: "ecommerce", en: "E-Commerce Store", ar: "متجر إلكتروني" },
      { id: "realestate", en: "Real Estate", ar: "شركة عقارات" },
      { id: "saas", en: "B2B SaaS", ar: "شركة برمجيات SaaS" }
    ],
    scenarios: [
      {
        id: "qualify_media",
        branch: "A",
        en: "Qualify Lead + Send Media",
        ar: "تأهيل عميل + إرسال صور وعرض",
        query: {
          ecommerce: "عندكم صور الساعة الذكية الجديدة وسعرها كام مع الشحن للقاهرة؟",
          realestate: "مهتم بشقة 3 غرف في التجمع، ممكن البروشور وأقل مقدم متاح؟",
          saas: "We have a 25-seat sales team — can you share pricing tiers and an architecture deck?"
        },
        previewType: "crm-deal",
        deal: {
          leadName: { ecommerce: "Omar Khaled", realestate: "Youssef Samir", saas: "Nadia Mansour (VP Ops)" },
          stage: "QUALIFIED · HOT LEAD",
          score: "94 / 100",
          value: { ecommerce: "1,910 EGP", realestate: "4,850,000 EGP", saas: "$1,450 / mo" },
          syncBadge: "Synced to MongoDB CRM · Media Sent ✓"
        },
        reply: {
          en: "Lead qualified & synced in real time to your Node.js/MongoDB CRM, pricing & policy retrieved via API, and product media sent automatically.",
          ar: "تم تأهيل العميل وتسجيله لحظياً في نظام الـ CRM، وسحب الأسعار والسياسات من الـ API وإرسال صور/بروشور العرض تلقائياً."
        }
      },
      {
        id: "payment_proof",
        branch: "B",
        en: "Payment Screenshot + Staff Webhook",
        ar: "إيصال تحويل + Webhook تأكيد",
        query: {
          ecommerce: "[Photo Uploaded] InstaPay transfer screenshot for Order #ORD-904 (1,910 EGP).",
          realestate: "[Photo Uploaded] Reservation deposit transfer receipt for Unit B-14.",
          saas: "[PDF / Photo Uploaded] Annual Enterprise wire transfer confirmation (#INV-441)."
        },
        previewType: "crm-deal",
        deal: {
          leadName: { ecommerce: "Omar Khaled", realestate: "Youssef Samir", saas: "Nadia Mansour (VP Ops)" },
          stage: "PAYMENT VERIFIED · WON",
          score: "100 / 100",
          value: { ecommerce: "1,910 EGP (Paid)", realestate: "50,000 EGP Deposit", saas: "$17,400 Annual" },
          syncBadge: "Proof Uploaded -> Staff Webhook Approved ✓"
        },
        reply: {
          en: "Transfer screenshot uploaded straight to CRM, finance team alerted on Telegram, staff clicked Approve Webhook -> customer automatically received confirmation.",
          ar: "تم رفع صورة التحويل مباشرة على الـ CRM، وإشعار فريق الحسابات، وبمجرد ضغط الموظف على تأكيد الـ Webhook وصلت رسالة الاعتماد للعميل تلقائياً."
        }
      },
      {
        id: "hourly_recovery",
        branch: "B",
        en: "Hourly Abandoned Order Recovery",
        ar: "استعادة الطلبات غير المكتملة كل ساعة",
        query: {
          ecommerce: "[Hourly Cron] 3 leads stopped before entering Cairo shipping address > 60m ago.",
          realestate: "[Hourly Cron] 2 qualified buyers viewed payment plans but did not lock viewing slot.",
          saas: "[Hourly Cron] 4 warm trials asked for API docs without booking onboarding demo."
        },
        previewType: "crm-deal",
        deal: {
          leadName: { ecommerce: "3 Incomplete Orders", realestate: "2 Warm Property Leads", saas: "4 Enterprise Trials" },
          stage: "RECOVERY NUDGE SENT",
          score: "82 / 100",
          value: { ecommerce: "5,400 EGP Recoverable", realestate: "2 Viewing Pipelines", saas: "$4,200 MRR Pipeline" },
          syncBadge: "Hourly Recovery Loop Logged in CRM ✓"
        },
        reply: {
          en: "Hourly recovery job queried Node.js CRM for stalled leads, sent tailored reminders, and logged every follow-up attempt.",
          ar: "مهمة المتابعة الساعية فحصت الطلبات غير المكتملة في الـ CRM وأرسلت تذكيراً مخصصاً لكل عميل مع توثيق المحاولة في سجل المبيعات."
        }
      }
    ],
    tools: [
      { id: "mongo_crm", label: "Node.js / MongoDB CRM", defaultOn: true, msDelta: 170, costDelta: 0.0008, hoursSaved: 55 },
      { id: "staff_webhook", label: "Staff Approval Webhook", defaultOn: true, msDelta: 140, costDelta: 0.0004, hoursSaved: 34 },
      { id: "hourly_cron", label: "Hourly Recovery Loop", defaultOn: true, msDelta: 100, costDelta: 0.0006, hoursSaved: 30 }
    ],
    baseMetrics: { hoursSaved: 62, costPerRun: 0.0029, accuracy: 99.1 },
    branchLabels: {
      A: { en: "Branch A: Qualification & Media", ar: "المسار A: التأهيل وإرسال الميديا" },
      B: { en: "Branch B: Payment Proof / Recovery", ar: "المسار B: توثيق الدفع والمتابعة" }
    },
    buildGraph: function (sel, sc, activeTools) {
      var hasCrm = activeTools.mongo_crm;
      var hasHook = activeTools.staff_webhook;
      var hasCron = activeTools.hourly_cron;
      var isA = sc.branch === "A";

      return {
        shared: [
          {
            id: "n1",
            title: sc.id === "hourly_recovery" ? "Hourly Recovery Cron" : "Telegram Sales Trigger",
            sub: "Check conversation status & industry rules (" + sel.toUpperCase() + ")",
            kind: "TRIGGER",
            ms: 100,
            status: "ok",
            input: { industry: sel, event: sc.query[sel] },
            output: { ai_should_respond: true, industry_profile: sel }
          },
          {
            id: "n2",
            title: "Message & Media Type Router",
            sub: "Route text inquiry vs photo proof / recovery",
            kind: "ROUTER",
            ms: 130,
            status: "ok",
            input: { scenario: sc.id, has_media: sc.id === "payment_proof" },
            output: { active_branch: isA ? "SALES_QUALIFY_BRANCH" : "PAYMENT_RECOVERY_BRANCH" }
          }
        ],
        branchA: [
          {
            id: "a1",
            title: "AI Sales Qualifier + API Tools",
            sub: "Score lead, fetch product pricing & policies",
            kind: "AGENT",
            ms: 320,
            status: "ok",
            input: { industry: sel, query: sc.query[sel] },
            output: { lead_score: 94, media_needed: true, stage: "qualified_lead" }
          },
          {
            id: "a2",
            title: hasCrm ? "Upsert MongoDB CRM + Send Media" : "Send Media Only (CRM Off)",
            sub: hasCrm ? "POST /api/leads + dispatch product media" : "CRM toggle OFF -> stateless reply",
            kind: "ACTION",
            ms: hasCrm ? 210 : 120,
            status: hasCrm ? "ok" : "warn",
            input: { crm_sync: hasCrm, deal_value: sc.deal.value[sel] },
            output: { crm_record_id: hasCrm ? "CRM-LEAD-812" : null, media_sent: true }
          }
        ],
        branchB: [
          {
            id: "b1",
            title: sc.id === "payment_proof" ? "Upload Payment Proof to CRM" : (hasCron ? "Fetch Incomplete CRM Orders" : "Cron Disabled Warning"),
            sub: sc.id === "payment_proof" ? "Attach receipt image & alert finance staff" : "Query MongoDB for orders stalled > 60m",
            kind: "API",
            ms: 245,
            status: (sc.id === "hourly_recovery" && !hasCron) ? "warn" : "ok",
            input: { crm_connected: hasCrm, cron_enabled: hasCron },
            output: { items_processed: sc.id === "payment_proof" ? 1 : 3, proof_stored: sc.id === "payment_proof" }
          },
          {
            id: "b2",
            title: hasHook ? "Staff Webhook -> Notify Customer" : "Queue Manual Review",
            sub: hasHook ? "Auto-confirm order upon staff approval click" : "Webhook toggle OFF -> manual reply needed",
            kind: "ACTION",
            ms: hasHook ? 185 : 95,
            status: hasHook ? "ok" : "warn",
            input: { staff_webhook: hasHook, industry: sel },
            output: { customer_notified: hasHook, stage: sc.deal.stage }
          }
        ]
      };
    }
  },

  {
    id: "clinic_rag",
    theme: {
      accent: "#14b8a6",
      accent2: "#38bdf8",
      bg: "#07131a",
      surface: "#0d222e",
      surface2: "#132f3f",
      border: "#1f536b",
      glow: "rgba(20, 184, 166, 0.34)",
      grid: "rgba(56, 189, 248, 0.11)"
    },
    badge: { en: "CLINIC · NODE.JS API · RAG", ar: "عيادات · حجوزات ذكية · RAG" },
    name: { en: "AI Clinic & RAG Scheduler", ar: "نظام حجوزات العيادة الذكي" },
    shortDesc: {
      en: "Conflict-free appointment API (Node.js/MongoDB) with date validation & RAG FAQ lookup.",
      ar: "حجز مواعيد مؤمّن ضد التعارض مع تحقق سيرفر-سايد وقاعدة معرفة Supabase RAG."
    },
    selectorLabel: { en: "Clinic Service", ar: "نوع الخدمة الطبية" },
    selectorOptions: [
      { id: "cleaning", en: "Dental Cleaning", ar: "تنظيف أسنان" },
      { id: "ortho", en: "Orthodontics Consult", ar: "استشارة تقويم" },
      { id: "urgent", en: "Urgent Pain Visit", ar: "كشف طوارئ" }
    ],
    scenarios: [
      {
        id: "slot_open",
        branch: "A",
        en: "Check Availability & Book Slot",
        ar: "فحص التوفر وتأكيد الحجز",
        query: {
          cleaning: "عايز أحجز جلسة تنظيف أسنان بكرة الساعة 5 مساءً، اسمي كريم ورقمي 01012345678.",
          ortho: "محتاج استشارة تقويم مع د. سارة بكرة الساعة 5 مساءً، رقمي 01099887766.",
          urgent: "عندي ألم شديد ومحتاج أقرب كشف طوارئ بكرة الساعة 5 مساءً، رقمي 01122334455."
        },
        previewType: "clinic-pass",
        pass: {
          status: "CONFIRMED · MONGODB RECORD",
          appointmentId: "APT-2026-418",
          doctor: { cleaning: "Dr. Ahmed Hassan", ortho: "Dr. Sara Nabil", urgent: "Dr. Tarek (On-Call)" },
          slot: "Tomorrow · 17:00 – 17:30",
          guard: "Server Date & Phone Validated ✓"
        },
        reply: {
          en: "Appointment confirmed! Saved in MongoDB as APT-2026-418 for tomorrow at 5:00 PM with automatic conflict validation.",
          ar: "تم تأكيد حجزك بنجاح! رقم الموعد APT-2026-418 غداً الساعة 5:00 مساءً ومسجل مباشرة في قاعدة بيانات العيادة."
        }
      },
      {
        id: "slot_conflict",
        branch: "B",
        en: "Double-Booking Conflict Guard",
        ar: "حماية ضد تعارض المواعيد",
        query: {
          cleaning: "احجزلي تنظيف أسنان بكرة الساعة 6:00 مساءً.",
          ortho: "هل ينفع استشارة تقويم بكرة الساعة 6:00 مساءً؟",
          urgent: "عاوز كشف الساعة 6:00 مساءً بالظبط بكرة."
        },
        previewType: "clinic-pass",
        pass: {
          status: "CONFLICT BLOCKED · ALT SLOTS OFFERED",
          appointmentId: "GUARD-PREVENTED",
          doctor: { cleaning: "Dr. Ahmed Hassan", ortho: "Dr. Sara Nabil", urgent: "Dr. Tarek (On-Call)" },
          slot: "18:00 Busy -> Open: 18:30 | 19:00",
          guard: "Zero Double-Booking · Live DB Check ✓"
        },
        reply: {
          en: "6:00 PM is already booked in MongoDB. Double-booking prevented — nearest open slots are 6:30 PM or 7:00 PM. Which would you prefer?",
          ar: "موعد الساعة 6:00 مساءً محجوز بالفعل في سجل العيادة. أقرب المواعيد المتاحة هي 6:30 مساءً أو 7:00 مساءً — تحب نثبت أي موعد منهم؟"
        }
      },
      {
        id: "rag_faq",
        branch: "B",
        en: "Service FAQ via Supabase RAG",
        ar: "سؤال طبي من قاعدة معرفة RAG",
        query: {
          cleaning: "جلسة التنظيف بتاخد وقت قد إيه وهل فيها ألم؟",
          ortho: "إيه أنواع التقويم المتاحة عندكم وهل في تقسيط؟",
          urgent: "هل العيادة بتستقبل حالات الطوارئ بالليل وإيه رسوم الكشف؟"
        },
        previewType: "clinic-pass",
        pass: {
          status: "GROUNDED FAQ · SUPABASE VECTOR",
          appointmentId: "RAG-VERIFIED",
          doctor: { cleaning: "Clinic Knowledge Base", ortho: "Clinic Knowledge Base", urgent: "Clinic Knowledge Base" },
          slot: "3 Verified Policy Chunks Matched",
          guard: "Zero Medical Hallucination ✓"
        },
        reply: {
          en: "Retrieved verified clinic protocol & pricing directly from Supabase Vector Store without guessing, and invited the patient to pick an open slot.",
          ar: "تم استرجاع إجابة دقيقة من قاعدة معرفة العيادة (Supabase Vector) بدون أي تخمين، مع عرض إمكانية حجز أقرب موعد متاح فوراً."
        }
      }
    ],
    tools: [
      { id: "date_guard", label: "Server Date Validator", defaultOn: true, msDelta: 85, costDelta: 0.0002, hoursSaved: 28 },
      { id: "mongo_lock", label: "MongoDB Slot Check", defaultOn: true, msDelta: 150, costDelta: 0.0004, hoursSaved: 46 },
      { id: "supa_rag", label: "Supabase Vector FAQ", defaultOn: true, msDelta: 210, costDelta: 0.0009, hoursSaved: 32 }
    ],
    baseMetrics: { hoursSaved: 58, costPerRun: 0.0024, accuracy: 99.6 },
    branchLabels: {
      A: { en: "Branch A: Atomic Booking Commit", ar: "المسار A: تأكيد الحجز في MongoDB" },
      B: { en: "Branch B: Conflict Guard / RAG FAQ", ar: "المسار B: منع التعارض أو بحث RAG" }
    },
    buildGraph: function (sel, sc, activeTools) {
      var hasDate = activeTools.date_guard;
      var hasMongo = activeTools.mongo_lock;
      var hasRag = activeTools.supa_rag;
      var isA = sc.branch === "A";

      return {
        shared: [
          {
            id: "n1",
            title: "Patient Chat Trigger",
            sub: "Receive Telegram booking / FAQ message (" + sel + ")",
            kind: "TRIGGER",
            ms: 95,
            status: "ok",
            input: { service: sel, message: sc.query[sel] },
            output: { session_ready: true, service_type: sel }
          },
          {
            id: "n2",
            title: hasDate ? "Date Calculator & Slot Router" : "Basic LLM Router",
            sub: hasDate ? "Normalize Arabic/EN relative dates & check DB" : "Date validator OFF -> LLM date parse",
            kind: "ROUTER",
            ms: hasDate ? 135 : 210,
            status: hasDate ? "ok" : "warn",
            input: { server_date_guard: hasDate, query: sc.query[sel] },
            output: { iso_date: "2026-12-30", branch: isA ? "BOOK_SLOT_BRANCH" : "GUARD_OR_RAG_BRANCH" }
          }
        ],
        branchA: [
          {
            id: "a1",
            title: hasMongo ? "GET /appointments/availability" : "Skip Live DB Check",
            sub: hasMongo ? "Verify doctor slot open in Express/MongoDB" : "MongoDB check OFF -> unverified slot",
            kind: "API",
            ms: hasMongo ? 175 : 60,
            status: hasMongo ? "ok" : "warn",
            input: { doctor: sc.pass.doctor[sel], slot: "17:00", live_db: hasMongo },
            output: { slot_available: true, double_booking_risk: !hasMongo }
          },
          {
            id: "a2",
            title: "POST /appointments + Confirm",
            sub: "Commit validated patient record & send pass",
            kind: "ACTION",
            ms: 205,
            status: "ok",
            input: { service: sel, slot: "17:00", phone_valid: true },
            output: { appointment_id: "APT-2026-418", mongodb_saved: true, telegram_sent: true }
          }
        ],
        branchB: [
          {
            id: "b1",
            title: sc.id === "rag_faq" ? (hasRag ? "Supabase Vector Search (RAG)" : "Generic FAQ Fallback") : "Conflict Guard (18:00 Busy)",
            sub: sc.id === "rag_faq" ? "Match clinic brochure embeddings" : "Block double-booking & query nearest slots",
            kind: sc.id === "rag_faq" ? "AGENT" : "GUARD",
            ms: sc.id === "rag_faq" ? (hasRag ? 245 : 120) : 165,
            status: sc.id === "slot_conflict" || !hasRag ? "warn" : "ok",
            input: { mode: sc.id, rag_enabled: hasRag, mongo_check: hasMongo },
            output: sc.id === "rag_faq"
              ? { rag_hits: hasRag ? 3 : 0, grounded: hasRag }
              : { double_booking_blocked: true, open_alternatives: ["18:30", "19:00"] }
          },
          {
            id: "b2",
            title: "Smart Patient Reply",
            sub: sc.id === "rag_faq" ? "Send cited clinic answer + booking CTA" : "Offer 18:30 / 19:00 open alternatives",
            kind: "ACTION",
            ms: 115,
            status: "ok",
            input: { scenario: sc.id },
            output: { telegram_delivered: true, next_step: "await_slot_selection" }
          }
        ]
      };
    }
  }
];
