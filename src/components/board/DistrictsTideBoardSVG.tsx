import React, { forwardRef } from 'react';
import {
  BoardLayers,
  BoardTheme,
  DISTRICTS,
  DistrictId,
  SPLIT_BOARD_HEIGHT_MM,
  SPLIT_BOARD_WIDTH_MM,
  TIDE_THRESHOLDS,
} from '../../data/willowmereBoardData';
import { getDistrictAccents } from '../../data/accessibilityPalette';
import { usePaletteMode } from '../accessibility/PaletteContext';
import { renderInlineLineNodes } from '../cards/CardInlineText';
import { WillowmereIconBadge } from '../icons/WillowmereIconBadge';

export interface DistrictPreviewState {
  defense: number;
  tempDefense: number;
  floods: number;
}

export interface DistrictsTideBoardSVGProps {
  theme: BoardTheme;
  layers: BoardLayers;
  tideLevel: number;
  districtStates: Record<DistrictId, DistrictPreviewState>;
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
  onTideClick?: (level: number) => void;
  onDistrictDefenseClick?: (districtId: DistrictId, level: number) => void;
  onDistrictTempClick?: (districtId: DistrictId) => void;
  onDistrictFloodClick?: (districtId: DistrictId) => void;
}

export interface CentralBoardPalette {
  bg: string;
  panelBg: string;
  panelBgAlt: string;
  riverFill: string;
  gridMinor: string;
  gridMajor: string;
  contourLine: string;
  contourFine: string;
  strokePrimary: string;
  strokeSecondary: string;
  strokeHairline: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentAmber: string;
  accentDanger: string;
  accentStart: string;
  accentCyan: string;
  nodeFill: string;
  cropMark: string;
}

export const CENTRAL_BOARD_PALETTES: Record<BoardTheme, CentralBoardPalette> = {
  blueprint: {
    bg: '#0B1E30',
    panelBg: '#10283E',
    panelBgAlt: '#0D2236',
    riverFill: '#081827',
    gridMinor: 'rgba(103, 198, 227, 0.09)',
    gridMajor: 'rgba(103, 198, 227, 0.22)',
    contourLine: 'rgba(103, 198, 227, 0.28)',
    contourFine: 'rgba(103, 198, 227, 0.14)',
    strokePrimary: '#7EC8E3',
    strokeSecondary: '#2C5D85',
    strokeHairline: 'rgba(126, 200, 227, 0.3)',
    textPrimary: '#F8FAFC',
    textSecondary: '#CFE7F7',
    textMuted: '#99C2DE',
    accentAmber: '#F59E0B',
    accentDanger: '#F87171',
    accentStart: '#34D399',
    accentCyan: '#7DD3FC',
    nodeFill: '#071523',
    cropMark: '#67C6E3',
  },
  print: {
    bg: '#FFFFFF',
    panelBg: '#F8FAFC',
    panelBgAlt: '#F1F5F9',
    riverFill: '#EFF6FF',
    gridMinor: 'rgba(15, 41, 66, 0.07)',
    gridMajor: 'rgba(15, 41, 66, 0.16)',
    contourLine: 'rgba(30, 64, 114, 0.25)',
    contourFine: 'rgba(30, 64, 114, 0.12)',
    strokePrimary: '#0F2942',
    strokeSecondary: '#475569',
    strokeHairline: 'rgba(15, 41, 66, 0.26)',
    textPrimary: '#0B1320',
    textSecondary: '#1E293B',
    textMuted: '#334155',
    accentAmber: '#9A5B13',
    accentDanger: '#9E2A2B',
    accentStart: '#0F6B4E',
    accentCyan: '#1D4E78',
    nodeFill: '#FFFFFF',
    cropMark: '#0F2942',
  },
};

export const DistrictsTideBoardDefs: React.FC<{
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
    </>
  );
};

export const DistrictsTideBoardContent: React.FC<{
  theme: BoardTheme;
  layers: BoardLayers;
  tideLevel: number;
  districtStates: Record<DistrictId, DistrictPreviewState>;
  showPreviewTokens: boolean;
  patternPrefix?: string;
  offsetX?: number;
  offsetY?: number;
  onTideClick?: (level: number) => void;
  onDistrictDefenseClick?: (districtId: DistrictId, level: number) => void;
  onDistrictTempClick?: (districtId: DistrictId) => void;
  onDistrictFloodClick?: (districtId: DistrictId) => void;
}> = ({
  theme,
  layers,
  tideLevel,
  districtStates,
  showPreviewTokens,
  patternPrefix = 'willowmere-dist',
  offsetX = 0,
  offsetY = 0,
  onTideClick,
  onDistrictDefenseClick,
  onDistrictTempClick,
  onDistrictFloodClick,
}) => {
  const paletteMode = usePaletteMode();
  const p = CENTRAL_BOARD_PALETTES[theme];
  const W = SPLIT_BOARD_WIDTH_MM;
  const H = SPLIT_BOARD_HEIGHT_MM;

  return (
    <g transform={offsetX || offsetY ? `translate(${offsetX}, ${offsetY})` : undefined}>
      {/* LAYER 1: PAPER / BLUEPRINT BASE */}
      <g id="layer-districts-paper-bg">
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
        <g id="layer-districts-grid">
          <rect
            x="0"
            y="0"
            width={W}
            height={H}
            fill={`url(#${patternPrefix}-grid-50mm)`}
          />
          {[50, 100, 150, 200, 250].map((xPos) => (
            <g key={`dgx-${xPos}`}>
              <line x1={xPos} y1="5" x2={xPos} y2="7.5" stroke={p.strokeSecondary} strokeWidth="0.3" />
              <line x1={xPos} y1={H - 7.5} x2={xPos} y2={H - 5} stroke={p.strokeSecondary} strokeWidth="0.3" />
              <text x={xPos} y="6.8" textAnchor="middle" fontSize="1.9" className="font-mono" fill={p.textMuted}>
                {xPos}
              </text>
            </g>
          ))}
          {[50, 100, 150].map((yPos) => (
            <g key={`dgy-${yPos}`}>
              <line x1="5" y1={yPos} x2="7.5" y2={yPos} stroke={p.strokeSecondary} strokeWidth="0.3" />
              <line x1={W - 7.5} y1={yPos} x2={W - 5} y2={yPos} stroke={p.strokeSecondary} strokeWidth="0.3" />
              <text x="6.2" y={yPos - 0.8} textAnchor="middle" fontSize="1.8" className="font-mono" fill={p.textMuted}>
                {yPos}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* LAYER 3: RIVER VALLEY TOPOGRAPHIC CONTOURS (RÍO SAUCE) */}
      {layers.riverContours && (
        <g id="layer-districts-river-contours">
          <path
            d="M 8 94 C 70 89, 115 99, 145 94 C 185 90, 225 99, 272 93 L 272 132 C 225 137, 185 128, 145 132 C 115 136, 70 127, 8 132 Z"
            fill={p.riverFill}
            fillOpacity="0.72"
          />
          <path
            d="M 8 92 C 70 87, 115 97, 145 92 C 185 88, 225 97, 272 91"
            fill="none"
            stroke={p.contourLine}
            strokeWidth="0.45"
          />
          <path
            d="M 10 103 C 75 98, 130 107, 195 101 C 235 98, 255 104, 270 101"
            fill="none"
            stroke={p.contourFine}
            strokeWidth="0.28"
          />
          <path
            d="M 10 123 C 75 127, 130 119, 195 124 C 235 127, 255 121, 270 124"
            fill="none"
            stroke={p.contourFine}
            strokeWidth="0.28"
          />
          <path
            d="M 8 133 C 70 128, 115 137, 145 133 C 185 129, 225 137, 272 132"
            fill="none"
            stroke={p.contourLine}
            strokeWidth="0.45"
          />
        </g>
      )}

      {/* LAYER 4: HEADER CARTOUCHE & PHASE 3 FORMULA */}
      <g id="layer-districts-header">
        <rect
          x="10"
          y="10"
          width="260"
          height="17"
          rx="1.2"
          fill={p.panelBg}
          stroke={p.strokePrimary}
          strokeWidth="0.5"
        />
        <text
          x="14"
          y="17.4"
          fontSize="5.2"
          fontWeight="700"
          letterSpacing="0.25"
          className="font-display"
          fill={p.textPrimary}
        >
          WILLOWMERE · DISTRITOS Y MAREA
        </text>
        <text
          x="14"
          y="23.2"
          fontSize="2.4"
          fontWeight="600"
          letterSpacing="0.15"
          className="font-mono"
          fill={p.accentCyan}
        >
          EL VALLE DE LOS SAUCES · TABLERO 1/2 (v0.10.0)
        </text>

        <line x1="138" y1="12" x2="138" y2="25" stroke={p.strokeSecondary} strokeWidth="0.3" />

        {renderInlineLineNodes({
          text: 'FASE 3: 3 + 🧩 + bonos + 🏛️ + 🛡️(+2) vs 📈 MAREA',
          x: 141.5,
          baselineY: 16.9,
          maxWidth: 125.5,
          fontSize: 2.45,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: p.textPrimary,
          textAnchor: 'start',
          theme,
        })}
        {renderInlineLineNodes({
          text: 'Def. < Marea: +1 🌊 · 3 🌊=Colapso (−5 🏆) · 4 ó 7=Fin',
          x: 141.5,
          baselineY: 23.0,
          maxWidth: 125.5,
          fontSize: 2.28,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: p.accentDanger,
          textAnchor: 'start',
          theme,
        })}
      </g>

      {/* LAYER 5: 5 COMMUNAL DISTRICTS */}
      <g id="layer-districts">
        {DISTRICTS.map((d) => {
          const state = districtStates[d.id];
          const totalDef = state.defense + state.tempDefense * 2;
          const isCollapsed = showPreviewTokens && state.floods >= 3;
          const defSteps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
          const stepW = (d.w - 8) / defSteps.length;
          const distAccentCfg = getDistrictAccents(d.id, paletteMode);
          const distAccent = theme === 'blueprint' ? distAccentCfg.accent : distAccentCfg.printAccent;

          return (
            <g key={d.id}>
              <rect
                x={d.x}
                y={d.y}
                width={d.w}
                height={d.h}
                rx="1.2"
                fill={p.panelBg}
                stroke={isCollapsed ? p.accentDanger : distAccent}
                strokeWidth={isCollapsed ? '0.75' : '0.55'}
              />
              {/* District Semantic Header Band */}
              <rect
                x={d.x}
                y={d.y}
                width={d.w}
                height="10.2"
                rx="1.1"
                fill={theme === 'blueprint' ? p.panelBgAlt : distAccentCfg.tint}
              />

              {/* District Header */}
              <WillowmereIconBadge token={d.emoji} cx={d.x + 6.0} cy={d.y + 5.1} size={7.8} theme={theme} />
              <text
                x={d.x + 11.2}
                y={d.y + 7.5}
                fontSize="3.95"
                fontWeight="700"
                letterSpacing="0.1"
                className="font-display"
                fill={distAccent}
              >
                {d.name}
              </text>
              <text
                x={d.x + d.w - 3.0}
                y={d.y + 7.3}
                textAnchor="end"
                fontSize="2.3"
                fontWeight="700"
                className="font-mono"
                fill={p.textSecondary}
              >
                2 Visibles
              </text>
              <line
                x1={d.x}
                y1={d.y + 10.2}
                x2={d.x + d.w}
                y2={d.y + 10.2}
                stroke={distAccent}
                strokeWidth="0.4"
              />

              {/* Defense Track Label */}
              <text
                x={d.x + 3.6}
                y={d.y + 14.6}
                fontSize="2.3"
                fontWeight="700"
                className="font-mono"
                fill={p.textPrimary}
              >
                DEF. PERMANENTE (INICIO 3)
              </text>
              {showPreviewTokens && (
                <text
                  x={d.x + d.w - 3.6}
                  y={d.y + 14.6}
                  textAnchor="end"
                  fontSize="2.4"
                  fontWeight="700"
                  className="font-mono"
                  fill={totalDef < tideLevel ? p.accentDanger : p.accentStart}
                >
                  F3: {totalDef}
                </text>
              )}

              {/* Defense Steps 0..9+ */}
              {defSteps.map((lvl, idx) => {
                const bx = d.x + 4 + idx * stepW;
                const by = d.y + 16.0;
                const bw = stepW - 0.8;
                const bh = 10.2;
                const isBase = lvl === 3;
                const isCurrentDef = showPreviewTokens && state.defense === lvl;

                return (
                  <g
                    key={lvl}
                    data-interactive="true"
                    style={{ cursor: onDistrictDefenseClick ? 'pointer' : 'default' }}
                    onClick={() => onDistrictDefenseClick?.(d.id, lvl)}
                  >
                    <rect
                      x={bx}
                      y={by}
                      width={bw}
                      height={bh}
                      rx="0.6"
                      fill={isCurrentDef ? p.accentStart : p.nodeFill}
                      fillOpacity={isCurrentDef ? 0.25 : 1}
                      stroke={
                        isCurrentDef
                          ? p.accentStart
                          : isBase
                            ? p.accentCyan
                            : p.strokeSecondary
                      }
                      strokeWidth={isBase || isCurrentDef ? '0.5' : '0.3'}
                    />
                    <text
                      x={bx + bw / 2}
                      y={by + 6.0}
                      textAnchor="middle"
                      fontSize="3.0"
                      fontWeight="700"
                      className="font-mono"
                      fill={isCurrentDef ? p.accentStart : p.textPrimary}
                    >
                      {lvl === 9 ? '9+' : lvl}
                    </text>
                    {isBase && (
                      <text
                        x={bx + bw / 2}
                        y={by + 9.4}
                        textAnchor="middle"
                        fontSize="2.0"
                        fontWeight="700"
                        className="font-mono"
                        fill={p.accentCyan}
                      >
                        BASE
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Row A: Temp Defense (+2, max 3) */}
              <g transform={`translate(${d.x + 4}, ${d.y + 29.2})`}>
                {renderInlineLineNodes({
                  text: '🛡️ DEF. TEMP.',
                  x: 0,
                  baselineY: 4.8,
                  maxWidth: 26.2,
                  fontSize: 2.28,
                  fontClass: 'font-mono',
                  fontWeight: 700,
                  fill: p.accentAmber,
                  textAnchor: 'start',
                  theme,
                })}
                <text
                  x="0"
                  y="9.2"
                  fontSize="2.15"
                  fontWeight="600"
                  className="font-mono"
                  fill={p.textSecondary}
                >
                  +2 c/u (máx. 3)
                </text>
                {[0, 1, 2].map((slotIdx) => {
                  const sx = 27.5 + slotIdx * 16.5;
                  const filled = showPreviewTokens && slotIdx < state.tempDefense;
                  return (
                    <g
                      key={slotIdx}
                      data-interactive="true"
                      style={{ cursor: onDistrictTempClick ? 'pointer' : 'default' }}
                      onClick={() => onDistrictTempClick?.(d.id)}
                    >
                      <rect
                        x={sx}
                        y="0.6"
                        width="15"
                        height="11"
                        rx="0.9"
                        fill={filled ? p.accentAmber : p.nodeFill}
                        fillOpacity={filled ? 0.24 : 1}
                        stroke={filled ? p.accentAmber : p.strokeSecondary}
                        strokeWidth="0.45"
                        strokeDasharray={filled ? undefined : '1.3 0.9'}
                      />
                      <WillowmereIconBadge token="🛡️" cx={sx + 4.3} cy={6.1} size={5.9} theme={theme} />
                      <text
                        x={sx + 10.6}
                        y="7.6"
                        textAnchor="middle"
                        fontSize="2.9"
                        fontWeight="700"
                        className="font-mono"
                        fill={filled ? p.accentAmber : p.textPrimary}
                      >
                        +2
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Row B: Flood Sockets (1..4) */}
              <g transform={`translate(${d.x + 4}, ${d.y + 44.8})`}>
                {renderInlineLineNodes({
                  text: '🌊 INUNDACIÓN',
                  x: 0,
                  baselineY: 4.9,
                  maxWidth: 23.6,
                  fontSize: 2.18,
                  fontClass: 'font-mono',
                  fontWeight: 700,
                  fill: p.accentDanger,
                  textAnchor: 'start',
                  theme,
                })}
                <text
                  x="0"
                  y="9.2"
                  fontSize="2.08"
                  fontWeight="600"
                  className="font-mono"
                  fill={p.textSecondary}
                >
                  3=Col. · 4=Fin
                </text>
                {[0, 1, 2, 3].map((fIdx) => {
                  const fx = 24.5 + fIdx * 13.4;
                  const isCollapseSlot = fIdx === 2;
                  const isDefeatSlot = fIdx === 3;
                  const filled = showPreviewTokens && fIdx < state.floods;
                  return (
                    <g
                      key={fIdx}
                      data-interactive="true"
                      style={{ cursor: onDistrictFloodClick ? 'pointer' : 'default' }}
                      onClick={() => onDistrictFloodClick?.(d.id)}
                    >
                      <rect
                        x={fx}
                        y="0.8"
                        width="12.0"
                        height="11.6"
                        rx="0.9"
                        fill={filled ? p.accentDanger : p.nodeFill}
                        fillOpacity={filled ? 0.28 : 1}
                        stroke={
                          filled || isCollapseSlot || isDefeatSlot
                            ? p.accentDanger
                            : p.strokeSecondary
                        }
                        strokeWidth={isCollapseSlot || isDefeatSlot ? '0.55' : '0.4'}
                        strokeDasharray={isDefeatSlot ? '1.1 0.8' : undefined}
                      />
                      <WillowmereIconBadge token="🌊" cx={fx + 3.6} cy={4.6} size={5.2} theme={theme} />
                      <text
                        x={fx + 8.7}
                        y="6.2"
                        textAnchor="middle"
                        fontSize="2.7"
                        fontWeight="700"
                        className="font-mono"
                        fill={filled ? p.accentDanger : p.textPrimary}
                      >
                        {fIdx + 1}
                      </text>
                      {isCollapseSlot || isDefeatSlot ? (
                        <text
                          x={fx + 6.0}
                          y="10.7"
                          textAnchor="middle"
                          fontSize="1.95"
                          fontWeight="700"
                          className="font-mono"
                          fill={p.accentDanger}
                        >
                          {isCollapseSlot ? 'COLAP.' : 'DERROT.'}
                        </text>
                      ) : (
                        renderInlineLineNodes({
                          text: '−2 🏆',
                          x: fx + 6.0,
                          baselineY: 10.6,
                          maxWidth: 10.8,
                          fontSize: 1.95,
                          fontClass: 'font-mono',
                          fontWeight: 700,
                          fill: p.textSecondary,
                          textAnchor: 'middle',
                          theme,
                        })
                      )}
                    </g>
                  );
                })}
              </g>
            </g>
          );
        })}
      </g>

      {/* LAYER 6: PISTA DE MAREA FLUVIAL (0 a 20) */}
      <g id="layer-tide-track">
        <rect
          x="10"
          y="95"
          width="260"
          height="36"
          rx="1.2"
          fill={p.panelBg}
          fillOpacity="0.95"
          stroke={p.accentCyan}
          strokeWidth="0.55"
        />
        {renderInlineLineNodes({
          text: '📈 PISTA DE MAREA FLUVIAL · RÍO SAUCE (0–20)',
          x: 14,
          baselineY: 101.4,
          maxWidth: 132,
          fontSize: 3.4,
          fontClass: 'font-display',
          fontWeight: 700,
          fill: p.accentCyan,
          textAnchor: 'start',
          theme,
        })}
        {renderInlineLineNodes({
          text: 'ESTACIÓN + 🌩️ EVENTO − 🚰 BOMBAS (−2 📈) · MÁX. 20',
          x: 266,
          baselineY: 101.2,
          maxWidth: 118,
          fontSize: 2.3,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: p.textPrimary,
          textAnchor: 'end',
          theme,
        })}

        <line
          x1="20"
          y1="112.5"
          x2="260"
          y2="112.5"
          stroke={p.strokeSecondary}
          strokeWidth="0.65"
        />

        {Array.from({ length: 21 }, (_, level) => {
          const cx = 20 + level * 12;
          const cy = 112.5;
          const threshold = TIDE_THRESHOLDS[level];
          const isActive = showPreviewTokens && tideLevel === level;
          const isPassed = showPreviewTokens && level < tideLevel;

          let ringColor = p.strokePrimary;
          if (threshold?.highlight === 'start') ringColor = p.accentStart;
          if (threshold?.highlight === 'bonus') ringColor = p.accentAmber;
          if (threshold?.highlight === 'danger') ringColor = p.accentDanger;
          if (isActive) ringColor = p.accentDanger;

          // Stagger adjacent thresholds (0/1/2/3 and 14/15) vertically so text never collides
          const isLowerRow = level === 0 || level === 2 || level === 14;
          const tickEndY = isLowerRow ? cy + 11.4 : cy + 7.2;
          const labelY = isLowerRow ? cy + 14.0 : cy + 9.7;

          return (
            <g
              key={`tide-${level}`}
              data-interactive="true"
              style={{ cursor: onTideClick ? 'pointer' : 'default' }}
              onClick={() => onTideClick?.(level)}
              role="button"
              tabIndex={0}
              aria-label={`Nivel de Marea ${level}`}
            >
              {threshold && (
                <line
                  x1={cx}
                  y1={cy + 4.9}
                  x2={cx}
                  y2={tickEndY}
                  stroke={ringColor}
                  strokeWidth="0.38"
                />
              )}

              <circle
                cx={cx}
                cy={cy}
                r="4.9"
                fill={isActive ? p.accentDanger : isPassed ? p.panelBgAlt : p.nodeFill}
                fillOpacity={isActive ? 0.25 : 1}
                stroke={ringColor}
                strokeWidth={threshold || isActive ? '0.62' : '0.38'}
              />
              <circle
                cx={cx}
                cy={cy}
                r="3.7"
                fill="none"
                stroke={p.strokeHairline}
                strokeWidth="0.18"
              />
              <text
                x={cx}
                y={cy + 1.25}
                textAnchor="middle"
                fontSize="3.55"
                fontWeight="700"
                className="font-mono"
                fill={isActive ? p.accentDanger : p.textPrimary}
              >
                {level}
              </text>

              {threshold && (
                renderInlineLineNodes({
                  text: threshold.label,
                  x: cx,
                  baselineY: labelY + 0.35,
                  maxWidth: 22.0,
                  fontSize: 2.28,
                  fontClass: 'font-mono',
                  fontWeight: 700,
                  fill: ringColor,
                  textAnchor: 'middle',
                  theme,
                })
              )}
            </g>
          );
        })}
      </g>

      {/* LAYER 7: COMMUNAL RESERVE & MONUMENTS INFO BOX */}
      <g id="layer-districts-reserve">
        <rect
          x="186"
          y="134"
          width="84"
          height="62"
          rx="1.2"
          fill={p.panelBg}
          stroke={p.strokePrimary}
          strokeWidth="0.55"
        />
        <text
          x="189.5"
          y="141.3"
          fontSize="3.7"
          fontWeight="700"
          className="font-display"
          fill={p.accentCyan}
        >
          RESERVA COMUNAL Y EMBATE
        </text>
        <line
          x1="186"
          y1="144.2"
          x2="270"
          y2="144.2"
          stroke={p.strokeSecondary}
          strokeWidth="0.35"
        />

        <rect
          x="189.5"
          y="146.4"
          width="77"
          height="16.0"
          rx="0.9"
          fill={p.nodeFill}
          stroke={p.accentDanger}
          strokeWidth="0.38"
        />
        {renderInlineLineNodes({
          text: '🌊 INUNDACIÓN (×7) · PERMANENTES',
          x: 191.8,
          baselineY: 152.0,
          maxWidth: 72.8,
          fontSize: 2.45,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: p.accentDanger,
          textAnchor: 'start',
          theme,
        })}
        {renderInlineLineNodes({
          text: 'No se retiran · Gira 1 🧩 (mantiene 🏆).',
          x: 191.8,
          baselineY: 156.6,
          maxWidth: 72.8,
          fontSize: 2.25,
          fontClass: 'font-sans',
          fontWeight: 600,
          fill: p.textPrimary,
          textAnchor: 'start',
          theme,
        })}
        {renderInlineLineNodes({
          text: '≥4 🌊 en 1 dist. ó ≥7 🌊 tot. = Derrota',
          x: 191.8,
          baselineY: 160.8,
          maxWidth: 72.8,
          fontSize: 2.18,
          fontClass: 'font-mono',
          fontWeight: 600,
          fill: p.textSecondary,
          textAnchor: 'start',
          theme,
        })}

        <rect
          x="189.5"
          y="164.3"
          width="77"
          height="14.9"
          rx="0.9"
          fill={p.nodeFill}
          stroke={p.accentAmber}
          strokeWidth="0.38"
        />
        {renderInlineLineNodes({
          text: '🛡️ DEF. TEMP. (×15) · +2 🛡️ F3',
          x: 191.8,
          baselineY: 169.8,
          maxWidth: 72.8,
          fontSize: 2.45,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: p.accentAmber,
          textAnchor: 'start',
          theme,
        })}
        <text x="191.8" y="174.2" fontSize="2.4" fontWeight="600" className="font-sans" fill={p.textPrimary}>
          Máx. 3 fichas/distrito · Se descartan
        </text>
        <text x="191.8" y="178.0" fontSize="2.35" fontWeight="500" className="font-sans" fill={p.textSecondary}>
          todas al finalizar la Fase 3 (Embate).
        </text>

        <rect
          x="189.5"
          y="181.0"
          width="77"
          height="12.6"
          rx="0.9"
          fill={p.panelBgAlt}
          stroke={p.accentCyan}
          strokeWidth="0.42"
        />
        {renderInlineLineNodes({
          text: '🏛️ MONUMENTOS (6 R1 + 6 R7)',
          x: 191.8,
          baselineY: 186.4,
          maxWidth: 72.8,
          fontSize: 2.45,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: p.accentCyan,
          textAnchor: 'start',
          theme,
        })}
        <text x="191.8" y="191.2" fontSize="2.35" fontWeight="600" className="font-sans" fill={p.textPrimary}>
          Coste A+B (2 socios) · Dan defensa fija.
        </text>
      </g>

      {/* LAYER 8: ARCHITECTURAL DIMENSIONS & CROP MARKS */}
      {layers.dimensions && (
        <g id="layer-districts-dimensions" pointerEvents="none">
          <text
            x={W / 2}
            y={H - 2.2}
            textAnchor="middle"
            fontSize="2.35"
            className="font-mono"
            fill={p.textMuted}
          >
            TABLERO 1/2 (DISTRITOS Y MAREA) · 280.0 × 210.0 mm · IMPRESIÓN 2× A4 (1.33× ESCALA)
          </text>
        </g>
      )}

      {layers.cropMarks && (
        <g id="layer-districts-crop-marks" stroke={p.cropMark} strokeWidth="0.32" pointerEvents="none">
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

      {/* LAYER 9: INTERACTIVE PREVIEW TIDE TOKEN */}
      {showPreviewTokens && (
        <g id="layer-districts-preview-tokens" pointerEvents="none">
          <g transform={`translate(${20 + tideLevel * 12}, 112.5)`}>
            <circle
              cx="0"
              cy="0"
              r="5.9"
              fill="none"
              stroke={p.accentDanger}
              strokeWidth="0.8"
            />
            <polygon points="0,-7.2 -1.6,-9.4 1.6,-9.4" fill={p.accentDanger} />
          </g>
        </g>
      )}
    </g>
  );
};

export const DistrictsTideBoardSVG = forwardRef<SVGSVGElement, DistrictsTideBoardSVGProps>(
  (
    {
      theme,
      layers,
      tideLevel,
      districtStates,
      showPreviewTokens,
      patternPrefix = 'willowmere-dist',
      x,
      y,
      width,
      height,
      viewBox,
      className = 'w-full h-full select-none',
      onTideClick,
      onDistrictDefenseClick,
      onDistrictTempClick,
      onDistrictFloodClick,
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
      aria-label="Tablero Central 1/2 — Distritos y Marea Fluvial (280 × 210 mm)"
    >
      <defs>
        <DistrictsTideBoardDefs theme={theme} prefix={patternPrefix} />
      </defs>
      <DistrictsTideBoardContent
        theme={theme}
        layers={layers}
        tideLevel={tideLevel}
        districtStates={districtStates}
        showPreviewTokens={showPreviewTokens}
        patternPrefix={patternPrefix}
        onTideClick={onTideClick}
        onDistrictDefenseClick={onDistrictDefenseClick}
        onDistrictTempClick={onDistrictTempClick}
        onDistrictFloodClick={onDistrictFloodClick}
      />
    </svg>
  )
);

DistrictsTideBoardSVG.displayName = 'DistrictsTideBoardSVG';
