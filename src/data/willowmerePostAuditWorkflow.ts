import { WillowmereCard } from './willowmereCardsData';
import { PromptOptimizationLens } from './willowmereSkillCatalog';
import {
  PlaytestJournalEntry,
  PlaytestTier,
  StressTestAxisId,
  formatDesignJournalMarkdown,
} from './willowmereStressTestKit';

export type WorkflowStageId = 1 | 2 | 3 | 4;
export type WorkflowStepStatus = 'pending' | 'done' | 'blocked';

export interface WorkflowStageMeta {
  id: WorkflowStageId;
  code: string;
  label: string;
  summary: string;
}

export interface PostAuditWorkflowStep {
  id: string;
  stage: WorkflowStageId;
  title: string;
  objective: string;
  acceptanceCriteria: string;
  linkedView?:
    | { type: 'axis'; axis: StressTestAxisId; label: string }
    | { type: 'tier'; tier: PlaytestTier; label: string }
    | { type: 'journal'; label: string };
  suggestedLens: PromptOptimizationLens;
  optimizerDraftPrompt: string;
}

export interface WorkflowStepRecord {
  status: WorkflowStepStatus;
  note: string;
  updatedAt?: string;
}

export type WorkflowRecordMap = Record<string, WorkflowStepRecord>;

export interface InvariantIssueDetail {
  cardId: string;
  cardName: string;
  detail: string;
}

export interface InvariantCheckResult {
  id: string;
  label: string;
  passedCount: number;
  totalCount: number;
  status: 'pass' | 'fail';
  summary: string;
  issues: InvariantIssueDetail[];
}

export const WORKFLOW_STAGES: WorkflowStageMeta[] = [
  {
    id: 1,
    code: '01',
    label: 'Verify Invariants',
    summary:
      'Confirm live 114-card mathematical parity, En Claro coverage, timing symbols, and canonical rules alignment.',
  },
  {
    id: 2,
    code: '02',
    label: 'Tune Economy',
    summary:
      'Stress-test Monument free-riding, R2 Convocar races, Coral sinks, and 1–5P Winter Tide survival one variable at a time.',
  },
  {
    id: 3,
    code: '03',
    label: 'Blind Gate',
    summary:
      'Validate English international blind playtesting (Observe, Don’t Explain) with zero fatal rules misunderstandings.',
  },
  {
    id: 4,
    code: '04',
    label: 'Freeze Packet',
    summary:
      'Lock Print-and-Play / TTS parity and export the signed v0.10.0 International Blind-Playtest Readiness Packet.',
  },
];

export const POST_AUDIT_WORKFLOW_STEPS: PostAuditWorkflowStep[] = [
  // Stage 1: Verify Invariants
  {
    id: 'step-1-cards-parity',
    stage: 1,
    title: 'Confirm 114-Card Mathematical & En Claro Parity',
    objective:
      'Verify that all 50 District cards maintain 1:1 🏆/cost parity (122/122), all 12 Monuments match Cost 2+2 / +3 Def / 2 🏆 (4 🏆 Solo), and 114/114 cards include valid timing symbols and non-empty En Claro boxes.',
    acceptanceCriteria:
      'All 4 live Card-Pool Invariant checks report 0 anomalies in Willowmere Studio.',
    suggestedLens: 'designer',
    optimizerDraftPrompt:
      'Verify any recently edited Willowmere v0.10.0 cards against District 1:1 🏆/cost parity, Monument 2+2 / 2 🏆 uniformity, mandatory timing symbols (💥/🔄/⚡/♾️/⌛), and flooded card En Claro wording.',
  },
  {
    id: 'step-1-phase-timing',
    stage: 1,
    title: 'Audit Phase 1 & Phase 3 Sequencing Across Rulebook & Guilds',
    objective:
      'Confirm Phase 1 executes cleanly as Event -> Tide surge -> Mitigation (0 basic resources exempt) -> D8 (Ojo de Tormenta applies here), and Phase 3 resolves shield effects (ev-15, ev-17, mon-1) before discarding +2 🛡️ tokens.',
    acceptanceCriteria:
      'No contradiction exists between the 15-page Rulebook, Guild Boards, and card En Claro boxes.',
    linkedView: { type: 'tier', tier: 'solo', label: 'Tier 1 Solo Checklist' },
    suggestedLens: 'facilitator',
    optimizerDraftPrompt:
      'Audit Willowmere Phase 1 (Event -> Tide -> Mitigation -> D8) and Phase 3 (Defensa Total < Marea -> majority flip -> shield effects -> discard +2 🛡️) for any remaining edge-case ambiguity in English blind playtesting.',
  },
  {
    id: 'step-1-node-counts',
    stage: 1,
    title: 'Verify 1–5P Municipal Node Counts & Solo Neutral Limits',
    objective:
      'Confirm central board node availability matches 13 / 15 / 22 / 26 / 30 across 1–5P (Recolectar 3rd slot opening at 2P+, Reparar Monument slot opening at 3P+), and Solo rules enforce 4 active workers R1 + 1 neutral pawn excluded from Sede.',
    acceptanceCriteria:
      'Setup and player-count scaling table matches printed Central Board overlays and Manual p.6.',
    linkedView: { type: 'axis', axis: 'pacing', label: '1–5P Pacing Arc' },
    suggestedLens: 'designer',
    optimizerDraftPrompt:
      'Double-check Willowmere 1–5P Municipal Action slot totals (13/15/22/26/30) and Solo guardrails (4 active workers R1, neutral blocker off Sede, loss at ≥2 collapses / ≥4 🌊 / Tide 14) for blind-tester clarity.',
  },

  // Stage 2: Tune Economy
  {
    id: 'step-2-freerider-monument',
    stage: 2,
    title: 'Stress-Test Monument Sniper Free-Rider Loop (FR-01 / FR-02)',
    objective:
      'Run Group Strategy sessions validating the post-balance Monument rules (2 🏆 per partner / 4 🏆 Solo, ≥1 R1 / ≥2 R7+ District prerequisite, and +1 🏆 Integrity per District with ≥2 healthy cards) against full District defenders.',
    acceptanceCriteria:
      '≥2 Group sessions logged in Design Journal confirming Monument snipers no longer outperform balanced District+Monument play.',
    linkedView: { type: 'axis', axis: 'freerider', label: 'Free-Rider Loops' },
    suggestedLens: 'strategist',
    optimizerDraftPrompt:
      'Evaluate Design Journal results after updating Monuments to 2 🏆 (4 🏆 Solo), ≥1/≥2 District prerequisites, and the +1 🏆 healthy-District Integrity bonus in 3–5P games.',
  },
  {
    id: 'step-2-convocar-2p',
    stage: 2,
    title: 'Validate Round 2–3 Convocar Contention at 1–2 Players',
    objective:
      'Measure whether having 1 Convocar slot in 1–2P creates an unfair Turn-2 snowball for the starting player, and verify the +3 ⭐ fallback keeps Convocar relevant mid-game.',
    acceptanceCriteria:
      'Logged 2P sessions show first- vs. second-player final VP spread stays ≤10 🏆 across balanced play.',
    linkedView: { type: 'axis', axis: 'efficiency', label: 'Action Efficiency' },
    suggestedLens: 'strategist',
    optimizerDraftPrompt:
      'Analyze 2-player Convocar R2–R3 1-slot contention in Willowmere v0.10.0 and test whether turn-order advantage exceeds an acceptable threshold without inflating worker counts.',
  },
  {
    id: 'step-2-conversion-coral',
    stage: 2,
    title: 'Verify Calidez (⭐) 1:1 Engines & Coral Sink Flow',
    objective:
      'Check that 1⭐->1 engines (Horno, Prensa, Diplomacia de Tetera) do not eclipse Recolectar or break the cap-10 ceiling, and confirm balanced Coral demand (40 Coral vs 41 Wood/Brass) flows smoothly into Districts, Pumps, and Monuments.',
    acceptanceCriteria:
      'Players finish rounds without dead resource hoarding (>7 tokens unspent past R9) and 0 infinite loops.',
    linkedView: { type: 'axis', axis: 'conversion', label: 'Conversion & Caps' },
    suggestedLens: 'strategist',
    optimizerDraftPrompt:
      'Stress-test Calidez (⭐) 1:1 conversion engines against the 2⭐->1 Phase 2 baseline and verify whether rebalanced Coral (40 vs 41 Wood/Brass) flows cleanly across 12R and 8R games.',
  },
  {
    id: 'step-2-winter-solo-pacing',
    stage: 2,
    title: 'Calibrate 4–5P Seasonal (+2/+3/+3/+4) & Solo Tide 14 Survival Band',
    objective:
      'Run Solo (Tide 0 start) and 4–5P (Tide 3 start, +2/+3/+3/+4 seasonal Tide surges) stress sessions to confirm valley survival sits inside 60%–87% and Solo winning scores match the recalibrated <65 / 65–79 / 80–94 / 95+ rank ladder.',
    acceptanceCriteria:
      'Logged Solo & 4–5P runs stay within target survival band; 8-round mode fast-track milestones (2/4/6 Rep) feel reachable.',
    linkedView: { type: 'axis', axis: 'pacing', label: '1–5P Pacing Arc' },
    suggestedLens: 'designer',
    optimizerDraftPrompt:
      'Review Willowmere Solo (Tide 14 loss, 100% Monument cost) and 4–5P seasonal (+2/+3/+3/+4 Tide surges, 26–30 nodes with dedicated 🏛️ slot) survival margins and design a single-variable test if survival drops below 55% or exceeds 88%.',
  },

  // Stage 3: Blind Gate
  {
    id: 'step-3-blind-rules-teach',
    stage: 3,
    title: 'Run International Tier 3 Blind Playtest (Zero Coaching)',
    objective:
      'Hand the English playtest rules packet and cards to players unfamiliar with Willowmere and observe setup and Play 100% silently ("Observe, Don’t Explain").',
    acceptanceCriteria:
      'Setup + self-teach completes in ≤25 minutes with zero stalled >3-minute rulebook disputes.',
    linkedView: { type: 'tier', tier: 'blind', label: 'Tier 3 Blind Protocol' },
    suggestedLens: 'facilitator',
    optimizerDraftPrompt:
      'Create a structured international Blind Playtest facilitator sheet for Willowmere covering setup timing, silent observation checkpoints, and exact post-game debrief questions.',
  },
  {
    id: 'step-3-flood-enclaro',
    stage: 3,
    title: 'Confirm Zero Ambiguity on Flooded Cards & En Claro Summaries',
    objective:
      'Verify blind testers immediately understand that flooded cards rotate to lose +1 Defense, bonuses, and abilities while keeping 🏆, and that majority healthy owners flip their own healthy card first.',
    acceptanceCriteria:
      'Zero blind-test scoring errors on flooded cards and ≤1 manual lookup needed per game for En Claro terms.',
    linkedView: { type: 'journal', label: 'Design Journal' },
    suggestedLens: 'facilitator',
    optimizerDraftPrompt:
      'Rewrite or tighten any English card/manual summary where blind playtesters hesitated on flooded card rotation (loses +1 & ability, keeps 🏆), majority-healthy flip order, or Phase 3 shield discard timing.',
  },
  {
    id: 'step-3-no-auto-picks',
    stage: 3,
    title: 'Pass Meaningful-Decisions & Guild Draft Parity Audit',
    objective:
      'Confirm across Group & Blind sessions that all 5 Guilds remain competitive, D8 lockouts create genuine pivots rather than dead turns, and Round 7 Monuments spark mid-game realignment.',
    acceptanceCriteria:
      '≤1 dead turn per player across full games and no single Guild exceeds 40% win share in 3–5P tests.',
    linkedView: { type: 'tier', tier: 'group', label: 'Tier 2 Group Protocol' },
    suggestedLens: 'designer',
    optimizerDraftPrompt:
      'Audit Willowmere Guild draft parity (Carpinteros, Canteros, Fundidores, Mercaderes, Vigías) and dead-turn risk under D8=2 lockouts using logged playtest metrics.',
  },

  // Stage 4: Freeze Packet
  {
    id: 'step-4-export-sync',
    stage: 4,
    title: 'Verify Print-and-Play (A4) & Tabletop Simulator Export Sync',
    objective:
      'Confirm any final one-variable card or rulebook adjustment from Stage 2–3 is reflected consistently across Cards Studio, Rulebook, Print-and-Play PDFs, CSV exports, and Tabletop Simulator JSON bundles.',
    acceptanceCriteria:
      'All export tabs reflect the exact frozen build version with Luis Alfredo Garacciolo attribution intact.',
    suggestedLens: 'balanced',
    optimizerDraftPrompt:
      'Generate a pre-freeze release checklist verifying that final v0.10.0 edits across cards, boards, manual, CSV, Print-and-Play A4, and TTS bundle match cleanly with zero drift.',
  },
  {
    id: 'step-4-pack-release',
    stage: 4,
    title: 'Export International v0.10.0 Blind-Playtest Readiness Packet',
    objective:
      'Download the unified Markdown Readiness Packet (Invariant Checks + 4-Stage Sign-Off + Stress-Test Summary + Design Journal) to bundle with your PnP/TTS build for international testers.',
    acceptanceCriteria:
      'Readiness Packet exported with zero "Blocked" steps remaining in Stages 1–3.',
    suggestedLens: 'facilitator',
    optimizerDraftPrompt:
      'Draft an international playtester welcome briefing & feedback survey in English tailored to Willowmere v0.10.0 blind testing.',
  },
];

const VALID_TIMING_ICONS = ['💥', '🔄', '⚡', '♾️', '⌛'];

export function runWillowmereInvariantChecks(
  cards: WillowmereCard[]
): InvariantCheckResult[] {
  // 1. En Claro coverage across all 114 cards
  const missingEnClaro = cards
    .filter((c) => !c.enClaro || c.enClaro.trim().length < 4)
    .map((c) => ({
      cardId: c.id,
      cardName: c.cardName,
      detail: `${c.deck}: empty or incomplete En Claro explanation`,
    }));

  // 2. Mandatory timing symbols on all cards
  const missingTiming = cards
    .filter((c) => !VALID_TIMING_ICONS.some((icon) => c.triggerTiming.includes(icon)))
    .map((c) => ({
      cardId: c.id,
      cardName: c.cardName,
      detail: `${c.deck}: timing "${c.triggerTiming || 'empty'}" missing mandatory icon`,
    }));

  // 3. District 1:1 cost/renown parity and sum check
  const districtCards = cards.filter((c) => c.deck === 'Distrito');
  const districtIssues: InvariantIssueDetail[] = [];
  for (const c of districtCards) {
    const sumCost = c.costWood + c.costCoral + c.costBrass;
    if (sumCost !== c.totalCost) {
      districtIssues.push({
        cardId: c.id,
        cardName: c.cardName,
        detail: `Resource sum (${sumCost}) != totalCost (${c.totalCost})`,
      });
    } else if (c.baseRenown !== c.totalCost) {
      districtIssues.push({
        cardId: c.id,
        cardName: c.cardName,
        detail: `Renown (${c.baseRenown} 🏆) deviates from 1:1 totalCost (${c.totalCost})`,
      });
    }
  }

  // 4. Monument uniformity (Cost A = 2, Cost B = 2, +3 Def, 2 🏆 per partner / 4 🏆 Solo)
  const monumentCards = cards.filter((c) => c.deck === 'Monumento');
  const monumentIssues: InvariantIssueDetail[] = [];
  for (const m of monumentCards) {
    const sumA = m.costA.wood + m.costA.coral + m.costA.brass;
    const sumB = m.costB.wood + m.costB.coral + m.costB.brass;
    if (sumA !== 2 || sumB !== 2 || m.defenseValue !== 3 || m.baseRenown !== 2) {
      monumentIssues.push({
        cardId: m.id,
        cardName: m.cardName,
        detail: `Cost A=${sumA}, Cost B=${sumB}, Def=+${m.defenseValue}, VP=${m.baseRenown} (expected 2/2/+3/2)`,
      });
    }
  }

  return [
    {
      id: 'inv-enclaro',
      label: 'En Claro Coverage',
      passedCount: cards.length - missingEnClaro.length,
      totalCount: cards.length,
      status: missingEnClaro.length === 0 ? 'pass' : 'fail',
      summary:
        missingEnClaro.length === 0
          ? 'All cards carry plain-language En Claro rules explanations.'
          : `${missingEnClaro.length} card(s) missing En Claro text.`,
      issues: missingEnClaro,
    },
    {
      id: 'inv-timing',
      label: 'Timing Symbols (💥/🔄/⚡/♾️/⌛)',
      passedCount: cards.length - missingTiming.length,
      totalCount: cards.length,
      status: missingTiming.length === 0 ? 'pass' : 'fail',
      summary:
        missingTiming.length === 0
          ? 'Every card uses a canonical Willowmere timing icon.'
          : `${missingTiming.length} card(s) missing timing symbol.`,
      issues: missingTiming,
    },
    {
      id: 'inv-district-parity',
      label: 'District 1:1 🏆/Cost Parity',
      passedCount: districtCards.length - districtIssues.length,
      totalCount: districtCards.length,
      status: districtIssues.length === 0 ? 'pass' : 'fail',
      summary:
        districtIssues.length === 0
          ? 'All 50 District cards hold exact 1:1 cost-to-renown parity (122:122).'
          : `${districtIssues.length} District card(s) deviate from 1:1 parity.`,
      issues: districtIssues,
    },
    {
      id: 'inv-monuments',
      label: 'Monument Uniformity (2+2 / +3 / 2🏆)',
      passedCount: monumentCards.length - monumentIssues.length,
      totalCount: monumentCards.length,
      status: monumentIssues.length === 0 ? 'pass' : 'fail',
      summary:
        monumentIssues.length === 0
          ? `All ${monumentCards.length} Monuments match uniform cost (2+2), +3 Def, and 2 🏆 (4 🏆 Solo).`
          : `${monumentIssues.length} Monument(s) deviate from standard template.`,
      issues: monumentIssues,
    },
  ];
}

export function formatBlindReadinessPacketMarkdown(params: {
  cardsCount: number;
  invariants: InvariantCheckResult[];
  records: WorkflowRecordMap;
  journalEntries: PlaytestJournalEntry[];
}): string {
  const { cardsCount, invariants, records, journalEntries } = params;
  const doneCount = POST_AUDIT_WORKFLOW_STEPS.filter(
    (s) => records[s.id]?.status === 'done'
  ).length;
  const blockedCount = POST_AUDIT_WORKFLOW_STEPS.filter(
    (s) => records[s.id]?.status === 'blocked'
  ).length;
  const passingInvariants = invariants.filter((i) => i.status === 'pass').length;

  const invariantLines = invariants
    .map(
      (inv) =>
        `- **${inv.label}**: ${inv.status === 'pass' ? 'PASS' : 'FAIL'} (${inv.passedCount}/${inv.totalCount}) — ${inv.summary}`
    )
    .join('\n');

  const stageSections = WORKFLOW_STAGES.map((stage) => {
    const stageSteps = POST_AUDIT_WORKFLOW_STEPS.filter((s) => s.stage === stage.id);
    const lines = stageSteps
      .map((step) => {
        const rec = records[step.id];
        const status = rec?.status ?? 'pending';
        const marker = status === 'done' ? '[x]' : status === 'blocked' ? '[!]' : '[ ]';
        const noteLine = rec?.note?.trim()
          ? `\n  - *Designer Note*: ${rec.note.trim()}`
          : '';
        return `- ${marker} **${step.title}** (${status.toUpperCase()})\n  - *Done When*: ${step.acceptanceCriteria}${noteLine}`;
      })
      .join('\n');
    return `### Stage ${stage.code} — ${stage.label}\n${stage.summary}\n\n${lines}`;
  }).join('\n\n');

  return `# Willowmere: El Valle de los Sauces — v0.10.0 (Playtest Beta) International Blind-Playtest Readiness Packet

**Generated**: ${new Date().toISOString()}  
**Baseline Dataset**: ${cardsCount} Poker cards (v0.10.0 canon, © 2026 Luis Alfredo Garacciolo)  
**Workflow Sign-Off**: ${doneCount}/${POST_AUDIT_WORKFLOW_STEPS.length} steps complete (${blockedCount} blocked)  
**Live Invariant Checks**: ${passingInvariants}/${invariants.length} passing

---

## 1. Live ${cardsCount}-Card Invariant Self-Check

${invariantLines}

---

## 2. Four-Stage Post-Audit Resolution Checklist

${stageSections}

---

## 3. International Blind-Playtest Golden Rules ("Observe, Don't Explain")

1. **Zero Verbal Coaching**: Do not explain Phase 1 order (\`Event -> Tide -> Mitigation -> D8\`), flooded card rotation (loses \`+1\`, bonuses & abilities, keeps \`🏆\`), or Phase 3 shield discard timing during play unless the table stalls >3 minutes.
2. **One Variable at a Time**: Never change two coupled economy levers between logged sessions.
3. **Pass Thresholds**: \`60%–75%\` valley survival rate, \`45–80 🏆\` Solo band (Tide 0 start; 4–5P Tide 3 start), \`≤1\` dead turn per player, zero scoring errors on flooded District cards.

---

${formatDesignJournalMarkdown(journalEntries)}
`;
}
