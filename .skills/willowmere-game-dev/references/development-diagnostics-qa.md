# Development Diagnostics & QA Reference Lens (Willowmere v0.10.0)

> **Purpose**: Actionable engineering diagnostics for the four highest-impact
> tabletop development problems in *Willowmere: El Valle de los Sauces*
> (`v0.10.0`): **Guild balance & dead turns**, **Rules templating & *En Claro*
> linting**, **Solo 2.0 difficulty & rank calibration**, and **Print-and-Play /
> Tabletop Simulator ergonomics**. Grounded in the 500-game official 1J–5J
> simulation benchmark (`seed 20261222`).

---

## 1. Guild Balance & Dead-Turn Tuning Playbook

### Current Measured Baseline (`2J–5J`, `n = 1,400` seats)
| Guild | Avg VP | Δ vs. Table | 1st-Place Rate | Diagnostic Flag |
| :--- | :---: | :---: | :---: | :--- |
| **Carpinteros** | `55.78` | `+5.02` | `45.0%` | Above target ceiling (`>30%`) |
| **Fundidores** | `51.94` | `+1.68` | `29.3%` | Healthy (post-rebalance Sede) |
| **Vigías** | `51.51` | `+0.56` | `26.4%` | Healthy |
| **Canteros** | `50.99` | `+0.24` | `29.3%` | Healthy |
| **Mercaderes** | `42.28` | `−7.50` | `11.8%` | Underperforming (`<15%`) |

- **Current Spread**: `13.50 VP` (Carpinteros vs. Mercaderes).
- **Parity Targets**: Total guild spread `≤ 6.0 VP`; every guild between `15%–30%` 1st-place rate; zero dominant auto-pick guilds.

### Measured Dead Turns by Table Size (`100` games/table)
| Table Size | Board Nodes | Survival % | Avg VP | Dead Turns / Player | Status |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **1J (Solo)** | `13` (+1 neutral) | `41%` | `38.17` | `0.01` | Survival below `60%` target |
| **2J** | `15` (`7.50`/p) | `84%` | `49.10` | `0.56` | Healthy |
| **3J** | `22` (`7.33`/p) | `99%` | `53.11` | `0.97` | Watch ceiling (`99%` surv.) |
| **4J** | `26` (`6.50`/p) | `99%` | `51.33` | `1.78` | Above `≤1.0` dead-turn target |
| **5J** | `30` (`6.00`/p) | `99%` | `48.84` | `3.21` | Action-starvation bottleneck |

### Single-Variable Tuning Protocol
1. **Mercaderes Uplift (1 lever at a time)**: Test upgrading `Sede` output (`+1 ⭐` alongside the `1:1` swap), adjusting Mercaderes' starting stash (`1🪵 1🪸 1⚙️ 1⭐`), or shifting `Hito 6` to grant `+1` free basic resource instead of requiring a `Comerciar` action first. Never buff multiple levers in the same cycle.
2. **Carpinteros Trim (only if spread stays `>6 VP`)**: Measure whether `Hito 3` (`+1 🪵` on `Recolectar` = `4` res/action) or `Sede` (`2 🪵`) drives the `+5.02 VP` surplus before editing either number.
3. **4J–5J Dead-Turn Relief**: Separate `D8 = 2` lockout dead turns from late-game slot exhaustion. Test one knob: (a) allow `Reparar` overflow into a `🏛️ Monum.` / `2 ⭐` fallback, (b) add a 4th `Fortificar` or `Bombas` slot strictly at `5J`, or (c) guarantee `Convocar` never creates dead turns in R9–R12.

---

## 2. Rules Templating & *En Claro* Linter

Every card (`114/114`), Guild Board (`5/5`), Player Aid side (`2/2`), and Rulebook section (`15` pages) must pass all five deterministic checks:

1. **Mandatory Timing Prefix**: Formal effects open with exactly one canonical symbol: `💥` (Inmediato), `🔄` (1/ronda), `⚡` (1/partida), `♾️` (Pasiva), or `⌛` (Fin de partida).
2. **Exact Resource & Action Nouns**: Never mix legacy aliases (`REFORZAR` → `FORTIFICAR`, `1 ficha 🛡️ (+2)` instead of bare `+2 Def.`, `🌊` permanent flood tokens never removed).
3. **Scaling & Exemption Clauses**: Climate Events declare `1–2J / 3–4J / 5J` thresholds explicitly and note `0` basic-resource exemption on forced losses; optional Phase 1 builds explicitly state *"antes del D8"*.
4. **Flooded-Card Behavior**: Every District card *En Claro* summary implies or confirms the core rule: when rotated with `🌊`, it loses `+1` defense, bonuses, and abilities, **but keeps `🏆`**.
5. **Zero-Jargon Blind-Test Rule**: An *En Claro* box must stand alone in plain Spanish/English without referencing internal IDs (`rep-t-3`), unprinted formulas, or requiring a Manual page lookup mid-turn.

---

## 3. Solo 2.0 Difficulty & Rank Calibration

### Current Measured Solo Benchmark (`25` games/cohort · `n = 100`)
| Cohort | Setup & Rules | Survival % | Avg VP | Win VP Avg | `Leyenda 95+` |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **S01 · Solo 1.0 Base** | `4` active + `1` Helper (`−1` rec.), Tide `0 / 14` | `48%` | `50.32` | `74.92` | `0%` |
| **S02 · Solo 2.0 Normal** | `4` + `5th` *Estándar*, Tide `0 / 14`, skips `6. Sede` | `44%` | `43.84` | `75.45` | `0%` |
| **S03 · Solo 2.0 Maestro** | `4` + `5th` *Estándar*, Tide `1 / 14`, includes `6. Sede` | `44%` | `39.64` | `74.45` | `0%` |
| **S04 · Solo 2.0 Leyenda** | `4` + `5th` *Estándar*, Tide `2 / 13`, collapse `+1 📈` | `28%` | `18.88` | `65.86` | `0%` |

### Calibration Diagnostic Questions
- **Why is `95+` unreachable (`0/100`)?** Winning scores cluster around `65.9–75.5 VP` against the official ladder (`<65` Dique · `65–79` Capataz · `80–94` Maestro Hidráulico · `95+` Leyenda). Either (a) recalibrate the ladder thresholds to match achievable score distribution (e.g., testing `55 / 68 / 80`), OR (b) confirm whether expert human play consistently clears `95+` through `Blueprint ⌛` + `Hito 9` + `Integrity` chaining that the heuristic bot misses.
- **Survival Spread**: Solo 1.0/2.0 sit at `44%–48%` (below the `60%–75%` target), and Leyenda sits at `28%`. Verify whether loss is driven primarily by **Tide ceiling (`14 / 13`)** or **district flood collapse (`≥2` collapses / `≥4 🌊`)** before adjusting a single knob (e.g., Tide ceiling `+1` vs. R4/R8 Rival Monument guarantee).

---

## 4. Print-and-Play & Tabletop Simulator Ergonomics Checklist

- **Exact Component Totals (Dynamic Parity)**: `114` Poker cards (`63×88 mm`: `50` District, `12` Monuments, `26` Events, `26` Blueprints), `2` Central Boards (`280×210 mm`, `30` nodes = `13 / 15 / 22 / 26 / 30`), `5` Guild Boards (`280×210 mm`), `15`-page A4 Rulebook (`210×297 mm`), `1` Tarot Player Aid (`70×120 mm`, 2 sides), Welcome Placard (`140×90 mm`), and `9`-tab TTS Notebook.
- **Print Safety & Readability**:
  - White paper base with semantic color accents (ink-friendly for home A4 printing).
  - Grayscale/colorblind legibility: icons + labels always reinforce color (never color-only state).
  - No clipped text inside fitted SVG boxes across longest card names, Player Aid sides, or back-cover Tide table.
- **Tabletop Simulator Technical Limits**:
  - Every exported sprite sheet and board PNG stays `≤ 4000 px` per side with embedded `pHYs` DPI metadata.
  - Native `Custom_Board` objects for boards (`0.50` Central, `0.42` Guild); rectangular `Custom_Tile` ratios for Manual A4 (`3.612×5.108`), Tarot Player Aid (`1.40×2.40`), and Welcome Placard (`2.408×1.548`).
  - Exported rules file inside the bundle is **`rules/Reglas_0.10.0.md`**, matching the active `v0.10.0 (Playtest Beta)` Manual, Welcome Placard, and `LEGAL_AND_COPYRIGHT.txt`.
