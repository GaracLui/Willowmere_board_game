import React, { forwardRef } from 'react';
import {
  BoardLayers,
  BoardTheme,
  COMBINED_SHEET_HEIGHT_MM,
  COMBINED_SHEET_WIDTH_MM,
  GUILDS,
  GuildId,
} from '../../data/willowmereBoardData';
import {
  GuildBoardContent,
  GuildBoardDefs,
  GuildPreviewState,
} from './GuildBoardSVG';

export interface AllGuildsSheetSVGProps {
  theme: BoardTheme;
  layers: BoardLayers;
  guildStates: Record<GuildId, GuildPreviewState>;
  showPreviewTokens: boolean;
  onToggleWorker?: (guildId: GuildId, index: 0 | 1 | 2 | 3) => void;
  onResourceClick?: (
    guildId: GuildId,
    resource: 'madera' | 'coral' | 'laton' | 'calidez',
    value: number
  ) => void;
  onReputationClick?: (guildId: GuildId, value: number) => void;
  onIndicatorClick?: (guildId: GuildId, count: number) => void;
}

const SHEET_POSITIONS: { guildId: GuildId; x: number; y: number }[] = [
  { guildId: 'carpinteros', x: 10, y: 10 },
  { guildId: 'canteros', x: 300, y: 10 },
  { guildId: 'fundidores', x: 590, y: 10 },
  { guildId: 'mercaderes', x: 155, y: 230 },
  { guildId: 'vigias', x: 445, y: 230 },
];

export const AllGuildsSheetSVG = forwardRef<SVGSVGElement, AllGuildsSheetSVGProps>(
  (
    {
      theme,
      layers,
      guildStates,
      showPreviewTokens,
      onToggleWorker,
      onResourceClick,
      onReputationClick,
      onIndicatorClick,
    },
    ref
  ) => {
    const sheetBg = theme === 'blueprint' ? '#071420' : '#E2E8F0';
    const textMuted = theme === 'blueprint' ? '#6D98B6' : '#475569';

    return (
      <svg
        ref={ref}
        viewBox={`0 0 ${COMBINED_SHEET_WIDTH_MM} ${COMBINED_SHEET_HEIGHT_MM}`}
        className="w-full h-full select-none"
        role="img"
        aria-label="Lámina Completa de los 5 Tableros de Gremio de Willowmere (880 x 450 mm)"
      >
        <defs>
          <GuildBoardDefs theme={theme} prefix="sheet" />
        </defs>

        <rect
          x="0"
          y="0"
          width={COMBINED_SHEET_WIDTH_MM}
          height={COMBINED_SHEET_HEIGHT_MM}
          fill={sheetBg}
        />

        {SHEET_POSITIONS.map((pos) => {
          const guild = GUILDS.find((g) => g.id === pos.guildId)!;
          return (
            <GuildBoardContent
              key={pos.guildId}
              guild={guild}
              theme={theme}
              layers={layers}
              state={guildStates[pos.guildId]}
              showPreviewTokens={showPreviewTokens}
              offsetX={pos.x}
              offsetY={pos.y}
              patternPrefix="sheet"
              onToggleWorker={onToggleWorker}
              onResourceClick={onResourceClick}
              onReputationClick={onReputationClick}
              onIndicatorClick={onIndicatorClick}
            />
          );
        })}

        <text
          x={COMBINED_SHEET_WIDTH_MM / 2}
          y={COMBINED_SHEET_HEIGHT_MM - 3.5}
          textAnchor="middle"
          fontSize="4.2"
          fontWeight="600"
          className="font-mono"
          fill={textMuted}
        >
          WILLOWMERE · LÁMINA COMBINADA DE 5 TABLEROS DE GREMIO · 5 × (280 × 210 mm) · PEONES 16 mm · 10 INDICADORES · RESUMEN 🏆
        </text>
      </svg>
    );
  }
);

AllGuildsSheetSVG.displayName = 'AllGuildsSheetSVG';
