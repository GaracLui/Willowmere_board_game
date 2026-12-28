import * as XLSX from 'xlsx';
import {
  PlaytestArchivePayload,
  buildMasterCatalogTables,
} from '../data/willowmereSoloPlaytestEngine';
import { PersonaStudyPayload } from '../data/willowmerePersonaSimEngine';
import { ExperimentABPayload } from '../data/willowmereExperimentEngine';
import { BalanceV2Payload } from '../data/willowmereBalanceV2Engine';

export function objectsToCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escapeCell = (val: unknown): string => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes(';')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(',')),
  ];
  return '\uFEFF' + lines.join('\n');
}

function sheetFromObjects(rows: Record<string, unknown>[]): XLSX.WorkSheet {
  const ws = XLSX.utils.json_to_sheet(rows);
  if (rows.length > 0) {
    const headers = Object.keys(rows[0]);
    ws['!cols'] = headers.map((h) => {
      let maxLen = h.length;
      for (const r of rows.slice(0, 80)) {
        const len = String(r[h] ?? '').length;
        if (len > maxLen) maxLen = len;
      }
      return { wch: Math.min(48, Math.max(11, maxLen + 2)) };
    });
  }
  return ws;
}

export function buildPlaytestsWorkbook(archive: PlaytestArchivePayload): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  // Tab 1: Executive Comparison across all sessions
  const summaryRows = archive.sessions.map((s) => ({ ...s.summary }));
  XLSX.utils.book_append_sheet(wb, sheetFromObjects(summaryRows), 'Comparativa_Sesiones');

  // One dedicated sheet/tab per playtest session!
  const usedNames = new Set<string>(['Comparativa_Sesiones', 'Detalle_Rondas']);
  for (const session of archive.sessions) {
    let tabName = (session.summary.sheet_name || session.summary.session_id)
      .replace(/[\\/?*[\]:]/g, '_')
      .slice(0, 31);
    let suffix = 2;
    while (usedNames.has(tabName)) {
      const base = tabName.slice(0, 28);
      tabName = `${base}_${suffix}`;
      suffix += 1;
    }
    usedNames.add(tabName);
    const gameRows = session.games.map((g) => ({ ...g }));
    XLSX.utils.book_append_sheet(wb, sheetFromObjects(gameRows), tabName);
  }

  // Last Tab: Round-by-round telemetry sample
  const allRounds = archive.sessions.flatMap((s) => s.sampleRounds.map((r) => ({ ...r })));
  XLSX.utils.book_append_sheet(wb, sheetFromObjects(allRounds), 'Detalle_Rondas');

  return wb;
}

export function buildCatalogWorkbook(): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();
  const cat = buildMasterCatalogTables();

  XLSX.utils.book_append_sheet(wb, sheetFromObjects(cat.distritoResumen), 'Resumen_Distritos');
  XLSX.utils.book_append_sheet(wb, sheetFromObjects(cat.distritoRows), 'Cartas_Distrito');
  XLSX.utils.book_append_sheet(wb, sheetFromObjects(cat.monumentoRows), 'Monumentos_12');
  XLSX.utils.book_append_sheet(wb, sheetFromObjects(cat.eventoRows), 'Eventos_Marea');
  XLSX.utils.book_append_sheet(wb, sheetFromObjects(cat.planoRows), 'Planos_26');
  XLSX.utils.book_append_sheet(wb, sheetFromObjects(cat.gremioRows), 'Gremios_Hitos');
  XLSX.utils.book_append_sheet(wb, sheetFromObjects(cat.nodoRows), 'Nodos_Tablero_1a5J');

  return wb;
}

export function buildPersonasWorkbook(study: PersonaStudyPayload): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.summaryRows.map((r) => ({ ...r }))),
    'Resumen_8_Roles'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.insights.map((r) => ({ ...r }))),
    'Ocho_Puntos_Clave'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.soloRows.map((r) => ({ ...r }))),
    'Solitario_2_Detalle'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.multiplayerRows.map((r) => ({ ...r }))),
    'Mesas_2a4J_Jugadores'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.guildMatrixRows.map((r) => ({ ...r }))),
    'Matriz_Gremio_Rol'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.profiles.map((r) => ({ ...r }))),
    'Parametros_Roles'
  );

  return wb;
}

export function buildExperimentsWorkbook(study: ExperimentABPayload): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.summaryRows.map((r) => ({ ...r }))),
    'Resumen_7_Brazos'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.freeRiderRows.map((r) => ({ ...r }))),
    'Brecha_FreeRider_2a4J'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.roleImpactRows.map((r) => ({ ...r }))),
    'Impacto_Por_Rol'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.soloRankRows.map((r) => ({ ...r }))),
    'Rangos_Solitario_Hitos'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.verdicts.map((r) => ({ ...r }))),
    'Veredicto_Hipotesis'
  );

  return wb;
}

export function buildBalanceV2Workbook(study: BalanceV2Payload): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.packageSummary.map((r) => ({ ...r }))),
    'Resumen_Paquetes'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.p1Rows.map((r) => ({ ...r }))),
    'P1_FreeRider_Relativo'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.p2RankLadders.map((r) => ({ ...r }))),
    'P2_Rangos_Solitario'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.p3OverflowRows.map((r) => ({ ...r }))),
    'P3_Tope10_Calidez'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.p4GuildRows.map((r) => ({ ...r }))),
    'P4_Gremios_H9'
  );
  XLSX.utils.book_append_sheet(
    wb,
    sheetFromObjects(study.p5TensionRows.map((r) => ({ ...r }))),
    'P5_Tension_2a4J'
  );

  return wb;
}

export function downloadWorkbookBrowser(wb: XLSX.WorkBook, filename: string) {
  XLSX.writeFile(wb, filename);
}

export function downloadCsvBrowser(csvContent: string, filename: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
