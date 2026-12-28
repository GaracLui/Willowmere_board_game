import fs from 'node:fs';
import path from 'node:path';
import {
  PlaytestArchivePayload,
  PlaytestRunConfig,
  buildBaselineSolitarioArchive,
  simulateSoloSession,
} from '../src/data/willowmereSoloPlaytestEngine';
import { PLAYTESTS_DIR, writePlaytestArchiveFiles } from './seedPlaytestData';

const jsonPath = path.join(PLAYTESTS_DIR, 'playtest_sessions.json');
const existing: PlaytestArchivePayload = fs.existsSync(jsonPath)
  ? (JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as PlaytestArchivePayload)
  : buildBaselineSolitarioArchive();

// Preserve S01–S04 baseline exactly, only ensuring consistent metadata columns for CSV alignment
const baselineSessions = existing.sessions
  .filter((s) => ['S01', 'S02', 'S03', 'S04'].includes(s.summary.session_id))
  .map((s) => {
    const mode = s.summary.modo;
    const fifthWorkerMode = s.summary.quinto_trabajador ?? (mode === '1.0' ? 'helper' : 'none');
    const pawnsPerRound = s.summary.peones_por_ronda ?? (fifthWorkerMode === 'none' ? 4 : 5);
    return {
      ...s,
      summary: {
        ...s.summary,
        quinto_trabajador: fifthWorkerMode,
        peones_por_ronda: pawnsPerRound,
      },
      games: s.games.map((g) => ({
        ...g,
        fifth_worker_mode: g.fifth_worker_mode ?? fifthWorkerMode,
        pawns_per_round: g.pawns_per_round ?? pawnsPerRound,
      })),
    };
  });

const newConfigs: PlaytestRunConfig[] = [
  {
    sessionId: 'S05',
    sheetName: 'S05_Sol2W5_Normal',
    label: 'Solitario 2.0 + 5º Ayudante · Normal',
    mode: '2.0',
    difficulty: 'normal',
    fifthWorkerMode: 'helper',
    games: 30,
    seed: 20261202, // paired with S02
    hypothesis: 'Test A/B pareado vs S02: añade 5º trabajador neutral (Ayudante Comunitario, -1 rec. en Reparar/Bombas/Monumento, sin Sede).',
    createdAt: '2026-12-19',
  },
  {
    sessionId: 'S06',
    sheetName: 'S06_Sol2W5_Maestro',
    label: 'Solitario 2.0 + 5º Ayudante · Maestro',
    mode: '2.0',
    difficulty: 'maestro',
    fifthWorkerMode: 'helper',
    games: 30,
    seed: 20261203, // paired with S03
    hypothesis: 'Test A/B pareado vs S03: Maestro Hidráulico con 5º trabajador Ayudante (-1 rec., sin Sede).',
    createdAt: '2026-12-19',
  },
  {
    sessionId: 'S07',
    sheetName: 'S07_Sol2W5_Leyenda',
    label: 'Solitario 2.0 + 5º Ayudante · Leyenda',
    mode: '2.0',
    difficulty: 'leyenda',
    fifthWorkerMode: 'helper',
    games: 30,
    seed: 20261204, // paired with S04
    hypothesis: 'Test A/B pareado vs S04: Leyenda del Sauce con 5º trabajador Ayudante (-1 rec., sin Sede).',
    createdAt: '2026-12-19',
  },
  {
    sessionId: 'S08',
    sheetName: 'S08_Sol2W5S_Normal',
    label: 'Solitario 2.0 + 5º Estándar · Normal',
    mode: '2.0',
    difficulty: 'normal',
    fifthWorkerMode: 'standard',
    games: 30,
    seed: 20261202, // paired with S02 and S05
    hypothesis: 'Control puro de economía de acciones vs S02 y S05: 5º trabajador neutral SIN descuento de -1 recurso (sin Sede).',
    createdAt: '2026-12-19',
  },
];

const newSessions = newConfigs.map((cfg) => simulateSoloSession(cfg));

const updated: PlaytestArchivePayload = {
  schemaVersion: '1.1',
  updatedAt: new Date().toISOString(),
  sessions: [...baselineSessions, ...newSessions],
};

writePlaytestArchiveFiles(updated);

console.log('=== SOLITARIO 2.0 (4 trab.) vs +5º TRABAJADOR (30 games/cohort, seeds pareadas) ===');
for (const s of updated.sessions) {
  const x = s.summary;
  console.log(
    `${x.session_id} | ${x.etiqueta.padEnd(40)} | W5=${String(x.quinto_trabajador).padEnd(8)} | Surv=${String(x.supervivencia_pct).padStart(5)}% (${String(x.victorias).padStart(2)}/${x.partidas}) | VP=${String(x.vp_prom).padStart(6)} (win ${String(x.vp_victoria_prom).padStart(5)}, [${x.vp_min}..${x.vp_max}]) | Fl=${x.inundaciones_prom} | Col=${x.colapsos_prom} | Dist=${x.distritos_prom} | Mon(S/C)=${x.monumentos_solo_prom}/${x.monumentos_cofin_prom} | Dead=${x.turnos_muertos_prom} | Losses(M/2C/4F)=${x.derrotas_marea}/${x.derrotas_2colapsos}/${x.derrotas_4inund}`
  );
}

console.log('\n=== DESGLOSE POR GREMIO (S05–S08) ===');
for (const s of newSessions) {
  console.log(`\n${s.summary.session_id} · ${s.summary.etiqueta}`);
  const byGuild: Record<string, { n: number; w: number; vp: number; wVp: number; fl: number; coll: number; coMon: number }> = {};
  for (const g of s.games) {
    const k = g.guild_name;
    if (!byGuild[k]) byGuild[k] = { n: 0, w: 0, vp: 0, wVp: 0, fl: 0, coll: 0, coMon: 0 };
    byGuild[k].n += 1;
    if (g.outcome === 'Victoria') {
      byGuild[k].w += 1;
      byGuild[k].wVp += g.final_vp;
    }
    byGuild[k].vp += g.final_vp;
    byGuild[k].fl += g.total_floods;
    byGuild[k].coll += g.collapses;
    byGuild[k].coMon += g.monuments_cofunded_rival;
  }
  for (const [k, v] of Object.entries(byGuild)) {
    console.log(
      `  ${k.padEnd(13)}: ${v.w}/${v.n} (${((v.w / v.n) * 100).toFixed(1).padStart(5)}%) | avgVP=${(v.vp / v.n).toFixed(1).padStart(5)} | winVP=${v.w ? (v.wVp / v.w).toFixed(1) : '-'} | fl=${(v.fl / v.n).toFixed(2)} | coll=${(v.coll / v.n).toFixed(2)} | coMon=${(v.coMon / v.n).toFixed(2)}`
    );
  }
}

console.log('\n=== DELTA PAREADO PARTIDA-A-PARTIDA (S05 vs S02, S08 vs S02, S06 vs S03, S07 vs S04) ===');
const pairs: [string, string][] = [
  ['S02', 'S05'],
  ['S02', 'S08'],
  ['S03', 'S06'],
  ['S04', 'S07'],
];
for (const [baseId, testId] of pairs) {
  const b = updated.sessions.find((s) => s.summary.session_id === baseId)!;
  const t = updated.sessions.find((s) => s.summary.session_id === testId)!;
  let turnedWin = 0;
  let turnedLoss = 0;
  let deltaVpSum = 0;
  for (let i = 0; i < b.games.length; i += 1) {
    const bg = b.games[i];
    const tg = t.games[i];
    if (bg.outcome === 'Derrota' && tg.outcome === 'Victoria') turnedWin += 1;
    if (bg.outcome === 'Victoria' && tg.outcome === 'Derrota') turnedLoss += 1;
    deltaVpSum += tg.final_vp - bg.final_vp;
  }
  console.log(
    `${testId} vs ${baseId}: ΔSuperv=${(t.summary.supervivencia_pct - b.summary.supervivencia_pct).toFixed(1)} pp | ΔVP prom=${(deltaVpSum / b.games.length).toFixed(2)} | Derrota→Victoria: +${turnedWin} | Victoria→Derrota: -${turnedLoss} | ΔMonumentos cofin: ${(t.summary.monumentos_cofin_prom - b.summary.monumentos_cofin_prom).toFixed(2)}`
  );
}
