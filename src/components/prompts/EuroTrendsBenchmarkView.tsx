import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  RotateCcw,
  Search,
  Send,
} from 'lucide-react';
import {
  ACTIONABLE_DESIGN_INSIGHTS,
  EURO_BENCHMARK_GAMES,
  EURO_COMPARISON_MATRIX,
  EURO_PILLAR_META,
  EURO_TREND_PROFILES,
  EuroPositionStatus,
  EuroTrendPillar,
  WILLOWMERE_EURO_TRENDS_META,
  WILLOWMERE_EURO_TRENDS_REPORT_MD,
} from '../../data/willowmereEuroTrendsData';
import { PromptOptimizationLens } from '../../data/willowmereSkillCatalog';

type BenchmarkSubView = 'trends' | 'matrix' | 'insights' | 'markdown';

export interface EuroTrendsBenchmarkViewProps {
  totalCardsCount: number;
  onNotice: (msg: string) => void;
  onSendToOptimizer: (payload: {
    draftPrompt: string;
    lens: PromptOptimizationLens;
  }) => void;
}

const PILLAR_ORDER: EuroTrendPillar[] = [
  'worker-placement',
  'semi-coop',
  'asymmetry',
  'theme-pacing',
  'solo-automa',
  'editorial',
];

function statusTextClass(status: EuroPositionStatus): string {
  if (status === 'Ventaja') return 'text-emerald-300';
  if (status === 'Paridad') return 'text-sky-300';
  return 'text-amber-300';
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

export const EuroTrendsBenchmarkView: React.FC<EuroTrendsBenchmarkViewProps> = ({
  totalCardsCount,
  onNotice,
  onSendToOptimizer,
}) => {
  const [subView, setSubView] = useState<BenchmarkSubView>('trends');
  const [selectedPillar, setSelectedPillar] = useState<'all' | EuroTrendPillar>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTrends = useMemo(() => {
    return EURO_TREND_PROFILES.filter((item) => {
      if (selectedPillar !== 'all' && item.pillar !== selectedPillar) return false;
      if (!normalizedQuery) return true;
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.marketPattern.toLowerCase().includes(normalizedQuery) ||
        item.willowmereCurrent.toLowerCase().includes(normalizedQuery) ||
        item.strategicTakeaway.toLowerCase().includes(normalizedQuery) ||
        item.benchmarkTitles.some((b) => b.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [selectedPillar, normalizedQuery]);

  const filteredGames = useMemo(() => {
    return EURO_BENCHMARK_GAMES.filter((g) => {
      if (selectedPillar !== 'all' && g.pillar !== selectedPillar) return false;
      if (!normalizedQuery) return true;
      return (
        g.title.toLowerCase().includes(normalizedQuery) ||
        g.signaturePattern.toLowerCase().includes(normalizedQuery) ||
        g.comparisonNote.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [selectedPillar, normalizedQuery]);

  const filteredMatrix = useMemo(() => {
    return EURO_COMPARISON_MATRIX.filter((row) => {
      if (selectedPillar !== 'all' && row.pillar !== selectedPillar) return false;
      if (!normalizedQuery) return true;
      return (
        row.dimension.toLowerCase().includes(normalizedQuery) ||
        row.modernEuroStandard.toLowerCase().includes(normalizedQuery) ||
        row.willowmereState.toLowerCase().includes(normalizedQuery) ||
        row.deltaSummary.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [selectedPillar, normalizedQuery]);

  const filteredInsights = useMemo(() => {
    return ACTIONABLE_DESIGN_INSIGHTS.filter((ins) => {
      if (selectedPillar !== 'all' && ins.pillar !== selectedPillar) return false;
      if (!normalizedQuery) return true;
      return (
        ins.title.toLowerCase().includes(normalizedQuery) ||
        ins.benchmarkRef.toLowerCase().includes(normalizedQuery) ||
        ins.rationale.toLowerCase().includes(normalizedQuery) ||
        ins.concreteProposal.toLowerCase().includes(normalizedQuery) ||
        ins.targetArea.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [selectedPillar, normalizedQuery]);

  const summaryCounts = useMemo(() => {
    const advantages = EURO_TREND_PROFILES.filter((t) => t.status === 'Ventaja').length;
    const parity = EURO_COMPARISON_MATRIX.filter((r) => r.status === 'Paridad').length;
    const opportunities = EURO_TREND_PROFILES.filter((t) => t.status === 'Oportunidad').length;
    return {
      advantages,
      parity,
      opportunities,
      insightsCount: ACTIONABLE_DESIGN_INSIGHTS.length,
    };
  }, []);

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(WILLOWMERE_EURO_TRENDS_REPORT_MD);
      setCopiedKey('report');
      onNotice('Informe comparativo de tendencias copiado');
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === 'report' ? null : curr));
      }, 2000);
    } catch {
      onNotice('No se pudo copiar al portapapeles');
    }
  };

  const resetFilters = () => {
    setSelectedPillar('all');
    setSearchQuery('');
  };

  const hasActiveFilter = selectedPillar !== 'all' || normalizedQuery.length > 0;

  return (
    <div className="max-w-[1380px] mx-auto space-y-6">
      {/* Header & Primary Export Actions */}
      <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-800/80">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-mono text-[#67C6E3]">
              Benchmark de Mercado {WILLOWMERE_EURO_TRENDS_META.benchmarkWindow} · {WILLOWMERE_EURO_TRENDS_META.segment}
            </div>
            <h1 className="text-xl font-bold font-display text-white text-balance">
              Tendencias Eurogame Modernas frente a Rumbo a Willowmere
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Comparativa estructurada de patrones actuales en Eurogames medio-duros de worker placement y semi-coop frente al estado real de Willowmere ({totalCardsCount} cartas, 30 nodos, 5 gremios y Marea 0–20).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedKey === 'report' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'report' ? 'Copiado' : 'Copiar Informe'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerMarkdownDownload(
                  WILLOWMERE_EURO_TRENDS_META.filename,
                  WILLOWMERE_EURO_TRENDS_REPORT_MD
                );
                onNotice(`Descargando ${WILLOWMERE_EURO_TRENDS_META.filename}`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar Informe (.md)</span>
            </button>
          </div>
        </div>

        {/* Unboxed 4-Column Hairline KPI Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-5 border-b border-slate-800/80 text-xs tabular-nums">
          <div>
            <div className="text-[11px] text-slate-400">Ventajas Competitivas</div>
            <div className="mt-0.5 font-mono text-base font-bold text-emerald-300">
              {summaryCounts.advantages} de {EURO_TREND_PROFILES.length} macro-tendencias
            </div>
            <div className="text-[11px] text-slate-400">
              Semi-coop friction · Tema eco-cozy · En Claro
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Oportunidades de Evolución</div>
            <div className="mt-0.5 font-mono text-base font-bold text-amber-300">
              {summaryCounts.opportunities} ejes prioritarios
            </div>
            <div className="text-[11px] text-slate-400">
              Asimetría T1 · Action compression · Automa 1J
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Referentes Analizados</div>
            <div className="mt-0.5 font-mono text-base font-bold text-white">
              {EURO_BENCHMARK_GAMES.length} títulos (2023–2026)
            </div>
            <div className="text-[11px] text-slate-400">
              {summaryCounts.parity} dimensiones en paridad directa
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Insights Accionables</div>
            <div className="mt-0.5 font-mono text-base font-bold text-[#67C6E3]">
              {summaryCounts.insightsCount} propuestas listas
            </div>
            <div className="text-[11px] text-slate-400">
              Envío directo al Optimizador IA
            </div>
          </div>
        </div>

        {/* View Switcher + Search & Pillar Filter Controls */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
              {(
                [
                  { id: 'trends', label: '1. Patrones del Mercado' },
                  { id: 'matrix', label: '2. Matriz Comparativa' },
                  { id: 'insights', label: '3. Insights Accionables' },
                  { id: 'markdown', label: '4. Informe (.md)' },
                ] as { id: BenchmarkSubView; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubView(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    subView === item.id
                      ? 'bg-[#1D4E78] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {subView !== 'markdown' && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar juego, patrón o mecánica..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-[#071420] border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#67C6E3]"
                  />
                </div>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-[#071420] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {subView !== 'markdown' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedPillar('all')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedPillar === 'all'
                    ? 'bg-[#102E47] border-[#67C6E3] text-white'
                    : 'bg-[#071420] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Todos los pilares
              </button>
              {PILLAR_ORDER.map((pillar) => (
                <button
                  key={pillar}
                  type="button"
                  onClick={() => setSelectedPillar(pillar)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedPillar === pillar
                      ? 'bg-[#102E47] border-[#67C6E3] text-white'
                      : 'bg-[#071420] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {EURO_PILLAR_META[pillar].shortLabel}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sub-View 1: Market Patterns & Reference Titles */}
      {subView === 'trends' && (
        <div className="space-y-6">
          {filteredTrends.length === 0 ? (
            <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-8 text-center space-y-3">
              <p className="text-sm font-medium text-slate-200">
                No hay tendencias que coincidan con el filtro aplicado.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Restablecer filtros
              </button>
            </section>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredTrends.map((trend) => (
                <article
                  key={trend.id}
                  className="rounded-xl border border-slate-800 bg-[#0A1929] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-400">
                        {trend.indexLabel}. {EURO_PILLAR_META[trend.pillar].shortLabel}
                      </span>
                      <span className={`font-semibold ${statusTextClass(trend.status)}`}>
                        Posición: {trend.status}
                      </span>
                    </div>

                    <h2 className="text-base font-bold font-display text-white">
                      {trend.title}
                    </h2>

                    <div className="text-xs text-[#67C6E3]">
                      Referentes: {trend.benchmarkTitles.join(' · ')}
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-slate-800/80 text-xs leading-relaxed">
                      <div>
                        <span className="font-semibold text-slate-200">Patrón 2024–2026: </span>
                        <span className="text-slate-300">{trend.marketPattern}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-200">En Willowmere v0.10.0: </span>
                        <span className="text-slate-300">{trend.willowmereCurrent}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 text-xs leading-relaxed">
                    <span className="font-semibold text-amber-300">Lectura estratégica: </span>
                    <span className="text-slate-200">{trend.strategicTakeaway}</span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Reference Games Table */}
          <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-base font-bold font-display text-white">
                Referentes Eurogame Analizados ({filteredGames.length})
              </h2>
              <span className="text-xs text-slate-400">
                Selección 2021–2026 en worker placement medio-duro, semi-coop y solo-first
              </span>
            </div>

            {filteredGames.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                Sin juegos de referencia para el criterio actual.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 pr-4 font-semibold">Juego</th>
                      <th className="py-2.5 pr-4 font-semibold whitespace-nowrap">Año · Peso</th>
                      <th className="py-2.5 pr-4 font-semibold">Patrón Distintivo</th>
                      <th className="py-2.5 font-semibold">Lectura frente a Willowmere</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredGames.map((game) => (
                      <tr key={game.id} className="hover:bg-[#0E2236]/50 transition-colors">
                        <td className="py-3 pr-4 font-semibold text-white whitespace-nowrap align-top">
                          {game.title}
                        </td>
                        <td className="py-3 pr-4 text-slate-300 font-mono tabular-nums whitespace-nowrap align-top">
                          {game.year} · {game.weightLabel}
                        </td>
                        <td className="py-3 pr-4 text-slate-200 align-top">
                          {game.signaturePattern}
                        </td>
                        <td className="py-3 text-slate-300 leading-relaxed align-top">
                          {game.comparisonNote}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Sub-View 2: Side-by-Side Comparison Matrix */}
      {subView === 'matrix' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-bold font-display text-white">
              Matriz Comparativa: Estándar Euro 2024–2026 vs. Willowmere v0.10.0
            </h2>
            <span className="text-xs text-slate-400 tabular-nums">
              {filteredMatrix.length} dimensiones comparadas
            </span>
          </div>

          {filteredMatrix.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-xs text-slate-300">
                No hay filas de matriz para los filtros actuales.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-4 font-semibold">Dimensión</th>
                    <th className="py-2.5 pr-4 font-semibold">Estándar Euro 2024–2026</th>
                    <th className="py-2.5 pr-4 font-semibold">Estado en Willowmere v0.10.0</th>
                    <th className="py-2.5 pr-4 font-semibold">Diferencial</th>
                    <th className="py-2.5 font-semibold whitespace-nowrap">Diagnóstico</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredMatrix.map((row) => (
                    <tr key={row.id} className="hover:bg-[#0E2236]/50 transition-colors">
                      <td className="py-3 pr-4 align-top">
                        <div className="font-semibold text-white">{row.dimension}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {EURO_PILLAR_META[row.pillar].shortLabel}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-slate-300 leading-relaxed align-top">
                        {row.modernEuroStandard}
                      </td>
                      <td className="py-3 pr-4 text-slate-200 leading-relaxed align-top">
                        {row.willowmereState}
                      </td>
                      <td className="py-3 pr-4 text-slate-300 leading-relaxed align-top">
                        {row.deltaSummary}
                      </td>
                      <td className="py-3 font-semibold whitespace-nowrap align-top">
                        <span className={statusTextClass(row.status)}>{row.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Sub-View 3: Actionable Design Insights */}
      {subView === 'insights' && (
        <div className="space-y-4">
          {filteredInsights.length === 0 ? (
            <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-8 text-center space-y-3">
              <p className="text-sm font-medium text-slate-200">
                No hay insights que coincidan con el filtro aplicado.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Restablecer filtros
              </button>
            </section>
          ) : (
            filteredInsights.map((insight, index) => (
              <article
                key={insight.id}
                className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1 max-w-3xl">
                    <div className="text-xs text-slate-400 tabular-nums">
                      0{index + 1}. {EURO_PILLAR_META[insight.pillar].shortLabel} · Impacto{' '}
                      <span
                        className={
                          insight.impact === 'Alto'
                            ? 'text-emerald-300 font-semibold'
                            : 'text-sky-300 font-semibold'
                        }
                      >
                        {insight.impact}
                      </span>{' '}
                      · Complejidad {insight.complexityCost} · Ref. {insight.benchmarkRef}
                    </div>
                    <h2 className="text-base font-bold font-display text-white">
                      {insight.title}
                    </h2>
                    <div className="text-xs text-[#67C6E3]">
                      Área objetivo: {insight.targetArea}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSendToOptimizer({
                        draftPrompt: insight.optimizerDraft,
                        lens: insight.suggestedLens,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviar al Optimizador IA</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-slate-800/80 text-xs leading-relaxed">
                  <div>
                    <div className="font-semibold text-slate-200 mb-1">Por qué importa</div>
                    <p className="text-slate-300">{insight.rationale}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-200 mb-1">Propuesta concreta</div>
                    <p className="text-slate-200">{insight.concreteProposal}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-amber-300 mb-1">
                      Compromiso (Trade-off)
                    </div>
                    <p className="text-slate-300">{insight.tradeOff}</p>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* Sub-View 4: Full Exportable Markdown Report */}
      {subView === 'markdown' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold font-display text-white">
                Informe Completo ({WILLOWMERE_EURO_TRENDS_META.filename})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Documento listo para compartir con editoriales, co-diseñadores o playtesters.
              </p>
            </div>
          </div>

          <pre className="max-h-[620px] overflow-y-auto whitespace-pre-wrap font-mono text-xs text-slate-200 bg-[#071420] border border-slate-800 rounded-lg p-5 leading-relaxed">
            {WILLOWMERE_EURO_TRENDS_REPORT_MD}
          </pre>
        </section>
      )}
    </div>
  );
};
