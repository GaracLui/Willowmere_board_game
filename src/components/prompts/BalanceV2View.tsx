import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Loader2,
  Play,
} from 'lucide-react';
import {
  BalanceV2Payload,
  runBalanceV2Study,
} from '../../data/willowmereBalanceV2Engine';
import {
  buildBalanceV2Workbook,
  downloadCsvBrowser,
  downloadWorkbookBrowser,
  objectsToCsv,
} from '../../utils/playtestWorkbookExporter';

export interface BalanceV2ViewProps {
  onNotice: (msg: string) => void;
}

type BalanceTab = 'summary' | 'p1' | 'p2' | 'p3' | 'p4' | 'p5';

function signed(v: number, suffix = ''): string {
  return `${v > 0 ? '+' : ''}${v}${suffix}`;
}

export const BalanceV2View: React.FC<BalanceV2ViewProps> = ({ onNotice }) => {
  const [study, setStudy] = useState<BalanceV2Payload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<BalanceTab>('summary');
  const [h9Filter, setH9Filter] = useState<number>(0); // 0 = all
  const [showRunForm, setShowRunForm] = useState(false);
  const [soloGamesPerRole, setSoloGamesPerRole] = useState('30');
  const [tablesPerSize, setTablesPerSize] = useState('40');
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/balance-v2/study');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as BalanceV2Payload;
        if (active) setStudy(data);
      } catch {
        if (active) {
          setStudy(
            runBalanceV2Study({
              soloGamesPerRole: 30,
              tablesPerSize: 40,
              seed: 20261219,
            })
          );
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

  const filteredP4 = useMemo(() => {
    if (!study) return [];
    if (h9Filter === 0) return study.p4GuildRows;
    return study.p4GuildRows.filter((r) => r.h9_umbral === h9Filter);
  }, [study, h9Filter]);

  const handleDownloadXlsx = () => {
    if (!study) return;
    downloadWorkbookBrowser(
      buildBalanceV2Workbook(study),
      'willowmere_balance_v2_top5.xlsx'
    );
    onNotice('Descargando willowmere_balance_v2_top5.xlsx (6 hojas)');
  };

  const handleDownloadCsv = () => {
    if (!study) return;
    if (activeTab === 'summary') {
      downloadCsvBrowser(objectsToCsv(study.packageSummary.map((r) => ({ ...r }))), 'b2_resumen_paquetes.csv');
      onNotice('Descargando b2_resumen_paquetes.csv');
    } else if (activeTab === 'p1') {
      downloadCsvBrowser(objectsToCsv(study.p1Rows.map((r) => ({ ...r }))), 'b2_p1_freerider.csv');
      onNotice('Descargando b2_p1_freerider.csv');
    } else if (activeTab === 'p2') {
      downloadCsvBrowser(objectsToCsv(study.p2RankLadders.map((r) => ({ ...r }))), 'b2_p2_rangos_solitario.csv');
      onNotice('Descargando b2_p2_rangos_solitario.csv');
    } else if (activeTab === 'p3') {
      downloadCsvBrowser(objectsToCsv(study.p3OverflowRows.map((r) => ({ ...r }))), 'b2_p3_tope10_calidez.csv');
      onNotice('Descargando b2_p3_tope10_calidez.csv');
    } else if (activeTab === 'p4') {
      downloadCsvBrowser(objectsToCsv(filteredP4.map((r) => ({ ...r }))), 'b2_p4_gremios_h9.csv');
      onNotice('Descargando b2_p4_gremios_h9.csv');
    } else {
      downloadCsvBrowser(objectsToCsv(study.p5TensionRows.map((r) => ({ ...r }))), 'b2_p5_tension_2a4j.csv');
      onNotice('Descargando b2_p5_tension_2a4j.csv');
    }
  };

  const handleRerun = async (e: React.FormEvent) => {
    e.preventDefault();
    const sCount = Math.max(10, Math.min(60, Math.round(Number(soloGamesPerRole) || 30)));
    const tCount = Math.max(10, Math.min(80, Math.round(Number(tablesPerSize) || 40)));
    setIsRunning(true);
    try {
      const res = await fetch('/api/balance-v2/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soloGamesPerRole: sCount, tablesPerSize: tCount, seed: 20261219 }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as BalanceV2Payload;
      setStudy(data);
      setShowRunForm(false);
      onNotice('Suite Balance v2 re-ejecutada y guardada en data/balance-v2/');
    } catch {
      setStudy(runBalanceV2Study({ soloGamesPerRole: sCount, tablesPerSize: tCount, seed: 20261219 }));
      setShowRunForm(false);
      onNotice('Suite Balance v2 calculada en navegador');
    } finally {
      setIsRunning(false);
    }
  };

  if (isLoading || !study) {
    return (
      <div className="max-w-[1380px] mx-auto rounded-xl border border-slate-800 bg-[#0A1929] p-12 flex items-center justify-center gap-3 text-sm text-slate-300">
        <Loader2 className="w-4 h-4 animate-spin text-[#67C6E3]" />
        <span>Cargando suite pareada Balance v2 (Top 5 prioridades)...</span>
      </div>
    );
  }

  const c0 = study.packageSummary.find((r) => r.arm_id === 'C0_Control') ?? study.packageSummary[0];
  const v2 = study.packageSummary.find((r) => r.arm_id === 'V2_Optimo') ?? study.packageSummary[study.packageSummary.length - 1];
  const p2Rec = study.p2RankLadders[2] ?? study.p2RankLadders[0];

  return (
    <div className="max-w-[1380px] mx-auto space-y-5">
      <section className="rounded-xl border border-slate-800 bg-[#0A1929] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <h1 className="text-xl font-bold font-display text-white">
              Balance v2 · Suite Pareada de las 5 Prioridades
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Evaluación aislada e integrada ({study.totals.totalArmsEvaluated} brazos · semilla{' '}
              <span className="font-mono text-[#67C6E3] tabular-nums">{study.config.seed}</span>) con la
              Guía de Marea (Pág. 15) ya activa como base. Los tableros de gremio ya muestran el aviso{' '}
              <strong className="text-amber-300">MÁX 10</strong> y la barra{' '}
              <strong className="text-white">2 ⭐ → 1 rec.</strong>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowRunForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-700 bg-[#071420] hover:bg-[#13304D] text-slate-100 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-[#67C6E3]" />
              <span>Re-ejecutar</span>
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
              <span>Excel 6 Hojas (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Unboxed KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-800/80">
          <div>
            <div className="text-[11px] text-slate-400">P1 · Brecha FR–Alt (V2 Óptimo)</div>
            <div className="mt-1 text-2xl font-bold font-mono text-[#67C6E3] tabular-nums">
              {v2.brecha_fr_alt} VP
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              vs {c0.brecha_fr_alt} VP en Control · Alt 1º: {v2.alt_1ro_pct}%
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">P2 · Leyenda 90+ (Solitario 2.0)</div>
            <div className="mt-1 text-2xl font-bold font-mono text-emerald-300 tabular-nums">
              {p2Rec.leyenda_pct}%
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              vs {study.p2RankLadders[0].leyenda_pct}% en 75+ ({p2Rec.evaluacion})
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">P3 · Desborde Acaparador (V2)</div>
            <div className="mt-1 text-2xl font-bold font-mono text-white tabular-nums">
              {v2.acap_overflow_prom} rec.
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              vs {c0.acap_overflow_prom} rec./part. en Control
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">P4/P5 · H9 y Sup. 2–4J (V2)</div>
            <div className="mt-1 text-2xl font-bold font-mono text-amber-300 tabular-nums">
              {v2.mp_sup_total_pct}% · {v2.h9_pct}%
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              Sup. 2–4J (vs {c0.mp_sup_total_pct}%) · H9 (vs {c0.h9_pct}%)
            </div>
          </div>
        </div>

        {/* Recommended package concise highlights */}
        <div className="pt-3 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 text-xs text-slate-300">
          {study.recommendedPackage.highlights.map((h, i) => (
            <div key={i} className="leading-snug">• {h}</div>
          ))}
        </div>

        {showRunForm && (
          <form onSubmit={handleRerun} className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="space-y-1">
              <label htmlFor="b2-solo" className="block text-[11px] text-slate-300">Partidas Solitario por rol (10–60)</label>
              <input
                id="b2-solo"
                type="number"
                min={10}
                max={60}
                value={soloGamesPerRole}
                onChange={(e) => setSoloGamesPerRole(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs font-mono text-white tabular-nums focus:outline-none focus:border-[#67C6E3]"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="b2-tables" className="block text-[11px] text-slate-300">Mesas por tamaño 2J/3J/4J (10–80)</label>
              <input
                id="b2-tables"
                type="number"
                min={10}
                max={80}
                value={tablesPerSize}
                onChange={(e) => setTablesPerSize(e.target.value)}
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

      {/* Tabs */}
      <section className="rounded-xl border border-slate-800 bg-[#0A1929] overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#071420] border border-slate-800">
            {(
              [
                { id: 'summary', label: 'Resumen Paquetes' },
                { id: 'p1', label: 'P1 · Free-Rider' },
                { id: 'p2', label: 'P2 · Rangos 1J' },
                { id: 'p3', label: 'P3 · Tope 10' },
                { id: 'p4', label: 'P4 · Gremios & H9' },
                { id: 'p5', label: 'P5 · Tensión 2–4J' },
              ] as { id: BalanceTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === t.id ? 'bg-[#1D4E78] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'p4' && (
            <select
              aria-label="Filtrar umbral de Hito Final H9"
              value={h9Filter}
              onChange={(e) => setH9Filter(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg bg-[#071420] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-[#67C6E3]"
            >
              <option value={0}>Todos los umbrales (9, 10, 11)</option>
              <option value={9}>H9 = 9 (Actual)</option>
              <option value={10}>H9 = 10</option>
              <option value={11}>H9 = 11</option>
            </select>
          )}
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'summary' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#071420]/70 text-[11px] font-semibold text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Brazo</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Prior.</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">Sup. 1J</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">VP Vic 1J</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">Sup. 2–4J</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">Brecha FR–Alt</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">Alt 1º / FR 1º</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">Tope-10 Acap.</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">H9 %</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Veredicto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {study.packageSummary.map((r) => (
                  <tr key={r.arm_id} className={`hover:bg-[#102438]/50 ${r.arm_id === 'V2_Optimo' ? 'bg-[#102E47]/40' : ''}`}>
                    <td className="py-2.5 px-4 font-semibold text-white whitespace-nowrap">{r.nombre}</td>
                    <td className="py-2.5 px-2 text-slate-300 whitespace-nowrap">{r.prioridad}</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-200">{r.solo_sup_pct}%</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-200">{r.solo_vp_vic_prom}</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-white">{r.mp_sup_total_pct}%</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#67C6E3]">{r.brecha_fr_alt}</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                      {r.alt_1ro_pct}% / {r.fr_1ro_pct}%
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-300">{r.acap_overflow_prom}</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-amber-300">{r.h9_pct}%</td>
                    <td className="py-2.5 px-4 text-slate-300 whitespace-nowrap">{r.veredicto}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'p1' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#071420]/70 text-[11px] font-semibold text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Mecanismo</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Alt VP</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">FR VP</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Brecha FR–Alt</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Δ Brecha</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Alt 1º %</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">FR 1º %</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Def. Alt / FR</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sup. 1J</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">H9 %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {study.p1Rows.map((r) => (
                  <tr key={r.arm_id} className="hover:bg-[#102438]/50">
                    <td className="py-2.5 px-4 font-semibold text-white whitespace-nowrap">{r.mecanismo}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">{r.alt_vp}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">{r.fr_vp}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-white">{r.brecha_fr_alt}</td>
                    <td className={`py-2.5 px-3 text-right font-mono tabular-nums ${r.delta_brecha < 0 ? 'text-emerald-300' : 'text-slate-400'}`}>
                      {signed(r.delta_brecha)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#67C6E3]">{r.alt_1ro_pct}%</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">{r.fr_1ro_pct}%</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300 whitespace-nowrap">
                      {r.alt_def_pct}% / {r.fr_def_pct}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">{r.solo_sup_pct}%</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-amber-300">{r.h9_pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'p2' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#071420]/70 text-[11px] font-semibold text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Escala propuesta</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Cortes (Dique/Cap/Mae/Ley)</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Dique</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Capataz</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Maestro</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Leyenda</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Evaluación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {study.p2RankLadders.map((r) => (
                  <tr key={r.escala} className="hover:bg-[#102438]/50">
                    <td className="py-2.5 px-4 font-semibold text-white whitespace-nowrap">{r.escala}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-300 whitespace-nowrap">{r.cortes}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">{r.dique_pct}% ({r.dique_n})</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">{r.capataz_pct}% ({r.capataz_n})</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#67C6E3]">{r.maestro_pct}% ({r.maestro_n})</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-300">{r.leyenda_pct}% ({r.leyenda_n})</td>
                    <td className={`py-2.5 px-4 whitespace-nowrap ${r.evaluacion === 'Curva ideal' ? 'text-emerald-300' : 'text-slate-300'}`}>
                      {r.evaluacion}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'p3' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#071420]/70 text-[11px] font-semibold text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Regla</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Rol</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Perdido/part.</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Salvado → ⭐</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Δ Pérdida %</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">VP Prom.</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Sup. Sol. %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {study.p3OverflowRows.map((r) => (
                  <tr key={`${r.arm_id}-${r.persona_id}`} className="hover:bg-[#102438]/50">
                    <td className="py-2 px-4 text-slate-200 whitespace-nowrap">{r.regla}</td>
                    <td className="py-2 px-3 font-medium text-white whitespace-nowrap">{r.persona_nombre}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-white">{r.overflow_perdido_prom}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-[#67C6E3]">{r.overflow_salvado_calidez}</td>
                    <td className={`py-2 px-3 text-right font-mono tabular-nums ${r.delta_overflow_pct < 0 ? 'text-emerald-300' : 'text-slate-400'}`}>
                      {signed(r.delta_overflow_pct, '%')}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-200">{r.vp_prom}</td>
                    <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-300">{r.solo_sup_pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'p4' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#071420]/70 text-[11px] font-semibold text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Umbral H9</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Gremio</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">MP VP</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Δ vs Media</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">MP 1º %</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sup. 1J %</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">VP 1J</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Rep. Final</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">H9 %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredP4.map((r) => (
                  <tr key={`${r.h9_umbral}-${r.guild_id}`} className="hover:bg-[#102438]/50">
                    <td className="py-2 px-4 font-mono text-slate-300">H9 = {r.h9_umbral}</td>
                    <td className="py-2 px-3 font-semibold text-white whitespace-nowrap">{r.guild_name}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-white">{r.mp_vp_prom}</td>
                    <td className={`py-2 px-3 text-right font-mono tabular-nums ${r.delta_vp_vs_media >= 2 ? 'text-amber-300' : r.delta_vp_vs_media <= -2 ? 'text-[#67C6E3]' : 'text-slate-300'}`}>
                      {signed(r.delta_vp_vs_media)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-[#67C6E3]">{r.mp_1ro_pct}%</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-200">{r.solo_sup_pct}%</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-200">{r.solo_vp_prom}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-300">{r.rep_final_prom}</td>
                    <td className="py-2 px-4 text-right font-mono tabular-nums text-amber-300">{r.h9_pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'p5' && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#071420]/70 text-[11px] font-semibold text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Regla</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sup. 2J</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sup. 3J</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sup. 4J</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Sup. Total</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Derrotas ≥4 🌊</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Derrotas Ola</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Evaluación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {study.p5TensionRows.map((r) => (
                  <tr key={r.arm_id} className="hover:bg-[#102438]/50">
                    <td className="py-2.5 px-4 font-semibold text-white whitespace-nowrap">{r.regla}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">{r.sup_2j_pct}%</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">{r.sup_3j_pct}%</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-200">{r.sup_4j_pct}%</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-white">{r.sup_total_pct}%</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">{r.derrotas_4_distrito}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">{r.derrotas_totales_ola}</td>
                    <td className={`py-2.5 px-4 whitespace-nowrap ${r.en_banda_objetivo.startsWith('Sí') ? 'text-emerald-300' : 'text-amber-300'}`}>
                      {r.en_banda_objetivo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
