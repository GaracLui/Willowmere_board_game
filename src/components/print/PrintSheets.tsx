import React from 'react';
import {
  BoardLayers,
  BoardTheme,
  COMBINED_CENTRAL_HEIGHT_MM,
  COMBINED_CENTRAL_WIDTH_MM,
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
} from '../../data/willowmereBoardData';
import { WillowmereCard } from '../../data/willowmereCardsData';
import { WILLOWMERE_COPYRIGHT_COMPACT_ES } from '../../data/willowmereLegalData';
import {
  PLAYER_AID_CARDS,
  PlayerAidSideId,
  RulebookPageSpec,
} from '../../data/willowmereRulesData';
import {
  DistrictPreviewState,
  DistrictsTideBoardContent,
  DistrictsTideBoardDefs,
} from '../board/DistrictsTideBoardSVG';
import {
  ActionsRoundsBoardContent,
  ActionsRoundsBoardDefs,
} from '../board/ActionsRoundsBoardSVG';
import { CombinedCentralBoardsSVG } from '../board/CombinedCentralBoardsSVG';
import {
  GuildBoardContent,
  GuildBoardDefs,
  GuildPreviewState,
} from '../board/GuildBoardSVG';
import { CardContent } from '../cards/CardSVG';
import { ALL_CARD_BACKS, CardBackContent, CardBackSpec } from '../cards/CardBackSVG';
import {
  RULEBOOK_PAGE_HEIGHT_MM,
  RULEBOOK_PAGE_WIDTH_MM,
  RulebookPageSVG,
} from '../rules/RulebookPageSVG';
import { PlayerAidCardContent } from '../rules/PlayerAidCardSVG';

export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;

export type BoardSplitMode = 'two-a4' | 'poster';

export interface CentralTileSpec {
  id: string;
  label: string;
  row: number;
  col: number;
  totalRows: number;
  totalCols: number;
  orientation: 'landscape' | 'portrait';
  sheetWidthMm: number;
  sheetHeightMm: number;
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
  trimX: number;
  trimY: number;
  trimW: number;
  trimH: number;
  placeX: number;
  placeY: number;
  boardKey?: 'districts' | 'actions';
  side?: 'left' | 'right';
  tileScale?: number;
  overlapRightMm?: number;
}

export interface CardPrintSlot {
  card: WillowmereCard;
  backSpec: CardBackSpec;
}

export interface CardPrintSheetSpec {
  sheetIndex: number;
  totalSheets: number;
  slots: CardPrintSlot[];
  deckSummary: string;
}

export const PRINT_BOARD_LAYERS: BoardLayers = {
  grid: true,
  riverContours: true,
  playerBadges: true,
  dimensions: false,
  cropMarks: true,
  ruleNotes: true,
};

export function createEmptyDistrictStates(): Record<DistrictId, DistrictPreviewState> {
  return DISTRICTS.reduce(
    (acc, d) => {
      acc[d.id] = { defense: 3, tempDefense: 0, floods: 0 };
      return acc;
    },
    {} as Record<DistrictId, DistrictPreviewState>
  );
}

export function createEmptyGuildState(guildId?: GuildId): GuildPreviewState {
  const guild = guildId ? GUILDS.find((g) => g.id === guildId) : undefined;
  const start = guild?.startingResources ?? { wood: 2, coral: 1, brass: 1, warmth: 0 };
  return {
    workersPlaced: [true, true, true, false],
    madera: start.wood,
    coral: start.coral,
    laton: start.brass,
    calidez: start.warmth,
    reputacion: 0,
    indicatorsUsed: 0,
  };
}

export function getCardBackForCard(card: WillowmereCard): CardBackSpec {
  if (card.deck === 'Distrito') {
    const match = ALL_CARD_BACKS.find(
      (b) => b.deck === 'Distrito' && b.districtId === card.districtId
    );
    if (match) return match;
  }
  return ALL_CARD_BACKS.find((b) => b.deck === card.deck) || ALL_CARD_BACKS[0];
}

export function getCentralBoardTileSpecs(splitMode: BoardSplitMode): CentralTileSpec[] {
  if (splitMode === 'poster') {
    return [
      {
        id: 'poster',
        label: 'Lámina Combinada 572×210 mm',
        row: 0,
        col: 0,
        totalRows: 1,
        totalCols: 1,
        orientation: 'landscape',
        sheetWidthMm: COMBINED_CENTRAL_WIDTH_MM,
        sheetHeightMm: COMBINED_CENTRAL_HEIGHT_MM,
        cropX: 0,
        cropY: 0,
        cropW: COMBINED_CENTRAL_WIDTH_MM,
        cropH: COMBINED_CENTRAL_HEIGHT_MM,
        trimX: 0,
        trimY: 0,
        trimW: COMBINED_CENTRAL_WIDTH_MM,
        trimH: COMBINED_CENTRAL_HEIGHT_MM,
        placeX: 0,
        placeY: 0,
      },
    ];
  }

  // 'two-a4': 2 A4 Portrait sheets per central board (4 total) at 1.3333x scale (assembled 373.3 × 280 mm)
  const sheetW = A4_WIDTH_MM; // 210
  const sheetH = A4_HEIGHT_MM; // 297
  const tileScale = 4 / 3; // 1.3333x
  const halfLogicalW = SPLIT_BOARD_WIDTH_MM / 2; // 140 mm
  const halfScaledW = halfLogicalW * tileScale; // 186.67 mm
  const boardScaledH = SPLIT_BOARD_HEIGHT_MM * tileScale; // 280 mm
  const overlapRightMm = 5; // 5 mm paste overlap tab on Left sheets
  const leftPlaceX = (sheetW - (halfScaledW + overlapRightMm)) / 2; // ~9.17 mm
  const rightPlaceX = (sheetW - halfScaledW) / 2; // ~11.67 mm
  const placeY = (sheetH - boardScaledH) / 2; // 8.5 mm

  const makeHalfPair = (
    boardKey: 'districts' | 'actions',
    row: number,
    numLabel: string,
    titleShort: string
  ): CentralTileSpec[] => [
    {
      id: `${boardKey}-left`,
      label: `${numLabel}A/4 ${titleShort} · Izq.`,
      row,
      col: 0,
      totalRows: 2,
      totalCols: 2,
      orientation: 'portrait',
      sheetWidthMm: sheetW,
      sheetHeightMm: sheetH,
      cropX: 0,
      cropY: 0,
      cropW: halfLogicalW,
      cropH: SPLIT_BOARD_HEIGHT_MM,
      trimX: leftPlaceX,
      trimY: placeY,
      trimW: halfScaledW,
      trimH: boardScaledH,
      placeX: leftPlaceX,
      placeY,
      boardKey,
      side: 'left',
      tileScale,
      overlapRightMm,
    },
    {
      id: `${boardKey}-right`,
      label: `${numLabel}B/4 ${titleShort} · Der.`,
      row,
      col: 1,
      totalRows: 2,
      totalCols: 2,
      orientation: 'portrait',
      sheetWidthMm: sheetW,
      sheetHeightMm: sheetH,
      cropX: halfLogicalW,
      cropY: 0,
      cropW: halfLogicalW,
      cropH: SPLIT_BOARD_HEIGHT_MM,
      trimX: rightPlaceX,
      trimY: placeY,
      trimW: halfScaledW,
      trimH: boardScaledH,
      placeX: rightPlaceX,
      placeY,
      boardKey,
      side: 'right',
      tileScale,
      overlapRightMm: 0,
    },
  ];

  return [
    ...makeHalfPair('districts', 0, '1', 'Distritos'),
    ...makeHalfPair('actions', 1, '2', 'Acciones'),
  ];
}

export function buildCardPrintSheets(cards: WillowmereCard[]): CardPrintSheetSpec[] {
  const perSheet = 9;
  const totalSheets = Math.max(1, Math.ceil(cards.length / perSheet));
  const sheets: CardPrintSheetSpec[] = [];

  for (let i = 0; i < totalSheets; i += 1) {
    const slice = cards.slice(i * perSheet, (i + 1) * perSheet);
    const slots: CardPrintSlot[] = slice.map((card) => ({
      card,
      backSpec: getCardBackForCard(card),
    }));
    const deckNames = Array.from(new Set(slice.map((c) => c.deck)));
    sheets.push({
      sheetIndex: i + 1,
      totalSheets,
      slots,
      deckSummary: deckNames.join(' · '),
    });
  }

  return sheets;
}

export interface CentralBoardPrintTileSVGProps {
  tile: CentralTileSpec;
  theme: BoardTheme;
  showCutMarks: boolean;
  patternPrefix?: string;
  rotatedPortrait?: boolean;
}

export const CentralBoardPrintTileSVG: React.FC<CentralBoardPrintTileSVGProps> = ({
  tile,
  theme,
  showCutMarks,
  patternPrefix,
  rotatedPortrait = false,
}) => {
  const isPoster = tile.totalRows === 1 && tile.totalCols === 1;
  const isBlueprint = theme === 'blueprint';
  const paperBg = isBlueprint ? '#071420' : '#FFFFFF';
  const inkMuted = isBlueprint ? '#85B6D4' : '#475569';
  const prefix = patternPrefix || `print-central-${tile.id}-${rotatedPortrait ? 'v' : 'h'}`;

  const emptyDistricts = React.useMemo(() => createEmptyDistrictStates(), []);

  if (isPoster) {
    return (
      <CombinedCentralBoardsSVG
        theme={theme}
        layers={{ ...PRINT_BOARD_LAYERS, cropMarks: showCutMarks }}
        playerCountFilter="all"
        tideLevel={2}
        currentRound={1}
        stormLockD8={null}
        placedMeeples={{}}
        districtStates={emptyDistricts}
        showPreviewTokens={false}
        patternPrefix={prefix}
      />
    );
  }

  const isDistricts = tile.boardKey
    ? tile.boardKey === 'districts'
    : tile.id.startsWith('districts');
  const boardName = isDistricts
    ? 'Tablero 1/2 · Distritos y Marea'
    : 'Tablero 2/2 · Acciones y Rondas';

  // Tiled 2× A4 Portrait per central board at 1.3333× scale (assembled 373 × 280 mm)
  if (tile.tileScale && tile.side) {
    const scale = tile.tileScale;
    const isLeft = tile.side === 'left';
    const overlapMm = tile.overlapRightMm ?? 0;
    const clipId = `${prefix}-tile-clip`;
    const seamX = isLeft ? tile.placeX + tile.trimW : tile.placeX;
    const midY = tile.placeY + tile.trimH / 2;
    const botY = tile.placeY + tile.trimH;
    const clipW = isLeft ? tile.trimW + overlapMm : tile.trimW;
    const seamStroke = isBlueprint ? '#67C6E3' : '#0F766E';
    const regFill = isBlueprint ? '#67C6E3' : '#0F766E';
    const sideLabel = isLeft ? 'Hoja A (Izquierda)' : 'Hoja B (Derecha)';

    return (
      <svg
        viewBox={`0 0 ${A4_WIDTH_MM} ${A4_HEIGHT_MM}`}
        className="w-full h-full select-none"
        role="img"
        aria-label={`${boardName} — ${sideLabel} (2× A4 Vertical, escala 1.33×)`}
      >
        <defs>
          {isDistricts ? (
            <DistrictsTideBoardDefs theme={theme} prefix={prefix} />
          ) : (
            <ActionsRoundsBoardDefs theme={theme} prefix={prefix} />
          )}
          <clipPath id={clipId}>
            <rect
              x={tile.placeX}
              y={tile.placeY}
              width={clipW}
              height={tile.trimH}
            />
          </clipPath>
        </defs>

        <rect x="0" y="0" width={A4_WIDTH_MM} height={A4_HEIGHT_MM} fill={paperBg} />

        {/* Clipped & scaled half of the 280×210 mm logical board */}
        <g clipPath={`url(#${clipId})`}>
          <g
            transform={`translate(${tile.placeX}, ${tile.placeY}) scale(${scale}) translate(${-tile.cropX}, 0)`}
          >
            {isDistricts ? (
              <DistrictsTideBoardContent
                theme={theme}
                layers={{ ...PRINT_BOARD_LAYERS, cropMarks: false }}
                tideLevel={2}
                districtStates={emptyDistricts}
                showPreviewTokens={false}
                offsetX={0}
                offsetY={0}
                patternPrefix={prefix}
              />
            ) : (
              <ActionsRoundsBoardContent
                theme={theme}
                layers={{ ...PRINT_BOARD_LAYERS, cropMarks: false }}
                playerCountFilter="all"
                currentRound={1}
                stormLockD8={null}
                placedMeeples={{}}
                showPreviewTokens={false}
                offsetX={0}
                offsetY={0}
                patternPrefix={prefix}
              />
            )}
          </g>
        </g>

        {/* Left sheet 5 mm overlap glue strip wash & instruction */}
        {isLeft && overlapMm > 0 && (
          <g pointerEvents="none">
            <rect
              x={seamX}
              y={tile.placeY}
              width={overlapMm}
              height={tile.trimH}
              fill={isBlueprint ? '#071420' : '#FFFFFF'}
              fillOpacity={0.72}
              stroke={seamStroke}
              strokeWidth={0.28}
              strokeDasharray="1.6 1.2"
            />
            <text
              x={seamX + overlapMm / 2 + 0.7}
              y={midY}
              textAnchor="middle"
              fontSize="2.2"
              fontWeight="700"
              className="font-mono"
              fill={seamStroke}
              transform={`rotate(-90 ${seamX + overlapMm / 2 + 0.7} ${midY})`}
            >
              SOLAPA 5 mm · PEGAR HOJA B AQUÍ (SOLAPAR HASTA LÍNEA PUNTEADA)
            </text>
          </g>
        )}

        {/* Seam dashed line, outer trim frame & alignment registration triangles */}
        {showCutMarks && (
          <g pointerEvents="none">
            <rect
              x={tile.placeX}
              y={tile.placeY}
              width={tile.trimW}
              height={tile.trimH}
              fill="none"
              stroke={inkMuted}
              strokeWidth="0.22"
              strokeOpacity="0.65"
            />
            {/* Exact join seam line */}
            <line
              x1={seamX}
              y1={tile.placeY - 3.5}
              x2={seamX}
              y2={botY + 3.5}
              stroke={seamStroke}
              strokeWidth="0.38"
              strokeDasharray="2.2 1.4"
            />
            {/* Corner trim ticks */}
            <g stroke={inkMuted} strokeWidth="0.3">
              <line x1={tile.placeX - 4} y1={tile.placeY} x2={tile.placeX - 0.8} y2={tile.placeY} />
              <line x1={tile.placeX} y1={tile.placeY - 4} x2={tile.placeX} y2={tile.placeY - 0.8} />
              <line x1={tile.placeX - 4} y1={botY} x2={tile.placeX - 0.8} y2={botY} />
              <line x1={tile.placeX} y1={botY + 0.8} x2={tile.placeX} y2={botY + 4} />
              <line x1={tile.placeX + clipW + 0.8} y1={tile.placeY} x2={tile.placeX + clipW + 4} y2={tile.placeY} />
              <line x1={tile.placeX + clipW} y1={tile.placeY - 4} x2={tile.placeX + clipW} y2={tile.placeY - 0.8} />
              <line x1={tile.placeX + clipW + 0.8} y1={botY} x2={tile.placeX + clipW + 4} y2={botY} />
              <line x1={tile.placeX + clipW} y1={botY + 0.8} x2={tile.placeX + clipW} y2={botY + 4} />
            </g>
            {/* Registration alignment triangles on the seam */}
            {[tile.placeY, midY, botY].map((ry, idx) => (
              <polygon
                key={`reg-${idx}`}
                points={
                  isLeft
                    ? `${seamX},${ry} ${seamX + 2.4},${ry - 1.3} ${seamX + 2.4},${ry + 1.3}`
                    : `${seamX},${ry} ${seamX - 2.4},${ry - 1.3} ${seamX - 2.4},${ry + 1.3}`
                }
                fill={regFill}
              />
            ))}
          </g>
        )}

        <text
          x={A4_WIDTH_MM / 2}
          y="5.1"
          textAnchor="middle"
          fontSize="2.45"
          fontWeight="700"
          className="font-mono"
          fill={inkMuted}
        >
          {boardName} · {sideLabel} · Escala 1.33× (Ensamblado 373 × 280 mm)
        </text>
        <text
          x={A4_WIDTH_MM / 2}
          y={A4_HEIGHT_MM - 3.0}
          textAnchor="middle"
          fontSize="2.2"
          className="font-mono"
          fill={inkMuted}
        >
          {WILLOWMERE_COPYRIGHT_COMPACT_ES} · Imprimir en A4 Vertical al 100 % ·{' '}
          {isLeft ? 'Mantén la solapa de 5 mm para pegar la Hoja B' : 'Recorta el borde izquierdo y alinea con la Hoja A'}
        </text>
      </svg>
    );
  }

  const marginMm = (A4_HEIGHT_MM - SPLIT_BOARD_WIDTH_MM) / 2; // 8.5 mm
  const boardTitle = `${boardName} · 280 × 210 mm`;

  if (rotatedPortrait) {
    return (
      <svg
        viewBox={`0 0 ${A4_WIDTH_MM} ${A4_HEIGHT_MM}`}
        className="w-full h-full select-none"
        role="img"
        aria-label={`Tablero Central Willowmere — ${tile.label} (280 × 210 mm rotado en A4 Vertical)`}
      >
        <defs>
          {isDistricts ? (
            <DistrictsTideBoardDefs theme={theme} prefix={prefix} />
          ) : (
            <ActionsRoundsBoardDefs theme={theme} prefix={prefix} />
          )}
        </defs>

        <rect x="0" y="0" width={A4_WIDTH_MM} height={A4_HEIGHT_MM} fill={paperBg} />

        {/* Rotate 280x210 mm board -90° into [0..210] × [8.5..288.5] at exact 1:1 scale */}
        <g transform={`translate(0, ${marginMm + SPLIT_BOARD_WIDTH_MM}) rotate(-90)`}>
          {isDistricts ? (
            <DistrictsTideBoardContent
              theme={theme}
              layers={{ ...PRINT_BOARD_LAYERS, cropMarks: showCutMarks }}
              tideLevel={2}
              districtStates={emptyDistricts}
              showPreviewTokens={false}
              offsetX={0}
              offsetY={0}
              patternPrefix={prefix}
            />
          ) : (
            <ActionsRoundsBoardContent
              theme={theme}
              layers={{ ...PRINT_BOARD_LAYERS, cropMarks: showCutMarks }}
              playerCountFilter="all"
              currentRound={1}
              stormLockD8={null}
              placedMeeples={{}}
              showPreviewTokens={false}
              offsetX={0}
              offsetY={0}
              patternPrefix={prefix}
            />
          )}
        </g>

        {/* Top & bottom 8.5 mm margin trim marks and horizontal labels */}
        {showCutMarks && (
          <g stroke={inkMuted} strokeWidth="0.3" pointerEvents="none">
            <line x1="0" y1={marginMm} x2="6" y2={marginMm} />
            <line x1={A4_WIDTH_MM - 6} y1={marginMm} x2={A4_WIDTH_MM} y2={marginMm} />
            <line x1="0" y1={marginMm + SPLIT_BOARD_WIDTH_MM} x2="6" y2={marginMm + SPLIT_BOARD_WIDTH_MM} />
            <line
              x1={A4_WIDTH_MM - 6}
              y1={marginMm + SPLIT_BOARD_WIDTH_MM}
              x2={A4_WIDTH_MM}
              y2={marginMm + SPLIT_BOARD_WIDTH_MM}
            />
          </g>
        )}

        <text
          x={A4_WIDTH_MM / 2}
          y="5.2"
          textAnchor="middle"
          fontSize="2.2"
          className="font-mono"
          fill={inkMuted}
        >
          {boardTitle} · Escala 1:1 en A4 Vertical (Rot. 90°)
        </text>
        <text
          x={A4_WIDTH_MM / 2}
          y={A4_HEIGHT_MM - 3.2}
          textAnchor="middle"
          fontSize="2.1"
          className="font-mono"
          fill={inkMuted}
        >
          {WILLOWMERE_COPYRIGHT_COMPACT_ES} · Imprimir al 100 % (Vertical)
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${A4_HEIGHT_MM} ${A4_WIDTH_MM}`}
      className="w-full h-full select-none"
      role="img"
      aria-label={`Tablero Central Willowmere — ${tile.label} (280 × 210 mm)`}
    >
      <defs>
        {isDistricts ? (
          <DistrictsTideBoardDefs theme={theme} prefix={prefix} />
        ) : (
          <ActionsRoundsBoardDefs theme={theme} prefix={prefix} />
        )}
      </defs>

      <rect x="0" y="0" width={A4_HEIGHT_MM} height={A4_WIDTH_MM} fill={paperBg} />

      {isDistricts ? (
        <DistrictsTideBoardContent
          theme={theme}
          layers={{ ...PRINT_BOARD_LAYERS, cropMarks: showCutMarks }}
          tideLevel={2}
          districtStates={emptyDistricts}
          showPreviewTokens={false}
          offsetX={marginMm}
          offsetY={0}
          patternPrefix={prefix}
        />
      ) : (
        <ActionsRoundsBoardContent
          theme={theme}
          layers={{ ...PRINT_BOARD_LAYERS, cropMarks: showCutMarks }}
          playerCountFilter="all"
          currentRound={1}
          stormLockD8={null}
          placedMeeples={{}}
          showPreviewTokens={false}
          offsetX={marginMm}
          offsetY={0}
          patternPrefix={prefix}
        />
      )}

      {/* Side Margin Cut Marks & Scale Info in 8.5 mm Margins */}
      {showCutMarks && (
        <g stroke={inkMuted} strokeWidth="0.3" pointerEvents="none">
          <line x1={marginMm} y1="0" x2={marginMm} y2="6" />
          <line x1={marginMm} y1={A4_WIDTH_MM - 6} x2={marginMm} y2={A4_WIDTH_MM} />
          <line x1={marginMm + SPLIT_BOARD_WIDTH_MM} y1="0" x2={marginMm + SPLIT_BOARD_WIDTH_MM} y2="6" />
          <line
            x1={marginMm + SPLIT_BOARD_WIDTH_MM}
            y1={A4_WIDTH_MM - 6}
            x2={marginMm + SPLIT_BOARD_WIDTH_MM}
            y2={A4_WIDTH_MM}
          />
        </g>
      )}

      <text
        x="4.8"
        y={A4_WIDTH_MM / 2}
        textAnchor="middle"
        fontSize="2.2"
        className="font-mono"
        fill={inkMuted}
        transform={`rotate(-90 4.8 ${A4_WIDTH_MM / 2})`}
      >
        {boardTitle} (Vista previa · PDF/ZIP en A4 Vertical 1:1)
      </text>
      <text
        x={A4_HEIGHT_MM - 4.8}
        y={A4_WIDTH_MM / 2}
        textAnchor="middle"
        fontSize="2.1"
        className="font-mono"
        fill={inkMuted}
        transform={`rotate(90 ${A4_HEIGHT_MM - 4.8} ${A4_WIDTH_MM / 2})`}
      >
        {WILLOWMERE_COPYRIGHT_COMPACT_ES} · Imprimir al 100 %
      </text>
    </svg>
  );
};

export interface GuildBoardPrintSheetSVGProps {
  guildId: GuildId;
  theme: BoardTheme;
  showCutMarks: boolean;
  patternPrefix?: string;
  rotatedPortrait?: boolean;
}

export const GuildBoardPrintSheetSVG: React.FC<GuildBoardPrintSheetSVGProps> = ({
  guildId,
  theme,
  showCutMarks,
  patternPrefix,
  rotatedPortrait = false,
}) => {
  const guild = GUILDS.find((g) => g.id === guildId) || GUILDS[0];
  const isBlueprint = theme === 'blueprint';
  const paperBg = isBlueprint ? '#071420' : '#FFFFFF';
  const inkMuted = isBlueprint ? '#85B6D4' : '#475569';
  const marginMm = (A4_HEIGHT_MM - GUILD_BOARD_WIDTH_MM) / 2; // 8.5 mm
  const prefix = patternPrefix || `print-guild-${guild.id}-${rotatedPortrait ? 'v' : 'h'}`;
  const state = React.useMemo(() => createEmptyGuildState(guild.id), [guild.id]);

  if (rotatedPortrait) {
    return (
      <svg
        viewBox={`0 0 ${A4_WIDTH_MM} ${A4_HEIGHT_MM}`}
        className="w-full h-full select-none"
        role="img"
        aria-label={`Tablero de Gremio ${guild.name} — Hoja A4 Vertical (280 × 210 mm rotado 90°)`}
      >
        <defs>
          <GuildBoardDefs theme={theme} prefix={prefix} />
        </defs>

        <rect x="0" y="0" width={A4_WIDTH_MM} height={A4_HEIGHT_MM} fill={paperBg} />

        {/* Rotate 280x210 mm board -90° into [0..210] × [8.5..288.5] at exact 1:1 scale */}
        <g transform={`translate(0, ${marginMm + GUILD_BOARD_WIDTH_MM}) rotate(-90)`}>
          <GuildBoardContent
            guild={guild}
            theme={theme}
            layers={{ ...PRINT_BOARD_LAYERS, cropMarks: showCutMarks }}
            state={state}
            showPreviewTokens={false}
            offsetX={0}
            offsetY={0}
            patternPrefix={prefix}
          />
        </g>

        {showCutMarks && (
          <g stroke={inkMuted} strokeWidth="0.3" pointerEvents="none">
            <line x1="0" y1={marginMm} x2="6" y2={marginMm} />
            <line x1={A4_WIDTH_MM - 6} y1={marginMm} x2={A4_WIDTH_MM} y2={marginMm} />
            <line x1="0" y1={marginMm + GUILD_BOARD_WIDTH_MM} x2="6" y2={marginMm + GUILD_BOARD_WIDTH_MM} />
            <line
              x1={A4_WIDTH_MM - 6}
              y1={marginMm + GUILD_BOARD_WIDTH_MM}
              x2={A4_WIDTH_MM}
              y2={marginMm + GUILD_BOARD_WIDTH_MM}
            />
          </g>
        )}

        <text
          x={A4_WIDTH_MM / 2}
          y="5.2"
          textAnchor="middle"
          fontSize="2.2"
          className="font-mono"
          fill={inkMuted}
        >
          {guild.fullTitle} · 280 × 210 mm · Escala 1:1 en A4 Vertical (Rot. 90°)
        </text>
        <text
          x={A4_WIDTH_MM / 2}
          y={A4_HEIGHT_MM - 3.2}
          textAnchor="middle"
          fontSize="2.1"
          className="font-mono"
          fill={inkMuted}
        >
          {WILLOWMERE_COPYRIGHT_COMPACT_ES} · Imprimir al 100 % (Vertical)
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${A4_HEIGHT_MM} ${A4_WIDTH_MM}`}
      className="w-full h-full select-none"
      role="img"
      aria-label={`Tablero de Gremio ${guild.name} — Hoja A4 (280 × 210 mm)`}
    >
      <defs>
        <GuildBoardDefs theme={theme} prefix={prefix} />
      </defs>

      <rect x="0" y="0" width={A4_HEIGHT_MM} height={A4_WIDTH_MM} fill={paperBg} />

      <GuildBoardContent
        guild={guild}
        theme={theme}
        layers={{ ...PRINT_BOARD_LAYERS, cropMarks: showCutMarks }}
        state={state}
        showPreviewTokens={false}
        offsetX={marginMm}
        offsetY={0}
        patternPrefix={prefix}
      />

      {/* Side Margin Cut Marks & Scale Info in 8.5 mm Margins */}
      {showCutMarks && (
        <g stroke={inkMuted} strokeWidth="0.3" pointerEvents="none">
          <line x1={marginMm} y1="0" x2={marginMm} y2="6" />
          <line x1={marginMm} y1={A4_WIDTH_MM - 6} x2={marginMm} y2={A4_WIDTH_MM} />
          <line x1={marginMm + GUILD_BOARD_WIDTH_MM} y1="0" x2={marginMm + GUILD_BOARD_WIDTH_MM} y2="6" />
          <line
            x1={marginMm + GUILD_BOARD_WIDTH_MM}
            y1={A4_WIDTH_MM - 6}
            x2={marginMm + GUILD_BOARD_WIDTH_MM}
            y2={A4_WIDTH_MM}
          />
        </g>
      )}

      <text
        x="4.8"
        y={A4_WIDTH_MM / 2}
        textAnchor="middle"
        fontSize="2.2"
        className="font-mono"
        fill={inkMuted}
        transform={`rotate(-90 4.8 ${A4_WIDTH_MM / 2})`}
      >
        {guild.fullTitle} · 280 × 210 mm (Vista previa · PDF/ZIP en A4 Vertical 1:1)
      </text>
      <text
        x={A4_HEIGHT_MM - 4.8}
        y={A4_WIDTH_MM / 2}
        textAnchor="middle"
        fontSize="2.1"
        className="font-mono"
        fill={inkMuted}
        transform={`rotate(90 ${A4_HEIGHT_MM - 4.8} ${A4_WIDTH_MM / 2})`}
      >
        {WILLOWMERE_COPYRIGHT_COMPACT_ES} · Imprimir al 100 %
      </text>
    </svg>
  );
};

export interface CardGridPrintSheetSVGProps {
  sheet: CardPrintSheetSpec;
  side: 'front' | 'back';
  theme: BoardTheme;
  showEnClaro: boolean;
  showCutMarks: boolean;
}

export const CardGridPrintSheetSVG: React.FC<CardGridPrintSheetSVGProps> = ({
  sheet,
  side,
  theme,
  showEnClaro,
  showCutMarks,
}) => {
  const isBlueprint = theme === 'blueprint';
  const paperBg = isBlueprint ? '#071420' : '#FFFFFF';
  const inkPrimary = isBlueprint ? '#E2F1FA' : '#0F2942';
  const inkMuted = isBlueprint ? '#85B6D4' : '#475569';
  const accent = isBlueprint ? '#67C6E3' : '#1D4E78';
  const cropStroke = isBlueprint ? '#67C6E3' : '#64748B';

  const cols = 3;
  const rows = 3;
  const gapMm = 1.5;
  const gridW = cols * POKER_CARD_WIDTH_MM + (cols - 1) * gapMm; // 192 mm
  const gridH = rows * POKER_CARD_HEIGHT_MM + (rows - 1) * gapMm; // 267 mm
  const startX = (A4_WIDTH_MM - gridW) / 2; // 9 mm
  const startY = 16; // 16 .. 283 mm

  const colBoundsX = [
    startX,
    startX + POKER_CARD_WIDTH_MM,
    startX + POKER_CARD_WIDTH_MM + gapMm,
    startX + 2 * POKER_CARD_WIDTH_MM + gapMm,
    startX + 2 * POKER_CARD_WIDTH_MM + 2 * gapMm,
    startX + gridW,
  ];
  const rowBoundsY = [
    startY,
    startY + POKER_CARD_HEIGHT_MM,
    startY + POKER_CARD_HEIGHT_MM + gapMm,
    startY + 2 * POKER_CARD_HEIGHT_MM + gapMm,
    startY + 2 * POKER_CARD_HEIGHT_MM + 2 * gapMm,
    startY + gridH,
  ];

  return (
    <svg
      viewBox={`0 0 ${A4_WIDTH_MM} ${A4_HEIGHT_MM}`}
      className="w-full h-full select-none"
      role="img"
      aria-label={`Hoja de cartas ${sheet.sheetIndex} de ${sheet.totalSheets} (${side === 'front' ? 'Anverso' : 'Dorso'})`}
    >
      <rect x="0" y="0" width={A4_WIDTH_MM} height={A4_HEIGHT_MM} fill={paperBg} />

      {/* Sheet Header */}
      <text
        x={startX}
        y="8.5"
        fontSize="3.4"
        fontWeight="700"
        className="font-display"
        fill={inkPrimary}
      >
        WILLOWMERE · MAZOS 63 × 88 mm · HOJA {sheet.sheetIndex}/{sheet.totalSheets} (
        {side === 'front' ? 'ANVERSOS' : 'DORSOS ESPEJADOS DÚPLEX'})
      </text>
      <text
        x={startX + gridW}
        y="8.5"
        textAnchor="end"
        fontSize="2.3"
        fontWeight="600"
        className="font-mono"
        fill={accent}
      >
        {sheet.deckSummary} ({sheet.slots.length} cartas)
      </text>

      {/* Cards 3x3 Grid */}
      {sheet.slots.map((slot, idx) => {
        const row = Math.floor(idx / cols);
        const rawCol = idx % cols;
        // Mirror columns horizontally for duplex back-side alignment (flip on long edge)
        const col = side === 'back' ? cols - 1 - rawCol : rawCol;
        const x = startX + col * (POKER_CARD_WIDTH_MM + gapMm);
        const y = startY + row * (POKER_CARD_HEIGHT_MM + gapMm);
        return (
          <g key={`${slot.card.id}-${side}`} transform={`translate(${x}, ${y})`}>
            {side === 'front' ? (
              <CardContent card={slot.card} theme={theme} showEnClaro={showEnClaro} />
            ) : (
              <CardBackContent back={slot.backSpec} theme={theme} />
            )}
          </g>
        );
      })}

      {/* External Trim Marks Around Grid */}
      {showCutMarks && (
        <g stroke={cropStroke} strokeWidth="0.26" pointerEvents="none">
          {colBoundsX.map((cx, i) => (
            <React.Fragment key={`cx-${i}`}>
              <line x1={cx} y1={startY - 3.8} x2={cx} y2={startY - 0.6} />
              <line x1={cx} y1={startY + gridH + 0.6} x2={cx} y2={startY + gridH + 3.8} />
            </React.Fragment>
          ))}
          {rowBoundsY.map((ry, i) => (
            <React.Fragment key={`ry-${i}`}>
              <line x1={startX - 3.8} y1={ry} x2={startX - 0.6} y2={ry} />
              <line x1={startX + gridW + 0.6} y1={ry} x2={startX + gridW + 3.8} y2={ry} />
            </React.Fragment>
          ))}
        </g>
      )}

      {/* Footer + 50 mm Calibration Bar */}
      <g>
        <line
          x1={startX}
          y1="290.5"
          x2={startX + 50}
          y2="290.5"
          stroke={inkPrimary}
          strokeWidth="0.45"
        />
        <line x1={startX} y1="289.2" x2={startX} y2="291.8" stroke={inkPrimary} strokeWidth="0.4" />
        <line x1={startX + 50} y1="289.2" x2={startX + 50} y2="291.8" stroke={inkPrimary} strokeWidth="0.4" />
        <text x={startX + 52.5} y="291.3" fontSize="2.1" className="font-mono" fill={inkMuted}>
          50 mm (100 % real)
        </text>
        <text
          x={startX + gridW}
          y="291.3"
          textAnchor="end"
          fontSize="2.1"
          className="font-mono"
          fill={inkMuted}
        >
          {WILLOWMERE_COPYRIGHT_COMPACT_ES}
        </text>
      </g>
    </svg>
  );
};

export interface RulebookPrintSheetSVGProps {
  page: RulebookPageSpec;
  totalPages: number;
}

export const RulebookPrintSheetSVG: React.FC<RulebookPrintSheetSVGProps> = ({
  page,
  totalPages,
}) => (
  <RulebookPageSVG page={page} totalPages={totalPages} />
);

export const MIN_PLAYER_AID_SETS = 1;
export const MAX_PLAYER_AID_SETS = 5;
export const DEFAULT_PLAYER_AID_SETS = 5;

export interface PlayerAidTarotPrintSheetSVGProps {
  setIndex: number;
  totalSets: number;
  showCutMarks: boolean;
  clipPrefix?: string;
}

const AID_SHEET_SIDES: { side: PlayerAidSideId; col: 0 | 1; row: 0 | 1; pairTag: string }[] = [
  { side: 'aid1_front', col: 0, row: 0, pairTag: 'CARTA 1A · Frente' },
  { side: 'aid1_back', col: 1, row: 0, pairTag: 'CARTA 1B · Dorso' },
  { side: 'aid2_front', col: 0, row: 1, pairTag: 'CARTA 2A · Frente' },
  { side: 'aid2_back', col: 1, row: 1, pairTag: 'CARTA 2B · Dorso' },
];

export const PlayerAidTarotPrintSheetSVG: React.FC<PlayerAidTarotPrintSheetSVGProps> = ({
  setIndex,
  totalSets,
  showCutMarks,
  clipPrefix = 'pnp-aid',
}) => {
  const gapX = 8;
  const gapY = 12;
  const gridW = TAROT_CARD_WIDTH_MM * 2 + gapX; // 148 mm
  const gridH = TAROT_CARD_HEIGHT_MM * 2 + gapY; // 252 mm
  const startX = (A4_WIDTH_MM - gridW) / 2; // 31 mm margins
  const startY = (A4_HEIGHT_MM - gridH) / 2; // 22.5 mm margins

  const colBoundsX = [
    startX,
    startX + TAROT_CARD_WIDTH_MM,
    startX + TAROT_CARD_WIDTH_MM + gapX,
    startX + gridW,
  ];
  const rowBoundsY = [
    startY,
    startY + TAROT_CARD_HEIGHT_MM,
    startY + TAROT_CARD_HEIGHT_MM + gapY,
    startY + gridH,
  ];

  const inkPrimary = '#0F172A';
  const inkMuted = '#475569';
  const cropStroke = '#64748B';
  const uniquePrefix = `${clipPrefix}-s${setIndex}`;

  return (
    <svg
      viewBox={`0 0 ${A4_WIDTH_MM} ${A4_HEIGHT_MM}`}
      className="w-full h-full select-none"
      role="img"
      aria-label={`Cartas de Ayuda Tarot — Set ${setIndex} de ${totalSets} (4 caras en 1 A4)`}
    >
      <rect x="0" y="0" width={A4_WIDTH_MM} height={A4_HEIGHT_MM} fill="#FFFFFF" />

      {/* Sheet Header */}
      <text
        x={A4_WIDTH_MM / 2}
        y="9.2"
        textAnchor="middle"
        fontSize="3.1"
        fontWeight="700"
        className="font-display"
        fill={inkPrimary}
      >
        {`CARTAS DE AYUDA · TAROT 70 × 120 mm · SET ${setIndex}/${totalSets}`}
      </text>
      <text
        x={A4_WIDTH_MM / 2}
        y="13.4"
        textAnchor="middle"
        fontSize="2.2"
        className="font-mono"
        fill={inkMuted}
      >
        Una sola cara (sin dúplex): recorta las 4 piezas y coloca 1A+1B y 2A+2B dorso con dorso en funda Tarot
      </text>

      {/* 4 Tarot Sides (Exact 1:1 scale) */}
      {AID_SHEET_SIDES.map((slot) => {
        const tx = startX + slot.col * (TAROT_CARD_WIDTH_MM + gapX);
        const ty = startY + slot.row * (TAROT_CARD_HEIGHT_MM + gapY);
        const spec = PLAYER_AID_CARDS[slot.side];
        return (
          <g key={slot.side}>
            <text
              x={tx + TAROT_CARD_WIDTH_MM / 2}
              y={ty - 2.1}
              textAnchor="middle"
              fontSize="2.15"
              fontWeight="700"
              className="font-mono"
              fill={inkMuted}
            >
              {`${slot.pairTag} · ${spec.cardLabel}`}
            </text>
            <g transform={`translate(${tx}, ${ty})`}>
              <PlayerAidCardContent side={slot.side} clipPrefix={uniquePrefix} />
              <rect
                x={0}
                y={0}
                width={TAROT_CARD_WIDTH_MM}
                height={TAROT_CARD_HEIGHT_MM}
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="0.22"
              />
            </g>
          </g>
        );
      })}

      {/* External Cut Marks Around All 4 Cards */}
      {showCutMarks && (
        <g stroke={cropStroke} strokeWidth="0.26" pointerEvents="none">
          {colBoundsX.map((cx, i) => (
            <React.Fragment key={`aid-cx-${i}`}>
              <line x1={cx} y1={startY - 4.5} x2={cx} y2={startY - 0.8} />
              <line x1={cx} y1={startY + gridH + 0.8} x2={cx} y2={startY + gridH + 4.5} />
              {/* Center gutter trim ticks */}
              <line
                x1={cx}
                y1={startY + TAROT_CARD_HEIGHT_MM + 0.8}
                x2={cx}
                y2={startY + TAROT_CARD_HEIGHT_MM + 4.0}
              />
              <line
                x1={cx}
                y1={startY + TAROT_CARD_HEIGHT_MM + gapY - 4.0}
                x2={cx}
                y2={startY + TAROT_CARD_HEIGHT_MM + gapY - 0.8}
              />
            </React.Fragment>
          ))}
          {rowBoundsY.map((ry, i) => (
            <React.Fragment key={`aid-ry-${i}`}>
              <line x1={startX - 4.5} y1={ry} x2={startX - 0.8} y2={ry} />
              <line x1={startX + gridW + 0.8} y1={ry} x2={startX + gridW + 4.5} y2={ry} />
              {/* Center gutter trim ticks */}
              <line
                x1={startX + TAROT_CARD_WIDTH_MM + 0.8}
                y1={ry}
                x2={startX + TAROT_CARD_WIDTH_MM + 3.4}
                y2={ry}
              />
              <line
                x1={startX + TAROT_CARD_WIDTH_MM + gapX - 3.4}
                y1={ry}
                x2={startX + TAROT_CARD_WIDTH_MM + gapX - 0.8}
                y2={ry}
              />
            </React.Fragment>
          ))}
        </g>
      )}

      {/* Footer + 50 mm Calibration Bar */}
      <g>
        <line
          x1={startX}
          y1="286.2"
          x2={startX + 50}
          y2="286.2"
          stroke={inkPrimary}
          strokeWidth="0.45"
        />
        <line x1={startX} y1="284.9" x2={startX} y2="287.5" stroke={inkPrimary} strokeWidth="0.4" />
        <line
          x1={startX + 50}
          y1="284.9"
          x2={startX + 50}
          y2="287.5"
          stroke={inkPrimary}
          strokeWidth="0.4"
        />
        <text x={startX + 52.5} y="287.0" fontSize="2.1" className="font-mono" fill={inkMuted}>
          50 mm (100 % real)
        </text>
        <text
          x={startX + gridW}
          y="287.0"
          textAnchor="end"
          fontSize="2.1"
          className="font-mono"
          fill={inkMuted}
        >
          {WILLOWMERE_COPYRIGHT_COMPACT_ES}
        </text>
      </g>
    </svg>
  );
};

export { RULEBOOK_PAGE_WIDTH_MM, RULEBOOK_PAGE_HEIGHT_MM };
