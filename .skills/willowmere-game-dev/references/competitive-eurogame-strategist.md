# Competitive Eurogame Strategist Reference Lens (Willowmere v0.10.0)

> **Purpose**: Quantitative action-efficiency, resource-conversion, blocking,
> and semi-cooperative game-theory stress testing for *Willowmere: El Valle de
> los Sauces* (`v0.10.0`). Written in English for international balancing.

---

## 1. Action Efficiency & Opportunity Cost (`🏆 / Worker`)

Evaluate every Municipal Action (`1–8`) and card trigger against its true
opportunity cost (the best unpicked action on the board):

| Action Space | Baseline Yield per Worker | Direct `🏆` Equivalent | Hidden Tempo / Risk |
| :--- | :--- | :--- | :--- |
| `1. Recolectar` | `3` basic resources (`3` same or `2+1`) | `~3.0 🏆` latent (`1:1` District parity) | `+1 🪵` at `Carpinteros` Hito 3 (`4` res!) |
| `2. Reparar (District)` | Spend `2–3` res → `+1` Perm Def + card `🏆` + power | `2.0–3.0 🏆` + ongoing trigger | Exposes owner to **majority healthy flip** |
| `2. Reparar (Monument)` | Spend `2` res (1 half; req. `≥1`/`≥2` 🧩) → `+1.5` share of `+3` Def + `2 🏆` (`4 🏆` Solo) + `+1 Rep` | `2.0 🏆` + `0.33–1.00 🏆` Rep (`1.00 🏆/res`) | Immune to flooding; requires 2nd partner (except Solo) |
| `3. Investigar` | `1` Blueprint (`📐`) | Variable (`+2` to `+5 🏆` endgame/engine) | Zero immediate defense; vulnerable to Winter Tide |
| `4. Casa de Bombas` | Pay `2` res → `−2` Tide + `1 ⭐` + Tide bonus (`+1/+2 🏆`) | `1–2 🏆` + `0.5` res + valley survival | Best `🏆/action` when Tide `≥15` (`+2 🏆`) |
| `5. Fortificar` | `+1` shield token (`+2` round Def; `+3` w/ `Canteros Hito 3`) + `1 ⭐` | `0.5` res (`1 ⭐`) + saves `-5 🏆` collapse | Temporary (discarded in Phase 3 after shields resolve) |
| `6. Sede del Gremio` | Guild Sede power + `+1` Reputation | `~1.5–2.5` res + `0.33–1.00 🏆` Rep | Single slot per Guild—high indirect blocking value |
| `7. Comerciar` | Up to `2` swaps (`2:1` bank or `1:1` player) | `0` net if `2:1` (emergency fix) | `1:1` + `1 ⚙️` (`Fundidores Hito 6`) or `+1 ⭐` (`Mercaderes Hito 6`) |
| `8. Convocar` | `4th worker` (`1🪵+1🪸+1⚙️`, needs `≥1` card) OR `+3 ⭐` | Unlocks `1` extra action for all remaining rounds | Must fire by **R3–R4** to yield `8–9` extra actions |

---

## 2. Resource Conversion Chains & Hoarding Traps

- **Primary Faucets**: Guild-specific starting stash (`3🪵 1🪸` Carpinteros · `1🪵 2🪸 1⚙️` Canteros · `1🪵 1🪸 2⚙️` Fundidores · `1🪵 1🪸 1⚙️ 1⭐` Mercaderes · `1🪵 2🪸 1⚙️ 1⭐` Vigías), `Recolectar`,
  `Sede` powers, and `⭐` engines (`12` District cards + `4` Blueprints touch `⭐`).
- **Conversion Floor vs. Engine Ceiling**:
  - Phase 2 Free Action floor: `2 ⭐ → 1 basic resource` (`50%` efficiency).
  - Engine upgrades (`Horno de Temple al Vapor`, `Prensa Hidráulica`, `Diplomacia
    de Tetera`): `1 ⭐ → 1 resource` (`100%` efficiency, doubles Calidez value).
- **Hoarding Risk (`Cap 10`)**: Holding `>6` of any resource past Round 8 signals
  an action bottleneck (`Reparar` slots capped at `1` per District, or D8 `2`
  locking `Reparar` across all 5 Districts). Every extra unspent token above what
  fits in remaining `Reparar`/`Casa de Bombas` actions is wasted tempo.

---

## 3. Free-Rider Loops & Semi-Cooperative Game Theory

In semi-cooperative Eurogames, rational players minimize private defense spending
while letting tablemates carry shared survival—unless private incentives align:

1. **Monument vs. District Balance**: A Monument half pays `2 🏆 + 1 Rep` for
   `2` resources (`1.00 🏆/res`, `4 🏆` in Solo) with flood immunity and requires
   `≥1` (`R1`) / `≥2` (`R7+`) built District cards, keeping Districts competitive.
2. **Flood-Flip Deterrence & Integrity**: Because the **majority healthy owner**
   must flip one of their own healthy cards first, keeping `≥2` healthy cards in
   a District at endgame grants `+1 🏆` Integrity—turning protection into real VP.
3. **Anti-Free-Rider Audit Checks**:
   - Track solo vs. 2P–5P Monument completion timing (`R1–R6` vs `R7+` reveal).
   - Verify whether `Comerciar` `1:1` player deals and `Fortificar` (`+1 ⭐`) reward
     active cooperators enough to outscore passive `Recolectar -> Monument` lines.
   - In **Solitario 2.0** (*El Gremio Rival*: `5th` *Estándar* worker, `D8 Rival`, `D12` market rotation + `11–12` Monument Coste A with R4/R8 guarantee), verify whether completing Coste B (`2` res → `2 🏆 + 1 Rep`) keeps Normal/Maestro/Leyenda inside the `<65 / 65–79 / 80–94 / 95+` rank ladder without starving District defense.

---

## 4. Three-Act Pacing & Timing Windows

- **Early Game (Primavera, R1–R3, Tide `+1/r`)**: Unlock `4th worker` via
  `Convocar` (requires `≥1` built card first), hit Guild `Hito 3`, place core
  passive/recurring `🔄` engines while Tide is `3–6`.
- **Mid-Game Pivot (Verano/Otoño, R4–R8, Tide `+2/r`)**: Transition from engine
  setup to Monument co-financing—especially **Round 7**, when the second batch
  of `6` Monuments is revealed (`8R` short mode ends at Round 8).
- **Late-Game Crunch (Invierno, R9–R12, Tide `+3/r`, `+4/r` at 4–5P with `+2/+3/+3/+4` seasons)**: Work
  backward from final scoring (`District 🏆 + Monuments + Guild Milestones +
  Blueprints + Ties − 5 🏆 per Collapse`). Abandon slow resource engines after R9
  in favor of `Casa de Bombas` (`+2 🏆` if Tide `≥15`), `Fortificar` (`+2` shield),
  and endgame `⌛` Blueprints.
