# Bilingual Copyright & Intellectual Property Attribution Plan — *Willowmere: El Valle de los Sauces*

Deliver a unified, bilingual (**Spanish & English**) **All Rights Reserved** copyright and intellectual property notice crediting **Luis Alfredo Garacciolo** as the original creator and rights holder of *Willowmere: El Valle de los Sauces*, embedded consistently across the repository root, the Tabletop Simulator export bundle, and the 8-page Illustrated Rulebook.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> **Template Scope (Not Legal Counsel)**: The generated copyright and rights files follow standard international copyright conventions (Berne Convention / *Copyright © 2026 Luis Alfredo Garacciolo — All Rights Reserved*), serving as clear authorship and rights-reservation documentation. For formal legal registration (such as INDAUTOR, Safe Creative, Registro de la Propiedad Intelectual, or US Copyright Office filings) or commercial publishing contracts, consult an intellectual property attorney.

- **Confirmed Decision 1 — Rights Model**: **All Rights Reserved (Full Copyright)** — reserves all commercial, reproduction, public redistribution, translation, adaptation, and derivative rights over the game design, rules, lore, card/board text, and exported assets to **Luis Alfredo Garacciolo**.
- **Confirmed Decision 2 — Distribution Footprint**: Embedded simultaneously in the **repository root**, the **Tabletop Simulator ZIP bundle** (standalone legal document, README notice, JSON save note, and in-table Notebook credit), and the **Illustrated Rulebook** (cover/closing credit + A4 running footer + Markdown rules).
- **Confirmed Decision 3 — Author Attribution**: Credited explicitly as **Luis Alfredo Garacciolo** (`© 2026 Luis Alfredo Garacciolo`).
- **Confirmed Decision 4 — Document Language**: **Bilingual Spanish and English** so authorship and terms are unambiguous for both Spanish-speaking players and international platforms (Steam Workshop, publishers, and TTS players).
- **Privacy Default**: Personal contact email is omitted from public-facing license files by default and replaced with a formal written-permission clause (you may request adding a public contact email before or after approval).

---

### 1. Overview & Core Concept

- **What It Does**: Establishes a single canonical legal-notice definition (`© 2026 Luis Alfredo Garacciolo`) reused everywhere *Willowmere: El Valle de los Sauces* is stored, previewed, printed, or packaged for Tabletop Simulator.
- **Target Audience / Persona**: The game designer (**Luis Alfredo Garacciolo**), playtesters, Steam Workshop / Tabletop Simulator players, and prospective publishers inspecting prototype packages.
- **Key Value**: Prevents uncredited forks, unauthorized commercial use, or redistribution of the ruleset, 112-card decks, boards, and manual while keeping private playtesting clear and unambiguous.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Repository Inspection**: Anyone opening the project sees clear top-level copyright and license notices at the repository root stating full authorship and rights reservation in both Spanish and English.
  2. **Tabletop Simulator Export & Table Inspection**: Exporting either from the **Exportar TTS** view or the top bar automatically bundles the bilingual legal file inside the `.zip`, writes the copyright notice into the TTS Save JSON metadata and `LEEME_TTS.txt`, and displays authorship inside the TTS Notebook.
  3. **Rulebook Reading & Print**: Readers of the 8-page illustrated A4 manual see clean creator attribution on the cover/closing page and a compact legal line in the A4 page footer, without crowding gameplay tables or overflowing card/page margins.
- **Visual Identity & Typography (Rulebook & Export View)**:
  - *Rulebook Cream Paper Consistency*: Legal credit blocks on the A4 rulebook retain the existing `#FAF6EC` cream archival paper, `#132638` primary ink, `#4C6073` muted secondary ink, and `#1D4E78` / `#9E6B1E` accents with `Barlow Condensed` display titles, `Plus Jakarta Sans` prose, and `JetBrains Mono` footer notices.
  - *Studio UI Continuity*: The **Exportar TTS** fidelity summary maintains its existing dark slate `#071420` / `#0A1929` palette, unboxed `·`-separated metadata, and single-line controls, noting that the legal/copyright notice is included in every export.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Single Shared Legal Source of Truth**
  - *Chosen Approach*: Define the bilingual legal text and short copyright line in one shared constant consumed by the TTS bundler, Notebook tabs, Markdown rules, and Illustrated Rulebook.
  - *Why*: Eliminates drift between repository files, rulebook pages, and TTS export archives whenever the version or year changes.
  - *Alternatives Considered*: Duplicating separate hardcoded strings across every exporter and page component, which risks inconsistent wording.
- **Decision 2 — Private Playtesting Carve-Out Inside All Rights Reserved**
  - *Chosen Approach*: State strict *All Rights Reserved* while explicitly permitting personal, non-commercial viewing and private playtesting of unmodified files shared directly by the author.
  - *Why*: Ensures playtesters on Tabletop Simulator or Print-and-Play are allowed to open and play the prototype without granting redistribution or commercial adaptation rights.
  - *Alternatives Considered*: Restrictive wording with no playtest note, which confuses volunteer playtesters.
- **Decision 3 — A4 Rulebook Overflow Protection**
  - *Chosen Approach*: Place the compact `© 2026 Luis Alfredo Garacciolo · Todos los derechos reservados` credit in the A4 page footer and keep the closing attribution block on Page 8 compact within existing automatic layout scaling.
  - *Why*: Guarantees zero clipping or crowding across all 8 A4 manual pages, even at 300 DPI (`2480 × 3508 px`).
  - *Alternatives Considered*: Adding a dedicated 9th legal page, which would alter the 8-state TTS tile layout unnecessarily.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Attribution Flow**:

```
┌────────────────────────────────────────────────────────────────────┐
│              Canonical Bilingual Legal Notice (ES + EN)            │
│      "© 2026 Luis Alfredo Garacciolo — All Rights Reserved"        │
└──────────┬────────────────────────┬────────────────────────┬───────┘
           │                        │                        │
           ▼                        ▼                        ▼
┌──────────────────────┐ ┌─────────────────────┐ ┌───────────────────┐
│   Repository Root    │ │  Rulebook & Aid     │ │  TTS Export Pack  │
│  • Bilingual License │ │  • Page 1 & Page 8  │ │  • Legal TXT file │
│  • Package Author &  │ │    Author Credit    │ │  • LEEME_TTS.txt  │
│    Unlicensed Field  │ │  • A4 Footer Notice │ │  • Save JSON Note │
│                      │ │  • Markdown Rules   │ │  • TTS Notebook   │
└──────────────────────┘ └─────────────────────┘ └───────────────────┘
```

- **Data Model & State**:
  - Centralized bilingual constants holding: (a) short single-line copyright notice (`© 2026 Luis Alfredo Garacciolo · Todos los derechos reservados / All Rights Reserved`), (b) full bilingual rights declaration covering game rules, lore, mechanics, 112 cards, boards, manual, and visual assets, and (c) export timestamp/version (`v0.9.1`).
  - No new runtime mutable state is required; all legal notices are deterministic and embedded automatically during rendering and export.
- **Interactive Component & Integration Mapping**:
  - **Repository Root**: Standalone copyright and license files at root plus standard author/license metadata matching *All Rights Reserved*.
  - **Rulebook & Markdown Renderers**: Illustrated A4 SVG pages display creator copyright cleanly within measured text bounds; exported Markdown rules include the bilingual copyright footer.
  - **TTS ZIP & Save JSON Exporter**: Both full ZIP generation (`exportCompleteTtsPackZip`) and standalone JSON export (`generateTtsSaveObject`) embed the legal notice inside `Note`, `TabStates`, `LEEME_TTS.txt`, and a dedicated bilingual legal file inside the archive.
  - **Export UI Readout**: **Exportar TTS** fidelity checklist reflects that bilingual *All Rights Reserved* copyright documentation is bundled automatically.
