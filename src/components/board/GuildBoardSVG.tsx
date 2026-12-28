import React, { forwardRef } from 'react';
import {
  BoardLayers,
  BoardTheme,
  GUILD_BOARD_HEIGHT_MM,
  GUILD_BOARD_WIDTH_MM,
  GUILDS,
  GuildId,
  GuildInfo,
  MEEPLE_NODE_RADIUS_MM,
  MEEPLE_PHYSICAL_MM,
} from '../../data/willowmereBoardData';
import { getGuildColors } from '../../data/accessibilityPalette';
import { usePaletteMode } from '../accessibility/PaletteContext';
import { GuildEmblemIcon } from '../icons/BoardLineIcons';
import { renderInlineLineNodes } from '../cards/CardInlineText';
import { WillowmereIconBadge } from '../icons/WillowmereIconBadge';

export interface GuildPreviewState {
  workersPlaced: [boolean, boolean, boolean, boolean];
  madera: number;
  coral: number;
  laton: number;
  calidez: number;
  reputacion: number;
  indicatorsUsed: number;
}

export interface GuildBoardContentProps {
  guild: GuildInfo;
  theme: BoardTheme;
  layers: BoardLayers;
  state: GuildPreviewState;
  showPreviewTokens: boolean;
  offsetX?: number;
  offsetY?: number;
  patternPrefix?: string;
  onToggleWorker?: (guildId: GuildId, index: 0 | 1 | 2 | 3) => void;
  onResourceClick?: (
    guildId: GuildId,
    resource: 'madera' | 'coral' | 'laton' | 'calidez',
    value: number
  ) => void;
  onReputationClick?: (guildId: GuildId, value: number) => void;
  onIndicatorClick?: (guildId: GuildId, count: number) => void;
}

interface GuildPalette {
  bg: string;
  panelBg: string;
  panelBgAlt: string;
  gridMinor: string;
  gridMajor: string;
  strokePrimary: string;
  strokeSecondary: string;
  strokeHairline: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  nodeFill: string;
  cropMark: string;
}

const GUILD_PALETTES: Record<BoardTheme, GuildPalette> = {
  blueprint: {
    bg: '#0B1E30',
    panelBg: '#10283E',
    panelBgAlt: '#0D2236',
    gridMinor: 'rgba(103, 198, 227, 0.09)',
    gridMajor: 'rgba(103, 198, 227, 0.22)',
    strokePrimary: '#7EC8E3',
    strokeSecondary: '#2C5D85',
    strokeHairline: 'rgba(126, 200, 227, 0.28)',
    textPrimary: '#F8FAFC',
    textSecondary: '#CFE7F7',
    textMuted: '#99C2DE',
    nodeFill: '#071523',
    cropMark: '#67C6E3',
  },
  print: {
    bg: '#FFFFFF',
    panelBg: '#F8FAFC',
    panelBgAlt: '#F1F5F9',
    gridMinor: 'rgba(15, 41, 66, 0.07)',
    gridMajor: 'rgba(15, 41, 66, 0.16)',
    strokePrimary: '#0F2942',
    strokeSecondary: '#475569',
    strokeHairline: 'rgba(15, 41, 66, 0.24)',
    textPrimary: '#0B1320',
    textSecondary: '#1E293B',
    textMuted: '#334155',
    nodeFill: '#FFFFFF',
    cropMark: '#0F2942',
  },
};

function wrapTwoLines(text: string, maxChars: number): [string, string | null] {
  const words = text.split(' ');
  const graphemesOf = (s: string) => Array.from(s).length;
  if (graphemesOf(text) <= maxChars) return [text, null];
  let line1 = '';
  let idx = 0;
  while (idx < words.length) {
    const candidate = line1 ? `${line1} ${words[idx]}` : words[idx];
    if (graphemesOf(candidate) > maxChars) break;
    line1 = candidate;
    idx += 1;
  }
  const line2 = words.slice(idx).join(' ');
  return [line1, line2 || null];
}

const Meeple16mmPreview: React.FC<{
  cx: number;
  cy: number;
  fill: string;
  stroke: string;
  initial: string;
}> = ({ cx, cy, fill, stroke, initial }) => {
  // Exact 16 mm tall meeple silhouette inside Ø 18 mm node
  const scale = MEEPLE_PHYSICAL_MM / 22;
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

export const GuildBoardDefs: React.FC<{
  theme: BoardTheme;
  prefix?: string;
}> = ({ theme, prefix = 'guild' }) => {
  const p = GUILD_PALETTES[theme];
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

export const GuildBoardContent: React.FC<GuildBoardContentProps> = ({
  guild,
  theme,
  layers,
  state,
  showPreviewTokens,
  offsetX = 0,
  offsetY = 0,
  patternPrefix = 'guild',
  onToggleWorker,
  onResourceClick,
  onReputationClick,
  onIndicatorClick,
}) => {
  const paletteMode = usePaletteMode();
  const gCols = getGuildColors(guild, paletteMode);
  const p = GUILD_PALETTES[theme];
  const accent = theme === 'blueprint' ? gCols.color : gCols.printAccent;
  const workerCentersX = [24, 49, 74, 114];
  const workerY = 64;

  const startRes = guild.startingResources;
  const resourceRows: {
    key: 'madera' | 'coral' | 'laton' | 'calidez';
    emoji: string;
    label: string;
    initVal: number;
    note: string;
  }[] = [
    { key: 'madera', emoji: '🪵', label: 'MADERA', initVal: startRes.wood, note: `Ini. ${startRes.wood}` },
    { key: 'coral', emoji: '🪸', label: 'CORAL', initVal: startRes.coral, note: `Ini. ${startRes.coral}` },
    { key: 'laton', emoji: '⚙️', label: 'LATÓN', initVal: startRes.brass, note: `Ini. ${startRes.brass}` },
    {
      key: 'calidez',
      emoji: '⭐',
      label: 'CALIDEZ',
      initVal: startRes.warmth,
      note: startRes.warmth > 0 ? `Ini. ${startRes.warmth} · Máx. 10` : 'Máx. 10',
    },
  ];

  const abilityItems = [
    {
      badge: 'SEDE',
      tag: '⛺ +1 Rep.',
      title: guild.sedeAbility.title,
      effect: guild.sedeAbility.effect,
      unlocked: true,
    },
    {
      badge: 'HITO 3',
      tag: '+1 🏆',
      title: guild.hito3.title,
      effect: guild.hito3.effect,
      unlocked: state.reputacion >= 3,
    },
    {
      badge: 'HITO 6',
      tag: '+2 🏆',
      title: guild.hito6.title,
      effect: guild.hito6.effect,
      unlocked: state.reputacion >= 6,
    },
    {
      badge: 'HITO 9',
      tag: '+3 🏆',
      title: guild.hito9.title,
      effect: guild.hito9.effect,
      unlocked: state.reputacion >= 9,
    },
  ];

  const roundSteps = [
    {
      phase: 'F1 Clima:',
      line1: 'Revela 🌩️, suma 📈 (+Est.)',
      line2: 'y tira D8 (≠ ronda anterior).',
    },
    {
      phase: 'F2 Peones:',
      line1: 'Turnos horarios en 8 acc.',
      line2: 'Gratuita: 2 ⭐ ➔ 1 🪵/🪸/⚙️.',
    },
    {
      phase: 'F3 Embate:',
      line1: 'Def. 3+🧩+🏛️+🛡️+bonos vs 📈.',
      line2: 'Menor: +1 🌊; fin F3 descarta 🛡️.',
    },
    {
      phase: 'F4 Mant.:',
      line1: 'Recupera peones, pasa 1.º,',
      line2: 'avanza R (R7: +6 🏛️), quita D8.',
    },
  ];

  const scoringRows = [
    {
      head: '+ 🧩/🏛️:',
      line1: '🧩 (con 🌊) y 🏛️: 2🏆 (4🏆 1J).',
      line2: 'Integ.: +1🏆/dist. con ≥2 🧩 sanas.',
    },
    {
      head: '+ 📐/Hitos:',
      line1: 'Planos ⌛ + Rep. 3/6/9',
      line2: '(2/4/6 en 8R): +1/+2/+3 🏆.',
    },
    {
      head: '+ Reservas:',
      line1: 'Cada 3 rec. sobrantes = +1 🏆.',
      line2: 'Cada 3 ⭐ = +1 🏆 (máx. 10).',
    },
    {
      head: '− Río:',
      line1: '−2 🏆 por cada 🌊 total.',
      line2: '−5 🏆 por Colapso (3 🌊).',
    },
  ];

  return (
    <g transform={`translate(${offsetX}, ${offsetY})`}>
      {/* LAYER 1: BASE & BLEED BORDER */}
      <g id={`layer-guild-bg-${guild.id}`}>
        <rect
          x="0"
          y="0"
          width={GUILD_BOARD_WIDTH_MM}
          height={GUILD_BOARD_HEIGHT_MM}
          fill={p.bg}
        />
        <rect
          x="5"
          y="5"
          width={GUILD_BOARD_WIDTH_MM - 10}
          height={GUILD_BOARD_HEIGHT_MM - 10}
          fill="none"
          stroke={p.strokeSecondary}
          strokeWidth="0.35"
          strokeDasharray="2 1.5"
        />
        <rect
          x="8"
          y="8"
          width={GUILD_BOARD_WIDTH_MM - 16}
          height={GUILD_BOARD_HEIGHT_MM - 16}
          fill="none"
          stroke={p.strokePrimary}
          strokeWidth="0.55"
        />
        {/* Subtle guild signature corner brackets */}
        <path d="M 8 18 V 8 H 18" fill="none" stroke={accent} strokeWidth="1.2" />
        <path
          d={`M ${GUILD_BOARD_WIDTH_MM - 18} 8 H ${GUILD_BOARD_WIDTH_MM - 8} V 18`}
          fill="none"
          stroke={accent}
          strokeWidth="1.2"
        />
        <path
          d={`M 8 ${GUILD_BOARD_HEIGHT_MM - 18} V ${GUILD_BOARD_HEIGHT_MM - 8} H 18`}
          fill="none"
          stroke={accent}
          strokeWidth="1.2"
        />
        <path
          d={`M ${GUILD_BOARD_WIDTH_MM - 18} ${GUILD_BOARD_HEIGHT_MM - 8} H ${GUILD_BOARD_WIDTH_MM - 8} V ${GUILD_BOARD_HEIGHT_MM - 18}`}
          fill="none"
          stroke={accent}
          strokeWidth="1.2"
        />
      </g>

      {/* LAYER 2: TECHNICAL GRID */}
      {layers.grid && (
        <g id={`layer-guild-grid-${guild.id}`}>
          <rect
            x="0"
            y="0"
            width={GUILD_BOARD_WIDTH_MM}
            height={GUILD_BOARD_HEIGHT_MM}
            fill={`url(#${patternPrefix}-grid-50mm)`}
          />
          {[50, 100, 150, 200, 250].map((gx) => (
            <g key={`gx-${gx}`}>
              <line x1={gx} y1="5" x2={gx} y2="8" stroke={p.strokeSecondary} strokeWidth="0.3" />
              <text
                x={gx}
                y="7.4"
                textAnchor="middle"
                fontSize="2"
                className="font-mono"
                fill={p.textMuted}
              >
                {gx}
              </text>
            </g>
          ))}
          {[50, 100, 150, 200].map((gy) => (
            <g key={`gy-${gy}`}>
              <line x1="5" y1={gy} x2="8" y2={gy} stroke={p.strokeSecondary} strokeWidth="0.3" />
              <text
                x="6.5"
                y={gy - 1}
                textAnchor="middle"
                fontSize="2"
                className="font-mono"
                fill={p.textMuted}
              >
                {gy}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* LEFT COLUMN (x: 11..136, w: 125 mm) */}
      {/* 1. GUILD HEADER CARTOUCHE */}
      <g id={`layer-guild-header-${guild.id}`}>
        <rect
          x="11"
          y="11"
          width="125"
          height="30"
          rx="1.5"
          fill={p.panelBg}
          stroke={accent}
          strokeWidth="0.65"
        />
        <rect x="11" y="11" width="125" height="2" fill={accent} fillOpacity="0.85" />
        {/* Emblem Box */}
        <rect
          x="14.5"
          y="15.5"
          width="17"
          height="17"
          rx="1.2"
          fill={p.nodeFill}
          stroke={accent}
          strokeWidth="0.5"
        />
        <GuildEmblemIcon
          guildId={guild.id}
          x={16.5}
          y={17.5}
          size={13}
          color={accent}
        />
        <text
          x="34.5"
          y="22"
          fontSize="6.4"
          fontWeight="700"
          letterSpacing="0.22"
          className="font-display"
          fill={p.textPrimary}
        >
          {guild.fullTitle}
        </text>
        <text
          x="34.5"
          y="27.4"
          fontSize="2.55"
          fontWeight="700"
          className="font-mono"
          fill={accent}
        >
          TABLERO DE GREMIO · 280 × 210 MM · WILLOWMERE
        </text>
        <line
          x1="34.5"
          y1="30"
          x2="132.5"
          y2="30"
          stroke={p.strokeSecondary}
          strokeWidth="0.3"
        />
        {renderInlineLineNodes({
          text: `INICIO: ${startRes.wood}🪵 · ${startRes.coral}🪸 · ${startRes.brass}⚙️ · ${startRes.warmth}⭐ · 1📐 · 10 Ind. · Rep. 0`,
          x: 34.5,
          baselineY: 36.6,
          maxWidth: 98.0,
          fontSize: 2.4,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: p.textPrimary,
          textAnchor: 'start',
          theme,
        })}
      </g>

      {/* 2. WORKER MEEPLE BAY (16 mm MEEPLES / Ø 18 mm CIRCULAR NODES) */}
      <g id={`layer-guild-workers-${guild.id}`}>
        <rect
          x="11"
          y="44"
          width="125"
          height="41"
          rx="1.5"
          fill={p.panelBg}
          stroke={p.strokePrimary}
          strokeWidth="0.55"
        />
        <text
          x="15"
          y="49.5"
          fontSize="3.35"
          fontWeight="700"
          className="font-display"
          fill={p.textPrimary}
        >
          ARTESANOS DEL GREMIO · PEONES 16 MM (ALOJAMIENTO Ø 18 MM)
        </text>
        <line
          x1="11"
          y1="51.5"
          x2="136"
          y2="51.5"
          stroke={p.strokeSecondary}
          strokeWidth="0.3"
        />

        {/* Divider between 3 starting workers & 4th resting worker */}
        <line
          x1="92"
          y1="53"
          x2="92"
          y2="83"
          stroke={p.strokeSecondary}
          strokeWidth="0.4"
          strokeDasharray="1.8 1.2"
        />

        {workerCentersX.map((cx, idx) => {
          const isResting = idx === 3;
          const workerIdx = idx as 0 | 1 | 2 | 3;
          return (
            <g
              key={`worker-${idx}`}
              data-interactive="true"
              style={{ cursor: onToggleWorker ? 'pointer' : 'default' }}
              onClick={() => onToggleWorker?.(guild.id, workerIdx)}
              role="button"
              tabIndex={0}
              aria-label={`Espacio de peón ${idx + 1} (${isResting ? 'En Reposo' : 'Base'})`}
            >
              {/* Outer Ø 18 mm socket */}
              <circle
                cx={cx}
                cy={workerY}
                r={MEEPLE_NODE_RADIUS_MM}
                fill={p.nodeFill}
                stroke={isResting ? accent : p.strokePrimary}
                strokeWidth="0.65"
                strokeDasharray={isResting ? '2.2 1.2' : undefined}
              />
              {/* Inner exact Ø 16 mm standard meeple clearance ring */}
              <circle
                cx={cx}
                cy={workerY}
                r={MEEPLE_PHYSICAL_MM / 2}
                fill="none"
                stroke={p.strokeHairline}
                strokeWidth="0.3"
                strokeDasharray="1 0.9"
              />
              {/* Precision Crosshair */}
              <line
                x1={cx - 2}
                y1={workerY}
                x2={cx + 2}
                y2={workerY}
                stroke={p.strokeHairline}
                strokeWidth="0.25"
              />
              <line
                x1={cx}
                y1={workerY - 2}
                x2={cx}
                y2={workerY + 2}
                stroke={p.strokeHairline}
                strokeWidth="0.25"
              />

              <text
                x={cx}
                y={77.5}
                textAnchor="middle"
                fontSize="2.65"
                fontWeight="700"
                className="font-mono"
                fill={isResting ? accent : p.textPrimary}
              >
                {isResting ? '4.º EN REPOSO' : `PEÓN ${idx + 1}`}
              </text>
            </g>
          );
        })}

        {renderInlineLineNodes({
          text: 'Convocar: 1🪵+1🪸+1⚙️ (≥1🧩)',
          x: 114,
          baselineY: 82.6,
          maxWidth: 41.2,
          fontSize: 2.28,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: p.textSecondary,
          textAnchor: 'middle',
          theme,
        })}
      </g>

      {/* 3. RESOURCE TRACKS (0 to 10) */}
      <g id={`layer-guild-resources-${guild.id}`}>
        <rect
          x="11"
          y="88"
          width="125"
          height="70"
          rx="1.5"
          fill={p.panelBg}
          stroke={p.strokePrimary}
          strokeWidth="0.55"
        />
        <text
          x="14.5"
          y="93.4"
          fontSize="3.6"
          fontWeight="700"
          className="font-display"
          fill={accent}
        >
          PISTAS DE RECURSOS (0–10)
        </text>
        {renderInlineLineNodes({
          text: 'TOPE 10/REC · 3 SOBR.=1🏆',
          x: 132,
          baselineY: 93.2,
          maxWidth: 66.0,
          fontSize: 2.35,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: theme === 'blueprint' ? '#FBBF24' : '#B45309',
          textAnchor: 'end',
          theme,
        })}
        <line
          x1="11"
          y1="95.2"
          x2="136"
          y2="95.2"
          stroke={p.strokeSecondary}
          strokeWidth="0.35"
        />

        {resourceRows.map((row, rowIdx) => {
          const ry = 97.6 + rowIdx * 12.0;
          const activeValue = state[row.key];
          return (
            <g key={row.key}>
              <WillowmereIconBadge token={row.emoji} cx={16.0} cy={ry + 4.8} size={7.4} theme={theme} />
              <text
                x="20.6"
                y={ry + 5.1}
                fontSize="3.0"
                fontWeight="700"
                className="font-mono"
                fill={p.textPrimary}
              >
                {row.label}
              </text>
              <text
                x="20.6"
                y={ry + 8.8}
                fontSize="2.32"
                fontWeight="600"
                className="font-mono"
                fill={p.textSecondary}
              >
                {row.note}
              </text>

              {Array.from({ length: 11 }, (_, val) => {
                const bx = 38.5 + val * 8.45;
                const isInit = val === row.initVal;
                const isCapSlot = val === 10;
                const isCurrent = showPreviewTokens && activeValue === val;
                const isNearCap = showPreviewTokens && isCapSlot && activeValue >= 9;
                const warnColor = theme === 'blueprint' ? '#F59E0B' : '#B45309';
                return (
                  <g
                    key={`${row.key}-${val}`}
                    data-interactive="true"
                    style={{ cursor: onResourceClick ? 'pointer' : 'default' }}
                    onClick={() => onResourceClick?.(guild.id, row.key, val)}
                  >
                    <rect
                      x={bx}
                      y={ry}
                      width="7.7"
                      height="9.6"
                      rx="0.85"
                      fill={
                        isCurrent
                          ? isCapSlot
                            ? warnColor
                            : accent
                          : isCapSlot
                            ? warnColor
                            : p.nodeFill
                      }
                      fillOpacity={
                        isCurrent ? 0.28 : isNearCap ? 0.22 : isCapSlot ? 0.08 : 1
                      }
                      stroke={
                        isCapSlot
                          ? warnColor
                          : isCurrent
                            ? accent
                            : isInit
                              ? p.strokePrimary
                              : p.strokeSecondary
                      }
                      strokeWidth={isCurrent || isInit || isCapSlot ? '0.58' : '0.32'}
                      strokeDasharray={isCapSlot && !isCurrent ? '1.2 0.7' : undefined}
                    />
                    <text
                      x={bx + 3.85}
                      y={isCapSlot ? ry + 5.3 : ry + 6.2}
                      textAnchor="middle"
                      fontSize="3.5"
                      fontWeight="700"
                      className="font-mono"
                      fill={isCapSlot ? warnColor : isCurrent ? accent : p.textPrimary}
                    >
                      {val}
                    </text>
                    {isCapSlot && (
                      <text
                        x={bx + 3.85}
                        y={ry + 8.6}
                        textAnchor="middle"
                        fontSize="2.2"
                        fontWeight="700"
                        className="font-mono"
                        fill={warnColor}
                      >
                        MÁX
                      </text>
                    )}
                    {isInit && !isCapSlot && (
                      <circle
                        cx={bx + 3.85}
                        cy={ry + 8.2}
                        r="0.65"
                        fill={p.strokePrimary}
                      />
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Free Action reminder bar (high-contrast anti-miss cue) */}
        <rect
          x="14.5"
          y="148.0"
          width="118"
          height="7.8"
          rx="0.95"
          fill={accent}
          fillOpacity={theme === 'blueprint' ? 0.2 : 0.14}
          stroke={accent}
          strokeWidth="0.65"
        />
        {renderInlineLineNodes({
          text: '⭐ GRATIS (F2): 2⭐ ➔ 1 rec. (🪵/🪸/⚙️) · Sin límite/ronda',
          x: 73.5,
          baselineY: 153.1,
          maxWidth: 114.0,
          fontSize: 2.45,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: theme === 'blueprint' ? '#F8FAFC' : '#0B1320',
          textAnchor: 'middle',
          theme,
        })}
      </g>

      {/* 4. GUILD REPUTATION TRACK (0 to 9) */}
      <g id={`layer-guild-reputation-${guild.id}`}>
        <rect
          x="11"
          y="161"
          width="125"
          height="38"
          rx="1.5"
          fill={p.panelBg}
          stroke={p.strokePrimary}
          strokeWidth="0.55"
        />
        <text
          x="15"
          y="166.3"
          fontSize="3.45"
          fontWeight="700"
          className="font-display"
          fill={accent}
        >
          PISTA DE REPUTACIÓN GREMIAL (HITOS 3 · 6 · 9)
        </text>
        <text
          x="132"
          y="166.1"
          textAnchor="end"
          fontSize="2.25"
          fontWeight="700"
          className="font-mono"
          fill={p.textSecondary}
        >
          CLAVIJA INICIO: 0
        </text>
        <line
          x1="11"
          y1="168.2"
          x2="136"
          y2="168.2"
          stroke={p.strokeSecondary}
          strokeWidth="0.3"
        />

        {/* Horizontal connecting track line */}
        <line
          x1="20.5"
          y1="179.5"
          x2="126.52"
          y2="179.5"
          stroke={p.strokeSecondary}
          strokeWidth="0.7"
        />

        {Array.from({ length: 10 }, (_, step) => {
          const cx = 20.5 + step * 11.78;
          const cy = 179.5;
          const isMilestone = step === 3 || step === 6 || step === 9;
          const isStart = step === 0;
          const isCurrent = showPreviewTokens && state.reputacion === step;
          const isReached = showPreviewTokens && step <= state.reputacion;
          const r = isMilestone ? 5.1 : 4.3;
          const reward = step === 3 ? '+1🏆' : step === 6 ? '+2🏆' : step === 9 ? '+3🏆' : '';

          return (
            <g
              key={`rep-${step}`}
              data-interactive="true"
              style={{ cursor: onReputationClick ? 'pointer' : 'default' }}
              onClick={() => onReputationClick?.(guild.id, step)}
            >
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={
                  isCurrent
                    ? accent
                    : isReached
                      ? p.panelBgAlt
                      : p.nodeFill
                }
                fillOpacity={isCurrent ? 0.3 : 1}
                stroke={isCurrent || isMilestone ? accent : p.strokePrimary}
                strokeWidth={isMilestone || isCurrent ? '0.78' : '0.45'}
              />
              <text
                x={cx}
                y={cy + 1.4}
                textAnchor="middle"
                fontSize={isMilestone ? '3.85' : '3.45'}
                fontWeight="700"
                className="font-mono"
                fill={isCurrent || isMilestone ? accent : p.textPrimary}
              >
                {step}
              </text>
              {isStart && (
                <text
                  x={cx}
                  y={cy + 9.0}
                  textAnchor="middle"
                  fontSize="2.3"
                  fontWeight="700"
                  className="font-mono"
                  fill={p.textSecondary}
                >
                  INI.
                </text>
              )}
              {isMilestone && (
                renderInlineLineNodes({
                  text: reward,
                  x: cx,
                  baselineY: cy + 9.1,
                  maxWidth: 11.2,
                  fontSize: 2.4,
                  fontClass: 'font-mono',
                  fontWeight: 700,
                  fill: accent,
                  textAnchor: 'middle',
                  theme,
                })
              )}
            </g>
          );
        })}

        {renderInlineLineNodes({
          text: 'Sede ⛺ o Monumento 🏛️: +1 Rep. (+1/+2/+3🏆 en 3/6/9).',
          x: 14.5,
          baselineY: 195.8,
          maxWidth: 118.0,
          fontSize: 2.35,
          fontClass: 'font-sans',
          fontWeight: 600,
          fill: p.textPrimary,
          textAnchor: 'start',
          theme,
        })}
      </g>

      {/* RIGHT COLUMN (x: 140..269, w: 129 mm) */}
      {/* 5. GUILD ABILITIES PANEL (SEDE + HITOS 3, 6, 9) */}
      <g id={`layer-guild-abilities-${guild.id}`}>
        <rect
          x="140"
          y="11"
          width="129"
          height="85"
          rx="1.5"
          fill={p.panelBg}
          stroke={p.strokePrimary}
          strokeWidth="0.55"
        />
        <WillowmereIconBadge token="⛺" cx={146.2} cy={15.0} size={6.7} theme={theme} />
        <text
          x="151.8"
          y="17.0"
          fontSize="3.6"
          fontWeight="700"
          className="font-display"
          fill={accent}
        >
          HABILIDAD DE SEDE Y DESBLOQUEOS
        </text>
        <text
          x="265"
          y="16.8"
          textAnchor="end"
          fontSize="2.3"
          fontWeight="700"
          className="font-mono"
          fill={p.textSecondary}
        >
          SECCIÓN 8
        </text>
        <line
          x1="140"
          y1="19"
          x2="269"
          y2="19"
          stroke={p.strokeSecondary}
          strokeWidth="0.35"
        />

        {abilityItems.map((ab, idx) => {
          const ay = 21 + idx * 18.2;
          const [line1, line2] = wrapTwoLines(ab.effect, 45);
          const highlighted = showPreviewTokens && ab.unlocked;
          return (
            <g key={ab.badge}>
              <rect
                x="143.5"
                y={ay}
                width="122"
                height="16.2"
                rx="1"
                fill={highlighted ? p.panelBgAlt : p.nodeFill}
                stroke={highlighted ? accent : p.strokeSecondary}
                strokeWidth={highlighted ? '0.6' : '0.38'}
              />
              <rect
                x="145.5"
                y={ay + 1.8}
                width="18.0"
                height="5.3"
                rx="0.6"
                fill={highlighted ? accent : p.strokePrimary}
                fillOpacity={highlighted ? 1 : 0.16}
              />
              <text
                x="154.5"
                y={ay + 5.4}
                textAnchor="middle"
                fontSize="2.4"
                fontWeight="700"
                className="font-mono"
                fill={highlighted ? '#FFFFFF' : p.textPrimary}
              >
                {ab.badge}
              </text>
              {renderInlineLineNodes({
                text: ab.title,
                x: 165.8,
                baselineY: ay + 5.6,
                maxWidth: 68.0,
                fontSize: 3.1,
                fontClass: 'font-sans',
                fontWeight: 700,
                fill: p.textPrimary,
                textAnchor: 'start',
                theme,
              })}
              {renderInlineLineNodes({
                text: ab.tag,
                x: 263,
                baselineY: ay + 5.6,
                maxWidth: 30.0,
                fontSize: 2.35,
                fontClass: 'font-mono',
                fontWeight: 700,
                fill: accent,
                textAnchor: 'end',
                theme,
              })}
              {renderInlineLineNodes({
                text: line1,
                x: 145.8,
                baselineY: ay + 10.7,
                maxWidth: 117.5,
                fontSize: 2.6,
                fontClass: 'font-sans',
                fontWeight: 500,
                fill: p.textPrimary,
                textAnchor: 'start',
                theme,
              })}
              {line2 && (
                renderInlineLineNodes({
                  text: line2,
                  x: 145.8,
                  baselineY: ay + 14.5,
                  maxWidth: 117.5,
                  fontSize: 2.6,
                  fontClass: 'font-sans',
                  fontWeight: 500,
                  fill: p.textPrimary,
                  textAnchor: 'start',
                  theme,
                })
              )}
            </g>
          );
        })}
      </g>

      {/* 6. INDICADORES DE GREMIO (10 NUMBERED CIRCULAR SOCKETS 01–10) */}
      <g id={`layer-guild-indicators-${guild.id}`}>
        <rect
          x="140"
          y="99"
          width="129"
          height="48"
          rx="1.5"
          fill={p.panelBg}
          stroke={p.strokePrimary}
          strokeWidth="0.55"
        />
        <text
          x="144"
          y="104.3"
          fontSize="3.45"
          fontWeight="700"
          className="font-display"
          fill={accent}
        >
          INDICADORES DE GREMIO (×10)
        </text>
        {renderInlineLineNodes({
          text: 'MONUMENTOS 🏛️',
          x: 265,
          baselineY: 104.2,
          maxWidth: 48.0,
          fontSize: 2.38,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: p.textSecondary,
          textAnchor: 'end',
          theme,
        })}
        <line
          x1="140"
          y1="106.5"
          x2="269"
          y2="106.5"
          stroke={p.strokeSecondary}
          strokeWidth="0.3"
        />

        {Array.from({ length: 10 }, (_, idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const ix = 156.5 + col * 24.0;
          const iy = 116.5 + row * 14.5;
          const socketNum = idx + 1;
          const label = socketNum < 10 ? `0${socketNum}` : `${socketNum}`;
          const isOccupied = showPreviewTokens && idx < state.indicatorsUsed;

          return (
            <g
              key={`ind-${socketNum}`}
              data-interactive="true"
              style={{ cursor: onIndicatorClick ? 'pointer' : 'default' }}
              onClick={() => onIndicatorClick?.(guild.id, socketNum)}
              role="button"
              tabIndex={0}
              aria-label={`Indicador de Gremio ${label}`}
            >
              {/* Outer Ø 10.8 mm token socket */}
              <circle
                cx={ix}
                cy={iy}
                r={5.4}
                fill={p.nodeFill}
                stroke={isOccupied ? accent : p.strokePrimary}
                strokeWidth={isOccupied ? '0.72' : '0.52'}
              />
              {/* Inner seating ring */}
              <circle
                cx={ix}
                cy={iy}
                r={3.8}
                fill="none"
                stroke={p.strokeHairline}
                strokeWidth="0.3"
                strokeDasharray="1.1 0.8"
              />
              <text
                x={ix}
                y={iy + 1.05}
                textAnchor="middle"
                fontSize="2.8"
                fontWeight="700"
                className="font-mono"
                fill={p.textSecondary}
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Bottom co-financing reminder strip */}
        <rect
          x="143"
          y="139.2"
          width="123"
          height="5.8"
          rx="0.8"
          fill={p.panelBgAlt}
          stroke={p.strokeSecondary}
          strokeWidth="0.3"
        />
        <text
          x="204.5"
          y="143.1"
          textAnchor="middle"
          fontSize="2.28"
          fontWeight="600"
          className="font-sans"
          fill={p.textPrimary}
        >
          Para co-financiación de Monumentos (Coste A / B). No se retiran.
        </text>
      </g>

      {/* 7. ROUND SEQUENCE & FINAL SCORING REFERENCE PANEL */}
      <g id={`layer-guild-summary-${guild.id}`}>
        <rect
          x="140"
          y="150"
          width="129"
          height="49"
          rx="1.5"
          fill={p.panelBg}
          stroke={p.strokePrimary}
          strokeWidth="0.55"
        />
        {renderInlineLineNodes({
          text: 'GUÍA RÁPIDA Y PUNTUACIÓN (🏆)',
          x: 144,
          baselineY: 155.4,
          maxWidth: 96.0,
          fontSize: 3.45,
          fontClass: 'font-display',
          fontWeight: 700,
          fill: accent,
          textAnchor: 'start',
          theme,
        })}
        <text
          x="265"
          y="155.2"
          textAnchor="end"
          fontSize="2.3"
          fontWeight="700"
          className="font-mono"
          fill={p.textSecondary}
        >
          RESUMEN
        </text>
        <line
          x1="140"
          y1="157.4"
          x2="269"
          y2="157.4"
          stroke={p.strokeSecondary}
          strokeWidth="0.35"
        />

        {/* Two-column vertical divider */}
        <line
          x1="204.5"
          y1="159.2"
          x2="204.5"
          y2="196.8"
          stroke={p.strokeSecondary}
          strokeWidth="0.35"
          strokeDasharray="1.5 1.1"
        />

        {/* Left sub-column: Round Sequence */}
        <text
          x="143.2"
          y="162.5"
          fontSize="2.65"
          fontWeight="700"
          className="font-mono"
          fill={accent}
        >
          SECUENCIA DE RONDA
        </text>
        {roundSteps.map((st, idx) => {
          const sy = 166.9 + idx * 7.8;
          return (
            <g key={st.phase}>
              {renderInlineLineNodes({
                text: `${st.phase} ${st.line1}`,
                x: 143.2,
                baselineY: sy,
                maxWidth: 59.8,
                fontSize: 2.32,
                fontClass: 'font-sans',
                fontWeight: 600,
                fill: p.textPrimary,
                textAnchor: 'start',
                leadLength: st.phase.length,
                leadFill: accent,
                leadWeight: 700,
                leadFontClass: 'font-mono',
                theme,
              })}
              {renderInlineLineNodes({
                text: st.line2,
                x: 144.6,
                baselineY: sy + 3.6,
                maxWidth: 58.4,
                fontSize: 2.25,
                fontClass: 'font-sans',
                fontWeight: 500,
                fill: p.textSecondary,
                textAnchor: 'start',
                theme,
              })}
            </g>
          );
        })}

        {/* Right sub-column: Final Scoring */}
        {renderInlineLineNodes({
          text: 'PUNTUACIÓN FINAL (🏆)',
          x: 206.8,
          baselineY: 162.5,
          maxWidth: 58.5,
          fontSize: 2.65,
          fontClass: 'font-mono',
          fontWeight: 700,
          fill: accent,
          textAnchor: 'start',
          theme,
        })}
        {scoringRows.map((row, idx) => {
          const sy = 166.9 + idx * 7.8;
          const headFill = row.head.startsWith('−')
            ? theme === 'blueprint'
              ? '#F87171'
              : '#9E2A2B'
            : accent;
          return (
            <g key={row.head}>
              {renderInlineLineNodes({
                text: `${row.head} ${row.line1}`,
                x: 206.8,
                baselineY: sy,
                maxWidth: 58.5,
                fontSize: 2.32,
                fontClass: 'font-sans',
                fontWeight: 600,
                fill: p.textPrimary,
                textAnchor: 'start',
                leadLength: row.head.length,
                leadFill: headFill,
                leadWeight: 700,
                leadFontClass: 'font-mono',
                theme,
              })}
              {renderInlineLineNodes({
                text: row.line2,
                x: 208.2,
                baselineY: sy + 3.6,
                maxWidth: 57.0,
                fontSize: 2.25,
                fontClass: 'font-sans',
                fontWeight: 500,
                fill: p.textSecondary,
                textAnchor: 'start',
                theme,
              })}
            </g>
          );
        })}
      </g>

      {/* LAYER 7: DIMENSIONS & CROP MARKS */}
      {layers.dimensions && (
        <g id={`layer-guild-dimensions-${guild.id}`} pointerEvents="none">
          <text
            x={GUILD_BOARD_WIDTH_MM / 2}
            y={GUILD_BOARD_HEIGHT_MM - 2}
            textAnchor="middle"
            fontSize="2.3"
            className="font-mono"
            fill={p.textMuted}
          >
            A4 HORIZONTAL: 280.0 × 210.0 mm · PEÓN: 16.0 mm (Ø 18.0 mm) · INDICADORES GREMIO: 10 × Ø 10.8 mm
          </text>
        </g>
      )}

      {layers.cropMarks && (
        <g
          id={`layer-guild-crop-${guild.id}`}
          stroke={p.cropMark}
          strokeWidth="0.35"
          pointerEvents="none"
        >
          <line x1="0" y1="5" x2="4" y2="5" />
          <line x1="5" y1="0" x2="5" y2="4" />
          <line x1={GUILD_BOARD_WIDTH_MM - 4} y1="5" x2={GUILD_BOARD_WIDTH_MM} y2="5" />
          <line x1={GUILD_BOARD_WIDTH_MM - 5} y1="0" x2={GUILD_BOARD_WIDTH_MM - 5} y2="4" />
          <line x1="0" y1={GUILD_BOARD_HEIGHT_MM - 5} x2="4" y2={GUILD_BOARD_HEIGHT_MM - 5} />
          <line x1="5" y1={GUILD_BOARD_HEIGHT_MM - 4} x2="5" y2={GUILD_BOARD_HEIGHT_MM} />
          <line
            x1={GUILD_BOARD_WIDTH_MM - 4}
            y1={GUILD_BOARD_HEIGHT_MM - 5}
            x2={GUILD_BOARD_WIDTH_MM}
            y2={GUILD_BOARD_HEIGHT_MM - 5}
          />
          <line
            x1={GUILD_BOARD_WIDTH_MM - 5}
            y1={GUILD_BOARD_HEIGHT_MM - 4}
            x2={GUILD_BOARD_WIDTH_MM - 5}
            y2={GUILD_BOARD_HEIGHT_MM}
          />
        </g>
      )}

      {/* LAYER 8: PREVIEW TOKENS (Excluded on clean export unless opted in) */}
      {showPreviewTokens && (
        <g id="layer-preview-tokens" data-preview-only="true" pointerEvents="none">
          {workerCentersX.map((cx, idx) => {
            if (!state.workersPlaced[idx]) return null;
            return (
              <Meeple16mmPreview
                key={`preview-worker-${idx}`}
                cx={cx}
                cy={workerY}
                fill={gCols.color}
                stroke={gCols.strokeColor}
                initial={guild.initial}
              />
            );
          })}
          {Array.from({ length: 10 }, (_, idx) => {
            if (idx >= state.indicatorsUsed) return null;
            const col = idx % 5;
            const row = Math.floor(idx / 5);
            const ix = 156.5 + col * 24.0;
            const iy = 116.5 + row * 14.5;
            return (
              <g key={`preview-ind-${idx}`}>
                <circle
                  cx={ix}
                  cy={iy}
                  r={4.55}
                  fill={gCols.color}
                  stroke={gCols.strokeColor}
                  strokeWidth="0.6"
                />
                <circle
                  cx={ix}
                  cy={iy}
                  r={3.4}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.45"
                  strokeWidth="0.3"
                />
                <text
                  x={ix}
                  y={iy + 0.95}
                  textAnchor="middle"
                  fontSize="2.6"
                  fontWeight="700"
                  className="font-mono"
                  fill="#FFFFFF"
                >
                  {guild.initial}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

export interface GuildBoardSVGProps extends Omit<GuildBoardContentProps, 'guild' | 'offsetX' | 'offsetY' | 'patternPrefix'> {
  guildId: GuildId;
  patternPrefix?: string;
}

export const GuildBoardSVG = forwardRef<SVGSVGElement, GuildBoardSVGProps>(
  ({ guildId, theme, patternPrefix = 'guild', ...rest }, ref) => {
    const guild = GUILDS.find((g) => g.id === guildId) || GUILDS[0];
    return (
      <svg
        ref={ref}
        viewBox={`0 0 ${GUILD_BOARD_WIDTH_MM} ${GUILD_BOARD_HEIGHT_MM}`}
        className="w-full h-full select-none"
        role="img"
        aria-label={`Tablero Personal del ${guild.fullTitle} (280 x 210 mm)`}
      >
        <defs>
          <GuildBoardDefs theme={theme} prefix={patternPrefix} />
        </defs>
        <GuildBoardContent guild={guild} theme={theme} patternPrefix={patternPrefix} {...rest} />
      </svg>
    );
  }
);

GuildBoardSVG.displayName = 'GuildBoardSVG';
