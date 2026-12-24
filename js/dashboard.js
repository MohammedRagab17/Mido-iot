/* ==========================================================================
   MIDO | Internet of Things — Dashboard & Interactive Visualizations
   ========================================================================== */

window.MIDO_DASHBOARD = {
  render(container) {
    const lectures = window.MIDO_DATA.lectures;
    const totalEssays = lectures.reduce((s, l) => s + l.essayQuestions.length, 0);
    const totalMcqs = lectures.reduce((s, l) => s + l.mcqQuestions.length, 0);
    const totalQs = totalEssays + totalMcqs;
    const totalRev = lectures.reduce((s, l) => s + l.revisionTable.length, 0);
    const masteredCount = window.MIDO_STORE.data.mastered.length;
    const totalItems = totalQs + totalRev;
    const masteryPct = totalItems ? Math.round((masteredCount / totalItems) * 100) : 0;

    const maxLecQs = Math.max(...lectures.map(l => l.essayQuestions.length + l.mcqQuestions.length));
    const recentIds = window.MIDO_STORE.data.recentLectures;
    const recentLectures = recentIds.map(id => lectures.find(l => l.id === id)).filter(Boolean);

    const ringRadius = 46;
    const ringCirc = 2 * Math.PI * ringRadius;
    const ringOffset = ringCirc - (masteryPct / 100) * ringCirc;

    container.innerHTML = `
      <div class="view-enter">
        <!-- Hero Welcome -->
        <section class="hero-card">
          <div class="hero-grid">
            <div>
              <div class="hero-eyebrow">IoT Knowledge Platform · 8 Verified Sheets</div>
              <h1 class="hero-title">Welcome to <span>MIDO | Internet of Things</span></h1>
              <p class="hero-desc">
                An interactive engineering hub built directly from your uploaded IoT lecture sheets—covering fundamentals, 3- & 5-layer architectures, gateways, MQTT, device lifecycle, cloud/edge/fog computing, real-world applications, and AIoT future trends.
              </p>
              <div class="hero-actions">
                <button class="chip-btn primary" onclick="MIDO_APP.navigate('quiz')">${window.MIDO_ICONS.quiz} Start MCQ Quiz (${totalMcqs})</button>
                <button class="chip-btn" onclick="MIDO_APP.navigate('flashcards')">${window.MIDO_ICONS.cards} 3D Flashcards</button>
                <button class="chip-btn" onclick="MIDO_APP.navigate('revision')">${window.MIDO_ICONS.table} Revision Tables (${totalRev})</button>
              </div>
            </div>
            <div class="hero-badge-grid">
              <div class="hero-mini-stat">
                <div class="hero-mini-val">${lectures.length}</div>
                <div class="hero-mini-lbl">Lecture Sheets</div>
              </div>
              <div class="hero-mini-stat">
                <div class="hero-mini-val">${totalQs}</div>
                <div class="hero-mini-lbl">Total Questions</div>
              </div>
              <div class="hero-mini-stat">
                <div class="hero-mini-val">${totalMcqs}</div>
                <div class="hero-mini-lbl">Quiz MCQs</div>
              </div>
              <div class="hero-mini-stat">
                <div class="hero-mini-val">${masteryPct}%</div>
                <div class="hero-mini-lbl">Your Mastery</div>
              </div>
            </div>
          </div>
        </section>

        <!-- KPI Row -->
        <section class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-top"><span class="kpi-label">Essay & Short-Answer</span><div class="kpi-icon-wrap">${window.MIDO_ICONS.book}</div></div>
            <div class="kpi-value">${totalEssays}</div>
            <div class="kpi-sub">Across all 8 uploaded DOCX sheets</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-top"><span class="kpi-label">Multiple-Choice</span><div class="kpi-icon-wrap" style="background:rgba(99,102,241,0.16);color:#818CF8;">${window.MIDO_ICONS.quiz}</div></div>
            <div class="kpi-value">${totalMcqs}</div>
            <div class="kpi-sub">Lectures 6, 7, 8 & 9 ready for Quiz Mode</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-top"><span class="kpi-label">Revision Terms</span><div class="kpi-icon-wrap" style="background:rgba(16,185,129,0.16);color:#34D399;">${window.MIDO_ICONS.table}</div></div>
            <div class="kpi-value">${totalRev}</div>
            <div class="kpi-sub">12 terms (L6) + 15 exam topics (L9)</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-top"><span class="kpi-label">Bookmarks Saved</span><div class="kpi-icon-wrap" style="background:rgba(245,158,11,0.16);color:#FBBF24;">${window.MIDO_ICONS.bookmark}</div></div>
            <div class="kpi-value">${window.MIDO_STORE.data.bookmarks.length}</div>
            <div class="kpi-sub">Stored locally in your browser</div>
          </div>
        </section>

        <!-- Analytics Split -->
        <section class="dashboard-split">
          <div class="panel">
            <div class="section-header" style="margin-bottom:14px;">
              <div>
                <h2 class="section-title" style="font-size:1.06rem;">Questions per Lecture Sheet</h2>
                <p class="section-subtitle">Click any bar to open that lecture directly.</p>
              </div>
            </div>
            ${lectures.map(l => {
              const ePct = (l.essayQuestions.length / maxLecQs) * 100;
              const mPct = (l.mcqQuestions.length / maxLecQs) * 100;
              const tot = l.essayQuestions.length + l.mcqQuestions.length;
              return `
                <div class="chart-bar-row" onclick="MIDO_APP.navigate('lecture','${l.id}')" title="${MIDO_UI.esc(l.title)}: ${l.essayQuestions.length} Essay, ${l.mcqQuestions.length} MCQ">
                  <span class="chart-bar-label">${l.code}</span>
                  <div class="chart-bar-track">
                    <div class="chart-seg essay" style="width:${ePct}%"></div>
                    <div class="chart-seg mcq" style="width:${mPct}%"></div>
                  </div>
                  <span class="chart-bar-val">${tot} Qs</span>
                </div>
              `;
            }).join("")}
            <div class="chart-legend">
              <span><span class="legend-dot" style="background:#06B6D4;"></span>Essay / Short-Answer (${totalEssays})</span>
              <span><span class="legend-dot" style="background:#6366F1;"></span>Multiple-Choice (${totalMcqs})</span>
            </div>
          </div>

          <div class="panel" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
            <h2 class="section-title" style="font-size:1.06rem;margin-bottom:4px;">Study Readiness</h2>
            <p class="section-subtitle" style="margin-bottom:16px;">${masteredCount} of ${totalItems} total items mastered</p>
            <svg width="118" height="118" viewBox="0 0 118 118">
              <circle cx="59" cy="59" r="${ringRadius}" fill="none" stroke="rgba(148,163,184,0.2)" stroke-width="9"/>
              <circle cx="59" cy="59" r="${ringRadius}" fill="none" stroke="url(#midoRingGrad)" stroke-width="9"
                stroke-dasharray="${ringCirc}" stroke-dashoffset="${ringOffset}" stroke-linecap="round" transform="rotate(-90 59 59)"/>
              <defs>
                <linearGradient id="midoRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#06B6D4"/>
                  <stop offset="100%" stop-color="#6366F1"/>
                </linearGradient>
              </defs>
              <text x="59" y="64" text-anchor="middle" fill="currentColor" font-size="22" font-weight="800" font-family="var(--font-mono)">${masteryPct}%</text>
            </svg>
            <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap;justify-content:center;">
              <button class="chip-btn" onclick="MIDO_APP.navigate('bookmarks')">View Progress</button>
              <button class="chip-btn" onclick="MIDO_UI.exportRevisionCSV()">${window.MIDO_ICONS.download} CSV</button>
            </div>
          </div>
        </section>

        ${recentLectures.length ? `
          <section style="margin-bottom:24px;">
            <div class="section-header">
              <h2 class="section-title">Recently Accessed</h2>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              ${recentLectures.map(l => `
                <button class="chip-btn" onclick="MIDO_APP.navigate('lecture','${l.id}')">
                  <span style="color:${l.color};font-family:var(--font-mono);font-weight:700;">${l.code}</span> ${MIDO_UI.esc(l.title)}
                </button>
              `).join("")}
            </div>
          </section>
        ` : ""}

        <!-- Lecture Cards Grid -->
        <section>
          <div class="section-header">
            <div>
              <h2 class="section-title">All Uploaded Lecture Sheets</h2>
              <p class="section-subtitle">Click any card to explore structured Q&A, MCQ practice, and revision tables.</p>
            </div>
          </div>
          <div class="lecture-grid">
            ${lectures.map(l => {
              const allIds = [...l.essayQuestions.map(x => x.id), ...l.mcqQuestions.map(x => x.id), ...l.revisionTable.map(x => x.id)];
              const done = allIds.filter(id => window.MIDO_STORE.isMastered(id)).length;
              const pct = allIds.length ? Math.round((done / allIds.length) * 100) : 0;
              return `
                <article class="lecture-card" onclick="MIDO_APP.navigate('lecture','${l.id}')">
                  <div class="lc-stripe" style="background:${l.color};"></div>
                  <div class="lc-header">
                    <span class="lc-code" style="background:${l.color}22;color:${l.color};">${l.code}</span>
                    <span class="lc-cat">${MIDO_UI.esc(l.category)}</span>
                  </div>
                  <h3 class="lc-title">${MIDO_UI.esc(l.title)}</h3>
                  <p class="lc-sub">${MIDO_UI.esc(l.subtitle)}</p>
                  <div class="lc-badges">
                    <span class="badge cyan">${l.essayQuestions.length} Essay</span>
                    ${l.mcqQuestions.length ? `<span class="badge indigo">${l.mcqQuestions.length} MCQ</span>` : ""}
                    ${l.revisionTable.length ? `<span class="badge emerald">${l.revisionTable.length} Terms</span>` : ""}
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <div class="lc-footer">
                    <span>${MIDO_UI.esc(l.sourceFile)}</span>
                    <strong>${pct}%</strong>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </section>
      </div>
    `;
  }
};
