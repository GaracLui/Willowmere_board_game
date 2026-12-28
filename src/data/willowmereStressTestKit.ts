import boardGameDesignerLensRaw from '../../.skills/willowmere-game-dev/references/board-game-designer.md?raw';
import competitiveStrategistLensRaw from '../../.skills/willowmere-game-dev/references/competitive-eurogame-strategist.md?raw';

export type StressTestAxisId = 'efficiency' | 'conversion' | 'freerider' | 'pacing';
export type PlaytestTier = 'solo' | 'group' | 'blind';
export type PlaytestRoundMode = '12R' | '8R';
export type PlaytestOutcome = 'victory' | 'collapse-loss' | 'tide-loss';
export type PlaytestVerdict = 'keep' | 'tune' | 'revert';

export interface StressTestMeta {
  filename: string;
  version: string;
  language: 'EN';
  scopeLabel: string;
}

export const WILLOWMERE_STRESS_TEST_META: StressTestMeta = {
  filename: 'WILLOWMERE_ECONOMY_STRESS_TEST_v0.10.0_EN.md',
  version: 'v0.10.0',
  language: 'EN',
  scopeLabel: 'Economy · Free-Rider Loops · 1–5P Pacing',
};

export interface ActionEfficiencyRow {
  action: string;
  d8Number: number;
  slotsByPlayers: string;
  directYield: string;
  vpEquivalent: string;
  opportunityRisk: string;
  severity: 'Optimal' | 'Watch' | 'Bottleneck';
}

export const ACTION_EFFICIENCY_MATRIX: ActionEfficiencyRow[] = [
  {
    action: '1. Recolectar (Gather)',
    d8Number: 1,
    slotsByPlayers: '2 (1P) · 3 (2–3P) · 4 (4–5P)',
    directYield: '3 basic resources (3 same or 2+1)',
    vpEquivalent: '~3.0 🏆 latent (at 1:1 District parity)',
    opportunityRisk:
      'High floor; Carpinteros Hito 3 raises yield to 4 res (+1 🪵). Watch if 2P–3P rush Gather over Blueprints.',
    severity: 'Optimal',
  },
  {
    action: '2. Reparar — District Card',
    d8Number: 2,
    slotsByPlayers: '5 total (1 per District)',
    directYield: '+1 Perm Def + card 🏆 + card trigger',
    vpEquivalent: '1.00 🏆/res (avg 2.44 res → 2.44 🏆)',
    opportunityRisk:
      'D8 roll 2 locks all 5 Reparar slots for the round. Majority healthy owner bears forced flood-flip risk.',
    severity: 'Watch',
  },
  {
    action: '2. Reparar — Monument Half',
    d8Number: 2,
    slotsByPlayers: '1/dist. (1–2P) · dedicated 🏛️ slot opens at 3–5P (req. ≥1/≥2 🧩)',
    directYield: '+1.5 share of +3 Def + 2 🏆 (4 🏆 Solo) + 1 Rep',
    vpEquivalent: '1.00 🏆/res + 0.33–1.00 🏆 Rep',
    opportunityRisk:
      'Matches District 1.00 🏆/res parity, gated by ≥1 (R1) / ≥2 (R7+) District builds while staying flood-immune.',
    severity: 'Optimal',
  },
  {
    action: '3. Investigar (Research)',
    d8Number: 3,
    slotsByPlayers: '1 (1–2P) · 2 (3–4P) · 3 (5P)',
    directYield: '1 Architectural Blueprint (📐)',
    vpEquivalent: 'Variable (+2 to +5 🏆 endgame/engine)',
    opportunityRisk:
      'Zero Defense added; over-drafting early risks Winter Tide spike if tablemates rely on you to build.',
    severity: 'Optimal',
  },
  {
    action: '4. Casa de Bombas (Pumps)',
    d8Number: 4,
    slotsByPlayers: '1 (1–2P) · 2 (3P) · 3 (4–5P)',
    directYield: 'Pay 2 res → Tide −2 + 1 ⭐ (+1/+2 🏆)',
    vpEquivalent: '1.0–2.0 🏆 + 0.5 res + global Tide relief',
    opportunityRisk:
      'Peak tempo at Tide ≥15 (+2 🏆). Underused in Spring unless Tide spikes early from Catastrophic Events.',
    severity: 'Optimal',
  },
  {
    action: '5. Fortificar (Fortify)',
    d8Number: 5,
    slotsByPlayers: '1 (1–2P) · 2 (3P) · 3 (4–5P)',
    directYield: '+1 Shield (+2 round Def) + 1 ⭐',
    vpEquivalent: '0.5 res + averts −5 🏆 collapse',
    opportunityRisk:
      'Pure tempo loss when Valley is safe, mandatory crisis valve in Invierno (Shields discard end of Phase 3).',
    severity: 'Optimal',
  },
  {
    action: '6. Sede del Gremio (Guild HQ)',
    d8Number: 6,
    slotsByPlayers: '5 total (1 per Guild)',
    directYield: 'Sede ability + 1 Guild Reputation',
    vpEquivalent: '~1.5–2.5 res + 0.33–1.00 🏆 Rep',
    opportunityRisk:
      'High blocking tension: only 1 pawn per Guild/round. Carpinteros (+2🪵) vs Mercaderes (+1 any + 1:1) set early ceiling.',
    severity: 'Optimal',
  },
  {
    action: '7. Comerciar (Trade)',
    d8Number: 7,
    slotsByPlayers: '1 (1–2P) · 2 (3–4P) · 3 (5P)',
    directYield: 'Up to 2 swaps (2:1 bank or 1:1 player)',
    vpEquivalent: '0 net on 2:1 (tax); +⚙️/+⭐ via Hito 6',
    opportunityRisk:
      'Taxed when solo or uncooperative; becomes net-positive engine only with Fundidores/Mercaderes Hito 6.',
    severity: 'Optimal',
  },
  {
    action: '8. Convocar (Summon)',
    d8Number: 8,
    slotsByPlayers: '1 (1–2P) · 2 (3–4P) · 3 (5P)',
    directYield: '4th Worker (1🪵+1🪸+1⚙️, ≥1 card) or +3 ⭐',
    vpEquivalent: '+20–27 🏆 upside if unlocked by R3',
    opportunityRisk:
      'Must unlock by R3–R4 to pay off. At 1–2P single slot creates sharp R2–R3 turn-order race; fallback +3 ⭐ preserves utility.',
    severity: 'Bottleneck',
  },
];

export interface ConversionChainRow {
  chainName: string;
  inputRate: string;
  outputRate: string;
  efficiencyNote: string;
  capOrBottleneck: string;
}

export const CONVERSION_CHAIN_MATRIX: ConversionChainRow[] = [
  {
    chainName: 'Phase 2 Free Conversion (Baseline Floor)',
    inputRate: '2 Calidez (⭐)',
    outputRate: '1 basic resource (🪵 / 🪸 / ⚙️)',
    efficiencyNote:
      '50% conversion floor; protects against unlucky D8 / Recolectar contention without costing a worker.',
    capOrBottleneck: 'Max 10 ⭐ hoarding cap prevents stockpiling beyond 5 emergency conversions.',
  },
  {
    chainName: '1:1 Calidez Engines (Taller & Blueprints)',
    inputRate: '1 Calidez (⭐), 1/round',
    outputRate: '1 ⚙️ (Horno), 1 🪵 (Prensa), or 1 Any (Diplomacia de Tetera)',
    efficiencyNote:
      'Doubles ⭐ purchasing power from 0.5 to 1.0 resource/⭐. Pairs strongly with Fortificar (+1 ⭐) and Puesto de Té (+1 ⭐).',
    capOrBottleneck: 'All District ⭐ engines stop working immediately if flooded (rotated).',
  },
  {
    chainName: 'Reverse Resource-to-⭐ Sinks',
    inputRate: '1 basic resource, 1/round',
    outputRate: '+1 Calidez (⭐) via Muelle/Mercado/Jardines cards',
    efficiencyNote:
      'Converts surplus Wood or Coral into flexible ⭐ across rounds, effectively laundering into Brass for Monuments.',
    capOrBottleneck: 'Weak if player already hits 10 ⭐ or holds 1:1 Guild Trade (Mercaderes).',
  },
  {
    chainName: '50-Card District Resource Demand Profile',
    inputRate: '41 🪵 · 40 🪸 · 41 ⚙️ (122 total)',
    outputRate: '122 base 🏆 + Defense + triggers (avg 2.44 cost)',
    efficiencyNote:
      'Near-symmetric 41/40/41 resource demand keeps Wood, Coral (🪸), and Brass balanced across Districts, Pumps, and Monuments.',
    capOrBottleneck: 'Max 10 per resource caps runaway hoarding; forces mid-round Reparar or Bombas.',
  },
];

export interface FreeRiderProbe {
  loopId: string;
  exploitVector: string;
  mechanism: string;
  builtInDeterrent: string;
  playtestSignal: string;
}

export const FREE_RIDER_PROBES: FreeRiderProbe[] = [
  {
    loopId: 'FR-01',
    exploitVector: 'Zero-District Monument Sniper',
    mechanism:
      'Attempt to build minimal District cards while rushing Monument halves (cost 2, flood-proof) as tablemates defend Districts.',
    builtInDeterrent:
      'Monument halves now yield 2 🏆 (1.00 🏆/res parity) and require ≥1 built District for R1 Monuments and ≥2 for R7+ Monuments.',
    playtestSignal:
      'Flag if winning player in 3–5P still exploits Monument halves over ≥2 healthy-District +1 🏆 Integrity bonuses.',
  },
  {
    loopId: 'FR-02',
    exploitVector: 'Majority-Flip Chicken Game',
    mechanism:
      'Players intentionally stop at 1 card in a threatened District so a rival holding 2+ healthy cards absorbs the mandatory forced flip (`Def < Tide`).',
    builtInDeterrent:
      'Each District where you keep ≥2 healthy cards at endgame awards +1 🏆 Integrity, plus Collapse (−5 🏆 all) and shared defeat (≥4/≥7 🌊).',
    playtestSignal:
      'Track how often players defend 2+ card Districts for the +1 🏆 Integrity threshold versus letting Districts take 1–2 🌊.',
  },
  {
    loopId: 'FR-03',
    exploitVector: '2P Cooperative Mutualism vs. Cutthroat',
    mechanism:
      'In 2-player games, both players share all 5 Round 1 Monuments effortlessly, eliminating scarcity on Cost A + Cost B.',
    builtInDeterrent:
      'Round 7 reveals 5 fresh Monuments simultaneously with Otoño/Invierno +2/+3 Tide surges and only 13–15 worker slots total.',
    playtestSignal:
      'Verify in 2P that R7–R12 still creates tough partner choices (cost mismatch or resource starvation).',
  },
  {
    loopId: 'FR-04',
    exploitVector: 'Pump Timing Free-Ride (Casa de Bombas)',
    mechanism:
      'Wait until Tide reaches 10 or 15 before using Casa de Bombas so you collect +1/+2 🏆 while forcing neighbors to Fortify early.',
    builtInDeterrent:
      'Event cards add +0.77 Tide/round on average (20 net across 26 cards), pushing Winter surges above base Defense if neglected.',
    playtestSignal:
      'Log round numbers of all Pump actions and check if Tide ≥15 triggers too safely or too late.',
  },
];

export interface PacingWindowRow {
  phaseWindow: string;
  tidePressure: string;
  strategicFocus: string;
  criticalCheck: string;
}

export const PACING_WINDOWS: PacingWindowRow[] = [
  {
    phaseWindow: 'Early · Primavera (R1–R3)',
    tidePressure: '+1/round base (+0.77 avg Event) → Tide ~4–6',
    strategicFocus:
      'Build ≥1 cheap District card (cost 2) to unlock Convocar (4th worker by R2–R3); secure Guild Hito 3.',
    criticalCheck:
      'At 1–2P, Convocar has only 1 slot. Check if losing the R2 Convocar race creates an unrecoverable −3 action deficit.',
  },
  {
    phaseWindow: 'Mid · Verano & Otoño (R4–R8)',
    tidePressure: '+2/round base → Tide ~9–15 by R8',
    strategicFocus:
      'Convert early engine resources into Permanent Defense cards (+1/+2 🧱) and **Round 7 Monument batch** (R8 ends Short Game).',
    criticalCheck:
      '8-round fast track uses 2/4/6 Reputation milestones. Verify Hito 6 is reachable without spamming Sede 6 times.',
  },
  {
    phaseWindow: 'Late · Invierno (R9–R12)',
    tidePressure: '+3/round (+4/round in 5P) → Tide 16–20 ceiling',
    strategicFocus:
      'Work backward from scoring: shift workers from Gathering to Casa de Bombas (+2 🏆 at ≥15), Fortificar, and Endgame ⌛ Blueprints.',
    criticalCheck:
      'At 5P (+4 Tide/round), verify 30 table nodes (including dedicated 🏛️ slot) can defend 5 Districts without mandatory Collapse cascade.',
  },
  {
    phaseWindow: 'Solo Mode (El Guardián del Cauce Silencioso)',
    tidePressure: 'Starts Tide 0; defeat at Tide 14, ≥2 Collapses, or ≥4 🌊 in 1 District',
    strategicFocus:
      '4 active workers from R1 + 1 neutral blocker (never enters Sede); pays 100% Monument cost (4 res → 4 🏆).',
    criticalCheck:
      'Verify target solo win band (60%–75% survival, <65 / 65–79 / 80–94 / 95+ ranks) + Integrity (+1 🏆/dist. ≥2 healthy).',
  },
];

export interface PlaytestTierProtocol {
  tier: PlaytestTier;
  title: string;
  audience: string;
  primaryGoal: string;
  facilitatorRules: string[];
  killCriteria: string[];
  postGameQuestions: string[];
}

export const PLAYTEST_PROTOCOLS: PlaytestTierProtocol[] = [
  {
    tier: 'solo',
    title: 'Tier 1 · Solo Stress Test',
    audience: 'Designer (playing Solo mode OR multi-handed 2P/5P simulation)',
    primaryGoal:
      'Verify rules integrity, Phase 1–4 triggers, deck reshuffles, and mathematical extremes before putting players at a table.',
    facilitatorRules: [
      'Run full 12-round 4–5P (+2/+3/+3/+4 seasonal Tide) and 8-round fast-track simulations without hand-waving Event losses.',
      'Deliberately test degenerate lines: Zero-District Monument rush, resource hoarding to cap 10, and consecutive D8 lockouts.',
      'Confirm Solo mode constraints: 4 active workers R1, neutral pawn cannot occupy Sede, defeat strictly triggers at Tide 14 or ≥2 Collapses.',
    ],
    killCriteria: [
      'Fail if game hits an unresolvable state or infinite loop (e.g., empty Event/Blueprint discard edge case).',
      'Fail if Solo survival rate drops below 40% or exceeds 85% across 5 logged runs.',
      'Fail if a player ends ≥2 turns unable to spend resources meaningfully due to D8=2 + slot caps.',
    ],
    postGameQuestions: [
      'Which Municipal Action felt dead in rounds 1–3 or rounds 10–12?',
      'Did any District hit 3 🌊 solely due to unlucky Event draw order?',
      'Which single numerical variable would tighten the closest bottleneck?',
    ],
  },
  {
    tier: 'group',
    title: 'Tier 2 · Group Strategy Test',
    audience: 'Experienced Eurogame players & co-designers (2P, 3P, 4P, 5P)',
    primaryGoal:
      'Stress-test indirect blocking, resource conversion chains, Monument free-rider deterrence, and Guild balance.',
    facilitatorRules: [
      'Encourage players to play selfishly within semi-cooperative bounds—test whether someone can win by refusing District defense.',
      'Track exact round when each player unlocks their 4th worker (Convocar), hits Hito 3/6/9, and completes Monuments.',
      'Change strictly ONE rule or card number between test sessions so cause and effect stay isolated.',
    ],
    killCriteria: [
      'Fail if ≥50% of games end in Shared Defeat (≥4/≥7 🌊) OR if Collapse threat never forces defense spending.',
      'Fail if a single Guild wins >40% of balanced 4P/5P sessions or is never drafted.',
      'Fail if Final Score spread between optimal District builder and Monument-only free-rider favors skipping Districts consistently.',
    ],
    postGameQuestions: [
      'What decision felt most agonizing—and was it because of scarcity or unclear math?',
      'Did you ever hoard >7 of a resource because Reparar or Bombas was blocked?',
      'Did Round 7 Monuments feel like an exciting pivot or an irrelevant bonus?',
    ],
  },
  {
    tier: 'blind',
    title: 'Tier 3 · Blind Rules Playtest',
    audience: 'International testers learning strictly from the 15-page Rulebook + En Claro card boxes',
    primaryGoal:
      'Audit rules teachability, Phase 1 timing clarity, flood-flip comprehension, and icon legibility with zero verbal coaching.',
    facilitatorRules: [
      'OBSERVE, DO NOT EXPLAIN: Stay silent during setup, Phase 1 sequence, and Phase 3 flood resolution—even if players misplay.',
      'Only intervene if the table completely stalls >3 minutes; log the exact Rulebook page or card ID where confusion happened.',
      'Pay special attention to: Phase 1 order (Event → Tide → Mitigation → D8), Phase 3 shield discard timing, and flooded card rotation (keeps 🏆, loses +1 & ability).',
    ],
    killCriteria: [
      'Fail if >1 rules misinterpretation alters final Collapse or Shared Defeat outcomes.',
      'Fail if players confuse En Claro card summaries with formal effect text more than twice per game.',
      'Fail if setup + first-round teach from written manual exceeds 25 minutes for Eurogame audiences.',
    ],
    postGameQuestions: [
      'Which rule or card icon forced you to re-read the manual?',
      'Was there any moment where you thought your flooded card lost its Victory Points (🏆)?',
      'What would you cut or clarify before publishing to international tabletop players?',
    ],
  },
];

export interface PlaytestJournalEntry {
  id: string;
  createdAt: string;
  tier: PlaytestTier;
  playerCount: number;
  roundMode: PlaytestRoundMode;
  outcome: PlaytestOutcome;
  topScore: number;
  lowScore: number;
  hypothesisTested: string;
  singleVariableChanged: string;
  freeRiderNotes: string;
  confusionMoments: string;
  verdict: PlaytestVerdict;
}

export function createStarterJournalEntry(): PlaytestJournalEntry {
  return {
    id: `pt-${Date.now()}`,
    createdAt: new Date().toISOString(),
    tier: 'group',
    playerCount: 4,
    roundMode: '12R',
    outcome: 'victory',
    topScore: 44,
    lowScore: 31,
    hypothesisTested:
      'Test whether Monument halves (2 res -> 3 VP + 1 Rep) encourage players to skip District cards in Rounds 4–8.',
    singleVariableChanged: 'Baseline v0.10.0 (no rule change; control session)',
    freeRiderNotes:
      '1 player delayed Convocar until R4 and co-financed 3 Monument halves; won ties on Rep but lost 5 VP from Taller collapse in R11.',
    confusionMoments:
      'Confirmed Phase 3 shield effects (ev-15 / mon-1) resolve before discarding +2 Shield tokens.',
    verdict: 'keep',
  };
}

export function formatDesignJournalMarkdown(entries: PlaytestJournalEntry[]): string {
  const header = `# Willowmere: International Playtest Design Journal (v0.10.0)\n\nGenerated: ${new Date().toISOString()}\nRule: Change **one variable at a time** per test cycle. Do not explain rules during Blind Tests.\n\n---\n\n`;
  if (entries.length === 0) {
    return `${header}_No playtest sessions logged yet._\n`;
  }
  return (
    header +
    entries
      .map((e, idx) => {
        const tierLabel =
          e.tier === 'solo'
            ? 'Tier 1 · Solo Stress Test'
            : e.tier === 'group'
              ? 'Tier 2 · Group Strategy Test'
              : 'Tier 3 · Blind Rules Test';
        return `## Session ${entries.length - idx} — ${tierLabel} (${e.playerCount}P · ${e.roundMode})
- **Date**: ${e.createdAt.slice(0, 10)}
- **Outcome**: ${e.outcome} | **Score Band**: ${e.lowScore}–${e.topScore} 🏆 (Spread: ${e.topScore - e.lowScore} 🏆) | **Verdict**: ${e.verdict.toUpperCase()}
- **Hypothesis Tested**: ${e.hypothesisTested}
- **Single Variable Changed**: ${e.singleVariableChanged}
- **Economy & Free-Rider Observation**: ${e.freeRiderNotes || 'None logged'}
- **Rules / En Claro Friction**: ${e.confusionMoments || 'None logged'}
`;
      })
      .join('\n---\n\n')
  );
}

// Single source of truth imported directly from .skills/willowmere-game-dev/references/
export const BOARD_GAME_DESIGNER_LENS_MD: string = boardGameDesignerLensRaw;
export const COMPETITIVE_STRATEGIST_LENS_MD: string = competitiveStrategistLensRaw;

export const WILLOWMERE_STRESS_TEST_REPORT_MD = `# Willowmere: El Valle de los Sauces (v0.10.0) — Economy, Free-Rider & Pacing Stress-Test Report

**Prepared for**: International Playtesting & Balance Iteration  
**Scope**: Action Efficiency (\`🏆/worker\`), Resource Conversion Chains, Semi-Cooperative Free-Rider Incentives, and 1–5P / Solo Pacing  
**Baseline Ground Truth**: 114 Poker cards (50 District = \`122\` total cost / \`122 🏆\`; 12 Monuments = \`4\` cost [\`2+2\`] / \`2 🏆\` [\`4 🏆\` Solo] / \`+3 Def\`; 26 Climate Events = \`+0.77\` avg Tide shift; 26 Blueprints), resource cap \`10\`, Calidez cap \`10 ⭐\`, max Tide \`20\`.

---

## 1. Executive Stress-Test Verdict

Willowmere v0.10.0 now enforces strict \`1:1 🏆/cost\` parity across both its 50 District cards (\`41 🪵 · 40 🪸 · 41 ⚙️ = 122\`) and its 12 Monuments (6 R1 + 6 R7, \`2 🏆\` per half / \`4 🏆\` Solo), reinforced by clean anti-hoarding guardrails (\`10\` resource cap, Phase 2 \`2 ⭐ → 1\` emergency conversion floor) and the \`+1 🏆\` Integrity bonus per District with \`≥2\` healthy cards. Three strategic dynamics remain priority targets for international Tier 2 & Tier 3 playtesting:

1. **Monument Prerequisite & Dedicated 3–5P Slot Validation**: Co-financing one side of a Monument yields \`2 🏆 + 1 Reputación\` for \`2\` resources (**\`1.00 🏆/resource\`** plus flood immunity, gated by \`≥1\` R1 / \`≥2\` R7+ District builds), with a dedicated \`🏛️ Monum.\` slot in \`2. Reparar\` at \`3–5P\`. Verify whether balanced District+Monument play cleanly outscores passive lines.
2. **Convocar R2–R3 Tempo Race at 1–2 Players**: \`Convocar\` has only \`1\` worker slot at \`1–2P\`, yet unlocking the 4th worker in Round 2 vs. Round 5 swings total game actions from \`44\` down to \`38\`. The \`≥1 built card\` prerequisite prevents Turn-1 rushing, but Turn-2 slot contention needs monitoring.
3. **4–5P Seasonal Surge (\`+2/+3/+3/+4\`) vs. Action Density**: With \`26–30\` Municipal Action nodes and \`+1\` Tide across all 4 seasons in 4–5P (total \`+12\` seasonal plus \`+0.77\` Event average), a 4–5P table must convert surplus resources into \`Casa de Bombas\` and \`Fortificar\` without creating dead late-game turns when D8 rolls \`2\` (locking \`Reparar\`).

---

## 2. Action Efficiency & Opportunity Cost Matrix

| Municipal Action | D8 | Nodes (1P / 3P / 5P) | Direct Yield | \`🏆\` Equivalent | Strategist Opportunity-Cost Note |
| :--- | :---: | :---: | :--- | :--- | :--- |
| \`1. Recolectar\` | 1 | 2 / 3 / 4 | 3 basic res (\`3\` same or \`2+1\`) | \`~3.0 🏆\` latent | \`Carpinteros Hito 3\` boosts to \`4\` res/worker |
| \`2. Reparar (District)\` | 2 | 5 (1/dist.) | \`+1\` Def + card \`🏆\` + ability | \`1.00 🏆/res\` | \`+1 🏆\` Integrity if \`≥2\` healthy in District |
| \`2. Reparar (Monument)\` | 2 | Dedicated \`🏛️\` (3–5P) | \`+1.5\` Def share + \`2 🏆\` (\`4\` 1P) + \`1 Rep\` | \`1.00 🏆/res + Rep\` | Req. \`≥1\` R1 / \`≥2\` R7+ 🧩; flood-immune |
| \`3. Investigar\` | 3 | 1 / 2 / 3 | \`1 📐\` Blueprint | \`+2–5 🏆\` endgame | Zero defense tempo; best paired with \`Vigías/Faro\` |
| \`4. Casa de Bombas\` | 4 | 1 / 2 / 3 | Pay 2 res → \`−2 📈\`, \`+1 ⭐\` | \`1–2 🏆\` at Tide \`≥10/15\` | Optimal late-game relief + VP double-dip |
| \`5. Fortificar\` | 5 | 1 / 2 / 3 | \`+1 🛡️ (+2)\`, \`+1 ⭐\` | Saves \`−5 🏆\` Collapse | \`Canteros Hito 3\` upgrades shield to \`+3\` |
| \`6. Sede del Gremio\` | 6 | 1 / 3 / 5 (1/active guild) | Sede ability + \`1 Reputación\` | \`~1.5–2.5 res + Rep\` | High indirect blocking—only 1 slot per guild |
| \`7. Comerciar\` | 7 | 1 / 2 / 3 | Up to 2 swaps (\`2:1\` bank / \`1:1\` player) | \`0\` net (\`2:1\`) | Profitable with \`Fundidores/Mercaderes Hito 6\` |
| \`8. Convocar\` | 8 | 1 / 2 / 3 | 4th worker (\`1🪵+1🪸+1⚙️\`) or \`+3 ⭐\` | \`+8–10\` extra actions | Requires \`≥1\` built card; R2–R4 critical window |

---

## 3. Resource Conversion Chains & Hoarding Analysis

- **Starting Liquidity**: \`2 🪵, 1 🪸, 1 ⚙️, 0 ⭐\` gives every player an immediate Turn-1/Turn-2 \`Reparar\` option (\`cost 2–3\`) before needing \`Recolectar\`, satisfying the \`Convocar\` prerequisite cleanly.
- **Calidez (\`⭐\`) Two-Tier Valuation**:
  - **Floor (\`0.5 res/⭐\`)**: Phase 2 Free Action (\`2 ⭐ → 1 basic resource\`, unlimited/round) keeps \`⭐\` from deadlocking while ensuring \`⭐\` never eclipses \`Recolectar\`.
  - **Engine Ceiling (\`1.0 res/⭐\`)**: \`Horno de Temple al Vapor\` (\`rep-t-3\`), \`Prensa Hidráulica\` (\`rep-t-9\`), and \`Diplomacia de Tetera\` (\`bp-18\`) double \`⭐\` conversion once per round—watch for snowball pairings with \`Puesto de Té Caliente\` or \`Horno de Recalentado\`.
- **Balanced Resource Demand**: District card costs total \`41 🪵\`, \`40 🪸\`, and \`41 ⚙️\`, eliminating the previous Coral deficit so all three basic resources stay tightly valued across Districts, Pumps, and Monuments.

---

## 4. Free-Rider Loops & Semi-Cooperative Deterrence Probes

1. **Zero-District Monument Sniper**: Test whether a player who builds exactly **1 cheap District card** (solely to unlock \`Convocar\`) and spends the rest of the game feeding Monument halves and \`Casa de Bombas\` consistently outscores dedicated District defenders.
   - *Watch Metric*: Compare average built District cards of 1st-place vs. last-place players across 3–5P sessions.
2. **Majority-Healthy Flood Chicken**: Because flooding forces the majority healthy owner in a District to flip one of their own healthy cards first, test whether rational players abandon a District at \`1 🌊\` or \`2 🌊\` to force an engine-heavy neighbor to absorb the flip.
3. **Collapse (\`−5 🏆\`) vs. Shared Defeat (\`≥4 / ≥7 🌊\`)**: Track how often the table cooperates in Rounds 9–12 vs. triggering accidental Shared Defeat (no winner). Target healthy tension: \`60%–75%\` valley survival rate.

---

## 5. Pacing Curve & International Playtest Benchmarks (1–5P)

| Mode / Player Count | Node Ratio (Slots/Player) | Critical Turning Point | Target Survival Rate | Target Winning \`🏆\` Band |
| :--- | :---: | :--- | :---: | :---: |
| **Solo (1P · 1.0 / 2.0)** | \`13\` (+1 neutral) | Tide \`0\` (\`1/2\` Maestro/Leyenda), \`14/13\` cap & Solo 2.0 D8/D12 Rival | \`60%–75%\` (act. \`41%–48%\`) | \`<65 / 65–79 / 80–94 / 95+\` |
| **2 Players (2P)** | \`15\` (\`7.50\`/player) | Tide \`1\` start, R2 \`Convocar\` 1-slot race & R7 Monuments | \`60%–75%\` (act. \`84%\`) | \`40–60 🏆\` (avg \`49.1\`) |
| **3 Players (3P)** | \`22\` (\`7.33\`/player) | Tide \`2\` start, \`Sede\` blocking & R9 Invierno \`+3\` | \`65%–80%\` (act. \`99%\`) | \`42–65 🏆\` (avg \`53.1\`) |
| **4 Players (4P)** | \`26\` (\`6.50\`/player) | Tide \`3\` start, \`+2/+3/+3/+4\` seasons & dedicated \`🏛️\` slot | \`65%–87%\` (act. \`99%\`) | \`40–62 🏆\` (avg \`51.3\`) |
| **5 Players (5P)** | \`30\` (\`6.00\`/player) | Tide \`3\` start, \`+2/+3/+3/+4\` seasons & \`3.21\` dead turns/player | \`65%–87%\` (act. \`99%\`) | \`38–60 🏆\` (avg \`48.8\`) |
| **Short Mode (8R)** | Same nodes, 8 rounds | Optional \`2/4/6\` Rep milestones & R7 Monuments in final 2 rounds | \`65%–80%\` | \`22–38 🏆\` |

---

## 6. Recommended One-Variable-at-a-Time Playtest Experiments

If Tier 2 Group Strategy testing confirms any skew above, test **one** adjustment at a time in the Design Journal:
- **If Solo Monument pacing feels tight with \`≥2\` R7+ District builds**: Test relaxing Solo R7+ Monument prerequisite to \`≥1\` District card while keeping multiplayer at \`≥2\`.
- **If 4–5P still spikes too sharply in Round 1 (Tide 3 + Primavera +2)**: Test setting 4–5P starting Tide back to \`2\` while keeping \`+2/+3/+3/+4\` seasonal surges.
- **If 8-Round Short Mode feels starved for R7 Monument impact**: Test revealing R7 Monuments at **Round 5** in 8-round games only.
`;
