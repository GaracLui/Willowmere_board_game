import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  RotateCcw,
  Send,
} from 'lucide-react';
import { WillowmereCard } from '../../data/willowmereCardsData';
import { PromptOptimizationLens } from '../../data/willowmereSkillCatalog';
import {
  POST_AUDIT_WORKFLOW_STEPS,
  PostAuditWorkflowStep,
  WORKFLOW_STAGES,
  WorkflowRecordMap,
  WorkflowStageId,
  WorkflowStepStatus,
  formatBlindReadinessPacketMarkdown,
  runWillowmereInvariantChecks,
} from '../../data/willowmerePostAuditWorkflow';
import { PlaytestJournalEntry } from '../../data/willowmereStressTestKit';

const WORKFLOW_STORAGE_KEY = 'willowmere-post-audit-workflow-v1';

export interface PostAuditWorkflowPanelProps {
  cards: WillowmereCard[];
  journalEntries: PlaytestJournalEntry[];
  onNotice: (msg: string) => void;
  onSendToOptimizer: (payload: {
    draftPrompt: string;
    lens: PromptOptimizationLens;
  }) => void;
  onNavigateLinkedView: (
    target: NonNullable<PostAuditWorkflowStep['linkedView']>
  ) => void;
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

export const PostAuditWorkflowPanel: React.FC<PostAuditWorkflowPanelProps> = ({
  cards,
  journalEntries,
  onNotice,
  onSendToOptimizer,
  onNavigateLinkedView,
}) => {
  const [stageFilter, setStageFilter] = useState<'all' | WorkflowStageId>(1);
  const [expandedInvariantId, setExpandedInvariantId] = useState<string | null>(null);
  const [openNoteStepId, setOpenNoteStepId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [copiedPacket, setCopiedPacket] = useState<boolean>(false);

  const [records, setRecords] = useState<WorkflowRecordMap>(() => {
    try {
      const raw = window.localStorage.getItem(WORKFLOW_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object'
        ? (parsed as WorkflowRecordMap)
        : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [records]);

  const invariants = useMemo(() => runWillowmereInvariantChecks(cards), [cards]);

  const stageCounts = useMemo(() => {
    return WORKFLOW_STAGES.map((st) => {
      const steps = POST_AUDIT_WORKFLOW_STEPS.filter((s) => s.stage === st.id);
      const done = steps.filter((s) => records[s.id]?.status === 'done').length;
      const blocked = steps.filter(
        (s) => records[s.id]?.status === 'blocked'
      ).length;
      return {
        stageId: st.id,
        total: steps.length,
        done,
        blocked,
      };
    });
  }, [records]);

  const overallDone = stageCounts.reduce((sum, s) => sum + s.done, 0);
  const overallBlocked = stageCounts.reduce((sum, s) => sum + s.blocked, 0);
  const passingInvariants = invariants.filter((i) => i.status === 'pass').length;

  const visibleSteps = useMemo(() => {
    if (stageFilter === 'all') return POST_AUDIT_WORKFLOW_STEPS;
    return POST_AUDIT_WORKFLOW_STEPS.filter((s) => s.stage === stageFilter);
  }, [stageFilter]);

  const activeStageMeta =
    stageFilter === 'all'
      ? null
      : WORKFLOW_STAGES.find((s) => s.id === stageFilter) ?? null;

  const setStepStatus = (stepId: string, status: WorkflowStepStatus) => {
    setRecords((prev) => ({
      ...prev,
      [stepId]: {
        status,
        note: prev[stepId]?.note ?? '',
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const setStepNote = (stepId: string, note: string) => {
    setRecords((prev) => ({
      ...prev,
      [stepId]: {
        status: prev[stepId]?.status ?? 'pending',
        note,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const buildPacketMarkdown = () =>
    formatBlindReadinessPacketMarkdown({
      cardsCount: cards.length,
      invariants,
      records,
      journalEntries,
    });

  const handleCopyPacket = async () => {
    try {
      await navigator.clipboard.writeText(buildPacketMarkdown());
      setCopiedPacket(true);
      onNotice('v0.10.0 Blind-Playtest Readiness Packet copied');
      window.setTimeout(() => setCopiedPacket(false), 1800);
    } catch {
      onNotice('Unable to copy readiness packet');
    }
  };

  const handleExportPacket = () => {
    triggerMarkdownDownload(
      'WILLOWMERE_V0_10_0_BLIND_PLAYTEST_PACKET_EN.md',
      buildPacketMarkdown()
    );
    onNotice('Exported WILLOWMERE_V0_10_0_BLIND_PLAYTEST_PACKET_EN.md');
  };

  const handleResetWorkflow = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    setRecords({});
    setConfirmReset(false);
    setOpenNoteStepId(null);
    onNotice('Post-audit checklist reset');
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-5">
      {/* Header & Packet Export Actions */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#67C6E3] tabular-nums">
            <span>Post-Audit Roadmap to v0.10.0</span>
            <span aria-hidden="true">·</span>
            <span>
              {overallDone}/{POST_AUDIT_WORKFLOW_STEPS.length} steps complete
            </span>
            {overallBlocked > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-red-300">{overallBlocked} blocked</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span
              className={
                passingInvariants === invariants.length
                  ? 'text-emerald-300'
                  : 'text-amber-300'
              }
            >
              {passingInvariants}/{invariants.length} live invariants passing
            </span>
          </div>
          <h1 className="text-xl font-bold font-display text-white">
            Post-Audit Resolution Workflow &amp; Blind-Test Gate (v0.10.0)
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Follow these four sequential stages after any rules or balance audit: verify live 114-card invariants, resolve economy &amp; free-rider probes one variable at a time, clear the international Tier 3 Blind Playtest gate, and freeze the v0.10.0 tester packet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetWorkflow}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              confirmReset
                ? 'bg-red-950/60 border-red-500/50 text-red-200'
                : 'bg-[#071420] hover:bg-[#13304D] border-slate-700 text-slate-300'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{confirmReset ? 'Click Again to Reset' : 'Reset'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopyPacket}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedPacket ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedPacket ? 'Copied' : 'Copy Packet'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPacket}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export v0.10.0 Packet (.md)</span>
          </button>
        </div>
      </div>

      {/* Live 114-Card Invariant Self-Check Strip */}
      <div className="pb-4 border-b border-slate-800/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-slate-200">
            Live Card-Pool Invariant Self-Check ({cards.length} active cards)
          </h2>
          <span className="text-[11px] text-slate-400">
            Updates automatically when cards change in Card Studio
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs tabular-nums">
          {invariants.map((inv) => {
            const isExpanded = expandedInvariantId === inv.id;
            return (
              <div key={inv.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">{inv.label}</span>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      inv.status === 'pass' ? 'text-emerald-300' : 'text-red-300'
                    }`}
                  >
                    {inv.status === 'pass' ? 'PASS' : 'FAIL'}
                  </span>
                </div>
                <div className="font-mono text-base font-bold text-white">
                  {inv.passedCount} / {inv.totalCount}
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  {inv.summary}
                </p>
                {inv.issues.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedInvariantId(isExpanded ? null : inv.id)
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    <span>
                      {isExpanded ? 'Hide offending cards' : `Inspect ${inv.issues.length} issue(s)`}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {expandedInvariantId && (
          <div className="bg-[#071420] border border-slate-800 rounded-lg p-3 space-y-1.5 text-xs">
            {invariants
              .find((i) => i.id === expandedInvariantId)
              ?.issues.map((issue) => (
                <div
                  key={issue.cardId}
                  className="flex flex-wrap items-baseline justify-between gap-2 text-[11px]"
                >
                  <span className="font-mono text-amber-300">
                    {issue.cardId} · {issue.cardName}
                  </span>
                  <span className="text-slate-300">{issue.detail}</span>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* 4-Stage Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
          <button
            type="button"
            onClick={() => setStageFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
              stageFilter === 'all'
                ? 'bg-[#1D4E78] text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All ({overallDone}/{POST_AUDIT_WORKFLOW_STEPS.length})
          </button>
          {WORKFLOW_STAGES.map((st) => {
            const counts = stageCounts.find((c) => c.stageId === st.id);
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStageFilter(st.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  stageFilter === st.id
                    ? 'bg-[#1D4E78] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {st.code}. {st.label} ({counts?.done ?? 0}/{counts?.total ?? 0})
              </button>
            );
          })}
        </div>

        {activeStageMeta && (
          <p className="text-[11px] text-slate-400 max-w-xl">
            {activeStageMeta.summary}
          </p>
        )}
      </div>

      {/* Checklist Rows */}
      <div className="divide-y divide-slate-800/80">
        {visibleSteps.map((step) => {
          const rec = records[step.id];
          const status: WorkflowStepStatus = rec?.status ?? 'pending';
          const note = rec?.note ?? '';
          const stageMeta =
            WORKFLOW_STAGES.find((s) => s.id === step.stage) ?? WORKFLOW_STAGES[0];
          const isNoteOpen = openNoteStepId === step.id;

          return (
            <article key={step.id} className="py-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                    <span className="font-mono text-[#67C6E3]">
                      Stage {stageMeta.code} · {stageMeta.label}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        status === 'done'
                          ? 'text-emerald-300'
                          : status === 'blocked'
                            ? 'text-red-300'
                            : 'text-amber-300'
                      }`}
                    >
                      {status === 'done'
                        ? 'Resolved'
                        : status === 'blocked'
                          ? 'Blocked'
                          : 'Pending'}
                    </span>
                    {note.trim() && (
                      <>
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-400">Note saved</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-white">
                    {step.title}
                  </h3>
                </div>

                {/* Interactive Status Switcher */}
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800 shrink-0">
                  {(
                    [
                      { id: 'pending', label: 'Pending' },
                      { id: 'done', label: 'Done' },
                      { id: 'blocked', label: 'Blocked' },
                    ] as { id: WorkflowStepStatus; label: string }[]
                  ).map((opt) => {
                    const active = status === opt.id;
                    const activeClass =
                      opt.id === 'done'
                        ? 'bg-emerald-900/70 text-emerald-200'
                        : opt.id === 'blocked'
                          ? 'bg-red-900/70 text-red-200'
                          : 'bg-[#1D4E78] text-white';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setStepStatus(step.id, opt.id)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                          active ? activeClass : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed max-w-[78ch]">
                {step.objective}
              </p>
              <p className="text-[11px] text-emerald-200/90 leading-relaxed">
                <strong className="text-slate-400 font-semibold">Done when:</strong>{' '}
                {step.acceptanceCriteria}
              </p>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {step.linkedView && (
                  <button
                    type="button"
                    onClick={() => onNavigateLinkedView(step.linkedView!)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-[#071420] hover:bg-[#13304D] border border-slate-700 text-slate-200 whitespace-nowrap cursor-pointer"
                  >
                    <ArrowDownRight className="w-3 h-3 text-[#67C6E3]" />
                    <span>Open {step.linkedView.label}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onSendToOptimizer({
                      draftPrompt: step.optimizerDraftPrompt,
                      lens: step.suggestedLens,
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-[#071420] hover:bg-[#13304D] border border-slate-700 text-[#67C6E3] whitespace-nowrap cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Draft Fix in Optimizer</span>
                </button>

                <button
                  type="button"
                  onClick={() => setOpenNoteStepId(isNoteOpen ? null : step.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-[#071420] hover:bg-[#13304D] border border-slate-800 text-slate-300 whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-3 h-3" />
                  <span>{isNoteOpen ? 'Hide Note' : note.trim() ? 'Edit Note' : 'Add Resolution Note'}</span>
                </button>
              </div>

              {isNoteOpen && (
                <div className="pt-1">
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setStepNote(step.id, e.target.value)}
                    placeholder="Record playtest evidence, card edits made, or why this step is blocked..."
                    className="w-full px-3 py-2 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#67C6E3]"
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
