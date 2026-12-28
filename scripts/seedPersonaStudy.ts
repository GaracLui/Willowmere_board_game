import fs from 'node:fs';
import path from 'node:path';
import * as XLSX from 'xlsx';
import {
  PersonaStudyPayload,
  runPersonaBehaviorStudy,
} from '../src/data/willowmerePersonaSimEngine';
import {
  buildPersonasWorkbook,
  objectsToCsv,
} from '../src/utils/playtestWorkbookExporter';

const ROOT_DIR = process.cwd();
export const PERSONAS_DIR = path.join(ROOT_DIR, 'data', 'personas');

export function writePersonaStudyFiles(study: PersonaStudyPayload) {
  fs.mkdirSync(PERSONAS_DIR, { recursive: true });

  fs.writeFileSync(
    path.join(PERSONAS_DIR, 'personas_estudio.json'),
    JSON.stringify(study, null, 2),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PERSONAS_DIR, 'resumen_perfiles.csv'),
    objectsToCsv(study.summaryRows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PERSONAS_DIR, 'ocho_puntos_clave.csv'),
    objectsToCsv(study.insights.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PERSONAS_DIR, 'solitario2_perfiles_detalle.csv'),
    objectsToCsv(study.soloRows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PERSONAS_DIR, 'mesas_2a4j_jugadores.csv'),
    objectsToCsv(study.multiplayerRows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PERSONAS_DIR, 'matriz_gremio_perfil.csv'),
    objectsToCsv(study.guildMatrixRows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(PERSONAS_DIR, 'parametros_roles.csv'),
    objectsToCsv(study.profiles.map((r) => ({ ...r }))),
    'utf-8'
  );

  const wb = buildPersonasWorkbook(study);
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  fs.writeFileSync(path.join(PERSONAS_DIR, 'willowmere_perfiles_8_roles.xlsx'), buf);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const study = runPersonaBehaviorStudy({
    soloGamesPerRole: 30,
    tablesPerSize: 40,
    seed: 20261219,
  });
  writePersonaStudyFiles(study);

  console.log('=== ESTUDIO CONDUCTUAL DE 8 ROLES (240 SOLITARIO 2.0 + 120 MESAS 2–4J) ===');
  console.log(`Totals: ${study.totals.soloGames} solo games, ${study.totals.multiplayerTables} tables, ${study.totals.multiplayerSeats} MP seats`);
  console.log('\n--- SOLITARIO 2.0 OFICIAL (5 peones estándar) ---');
  for (const r of study.summaryRows.filter((x) => x.modo === 'solitario2')) {
    console.log(
      `${r.persona_nombre.padEnd(23)} | Surv=${String(r.supervivencia_pct).padStart(5)}% | VP=${String(r.vp_prom).padStart(6)} | Def=${r.defensa_publica_prom} | Mon=${r.monumentos_prom} | Cap10=${r.desperdicio_tope_prom} | Miss2a1=${r.omitidas_2a1_prom} | Fric=${r.friccion_cognitiva_prom} | TopLoss=${r.causa_derrota_top}`
    );
  }
  console.log('\n--- MULTIJUGADOR AGREGADO (2J/3J/4J) ---');
  for (const p of study.profiles) {
    const mp = study.multiplayerRows.filter((x) => x.persona_id === p.id);
    const wins = mp.filter((x) => x.resultado_mesa === 'Victoria').length;
    const vpWins = mp.filter((x) => x.gano_mesa_vp === 'Sí').length;
    const avgVp = (mp.reduce((s, x) => s + x.vp_final, 0) / mp.length).toFixed(1);
    const avgDefPct = (mp.reduce((s, x) => s + x.aporte_publico_pct_mesa, 0) / mp.length).toFixed(1);
    const avgGap = (mp.reduce((s, x) => s + x.brecha_freerider, 0) / mp.length).toFixed(2);
    console.log(
      `${p.nombre.padEnd(23)} | MesaWin=${((wins / mp.length) * 100).toFixed(1).padStart(5)}% | GanóVP=${((vpWins / mp.length) * 100).toFixed(1).padStart(5)}% | VP=${avgVp.padStart(5)} | DefShare=${avgDefPct.padStart(5)}% | GapFR=${avgGap.padStart(6)}`
    );
  }
  console.log('\n--- 8 PUNTOS CLAVE ---');
  for (const k of study.insights) {
    console.log(`[${k.id} · ${k.severidad}] ${k.titulo}: ${k.metrica_clave}`);
  }
  console.log('\nGenerated files in data/personas/:', fs.readdirSync(PERSONAS_DIR).join(', '));
}
