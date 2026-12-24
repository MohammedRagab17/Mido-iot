/* ==========================================================================
   MIDO | Internet of Things — Smart Global Search & Filtering
   ========================================================================== */

window.MIDO_SEARCH = {
  query: "",
  lectureFilter: "all",
  typeFilter: "all",
  statusFilter: "all",
  sortOrder: "default",

  filterItems(items) {
    const q = this.query.trim().toLowerCase();
    let res = items.filter(item => {
      if (this.lectureFilter !== "all" && item.lectureId !== this.lectureFilter) return false;
      if (this.typeFilter !== "all" && item.type !== this.typeFilter) return false;
      if (this.statusFilter === "bookmarked" && !window.MIDO_STORE.isBookmarked(item.id)) return false;
      if (this.statusFilter === "mastered" && !window.MIDO_STORE.isMastered(item.id)) return false;
      if (this.statusFilter === "unmastered" && window.MIDO_STORE.isMastered(item.id)) return false;
      if (!q) return true;
      const hay = `${item.lectureCode} ${item.lectureTitle} ${item.num} ${item.question} ${item.answer}`.toLowerCase();
      return q.split(/\s+/).every(word => hay.includes(word));
    });

    if (this.sortOrder === "az") {
      res = [...res].sort((a, b) => a.question.localeCompare(b.question));
    } else if (this.sortOrder === "za") {
      res = [...res].sort((a, b) => b.question.localeCompare(a.question));
    }
    return res;
  },

  updateSuggestions(val) {
    const box = document.getElementById("search-suggestions");
    if (!box) return;
    const q = val.trim().toLowerCase();
    if (q.length < 2) {
      box.classList.remove("open");
      return;
    }
    const matches = window.MIDO_APP.getAllItems().filter(item =>
      `${item.question} ${item.answer} ${item.lectureCode}`.toLowerCase().includes(q)
    ).slice(0, 6);

    if (!matches.length) {
      box.innerHTML = `<div class="suggestion-item"><div class="suggestion-meta">No quick matches found</div></div>`;
      box.classList.add("open");
      return;
    }

    box.innerHTML = matches.map(m => `
      <div class="suggestion-item" onclick="MIDO_SEARCH.jumpToItem('${m.id}')">
        <div class="suggestion-title">${window.MIDO_UI.highlight(m.question, val)}</div>
        <div class="suggestion-meta">${window.MIDO_UI.esc(m.lectureCode)} · ${window.MIDO_UI.esc(m.num)} · ${m.type.toUpperCase()}</div>
      </div>
    `).join("");
    box.classList.add("open");
  },

  jumpToItem(id) {
    document.getElementById("search-suggestions")?.classList.remove("open");
    const item = window.MIDO_APP.getAllItems().find(i => i.id === id);
    if (!item) return;
    window.MIDO_UI.openModal(`${item.lectureCode} · ${item.num} (${item.type.toUpperCase()})`, `
      <p style="font-weight:600;font-size:1rem;margin-bottom:12px;">${window.MIDO_UI.esc(item.question)}</p>
      <div style="font-size:0.92rem;color:var(--text-secondary);line-height:1.65;white-space:pre-line;margin-bottom:16px;">${window.MIDO_UI.esc(item.answer)}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="chip-btn primary" onclick="MIDO_UI.closeModal();MIDO_APP.navigate('lecture', '${item.lectureId}')">Open ${item.lectureCode}</button>
        <button class="chip-btn" onclick="MIDO_UI.copyText(${JSON.stringify(item.question + '\n\n' + item.answer).replace(/"/g, '&quot;')})">${window.MIDO_ICONS.copy} Copy Q&A</button>
      </div>
    `);
  },

  renderView(container) {
    const allItems = window.MIDO_APP.getAllItems();
    const results = this.filterItems(allItems);

    container.innerHTML = `
      <div class="view-enter">
        <div class="section-header">
          <div>
            <h1 class="section-title">Smart Global Search</h1>
            <p class="section-subtitle">Instant full-text search across ${allItems.length} verified records (143 Q&A + 27 revision terms).</p>
          </div>
          <span class="badge cyan">${results.length} matching results</span>
        </div>

        <div class="panel" style="margin-bottom:18px;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;">
            <input type="search" id="global-search-input" class="select-input" placeholder="Search keyword, protocol, layer..." value="${window.MIDO_UI.esc(this.query)}"
              oninput="MIDO_SEARCH.query=this.value;MIDO_SEARCH.renderResultsOnly()">
            <select class="select-input" onchange="MIDO_SEARCH.lectureFilter=this.value;MIDO_SEARCH.renderResultsOnly()">
              <option value="all" ${this.lectureFilter === "all" ? "selected" : ""}>All Lectures (8)</option>
              ${window.MIDO_DATA.lectures.map(l => `<option value="${l.id}" ${this.lectureFilter === l.id ? "selected" : ""}>${l.code} — ${l.title}</option>`).join("")}
            </select>
            <select class="select-input" onchange="MIDO_SEARCH.typeFilter=this.value;MIDO_SEARCH.renderResultsOnly()">
              <option value="all" ${this.typeFilter === "all" ? "selected" : ""}>All Types</option>
              <option value="essay" ${this.typeFilter === "essay" ? "selected" : ""}>Essay / Short-Answer</option>
              <option value="mcq" ${this.typeFilter === "mcq" ? "selected" : ""}>MCQ</option>
              <option value="revision" ${this.typeFilter === "revision" ? "selected" : ""}>Revision Term</option>
            </select>
            <select class="select-input" onchange="MIDO_SEARCH.statusFilter=this.value;MIDO_SEARCH.renderResultsOnly()">
              <option value="all" ${this.statusFilter === "all" ? "selected" : ""}>All Status</option>
              <option value="bookmarked" ${this.statusFilter === "bookmarked" ? "selected" : ""}>Bookmarked</option>
              <option value="mastered" ${this.statusFilter === "mastered" ? "selected" : ""}>Mastered</option>
              <option value="unmastered" ${this.statusFilter === "unmastered" ? "selected" : ""}>Needs Review</option>
            </select>
            <select class="select-input" onchange="MIDO_SEARCH.sortOrder=this.value;MIDO_SEARCH.renderResultsOnly()">
              <option value="default" ${this.sortOrder === "default" ? "selected" : ""}>Lecture Order</option>
              <option value="az" ${this.sortOrder === "az" ? "selected" : ""}>A → Z</option>
              <option value="za" ${this.sortOrder === "za" ? "selected" : ""}>Z → A</option>
            </select>
          </div>
        </div>

        <div id="search-results-container">
          ${this.buildResultsHtml(results)}
        </div>
      </div>
    `;
  },

  renderResultsOnly() {
    const res = this.filterItems(window.MIDO_APP.getAllItems());
    const box = document.getElementById("search-results-container");
    if (box) box.innerHTML = this.buildResultsHtml(res);
  },

  buildResultsHtml(results) {
    if (!results.length) {
      return `
        <div class="empty-state">
          <h3>No matching content found</h3>
          <p>Try a broader term such as "MQTT", "edge", "sensor", "Digital Twin", or clear your filters.</p>
          <button class="chip-btn primary" onclick="MIDO_SEARCH.reset()">Reset Filters</button>
        </div>
      `;
    }
    return `<div class="qa-list">${results.slice(0, 60).map(item => window.MIDO_APP.renderQACard(item, true, this.query)).join("")}</div>
      ${results.length > 60 ? `<p style="text-align:center;color:var(--text-muted);font-size:0.82rem;margin-top:14px;">Showing first 60 of ${results.length} matches. Refine your search to narrow results.</p>` : ""}`;
  },

  reset() {
    this.query = "";
    this.lectureFilter = "all";
    this.typeFilter = "all";
    this.statusFilter = "all";
    this.sortOrder = "default";
    this.renderView(document.getElementById("view-container"));
  }
};
