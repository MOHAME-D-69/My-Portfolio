window.SANDBOX_APPS = [
  {
    id: "alsaeh",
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
        outcomeType: "alsaeh-booking",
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
          json: {
            booking_status: "ready_for_confirmation",
            route: "JED_AIRPORT -> MAKKAH",
            vehicle: "GMC Yukon XL",
            verified_price_sar: 350,
            erp_ledger_id: "ERP-SAE-9041"
          }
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
        outcomeType: "alsaeh-booking",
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
          json: {
            intent: "price_inquiry",
            route: "JEDDAH <-> TAIF",
            verified_price_sar: 420,
            lead_status: "quoted",
            followup_lock: "armed"
          }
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
        outcomeType: "alsaeh-booking",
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
          json: {
            human_escalation: true,
            ai_auto_reply_muted: true,
            priority: "URGENT",
            staff_notified: true
          }
        }
      }
    ]
  },

  {
    id: "edith",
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
        outcomeType: "edith-actions",
        outcome: {
          status: { en: "2 WORKSPACE APPS UPDATED", ar: "تم تحديث تطبيقين تلقائياً" },
          tone: "ok",
          actions: [
            { icon: "📅", title: "Google Calendar", detail: "Backend Review · Tomorrow 3:00 PM – 3:30 PM", done: true },
            { icon: "✉️", title: "Gmail Sent", detail: "To: Ahmed · Subject: Backend Review Agenda", done: true },
            { icon: "🔔", title: "Reminder Armed", detail: "Proactive alert set 15 min before call", done: true }
          ]
        },
        tech: {
          branch: "Branch A — Calendar & Email MCP",
          nodes: ["PWA Webhook (110ms)", "Gemini Orchestrator (330ms)", "Calendar MCP (260ms)", "Email MCP (230ms)"],
          json: {
            mcp_agents: ["calendar_agent", "email_agent"],
            calendar_event_id: "evt_8421",
            gmail_sent: true
          }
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
        outcomeType: "edith-actions",
        outcome: {
          status: { en: "RESEARCH DOSSIER SAVED", ar: "تم حفظ تقرير البحث" },
          tone: "ok",
          actions: [
            { icon: "🌐", title: "Live Web Research", detail: "4 official pricing & benchmark pages read", done: true },
            { icon: "🧠", title: "Saved in Memory Table", detail: "Indexed in edith_findings for future questions", done: true },
            { icon: "📄", title: "Executive Summary", detail: "Delivered straight to EDITH PWA", done: true }
          ]
        },
        tech: {
          branch: "Branch B — Deep Research MCP",
          nodes: ["Orchestrator (280ms)", "Deep Research MCP / Tavily (480ms)", "Save Finding Table (165ms)"],
          json: {
            mcp_agent: "deep_research_discovery",
            sources_read: 4,
            saved_to: "edith_findings"
          }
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
        outcomeType: "edith-actions",
        outcome: {
          status: { en: "PROACTIVE ASSISTANT ACTIVE", ar: "التنبيهات الاستباقية شغالة" },
          tone: "warn",
          actions: [
            { icon: "🚨", title: "Urgent Gmail Flagged", detail: "Client follow-up detected automatically (5m poll)", done: true },
            { icon: "⏰", title: "Upcoming Meeting", detail: "Starts in 15 minutes · Join link ready", done: true },
            { icon: "💻", title: "Windows Device Bridge", detail: "Desktop notification synced cleanly", done: true }
          ]
        },
        tech: {
          branch: "Branch A — Proactive Alerts + Device Bridge",
          nodes: ["5m/15m Triggers (120ms)", "Dedup State Check (110ms)", "Device Bridge Queue (170ms)"],
          json: {
            alert_type: "proactive_dual_alert",
            dedup_passed: true,
            windows_bridge_synced: true
          }
        }
      }
    ]
  },

  {
    id: "sales_crm",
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
        outcomeType: "crm-card",
        outcome: {
          stage: { en: "QUALIFIED · HOT LEAD", ar: "عميل مؤهل · مهتم جداً" },
          tone: "ok",
          leadName: "Omar Khaled",
          score: 94,
          dealValue: "1,910 EGP",
          details: [
            { k: { en: "Interest", ar: "المنتج" }, v: "Smart Watch · Cairo Delivery" },
            { k: { en: "Media Sent", ar: "الميديا" }, v: "Product Photos Delivered ✓" },
            { k: { en: "CRM Record", ar: "سجل الـ CRM" }, v: "MongoDB #CRM-812" }
          ]
        },
        tech: {
          branch: "Branch A — Sales Qualification & Media",
          nodes: ["Telegram Trigger (100ms)", "AI Sales Agent (320ms)", "Node.js CRM Upsert (210ms)", "Send Photo (150ms)"],
          json: {
            deal_stage: "qualified_lead",
            lead_score: 94,
            media_sent: "product_photo",
            crm_id: "CRM-812"
          }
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
        outcomeType: "crm-card",
        outcome: {
          stage: { en: "PAID · READY TO SHIP", ar: "تم الدفع · جاهز للشحن" },
          tone: "ok",
          leadName: "Omar Khaled · #ORD-904",
          score: 100,
          dealValue: "1,910 EGP (Verified)",
          details: [
            { k: { en: "Receipt", ar: "الإيصال" }, v: "InstaPay Proof Stored in CRM" },
            { k: { en: "Approval", ar: "المراجعة" }, v: "Staff Confirmed via 1-Click Webhook" },
            { k: { en: "Status", ar: "الحالة" }, v: "Shipping Notification Sent ✓" }
          ]
        },
        tech: {
          branch: "Branch B — Payment Proof & Staff Webhook",
          nodes: ["Photo Router (100ms)", "POST Proof to CRM (260ms)", "Staff Webhook Confirm (185ms)", "Notify Buyer (110ms)"],
          json: {
            order_id: "ORD-904",
            payment_verified: true,
            staff_webhook: "APPROVED",
            customer_notified: true
          }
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
        outcomeType: "crm-card",
        outcome: {
          stage: { en: "RECOVERY NUDGE SENT", ar: "تم إرسال تذكير استعادة" },
          tone: "warn",
          leadName: "3 Incomplete Orders",
          score: 82,
          dealValue: "5,400 EGP Recoverable",
          details: [
            { k: { en: "Trigger", ar: "التوقيت" }, v: "Automatic Hourly Check" },
            { k: { en: "Missing Field", ar: "البيان الناقص" }, v: "Shipping Address" },
            { k: { en: "Result", ar: "النتيجة" }, v: "Zero Lost Warm Buyers ✓" }
          ]
        },
        tech: {
          branch: "Branch B — Hourly Recovery Loop",
          nodes: ["Hourly Cron (90ms)", "GET Incomplete Orders (210ms)", "Send Telegram Follow-up (170ms)"],
          json: {
            incomplete_orders: 3,
            reminders_sent: 3,
            crm_logged: true
          }
        }
      }
    ]
  },

  {
    id: "clinic_rag",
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
        outcomeType: "clinic-slots",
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
          json: {
            appointment_id: "APT-418",
            slot: "17:00",
            slot_available: true,
            mongodb_saved: true
          }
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
        outcomeType: "clinic-slots",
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
          json: {
            requested_slot: "18:00",
            double_booking_blocked: true,
            open_alternatives: ["18:30", "19:00"]
          }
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
        outcomeType: "clinic-slots",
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
          json: {
            rag_matches: 3,
            grounded_in_clinic_kb: true,
            next_cta: "book_open_slot"
          }
        }
      }
    ]
  }
];
