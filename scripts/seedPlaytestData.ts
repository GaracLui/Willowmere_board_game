import fs from 'node:fs';
import path from 'node:path';
import * as XLSX from 'xlsx';
import {
  PlaytestArchivePayload,
  buildBaselineSolitarioArchive,
  buildMasterCatalogTables,
} from '../src/data/willowmereSoloPlaytestEngine';
import {
  buildCatalogWorkbook,
  buildPlaytestsWorkbook,
  objectsToCsv,
} from '../src/utils/playtestWorkbookExporter';

const ROOT_DIR = process.cwd();
export const PLAYTESTS_DIR = path.join(ROOT_DIR, 'data', 'playtests');
export const CATALOG_DIR = path.join(ROOT_DIR, 'data', 'catalog');

export function writePlaytestArchiveFiles(archive: PlaytestArchivePayload) {
  fs.mkdirSync(PLAYTESTS_DIR, { recursive: true });

  // 1. Canonical structured JSON (machine source of truth)
  fs.writeFileSync(
    path.join(PLAYTESTS_DIR, 'playtest_sessions.json'),
    JSON.stringify(archive, null, 2),
    'utf-8'
  );

  // 2. Normalized CSVs (git-diffable, Excel/Python/R ready)
  const summaryRows = archive.sessions.map((s) => ({ ...s.summary }));
  const gameRows = archive.sessions.flatMap((s) => s.games.map((g) => ({ ...g })));
  const roundRows = archive.sessions.flatMap((s) => s.sampleRounds.map((r) => ({ ...r })));

  fs.writeFileSync(
    path.join(PLAYTESTS_DIR, 'playtest_sesiones.csv'),
    objectsToCsv(summaryRows),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PLAYTESTS_DIR, 'playtest_partidas.csv'),
    objectsToCsv(gameRows),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PLAYTESTS_DIR, 'playtest_rondas.csv'),
    objectsToCsv(roundRows),
    'utf-8'
  );

  // 3. Multi-sheet Excel workbook (.xlsx) — 1 tab per playtest session + Comparativa_Sesiones + Detalle_Rondas
  const wb = buildPlaytestsWorkbook(archive);
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  fs.writeFileSync(path.join(PLAYTESTS_DIR, 'willowmere_playtests_historico.xlsx'), buf);
}

export function writeCatalogFiles() {
  fs.mkdirSync(CATALOG_DIR, { recursive: true });
  const cat = buildMasterCatalogTables();

  fs.writeFileSync(
    path.join(CATALOG_DIR, 'resumen_distritos.csv'),
    objectsToCsv(cat.distritoResumen),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(CATALOG_DIR, 'cartas_distrito.csv'),
    objectsToCsv(cat.distritoRows),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(CATALOG_DIR, 'monumentos_12.csv'),
    objectsToCsv(cat.monumentoRows),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(CATALOG_DIR, 'eventos_climaticos_y_marea.csv'),
    objectsToCsv(cat.eventoRows),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(CATALOG_DIR, 'planos_arquitectonicos.csv'),
    objectsToCsv(cat.planoRows),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(CATALOG_DIR, 'gremios_habilidades_hitos.csv'),
    objectsToCsv(cat.gremioRows),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(CATALOG_DIR, 'nodos_tablero_1a5j.csv'),
    objectsToCsv(cat.nodoRows),
    'utf-8'
  );

  const wb = buildCatalogWorkbook();
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  fs.writeFileSync(path.join(CATALOG_DIR, 'willowmere_catalogo_maestro.xlsx'), buf);
}

// Run directly when executed via tsx scripts/seedPlaytestData.ts
if (import.meta.url === `file://${process.argv[1]}`) {
  const archive = buildBaselineSolitarioArchive();
  writePlaytestArchiveFiles(archive);
  writeCatalogFiles();

  console.log('=== SOLITARIO 1.0 vs 2.0 PLAYTEST RESULTS (30 games per cohort, 120 total) ===');
  for (const s of archive.sessions) {
    const x = s.summary;
    console.log(
      `${x.session_id} | ${x.etiqueta.padEnd(24)} | Surv: ${String(x.supervivencia_pct).padStart(5)}% (${x.victorias}/${x.partidas}) | VP: ${x.vp_prom} (win ${x.vp_victoria_prom}, [${x.vp_min}..${x.vp_max}]) | MaxTide: ${x.marea_max_prom} | Floods: ${x.inundaciones_prom} | Col: ${x.colapsos_prom} | Mon(S/C): ${x.monumentos_solo_prom}/${x.monumentos_cofin_prom} | D12(Mon/Rot): ${x.triggers_mon_d12_prom}/${x.rotaciones_d12_prom} | Dead: ${x.turnos_muertos_prom} | Losses(M/2C/4F): ${x.derrotas_marea}/${x.derrotas_2colapsos}/${x.derrotas_4inund}`
    );
  }
  console.log('\nGenerated files:');
  console.log(' - data/playtests/:', fs.readdirSync(PLAYTESTS_DIR).join(', '));
  console.log(' - data/catalog/:', fs.readdirSync(CATALOG_DIR).join(', '));
}
