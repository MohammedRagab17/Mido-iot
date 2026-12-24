/* ==========================================================================
   MIDO | Internet of Things — Main Application Controller & Router
   ========================================================================== */

window.MIDO_APP = {
  currentView: "dashboard",
  currentLectureId: null,
  lectureTab: "all",
  revisionSortAsc: true,
  revisionQuery: "",

  init() {
    window.MIDO_STORE.load();
    this.applyTheme(window.MIDO_STORE.data.theme || "dark");
    this.renderSidebar();
    this.updateProgressUI();
    this.bindGlobalEvents();
    this.navigate("dashboard");

    setTimeout(() => {
      document.getElementById("loading-screen")?.classList.add("hidden");
    }, 450);
  },

  getAllItems() {
    const items = [];
    window.MIDO_DATA.lectures.forEach(l => {
      l.essayQuestions.forEach(q => items.push({ ...q, lectureCode: l.code, lectureTitle: l.title }));
      l.mcqQuestions.forEach(q => items.push({ ...q, lectureCode: l.code, lectureTitle: l.title }));
      l.revisionTable.forEach(r => items.push({
        id: r.id,
        lectureId: l.id,
        lectureCode: l.code,
        lectureTitle: l.title,
        num: "TERM",
        type: "revision",
        question: r.term,
        answer: r.points,
        tags: ["Revision"]
      }));
    });
    return items;
  },

  applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    window.MIDO_STORE.data.theme = theme;
    window.MIDO_STORE.save();
    const btn = document.getElementById("theme-toggle-btn");
    if (btn) btn.innerHTML = theme === "dark" ? window.MIDO_ICONS.sun : window.MIDO_ICONS.moon;
  },

  toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = cur === "dark" ? "light" : "dark";
    this.applyTheme(next);
    window.MIDO_UI.toast(`Switched to ${next} mode`, "info");
  },

  renderSidebar() {
    const nav = document.getElementById("sidebar-nav");
    if (!nav) return;
    const lectures = window.MIDO_DATA.lectures;
    nav.innerHTML = `
      <div class="nav-section-label">Platform</div>
      <button class="nav-item" data-nav="dashboard" title="Dashboard" onclick="MIDO_APP.navigate('dashboard')">
        <span class="nav-icon">${window.MIDO_ICONS.home}</span><span class="nav-label">Dashboard</span>
      </button>
      <button class="nav-item" data-nav="search" title="Smart Search" onclick="MIDO_APP.navigate('search')">
        <span class="nav-icon">${window.MIDO_ICONS.search}</span><span class="nav-label">Smart Search</span>
      </button>

      <div class="nav-section-label">Study Modes</div>
      <button class="nav-item" data-nav="quiz" title="Quiz Arena (36)" onclick="MIDO_APP.navigate('quiz')">
        <span class="nav-icon">${window.MIDO_ICONS.quiz}</span><span class="nav-label">Quiz Arena</span><span class="nav-badge">36</span>
      </button>
      <button class="nav-item" data-nav="flashcards" title="3D Flashcards" onclick="MIDO_APP.navigate('flashcards')">
        <span class="nav-icon">${window.MIDO_ICONS.cards}</span><span class="nav-label">3D Flashcards</span>
      </button>
      <button class="nav-item" data-nav="revision" title="Revision Hub (27)" onclick="MIDO_APP.navigate('revision')">
        <span class="nav-icon">${window.MIDO_ICONS.table}</span><span class="nav-label">Revision Hub</span><span class="nav-badge">27</span>
      </button>
      <button class="nav-item" data-nav="bookmarks" title="Bookmarks & Progress" onclick="MIDO_APP.navigate('bookmarks')">
        <span class="nav-icon">${window.MIDO_ICONS.bookmark}</span><span class="nav-label">Bookmarks & Progress</span><span class="nav-badge" id="nav-bm-count">0</span>
      </button>

      <div class="nav-section-label">Lecture Sheets (8)</div>
      ${lectures.map(l => `
        <button class="nav-item" data-nav="lecture:${l.id}" title="${l.code} · ${window.MIDO_UI.esc(l.title)}" onclick="MIDO_APP.navigate('lecture','${l.id}')">
          <span class="nav-icon" style="color:${l.color};">${window.MIDO_ICONS[l.icon] || window.MIDO_ICONS.book}</span>
          <span class="nav-label">${l.code} · ${window.MIDO_UI.esc(l.title)}</span>
          <span class="nav-badge">${l.essayQuestions.length + l.mcqQuestions.length}</span>
        </button>
      `).join("")}
    `;
  },

  updateActiveNav() {
    const key = this.currentView === "lecture" ? `lecture:${this.currentLectureId}` : this.currentView;
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-nav") === key);
    });
  },

  updateProgressUI() {
    const total = this.getAllItems().length;
    const done = window.MIDO_STORE.data.mastered.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const bm = window.MIDO_STORE.data.bookmarks.length;

    const pctEl = document.getElementById("sf-pct");
    const fillEl = document.getElementById("sf-fill");
    const subEl = document.getElementById("sf-sub");
    const bmEl = document.getElementById("nav-bm-count");
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (subEl) subEl.textContent = `${done} of ${total} items mastered`;
    if (bmEl) bmEl.textContent = String(bm);
  },

  navigate(view, lectureId = null) {
    this.currentView = view;
    this.currentLectureId = lectureId;
    this.lectureTab = "all";
    this.updateActiveNav();
    this.closeMobileSidebar();

    const container = document.getElementById("view-container");
    if (!container) return;

    if (view === "dashboard") window.MIDO_DASHBOARD.render(container);
    else if (view === "lecture") this.renderLecture(container, lectureId);
    else if (view === "search") window.MIDO_SEARCH.renderView(container);
    else if (view === "quiz") window.MIDO_QUIZ.renderSetup(container);
    else if (view === "flashcards") window.MIDO_FLASH.render(container, "all");
    else if (view === "revision") this.renderRevisionHub(container);
    else if (view === "bookmarks") this.renderBookmarks(container);

    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  renderQACard(item, startOpen = false, highlightQuery = "") {
    const bm = window.MIDO_STORE.isBookmarked(item.id);
    const ms = window.MIDO_STORE.isMastered(item.id);
    const qHtml = window.MIDO_UI.highlight(item.question, highlightQuery);
    const aHtml = window.MIDO_UI.highlight(item.answer, highlightQuery);
    const copyPayload = `${item.question}\n\nAnswer: ${item.answer}`.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n");

    const optionsHtml = item.options ? `
      <div class="qa-options-grid">
        ${item.options.map(o => `
          <div class="qa-opt ${o.key === item.correct ? "correct" : ""}">
            <span class="qa-opt-key">${o.key}.</span>
            <span>${window.MIDO_UI.highlight(o.text, highlightQuery)}</span>
          </div>
        `).join("")}
      </div>
    ` : "";

    return `
      <div class="qa-card ${startOpen ? "open" : ""} ${ms ? "mastered" : ""}" id="card-${item.id}">
        <div class="qa-head" role="button" tabindex="0" onclick="this.closest('.qa-card').classList.toggle('open')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.closest('.qa-card').classList.toggle('open');}">
          <div class="qa-head-left">
            <span class="qa-num">${window.MIDO_UI.esc(item.lectureCode ? item.lectureCode + " · " : "")}${window.MIDO_UI.esc(item.num)}</span>
            <div class="qa-question">${qHtml}</div>
          </div>
          <div class="qa-actions-inline" onclick="event.stopPropagation()">
            <button type="button" class="qa-icon-btn ${ms ? "mastered" : ""}" title="Toggle Mastered" onclick="MIDO_APP.toggleMastered('${item.id}', this)">${window.MIDO_ICONS.check}</button>
            <button type="button" class="qa-icon-btn ${bm ? "bookmarked" : ""}" title="Bookmark" onclick="MIDO_APP.toggleBookmark('${item.id}', this)">${window.MIDO_ICONS.bookmark}</button>
            <button type="button" class="qa-icon-btn" title="Copy Q&A" onclick="MIDO_UI.copyText('${copyPayload}')">${window.MIDO_ICONS.copy}</button>
            <button type="button" class="qa-icon-btn qa-chevron" title="Show / Hide Answer" aria-label="Show or hide answer" onclick="this.closest('.qa-card').classList.toggle('open')">${window.MIDO_ICONS.chevron}</button>
          </div>
        </div>
        <div class="qa-body">
          ${optionsHtml}
          <div class="qa-answer-text"><strong>Answer:</strong> ${aHtml}</div>
        </div>
      </div>
    `;
  },

  toggleBookmark(id, btn) {
    const active = window.MIDO_STORE.toggleBookmark(id);
    btn.classList.toggle("bookmarked", active);
  },

  toggleMastered(id, btn) {
    const active = window.MIDO_STORE.toggleMastered(id);
    btn.classList.toggle("mastered", active);
    btn.closest(".qa-card")?.classList.toggle("mastered", active);
  },

  renderLecture(container, lectureId) {
    const lec = window.MIDO_DATA.lectures.find(l => l.id === lectureId);
    if (!lec) return this.navigate("dashboard");
    window.MIDO_STORE.pushRecent(lectureId);

    const essays = lec.essayQuestions.map(q => ({ ...q, lectureCode: lec.code }));
    const mcqs = lec.mcqQuestions.map(q => ({ ...q, lectureCode: lec.code }));
    let listHtml = "";

    if (this.lectureTab === "all" || this.lectureTab === "essay") {
      listHtml += essays.map(q => this.renderQACard(q, false)).join("");
    }
    if (this.lectureTab === "all" || this.lectureTab === "mcq") {
      listHtml += mcqs.map(q => this.renderQACard(q, false)).join("");
    }

    const notesHtml = lec.notes.map(n => `
      <div class="note-banner ${n.type}">
        <div class="note-title">${window.MIDO_UI.esc(n.title)}</div>
        <ul class="note-list">${n.items.map(i => `<li>${window.MIDO_UI.esc(i)}</li>`).join("")}</ul>
      </div>
    `).join("");

    const revTableHtml = (lec.revisionTable.length && (this.lectureTab === "all" || this.lectureTab === "revision")) ? `
      <section style="margin-top:24px;">
        <h2 class="section-title" style="margin-bottom:12px;">Quick Revision Table (${lec.revisionTable.length} Topics)</h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Term / Topic</th><th>Important Points</th></tr></thead>
            <tbody>
              ${lec.revisionTable.map(r => `<tr><td><strong>${window.MIDO_UI.esc(r.term)}</strong></td><td>${window.MIDO_UI.esc(r.points)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>
    ` : "";

    container.innerHTML = `
      <div class="view-enter">
        <div class="hero-card" style="padding:26px 28px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;">
            <div>
              <span class="badge" style="background:${lec.color}24;color:${lec.color};border-color:${lec.color}55;margin-bottom:10px;">${lec.code} · ${window.MIDO_UI.esc(lec.category)}</span>
              <h1 style="font-size:1.75rem;font-weight:800;margin-bottom:6px;">${window.MIDO_UI.esc(lec.title)}</h1>
              <p style="color:var(--text-secondary);max-width:720px;font-size:0.93rem;">${window.MIDO_UI.esc(lec.description)}</p>
              <div style="margin-top:10px;font-size:0.78rem;color:var(--text-muted);font-family:var(--font-mono);">Source: ${window.MIDO_UI.esc(lec.sourceFile)}</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${lec.mcqQuestions.length ? `<button class="chip-btn primary" onclick="MIDO_QUIZ.startWithQuestions(MIDO_DATA.lectures.find(l=>l.id==='${lec.id}').mcqQuestions, '${lec.code} — ${window.MIDO_UI.esc(lec.title)}')">Quiz This Lecture</button>` : ""}
              <button class="chip-btn" onclick="MIDO_FLASH.render(document.getElementById('view-container'),'${lec.id}')">Flashcards</button>
              <button class="chip-btn" onclick="window.print()">${window.MIDO_ICONS.printer} Print</button>
            </div>
          </div>
        </div>

        ${notesHtml}

        <div class="toolbar">
          <div class="tab-group">
            <button class="tab-btn ${this.lectureTab === "all" ? "active" : ""}" onclick="MIDO_APP.setLectureTab('all')">All (${essays.length + mcqs.length})</button>
            <button class="tab-btn ${this.lectureTab === "essay" ? "active" : ""}" onclick="MIDO_APP.setLectureTab('essay')">Essay (${essays.length})</button>
            ${mcqs.length ? `<button class="tab-btn ${this.lectureTab === "mcq" ? "active" : ""}" onclick="MIDO_APP.setLectureTab('mcq')">MCQ (${mcqs.length})</button>` : ""}
            ${lec.revisionTable.length ? `<button class="tab-btn ${this.lectureTab === "revision" ? "active" : ""}" onclick="MIDO_APP.setLectureTab('revision')">Revision (${lec.revisionTable.length})</button>` : ""}
          </div>
          <div style="display:flex;gap:8px;">
            <button class="chip-btn" onclick="document.querySelectorAll('.qa-card').forEach(c=>c.classList.add('open'))">Expand All</button>
            <button class="chip-btn" onclick="document.querySelectorAll('.qa-card').forEach(c=>c.classList.remove('open'))">Collapse All</button>
          </div>
        </div>

        <div class="qa-list">${listHtml}</div>
        ${revTableHtml}
      </div>
    `;
  },

  setLectureTab(tab) {
    this.lectureTab = tab;
    this.renderLecture(document.getElementById("view-container"), this.currentLectureId);
  },

  renderRevisionHub(container) {
    const flows = window.MIDO_DATA.architectureFlows;
    let terms = [];
    window.MIDO_DATA.lectures.forEach(l => {
      l.revisionTable.forEach(r => terms.push({ ...r, code: l.code, lectureTitle: l.title }));
    });
    if (this.revisionQuery.trim()) {
      const q = this.revisionQuery.toLowerCase();
      terms = terms.filter(t => `${t.term} ${t.points} ${t.code}`.toLowerCase().includes(q));
    }
    terms.sort((a, b) => this.revisionSortAsc ? a.term.localeCompare(b.term) : b.term.localeCompare(a.term));

    container.innerHTML = `
      <div class="view-enter">
        <div class="section-header">
          <div>
            <h1 class="section-title">Revision Hub & Architecture Flows</h1>
            <p class="section-subtitle">All 6 core IoT flows plus all 27 quick revision terms from Lectures 6 & 9.</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="chip-btn" onclick="MIDO_UI.exportRevisionCSV()">${window.MIDO_ICONS.download} Export CSV</button>
            <button class="chip-btn" onclick="window.print()">${window.MIDO_ICONS.printer} Print</button>
          </div>
        </div>

        <h2 class="section-title" style="font-size:1.05rem;margin-bottom:12px;">Core IoT Architecture Flows</h2>
        <div class="flow-grid">
          ${flows.map(f => `
            <div class="flow-card">
              <div class="flow-title">${window.MIDO_UI.esc(f.title)}</div>
              <div class="flow-source">${window.MIDO_UI.esc(f.source)}</div>
              <div class="flow-steps">
                ${f.steps.map((s, i) => `<span class="flow-node">${window.MIDO_UI.esc(s)}</span>${i < f.steps.length - 1 ? '<span class="flow-arrow">→</span>' : ""}`).join("")}
              </div>
            </div>
          `).join("")}
        </div>

        <div class="section-header">
          <h2 class="section-title" style="font-size:1.05rem;">Quick Revision & Exam Topics (${terms.length})</h2>
          <input type="search" class="select-input" placeholder="Filter terms..." value="${window.MIDO_UI.esc(this.revisionQuery)}"
            oninput="MIDO_APP.revisionQuery=this.value;MIDO_APP.renderRevisionHub(document.getElementById('view-container'))">
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Lecture</th>
                <th onclick="MIDO_APP.revisionSortAsc=!MIDO_APP.revisionSortAsc;MIDO_APP.renderRevisionHub(document.getElementById('view-container'))">
                  Term / Topic ${this.revisionSortAsc ? "↑" : "↓"}
                </th>
                <th>Important Points</th>
              </tr>
            </thead>
            <tbody>
              ${terms.map(t => `
                <tr>
                  <td><span class="badge cyan">${t.code}</span></td>
                  <td><strong>${window.MIDO_UI.esc(t.term)}</strong></td>
                  <td>${window.MIDO_UI.esc(t.points)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderBookmarks(container) {
    const all = this.getAllItems();
    const bookmarked = all.filter(i => window.MIDO_STORE.isBookmarked(i.id));
    const history = window.MIDO_STORE.data.quizHistory;

    container.innerHTML = `
      <div class="view-enter">
        <div class="section-header">
          <div>
            <h1 class="section-title">Bookmarks & Study Progress</h1>
            <p class="section-subtitle">Manage saved items, quiz history, and local backups.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="chip-btn" onclick="MIDO_UI.exportProgressJSON()">${window.MIDO_ICONS.download} Backup JSON</button>
            <button class="chip-btn" style="color:var(--accent-rose);" onclick="MIDO_APP.confirmReset()">${window.MIDO_ICONS.trash} Reset Progress</button>
          </div>
        </div>

        ${history.length ? `
          <div class="panel" style="margin-bottom:22px;">
            <h2 class="section-title" style="font-size:1.05rem;margin-bottom:12px;">Recent Quiz History</h2>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Date</th><th>Scope</th><th>Score</th><th>Accuracy</th></tr></thead>
                <tbody>
                  ${history.map(h => `<tr><td>${h.date}</td><td>${window.MIDO_UI.esc(h.scope)}</td><td>${h.score}/${h.total}</td><td><span class="badge ${h.pct >= 70 ? "emerald" : "amber"}">${h.pct}%</span></td></tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        ` : ""}

        <h2 class="section-title" style="font-size:1.05rem;margin-bottom:12px;">Saved Bookmarks (${bookmarked.length})</h2>
        ${bookmarked.length ? `<div class="qa-list">${bookmarked.map(i => this.renderQACard(i, true)).join("")}</div>` : `
          <div class="empty-state">
            <h3>No bookmarks yet</h3>
            <p>Click the bookmark icon on any question across Lectures 1–9 to pin it here for exam revision.</p>
            <button class="chip-btn primary" onclick="MIDO_APP.navigate('lecture','iot-full')">Browse Lecture 1</button>
          </div>
        `}
      </div>
    `;
  },

  confirmReset() {
    window.MIDO_UI.openModal("Reset All Study Progress?", `
      <p style="color:var(--text-secondary);font-size:0.92rem;margin-bottom:18px;">
        This clears all local bookmarks, mastered markers, recent lectures, and quiz history from this browser. Your original lecture content is never deleted.
      </p>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button class="chip-btn" onclick="MIDO_UI.closeModal()">Cancel</button>
        <button class="chip-btn primary" style="background:var(--accent-rose);" onclick="MIDO_STORE.resetAll();MIDO_UI.closeModal();MIDO_UI.toast('Study progress cleared','warning');MIDO_APP.navigate('bookmarks')">Yes, Reset</button>
      </div>
    `);
  },

  toggleSidebarCollapse() {
    document.getElementById("sidebar")?.classList.toggle("collapsed");
  },
  openMobileSidebar() {
    document.getElementById("sidebar")?.classList.add("mobile-open");
    document.getElementById("sidebar-overlay")?.classList.add("open");
    document.body.style.overflow = "hidden";
  },
  closeMobileSidebar() {
    document.getElementById("sidebar")?.classList.remove("mobile-open");
    document.getElementById("sidebar-overlay")?.classList.remove("open");
    document.body.style.overflow = "";
  },

  bindGlobalEvents() {
    document.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("top-search-input")?.focus();
      }
      if (e.key === "Escape") {
        window.MIDO_UI.closeModal();
        this.closeMobileSidebar();
        document.getElementById("search-suggestions")?.classList.remove("open");
      }
      // Flashcards shortcuts
      if (this.currentView === "flashcards" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
        if (e.code === "Space") { e.preventDefault(); window.MIDO_FLASH.flip(); }
        else if (e.key === "ArrowRight") window.MIDO_FLASH.next();
        else if (e.key === "ArrowLeft") window.MIDO_FLASH.prev();
      }
      // Quiz shortcuts
      if (this.currentView === "quiz" && window.MIDO_QUIZ.state) {
        const map = { "1": "A", "2": "B", "3": "C", "4": "D", a: "A", b: "B", c: "C", d: "D" };
        const k = map[e.key.toLowerCase()];
        if (k && !window.MIDO_QUIZ.state.answered) window.MIDO_QUIZ.selectAnswer(k);
        else if (e.key === "Enter" && window.MIDO_QUIZ.state.answered) window.MIDO_QUIZ.next();
      }
    });

    document.addEventListener("click", e => {
      if (!e.target.closest(".search-trigger")) {
        document.getElementById("search-suggestions")?.classList.remove("open");
      }
    });

    window.addEventListener("scroll", () => {
      const btn = document.getElementById("scroll-top-btn");
      if (btn) btn.classList.toggle("visible", window.scrollY > 360);
    });
  }
};

document.addEventListener("DOMContentLoaded", () => window.MIDO_APP.init());
