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
  FifthWorkerMode,
  PlaytestArchivePayload,
  PlaytestSessionBundle,
  SoloDifficulty,
  SoloMode,
  buildBaselineSolitarioArchive,
  buildMasterCatalogTables,
  simulateSoloSession,
} from '../../data/willowmereSoloPlaytestEngine';
import {
  buildCatalogWorkbook,
  buildPlaytestsWorkbook,
  downloadCsvBrowser,
  downloadWorkbookBrowser,
  objectsToCsv,
} from '../../utils/playtestWorkbookExporter';

export interface PlaytestDataArchiveViewProps {
  onNotice: (msg: string) => void;
}

type ActiveSheetTab = 'compare' | 'rounds' | 'catalog' | string; // session_id for session sheets
type CatalogDatasetKey =
  | 'distritos_resumen'
  | 'cartas_distrito'
  | 'monumentos'
  | 'eventos'
  | 'planos'
  | 'gremios'
  | 'nodos';

const CATALOG_DATASET_META: {
  key: CatalogDatasetKey;
  label: string;
  filename: string;
  description: string;
}[] = [
  {
    key: 'distritos_resumen',
    label: 'Resumen Distritos',
    filename: 'resumen_distritos.csv',
    description: 'Balance de costes (41🪵/40🪸/41⚙️) y techo defensivo por orilla.',
  },
  {
    key: 'cartas_distrito',
    label: 'Cartas Distrito (50)',
    filename: 'cartas_distrito.csv',
    description: 'Costes, Renombre, paridad 1:1, timing y defensa pasiva extra.',
  },
  {
    key: 'monumentos',
    label: 'Monumentos (12)',
    filename: 'monumentos_12.csv',
    description: 'Costes A/B (2+2), +3 Def., 2 🏆 (4 🏆 1J) y efectos.',
  },
  {
    key: 'eventos',
    label: 'Eventos & Marea (26)',
    filename: 'eventos_climaticos_y_marea.csv',
    description: 'Severidad, cambio de marea, mitigación y cláusulas 1J.',
  },
  {
    key: 'planos',
    label: 'Planos (26)',
    filename: 'planos_arquitectonicos.csv',
    description: 'Categorías, timing y condiciones de puntuación final.',
  },
  {
    key: 'gremios',
    label: 'Gremios e Hitos (5)',
    filename: 'gremios_habilidades_hitos.csv',
    description: 'Poder de Sede y progresión de hitos 3 / 6 / 9.',
  },
  {
    key: 'nodos',
    label: 'Nodos Tablero (30)',
    filename: 'nodos_tablero_1a5j.csv',
    description: 'Disponibilidad de casillas de acción de 1J a 5J.',
  },
];

export const PlaytestDataArchiveView: React.FC<PlaytestDataArchiveViewProps> = ({
  onNotice,
}) => {
  const [archive, setArchive] = useState<PlaytestArchivePayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeSheet, setActiveSheet] = useState<ActiveSheetTab>('compare');
  const [catalogKey, setCatalogKey] = useState<CatalogDatasetKey>('distritos_resumen');

  // Filters for session games & rounds tables
  const [guildFilter, setGuildFilter] = useState<string>('all');
  const [guildCohort, setGuildCohort] = useState<'all2' | 'w4' | 'w5'>('all2');
  const [outcomeFilter, setOutcomeFilter] = useState<'all' | 'Victoria' | 'Derrota'>('all');
  const [roundSessionFilter, setRoundSessionFilter] = useState<string>('S02');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // New playtest session form
  const [showNewSessionForm, setShowNewSessionForm] = useState<boolean>(false);
  const [formMode, setFormMode] = useState<SoloMode>('2.0');
  const [formDifficulty, setFormDifficulty] = useState<SoloDifficulty>('normal');
  const [formFifthWorker, setFormFifthWorker] = useState<FifthWorkerMode>('standard');
  const [formGames, setFormGames] = useState<string>('30');
  const [formLabel, setFormLabel] = useState<string>('');
  const [formHypothesis, setFormHypothesis] = useState<string>('');
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const catalogTables = useMemo(() => buildMasterCatalogTables(), []);

  useEffect(() => {
    let active = true;
    const fetchArchive = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const res = await fetch('/api/playtests/archive');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as PlaytestArchivePayload;
        if (active) setArchive(data);
      } catch {
        if (active) {
          setArchive(buildBaselineSolitarioArchive());
          setLoadError('Usando copia local generada en navegador (servidor sin archivo previo).');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    fetchArchive();
    return () => {
      active = false;
    };
  }, []);

  const activeSession: PlaytestSessionBundle | null = useMemo(() => {
    if (!archive) return null;
    if (activeSheet === 'compare' || activeSheet === 'rounds' || activeSheet === 'catalog') {
      return null;
    }
    return archive.sessions.find((s) => s.summary.session_id === activeSheet) ?? null;
  }, [archive, activeSheet]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredGames = useMemo(() => {
    if (!activeSession) return [];
    return activeSession.games.filter((g) => {
      if (guildFilter !== 'all' && g.guild_id !== guildFilter) return false;
      if (outcomeFilter !== 'all' && g.outcome !== outcomeFilter) return false;
      if (!normalizedQuery) return true;
      return (
        g.guild_name.toLowerCase().includes(normalizedQuery) ||
        g.defeat_reason.toLowerCase().includes(normalizedQuery) ||
        g.rank_title.toLowerCase().includes(normalizedQuery) ||
        String(g.game_num).includes(normalizedQuery)
      );
    });
  }, [activeSession, guildFilter, outcomeFilter, normalizedQuery]);

  const filteredRounds = useMemo(() => {
    if (!archive) return [];
    const targetSession =
      archive.sessions.find((s) => s.summary.session_id === roundSessionFilter) ??
      archive.sessions[0];
    if (!targetSession) return [];
    return targetSession.sampleRounds.filter((r) => {
      if (guildFilter !== 'all' && r.guild_id !== guildFilter) return false;
      if (!normalizedQuery) return true;
      return (
        r.event_name.toLowerCase().includes(normalizedQuery) ||
        r.d12_action.toLowerCase().includes(normalizedQuery) ||
        r.season.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [archive, roundSessionFilter, guildFilter, normalizedQuery]);

  const guildBreakdown = useMemo(() => {
    if (!archive) return [];
    const sol2Sessions = archive.sessions.filter((s) => {
      if (s.summary.modo !== '2.0') return false;
      const fw = s.summary.quinto_trabajador ?? 'none';
      if (guildCohort === 'w4') return fw === 'none';
      if (guildCohort === 'w5') return fw !== 'none';
      return true;
    });
    const allSol2Games = sol2Sessions.flatMap((s) => s.games);
    return GUILDS.map((g) => {
      const gGames = allSol2Games.filter((x) => x.guild_id === g.id);
      const wins = gGames.filter((x) => x.outcome === 'Victoria');
      const avgVp =
        gGames.length > 0
          ? Number((gGames.reduce((sum, x) => sum + x.final_vp, 0) / gGames.length).toFixed(1))
          : 0;
      const winRate =
        gGames.length > 0 ? Number(((wins.length / gGames.length) * 100).toFixed(1)) : 0;
      return {
        guildId: g.id,
        name: g.name,
        games: gGames.length,
        wins: wins.length,
        winRate,
        avgVp,
        avgCofund:
          gGames.length > 0
            ? Number(
                (
                  gGames.reduce((sum, x) => sum + x.monuments_cofunded_rival, 0) / gGames.length
                ).toFixed(2)
              )
            : 0,
      };
    });
  }, [archive, guildCohort]);

  const activeCatalogRows = useMemo((): Record<string, unknown>[] => {
    if (catalogKey === 'distritos_resumen') return catalogTables.distritoResumen;
    if (catalogKey === 'cartas_distrito') return catalogTables.distritoRows;
    if (catalogKey === 'monumentos') return catalogTables.monumentoRows;
    if (catalogKey === 'eventos') return catalogTables.eventoRows;
    if (catalogKey === 'planos') return catalogTables.planoRows;
    if (catalogKey === 'gremios') return catalogTables.gremioRows;
    return catalogTables.nodoRows;
  }, [catalogKey, catalogTables]);

  const resetFilters = () => {
    setGuildFilter('all');
    setOutcomeFilter('all');
    setSearchQuery('');
  };

  const handleDownloadPlaytestsXlsx = () => {
    if (!archive) return;
    const wb = buildPlaytestsWorkbook(archive);
    downloadWorkbookBrowser(wb, 'willowmere_playtests_historico.xlsx');
    onNotice('Descargando willowmere_playtests_historico.xlsx (multi-hoja)');
  };

  const handleDownloadCatalogXlsx = () => {
    const wb = buildCatalogWorkbook();
    downloadWorkbookBrowser(wb, 'willowmere_catalogo_maestro.xlsx');
    onNotice('Descargando willowmere_catalogo_maestro.xlsx');
  };

  const handleDownloadActiveCsv = () => {
    if (!archive) return;
    if (activeSheet === 'compare') {
      downloadCsvBrowser(
        objectsToCsv(archive.sessions.map((s) => ({ ...s.summary }))),
        'playtest_sesiones.csv'
      );
      onNotice('Descargando playtest_sesiones.csv');
    } else if (activeSession) {
      downloadCsvBrowser(
        objectsToCsv(activeSession.games.map((g) => ({ ...g }))),
        `${activeSession.summary.sheet_name.toLowerCase()}.csv`
      );
      onNotice(`Descargando ${activeSession.summary.sheet_name.toLowerCase()}.csv`);
    } else if (activeSheet === 'rounds') {
      downloadCsvBrowser(
        objectsToCsv(archive.sessions.flatMap((s) => s.sampleRounds.map((r) => ({ ...r })))),
        'playtest_rondas.csv'
      );
      onNotice('Descargando playtest_rondas.csv');
    } else {
      const meta = CATALOG_DATASET_META.find((m) => m.key === catalogKey)!;
      downloadCsvBrowser(objectsToCsv(activeCatalogRows), meta.filename);
      onNotice(`Descargando ${meta.filename}`);
    }
  };

  const handleRunNewSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!archive) return;
    const gamesCount = Math.max(5, Math.min(100, Math.round(Number(formGames) || 30)));
    setIsRunning(true);
    try {
      const res = await fetch('/api/playtests/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: formMode,
          difficulty: formMode === '1.0' ? 'base' : formDifficulty,
          fifthWorkerMode: formMode === '1.0' ? 'helper' : formFifthWorker,
          games: gamesCount,
          label: formLabel.trim() || undefined,
          hypothesis: formHypothesis.trim() || undefined,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        session: PlaytestSessionBundle;
        archive: PlaytestArchivePayload;
      };
      setArchive(data.archive);
      setActiveSheet(data.session.summary.session_id);
      setRoundSessionFilter(data.session.summary.session_id);
      setShowNewSessionForm(false);
      setFormLabel('');
      setFormHypothesis('');
      onNotice(
        `Sesión ${data.session.summary.session_id} guardada en repositorio y agregada al Excel multi-hoja`
      );
    } catch {
      // Fallback local execution if API isn't reachable
      const nextNum = archive.sessions.length + 1;
      const sessionId = `S${String(nextNum).padStart(2, '0')}`;
      const diff: SoloDifficulty = formMode === '1.0' ? 'base' : formDifficulty;
      const fw: FifthWorkerMode = formMode === '1.0' ? 'helper' : formFifthWorker;
      const shortDiff = diff.charAt(0).toUpperCase() + diff.slice(1);
      const fwTag = fw === 'helper' && formMode === '2.0' ? 'W5' : fw === 'standard' && formMode === '2.0' ? 'W5S' : '';
      const localSession = simulateSoloSession({
        sessionId,
        sheetName: `${sessionId}_Sol${formMode === '1.0' ? '1' : '2'}${fwTag}_${shortDiff}`,
        label:
          formLabel.trim() ||
          `Solitario ${formMode} · ${shortDiff}${fw === 'helper' && formMode === '2.0' ? ' + 5º Ayud.' : fw === 'standard' && formMode === '2.0' ? ' + 5º Est.' : ''}`,
        mode: formMode,
        difficulty: diff,
        fifthWorkerMode: fw,
        games: gamesCount,
        seed: Math.floor(Date.now() % 100000000),
        hypothesis: formHypothesis.trim() || `Sesión local de ${gamesCount} partidas.`,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setArchive({
        ...archive,
        updatedAt: new Date().toISOString(),
        sessions: [...archive.sessions, localSession],
      });
      setActiveSheet(sessionId);
      setShowNewSessionForm(false);
      onNotice(`Sesión ${sessionId} ejecutada en navegador (descarga el .xlsx para conservarla)`);
    } finally {
      setIsRunning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-[1380px] mx-auto rounded-xl border border-slate-800 bg-[#0A1929] p-12 flex items-center justify-center gap-3 text-sm text-slate-300">
        <Loader2 className="w-4 h-4 animate-spin text-[#67C6E3]" />
        <span>Cargando archivo histórico de playtests (CSV/XLSX)...</span>
      </div>
    );
  }

  if (!archive || archive.sessions.length === 0) {
    return (
      <div className="max-w-[1380px] mx-auto rounded-xl border border-slate-800 bg-[#0A1929] p-10 text-center space-y-3">
        <p className="text-sm text-slate-200">No se encontraron sesiones de playtest registradas.</p>
        <button
          type="button"
          onClick={() => setArchive(buildBaselineSolitarioArchive())}
          className="px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg cursor-pointer"
        >
          Generar sesiones base S01–S04
        </button>
      </div>
    );
  }

  const s01 = archive.sessions.find((s) => s.summary.session_id === 'S01')?.summary;
  const s02 = archive.sessions.find((s) => s.summary.session_id === 'S02')?.summary;
  const s05 = archive.sessions.find((s) => s.summary.session_id === 'S05')?.summary;
  const totalGamesAll = archive.sessions.reduce((sum, s) => sum + s.summary.partidas, 0);

  return (
    <div className="max-w-[1380px] mx-auto space-y-6">
      {/* Header & Exports */}
      <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-800/80">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-mono text-[#67C6E3]">
              Repositorio Persistente · data/playtests/ · data/catalog/
            </div>
            <h1 className="text-xl font-bold font-display text-white text-balance">
              Archivo de Playtests (Solitario 1.0 vs. 2.0 y +5º Trabajador) y Catálogos CSV/XLSX
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              {archive.sessions.length} sesiones registradas ({totalGamesAll} partidas) con una hoja dedicada por sesión en Excel multi-hoja (willowmere_playtests_historico.xlsx) más CSVs normalizados separados del catálogo maestro de cartas, eventos, gremios y nodos.
            </p>
            {loadError && (
              <p className="text-[11px] text-amber-300">{loadError}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowNewSessionForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Nueva Sesión</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCatalogXlsx}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-100 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Catálogo (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPlaytestsXlsx}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Playtests Multi-Hoja (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Unboxed 4-Column KPI Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-5 border-b border-slate-800/80 text-xs tabular-nums">
          <div>
            <div className="text-[11px] text-slate-400">
              {s05 ? 'Superv. 2.0 Normal (+5º vs 4 trab.)' : 'Supervivencia 2.0 Normal vs 1.0'}
            </div>
            <div className="mt-0.5 font-mono text-base font-bold text-white">
              {s05
                ? `${s05.supervivencia_pct}% vs ${s02 ? `${s02.supervivencia_pct}%` : '—'}`
                : `${s02 ? `${s02.supervivencia_pct}%` : '—'} vs ${s01 ? `${s01.supervivencia_pct}%` : '—'}`}
            </div>
            <div className="text-[11px] text-slate-400">
              {s05
                ? `${s05.victorias}/${s05.partidas} con 5º · ${s01 ? `${s01.supervivencia_pct}% base 1.0` : ''}`
                : `${s02 ? `${s02.victorias}/${s02.partidas} vic.` : ''} · ${s01 ? `${s01.victorias}/${s01.partidas} base` : ''}`}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">
              {s05 ? 'VP Victoria (2.0 +5º vs 4 trab.)' : 'VP Promedio en Victoria (2.0 Normal)'}
            </div>
            <div className="mt-0.5 font-mono text-base font-bold text-emerald-300">
              {s05 ? `${s05.vp_victoria_prom} 🏆` : s02 ? `${s02.vp_victoria_prom} 🏆` : '—'}
            </div>
            <div className="text-[11px] text-slate-400">
              {s05 && s02
                ? `4 trab.: ${s02.vp_victoria_prom} 🏆 · 1.0: ${s01 ? `${s01.vp_victoria_prom} 🏆` : '—'}`
                : `Base 1.0: ${s01 ? `${s01.vp_victoria_prom} 🏆` : '—'} (banda 45–74 óptima)`}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">
              {s05 ? 'Monumentos Co-Fin. (2.0 +5º vs 4)' : 'Monumentos Co-Financiados (2.0)'}
            </div>
            <div className="mt-0.5 font-mono text-base font-bold text-[#67C6E3]">
              {s05
                ? `${s05.monumentos_cofin_prom} / part.`
                : s02
                  ? `${s02.monumentos_cofin_prom} / partida`
                  : '—'}
            </div>
            <div className="text-[11px] text-slate-400">
              {s05 && s02
                ? `4 trab.: ${s02.monumentos_cofin_prom} · solo: ${s05.monumentos_solo_prom}`
                : `Base 1.0 solo: ${s01 ? `${s01.monumentos_solo_prom} / partida` : '—'}`}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">
              {s05 ? 'Derrotas ≥4 🌊 (+5º vs 4 trab.)' : 'Causa Principal Derrota (2.0)'}
            </div>
            <div className="mt-0.5 font-mono text-base font-bold text-amber-300">
              {s05 && s02
                ? `${s05.derrotas_4inund} vs ${s02.derrotas_4inund}`
                : s02
                  ? `≥4 🌊 (${s02.derrotas_4inund})`
                  : '—'}
            </div>
            <div className="text-[11px] text-slate-400">
              {s05
                ? `2 Col.: ${s05.derrotas_2colapsos} · Marea: ${s05.derrotas_marea}`
                : s02
                  ? `2 Colapsos: ${s02.derrotas_2colapsos} · Marea: ${s02.derrotas_marea}`
                  : ''}
            </div>
          </div>
        </div>

        {/* Inline New Session Form */}
        {showNewSessionForm && (
          <form
            onSubmit={handleRunNewSession}
            className="rounded-lg border border-slate-700 bg-[#071420] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs items-end"
          >
            <div className="md:col-span-2 space-y-1">
              <label className="block text-[11px] text-slate-400">Modo</label>
              <select
                value={formMode}
                onChange={(e) => {
                  const m = e.target.value as SoloMode;
                  setFormMode(m);
                  if (m === '1.0') setFormDifficulty('base');
                  else if (formDifficulty === 'base') setFormDifficulty('normal');
                }}
                className="w-full px-2.5 py-1.5 rounded bg-[#0A1929] border border-slate-700 text-slate-100"
              >
                <option value="2.0">Solitario 2.0 (D8+D12)</option>
                <option value="1.0">Solitario 1.0 (Base)</option>
              </select>
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="block text-[11px] text-slate-400">Dificultad</label>
              <select
                value={formMode === '1.0' ? 'base' : formDifficulty}
                disabled={formMode === '1.0'}
                onChange={(e) => setFormDifficulty(e.target.value as SoloDifficulty)}
                className="w-full px-2.5 py-1.5 rounded bg-[#0A1929] border border-slate-700 text-slate-100 disabled:opacity-50"
              >
                {formMode === '1.0' ? (
                  <option value="base">Base (1.0)</option>
                ) : (
                  <>
                    <option value="normal">Normal</option>
                    <option value="maestro">Maestro Hidráulico</option>
                    <option value="leyenda">Leyenda del Sauce</option>
                  </>
                )}
              </select>
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="block text-[11px] text-slate-400">5º trabajador</label>
              <select
                value={formMode === '1.0' ? 'helper' : formFifthWorker}
                disabled={formMode === '1.0'}
                onChange={(e) => setFormFifthWorker(e.target.value as FifthWorkerMode)}
                className="w-full px-2.5 py-1.5 rounded bg-[#0A1929] border border-slate-700 text-slate-100 disabled:opacity-50"
              >
                {formMode === '1.0' ? (
                  <option value="helper">Ayudante (-1 rec.)</option>
                ) : (
                  <>
                    <option value="standard">Estándar (oficial 2.0, sin desc.)</option>
                    <option value="helper">Ayudante (-1 rec.)</option>
                    <option value="none">No (4 peones, legado)</option>
                  </>
                )}
              </select>
            </div>
            <div className="md:col-span-1 space-y-1">
              <label className="block text-[11px] text-slate-400">Partidas</label>
              <input
                type="number"
                min={5}
                max={100}
                value={formGames}
                onChange={(e) => setFormGames(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-[#0A1929] border border-slate-700 text-slate-100 font-mono tabular-nums"
              />
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="block text-[11px] text-slate-400">Etiqueta de sesión</label>
              <input
                type="text"
                value={formLabel}
                onChange={(e) => setFormLabel(e.target.value)}
                placeholder="Ej. Prueba +5º trab."
                className="w-full px-2.5 py-1.5 rounded bg-[#0A1929] border border-slate-700 text-slate-100 placeholder:text-slate-500"
              />
            </div>
            <div className="md:col-span-1 space-y-1">
              <label className="block text-[11px] text-slate-400">Hipótesis</label>
              <input
                type="text"
                value={formHypothesis}
                onChange={(e) => setFormHypothesis(e.target.value)}
                placeholder="Nota..."
                className="w-full px-2.5 py-1.5 rounded bg-[#0A1929] border border-slate-700 text-slate-100 placeholder:text-slate-500"
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <button
                type="submit"
                disabled={isRunning}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg cursor-pointer disabled:opacity-50"
              >
                {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Ejecutar</span>
              </button>
              <button
                type="button"
                onClick={() => setShowNewSessionForm(false)}
                className="px-2.5 py-1.5 text-slate-300 border border-slate-700 rounded-lg hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </form>
        )}

        {/* Workbook Sheet Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveSheet('compare')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSheet === 'compare' ? 'bg-[#1D4E78] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Comparativa ({archive.sessions.length})
            </button>
            {archive.sessions.map((s) => (
              <button
                key={s.summary.session_id}
                type="button"
                onClick={() => {
                  setActiveSheet(s.summary.session_id);
                  setRoundSessionFilter(s.summary.session_id);
                }}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeSheet === s.summary.session_id
                    ? 'bg-[#1D4E78] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {s.summary.session_id} ·{' '}
                {s.summary.dificultad === 'base'
                  ? '1.0'
                  : `${s.summary.dificultad}${
                      s.summary.quinto_trabajador === 'helper'
                        ? ' +5ºA'
                        : s.summary.quinto_trabajador === 'standard'
                          ? ' +5ºE'
                          : ''
                    }`}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setActiveSheet('rounds')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSheet === 'rounds' ? 'bg-[#1D4E78] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Detalle Rondas
            </button>
            <button
              type="button"
              onClick={() => setActiveSheet('catalog')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSheet === 'catalog' ? 'bg-[#1D4E78] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Catálogo Separado
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadActiveCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#071420] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV de esta hoja</span>
          </button>
        </div>
      </section>

      {/* Sheet 1: Comparison Summary */}
      {activeSheet === 'compare' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-base font-bold font-display text-white">
                Comparativa entre Sesiones (Hoja: Comparativa_Sesiones)
              </h2>
              <span className="text-xs text-slate-400">
                Cada sesión vive también en su propia pestaña dentro del .xlsx
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-3 font-semibold">Sesión</th>
                    <th className="py-2.5 pr-3 font-semibold">Modo / Dificultad</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">Part.</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">Superv.</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">VP Prom.</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">VP Vic.</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">Marea Máx.</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">🌊 / Col.</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">🏛️ Solo/Co</th>
                    <th className="py-2.5 pr-3 font-semibold text-right">Rot. D12</th>
                    <th className="py-2.5 font-semibold text-right">Derrotas (M/2C/4F)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {archive.sessions.map((s) => {
                    const m = s.summary;
                    return (
                      <tr
                        key={m.session_id}
                        onClick={() => setActiveSheet(m.session_id)}
                        className="hover:bg-[#0E2236]/60 transition-colors cursor-pointer"
                      >
                        <td className="py-3 pr-3 font-mono font-semibold text-[#67C6E3] whitespace-nowrap">
                          {m.session_id}
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-white">{m.etiqueta}</div>
                          <div className="text-[11px] text-slate-400 max-w-[260px] truncate">
                            {m.hipotesis}
                          </div>
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-300">{m.partidas}</td>
                        <td
                          className={`py-3 pr-3 text-right font-mono font-bold ${
                            m.supervivencia_pct >= 55
                              ? 'text-emerald-300'
                              : m.supervivencia_pct >= 30
                                ? 'text-amber-300'
                                : 'text-red-300'
                          }`}
                        >
                          {m.supervivencia_pct}%
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-200">{m.vp_prom}</td>
                        <td className="py-3 pr-3 text-right font-mono text-emerald-300">{m.vp_victoria_prom}</td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-200">{m.marea_max_prom}</td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-300">
                          {m.inundaciones_prom} / {m.colapsos_prom}
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-[#67C6E3]">
                          {m.monumentos_solo_prom} / {m.monumentos_cofin_prom}
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-300">
                          {m.rotaciones_d12_prom}
                        </td>
                        <td className="py-3 text-right font-mono text-slate-300 whitespace-nowrap">
                          {m.derrotas_marea} / {m.derrotas_2colapsos} / {m.derrotas_4inund}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Guild Performance + Architecture Guide */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold font-display text-white">
                  Rendimiento por Gremio en Solitario 2.0
                </h2>
                <div className="flex items-center gap-1 p-0.5 rounded-md bg-[#071420] border border-slate-800 text-[11px]">
                  {(
                    [
                      { id: 'all2', label: 'Todas' },
                      { id: 'w4', label: '4 trab.' },
                      { id: 'w5', label: '+5º trab.' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGuildCohort(opt.id)}
                      className={`px-2 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${
                        guildCohort === opt.id ? 'bg-[#1D4E78] text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-3 font-semibold">Gremio</th>
                      <th className="py-2 pr-3 font-semibold text-right">Partidas</th>
                      <th className="py-2 pr-3 font-semibold text-right">Superv.</th>
                      <th className="py-2 pr-3 font-semibold text-right">VP Prom.</th>
                      <th className="py-2 font-semibold text-right">🏛️ Co-fin/part.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {guildBreakdown.map((g) => (
                      <tr key={g.guildId}>
                        <td className="py-2.5 pr-3 font-semibold text-white">{g.name}</td>
                        <td className="py-2.5 pr-3 text-right font-mono text-slate-300">{g.games}</td>
                        <td className="py-2.5 pr-3 text-right font-mono text-slate-200">{g.winRate}%</td>
                        <td className="py-2.5 pr-3 text-right font-mono text-slate-200">{g.avgVp}</td>
                        <td className="py-2.5 text-right font-mono text-[#67C6E3]">{g.avgCofund}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-3 text-xs leading-relaxed">
              <h2 className="text-base font-bold font-display text-white">
                Arquitectura Óptima de Datos Fuera del Chat
              </h2>
              <p className="text-slate-300">
                <strong className="text-white">¿Es óptimo usar solo CSV?</strong> No si necesitas pestañas: el formato CSV admite una única tabla plana. La práctica profesional consiste en combinar <strong className="text-[#67C6E3]">CSVs normalizados con session_id</strong> (versionables en Git y aptos para Python/Excel) con un <strong className="text-[#67C6E3]">libro Excel (.xlsx) multi-hoja</strong> que crea una pestaña por sesión y una hoja comparativa automática.
              </p>
              <p className="text-slate-300">
                <strong className="text-white">Alternativas según escala:</strong> archivos JSON/CSV + XLSX en el repositorio (activo aquí), <em>Google Sheets</em> para playtesters externos concurrentes, o SQLite/Firestore cuando superes miles de registros.
              </p>
              <p className="text-slate-300">
                <strong className="text-white">Datos separados recomendados:</strong> catálogo de cartas y paridad 1:1, eventos climáticos y curva de marea, gremios e hitos, nodos del tablero 1–5J, y a futuro logs de dudas de reglas (<em>Blind Playtest</em>) y cambios de balance.
              </p>
            </section>
          </div>
        </div>
      )}

      {/* Session Sheet View */}
      {activeSession && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div>
              <div className="text-xs font-mono text-[#67C6E3]">
                Hoja Excel: {activeSession.summary.sheet_name} · Seed {activeSession.summary.seed} · {activeSession.summary.fecha}
              </div>
              <h2 className="text-base font-bold font-display text-white mt-0.5">
                {activeSession.summary.etiqueta} ({activeSession.summary.partidas} partidas)
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">{activeSession.summary.hipotesis}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar gremio o causa..."
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-slate-100 placeholder:text-slate-500 w-44"
                />
              </div>
              <select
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
              <select
                value={outcomeFilter}
                onChange={(e) => setOutcomeFilter(e.target.value as 'all' | 'Victoria' | 'Derrota')}
                className="px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-slate-100"
              >
                <option value="all">Todos los resultados</option>
                <option value="Victoria">Solo Victorias</option>
                <option value="Derrota">Solo Derrotas</option>
              </select>
              {(guildFilter !== 'all' || outcomeFilter !== 'all' || normalizedQuery) && (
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
          </div>

          {filteredGames.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No hay partidas que coincidan con los filtros actuales.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead className="sticky top-0 bg-[#0A1929]">
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-2 font-semibold">#</th>
                    <th className="py-2 pr-3 font-semibold">Gremio</th>
                    <th className="py-2 pr-3 font-semibold">Resultado</th>
                    <th className="py-2 pr-3 font-semibold">Causa / Rango</th>
                    <th className="py-2 pr-2 font-semibold text-right">R</th>
                    <th className="py-2 pr-2 font-semibold text-right">Marea</th>
                    <th className="py-2 pr-2 font-semibold text-right">🌊</th>
                    <th className="py-2 pr-2 font-semibold text-right">Col.</th>
                    <th className="py-2 pr-2 font-semibold text-right">🧩</th>
                    <th className="py-2 pr-2 font-semibold text-right">🏛️ S/C</th>
                    <th className="py-2 pr-2 font-semibold text-right">D12 Rot</th>
                    <th className="py-2 pr-2 font-semibold text-right">Rep</th>
                    <th className="py-2 font-semibold text-right">VP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredGames.map((g) => (
                    <tr key={g.game_num} className="hover:bg-[#0E2236]/50">
                      <td className="py-2 pr-2 font-mono text-slate-400">{g.game_num}</td>
                      <td className="py-2 pr-3 text-white font-medium whitespace-nowrap">{g.guild_name}</td>
                      <td
                        className={`py-2 pr-3 font-semibold whitespace-nowrap ${
                          g.outcome === 'Victoria' ? 'text-emerald-300' : 'text-red-300'
                        }`}
                      >
                        {g.outcome}
                      </td>
                      <td className="py-2 pr-3 text-slate-300 whitespace-nowrap">
                        {g.outcome === 'Victoria' ? g.rank_title : g.defeat_reason}
                      </td>
                      <td className="py-2 pr-2 text-right font-mono text-slate-300">{g.rounds_played}</td>
                      <td className="py-2 pr-2 text-right font-mono text-slate-300">
                        {g.final_tide}/{g.max_tide}
                      </td>
                      <td className="py-2 pr-2 text-right font-mono text-slate-300">{g.total_floods}</td>
                      <td className="py-2 pr-2 text-right font-mono text-slate-300">{g.collapses}</td>
                      <td className="py-2 pr-2 text-right font-mono text-slate-300">{g.districts_built}</td>
                      <td className="py-2 pr-2 text-right font-mono text-[#67C6E3]">
                        {g.monuments_solo}/{g.monuments_cofunded_rival}
                      </td>
                      <td className="py-2 pr-2 text-right font-mono text-slate-300">{g.rival_market_rotations}</td>
                      <td className="py-2 pr-2 text-right font-mono text-slate-300">{g.reputation}</td>
                      <td className="py-2 text-right font-mono font-bold text-white">{g.final_vp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Round-by-Round Sample Inspector */}
      {activeSheet === 'rounds' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
            <div>
              <h2 className="text-base font-bold font-display text-white">
                Telemetría Ronda a Ronda (Muestra: 5 partidas / 1 por gremio por sesión)
              </h2>
              <p className="text-xs text-slate-400">
                Registra evento climático, D8 Tormenta, D8 Rival, tirada D12 y evolución de la Marea.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <select
                value={roundSessionFilter}
                onChange={(e) => setRoundSessionFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-slate-100"
              >
                {archive.sessions.map((s) => (
                  <option key={s.summary.session_id} value={s.summary.session_id}>
                    {s.summary.session_id} · {s.summary.etiqueta}
                  </option>
                ))}
              </select>
              <select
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
            </div>
          </div>

          <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead className="sticky top-0 bg-[#0A1929]">
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-2 font-semibold">P#</th>
                  <th className="py-2 pr-2 font-semibold">R</th>
                  <th className="py-2 pr-3 font-semibold">Estación</th>
                  <th className="py-2 pr-3 font-semibold">Evento</th>
                  <th className="py-2 pr-2 font-semibold text-right">Marea</th>
                  <th className="py-2 pr-2 font-semibold text-right">D8 T.</th>
                  <th className="py-2 pr-2 font-semibold text-right">D8 R.</th>
                  <th className="py-2 pr-2 font-semibold text-right">D12</th>
                  <th className="py-2 pr-3 font-semibold">Acción D12</th>
                  <th className="py-2 pr-2 font-semibold text-right">+🌊</th>
                  <th className="py-2 font-semibold text-right">Tot 🌊</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredRounds.map((r, i) => (
                  <tr key={`${r.game_num}-${r.round}-${i}`} className="hover:bg-[#0E2236]/50">
                    <td className="py-2 pr-2 font-mono text-slate-400">{r.game_num}</td>
                    <td className="py-2 pr-2 font-mono text-white">{r.round}</td>
                    <td className="py-2 pr-3 text-slate-300">{r.season}</td>
                    <td className="py-2 pr-3 text-slate-200 max-w-[180px] truncate">{r.event_name}</td>
                    <td className="py-2 pr-2 text-right font-mono text-slate-200">
                      {r.tide_start}→{r.tide_end}
                    </td>
                    <td className="py-2 pr-2 text-right font-mono text-amber-300">{r.d8_storm}</td>
                    <td className="py-2 pr-2 text-right font-mono text-[#67C6E3]">
                      {r.d8_rival ?? '—'}
                      {r.d8_rival_rerouted ? '*' : ''}
                    </td>
                    <td className="py-2 pr-2 text-right font-mono text-slate-200">{r.d12_roll ?? '—'}</td>
                    <td className="py-2 pr-3 text-slate-300 max-w-[200px] truncate">{r.d12_action}</td>
                    <td className={`py-2 pr-2 text-right font-mono ${r.floods_added > 0 ? 'text-red-300 font-bold' : 'text-slate-400'}`}>
                      {r.floods_added}
                    </td>
                    <td className="py-2 text-right font-mono text-slate-200">{r.total_floods}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Separate Master Catalog Datasets */}
      {activeSheet === 'catalog' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
            <div>
              <h2 className="text-base font-bold font-display text-white">
                Catálogos Maestros Separados (data/catalog/)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Tablas estáticas de diseño independientes de los logs de playtest para cruzar balance y economía.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadCatalogXlsx}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Descargar Catálogo Completo (.xlsx)</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATALOG_DATASET_META.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setCatalogKey(item.key)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  catalogKey === item.key
                    ? 'bg-[#102E47] border-[#67C6E3] text-white'
                    : 'bg-[#071420] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-300">
            {CATALOG_DATASET_META.find((m) => m.key === catalogKey)?.description} ·{' '}
            <span className="font-mono text-[#67C6E3]">
              {CATALOG_DATASET_META.find((m) => m.key === catalogKey)?.filename}
            </span>
          </div>

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead className="sticky top-0 bg-[#0A1929]">
                <tr className="border-b border-slate-800 text-slate-400">
                  {Object.keys(activeCatalogRows[0] ?? {}).slice(0, 10).map((col) => (
                    <th key={col} className="py-2 pr-3 font-semibold whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {activeCatalogRows.slice(0, 60).map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#0E2236]/50">
                    {Object.keys(activeCatalogRows[0] ?? {}).slice(0, 10).map((col) => (
                      <td
                        key={col}
                        className="py-2 pr-3 text-slate-200 max-w-[220px] truncate align-top"
                      >
                        {String(row[col] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
