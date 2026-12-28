import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FlaskConical,
  GitCompare,
  History,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { DISTRICTS, DistrictSpec, GUILDS } from '../../data/willowmereBoardData';
import { WillowmereCard } from '../../data/willowmereCardsData';
import { RULEBOOK_PAGES, RulebookPageSpec } from '../../data/willowmereRulesData';
import {
  DEVELOPMENT_DIAGNOSTICS_LENS_MD,
  PROMPT_LENS_META,
  PROMPT_MODE_META,
  PROMPT_STARTER_PRESETS,
  PUBLIC_AGENT_SKILLS,
  PromptHistoryEntry,
  PromptOptimizationLens,
  PromptOptimizationMode,
  PromptOptimizationResult,
  PromptOutputLanguage,
  WILLOWMERE_CUSTOM_SKILL_MD,
} from '../../data/willowmereSkillCatalog';
import {
  WILLOWMERE_AUDIT_META,
  WILLOWMERE_AUDIT_REPORT_MD,
} from '../../data/willowmereAuditReport';
import {
  BOARD_GAME_DESIGNER_LENS_MD,
  COMPETITIVE_STRATEGIST_LENS_MD,
} from '../../data/willowmereStressTestKit';
import { BalanceV2View } from './BalanceV2View';
import { EuroTrendsBenchmarkView } from './EuroTrendsBenchmarkView';
import { ExperimentABView } from './ExperimentABView';
import { PersonaBehaviorView } from './PersonaBehaviorView';
import { PlaytestDataArchiveView } from './PlaytestDataArchiveView';
import { PlaytestStressTestView } from './PlaytestStressTestView';
import { PlaytestV091View } from './PlaytestV091View';

type PromptStudioSubTab =
  | 'optimizer'
  | 'playtestKit'
  | 'euroTrends'
  | 'playtestData'
  | 'playtestV091'
  | 'personas'
  | 'experiments'
  | 'balanceV2'
  | 'skills';
type ContextRefType = 'none' | 'card' | 'district' | 'guild' | 'manual';
type SkillCategoryFilter = 'all' | 'Prompt Optimization' | 'Board Game Design';
type SkillDocKey = 'master' | 'designer' | 'strategist' | 'diagnostics';

const HISTORY_STORAGE_KEY = 'willowmere-prompt-history-v1';

export interface PromptStudioViewProps {
  cards: WillowmereCard[];
  onNotice: (msg: string) => void;
  onDownloadSkill: () => void;
}

function formatCostObject(cost: { wood: number; coral: number; brass: number }): string {
  return `${cost.wood}🪵 ${cost.coral}🪸 ${cost.brass}⚙️`;
}

function summarizeCardForPrompt(card: WillowmereCard): string {
  if (card.deck === 'Distrito') {
    return `[Carta Distrito · ${card.id} · ${card.districtName}] ${card.cardName} (${card.emoji}) | Tipo: ${card.cardType} (${card.triggerTiming}) | Coste: ${card.costWood}🪵 ${card.costCoral}🪸 ${card.costBrass}⚙️ (Total ${card.totalCost}) | Renombre: ${card.baseRenown}🏆 | Efecto: ${card.abilityEffect} | En claro: ${card.enClaro}`;
  }
  if (card.deck === 'Monumento') {
    return `[Monumento · ${card.id}] ${card.cardName} (${card.emoji}) | Tipo: ${card.cardType} (${card.triggerTiming}) | Coste A: ${formatCostObject(card.costA)} / Coste B: ${formatCostObject(card.costB)} | Def +${card.defenseValue}🛡️ | Renombre: ${card.baseRenown}🏆 | Socios: ${card.partnersEffect} | En claro: ${card.enClaro}`;
  }
  if (card.deck === 'Evento') {
    return `[Evento Climático · ${card.id} · ${card.severity}] ${card.cardName} (${card.emoji}) | Marea: ${card.tideShift >= 0 ? `+${card.tideShift}` : card.tideShift}📈 | Efecto: ${card.abilityEffect} | En claro: ${card.enClaro}`;
  }
  return `[Plano Arquitectónico · ${card.id} · ${card.category}] ${card.cardName} (${card.emoji}) | Momento: ${card.triggerTiming} | Efecto: ${card.abilityEffect} | En claro: ${card.enClaro}`;
}

function summarizeDistrictForPrompt(district: DistrictSpec, allCards: WillowmereCard[]): string {
  const districtCards = allCards.filter(
    (c): c is Extract<WillowmereCard, { deck: 'Distrito' }> =>
      c.deck === 'Distrito' && c.districtId === district.id
  );
  const wood = districtCards.reduce((sum, c) => sum + c.costWood, 0);
  const coral = districtCards.reduce((sum, c) => sum + c.costCoral, 0);
  const brass = districtCards.reduce((sum, c) => sum + c.costBrass, 0);
  const totalCost = districtCards.reduce((sum, c) => sum + c.totalCost, 0);
  const totalRenown = districtCards.reduce((sum, c) => sum + c.baseRenown, 0);
  const timingCounts: Record<string, number> = {};
  for (const c of districtCards) {
    timingCounts[c.triggerTiming] = (timingCounts[c.triggerTiming] ?? 0) + 1;
  }
  const timingsSummary = Object.entries(timingCounts)
    .map(([k, v]) => `${k}: ${v}`)
    .join(', ');
  const cardsList = districtCards
    .map(
      (c) =>
        `• ${c.cardName} (${c.costWood}🪵 ${c.costCoral}🪸 ${c.costBrass}⚙️ = ${c.totalCost}, ${c.baseRenown}🏆, ${c.triggerTiming}): ${c.enClaro}`
    )
    .join('\n');
  return `[Distrito ${district.emoji} ${district.name} · Orilla ${district.bank === 'north' ? 'Norte' : 'Sur'}] ${district.subtitle} | Def. inicial: 3 | ${districtCards.length} cartas | Coste total: ${wood}🪵 ${coral}🪸 ${brass}⚙️ (${totalCost}) vs ${totalRenown}🏆 | Momentos: ${timingsSummary}\n${cardsList}`;
}

function summarizeRulebookPageForPrompt(pg: RulebookPageSpec): string {
  const chunks: string[] = [
    `[Manual Pág. ${pg.pageNumber} · ${pg.chapterLabel}] ${pg.title} (${pg.subtitle})`,
  ];
  for (const block of pg.blocks) {
    if (block.kind === 'section') {
      chunks.push(`## ${block.number ? `${block.number}. ` : ''}${block.title}`);
    } else if (block.kind === 'subsection') {
      chunks.push(`### ${block.title}`);
    } else if (block.kind === 'paragraph') {
      chunks.push(block.text);
    } else if (block.kind === 'bullets') {
      for (const item of block.items) {
        chunks.push(`- ${item.lead ? `${item.lead}: ` : ''}${item.text}`);
      }
    } else if (block.kind === 'callout') {
      chunks.push(`[${block.title}] ${block.lines.join(' ')}`);
    } else if (block.kind === 'flow') {
      chunks.push(block.steps.map((s) => `${s.badge} ${s.label}`).join(' -> '));
    } else if (block.kind === 'table') {
      const header = block.headers.join(' | ');
      const rows = block.rows.map((r) => r.join(' | ')).join('\n');
      chunks.push(`${block.caption ? `${block.caption}\n` : ''}${header}\n${rows}`);
    } else if (block.kind === 'glossary') {
      for (const g of block.groups) {
        chunks.push(`• ${g.category}: ${g.text}`);
      }
    } else if (block.kind === 'faq') {
      for (const item of block.items) {
        chunks.push(`P: ${item.q} | R: ${item.a}`);
      }
    }
  }
  const joined = chunks.join('\n');
  return joined.length > 3600 ? `${joined.slice(0, 3580)}…` : joined;
}

function formatHistoryDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const PromptStudioView: React.FC<PromptStudioViewProps> = ({
  cards,
  onNotice,
  onDownloadSkill,
}) => {
  const [subTab, setSubTab] = useState<PromptStudioSubTab>('optimizer');
  const [mode, setMode] = useState<PromptOptimizationMode>('mechanics');
  const [lens, setLens] = useState<PromptOptimizationLens>('balanced');
  const [language, setLanguage] = useState<PromptOutputLanguage>('es');
  const [targetAudience, setTargetAudience] = useState<string>('');
  const [contextType, setContextType] = useState<ContextRefType>('none');
  const [selectedCardId, setSelectedCardId] = useState<string>(cards[0]?.id ?? '');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(DISTRICTS[0]?.id ?? '');
  const [selectedGuildId, setSelectedGuildId] = useState<string>(GUILDS[0]?.id ?? '');
  const [selectedManualPage, setSelectedManualPage] = useState<number>(
    RULEBOOK_PAGES[0]?.pageNumber ?? 1
  );
  const [draftPrompt, setDraftPrompt] = useState<string>(
    PROMPT_STARTER_PRESETS[0]?.draftPrompt ?? ''
  );

  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<PromptOptimizationResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [skillFilter, setSkillFilter] = useState<SkillCategoryFilter>('all');
  const [activeSkillDoc, setActiveSkillDoc] = useState<SkillDocKey>('master');

  const [history, setHistory] = useState<PromptHistoryEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as PromptHistoryEntry[]).slice(0, 12) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 12)));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [history]);

  const activeModeMeta =
    PROMPT_MODE_META.find((m) => m.id === mode) ?? PROMPT_MODE_META[0];
  const activeLensMeta =
    PROMPT_LENS_META.find((l) => l.id === lens) ?? PROMPT_LENS_META[0];

  const activePresets = useMemo(
    () => PROMPT_STARTER_PRESETS.filter((p) => p.mode === mode),
    [mode]
  );

  const activeSkillContent = useMemo(() => {
    if (activeSkillDoc === 'designer') {
      return {
        filename: 'board-game-designer.md',
        title: 'Board Game Designer Reference Lens (EN)',
        pathLabel: '.skills/willowmere-game-dev/references/board-game-designer.md',
        content: BOARD_GAME_DESIGNER_LENS_MD,
      };
    }
    if (activeSkillDoc === 'strategist') {
      return {
        filename: 'competitive-eurogame-strategist.md',
        title: 'Competitive Eurogame Strategist Reference Lens (EN)',
        pathLabel: '.skills/willowmere-game-dev/references/competitive-eurogame-strategist.md',
        content: COMPETITIVE_STRATEGIST_LENS_MD,
      };
    }
    if (activeSkillDoc === 'diagnostics') {
      return {
        filename: 'development-diagnostics-qa.md',
        title: 'Development Diagnostics & QA Reference Lens (EN)',
        pathLabel: '.skills/willowmere-game-dev/references/development-diagnostics-qa.md',
        content: DEVELOPMENT_DIAGNOSTICS_LENS_MD,
      };
    }
    return {
      filename: 'SKILL.md',
      title: 'Willowmere Game Development & Prompt Optimizer Skill',
      pathLabel: '.skills/willowmere-game-dev/SKILL.md',
      content: WILLOWMERE_CUSTOM_SKILL_MD,
    };
  }, [activeSkillDoc]);

  const resolvedContext = useMemo(() => {
    if (contextType === 'card') {
      const card = cards.find((c) => c.id === selectedCardId) ?? cards[0];
      if (!card) return { label: 'Sin contexto', summary: '' };
      return {
        label: `${card.deck}: ${card.cardName}`,
        summary: summarizeCardForPrompt(card),
      };
    }
    if (contextType === 'district') {
      const district = DISTRICTS.find((d) => d.id === selectedDistrictId) ?? DISTRICTS[0];
      if (!district) return { label: 'Sin contexto', summary: '' };
      return {
        label: `Distrito: ${district.name}`,
        summary: summarizeDistrictForPrompt(district, cards),
      };
    }
    if (contextType === 'guild') {
      const guild = GUILDS.find((g) => g.id === selectedGuildId) ?? GUILDS[0];
      if (!guild) return { label: 'Sin contexto', summary: '' };
      const start = guild.startingResources;
      return {
        label: `Gremio ${guild.name}`,
        summary: `${guild.fullTitle} | Especialidad: ${guild.specialty} | Inicio: ${start.wood}🪵 ${start.coral}🪸 ${start.brass}⚙️ ${start.warmth}⭐ | Sede: ${guild.sedeAbility.title} (${guild.sedeAbility.effect}) | Hito 3: ${guild.hito3.title} (${guild.hito3.effect}) | Hito 6: ${guild.hito6.title} (${guild.hito6.effect}) | Hito 9: ${guild.hito9.title} (${guild.hito9.effect})`,
      };
    }
    if (contextType === 'manual') {
      const pg =
        RULEBOOK_PAGES.find((p) => p.pageNumber === selectedManualPage) ??
        RULEBOOK_PAGES[0];
      if (!pg) return { label: 'Sin contexto', summary: '' };
      return {
        label: `Manual Pág. ${pg.pageNumber}: ${pg.title}`,
        summary: summarizeRulebookPageForPrompt(pg),
      };
    }
    return { label: 'Reglas generales v0.10.0', summary: '' };
  }, [contextType, cards, selectedCardId, selectedDistrictId, selectedGuildId, selectedManualPage]);

  const filteredPublicSkills = useMemo(() => {
    if (skillFilter === 'all') return PUBLIC_AGENT_SKILLS;
    return PUBLIC_AGENT_SKILLS.filter((s) => s.category === skillFilter);
  }, [skillFilter]);

  const markCopied = (id: string, notice: string) => {
    setCopiedId(id);
    onNotice(notice);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr));
    }, 1800);
  };

  const handleCopyText = async (text: string, id: string, notice: string) => {
    try {
      await navigator.clipboard.writeText(text);
      markCopied(id, notice);
    } catch {
      onNotice('No se pudo copiar al portapapeles');
    }
  };

  const handleOptimizePrompt = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = draftPrompt.trim();
    if (trimmed.length < 4) {
      setErrorMessage('Escribe un borrador de al menos 4 caracteres para optimizarlo.');
      return;
    }

    setIsOptimizing(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/prompts/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          lens,
          draftPrompt: trimmed,
          language,
          targetAudience: targetAudience.trim() || undefined,
          contextRef:
            contextType === 'none'
              ? undefined
              : {
                  type: contextType,
                  id:
                    contextType === 'card'
                      ? selectedCardId
                      : contextType === 'district'
                        ? selectedDistrictId
                        : contextType === 'guild'
                          ? selectedGuildId
                          : String(selectedManualPage),
                  label: resolvedContext.label,
                  summary: resolvedContext.summary,
                },
        }),
      });

      const payload = (await response.json()) as Partial<PromptOptimizationResult> & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          payload.error || `Error ${response.status} al optimizar el prompt.`
        );
      }

      if (!payload.optimizedPrompt) {
        throw new Error('La respuesta del servidor no incluyó un prompt optimizado.');
      }

      const normalized: PromptOptimizationResult = {
        optimizedPrompt: payload.optimizedPrompt,
        rationale: payload.rationale ?? '',
        gapsDetected: Array.isArray(payload.gapsDetected) ? payload.gapsDetected : [],
        rulesAndBalanceNotes: Array.isArray(payload.rulesAndBalanceNotes)
          ? payload.rulesAndBalanceNotes
          : [],
        suggestedChecklist: Array.isArray(payload.suggestedChecklist)
          ? payload.suggestedChecklist
          : [],
        recommendedTargetModel: payload.recommendedTargetModel ?? 'gemini-4-hydrogen',
      };

      setResult(normalized);

      const entry: PromptHistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        mode,
        lens,
        language,
        draftPrompt: trimmed,
        contextLabel: resolvedContext.label,
        result: normalized,
      };
      setHistory((prev) => [entry, ...prev].slice(0, 12));
      onNotice('Prompt optimizado con el estándar Willowmere v0.10.0');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'No se pudo conectar con el servicio de optimización.';
      setErrorMessage(msg);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleLoadHistoryEntry = (entry: PromptHistoryEntry) => {
    setMode(entry.mode);
    setLens(entry.lens ?? 'balanced');
    setLanguage(entry.language);
    setDraftPrompt(entry.draftPrompt);
    setResult(entry.result);
    setErrorMessage(null);
    setSubTab('optimizer');
  };

  const handleDeleteHistoryEntry = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDownloadAuditReport = () => {
    const blob = new Blob([WILLOWMERE_AUDIT_REPORT_MD], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = WILLOWMERE_AUDIT_META.filename;
    a.click();
    URL.revokeObjectURL(url);
    onNotice(`Descargando ${WILLOWMERE_AUDIT_META.filename}`);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#071420] text-[#F0F6FA] overflow-hidden">
      {/* Workspace Toolbar */}
      <div className="shrink-0 px-6 py-3 border-b border-slate-800 bg-[#0A1929]/90 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
          <button
            type="button"
            onClick={() => setSubTab('optimizer')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'optimizer'
                ? 'bg-[#1D4E78] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Optimizador IA</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('playtestKit')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'playtestKit'
                ? 'bg-[#1D4E78] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Playtest &amp; Stress-Test Kit (EN)</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('euroTrends')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'euroTrends'
                ? 'bg-[#1D4E78] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Tendencias Euro (2024–26)</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('playtestData')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'playtestData'
                ? 'bg-[#1D4E78] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Datos &amp; Playtests</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('playtestV091')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'playtestV091'
                ? 'bg-[#1D4E78] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Playtest 1J–5J v0.10.0</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('personas')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'personas'
                ? 'bg-[#1D4E78] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Perfiles (8 Roles)</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('experiments')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'experiments'
                ? 'bg-[#1D4E78] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>Experimentos A/B</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('balanceV2')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'balanceV2'
                ? 'bg-[#1D4E78] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Balance v2 (Top 5)</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('skills')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'skills'
                ? 'bg-[#1D4E78] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Skill &amp; Plantillas</span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span>Willowmere v0.10.0</span>
          <span aria-hidden="true">·</span>
          <span>{PUBLIC_AGENT_SKILLS.length} Skills</span>
          <span aria-hidden="true">·</span>
          <span>Lenses: Designer &amp; Euro Strategist</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6">
        {subTab === 'optimizer' ? (
          <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Composer & Grounding */}
            <form
              onSubmit={handleOptimizePrompt}
              className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0A1929] p-5 space-y-5"
            >
              <div>
                <h1 className="text-lg font-bold font-display tracking-wide text-white">
                  Optimizador de Prompts para Willowmere
                </h1>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  Convierte borradores en prompts precisos anclados en las reglas, economía y dirección artística del Valle de los Sauces.
                </p>
              </div>

              {/* 1. Optimization Mode */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-200">
                  1. Tipo de desarrollo
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {PROMPT_MODE_META.map((item) => {
                    const active = mode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setMode(item.id);
                          setErrorMessage(null);
                        }}
                        className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#102E47] border-[#67C6E3] text-white'
                            : 'bg-[#071420] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-xs font-semibold">{item.label}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                          {item.shortDesc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1B. Strategy & Design Lens */}
              <div className="space-y-2 pt-3 border-t border-slate-800/80">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-200">
                    Design &amp; Strategy Lens
                  </label>
                  <span className="text-[11px] text-[#67C6E3]">
                    {activeLensMeta.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {PROMPT_LENS_META.map((item) => {
                    const active = lens === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setLens(item.id)}
                        className={`text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                          item.id === 'diagnostics' ? 'col-span-2' : ''
                        } ${
                          active
                            ? 'bg-[#102E47] border-[#67C6E3] text-white'
                            : 'bg-[#071420] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-[11px] font-semibold whitespace-nowrap truncate">
                          {item.label}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 leading-snug line-clamp-2">
                          {item.shortDesc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Grounding Context Picker */}
              <div className="space-y-2.5 pt-3 border-t border-slate-800/80">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-200">
                    2. Contexto real del juego (opcional)
                  </label>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {cards.length} cartas · 5 distritos · 5 gremios · {RULEBOOK_PAGES.length} págs.
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
                  {(
                    [
                      { id: 'none', label: 'General' },
                      { id: 'card', label: 'Carta' },
                      { id: 'district', label: 'Distrito' },
                      { id: 'guild', label: 'Gremio' },
                      { id: 'manual', label: 'Manual' },
                    ] as { id: ContextRefType; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setContextType(opt.id)}
                      className={`px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                        contextType === opt.id
                          ? 'bg-[#1D4E78] text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {contextType === 'card' && (
                  <select
                    aria-label="Seleccionar carta de Willowmere"
                    value={selectedCardId}
                    onChange={(e) => setSelectedCardId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-[#67C6E3]"
                  >
                    {cards.map((c) => (
                      <option key={c.id} value={c.id}>
                        [{c.deck}] {c.cardName}
                      </option>
                    ))}
                  </select>
                )}

                {contextType === 'district' && (
                  <select
                    aria-label="Seleccionar distrito de Willowmere"
                    value={selectedDistrictId}
                    onChange={(e) => setSelectedDistrictId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-[#67C6E3]"
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.emoji} {d.name} — {d.subtitle}
                      </option>
                    ))}
                  </select>
                )}

                {contextType === 'guild' && (
                  <select
                    aria-label="Seleccionar gremio de Willowmere"
                    value={selectedGuildId}
                    onChange={(e) => setSelectedGuildId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-[#67C6E3]"
                  >
                    {GUILDS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} — {g.specialty}
                      </option>
                    ))}
                  </select>
                )}

                {contextType === 'manual' && (
                  <select
                    aria-label="Seleccionar página del manual"
                    value={selectedManualPage}
                    onChange={(e) => setSelectedManualPage(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-[#67C6E3]"
                  >
                    {RULEBOOK_PAGES.map((pg) => (
                      <option key={pg.id} value={pg.pageNumber}>
                        Pág. {pg.pageNumber} — {pg.title}
                      </option>
                    ))}
                  </select>
                )}

                {contextType !== 'none' && resolvedContext.summary && (
                  <p className="text-[11px] font-mono text-slate-300 bg-[#071420] border border-slate-800 rounded-lg p-2.5 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {resolvedContext.summary}
                  </p>
                )}
              </div>

              {/* 3. Language & Target Tool */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-800/80">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-200">
                    Idioma de salida
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setLanguage('es')}
                      className={`px-2 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                        language === 'es'
                          ? 'bg-[#1D4E78] text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Español
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('en')}
                      className={`px-2 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                        language === 'en'
                          ? 'bg-[#1D4E78] text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="target-audience-input"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Herramienta destino
                  </label>
                  <input
                    id="target-audience-input"
                    type="text"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="Ej.: Gemini, Claude, Imagen..."
                    className="w-full px-3 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#67C6E3]"
                  />
                </div>
              </div>

              {/* 4. Starter Presets + Draft */}
              <div className="space-y-2 pt-3 border-t border-slate-800/80">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="draft-prompt-input"
                    className="text-xs font-semibold text-slate-200"
                  >
                    3. Borrador de prompt
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftPrompt('');
                      setErrorMessage(null);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Limpiar</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activePresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setDraftPrompt(preset.draftPrompt);
                        if (preset.defaultContextType) {
                          setContextType(preset.defaultContextType);
                        }
                        if (preset.defaultLanguage) {
                          setLanguage(preset.defaultLanguage);
                        }
                        if (preset.defaultLens) {
                          setLens(preset.defaultLens);
                        }
                        setErrorMessage(null);
                      }}
                      className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-[#071420] hover:bg-[#13304D] border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      {preset.title}
                    </button>
                  ))}
                </div>

                <textarea
                  id="draft-prompt-input"
                  rows={5}
                  value={draftPrompt}
                  onChange={(e) => setDraftPrompt(e.target.value)}
                  placeholder={activeModeMeta.placeholder}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#071420] border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 leading-relaxed focus:outline-none focus:border-[#67C6E3]"
                />
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                  <span>{activeModeMeta.targetOutputLabel}</span>
                  <span>{draftPrompt.length} / 6000</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isOptimizing || draftPrompt.trim().length < 4}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors cursor-pointer disabled:opacity-45"
              >
                {isOptimizing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Optimizando con Gemini...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Optimizar Prompt</span>
                  </>
                )}
              </button>
            </form>

            {/* Right Column: Structured Result, Diagnostics & History */}
            <div className="lg:col-span-7 space-y-6">
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 text-xs text-red-200 leading-relaxed">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-red-100">
                        No se pudo completar la optimización
                      </div>
                      <p className="mt-0.5">{errorMessage}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOptimizePrompt()}
                    className="px-3 py-1.5 text-xs font-medium rounded-md bg-red-900/60 hover:bg-red-800/70 text-red-100 border border-red-500/40 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Reintentar
                  </button>
                </div>
              )}

              {isOptimizing ? (
                <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4 animate-pulse">
                  <div className="h-4 w-56 bg-slate-800 rounded" />
                  <div className="h-36 w-full bg-[#071420] border border-slate-800 rounded-lg" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="h-28 bg-[#071420] border border-slate-800 rounded-lg" />
                    <div className="h-28 bg-[#071420] border border-slate-800 rounded-lg" />
                  </div>
                </section>
              ) : result ? (
                <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                    <div>
                      <h2 className="text-base font-bold font-display text-white">
                        Prompt Optimizado
                      </h2>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span>{activeModeMeta.label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeLensMeta.label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{resolvedContext.label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#67C6E3]">
                          {result.recommendedTargetModel}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(
                          result.optimizedPrompt,
                          'optimized-prompt',
                          'Prompt optimizado copiado'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedId === 'optimized-prompt' ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedId === 'optimized-prompt'
                          ? 'Copiado'
                          : 'Copiar Prompt'}
                      </span>
                    </button>
                  </div>

                  <pre className="whitespace-pre-wrap break-words font-mono text-xs text-slate-100 bg-[#071420] border border-slate-800 rounded-lg p-4 leading-relaxed">
                    {result.optimizedPrompt}
                  </pre>

                  {result.rationale && (
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong className="text-white">Mejora aplicada:</strong>{' '}
                      {result.rationale}
                    </p>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold text-amber-300">
                        Vacíos detectados en el borrador
                      </h3>
                      <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                        {result.gapsDetected.map((gap, idx) => (
                          <li key={idx}>{gap}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold text-[#67C6E3]">
                        Notas de reglas y balance Willowmere
                      </h3>
                      <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                        {result.rulesAndBalanceNotes.map((note, idx) => (
                          <li key={idx}>{note}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {result.suggestedChecklist.length > 0 && (
                    <div className="pt-3 border-t border-slate-800/80 space-y-2">
                      <h3 className="text-xs font-semibold text-emerald-300">
                        Verificación recomendada antes de implementar
                      </h3>
                      <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                        {result.suggestedChecklist.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              ) : (
                <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-3">
                  <h2 className="text-base font-bold font-display text-white">
                    Listo para estructurar tu próximo prompt
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-[65ch]">
                    Elige un modo de desarrollo a la izquierda, vincula opcionalmente una carta, gremio o capítulo del manual, y pulsa{' '}
                    <strong className="text-white">Optimizar Prompt</strong>. Gemini analizará vacíos de reglas, aplicará los invariantes de Willowmere v0.10.0 y generará un prompt listo para copiar.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-slate-300">
                    <div className="p-3 rounded-lg bg-[#071420] border border-slate-800">
                      <div className="font-semibold text-[#67C6E3]">1. Contrato y vacíos</div>
                      <p className="mt-1 text-[11px] text-slate-400 leading-snug">
                        Detecta costes, disparos o límites faltantes antes de generar cartas.
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#071420] border border-slate-800">
                      <div className="font-semibold text-amber-300">2. Auditoría v0.10.0</div>
                      <p className="mt-1 text-[11px] text-slate-400 leading-snug">
                        Cruza la idea con Marea, Colapso, Monumentos y escalado 1–5J.
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#071420] border border-slate-800">
                      <div className="font-semibold text-emerald-300">3. Salida verificable</div>
                      <p className="mt-1 text-[11px] text-slate-400 leading-snug">
                        Entrega el prompt final más un checklist de playtest o arte.
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Prompt History */}
              <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-[#67C6E3]" />
                    <span>Historial reciente ({history.length})</span>
                  </h3>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setHistory([])}
                      className="text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      Vaciar historial
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Tus prompts optimizados aparecerán aquí para reutilizarlos o comparar iteraciones.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-800">
                    {history.map((entry) => {
                      const entryMode =
                        PROMPT_MODE_META.find((m) => m.id === entry.mode)?.label ??
                        entry.mode;
                      const entryLens =
                        PROMPT_LENS_META.find((l) => l.id === (entry.lens ?? 'balanced'))
                          ?.label ?? 'Balanced Studio';
                      return (
                        <div
                          key={entry.id}
                          className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-slate-100 truncate">
                              {entry.draftPrompt}
                            </div>
                            <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2 mt-0.5 tabular-nums">
                              <span>{entryMode}</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#67C6E3]">{entryLens}</span>
                              <span aria-hidden="true">·</span>
                              <span>{entry.contextLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span>{formatHistoryDate(entry.createdAt)}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleLoadHistoryEntry(entry)}
                              className="px-2.5 py-1 text-xs font-medium rounded bg-[#071420] hover:bg-[#13304D] border border-slate-700 text-slate-200 cursor-pointer"
                            >
                              Cargar
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyText(
                                  entry.result.optimizedPrompt,
                                  `hist-${entry.id}`,
                                  'Prompt del historial copiado'
                                )
                              }
                              className="p-1.5 rounded bg-[#071420] hover:bg-[#13304D] border border-slate-700 text-slate-300 cursor-pointer"
                              aria-label="Copiar prompt del historial"
                            >
                              {copiedId === `hist-${entry.id}` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteHistoryEntry(entry.id)}
                              className="p-1.5 rounded bg-[#071420] hover:bg-red-950/60 border border-slate-700 text-slate-400 hover:text-red-300 cursor-pointer"
                              aria-label="Eliminar entrada del historial"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </div>
        ) : subTab === 'playtestKit' ? (
          <PlaytestStressTestView
            cards={cards}
            onNotice={onNotice}
            onSendToOptimizer={({ draftPrompt: nextDraft, lens: nextLens }) => {
              setMode('playtest');
              setLens(nextLens);
              setLanguage('en');
              setContextType('manual');
              setDraftPrompt(nextDraft);
              setErrorMessage(null);
              setSubTab('optimizer');
              onNotice('Playtest session loaded into AI Optimizer (EN)');
            }}
          />
        ) : subTab === 'euroTrends' ? (
          <EuroTrendsBenchmarkView
            totalCardsCount={cards.length}
            onNotice={onNotice}
            onSendToOptimizer={({ draftPrompt: nextDraft, lens: nextLens }) => {
              setMode('mechanics');
              setLens(nextLens);
              setLanguage('es');
              setContextType('manual');
              setDraftPrompt(nextDraft);
              setErrorMessage(null);
              setSubTab('optimizer');
              onNotice('Insight comparativo cargado en Optimizador IA');
            }}
          />
        ) : subTab === 'playtestData' ? (
          <PlaytestDataArchiveView onNotice={onNotice} />
        ) : subTab === 'playtestV091' ? (
          <PlaytestV091View onNotice={onNotice} />
        ) : subTab === 'personas' ? (
          <PersonaBehaviorView onNotice={onNotice} />
        ) : subTab === 'experiments' ? (
          <ExperimentABView onNotice={onNotice} />
        ) : subTab === 'balanceV2' ? (
          <BalanceV2View onNotice={onNotice} />
        ) : (
          /* Sub-Tab 3: Custom Willowmere Skill + Companion Lenses + Public Skills Directory */
          <div className="max-w-[1380px] mx-auto space-y-6">
            {/* Custom Willowmere Skill & Companion References Card */}
            <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-3xl">
                  <div className="text-xs font-mono text-[#67C6E3]">
                    Skill &amp; References · {activeSkillContent.pathLabel}
                  </div>
                  <h1 className="text-xl font-bold font-display text-white">
                    {activeSkillContent.title}
                  </h1>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Combina las reglas oficiales de Willowmere v0.10.0 con las tres guías en inglés integradas (Board Game Designer 3-tier playtesting, Competitive Eurogame Strategist efficiency &amp; free-rider analysis, y Development Diagnostics &amp; QA: balance de gremios, En Claro linting, calibración Solitario 2.0 y ergonomía PnP/TTS).
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        activeSkillContent.content,
                        `custom-skill-${activeSkillDoc}`,
                        `${activeSkillContent.filename} copiado`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === `custom-skill-${activeSkillDoc}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copiedId === `custom-skill-${activeSkillDoc}`
                        ? 'Copiado'
                        : `Copiar ${activeSkillContent.filename}`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeSkillDoc === 'master') {
                        onDownloadSkill();
                        return;
                      }
                      const blob = new Blob([activeSkillContent.content], {
                        type: 'text/markdown;charset=utf-8',
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = activeSkillContent.filename;
                      a.click();
                      URL.revokeObjectURL(url);
                      onNotice(`Descargando ${activeSkillContent.filename}`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar {activeSkillContent.filename}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800 w-fit">
                {(
                  [
                    { id: 'master', label: 'Master SKILL.md' },
                    { id: 'designer', label: 'Board Game Designer (EN)' },
                    { id: 'strategist', label: 'Competitive Euro Strategist (EN)' },
                    { id: 'diagnostics', label: 'Diagnostics & QA (EN)' },
                  ] as { id: SkillDocKey; label: string }[]
                ).map((docTab) => (
                  <button
                    key={docTab.id}
                    type="button"
                    onClick={() => setActiveSkillDoc(docTab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeSkillDoc === docTab.id
                        ? 'bg-[#1D4E78] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {docTab.label}
                  </button>
                ))}
              </div>

              <pre className="max-h-[340px] overflow-y-auto whitespace-pre-wrap font-mono text-xs text-slate-200 bg-[#071420] border border-slate-800 rounded-lg p-4 leading-relaxed">
                {activeSkillContent.content}
              </pre>
            </section>

            {/* Balance & Rules Audit Report Download Card */}
            <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-3xl">
                  <div className="text-xs font-mono text-amber-300">
                    Auditoría integral de diseño y balance · {WILLOWMERE_AUDIT_META.filename}
                  </div>
                  <h2 className="text-lg font-bold font-display text-white">
                    Informe de Auditoría Willowmere {WILLOWMERE_AUDIT_META.version}
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Auditoría integral priorizada (P0–P3) sobre las 114 cartas (12 Monumentos), 30 nodos municipales, los 5 gremios, la curva de Marea y los textos En Claro, con estado v0.10.0 y casos borde de playtesting.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        WILLOWMERE_AUDIT_REPORT_MD,
                        'audit-report-md',
                        'Informe de auditoría copiado'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === 'audit-report-md' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copiedId === 'audit-report-md' ? 'Copiado' : 'Copiar Informe'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadAuditReport}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#071420] bg-amber-300 hover:bg-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar Informe (.md)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs tabular-nums">
                <div className="rounded-lg bg-[#071420] border border-slate-800 px-3 py-2">
                  <div className="text-[11px] text-slate-400">Hallazgos</div>
                  <div className="font-mono font-bold text-white text-sm">
                    {WILLOWMERE_AUDIT_META.totalFindings}
                  </div>
                </div>
                <div className="rounded-lg bg-[#071420] border border-red-500/30 px-3 py-2">
                  <div className="text-[11px] text-red-300">Crítica</div>
                  <div className="font-mono font-bold text-red-200 text-sm">
                    {WILLOWMERE_AUDIT_META.criticalCount}
                  </div>
                </div>
                <div className="rounded-lg bg-[#071420] border border-amber-500/30 px-3 py-2">
                  <div className="text-[11px] text-amber-300">Alta</div>
                  <div className="font-mono font-bold text-amber-200 text-sm">
                    {WILLOWMERE_AUDIT_META.highCount}
                  </div>
                </div>
                <div className="rounded-lg bg-[#071420] border border-sky-500/30 px-3 py-2">
                  <div className="text-[11px] text-sky-300">Media</div>
                  <div className="font-mono font-bold text-sky-200 text-sm">
                    {WILLOWMERE_AUDIT_META.mediumCount}
                  </div>
                </div>
                <div className="rounded-lg bg-[#071420] border border-slate-700 px-3 py-2">
                  <div className="text-[11px] text-slate-300">Baja · Borde</div>
                  <div className="font-mono font-bold text-slate-200 text-sm">
                    {WILLOWMERE_AUDIT_META.lowCount} · {WILLOWMERE_AUDIT_META.edgeCasesCount}
                  </div>
                </div>
              </div>

              <pre className="max-h-[340px] overflow-y-auto whitespace-pre-wrap font-mono text-xs text-slate-200 bg-[#071420] border border-slate-800 rounded-lg p-4 leading-relaxed">
                {WILLOWMERE_AUDIT_REPORT_MD}
              </pre>
            </section>

            {/* Public Agent Skills Directory */}
            <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold font-display text-white">
                    Skills públicos recomendados (GitHub / Agent Skills)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Repositorios abiertos utilizados como referencia para optimización de prompts y diseño de juegos de mesa.
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
                  {(
                    [
                      { id: 'all', label: `Todos (${PUBLIC_AGENT_SKILLS.length})` },
                      {
                        id: 'Prompt Optimization',
                        label: `Prompt Optimization (${PUBLIC_AGENT_SKILLS.filter((s) => s.category === 'Prompt Optimization').length})`,
                      },
                      {
                        id: 'Board Game Design',
                        label: `Board Game Design (${PUBLIC_AGENT_SKILLS.filter((s) => s.category === 'Board Game Design').length})`,
                      },
                    ] as { id: SkillCategoryFilter; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSkillFilter(f.id)}
                      className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        skillFilter === f.id
                          ? 'bg-[#1D4E78] text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPublicSkills.map((skill) => (
                  <article
                    key={skill.id}
                    className="rounded-lg border border-slate-800 bg-[#071420] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[11px] font-mono text-[#67C6E3]">
                            {skill.category} · {skill.repository}
                          </div>
                          <h3 className="text-sm font-semibold text-white mt-0.5">
                            {skill.name}
                          </h3>
                        </div>
                        <a
                          href={skill.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded border border-slate-800 text-slate-400 hover:text-white hover:border-slate-600 transition-colors shrink-0"
                          aria-label={`Abrir repositorio ${skill.repository}`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {skill.summary}
                      </p>

                      <ul className="space-y-1 text-[11px] text-slate-400 list-disc pl-4">
                        {skill.workflowHighlights.map((hl, idx) => (
                          <li key={idx}>{hl}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <code className="text-[11px] font-mono text-slate-300 truncate">
                        {skill.installHint}
                      </code>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            skill.installHint,
                            `skill-${skill.id}`,
                            'Instrucción de instalación copiada'
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-[#0A1929] hover:bg-[#13304D] border border-slate-700 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedId === `skill-${skill.id}` ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>Copiar</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
