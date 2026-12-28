# Icon Readability, Comprehension & Differentiation Audit

A full diagnostic audit of Willowmere's 37 vector badge icons and legacy line-art icon set, paired with a prioritized surgical redesign plan to improve physical print legibility, eliminate visual look-alikes, unify Coral symbolism, and synchronize inner glyph colors in colorblind-safe mode.

## User Review & Critical Decisions

> [!IMPORTANT]
> The plan below incorporates all four decisions confirmed during clarification. One minor naming confirmation is noted as a recommended default.

- **Confirmed — Deliverable**: Audit report plus prioritized surgical redesign plan (no source files modified until approved).
- **Confirmed — Colorblind Glyph Sync**: Sync inner glyph colors inside every badge to the Okabe-Ito category palette when colorblind-safe mode is active (while preserving full semantic print hues in standard mode).
- **Confirmed — Coral Unification**: Align Coral to a single branching sea-coral symbol across both badge icons and line-art assets (eliminating the crystal/stone mismatch).
- **Confirmed — Change Depth**: Surgical fixes focused on visual collision pairs, print stroke floors, Okabe-Ito color sync, and label/metaphor clarity — keeping the existing 6 outer silhouettes and card layouts intact.
- **Recommended Default — Label Sync Only (No Token Remapping)**: Keep existing emoji tokens in card data untouched so CSV exports, TTS bundles, and saved decks remain 100% compatible; fix internal metadata labels (`Mercado`, `Gremio Mercantil`, `Archivo`, `Consejo`, `Aserradero`) to match actual gameplay terms (`Recolectar`, `Mercado de Zarzas`, `Investigar`, `Comerciar`, `El Taller de Latón`).

---

## 1. Overview & Complete Audit Findings

### Scope Audited
- **Primary Badge System (37 registered icons across 6 geometric categories)**:
  - Recursos (`Hexágono`, 3): `🪵` Madera, `🪸` Coral, `⚙` Latón
  - Valor / Puntos (`Rombo`, 2): `🏆` Renombre, `⭐` Calidez
  - Defensa / Obras (`Escudo`, 9): `🛡` Defensa, `🏛` Monumento, `🧩` Carta de Distrito, `📐` Plano, `🧱` Mampostería, `🛠` Reparar, `🚰` Casa de Bombas, `🏰` Fortificar, `⛺` Sede de Gremio
  - Peligro / Marea (`Octágono`, 3): `🌊` Inundación, `📈` Marea, `🌩` Tormenta
  - Tiempo / Efecto (`Círculo`, 7): `🔄` Por ronda, `♾` Pasiva, `💥` Inmediato, `⌛` Fin de partida, `⚡` Acción rápida, `🎴` Mazo, `👥` Socios
  - Distritos / Clima (`Estandarte`, 13): `🗼` Faro, `⚓` Muelle, `🧺` Mercado, `🌿` Jardín, `🪚` Aserradero, `🏪` Gremio Mercantil, `🗺` Archivo, `⚖` Consejo, `🏮` Farol, `🌸` Primavera, `☀` Verano, `🍂` Otoño, `❄` Invierno
- **Secondary Line-Art Set (6 monochrome components)**: Only the **Guild Emblem** set (used on guild player boards at 13 mm) is active in the live app. The other 5 monochrome sets (districts, actions, seasons, symbols, and resources — including the faceted-crystal Coral) are unused legacy definitions.

---

### Audit Pillar 1: Readability (Physical Print Scale & Stroke Floors)

Inline icons render at `1.6 × fontSize` (with `0.15 × fontSize` gap). Outer badge borders render cleanly at **0.27–0.31 mm (0.77–0.87 pt)** even on the smallest board detail lines (`fontSize = 2.05 mm` → outer badge `3.28 mm`). However, **inner glyphs shrink dramatically** inside their contours:

| Contour | Category | Inner Scale | Effective Glyph @ `3.28 mm` Badge | Effective Glyph @ `4.8 mm` Card Badge |
| :--- | :--- | :---: | :---: | :---: |
| Hexágono / Octágono / Círculo | Recursos, Peligro, Tiempo | `0.62` | `2.03 mm` (~5.8 pt) | `2.98 mm` (~8.4 pt) |
| Estandarte (Arch) | Distritos, Acciones, Estaciones | `0.60` | `1.97 mm` (~5.6 pt) | `2.88 mm` (~8.2 pt) |
| Escudo (Shield) | Defensa, Obras, Acciones | `0.57` | `1.87 mm` (~5.3 pt) | `2.74 mm` (~7.8 pt) |
| Rombo (Diamond) | Renombre, Calidez | `0.56` | `1.84 mm` (~5.2 pt) | `2.69 mm` (~7.6 pt) |

> [!WARNING]
> **Sub-Printable Hairlines**: Home inkjet/laser printers (300–600 DPI) lose strokes thinner than **`~0.15 mm` (0.42 pt)**, causing mortar lines and inner cutouts to disappear or bleed shut. At inline `3.28–3.5 mm` badges, **over 15 inner strokes fall below `0.10 mm`**.

Worst offenders at `3.28 mm` inline scale:
- **`🧱` Mampostería mortar lines**: `0.6` unit → **`0.047 mm` (0.13 pt)** — vanishes completely.
- **`🧱` brick outline / `🌩` bolt / `👥` figure outline / `🛠` hammer / `🚰` pipe / `🧺` weave / `🗼` frame**: `0.9` unit → **`0.070–0.078 mm`** — blurs into dark fill.
- **`🪵` wood grain & ring / `🏮` ribs**: `0.95` unit → **`0.080 mm`** — disappears on standard paper.
- **`⚙` gear teeth / `💥` burst outline**: `1.05` unit → **`0.089 mm`** — fine teeth fill in with ink spread.
- **High-vertex congestion**: `⚙` (12-tooth gear), `💥` (16-vertex burst), `🍂` (14-vertex maple leaf), `🏪` (awning stripes + 3 tiny windows), and `🗺` (3 folded panels + dashed path) carry too much interior detail below `4.5 mm`.

---

### Audit Pillar 2: Comprehension & Mental-Model Alignment

1. **Colorblind-Safe Mode Ignores Inner Glyphs (Critical Bug)**:
   The rendering engine passes the active Okabe-Ito palette style object into every icon, **yet all 37 icon definitions discard it and use hardcoded colors**. When colorblind mode is enabled:
   - `value` (`Rombo`) shifts to **blue**, yet keeps a hardcoded **amber/orange** trophy and star.
   - `timing` (`Círculo`) shifts to **magenta/purple**, yet keeps hardcoded **blue** arrows, hourglass, bolt, deck, and partners.
   - `hazard` (`Octágono`) shifts to **burgundy**, yet keeps a hardcoded **red** wave and **yellow** storm bolt.
   - `resource` (`Hexágono`) shifts to **vermillion**, yet `🪸` Coral remains **crimson red** (visually echoing hazards instead of resources).
   - `defense` (`Escudo`) holds a hardcoded **terracotta-orange** `🧱` brick inside a **green** shield, creating a classic red-green failure under Deuteranopia and Protanopia.
2. **Coral Symbol Contradiction**:
   The active badge set draws `🪸` Coral as a **branching red sea coral**, while the legacy line-art resource icon draws `coral` as a **faceted cut crystal/gem**. Meanwhile, crimson-red Coral sits visually closer to `hazard` red (`🌊` / `📈`) than to warm amber resources (`🪵` / `⚙`).
3. **Misleading District & Action Labels / Metaphors**:
   - `🪚` **Saw** represents **El Taller de Latón** (a *brass workshop* whose internal badge label still says `Aserradero`!).
   - `🧺` **Basket** represents **Recolectar** (internal label still says `Mercado`).
   - `🏪` **Shop** represents **Mercado de Zarzas** (internal label still says `Gremio Mercantil`).
   - `🗺` **Map** represents **Investigar** (internal label still says `Archivo`), while the card it investigates (`📐` **Plano**) sits in a completely different category silhouette (`Escudo` instead of `Estandarte`).
   - `⚖` **Scales** represents **Comerciar** (internal label still says `Consejo`).
4. **Overloaded Categories Split Municipal Actions**:
   - `Escudo` carries 9 icons mixing defense values (`🛡`, `🧱`), cards/structures (`🏛`, `🧩`, `📐`), and **4 municipal actions** (`🛠`, `🚰`, `🏰`, `⛺`).
   - `Estandarte` carries 13 icons mixing 5 districts, 4 seasons, and the **other 4 municipal actions** (`🧺`, `🗺`, `⚖`, `🏮`).
   - Because surgical scope preserves existing card/board layouts and category assignments, this plan keeps the 6 category contours intact while tightening silhouette separation and clearly labeling action/effect distinctions.

---

### Audit Pillar 3: Differentiation & Visual Collision Matrix

| Risk Level | Collision Pair / Cluster | Shared Visual Feature | Why Players Confuse Them |
| :---: | :--- | :--- | :--- |
| **High** | `🌩` Tormenta vs `⚡` Acción rápida | Prominent lightning bolt (yellow bolt in Blueprint mode!) | At `3.5–4.5 mm`, the bolt dominates both icons; in Blueprint theme `⚡` turns yellow just like `🌩` and `⭐`/`🏆`. |
| **High** | `🪵` Madera vs `⚙` Latón vs `🪸` Coral | `Hexágono` contour; `🪵` & `⚙` share identical brown stroke; `🪸` is bright crimson | Brown log and amber gear blur together below `4 mm`, while crimson Coral reads like a hazard icon (`🌊`) instead of a resource. |
| **High** | `🧱` Mampostería vs `🛡` Defensa vs `🧩` Carta | All sit in `Escudo`; `🧱` is terracotta-orange while `🛡` is green | Two color families inside the same shield blur *permanent defense* (`🧱`) vs *temporary defense* (`🛡`); `🛡` also nests a shield *inside* a shield. |
| **High** | `⚖` Comerciar vs `⚓` Muelle | Thin symmetric T-bar line art in `Estandarte` (`1.35–1.85` stroke) | Virtually identical silhouette skeleton at inline sizes on slate backgrounds. |
| **Medium** | `Hexágono` vs `Octágono` vs `Círculo` | Three near-round outer contours | At `3.28–3.8 mm`, an octagon reads almost circular beside a circle; flat-top hexagon softens in low-DPI ink spread. |
| **Medium** | `🧺` Recolectar vs `🏪` Mercado de Zarzas | Boxy brown/red shapes in `Estandarte` | Both imply trade/gathering; weak visual distinction in grayscale. |
| **Medium** | `🌿` Jardines vs `🍂` Otoño | Leaf silhouette in `Estandarte` | Green 3-leaf twig vs orange maple leaf both read as "leaf" in grayscale and red-green CVD. |
| **Medium** | `💥` Inmediato vs `☀` Verano vs `⭐` Calidez | Multi-point radial starburst silhouettes | `💥`'s 16 jagged spikes turn noisy at `3.5 mm` and resemble a sharp star/sun. |
| **Low-Med** | `🏛` Monumento vs `🏰` Fortificar vs `⛺` Sede | Vertical building facades in `Escudo` | Columns (`🏛`) vs crenellations (`🏰`) vs tent peak (`⛺`) need slightly bolder interior negative-space cutouts so doors/gaps stay open in print. |

---

## 2. User Experience & Visual Design (Surgical Redesign Plan)

### Priority 0 — Colorblind-Safe Glyph Synchronization & Coral Unification
1. **Bind All 37 Inner Glyphs to Active Palette Style**:
   - Update every icon renderer to derive its primary, secondary, and stroke colors from the passed category style object when `paletteMode === 'colorblind'`, while keeping familiar rich thematic colors in `standard` mode.
   - Ensure high luminance contrast inside every badge (`glyph` vs `bg` ≥ 4.5:1) so Deuteranopia, Protanopia, Tritanopia, and pure grayscale B/N prints preserve instant readability.
   - Specifically eliminate red-green clashes inside glyphs (`🧱`, `🗼`, `🏪`, `🌿`, `🍂`, `🪸`) when colorblind mode is active.
2. **Unify Coral to One Symbol Across Both Icon Sets**:
   - Update the legacy monochrome line-art `coral` glyph from a faceted crystal to a clean, bold **branching sea-coral silhouette** matching `🪸` in the primary badge system.
   - In `standard` print mode, warm up `🪸` Coral slightly from alert-crimson (`#BE123C`) toward a distinct **reef-terracotta/salmon coral** (`#C2415A` / distinct silhouette) or deepen `hazard` crimson separation so Coral reads as a *resource* first and never mimics flood/danger red.

### Priority 1 — Optical Sizing & Print Stroke Floor Normalization
1. **Enforce Print Stroke Floors**:
   - Raise minimum interior structural strokes from `0.6–1.05` up to **`1.35–1.65` (in `24×24` space)** — guaranteeing ≥ **`0.12–0.15 mm`** on home printers at `3.5 mm` inline badges.
   - Specifically thicken and simplify: `🧱` mortar lines (fewer, thicker bricks: 2 rows of staggered blocks with solid high-contrast gaps instead of 3 dense rows), `🪵` wood rings (1 bold end-ring instead of double hairlines + faint grain), `⚙` gear teeth (8 chunky trapezoidal teeth instead of 12 micro-teeth), `🏪` awning/windows (bolder cutout contrast), `🗺` fold lines, `🏮` ribs, and `👥` silhouette separation.
2. **Optical Inner-Scale Equalization**:
   - Slightly increase inner glyph scale on the two visually cramped contours (`diamond`: `0.56 → 0.62`, `shield`: `0.57 → 0.61`, `arch`: `0.60 → 0.62`) so `🏆`, `⭐`, and all defense glyphs match the optical size of hexagon/circle icons without touching the outer border.
3. **Subtle Outer Contour Separation (`Octágono` vs `Círculo` vs `Hexágono`)**:
   - Slightly flatten the octagon chamfers and sharpen hexagon side points inside the `24×24` box so the three near-round shapes stay distinct even at `3.3 mm` inline print size.

### Priority 2 — High-Risk Visual Collision Fixes & Label Clarity
Apply targeted glyph edits to the 7 highest-risk collision pairs:

| Icon | Surgical Redesign Change | Result |
| :--- | :--- | :--- |
| **`⚡` Acción rápida** | Replace sharp diagonal yellow/blue bolt collision with a bolder, steeper **single-flash speed bolt with slight motion-notch**; keep strictly category blue (print) / cyan (blueprint) — never yellow. | Separates cleanly from `🌩` storm cloud+bolt and `⭐`/`🏆` gold values. |
| **`🌩` Tormenta** | Enlarge the storm cloud silhouette slightly (`~65%` height) and give the descending bolt a solid outer halo cutout against the cloud base. | Reads immediately as *weather hazard*, never as *quick action*. |
| **`🧱` Mampostería** | Simplify from 7 tiny bricks (`0.6` mortar) to **5 bold staggered blocks** with wide background-colored mortar channels (`≥ 1.4` gap). | Stays crisp in B/N print and visually separates permanent wall masonry from `🛡` shield. |
| **`🛡` Defensa** | Simplify the inner cross/shield to a **clean, high-contrast centered emblem shield** with bolder border contrast and wider white/tint split line. | No longer feels muddied inside the outer shield contour at `3.5 mm`. |
| **`⚖` Comerciar** | Replace thin vertical stick-scales with a **weighted balance beam and thicker triangular filled pans** with a wider flat pedestal. | Breaks silhouette collision with `⚓` Muelle's curved anchor arms. |
| **`💥` Inmediato** | Simplify from a jagged 16-vertex burst to a crisp **8-point bold diamond-burst** with slightly concave arcs and rounded joins. | Reads cleanly as "instant effect" instead of noisy ink splatter next to `☀` and `⭐`. |
| **`🌿` Jardines vs `🍂` Otoño** | Give `🌿` a crisp **arched twin-leaf sprig + small bud**; give `🍂` a **single bold stem-down maple/oak leaf** with clear central vein. | Distinct silhouettes even in grayscale. |
| **`🧺` Recolectar vs `🏪` Mercado** | Give `🧺` a **rounded woven dome handle + solid harvest rim**; keep `🏪` wide flat-roofed stall with bolder 3-stripe awning. | Eliminates boxy-outline overlap. |
| **Internal Spec Labels** | Update `label` strings in the registry so tooltips, legends, and diagnostics match actual game terms (`Recolectar`, `Mercado de Zarzas`, `Investigar`, `Comerciar`, `El Taller de Latón`). | Eliminates confusing legacy naming drift. |

```text
BEFORE (Colorblind Mode Bug)            AFTER (Synced Okabe-Ito Glyphs)
┌───────────────────────────┐           ┌───────────────────────────┐
│ Contour: Okabe-Ito Blue   │           │ Contour: Okabe-Ito Blue   │
│ Glyph:   Hardcoded Brown  │  ──────►  │ Glyph:   Palette-Derived  │
│ Stroke:  0.6–0.95 (blurs) │           │ Stroke:  ≥1.35 (crisp)    │
└───────────────────────────┘           └───────────────────────────┘
```

---

## 3. Key Product Decisions & Trade-Offs

- **Surgical Redesign Over Full Overhaul**
  - *Chosen Approach*: Keep all 37 registered emoji tokens, the 6 category contour shapes, and existing card/board layouts; fix inner glyph strokes, Okabe-Ito binding, Coral unification, and the 8 collision pairs.
  - *Why*: Eliminates the real readability and accessibility bugs with zero risk of breaking card text fitting, CSV/TTS exports, or player muscle memory.
  - *Alternatives Considered*: Moving actions out of `Escudo`/`Estandarte` into a 7th contour (rejected per confirmed surgical scope — would alter card layout, legend space, and rulebook diagrams across the whole project).
- **Okabe-Ito Inner Glyph Binding vs Monochrome Silhouettes**
  - *Chosen Approach*: Standard print mode keeps familiar natural colors (green foliage, brown wood, amber brass, crimson hazard, blue timing) with improved contrast; colorblind-safe mode dynamically maps every inner glyph to high-contrast Okabe-Ito category tones with subtle shade splits inside multi-part glyphs.
  - *Why*: Preserves the rich aesthetic of standard editions while ensuring genuine red-green, blue-yellow, and grayscale safety when colorblind mode is toggled.
- **Unifying Coral on the Branching Sea-Coral Glyph**
  - *Chosen Approach*: Keep the active branching sea coral (already printed on every card, board, rulebook page, and help card) and update the unused monochrome crystal resource icon to match it.
  - *Why*: Minimizes disruptive asset churn and keeps card text metaphor (`Coral`) visually literal.
- **Retaining `🪚` Token for El Taller de Latón (Metadata Cleanup Only)**
  - *Chosen Approach*: Keep `🪚` mapped to preserve data compatibility, updating its internal label metadata to match `El Taller de Latón`.
  - *Why*: Changing the district emoji token across rules, boards, cards, and exports would exceed surgical scope; flagging it keeps the option open later if desired.

---

## 4. Technical Architecture & Data Strategy

```text
                ┌──────────────────────────────────────┐
                │   Active Theme + Palette Mode        │
                │   (print/blueprint × standard/CB)    │
                └──────────────────┬───────────────────┘
                                   │
                                   ▼
                ┌──────────────────────────────────────┐
                │   Category Style Resolver            │
                │   { bg, border, glyph, glyphAlt }    │
                └──────────────────┬───────────────────┘
                                   │
                 ┌─────────────────┴─────────────────┐
                 ▼                                   ▼
┌────────────────────────────────┐   ┌────────────────────────────────┐
│   Primary Vector Badge System  │   │   Secondary Line-Art Set       │
│   • 6 contours (sharpened)     │   │   • Guild emblems (active)     │
│   • Optical inner-scale lift   │   │   • Legacy resource Coral      │
│   • 37 glyphs bound to style   │   │     aligned to sea-coral tree  │
│   • Stroke floors ≥ 1.35       │   └────────────────────────────────┘
│   • Collision-pair refinements │
└────────────────┬───────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────────────┐
│   Shared Render Targets (Zero Layout Breakage)           │
│   Cards · Boards · Player Aid Help Cards · Rulebook      │
│   Inline Text Badges · CVD Preview Filters (4 modes)     │
└──────────────────────────────────────────────────────────┘
```

### Data & Rendering Contract
- **Palette Contract**: Every icon renderer accepts `(style, theme, paletteMode)` (adding optional `paletteMode` only if needed, or reading a small `useStyleColor` helper directly from `style` so both `standard` and `colorblind` modes share clean contrast). When `paletteMode === 'colorblind'`, glyph fills derive strictly from `style.glyph`, `style.glyphAlt`, `style.border`, and `style.bg` (with pure white/dark ink highlights only for internal cutouts).
- **Zero Side Effects on Exports & Simulators**: No changes to card data structures, emoji tokens, game rules, starting resources, CSV columns, or TTS JSON schema.
- **Verification Strategy**:
  1. Static TypeScript check (`lint_applet`) and production bundle build (`compile_applet`).
  2. Programmatic audit script confirming all 37 icons render cleanly across all 4 matrix combinations (`print/blueprint × standard/colorblind`), verify zero React key warnings, zero `NaN` SVG attributes, and verify every inline stroke satisfies the print minimum floor.
  3. Visual confirmation of the high-risk collision pairs (`🌩/⚡`, `🪵/⚙/🪸`, `🧱/🛡/🧩`, `⚖/⚓`, `💥/☀/⭐`, `🌿/🍂`, `🧺/🏪`) under Standard, Deuteranopia, Protanopia, Tritanopia, and Grayscale filters.
