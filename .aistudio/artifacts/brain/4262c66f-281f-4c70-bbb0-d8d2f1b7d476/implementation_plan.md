# Willowmere Print-and-Play (A4) Studio & Export Plan

Add a dedicated **Imprimir / PnP (A4)** workspace to Willowmere Studio that turns the entire game—Central Board (switchable between a single `560 × 400 mm` poster, `2×2` A4 landscape tiles, or `3×2` A4 portrait tiles with seam alignment marks), 5 Guild Boards, 112 Poker cards in `3×3` A4 sheets (with optional duplex backs), and the 8-page Illustrated Manual—into exact-scale browser PDF printing and a downloadable 300 DPI A4 Print-and-Play ZIP pack.

---

## User Review & Critical Decisions

> [!IMPORTANT] Confirmed Phase 1 Requirements
> The design below incorporates your confirmed Print-and-Play specifications for paper format, board tiling, output channels, and included components.

- **Export Channels**: Dual output—direct multi-page browser Print / Save-as-PDF (`@media print` with named A4/poster `@page` sizes) and a downloadable 300 DPI A4 Print-and-Play `.zip` bundle (including an offline printable HTML booklet).
- **Paper Format**: Dedicated **A4 (`210 × 297 mm` / `297 × 210 mm`)** standard across all sheets, preserving `1:1` millimeter physical dimensions.
- **Central Board Tiling Selector**: Live toggle between **Póster Único (`560 × 400 mm`, 1 hoja)**, **Mosaico `2×2` (4 páginas A4 horizontal con guías de unión)**, and **Mosaico `3×2` (6 páginas A4 vertical con guías de unión)**.
- **Included Print Components**: Central Board, 5 Guild Boards (`280 × 210 mm`, 1 per A4 landscape sheet), all 112 Poker cards (`63 × 88 mm` on `3×3` A4 sheets with optional mirrored card backs), and the 8-page A4 Illustrated Manual.

---

## 1. Overview & Core Concept

- **What It Does**: Provides an interactive Print Preview & Export studio where creators inspect every A4 print sheet page-by-page before printing directly to PDF/paper or downloading a complete 300 DPI `.zip` print pack.
- **Target Audience**: Board game designers and home playtesters printing physical prototypes of *Willowmere* on standard home A4 inkjet/laser printers without distortion, clipping, or manual image slicing.
- **Key Value**: Solves the `560 × 400 mm` Central Board home-printing challenge cleanly: both the `2×2` A4 landscape layout (`280 × 200 mm` per quadrant) and `3×2` A4 portrait layout (`186.7 × 200 mm` per tile) fit comfortably inside A4 margins at exact `100%` physical scale (`18 mm` meeple circles print at true `18 mm`), complete with `5 mm` seam overlap bands, corner crop marks, and tile assembly coordinates (`A1`–`C2`).

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. Creator selects **Imprimir PnP** from the top navigation bar.
  2. In the right configuration inspector, the creator chooses Central Board mode (`Póster 1×1`, `Mosaico 2×2 A4`, or `Mosaico 3×2 A4`), toggles included sections (Central Board, 5 Guild Boards, 112 Cards, Mirrored Duplex Card Backs, 8-Page Manual), chooses ink theme (`Papel Técnico` light default for ink saving or `Blueprint Cian`), and toggles cut/seam guides.
  3. On the left A4 preview canvas, the creator switches between section tabs (**Tablero Central**, **Tableros de Gremio**, **Hojas de Cartas 3×3**, **Manual A4**) and steps through every rendered page with crisp aspect-locked framing and page counters.
  4. Clicking **Imprimir / Guardar PDF** invokes a dedicated multi-page A4 print layout hidden on screen until print time, while **Descargar Pack PnP (.zip)** renders all selected A4 sheets at full 300 DPI (`pHYs` millimeter metadata embedded) with progress feedback and toast confirmation.
- **Visual Identity & Theme**:
  - **Studio Chrome**: Consistent with Willowmere Studio's dark blueprint workbench (`#071420` primary canvas, `#0A1929` inspector panel, `#67C6E3` cyan primary actions, `#E5A93C` seam/tile indicators, `#5DC2A2` completion cues).
  - **Print Sheets**: Default to **Papel Técnico** (`#FFFFFF` / `#FAF6EC` crisp paper background) to conserve printer ink and maximize contrast, while optionally supporting **Blueprint Cian**.
  - **Typography & Tabular Discipline**: Uses existing `Barlow Condensed` display titles, `Plus Jakarta Sans` UI copy, and `JetBrains Mono` with `tabular-nums` for millimeter coordinates, sheet numbers, and DPI readouts. Clean unboxed text metadata (`·` separators) replaces pills.
- **Interactive Feedback**: Live tile-grid overlay preview when inspecting `2×2` or `3×2` split modes, instant page navigation arrows, deterministic progress bar during 300 DPI ZIP packaging, and status toast notifications.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — SVG `viewBox` Window Slicing for Central Board Tiling**:
  - *Chosen Approach*: Render each `2×2` or `3×2` tile by mapping a precise SVG sub-`viewBox` (plus a `5 mm` internal overlap margin and dashed cut/glue registration guides) into an A4 sheet SVG.
  - *Why*: Vector SVG slicing guarantees razor-sharp lines, typography, and `18 mm` circular meeple sockets at exact `1:1` millimeter scale in both browser PDF print and 300 DPI raster PNG output—avoiding blurry bitmap cropping.
  - *Alternatives Considered*: Pre-rasterizing a huge board PNG and slicing canvas pixels loses crispness in PDF output and risks hitting browser canvas memory limits.
- **Decision 2 — `3×3` A4 Portrait Card Grids with Optional Mirrored Duplex Backs**:
  - *Chosen Approach*: Arrange the 112 cards (`63 × 88 mm`) into `3×3` grids (`189 × 264 mm` active block + `1 mm` trim gutters = `191 × 266 mm` centered on `210 × 297 mm` A4) across 13 front sheets, paired optionally with 13 matching back sheets (with columns horizontally mirrored per row for double-sided A4 printing).
  - *Why*: `3×3` is the universal home Print-and-Play standard for `63 × 88 mm` Poker cards on A4, leaving clean `~9.5 mm` side margins and corner crop ticks for straight-edge cutting.
  - *Alternatives Considered*: Placing `2×4` or `4×2` exceeds A4 width or wastes 20%+ paper area.
- **Decision 3 — Named CSS `@page` Print Targets + Self-Contained Offline HTML in ZIP**:
  - *Chosen Approach*: Use CSS `@page` named rules (`a4-portrait`, `a4-landscape`, and `poster-central`) for crisp browser `Save as PDF` alongside a `willowmere-print-a4.zip` bundle containing 300 DPI PNG sheets (with physical `pHYs` DPI metadata) and a pre-styled offline printable HTML index.
  - *Why*: Browsers natively save multi-page A4 PDFs with exact vector fidelity, while 300 DPI PNGs inside the ZIP work reliably with external print shops, OS photo/PDF tools, and Linux `lpr` / LibreOffice workflows.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Print Studio Component & Export Pipeline**:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    Top Bar Navigation (5 Modes)                         │
│  Tablero Central │ Tableros Gremio │ Mazos/Cartas │ Export TTS │ Print  │
└─────────────────────────────────────────────────────────────────┬───────┘
                                                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       Print & Play (A4) Studio                          │
│                                                                         │
│  ┌─────────────────────────────────┐  ┌──────────────────────────────┐  │
│  │  A4 Interactive Sheet Preview   │  │   Print Config Inspector     │  │
│  │  • Tablero Central (1×1/2×2/3×2)│  │ • Board Mode: 1×1 | 2×2 | 3×2│  │
│  │  • 5× Tableros Gremio (A4 Land.)│  │ • Theme: Papel | Blueprint   │  │
│  │  • 13× Hojas Cartas 3×3 (+Dors.)│  │ • Toggles: Cut Marks, Backs, │  │
│  │  • 8× Manual Ilustrado A4       │  │   Central / Gremios / Manual │  │
│  └───────────────┬─────────────────┘  │ • CTAs: Print PDF / PnP ZIP  │  │
│                  │                    └──────────────┬───────────────┘  │
└──────────────────┼───────────────────────────────────┼──────────────────┘
                   │                                   │
         ┌─────────▼─────────┐               ┌─────────▼──────────┐
         │ Browser Print DOM │               │ 300 DPI A4 PnP ZIP │
         │ @page a4-portrait │               │ • 01_Tablero/ (PNG)│
         │ @page a4-land.    │               │ • 02_Gremios/ (PNG)│
         │ @page poster      │               │ • 03_Cartas/  (PNG)│
         └───────────────────┘               │ • 04_Manual/  (PNG)│
                                             │ • Imprimir_A4.html │
                                             └────────────────────┘
```

- **Exact A4 Millimeter Geometry**:
  - *Central `2×2` A4 Landscape (`297 × 210 mm`)*: 4 tiles (`280 × 200 mm` content + `5 mm` internal seam overlap) positioned cleanly with `~6 mm` outer margins and alignment crosshairs.
  - *Central `3×2` A4 Portrait (`210 × 297 mm`)*: 6 tiles (`186.67 × 200 mm` content + `6 mm` internal seam overlap) positioned cleanly inside A4 portrait bounds.
  - *Guild Boards*: 5 A4 Landscape (`297 × 210 mm`) sheets centering each `280 × 210 mm` Guild Board with cut ticks.
  - *Cards (`112` total)*: 13 A4 Portrait `3×3` front sheets (`63 × 88 mm` per card, `1 mm` cut gap) + 13 optional back sheets (mirrored per row for duplex alignment), preserving deck grouping labels and page indices.
  - *Manual (`8` pages)*: Native `210 × 297 mm` A4 portrait pages rendered in sequence.
- **Interactive State Mapping**: Toggling any section, board split mode (`single` / `2x2` / `3x2`), duplex card backs, or ink theme immediately recalculates page counts in the inspector summary, updates the active A4 preview canvas, syncs the hidden multi-page print tree before `window.print()`, and configures the stored ZIP generator with progress reporting.
