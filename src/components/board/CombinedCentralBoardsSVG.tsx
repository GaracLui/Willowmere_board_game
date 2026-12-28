import React, { forwardRef } from 'react';
import {
  BoardLayers,
  BoardTheme,
  COMBINED_CENTRAL_HEIGHT_MM,
  COMBINED_CENTRAL_WIDTH_MM,
  DistrictId,
  GuildId,
  PlayerCountFilter,
  SPLIT_BOARD_WIDTH_MM,
} from '../../data/willowmereBoardData';
import {
  CENTRAL_BOARD_PALETTES,
  DistrictPreviewState,
  DistrictsTideBoardContent,
  DistrictsTideBoardDefs,
} from './DistrictsTideBoardSVG';
import {
  ActionsRoundsBoardContent,
  ActionsRoundsBoardDefs,
} from './ActionsRoundsBoardSVG';

export interface CombinedCentralBoardsSVGProps {
  theme: BoardTheme;
  layers: BoardLayers;
  playerCountFilter: PlayerCountFilter;
  tideLevel: number;
  currentRound: number;
  stormLockD8: number | null;
  placedMeeples: Record<string, GuildId>;
  districtStates: Record<DistrictId, DistrictPreviewState>;
  showPreviewTokens: boolean;
  patternPrefix?: string;
  className?: string;
  onNodeClick?: (nodeId: string) => void;
  onTideClick?: (level: number) => void;
  onRoundClick?: (round: number) => void;
  onActionD8Click?: (d8: number) => void;
  onDistrictDefenseClick?: (districtId: DistrictId, level: number) => void;
  onDistrictTempClick?: (districtId: DistrictId) => void;
  onDistrictFloodClick?: (districtId: DistrictId) => void;
}

export const CombinedCentralBoardsSVG = forwardRef<SVGSVGElement, CombinedCentralBoardsSVGProps>(
  (
    {
      theme,
      layers,
      playerCountFilter,
      tideLevel,
      currentRound,
      stormLockD8,
      placedMeeples,
      districtStates,
      showPreviewTokens,
      patternPrefix = 'willowmere-comb',
      className = 'w-full h-full select-none',
      onNodeClick,
      onTideClick,
      onRoundClick,
      onActionD8Click,
      onDistrictDefenseClick,
      onDistrictTempClick,
      onDistrictFloodClick,
    },
    ref
  ) => {
    const p = CENTRAL_BOARD_PALETTES[theme];
    const gutterStartX = SPLIT_BOARD_WIDTH_MM; // 280
    const rightBoardOffsetX = SPLIT_BOARD_WIDTH_MM + 12; // 292 (12 mm gap)

    return (
      <svg
        ref={ref}
        viewBox={`0 0 ${COMBINED_CENTRAL_WIDTH_MM} ${COMBINED_CENTRAL_HEIGHT_MM}`}
        className={className}
        role="img"
        aria-label="Tableros Centrales de Willowmere combinados lado a lado (572 × 210 mm)"
      >
        <defs>
          <DistrictsTideBoardDefs theme={theme} prefix={`${patternPrefix}-d`} />
          <ActionsRoundsBoardDefs theme={theme} prefix={`${patternPrefix}-a`} />
        </defs>

        {/* Backdrop across gutter */}
        <rect
          x="0"
          y="0"
          width={COMBINED_CENTRAL_WIDTH_MM}
          height={COMBINED_CENTRAL_HEIGHT_MM}
          fill={theme === 'blueprint' ? '#071420' : '#E2E8F0'}
        />

        {/* Board 1: Districts & River Tide (Left, 280 x 210 mm) */}
        <DistrictsTideBoardContent
          theme={theme}
          layers={layers}
          tideLevel={tideLevel}
          districtStates={districtStates}
          showPreviewTokens={showPreviewTokens}
          patternPrefix={`${patternPrefix}-d`}
          offsetX={0}
          offsetY={0}
          onTideClick={onTideClick}
          onDistrictDefenseClick={onDistrictDefenseClick}
          onDistrictTempClick={onDistrictTempClick}
          onDistrictFloodClick={onDistrictFloodClick}
        />

        {/* 12 mm Center Gutter Divider */}
        <g pointerEvents="none">
          <line
            x1={gutterStartX + 6}
            y1="6"
            x2={gutterStartX + 6}
            y2={COMBINED_CENTRAL_HEIGHT_MM - 6}
            stroke={p.strokeSecondary}
            strokeWidth="0.4"
            strokeDasharray="3 2"
          />
          <text
            x={gutterStartX + 6}
            y={COMBINED_CENTRAL_HEIGHT_MM / 2}
            textAnchor="middle"
            fontSize="2.2"
            fontWeight="600"
            className="font-mono"
            fill={p.textMuted}
            transform={`rotate(-90 ${gutterStartX + 6} ${COMBINED_CENTRAL_HEIGHT_MM / 2})`}
          >
            SEPARACIÓN ENTRE TABLEROS (12 mm) · 2 × (280 × 210 mm)
          </text>
        </g>

        {/* Board 2: Municipal Actions & Seasonal Rounds (Right, 280 x 210 mm) */}
        <ActionsRoundsBoardContent
          theme={theme}
          layers={layers}
          playerCountFilter={playerCountFilter}
          currentRound={currentRound}
          stormLockD8={stormLockD8}
          placedMeeples={placedMeeples}
          showPreviewTokens={showPreviewTokens}
          patternPrefix={`${patternPrefix}-a`}
          offsetX={rightBoardOffsetX}
          offsetY={0}
          onNodeClick={onNodeClick}
          onRoundClick={onRoundClick}
          onActionD8Click={onActionD8Click}
        />
      </svg>
    );
  }
);

CombinedCentralBoardsSVG.displayName = 'CombinedCentralBoardsSVG';
