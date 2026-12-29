window.SANDBOX_APPS = [
  {
    id: "alsaeh",
    featured: true,
    theme: {
      accent: "#25d366",
      accent2: "#fbbf24",
      bg: "#071412",
      surface: "#0d1f1c",
      surface2: "#122b26",
      border: "#1f473f",
      glow: "rgba(37, 211, 102, 0.25)"
    },
    tabName: { en: "Alsaeh WhatsApp", ar: "واتساب السايح" },
    tabTag: { en: "VIP Transport", ar: "حجز ونقل VIP" },
    appChrome: {
      style: "whatsapp",
      avatar: "🚗",
      title: { en: "Alsaeh Transport AI", ar: "السايح للنقل الذكي" },
      status: { en: "online · replies in < 2s", ar: "متصل الآن · رد فوري" },
      greeting: {
        en: "Welcome to Alsaeh! Tap a message below to experience how customers book a ride or get instant support.",
        ar: "أهلاً بك في السايح! اضغط على أي رسالة تحت عشان تعيش تجربة العميل في الحجز أو الاستفسار."
      }
    },
    outcomeTitle: { en: "WHAT YOUR TEAM RECEIVES LIVE", ar: "اللي بيوصل لفريقك لحظياً" },
    impactLine: {
      en: "24/7 Instant Booking · Real ERP Prices · Zero Duplicate Follow-ups",
      ar: "رد وحجز 24/7 · أسعار معتمدة من الـ ERP · بدون تكرار للمتابعات"
    },
    prompts: [
      {
        id: "book_makkah",
        chip: { en: "Book GMC: Jeddah -> Makkah", ar: "احجز GMC: مطار جدة ← مكة" },
        userMsg: {
          en: "Hi, I need a GMC from Jeddah Airport to Makkah tomorrow at 8 PM for 4 passengers & 5 bags.",
          ar: "السلام عليكم، محتاج سيارة GMC من مطار جدة لمكة بكرة الساعة 8 مساءً، 4 ركاب و5 شنط."
        },
        botReply: {
          en: "Your ride is ready! GMC Yukon (Jeddah Airport -> Makkah, tomorrow 8:00 PM, 4 pax, 5 bags). Official rate: 350 SAR. Reply 'Confirm' and we'll dispatch your driver.",
          ar: "تم تجهيز رحلتك بنجاح! سيارة GMC (مطار جدة ← مكة، غداً 8:00 م، 4 ركاب، 5 شنط) بالسعر المعتمد 350 ريال. أرسل (تأكيد) وهنعتمد الحجز فوراً."
        },
        steps: ["WhatsApp Received", "ERP Price Checked", "Capacity Verified", "Booking Ready ✓"],
        outcomeType: "kv-ticket",
        outcome: {
          status: { en: "CONFIRMED DRAFT · ERP SYNCED", ar: "حجز جاهز · مربوط بالـ ERP" },
          tone: "ok",
          headline: { en: "Jeddah Airport → Makkah", ar: "مطار جدة ← مكة المكرمة" },
          rows: [
            { k: { en: "Vehicle", ar: "السيارة" }, v: "GMC Yukon XL (4 Pax · 5 Bags)" },
            { k: { en: "Pickup", ar: "الموعد" }, v: "Tomorrow · 8:00 PM" },
            { k: { en: "Verified Rate", ar: "السعر المعتمد" }, v: "350 SAR (Live ERP)" }
          ],
          badge: { en: "Zero AI Price Hallucination ✓", ar: "سعر حقيقي من الجدول بدون تخمين ✓" }
        },
        tech: {
          branch: "Branch A — Grounded Booking",
          nodes: ["WhatsApp Trigger (105ms)", "State Engine (175ms)", "ERP Car Prices API (240ms)", "ERP Booking Ledger (210ms)"],
          json: { booking_status: "ready_for_confirmation", route: "JED_AIRPORT -> MAKKAH", verified_price_sar: 350, erp_ledger_id: "ERP-SAE-9041" }
        }
      },
      {
        id: "ask_price",
        chip: { en: "Ask Price: Jeddah <-> Taif", ar: "سؤال سعر: جدة ↔ الطائف" },
        userMsg: {
          en: "How much is a round-trip Sedan from Jeddah to Taif?",
          ar: "بكم توصيل سيدان من جدة للطائف ذهاب وعودة نفس اليوم؟"
        },
        botReply: {
          en: "Our verified rate for Jeddah <-> Taif (Round Trip, Executive Sedan) is 420 SAR directly from our live pricing table. Want me to hold a time slot for you?",
          ar: "السعر المعتمد لمسار (جدة ↔ الطائف ذهاب وعودة — سيدان) هو 420 ريال مباشرة من جدول الأسعار. تحب نثبت لك موعد التحرك؟"
        },
        steps: ["Intent: Price Quote", "Live ERP Lookup", "Lead Saved", "Quote Sent ✓"],
        outcomeType: "kv-ticket",
        outcome: {
          status: { en: "SCOPED QUOTE · FOLLOW-UP ARMED", ar: "عرض سعر معتمد · متابعة ذكية" },
          tone: "ok",
          headline: { en: "Jeddah ↔ Taif (Round Trip)", ar: "جدة ↔ الطائف (ذهاب وعودة)" },
          rows: [
            { k: { en: "Vehicle", ar: "السيارة" }, v: "Executive Sedan" },
            { k: { en: "Verified Rate", ar: "السعر المعتمد" }, v: "420 SAR" },
            { k: { en: "Auto Recovery", ar: "المتابعة الآلية" }, v: "Locked · Scheduled +45m" }
          ],
          badge: { en: "Optimistic Lock prevents duplicate reminders ✓", ar: "قفل أمان يمنع تكرار رسائل المتابعة ✓" }
        },
        tech: {
          branch: "Branch A — Scoped Price Quote",
          nodes: ["WhatsApp Trigger (95ms)", "Intent Router (140ms)", "ERP Rate Table (220ms)", "Lead Status Upsert (130ms)"],
          json: { intent: "price_inquiry", route: "JEDDAH <-> TAIF", verified_price_sar: 420, followup_lock: "armed" }
        }
      },
      {
        id: "driver_delay",
        chip: { en: "Urgent: Driver Delay!", ar: "شكوى: السائق اتأخر!" },
        userMsg: {
          en: "My driver is 20 minutes late at the airport! I need a human agent right now.",
          ar: "السائق اتأخر 20 دقيقة عن المطار وعايز أكلم موظف خدمة العملاء فوراً!"
        },
        botReply: {
          en: "We're very sorry for the delay. I've paused automated messages and escalated your trip directly to our dispatch supervisor — they are reaching out to you right now.",
          ar: "نعتذر جداً عن التأخير. تم إيقاف الرد الآلي وتحويل رحلتك فوراً لمشرف التشغيل وسيتواصل معك الآن."
        },
        steps: ["Urgent Tone Detected", "AI Auto-Reply Paused", "Supervisor Alerted", "Takeover Active ⚡"],
        outcomeType: "kv-ticket",
        outcome: {
          status: { en: "URGENT · HUMAN TAKEOVER", ar: "عاجل · تم التحويل لموظف" },
          tone: "warn",
          headline: { en: "Dispatch Supervisor Alerted", ar: "تنبيه فوري لفريق التشغيل" },
          rows: [
            { k: { en: "AI Status", ar: "حالة البوت" }, v: "Muted (Human in Control)" },
            { k: { en: "Target SLA", ar: "سرعة الاستجابة" }, v: "< 2 Minutes" },
            { k: { en: "Context Sent", ar: "البيانات المرسلة" }, v: "Phone + Trip Ref + Chat Log" }
          ],
          badge: { en: "Zero awkward bot replies during complaints ✓", ar: "البوت يتوقف فوراً أثناء الشكاوى ✓" }
        },
        tech: {
          branch: "Branch B — Human Escalation",
          nodes: ["Sentiment Guard (110ms)", "Optimistic Lock + Mute AI (155ms)", "CS Group Alert (190ms)", "Operational Log (120ms)"],
          json: { human_escalation: true, ai_auto_reply_muted: true, priority: "URGENT", staff_notified: true }
        }
      }
    ]
  },

  {
    id: "edith",
    featured: true,
    theme: {
      accent: "#a78bfa",
      accent2: "#22d3ee",
      bg: "#0b0918",
      surface: "#141129",
      surface2: "#1c183b",
      border: "#342b66",
      glow: "rgba(167, 139, 250, 0.28)"
    },
    tabName: { en: "EDITH V4.0 AI", ar: "مساعد EDITH V4.0" },
    tabTag: { en: "Personal Assistant", ar: "مساعد ذكي متكامل" },
    appChrome: {
      style: "edith",
      avatar: "⚡",
      title: { en: "EDITH V4.0 · Personal OS", ar: "EDITH V4.0 · مساعدك الشخصي" },
      status: { en: "5 MCP agents ready", ar: "5 وكلاء أذكياء جاهزين" },
      greeting: {
        en: "Hey! Tap a command below to see how one voice or text request controls Calendar, Gmail, Research, and your PC.",
        ar: "أهلاً! جرّب أي أمر تحت وشوف إزاي رسالة واحدة بتدير التقويم والإيميل والبحث وجهازك."
      }
    },
    outcomeTitle: { en: "ACTIONS COMPLETED IN BACKGROUND", ar: "المهام اللي اتنفذت تلقائياً" },
    impactLine: {
      en: "1 Command -> Calendar + Email + Deep Research + Proactive Alerts",
      ar: "أمر واحد ينفّذ الاجتماعات والإيميلات والبحث والتنبيهات الاستباقية"
    },
    prompts: [
      {
        id: "book_and_email",
        chip: { en: "Book Meeting + Email Agenda", ar: "احجز اجتماع + ابعت إيميل" },
        userMsg: {
          en: "Schedule a backend review with Ahmed tomorrow at 3 PM and email him the agenda.",
          ar: "رتّب اجتماع مراجعة Backend مع أحمد بكرة الساعة 3 م وابعتله جدول الأعمال على الإيميل."
        },
        botReply: {
          en: "All set! Added 'Backend Review with Ahmed' to Google Calendar (tomorrow 3:00 PM) and emailed him the agenda via Gmail.",
          ar: "تم! أضفت اجتماع 'مراجعة Backend مع أحمد' على Google Calendar غداً 3:00 م وبعتله جدول الأعمال على Gmail."
        },
        steps: ["Command Understood", "Calendar Booked", "Gmail Dispatched", "Synced ✓"],
        outcomeType: "action-feed",
        outcome: {
          status: { en: "2 WORKSPACE APPS UPDATED", ar: "تم تحديث تطبيقين تلقائياً" },
          tone: "ok",
          actions: [
            { icon: "📅", title: "Google Calendar", detail: "Backend Review · Tomorrow 3:00 PM – 3:30 PM" },
            { icon: "✉️", title: "Gmail Sent", detail: "To: Ahmed · Subject: Backend Review Agenda" },
            { icon: "🔔", title: "Reminder Armed", detail: "Proactive alert set 15 min before call" }
          ]
        },
        tech: {
          branch: "Branch A — Calendar & Email MCP",
          nodes: ["PWA Webhook (110ms)", "Gemini Orchestrator (330ms)", "Calendar MCP (260ms)", "Email MCP (230ms)"],
          json: { mcp_agents: ["calendar_agent", "email_agent"], calendar_event_id: "evt_8421", gmail_sent: true }
        }
      },
      {
        id: "deep_research",
        chip: { en: "Deep Research & Save Notes", ar: "بحث عميق + حفظ الملخص" },
        userMsg: {
          en: "Compare Supabase Vector vs Pinecone pricing and save the key takeaways for me.",
          ar: "قارن بين أسعار Supabase Vector وPinecone واحفظلي أهم النقاط في ملاحظاتي."
        },
        botReply: {
          en: "Researched 4 live docs: Supabase Vector wins for Postgres-native projects with lower fixed overhead, while Pinecone excels at massive standalone scale. Saved to your memory table!",
          ar: "راجعت 4 مصادر حية: Supabase Vector أنسب وأوفر لمشاريع Postgres، بينما Pinecone أقوى للسكيل الضخم المنفصل. وحفظتلك الملخص في ذاكرتك!"
        },
        steps: ["Web Search Live", "4 Sources Synthesized", "Saved to Memory", "Brief Ready ✓"],
        outcomeType: "action-feed",
        outcome: {
          status: { en: "RESEARCH DOSSIER SAVED", ar: "تم حفظ تقرير البحث" },
          tone: "ok",
          actions: [
            { icon: "🌐", title: "Live Web Research", detail: "4 official pricing & benchmark pages read" },
            { icon: "🧠", title: "Saved in Memory Table", detail: "Indexed in edith_findings for future questions" },
            { icon: "📄", title: "Executive Summary", detail: "Delivered straight to EDITH PWA" }
          ]
        },
        tech: {
          branch: "Branch B — Deep Research MCP",
          nodes: ["Orchestrator (280ms)", "Deep Research MCP / Tavily (480ms)", "Save Finding Table (165ms)"],
          json: { mcp_agent: "deep_research_discovery", sources_read: 4, saved_to: "edith_findings" }
        }
      },
      {
        id: "proactive_alert",
        chip: { en: "Proactive Alert + PC Sync", ar: "تنبيه استباقي + ربط اللابتوب" },
        userMsg: {
          en: "[Auto-Check] What urgent updates need my attention right now?",
          ar: "[فحص تلقائي] إيه الحاجات العاجلة اللي محتاجة انتباهي دلوقت؟"
        },
        botReply: {
          en: "Heads up: 1 urgent client email arrived 3 minutes ago, and your next meeting starts in 15 minutes. I synced both alerts to your Windows PC.",
          ar: "تنبيه سريع: وصلك إيميل عاجل من عميل من 3 دقايق، واجتماعك الجاي بعد 15 دقيقة. وبعت التنبيهين على جهازك الويندوز."
        },
        steps: ["Gmail 5m Scan", "Calendar 15m Scan", "Dedup Checked", "PC Notified ✓"],
        outcomeType: "action-feed",
        outcome: {
          status: { en: "PROACTIVE ASSISTANT ACTIVE", ar: "التنبيهات الاستباقية شغالة" },
          tone: "warn",
          actions: [
            { icon: "🚨", title: "Urgent Gmail Flagged", detail: "Client follow-up detected automatically (5m poll)" },
            { icon: "⏰", title: "Upcoming Meeting", detail: "Starts in 15 minutes · Join link ready" },
            { icon: "💻", title: "Windows Device Bridge", detail: "Desktop notification synced cleanly" }
          ]
        },
        tech: {
          branch: "Branch A — Proactive Alerts + Device Bridge",
          nodes: ["5m/15m Triggers (120ms)", "Dedup State Check (110ms)", "Device Bridge Queue (170ms)"],
          json: { alert_type: "proactive_dual_alert", dedup_passed: true, windows_bridge_synced: true }
        }
      }
    ]
  },

  {
    id: "ai-sales-crm",
    featured: true,
    theme: {
      accent: "#f43f5e",
      accent2: "#fb923c",
      bg: "#16090e",
      surface: "#231017",
      surface2: "#301620",
      border: "#592636",
      glow: "rgba(244, 63, 94, 0.28)"
    },
    tabName: { en: "AI Sales + CRM", ar: "مبيعات ذكية + CRM" },
    tabTag: { en: "E-Commerce & Leads", ar: "متاجر وتأهيل عملاء" },
    appChrome: {
      style: "telegram",
      avatar: "🛍️",
      title: { en: "Smart Store Sales Bot", ar: "مساعد مبيعات المتجر" },
      status: { en: "Telegram · connected to CRM", ar: "تليجرام · مربوط بالـ CRM" },
      greeting: {
        en: "Test how customers browse products, send payment screenshots, and automatically appear inside your live Sales CRM.",
        ar: "جرّب إزاي العميل يسأل عن منتج أو يبعت إيصال التحويل ويتسجل تلقائياً في الـ CRM بتاعك."
      }
    },
    outcomeTitle: { en: "LIVE CRM DEAL CARD (AUTO-UPDATED)", ar: "كارت العميل في الـ CRM (تحديث لحظي)" },
    impactLine: {
      en: "Instant Product Media · Verified Payment Screenshots · Auto Follow-ups",
      ar: "إرسال صور المنتجات تلقائياً · مراجعة التحويلات · متابعة الطلبات غير المكتملة"
    },
    prompts: [
      {
        id: "product_inquiry",
        chip: { en: "Ask Price + Product Photos", ar: "سؤال عن السعر والصور" },
        userMsg: {
          en: "Do you have photos of the Smart Watch and how much is delivery to Cairo?",
          ar: "عندكم صور للساعة الذكية الجديدة وسعرها كام مع الشحن للقاهرة؟"
        },
        botReply: {
          en: "Here are the Smart Watch photos! Price is 1,850 EGP + 60 EGP Cairo delivery (arrives in 24–48h). Want me to lock your order now?",
          ar: "دي صور الساعة الذكية! سعرها 1,850 ج + شحن 60 ج للقاهرة (توصيل خلال 24-48 ساعة). تحب أجهزلك الطلب دلوقت؟"
        },
        steps: ["Lead Qualified", "Catalog Checked", "Photos Sent", "CRM Updated ✓"],
        outcomeType: "score-card",
        outcome: {
          stage: { en: "QUALIFIED · HOT LEAD", ar: "عميل مؤهل · مهتم جداً" },
          tone: "ok",
          headline: "Omar Khaled",
          scoreLabel: { en: "Lead Qualification Score", ar: "درجة تأهيل العميل" },
          score: 94,
          rightMetric: "1,910 EGP",
          details: [
            { k: { en: "Interest", ar: "المنتج" }, v: "Smart Watch · Cairo Delivery" },
            { k: { en: "Media Sent", ar: "الميديا" }, v: "Product Photos Delivered ✓" },
            { k: { en: "CRM Record", ar: "سجل الـ CRM" }, v: "MongoDB #CRM-812" }
          ]
        },
        tech: {
          branch: "Branch A — Sales Qualification & Media",
          nodes: ["Telegram Trigger (100ms)", "AI Sales Agent (320ms)", "Node.js CRM Upsert (210ms)", "Send Photo (150ms)"],
          json: { deal_stage: "qualified_lead", lead_score: 94, media_sent: "product_photo", crm_id: "CRM-812" }
        }
      },
      {
        id: "payment_receipt",
        chip: { en: "Send Transfer Screenshot", ar: "إرسال صورة تحويل بنكي" },
        userMsg: {
          en: "[Photo Uploaded] InstaPay transfer receipt for Order #ORD-904 (1,910 EGP).",
          ar: "[صورة مرفقة] ده إيصال تحويل InstaPay لطلب #ORD-904 بمبلغ 1,910 جنيه."
        },
        botReply: {
          en: "Payment verified! Your receipt was checked by our team and Order #ORD-904 is now confirmed for shipping.",
          ar: "تم استلام ومراجعة إيصال التحويل بنجاح! طلبك رقم #ORD-904 الآن مؤكد وقيد الشحن."
        },
        steps: ["Photo Uploaded to CRM", "Finance Alerted", "Staff Approved", "Customer Confirmed ✓"],
        outcomeType: "score-card",
        outcome: {
          stage: { en: "PAID · READY TO SHIP", ar: "تم الدفع · جاهز للشحن" },
          tone: "ok",
          headline: "Omar Khaled · #ORD-904",
          scoreLabel: { en: "Order Completion", ar: "اكتمال الطلب" },
          score: 100,
          rightMetric: "1,910 EGP (Paid)",
          details: [
            { k: { en: "Receipt", ar: "الإيصال" }, v: "InstaPay Proof Stored in CRM" },
            { k: { en: "Approval", ar: "المراجعة" }, v: "Staff Confirmed via 1-Click Webhook" },
            { k: { en: "Status", ar: "الحالة" }, v: "Shipping Notification Sent ✓" }
          ]
        },
        tech: {
          branch: "Branch B — Payment Proof & Staff Webhook",
          nodes: ["Photo Router (100ms)", "POST Proof to CRM (260ms)", "Staff Webhook Confirm (185ms)", "Notify Buyer (110ms)"],
          json: { order_id: "ORD-904", payment_verified: true, staff_webhook: "APPROVED", customer_notified: true }
        }
      },
      {
        id: "abandoned_cart",
        chip: { en: "Recover Incomplete Order", ar: "استعادة طلب غير مكتمل" },
        userMsg: {
          en: "[1 Hour Later] Customer left before sending their delivery address.",
          ar: "[بعد ساعة] العميل خرج من الشات قبل ما يكتب عنوان التوصيل."
        },
        botReply: {
          en: "Hi Omar! Your Smart Watch is still reserved — just reply with your delivery address and we'll confirm shipping right away.",
          ar: "أهلاً يا عمر! ساعتك الذكية لسه محجوزة باسمك — ابعتلنا عنوان التوصيل بس وهنأكد الشحن فوراً."
        },
        steps: ["Hourly Scan", "Incomplete Order Found", "Reminder Sent", "CRM Logged ✓"],
        outcomeType: "score-card",
        outcome: {
          stage: { en: "RECOVERY NUDGE SENT", ar: "تم إرسال تذكير استعادة" },
          tone: "warn",
          headline: "3 Incomplete Orders",
          scoreLabel: { en: "Recovery Probability", ar: "فرصة استعادة البيعة" },
          score: 82,
          rightMetric: "5,400 EGP",
          details: [
            { k: { en: "Trigger", ar: "التوقيت" }, v: "Automatic Hourly Check" },
            { k: { en: "Missing Field", ar: "البيان الناقص" }, v: "Shipping Address" },
            { k: { en: "Result", ar: "النتيجة" }, v: "Zero Lost Warm Buyers ✓" }
          ]
        },
        tech: {
          branch: "Branch B — Hourly Recovery Loop",
          nodes: ["Hourly Cron (90ms)", "GET Incomplete Orders (210ms)", "Send Telegram Follow-up (170ms)"],
          json: { incomplete_orders: 3, reminders_sent: 3, crm_logged: true }
        }
      }
    ]
  },

  {
    id: "dental-clinic",
    featured: true,
    theme: {
      accent: "#14b8a6",
      accent2: "#38bdf8",
      bg: "#07141b",
      surface: "#0d222e",
      surface2: "#133040",
      border: "#1f536b",
      glow: "rgba(20, 184, 166, 0.28)"
    },
    tabName: { en: "AI Dental Clinic", ar: "عيادة الأسنان الذكية" },
    tabTag: { en: "Booking & Schedule", ar: "حجز ومواعيد العيادة" },
    appChrome: {
      style: "clinic",
      avatar: "🦷",
      title: { en: "SmileCare Dental Assistant", ar: "مساعد حجز عيادة الأسنان" },
      status: { en: "Live doctor schedule", ar: "مربوط بجدول الأطباء لحظياً" },
      greeting: {
        en: "See how patients book appointments, how double-bookings are blocked automatically, and how clinic questions are answered.",
        ar: "جرّب إزاي المريض بيحجز موعده، وإزاي النظام يمنع تعارض المواعيد ويقترح بدائل فاضية فوراً."
      }
    },
    outcomeTitle: { en: "LIVE DOCTOR SCHEDULE BOARD", ar: "جدول مواعيد الدكتور (مباشر)" },
    impactLine: {
      en: "Zero Double-Booking · Real MongoDB Records · Instant Rescheduling",
      ar: "منع تام لتعارض المواعيد · تسجيل مباشر في قاعدة البيانات · تعديل فوري"
    },
    prompts: [
      {
        id: "book_5pm",
        chip: { en: "Book Cleaning · Tomorrow 5 PM", ar: "حجز تنظيف · بكرة 5 مساءً" },
        userMsg: {
          en: "I'd like to book a dental cleaning tomorrow at 5:00 PM. Name: Karim, 01012345678.",
          ar: "عايز أحجز جلسة تنظيف أسنان بكرة الساعة 5 مساءً، اسمي كريم ورقمي 01012345678."
        },
        botReply: {
          en: "Confirmed, Karim! Your Dental Cleaning with Dr. Ahmed is booked for tomorrow at 5:00 PM (Booking #APT-418).",
          ar: "تم تأكيد حجزك يا كريم! جلسة تنظيف الأسنان مع د. أحمد غداً الساعة 5:00 مساءً (رقم الحجز #APT-418)."
        },
        steps: ["Date Validated", "5:00 PM Open ✓", "Saved in MongoDB", "Booked ✓"],
        outcomeType: "slots-board",
        outcome: {
          status: { en: "APPOINTMENT CONFIRMED · #APT-418", ar: "تم تأكيد الحجز · #APT-418" },
          tone: "ok",
          doctor: "Dr. Ahmed Hassan · Tomorrow",
          slots: [
            { time: "4:30 PM", state: "booked", label: "Booked" },
            { time: "5:00 PM", state: "selected", label: "Karim ✓" },
            { time: "6:00 PM", state: "booked", label: "Booked" },
            { time: "6:30 PM", state: "open", label: "Open" }
          ],
          note: { en: "Validated server-side and committed to Clinic MongoDB.", ar: "تم التحقق من الموعد والرقم وتسجيله مباشرة في نظام العيادة." }
        },
        tech: {
          branch: "Branch A — Atomic Booking Commit",
          nodes: ["Date Calculator (110ms)", "GET /availability (175ms)", "POST /appointments (205ms)"],
          json: { appointment_id: "APT-418", slot: "17:00", slot_available: true, mongodb_saved: true }
        }
      },
      {
        id: "conflict_6pm",
        chip: { en: "Try Busy Slot · 6:00 PM", ar: "تجربة موعد محجوز · 6 مساءً" },
        userMsg: {
          en: "Can I book a checkup tomorrow at 6:00 PM?",
          ar: "ممكن أحجز كشف بكرة الساعة 6:00 مساءً؟"
        },
        botReply: {
          en: "6:00 PM is already taken with Dr. Ahmed. The nearest open times tomorrow are 6:30 PM or 7:00 PM — which one works best for you?",
          ar: "موعد الساعة 6:00 مساءً محجوز بالفعل مع د. أحمد. أقرب المواعيد الفاضية هي 6:30 مساءً أو 7:00 مساءً — تحب نثبت أي موعد منهم؟"
        },
        steps: ["Checked 6:00 PM", "Conflict Blocked 🛡️", "Found Open Slots", "Alternatives Sent ✓"],
        outcomeType: "slots-board",
        outcome: {
          status: { en: "DOUBLE-BOOKING PREVENTED", ar: "تم منع تعارض المواعيد تلقائياً" },
          tone: "warn",
          doctor: "Dr. Ahmed Hassan · Tomorrow",
          slots: [
            { time: "5:00 PM", state: "booked", label: "Booked" },
            { time: "6:00 PM", state: "conflict", label: "Busy ✕" },
            { time: "6:30 PM", state: "suggested", label: "Suggested ✓" },
            { time: "7:00 PM", state: "suggested", label: "Suggested ✓" }
          ],
          note: { en: "Protected by real-time availability check before any write.", ar: "النظام يتحقق من الجدول الفعلي ويقترح بدائل متاحة فوراً." }
        },
        tech: {
          branch: "Branch B — Conflict Guard",
          nodes: ["Date Calculator (100ms)", "GET /availability -> Busy (165ms)", "Suggest Nearest Open Slots (115ms)"],
          json: { requested_slot: "18:00", double_booking_blocked: true, open_alternatives: ["18:30", "19:00"] }
        }
      },
      {
        id: "clinic_faq",
        chip: { en: "Ask Clinic FAQ (Duration/Pain)", ar: "سؤال طبي عن الجلسة" },
        userMsg: {
          en: "How long does dental cleaning take and is it painful?",
          ar: "جلسة تنظيف الأسنان بتاخد وقت قد إيه وهل فيها ألم؟"
        },
        botReply: {
          en: "A standard cleaning takes 30–40 minutes and is painless (ultrasonic scaling). Would you like to book an open slot tomorrow?",
          ar: "جلسة التنظيف تستغرق 30 إلى 40 دقيقة وبدون ألم (جهاز Ultrasonic). تحب أحجزلك موعد فاضي بكرة؟"
        },
        steps: ["FAQ Recognized", "Clinic KB Matched", "Accurate Answer", "Booking Invited ✓"],
        outcomeType: "slots-board",
        outcome: {
          status: { en: "VERIFIED CLINIC KNOWLEDGE (RAG)", ar: "إجابة موثّقة من دليل العيادة" },
          tone: "ok",
          doctor: "Clinic Knowledge Base · Zero Guessing",
          slots: [
            { time: "30–40 min", state: "selected", label: "Duration" },
            { time: "Painless", state: "selected", label: "Ultrasonic" },
            { time: "6:30 PM", state: "open", label: "Next Open" },
            { time: "7:00 PM", state: "open", label: "Open" }
          ],
          note: { en: "Grounded directly in approved clinic FAQ — never invents medical advice.", ar: "الإجابات مسحوبة من دليل العيادة المعتمد فقط بدون أي تخمين." }
        },
        tech: {
          branch: "Branch B — Clinic Knowledge RAG",
          nodes: ["Intent Router (110ms)", "Supabase Vector Store (245ms)", "Grounded Patient Reply (115ms)"],
          json: { rag_matches: 3, grounded_in_clinic_kb: true, next_cta: "book_open_slot" }
        }
      }
    ]
  },

  {
    id: "restaurant-crm",
    featured: false,
    theme: {
      accent: "#f97316",
      accent2: "#facc15",
      bg: "#160d07",
      surface: "#24160c",
      surface2: "#301d10",
      border: "#5c361d",
      glow: "rgba(249, 115, 22, 0.28)"
    },
    tabName: { en: "Restaurant CRM", ar: "مطعم ذكي + CRM" },
    tabTag: { en: "Orders & Menu RAG", ar: "طلبات وحجز طاولات" },
    appChrome: {
      style: "restaurant",
      avatar: "🍕",
      title: { en: "Bistro AI Ordering Bot", ar: "مساعد طلبات المطعم" },
      status: { en: "Menu RAG · Live Kitchen CRM", ar: "مربوط بالمنيو والمطبخ لحظياً" },
      greeting: {
        en: "Tap a customer message to see how the bot answers menu questions from RAG or sends live orders straight to the kitchen CRM.",
        ar: "جرّب رسائل العميل وشوف إزاي البوت يرد على أسئلة المنيو أو يبعت الأوردر مباشرة لنظام المطبخ."
      }
    },
    outcomeTitle: { en: "LIVE KITCHEN & CRM TICKET", ar: "تذكرة المطبخ والـ CRM المباشرة" },
    impactLine: {
      en: "Smart Intent Routing · Accurate Menu Prices · Live MongoDB Orders",
      ar: "توجيه ذكي لكل رسالة · أسعار دقيقة من المنيو · تسجيل فوري للأوردرات"
    },
    prompts: [
      {
        id: "menu_rag",
        chip: { en: "Ask About Vegetarian Pizza", ar: "سؤال عن المنيو النباتي" },
        userMsg: {
          en: "What vegetarian pizzas do you have and do you serve spicy sauce?",
          ar: "إيه أنواع البيتزا النباتية عندكم وهل في صوص حار؟"
        },
        botReply: {
          en: "We serve Margherita (165 EGP), Veggie Supreme (195 EGP), and Truffle Mushroom (220 EGP) — all available with jalapeño or chili hot sauce!",
          ar: "عندنا بيتزا مارجريتا (165 ج) وفيجي سوبريم (195 ج) وترافل مشروم (220 ج) — وكلها متاح معاها صوص هالبينو أو شيلي حار!"
        },
        steps: ["Intent: Menu FAQ", "Menu Vector Matched", "Exact Prices Cited", "Answered ✓"],
        outcomeType: "kv-ticket",
        outcome: {
          status: { en: "MENU RAG MATCHED · 3 ITEMS", ar: "إجابة موثّقة من المنيو" },
          tone: "ok",
          headline: { en: "Vegetarian Menu + Add-ons", ar: "أصناف البيتزا النباتية" },
          rows: [
            { k: { en: "Margherita", ar: "مارجريتا" }, v: "165 EGP" },
            { k: { en: "Veggie Supreme", ar: "فيجي سوبريم" }, v: "195 EGP" },
            { k: { en: "Truffle Mushroom", ar: "ترافل مشروم" }, v: "220 EGP · Jalapeño/Chili" }
          ],
          badge: { en: "Zero made-up menu items or outdated prices ✓", ar: "الأسعار والأصناف مسحوبة من المنيو الفعلي ✓" }
        },
        tech: {
          branch: "Branch A — Questions Prompt + Supabase RAG",
          nodes: ["Intent Classifier (200ms)", "Switch -> Questions (40ms)", "Supabase Vector Store (270ms)", "Telegram Reply (110ms)"],
          json: { intent: "Questions", vector_store: "supabase_menu_rag", rag_matches: 3 }
        }
      },
      {
        id: "place_order",
        chip: { en: "Order 2 Margherita + Cola", ar: "اطلب 2 مارجريتا + كولا" },
        userMsg: {
          en: "Order 2 Margherita pizzas and 1 Cola delivered to El-Gomhoria St.",
          ar: "اطلبلي 2 بيتزا مارجريتا و1 كولا توصيل لشارع الجمهورية."
        },
        botReply: {
          en: "Order #RST-772 confirmed! 2x Margherita + 1x Cola to El-Gomhoria St. Total: 365 EGP — estimated delivery 30–40 min.",
          ar: "تم تسجيل طلبك رقم #RST-772 (2 مارجريتا + 1 كولا) على عنوان شارع الجمهورية، الإجمالي 365 ج ووقت التوصيل 30-40 دقيقة."
        },
        steps: ["Intent: Live Order", "Cart Calculated", "Saved to MongoDB", "Kitchen Ticket Sent ✓"],
        outcomeType: "kv-ticket",
        outcome: {
          status: { en: "NEW KITCHEN ORDER · #RST-772", ar: "أوردر جديد للمطبخ · #RST-772" },
          tone: "ok",
          headline: { en: "2x Margherita + 1x Cola", ar: "2 بيتزا مارجريتا + 1 كولا" },
          rows: [
            { k: { en: "Address", ar: "العنوان" }, v: "El-Gomhoria St." },
            { k: { en: "Total", ar: "الإجمالي" }, v: "365 EGP" },
            { k: { en: "ETA", ar: "وقت التوصيل" }, v: "30–40 mins · CRM Logged" }
          ],
          badge: { en: "Order pushed straight to Node.js / MongoDB CRM ✓", ar: "الطلب مسجل تلقائياً في نظام المطعم ✓" }
        },
        tech: {
          branch: "Branch B — Orders Prompt + Node.js CRM API",
          nodes: ["Intent Classifier (195ms)", "Switch -> Orders (40ms)", "POST /api/orders (280ms)", "Receipt Sent (110ms)"],
          json: { intent: "Orders", order_id: "RST-772", total_egp: 365, mongodb_persisted: true }
        }
      }
    ]
  },

  {
    id: "shopify",
    featured: false,
    theme: {
      accent: "#22c55e",
      accent2: "#a3e635",
      bg: "#07150d",
      surface: "#0d2416",
      surface2: "#13321f",
      border: "#225937",
      glow: "rgba(34, 197, 94, 0.28)"
    },
    tabName: { en: "Shopify Voice AI", ar: "إدارة شوبيفاي بالصوت" },
    tabTag: { en: "WhatsApp Store Ops", ar: "أوامر صوتية للمتجر" },
    appChrome: {
      style: "whatsapp",
      avatar: "🛒",
      title: { en: "Shopify AI Store Manager", ar: "مدير متجر شوبيفاي الذكي" },
      status: { en: "WhatsApp Voice & Text Ops", ar: "تحكم صوتي ونصي من واتساب" },
      greeting: {
        en: "Manage your Shopify store hands-free from WhatsApp! Tap a voice or text command to see live store actions.",
        ar: "أدِر متجرك على Shopify بالصوت أو النص من واتساب! جرّب أي أمر تحت وشوف التنفيذ اللحظي."
      }
    },
    outcomeTitle: { en: "LIVE SHOPIFY ADMIN UPDATES", ar: "تحديثات متجر Shopify المباشرة" },
    impactLine: {
      en: "Voice Note STT -> Shopify Orders & SKUs + Google Sheets + Gmail",
      ar: "رسائل صوتية واتساب ← تحديث الطلبات والمنتجات وإيميلات العملاء تلقائياً"
    },
    prompts: [
      {
        id: "voice_order",
        chip: { en: "🎙️ Voice: Mark Order #1042 Shipped", ar: "🎙️ فويس: حدّث حالة الطلب #1042" },
        userMsg: {
          en: "🎙️ [Voice Note 0:07] 'Check order #1042 and add Aramex tracking note as shipped.'",
          ar: "🎙️ [رسالة صوتية 0:07] 'افتح الطلب رقم 1042 وعلّم عليه إنه اتشحن مع أرامكس.'"
        },
        botReply: {
          en: "🔊 [Voice + Text Reply] Done! Order #1042 updated in Shopify with the Aramex note and synced to your Orders Google Sheet.",
          ar: "🔊 [رد صوتي ونصي] تم! حدثت الطلب #1042 على Shopify بملاحظة شحن أرامكس وسجلته في شيت الطلبات."
        },
        steps: ["Voice Transcribed", "Order #1042 Found", "Shopify Updated", "Voice Reply Sent ✓"],
        outcomeType: "action-feed",
        outcome: {
          status: { en: "SHOPIFY ORDER UPDATED", ar: "تم تحديث الطلب على Shopify" },
          tone: "ok",
          actions: [
            { icon: "🎙️", title: "Voice Note Transcribed", detail: "WhatsApp audio converted automatically via STT" },
            { icon: "📦", title: "Shopify Order #1042", detail: "Fulfillment note set: Shipped via Aramex" },
            { icon: "📊", title: "Google Sheets Synced", detail: "Matched Order ID row updated cleanly" }
          ]
        },
        tech: {
          branch: "Audio Branch — STT -> Shopify -> TTS",
          nodes: ["WhatsApp Audio (150ms)", "Transcribe STT (340ms)", "Shopify Update Order (360ms)", "TTS Voice Reply (290ms)"],
          json: { input_type: "voice_stt", order_id: "#1042", shopify_updated: true, tts_sent: true }
        }
      },
      {
        id: "create_sku",
        chip: { en: "Add Product + Email Customer", ar: "إضافة منتج + إيميل للعميلة" },
        userMsg: {
          en: "Create product 'Spider Hoodie Limited' at $49 and email Sarah that it's back in stock.",
          ar: "ضيف منتج 'Spider Hoodie Limited' بسعر 49 دولار وابعت إيميل لسارة إنه بقى متوفر."
        },
        botReply: {
          en: "Published 'Spider Hoodie Limited' ($49) in your Shopify catalog and sent Sarah the restock alert via Gmail!",
          ar: "تم نشر منتج 'Spider Hoodie Limited' بسعر $49 على Shopify وإرسال إيميل التوفر لسارة عبر Gmail!"
        },
        steps: ["Command Parsed", "Product Published", "Gmail Sent to Sarah", "Store Synced ✓"],
        outcomeType: "action-feed",
        outcome: {
          status: { en: "NEW SKU LIVE + EMAIL SENT", ar: "المنتج أُضيف والإيميل أُرسل" },
          tone: "ok",
          actions: [
            { icon: "🏷️", title: "New Shopify Product", detail: "Spider Hoodie Limited · $49.00 · Active" },
            { icon: "✉️", title: "Gmail Customer Alert", detail: "Sent restock email directly to Sarah" },
            { icon: "✅", title: "Zero Dashboard Login", detail: "Completed in 1 WhatsApp message" }
          ]
        },
        tech: {
          branch: "Text Branch — Shopify CRUD + Gmail",
          nodes: ["WhatsApp Text (90ms)", "Shopify Create Product (320ms)", "Gmail Tool (240ms)", "WhatsApp Confirm (110ms)"],
          json: { product_created: "Spider Hoodie Limited", price_usd: 49, gmail_sent: true }
        }
      }
    ]
  },

  {
    id: "real-estate",
    featured: false,
    theme: {
      accent: "#eab308",
      accent2: "#38bdf8",
      bg: "#131107",
      surface: "#211d0c",
      surface2: "#2d2812",
      border: "#594e22",
      glow: "rgba(234, 179, 8, 0.25)"
    },
    tabName: { en: "Real Estate AI", ar: "مساعد العقارات الذكي" },
    tabTag: { en: "Viewing & Leads", ar: "معاينات وبحث عقاري" },
    appChrome: {
      style: "telegram",
      avatar: "🏢",
      title: { en: "Prime Properties AI Advisor", ar: "مستشار العقارات الذكي" },
      status: { en: "Brochure RAG · Calendar Booking", ar: "مربوط بملفات المشاريع والتقويم" },
      greeting: {
        en: "Experience how property buyers get instant unit specs & payment plans, then lock a site viewing right in Google Calendar.",
        ar: "جرّب إزاي المشتري يعرف المساحات وخطط السداد ويحجز موعد معاينة مباشرة على تقويم المبيعات."
      }
    },
    outcomeTitle: { en: "LIVE VIEWING PASS & LEAD SHEET", ar: "بطاقة المعاينة وتسجيل العميل" },
    impactLine: {
      en: "Instant Project Answers (RAG) · Google Calendar Viewings · Sheet CRM",
      ar: "رد فوري من بروشور المشاريع · حجز معاينة على التقويم · تسجيل كل Lead"
    },
    prompts: [
      {
        id: "book_viewing",
        chip: { en: "New Cairo Units + Book Friday 4 PM", ar: "شقق التجمع + حجز معاينة الجمعة" },
        userMsg: {
          en: "What apartment sizes are available in New Cairo and can I book a viewing Friday at 4 PM?",
          ar: "عايز أعرف مساحات الشقق في كمبوند New Cairo وأحجز معاينة الجمعة الساعة 4 م."
        },
        botReply: {
          en: "New Cairo units range from 135m² to 210m² (up to 8-year installments). Your viewing is booked for Friday at 4:00 PM on Google Calendar and your advisor has your details!",
          ar: "المساحات المتاحة تبدأ من 135م إلى 210م بأقساط حتى 8 سنوات. تم حجز معاينتك يوم الجمعة 4:00 عصراً على التقويم وتسجيل بياناتك مع مستشار المبيعات!"
        },
        steps: ["Brochure Matched", "Calendar Booked", "Lead Logged", "Confirmed ✓"],
        outcomeType: "kv-ticket",
        outcome: {
          status: { en: "SITE VIEWING CONFIRMED", ar: "تم تأكيد موعد المعاينة" },
          tone: "ok",
          headline: { en: "New Cairo Compound Viewing", ar: "معاينة كمبوند التجمع الخامس" },
          rows: [
            { k: { en: "Unit Sizes", ar: "المساحات" }, v: "135m² – 210m² (8-Yr Plan)" },
            { k: { en: "Calendar Event", ar: "موعد التقويم" }, v: "Friday · 4:00 PM (Booked)" },
            { k: { en: "CRM Sheet", ar: "شيت المبيعات" }, v: "Lead Row Appended ✓" }
          ],
          badge: { en: "Every inquiry ends in a booked viewing or captured lead ✓", ar: "كل محادثة تنتهي بمعاينة محجوزة أو عميل مسجّل ✓" }
        },
        tech: {
          branch: "RAG Retrieval + Calendar + Sheets",
          nodes: ["Telegram Trigger (90ms)", "Supabase Vector RAG (280ms)", "Google Calendar Event (230ms)", "Append Sheet Row (160ms)"],
          json: { rag_source: "supabase_properties", calendar_booked: "Friday 16:00", sheet_logged: true }
        }
      },
      {
        id: "payment_plans",
        chip: { en: "Compare Down Payment & Delivery", ar: "مقارنة المقدم وموعد الاستلام" },
        userMsg: {
          en: "What is the minimum down payment and delivery timeline for 3-bedroom units?",
          ar: "إيه أقل مقدم متاح ومدة الاستلام لوحدات 3 غرف؟"
        },
        botReply: {
          en: "For 3-bedroom units, the minimum down payment is 10% with up to 8-year installments and delivery in 2.5 years. Shall I schedule a quick tour?",
          ar: "لوحدات الـ 3 غرف، أقل مقدم 10% وتقسيط حتى 8 سنوات والاستلام خلال سنتين ونصف. تحب أحجزلك معاينة؟"
        },
        steps: ["Memory Context Loaded", "3BR Plan Retrieved", "Verified Terms", "Replied ✓"],
        outcomeType: "kv-ticket",
        outcome: {
          status: { en: "QUALIFIED BUYER · BROCHURE CITED", ar: "مشتري مهتم · تفاصيل موثّقة" },
          tone: "ok",
          headline: { en: "3-Bedroom Payment Plan", ar: "خطة سداد وحدات 3 غرف" },
          rows: [
            { k: { en: "Down Payment", ar: "المقدم" }, v: "10% Minimum" },
            { k: { en: "Installments", ar: "التقسيط" }, v: "Up to 8 Years" },
            { k: { en: "Delivery", ar: "الاستلام" }, v: "2.5 Years" }
          ],
          badge: { en: "24/7 property advisor with zero off-hours lead drop ✓", ar: "مستشار عقاري 24/7 بدون ضياع أي عميل ✓" }
        },
        tech: {
          branch: "Memory + Vector Knowledge Search",
          nodes: ["Gemini + Memory (180ms)", "Supabase Vector Search (250ms)", "Telegram Reply (110ms)"],
          json: { memory_used: true, rag_chunks: 2, next_action: "invite_viewing" }
        }
      }
    ]
  },

  {
    id: "startup-validator",
    featured: false,
    theme: {
      accent: "#38bdf8",
      accent2: "#a78bfa",
      bg: "#07101c",
      surface: "#0d1b2e",
      surface2: "#132640",
      border: "#22456e",
      glow: "rgba(56, 189, 248, 0.28)"
    },
    tabName: { en: "Startup Validator", ar: "مقيّم أفكار المشاريع" },
    tabTag: { en: "5 Parallel AI Agents", ar: "5 خبراء ذكاء اصطناعي" },
    appChrome: {
      style: "edith",
      avatar: "🚀",
      title: { en: "AI Startup Validation Studio", ar: "استوديو تقييم أفكار المشاريع" },
      status: { en: "5 specialist agents standing by", ar: "5 خبراء تحليل جاهزين بالتوازي" },
      greeting: {
        en: "Pick a startup pitch below to see 5 specialist AI analysts evaluate it in parallel and email a full executive validation report.",
        ar: "اختار فكرة مشروع تحت وشوف إزاي 5 خبراء AI بيحللوها بالتوازي ويبعتولك تقرير كامل على الإيميل."
      }
    },
    outcomeTitle: { en: "EXECUTIVE VALIDATION SCORECARD", ar: "تقرير التقييم التنفيذي (جاهز للإيميل)" },
    impactLine: {
      en: "5 Parallel Gemini Analysts · Live Market Search · Automated Email Report",
      ar: "5 خبراء بالتوازي (سوق + مالي + تسويق) · بحث حي · تقرير إيميل تلقائي"
    },
    prompts: [
      {
        id: "pharmacy_b2b",
        chip: { en: "Pitch: B2B WhatsApp AI for Pharmacies", ar: "فكرة: أتمتة مخزون الصيدليات بواتساب" },
        userMsg: {
          en: "Startup Pitch: B2B WhatsApp AI inventory & auto-reorder assistant for local pharmacies in Egypt.",
          ar: "فكرة المشروع: مساعد واتساب بالذكاء الاصطناعي لمتابعة المخزون وإعادة الطلب التلقائي للصيدليات."
        },
        botReply: {
          en: "Strong viability (84/100)! All 5 specialist agents finished reviewing TAM, B2B retention, competitor gaps, and pricing tiers — full report emailed to your inbox.",
          ar: "تقييم قوي (84/100)! الـ 5 خبراء خلصوا تحليل حجم السوق، المنافسين، والتسعير — وتم إرسال التقرير التنفيذي الكامل على إيميلك."
        },
        steps: ["Pitch Received", "5 Agents Parallel", "Findings Merged", "Report Emailed ✓"],
        outcomeType: "score-card",
        outcome: {
          stage: { en: "HIGH VIABILITY · REPORT SENT", ar: "جدوى عالية · تم إرسال التقرير" },
          tone: "ok",
          headline: "B2B Pharmacy WhatsApp AI",
          scoreLabel: { en: "Overall Viability Score", ar: "مؤشر جدوى الفكرة" },
          score: 84,
          rightMetric: "5/5 Agents ✓",
          details: [
            { k: { en: "Market Demand", ar: "الطلب السوقي" }, v: "High B2B Pain · Clear ROI" },
            { k: { en: "Revenue Model", ar: "نموذج الربح" }, v: "Monthly SaaS Subscription" },
            { k: { en: "Delivery", ar: "التسليم" }, v: "Full PDF/HTML Report Sent via Gmail ✓" }
          ]
        },
        tech: {
          branch: "5-Way Parallel Gemini Fan-Out",
          nodes: ["Form Trigger (90ms)", "5 Parallel Gemini Agents + Tavily (620ms)", "Merge & Compile (410ms)", "Gmail Dispatch (210ms)"],
          json: { parallel_agents: 5, viability_score: 84, live_search: "tavily", report_emailed: true }
        }
      },
      {
        id: "free_grocery",
        chip: { en: "Pitch: Zero-Fee 15m Grocery App", ar: "فكرة: توصيل بقالة مجاني في 15 دقيقة" },
        userMsg: {
          en: "Startup Pitch: Hyper-local 15-minute grocery delivery app with zero delivery fees.",
          ar: "فكرة المشروع: تطبيق توصيل بقالة خلال 15 دقيقة بدون أي رسوم توصيل."
        },
        botReply: {
          en: "Caution flagged (52/100): Financial Analyst detected negative unit economics on free delivery. We emailed a sensitivity breakdown plus a subscription pivot strategy!",
          ar: "تنبيه مهم (52/100): المحلل المالي رصد خسارة في هامش الطلب الواحد مع التوصيل المجاني. بعتنالك التقرير مع خطة تعديل بنظام اشتراك!"
        },
        steps: ["5 Agents Parallel", "Margin Risk Flagged", "Pivot Proposed", "Report Emailed ✓"],
        outcomeType: "score-card",
        outcome: {
          stage: { en: "RISK FLAGGED · PIVOT ADVISED", ar: "تحذير مالي · اقتراح تعديل" },
          tone: "warn",
          headline: "Zero-Fee 15m Grocery Delivery",
          scoreLabel: { en: "Overall Viability Score", ar: "مؤشر جدوى الفكرة" },
          score: 52,
          rightMetric: "Margin Alert",
          details: [
            { k: { en: "Financial Flag", ar: "المخاطرة المالية" }, v: "Negative Unit Margin on Small Baskets" },
            { k: { en: "Suggested Pivot", ar: "الحل المقترح" }, v: "Min-Order Threshold + Pro Membership" },
            { k: { en: "Delivery", ar: "التسليم" }, v: "Full Risk Matrix Sent via Gmail ✓" }
          ]
        },
        tech: {
          branch: "Financial Risk Detection + Consultant Pivot",
          nodes: ["Market Research Tavily (430ms)", "Financial Calc Guard (310ms)", "Consultant Pivot (340ms)", "Gmail Report (190ms)"],
          json: { viability_score: 52, margin_risk: true, pivot: "min_basket_subscription", report_emailed: true }
        }
      }
    ]
  },

  {
    id: "cv-analyzer",
    featured: false,
    theme: {
      accent: "#06b6d4",
      accent2: "#fbbf24",
      bg: "#061318",
      surface: "#0c2028",
      surface2: "#112c37",
      border: "#1d4f63",
      glow: "rgba(6, 182, 212, 0.28)"
    },
    tabName: { en: "CV Skill Gap AI", ar: "محلل الـ CV وسوق العمل" },
    tabTag: { en: "Live Jobs Benchmark", ar: "مقارنة بوظائف حية" },
    appChrome: {
      style: "clinic",
      avatar: "📄",
      title: { en: "AI Recruitment & CV Screener", ar: "نظام تحليل السيرة الذاتية" },
      status: { en: "Live Adzuna Jobs API connected", ar: "مربوط بوظائف سوق العمل الحية" },
      greeting: {
        en: "Upload a sample CV below to see how the system extracts skills, compares against live job openings, and emails a full candidate scorecard.",
        ar: "جرّب رفع CV تحت وشوف إزاي النظام بيقارن المهارات بوظائف سوق العمل الحية ويبعت تقرير كامل."
      }
    },
    outcomeTitle: { en: "CANDIDATE MARKET FIT SCORECARD", ar: "تقرير توافق المرشح مع السوق" },
    impactLine: {
      en: "PDF CV Parsing · Real Adzuna Job Listings · Actionable Skill-Gap Report",
      ar: "قراءة PDF تلقائياً · مقارنة بإعلانات وظائف حقيقية · تقرير فجوة مهارات فوري"
    },
    prompts: [
      {
        id: "nodejs_cv",
        chip: { en: "📄 Upload Node.js Backend CV", ar: "📄 رفع CV مطوّر Node.js" },
        userMsg: {
          en: "[PDF Uploaded] Backend_NodeJS_CV.pdf · Target Role: Node.js Backend Engineer",
          ar: "[ملف PDF مرفوع] Backend_NodeJS_CV.pdf · الوظيفة المستهدفة: Node.js Backend"
        },
        botReply: {
          en: "87% market fit across 18 live Node.js listings! Strong Express/MongoDB core — top quick wins to boost offers: Redis caching & CI/CD. Full scorecard emailed!",
          ar: "نسبة التوافق 87% مع 18 وظيفة Node.js حية! أساس Express/MongoDB قوي جداً — وأهم إضافتين لرفع فرصك: Redis وCI/CD. التقرير وصلك على الإيميل!"
        },
        steps: ["PDF Extracted", "18 Live Jobs Scanned", "Skill Gaps Scored", "Report Emailed ✓"],
        outcomeType: "score-card",
        outcome: {
          stage: { en: "STRONG MATCH · REPORT EMAILED", ar: "توافق قوي · أُرسل للإيميل" },
          tone: "ok",
          headline: "Node.js Backend Engineer",
          scoreLabel: { en: "Live Market Fit (18 Adzuna Jobs)", ar: "توافق السوق (18 وظيفة حية)" },
          score: 87,
          rightMetric: "Top 15%",
          details: [
            { k: { en: "Strengths", ar: "نقاط القوة" }, v: "Node.js, Express, MongoDB, REST APIs" },
            { k: { en: "Top Gaps", ar: "المهارات المطلوبة" }, v: "Redis Caching · CI/CD Pipelines" },
            { k: { en: "Delivery", ar: "التقرير" }, v: "Structured Candidate PDF Sent ✓" }
          ]
        },
        tech: {
          branch: "PDF Parse -> Adzuna Live Jobs -> Gap Agent",
          nodes: ["Extract PDF (220ms)", "Adzuna Jobs API (380ms)", "Gap Analysis Agent (350ms)", "Gmail Report (250ms)"],
          json: { match_score: 87, adzuna_jobs_analyzed: 18, top_gaps: ["Redis", "CI/CD"], report_emailed: true }
        }
      },
      {
        id: "ai_auto_cv",
        chip: { en: "📄 Screen AI Automation Engineer", ar: "📄 تقييم مهندس AI Automation" },
        userMsg: {
          en: "[PDF Uploaded] AI_Automation_Engineer_CV.pdf · Screening for Shortlist",
          ar: "[ملف PDF مرفوع] AI_Automation_Engineer_CV.pdf · فرز للإنترفيو"
        },
        botReply: {
          en: "Shortlist Recommended (93% Match)! Verified production n8n, AI Agents, RAG, and Node.js backend depth against 14 live AI Automation roles.",
          ar: "توصية بالترشيح للإنترفيو (توافق 93%)! خبرة قوية في n8n وAI Agents وRAG وNode.js مقارنة بـ 14 وظيفة حية."
        },
        steps: ["CV Parsed", "14 Roles Benchmarked", "Shortlisted 93%", "HR Notified ✓"],
        outcomeType: "score-card",
        outcome: {
          stage: { en: "SHORTLIST FOR INTERVIEW", ar: "مرشّح للإنترفيو فوراً" },
          tone: "ok",
          headline: "AI Automation Engineer",
          scoreLabel: { en: "Role Fit Score (14 Live Jobs)", ar: "درجة ملاءمة الوظيفة (14 وظيفة)" },
          score: 93,
          rightMetric: "SHORTLIST ✓",
          details: [
            { k: { en: "Core Match", ar: "التطابق الأساسي" }, v: "n8n · AI Agents · RAG · Node.js" },
            { k: { en: "Production Proof", ar: "إثبات الإنتاج" }, v: "ERP, CRM & Multi-Agent Systems" },
            { k: { en: "HR Action", ar: "إجراء التوظيف" }, v: "Scorecard & Invite Draft Emailed ✓" }
          ]
        },
        tech: {
          branch: "Automated HR Screening Pipeline",
          nodes: ["PDF Extractor (240ms)", "Adzuna Market Fetch (340ms)", "Scoring + HR Gmail (360ms)"],
          json: { match_score: 93, recommendation: "SHORTLIST_FOR_INTERVIEW", jobs_compared: 14 }
        }
      }
    ]
  }
];
