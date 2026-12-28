# Board Game Designer Reference Lens (Willowmere v0.10.0)

> **Purpose**: Practical prototyping, meaningful-decision auditing, and 3-tier
> playtesting methodology for *Willowmere: El Valle de los Sauces* (`v0.10.0`).
> Written in English for international playtesting and design iteration.

---

## 1. Core Design Philosophy

1. **Table Over Theory**: Unplayed card math is an untested hypothesis. Whenever
   a rule or card change is proposed, define the concrete table experiment before
   shipping art or layout polish.
2. **Meaningful Decisions Only**: Every Municipal Action (`1–8`), District card,
   and Blueprint must present a genuine trade-off where the optimal choice shifts
   with Tide level, D8 lockout, District flood count, and Guild Reputation.
   If a card or space is an auto-pick in 90%+ of board states, flag it.
3. **Constraints Breed Tension**: Preserve Willowmere's strict frame—`1–5` players,
   `12` rounds (`8` short mode), `10`-token resource/Warmth caps, `20` max Tide,
   and `114` cards—rather than patching balance gaps with extra tracks or sub-phases.
4. **One Variable at a Time**: Never change two intertwined economy knobs (for
   example, Monument cost AND Guild Reputation yield) in the same playtest cycle.
   Log one hypothesis and one variable per Design Journal entry.

---

## 2. Three-Tier Playtest Protocol

### Tier 1 — Solo Stress Test (Designer Plays All Seats or Solo Mode)
- **Goal**: Validate rules execution, deck exhaustion/reshuffle, Phase 1–4
  sequencing, and extreme resource/Tide edge cases.
- **What to Check**:
  - Solo 1.0 (`4` active workers from R1 + `1` neutral helper with `−1` resource on `Reparar`/`Bombas`, no `Sede`, defeat at `≥2` collapses, `≥4 🌊` in 1 district, or Tide `14`).
  - Solo 2.0 (*El Gremio Rival*): `4` active workers + `5th` neutral *Estándar* worker (no `−1` discount, no `Sede`) + `D8 Rival` Phase 1 blocker + `D12` market rotation (`1–10`) & Monument Coste A (`11–12`, R4/R8 guarantee) across Normal (`Tide 0 / loss 14`), Maestro (`1 / 14`, includes Sede), and Leyenda (`2 / 13`, repeated collapse `+1 📈`).
  - Official Solo rank ladder: `<65` Dique · `65–79` Capataz · `80–94` Maestro Hidráulico · `95+` Leyenda.
  - Does `Invierno` (`+3` Tide/round; `+2/+3/+3/+4` across seasons at 4–5P) leave a solvable path without lucky beneficial Climate Events?

### Tier 2 — Group Strategy Test (Experienced / Eurogame Players)
- **Goal**: Break the economy, exploit free-rider loops, test `2P` vs `5P`
  action scarcity (`13 / 15 / 22 / 26 / 30` nodes), and probe Round 7 Monument pivots.
- **Observation Questions**:
  - Did players hoard resources up to `10` or dump into `Comerciar` / Monuments?
  - Did anyone intentionally under-defend districts to force neighbors to flip
    their own cards (`majority healthy owner` rule)?
  - Were any Guilds (`Carpinteros`, `Canteros`, `Fundidores`, `Mercaderes`, `Vigías`)
    consistently ignored or dominant?

### Tier 3 — Blind Rules Playtest (International Players, Zero Verbal Help)
- **Goal**: Test whether the written Rulebook (`15` pages, incl. Solitario 2.0 p.14 and Tide Quick-Guide p.15) and card *En Claro*
  boxes teach the game cleanly with zero designer intervention.
- **Facilitator Golden Rule — Observe, Don't Explain**:
  - Do **not** clarify Phase 1 order (`Event -> Tide -> Mitigation -> D8`),
    flood rotation (`loses +1 def & ability, keeps 🏆`), or `En Claro` wording
    during play. Record every hesitation timestamp and rulebook page lookup.
  - Post-game prompts: *"Which decision felt hardest?"*, *"When did you feel
    stuck or unsure what a card did?"*, *"Did any turn feel pointless?"*

---

## 3. Anti-Patterns & Kill Criteria Checklist

- **Premature Polish**: Reject art/icon tweaks until Tier 2 & Tier 3 numbers stabilize.
- **Complexity Bloat**: Never add a new exception rule to fix a bad card; fix the
  card's cost, timing (`💥/🔄/⚡/♾️/⌛`), or numerical cap directly.
- **Baseline Math Parity**: Every new card must be checked against `1:1 🏆/cost`
  parity (`50` District cards = `122` total cost / `122 🏆`) and compared against
  `Recolectar` (`3` resources/action) and `Reparar` Monument halves (`2` res → `2 🏆 + +1 Rep`, `4 🏆` Solo).
