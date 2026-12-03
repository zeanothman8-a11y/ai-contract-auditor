let currentFilter = "ALL";
let auditFile = null;
let lastAuditReport = null;

function switchTab(tabId, btnEl) {
  document.querySelectorAll(".tab-section").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(el => el.classList.remove("active"));
  document.getElementById("tab-" + tabId).classList.add("active");
  btnEl.classList.add("active");
}

function getBaseUrl() {
  return document.getElementById("apiBaseUrl").value.trim().replace(/\/+$/, "");
}

function appendCommonFields(fd) {
  const key = document.getElementById("apiKeyInput").value.trim();
  fd.append("jurisdiction", document.getElementById("jurisdiction").value);
  fd.append("output_language", currentLang === "ar" ? "Arabic" : "English");
  if (key) fd.append("api_key", key);
}

function onAuditFileChange(e) {
  auditFile = e.target.files[0] || null;
  setText("fileLabel", auditFile
    ? auditFile.name
    : (currentLang === "ar" ? "لم يتم اختيار ملف" : "No file selected"));
}

function filterRisks(f) {
  currentFilter = f;
  if (lastAuditReport) renderAuditReport(lastAuditReport);
}

function copyEmailDraft() {
  const txt = document.getElementById("emailDraftBox")?.textContent || "";
  navigator.clipboard?.writeText(txt);
}

function renderAuditReport(data) {
  lastAuditReport = data;
  const ar = currentLang === "ar";

  setText("mScore", `${data.overall_risk_score ?? 0} / 100`);
  setText("mBreakers", `${data.deal_breakers_triggered ?? 0}`);
  setText("mExposure", data.estimated_financial_exposure || "$0");
  setText("mType", `${data.document_type || "Contract"} • ${data.page_count || 1}p`);
  setText("docMetaBadge", `Doc: ${data.document_type || "Contract"}`);

  const alertBox = document.getElementById("alertBox");
  if (alertBox) {
    alertBox.style.display = (data.deal_breakers_triggered || 0) > 0 ? "block" : "none";
  }

  setText("summaryBox", data.contract_summary || "");

  const missList = document.getElementById("missingList");
  if (missList) {
    missList.innerHTML = (data.missing_protections || [])
      .map(item => `<li>${item}</li>`)
      .join("");
  }

  const findingsList = document.getElementById("findingsList");
  if (findingsList) {
    const risks = (data.detected_risks || []).filter(r => {
      if (currentFilter === "ALL") return true;
      if (currentFilter === "DEAL_BREAKER") return Boolean(r.is_deal_breaker);
      return r.risk_level === currentFilter;
    });

    findingsList.innerHTML = risks.map(r => `
      <div class="risk-item">
        <div class="risk-top">
          <span>${r.clause_title} (${ar ? "صفحة" : "Page"} ${r.page_number})</span>
          <span class="tag">${r.is_deal_breaker ? "DEAL-BREAKER" : r.risk_level}</span>
        </div>
        ${r.deal_breaker_reason ? `<p class="danger-text"><strong>${r.deal_breaker_reason}</strong></p>` : ""}
        <div class="quote-box">"${r.exact_quote}"</div>
        <p>${r.explanation}</p>
        <div class="fix-box">
          <strong>${ar ? "الصياغة البديلة (Redline):" : "Alternative Wording:"}</strong> ${r.alternative_wording}
        </div>
      </div>
    `).join("");
  }

  const rfpBody = document.getElementById("rfpTableBody");
  if (rfpBody) {
    rfpBody.innerHTML = (data.rfp_compliance_matrix || []).map(row => `
      <tr>
        <td>${row.requirement_number}</td>
        <td>${row.client_requirement}</td>
        <td><span class="tag ${row.compliance_status === "Compliant" ? "tag-ok" : ""}">${row.compliance_status}</span></td>
        <td>${row.bidder_response}</td>
      </tr>
    `).join("");
  }

  setText("emailDraftBox", data.negotiation_email_draft || "");
}

function loadSampleAudit() {
  const data = currentLang === "en" ? sampleAuditDataEn : sampleAuditDataAr;
  renderAuditReport(data);
  setText("statusMsg", currentLang === "ar" ? "عرض نموذجي جاهز" : "Sample report ready");
}

async function runAudit() {
  const base = getBaseUrl();
  if (!base) {
    loadSampleAudit();
    setText("statusMsg", currentLang === "ar"
      ? "أدخل رابط Backend Base URL بالأعلى للتدقيق الحي — يتم عرض المعاينة الآن"
      : "Enter Backend URL above for live audit — showing preview");
    return;
  }
  if (!auditFile) {
    setText("statusMsg", currentLang === "ar" ? "يرجى اختيار ملف PDF أولاً." : "Please select a PDF file first.");
    return;
  }

  setText("statusMsg", currentLang === "ar" ? "جاري التدقيق الشامل..." : "Running full audit...");
  try {
    const fd = new FormData();
    fd.append("file", auditFile);
    fd.append("deal_breakers", document.getElementById("dealBreakers").value);
    fd.append("company_playbook", document.getElementById("playbook").value);
    fd.append("custom_rules", document.getElementById("customRules").value);
    fd.append("enable_pii_masking", document.getElementById("piiToggle").checked);
    fd.append("custom_pii_terms_raw", document.getElementById("customPii").value);
    appendCommonFields(fd);

    const res = await fetch(`${base}/audit`, { method: "POST", body: fd });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    renderAuditReport(data);
    setText("statusMsg", currentLang === "ar" ? "تم التدقيق المباشر بنجاح." : "Live audit completed.");
    setText("connStatus", currentLang === "ar" ? "● متصل بالخادم المباشر" : "● Connected");
  } catch (err) {
    setText("statusMsg", "Error: " + err.message);
  }
}

async function exportReport(fmt) {
  const base = getBaseUrl();
  if (!base || !lastAuditReport) {
    setText("statusMsg", currentLang === "ar"
      ? "يتطلب التصدير ربط Backend Base URL وإجراء تدقيق أولاً."
      : "Export requires a connected Backend URL and an audit report.");
    return;
  }
  try {
    const fname = encodeURIComponent(lastAuditReport.filename || "contract");
    const res = await fetch(`${base}/export/${fmt}?filename=${fname}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lastAuditReport)
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fmt === "excel" ? "Risk_Matrix.xlsx" : (fmt === "redline" ? "Redline_Counter_Proposal.docx" : "Audit_Report.docx");
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    setText("statusMsg", "Export error: " + err.message);
  }
}

function loadSampleCompare() {
  activeDemoSection = "compare";
  const ar = currentLang === "ar";
  setText("mImpScore", "76 / 100");
  setText("mVerdict", ar ? "يتطلب تفاوضاً إضافياً" : "Requires Further Negotiation");
  setText("compSummaryBox", ar
    ? "تمت الاستجابة لتعديل سقف المسؤولية المالية بنجاح، لكن الطرف الآخر أضاف شرط تجديد تلقائي صامت لمدة 24 شهراً في البند 14."
    : "Liability cap was improved, but the counterparty added a silent 24-month auto-renewal clause in Section 14.");
  document.getElementById("compChangesList").innerHTML = ar
    ? `
      <div class="risk-item" style="border-inline-start-color: var(--ok);">
        <div class="risk-top"><span>سقف المسؤولية (البند 9.2)</span><span class="tag tag-ok">محسّن / مقبول</span></div>
        <p>تم تحديد سقف التعويض بـ 1x قيمة العقد السنوية بدلاً من المسؤولية غير المحدودة.</p>
      </div>
      <div class="risk-item">
        <div class="risk-top"><span>التجديد التلقائي (البند 14)</span><span class="tag">خطر جديد مضاف</span></div>
        <p>تمت إضافة فقرة تجدد العقد تلقائياً لسنتين ما لم يُرسل إشعار قبل 90 يوماً.</p>
      </div>
    `
    : `
      <div class="risk-item" style="border-inline-start-color: var(--ok);">
        <div class="risk-top"><span>Liability Cap (Clause 9.2)</span><span class="tag tag-ok">Improved / Accepted</span></div>
        <p>Liability cap is now set to 1x annual contract fees instead of uncapped exposure.</p>
      </div>
      <div class="risk-item">
        <div class="risk-top"><span>Auto-Renewal (Clause 14)</span><span class="tag">New Hidden Risk Added</span></div>
        <p>A new clause automatically renews the agreement for two years unless notice is sent 90 days prior.</p>
      </div>
    `;
}

async function runCompare() {
  const base = getBaseUrl();
  const f1 = document.getElementById("origPdfInput").files[0];
  const f2 = document.getElementById("revPdfInput").files[0];
  if (!base || !f1 || !f2) {
    loadSampleCompare();
    setText("compStatus", currentLang === "ar" ? "عرض معاينة (اربط الخادم واختر الملفين للمقارنة الحية)" : "Preview loaded");
    return;
  }
  setText("compStatus", currentLang === "ar" ? "جاري مقارنة النسختين..." : "Comparing versions...");
  try {
    const fd = new FormData();
    fd.append("original_file", f1);
    fd.append("revised_file", f2);
    fd.append("use_quick_diff", document.getElementById("quickDiffToggle").checked);
    appendCommonFields(fd);
    const res = await fetch(`${base}/compare`, { method: "POST", body: fd });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    setText("mImpScore", `${data.overall_improvement_score} / 100`);
    setText("mVerdict", data.final_recommendation);
    setText("compSummaryBox", data.executive_comparison_summary);
    const wrap = document.getElementById("compChangesList");
    wrap.innerHTML = "";
    (data.changes_breakdown || []).forEach(c => {
      const div = document.createElement("div");
      div.className = "risk-item";
      div.innerHTML = `
        <div class="risk-top"><span>${c.clause_topic}</span><span class="tag">${c.change_status}</span></div>
        <p><strong>${currentLang === "ar" ? "الأصل:" : "Original:"}</strong> ${c.original_text_summary}</p>
        <p><strong>${currentLang === "ar" ? "التعديل:" : "Revised:"}</strong> ${c.revised_text_summary}</p>
        <div class="fix-box">${c.risk_impact}</div>
      `;
      wrap.appendChild(div);
    });
    setText("compStatus", currentLang === "ar" ? "اكتملت المقارنة." : "Comparison complete.");
  } catch (err) {
    setText("compStatus", "Error: " + err.message);
  }
}

function loadSampleAsk() {
  activeDemoSection = "ask";
  setText("askAnswerBox", currentLang === "ar"
    ? "وفقاً للبند 11.3 [PAGE 6]، يحق لأي طرف إنهاء العقد دون سبب بشرط تقديم إشعار خطي مسبق قبل 30 يوماً، مع استحقاق المزود لكافة الدفعات عن الأعمال المنجزة حتى تاريخ الإنهاء."
    : "Under Clause 11.3 [PAGE 6], either party may terminate without cause upon 30 days' prior written notice, with payment due for all work performed up to termination.");
}

async function runAsk() {
  const base = getBaseUrl();
  const f = document.getElementById("askPdfInput").files[0];
  const q = document.getElementById("askQuestionInput").value.trim();
  if (!base || !f || !q) {
    loadSampleAsk();
    return;
  }
  setText("askStatus", currentLang === "ar" ? "جاري استخراج الإجابة..." : "Querying contract...");
  try {
    const fd = new FormData();
    fd.append("file", f);
    fd.append("question", q);
    appendCommonFields(fd);
    const res = await fetch(`${base}/ask`, { method: "POST", body: fd });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    setText("askAnswerBox", data.answer);
    setText("askStatus", currentLang === "ar" ? "تمت الإجابة." : "Answered.");
  } catch (err) {
    setText("askStatus", "Error: " + err.message);
  }
}

function loadSampleTimeline() {
  activeDemoSection = "timeline";
  const ar = currentLang === "ar";
  setText("tlSummaryBox", ar
    ? "الحالة العامة: انخفض مؤشر المخاطر من 88 في المسودة الأولى إلى 42 في المسودة الثانية. يُنصح بالتمسك بتعديل الملكية الفكرية قبل التوقيع النهائي."
    : "Overall Status: Risk score dropped from 88 in Draft V1 to 42 in Draft V2. Hold firm on IP ownership before final execution.");
  document.getElementById("tlRoundsList").innerHTML = ar
    ? `
      <div class="risk-item">
        <div class="risk-top"><span>الجولة 1 — Draft_V1.pdf</span><span class="tag">المخاطر: 88 / 100</span></div>
        <p>المسودة الأولية من العميل وتحتوي على مسؤولية غير محدودة وتنازل كامل عن الملكية الفكرية.</p>
      </div>
      <div class="risk-item" style="border-inline-start-color: var(--ok);">
        <div class="risk-top"><span>الجولة 2 — Draft_V2_Redlined.pdf</span><span class="tag tag-ok">المخاطر: 42 / 100</span></div>
        <p>تم قبول تحديد سقف المسؤولية المالية؛ لا يزال بند الملكية الفكرية بحاجة لتوضيح نهائي.</p>
      </div>
    `
    : `
      <div class="risk-item">
        <div class="risk-top"><span>Round 1 — Draft_V1.pdf</span><span class="tag">Risk: 88 / 100</span></div>
        <p>Initial counterparty draft containing uncapped liability and full IP assignment.</p>
      </div>
      <div class="risk-item" style="border-inline-start-color: var(--ok);">
        <div class="risk-top"><span>Round 2 — Draft_V2_Redlined.pdf</span><span class="tag tag-ok">Risk: 42 / 100</span></div>
        <p>Liability cap was accepted; IP ownership still requires final clarification.</p>
      </div>
    `;
}

async function runTimeline() {
  const base = getBaseUrl();
  const files = document.getElementById("tlPdfInput").files;
  if (!base || files.length < 2) {
    loadSampleTimeline();
    return;
  }
  setText("tlStatus", currentLang === "ar" ? "جاري تحليل الجولات..." : "Analyzing rounds...");
  try {
    const fd = new FormData();
    for (const f of files) fd.append("files", f);
    appendCommonFields(fd);
    const res = await fetch(`${base}/timeline`, { method: "POST", body: fd });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    setText("tlSummaryBox", `${data.timeline_summary}\n\n${data.overall_negotiation_verdict}`);
    const wrap = document.getElementById("tlRoundsList");
    wrap.innerHTML = "";
    (data.rounds || []).forEach(r => {
      const div = document.createElement("div");
      div.className = "risk-item";
      div.innerHTML = `
        <div class="risk-top"><span>${currentLang === "ar" ? "الجولة" : "Round"} ${r.round_number} — ${r.version_label}</span><span class="tag">Risk: ${r.round_risk_score} / 100</span></div>
        <p>${r.key_changes_summary}</p>
      `;
      wrap.appendChild(div);
    });
    setText("tlStatus", currentLang === "ar" ? "اكتمل التحليل الزمني." : "Timeline complete.");
  } catch (err) {
    setText("tlStatus", "Error: " + err.message);
  }
}

// التهيئة الأولية
applyUiLanguage();
loadSampleAudit();
loadSampleCompare();
loadSampleAsk();
loadSampleTimeline();
        
