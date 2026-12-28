import React, { forwardRef } from 'react';
import {
  ACTION_SPACES,
  BoardLayers,
  BoardTheme,
  GUILDS,
  GuildId,
  MeepleNodeSpec,
  PlayerCountFilter,
  SEASONS,
  SPLIT_BOARD_HEIGHT_MM,
  SPLIT_BOARD_WIDTH_MM,
  isNodeActiveForPlayerCount,
} from '../../data/willowmereBoardData';
import { getGuildColors } from '../../data/accessibilityPalette';
import { usePaletteMode } from '../accessibility/PaletteContext';
import { CENTRAL_BOARD_PALETTES } from './DistrictsTideBoardSVG';
import { renderInlineLineNodes } from '../cards/CardInlineText';

export interface ActionsRoundsBoardSVGProps {
  theme: BoardTheme;
  layers: BoardLayers;
  playerCountFilter: PlayerCountFilter;
  currentRound: number;
  stormLockD8: number | null;
  placedMeeples: Record<string, GuildId>;
  showPreviewTokens: boolean;
  patternPrefix?: string;
  offsetX?: number;
  offsetY?: number;
  x?: number;
  y?: number;
  width?: number | string;
  height?: number | string;
  viewBox?: string;
  className?: string;
  onNodeClick?: (nodeId: string) => void;
  onRoundClick?: (round: number) => void;
  onActionD8Click?: (d8: number) => void;
}

function getNodeStrokeDasharray(tier: MeepleNodeSpec['tier']): string | undefined {
  if (tier === '2-5J' || tier === '3J' || tier === '3-4J' || tier === '3-5J') return '2.2 1.2';
  if (tier === '4-5J' || tier === '5J') return '0.8 1.3';
  return undefined;
}

export const StandardMeepleVector: React.FC<{
  cx: number;
  cy: number;
  fill: string;
  stroke: string;
  initial: string;
}> = ({ cx, cy, fill, stroke, initial }) => {
  const scale = 0.62;
  const tx = cx - 12 * scale;
  const ty = cy - 12 * scale;
  return (
    <g transform={`translate(${tx}, ${ty}) scale(${scale})`} pointerEvents="none">
      <path
        d="M12 2.5 C13.9 2.5 15.2 3.9 15.2 5.7 C15.2 6.8 14.6 7.8 13.7 8.4 L19.8 10.6 C20.6 10.9 20.9 11.9 20.4 12.6 L19.3 14.1 C18.8 14.7 17.9 14.9 17.2 14.5 L14.8 13.2 L16.9 20.3 C17.1 21 16.6 21.6 15.9 21.6 H13.4 L12 17.6 L10.6 21.6 H8.1 C7.4 21.6 6.9 21 7.1 20.3 L9.2 13.2 L6.8 14.5 C6.1 14.9 5.2 14.7 4.7 14.1 L3.6 12.6 C3.1 11.9 3.4 10.9 4.2 10.6 L10.3 8.4 C9.4 7.8 8.8 6.8 8.8 5.7 C8.8 3.9 10.1 2.5 12 2.5 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      <text
        x="12"
        y="15.2"
        textAnchor="middle"
        fontSize="4.6"
        fontWeight="700"
        className="font-mono"
        fill="#FFFFFF"
      >
        {initial}
      </text>
    </g>
  );
};

export const ActionsRoundsBoardDefs: React.FC<{
  theme: BoardTheme;
  prefix: string;
}> = ({ theme, prefix }) => {
  const p = CENTRAL_BOARD_PALETTES[theme];
  return (
    <>
      <pattern
        id={`${prefix}-grid-10mm`}
        width="10"
        height="10"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M 10 0 L 0 0 0 10"
          fill="none"
          stroke={p.gridMinor}
          strokeWidth="0.22"
        />
      </pattern>
      <pattern
        id={`${prefix}-grid-50mm`}
        width="50"
        height="50"
        patternUnits="userSpaceOnUse"
      >
        <rect width="50" height="50" fill={`url(#${prefix}-grid-10mm)`} />
        <path
          d="M 50 0 L 0 0 0 50"
          fill="none"
          stroke={p.gridMajor}
          strokeWidth="0.38"
        />
      </pattern>
      <pattern
        id={`${prefix}-storm-hatch`}
        width="4"
        height="4"
        patternTransform="rotate(45 0 0)"
        patternUnits="userSpaceOnUse"
      >
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="4"
          stroke={p.accentDanger}
          strokeWidth="0.45"
          strokeOpacity="0.35"
        />
      </pattern>
    </>
  );
};

export const ActionsRoundsBoardContent: React.FC<{
  theme: BoardTheme;
  layers: BoardLayers;
  playerCountFilter: PlayerCountFilter;
  currentRound: number;
  stormLockD8: number | null;
  placedMeeples: Record<string, GuildId>;
  showPreviewTokens: boolean;
  patternPrefix?: string;
  offsetX?: number;
  offsetY?: number;
  onNodeClick?: (nodeId: string) => void;
  onRoundClick?: (round: number) => void;
  onActionD8Click?: (d8: number) => void;
}> = ({
  theme,
  layers,
  playerCountFilter,
  currentRound,
  stormLockD8,
  placedMeeples,
  showPreviewTokens,
  patternPrefix = 'willowmere-act',
  offsetX = 0,
  offsetY = 0,
  onNodeClick,
  onRoundClick,
  onActionD8Click,
}) => {
  const paletteMode = usePaletteMode();
  const p = CENTRAL_BOARD_PALETTES[theme];
  const W = SPLIT_BOARD_WIDTH_MM;
  const H = SPLIT_BOARD_HEIGHT_MM;

  // 4 equal seasons of 3 rounds across x: 85..266 inside x: 81..270 (w: 189 mm)
  const seasonBandW = 43.3;
  const seasonGap = 2.6;
  const roundBoxW = 12.4;
  const roundBoxH = 11.4;
  const roundBoxGap = 1.6;
  const roundInnerPad = (seasonBandW - (3 * roundBoxW + 2 * roundBoxGap)) / 2; // 1.45 mm

  return (
    <g transform={offsetX || offsetY ? `translate(${offsetX}, ${offsetY})` : undefined}>
      {/* LAYER 1: PAPER / BLUEPRINT BASE */}
      <g id="layer-actions-paper-bg">
        <rect x="0" y="0" width={W} height={H} fill={p.bg} />
        <rect
          x="5"
          y="5"
          width={W - 10}
          height={H - 10}
          fill="none"
          stroke={p.strokeSecondary}
          strokeWidth="0.35"
          strokeDasharray="2 1.5"
        />
        <rect
          x="7.5"
          y="7.5"
          width={W - 15}
          height={H - 15}
          fill="none"
          stroke={p.strokePrimary}
          strokeWidth="0.6"
        />
      </g>

      {/* LAYER 2: TECHNICAL GRID LINES & COORDINATE RULERS */}
      {layers.grid && (
        <g id="layer-actions-grid">
          <rect
            x="0"
            y="0"
            width={W}
            height={H}
            fill={`url(#${patternPrefix}-grid-50mm)`}
          />
          {[50, 100, 150, 200, 250].map((xPos) => (
            <g key={`agx-${xPos}`}>
              <line x1={xPos} y1="5" x2={xPos} y2="7.5" stroke={p.strokeSecondary} strokeWidth="0.3" />
              <line x1={xPos} y1={H - 7.5} x2={xPos} y2={H - 5} stroke={p.strokeSecondary} strokeWidth="0.3" />
              <text x={xPos} y="6.8" textAnchor="middle" fontSize="1.9" className="font-mono" fill={p.textMuted}>
                {xPos}
              </text>
            </g>
          ))}
          {[50, 100, 150].map((yPos) => (
            <g key={`agy-${yPos}`}>
              <line x1="5" y1={yPos} x2="7.5" y2={yPos} stroke={p.strokeSecondary} strokeWidth="0.3" />
              <line x1={W - 7.5} y1={yPos} x2={W - 5} y2={yPos} stroke={p.strokeSecondary} strokeWidth="0.3" />
              <text x="6.2" y={yPos - 0.8} textAnchor="middle" fontSize="1.8" className="font-mono" fill={p.textMuted}>
                {yPos}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* LAYER 3: TOP BAND — CARTOUCHE, SEASONAL ROUND TRACK & D8 STORM LOCK */}
      <g id="layer-actions-header">
        {/* Title Cartouche + Free Action Box */}
        <rect
          x="10"
          y="10"
          width="68"
          height="46"
          rx="1.2"
          fill={p.panelBg}
          stroke={p.strokePrimary}
          strokeWidth="0.5"
        />
        <text
          x="13.2"
          y="16.4"
          fontSize="4.9"
          fontWeight="700"
          letterSpacing="0.22"
          className="font-display"
          fill={p.textPrimary}
        >
          WILLOWMERE
        </text>
        <text
          x="74.8"
          y="16.2"
          textAnchor="end"
          fontSize="2.2"
          className="font-mono"
          fill={p.textMuted}
        >
          2/2 · v0.10.0
        </text>
        <text
          x="13.2"
          y="20.7"
          fontSize="2.3"
          fontWeight="600"
          className="font-sans"
          fill={p.accentCyan}
        >
          ACCIONES Y RONDAS
        </text>
        <line x1="10" y1="22.4" x2="78" y2="22.4" stroke={p.strokeSecondary} strokeWidth="0.3" />

        {/* Meeple node legend */}
        <text x="13.2" y="26.4" fontSize="2.25" fontWeight="700" className="font-mono" fill={p.textPrimary}>
          CASILLAS PEÓN Ø 18 mm
        </text>
        <g transform="translate(13.2, 28.4)">
          <circle cx="2.2" cy="2.2" r="1.9" fill={p.nodeFill} stroke={p.strokePrimary} strokeWidth="0.45" />
          <text x="5.2" y="3.2" fontSize="2.2" fontWeight="600" className="font-mono" fill={p.textPrimary}>
            1-2J
          </text>
          <circle
            cx="19.5"
            cy="2.2"
            r="1.9"
            fill={p.nodeFill}
            stroke={p.strokePrimary}
            strokeWidth="0.45"
            strokeDasharray="1.4 0.8"
          />
          <text x="22.5" y="3.2" fontSize="2.2" fontWeight="600" className="font-mono" fill={p.textPrimary}>
            3J/3-5J
          </text>
          <circle
            cx="41.5"
            cy="2.2"
            r="1.9"
            fill={p.nodeFill}
            stroke={p.strokePrimary}
            strokeWidth="0.45"
            strokeDasharray="0.6 0.9"
          />
          <text x="44.5" y="3.2" fontSize="2.2" fontWeight="600" className="font-mono" fill={p.textPrimary}>
            4-5J/5J
          </text>
        </g>

        {/* Free Action sub-box inside Cartouche */}
        <rect
          x="12.6"
          y="36.0"
          width="62.8"
          height="17.8"
          rx="0.9"
          fill={p.panelBgAlt}
          stroke={p.accentAmber}
          strokeWidth="0.45"
        />
        {renderInlineLineNodes({
          text: '⭐ ACCIÓN GRATUITA (F2)',
          x: 14.6,
          baselineY: 41.5,
          maxWidth: 59.0,
          fontSize: 2.38,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: p.accentAmber,
          textAnchor: 'start',
          theme,
        })}
        {renderInlineLineNodes({
          text: '2 ⭐ ➔ 1 rec. (🪵/🪸/⚙️)',
          x: 14.6,
          baselineY: 46.4,
          maxWidth: 59.0,
          fontSize: 2.32,
          fontClass: 'font-sans',
          fontWeight: 700,
          fill: p.textPrimary,
          textAnchor: 'start',
          theme,
        })}
        {renderInlineLineNodes({
          text: 'Sin peón · Sin lím. · Máx. 10 ⭐',
          x: 14.6,
          baselineY: 51.0,
          maxWidth: 59.0,
          fontSize: 2.12,
          fontClass: 'font-mono',
          fontWeight: 600,
          fill: p.textSecondary,
          textAnchor: 'start',
          theme,
        })}

        {/* Seasonal Round Track (1-12) — expanded across freed CLIMA Y D8 space */}
        <rect
          x="81"
          y="10"
          width="189"
          height="46"
          rx="1.2"
          fill={p.panelBg}
          stroke={p.strokePrimary}
          strokeWidth="0.5"
        />

        {SEASONS.map((season, sIdx) => {
          const firstRound = season.rounds[0];
          const lastRound = season.rounds[season.rounds.length - 1];
          const bandX = 85 + sIdx * (seasonBandW + seasonGap);
          const modifierText =
            season.id === 'primavera'
              ? '+1 (+2)'
              : season.id === 'invierno'
                ? '+3 (+4)'
                : '+2 (+3)';
          const subtitleText =
            season.id === 'otono'
              ? 'Rondas 7–9 · R7:+6🏛️'
              : season.id === 'invierno'
                ? 'Rondas 10–12 · ()=4–5J'
                : `Rondas ${firstRound}–${lastRound}`;

          return (
            <g key={season.id}>
              <rect
                x={bandX}
                y="12.5"
                width={seasonBandW}
                height="11.8"
                rx="0.8"
                fill={p.panelBgAlt}
                stroke={p.strokeSecondary}
                strokeWidth="0.38"
              />
              {renderInlineLineNodes({
                text: `${season.emoji} ${season.name}`,
                x: bandX + 1.6,
                baselineY: 17.5,
                maxWidth: 27.6,
                fontSize: 2.95,
                fontClass: 'font-display',
                fontWeight: 700,
                fill: p.textPrimary,
                textAnchor: 'start',
                theme,
              })}
              <text
                x={bandX + seasonBandW - 1.5}
                y="17.5"
                textAnchor="end"
                fontSize="2.28"
                fontWeight="700"
                className="font-mono"
                fill={p.accentAmber}
              >
                {modifierText}
              </text>
              {renderInlineLineNodes({
                text: subtitleText,
                x: bandX + 1.6,
                baselineY: 22.4,
                maxWidth: seasonBandW - 3.2,
                fontSize: 2.15,
                fontClass: 'font-mono',
                fontWeight: 600,
                fill: p.textSecondary,
                textAnchor: 'start',
                theme,
              })}

              {season.rounds.map((r, rIdx) => {
                const cx = bandX + roundInnerPad + rIdx * (roundBoxW + roundBoxGap) + roundBoxW / 2;
                const cy = 34.4;
                const isCurrent = showPreviewTokens && currentRound === r;
                const isAutumnMonuments = r === 7;
                const isShortEnd = r === 8;
                const isLongEnd = r === 12;

                return (
                  <g
                    key={r}
                    data-interactive="true"
                    style={{ cursor: onRoundClick ? 'pointer' : 'default' }}
                    onClick={() => onRoundClick?.(r)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Ronda ${r} (${season.name})`}
                  >
                    <rect
                      x={cx - roundBoxW / 2}
                      y={cy - roundBoxH / 2}
                      width={roundBoxW}
                      height={roundBoxH}
                      rx="1.1"
                      fill={isCurrent ? p.accentAmber : p.nodeFill}
                      fillOpacity={isCurrent ? 0.22 : 1}
                      stroke={
                        isCurrent
                          ? p.accentAmber
                          : isAutumnMonuments
                            ? p.accentCyan
                            : p.strokePrimary
                      }
                      strokeWidth={isCurrent ? '0.68' : '0.42'}
                    />
                    <text
                      x={cx}
                      y={cy + 1.45}
                      textAnchor="middle"
                      fontSize="4.1"
                      fontWeight="700"
                      className="font-mono"
                      fill={isCurrent ? p.accentAmber : p.textPrimary}
                    >
                      {r}
                    </text>

                    {r === 1 && (
                      <text x={cx} y={cy + 9.8} textAnchor="middle" fontSize="2.3" fontWeight="700" className="font-mono" fill={p.accentStart}>
                        INICIO
                      </text>
                    )}
                    {isAutumnMonuments && (
                      renderInlineLineNodes({
                        text: '+6🏛️',
                        x: cx,
                        baselineY: cy + 9.8,
                        maxWidth: 12.2,
                        fontSize: 2.3,
                        fontClass: 'font-mono',
                        fontWeight: 700,
                        fill: p.accentCyan,
                        textAnchor: 'middle',
                        theme,
                      })
                    )}
                    {isShortEnd && (
                      <text x={cx} y={cy + 9.8} textAnchor="middle" fontSize="2.3" fontWeight="700" className="font-mono" fill={p.accentAmber}>
                        CORTA
                      </text>
                    )}
                    {isLongEnd && (
                      <text x={cx} y={cy + 9.8} textAnchor="middle" fontSize="2.3" fontWeight="700" className="font-mono" fill={p.accentAmber}>
                        LARGA
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}

        <text
          x="175.5"
          y="53.1"
          textAnchor="middle"
          fontSize="2.65"
          fontWeight="700"
          className="font-mono"
          fill={p.textSecondary}
        >
          F1 CLIMA Y MAREA ➔ F2 PEONES ➔ F3 EMBATE DEL RÍO ➔ F4 MANTENIMIENTO
        </text>
      </g>

      {/* LAYER 4: 8 MUNICIPAL ACTION SPACES & 29 CIRCULAR MEEPLE NODES (Ø 18 mm) */}
      <g id="layer-actions">
        {ACTION_SPACES.map((space) => {
          const isLocked = showPreviewTokens && stormLockD8 === space.d8Number;
          const cleanTitle = space.title.replace(/^\d+\.\s*/, '');

          // Group nodes cleanly by row for subtle linking hairlines
          const topNodes = space.nodes.filter((n) => n.cy < space.y + 42);
          const bottomNodes = space.nodes.filter((n) => n.cy >= space.y + 42);

          return (
            <g key={space.id}>
              <rect
                x={space.x}
                y={space.y}
                width={space.w}
                height={space.h}
                rx="1.2"
                fill={p.panelBg}
                stroke={isLocked ? p.accentDanger : p.strokePrimary}
                strokeWidth={isLocked ? '0.75' : '0.5'}
              />

              {/* D8 Octagonal Number Badge */}
              <g
                data-interactive="true"
                style={{ cursor: onActionD8Click ? 'pointer' : 'default' }}
                onClick={() => onActionD8Click?.(space.d8Number)}
              >
                <polygon
                  points={`${space.x + 4.0},${space.y + 2.3} ${space.x + 7.4},${space.y + 2.3} ${space.x + 9.0},${space.y + 3.9} ${space.x + 9.0},${space.y + 7.3} ${space.x + 7.4},${space.y + 8.9} ${space.x + 4.0},${space.y + 8.9} ${space.x + 2.4},${space.y + 7.3} ${space.x + 2.4},${space.y + 3.9}`}
                  fill={isLocked ? p.accentDanger : p.nodeFill}
                  fillOpacity={isLocked ? 0.25 : 1}
                  stroke={isLocked ? p.accentDanger : p.accentCyan}
                  strokeWidth="0.42"
                />
                <text
                  x={space.x + 5.7}
                  y={space.y + 6.8}
                  textAnchor="middle"
                  fontSize="3.1"
                  fontWeight="700"
                  className="font-mono"
                  fill={isLocked ? p.accentDanger : p.accentCyan}
                >
                  {space.d8Number}
                </text>
              </g>

              {/* Action Icon & Title */}
              {renderInlineLineNodes({
                text: `${space.emoji} ${cleanTitle}`,
                x: space.x + 10.6,
                baselineY: space.y + 7.3,
                maxWidth: space.w - 12.6,
                fontSize: space.w < 60 ? 3.25 : 3.75,
                fontClass: 'font-display',
                fontWeight: 700,
                fill: p.accentCyan,
                textAnchor: 'start',
                theme,
              })}

              <line
                x1={space.x}
                y1={space.y + 10.6}
                x2={space.x + space.w}
                y2={space.y + 10.6}
                stroke={p.strokeSecondary}
                strokeWidth="0.35"
              />

              {/* Rule Summary Notes */}
              {layers.ruleNotes && (
                <g>
                  {renderInlineLineNodes({
                    text: space.summary,
                    x: space.x + 2.4,
                    baselineY: space.y + 14.8,
                    maxWidth: space.w - 4.8,
                    fontSize: space.w < 60 ? 2.25 : 2.48,
                    fontClass: 'font-sans',
                    fontWeight: 700,
                    fill: p.textPrimary,
                    textAnchor: 'start',
                    theme,
                  })}
                  {renderInlineLineNodes({
                    text: space.detailLine,
                    x: space.x + 2.4,
                    baselineY: space.y + 18.9,
                    maxWidth: space.w - 4.8,
                    fontSize: space.w < 60 ? 2.05 : 2.22,
                    fontClass: 'font-mono',
                    fontWeight: 600,
                    fill: p.textSecondary,
                    textAnchor: 'start',
                    theme,
                  })}
                </g>
              )}

              {/* Subtle cluster connecting hairlines per row */}
              {topNodes.length > 1 && (
                <line
                  x1={topNodes[0].cx}
                  y1={topNodes[0].cy}
                  x2={topNodes[topNodes.length - 1].cx}
                  y2={topNodes[topNodes.length - 1].cy}
                  stroke={p.strokeHairline}
                  strokeWidth="0.3"
                />
              )}
              {bottomNodes.length > 1 && (
                <line
                  x1={bottomNodes[0].cx}
                  y1={bottomNodes[0].cy}
                  x2={bottomNodes[bottomNodes.length - 1].cx}
                  y2={bottomNodes[bottomNodes.length - 1].cy}
                  stroke={p.strokeHairline}
                  strokeWidth="0.3"
                />
              )}

              {/* Circular Meeple Placement Nodes (r = 9 mm -> Ø 18 mm) */}
              {space.nodes.map((node) => {
                const activeForCount = isNodeActiveForPlayerCount(node, playerCountFilter);
                const dash = getNodeStrokeDasharray(node.tier);
                const guildMatch = node.guildId
                  ? GUILDS.find((g) => g.id === node.guildId)
                  : undefined;

                return (
                  <g
                    key={node.id}
                    opacity={activeForCount ? 1 : 0.24}
                    data-interactive="true"
                    style={{ cursor: onNodeClick ? 'pointer' : 'default' }}
                    onClick={() => onNodeClick?.(node.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Espacio ${space.title} (${node.subLabel || node.tier})`}
                  >
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={node.r}
                      fill={p.nodeFill}
                      stroke={guildMatch ? guildMatch.color : p.strokePrimary}
                      strokeWidth="0.6"
                      strokeDasharray={dash}
                    />
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={node.r - 2.2}
                      fill="none"
                      stroke={p.strokeHairline}
                      strokeWidth="0.22"
                    />
                    <line
                      x1={node.cx - 2}
                      y1={node.cy}
                      x2={node.cx + 2}
                      y2={node.cy}
                      stroke={p.strokeHairline}
                      strokeWidth="0.22"
                    />
                    <line
                      x1={node.cx}
                      y1={node.cy - 2}
                      x2={node.cx}
                      y2={node.cy + 2}
                      stroke={p.strokeHairline}
                      strokeWidth="0.22"
                    />

                    {node.subLabel ? (
                      renderInlineLineNodes({
                        text: node.subLabel,
                        x: node.cx,
                        baselineY: node.cy + 11.9,
                        maxWidth: 24.0,
                        fontSize: 2.52,
                        fontClass: 'font-mono',
                        fontWeight: 700,
                        fill: guildMatch
                          ? theme === 'blueprint'
                            ? guildMatch.color
                            : guildMatch.printAccent
                          : p.textPrimary,
                        textAnchor: 'middle',
                        theme,
                      })
                    ) : (
                      layers.playerBadges && (
                        <text
                          x={node.cx}
                          y={node.cy + 11.9}
                          textAnchor="middle"
                          fontSize="2.52"
                          fontWeight="700"
                          className="font-mono"
                          fill={p.textPrimary}
                        >
                          {node.tier}
                        </text>
                      )
                    )}
                  </g>
                );
              })}

              {/* Storm Lock Hatch Overlay */}
              {isLocked && (
                <g pointerEvents="none">
                  <rect
                    x={space.x}
                    y={space.y}
                    width={space.w}
                    height={space.h}
                    rx="1.2"
                    fill={`url(#${patternPrefix}-storm-hatch)`}
                  />
                  <rect
                    x={space.x + space.w - 23}
                    y={space.y + 2.2}
                    width="21"
                    height="5.6"
                    rx="0.6"
                    fill={p.accentDanger}
                  />
                  <text
                    x={space.x + space.w - 12.5}
                    y={space.y + 6.1}
                    textAnchor="middle"
                    fontSize="2.15"
                    fontWeight="700"
                    className="font-mono"
                    fill="#FFFFFF"
                  >
                    BLOQUEO D8
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* LAYER 5: ARCHITECTURAL DIMENSIONS & CROP MARKS */}
      {layers.dimensions && (
        <g id="layer-actions-dimensions" pointerEvents="none">
          <text
            x={W / 2}
            y={H - 2.2}
            textAnchor="middle"
            fontSize="2.2"
            className="font-mono"
            fill={p.textMuted}
          >
            TABLERO 2/2 (ACCIONES Y RONDAS) · 280.0 × 210.0 mm · IMPRESIÓN 2× A4 (1.33× ESCALA)
          </text>
        </g>
      )}

      {layers.cropMarks && (
        <g id="layer-actions-crop-marks" stroke={p.cropMark} strokeWidth="0.32" pointerEvents="none">
          <line x1="0" y1="5" x2="4" y2="5" />
          <line x1="5" y1="0" x2="5" y2="4" />
          <line x1={W - 4} y1="5" x2={W} y2="5" />
          <line x1={W - 5} y1="0" x2={W - 5} y2="4" />
          <line x1="0" y1={H - 5} x2="4" y2={H - 5} />
          <line x1="5" y1={H - 4} x2="5" y2={H} />
          <line x1={W - 4} y1={H - 5} x2={W} y2={H - 5} />
          <line x1={W - 5} y1={H - 4} x2={W - 5} y2={H} />
        </g>
      )}

      {/* LAYER 6: INTERACTIVE PREVIEW MEEPLES */}
      {showPreviewTokens && (
        <g id="layer-actions-preview-tokens" pointerEvents="none">
          {ACTION_SPACES.flatMap((space) =>
            space.nodes.map((node) => {
              const guildId = placedMeeples[node.id];
              if (!guildId) return null;
              const guild = GUILDS.find((g) => g.id === guildId);
              if (!guild) return null;
              const gCols = getGuildColors(guild, paletteMode);
              return (
                <StandardMeepleVector
                  key={`meeple-${node.id}`}
                  cx={node.cx}
                  cy={node.cy}
                  fill={gCols.color}
                  stroke={gCols.strokeColor}
                  initial={guild.initial}
                />
              );
            })
          )}
        </g>
      )}
    </g>
  );
};

export const ActionsRoundsBoardSVG = forwardRef<SVGSVGElement, ActionsRoundsBoardSVGProps>(
  (
    {
      theme,
      layers,
      playerCountFilter,
      currentRound,
      stormLockD8,
      placedMeeples,
      showPreviewTokens,
      patternPrefix = 'willowmere-act',
      x,
      y,
      width,
      height,
      viewBox,
      className = 'w-full h-full select-none',
      onNodeClick,
      onRoundClick,
      onActionD8Click,
    },
    ref
  ) => (
    <svg
      ref={ref}
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox={viewBox ?? `0 0 ${SPLIT_BOARD_WIDTH_MM} ${SPLIT_BOARD_HEIGHT_MM}`}
      className={className}
      role="img"
      aria-label="Tablero Central 2/2 — Acciones Municipales y Rondas (280 × 210 mm)"
    >
      <defs>
        <ActionsRoundsBoardDefs theme={theme} prefix={patternPrefix} />
      </defs>
      <ActionsRoundsBoardContent
        theme={theme}
        layers={layers}
        playerCountFilter={playerCountFilter}
        currentRound={currentRound}
        stormLockD8={stormLockD8}
        placedMeeples={placedMeeples}
        showPreviewTokens={showPreviewTokens}
        patternPrefix={patternPrefix}
        onNodeClick={onNodeClick}
        onRoundClick={onRoundClick}
        onActionD8Click={onActionD8Click}
      />
    </svg>
  )
);

ActionsRoundsBoardSVG.displayName = 'ActionsRoundsBoardSVG';
