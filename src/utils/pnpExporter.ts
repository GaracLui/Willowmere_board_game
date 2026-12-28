import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BoardTheme, GUILDS } from '../data/willowmereBoardData';
import { PaletteMode } from '../data/accessibilityPalette';
import { PaletteModeProvider } from '../components/accessibility/PaletteContext';
import { WillowmereCard } from '../data/willowmereCardsData';
import {
  WILLOWMERE_COPYRIGHT_SHORT,
  WILLOWMERE_LEGAL_NOTICE_TXT,
} from '../data/willowmereLegalData';
import { RULEBOOK_PAGES } from '../data/willowmereRulesData';
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  BoardSplitMode,
  CardGridPrintSheetSVG,
  CentralBoardPrintTileSVG,
  DEFAULT_PLAYER_AID_SETS,
  GuildBoardPrintSheetSVG,
  MAX_PLAYER_AID_SETS,
  MIN_PLAYER_AID_SETS,
  PlayerAidTarotPrintSheetSVG,
  RulebookPrintSheetSVG,
  buildCardPrintSheets,
  getCentralBoardTileSpecs,
} from '../components/print/PrintSheets';
import {
  SVG_FONT_STYLE,
  ZipEntryInput,
  computeAssetDimensions,
  createStoredZipBlob,
  svgMarkupToPngBlob,
} from './ttsBundleExporter';

export type PnpDpiPreset = 150 | 300;

export interface PnpExportConfig {
  boardSplitMode: BoardSplitMode;
  theme: BoardTheme;
  showEnClaro: boolean;
  showCutMarks: boolean;
  includeCentral: boolean;
  includeGuilds: boolean;
  includeCards: boolean;
  includeCardBacks: boolean;
  includeManual: boolean;
  includePlayerAid?: boolean;
  playerAidSets?: number;
  dpiPreset: PnpDpiPreset;
  paletteMode?: PaletteMode;
}

export function resolvePlayerAidSetCount(config: PnpExportConfig): number {
  const raw = config.playerAidSets ?? DEFAULT_PLAYER_AID_SETS;
  return Math.max(MIN_PLAYER_AID_SETS, Math.min(MAX_PLAYER_AID_SETS, Math.round(raw)));
}

function renderWithPalette(
  element: React.ReactElement,
  paletteMode: PaletteMode = 'standard'
): string {
  return renderToStaticMarkup(
    React.createElement(PaletteModeProvider, { mode: paletteMode, children: element })
  );
}

interface ExportedSheetHtmlItem {
  relPath: string;
  label: string;
}

function finalizePrintSvgMarkup(
  rawMarkup: string,
  widthPx: number,
  heightPx: number,
  viewBoxW: number,
  viewBoxH: number
): string {
  let xml = rawMarkup.trim();
  xml = xml.replace(/<svg\b([^>]*)>/, (_match, attrs: string) => {
    const cleaned = attrs
      .replace(/\s+class="[^"]*"/g, '')
      .replace(/\s+width="[^"]*"/g, '')
      .replace(/\s+height="[^"]*"/g, '')
      .replace(/\s+viewBox="[^"]*"/g, '')
      .replace(/\s+xmlns="[^"]*"/g, '');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${widthPx}" height="${heightPx}" viewBox="0 0 ${viewBoxW} ${viewBoxH}"${cleaned}><defs><style>${SVG_FONT_STYLE}</style></defs>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n${xml}`;
}

export function getPrintSheetSummary(
  cards: WillowmereCard[],
  config: PnpExportConfig
): {
  centralPages: number;
  guildPages: number;
  cardFrontPages: number;
  cardBackPages: number;
  manualPages: number;
  playerAidPages: number;
  totalPages: number;
} {
  const centralPages = config.includeCentral ? 4 : 0;
  const guildPages = config.includeGuilds ? GUILDS.length : 0;
  const cardSheets = buildCardPrintSheets(cards).length;
  const cardFrontPages = config.includeCards ? cardSheets : 0;
  const cardBackPages = config.includeCards && config.includeCardBacks ? cardSheets : 0;
  const manualPages = config.includeManual ? RULEBOOK_PAGES.length : 0;
  const playerAidPages =
    config.includePlayerAid !== false ? resolvePlayerAidSetCount(config) : 0;
  return {
    centralPages,
    guildPages,
    cardFrontPages,
    cardBackPages,
    manualPages,
    playerAidPages,
    totalPages:
      centralPages + guildPages + cardFrontPages + cardBackPages + manualPages + playerAidPages,
  };
}

function buildPrintableHtmlDocument(
  sheets: ExportedSheetHtmlItem[],
  config: PnpExportConfig
): string {
  const pageBlocks = sheets
    .map(
      (s) =>
        `  <section class="sheet a4-portrait">\n    <img src="${s.relPath}" alt="${s.label}" />\n  </section>`
    )
    .join('\n');

  const posterHint =
    config.includeCentral && config.boardSplitMode === 'poster'
      ? ' · Incluye tablero_central_combinado_572x210mm.png aparte para plotter.'
      : '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Willowmere: El Valle de los Sauces — Print &amp; Play A4 Vertical</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #0f172a;
      color: #f8fafc;
      padding: 20px;
    }
    .toolbar {
      max-width: 960px;
      margin: 0 auto 20px auto;
      padding: 16px 20px;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }
    .toolbar h1 { font-size: 16px; margin-bottom: 4px; }
    .toolbar p { font-size: 12px; color: #cbd5e1; }
    .toolbar button {
      background: #67c6e3;
      color: #071420;
      border: none;
      padding: 10px 16px;
      font-weight: 700;
      font-size: 13px;
      border-radius: 6px;
      cursor: pointer;
    }
    .sheet {
      margin: 0 auto 20px auto;
      background: #ffffff;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
      overflow: hidden;
    }
    .sheet.a4-portrait { width: 210mm; height: 297mm; }
    .sheet img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    @page { size: A4 portrait; margin: 0; }
    @page a4-portrait { size: A4 portrait; margin: 0; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet {
        margin: 0;
        box-shadow: none;
        break-after: page;
        page-break-after: always;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .sheet:last-child { break-after: auto; page-break-after: auto; }
      .sheet.a4-portrait { page: a4-portrait; width: 210mm; height: 297mm; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>
      <h1>Willowmere: El Valle de los Sauces — Pack Print &amp; Play A4 Vertical</h1>
      <p>Todas las hojas están en A4 Vertical (210×297 mm; cada tablero central ocupa 2 hojas A4 a escala 1.33× y cada gremio 1 hoja rotada 90°) · Total: ${sheets.length} páginas · Configura tu impresora en Vertical y Escala 100 %.${posterHint}</p>
    </div>
    <button onclick="window.print()">Imprimir / Guardar PDF</button>
  </div>
${pageBlocks}
</body>
</html>
`;
}

export async function exportPnpZipPack(
  cards: WillowmereCard[],
  config: PnpExportConfig,
  onProgress?: (pct: number, label: string) => void
): Promise<Blob> {
  const encoder = new TextEncoder();
  const entries: ZipEntryInput[] = [];
  const htmlSheets: ExportedSheetHtmlItem[] = [];
  const bgColor = config.theme === 'blueprint' ? '#071420' : '#FFFFFF';
  const dpi = config.dpiPreset;

  const summary = getPrintSheetSummary(cards, config);
  const extraPosterStep = config.includeCentral && config.boardSplitMode === 'poster' ? 1 : 0;
  const totalSteps = Math.max(1, summary.totalPages + extraPosterStep + 2);
  let step = 0;
  const tick = (label: string) => {
    step += 1;
    if (onProgress) {
      onProgress(Math.min(99, Math.round((step / totalSteps) * 100)), label);
    }
  };

  // 1. Central Board (4 A4 Portrait halves: 2 per board at 1.33× scale + optional standalone 572x210mm poster PNG)
  if (config.includeCentral) {
    const a4Wpx = Math.round((A4_WIDTH_MM * dpi) / 25.4);
    const a4Hpx = Math.round((A4_HEIGHT_MM * dpi) / 25.4);
    const portraitTiles = getCentralBoardTileSpecs('two-a4');

    const tileFileMap: Record<string, string> = {
      'districts-left': '01_Tablero_Central/01a_distritos_marea_izq_A4.png',
      'districts-right': '01_Tablero_Central/01b_distritos_marea_der_A4.png',
      'actions-left': '01_Tablero_Central/02a_acciones_rondas_izq_A4.png',
      'actions-right': '01_Tablero_Central/02b_acciones_rondas_der_A4.png',
    };

    for (let i = 0; i < portraitTiles.length; i += 1) {
      const tile = portraitTiles[i];
      tick(
        `Renderizando Tablero Central ${tile.label} en A4 Vertical (${a4Wpx} × ${a4Hpx} px · ${dpi} DPI)...`
      );
      const raw = renderWithPalette(
        React.createElement(CentralBoardPrintTileSVG, {
          tile,
          theme: config.theme,
          showCutMarks: config.showCutMarks,
          patternPrefix: `zip-central-${tile.id}`,
        }),
        config.paletteMode
      );
      const markup = finalizePrintSvgMarkup(
        raw,
        a4Wpx,
        a4Hpx,
        A4_WIDTH_MM,
        A4_HEIGHT_MM
      );
      const pngBlob = await svgMarkupToPngBlob(markup, a4Wpx, a4Hpx, bgColor, dpi);
      const relPath = tileFileMap[tile.id] || `01_Tablero_Central/${tile.id}_A4.png`;
      entries.push({
        path: relPath,
        data: new Uint8Array(await pngBlob.arrayBuffer()),
      });
      htmlSheets.push({
        relPath,
        label: `Tablero Central ${tile.label}`,
      });
    }

    if (config.boardSplitMode === 'poster') {
      const posterTile = getCentralBoardTileSpecs('poster')[0];
      const dims = computeAssetDimensions(
        posterTile.sheetWidthMm,
        posterTile.sheetHeightMm,
        dpi === 300 ? 300 : 160
      );
      tick(
        `Renderizando Poster Combinado ${dims.widthPx} × ${dims.heightPx} px (${dims.effectiveDpi} DPI)...`
      );
      const rawPoster = renderWithPalette(
        React.createElement(CentralBoardPrintTileSVG, {
          tile: posterTile,
          theme: config.theme,
          showCutMarks: config.showCutMarks,
          patternPrefix: 'zip-central-poster',
        }),
        config.paletteMode
      );
      const posterMarkup = finalizePrintSvgMarkup(
        rawPoster,
        dims.widthPx,
        dims.heightPx,
        posterTile.sheetWidthMm,
        posterTile.sheetHeightMm
      );
      const posterBlob = await svgMarkupToPngBlob(
        posterMarkup,
        dims.widthPx,
        dims.heightPx,
        bgColor,
        dims.effectiveDpi
      );
      entries.push({
        path: '01_Tablero_Central/tablero_central_combinado_572x210mm.png',
        data: new Uint8Array(await posterBlob.arrayBuffer()),
      });
    }
  }

  // 2. 5 Guild Boards (each rotated 90° on A4 Vertical 210 x 297 mm)
  if (config.includeGuilds) {
    const wPx = Math.round((A4_WIDTH_MM * dpi) / 25.4);
    const hPx = Math.round((A4_HEIGHT_MM * dpi) / 25.4);
    for (let i = 0; i < GUILDS.length; i += 1) {
      const guild = GUILDS[i];
      tick(`Renderizando Tablero de Gremio: ${guild.name} en A4 Vertical (${dpi} DPI)...`);
      const raw = renderWithPalette(
        React.createElement(GuildBoardPrintSheetSVG, {
          guildId: guild.id,
          theme: config.theme,
          showCutMarks: config.showCutMarks,
          patternPrefix: `zip-guild-${guild.id}`,
          rotatedPortrait: true,
        }),
        config.paletteMode
      );
      const markup = finalizePrintSvgMarkup(raw, wPx, hPx, A4_WIDTH_MM, A4_HEIGHT_MM);
      const pngBlob = await svgMarkupToPngBlob(markup, wPx, hPx, bgColor, dpi);
      const relPath = `02_Tableros_Gremio/${String(i + 1).padStart(2, '0')}_gremio_${guild.id}_A4.png`;
      entries.push({
        path: relPath,
        data: new Uint8Array(await pngBlob.arrayBuffer()),
      });
      htmlSheets.push({
        relPath,
        label: `Tablero de Gremio ${guild.name}`,
      });
    }
  }

  // 3. 114 Poker Cards in 3x3 A4 Portrait sheets (+ optional mirrored duplex backs)
  if (config.includeCards) {
    const cardSheets = buildCardPrintSheets(cards);
    const wPx = Math.round((A4_WIDTH_MM * dpi) / 25.4);
    const hPx = Math.round((A4_HEIGHT_MM * dpi) / 25.4);

    for (const sheet of cardSheets) {
      const idxStr = String(sheet.sheetIndex).padStart(2, '0');
      tick(
        `Renderizando Cartas Anverso ${sheet.sheetIndex}/${sheet.totalSheets} (${dpi} DPI)...`
      );
      const rawFront = renderWithPalette(
        React.createElement(CardGridPrintSheetSVG, {
          sheet,
          side: 'front',
          theme: config.theme,
          showEnClaro: config.showEnClaro,
          showCutMarks: config.showCutMarks,
        }),
        config.paletteMode
      );
      const frontMarkup = finalizePrintSvgMarkup(
        rawFront,
        wPx,
        hPx,
        A4_WIDTH_MM,
        A4_HEIGHT_MM
      );
      const frontBlob = await svgMarkupToPngBlob(frontMarkup, wPx, hPx, bgColor, dpi);
      const frontRelPath = `03_Cartas_114_A4/hoja_${idxStr}_anverso.png`;
      entries.push({
        path: frontRelPath,
        data: new Uint8Array(await frontBlob.arrayBuffer()),
      });
      htmlSheets.push({
        relPath: frontRelPath,
        label: `Cartas Hoja ${sheet.sheetIndex} Anverso`,
      });

      if (config.includeCardBacks) {
        tick(
          `Renderizando Cartas Dorso ${sheet.sheetIndex}/${sheet.totalSheets} (${dpi} DPI)...`
        );
        const rawBack = renderWithPalette(
          React.createElement(CardGridPrintSheetSVG, {
            sheet,
            side: 'back',
            theme: config.theme,
            showEnClaro: config.showEnClaro,
            showCutMarks: config.showCutMarks,
          }),
          config.paletteMode
        );
        const backMarkup = finalizePrintSvgMarkup(
          rawBack,
          wPx,
          hPx,
          A4_WIDTH_MM,
          A4_HEIGHT_MM
        );
        const backBlob = await svgMarkupToPngBlob(backMarkup, wPx, hPx, bgColor, dpi);
        const backRelPath = `03_Cartas_114_A4/hoja_${idxStr}_dorso_espejado.png`;
        entries.push({
          path: backRelPath,
          data: new Uint8Array(await backBlob.arrayBuffer()),
        });
        htmlSheets.push({
          relPath: backRelPath,
          label: `Cartas Hoja ${sheet.sheetIndex} Dorso`,
        });
      }
    }
  }

  // 4. Illustrated Manual Pages (A4 Portrait)
  if (config.includeManual) {
    const wPx = Math.round((A4_WIDTH_MM * dpi) / 25.4);
    const hPx = Math.round((A4_HEIGHT_MM * dpi) / 25.4);

    for (const page of RULEBOOK_PAGES) {
      tick(
        `Renderizando Manual Pág. ${page.pageNumber}/${RULEBOOK_PAGES.length} (${dpi} DPI)...`
      );
      const rawPage = renderWithPalette(
        React.createElement(RulebookPrintSheetSVG, {
          page,
          totalPages: RULEBOOK_PAGES.length,
        }),
        config.paletteMode
      );
      const pageMarkup = finalizePrintSvgMarkup(
        rawPage,
        wPx,
        hPx,
        A4_WIDTH_MM,
        A4_HEIGHT_MM
      );
      const pageBlob = await svgMarkupToPngBlob(pageMarkup, wPx, hPx, '#FFFFFF', dpi);
      const relPath = `04_Manual_A4/manual_pag_${String(page.pageNumber).padStart(2, '0')}.png`;
      entries.push({
        path: relPath,
        data: new Uint8Array(await pageBlob.arrayBuffer()),
      });
      htmlSheets.push({
        relPath,
        label: `Manual Página ${page.pageNumber}`,
      });
    }
  }

  // 5. Tarot Player Aid Sheets (single-sided 4-up A4 Portrait per player set)
  if (config.includePlayerAid !== false) {
    const aidSets = resolvePlayerAidSetCount(config);
    const wPx = Math.round((A4_WIDTH_MM * dpi) / 25.4);
    const hPx = Math.round((A4_HEIGHT_MM * dpi) / 25.4);

    for (let setIdx = 1; setIdx <= aidSets; setIdx += 1) {
      tick(`Renderizando Ayudas Tarot Set ${setIdx}/${aidSets} (${dpi} DPI)...`);
      const rawAid = renderWithPalette(
        React.createElement(PlayerAidTarotPrintSheetSVG, {
          setIndex: setIdx,
          totalSets: aidSets,
          showCutMarks: config.showCutMarks,
          clipPrefix: `zip-aid-${setIdx}`,
        }),
        config.paletteMode
      );
      const aidMarkup = finalizePrintSvgMarkup(
        rawAid,
        wPx,
        hPx,
        A4_WIDTH_MM,
        A4_HEIGHT_MM
      );
      const aidBlob = await svgMarkupToPngBlob(aidMarkup, wPx, hPx, '#FFFFFF', dpi);
      const relPath = `05_Ayudas_Tarot_A4/ayuda_set_${String(setIdx).padStart(2, '0')}_tarot.png`;
      entries.push({
        path: relPath,
        data: new Uint8Array(await aidBlob.arrayBuffer()),
      });
      htmlSheets.push({
        relPath,
        label: `Cartas de Ayuda Tarot — Set ${setIdx}/${aidSets}`,
      });
    }
  }

  tick('Generando Imprimir_A4.html y guías de montaje...');
  entries.push({
    path: 'Imprimir_A4.html',
    data: encoder.encode(buildPrintableHtmlDocument(htmlSheets, config)),
  });

  const readmeText =
    `WILLOWMERE: EL VALLE DE LOS SAUCES — PACK PRINT & PLAY A4 VERTICAL (${dpi} DPI)\n` +
    `${WILLOWMERE_COPYRIGHT_SHORT}\n` +
    '===============================================================================\n\n' +
    'INSTRUCCIONES DE IMPRESIÓN (A4 VERTICAL UNIFORME · ESCALA 100 %):\n' +
    '  1. Descomprime esta carpeta y abre "Imprimir_A4.html" en Chrome, Firefox o Edge\n' +
    '     para imprimir o guardar un único PDF multipágina con todas las hojas en\n' +
    '     orientación A4 Vertical (210 × 297 mm) sin errores de formato.\n' +
    '  2. IMPORTANTE: En el diálogo de impresión, deja Orientación = Vertical y\n' +
    '     Escala = 100 % / Tamaño real (desactiva "Ajustar a página").\n' +
    '  3. Usa la regla de calibración impresa (50 mm / 100 mm) para confirmar que la\n' +
    '     escala física es exacta antes de recortar.\n\n' +
    'MONTAJE DEL TABLERO CENTRAL (2× A4 POR TABLERO · 1.33× ESCALA) Y GREMIOS:\n' +
    '  • Cada tablero central se imprime en 2 hojas A4 Verticales (Izq. + Der.) que se\n' +
    '    pegan por la solapa de 5 mm formando un tablero de ~373 × 280 mm (+33 % más grande\n' +
    '    y legible en mesa). Alinea los 3 triángulos de registro sobre la línea punteada:\n' +
    '    - 01a_distritos_marea_izq_A4.png + 01b_distritos_marea_der_A4.png\n' +
    '    - 02a_acciones_rondas_izq_A4.png + 02b_acciones_rondas_der_A4.png\n' +
    '  • Los 5 Tableros de Gremio se imprimen en 1 hoja A4 Vertical c/u (rot. 90°, 1:1):\n' +
    '    - 02_Tableros_Gremio/*.png  : 5 Tableros de Gremio (280 × 210 mm c/u)\n' +
    (config.boardSplitMode === 'poster'
      ? '  • Además se incluye "tablero_central_combinado_572x210mm.png" suelto para plotter/imprenta.\n'
      : '') +
    `\nIMPRESIÓN DEL MANUAL ILUSTRADO (${RULEBOOK_PAGES.length} PÁGS. A4 EN PAPEL BLANCO · COLOR):\n` +
    '  • Papel blanco puro (#FFFFFF), texto oscuro nítido (~11 pt), emojis al 135 %,\n' +
    '    encabezados semánticos a color e iconos del juego a todo color.\n\n' +
    'IMPRESIÓN DÚPLEX DE CARTAS (114 CARTAS · 63 × 88 mm):\n' +
    '  • Las hojas de dorso están espejadas horizontalmente (columna izquierda ↔ derecha)\n' +
    '    para coincidir exactamente al imprimir a doble cara volteando por el borde largo.\n\n' +
    `RESUMEN DEL PAQUETE A4 VERTICAL (${summary.totalPages} páginas en PDF/HTML):\n` +
    `  - 01_Tablero_Central/ : ${summary.centralPages} hojas A4 Verticales (2 por tablero · 1.33×)${config.boardSplitMode === 'poster' ? ' + 1 PNG Poster 572×210 mm' : ''}\n` +
    `  - 02_Tableros_Gremio/ : ${summary.guildPages} hojas A4 Verticales (1 por gremio · rot. 90°)\n` +
    `  - 03_Cartas_114_A4/   : ${summary.cardFrontPages} anversos + ${summary.cardBackPages} dorsos A4 Vertical\n` +
    `  - 04_Manual_A4/       : ${summary.manualPages} páginas A4 Vertical (papel blanco + color semántico)\n` +
    `  - 05_Ayudas_Tarot_A4/ : ${summary.playerAidPages} hojas A4 Verticales (4 caras 70×120 mm por set, 1 sola cara)\n`;

  entries.push({
    path: 'LEEME_IMPRESION.txt',
    data: encoder.encode(readmeText),
  });

  entries.push({
    path: 'LEGAL_AND_COPYRIGHT.txt',
    data: encoder.encode(WILLOWMERE_LEGAL_NOTICE_TXT),
  });

  const zipBlob = createStoredZipBlob(entries);
  if (onProgress) onProgress(100, 'Pack Print & Play A4 (.zip) generado');
  return zipBlob;
}
