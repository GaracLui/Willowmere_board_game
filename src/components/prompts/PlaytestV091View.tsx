import React, { useEffect, useState } from 'react';
import {
  Activity,
  Download,
  FileSpreadsheet,
  Loader2,
  Play,
  Shield,
  Users,
} from 'lucide-react';
import {
  PlaytestV091Payload,
  runPlaytestV091Study,
} from '../../data/willowmerePlaytestV091Engine';
import {
  downloadCsvBrowser,
  objectsToCsv,
} from '../../utils/playtestWorkbookExporter';

export interface PlaytestV091ViewProps {
  onNotice: (msg: string) => void;
}

type V091SubView = 'tables' | 'solo' | 'guilds' | 'personas';

function formatDelta(val: number | null, suffix = '', invertGood = false): { text: string; cls: string } {
  if (val === null) return { text: 'Base nueva', cls: 'text-[#67C6E3]' };
  if (val === 0) return { text: `0${suffix}`, cls: 'text-slate-400' };
  const sign = val > 0 ? '+' : '';
  const isGood = invertGood ? val < 0 : val > 0;
  return {
    text: `${sign}${val}${suffix}`,
    cls: isGood ? 'text-[#5DC2A2]' : 'text-[#E5A93C]',
  };
}

export const PlaytestV091View: React.FC<PlaytestV091ViewProps> = ({ onNotice }) => {
  const [study, setStudy] = useState<PlaytestV091Payload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<V091SubView>('tables');
  const [showRunForm, setShowRunForm] = useState(false);
  const [gamesPerSize, setGamesPerSize] = useState('100');
  const [seedInput, setSeedInput] = useState('20261222');
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/playtest-v091/study');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as PlaytestV091Payload;
        if (active) setStudy(data);
      } catch {
        if (active) {
          setStudy(runPlaytestV091Study({ gamesPerSize: 100, seed: 20261222 }));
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

  const handleRerun = async (e: React.FormEvent) => {
    e.preventDefault();
    const count = Math.max(20, Math.min(300, Math.round(Number(gamesPerSize) || 100)));
    const seed = Math.max(1, Math.round(Number(seedInput) || 20261222));
    setIsRunning(true);
    try {
      const res = await fetch('/api/playtest-v091/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gamesPerSize: count, seed }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as PlaytestV091Payload;
      setStudy(data);
      setShowRunForm(false);
      onNotice(`Playtest 1J–5J v0.10.0 ejecutado (${data.totals.totalGames} partidas · semilla ${seed})`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al ejecutar playtest 1J–5J.';
      onNotice(msg);
    } finally {
      setIsRunning(false);
    }
  };

  const handleDownloadXlsx = () => {
    window.location.href = '/api/playtest-v091/download/willowmere_playtest_1a5j_v091.xlsx';
    onNotice('Descargando willowmere_playtest_1a5j_v091.xlsx (6 hojas)');
  };

  const handleDownloadCsv = () => {
    if (!study) return;
    if (activeTab === 'tables') {
      downloadCsvBrowser(objectsToCsv(study.tableSummary.map((r) => ({ ...r }))), 'v091_resumen_mesas_1a5j.csv');
      onNotice('Descargando v091_resumen_mesas_1a5j.csv');
    } else if (activeTab === 'solo') {
      downloadCsvBrowser(objectsToCsv(study.soloCohorts.map((r) => ({ ...r }))), 'v091_solitario_10_vs_20.csv');
      onNotice('Descargando v091_solitario_10_vs_20.csv');
    } else if (activeTab === 'guilds') {
      downloadCsvBrowser(objectsToCsv(study.guildBalance.map((r) => ({ ...r }))), 'v091_gremios_balance.csv');
      onNotice('Descargando v091_gremios_balance.csv');
    } else {
      downloadCsvBrowser(objectsToCsv(study.personaSummary.map((r) => ({ ...r }))), 'v091_perfiles_2a5j.csv');
      onNotice('Descargando v091_perfiles_2a5j.csv');
    }
  };

  if (isLoading || !study) {
    return (
      <div className="max-w-[1380px] mx-auto py-16 flex items-center justify-center gap-3 text-slate-300 text-sm">
        <Loader2 className="w-4 h-4 animate-spin text-[#67C6E3]" />
        <span>Cargando playtest oficial 1J–5J v0.10.0...</span>
      </div>
    );
  }

  return (
    <div className="max-w-[1380px] mx-auto space-y-6">
      {/* Header */}
      <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-5 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <div className="text-xs font-mono text-[#67C6E3] tabular-nums">
            Playtest Oficial {study.rulesVersion} · Semilla {study.config.seed} · {study.totals.totalGames} partidas · {study.totals.totalParticipations} asientos/intentos
          </div>
          <h1 className="text-xl font-bold font-display text-white">
            Evaluación de Mesas 1J, 2J, 3J, 4J y 5J con Comparativa Δ vs Historial Previo
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Simulación bajo reglas vigentes <span className="font-mono text-slate-100">v0.10.0</span>: capacidades exactas{' '}
            <span className="font-mono text-[#67C6E3]">13 / 15 / 22 / 26 / 30</span>, escalado estacional +1 en 4–5J, mitigación 1–2J / 3–4J / 5J,{' '}
            <span className="text-[#E5A93C]">Fundidores</span> rebalanceado, tope 10 y Solitario 1.0 vs 2.0 (con rangos Propuesta C).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRunForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-700 bg-[#071420] text-slate-200 hover:bg-[#102E47] cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 text-[#67C6E3]" />
            <span>Re-ejecutar</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-700 bg-[#071420] text-slate-200 hover:bg-[#102E47] cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#5DC2A2]" />
            <span>CSV activo</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadXlsx}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#67C6E3] hover:bg-[#8BD7EE] text-[#071420] cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel (.xlsx)</span>
          </button>
        </div>
      </section>

      {/* Optional Re-run Form */}
      {showRunForm && (
        <form
          onSubmit={handleRerun}
          className="rounded-xl border border-[#67C6E3]/40 bg-[#0A1929] p-4 flex flex-wrap items-end gap-3"
        >
          <div className="space-y-1">
            <label className="block text-[11px] text-slate-400">Partidas por mesa (20–300)</label>
            <input
              type="number"
              min={20}
              max={300}
              value={gamesPerSize}
              onChange={(e) => setGamesPerSize(e.target.value)}
              className="w-32 px-2.5 py-1.5 text-xs font-mono bg-[#071420] border border-slate-700 rounded-lg text-slate-100"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] text-slate-400">Semilla RNG</label>
            <input
              type="number"
              min={1}
              value={seedInput}
              onChange={(e) => setSeedInput(e.target.value)}
              className="w-40 px-2.5 py-1.5 text-xs font-mono bg-[#071420] border border-slate-700 rounded-lg text-slate-100"
            />
          </div>
          <button
            type="submit"
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#67C6E3] text-[#071420] hover:bg-[#8BD7EE] cursor-pointer disabled:opacity-50"
          >
            {isRunning && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Ejecutar y guardar</span>
          </button>
        </form>
      )}

      {/* Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {study.highlights.map((h) => (
          <div
            key={h.label}
            className="rounded-xl border border-slate-800 bg-[#0A1929]/90 p-4 space-y-1"
          >
            <div
              className={`text-xs font-mono font-semibold ${
                h.tone === 'emerald'
                  ? 'text-[#5DC2A2]'
                  : h.tone === 'amber'
                    ? 'text-[#E5A93C]'
                    : 'text-[#67C6E3]'
              }`}
            >
              {h.label}
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{h.detail}</p>
          </div>
        ))}
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#0A1929] border border-slate-800 w-fit">
        {(
          [
            { id: 'tables', label: 'Resumen 1J–5J (Δ)', icon: Activity },
            { id: 'solo', label: 'Solitario 1.0 vs 2.0', icon: Shield },
            { id: 'guilds', label: 'Gremios (2J–5J)', icon: Shield },
            { id: 'personas', label: 'Perfiles (8 Roles)', icon: Users },
          ] as { id: V091SubView; label: string; icon: React.ComponentType<{ className?: string }> }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                active ? 'bg-[#1D4E78] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TABLES 1J-5J */}
      {activeTab === 'tables' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#071420] text-slate-400 font-mono border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Mesa</th>
                <th className="py-2.5 px-3 text-right">Nodos</th>
                <th className="py-2.5 px-3 text-right">Part.</th>
                <th className="py-2.5 px-3 text-right">Superv. %</th>
                <th className="py-2.5 px-3 text-right">Δ Superv.</th>
                <th className="py-2.5 px-3 text-right">VP Prom.</th>
                <th className="py-2.5 px-3 text-right">Δ VP</th>
                <th className="py-2.5 px-3 text-right">Marea máx.</th>
                <th className="py-2.5 px-3 text-right">🌊 Prom.</th>
                <th className="py-2.5 px-3 text-right">Colapsos</th>
                <th className="py-2.5 px-3 text-right">T. muertos</th>
                <th className="py-2.5 px-3 text-right">Tope 10</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
              {study.tableSummary.map((row) => {
                const dS = formatDelta(row.delta_supervivencia_pp, ' pp');
                const dV = formatDelta(row.delta_vp);
                return (
                  <tr key={row.mesa} className="hover:bg-[#102E47]/35">
                    <td className="py-2.5 px-3 font-semibold text-white">{row.mesa}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{row.nodos_tablero}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{row.partidas}</td>
                    <td className="py-2.5 px-3 text-right text-slate-100">{row.supervivencia_pct}%</td>
                    <td className={`py-2.5 px-3 text-right ${dS.cls}`}>{dS.text}</td>
                    <td className="py-2.5 px-3 text-right text-slate-100">{row.vp_prom}</td>
                    <td className={`py-2.5 px-3 text-right ${dV.cls}`}>{dV.text}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{row.marea_max_prom}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{row.inundaciones_prom}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{row.colapsos_prom}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{row.turnos_muertos_prom}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{row.desperdicio_tope10_prom}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="px-3 py-2 text-[11px] text-slate-400 border-t border-slate-800/80">
            Nota: Las comparativas Δ de 1J usan S01–S04 previos (n=120) y las de 2J–4J usan Perfiles previos (n=120 mesas). 5J establece la primera línea base oficial (30 nodos).
          </div>
        </section>
      )}

      {/* SOLO 1.0 vs 2.0 */}
      {activeTab === 'solo' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#071420] text-slate-400 font-mono border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Cohorte</th>
                <th className="py-2.5 px-3 text-right">Part.</th>
                <th className="py-2.5 px-3 text-right">Superv. %</th>
                <th className="py-2.5 px-3 text-right">Δ Superv.</th>
                <th className="py-2.5 px-3 text-right">VP Prom.</th>
                <th className="py-2.5 px-3 text-right">Δ VP</th>
                <th className="py-2.5 px-3 text-right">Marea máx.</th>
                <th className="py-2.5 px-3 text-right">🌊 Prom.</th>
                <th className="py-2.5 px-3 text-right">Rangos D/C/M/L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
              {study.soloCohorts.map((s) => {
                const dS = formatDelta(s.delta_supervivencia_pp, ' pp');
                const dV = formatDelta(s.delta_vp);
                return (
                  <tr key={s.session_id} className="hover:bg-[#102E47]/35">
                    <td className="py-2.5 px-3 text-white font-sans font-medium">
                      <span className="font-mono text-[#67C6E3] mr-2">{s.session_id}</span>
                      {s.etiqueta}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{s.partidas}</td>
                    <td className="py-2.5 px-3 text-right text-slate-100">{s.supervivencia_pct}%</td>
                    <td className={`py-2.5 px-3 text-right ${dS.cls}`}>{dS.text}</td>
                    <td className="py-2.5 px-3 text-right text-slate-100">{s.vp_prom}</td>
                    <td className={`py-2.5 px-3 text-right ${dV.cls}`}>{dV.text}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{s.marea_max_prom}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{s.inundaciones_prom}</td>
                    <td className="py-2.5 px-3 text-right text-slate-200">
                      {s.rango_dique} / {s.rango_capataz} / {s.rango_maestro} / {s.rango_leyenda}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="px-3 py-2 text-[11px] text-slate-400 border-t border-slate-800/80">
            Rangos Propuesta C: Dique (&lt;65) · Capataz (65–79) · Maestro (80–94) · Leyenda (95+).
          </div>
        </section>
      )}

      {/* GUILDS */}
      {activeTab === 'guilds' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#071420] text-slate-400 font-mono border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Gremio</th>
                <th className="py-2.5 px-3 text-right">Asientos</th>
                <th className="py-2.5 px-3 text-right">VP Prom.</th>
                <th className="py-2.5 px-3 text-right">Δ vs Mesa</th>
                <th className="py-2.5 px-3 text-right">1.º Puesto %</th>
                <th className="py-2.5 px-3 text-right">VP 2J</th>
                <th className="py-2.5 px-3 text-right">VP 3J</th>
                <th className="py-2.5 px-3 text-right">VP 4J</th>
                <th className="py-2.5 px-3 text-right">VP 5J</th>
                <th className="py-2.5 px-3 text-right">1.º 5J %</th>
                <th className="py-2.5 px-3 text-right">Sede / part.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
              {study.guildBalance.map((g) => {
                const d = formatDelta(g.delta_vp_vs_mesa);
                return (
                  <tr key={g.guild_id} className="hover:bg-[#102E47]/35">
                    <td className="py-2.5 px-3 text-white font-sans font-medium">{g.guild_name}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{g.asientos_2a5j}</td>
                    <td className="py-2.5 px-3 text-right text-slate-100">{g.vp_prom}</td>
                    <td className={`py-2.5 px-3 text-right ${d.cls}`}>{d.text}</td>
                    <td className="py-2.5 px-3 text-right text-slate-200">{g.tasa_primero_pct}%</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{g.vp_2j}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{g.vp_3j}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{g.vp_4j}</td>
                    <td className="py-2.5 px-3 text-right text-slate-100">{g.vp_5j}</td>
                    <td className="py-2.5 px-3 text-right text-slate-200">{g.tasa_primero_5j_pct}%</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{g.sede_usos_prom}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {/* PERSONAS */}
      {activeTab === 'personas' && (
        <section className="rounded-xl border border-slate-800 bg-[#0A1929] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#071420] text-slate-400 font-mono border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Perfil</th>
                <th className="py-2.5 px-3 text-right">Asientos</th>
                <th className="py-2.5 px-3 text-right">Superv. %</th>
                <th className="py-2.5 px-3 text-right">1.º VP %</th>
                <th className="py-2.5 px-3 text-right">VP Prom.</th>
                <th className="py-2.5 px-3 text-right">Δ vs Mesa</th>
                <th className="py-2.5 px-3 text-right">Aporte Def. %</th>
                <th className="py-2.5 px-3 text-right">Brecha FR</th>
                <th className="py-2.5 px-3 text-right">2⭐→1</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
              {study.personaSummary.map((p) => {
                const d = formatDelta(p.delta_vp_vs_mesa);
                return (
                  <tr key={p.persona_id} className="hover:bg-[#102E47]/35">
                    <td className="py-2.5 px-3 text-white font-sans font-medium">{p.persona_nombre}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{p.asientos_2a5j}</td>
                    <td className="py-2.5 px-3 text-right text-slate-200">{p.supervivencia_mesa_pct}%</td>
                    <td className="py-2.5 px-3 text-right text-slate-200">{p.gano_vp_pct}%</td>
                    <td className="py-2.5 px-3 text-right text-slate-100">{p.vp_prom}</td>
                    <td className={`py-2.5 px-3 text-right ${d.cls}`}>{d.text}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{p.aporte_publico_pct}%</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{p.brecha_freerider}</td>
                    <td className="py-2.5 px-3 text-right text-slate-300">{p.conversiones_2a1_prom}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
};
