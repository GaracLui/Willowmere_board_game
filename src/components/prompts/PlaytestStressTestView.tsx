import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { WillowmereCard } from '../../data/willowmereCardsData';
import {
  ACTION_EFFICIENCY_MATRIX,
  CONVERSION_CHAIN_MATRIX,
  FREE_RIDER_PROBES,
  PACING_WINDOWS,
  PLAYTEST_PROTOCOLS,
  PlaytestJournalEntry,
  PlaytestOutcome,
  PlaytestRoundMode,
  PlaytestTier,
  PlaytestVerdict,
  StressTestAxisId,
  WILLOWMERE_STRESS_TEST_META,
  WILLOWMERE_STRESS_TEST_REPORT_MD,
  createStarterJournalEntry,
  formatDesignJournalMarkdown,
} from '../../data/willowmereStressTestKit';
import { PostAuditWorkflowStep } from '../../data/willowmerePostAuditWorkflow';
import { PromptOptimizationLens } from '../../data/willowmereSkillCatalog';
import { PostAuditWorkflowPanel } from './PostAuditWorkflowPanel';

const JOURNAL_STORAGE_KEY = 'willowmere-playtest-journal-v1';

export interface PlaytestStressTestViewProps {
  cards: WillowmereCard[];
  onNotice: (msg: string) => void;
  onSendToOptimizer: (payload: {
    draftPrompt: string;
    lens: PromptOptimizationLens;
  }) => void;
}

function triggerMarkdownDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const PlaytestStressTestView: React.FC<PlaytestStressTestViewProps> = ({
  cards,
  onNotice,
  onSendToOptimizer,
}) => {
  const stressMatrixRef = useRef<HTMLElement | null>(null);
  const protocolRef = useRef<HTMLElement | null>(null);
  const journalRef = useRef<HTMLElement | null>(null);

  const [activeAxis, setActiveAxis] = useState<StressTestAxisId>('efficiency');
  const [activeTier, setActiveTier] = useState<PlaytestTier>('group');
  const [tierFilter, setTierFilter] = useState<'all' | PlaytestTier>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showFullReport, setShowFullReport] = useState<boolean>(false);

  // Design Journal state persisted locally
  const [entries, setEntries] = useState<PlaytestJournalEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem(JOURNAL_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as PlaytestJournalEntry[]).slice(0, 40) : [];
    } catch {
      return [];
    }
  });

  // Form state
  const [formTier, setFormTier] = useState<PlaytestTier>('group');
  const [formPlayers, setFormPlayers] = useState<number>(4);
  const [formRoundMode, setFormRoundMode] = useState<PlaytestRoundMode>('12R');
  const [formOutcome, setFormOutcome] = useState<PlaytestOutcome>('victory');
  const [formTopScore, setFormTopScore] = useState<string>('42');
  const [formLowScore, setFormLowScore] = useState<string>('29');
  const [formHypothesis, setFormHypothesis] = useState<string>('');
  const [formVariable, setFormVariable] = useState<string>(
    'Baseline v0.10.0 (control run)'
  );
  const [formFreeRider, setFormFreeRider] = useState<string>('');
  const [formConfusion, setFormConfusion] = useState<string>('');
  const [formVerdict, setFormVerdict] = useState<PlaytestVerdict>('keep');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        JOURNAL_STORAGE_KEY,
        JSON.stringify(entries.slice(0, 40))
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [entries]);

  const activeProtocol =
    PLAYTEST_PROTOCOLS.find((p) => p.tier === activeTier) ?? PLAYTEST_PROTOCOLS[0];

  const filteredEntries = useMemo(() => {
    if (tierFilter === 'all') return entries;
    return entries.filter((e) => e.tier === tierFilter);
  }, [entries, tierFilter]);

  const journalStats = useMemo(() => {
    const total = entries.length;
    const wins = entries.filter((e) => e.outcome === 'victory').length;
    const survivalRate = total > 0 ? Math.round((wins / total) * 100) : 0;
    const avgSpread =
      total > 0
        ? (
            entries.reduce((sum, e) => sum + Math.max(0, e.topScore - e.lowScore), 0) /
            total
          ).toFixed(1)
        : '0.0';
    return { total, wins, survivalRate, avgSpread };
  }, [entries]);

  const handleCopy = async (text: string, id: string, notice: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotice(notice);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1800);
    } catch {
      onNotice('Unable to copy to clipboard');
    }
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const hypothesis = formHypothesis.trim();
    const variable = formVariable.trim();
    if (hypothesis.length < 6) {
      setFormError('Enter a clear test hypothesis (at least 6 characters).');
      return;
    }
    if (variable.length < 3) {
      setFormError('Specify the single variable changed (or Baseline v0.10.0).');
      return;
    }
    const top = Number(formTopScore);
    const low = Number(formLowScore);
    if (!Number.isFinite(top) || !Number.isFinite(low) || top < low) {
      setFormError('Top Score must be a valid number greater than or equal to Low Score.');
      return;
    }

    const next: PlaytestJournalEntry = {
      id: `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      tier: formTier,
      playerCount: formPlayers,
      roundMode: formRoundMode,
      outcome: formOutcome,
      topScore: Math.round(top),
      lowScore: Math.round(low),
      hypothesisTested: hypothesis,
      singleVariableChanged: variable,
      freeRiderNotes: formFreeRider.trim(),
      confusionMoments: formConfusion.trim(),
      verdict: formVerdict,
    };

    setEntries((prev) => [next, ...prev].slice(0, 40));
    setFormHypothesis('');
    setFormFreeRider('');
    setFormConfusion('');
    setFormError(null);
    onNotice('Playtest session logged to Design Journal');
  };

  const handleAddBaselineExample = () => {
    const starter = createStarterJournalEntry();
    setEntries((prev) => [starter, ...prev].slice(0, 40));
    onNotice('Sample baseline playtest entry added');
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    onNotice('Playtest entry removed');
  };

  const handleAnalyzeEntry = (entry: PlaytestJournalEntry) => {
    const lens: PromptOptimizationLens =
      entry.tier === 'blind' ? 'facilitator' : 'strategist';
    const draft = `Analyze this ${entry.playerCount}P (${entry.roundMode}) ${entry.tier.toUpperCase()} playtest of Willowmere v0.10.0: Outcome=${entry.outcome}, Score band=${entry.lowScore}-${entry.topScore} VP (spread ${entry.topScore - entry.lowScore}). Hypothesis: "${entry.hypothesisTested}". Variable tested: "${entry.singleVariableChanged}". Economy/Free-rider notes: "${entry.freeRiderNotes || 'None'}". Rules friction: "${entry.confusionMoments || 'None'}". Propose a single-variable next test and pass/kill criteria.`;
    onSendToOptimizer({ draftPrompt: draft, lens });
  };

  const handleNavigateLinkedView = (
    target: NonNullable<PostAuditWorkflowStep['linkedView']>
  ) => {
    if (target.type === 'axis') {
      setActiveAxis(target.axis);
      stressMatrixRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (target.type === 'tier') {
      setActiveTier(target.tier);
      protocolRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    journalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-[1380px] mx-auto space-y-6">
      {/* Section 0: Interactive Post-Audit Resolution Workflow (v0.10.0 Gate) */}
      <PostAuditWorkflowPanel
        cards={cards}
        journalEntries={entries}
        onNotice={onNotice}
        onSendToOptimizer={onSendToOptimizer}
        onNavigateLinkedView={handleNavigateLinkedView}
      />

      {/* Section 1: English Economy, Free-Rider & Pacing Stress-Test */}
      <section
        ref={stressMatrixRef}
        className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="space-y-1 max-w-3xl">
            <div className="text-xs font-mono text-[#67C6E3]">
              International Playtesting Kit · {WILLOWMERE_STRESS_TEST_META.filename}
            </div>
            <h1 className="text-xl font-bold font-display text-white">
              Economy, Free-Rider &amp; 1–5P Pacing Stress Test (EN)
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Quantitative audit of Willowmere v0.10.0 (114 Poker cards · 50 District cards = 122 cost / 122 🏆 · 12 Monuments · 26 Events avg +0.77 Tide) through the Competitive Eurogame Strategist lens.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowFullReport((v) => !v)}
              className="px-3 py-2 text-xs font-medium text-slate-200 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showFullReport ? 'Hide Raw Markdown' : 'View Full Report (.md)'}
            </button>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  WILLOWMERE_STRESS_TEST_REPORT_MD,
                  'stress-report-md',
                  'English Stress-Test Report copied'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === 'stress-report-md' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedId === 'stress-report-md' ? 'Copied' : 'Copy Report'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerMarkdownDownload(
                  WILLOWMERE_STRESS_TEST_META.filename,
                  WILLOWMERE_STRESS_TEST_REPORT_MD
                );
                onNotice(`Downloading ${WILLOWMERE_STRESS_TEST_META.filename}`);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Report (.md)</span>
            </button>
          </div>
        </div>

        {/* High-signal baseline metrics (unboxed hairline columns, tabular numerals) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-800/80 text-xs tabular-nums">
          <div>
            <div className="text-[11px] text-slate-400">District Cost : VP Parity</div>
            <div className="mt-0.5 font-mono text-base font-bold text-white">
              122 : 122 🏆 (1.00×)
            </div>
            <div className="text-[11px] text-slate-400">41🪵 · 40🪸 · 41⚙️ across 50 cards</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Monument Half Efficiency</div>
            <div className="mt-0.5 font-mono text-base font-bold text-amber-300">
              1.00 🏆/res + 1 Rep
            </div>
            <div className="text-[11px] text-slate-400">2 res → 2 🏆 (4 🏆 1P) · flood-immune</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Warmth (⭐) Conversion</div>
            <div className="mt-0.5 font-mono text-base font-bold text-[#67C6E3]">
              2:1 Floor · 1:1 Engine
            </div>
            <div className="text-[11px] text-slate-400">Max cap 10 per resource &amp; 10 ⭐</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Tide Ceiling &amp; Nodes (1–5P)</div>
            <div className="mt-0.5 font-mono text-base font-bold text-emerald-300">
              13 / 15 / 22 / 26 / 30
            </div>
            <div className="text-[11px] text-slate-400">Solo loss Tide 14 · Valley Tide 20</div>
          </div>
        </div>

        {/* Segmented Stress-Test Matrix Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
            {(
              [
                { id: 'efficiency', label: '1. Action Efficiency' },
                { id: 'conversion', label: '2. Conversion & Caps' },
                { id: 'freerider', label: '3. Free-Rider Loops' },
                { id: 'pacing', label: '4. 1–5P Pacing Arc' },
              ] as { id: StressTestAxisId; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveAxis(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeAxis === tab.id
                    ? 'bg-[#1D4E78] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-slate-400">
            Verify one variable at a time before changing card costs or milestones.
          </span>
        </div>

        {/* Matrix Viewports */}
        {activeAxis === 'efficiency' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Municipal Action</th>
                  <th className="py-2 px-3 font-semibold text-right tabular-nums">D8</th>
                  <th className="py-2 px-3 font-semibold tabular-nums">Nodes (1–5P)</th>
                  <th className="py-2 px-3 font-semibold">Direct Yield</th>
                  <th className="py-2 px-3 font-semibold tabular-nums">VP Equivalent</th>
                  <th className="py-2 px-3 font-semibold">Opportunity-Cost Note</th>
                  <th className="py-2 pl-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {ACTION_EFFICIENCY_MATRIX.map((row) => (
                  <tr key={row.action} className="hover:bg-[#071420]/60 transition-colors">
                    <td className="py-2.5 pr-3 font-semibold text-white whitespace-nowrap">
                      {row.action}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-right text-slate-300 tabular-nums">
                      {row.d8Number}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-300 tabular-nums whitespace-nowrap">
                      {row.slotsByPlayers}
                    </td>
                    <td className="py-2.5 px-3 text-slate-200">{row.directYield}</td>
                    <td className="py-2.5 px-3 font-mono text-[#67C6E3] tabular-nums">
                      {row.vpEquivalent}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300 leading-relaxed max-w-md">
                      {row.opportunityRisk}
                    </td>
                    <td
                      className={`py-2.5 pl-3 text-right font-mono font-semibold whitespace-nowrap ${
                        row.severity === 'Optimal'
                          ? 'text-emerald-300'
                          : row.severity === 'Watch'
                            ? 'text-amber-300'
                            : 'text-red-300'
                      }`}
                    >
                      {row.severity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeAxis === 'conversion' && (
          <div className="divide-y divide-slate-800/80">
            {CONVERSION_CHAIN_MATRIX.map((chain) => (
              <div
                key={chain.chainName}
                className="py-3 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs items-start"
              >
                <div className="md:col-span-3 font-semibold text-white">
                  {chain.chainName}
                </div>
                <div className="md:col-span-3 font-mono text-slate-200 tabular-nums">
                  {chain.inputRate} → <span className="text-[#67C6E3]">{chain.outputRate}</span>
                </div>
                <div className="md:col-span-3 text-slate-300 leading-relaxed">
                  {chain.efficiencyNote}
                </div>
                <div className="md:col-span-3 text-amber-200/90 leading-relaxed">
                  {chain.capOrBottleneck}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeAxis === 'freerider' && (
          <div className="divide-y divide-slate-800/80">
            {FREE_RIDER_PROBES.map((probe) => (
              <div
                key={probe.loopId}
                className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs items-start"
              >
                <div className="md:col-span-3">
                  <div className="font-mono text-[11px] text-amber-300">{probe.loopId}</div>
                  <div className="font-semibold text-white mt-0.5">
                    {probe.exploitVector}
                  </div>
                </div>
                <div className="md:col-span-3 text-slate-300 leading-relaxed">
                  <span className="text-slate-400 font-semibold">Vector: </span>
                  {probe.mechanism}
                </div>
                <div className="md:col-span-3 text-slate-300 leading-relaxed">
                  <span className="text-emerald-300 font-semibold">Guardrail: </span>
                  {probe.builtInDeterrent}
                </div>
                <div className="md:col-span-3 text-[#67C6E3] leading-relaxed">
                  <span className="text-slate-400 font-semibold">Table Signal: </span>
                  {probe.playtestSignal}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeAxis === 'pacing' && (
          <div className="divide-y divide-slate-800/80">
            {PACING_WINDOWS.map((win) => (
              <div
                key={win.phaseWindow}
                className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs items-start"
              >
                <div className="md:col-span-3">
                  <div className="font-semibold text-white">{win.phaseWindow}</div>
                  <div className="font-mono text-[11px] text-[#67C6E3] mt-0.5 tabular-nums">
                    {win.tidePressure}
                  </div>
                </div>
                <div className="md:col-span-5 text-slate-200 leading-relaxed">
                  {win.strategicFocus}
                </div>
                <div className="md:col-span-4 text-amber-200/90 leading-relaxed">
                  {win.criticalCheck}
                </div>
              </div>
            ))}
          </div>
        )}

        {showFullReport && (
          <pre className="max-h-[380px] overflow-y-auto whitespace-pre-wrap font-mono text-xs text-slate-200 bg-[#071420] border border-slate-800 rounded-lg p-4 leading-relaxed">
            {WILLOWMERE_STRESS_TEST_REPORT_MD}
          </pre>
        )}
      </section>

      {/* Section 2: 3-Tier Playtest Protocol & Design Journal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 3-Tier Playtest Guide */}
        <section
          ref={protocolRef}
          className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0A1929] p-5 space-y-4"
        >
          <div>
            <h2 className="text-base font-bold font-display text-white">
              3-Tier International Playtest Protocol
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Validate functionality in Solo, break the economy in Group, then verify written rules Blind.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
            {PLAYTEST_PROTOCOLS.map((proto) => (
              <button
                key={proto.tier}
                type="button"
                onClick={() => setActiveTier(proto.tier)}
                className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                  activeTier === proto.tier
                    ? 'bg-[#1D4E78] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {proto.tier === 'solo'
                  ? '1. Solo'
                  : proto.tier === 'group'
                    ? '2. Group'
                    : '3. Blind'}
              </button>
            ))}
          </div>

          <div className="space-y-4 pt-1">
            <div>
              <div className="text-sm font-semibold text-white">{activeProtocol.title}</div>
              <div className="text-[11px] text-[#67C6E3] mt-0.5">
                Testers: {activeProtocol.audience}
              </div>
              <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                {activeProtocol.primaryGoal}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
              <h3 className="text-xs font-semibold text-slate-200">
                Facilitator Rules
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                {activeProtocol.facilitatorRules.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
              <h3 className="text-xs font-semibold text-amber-300">
                Pass / Kill Criteria
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                {activeProtocol.killCriteria.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
              <h3 className="text-xs font-semibold text-emerald-300">
                Post-Game Debrief Prompts
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                {activeProtocol.postGameQuestions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Right: Interactive Playtest Design Journal */}
        <section
          ref={journalRef}
          className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0A1929] p-5 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-base font-bold font-display text-white">
                Playtest Design Journal (Single-Variable Tuning Log)
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                <span>{journalStats.total} sessions</span>
                <span aria-hidden="true">·</span>
                <span>{journalStats.survivalRate}% survival</span>
                <span aria-hidden="true">·</span>
                <span>Avg VP spread {journalStats.avgSpread} 🏆</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    formatDesignJournalMarkdown(entries),
                    'journal-md',
                    'Design Journal Markdown copied'
                  )
                }
                disabled={entries.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45"
              >
                {copiedId === 'journal-md' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Copy Log</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerMarkdownDownload(
                    'WILLOWMERE_PLAYTEST_JOURNAL_EN.md',
                    formatDesignJournalMarkdown(entries)
                  );
                  onNotice('Exported WILLOWMERE_PLAYTEST_JOURNAL_EN.md');
                }}
                disabled={entries.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#071420] bg-amber-300 hover:bg-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Journal (.md)</span>
              </button>
            </div>
          </div>

          {/* Log New Session Form */}
          <form onSubmit={handleAddEntry} className="space-y-3 pb-4 border-b border-slate-800">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Test Tier
                </label>
                <select
                  aria-label="Playtest tier"
                  value={formTier}
                  onChange={(e) => setFormTier(e.target.value as PlaytestTier)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-[#67C6E3]"
                >
                  <option value="solo">Tier 1: Solo</option>
                  <option value="group">Tier 2: Group</option>
                  <option value="blind">Tier 3: Blind</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Players
                </label>
                <select
                  aria-label="Player count"
                  value={formPlayers}
                  onChange={(e) => setFormPlayers(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 font-mono tabular-nums focus:outline-none focus:border-[#67C6E3]"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}P
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Rounds
                </label>
                <select
                  aria-label="Round length"
                  value={formRoundMode}
                  onChange={(e) => setFormRoundMode(e.target.value as PlaytestRoundMode)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 font-mono focus:outline-none focus:border-[#67C6E3]"
                >
                  <option value="12R">12R Standard</option>
                  <option value="8R">8R Short</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Outcome
                </label>
                <select
                  aria-label="Session outcome"
                  value={formOutcome}
                  onChange={(e) => setFormOutcome(e.target.value as PlaytestOutcome)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-[#67C6E3]"
                >
                  <option value="victory">Valley Survived</option>
                  <option value="collapse-loss">Shared Loss (Flood)</option>
                  <option value="tide-loss">Solo Tide 14 Loss</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Verdict
                </label>
                <select
                  aria-label="Tuning verdict"
                  value={formVerdict}
                  onChange={(e) => setFormVerdict(e.target.value as PlaytestVerdict)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-[#67C6E3]"
                >
                  <option value="keep">Keep Rule</option>
                  <option value="tune">Tune 1 Variable</option>
                  <option value="revert">Revert Change</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Low / Top Score (🏆)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="number"
                    aria-label="Lowest score"
                    value={formLowScore}
                    onChange={(e) => setFormLowScore(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs font-mono tabular-nums text-slate-100 focus:outline-none focus:border-[#67C6E3]"
                  />
                  <input
                    type="number"
                    aria-label="Highest score"
                    value={formTopScore}
                    onChange={(e) => setFormTopScore(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs font-mono tabular-nums text-slate-100 focus:outline-none focus:border-[#67C6E3]"
                  />
                </div>
              </div>
              <div className="sm:col-span-9">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Single Variable Changed (Rule: 1 knob per test)
                </label>
                <input
                  type="text"
                  value={formVariable}
                  onChange={(e) => setFormVariable(e.target.value)}
                  placeholder="e.g., Baseline v0.10.0 OR Test R7 Monument cost +1 Coral"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#67C6E3]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Hypothesis Tested
              </label>
              <input
                type="text"
                value={formHypothesis}
                onChange={(e) => setFormHypothesis(e.target.value)}
                placeholder="e.g., Verify whether 2P players skip District builds to co-finance R1–R7 Monuments..."
                className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#67C6E3]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Free-Rider / Economy Observations
                </label>
                <textarea
                  rows={2}
                  value={formFreeRider}
                  onChange={(e) => setFormFreeRider(e.target.value)}
                  placeholder="Hoarding near cap 10, dead turns, Convocar round, Monument vs District ratio..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#67C6E3]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Blind Rules / En Claro Confusion Points
                </label>
                <textarea
                  rows={2}
                  value={formConfusion}
                  onChange={(e) => setFormConfusion(e.target.value)}
                  placeholder="Questions asked, manual lookups, Phase 1/Phase 3 timing hesitations..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#67C6E3]"
                />
              </div>
            </div>

            {formError && (
              <p role="alert" className="text-xs text-red-300">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Playtest Session</span>
              </button>
            </div>
          </form>

          {/* Filter & Entries List */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
                {(
                  [
                    { id: 'all', label: `All (${entries.length})` },
                    { id: 'solo', label: 'Solo' },
                    { id: 'group', label: 'Group' },
                    { id: 'blind', label: 'Blind' },
                  ] as { id: 'all' | PlaytestTier; label: string }[]
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTierFilter(f.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                      tierFilter === f.id
                        ? 'bg-[#1D4E78] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredEntries.length === 0 ? (
              <div className="py-6 text-center space-y-2.5">
                <p className="text-xs text-slate-400">
                  No playtest sessions logged under this filter yet. Record your first run or load a baseline template to benchmark v0.10.0.
                </p>
                {entries.length === 0 && (
                  <button
                    type="button"
                    onClick={handleAddBaselineExample}
                    className="px-3.5 py-2 text-xs font-medium text-slate-100 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors cursor-pointer"
                  >
                    Log First Baseline Entry
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-800">
                {filteredEntries.map((entry) => (
                  <article key={entry.id} className="py-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                        <span className="font-semibold text-white">
                          {entry.tier === 'solo'
                            ? 'Tier 1 · Solo'
                            : entry.tier === 'group'
                              ? 'Tier 2 · Group'
                              : 'Tier 3 · Blind'}
                        </span>
                        <span className="text-slate-500" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-slate-300">
                          {entry.playerCount}P / {entry.roundMode}
                        </span>
                        <span className="text-slate-500" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-[#67C6E3]">
                          {entry.lowScore}–{entry.topScore} 🏆
                        </span>
                        <span className="text-slate-500" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={`font-mono font-semibold ${
                            entry.verdict === 'keep'
                              ? 'text-emerald-300'
                              : entry.verdict === 'tune'
                                ? 'text-amber-300'
                                : 'text-red-300'
                          }`}
                        >
                          {entry.verdict === 'keep'
                            ? 'Keep'
                            : entry.verdict === 'tune'
                              ? 'Tune'
                              : 'Revert'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleAnalyzeEntry(entry)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-[#071420] hover:bg-[#13304D] border border-slate-700 text-[#67C6E3] whitespace-nowrap cursor-pointer"
                        >
                          <Send className="w-3 h-3" />
                          <span>Send to Optimizer</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          aria-label="Delete playtest entry"
                          className="p-1.5 rounded bg-[#071420] hover:bg-red-950/60 border border-slate-700 text-slate-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-200 leading-relaxed">
                      <strong className="text-slate-400">Hypothesis:</strong>{' '}
                      {entry.hypothesisTested}
                    </p>
                    <p className="text-[11px] font-mono text-amber-200/90">
                      Variable: {entry.singleVariableChanged}
                    </p>
                    {(entry.freeRiderNotes || entry.confusionMoments) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-300 leading-relaxed">
                        {entry.freeRiderNotes && (
                          <div>
                            <span className="font-semibold text-slate-400">Economy: </span>
                            {entry.freeRiderNotes}
                          </div>
                        )}
                        {entry.confusionMoments && (
                          <div>
                            <span className="font-semibold text-slate-400">Rules Friction: </span>
                            {entry.confusionMoments}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
