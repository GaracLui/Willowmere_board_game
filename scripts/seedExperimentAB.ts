import fs from 'node:fs';
import path from 'node:path';
import * as XLSX from 'xlsx';
import {
  ExperimentABPayload,
  runExperimentABStudy,
} from '../src/data/willowmereExperimentEngine';
import {
  buildExperimentsWorkbook,
  objectsToCsv,
} from '../src/utils/playtestWorkbookExporter';

const ROOT_DIR = process.cwd();
export const EXPERIMENTS_DIR = path.join(ROOT_DIR, 'data', 'experiments');

export function writeExperimentABFiles(study: ExperimentABPayload) {
  fs.mkdirSync(EXPERIMENTS_DIR, { recursive: true });

  fs.writeFileSync(
    path.join(EXPERIMENTS_DIR, 'experimento_ab_p1_p2.json'),
    JSON.stringify(study, null, 2),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(EXPERIMENTS_DIR, 'ab_resumen_brazos.csv'),
    objectsToCsv(study.summaryRows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(EXPERIMENTS_DIR, 'ab_brecha_freerider.csv'),
    objectsToCsv(study.freeRiderRows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(EXPERIMENTS_DIR, 'ab_impacto_roles.csv'),
    objectsToCsv(study.roleImpactRows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(EXPERIMENTS_DIR, 'ab_rangos_solitario.csv'),
    objectsToCsv(study.soloRankRows.map((r) => ({ ...r }))),
    'utf-8'
  );
  fs.writeFileSync(
    path.join(EXPERIMENTS_DIR, 'ab_veredicto_hipotesis.csv'),
    objectsToCsv(study.verdicts.map((r) => ({ ...r }))),
    'utf-8'
  );

  const wb = buildExperimentsWorkbook(study);
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  fs.writeFileSync(path.join(EXPERIMENTS_DIR, 'willowmere_experimento_ab_p1_p2.xlsx'), buf);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const study = runExperimentABStudy({
    soloGamesPerRole: 30,
    tablesPerSize: 40,
    seed: 20261219,
  });
  writeExperimentABFiles(study);

  console.log('=== EXPERIMENTO A/B PAREADO: PUNTO 1 (RECOMPENSAS DEFENSA) & PUNTO 2 (TABLA MAREA) ===');
  console.log(
    `Totals: ${study.totals.armsCount} arms × ${study.totals.entriesPerArm} entries/arm = ${study.totals.totalPlayerGameEntries} player×game entries (seed=${study.config.seed})`
  );

  console.log('\n--- RESUMEN DE 7 BRAZOS ---');
  for (const r of study.summaryRows) {
    console.log(
      `${r.arm_id.padEnd(17)} | SoloSup=${String(r.solo_supervivencia_pct).padStart(5)}% (${r.delta_solo_sup_pp >= 0 ? '+' : ''}${r.delta_solo_sup_pp}pp, D→V:${r.solo_d_a_v}/V→D:${r.solo_v_a_d}) | SoloVP=${String(r.solo_vp_prom).padStart(5)} (${r.delta_solo_vp >= 0 ? '+' : ''}${r.delta_solo_vp}) | MPSup=${String(r.mp_supervivencia_pct).padStart(5)}% | AltVP=${String(r.mp_altruista_vp).padStart(5)} FRVP=${String(r.mp_freerider_vp).padStart(5)} Gap=${String(r.mp_brecha_vp_fr_alt).padStart(5)} (${r.delta_brecha_vp >= 0 ? '+' : ''}${r.delta_brecha_vp}) | Alt1º=${String(r.mp_altruista_1ro_pct).padStart(5)}% FR1º=${String(r.mp_freerider_1ro_pct).padStart(5)}% | Fric=${String(r.friccion_cognitiva_prom).padStart(5)} (${r.delta_friccion_pct}%) | Turno=${r.tiempo_turno_est_seg}s | H9=${r.h9_pct_total}%`
    );
  }

  console.log('\n--- RANGOS SOLITARIO 2.0 ---');
  for (const r of study.soloRankRows) {
    console.log(
      `${r.arm_id.padEnd(17)} | Vic=${String(r.victorias).padStart(3)}/${r.partidas} | VPVic=${String(r.vp_victoria_prom).padStart(5)} (min=${r.vp_min}, max=${r.vp_max}) | Dique=${r.dique_agrietado} Cap=${r.capataz} Mae=${r.maestro} Ley75+=${r.leyenda_75plus} (${r.pct_leyenda_en_victorias}%) | H9=${r.h9_pct}% | R_H6=${r.ronda_h6_prom}`
    );
  }

  console.log('\n--- ROLES CLAVE (B0 vs B2 vs B4 vs B5) ---');
  const keyArms = ['B0_Control', 'B2_P1_Medio', 'B4_P2_TablaMarea', 'B5_P1Medio_P2'];
  const keyRoles = ['novato', 'euro', 'altruista', 'freerider'];
  for (const roleId of keyRoles) {
    console.log(`\nRole: ${roleId}`);
    for (const armId of keyArms) {
      const rr = study.roleImpactRows.find((x) => x.arm_id === armId && x.persona_id === roleId);
      const fr = study.freeRiderRows.find((x) => x.arm_id === armId && x.persona_id === roleId);
      if (rr && fr) {
        console.log(
          `  ${armId.padEnd(17)} | SoloSup=${String(rr.solo_sup_pct).padStart(5)}% SoloVP=${String(rr.solo_vp_prom).padStart(5)} | MPVP=${String(rr.mp_vp_prom).padStart(5)} MP1º=${String(fr.gano_vp_pct).padStart(5)}% Def%=${String(fr.aporte_publico_pct).padStart(5)}% Bombas=${fr.bombas_prom} Mitig=${fr.mitigaciones_prom} | Fric=${String(rr.friccion_prom).padStart(5)} (${rr.delta_friccion_vs_b0_pct}%) Turno=${rr.tiempo_turno_est_seg}s ErrSub=${rr.errores_subopt_prom}`
        );
      }
    }
  }

  console.log('\n--- VEREDICTOS ---');
  for (const v of study.verdicts) {
    console.log(`[${v.impacto}] ${v.hipotesis} -> ${v.metrica_principal} | ${v.recomendacion}`);
  }

  console.log('\nGenerated files in data/experiments/:', fs.readdirSync(EXPERIMENTS_DIR).join(', '));
}
