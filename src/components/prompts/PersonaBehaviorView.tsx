import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Loader2,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react';
import { GUILDS } from '../../data/willowmereBoardData';
import {
  PERSONA_PROFILES,
  PersonaStudyPayload,
  StudyModeFilter,
  runPersonaBehaviorStudy,
} from '../../data/willowmerePersonaSimEngine';
import {
  buildPersonasWorkbook,
  downloadCsvBrowser,
  downloadWorkbookBrowser,
  objectsToCsv,
} from '../../utils/playtestWorkbookExporter';

export interface PersonaBehaviorViewProps {
  onNotice: (msg: string) => void;
}

type PersonaTab = 'summary' | 'insights' | 'solo' | 'mp' | 'matrix' | 'params';

function severityColor(sev: string): string {
  if (sev === 'Crítico') return 'text-red-300';
  if (sev === 'Alto') return 'text-amber-300';
  if (sev === 'Medio') return 'text-[#67C6E3]';
  return 'text-emerald-300';
}

export const PersonaBehaviorView: React.FC<PersonaBehaviorViewProps> = ({ onNotice }) => {
  const [study, setStudy] = useState<PersonaStudyPayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadNotice, setLoadNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<PersonaTab>('insights');

  // Filters
  const [modeFilter, setModeFilter] = useState<StudyModeFilter>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [guildFilter, setGuildFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Re-simulation form
  const [showRunForm, setShowRunForm] = useState<boolean>(false);
  const [soloGamesPerRole, setSoloGamesPerRole] = useState<string>('30');
  const [tablesPerSize, setTablesPerSize] = useState<string>('40');
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true);
      setLoadNotice(null);
      try {
        const res = await fetch('/api/personas/study');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as PersonaStudyPayload;
        if (active) setStudy(data);
      } catch {
        if (active) {
          setStudy(
            runPersonaBehaviorStudy({ soloGamesPerRole: 30, tablesPerSize: 40, seed: 20261219 })
          );
          setLoadNotice('Mostrando simulación calculada localmente en navegador.');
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
      if (modeFilter !== 'all' && r.modo !== modeFilter) return false;
      if (roleFilter !== 'all' && r.persona_id !== roleFilter) return false;
      if (!q) return true;
      return (
        r.persona_nombre.toLowerCase().includes(q) ||
        r.arquetipo.toLowerCase().includes(q) ||
        r.causa_derrota_top.toLowerCase().includes(q)
      );
    });
  }, [study, modeFilter, roleFilter, q]);

  const filteredSolo = useMemo(() => {
    if (!study) return [];
    return study.soloRows.filter((r) => {
      if (roleFilter !== 'all' && r.persona_id !== roleFilter) return false;
      if (guildFilter !== 'all' && r.guild_id !== guildFilter) return false;
      if (!q) return true;
      return (
        r.persona_nombre.toLowerCase().includes(q) ||
        r.guild_name.toLowerCase().includes(q) ||
        r.causa_derrota.toLowerCase().includes(q) ||
        r.rango_solitario.toLowerCase().includes(q)
      );
    });
  }, [study, roleFilter, guildFilter, q]);

  const filteredMp = useMemo(() => {
    if (!study) return [];
    return study.multiplayerRows.filter((r) => {
      if (modeFilter === '2J' || modeFilter === '3J' || modeFilter === '4J') {
        if (r.modo !== modeFilter) return false;
      }
      if (roleFilter !== 'all' && r.persona_id !== roleFilter) return false;
      if (guildFilter !== 'all' && r.guild_id !== guildFilter) return false;
      if (!q) return true;
      return (
        r.persona_nombre.toLowerCase().includes(q) ||
        r.guild_name.toLowerCase().includes(q) ||
        r.mesa_id.toLowerCase().includes(q) ||
        r.causa_derrota.toLowerCase().includes(q)
      );
    });
  }, [study, modeFilter, roleFilter, guildFilter, q]);

  const filteredMatrix = useMemo(() => {
    if (!study) return [];
    return study.guildMatrixRows.filter((r) => {
      if (roleFilter !== 'all' && r.persona_id !== roleFilter) return false;
      if (guildFilter !== 'all' && r.guild_id !== guildFilter) return false;
      if (!q) return true;
      return (
        r.guild_name.toLowerCase().includes(q) ||
        r.persona_nombre.toLowerCase().includes(q)
      );
    });
  }, [study, roleFilter, guildFilter, q]);

  const kpis = useMemo(() => {
    if (!study) return null;
    const solo = study.summaryRows.filter((r) => r.modo === 'solitario2');
    const topSolo = [...solo].sort((a, b) => b.supervivencia_pct - a.supervivencia_pct)[0];
    const frMp = study.multiplayerRows.filter((r) => r.persona_id === 'freerider');
    const altMp = study.multiplayerRows.filter((r) => r.persona_id === 'altruista');
    const frVp = frMp.length ? frMp.reduce((s, x) => s + x.vp_final, 0) / frMp.length : 0;
    const altVp = altMp.length ? altMp.reduce((s, x) => s + x.vp_final, 0) / altMp.length : 0;
    const acap = study.summaryRows.filter((r) => r.persona_id === 'acaparador');
    const acapCap = acap.length
      ? acap.reduce((s, x) => s + x.desperdicio_tope_prom, 0) / acap.length
      : 0;
    const mpLosses4 = study.multiplayerRows.filter((r) => r.causa_derrota === '≥4 🌊 en 1 distrito').length;
    const mpLosses7 = study.multiplayerRows.filter((r) => r.causa_derrota === '≥7 🌊 totales (grupal)').length;
    return {
      topSolo,
      frGap: Number((frVp - altVp).toFixed(1)),
      frVp: Number(frVp.toFixed(1)),
      altVp: Number(altVp.toFixed(1)),
      acapCap: Number(acapCap.toFixed(2)),
      topMpLoss: mpLosses7 >= mpLosses4 ? `≥7 🌊 (${mpLosses7})` : `≥4 🌊 (${mpLosses4})`,
      altMpLoss: mpLosses7 >= mpLosses4 ? `≥4 🌊: ${mpLosses4}` : `≥7 🌊: ${mpLosses7}`,
    };
  }, [study]);

  const resetFilters = () => {
    setModeFilter('all');
    setRoleFilter('all');
    setGuildFilter('all');
    setSearchQuery('');
  };

  const handleDownloadXlsx = () => {
    if (!study) return;
    const wb = buildPersonasWorkbook(study);
    downloadWorkbookBrowser(wb, 'willowmere_perfiles_8_roles.xlsx');
    onNotice('Descargando willowmere_perfiles_8_roles.xlsx (6 hojas)');
  };

  const handleDownloadCsv = () => {
    if (!study) return;
    if (activeTab === 'summary') {
      downloadCsvBrowser(objectsToCsv(filteredSummary.map((r) => ({ ...r }))), 'resumen_perfiles.csv');
      onNotice('Descargando resumen_perfiles.csv');
    } else if (activeTab === 'insights') {
      downloadCsvBrowser(objectsToCsv(study.insights.map((r) => ({ ...r }))), 'ocho_puntos_clave.csv');
      onNotice('Descargando ocho_puntos_clave.csv');
    } else if (activeTab === 'solo') {
      downloadCsvBrowser(objectsToCsv(filteredSolo.map((r) => ({ ...r }))), 'solitario2_perfiles_detalle.csv');
      onNotice('Descargando solitario2_perfiles_detalle.csv');
    } else if (activeTab === 'mp') {
      downloadCsvBrowser(objectsToCsv(filteredMp.map((r) => ({ ...r }))), 'mesas_2a4j_jugadores.csv');
      onNotice('Descargando mesas_2a4j_jugadores.csv');
    } else if (activeTab === 'matrix') {
      downloadCsvBrowser(objectsToCsv(filteredMatrix.map((r) => ({ ...r }))), 'matriz_gremio_perfil.csv');
      onNotice('Descargando matriz_gremio_perfil.csv');
    } else {
      downloadCsvBrowser(objectsToCsv(study.profiles.map((r) => ({ ...r }))), 'parametros_roles.csv');
      onNotice('Descargando parametros_roles.csv');
    }
  };

  const handleRerunStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    const sCount = Math.max(10, Math.min(60, Math.round(Number(soloGamesPerRole) || 30)));
    const tCount = Math.max(10, Math.min(80, Math.round(Number(tablesPerSize) || 40)));
    setIsRunning(true);
    try {
      const res = await fetch('/api/personas/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soloGamesPerRole: sCount, tablesPerSize: tCount }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as PersonaStudyPayload;
      setStudy(data);
      setShowRunForm(false);
      onNotice('Estudio de 8 roles re-ejecutado y guardado en data/personas/');
    } catch {
      const local = runPersonaBehaviorStudy({
        soloGamesPerRole: sCount,
        tablesPerSize: tCount,
        seed: Math.floor(Date.now() % 100000000),
      });
      setStudy(local);
      setShowRunForm(false);
      onNotice('Estudio actualizado en navegador (descarga el .xlsx para conservarlo)');
    } finally {
      setIsRunning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-[1380px] mx-auto rounded-xl border border-slate-800 bg-[#0A1929] p-12 flex items-center justify-center gap-3 text-sm text-slate-300">
        <Loader2 className="w-4 h-4 animate-spin text-[#67C6E3]" />
        <span>Cargando simulación conductual de 8 roles...</span>
      </div>
    );
  }

  if (!study || !kpis) {
    return (
      <div className="max-w-[1380px] mx-auto rounded-xl border border-slate-800 bg-[#0A1929] p-10 text-center space-y-3">
        <p className="text-sm text-slate-200">No se encontró el estudio conductual de perfiles.</p>
        <button
          type="button"
          onClick={() =>
            setStudy(runPersonaBehaviorStudy({ soloGamesPerRole: 30, tablesPerSize: 40, seed: 20261219 }))
          }
          className="px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg cursor-pointer"
        >
          Ejecutar estudio base
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1380px] mx-auto space-y-6">
      {/* Header & Executive KPI Strip */}
      <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-800/80">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs text-[#67C6E3]">
              data/personas/ · {study.totals.rolesCount} roles · {study.totals.soloGames} partidas Solitario 2.0 · {study.totals.multiplayerTables} mesas 2–4J ({study.totals.multiplayerSeats} asientos)
            </div>
            <h1 className="text-xl font-bold font-display text-white text-balance">
              Simulación Conductual de 8 Perfiles y 8 Puntos Clave
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Evalúa cómo reaccionan distintos tipos de jugador ante el estado actual de Willowmere (Solitario 2.0 oficial con 5º trabajador Estándar + mesas semi-cooperativas 2J, 3J y 4J). Separado del log de playtests en CSV y Excel multi-hoja.
            </p>
            {loadNotice && <p className="text-[11px] text-amber-300">{loadNotice}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowRunForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Re-ejecutar estudio</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV de esta hoja</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadXlsx}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Excel 6 Hojas (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* 4-column unboxed KPI summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-5 border-b border-slate-800/80 text-xs tabular-nums">
          <div>
            <div className="text-[11px] text-slate-400">Mayor supervivencia (Solitario 2.0)</div>
            <div className="mt-0.5 font-mono text-base font-bold text-emerald-300">
              {kpis.topSolo.supervivencia_pct}%
            </div>
            <div className="text-[11px] text-slate-400">{kpis.topSolo.persona_nombre}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Brecha Free-Rider vs Altruista (2–4J)</div>
            <div className="mt-0.5 font-mono text-base font-bold text-white">
              {kpis.frGap >= 0 ? `+${kpis.frGap}` : kpis.frGap} VP
            </div>
            <div className="text-[11px] text-slate-400">
              {kpis.frVp} VP vs {kpis.altVp} VP
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Desperdicio tope 10 (Acaparador)</div>
            <div className="mt-0.5 font-mono text-base font-bold text-amber-300">
              {kpis.acapCap} / part.
            </div>
            <div className="text-[11px] text-slate-400">Recursos o calidez perdidos</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Causa principal derrota (2–4J)</div>
            <div className="mt-0.5 font-mono text-base font-bold text-[#67C6E3]">
              {kpis.topMpLoss}
            </div>
            <div className="text-[11px] text-slate-400">{kpis.altMpLoss} asientos</div>
          </div>
        </div>

        {/* Inline Re-run form */}
        {showRunForm && (
          <form
            onSubmit={handleRerunStudy}
            className="rounded-lg border border-slate-700 bg-[#071420] p-4 flex flex-wrap items-end gap-3 text-xs"
          >
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">Partidas Solitario / rol</label>
              <input
                type="number"
                min={10}
                max={60}
                value={soloGamesPerRole}
                onChange={(e) => setSoloGamesPerRole(e.target.value)}
                className="w-32 px-2.5 py-1.5 rounded bg-[#0A1929] border border-slate-700 text-slate-100 font-mono tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">Mesas por tamaño (2J/3J/4J)</label>
              <input
                type="number"
                min={10}
                max={80}
                value={tablesPerSize}
                onChange={(e) => setTablesPerSize(e.target.value)}
                className="w-36 px-2.5 py-1.5 rounded bg-[#0A1929] border border-slate-700 text-slate-100 font-mono tabular-nums"
              />
            </div>
            <button
              type="submit"
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              <span>Ejecutar</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRunForm(false)}
              className="px-3 py-1.5 text-slate-300 border border-slate-700 rounded-lg hover:text-white whitespace-nowrap cursor-pointer"
            >
              Cancelar
            </button>
          </form>
        )}

        {/* Sheet Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
            {(
              [
                { id: 'insights', label: '8 Puntos Clave' },
                { id: 'summary', label: 'Resumen 8 Roles' },
                { id: 'solo', label: 'Solitario 2.0' },
                { id: 'mp', label: 'Mesas 2–4J' },
                { id: 'matrix', label: 'Gremio × Rol' },
                { id: 'params', label: 'Parámetros' },
              ] as { id: PersonaTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === t.id ? 'bg-[#1D4E78] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {(activeTab === 'summary' || activeTab === 'solo' || activeTab === 'mp' || activeTab === 'matrix') && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar..."
                  className="pl-8 pr-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-slate-100 placeholder:text-slate-500 w-36"
                />
              </div>
              {(activeTab === 'summary' || activeTab === 'mp') && (
                <select
                  aria-label="Filtrar por modo"
                  value={modeFilter}
                  onChange={(e) => setModeFilter(e.target.value as StudyModeFilter)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-slate-100"
                >
                  <option value="all">Todos los modos</option>
                  {activeTab === 'summary' && <option value="solitario2">Solitario 2.0</option>}
                  <option value="2J">Mesa 2J</option>
                  <option value="3J">Mesa 3J</option>
                  <option value="4J">Mesa 4J</option>
                </select>
              )}
              <select
                aria-label="Filtrar por rol"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-slate-100"
              >
                <option value="all">Todos los roles</option>
                {PERSONA_PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
              {(activeTab === 'solo' || activeTab === 'mp' || activeTab === 'matrix') && (
                <select
                  aria-label="Filtrar por gremio"
                  value={guildFilter}
                  onChange={(e) => setGuildFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-slate-100"
                >
                  <option value="all">Todos los gremios</option>
                  {GUILDS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              )}
              {(modeFilter !== 'all' || roleFilter !== 'all' || guildFilter !== 'all' || q) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Limpiar</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Tab: 8 Key Insights */}
      {activeTab === 'insights' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 divide-y divide-slate-800/80">
          {study.insights.map((ins) => (
            <article key={ins.id} className="py-5 first:pt-0 last:pb-0 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="text-xs text-slate-400">
                    <span className="font-mono">{ins.id}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{ins.categoria}</span>
                    <span aria-hidden="true"> · </span>
                    <span className={`font-semibold ${severityColor(ins.severidad)}`}>
                      {ins.severidad}
                    </span>
                  </div>
                  <h2 className="text-base font-bold font-display text-white">
                    {String(ins.orden).padStart(2, '0')}. {ins.titulo}
                  </h2>
                </div>
                <div className="text-xs font-mono font-semibold text-[#67C6E3] tabular-nums">
                  {ins.metrica_clave}
                </div>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed max-w-[90ch]">{ins.hallazgo}</p>
              <div className="text-xs text-slate-400 leading-relaxed">
                <strong className="text-slate-200">Evidencia:</strong> {ins.evidencia}
              </div>
              <div className="text-xs text-slate-300 leading-relaxed">
                <strong className="text-emerald-300">Acción sugerida:</strong> {ins.accion_sugerida}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Tab: Summary 8 Roles × 4 Modes */}
      {activeTab === 'summary' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 overflow-x-auto">
          {filteredSummary.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">Sin filas para los filtros actuales.</p>
          ) : (
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Rol</th>
                  <th className="py-2 pr-3 font-semibold">Modo</th>
                  <th className="py-2 pr-2 font-semibold text-right">N</th>
                  <th className="py-2 pr-2 font-semibold text-right">Sup.%</th>
                  <th className="py-2 pr-2 font-semibold text-right">VP</th>
                  <th className="py-2 pr-2 font-semibold text-right">Def. Púb.</th>
                  <th className="py-2 pr-2 font-semibold text-right">Aporte%</th>
                  <th className="py-2 pr-2 font-semibold text-right">Brecha FR</th>
                  <th className="py-2 pr-2 font-semibold text-right">🏛️</th>
                  <th className="py-2 pr-2 font-semibold text-right">Tope 10</th>
                  <th className="py-2 pr-2 font-semibold text-right">2⭐ Om.</th>
                  <th className="py-2 pr-2 font-semibold text-right">Fricción</th>
                  <th className="py-2 font-semibold">Causa Top</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredSummary.map((r) => (
                  <tr key={`${r.persona_id}-${r.modo}`} className="hover:bg-[#0E2236]/50">
                    <td className="py-2.5 pr-3 text-white font-medium whitespace-nowrap">
                      {r.persona_nombre}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[#67C6E3] whitespace-nowrap">{r.modo}</td>
                    <td className="py-2.5 pr-2 text-right font-mono text-slate-300">{r.muestra}</td>
                    <td
                      className={`py-2.5 pr-2 text-right font-mono font-bold ${
                        r.supervivencia_pct >= 60
                          ? 'text-emerald-300'
                          : r.supervivencia_pct >= 40
                            ? 'text-amber-300'
                            : 'text-red-300'
                      }`}
                    >
                      {r.supervivencia_pct}%
                    </td>
                    <td className="py-2.5 pr-2 text-right font-mono text-white">{r.vp_prom}</td>
                    <td className="py-2.5 pr-2 text-right font-mono text-slate-300">{r.defensa_publica_prom}</td>
                    <td className="py-2.5 pr-2 text-right font-mono text-slate-300">{r.aporte_publico_pct}%</td>
                    <td
                      className={`py-2.5 pr-2 text-right font-mono ${
                        r.brecha_freerider_prom > 2
                          ? 'text-amber-300'
                          : r.brecha_freerider_prom < -2
                            ? 'text-red-300'
                            : 'text-slate-300'
                      }`}
                    >
                      {r.brecha_freerider_prom > 0 ? `+${r.brecha_freerider_prom}` : r.brecha_freerider_prom}
                    </td>
                    <td className="py-2.5 pr-2 text-right font-mono text-slate-300">{r.monumentos_prom}</td>
                    <td className="py-2.5 pr-2 text-right font-mono text-slate-300">{r.desperdicio_tope_prom}</td>
                    <td className="py-2.5 pr-2 text-right font-mono text-slate-300">{r.omitidas_2a1_prom}</td>
                    <td className="py-2.5 pr-2 text-right font-mono text-slate-300">{r.friccion_cognitiva_prom}</td>
                    <td className="py-2.5 text-slate-300 whitespace-nowrap">{r.causa_derrota_top}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {/* Tab: Solitario 2.0 Detail */}
      {activeTab === 'solo' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 overflow-x-auto max-h-[560px] overflow-y-auto">
          {filteredSolo.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">Sin partidas que coincidan con el filtro.</p>
          ) : (
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead className="sticky top-0 bg-[#0A1929]">
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-2 font-semibold">ID</th>
                  <th className="py-2 pr-3 font-semibold">Rol</th>
                  <th className="py-2 pr-3 font-semibold">Gremio</th>
                  <th className="py-2 pr-3 font-semibold">Resultado</th>
                  <th className="py-2 pr-3 font-semibold">Causa / Rango</th>
                  <th className="py-2 pr-2 font-semibold text-right">R</th>
                  <th className="py-2 pr-2 font-semibold text-right">🌊</th>
                  <th className="py-2 pr-2 font-semibold text-right">Def.</th>
                  <th className="py-2 pr-2 font-semibold text-right">Tope</th>
                  <th className="py-2 font-semibold text-right">VP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredSolo.slice(0, 160).map((r) => (
                  <tr key={r.game_id} className="hover:bg-[#0E2236]/50">
                    <td className="py-2 pr-2 font-mono text-slate-400 whitespace-nowrap">{r.game_id}</td>
                    <td className="py-2 pr-3 text-white whitespace-nowrap">{r.persona_nombre}</td>
                    <td className="py-2 pr-3 text-slate-300 whitespace-nowrap">{r.guild_name}</td>
                    <td className={`py-2 pr-3 font-semibold ${r.resultado === 'Victoria' ? 'text-emerald-300' : 'text-red-300'}`}>
                      {r.resultado}
                    </td>
                    <td className="py-2 pr-3 text-slate-300 whitespace-nowrap">
                      {r.resultado === 'Victoria' ? r.rango_solitario : r.causa_derrota}
                    </td>
                    <td className="py-2 pr-2 text-right font-mono text-slate-300">{r.ronda_final}</td>
                    <td className="py-2 pr-2 text-right font-mono text-slate-300">{r.inundaciones}</td>
                    <td className="py-2 pr-2 text-right font-mono text-slate-300">{r.acciones_defensa_publica}</td>
                    <td className="py-2 pr-2 text-right font-mono text-slate-300">
                      {r.desperdicio_tope_rec + r.desperdicio_tope_calidez}
                    </td>
                    <td className="py-2 text-right font-mono font-bold text-white">{r.vp_final}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {/* Tab: Multiplayer 2–4J Detail */}
      {activeTab === 'mp' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 overflow-x-auto max-h-[560px] overflow-y-auto">
          {filteredMp.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">Sin asientos que coincidan con el filtro.</p>
          ) : (
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead className="sticky top-0 bg-[#0A1929]">
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-2 font-semibold">Mesa</th>
                  <th className="py-2 pr-3 font-semibold">Rol</th>
                  <th className="py-2 pr-3 font-semibold">Gremio</th>
                  <th className="py-2 pr-2 font-semibold">Mesa</th>
                  <th className="py-2 pr-2 font-semibold text-right">VP</th>
                  <th className="py-2 pr-2 font-semibold text-right">Δ VP</th>
                  <th className="py-2 pr-2 font-semibold text-right">Aporte%</th>
                  <th className="py-2 pr-2 font-semibold text-right">Brecha FR</th>
                  <th className="py-2 pr-2 font-semibold text-right">Mit.</th>
                  <th className="py-2 font-semibold">Causa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredMp.slice(0, 180).map((r) => (
                  <tr key={`${r.mesa_id}-${r.asiento}`} className="hover:bg-[#0E2236]/50">
                    <td className="py-2 pr-2 font-mono text-[#67C6E3] whitespace-nowrap">{r.mesa_id}</td>
                    <td className="py-2 pr-3 text-white whitespace-nowrap">{r.persona_nombre}</td>
                    <td className="py-2 pr-3 text-slate-300 whitespace-nowrap">{r.guild_name}</td>
                    <td className={`py-2 pr-2 font-semibold ${r.resultado_mesa === 'Victoria' ? 'text-emerald-300' : 'text-red-300'}`}>
                      {r.resultado_mesa}{r.gano_mesa_vp === 'Sí' ? ' · 1º' : ''}
                    </td>
                    <td className="py-2 pr-2 text-right font-mono font-bold text-white">{r.vp_final}</td>
                    <td className="py-2 pr-2 text-right font-mono text-slate-300">
                      {r.delta_vp_vs_mesa > 0 ? `+${r.delta_vp_vs_mesa}` : r.delta_vp_vs_mesa}
                    </td>
                    <td className="py-2 pr-2 text-right font-mono text-slate-300">{r.aporte_publico_pct_mesa}%</td>
                    <td
                      className={`py-2 pr-2 text-right font-mono ${
                        r.brecha_freerider > 3 ? 'text-amber-300' : r.brecha_freerider < -3 ? 'text-red-300' : 'text-slate-300'
                      }`}
                    >
                      {r.brecha_freerider > 0 ? `+${r.brecha_freerider}` : r.brecha_freerider}
                    </td>
                    <td className="py-2 pr-2 text-right font-mono text-slate-300">{r.mitigaciones_evento_pagadas}</td>
                    <td className="py-2 text-slate-400 whitespace-nowrap">{r.causa_derrota}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {/* Tab: Guild × Persona Matrix */}
      {activeTab === 'matrix' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 overflow-x-auto max-h-[560px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead className="sticky top-0 bg-[#0A1929]">
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-3 font-semibold">Gremio</th>
                <th className="py-2 pr-3 font-semibold">Rol</th>
                <th className="py-2 pr-2 font-semibold text-right">Partidas</th>
                <th className="py-2 pr-2 font-semibold text-right">Sup.%</th>
                <th className="py-2 pr-2 font-semibold text-right">VP Prom.</th>
                <th className="py-2 pr-2 font-semibold text-right">🏛️ Prom.</th>
                <th className="py-2 font-semibold text-right">Def. Púb.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredMatrix.map((r) => (
                <tr key={`${r.guild_id}-${r.persona_id}`} className="hover:bg-[#0E2236]/50">
                  <td className="py-2 pr-3 text-white font-medium whitespace-nowrap">{r.guild_name}</td>
                  <td className="py-2 pr-3 text-slate-200 whitespace-nowrap">{r.persona_nombre}</td>
                  <td className="py-2 pr-2 text-right font-mono text-slate-300">{r.partidas_totales}</td>
                  <td className="py-2 pr-2 text-right font-mono text-slate-200">{r.supervivencia_pct}%</td>
                  <td className="py-2 pr-2 text-right font-mono font-bold text-[#67C6E3]">{r.vp_prom}</td>
                  <td className="py-2 pr-2 text-right font-mono text-slate-300">{r.monumentos_prom}</td>
                  <td className="py-2 text-right font-mono text-slate-300">{r.defensa_publica_prom}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Tab: Auditable Persona Heuristic Parameters */}
      {activeTab === 'params' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-3 font-semibold">Rol</th>
                <th className="py-2 pr-3 font-semibold">Objetivo / Riesgo</th>
                <th className="py-2 pr-2 font-semibold text-right">VP</th>
                <th className="py-2 pr-2 font-semibold text-right">Altruismo</th>
                <th className="py-2 pr-2 font-semibold text-right">Av. 🌊</th>
                <th className="py-2 pr-2 font-semibold text-right">🏛️</th>
                <th className="py-2 pr-2 font-semibold text-right">📐</th>
                <th className="py-2 pr-2 font-semibold text-right">Acopio</th>
                <th className="py-2 pr-2 font-semibold text-right">2⭐→1</th>
                <th className="py-2 font-semibold text-right">Mitig.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {study.profiles.map((p) => (
                <tr key={p.id} className="hover:bg-[#0E2236]/50">
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-white whitespace-nowrap">{p.nombre}</div>
                    <div className="text-[11px] text-slate-400 whitespace-nowrap">{p.arquetipo}</div>
                  </td>
                  <td className="py-3 pr-3 max-w-[300px]">
                    <div className="text-slate-200 leading-snug">{p.objetivo_conductual}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{p.riesgo_principal}</div>
                  </td>
                  <td className="py-3 pr-2 text-right font-mono text-slate-200">{p.peso_eficiencia_vp}</td>
                  <td className="py-3 pr-2 text-right font-mono text-slate-200">{p.peso_altruismo_publico}</td>
                  <td className="py-3 pr-2 text-right font-mono text-slate-200">{p.peso_aversion_inundacion}</td>
                  <td className="py-3 pr-2 text-right font-mono text-slate-200">{p.peso_afinidad_monumentos}</td>
                  <td className="py-3 pr-2 text-right font-mono text-slate-200">{p.peso_afinidad_planos}</td>
                  <td className="py-3 pr-2 text-right font-mono text-slate-200">{p.umbral_acopio_recursos}</td>
                  <td className="py-3 pr-2 text-right font-mono text-slate-200">{Math.round(p.prob_uso_calidez_2a1 * 100)}%</td>
                  <td className="py-3 text-right font-mono text-slate-200">{Math.round(p.prob_pagar_mitigacion_evento * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
};
