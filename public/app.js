/**
 * SAINIK SAMBAL Client Application.
 * Strictly uses safe DOM creation (createElement + textContent) with zero innerHTML sinks.
 */
(() => {
  'use strict';

  const READINESS_ITEMS = [
    { id: 'zsb-id', text: 'Zila Sainik Board (ZSB) ESM / Dependent / Veer Nari Identity Card' },
    { id: 'ppo-copy', text: 'Updated e-PPO / Discharge Book Copy (with spouse/family name endorsed)' },
    { id: 'echs-card', text: '64 KB ECHS Smart Card for Self & Eligible Dependents' },
    { id: 'jeevan-pramaan', text: 'Annual Digital Life Certificate (Jeevan Pramaan) Status Verified' },
    { id: 'bank-kyc', text: 'Aadhaar-Seeded Joint Bank Mandate & Active Registered Mobile Number' },
    { id: 'nomination', text: 'Insurance / AFGIS / Pension Nominee Details Reviewed' },
    { id: 'helplines', text: 'Saved Emergency Helplines (112, Tele-MANAS 14416, SPARSH 1800-180-5325, Cyber 1930)' }
  ];

  const state = {
    lang: 'en',
    fontIndex: 0, // 0: normal, 1: large, 2: xlarge
    highContrast: false,
    geminiApiKey: '', // Kept strictly in RAM for current page session
    lastReadableText: ''
  };

  const els = {
    btnLang: document.getElementById('btn-lang'),
    langLabel: document.getElementById('lang-label'),
    btnFont: document.getElementById('btn-font'),
    fontLabel: document.getElementById('font-label'),
    btnContrast: document.getElementById('btn-contrast'),
    btnGeminiModal: document.getElementById('btn-gemini-modal'),
    geminiDialog: document.getElementById('gemini-dialog'),
    geminiKeyInput: document.getElementById('gemini-key-input'),
    btnSaveGemini: document.getElementById('btn-save-gemini'),
    btnClearGemini: document.getElementById('btn-clear-gemini'),
    engineStatusPill: document.getElementById('engine-status-pill'),
    tabs: [...document.querySelectorAll('[role="tab"]')],
    panels: [...document.querySelectorAll('[role="tabpanel"]')],
    copilotForm: document.getElementById('copilot-form'),
    selectBranch: document.getElementById('select-branch'),
    selectBeneficiary: document.getElementById('select-beneficiary'),
    copilotQuery: document.getElementById('copilot-query'),
    copilotOutput: document.getElementById('copilot-output'),
    btnVoiceInput: document.getElementById('btn-voice-input'),
    btnReadAloud: document.getElementById('btn-read-aloud'),
    filterCategory: document.getElementById('filter-category'),
    filterSearch: document.getElementById('filter-search'),
    schemesGrid: document.getElementById('schemes-grid'),
    portalsGrid: document.getElementById('portals-grid'),
    readinessList: document.getElementById('readiness-list'),
    readinessPercent: document.getElementById('readiness-percent'),
    readinessBar: document.getElementById('readiness-bar'),
    readinessFill: document.getElementById('readiness-fill'),
    btnResetChecklist: document.getElementById('btn-reset-checklist'),
    draftForm: document.getElementById('draft-form'),
    draftName: document.getElementById('draft-name'),
    draftRelation: document.getElementById('draft-relation'),
    draftTopic: document.getElementById('draft-topic'),
    draftDistrict: document.getElementById('draft-district'),
    draftOutputWrap: document.getElementById('draft-output-wrap'),
    draftOutput: document.getElementById('draft-output'),
    btnCopyDraft: document.getElementById('btn-copy-draft'),
    copyStatus: document.getElementById('copy-status'),
    scamForm: document.getElementById('scam-form'),
    scamInput: document.getElementById('scam-input'),
    scamOutput: document.getElementById('scam-output')
  };

  /** Safe DOM helper to avoid innerHTML completely. */
  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function clearEl(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function applyTranslations() {
    const dict = window.SAINIK_I18N?.[state.lang] || window.SAINIK_I18N.en;
    document.documentElement.lang = state.lang;
    for (const node of document.querySelectorAll('[data-i18n]')) {
      const key = node.getAttribute('data-i18n');
      if (key && dict[key]) {
        node.textContent = dict[key];
      }
    }
    els.langLabel.textContent = state.lang === 'en' ? 'हिन्दी' : 'English';
    els.btnLang.setAttribute('aria-pressed', String(state.lang === 'hi'));
  }

  function activateTab(targetTab) {
    for (const tab of els.tabs) {
      const isSelected = tab === targetTab;
      tab.classList.toggle('active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      const panelId = tab.getAttribute('aria-controls');
      const panel = document.getElementById(panelId);
      if (panel) {
        panel.hidden = !isSelected;
        panel.classList.toggle('active', isSelected);
      }
    }
  }

  function setupAccessibilityAndTabs() {
    els.btnLang.addEventListener('click', () => {
      state.lang = state.lang === 'en' ? 'hi' : 'en';
      applyTranslations();
      loadSchemes();
    });

    els.btnFont.addEventListener('click', () => {
      state.fontIndex = (state.fontIndex + 1) % 3;
      document.documentElement.classList.remove('font-large', 'font-xlarge');
      const labels = ['Normal', 'Large (A+)', 'XL (A++)'];
      if (state.fontIndex === 1) document.documentElement.classList.add('font-large');
      if (state.fontIndex === 2) document.documentElement.classList.add('font-xlarge');
      els.fontLabel.textContent = labels[state.fontIndex];
      els.btnFont.setAttribute('aria-pressed', String(state.fontIndex > 0));
    });

    els.btnContrast.addEventListener('click', () => {
      state.highContrast = !state.highContrast;
      document.documentElement.classList.toggle('high-contrast', state.highContrast);
      els.btnContrast.setAttribute('aria-pressed', String(state.highContrast));
    });

    els.tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', (evt) => {
        if (evt.key === 'ArrowRight' || evt.key === 'ArrowLeft') {
          evt.preventDefault();
          const dir = evt.key === 'ArrowRight' ? 1 : -1;
          const next = els.tabs[(index + dir + els.tabs.length) % els.tabs.length];
          next.focus();
          activateTab(next);
        }
      });
    });

    els.btnGeminiModal.addEventListener('click', () => {
      if (typeof els.geminiDialog.showModal === 'function') {
        els.geminiDialog.showModal();
      }
    });

    els.btnSaveGemini.addEventListener('click', () => {
      state.geminiApiKey = els.geminiKeyInput.value.trim();
      els.engineStatusPill.textContent = state.geminiApiKey
        ? 'Engine: Live Gemini + Grounded RAG'
        : 'Engine: Local Grounded RAG';
      els.geminiDialog.close();
    });

    els.btnClearGemini.addEventListener('click', () => {
      state.geminiApiKey = '';
      els.geminiKeyInput.value = '';
      els.engineStatusPill.textContent = 'Engine: Local Grounded RAG';
      els.geminiDialog.close();
    });
  }

  function renderCopilotResult(data) {
    clearEl(els.copilotOutput);

    // 1. OPSEC & Guardrail Status Banner
    const opsecBanner = createEl(
      'div',
      data.status === 'blocked'
        ? 'alert-banner alert-danger'
        : data.opsec.redactions.length > 0
          ? 'alert-banner alert-warn'
          : 'alert-banner alert-success'
    );
    const opsecTitle = createEl(
      'strong',
      '',
      data.status === 'blocked'
        ? '🛡️ OPSEC / Security Guardrail Activated: '
        : data.opsec.redactions.length > 0
          ? '🛡️ PII & Unit Identifiers Automatically Redacted: '
          : '🛡️ OPSEC Check Passed: '
    );
    opsecBanner.appendChild(opsecTitle);
    opsecBanner.appendChild(createEl('span', '', data.opsec.message));

    if (data.opsec.redactions && data.opsec.redactions.length > 0) {
      const redactedList = data.opsec.redactions.map((r) => `${r.label} (×${r.count})`).join(', ');
      opsecBanner.appendChild(createEl('div', '', `Shielded fields: ${redactedList} | Sanitized prompt: "${data.opsec.sanitizedText}"`));
    }
    els.copilotOutput.appendChild(opsecBanner);

    // 2. Emotional / Crisis Human Escalation Triage (if applicable)
    if (data.triage && data.triage.urgency !== 'STANDARD_GUIDANCE') {
      const triageBox = createEl(
        'div',
        data.triage.urgency === 'IMMEDIATE_HUMAN_ESCALATION' ? 'alert-banner alert-danger' : 'alert-banner alert-warn'
      );
      triageBox.appendChild(createEl('strong', '', '💙 Human Support & Well-being Escalation: '));
      triageBox.appendChild(createEl('p', '', data.triage.empatheticGuidance));
      const hlList = createEl('ul', 'detail-list');
      for (const hl of data.triage.helplines) {
        hlList.appendChild(createEl('li', '', `${hl.name}: ${hl.number} — ${hl.note}`));
      }
      triageBox.appendChild(hlList);
      els.copilotOutput.appendChild(triageBox);
    }

    // 3. Main Answer Card
    const mainCard = createEl('div', 'card');
    const metaRow = createEl('div', 'scheme-meta');
    metaRow.appendChild(createEl('span', 'badge', `Model: ${data.meta.model}`));
    metaRow.appendChild(
      createEl('span', 'badge', `${data.meta.latencyMs} ms${data.meta.cacheHit ? ' (Cache Hit)' : ''}`)
    );
    mainCard.appendChild(metaRow);

    mainCard.appendChild(createEl('h3', 'section-title', data.answer.headline));
    mainCard.appendChild(createEl('p', '', data.answer.summary));

    if (data.answer.aiNarrative) {
      const geminiBox = createEl('div', 'alert-banner');
      geminiBox.appendChild(createEl('strong', '', '✨ Gemini Grounded Guidance:'));
      geminiBox.appendChild(createEl('p', '', data.answer.aiNarrative));
      mainCard.appendChild(geminiBox);
    }

    // Store text for screen-reader / SpeechSynthesis
    state.lastReadableText = `${data.answer.headline}. ${data.answer.summary}`;
    els.btnReadAloud.disabled = !('speechSynthesis' in window);

    // 4. Matched Verified Schemes
    for (const scheme of data.answer.matchedSchemes || []) {
      const sCard = createEl('article', 'scheme-card');
      const sHeader = createEl('div', 'scheme-meta');
      sHeader.appendChild(createEl('h4', 'subsection-title', scheme.title));
      sHeader.appendChild(createEl('span', 'badge', `${scheme.category} • Score ${scheme.relevanceScore}`));
      sCard.appendChild(sHeader);

      sCard.appendChild(createEl('p', 'field-hint', `Authority: ${scheme.authority} | Helpline: ${scheme.helpline}`));

      sCard.appendChild(createEl('strong', '', 'Eligibility Requirements:'));
      const eligUl = createEl('ul', 'detail-list');
      for (const item of scheme.eligibility) eligUl.appendChild(createEl('li', '', item));
      sCard.appendChild(eligUl);

      sCard.appendChild(createEl('strong', '', 'Required Documents:'));
      const docUl = createEl('ul', 'detail-list');
      for (const doc of scheme.documentsRequired) docUl.appendChild(createEl('li', '', doc));
      sCard.appendChild(docUl);

      sCard.appendChild(createEl('strong', '', 'Step-by-Step Procedure:'));
      const stepOl = createEl('ol', 'detail-list');
      for (const st of scheme.steps) stepOl.appendChild(createEl('li', '', st));
      sCard.appendChild(stepOl);

      const link = createEl('a', 'official-link', `Visit Official Portal (${scheme.officialUrl})`);
      link.href = scheme.officialUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      sCard.appendChild(link);

      mainCard.appendChild(sCard);
    }

    // 5. Prompt Engineering & RAG Transparency Inspector
    if (data.promptTransparency) {
      const details = createEl('details', 'transparency-details');
      details.appendChild(
        createEl(
          'summary',
          '',
          `Prompt Engineering & Trusted-RAG Inspector (${data.promptTransparency.retrievedSourcesCount} sources grounded)`
        )
      );
      details.appendChild(createEl('p', 'field-hint', `Status: ${data.promptTransparency.geminiStatus}`));
      details.appendChild(createEl('pre', 'pre-box', data.promptTransparency.systemPrompt));
      mainCard.appendChild(details);
    }

    // 6. Mandatory Authority Disclaimer
    const disc = createEl('p', 'field-hint', data.answer.disclaimer);
    mainCard.appendChild(disc);

    els.copilotOutput.appendChild(mainCard);
  }

  async function handleCopilotSubmit(evt) {
    evt.preventDefault();
    const query = els.copilotQuery.value.trim();
    if (query.length < 2) {
      clearEl(els.copilotOutput);
      els.copilotOutput.appendChild(createEl('div', 'alert-banner alert-warn', 'Please enter at least 2 characters for your question.'));
      return;
    }

    clearEl(els.copilotOutput);
    els.copilotOutput.appendChild(createEl('div', 'alert-banner', 'Running OPSEC shield & searching verified defence welfare portals...'));

    const headers = { 'Content-Type': 'application/json' };
    if (state.geminiApiKey) {
      headers['x-gemini-api-key'] = state.geminiApiKey;
    }

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query,
          lang: state.lang,
          branch: els.selectBranch.value,
          beneficiary: els.selectBeneficiary.value
        })
      });
      const data = await res.json();
      if (!res.ok) {
        clearEl(els.copilotOutput);
        els.copilotOutput.appendChild(createEl('div', 'alert-banner alert-danger', data.error || 'Request failed.'));
        return;
      }
      renderCopilotResult(data);
    } catch {
      clearEl(els.copilotOutput);
      els.copilotOutput.appendChild(createEl('div', 'alert-banner alert-danger', 'Network error reaching SAINIK SAMBAL server.'));
    }
  }

  function setupVoiceControls() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      els.btnVoiceInput.disabled = true;
      els.btnVoiceInput.title = 'Voice input not supported in this browser';
    } else {
      els.btnVoiceInput.addEventListener('click', () => {
        const rec = new SpeechRec();
        rec.lang = state.lang === 'hi' ? 'hi-IN' : 'en-IN';
        rec.interimResults = false;
        rec.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript || '';
          if (transcript) {
            els.copilotQuery.value = transcript;
          }
        };
        rec.start();
      });
    }

    els.btnReadAloud.addEventListener('click', () => {
      if (!('speechSynthesis' in window) || !state.lastReadableText) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(state.lastReadableText);
      utter.lang = state.lang === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utter);
    });
  }

  async function loadSchemes() {
    const params = new URLSearchParams({
      category: els.filterCategory.value,
      q: els.filterSearch.value.trim()
    });
    try {
      const res = await fetch(`/api/schemes?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        clearEl(els.schemesGrid);
        els.schemesGrid.appendChild(createEl('div', 'alert-banner alert-danger', data.error || 'Unable to load schemes.'));
        return;
      }

      clearEl(els.schemesGrid);
      if (data.schemes.length === 0) {
        els.schemesGrid.appendChild(createEl('p', '', 'No matching schemes found. Try clearing your filter.'));
      } else {
        for (const s of data.schemes) {
          const card = createEl('article', 'scheme-card');
          const top = createEl('div', 'scheme-meta');
          top.appendChild(createEl('h3', 'subsection-title', s.title[state.lang] || s.title.en));
          top.appendChild(createEl('span', 'badge', s.category));
          card.appendChild(top);
          card.appendChild(createEl('p', '', s.benefitSummary[state.lang] || s.benefitSummary.en));
          card.appendChild(createEl('p', 'field-hint', `Authority: ${s.authority} • Helpline: ${s.helpline}`));
          const link = createEl('a', 'official-link', 'Official Portal');
          link.href = s.officialUrl;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          card.appendChild(link);
          els.schemesGrid.appendChild(card);
        }
      }

      clearEl(els.portalsGrid);
      for (const p of data.officialPortals || []) {
        const pCard = createEl('article', 'portal-card');
        pCard.appendChild(createEl('span', 'badge', p.category));
        pCard.appendChild(createEl('h4', 'subsection-title', p.name));
        pCard.appendChild(createEl('p', '', p.description));
        const link = createEl('a', 'official-link', p.url);
        link.href = p.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        pCard.appendChild(link);
        els.portalsGrid.appendChild(pCard);
      }
    } catch {
      clearEl(els.schemesGrid);
      els.schemesGrid.appendChild(createEl('div', 'alert-banner alert-danger', 'Error loading schemes.'));
    }
  }

  function setupReadinessVault() {
    const STORAGE_KEY = 'sainik_sambal_readiness_v1';
    let checkedSet;
    try {
      checkedSet = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
    } catch {
      checkedSet = new Set();
    }

    function renderChecklist() {
      clearEl(els.readinessList);
      for (const item of READINESS_ITEMS) {
        const li = createEl('li');
        const cb = createEl('input');
        cb.type = 'checkbox';
        cb.id = `chk-${item.id}`;
        cb.checked = checkedSet.has(item.id);
        cb.addEventListener('change', () => {
          if (cb.checked) checkedSet.add(item.id);
          else checkedSet.delete(item.id);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify([...checkedSet]));
          } catch {
            // Ignore storage quota errors
          }
          updateProgress();
        });
        const label = createEl('label', '', item.text);
        label.htmlFor = cb.id;
        li.appendChild(cb);
        li.appendChild(label);
        els.readinessList.appendChild(li);
      }
      updateProgress();
    }

    function updateProgress() {
      const pct = Math.round((checkedSet.size / READINESS_ITEMS.length) * 100);
      els.readinessPercent.textContent = `${pct}% (${checkedSet.size}/${READINESS_ITEMS.length})`;
      els.readinessBar.setAttribute('aria-valuenow', String(pct));
      els.readinessFill.style.width = `${pct}%`;
    }

    els.btnResetChecklist.addEventListener('click', () => {
      checkedSet.clear();
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
      renderChecklist();
    });

    renderChecklist();
  }

  function setupDraftAndKavach() {
    els.draftForm.addEventListener('submit', async (evt) => {
      evt.preventDefault();
      try {
        const res = await fetch('/api/draft-letter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            applicantName: els.draftName.value,
            relation: els.draftRelation.value,
            topic: els.draftTopic.value,
            district: els.draftDistrict.value
          })
        });
        const data = await res.json();
        if (!res.ok) {
          els.draftOutputWrap.hidden = false;
          els.draftOutput.value = data.error || 'Could not generate draft.';
          return;
        }
        els.draftOutputWrap.hidden = false;
        els.draftOutput.value = data.draft;
      } catch {
        els.draftOutputWrap.hidden = false;
        els.draftOutput.value = 'Network error generating draft.';
      }
    });

    els.btnCopyDraft.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(els.draftOutput.value);
        els.copyStatus.textContent = 'Copied!';
      } catch {
        els.draftOutput.select();
        els.copyStatus.textContent = 'Selected for copy.';
      }
    });

    for (const btn of document.querySelectorAll('[data-scam]')) {
      btn.addEventListener('click', () => {
        els.scamInput.value = btn.getAttribute('data-scam') || '';
      });
    }

    els.scamForm.addEventListener('submit', async (evt) => {
      evt.preventDefault();
      clearEl(els.scamOutput);
      try {
        const res = await fetch('/api/scam-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: els.scamInput.value })
        });
        const data = await res.json();
        if (!res.ok) {
          els.scamOutput.appendChild(createEl('div', 'alert-banner alert-danger', data.error || 'Analysis failed.'));
          return;
        }

        const card = createEl('div', 'card');
        const bannerClass =
          data.riskLevel === 'HIGH'
            ? 'alert-banner alert-danger'
            : data.riskLevel === 'MEDIUM'
              ? 'alert-banner alert-warn'
              : 'alert-banner alert-success';
        const banner = createEl('div', bannerClass);
        banner.appendChild(createEl('strong', '', `Risk Level: ${data.riskLevel} (${data.riskScore}/100) — `));
        banner.appendChild(createEl('span', '', data.verdict));
        card.appendChild(banner);

        if (data.findings && data.findings.length > 0) {
          card.appendChild(createEl('h3', 'subsection-title', 'Detected Red Flags'));
          const ul = createEl('ul', 'detail-list');
          for (const f of data.findings) {
            ul.appendChild(createEl('li', '', `[${f.severity.toUpperCase()}] ${f.label}: ${f.explanation}`));
          }
          card.appendChild(ul);
        }

        card.appendChild(createEl('h3', 'subsection-title', 'Recommended Safe Actions'));
        const safeUl = createEl('ul', 'detail-list');
        for (const s of data.safeActions || []) {
          safeUl.appendChild(createEl('li', '', s));
        }
        card.appendChild(safeUl);
        els.scamOutput.appendChild(card);
      } catch {
        els.scamOutput.appendChild(createEl('div', 'alert-banner alert-danger', 'Network error checking message.'));
      }
    });
  }

  function init() {
    for (const btn of document.querySelectorAll('[data-prompt]')) {
      btn.addEventListener('click', () => {
        els.copilotQuery.value = btn.getAttribute('data-prompt') || '';
        els.copilotQuery.focus();
      });
    }

    els.copilotForm.addEventListener('submit', handleCopilotSubmit);
    els.filterCategory.addEventListener('change', loadSchemes);
    els.filterSearch.addEventListener('input', loadSchemes);

    setupAccessibilityAndTabs();
    setupVoiceControls();
    setupReadinessVault();
    setupDraftAndKavach();
    applyTranslations();
    loadSchemes();
  }

  init();
})();
