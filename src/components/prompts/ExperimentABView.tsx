import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Loader2,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  EXPERIMENT_ARMS,
  ExperimentABPayload,
  ExperimentArmId,
  runExperimentABStudy,
} from '../../data/willowmereExperimentEngine';
import { PERSONA_PROFILES } from '../../data/willowmerePersonaSimEngine';
import {
  buildExperimentsWorkbook,
  downloadCsvBrowser,
  downloadWorkbookBrowser,
  objectsToCsv,
} from '../../utils/playtestWorkbookExporter';

export interface ExperimentABViewProps {
  onNotice: (msg: string) => void;
}

type ExperimentTab = 'summary' | 'verdicts' | 'freerider' | 'roles' | 'solo';

function impactTextColor(impacto: string): string {
  if (impacto === 'Significativo') return 'text-emerald-300';
  if (impacto === 'Moderado') return 'text-amber-300';
  return 'text-slate-300';
}

function formatSigned(val: number, suffix = ''): string {
  const prefix = val > 0 ? '+' : '';
  return `${prefix}${val}${suffix}`;
}

function deltaTone(val: number, lowerIsBetter = false): string {
  if (val === 0) return 'text-slate-400';
  const improved = lowerIsBetter ? val < 0 : val > 0;
  return improved ? 'text-emerald-300' : 'text-amber-300';
}

export const ExperimentABView: React.FC<ExperimentABViewProps> = ({ onNotice }) => {
  const [study, setStudy] = useState<ExperimentABPayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadNotice, setLoadNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ExperimentTab>('summary');

  // Filters
  const [armFilter, setArmFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Re-run form
  const [showRunForm, setShowRunForm] = useState<boolean>(false);
  const [soloGamesPerRole, setSoloGamesPerRole] = useState<string>('30');
  const [tablesPerSize, setTablesPerSize] = useState<string>('40');
  const [seedInput, setSeedInput] = useState<string>('20261219');
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true);
      setLoadNotice(null);
      try {
        const res = await fetch('/api/experiments/ab');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as ExperimentABPayload;
        if (active) setStudy(data);
      } catch {
        if (active) {
          setStudy(
            runExperimentABStudy({
              soloGamesPerRole: 30,
              tablesPerSize: 40,
              seed: 20261219,
            })
          );
          setLoadNotice('Mostrando experimento A/B calculado localmente en navegador.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const q = searchQuery.trim().toLowerCase();

  const filteredSummary = useMemo(() => {
    if (!study) return [];
    return study.summaryRows.filter((r) => {
      if (armFilter !== 'all' && r.arm_id !== armFilter) return false;
      if (!q) return true;
      return (
        r.nombre.toLowerCase().includes(q) ||
        r.grupo.toLowerCase().includes(q) ||
        r.descripcion.toLowerCase().includes(q)
      );
    });
  }, [study, armFilter, q]);

  const filteredVerdicts = useMemo(() => {
    if (!study) return [];
    return study.verdicts.filter((v) => {
      if (armFilter !== 'all' && v.brazo_referencia !== armFilter) return false;
      if (!q) return true;
      return (
        v.hipotesis.toLowerCase().includes(q) ||
        v.conclusion.toLowerCase().includes(q) ||
        v.recomendacion.toLowerCase().includes(q)
      );
    });
  }, [study, armFilter, q]);

  const filteredFreeRider = useMemo(() => {
    if (!study) return [];
    return study.freeRiderRows.filter((r) => {
      if (armFilter !== 'all' && r.arm_id !== armFilter) return false;
      if (roleFilter !== 'all' && r.persona_id !== roleFilter) return false;
      if (!q) return true;
      return (
        r.arm_nombre.toLowerCase().includes(q) ||
        r.persona_nombre.toLowerCase().includes(q)
      );
    });
  }, [study, armFilter, roleFilter, q]);

  const filteredRoles = useMemo(() => {
    if (!study) return [];
    return study.roleImpactRows.filter((r) => {
      if (armFilter !== 'all' && r.arm_id !== armFilter) return false;
      if (roleFilter !== 'all' && r.persona_id !== roleFilter) return false;
      if (!q) return true;
      return (
        r.arm_nombre.toLowerCase().includes(q) ||
        r.persona_nombre.toLowerCase().includes(q)
      );
    });
  }, [study, armFilter, roleFilter, q]);

  const filteredSoloRanks = useMemo(() => {
    if (!study) return [];
    return study.soloRankRows.filter((r) => {
      if (armFilter !== 'all' && r.arm_id !== armFilter) return false;
      if (!q) return true;
      return r.arm_nombre.toLowerCase().includes(q);
    });
  }, [study, armFilter, q]);

  const kpis = useMemo(() => {
    if (!study) return null;
    const byId = (id: ExperimentArmId) =>
      study.summaryRows.find((r) => r.arm_id === id) ?? study.summaryRows[0];
    const b0 = byId('B0_Control');
    const b4 = byId('B4_P2_TablaMarea');
    const b5 = byId('B5_P1Medio_P2');
    const bestGapArm = [...study.summaryRows].sort(
      (a, b) => a.mp_brecha_vp_fr_alt - b.mp_brecha_vp_fr_alt
    )[0];
    const bestAltArm = [...study.summaryRows].sort(
      (a, b) => b.mp_altruista_1ro_pct - a.mp_altruista_1ro_pct
    )[0];
    const bestFricArm = [...study.summaryRows].sort(
      (a, b) => a.delta_friccion_pct - b.delta_friccion_pct
    )[0];
    return {
      b0,
      b4,
      b5,
      bestGapArm,
      bestAltArm,
      bestFricArm,
    };
  }, [study]);

  const resetFilters = () => {
    setArmFilter('all');
    setRoleFilter('all');
    setSearchQuery('');
  };

  const handleDownloadXlsx = () => {
    if (!study) return;
    const wb = buildExperimentsWorkbook(study);
    downloadWorkbookBrowser(wb, 'willowmere_experimento_ab_p1_p2.xlsx');
    onNotice('Descargando willowmere_experimento_ab_p1_p2.xlsx (5 hojas)');
  };

  const handleDownloadCsv = () => {
    if (!study) return;
    if (activeTab === 'summary') {
      downloadCsvBrowser(
        objectsToCsv(filteredSummary.map((r) => ({ ...r }))),
        'ab_resumen_brazos.csv'
      );
      onNotice('Descargando ab_resumen_brazos.csv');
    } else if (activeTab === 'verdicts') {
      downloadCsvBrowser(
        objectsToCsv(filteredVerdicts.map((r) => ({ ...r }))),
        'ab_veredicto_hipotesis.csv'
      );
      onNotice('Descargando ab_veredicto_hipotesis.csv');
    } else if (activeTab === 'freerider') {
      downloadCsvBrowser(
        objectsToCsv(filteredFreeRider.map((r) => ({ ...r }))),
        'ab_brecha_freerider.csv'
      );
      onNotice('Descargando ab_brecha_freerider.csv');
    } else if (activeTab === 'roles') {
      downloadCsvBrowser(
        objectsToCsv(filteredRoles.map((r) => ({ ...r }))),
        'ab_impacto_roles.csv'
      );
      onNotice('Descargando ab_impacto_roles.csv');
    } else {
      downloadCsvBrowser(
        objectsToCsv(filteredSoloRanks.map((r) => ({ ...r }))),
        'ab_rangos_solitario.csv'
      );
      onNotice('Descargando ab_rangos_solitario.csv');
    }
  };

  const handleRerunStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    const sCount = Math.max(10, Math.min(60, Math.round(Number(soloGamesPerRole) || 30)));
    const tCount = Math.max(10, Math.min(80, Math.round(Number(tablesPerSize) || 40)));
    const seed =
      Number.isFinite(Number(seedInput)) && Number(seedInput) > 0
        ? Math.round(Number(seedInput))
        : 20261219;

    setIsRunning(true);
    try {
      const res = await fetch('/api/experiments/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soloGamesPerRole: sCount, tablesPerSize: tCount, seed }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as ExperimentABPayload;
      setStudy(data);
      setShowRunForm(false);
      onNotice('Experimento A/B re-ejecutado y guardado en data/experiments/');
    } catch {
      const local = runExperimentABStudy({
        soloGamesPerRole: sCount,
        tablesPerSize: tCount,
        seed,
      });
      setStudy(local);
      setShowRunForm(false);
      onNotice('Experimento A/B calculado en navegador (descarga el .xlsx para guardarlo)');
    } finally {
      setIsRunning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-[1380px] mx-auto rounded-xl border border-slate-800 bg-[#0A1929] p-12 flex items-center justify-center gap-3 text-sm text-slate-300">
        <Loader2 className="w-4 h-4 animate-spin text-[#67C6E3]" />
        <span>Cargando experimento A/B pareado (7 brazos)...</span>
      </div>
    );
  }

  if (!study || !kpis) {
    return (
      <div className="max-w-[1380px] mx-auto rounded-xl border border-slate-800 bg-[#0A1929] p-10 text-center space-y-3">
        <p className="text-sm text-slate-200">No se encontró el experimento A/B pareado.</p>
        <button
          type="button"
          onClick={() =>
            setStudy(
              runExperimentABStudy({
                soloGamesPerRole: 30,
                tablesPerSize: 40,
                seed: 20261219,
              })
            )
          }
          className="px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg cursor-pointer"
        >
          Ejecutar experimento base
        </button>
      </div>
    );
  }

  const hasFilters = armFilter !== 'all' || roleFilter !== 'all' || searchQuery.trim() !== '';

  return (
    <div className="max-w-[1380px] mx-auto space-y-5">
      {/* Header & Exports */}
      <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <h1 className="text-xl font-bold font-display text-white">
              Experimento A/B Pareado: Recompensas de Defensa &amp; Tabla de Marea
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Comparación controlada con semilla idéntica ({study.config.seed}) en{' '}
              <span className="font-mono text-white tabular-nums">{study.totals.armsCount}</span> brazos
              ({study.totals.entriesPerArm} entradas/brazo ·{' '}
              <span className="font-mono text-[#67C6E3] tabular-nums">
                {study.totals.totalPlayerGameEntries.toLocaleString('es-ES')}
              </span>{' '}
              registros jugador×partida). Simulación pura: las reglas del manual no han sido modificadas.
            </p>
            {loadNotice && <p className="text-[11px] text-amber-300">{loadNotice}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowRunForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-700 bg-[#071420] hover:bg-[#13304D] text-slate-100 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-[#67C6E3]" />
              <span>Re-ejecutar A/B</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-700 bg-[#071420] hover:bg-[#13304D] text-slate-100 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#67C6E3]" />
              <span>CSV de esta hoja</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadXlsx}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Excel 5 Hojas (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Unboxed 4-column KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-800/80">
          <div>
            <div className="text-[11px] text-slate-400">Menor brecha Free-Rider (2–4J)</div>
            <div className="mt-1 text-2xl font-bold font-mono text-white tabular-nums">
              {kpis.bestGapArm.mp_brecha_vp_fr_alt} VP
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              {kpis.bestGapArm.arm_id} · vs {kpis.b0.mp_brecha_vp_fr_alt} VP en B0
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-400">Altruista 1º en mesas 2–4J</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#67C6E3] tabular-nums">
              {kpis.bestAltArm.mp_altruista_1ro_pct}%
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              {kpis.bestAltArm.arm_id} · vs {kpis.b0.mp_altruista_1ro_pct}% en B0
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-400">Reducción fricción AP (Tabla Marea)</div>
            <div className="mt-1 text-2xl font-bold font-mono text-emerald-300 tabular-nums">
              {formatSigned(kpis.bestFricArm.delta_friccion_pct, '%')}
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              B4: {kpis.b4.tiempo_turno_est_seg}s/turno est. vs {kpis.b0.tiempo_turno_est_seg}s en B0
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-400">H9 y VP Solitario en B5 (Óptimo)</div>
            <div className="mt-1 text-2xl font-bold font-mono text-amber-300 tabular-nums">
              {kpis.b5.h9_pct_total}% H9
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              Δ VP Sol.: {formatSigned(kpis.b5.delta_solo_vp)} · Sup.: {kpis.b5.solo_supervivencia_pct}%
            </div>
          </div>
        </div>

        {/* Inline re-run form */}
        {showRunForm && (
          <form
            onSubmit={handleRerunStudy}
            className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div className="space-y-1">
              <label htmlFor="exp-solo-games" className="block text-[11px] text-slate-300">
                Partidas Solitario por rol (10–60)
              </label>
              <input
                id="exp-solo-games"
                type="number"
                min={10}
                max={60}
                value={soloGamesPerRole}
                onChange={(e) => setSoloGamesPerRole(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs font-mono text-white tabular-nums focus:outline-none focus:border-[#67C6E3]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="exp-tables-size" className="block text-[11px] text-slate-300">
                Mesas por tamaño 2J/3J/4J (10–80)
              </label>
              <input
                id="exp-tables-size"
                type="number"
                min={10}
                max={80}
                value={tablesPerSize}
                onChange={(e) => setTablesPerSize(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs font-mono text-white tabular-nums focus:outline-none focus:border-[#67C6E3]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="exp-seed" className="block text-[11px] text-slate-300">
                Semilla pareada (RNG)
              </label>
              <input
                id="exp-seed"
                type="number"
                min={1}
                value={seedInput}
                onChange={(e) => setSeedInput(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs font-mono text-white tabular-nums focus:outline-none focus:border-[#67C6E3]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={isRunning}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isRunning ? 'Simulando...' : 'Ejecutar'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowRunForm(false)}
                className="px-3 py-1.5 text-xs text-slate-300 hover:text-white border border-slate-700 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Tabs + Filters */}
      <section className="rounded-xl border border-slate-800 bg-[#0A1929] overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
            {(
              [
                { id: 'summary', label: 'Resumen 7 Brazos' },
                { id: 'verdicts', label: 'Veredictos' },
                { id: 'freerider', label: 'Free-Rider 2–4J' },
                { id: 'roles', label: 'Impacto por Rol' },
                { id: 'solo', label: 'Rangos Solitario' },
              ] as { id: ExperimentTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#1D4E78] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filtrar por brazo del experimento"
              value={armFilter}
              onChange={(e) => setArmFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-[#67C6E3]"
            >
              <option value="all">Todos los brazos (7)</option>
              {EXPERIMENT_ARMS.map((arm) => (
                <option key={arm.id} value={arm.id}>
                  {arm.nombre}
                </option>
              ))}
            </select>

            {(activeTab === 'freerider' || activeTab === 'roles') && (
              <select
                aria-label="Filtrar por perfil de jugador"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-[#67C6E3]"
              >
                <option value="all">Todos los roles (8)</option>
                {PERSONA_PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            )}

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar..."
                className="pl-8 pr-3 py-1.5 w-40 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#67C6E3]"
              />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white border border-slate-700 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Limpiar</span>
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          {activeTab === 'summary' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#071420]/70 text-[11px] font-semibold text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Brazo</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Grupo</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sup. Sol.</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">D→V / V→D</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">VP Sol.</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sup. 2–4J</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Alt VP</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">FR VP</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Brecha FR-Alt</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Alt 1º / FR 1º</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Fricción AP</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Turno est.</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">H9 %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredSummary.length === 0 ? (
                  <tr>
                    <td colSpan={13} className="py-10 text-center text-slate-400">
                      Sin brazos que coincidan con el filtro actual.
                    </td>
                  </tr>
                ) : (
                  filteredSummary.map((r) => (
                    <tr key={r.arm_id} className="hover:bg-[#102438]/50">
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-white whitespace-nowrap">{r.nombre}</div>
                        <div className="text-[11px] text-slate-400 max-w-[260px] leading-snug">
                          {r.descripcion}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">{r.grupo}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="text-white">{r.solo_supervivencia_pct}%</div>
                        <div className={`text-[10px] ${deltaTone(r.delta_solo_sup_pp)}`}>
                          {formatSigned(r.delta_solo_sup_pp, ' pp')}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap text-slate-300">
                        <span className="text-emerald-300">{r.solo_d_a_v}</span>
                        {' / '}
                        <span className="text-amber-300">{r.solo_v_a_d}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="text-white">{r.solo_vp_prom}</div>
                        <div className="text-[10px] text-slate-400">
                          {formatSigned(r.delta_solo_vp)}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="text-white">{r.mp_supervivencia_pct}%</div>
                        <div className={`text-[10px] ${deltaTone(r.delta_mp_sup_pp)}`}>
                          {formatSigned(r.delta_mp_sup_pp, ' pp')}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                        {r.mp_altruista_vp}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                        {r.mp_freerider_vp}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-white">{r.mp_brecha_vp_fr_alt}</div>
                        <div className={`text-[10px] ${deltaTone(r.delta_brecha_vp, true)}`}>
                          {formatSigned(r.delta_brecha_vp)}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap text-slate-200">
                        <span className="text-[#67C6E3]">{r.mp_altruista_1ro_pct}%</span>
                        {' / '}
                        <span>{r.mp_freerider_1ro_pct}%</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="text-white">{r.friccion_cognitiva_prom}</div>
                        <div className={`text-[10px] ${deltaTone(r.delta_friccion_pct, true)}`}>
                          {formatSigned(r.delta_friccion_pct, '%')}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="text-white">{r.tiempo_turno_est_seg}s</div>
                        <div className={`text-[10px] ${deltaTone(r.delta_tiempo_seg, true)}`}>
                          {formatSigned(r.delta_tiempo_seg, 's')}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-amber-300 whitespace-nowrap">
                        {r.h9_pct_total}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'verdicts' && (
            <div className="divide-y divide-slate-800/80">
              {filteredVerdicts.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  Sin veredictos que coincidan con el filtro actual.
                </div>
              ) : (
                filteredVerdicts.map((v) => (
                  <div key={v.brazo_referencia} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    <div className="lg:col-span-4 space-y-1">
                      <div className="flex items-center gap-2 text-[11px] font-mono">
                        <span className="text-[#67C6E3]">{v.brazo_referencia}</span>
                        <span className="text-slate-600">·</span>
                        <span className={`font-semibold ${impactTextColor(v.impacto)}`}>
                          Impacto {v.impacto}
                        </span>
                      </div>
                      <h2 className="text-sm font-bold text-white leading-snug">{v.hipotesis}</h2>
                      <div className="text-xs font-mono text-slate-300 tabular-nums pt-0.5">
                        {v.metrica_principal}
                      </div>
                    </div>
                    <div className="lg:col-span-4 text-xs text-slate-300 leading-relaxed">
                      <div className="text-[11px] font-semibold text-slate-400 mb-1">Hallazgo</div>
                      {v.conclusion}
                    </div>
                    <div className="lg:col-span-4 text-xs text-slate-200 leading-relaxed">
                      <div className="text-[11px] font-semibold text-[#67C6E3] mb-1">Recomendación</div>
                      {v.recomendacion}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'freerider' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#071420]/70 text-[11px] font-semibold text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Brazo</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Rol</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Asientos</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">1º en VP %</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">VP Prom.</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Aporte Def. %</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Brecha FR</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Bombas/part.</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Mitig./part.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredFreeRider.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400">
                      Sin registros para este filtro.
                    </td>
                  </tr>
                ) : (
                  filteredFreeRider.map((r) => (
                    <tr key={`${r.arm_id}-${r.persona_id}`} className="hover:bg-[#102438]/50">
                      <td className="py-2 px-4 font-medium text-slate-200 whitespace-nowrap">
                        {r.arm_nombre}
                      </td>
                      <td className="py-2 px-3 text-white whitespace-nowrap">{r.persona_nombre}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-300">
                        {r.asientos}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-[#67C6E3]">
                        {r.gano_vp_pct}%
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-white">
                        {r.vp_prom}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-200">
                        {r.aporte_publico_pct}%
                      </td>
                      <td
                        className={`py-2 px-3 text-right font-mono tabular-nums ${
                          r.brecha_fr_prom >= 10
                            ? 'text-amber-300'
                            : r.brecha_fr_prom <= -10
                              ? 'text-[#67C6E3]'
                              : 'text-slate-300'
                        }`}
                      >
                        {formatSigned(r.brecha_fr_prom)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-300">
                        {r.bombas_prom}
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-300">
                        {r.mitigaciones_prom}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'roles' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#071420]/70 text-[11px] font-semibold text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Brazo</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Rol</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sup. Sol. %</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">VP Sol.</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">VP 2–4J</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Fricción AP</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Δ Fricción vs B0</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Turno est.</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Err. Subópt.</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">H9 %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredRoles.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-10 text-center text-slate-400">
                      Sin registros para este filtro.
                    </td>
                  </tr>
                ) : (
                  filteredRoles.map((r) => (
                    <tr key={`${r.arm_id}-${r.persona_id}`} className="hover:bg-[#102438]/50">
                      <td className="py-2 px-4 font-medium text-slate-200 whitespace-nowrap">
                        {r.arm_nombre}
                      </td>
                      <td className="py-2 px-3 text-white whitespace-nowrap">{r.persona_nombre}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-white">
                        {r.solo_sup_pct}%
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-200">
                        {r.solo_vp_prom}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-200">
                        {r.mp_vp_prom}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-white">
                        {r.friccion_prom}
                      </td>
                      <td
                        className={`py-2 px-3 text-right font-mono tabular-nums ${deltaTone(
                          r.delta_friccion_vs_b0_pct,
                          true
                        )}`}
                      >
                        {formatSigned(r.delta_friccion_vs_b0_pct, '%')}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-300">
                        {r.tiempo_turno_est_seg}s
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-300">
                        {r.errores_subopt_prom}
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums text-amber-300">
                        {r.h9_pct}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'solo' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#071420]/70 text-[11px] font-semibold text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Brazo</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Partidas</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Vic / Der</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">VP Vic. Prom.</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Min–Max</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap" title="Banda histórica previa a v0.10.0 (actual: <65)">Dique (&lt;45*)</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap" title="Banda histórica previa a v0.10.0 (actual: 65–79)">Capataz (45–59*)</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap" title="Banda histórica previa a v0.10.0 (actual: 80–94)">Maestro (60–74*)</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap" title="Banda histórica previa a v0.10.0 (actual: 95+)">Leyenda (75+*)</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">% Ley. en Vic.</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">H9 %</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Ronda H6</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredSoloRanks.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="py-10 text-center text-slate-400">
                      Sin brazos que coincidan con el filtro actual.
                    </td>
                  </tr>
                ) : (
                  filteredSoloRanks.map((r) => (
                    <tr key={r.arm_id} className="hover:bg-[#102438]/50">
                      <td className="py-2.5 px-4 font-semibold text-white whitespace-nowrap">
                        {r.arm_nombre}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                        {r.partidas}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                        <span className="text-emerald-300">{r.victorias}</span>
                        {' / '}
                        <span className="text-red-300">{r.derrotas}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-white">
                        {r.vp_victoria_prom}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-400 whitespace-nowrap">
                        {r.vp_min}–{r.vp_max}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                        {r.dique_agrietado}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                        {r.capataz}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#67C6E3]">
                        {r.maestro}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-300">
                        {r.leyenda_75plus}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-300">
                        {r.pct_leyenda_en_victorias}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-white">
                        {r.h9_pct}%
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-300">
                        {r.ronda_h6_prom}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
