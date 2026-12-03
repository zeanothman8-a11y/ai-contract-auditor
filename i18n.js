// الكلمات والمصطلحات التي لا تُترجم في الوضع العربي
const ARABIC_UNTRANSLATED_TERMS = [
  "VERILOGIX AI",
  "RFP",
  "PII",
  "OCR",
  "Redline",
  "Deal-Breaker",
  "Deal-Breakers",
  "PDF",
  "DOCX",
  "XLSX",
  "API",
  "Gemini API",
  "Backend Base URL",
  "AES-256",
  "TLS 1.3",
  "IBAN"
];

let currentLang = "ar";
let activeDemoSection = "audit";

const sampleAuditDataAr = {
  filename: "Enterprise_MSA_RFP_2026.pdf",
  page_count: 8,
  is_scanned: false,
  document_type: "Contract",
  contract_summary:
    "مسودة اتفاقية خدمات رئيسية بقيمة سنوية مرتفعة تتضمن التزامات تعويض غير محدودة السقف وبنداً ينقل ملكية الأدوات البرمجية المطوّرة مسبقاً للعميل. يُنصح بتعديل البندين الرئيسيين وإضافة بند القوة القاهرة قبل التوقيع.",
  overall_risk_score: 88,
  deal_breakers_triggered: 1,
  estimated_financial_exposure: "$240,000",
  detected_risks: [
    {
      clause_title: "البند 9.2 — المسؤولية غير المحدودة والتعويض",
      page_number: 4,
      risk_level: "High",
      is_deal_breaker: true,
      deal_breaker_reason: "ينتهك قاعدة Deal-Breaker: عدم جواز قبول مسؤولية تعويض غير محدودة السقف.",
      exact_quote: "Provider shall indemnify Client without any monetary cap for all direct, indirect, and consequential losses.",
      explanation: "يعرّض شركتك لمطالبات مالية مفتوحة تتجاوز إجمالي قيمة العقد.",
      financial_exposure_estimate: "$200,000+",
      playbook_violation: "الحد الأقصى للمسؤولية يجب ألا يتجاوز 1x رسوم العقد السنوية.",
      recommended_action: "تحديد سقف المسؤولية واستبعاد الأضرار التبعية.",
      alternative_wording:
        "تُحدَّد المسؤولية الإجمالية للمزود بحد أقصى يعادل إجمالي المبالغ المدفوعة خلال الـ 12 شهراً السابقة، ولا يتحمل أي طرف الأضرار التبعية غير المباشرة."
    },
    {
      clause_title: "البند 12.1 — نقل الملكية الفكرية المسبقة",
      page_number: 7,
      risk_level: "High",
      is_deal_breaker: false,
      deal_breaker_reason: null,
      exact_quote: "All software, scripts, and methodologies used during the engagement become sole property of Client.",
      explanation: "يؤدي إلى فقدان ملكية أدواتك وأطر العمل الجاهزة مسبقاً لصالح الطرف الآخر.",
      financial_exposure_estimate: "$40,000",
      playbook_violation: "الاحتفاظ الكامل بالملكية الفكرية الخلفية.",
      recommended_action: "حصر النقل في المخرجات المخصصة فقط ومنح ترخيص استخدام للأدوات السابقة.",
      alternative_wording:
        "يحتفظ المزود بكامل ملكيته للأدوات والبرمجيات المطورة مسبقاً، ويمنح العميل ترخيصاً غير حصري لاستخدامها ضمن مخرجات المشروع فقط."
    }
  ],
  missing_protections: [
    "بند القوة القاهرة لحماية الطرفين عند الظروف الطارئة.",
    "بند تسوية النزاعات والتحكيم التجاري السريع.",
    "فترة سماح 15 يوماً لتصحيح أي إخلال قبل حق الفسخ الفوري."
  ],
  rfp_compliance_matrix: [
    {
      requirement_number: "REQ-01",
      client_requirement: "التزام وقت تشغيل للنظام بنسبة 99.9% شهرياً",
      compliance_status: "Compliant",
      bidder_response: "نلتزم بتوفير توافرية 99.9% مع مراقبة آلية على مدار الساعة."
    },
    {
      requirement_number: "REQ-04",
      client_requirement: "تشفير البيانات أثناء النقل والتخزين وفق معيار AES-256",
      compliance_status: "Compliant",
      bidder_response: "جميع البيانات مشفرة بمعيار TLS 1.3 أثناء النقل و AES-256 أثناء التخزين."
    },
    {
      requirement_number: "REQ-09",
      client_requirement: "قبول شرط جزائي بنسبة 25% عند التأخر ليوم واحد",
      compliance_status: "Non-Compliant",
      bidder_response: "نقترح غرامة تأخير متدرجة بحد أقصى 5% من قيمة الدفعة المتأخرة مع فترة سماح 5 أيام عمل."
    }
  ],
  negotiation_email_draft:
    "السادة فريق الشؤون القانونية والمشتريات المحترمين،\n\nتحية طيبة وبعد،\nنشكركم على مشاركة مسودة الاتفاقية. بعد المراجعة القانونية والتجارية، يسعدنا المضي قدماً في التوقيع فور اعتماد التعديلات المحددة على البند 9.2 (تحديد سقف المسؤولية بـ 1x قيمة العقد السنوية) والبند 12.1 (الاحتفاظ بملكية الأدوات البرمجية المسبقة)، وفق صياغة Redline المرفقة.\n\nوتفضلوا بقبول فائق الاحترام."
};

const sampleAuditDataEn = {
  filename: "Enterprise_MSA_RFP_2026.pdf",
  page_count: 8,
  is_scanned: false,
  document_type: "Contract",
  contract_summary:
    "High-value Master Services Agreement draft containing uncapped indemnity obligations and a clause assigning pre-existing software tools to the client. Amend the two core clauses and add a Force Majeure clause before signing.",
  overall_risk_score: 88,
  deal_breakers_triggered: 1,
  estimated_financial_exposure: "$240,000",
  detected_risks: [
    {
      clause_title: "Clause 9.2 — Uncapped Liability & Indemnity",
      page_number: 4,
      risk_level: "High",
      is_deal_breaker: true,
      deal_breaker_reason: "Violates Deal-Breaker rule: no uncapped financial indemnity exposure.",
      exact_quote: "Provider shall indemnify Client without any monetary cap for all direct, indirect, and consequential losses.",
      explanation: "Exposes your company to open-ended financial claims exceeding total contract value.",
      financial_exposure_estimate: "$200,000+",
      playbook_violation: "Liability cap must not exceed 1x annual contract fees.",
      recommended_action: "Cap liability and exclude consequential damages.",
      alternative_wording:
        "Provider's aggregate liability shall be capped at the total fees paid in the preceding 12 months, and neither party shall be liable for indirect or consequential damages."
    },
    {
      clause_title: "Clause 12.1 — Pre-Existing IP Assignment",
      page_number: 7,
      risk_level: "High",
      is_deal_breaker: false,
      deal_breaker_reason: null,
      exact_quote: "All software, scripts, and methodologies used during the engagement become sole property of Client.",
      explanation: "Transfers ownership of your pre-existing tools and frameworks to the counterparty.",
      financial_exposure_estimate: "$40,000",
      playbook_violation: "Retain full ownership of Background IP.",
      recommended_action: "Limit assignment to custom deliverables and grant a license for pre-existing tools.",
      alternative_wording:
        "Provider retains full ownership of pre-existing tools, scripts, and Background IP, granting Client a non-exclusive license to use them solely as embedded in the project deliverables."
    }
  ],
  missing_protections: [
    "Force Majeure clause protecting both parties during extraordinary events.",
    "Dispute resolution and expedited commercial arbitration clause.",
    "15-day cure period to remedy any breach prior to termination."
  ],
  rfp_compliance_matrix: [
    {
      requirement_number: "REQ-01",
      client_requirement: "99.9% monthly system uptime commitment",
      compliance_status: "Compliant",
      bidder_response: "We commit to 99.9% uptime with 24/7 automated monitoring."
    },
    {
      requirement_number: "REQ-04",
      client_requirement: "Encrypt data in transit and at rest using AES-256",
      compliance_status: "Compliant",
      bidder_response: "All data is encrypted via TLS 1.3 in transit and AES-256 at rest."
    },
    {
      requirement_number: "REQ-09",
      client_requirement: "Accept a 25% penalty for a single day of delay",
      compliance_status: "Non-Compliant",
      bidder_response: "We propose a tiered delay fee capped at 5% of the overdue milestone with a 5-business-day grace period."
    }
  ],
  negotiation_email_draft:
    "Dear Legal and Procurement Team,\n\nThank you for sharing the draft agreement. Following our legal and commercial review, we are pleased to proceed to execution once the proposed revisions to Clause 9.2 (1x annual fees liability cap) and Clause 12.1 (retention of pre-existing Background IP) are incorporated as redlined.\n\nBest regards."
};

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function setPlaceholder(id, val) {
  const el = document.getElementById(id);
  if (el) el.placeholder = val;
}

function applyUiLanguage() {
  const ar = currentLang === "ar";
  document.documentElement.lang = ar ? "ar" : "en";
  document.documentElement.dir = ar ? "rtl" : "ltr";

  setText("langBtn", ar ? "English" : "العربية");
  setText("connStatus", ar ? "● وضع المعاينة التنفيذية" : "● Executive Preview Mode");

  setText("heroBadge", ar
    ? "منظومة الذكاء الاصطناعي الشاملة لتدقيق العقود وعروض الأسعار (RFP)"
    : "COMPLETE CONTRACT & RFP AI INTELLIGENCE SUITE");
  setText("heroTitle", ar
    ? "تدقيق المخاطر، مقارنة النسخ، تتبع التفاوض، والتصدير القانوني الفوري"
    : "Risk Auditing, Version Comparison, Negotiation Timeline & Instant Export");
  setText("heroDesc", ar
    ? "منصة متكاملة لكشف Deal-Breakers، فحص مصفوفة الامتثال لـ RFP، إخفاء البيانات الحساسة (PII)، مقارنة مسودات التعديل، وتوليد تقارير DOCX و XLSX ومذكرات Redline."
    : "Detect deal-breakers, audit RFP compliance matrices, mask sensitive PII locally, compare redlined drafts, and export ready-to-send Word, Redline DOCX, and Excel reports.");

  setText("connTitle", ar ? "⚙️ إعدادات المحرك، الاختصاص القانوني، وحماية البيانات" : "⚙️ Engine, Jurisdiction & Security Settings");
  setText("connHint", ar ? "تُطبق على جميع الأدوات أدناه" : "Applied across all tools below");
  setText("apiLabel", ar ? "رابط الخادم الأساسي (Backend Base URL)" : "Backend Base URL");
  setText("keyLabel", ar ? "مفتاح Gemini API (اختياري إذا كان محفوظاً بالخادم)" : "Gemini API Key (Optional if set on server)");
  setText("jurLabel", ar ? "النظام القانوني / الاختصاص القضائي" : "Governing Law / Jurisdiction");

  const jurSelect = document.getElementById("jurisdiction");
  if (jurSelect) {
    const currentJur = jurSelect.value;
    const jurOptions = ar
      ? [
          ["General International Commercial Law", "القانون التجاري الدولي العام"],
          ["Common Law / UK / US", "القانون العام (بريطانيا / أمريكا)"],
          ["UAE Law", "قانون دولة الإمارات العربية المتحدة"],
          ["Saudi Arabian Law (KSA)", "النظام التجاري السعودي"]
        ]
      : [
          ["General International Commercial Law", "General International Commercial Law"],
          ["Common Law / UK / US", "Common Law (UK / US)"],
          ["UAE Law", "UAE Law"],
          ["Saudi Arabian Law (KSA)", "Saudi Arabian Law (KSA)"]
        ];
    jurSelect.innerHTML = jurOptions.map(([v, label]) => `<option value="${v}">${label}</option>`).join("");
    jurSelect.value = currentJur;
  }

  setText("tabAuditBtn", ar ? "🛡️ 1. تدقيق العقد / RFP" : "🛡️ 1. Contract & RFP Audit");
  setText("tabCompareBtn", ar ? "⚖️ 2. مقارنة نسختين" : "⚖️ 2. Compare Versions");
  setText("tabAskBtn", ar ? "💬 3. اسأل العقد" : "💬 3. Ask Contract");
  setText("tabTimelineBtn", ar ? "📈 4. تتبع جولات التفاوض" : "📈 4. Negotiation Timeline");

  setText("uploadTitle", ar ? "📄 رفع العقد أو ملف الـ RFP (PDF)" : "📄 Upload Contract or RFP (PDF)");
  if (!auditFile) {
    setText("fileLabel", ar ? "لم يتم اختيار ملف" : "No file selected");
  }
  setText("dropText", ar ? "⬆️ اسحب ملف PDF هنا أو انقر للاختيار" : "⬆️ Drop PDF here or click to select");
  setText("dropSub", ar
    ? "يدعم العقود النصية والممسوحة ضوئياً (OCR) وعروض الأسعار (RFP)"
    : "Supports text PDFs, scanned documents (OCR), and RFPs");

  setText("dbLabel", ar ? "الخطوط الحمراء غير القابلة للتفاوض (Deal-Breakers)" : "Non-Negotiable Deal-Breakers");
  setPlaceholder("dealBreakers", ar
    ? "مثال: مسؤولية غير محدودة، نقل الملكية الفكرية المسبقة، شرط جزائي يتجاوز 10%"
    : "e.g., uncapped liability, upfront IP transfer, penalty exceeding 10%");

  setText("pbLabel", ar ? "سياسة الشركة الداخلية (Company Playbook)" : "Company Internal Legal Playbook");
  setPlaceholder("playbook", ar
    ? "مثال: سقف التعويض لا يتجاوز 1x قيمة العقد السنوية؛ الدفع خلال 30 يوماً"
    : "e.g., liability cap not exceeding 1x annual contract value; payment within 30 days");

  setText("advTitle", ar ? "🔒 قواعد إضافية وإخفاء البيانات الحساسة (PII)" : "🔒 Custom Rules & Local PII Masking");
  setText("crLabel", ar ? "قواعد امتثال مخصصة" : "Custom Compliance Rules");
  setPlaceholder("customRules", ar
    ? "مثال: التحقق من وجود بند القوة القاهرة والتحكيم التجاري"
    : "e.g., verify presence of force majeure and commercial arbitration clauses");

  setText("piiLabel", ar
    ? "تفعيل إخفاء الإيميلات وأرقام الهواتف والحسابات تلقائياً (PII)"
    : "Auto-mask emails, phones & account IDs locally (PII Masking)");
  setText("customPiiLabel", ar
    ? "أسماء شركات أو أشخاص أو أرقام IBAN سرية لإخفائها مؤقتاً (مفصولة بفاصلة)"
    : "Custom sensitive names/terms to redact (comma-separated)");
  setPlaceholder("customPii", ar
    ? "مثال: شركة الأفق، أحمد المنصور، IBAN-9921"
    : "e.g., Horizon Corp, Ahmed Al-Mansoor, IBAN-9921");

  setText("runBtn", ar ? "⚡ بدء التدقيق الشامل" : "⚡ Run Full Audit");
  setText("sampleBtn", ar ? "معاينة تقرير كامل" : "Load Full Sample");

  setText("alertBox", ar
    ? "🛑 تنبيه Deal-Breaker: تم رصد انتهاك لبند غير قابل للتفاوض يتطلب تعديلاً إلزامياً قبل التوقيع."
    : "🛑 Deal-Breaker Alert: A non-negotiable clause violation was detected and requires mandatory revision before signing.");

  setText("kScore", ar ? "مؤشر المخاطر" : "Risk Score");
  setText("kBreakers", ar ? "الخطوط الحمراء" : "Deal-Breakers");
  setText("kExposure", ar ? "التعرض المالي التقديري" : "Est. Financial Exposure");
  setText("kType", ar ? "نوع المستند / الصفحات" : "Doc Type / Pages");

  setText("exportTitle", ar ? "📥 تصدير التقارير الاحترافية الجاهزة (DOCX / Redline / XLSX)" : "📥 Export Professional Reports (Word / Redline / Excel)");
  setText("expWordBtn", ar ? "📄 تحميل تقرير Word (.docx)" : "📄 Download Word Report (.docx)");
  setText("expRedlineBtn", ar ? "✍️ تحميل مذكرة التعديل المضاد Redline (.docx)" : "✍️ Download Redline Counter-Proposal (.docx)");
  setText("expExcelBtn", ar ? "📊 تحميل جدول المخاطر والـ RFP (.xlsx)" : "📊 Download Excel Matrix (.xlsx)");

  setText("sumTitle", ar ? "📋 الملخص التنفيذي" : "📋 Executive Summary");
  setText("missTitle", ar ? "🛡️ البنود الوقائية الناقصة" : "🛡️ Missing Protections");
  setText("findingsTitle", ar ? "🚨 المخاطر المكتشفة والصياغات البديلة" : "🚨 Detected Risks & Alternative Wording");
  setText("fAll", ar ? "الكل" : "All");
  setText("fDb", ar ? "خطوط حمراء" : "Deal-Breakers");
  setText("fHigh", ar ? "مرتفعة" : "High");
  setText("fMed", ar ? "متوسطة" : "Medium");

  setText("rfpTitle", ar ? "📑 مصفوفة الامتثال لطلبات تقديم العروض (RFP)" : "📑 RFP Compliance Matrix");
  setText("thReq", ar ? "البند" : "Req #");
  setText("thClientReq", ar ? "متطلب العميل" : "Client Requirement");
  setText("thStatus", ar ? "حالة الامتثال" : "Compliance Status");
  setText("thResp", ar ? "الرد المقترح" : "Proposed Response");

  setText("emailTitle", ar ? "✉️ مسودة بريد التفاوض الدبلوماسي" : "✉️ Negotiation Email Draft");
  setText("copyEmailBtn", ar ? "نسخ البريد" : "Copy Email");

  // Compare tab
  setText("compPanelTitle", ar ? "⚖️ مقارنة العقد الأصلي مع النسخة المعدلة وكشف الفخاخ المخفية" : "⚖️ Compare Original vs. Revised Contract & Catch Hidden Traps");
  setText("compStatus", ar ? "جاهز للمقارنة" : "Ready to compare");
  setText("origLbl", ar ? "1. العقد الأصلي (PDF)" : "1. Original Contract (PDF)");
  setText("revLbl", ar ? "2. العقد المعدّل (PDF)" : "2. Revised Contract (PDF)");
  setText("quickDiffLbl", ar ? "تفعيل الفحص المسبق للأسطر المعدّلة (Diff Pre-Scan)" : "Enable local unified diff pre-scan");
  setText("runCompareBtn", ar ? "⚖️ مقارنة النسختين الآن" : "⚖️ Compare Versions Now");
  setText("sampleCompBtn", ar ? "معاينة نتيجة مقارنة" : "Load Sample Comparison");
  setText("kImpScore", ar ? "نسبة التحسن والأمان" : "Safety / Improvement Score");
  setText("kVerdict", ar ? "التوصية القانونية النهائية" : "Final Recommendation");
  setText("compSummaryTitle", ar ? "📋 ملخص التغييرات بين النسختين" : "📋 Changes Summary");

  // Ask tab
  setText("askPanelTitle", ar ? "💬 اسأل المستشار القانوني الذكي عن أي بند في العقد" : "💬 Ask AI Legal Counsel About Any Clause");
  setText("askStatus", ar ? "يدعم الاستشهاد برقم الصفحة والاقتباس" : "Supports page number & quote citations");
  setText("askFileLbl", ar ? "اختر ملف العقد (PDF)" : "Select Contract File (PDF)");
  setText("askQuestionLbl", ar ? "سؤالك حول العقد" : "Your Question About the Contract");
  setPlaceholder("askQuestionInput", ar
    ? "مثال: ما هي شروط إنهاء العقد المبكر ومدة الإشعار المطلوبة؟"
    : "e.g., What are the early termination conditions and required notice period?");
  setText("runAskBtn", ar ? "🔍 الحصول على الإجابة من العقد" : "🔍 Get Answer from Contract");
  setText("sampleAskBtn", ar ? "معاينة إجابة نموذجية" : "Load Sample Answer");
  setText("askAnsTitle", ar ? "📌 الإجابة الموثقة برقم الصفحة" : "📌 Page-Cited Answer");

  // Timeline tab
  setText("tlPanelTitle", ar ? "📈 تتبع مسار جولات التفاوض المتعددة (V1 → V2 → V3...)" : "📈 Multi-Round Negotiation Timeline (V1 → V2 → V3...)");
  setText("tlStatus", ar ? "ارفع نسختين أو أكثر بالترتيب الزمني" : "Upload two or more versions in chronological order");
  setText("tlFilesLbl", ar ? "اختر ملفات النسخ بالترتيب الزمني (يمكن تحديد عدة ملفات PDF معاً)" : "Select version PDFs in chronological order (multiple files supported)");
  setText("runTlBtn", ar ? "📈 تحليل مسار التفاوض" : "📈 Analyze Negotiation Timeline");
  setText("sampleTlBtn", ar ? "معاينة خط زمني" : "Load Sample Timeline");
  setText("tlVerdictTitle", ar ? "🧭 الخلاصة ونصائح كسب الجولة القادمة" : "🧭 Verdict & Next-Round Leverage Tips");
}

function toggleLang() {
  currentLang = currentLang === "ar" ? "en" : "ar";
  applyUiLanguage();

  if (lastAuditReport === sampleAuditDataAr || lastAuditReport === sampleAuditDataEn) {
    loadSampleAudit();
  } else if (lastAuditReport) {
    renderAuditReport(lastAuditReport);
  }

  if (activeDemoSection === "compare") loadSampleCompare();
  if (activeDemoSection === "ask") loadSampleAsk();
  if (activeDemoSection === "timeline") loadSampleTimeline();
    }
      
