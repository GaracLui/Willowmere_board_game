import fs from 'node:fs';
import path from 'node:path';
import * as XLSX from 'xlsx';
import {
  BalanceV2Payload,
  runBalanceV2Study,
} from '../src/data/willowmereBalanceV2Engine';
import {
  buildBalanceV2Workbook,
  objectsToCsv,
} from '../src/utils/playtestWorkbookExporter';

const ROOT_DIR = process.cwd();
export const BALANCE_V2_DIR = path.join(ROOT_DIR, 'data', 'balance-v2');

export function writeBalanceV2Files(study: BalanceV2Payload) {
  fs.mkdirSync(BALANCE_V2_DIR, { recursive: true });

  fs.writeFileSync(
    path.join(BALANCE_V2_DIR, 'balance_v2_estudio.json'),
    JSON.stringify(study, null, 2),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(BALANCE_V2_DIR, 'b2_resumen_paquetes.csv'),
    objectsToCsv(study.packageSummary.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(BALANCE_V2_DIR, 'b2_p1_freerider.csv'),
    objectsToCsv(study.p1Rows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(BALANCE_V2_DIR, 'b2_p2_rangos_solitario.csv'),
    objectsToCsv(study.p2RankLadders.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(BALANCE_V2_DIR, 'b2_p3_tope10_calidez.csv'),
    objectsToCsv(study.p3OverflowRows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(BALANCE_V2_DIR, 'b2_p4_gremios_h9.csv'),
    objectsToCsv(study.p4GuildRows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(BALANCE_V2_DIR, 'b2_p5_tension_2a4j.csv'),
    objectsToCsv(study.p5TensionRows.map((r) => ({ ...r }))),
    'utf-8'
  );

  const wb = buildBalanceV2Workbook(study);
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  fs.writeFileSync(path.join(BALANCE_V2_DIR, 'willowmere_balance_v2_top5.xlsx'), buf);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const study = runBalanceV2Study({
    soloGamesPerRole: 30,
    tablesPerSize: 40,
    seed: 20261219,
  });
  writeBalanceV2Files(study);

  console.log('=== BALANCE V2: SUITE PAREADA TOP 5 PRIORIDADES ===');
  console.log(
    `Totals: ${study.totals.totalArmsEvaluated} arms × (${study.totals.soloGamesPerArm} solo + ${study.totals.mpTablesPerArm} MP tables / ${study.totals.mpSeatsPerArm} seats)`
  );

  console.log('\n--- P1: MECANISMOS RELATIVOS CONTRA FREE-RIDER (sin inflar Solo 2.0) ---');
  for (const r of study.p1Rows) {
    console.log(
      `${r.arm_id.padEnd(20)} | Alt=${String(r.alt_vp).padStart(5)} FR=${String(r.fr_vp).padStart(5)} Gap=${String(r.brecha_fr_alt).padStart(5)} (${r.delta_brecha >= 0 ? '+' : ''}${r.delta_brecha}) | Alt1º=${String(r.alt_1ro_pct).padStart(5)}% FR1º=${String(r.fr_1ro_pct).padStart(5)}% | DefAlt=${r.alt_def_pct}% DefFR=${r.fr_def_pct}% | SoloSup=${r.solo_sup_pct}% H9=${r.h9_pct}%`
    );
  }

  console.log('\n--- P2: ESCALAS DE RANGOS SOLITARIO 2.0 ---');
  for (const r of study.p2RankLadders) {
    console.log(
      `${r.escala.padEnd(27)} | ${r.cortes.padEnd(24)} | Diq=${r.dique_pct}% Cap=${r.capataz_pct}% Mae=${r.maestro_pct}% Ley=${r.leyenda_pct}% | ${r.evaluacion}`
    );
  }

  console.log('\n--- P3: DESBORDE TOPE-10 (Acaparador & Novato) ---');
  for (const r of study.p3OverflowRows.filter((x) => x.persona_id === 'acaparador' || x.persona_id === 'novato')) {
    console.log(
      `${r.arm_id.padEnd(16)} | ${r.persona_id.padEnd(12)} | Perd=${r.overflow_perdido_prom} Salv=${r.overflow_salvado_calidez} (${r.delta_overflow_pct}%) | VP=${r.vp_prom} SoloSup=${r.solo_sup_pct}%`
    );
  }

  console.log('\n--- P4: AUDITORÍA DE GREMIOS (H9 = 9 vs 10 vs 11) ---');
  for (const h of [9, 10, 11]) {
    console.log(`H9 Threshold = ${h}:`);
    for (const r of study.p4GuildRows.filter((x) => x.h9_umbral === h)) {
      console.log(
        `  ${r.guild_name.padEnd(12)} | MPVP=${String(r.mp_vp_prom).padStart(5)} (${r.delta_vp_vs_media >= 0 ? '+' : ''}${r.delta_vp_vs_media}) 1º=${r.mp_1ro_pct}% | SoloSup=${r.solo_sup_pct}% VP=${r.solo_vp_prom} | Rep=${r.rep_final_prom} H9=${r.h9_pct}%`
      );
    }
  }

  console.log('\n--- P5: TENSIÓN COOPERATIVA 2J / 3J / 4J ---');
  for (const r of study.p5TensionRows) {
    console.log(
      `${r.arm_id.padEnd(16)} | 2J=${String(r.sup_2j_pct).padStart(5)}% 3J=${String(r.sup_3j_pct).padStart(5)}% 4J=${String(r.sup_4j_pct).padStart(5)}% Tot=${String(r.sup_total_pct).padStart(5)}% | Dist4=${r.derrotas_4_distrito} Ola=${r.derrotas_totales_ola} | ${r.en_banda_objetivo}`
    );
  }

  console.log('\n--- PAQUETE V2 ÓPTIMO ---');
  for (const h of study.recommendedPackage.highlights) console.log('•', h);
  console.log('\nFiles written to data/balance-v2/:', fs.readdirSync(BALANCE_V2_DIR).join(', '));
}
