import fs from 'node:fs';
import path from 'node:path';
import * as XLSX from 'xlsx';
import {
  PlaytestV091BaselineInput,
  PlaytestV091Payload,
  runPlaytestV091Study,
} from '../src/data/willowmerePlaytestV091Engine';
import { objectsToCsv } from '../src/utils/playtestWorkbookExporter';

const ROOT_DIR = process.cwd();
export const PLAYTEST_V091_DIR = path.join(ROOT_DIR, 'data', 'playtest-v091');

export function loadPreviousBaselines(): PlaytestV091BaselineInput {
  const baseline: PlaytestV091BaselineInput = {};
  const ptPath = path.join(ROOT_DIR, 'data', 'playtests', 'playtest_sessions.json');
  const psPath = path.join(ROOT_DIR, 'data', 'personas', 'personas_estudio.json');
  if (fs.existsSync(ptPath)) {
    baseline.playtestsArchive = JSON.parse(fs.readFileSync(ptPath, 'utf-8'));
  }
  if (fs.existsSync(psPath)) {
    baseline.personasStudy = JSON.parse(fs.readFileSync(psPath, 'utf-8'));
  }
  return baseline;
}

export function buildPlaytestV091Workbook(study: PlaytestV091Payload): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();
  const addSheet = (name: string, rows: Record<string, unknown>[]) => {
    const ws = XLSX.utils.json_to_sheet(rows.length > 0 ? rows : [{ sin_datos: true }]);
    XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
  };
  addSheet('Resumen_1a5J_Delta', study.tableSummary.map((r) => ({ ...r })));
  addSheet('Solitario_10_vs_20', study.soloCohorts.map((r) => ({ ...r })));
  addSheet('Gremios_Balance_2a5J', study.guildBalance.map((r) => ({ ...r })));
  addSheet('Perfiles_8_Roles', study.personaSummary.map((r) => ({ ...r })));
  addSheet('Partidas_1J', study.soloGames.map((r) => ({ ...r })));
  addSheet('Asientos_2a5J', study.multiplayerSeats.map((r) => ({ ...r })));
  return wb;
}

export function writePlaytestV091Files(study: PlaytestV091Payload) {
  fs.mkdirSync(PLAYTEST_V091_DIR, { recursive: true });

  fs.writeFileSync(
    path.join(PLAYTEST_V091_DIR, 'playtest_v091_estudio.json'),
    JSON.stringify(study, null, 2),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PLAYTEST_V091_DIR, 'v091_resumen_mesas_1a5j.csv'),
    objectsToCsv(study.tableSummary.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PLAYTEST_V091_DIR, 'v091_solitario_10_vs_20.csv'),
    objectsToCsv(study.soloCohorts.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PLAYTEST_V091_DIR, 'v091_gremios_balance.csv'),
    objectsToCsv(study.guildBalance.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PLAYTEST_V091_DIR, 'v091_perfiles_2a5j.csv'),
    objectsToCsv(study.personaSummary.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PLAYTEST_V091_DIR, 'v091_partidas_1j.csv'),
    objectsToCsv(study.soloGames.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PLAYTEST_V091_DIR, 'v091_asientos_2a5j.csv'),
    objectsToCsv(study.multiplayerSeats.map((r) => ({ ...r }))),
    'utf-8'
  );

  const wb = buildPlaytestV091Workbook(study);
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  fs.writeFileSync(path.join(PLAYTEST_V091_DIR, 'willowmere_playtest_1a5j_v091.xlsx'), buf);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const baseline = loadPreviousBaselines();
  const study = runPlaytestV091Study({ gamesPerSize: 100, seed: 20261222 }, baseline);
  writePlaytestV091Files(study);

  console.log('=== PLAYTEST OFICIAL v0.9.1 (100 PARTIDAS POR MESA · 500 TOTAL) ===');
  for (const r of study.tableSummary) {
    const dS = r.delta_supervivencia_pp !== null ? `${r.delta_supervivencia_pp >= 0 ? '+' : ''}${r.delta_supervivencia_pp}pp` : 'NEW';
    const dV = r.delta_vp !== null ? `${r.delta_vp >= 0 ? '+' : ''}${r.delta_vp}` : 'NEW';
    console.log(
      `${r.mesa} (${String(r.nodos_tablero).padStart(2)} nodos) | Surv=${String(r.supervivencia_pct).padStart(5)}% (${r.victorias}/${r.partidas}, Δ ${dS}) | VP=${String(r.vp_prom).padStart(5)} (win ${String(r.vp_victoria_prom).padStart(5)}, Δ ${dV}) | Tide=${r.marea_max_prom} | Floods=${r.inundaciones_prom} | Col=${r.colapsos_prom} | Dead=${r.turnos_muertos_prom} | Cap10=${r.desperdicio_tope10_prom}`
    );
  }
  console.log('\n--- DESGLOSE SOLITARIO 1.0 vs 2.0 (25×4 = 100) ---');
  for (const s of study.soloCohorts) {
    const dS = s.delta_supervivencia_pp !== null ? `${s.delta_supervivencia_pp >= 0 ? '+' : ''}${s.delta_supervivencia_pp}pp` : 'NEW';
    const dV = s.delta_vp !== null ? `${s.delta_vp >= 0 ? '+' : ''}${s.delta_vp}` : 'NEW';
    console.log(
      `${s.session_id} ${s.etiqueta.padEnd(23)} | Surv=${String(s.supervivencia_pct).padStart(5)}% (Δ ${dS}) | VP=${String(s.vp_prom).padStart(5)} (Δ ${dV}) | Tide=${s.marea_max_prom} | Floods=${s.inundaciones_prom} | Rangos(D/C/M/L)=${s.rango_dique}/${s.rango_capataz}/${s.rango_maestro}/${s.rango_leyenda}`
    );
  }
  console.log('\n--- BALANCE DE GREMIOS (2J–5J, 1,400 ASIENTOS) ---');
  for (const g of study.guildBalance) {
    console.log(
      `${g.guild_name.padEnd(12)} | VP=${String(g.vp_prom).padStart(5)} (Δ ${g.delta_vp_vs_mesa >= 0 ? '+' : ''}${g.delta_vp_vs_mesa}) | 1º=${String(g.tasa_primero_pct).padStart(5)}% | 2J=${g.vp_2j} 3J=${g.vp_3j} 4J=${g.vp_4j} 5J=${g.vp_5j} (1º 5J=${g.tasa_primero_5j_pct}%) | Sede=${g.sede_usos_prom} | Def=${g.defensa_publica_prom}`
    );
  }
  console.log('\nSaved files in data/playtest-v091/:', fs.readdirSync(PLAYTEST_V091_DIR).join(', '));
}
