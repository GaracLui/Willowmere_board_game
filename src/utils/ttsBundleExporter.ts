import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  BoardLayers,
  BoardTheme,
  DISTRICTS,
  DistrictId,
  GUILD_BOARD_HEIGHT_MM,
  GUILD_BOARD_WIDTH_MM,
  GUILDS,
  GuildId,
  POKER_CARD_HEIGHT_MM,
  POKER_CARD_WIDTH_MM,
  SPLIT_BOARD_HEIGHT_MM,
  SPLIT_BOARD_WIDTH_MM,
  TAROT_CARD_HEIGHT_MM,
  TAROT_CARD_WIDTH_MM,
} from '../data/willowmereBoardData';
import {
  DeckType,
  DistritoCard,
  EventoCard,
  MonumentoCard,
  PlanoCard,
  WillowmereCard,
  exportDeckToCsv,
} from '../data/willowmereCardsData';
import {
  WILLOWMERE_COPYRIGHT_SHORT,
  WILLOWMERE_LEGAL_NOTICE_TXT,
} from '../data/willowmereLegalData';
import {
  PLAYER_AID_CARDS,
  PlayerAidSideId,
  RULEBOOK_PAGES,
  RulebookPageSpec,
  TTS_RULES_NOTEBOOK_TABS_FULL,
  WILLOWMERE_RULES_MARKDOWN,
} from '../data/willowmereRulesData';
import { PaletteMode } from '../data/accessibilityPalette';
import { PaletteModeProvider } from '../components/accessibility/PaletteContext';
import { CardContent } from '../components/cards/CardSVG';
import { ALL_CARD_BACKS, CardBackSpec, CardBackSVG } from '../components/cards/CardBackSVG';
import { DistrictsTideBoardSVG } from '../components/board/DistrictsTideBoardSVG';
import { ActionsRoundsBoardSVG } from '../components/board/ActionsRoundsBoardSVG';
import { GuildBoardSVG } from '../components/board/GuildBoardSVG';
import {
  RULEBOOK_PAGE_HEIGHT_MM,
  RULEBOOK_PAGE_WIDTH_MM,
  RulebookPageSVG,
} from '../components/rules/RulebookPageSVG';
import { PlayerAidCardSVG } from '../components/rules/PlayerAidCardSVG';
import {
  TTS_ICON_SIZE_PX,
  WELCOME_PLACARD_HEIGHT_MM,
  WELCOME_PLACARD_WIDTH_MM,
  WillowmereCrestSVG,
} from '../components/rules/WillowmereCrestSVG';

export type TtsDpiPreset = 160 | 225 | 300;

export const MAX_TTS_TEXTURE_PX = 4000;
export const DEFAULT_TTS_DPI: TtsDpiPreset = 300;
export const TTS_CELL_WIDTH_PX = 744;
export const TTS_CELL_HEIGHT_PX = 1039;
export const TTS_SHEET_COLS = 5;

export interface ComputedAssetDimensions {
  widthPx: number;
  heightPx: number;
  effectiveDpi: number;
}

export interface TtsExportDimensions {
  targetDpi: TtsDpiPreset;
  card: ComputedAssetDimensions;
  playerAid: ComputedAssetDimensions;
  guildBoard: ComputedAssetDimensions;
  rulebookPage: ComputedAssetDimensions;
  welcomePlacard: ComputedAssetDimensions;
  centralBoard: ComputedAssetDimensions;
}

export function computeAssetDimensions(
  widthMm: number,
  heightMm: number,
  targetDpi: TtsDpiPreset,
  maxPx = MAX_TTS_TEXTURE_PX
): ComputedAssetDimensions {
  const rawW = Math.round((widthMm * targetDpi) / 25.4);
  const rawH = Math.round((heightMm * targetDpi) / 25.4);
  if (rawW <= maxPx && rawH <= maxPx) {
    return {
      widthPx: rawW,
      heightPx: rawH,
      effectiveDpi: targetDpi,
    };
  }
  const scale = Math.min(maxPx / rawW, maxPx / rawH);
  const widthPx = Math.round(rawW * scale);
  const heightPx = Math.round(rawH * scale);
  const effectiveDpi = Math.round((widthPx * 25.4) / widthMm);
  return {
    widthPx,
    heightPx,
    effectiveDpi,
  };
}

export function getTtsExportDimensions(
  targetDpi: TtsDpiPreset = DEFAULT_TTS_DPI
): TtsExportDimensions {
  const card = computeAssetDimensions(POKER_CARD_WIDTH_MM, POKER_CARD_HEIGHT_MM, targetDpi);
  return {
    targetDpi,
    card,
    playerAid: computeAssetDimensions(TAROT_CARD_WIDTH_MM, TAROT_CARD_HEIGHT_MM, targetDpi),
    guildBoard: computeAssetDimensions(GUILD_BOARD_WIDTH_MM, GUILD_BOARD_HEIGHT_MM, targetDpi),
    rulebookPage: computeAssetDimensions(RULEBOOK_PAGE_WIDTH_MM, RULEBOOK_PAGE_HEIGHT_MM, targetDpi),
    welcomePlacard: computeAssetDimensions(
      WELCOME_PLACARD_WIDTH_MM,
      WELCOME_PLACARD_HEIGHT_MM,
      targetDpi
    ),
    centralBoard: computeAssetDimensions(SPLIT_BOARD_WIDTH_MM, SPLIT_BOARD_HEIGHT_MM, targetDpi),
  };
}

export interface TtsDeckSheetChunk {
  chunkIndex: number;
  faceRelPath: string;
  cards: WillowmereCard[];
  cols: number;
  rows: number;
  widthPx: number;
  heightPx: number;
  deckSlotIndex: number;
}

export interface TtsDeckSheetSpec {
  id: string;
  deckType: DeckType;
  districtId?: DistrictId;
  title: string;
  nickname: string;
  faceRelPath: string;
  backRelPath: string;
  backSpec: CardBackSpec;
  cards: WillowmereCard[];
  cellWidthPx: number;
  cellHeightPx: number;
  effectiveDpi: number;
  chunks: TtsDeckSheetChunk[];
  cols: number;
  rows: number;
  widthPx: number;
  heightPx: number;
  deckSlotIndex: number;
}

export type TtsAssetMode = 'linux' | 'windows' | 'macos' | 'https';

export function detectDefaultTtsAssetMode(): Exclude<TtsAssetMode, 'https'> {
  if (typeof navigator !== 'undefined') {
    const ua = `${navigator.platform || ''} ${navigator.userAgent || ''}`.toLowerCase();
    if (ua.includes('mac')) return 'macos';
    if (ua.includes('win')) return 'windows';
    if (ua.includes('linux') || ua.includes('x11')) return 'linux';
  }
  return 'linux';
}

export function getDefaultLocalPathForMode(mode: TtsAssetMode): string {
  if (mode === 'windows') return 'C:\\Willowmere_TTS\\';
  if (mode === 'macos') return '/Users/usuario/Willowmere_TTS/';
  return '/home/usuario/Willowmere_TTS/';
}

export interface TtsBundleConfig {
  baseUrl: string;
  assetMode?: TtsAssetMode;
  localPath?: string;
  rulesPdfUrl: string;
  theme: BoardTheme;
  showEnClaro: boolean;
  includeBoardsInJson: boolean;
  includeRulesInTable?: boolean;
  dpiPreset?: TtsDpiPreset;
  paletteMode?: PaletteMode;
}

// ---- CRC32 + PNG Physical DPI (pHYs) Metadata Injector ----

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function injectPngDpiMetadata(pngBytes: Uint8Array, dpi: number): Uint8Array {
  // Verify PNG signature + IHDR chunk ending at byte 33
  if (
    pngBytes.length < 33 ||
    pngBytes[0] !== 0x89 ||
    pngBytes[1] !== 0x50 ||
    pngBytes[2] !== 0x4e ||
    pngBytes[3] !== 0x47 ||
    pngBytes[12] !== 0x49 ||
    pngBytes[13] !== 0x48 ||
    pngBytes[14] !== 0x44 ||
    pngBytes[15] !== 0x52
  ) {
    return pngBytes;
  }

  const ppm = Math.max(1, Math.round(dpi / 0.0254));
  const physChunk = new Uint8Array(21);
  const view = new DataView(physChunk.buffer);
  view.setUint32(0, 9, false);
  physChunk[4] = 0x70; // p
  physChunk[5] = 0x48; // H
  physChunk[6] = 0x59; // Y
  physChunk[7] = 0x73; // s
  view.setUint32(8, ppm, false);
  view.setUint32(12, ppm, false);
  physChunk[16] = 1; // unit: meter
  view.setUint32(17, crc32(physChunk.subarray(4, 17)), false);

  const out = new Uint8Array(pngBytes.length + physChunk.length);
  out.set(pngBytes.subarray(0, 33), 0);
  out.set(physChunk, 33);
  out.set(pngBytes.subarray(33), 33 + physChunk.length);
  return out;
}

async function applyDpiToPngBlob(blob: Blob, dpi?: number): Promise<Blob> {
  if (!dpi || dpi <= 0) return blob;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const patched = injectPngDpiMetadata(bytes, dpi);
  return new Blob([new Uint8Array(patched)], { type: 'image/png' });
}

export const SVG_FONT_STYLE = `
  .font-display { font-family: 'Barlow Condensed', 'Arial Narrow', 'Helvetica Neue', Arial, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif; }
  .font-sans { font-family: 'Plus Jakarta Sans', 'Helvetica Neue', Arial, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif; }
  .font-mono { font-family: 'JetBrains Mono', 'Courier New', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', monospace; }
`;

function injectSvgAttributes(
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

function renderWithPalette(
  element: React.ReactElement,
  paletteMode: PaletteMode = 'standard'
): string {
  return renderToStaticMarkup(
    React.createElement(PaletteModeProvider, { mode: paletteMode, children: element })
  );
}

export function renderCardFrontSvgMarkup(
  card: WillowmereCard,
  theme: BoardTheme,
  showEnClaro: boolean,
  widthPx = TTS_CELL_WIDTH_PX,
  heightPx = TTS_CELL_HEIGHT_PX,
  paletteMode: PaletteMode = 'standard'
): string {
  const inner = renderWithPalette(
    React.createElement(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: widthPx,
        height: heightPx,
        viewBox: `0 0 ${POKER_CARD_WIDTH_MM} ${POKER_CARD_HEIGHT_MM}`,
      },
      React.createElement('defs', null, React.createElement('style', null, SVG_FONT_STYLE)),
      React.createElement(CardContent, { card, theme, showEnClaro })
    ),
    paletteMode
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n${inner}`;
}

export function renderCardBackSvgMarkup(
  back: CardBackSpec,
  theme: BoardTheme,
  widthPx = TTS_CELL_WIDTH_PX,
  heightPx = TTS_CELL_HEIGHT_PX,
  paletteMode: PaletteMode = 'standard'
): string {
  const raw = renderWithPalette(
    React.createElement(CardBackSVG, { back, theme }),
    paletteMode
  );
  return injectSvgAttributes(
    raw,
    widthPx,
    heightPx,
    POKER_CARD_WIDTH_MM,
    POKER_CARD_HEIGHT_MM
  );
}

const CLEAN_TTS_BOARD_LAYERS: BoardLayers = {
  grid: true,
  riverContours: true,
  playerBadges: true,
  dimensions: false,
  cropMarks: false,
  ruleNotes: true,
};

export function renderDistrictsTideBoardSvgMarkup(
  theme: BoardTheme,
  widthPx = 3307,
  heightPx = 2480,
  paletteMode: PaletteMode = 'standard'
): string {
  const emptyDistrictStates = DISTRICTS.reduce(
    (acc, d) => {
      acc[d.id] = { defense: 3, tempDefense: 0, floods: 0 };
      return acc;
    },
    {} as Record<DistrictId, { defense: number; tempDefense: number; floods: number }>
  );

  const raw = renderWithPalette(
    React.createElement(DistrictsTideBoardSVG, {
      theme,
      layers: CLEAN_TTS_BOARD_LAYERS,
      tideLevel: 2,
      districtStates: emptyDistrictStates,
      showPreviewTokens: false,
    }),
    paletteMode
  );
  return injectSvgAttributes(raw, widthPx, heightPx, SPLIT_BOARD_WIDTH_MM, SPLIT_BOARD_HEIGHT_MM);
}

export function renderActionsRoundsBoardSvgMarkup(
  theme: BoardTheme,
  widthPx = 3307,
  heightPx = 2480,
  paletteMode: PaletteMode = 'standard'
): string {
  const raw = renderWithPalette(
    React.createElement(ActionsRoundsBoardSVG, {
      theme,
      layers: CLEAN_TTS_BOARD_LAYERS,
      playerCountFilter: 'all',
      currentRound: 1,
      stormLockD8: null,
      placedMeeples: {},
      showPreviewTokens: false,
    }),
    paletteMode
  );
  return injectSvgAttributes(raw, widthPx, heightPx, SPLIT_BOARD_WIDTH_MM, SPLIT_BOARD_HEIGHT_MM);
}

export function renderGuildBoardSvgMarkup(
  guildId: GuildId,
  theme: BoardTheme,
  widthPx = 3307,
  heightPx = 2480,
  paletteMode: PaletteMode = 'standard'
): string {
  const guild = GUILDS.find((g) => g.id === guildId) || GUILDS[0];
  const raw = renderWithPalette(
    React.createElement(GuildBoardSVG, {
      guildId,
      theme,
      layers: CLEAN_TTS_BOARD_LAYERS,
      state: {
        workersPlaced: [true, true, true, false],
        madera: guild.startingResources.wood,
        coral: guild.startingResources.coral,
        laton: guild.startingResources.brass,
        calidez: guild.startingResources.warmth,
        reputacion: 0,
        indicatorsUsed: 0,
      },
      showPreviewTokens: false,
    }),
    paletteMode
  );
  return injectSvgAttributes(raw, widthPx, heightPx, GUILD_BOARD_WIDTH_MM, GUILD_BOARD_HEIGHT_MM);
}

export function renderRulebookPageSvgMarkup(
  page: RulebookPageSpec,
  widthPx = 2480,
  heightPx = 3508,
  paletteMode: PaletteMode = 'standard'
): string {
  const raw = renderWithPalette(
    React.createElement(RulebookPageSVG, {
      page,
      totalPages: RULEBOOK_PAGES.length,
    }),
    paletteMode
  );
  return injectSvgAttributes(
    raw,
    widthPx,
    heightPx,
    RULEBOOK_PAGE_WIDTH_MM,
    RULEBOOK_PAGE_HEIGHT_MM
  );
}

export function renderPlayerAidSvgMarkup(
  side: PlayerAidSideId | 'front' | 'back',
  widthPx = 827,
  heightPx = 1417,
  paletteMode: PaletteMode = 'standard'
): string {
  const raw = renderWithPalette(
    React.createElement(PlayerAidCardSVG, { side }),
    paletteMode
  );
  return injectSvgAttributes(
    raw,
    widthPx,
    heightPx,
    TAROT_CARD_WIDTH_MM,
    TAROT_CARD_HEIGHT_MM
  );
}

export function renderWillowmereIconSvgMarkup(sizePx = TTS_ICON_SIZE_PX): string {
  const raw = renderToStaticMarkup(
    React.createElement(WillowmereCrestSVG, { variant: 'icon' })
  );
  return injectSvgAttributes(raw, sizePx, sizePx, TTS_ICON_SIZE_PX, TTS_ICON_SIZE_PX);
}

export function renderWelcomePlacardSvgMarkup(
  widthPx = 1654,
  heightPx = 1063
): string {
  const raw = renderToStaticMarkup(
    React.createElement(WillowmereCrestSVG, { variant: 'placard' })
  );
  return injectSvgAttributes(
    raw,
    widthPx,
    heightPx,
    WELCOME_PLACARD_WIDTH_MM,
    WELCOME_PLACARD_HEIGHT_MM
  );
}

export function loadImageFromSvgMarkup(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function svgMarkupToPngBlob(
  svgMarkup: string,
  widthPx: number,
  heightPx: number,
  bgColor = '#071420',
  dpi?: number
): Promise<Blob> {
  const img = await loadImageFromSvgMarkup(svgMarkup);
  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo inicializar el contexto Canvas 2D.');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, widthPx, heightPx);
  ctx.drawImage(img, 0, 0, widthPx, heightPx);
  const rawBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Fallo al codificar la imagen PNG.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
  return applyDpiToPngBlob(rawBlob, dpi);
}

export async function renderDeckSheetPngBlob(
  cards: WillowmereCard[],
  theme: BoardTheme,
  showEnClaro: boolean,
  cols = TTS_SHEET_COLS,
  cellW = TTS_CELL_WIDTH_PX,
  cellH = TTS_CELL_HEIGHT_PX,
  dpi?: number,
  paletteMode: PaletteMode = 'standard'
): Promise<Blob> {
  const rows = Math.max(1, Math.ceil(cards.length / cols));
  const canvas = document.createElement('canvas');
  canvas.width = cols * cellW;
  canvas.height = rows * cellH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo inicializar el lienzo de lámina TTS.');

  ctx.fillStyle = theme === 'blueprint' ? '#071420' : '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < cards.length; i += 1) {
    const card = cards[i];
    const markup = renderCardFrontSvgMarkup(
      card,
      theme,
      showEnClaro,
      cellW,
      cellH,
      paletteMode
    );
    const img = await loadImageFromSvgMarkup(markup);
    const col = i % cols;
    const row = Math.floor(i / cols);
    ctx.drawImage(img, col * cellW, row * cellH, cellW, cellH);
  }

  const rawBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('No se pudo generar la lámina PNG del mazo.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
  return applyDpiToPngBlob(rawBlob, dpi);
}

function chooseOptimalGrid(
  count: number,
  maxCols: number,
  maxRows: number
): { cols: number; rows: number } {
  let bestCols = Math.min(maxCols, Math.max(1, count));
  let bestRows = Math.max(1, Math.ceil(count / bestCols));
  let bestWaste = bestCols * bestRows - count;

  for (let cols = maxCols; cols >= 1; cols -= 1) {
    const rows = Math.max(1, Math.ceil(count / cols));
    if (rows > maxRows) continue;
    const waste = cols * rows - count;
    if (waste < bestWaste || (waste === bestWaste && rows < bestRows)) {
      bestCols = cols;
      bestRows = rows;
      bestWaste = waste;
    }
  }
  return { cols: bestCols, rows: bestRows };
}

const DISTRICT_ORDER: { id: DistrictId; name: string }[] = [
  { id: 'muelle', name: 'El Muelle Largo' },
  { id: 'mercado', name: 'Mercado de Zarzas' },
  { id: 'jardines', name: 'Jardines de Sauce' },
  { id: 'taller', name: 'El Taller de Latón' },
  { id: 'faro', name: 'El Faro de la Ribera' },
];

export function buildTtsDeckSpecs(
  cards: WillowmereCard[],
  dpiPreset: TtsDpiPreset = DEFAULT_TTS_DPI
): TtsDeckSheetSpec[] {
  const dims = getTtsExportDimensions(dpiPreset);
  const cellW = dims.card.widthPx;
  const cellH = dims.card.heightPx;
  const maxCols = Math.max(1, Math.min(10, Math.floor(MAX_TTS_TEXTURE_PX / cellW)));
  const maxRows = Math.max(1, Math.min(7, Math.floor(MAX_TTS_TEXTURE_PX / cellH)));
  const maxPerSheet = maxCols * maxRows;

  const specs: TtsDeckSheetSpec[] = [];
  let slot = 1;

  const pushDeck = (params: {
    id: string;
    deckType: DeckType;
    districtId?: DistrictId;
    title: string;
    nickname: string;
    filePrefix: string;
    backRelPath: string;
    backSpec: CardBackSpec;
    deckCards: WillowmereCard[];
  }) => {
    const chunks: TtsDeckSheetChunk[] = [];
    for (let offset = 0; offset < params.deckCards.length; offset += maxPerSheet) {
      const slice = params.deckCards.slice(offset, offset + maxPerSheet);
      const chunkIndex = chunks.length + 1;
      const { cols, rows } = chooseOptimalGrid(slice.length, maxCols, maxRows);
      chunks.push({
        chunkIndex,
        faceRelPath: `tts/${params.filePrefix}_sheet_${chunkIndex}.png`,
        cards: slice,
        cols,
        rows,
        widthPx: cols * cellW,
        heightPx: rows * cellH,
        deckSlotIndex: slot++,
      });
    }

    const first = chunks[0];
    specs.push({
      id: params.id,
      deckType: params.deckType,
      districtId: params.districtId,
      title: params.title,
      nickname: params.nickname,
      faceRelPath: first.faceRelPath,
      backRelPath: params.backRelPath,
      backSpec: params.backSpec,
      cards: params.deckCards,
      cellWidthPx: cellW,
      cellHeightPx: cellH,
      effectiveDpi: dims.card.effectiveDpi,
      chunks,
      cols: first.cols,
      rows: first.rows,
      widthPx: first.widthPx,
      heightPx: first.heightPx,
      deckSlotIndex: first.deckSlotIndex,
    });
  };

  // 5 separate District decks (10 cards each -> 5x2 at 300 DPI = 3720 x 2078 px)
  for (const dist of DISTRICT_ORDER) {
    const dCards = cards.filter(
      (c): c is DistritoCard => c.deck === 'Distrito' && c.districtId === dist.id
    );
    const backKey = `distrito_${dist.id}`;
    const backSpec =
      ALL_CARD_BACKS.find((b) => b.key === backKey) || ALL_CARD_BACKS[0];
    pushDeck({
      id: backKey,
      deckType: 'Distrito',
      districtId: dist.id,
      title: `Distrito · ${dist.name}`,
      nickname: `Distritos — ${dist.name}`,
      filePrefix: backKey,
      backRelPath: `tts/back_${backKey}.png`,
      backSpec,
      deckCards: dCards,
    });
  }

  // Monumentos (12 cards -> 4x3 at 300 DPI)
  pushDeck({
    id: 'monumentos',
    deckType: 'Monumento',
    title: 'Monumentos Comunitarios',
    nickname: 'Willowmere Monumentos',
    filePrefix: 'monumentos',
    backRelPath: 'tts/back_monumentos.png',
    backSpec: ALL_CARD_BACKS.find((b) => b.key === 'monumentos')!,
    deckCards: cards.filter((c): c is MonumentoCard => c.deck === 'Monumento'),
  });

  // Eventos (26 cards -> at 300 DPI: sheet 1 = 5x3 (15), sheet 2 = 4x3 (11) inside 1 DeckCustom)
  pushDeck({
    id: 'eventos',
    deckType: 'Evento',
    title: 'Eventos Climáticos',
    nickname: 'Willowmere Eventos',
    filePrefix: 'eventos',
    backRelPath: 'tts/back_eventos.png',
    backSpec: ALL_CARD_BACKS.find((b) => b.key === 'eventos')!,
    deckCards: cards.filter((c): c is EventoCard => c.deck === 'Evento'),
  });

  // Planos (26 cards -> at 300 DPI: sheet 1 = 5x3 (15), sheet 2 = 4x3 (11) inside 1 DeckCustom)
  pushDeck({
    id: 'planos',
    deckType: 'Plano',
    title: 'Planos Arquitectónicos',
    nickname: 'Willowmere Planos',
    filePrefix: 'planos',
    backRelPath: 'tts/back_planos.png',
    backSpec: ALL_CARD_BACKS.find((b) => b.key === 'planos')!,
    deckCards: cards.filter((c): c is PlanoCard => c.deck === 'Plano'),
  });

  return specs;
}

export function getResolvedAssetBaseUrl(
  config: Pick<TtsBundleConfig, 'baseUrl' | 'assetMode' | 'localPath'> | string
): string {
  if (typeof config === 'string') {
    const raw = config.trim().replace(/\/+$/, '');
    if (!raw) return 'file:///home/usuario/Willowmere_TTS';
    return raw;
  }

  const mode = config.assetMode;
  const trimmedUrl = (config.baseUrl || '').trim().replace(/\/+$/, '');

  if (mode === 'https' || /^https?:\/\//i.test(trimmedUrl)) {
    return trimmedUrl || 'https://tu-cdn.com/willowmere';
  }

  const rawPath = (
    config.localPath?.trim() ||
    trimmedUrl ||
    getDefaultLocalPathForMode(mode ?? detectDefaultTtsAssetMode())
  )
    .replace(/\\/g, '/')
    .replace(/^file:\/+/i, '')
    .replace(/\/+$/, '');

  const encodedPath = rawPath.replace(/ /g, '%20');
  if (/^[a-zA-Z]:/.test(encodedPath)) {
    return `file:///${encodedPath}`;
  }
  const leadingSlash = encodedPath.startsWith('/') ? encodedPath : `/${encodedPath}`;
  return `file://${leadingSlash}`;
}

function resolveAssetUrl(
  baseOrConfig: Pick<TtsBundleConfig, 'baseUrl' | 'assetMode' | 'localPath'> | string,
  relPath: string
): string {
  const cleanRel = relPath.replace(/^\/+/, '');
  const base = getResolvedAssetBaseUrl(baseOrConfig).replace(/\/+$/, '');
  return `${base}/${cleanRel}`;
}

function formatTtsCardDescription(card: WillowmereCard): string {
  const enClaroLine = card.enClaro.trim() ? `\nEn claro: ${card.enClaro}` : '';
  if (card.deck === 'Distrito') {
    return `${card.emoji} ${card.districtName} | ${card.cardType} · ${card.triggerTiming}\nCoste: ${card.costWood}🪵 ${card.costCoral}🪸 ${card.costBrass}⚙️ | Renombre: ${card.baseRenown}🏆\n${card.abilityEffect}${enClaroLine}`;
  }
  if (card.deck === 'Monumento') {
    return `${card.emoji} Defensa ${card.defenseValue}🛡️ | Renombre ${card.baseRenown}🏆 | ${card.triggerTiming}\n${card.partnersEffect}${enClaroLine}`;
  }
  if (card.deck === 'Evento') {
    const shift = card.tideShift > 0 ? `+${card.tideShift}` : `${card.tideShift}`;
    return `${card.emoji} ${card.severity} | Marea ${shift}📈 | ${card.triggerTiming}\n${card.abilityEffect}${enClaroLine}`;
  }
  return `${card.emoji} ${card.category} | ${card.triggerTiming}\n${card.abilityEffect}${enClaroLine}`;
}

function buildRulebookTileState(
  page: RulebookPageSpec,
  assetBase: string,
  totalPages: number
): Record<string, unknown> {
  const pageUrl = resolveAssetUrl(assetBase, `rules/${page.filename}`);
  return {
    GUID: `wlmrrb${page.pageNumber}`,
    Name: 'Custom_Tile',
    Nickname: `Manual v0.10.0 — Pág. ${page.pageNumber}/${totalPages}: ${page.title}`,
    Description: `${page.chapterLabel} — ${page.subtitle}. Estados 1–${totalPages} (clic der. → States) para pasar de página, o Alt para ampliar.`,
    Tags: ['Rules', 'Manual'],
    Transform: {
      posX: 20.5,
      posY: 0.96,
      posZ: 4.5,
      rotX: 0,
      rotY: 180,
      rotZ: 0,
      scaleX: 3.612,
      scaleY: 1,
      scaleZ: 5.108,
    },
    Locked: false,
    Grid: true,
    Snap: true,
    Autoraise: true,
    Sticky: true,
    Tooltip: true,
    CustomImage: {
      ImageURL: pageUrl,
      ImageSecondaryURL: pageUrl,
      ImageScalar: 1,
      WidthScale: 0,
      CustomTile: {
        Type: 0,
        Thickness: 0.14,
        Stackable: false,
        Stretch: true,
      },
    },
  };
}

export function generateTtsSaveObject(
  cards: WillowmereCard[],
  config: TtsBundleConfig
): Record<string, unknown> {
  const dpiPreset = config.dpiPreset ?? DEFAULT_TTS_DPI;
  const deckSpecs = buildTtsDeckSpecs(cards, dpiPreset);
  const objectStates: Record<string, unknown>[] = [];
  const includeRules = config.includeRulesInTable !== false;
  const assetBase = getResolvedAssetBaseUrl(config);

  // Welcome Crest & Quick-Start Placard (140×90 mm aspect)
  const welcomeUrl = resolveAssetUrl(assetBase, 'rules/welcome_crest.png');
  objectStates.push({
    GUID: 'wlmrlgo',
    Name: 'Custom_Tile',
    Nickname: 'Willowmere — El Valle de los Sauces (Bienvenida)',
    Description:
      'Guía rápida para nuevos testers · © 2026 Luis Alfredo Garacciolo. Mantén Alt sobre cualquier tablero o carta para leer con zoom HD.',
    Tags: ['Logo', 'Welcome'],
    Transform: {
      posX: -19.5,
      posY: 0.96,
      posZ: 4.5,
      rotX: 0,
      rotY: 180,
      rotZ: 0,
      scaleX: 2.408,
      scaleY: 1,
      scaleZ: 1.548,
    },
    Locked: true,
    Grid: true,
    Snap: true,
    CustomImage: {
      ImageURL: welcomeUrl,
      ImageSecondaryURL: welcomeUrl,
      ImageScalar: 1,
      WidthScale: 0,
      CustomTile: {
        Type: 0,
        Thickness: 0.16,
        Stackable: false,
        Stretch: true,
      },
    },
  });

  if (config.includeBoardsInJson) {
    // Central Board 1: Districts + Tide (native Custom_Board, 280x210 mm, full 300 DPI)
    objectStates.push({
      GUID: 'wlmrbd1',
      Name: 'Custom_Board',
      Nickname: 'Tablero Central 1 — Distritos y Marea',
      Description:
        'Tablero Central Comunal (1/2): 5 Distritos con Defensa 0–9+, Defensa Temporal, slots de Inundación 1–4 y Escala de Marea 0–20.',
      Transform: {
        posX: -7.5,
        posY: 0.96,
        posZ: 4.5,
        rotX: 0,
        rotY: 180,
        rotZ: 0,
        scaleX: 0.5,
        scaleY: 1,
        scaleZ: 0.5,
      },
      Locked: true,
      Grid: true,
      Snap: true,
      CustomImage: {
        ImageURL: resolveAssetUrl(assetBase, 'boards/board_distritos_marea.png'),
        ImageSecondaryURL: '',
        ImageScalar: 1,
        WidthScale: 0,
      },
    });

    // Central Board 2: Actions + Rounds (native Custom_Board, 280x210 mm, full 300 DPI)
    objectStates.push({
      GUID: 'wlmrbd2',
      Name: 'Custom_Board',
      Nickname: 'Tablero Central 2 — Acciones y Rondas',
      Description:
        'Tablero Central Comunal (2/2): 8 Espacios Municipales con 30 nodos circulares de peón (Ø 18 mm) y Rondas 1–12 en 4 estaciones iguales.',
      Transform: {
        posX: 7.5,
        posY: 0.96,
        posZ: 4.5,
        rotX: 0,
        rotY: 180,
        rotZ: 0,
        scaleX: 0.5,
        scaleY: 1,
        scaleZ: 0.5,
      },
      Locked: true,
      Grid: true,
      Snap: true,
      CustomImage: {
        ImageURL: resolveAssetUrl(assetBase, 'boards/board_acciones_rondas.png'),
        ImageSecondaryURL: '',
        ImageScalar: 1,
        WidthScale: 0,
      },
    });

    // 5 Guild Boards use native Custom_Board at uniform medium player-mat scale (0.42)
    GUILDS.forEach((guild, idx) => {
      objectStates.push({
        GUID: `wlmrg${idx + 1}`,
        Name: 'Custom_Board',
        Nickname: `Tablero de Gremio — ${guild.name}`,
        Description: `${guild.fullTitle}. Sede: ${guild.sedeAbility.title} — ${guild.sedeAbility.effect}`,
        Transform: {
          posX: -26 + idx * 13,
          posY: 0.96,
          posZ: -12.5,
          rotX: 0,
          rotY: 180,
          rotZ: 0,
          scaleX: 0.42,
          scaleY: 1,
          scaleZ: 0.42,
        },
        Locked: false,
        Grid: true,
        Snap: true,
        CustomImage: {
          ImageURL: resolveAssetUrl(assetBase, `boards/board_gremio_${guild.id}.png`),
          ImageSecondaryURL: '',
          ImageScalar: 1,
          WidthScale: 0,
        },
      });
    });
  }

  let maxUsedSlot = 0;

  // 8 Separate Decks (with multi-slot CustomDeck support for split 26-card sheets)
  deckSpecs.forEach((spec, idx) => {
    const customDeckMap: Record<string, Record<string, unknown>> = {};
    const deckIds: number[] = [];
    const containedObjects: Record<string, unknown>[] = [];
    const backUrl = resolveAssetUrl(assetBase, spec.backRelPath);

    for (const chunk of spec.chunks) {
      maxUsedSlot = Math.max(maxUsedSlot, chunk.deckSlotIndex);
      const slotKey = String(chunk.deckSlotIndex);
      const customDeckEntry = {
        FaceURL: resolveAssetUrl(assetBase, chunk.faceRelPath),
        BackURL: backUrl,
        NumWidth: chunk.cols,
        NumHeight: chunk.rows,
        BackIsHidden: true,
        UniqueBack: false,
        Type: 0,
      };
      customDeckMap[slotKey] = customDeckEntry;

      chunk.cards.forEach((card, pos) => {
        const cardId = chunk.deckSlotIndex * 100 + pos;
        deckIds.push(cardId);
        containedObjects.push({
          Name: 'CardCustom',
          CardID: cardId,
          Nickname: card.cardName,
          Description: formatTtsCardDescription(card),
          GMNotes: card.id,
          Transform: {
            posX: 0,
            posY: 0,
            posZ: 0,
            rotX: 0,
            rotY: 180,
            rotZ: 180,
            scaleX: 1,
            scaleY: 1,
            scaleZ: 1,
          },
          CustomDeck: {
            [slotKey]: customDeckEntry,
          },
        });
      });
    }

    const isDistrict = idx < 5;
    const posX = isDistrict ? -10 + idx * 5 : -5 + (idx - 5) * 5;
    const posZ = isDistrict ? 19.0 : 23.5;

    objectStates.push({
      GUID: `wlmrd${idx + 1}`,
      Name: 'DeckCustom',
      Nickname: spec.nickname,
      Transform: {
        posX,
        posY: 1.15,
        posZ,
        rotX: 0,
        rotY: 180,
        rotZ: 180,
        scaleX: 1,
        scaleY: 1,
        scaleZ: 1,
      },
      DeckIDs: deckIds,
      CustomDeck: customDeckMap,
      ContainedObjects: containedObjects,
    });
  });

  if (includeRules) {
    const firstPage = RULEBOOK_PAGES[0];
    const statesMap: Record<string, Record<string, unknown>> = {};
    for (let i = 1; i < RULEBOOK_PAGES.length; i += 1) {
      const p = RULEBOOK_PAGES[i];
      statesMap[String(p.pageNumber)] = buildRulebookTileState(
        p,
        assetBase,
        RULEBOOK_PAGES.length
      );
    }

    objectStates.push({
      ...buildRulebookTileState(firstPage, assetBase, RULEBOOK_PAGES.length),
      States: statesMap,
    });

    const aid1FrontUrl = resolveAssetUrl(assetBase, 'rules/ayuda_1a_ronda.png');
    const aid1BackUrl = resolveAssetUrl(assetBase, 'rules/ayuda_1b_acciones.png');
    const aid2FrontUrl = resolveAssetUrl(assetBase, 'rules/ayuda_2a_embate.png');
    const aid2BackUrl = resolveAssetUrl(assetBase, 'rules/ayuda_2b_marea_leyenda.png');

    GUILDS.forEach((guild, idx) => {
      const basePosX = -26 + idx * 13;
      const aidPair = [
        {
          guid: `wlmraid${idx + 1}a`,
          posX: basePosX - 2.2,
          nickname: `Ayuda 1/2 — ${guild.name} (Ronda y Acciones)`,
          description:
            `${PLAYER_AID_CARDS.aid1_front.label}\nReverso (pulsa F): ${PLAYER_AID_CARDS.aid1_back.label}.`,
          frontUrl: aid1FrontUrl,
          backUrl: aid1BackUrl,
        },
        {
          guid: `wlmraid${idx + 1}b`,
          posX: basePosX + 2.2,
          nickname: `Ayuda 2/2 — ${guild.name} (Embate, Marea y Leyenda)`,
          description:
            `${PLAYER_AID_CARDS.aid2_front.label}\nReverso (pulsa F): ${PLAYER_AID_CARDS.aid2_back.label}.`,
          frontUrl: aid2FrontUrl,
          backUrl: aid2BackUrl,
        },
      ];
      aidPair.forEach((item) => {
        objectStates.push({
          GUID: item.guid,
          Name: 'Custom_Tile',
          Nickname: item.nickname,
          Description: item.description,
          Tags: ['Rules', 'PlayerAid', 'Tarot'],
          Transform: {
            posX: item.posX,
            posY: 1.02,
            posZ: -20.5,
            rotX: 0,
            rotY: 180,
            rotZ: 0,
            scaleX: 1.4,
            scaleY: 1,
            scaleZ: 2.4,
          },
          Locked: false,
          Grid: true,
          Snap: true,
          Tooltip: true,
          CustomImage: {
            ImageURL: item.frontUrl,
            ImageSecondaryURL: item.backUrl,
            ImageScalar: 1,
            WidthScale: 0,
            CustomTile: {
              Type: 0,
              Thickness: 0.08,
              Stackable: false,
              Stretch: true,
            },
          },
        });
      });
    });
  }

  if (config.rulesPdfUrl.trim()) {
    objectStates.push({
      GUID: 'wlmrpdf',
      Name: 'pdf_custom',
      Nickname: 'Reglas PDF — Willowmere v0.10.0',
      Description: 'Manual Oficial de Reglas v0.10.0 (Playtest Beta) en PDF. Haz clic para abrir el lector.',
      Tags: ['Rules', 'PDF'],
      Transform: {
        posX: 28.5,
        posY: 1.0,
        posZ: 4.5,
        rotX: 0,
        rotY: 180,
        rotZ: 0,
        scaleX: 3.5,
        scaleY: 1.0,
        scaleZ: 3.5,
      },
      CustomPDF: {
        PDFUrl: config.rulesPdfUrl.trim(),
        PDFPassword: '',
        PDFPage: 1,
      },
      Locked: false,
      Grid: true,
      Snap: true,
      Autoraise: true,
      Sticky: true,
      Tooltip: true,
    });
  }

  const tabStates = TTS_RULES_NOTEBOOK_TABS_FULL.reduce(
    (acc, tab, idx) => {
      const id = idx + 1;
      acc[String(id)] = {
        title: tab.title,
        body: tab.body,
        color: '',
        id,
      };
      return acc;
    },
    {} as Record<string, { title: string; body: string; color: string; id: number }>
  );

  return {
    SaveName: `Willowmere — Mesa Completa (${dpiPreset} DPI, v0.10.0 (Playtest Beta))`,
    GameMode: 'Willowmere: El Valle de los Sauces',
    Note: `${WILLOWMERE_COPYRIGHT_SHORT}. Generado por Willowmere Studio a ${dpiPreset} DPI máx. (≤ 4000 px). ${deckSpecs.length} mazos independientes (${cards.length} cartas), 2 Tableros Centrales 280×210 mm (Custom_Board 0.50: Distritos+Marea y Acciones+Rondas), ${GUILDS.length} Tableros de Gremio (Custom_Board 0.42), Manual Ilustrado A4 en papel blanco y color semántico de ${RULEBOOK_PAGES.length} páginas, ${GUILDS.length} Cartas de Ayuda Tarot (70×120 mm, Custom_Tile 1.40×2.40), Cartel de Bienvenida y Libreta de ${TTS_RULES_NOTEBOOK_TABS_FULL.length} pestañas.`,
    ObjectStates: objectStates,
    TabStates: tabStates,
  };
}

// ---- Minimal Zero-Dependency Stored ZIP Builder (CRC32 + PKZIP) ----

export interface ZipEntryInput {
  path: string;
  data: Uint8Array;
  unixMode?: number;
}

export function createStoredZipBlob(entries: ZipEntryInput[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const dataBytes = entry.data;
    const fileCrc = crc32(dataBytes);
    const size = dataBytes.length;

    const lfh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lfh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, fileCrc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    lfh.set(nameBytes, 30);

    localParts.push(lfh, dataBytes);

    const cdh = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cdh.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, entry.unixMode !== undefined ? (3 << 8) | 20 : 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, fileCrc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(
      38,
      entry.unixMode !== undefined ? (entry.unixMode << 16) >>> 0 : 0,
      true
    );
    cv.setUint32(42, offset, true);
    cdh.set(nameBytes, 46);

    centralParts.push(cdh);
    offset += lfh.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const part of centralParts) centralSize += part.length;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const blobParts: BlobPart[] = [
    ...localParts.map((u) => new Uint8Array(u)),
    ...centralParts.map((u) => new Uint8Array(u)),
    new Uint8Array(eocd),
  ];
  return new Blob(blobParts, { type: 'application/zip' });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportCompleteTtsPackZip(
  cards: WillowmereCard[],
  config: TtsBundleConfig,
  onProgress?: (pct: number, label: string) => void
): Promise<Blob> {
  const encoder = new TextEncoder();
  const entries: ZipEntryInput[] = [];
  const dpiPreset = config.dpiPreset ?? DEFAULT_TTS_DPI;
  const paletteMode = config.paletteMode ?? 'standard';
  const dims = getTtsExportDimensions(dpiPreset);
  const deckSpecs = buildTtsDeckSpecs(cards, dpiPreset);
  const bgColor = config.theme === 'blueprint' ? '#071420' : '#FFFFFF';

  const includeRules = config.includeRulesInTable !== false;
  const totalDeckSheets = deckSpecs.reduce((acc, s) => acc + s.chunks.length, 0);
  const totalSteps =
    totalDeckSheets +
    deckSpecs.length +
    (config.includeBoardsInJson ? 2 + GUILDS.length : 0) +
    (includeRules ? RULEBOOK_PAGES.length + 4 : 0) +
    6;
  let step = 0;
  const tick = (label: string) => {
    step += 1;
    if (onProgress) {
      onProgress(Math.min(99, Math.round((step / totalSteps) * 100)), label);
    }
  };

  // 1. Render all deck sheet chunks (<= 4000 px) and 8 card backs with embedded PNG pHYs DPI metadata
  for (const spec of deckSpecs) {
    for (const chunk of spec.chunks) {
      const sheetSuffix = spec.chunks.length > 1 ? ` (${chunk.chunkIndex}/${spec.chunks.length})` : '';
      tick(
        `Generando ${spec.title}${sheetSuffix} (${chunk.widthPx} × ${chunk.heightPx} px · ${spec.effectiveDpi} DPI)...`
      );
      const sheetBlob = await renderDeckSheetPngBlob(
        chunk.cards,
        config.theme,
        config.showEnClaro,
        chunk.cols,
        spec.cellWidthPx,
        spec.cellHeightPx,
        spec.effectiveDpi,
        paletteMode
      );
      entries.push({
        path: chunk.faceRelPath,
        data: new Uint8Array(await sheetBlob.arrayBuffer()),
      });
    }

    tick(`Generando dorso ${spec.backSpec.title} (${spec.effectiveDpi} DPI)...`);
    const backMarkup = renderCardBackSvgMarkup(
      spec.backSpec,
      config.theme,
      spec.cellWidthPx,
      spec.cellHeightPx,
      paletteMode
    );
    const backBlob = await svgMarkupToPngBlob(
      backMarkup,
      spec.cellWidthPx,
      spec.cellHeightPx,
      bgColor,
      spec.effectiveDpi
    );
    entries.push({
      path: spec.backRelPath,
      data: new Uint8Array(await backBlob.arrayBuffer()),
    });
  }

  // 2. Render 2 Central Board PNGs (280x210 mm each) + 5 Guild Board PNGs (up to 300 DPI)
  if (config.includeBoardsInJson) {
    tick(
      `Renderizando Tablero 1 · Distritos y Marea PNG (${dims.centralBoard.widthPx} × ${dims.centralBoard.heightPx} px · ${dims.centralBoard.effectiveDpi} DPI)...`
    );
    const districtsMarkup = renderDistrictsTideBoardSvgMarkup(
      config.theme,
      dims.centralBoard.widthPx,
      dims.centralBoard.heightPx,
      paletteMode
    );
    const districtsBlob = await svgMarkupToPngBlob(
      districtsMarkup,
      dims.centralBoard.widthPx,
      dims.centralBoard.heightPx,
      bgColor,
      dims.centralBoard.effectiveDpi
    );
    entries.push({
      path: 'boards/board_distritos_marea.png',
      data: new Uint8Array(await districtsBlob.arrayBuffer()),
    });

    tick(
      `Renderizando Tablero 2 · Acciones y Rondas PNG (${dims.centralBoard.widthPx} × ${dims.centralBoard.heightPx} px · ${dims.centralBoard.effectiveDpi} DPI)...`
    );
    const actionsMarkup = renderActionsRoundsBoardSvgMarkup(
      config.theme,
      dims.centralBoard.widthPx,
      dims.centralBoard.heightPx,
      paletteMode
    );
    const actionsBlob = await svgMarkupToPngBlob(
      actionsMarkup,
      dims.centralBoard.widthPx,
      dims.centralBoard.heightPx,
      bgColor,
      dims.centralBoard.effectiveDpi
    );
    entries.push({
      path: 'boards/board_acciones_rondas.png',
      data: new Uint8Array(await actionsBlob.arrayBuffer()),
    });

    for (const guild of GUILDS) {
      tick(
        `Renderizando Tablero ${guild.name} PNG (${dims.guildBoard.widthPx} × ${dims.guildBoard.heightPx} px · ${dims.guildBoard.effectiveDpi} DPI)...`
      );
      const gMarkup = renderGuildBoardSvgMarkup(
        guild.id,
        config.theme,
        dims.guildBoard.widthPx,
        dims.guildBoard.heightPx,
        paletteMode
      );
      const gBlob = await svgMarkupToPngBlob(
        gMarkup,
        dims.guildBoard.widthPx,
        dims.guildBoard.heightPx,
        bgColor,
        dims.guildBoard.effectiveDpi
      );
      entries.push({
        path: `boards/board_gremio_${guild.id}.png`,
        data: new Uint8Array(await gBlob.arrayBuffer()),
      });
    }
  }

  // 3. Render Illustrated Manual Pages + 2-card (4-side) Tarot Player Aid PNGs + Markdown
  if (includeRules) {
    for (const page of RULEBOOK_PAGES) {
      tick(
        `Renderizando Manual Pág. ${page.pageNumber}/${RULEBOOK_PAGES.length} (${dims.rulebookPage.widthPx} × ${dims.rulebookPage.heightPx} px · ${dims.rulebookPage.effectiveDpi} DPI)...`
      );
      const pMarkup = renderRulebookPageSvgMarkup(
        page,
        dims.rulebookPage.widthPx,
        dims.rulebookPage.heightPx,
        paletteMode
      );
      const pBlob = await svgMarkupToPngBlob(
        pMarkup,
        dims.rulebookPage.widthPx,
        dims.rulebookPage.heightPx,
        '#FFFFFF',
        dims.rulebookPage.effectiveDpi
      );
      entries.push({
        path: `rules/${page.filename}`,
        data: new Uint8Array(await pBlob.arrayBuffer()),
      });
    }

    const aidExports: { side: PlayerAidSideId; path: string; label: string }[] = [
      { side: 'aid1_front', path: 'rules/ayuda_1a_ronda.png', label: 'Ayuda 1A (Ronda)' },
      { side: 'aid1_back', path: 'rules/ayuda_1b_acciones.png', label: 'Ayuda 1B (Acciones)' },
      { side: 'aid2_front', path: 'rules/ayuda_2a_embate.png', label: 'Ayuda 2A (Embate)' },
      {
        side: 'aid2_back',
        path: 'rules/ayuda_2b_marea_leyenda.png',
        label: 'Ayuda 2B (Marea y Leyenda)',
      },
    ];

    for (const aid of aidExports) {
      tick(
        `Renderizando ${aid.label} (${dims.playerAid.widthPx} × ${dims.playerAid.heightPx} px · ${dims.playerAid.effectiveDpi} DPI)...`
      );
      const aidBlob = await svgMarkupToPngBlob(
        renderPlayerAidSvgMarkup(
          aid.side,
          dims.playerAid.widthPx,
          dims.playerAid.heightPx,
          paletteMode
        ),
        dims.playerAid.widthPx,
        dims.playerAid.heightPx,
        '#FFFFFF',
        dims.playerAid.effectiveDpi
      );
      entries.push({
        path: aid.path,
        data: new Uint8Array(await aidBlob.arrayBuffer()),
      });
    }
  }

  // 3b. Always render Welcome Crest Placard + 256×256 Saved Objects Thumbnail Icon
  tick(
    `Renderizando Cartel de Bienvenida (${dims.welcomePlacard.widthPx} × ${dims.welcomePlacard.heightPx} px)...`
  );
  const welcomeBlob = await svgMarkupToPngBlob(
    renderWelcomePlacardSvgMarkup(
      dims.welcomePlacard.widthPx,
      dims.welcomePlacard.heightPx
    ),
    dims.welcomePlacard.widthPx,
    dims.welcomePlacard.heightPx,
    '#FAF6EC',
    dims.welcomePlacard.effectiveDpi
  );
  entries.push({
    path: 'rules/welcome_crest.png',
    data: new Uint8Array(await welcomeBlob.arrayBuffer()),
  });

  tick(`Renderizando Icono Saved Objects Willowmere.png (${TTS_ICON_SIZE_PX} × ${TTS_ICON_SIZE_PX} px)...`);
  const iconBlob = await svgMarkupToPngBlob(
    renderWillowmereIconSvgMarkup(TTS_ICON_SIZE_PX),
    TTS_ICON_SIZE_PX,
    TTS_ICON_SIZE_PX,
    '#102C47',
    72
  );
  entries.push({
    path: 'Willowmere.png',
    data: new Uint8Array(await iconBlob.arrayBuffer()),
  });

  entries.push({
    path: 'rules/Reglas_0.10.0.md',
    data: encoder.encode(WILLOWMERE_RULES_MARKDOWN),
  });

  // 4. Original-format CSVs
  tick('Empaquetando archivos CSV...');
  const decksToExport: { deck: DeckType; filename: string }[] = [
    { deck: 'Distrito', filename: 'csv/Distritos.csv' },
    { deck: 'Monumento', filename: 'csv/Monumentos.csv' },
    { deck: 'Evento', filename: 'csv/Eventos.csv' },
    { deck: 'Plano', filename: 'csv/Planos.csv' },
  ];
  for (const item of decksToExport) {
    const csvText = exportDeckToCsv(item.deck, cards);
    entries.push({
      path: item.filename,
      data: encoder.encode('\uFEFF' + csvText),
    });
  }

  // 5. TTS Save JSON
  tick('Generando willowmere_all_decks.json...');
  const saveObj = generateTtsSaveObject(cards, config);
  entries.push({
    path: 'willowmere_all_decks.json',
    data: encoder.encode(JSON.stringify(saveObj, null, 2)),
  });

  // 6. Bilingual Legal & Copyright Notice (All Rights Reserved)
  tick('Empaquetando aviso legal y copyright...');
  entries.push({
    path: 'LEGAL_AND_COPYRIGHT.txt',
    data: encoder.encode(WILLOWMERE_LEGAL_NOTICE_TXT),
  });

  // 7. One-click Cross-Platform Installer Scripts (Linux/macOS + Windows)
  const installShScript = `#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"
OS_NAME="$(uname -s)"

detect_saved_objects_dir() {
  local candidates=()
  if [ "$OS_NAME" = "Darwin" ]; then
    candidates+=("$HOME/Library/Tabletop Simulator/Saves/Saved Objects")
  else
    if [ -d "$HOME/.local/share/Tabletop Simulator" ]; then
      candidates+=("$HOME/.local/share/Tabletop Simulator/Saves/Saved Objects")
    fi
    if [ -d "$HOME/.var/app/com.valvesoftware.Steam/.local/share/Tabletop Simulator" ]; then
      candidates+=("$HOME/.var/app/com.valvesoftware.Steam/.local/share/Tabletop Simulator/Saves/Saved Objects")
    fi
    if [ -d "$HOME/.local/share/Steam/steamapps/compatdata/286160/pfx/drive_c/users/steamuser/Documents/My Games/Tabletop Simulator" ]; then
      candidates+=("$HOME/.local/share/Steam/steamapps/compatdata/286160/pfx/drive_c/users/steamuser/Documents/My Games/Tabletop Simulator/Saves/Saved Objects")
    fi
    candidates+=("$HOME/.local/share/Tabletop Simulator/Saves/Saved Objects")
  fi
  printf '%s\\n' "\${candidates[0]}"
}

SAVED_OBJECTS_DIR="\${1:-$(detect_saved_objects_dir)}"
ASSET_DIR="$SAVED_OBJECTS_DIR/Willowmere_Assets"
TARGET_JSON="$SAVED_OBJECTS_DIR/Willowmere.json"

mkdir -p "$ASSET_DIR"
for folder in tts boards rules; do
  if [ -d "$SCRIPT_DIR/$folder" ]; then
    rm -rf "$ASSET_DIR/$folder"
    cp -r "$SCRIPT_DIR/$folder" "$ASSET_DIR/$folder"
  fi
done
[ -f "$SCRIPT_DIR/LEGAL_AND_COPYRIGHT.txt" ] && cp "$SCRIPT_DIR/LEGAL_AND_COPYRIGHT.txt" "$ASSET_DIR/"
[ -f "$SCRIPT_DIR/LEEME_TTS.txt" ] && cp "$SCRIPT_DIR/LEEME_TTS.txt" "$ASSET_DIR/"
[ -f "$SCRIPT_DIR/Willowmere.png" ] && cp "$SCRIPT_DIR/Willowmere.png" "$SAVED_OBJECTS_DIR/Willowmere.png"

if command -v python3 >/dev/null 2>&1; then
  python3 - "$SCRIPT_DIR/willowmere_all_decks.json" "$TARGET_JSON" "$ASSET_DIR" <<'PYEOF'
import json, re, sys
from pathlib import Path

src_path, dst_path, asset_dir = sys.argv[1], sys.argv[2], sys.argv[3]
asset_uri = Path(asset_dir).resolve().as_uri().rstrip('/')
url_keys = {'FaceURL', 'BackURL', 'ImageURL', 'ImageSecondaryURL'}
pattern = re.compile(r'^(?:file://.*?|https?://.*?)/((?:tts|boards|rules)/.+)$')

def rewrite(node):
    if isinstance(node, dict):
        for k, v in node.items():
            if k in url_keys and isinstance(v, str) and v:
                m = pattern.match(v)
                if m:
                    node[k] = f"{asset_uri}/{m.group(1)}"
            else:
                rewrite(v)
    elif isinstance(node, list):
        for item in node:
            rewrite(item)

with open(src_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

rewrite(data)

with open(dst_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
PYEOF
else
  ENCODED_DIR=$(printf '%s' "$ASSET_DIR" | sed 's/ /%20/g')
  sed -E "s|(file://[^\\"]*?|https?://[^\\"]*?)/((tts|boards|rules)/[^\\"]+)|file://\${ENCODED_DIR}/\\2|g" \\
    "$SCRIPT_DIR/willowmere_all_decks.json" > "$TARGET_JSON"
fi

echo ""
echo "Willowmere instalado correctamente / installed successfully:"
echo "  JSON  : $TARGET_JSON"
echo "  Icono : $SAVED_OBJECTS_DIR/Willowmere.png"
echo "  PNGs  : $ASSET_DIR"
echo ""
echo "Siguientes pasos / Next steps in Tabletop Simulator:"
echo "  1. Abre Tabletop Simulator -> Objects -> Saved Objects -> Willowmere"
echo "  2. Para jugar online con amigos sin que descarguen PNGs:"
echo "     Modding -> Cloud Manager -> Upload All (sube todo a Steam Cloud en 1 clic)."
`;

  const installBatScript = [
    '@echo off',
    'chcp 65001 >nul',
    'setlocal EnableDelayedExpansion',
    'set "SCRIPT_DIR=%~dp0"',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "$docs = [Environment]::GetFolderPath(\'MyDocuments\'); $saved = Join-Path $docs \'My Games\\Tabletop Simulator\\Saves\\Saved Objects\'; $assets = Join-Path $saved \'Willowmere_Assets\'; New-Item -ItemType Directory -Force -Path $assets | Out-Null; foreach ($f in @(\'tts\',\'boards\',\'rules\')) { $s = Join-Path \'%SCRIPT_DIR%\' $f; if (Test-Path $s) { Copy-Item $s (Join-Path $assets $f) -Recurse -Force } }; foreach ($doc in @(\'LEGAL_AND_COPYRIGHT.txt\',\'LEEME_TTS.txt\')) { $sd = Join-Path \'%SCRIPT_DIR%\' $doc; if (Test-Path $sd) { Copy-Item $sd $assets -Force } }; $iconSrc = Join-Path \'%SCRIPT_DIR%\' \'Willowmere.png\'; if (Test-Path $iconSrc) { Copy-Item $iconSrc (Join-Path $saved \'Willowmere.png\') -Force }; $uriBase = ([System.Uri]($assets.TrimEnd(\'\\\') + \'\\\')).AbsoluteUri.TrimEnd(\'/\'); $json = Get-Content (Join-Path \'%SCRIPT_DIR%\' \'willowmere_all_decks.json\') -Raw -Encoding UTF8 | ConvertFrom-Json; $keys = @(\'FaceURL\',\'BackURL\',\'ImageURL\',\'ImageSecondaryURL\'); function Rewrite-Node($n) { if ($null -eq $n) { return }; if ($n -is [System.Collections.IList]) { foreach ($i in $n) { Rewrite-Node $i } } elseif ($n -is [psobject]) { foreach ($p in $n.PSObject.Properties) { if ($keys -contains $p.Name -and $p.Value -is [string] -and $p.Value -match \'^(?:file://.*?|https?://.*?)/((?:tts|boards|rules)/.+)$\') { $p.Value = $uriBase + \'/\' + $Matches[1] } else { Rewrite-Node $p.Value } } } }; Rewrite-Node $json; $outJson = Join-Path $saved \'Willowmere.json\'; [System.IO.File]::WriteAllText($outJson, ($json | ConvertTo-Json -Depth 100), (New-Object System.Text.UTF8Encoding($false))); Write-Host (\'Willowmere instalado en: \' + $outJson); Write-Host (\'Icono Saved Objects: \' + (Join-Path $saved \'Willowmere.png\')); Write-Host (\'Imagenes copiadas en: \' + $assets)"',
    'echo.',
    'echo En Tabletop Simulator: Objects -^> Saved Objects -^> Willowmere',
    'echo Para compartir online en 1 clic: Modding -^> Cloud Manager -^> Upload All',
    'pause',
  ].join('\r\n');

  entries.push({
    path: 'install_linux_mac.sh',
    data: encoder.encode(installShScript),
    unixMode: 0o100755,
  });
  entries.push({
    path: 'install_windows.bat',
    data: encoder.encode(installBatScript),
  });

  // 8. Readme instructions in Spanish + Copyright header + Steam Cloud Guide
  tick('Finalizando archivo ZIP...');
  const resolvedBase = getResolvedAssetBaseUrl(config);
  const readmeText =
    `WILLOWMERE: EL VALLE DE LOS SAUCES — PACK TABLETOP SIMULATOR (${dpiPreset} DPI máx., v0.10.0 (Playtest Beta))\n` +
    `${WILLOWMERE_COPYRIGHT_SHORT}\n` +
    '=========================================================================================\n\n' +
    'INSTALACIÓN AUTOMÁTICA EN 1 PASO (SIN BUSCAR IMÁGENES MANUALMENTE):\n' +
    '  • Linux / macOS : descomprime el ZIP y ejecuta:\n' +
    '      bash install_linux_mac.sh\n' +
    '    (Detecta Steam nativo, Flatpak o Proton, copia Willowmere.json + Willowmere.png a\n' +
    '     Saved Objects/, los PNG a Willowmere_Assets/ y reescribe todas las rutas file:///.)\n' +
    '  • Windows       : descomprime el ZIP y haz doble clic en:\n' +
    '      install_windows.bat\n\n' +
    'CÓMO COMPARTIR FÁCIL PARA TODOS LOS JUGADORES (STEAM CLOUD / WORKSHOP):\n' +
    '  1. Carga "Willowmere" en Tabletop Simulator (Objects -> Saved Objects -> Willowmere).\n' +
    '  2. Abre en el menú superior de TTS: Modding -> Cloud Manager -> Upload All.\n' +
    '     TTS subirá automáticamente todos los PNG a Steam Cloud y convertirá todas las URLs\n' +
    '     locales a enlaces públicos HTTPS de Steam. Vuelve a guardar el objeto o súbelo a Workshop.\n' +
    '  3. ¡Listo! Cualquier jugador podrá unirse sin descargar ni configurar carpetas locales.\n\n' +
    'Resolución de los PNG exportados (tope GPU ≤ 4000 px, metadatos pHYs embebidos):\n' +
    `  - Prefijo de rutas en JSON           : ${resolvedBase}/\n` +
    `  - Icono Saved Objects (Willowmere.png): ${TTS_ICON_SIZE_PX} × ${TTS_ICON_SIZE_PX} px\n` +
    `  - Cartel Bienvenida (140×90 mm)      : ${dims.welcomePlacard.widthPx} × ${dims.welcomePlacard.heightPx} px (${dims.welcomePlacard.effectiveDpi} DPI)\n` +
    `  - Mazos de Cartas (63×88 mm)         : ${dims.card.widthPx} × ${dims.card.heightPx} px (${dims.card.effectiveDpi} DPI)\n` +
    `  - Carta de Ayuda Tarot (70×120 mm)   : ${dims.playerAid.widthPx} × ${dims.playerAid.heightPx} px (${dims.playerAid.effectiveDpi} DPI)\n` +
    `  - Tableros de Gremio (280×210 mm)    : ${dims.guildBoard.widthPx} × ${dims.guildBoard.heightPx} px (${dims.guildBoard.effectiveDpi} DPI)\n` +
    `  - Manual A4 (210×297 mm, ${RULEBOOK_PAGES.length} págs.)   : ${dims.rulebookPage.widthPx} × ${dims.rulebookPage.heightPx} px (${dims.rulebookPage.effectiveDpi} DPI)\n` +
    `  - Tableros Centrales ×2 (280×210 mm) : ${dims.centralBoard.widthPx} × ${dims.centralBoard.heightPx} px (${dims.centralBoard.effectiveDpi} DPI)\n\n` +
    'Contenido del paquete:\n' +
    '  - Willowmere.png : Icono oficial (256×256 px) para el menú Saved Objects en TTS.\n' +
    '  - install_linux_mac.sh / install_windows.bat : Instaladores automáticos con reescritura de rutas.\n' +
    '  - LEGAL_AND_COPYRIGHT.txt : Declaración bilingüe (ES/EN) de autoría y derechos\n' +
    '    reservados a favor de Luis Alfredo Garacciolo (All Rights Reserved).\n' +
    '  - willowmere_all_decks.json : Objeto guardado listo para Tabletop Simulator\n' +
    '    (Cartel de Bienvenida 140×90 mm, 5 mazos de Distrito, Monumentos, Eventos, Planos multi-hoja,\n' +
    '     2 Tableros Centrales 280×210 mm [Custom_Board 0.50: Distritos+Marea y Acciones+Rondas],\n' +
    `     ${GUILDS.length} Tableros de Gremio medianos [Custom_Board 0.42], Manual Ilustrado A4 papel blanco y color ${RULEBOOK_PAGES.length} págs.,\n` +
    `     ${GUILDS.length} Cartas de Ayuda Tarot 70×120 mm [Custom_Tile 1.40×2.40] y Libreta de ${TTS_RULES_NOTEBOOK_TABS_FULL.length} pestañas, distribuidos sin solapamientos).\n` +
    `  - tts/*.png : Láminas de cartas (${cards.length} cartas, máx. 4000 px por lado) y ${deckSpecs.length} dorsos.\n` +
    `  - boards/*.png : 2 Tableros Centrales (Distritos+Marea y Acciones+Rondas) y ${GUILDS.length} Tableros de Gremio.\n` +
    `  - rules/*.png y Reglas_0.10.0.md : Cartel de bienvenida, Manual ilustrado (${RULEBOOK_PAGES.length} págs.) y Carta de Ayuda Tarot (2 caras).\n` +
    '  - csv/*.csv : Los 4 archivos CSV fieles al formato original (con columna Emoji).\n';

  entries.push({
    path: 'LEEME_TTS.txt',
    data: encoder.encode(readmeText),
  });

  const zipBlob = createStoredZipBlob(entries);
  if (onProgress) onProgress(100, 'Pack TTS generado con éxito');
  return zipBlob;
}

export async function exportCsvOnlyZip(cards: WillowmereCard[]): Promise<Blob> {
  const encoder = new TextEncoder();
  const entries: ZipEntryInput[] = [
    { deck: 'Distrito' as DeckType, name: 'Distritos.csv' },
    { deck: 'Monumento' as DeckType, name: 'Monumentos.csv' },
    { deck: 'Evento' as DeckType, name: 'Eventos.csv' },
    { deck: 'Plano' as DeckType, name: 'Planos.csv' },
  ].map((item) => ({
    path: item.name,
    data: encoder.encode('\uFEFF' + exportDeckToCsv(item.deck, cards)),
  }));
  return createStoredZipBlob(entries);
}
