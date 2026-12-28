---
name: "willowmere-game-dev"
description: >-
  Prompt optimization and tabletop development skill tailored for Willowmere:
  El Valle de los Sauces (v0.10.0). Synthesizes contract-capture prompt
  engineering, Board Game Designer 3-tier playtesting, Competitive Eurogame
  Strategist efficiency/free-rider analysis, and cozy river-delta art direction.
---

# Willowmere: Board Game Development & Prompt Optimizer Skill

Use this skill whenever designing cards, auditing rules clarity, stress-testing
economy/free-rider loops, running international playtests, or crafting art
prompts for **Willowmere: El Valle de los Sauces** (`© 2026 Luis Alfredo Garacciolo`).

Companion English reference guides (for international playtesting & strategy):
- `references/board-game-designer.md` — Rapid prototyping, meaningful trade-offs,
  Solo/Group/Blind playtest protocols, observe-don't-explain, one-variable tuning.
- `references/competitive-eurogame-strategist.md` — `🏆/action` opportunity cost,
  conversion chains, hoarding caps, free-rider deterrence, and R1–R12 pacing math.
- `references/development-diagnostics-qa.md` — Guild balance & 4–5P dead-turn tuning,
  rules templating & *En Claro* linting, Solo 2.0 difficulty/rank calibration, and
  Print-and-Play / TTS ergonomics audit.

---

## 1. Willowmere Ground Truth (v0.10.0 Invariants)

Never contradict these core system rules when generating or reviewing content:

- **Genre & Structure**: 1–5 player semi-cooperative Eurogame (worker placement,
  crisis mitigation, variable guild powers). Standard game: 12 rounds across
  4 seasons (`Primavera +1`, `Verano +2`, `Otoño +2`, `Invierno +3`; `+2/+3/+3/+4` at 4–5P);
  Short game: 8 rounds.
- **Communal Districts (5)**: *El Muelle Largo*, *Mercado de Zarzas*,
  *Jardines de Sauce*, *El Taller de Latón*, and *El Faro de la Ribera*.
  Districts have no owners; starting Permanent Defense is `3` each.
- **Guilds & Species (5)**: *Carpinteros*, *Canteros*, *Fundidores*,
  *Mercaderes*, *Vigías*. Each guild welcomes all five valley species
  (otters, turtles, beavers, capybaras, sea lions).
- **Economy & Caps**:
  - Starting resources (by Guild):
    - *Carpinteros*: `3 🪵, 1 🪸, 0 ⚙️, 0 ⭐`
    - *Canteros*: `1 🪵, 2 🪸, 1 ⚙️, 0 ⭐`
    - *Fundidores*: `1 🪵, 1 🪸, 2 ⚙️, 0 ⭐`
    - *Mercaderes*: `1 🪵, 1 🪸, 1 ⚙️, 1 ⭐`
    - *Vigías*: `1 🪵, 2 🪸, 1 ⚙️, 1 ⭐`
  - Max `10` per resource type; max `10` Calidez (`⭐`); max River Tide `20`.
  - Free Action (Phase 2): `2 ⭐ → 1 basic resource` (🪵/🪸/⚙️), unlimited/round.
- **Municipal Actions (8) & D8 Lockout (`13 / 15 / 22 / 26 / 30` nodes in 1–5P)**:
  1. `Recolectar` (3rd slot opens at 2P+) · 2. `Reparar` (dedicated `🏛️` slot opens at 3P+) · 3. `Investigar` ·
  4. `Casa de Bombas` · 5. `Fortificar` (`+1 ficha 🛡️ (+2)` + `+1 ⭐`) ·
  6. `Sede del Gremio` (1/active guild) · 7. `Comerciar` · 8. `Convocar`.
  Phase 1 order: `Event -> Tide surge -> Effect/Mitigation (0 basic resources exempt on forced loss) -> D8` (never repeats; `Ojo de Tormenta` applies here; `2` locks `Reparar` in all 5 districts).
- **Flood & Collapse Math (Phase 3)**:
  - `Defensa Total < Marea` adds `1 🌊` permanently onto 1 healthy District card
    (majority healthy owner chooses and must flip 1 own healthy card first if any;
    rotates card: loses `+1` defense, bonuses, and abilities, keeps `🏆`).
  - Phase 3 shield effects (`ev-15`, `ev-17`, `mon-1`) resolve in Phase 3 before
    all `+2 🛡️` tokens are discarded.
  - `3 🌊` on one district = **Colapso** (`−5 🏆` to every player at end).
  - **Shared Defeat**: `≥ 4 🌊` on one district OR `≥ 7 🌊` across the valley
    causes a **group loss with no individual winner** (50% score kept only as benchmark).
    Solo 1.0 (*El Guardián del Cauce Silencioso*): starts at Tide `0` (2P: `1`, 3P: `2`, 4–5P: `3`), `4` active workers from R1 + `1` neutral helper (`−1` resource on `Reparar`/`Bombas`, no `Sede`), defeat at `≥ 2` collapsed districts, `≥ 4 🌊` in 1 district, OR Tide `14`.
    Solo 2.0 (*El Gremio Rival del Estuario*): `4` active workers from R1 + `5th` neutral worker in *Estándar* mode (no `−1` discount, no `Sede`) + `D8 Rival` blocking 1 slot in Phase 1 (skips `6. Sede` on Normal; allowed on Maestro/Leyenda) + `D12` market rotation (`1–10`) & Monument Coste A co-financing (`11–12`, guaranteed in R4 & R8 if absent). Difficulty tiers: **Normal** (Tide `0`, loss `14`), **Maestro** (Tide `1`, loss `14`), **Leyenda** (Tide `2`, loss `13`, repeated collapsed district `+1 📈`).
    Official Solo Rank Ladder: `<65` Dique Agrietado · `65–79` Capataz de la Ribera · `80–94` Maestro Hidráulico · `95+` Leyenda del Valle de los Sauces.
- **Monuments (`🏛️`), Integrity & Guild Reputation**:
  - All 12 Monuments (6 R1 + 6 R7) cost `4` (`2+2`), give `+3` permanent defense and `2 🏆` per
    partner (`4 🏆` in Solo at 100% cost), never flood, require `≥1` built District
    (`R1` batch) or `≥2` (`R7+` batch), and grant `+1 Reputación`.
  - Endgame Integrity: `+1 🏆` per communal District where you keep `≥2` healthy
    (unflooded) District cards.
  - Guild Milestones: `3 / 6 / 9` (`2 / 4 / 6` optional fast track in 8-round mode).
- **Deck Totals (114 Poker Cards · 63×88 mm)**:
  - `50` District cards (10 per district, `122` total cost / `122 🏆` = `1:1` parity; `41 🪵 / 40 🪸 / 41 ⚙️`) ·
    `12` Monuments · `26` Climate Events · `26` Architectural Blueprints (unlimited hand;
    exhausted Events/Blueprints decks reshuffle discards).
  - Effect timings: `💥 Inmediato`, `🔄 1/ronda`, `⚡ 1/partida`, `♾️ Pasiva`, `⌛ Fin de partida`.

---

## 2. Prompt Optimization Pipeline (4 Steps + Selectable Design Lens)

1. **Contract Capture**: Identify deliverable, output language (`EN` for
   international playtesting or `ES` for canonical copy), active **Design Lens**
   (`Balanced`, `Board Game Designer`, `Competitive Euro Strategist`,
   `Blind Playtest Facilitator`, or `Development Diagnostics & QA`), and target model.
2. **Gap Analysis**: Detect missing numbers, ambiguous timing (`💥/🔄/⚡/♾️/⌛`),
   action-efficiency imbalances, player-count scaling holes (`1P` vs `2P` vs `5P`),
   free-rider loopholes, or missing *En Claro* wording.
3. **Willowmere Grounding**: Inject exact resource symbols, caps (`10`), flood
   permanence rules, and communal-district boundaries without complexity bloat.
4. **Copy-Ready Output**: Return a crisp prompt plus quantitative verification
   thresholds and a single-variable test check.

---

## 3. Mode A — Mechanics, Balance & Rules Clarity

- **Cost-to-Value Parity**: Check total resource cost (`🪵 + 🪸 + ⚙️`) against
  District `+1` permanent defense, printed `🏆` (`1:1` baseline), Monument
  `2 🏆 + 1 Rep` (`4 🏆` Solo) + Integrity (`+1 🏆`), and recurring trigger power.
- **Conversion & Anti-Hoarding Check**: Verify `⭐` generators/sinks against the
  `2 ⭐ → 1 basic resource` floor and `10`-token caps.
- **En Claro Standard**: Every card (`114/114`) needs a concise, zero-jargon
  *En Claro* summary explaining exact timing, flooded behavior, and edge cases.

---

## 4. Mode B — Playtest Analysis, Economy Stress-Testing & Edge Cases

- **3-Tier Playtest Discipline**: Tag every diagnostic as **Solo Stress Test**,
  **Group Strategy Test**, or **Blind Rules Test** (*Observe, Don't Explain*).
- **Strategy & Free-Rider Axes**:
  - Action-efficiency ceiling (`🏆/worker`) across `Recolectar`, `Reparar`,
    `Casa de Bombas`, `Convocar` (R1–R4 vs late game), and `Sede`.
  - Free-rider check: Are players skipping District builds to avoid majority-healthy
    flood flips while sniping Monument halves?
  - Pacing windows: Round 7 Monument reveal, 8-round fast track (`2/4/6` Rep),
    Invierno Tide `+3` (`+2/+3/+3/+4` across all 4 seasons at 4–5P), and Solo `14` Tide loss threshold.
- **Single-Variable Rule & Kill Criteria**: Demand concrete pass/fail thresholds
  (`60%–75%` valley survival rate, `<65 / 65–79 / 80–94 / 95+` solo rank ladder, `≤1` dead turn
  per player/game, zero dominant uncontested strategies) and change one knob at a time.

---

## 5. Mode C — Card & Board Art Generation Prompts

- **Style Anchor**: Storybook ink-and-watercolor architectural illustration with
  crisp warm-ink linework, sunlit river-delta wood, coral stonework, and riveted
  brass gauges.
- **Subject Grounding**: Anthropomorphic river artisans (otters, turtles,
  beavers, capybaras, sea lions) dressed in practical craft aprons, never
  plastic 3D figures or neon sci-fi glow.
- **Layout & Aspect Discipline**: Leave clean breathing room at top/bottom for
  Poker card (`63×88 mm`, `3:4` or `4:3` art window) headers and effect boxes;
  avoid embedded text inside generated artwork.

---

## 6. Context Grounding & Model Routing

- **Attached Context Priority**: When a prompt includes an attached **Card**,
  **District** (10-card pool & `🪵/🪸/⚙️` totals), **Guild** (starting stash,
  `Sede`, `Hito 3/6/9`), or **Manual Page** excerpt, treat those exact numbers
  and wording as authoritative ground truth—never override them with generic
  estimates.
- **Downstream Model Routing**:
  - Recommend reasoning-strong text models (`gemini-4-neon` / `gemini-4-hydrogen`)
    for multi-variable balance math, Solo 2.0 probability, and *En Claro* linting.
  - Recommend image-generation models (`gemini-3.1-flash-lite-image` /
    `gemini-nano-banana-3`) for Mode C card and board art prompts.
