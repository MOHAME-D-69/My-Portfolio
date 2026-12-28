window.MISSIONS_DATA = {
  alsaeh: {
    caseStudy: {
      problem:
        "High-volume Saudi ground-transportation & Umrah inquiries arrive across WhatsApp and Telegram in text, voice notes, and screenshots. Manual quoting caused slow replies, inconsistent prices, missed leads, and duplicate follow-ups.",
      architecture:
        "3-workflow n8n production architecture (205 nodes in WhatsApp AI): multimodal router (Text / Voice STT / Vision) -> deterministic JS Conversation State Engine -> live ERP rate grounding (zero hallucinated prices) -> 5 Data Tables (lead_status, chat_history, followup_control, erp_booking_ledger, operational_events) -> short-lived optimistic locking on scheduled recovery + instant human escalation.",
      impact:
        "24/7 Arabic & multilingual booking automation with server-grounded pricing, zero concurrent duplicate follow-ups, direct ERP booking ledger sync, and 21+ automated JavaScript scenario & quality-guard tests."
    },
    scenarios: [
      {
        id: "alsaeh-booking",
        label: "حجز مطار جدة ← مكة",
        channel: "WHATSAPP · TEXT + ERP SYNC",
        triggerText: "السلام عليكم، محتاج سيارة GMC من مطار جدة لمكة بكرة الساعة 8 مساءً، 4 ركاب و5 شنط.",
        nodes: [
          { name: "WhatsApp Event + Debounce", role: "Normalize JID, chat_id & verify receipt", status: "ok", ms: 110 },
          { name: "Build Context (State Engine)", role: "Restore draft fields from saeh_chat_history", status: "ok", ms: 190 },
          { name: "ERP Car Prices Grounding", role: "Match Jeddah Airport -> Makkah · GMC capacity", status: "ok", ms: 260 },
          { name: "AI Agent + Structured Schema", role: "Validate route, luggage, date & generate summary", status: "ok", ms: 480 },
          { name: "ERP Booking Ledger Sync", role: "Write validated record to saeh_erp_booking_ledger", status: "ok", ms: 210 }
        ],
        stateJson: {
          booking_status: "ready_for_confirmation",
          route: "JED_AIRPORT -> MAKKAH",
          vehicle: "GMC Yukon (up to 7 pax / 6 bags)",
          price_source: "erp_live_rates",
          verified_price_sar: 350,
          human_escalation: false,
          erp_booking_ready: true
        },
        outputText:
          "تم تجهيز تفاصيل رحلتك بنجاح: سيارة GMC من مطار جدة إلى مكة (غداً 8:00 م، 4 ركاب، 5 شنط) بسعر معتمد 350 ريال شامل التوصيل. أرسل (تأكيد) لاعتماد الحجز مباشرة في نظام السايح."
      },
      {
        id: "alsaeh-price-guard",
        label: "سؤال سعر + منع الهلوسة",
        channel: "WHATSAPP · PRICE GROUNDING",
        triggerText: "بكم توصيل من جدة للطائف ذهاب وعودة بسيارة سيدان؟",
        nodes: [
          { name: "Input Router", role: "Classify commercial pricing inquiry", status: "ok", ms: 90 },
          { name: "Get Car Prices (ERP API)", role: "Fetch live route table & package constraints", status: "ok", ms: 240 },
          { name: "Deterministic Pricing Guard", role: "Block unverified LLM price guesses; scope quote", status: "ok", ms: 160 },
          { name: "Prepare Customer Reply", role: "Format grounded quote + save chat history", status: "ok", ms: 140 }
        ],
        stateJson: {
          intent: "inquiry",
          route_matched: "JEDDAH <-> TAIF",
          unverified_price_blocked: true,
          send_price_photos: false,
          lead_status: "quoted"
        },
        outputText:
          "سعر توصيل السيدان للمسار (جدة ↔ الطائف) يعتمد من جدول الأسعار المباشر حسب مدة الانتظار. هل تحب نثبّت موعد الذهاب والعودة لحساب السعر الدقيق وإرسال ملخص العرض؟"
      },
      {
        id: "alsaeh-lock",
        label: "متابعة بـ Optimistic Lock",
        channel: "CRON · FOLLOW-UP RECOVERY",
        triggerText: "[Schedule Trigger] Check inactive quoted leads after 45m without booking confirmation",
        nodes: [
          { name: "Find Eligible Leads", role: "Exclude booked, lost, opted-out & stopped leads", status: "ok", ms: 130 },
          { name: "Acquire Optimistic Lock", role: "Write lock_token + TTL in saeh_followup_control", status: "ok", ms: 170 },
          { name: "Verify Lock Ownership", role: "Re-read row fresh to prevent parallel race send", status: "ok", ms: 140 },
          { name: "Final Eligibility Check", role: "Confirm customer did not reply during lock window", status: "ok", ms: 120 },
          { name: "Send Follow-up & Release Lock", role: "Deliver WhatsApp nudge, log history & clear lock", status: "ok", ms: 230 }
        ],
        stateJson: {
          lock_acquired: true,
          lock_owner_verified: true,
          concurrent_duplicate_prevented: true,
          followup_attempt: "1 / 2",
          lock_released: true
        },
        outputText:
          "تم إرسال رسالة متابعة لطيفة للعميل مع تحديث عدّاد المتابعات وحفظها في سجل المحادثة ثم تحرير القفل (Lock Released) لضمان عدم تكرار الرسالة."
      },
      {
        id: "alsaeh-escalation",
        label: "شكوى / تحويل لموظف",
        channel: "WHATSAPP / TELEGRAM · HUMAN TAKEOVER",
        triggerText: "السائق تأخر 20 دقيقة عن الموعد وعايز أكلم خدمة العملاء فوراً!",
        nodes: [
          { name: "Intent & Sentiment Guard", role: "Detect urgent complaint / live-trip issue", status: "warn", ms: 120 },
          { name: "Human Escalation Gate", role: "Set human_escalation=true & pause AI auto-booking", status: "warn", ms: 150 },
          { name: "Customer Service Alert", role: "Push lead phone, trip ref & transcript to staff group", status: "ok", ms: 210 },
          { name: "Log Operational Event", role: "Record takeover event in saeh_operational_events", status: "ok", ms: 130 }
        ],
        stateJson: {
          booking_status: "paused_for_human",
          human_escalation: true,
          ai_auto_reply_muted: true,
          staff_alert_sent: true,
          priority: "URGENT"
        },
        outputText:
          "نعتذر جداً عن التأخير. تم تحويل محادثتك فوراً إلى فريق المتابعة وخدمة العملاء مع كامل تفاصيل رحلتك، وسيتواصل معك الموظف المختص خلال دقائق."
      }
    ]
  },

  edith: {
    caseStudy: {
      problem:
        "Managing calendar meetings, Gmail threads, Notion tasks, live web research, and local PC actions across disconnected apps creates constant context switching.",
      architecture:
        "EDITH V4.0 pairs a Gemini Orchestrator with 5 dedicated n8n MCP Sub-Agents (Calendar, Tasks/Notion, Email/Gmail, Web Search, Deep Research & Discovery), multimodal PWA Webhook/Voice/Image/Heartbeat routing, persistent Data Tables memory, proactive 5m Gmail & 15m Calendar monitors, and a Device Bridge + PWA Sync API.",
      impact:
        "One conversational command hub that answers questions, triggers parallel MCP tool calls, queues Windows Device Bridge actions, and sends proactive background alerts automatically."
    },
    scenarios: [
      {
        id: "edith-mcp-ops",
        label: "جدولة اجتماع + إيميل (MCP)",
        channel: "PWA WEBHOOK · VOICE / TEXT",
        triggerText: "Schedule a backend review meeting with Ahmed tomorrow at 3 PM and email him the agenda.",
        nodes: [
          { name: "Input Router (PWA / Voice)", role: "Parse request + attach user profile context", status: "ok", ms: 110 },
          { name: "EDITH Orchestrator (Gemini)", role: "Plan multi-agent MCP delegation", status: "ok", ms: 340 },
          { name: "Calendar Agent (MCP)", role: "Create Google Calendar event + conflict check", status: "ok", ms: 290 },
          { name: "Email Agent (MCP)", role: "Send Gmail agenda invite with meeting details", status: "ok", ms: 260 },
          { name: "Output Router -> PWA Sync", role: "Return structured JSON + save notification", status: "ok", ms: 130 }
        ],
        stateJson: {
          orchestrator: "EDITH_V4",
          mcp_agents_called: ["calendar_agent", "email_agent"],
          calendar_event: "Backend Review · Tomorrow 15:00",
          gmail_sent: true,
          pwa_synced: true
        },
        outputText:
          "Done! Scheduled 'Backend Review with Ahmed' for tomorrow at 3:00 PM on Google Calendar and sent the agenda email via Gmail MCP."
      },
      {
        id: "edith-research",
        label: "بحث عميق + حفظ النتائج",
        channel: "MCP · DEEP RESEARCH AGENT",
        triggerText: "Research the latest n8n MCP server limits and save key findings to my monitors.",
        nodes: [
          { name: "EDITH Orchestrator", role: "Delegate to Deep Research & Discovery MCP", status: "ok", ms: 210 },
          { name: "Deep Research Agent (MCP)", role: "Run Deep Web Search + Read Web Page tools", status: "ok", ms: 540 },
          { name: "Memory Data Tables", role: "Persist structured insights via Save Finding", status: "ok", ms: 180 },
          { name: "PWA Response Formatter", role: "Stream concise brief + citations to PWA", status: "ok", ms: 120 }
        ],
        stateJson: {
          mcp_agent: "deep_research_discovery",
          sources_read: 4,
          finding_saved: true,
          data_table: "edith_findings"
        },
        outputText:
          "Compiled 4 verified sources into an executive summary and saved the finding in your persistent Data Table for future recall."
      },
      {
        id: "edith-proactive",
        label: "تنبيه استباقي + Device Bridge",
        channel: "HEARTBEAT · 5m GMAIL / 15m CALENDAR",
        triggerText: "[Proactive Trigger] Urgent client email detected + meeting starts in 15 minutes",
        nodes: [
          { name: "Proactive Alerts Trigger", role: "Poll Gmail (5m) & Calendar (15m) with dedup", status: "ok", ms: 150 },
          { name: "Notification Dedup Check", role: "Verify event not already notified in state table", status: "ok", ms: 110 },
          { name: "Device Bridge Queue", role: "Queue notification & sync PWA State Webhook", status: "ok", ms: 190 },
          { name: "Background Push Delivered", role: "Update PWA notifications feed", status: "ok", ms: 120 }
        ],
        stateJson: {
          alert_type: "proactive_dual_alert",
          dedup_passed: true,
          device_bridge_queued: true,
          next_meeting_in_min: 15
        },
        outputText:
          "Proactive Alert: Client reply marked urgent in Gmail, and your next meeting starts in 15 min — synced to EDITH PWA & Windows Bridge."
      }
    ]
  },

  "dental-clinic": {
    caseStudy: {
      problem:
        "Dental receptionists waste hours answering repetitive availability questions over chat, while storing appointments inside flat spreadsheets causes double-booked slots and invalid dates.",
      architecture:
        "Telegram AI Agent paired with a real Node.js / Express / MongoDB REST API. A dedicated Date Calculator normalizes relative Arabic/English dates before calling backend endpoints (Check Availability, Create, Edit, Delete Appointment) with server-side slot & phone validation.",
      impact:
        "Every conversational booking becomes a validated MongoDB record with conflict-free doctor scheduling, instant rescheduling, and zero manual reception entry."
    },
    scenarios: [
      {
        id: "clinic-book",
        label: "فحص التوفر وحجز موعد",
        channel: "TELEGRAM -> NODE.JS / MONGODB",
        triggerText: "عاوز أحجز جلسة تنظيف أسنان بكرة الساعة 5 مساءً، اسمي كريم ورقمي 01012345678",
        nodes: [
          { name: "Telegram Trigger + Date Calculator", role: "Resolve relative date 'tomorrow' -> ISO date", status: "ok", ms: 110 },
          { name: "AI Agent (OpenAI + Memory)", role: "Extract service, patient name, phone & slot", status: "ok", ms: 340 },
          { name: "GET /appointments/availability", role: "Query Express/MongoDB for 17:00 doctor slot", status: "ok", ms: 190 },
          { name: "POST /appointments", role: "Validate phone & commit booking document", status: "ok", ms: 220 },
          { name: "Telegram Confirmation", role: "Send appointment ID & clinic reminder", status: "ok", ms: 100 }
        ],
        stateJson: {
          endpoint: "POST /api/appointments",
          service: "Dental Cleaning",
          slot_available: true,
          mongodb_saved: true,
          appointment_id: "APT-2026-418"
        },
        outputText:
          "تم تأكيد حجزك بنجاح يا كريم! جلسة تنظيف الأسنان غداً الساعة 5:00 مساءً (رقم الحجز: APT-2026-418). لو حابب تعدل أو تلغي الموعد ابعتلنا في أي وقت."
      },
      {
        id: "clinic-conflict",
        label: "حماية ضد تعارض المواعيد",
        channel: "BACKEND VALIDATION GUARD",
        triggerText: "احجزلي كشف بكرة الساعة 6 مساءً مع دكتور أحمد",
        nodes: [
          { name: "Date Calculator", role: "Normalize date & clinic working hours", status: "ok", ms: 90 },
          { name: "GET /appointments/availability", role: "Detect 18:00 slot already booked in MongoDB", status: "warn", ms: 180 },
          { name: "AI Agent Fallback", role: "Fetch nearest open slots (18:30, 19:00) from API", status: "ok", ms: 260 },
          { name: "Telegram Alternative Reply", role: "Offer open times without creating conflict", status: "ok", ms: 110 }
        ],
        stateJson: {
          requested_slot: "18:00",
          slot_available: false,
          double_booking_blocked: true,
          suggested_slots: ["18:30", "19:00"]
        },
        outputText:
          "موعد الساعة 6:00 مساءً محجوز بالفعل مع د. أحمد. أقرب المواعيد المتاحة غداً هي 6:30 مساءً أو 7:00 مساءً — تحب نثبت أي موعد منهم؟"
      },
      {
        id: "clinic-edit",
        label: "تعديل أو إلغاء موعد",
        channel: "REST API · PATCH / DELETE",
        triggerText: "ممكن أنقل موعدي رقم APT-2026-418 ليوم الخميس الساعة 7 مساءً؟",
        nodes: [
          { name: "AI Agent Tool Router", role: "Select EDIT Appointment HTTP tool", status: "ok", ms: 240 },
          { name: "GET Availability Check", role: "Verify Thursday 19:00 slot is open", status: "ok", ms: 170 },
          { name: "PATCH /appointments/APT-2026-418", role: "Update MongoDB record atomically", status: "ok", ms: 200 },
          { name: "Telegram Reply", role: "Confirm updated time to patient", status: "ok", ms: 100 }
        ],
        stateJson: {
          operation: "EDIT_APPOINTMENT",
          appointment_id: "APT-2026-418",
          new_slot: "Thursday 19:00",
          db_updated: true
        },
        outputText:
          "تم تعديل موعدك رقم APT-2026-418 بنجاح إلى يوم الخميس الساعة 7:00 مساءً في سجل العيادة."
      }
    ]
  },

  "ai-sales-crm": {
    caseStudy: {
      problem:
        "Sales teams lose warm Telegram leads when replies are delayed, payment transfer screenshots get buried in chats, and incomplete orders are never followed up on.",
      architecture:
        "Telegram Media-Routed AI Sales Agent connected to a custom Node.js / Express / MongoDB CRM API. Handles conversation status gating, product/policy/review lookup tools, media delivery (photos/videos), payment screenshot upload to CRM, staff confirmation webhooks, human escalation, and an hourly incomplete-order recovery job.",
      impact:
        "Real-time lead qualification and automatic CRM syncing, verified payment-proof pipeline with staff approval webhook, and automated hourly recovery of abandoned orders."
    },
    scenarios: [
      {
        id: "sales-media",
        label: "تأهيل عميل + إرسال صور المنتج",
        channel: "TELEGRAM -> CRM API + MEDIA",
        triggerText: "عندكم صور للساعة الذكية الجديدة وسعرها كام مع الشحن للقاهرة؟",
        nodes: [
          { name: "Message Type Router + Status Check", role: "Verify AI should respond (not human-muted)", status: "ok", ms: 130 },
          { name: "AI Sales Agent + CRM Tools", role: "Call Get Product Info & Policy endpoints", status: "ok", ms: 350 },
          { name: "Route AI Output -> Media Branch", role: "Detect media request & download product photo", status: "ok", ms: 230 },
          { name: "Send Product Photo + Save Lead", role: "Deliver Telegram media & upsert lead in CRM", status: "ok", ms: 180 }
        ],
        stateJson: {
          ai_should_respond: true,
          media_request: "photo",
          crm_lead_synced: true,
          deal_stage: "qualified_lead"
        },
        outputText:
          "أهلاً بك! دي صور الساعة الذكية، سعرها 1,850 جنيه والشحن للقاهرة 60 جنيه (التوصيل خلال 24-48 ساعة). تحب أجهزلك الطلب الآن؟"
      },
      {
        id: "sales-payment",
        label: "صورة تحويل بنكي + Webhook تأكيد",
        channel: "PHOTO UPLOAD -> STAFF WEBHOOK",
        triggerText: "[Photo Uploaded] InstaPay transfer screenshot for Order #ORD-904",
        nodes: [
          { name: "Message Type Router (Photo)", role: "Route image directly to payment proof branch", status: "ok", ms: 100 },
          { name: "Download & Upload to CRM", role: "POST payment screenshot to Node.js CRM", status: "ok", ms: 290 },
          { name: "Notify Staff [Payment Received]", role: "Alert finance team on Telegram for verification", status: "ok", ms: 160 },
          { name: "Webhook: Staff Confirmed Payment", role: "Staff approves -> auto-notify customer", status: "ok", ms: 220 }
        ],
        stateJson: {
          order_id: "ORD-904",
          screenshot_uploaded_to_crm: true,
          staff_webhook_status: "PAYMENT_CONFIRMED",
          customer_notified: true
        },
        outputText:
          "تم استلام ومراجعة إيصال التحويل بنجاح! طلبك رقم #ORD-904 الآن قيد التجهيز للشحن وسيصلك كود التتبع قريباً."
      },
      {
        id: "sales-followup",
        label: "متابعة تلقائية كل ساعة",
        channel: "HOURLY CRON · INCOMPLETE ORDERS",
        triggerText: "[Hourly Trigger] Scan CRM for incomplete orders pending customer address",
        nodes: [
          { name: "Every Hour Trigger", role: "Start scheduled abandoned-order check", status: "ok", ms: 90 },
          { name: "GET Incomplete Orders From CRM", role: "Fetch leads stuck at checkout > 1h", status: "ok", ms: 210 },
          { name: "Send Follow-up Message", role: "Send personalized reminder on Telegram", status: "ok", ms: 170 }
        ],
        stateJson: {
          incomplete_orders_found: 3,
          reminders_dispatched: 3,
          crm_followup_logged: true
        },
        outputText:
          "مرحباً! لاحظنا إن طلبك لسه ناقص عنوان التوصيل فقط — ابعتلنا العنوان وهنأكد الشحن فوراً."
      }
    ]
  },

  "restaurant-crm": {
    caseStudy: {
      problem:
        "Mixing menu FAQ questions, live food orders, and table reservations in one generic prompt makes AI assistants hallucinate prices or drop order items.",
      architecture:
        "Two-stage Telegram architecture: a Basic LLM Chain with Structured Output Parser classifies each message (Orders, Questions, General) via a Switch node to load a tailored system prompt, then routes to an AI Agent backed by Supabase Vector Store (Gemini Embeddings RAG) and Node.js / Express / MongoDB REST endpoints.",
      impact:
        "Clean intent separation prevents prompt bloat, grounds menu/ingredient answers in Supabase RAG, and stores every order & reservation directly in the MongoDB Restaurant CRM."
    },
    scenarios: [
      {
        id: "rest-rag",
        label: "سؤال عن المنيو (Supabase RAG)",
        channel: "INTENT SWITCH -> QUESTIONS",
        triggerText: "إيه أنواع البيتزا النباتية عندكم وهل في صوص حار؟",
        nodes: [
          { name: "Intent Classifier (LLM Chain)", role: "Structured parser classifies -> 'Questions'", status: "ok", ms: 210 },
          { name: "Switch -> Questions System Prompt", role: "Load FAQ-grounded prompt profile", status: "ok", ms: 80 },
          { name: "Supabase Vector Store (RAG)", role: "Retrieve menu items via Gemini Embeddings", status: "ok", ms: 270 },
          { name: "AI Agent -> Telegram Reply", role: "Answer with accurate menu items & prices", status: "ok", ms: 190 }
        ],
        stateJson: {
          classified_intent: "Questions",
          vector_store: "supabase_menu_rag",
          rag_matches: 3,
          hallucination_guard: "strict_context"
        },
        outputText:
          "عندنا بيتزا مارجريتا (165 ج) وفيجي سوبريم (195 ج) وترافل مشروم (220 ج) — وكلها متاح معاها صوص هالبينو أو شيلي حار حسب الطلب!"
      },
      {
        id: "rest-order",
        label: "طلب أوردر -> Node.js CRM",
        channel: "INTENT SWITCH -> ORDERS",
        triggerText: "اطلبلي 2 بيتزا مارجريتا و1 كولا توصيل لشارع الجمهورية",
        nodes: [
          { name: "Intent Classifier", role: "Structured parser classifies -> 'Orders'", status: "ok", ms: 200 },
          { name: "Switch -> Orders System Prompt", role: "Enforce cart & address confirmation schema", status: "ok", ms: 90 },
          { name: "AI Agent + HTTP Tool", role: "POST order payload to Node.js/MongoDB CRM", status: "ok", ms: 280 },
          { name: "Telegram Order Receipt", role: "Return order number, total & ETA", status: "ok", ms: 110 }
        ],
        stateJson: {
          classified_intent: "Orders",
          items: ["2x Margherita", "1x Cola"],
          crm_order_id: "RST-772",
          mongodb_persisted: true
        },
        outputText:
          "تم تسجيل طلبك رقم #RST-772 (2 مارجريتا + 1 كولا) على عنوان شارع الجمهورية، الإجمالي 365 ج ووقت التوصيل المتوقع 30-40 دقيقة."
      }
    ]
  },

  shopify: {
    caseStudy: {
      problem:
        "E-commerce store owners on the move struggle to open Shopify dashboards, update order statuses, edit SKUs, and email customers manually from their phone.",
      architecture:
        "WhatsApp-triggered n8n workflow with Text/Audio Switch: audio notes are downloaded and transcribed (STT) into an OpenRouter AI Store Manager with memory and 6 Shopify CRUD tools (Get/Update Orders, Get/Create/Update/Delete Products), Google Sheets order sync, Gmail customer messaging, and optional Text-to-Speech (TTS) audio replies.",
      impact:
        "Hands-free voice & text control over Shopify store operations directly from WhatsApp with automatic order logging in Google Sheets and instant customer emails."
    },
    scenarios: [
      {
        id: "shopify-voice",
        label: "رسالة صوتية (STT) لتحديث طلب",
        channel: "WHATSAPP VOICE -> SHOPIFY + TTS",
        triggerText: "[Voice Note 0:07] 'Check order #1042 and mark its fulfillment note as shipped via Aramex'",
        nodes: [
          { name: "WhatsApp Trigger -> Audio Switch", role: "Detect voice note & download audio binary", status: "ok", ms: 160 },
          { name: "Transcribe Audio (STT)", role: "Convert voice note to clean operator text", status: "ok", ms: 340 },
          { name: "AI Store Agent -> Get & Update Order", role: "Fetch Order ID #1042 then apply Shopify update", status: "ok", ms: 390 },
          { name: "Sheets Sync + Convert TTS", role: "Update Google Sheets log & render MP3 voice reply", status: "ok", ms: 310 }
        ],
        stateJson: {
          input_type: "audio_stt",
          shopify_tools: ["Get orders", "Update an order"],
          order_matched: "#1042",
          sheets_synced: true,
          reply_format: "whatsapp_voice_tts"
        },
        outputText:
          "[Voice + Text Reply] Order #1042 updated in Shopify with Aramex shipment note and synced to your Orders Google Sheet."
      },
      {
        id: "shopify-product-email",
        label: "إضافة منتج + إيميل عميل",
        channel: "WHATSAPP TEXT -> SHOPIFY + GMAIL",
        triggerText: "Create product 'Spider Hoodie Limited' at $49 and email Sarah that her item is back in stock.",
        nodes: [
          { name: "WhatsApp Trigger -> Text Switch", role: "Forward operator instruction to AI Agent", status: "ok", ms: 90 },
          { name: "Create a Product (Shopify)", role: "Publish SKU with title & $49 pricing", status: "ok", ms: 320 },
          { name: "Send Email (Gmail Tool)", role: "Draft & dispatch restock notification to Sarah", status: "ok", ms: 240 },
          { name: "WhatsApp Confirmation", role: "Return product ID & email status", status: "ok", ms: 110 }
        ],
        stateJson: {
          shopify_product_created: "Spider Hoodie Limited ($49)",
          gmail_dispatched: true,
          memory_updated: true
        },
        outputText:
          "Created 'Spider Hoodie Limited' ($49) in Shopify and emailed Sarah the back-in-stock link via Gmail."
      }
    ]
  },

  "real-estate": {
    caseStudy: {
      problem:
        "Real estate inquiries peak outside office hours, and leads drop off quickly if agents don't answer project specs or lock in viewing appointments immediately.",
      architecture:
        "Telegram AI Agent powered by Google Gemini with Simple Memory, Supabase Vector Store (Google Gemini Embeddings) for property knowledge retrieval, Google Calendar event creation for viewings, and Google Sheets row appending for CRM lead tracking.",
      impact:
        "Every property conversation either resolves buyer questions from verified project brochures or ends with a booked Calendar viewing and a captured Sheet lead."
    },
    scenarios: [
      {
        id: "re-rag-book",
        label: "استفسار عقار + حجز معاينة",
        channel: "TELEGRAM · RAG + GOOGLE CALENDAR",
        triggerText: "عايز أعرف مساحات الشقق في كمبوند New Cairo وأحجز معاينة الجمعة الساعة 4 م",
        nodes: [
          { name: "Telegram Trigger", role: "Receive buyer inquiry with session memory", status: "ok", ms: 90 },
          { name: "Supabase Vector Store (RAG)", role: "Search New Cairo brochures via Gemini Embeddings", status: "ok", ms: 280 },
          { name: "Create Google Calendar Event", role: "Book viewing slot for Friday 16:00", status: "ok", ms: 230 },
          { name: "Append Row in Google Sheet", role: "Log qualified lead name, interest & viewing date", status: "ok", ms: 160 }
        ],
        stateJson: {
          rag_source: "supabase_properties",
          calendar_event_created: "Friday 16:00 · New Cairo Viewing",
          sheet_lead_logged: true
        },
        outputText:
          "الشقق المتاحة في كمبوند New Cairo تبدأ من 135م إلى 210م بأقساط حتى 8 سنوات. تم حجز موعد معاينتك يوم الجمعة 4:00 عصراً على التقويم وتسجيل بياناتك مع فريق المبيعات."
      },
      {
        id: "re-faq",
        label: "مقارنة خطط السداد (RAG)",
        channel: "TELEGRAM · GEMINI + VECTOR SEARCH",
        triggerText: "إيه أقل مقدم متاح ومدة الاستلام لوحدات 3 غرف؟",
        nodes: [
          { name: "Gemini Chat Model + Memory", role: "Resolve follow-up context from previous turn", status: "ok", ms: 180 },
          { name: "Supabase Vector Store", role: "Retrieve payment-plan chunks for 3BR units", status: "ok", ms: 250 },
          { name: "Telegram Reply", role: "Deliver grounded down-payment & delivery timeline", status: "ok", ms: 110 }
        ],
        stateJson: {
          memory_context_used: true,
          rag_chunks_retrieved: 2,
          next_cta: "schedule_viewing"
        },
        outputText:
          "لوحدات الـ 3 غرف، أقل مقدم هو 10% مع تقسيط حتى 8 سنوات والاستلام خلال سنتين ونصف. تحب أحجزلك معاينة أو أبعتلك الكتالوج؟"
      }
    ]
  },

  "startup-validator": {
    caseStudy: {
      problem:
        "Founders spend weeks researching market demand, competitors, unit economics, and go-to-market angles before knowing if a startup idea is viable.",
      architecture:
        "Form-triggered parallel multi-agent n8n pipeline: fans out one submission simultaneously to 5 specialist Gemini AI Agents (Business Analyst, Market Researcher with live Tavily search, Financial Analyst with Calculator tool, Marketing Strategist, and Business Consultant), merges all 5 analyses, compiles one executive report, formats HTML/PDF, and emails it via Gmail.",
      impact:
        "Turns a 2-minute startup pitch form into a multi-perspective market, financial, and strategy validation dossier delivered automatically by email."
    },
    scenarios: [
      {
        id: "sv-parallel",
        label: "تحليل فكرة عبر 5 Agents بالتوازي",
        channel: "FORM TRIGGER -> 5 PARALLEL AGENTS",
        triggerText: "Idea: B2B WhatsApp AI inventory & reorder assistant for local pharmacies in Egypt.",
        nodes: [
          { name: "On Form Submission (Fan-Out)", role: "Dispatch pitch to 5 specialist Gemini agents", status: "ok", ms: 100 },
          { name: "5 Specialist Agents (Parallel)", role: "Market (Tavily), Finance (Calc), Strategy, Analyst, Consultant", status: "ok", ms: 620 },
          { name: "Merge (5 Inputs) + Final AI Agent", role: "Synthesize coherent executive validation report", status: "ok", ms: 410 },
          { name: "Code + PDF/HTTP + Gmail", role: "Format report & email founder automatically", status: "ok", ms: 270 }
        ],
        stateJson: {
          parallel_agents_completed: 5,
          live_search_tool: "tavily_search",
          viability_score: "8.4 / 10",
          email_report_sent: true
        },
        outputText:
          "Validation Report Sent! All 5 specialist analyses merged into an executive report covering TAM, pricing tiers, competitor gaps, and a 90-day GTM plan."
      },
      {
        id: "sv-risk",
        label: "كشف المخاطر المالية والسوقية",
        channel: "FINANCIAL + MARKET RESEARCH",
        triggerText: "Idea: Hyper-local 15-minute grocery delivery app with zero delivery fees.",
        nodes: [
          { name: "Market Researcher (Tavily)", role: "Pull unit-economics benchmarks & competitor churn", status: "ok", ms: 430 },
          { name: "Financial Analyst (Calculator)", role: "Model CAC vs basket margin -> flag negative unit margin", status: "warn", ms: 310 },
          { name: "Business Consultant + Merge", role: "Propose B2B or subscription pivot before launch", status: "ok", ms: 340 },
          { name: "Gmail Report Delivery", role: "Send risk matrix & pivot recommendations", status: "ok", ms: 190 }
        ],
        stateJson: {
          unit_economics_flag: "NEGATIVE_MARGIN_RISK",
          recommended_pivot: "Min-basket fee + subscription tier",
          viability_score: "5.2 / 10",
          email_report_sent: true
        },
        outputText:
          "Risk Alert Compiled: Zero-fee 15-minute delivery flags negative unit economics; emailed full financial sensitivity table + subscription pivot options."
      }
    ]
  },

  "cv-analyzer": {
    caseStudy: {
      problem:
        "Job seekers and recruiters struggle to objectively measure how well a PDF resume matches real, current market requirements rather than generic checklists.",
      architecture:
        "Form-triggered OpenAI multi-agent workflow: extracts PDF text -> CV Analyzer Agent (Structured Output Parser) -> Market Research Agent querying live job postings via Adzuna Jobs API -> Gap Analysis Agent comparing candidate profile vs market demand -> Final Report Generator -> HTML/PDF formatting & automated Gmail dispatch.",
      impact:
        "Automates CV parsing, live market benchmarking against real job descriptions, structured skill-gap scoring, and recruiter/candidate report delivery in under a minute."
    },
    scenarios: [
      {
        id: "cv-nodejs",
        label: "تحليل CV ومقارنته بـ Adzuna Jobs",
        channel: "PDF UPLOAD -> ADZUNA API + OPENAI",
        triggerText: "[PDF Uploaded] Backend_NodeJS_CV.pdf · Target Role: Node.js Backend Engineer",
        nodes: [
          { name: "Extract From PDF -> CV Analyzer", role: "Parse skills, projects & experience into strict JSON", status: "ok", ms: 260 },
          { name: "Market Research Agent (Adzuna API)", role: "Fetch live Node.js backend job postings & top skills", status: "ok", ms: 380 },
          { name: "Gap Analysis Agent", role: "Benchmark candidate stack vs real market demand", status: "ok", ms: 350 },
          { name: "Final Report Generator -> Gmail", role: "Render PDF evaluation report & email automatically", status: "ok", ms: 290 }
        ],
        stateJson: {
          candidate_match_score: "87%",
          adzuna_jobs_analyzed: 18,
          strong_skills: ["Node.js", "Express", "MongoDB", "REST APIs"],
          top_gaps: ["Redis Caching", "CI/CD Pipelines"],
          report_emailed: true
        },
        outputText:
          "Candidate Report Dispatched! 87% match across 18 live Adzuna Node.js roles — highlighted strong Express/MongoDB foundation and actionable roadmap for Redis & CI/CD."
      },
      {
        id: "cv-ai-auto",
        label: "تقييم مرشح AI Automation",
        channel: "RECRUITMENT SCREENING PIPELINE",
        triggerText: "[PDF Uploaded] AI_Automation_Engineer_CV.pdf · Target Role: AI Automation Engineer",
        nodes: [
          { name: "PDF Extractor + Structured Parser", role: "Extract n8n, LLM, RAG & webhook experience", status: "ok", ms: 240 },
          { name: "Adzuna Jobs Market Fetch", role: "Pull current AI Automation Engineer requirements", status: "ok", ms: 340 },
          { name: "Gap Analysis + Final Report", role: "Score fit, list interview focus areas & send Gmail", status: "ok", ms: 360 }
        ],
        stateJson: {
          candidate_match_score: "93%",
          recommendation: "SHORTLIST_FOR_INTERVIEW",
          adzuna_jobs_analyzed: 14,
          report_emailed: true
        },
        outputText:
          "Shortlist Recommendation (93% Fit): Strong production proof across n8n, AI Agents, APIs, and MongoDB — structured scorecard sent via Gmail."
      }
    ]
  }
};
