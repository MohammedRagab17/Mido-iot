# MIDO | Internet of Things

A modern, fully interactive, responsive web platform built with **HTML5, CSS3, and Vanilla JavaScript (ES6+)** from **8 verified IoT DOCX lecture sheets**.

## Folder Structure

```text
MIDO-WEB/
├── index.html
├── css/
│   ├── style.css         # Design system variables, dark/light themes & glass UI
│   ├── animations.css    # Micro-interactions, loading screen & reduced-motion support
│   └── responsive.css    # Desktop, tablet, mobile breakpoints & print layout
├── js/
│   ├── data.js           # Complete verified dataset from all 8 uploaded DOCX files
│   ├── dashboard.js      # KPIs, interactive stacked bar chart, readiness ring & cards
│   ├── search.js         # Full-text search, live suggestions, highlighting & filters
│   ├── interactions.js   # LocalStorage store, Quiz Arena, 3D Flashcards, CSV/JSON export
│   └── app.js            # Router, sidebar, theme toggle, modals & keyboard shortcuts
├── assets/
│   ├── icons/
│   │   └── mido-logo.svg # Custom MIDO IoT brand mark
│   └── images/
└── README.md
```

## How to Run

1. Unzip `MIDO-WEB.zip`.
2. Open `MIDO-WEB/index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari).
   - No build step or backend server is required.
   - All core icons and charts are inline SVG/CSS, so the app works completely offline.

## Verified Source Content Audit

| Code | Lecture Title | Source File | Essay Q&A | MCQs | Revision Terms |
|------|---------------|-------------|-----------|------|----------------|
| L1 | Introduction to IoT | `IoT_Full_Lecture_Questions_and_Answers.docx` | 42 | 0 | 0 |
| L2 | IoT Architecture Fundamentals | `ILecture215_Questions_and_Answers.docx` | 15 | 0 | 0 (+6 Quick Review flows) |
| L4 | Understanding IoT Workings | `Q Lecture_4.docx` | 10 | 0 | 0 |
| L5 | IoT Tools & Architectures | `QLecture_5.docx` | 10 | 0 | 0 (+Study Tip) |
| L6 | IoT Devices | `Q Lecture 6.docx` | 5 | 15 | 12 |
| L7 | Cloud, Edge & Fog Computing | `Q Lecture_7.docx` | 9 | 7 | 0 |
| L8 | IoT Applications | `QLecture_8.docx` | 8 | 7 | 0 (+Quick Answer Key) |
| L9 | Advanced IoT & Future Trends | `Q Lecture 9.docx` | 8 | 7 | 15 |
| **Total** | **8 Lecture Sheets** | **8 DOCX files** | **107** | **36** | **27** |

**Grand Total:** **143 Questions** (107 Essay/Short-Answer + 36 Multiple-Choice) + **27 Revision Table Terms**.

## Implemented Features

- **Custom MIDO Branding** — Custom geometric SVG wordmark, specialization title (`MIDO | Internet of Things`), dark obsidian default theme + light mode toggle.
- **Dashboard Analytics** — Animated KPI summary cards, interactive per-lecture stacked bar chart (click any bar to open the lecture), circular Course Mastery ring, and Recently Accessed strip.
- **Lecture Explorer** — All 8 sheets organized into dedicated views with type tabs (All / Essay / MCQ / Revision), Expand/Collapse All, Reveal Answer accordions, Copy Q&A, Bookmark, and Mark as Mastered buttons.
- **Smart Global Search (`Ctrl+K`)** — Instant full-text search with live dropdown suggestions, keyword highlighting (`<mark>`), multi-filters (Lecture, Type, Status), and A–Z / Z–A sorting.
- **Quiz Arena** — Uses strictly the **36 verified MCQs** from Lectures 6–9. Supports scope filtering, shuffle, keyboard shortcuts (`A–D` / `1–4` and `Enter`), instant feedback, score circle, streak counter, and **Review/Retry Incorrect Answers**.
- **3D Flashcards** — Smooth 3D flip cards built from all 143 Q&As + 27 Revision Terms with deck selector, shuffle, `Space` / `←` / `→` keyboard controls, and mastery tracking.
- **Revision Hub** — Visualizes 6 core IoT architecture flows plus a searchable, sortable combined table of all 27 revision terms with **CSV export** and **print-friendly layout**.
- **Bookmarks & Progress** — Browser-persisted bookmarks, mastered markers, quiz history table, **JSON backup export**, and reset confirmation modal.

## Limitations & Flagged Source Notes

1. **Lecture numbering gap:** Lectures 1 and 3 were not provided as separately numbered files. Foundational IoT concepts are in `IoT_Full_Lecture_Questions_and_Answers.docx` and IoT Architecture Fundamentals are in `ILecture215_Questions_and_Answers.docx`.
2. **Repeated question number in Lecture 7:** In `Q Lecture_7.docx`, Part A ends with Question 9 (`REST APIs`) and Part B (MCQ) also begins with Question 9 (`cloud computing`). Both are preserved verbatim with distinct internal IDs.
3. **Word-wrap cleanup in Lecture 6:** `Troubleshootin g` in the original Quick Revision table is cleanly displayed as `Troubleshooting`.
4. **No backend server:** Bookmarks, mastered states, theme preference, and quiz history are stored locally in `localStorage` per browser/device.
