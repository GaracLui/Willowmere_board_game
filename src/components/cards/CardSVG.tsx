import React, { forwardRef } from 'react';
import {
  BoardTheme,
  POKER_CARD_HEIGHT_MM,
  POKER_CARD_WIDTH_MM,
} from '../../data/willowmereBoardData';
import {
  DistritoCard,
  EventoCard,
  MonumentoCard,
  PLANO_CATEGORY_COLORS,
  PlanoCard,
  WillowmereCard,
} from '../../data/willowmereCardsData';
import {
  EVENT_SEVERITY_FRAME_STYLE,
  getDistrictAccents,
  getEventSeverityColors,
} from '../../data/accessibilityPalette';
import { usePaletteMode } from '../accessibility/PaletteContext';
import {
  BLUEPRINT_SEMANTIC_TONES,
  CardInlineText,
  EMOJI_SCALE,
  PRINT_SEMANTIC_TONES,
  SemanticTonePalette,
  getSemanticTonePalette,
  renderInlineLineNodes,
} from './CardInlineText';
import { WillowmereIconBadge } from '../icons/WillowmereIconBadge';

export interface CardSVGProps {
  card: WillowmereCard;
  theme: BoardTheme;
  showEnClaro?: boolean;
}

interface CardPalette {
  paper: string;
  surface: string;
  surfaceAlt: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  gridLine: string;
  semanticTones: SemanticTonePalette;
}

const CARD_PALETTES: Record<BoardTheme, CardPalette> = {
  blueprint: {
    paper: '#0B1E30',
    surface: '#10283E',
    surfaceAlt: '#081827',
    textPrimary: '#F8FAFC',
    textSecondary: '#D8ECFA',
    textMuted: '#99C2DE',
    gridLine: 'rgba(103, 198, 227, 0.14)',
    semanticTones: BLUEPRINT_SEMANTIC_TONES,
  },
  print: {
    paper: '#FFFFFF',
    surface: '#F8FAFC',
    surfaceAlt: '#F1F5F9',
    textPrimary: '#0B1320',
    textSecondary: '#1E293B',
    textMuted: '#334155',
    gridLine: 'rgba(15, 41, 66, 0.08)',
    semanticTones: PRINT_SEMANTIC_TONES,
  },
};

const CardCostPips: React.FC<{
  wood: number;
  coral: number;
  brass: number;
  x: number;
  y: number;
  textColor: string;
  theme: BoardTheme;
  compact?: boolean;
  centerX?: number;
}> = ({ wood, coral, brass, x, y, textColor, theme, compact = false, centerX }) => {
  const entries: { emoji: string; val: number }[] = [];
  if (wood > 0) entries.push({ emoji: '🪵', val: wood });
  if (coral > 0) entries.push({ emoji: '🪸', val: coral });
  if (brass > 0) entries.push({ emoji: '⚙️', val: brass });

  const tight = compact && entries.length >= 3;
  const numFs = tight ? 2.7 : compact ? 3.0 : 3.5;
  const badgeSize = Number((numFs * EMOJI_SCALE).toFixed(2));
  const step = tight ? 8.15 : compact ? 10.6 : 12.8;
  const cy = y + (compact ? 2.65 : 2.95);
  const badgeY = cy - badgeSize / 2;
  const numOffset = tight ? 2.0 : compact ? 2.25 : 2.7;
  const totalW = entries.length > 0 ? (entries.length - 1) * step + numOffset + badgeSize : 0;
  const startX = centerX !== undefined ? centerX - totalW / 2 : x;

  return (
    <g>
      {entries.map((e, idx) => {
        const ex = startX + idx * step;
        return (
          <g key={`${e.emoji}-${idx}`}>
            <text
              x={ex}
              y={cy + numFs * 0.34}
              fontSize={numFs}
              fontWeight="700"
              className="font-mono"
              fill={textColor}
            >
              {e.val}
            </text>
            <WillowmereIconBadge
              token={e.emoji}
              x={ex + numOffset}
              y={badgeY}
              size={badgeSize}
              theme={theme}
            />
          </g>
        );
      })}
    </g>
  );
};

const EnClaroBox: React.FC<{
  text: string;
  y: number;
  height: number;
  accent: string;
  pal: CardPalette;
  theme: BoardTheme;
  maxFontSize?: number;
}> = ({ text, y, height, accent, pal, theme, maxFontSize = 2.95 }) => (
  <g>
    <rect
      x="3.0"
      y={y}
      width="57.0"
      height={height}
      rx="1.2"
      fill={pal.surfaceAlt}
      stroke={accent}
      strokeWidth="0.44"
    />
    <rect x="4.5" y={y - 1.7} width="18.2" height="3.3" rx="0.65" fill={accent} />
    <text
      x="13.6"
      y={y + 0.72}
      textAnchor="middle"
      fontSize="2.35"
      fontWeight="700"
      className="font-mono"
      fill="#FFFFFF"
    >
      EN CLARO
    </text>
    <CardInlineText
      text={text}
      x={3.7}
      y={y + 1.85}
      width={55.6}
      height={height - 2.2}
      maxFontSize={maxFontSize}
      minFontSize={2.3}
      color={pal.textSecondary}
      semanticTones={pal.semanticTones}
      theme={theme}
      align="left"
      valign="middle"
      fontWeight={500}
      fontStyle="italic"
    />
  </g>
);

const CardFooter: React.FC<{
  leftText: string;
  rightText: string;
  accent: string;
  mutedColor: string;
  theme: BoardTheme;
}> = ({ leftText, rightText, accent, mutedColor, theme }) => (
  <g>
    <CardInlineText
      text={leftText}
      x={3.4}
      y={81.6}
      width={42.2}
      height={3.9}
      maxFontSize={2.45}
      minFontSize={2.25}
      color={accent}
      theme={theme}
      align="left"
      valign="middle"
      fontWeight={700}
      className="font-mono"
    />
    <CardInlineText
      text={rightText}
      x={46.0}
      y={81.6}
      width={14.0}
      height={3.9}
      maxFontSize={2.4}
      minFontSize={2.25}
      color={mutedColor}
      theme={theme}
      align="center"
      valign="middle"
      fontWeight={700}
      className="font-mono"
    />
  </g>
);

const DistritoCardFace: React.FC<{
  card: DistritoCard;
  pal: CardPalette;
  theme: BoardTheme;
  showEnClaro: boolean;
}> = ({ card, pal, theme, showEnClaro }) => {
  const paletteMode = usePaletteMode();
  const cfg = getDistrictAccents(card.districtId, paletteMode);
  const accent = theme === 'blueprint' ? cfg.accent : cfg.printAccent;
  const hasEnClaro = showEnClaro && card.enClaro.trim().length > 0;

  return (
    <g>
      <rect x="0" y="0" width={POKER_CARD_WIDTH_MM} height={POKER_CARD_HEIGHT_MM} fill={pal.paper} />
      <rect
        x="1.6"
        y="1.6"
        width={POKER_CARD_WIDTH_MM - 3.2}
        height={POKER_CARD_HEIGHT_MM - 3.2}
        rx="2.2"
        fill={pal.surface}
        stroke={accent}
        strokeWidth="0.75"
      />

      {/* Header Bar: District Emoji + Title + Renown */}
      <rect x="3.0" y="3.0" width="57.0" height="10.4" rx="1.2" fill={accent} />
      <rect x="4.0" y="3.9" width="8.6" height="8.6" rx="0.9" fill={pal.paper} />
      <WillowmereIconBadge token={card.emoji} cx={8.3} cy={8.2} size={7.4} theme={theme} />

      <CardInlineText
        text={card.cardName}
        x={13.5}
        y={3.4}
        width={36.0}
        height={9.6}
        maxFontSize={3.65}
        minFontSize={2.3}
        color="#FFFFFF"
        theme={theme}
        align="left"
        valign="middle"
        fontWeight={700}
        className="font-display"
        lineHeightFactor={1.22}
      />

      {/* Top-Right Renown Badge */}
      <rect x="50.3" y="3.9" width="8.7" height="8.6" rx="0.9" fill={pal.paper} />
      <WillowmereIconBadge token="🏆" cx={54.65} cy={6.25} size={4.8} theme={theme} />
      <text
        x="54.65"
        y="11.8"
        textAnchor="middle"
        fontSize="3.45"
        fontWeight="700"
        className="font-mono"
        fill={pal.textPrimary}
      >
        {card.baseRenown}
      </text>

      {/* Cost Row */}
      <rect
        x="3.0"
        y="14.4"
        width="57.0"
        height="7.0"
        rx="0.9"
        fill={pal.surfaceAlt}
        stroke={accent}
        strokeWidth="0.38"
      />
      <CardCostPips
        wood={card.costWood}
        coral={card.costCoral}
        brass={card.costBrass}
        x={4.4}
        y={15.2}
        textColor={pal.textPrimary}
        theme={theme}
      />
      <text
        x="58.5"
        y="19.1"
        textAnchor="end"
        fontSize="2.45"
        fontWeight="700"
        className="font-mono"
        fill={pal.textMuted}
      >
        COSTE {card.totalCost}
      </text>

      {/* Type + Timing Strip (Art box removed to maximize text & emoji legibility) */}
      <rect
        x="3.0"
        y="22.4"
        width="57.0"
        height="6.2"
        rx="0.9"
        fill={pal.surfaceAlt}
        stroke={accent}
        strokeWidth="0.4"
      />
      <CardInlineText
        text={`${card.cardType} · ${card.triggerTiming}`}
        x={4.2}
        y={22.8}
        width={54.6}
        height={5.4}
        maxFontSize={2.75}
        minFontSize={2.2}
        color={pal.textPrimary}
        semanticTones={pal.semanticTones}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={700}
      />

      {/* Expanded Formal Ability Effect Box */}
      <rect
        x="3.0"
        y="29.6"
        width="57.0"
        height={hasEnClaro ? 25.6 : 51.4}
        rx="1.2"
        fill={pal.paper}
        stroke={accent}
        strokeWidth="0.48"
      />
      <CardInlineText
        text={card.abilityEffect}
        x={4.2}
        y={30.3}
        width={54.6}
        height={hasEnClaro ? 24.2 : 50.0}
        maxFontSize={3.75}
        minFontSize={2.3}
        color={pal.textPrimary}
        semanticTones={pal.semanticTones}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={600}
      />

      {/* Expanded En Claro Box */}
      {hasEnClaro && (
        <EnClaroBox text={card.enClaro} y={57.4} height={23.6} accent={accent} pal={pal} theme={theme} />
      )}

      <CardFooter
        leftText={`${card.emoji} ${card.districtName}`}
        rightText={card.id}
        accent={accent}
        mutedColor={pal.textMuted}
        theme={theme}
      />
    </g>
  );
};

const MonumentoCardFace: React.FC<{
  card: MonumentoCard;
  pal: CardPalette;
  theme: BoardTheme;
  showEnClaro: boolean;
}> = ({ card, pal, theme, showEnClaro }) => {
  const accent = theme === 'blueprint' ? '#7EC8E3' : '#1E3A5F';
  const hasEnClaro = showEnClaro && card.enClaro.trim().length > 0;
  const badgeTextFill = theme === 'blueprint' ? '#071420' : '#FFFFFF';

  return (
    <g>
      <rect x="0" y="0" width={POKER_CARD_WIDTH_MM} height={POKER_CARD_HEIGHT_MM} fill={pal.paper} />
      <rect
        x="1.6"
        y="1.6"
        width={POKER_CARD_WIDTH_MM - 3.2}
        height={POKER_CARD_HEIGHT_MM - 3.2}
        rx="2.2"
        fill={pal.surface}
        stroke={accent}
        strokeWidth="0.75"
      />

      {/* Title with Monument Emoji */}
      <rect x="3.0" y="3.0" width="57.0" height="9.8" rx="1.2" fill={accent} />
      <rect x="4.0" y="3.8" width="8.2" height="8.2" rx="0.9" fill={pal.paper} />
      <WillowmereIconBadge token={card.emoji} cx={8.1} cy={7.9} size={7.0} theme={theme} />
      <CardInlineText
        text={card.cardName}
        x={13.2}
        y={3.4}
        width={45.8}
        height={9.0}
        maxFontSize={3.5}
        minFontSize={2.3}
        color={badgeTextFill}
        theme={theme}
        align="left"
        valign="middle"
        fontWeight={700}
        className="font-display"
        lineHeightFactor={1.2}
      />

      {/* Timing & Defense / Renown (expanded) */}
      <rect
        x="3.0"
        y="13.7"
        width="57.0"
        height="8.4"
        rx="1.0"
        fill={pal.surfaceAlt}
        stroke={accent}
        strokeWidth="0.44"
      />
      {renderInlineLineNodes({
        text: `🛡️ ${card.defenseValue}`,
        x: 4.5,
        baselineY: 19.1,
        maxWidth: 12.2,
        fontSize: 3.3,
        fontClass: 'font-mono',
        fontWeight: 700,
        fill: pal.semanticTones.emerald,
        textAnchor: 'start',
        theme,
      })}
      <CardInlineText
        text={`${card.cardType} · ${card.triggerTiming}`}
        x={16.5}
        y={14.4}
        width={30.0}
        height={7.0}
        maxFontSize={2.8}
        minFontSize={2.35}
        color={pal.textPrimary}
        semanticTones={pal.semanticTones}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={700}
      />
      {renderInlineLineNodes({
        text: `🏆 ${card.baseRenown}`,
        x: 58.5,
        baselineY: 19.1,
        maxWidth: 12.2,
        fontSize: 3.3,
        fontClass: 'font-mono',
        fontWeight: 700,
        fill: pal.semanticTones.brass,
        textAnchor: 'end',
        theme,
      })}

      {/* Expanded Split Costs A / B with full-size centered resource icons */}
      <rect
        x="3.0"
        y="23.5"
        width="57.0"
        height="13.8"
        rx="1.2"
        fill={pal.paper}
        stroke={accent}
        strokeWidth="0.46"
      />
      <line x1="31.5" y1="24.0" x2="31.5" y2="36.8" stroke={accent} strokeWidth="0.42" />
      {renderInlineLineNodes({
        text: 'COSTE A · 👥 1',
        x: 17.25,
        baselineY: 27.6,
        maxWidth: 26.8,
        fontSize: 2.55,
        fontClass: 'font-mono',
        fontWeight: 700,
        fill: accent,
        textAnchor: 'middle',
        theme,
      })}
      <CardCostPips
        wood={card.costA.wood}
        coral={card.costA.coral}
        brass={card.costA.brass}
        x={5.2}
        centerX={17.25}
        y={29.9}
        textColor={pal.textPrimary}
        theme={theme}
      />
      {renderInlineLineNodes({
        text: 'COSTE B · 👥 2',
        x: 45.75,
        baselineY: 27.6,
        maxWidth: 26.8,
        fontSize: 2.55,
        fontClass: 'font-mono',
        fontWeight: 700,
        fill: accent,
        textAnchor: 'middle',
        theme,
      })}
      <CardCostPips
        wood={card.costB.wood}
        coral={card.costB.coral}
        brass={card.costB.brass}
        x={33.6}
        centerX={45.75}
        y={29.9}
        textColor={pal.textPrimary}
        theme={theme}
      />

      {/* Expanded Socios-Only Effect Box */}
      <rect
        x="3.0"
        y="40.0"
        width="57.0"
        height={hasEnClaro ? 17.5 : 41.0}
        rx="1.2"
        fill={pal.paper}
        stroke={accent}
        strokeWidth="0.48"
      />
      <rect x="4.5" y="38.2" width="22.8" height="3.6" rx="0.7" fill={accent} />
      {renderInlineLineNodes({
        text: '👥 SOCIOS',
        x: 15.9,
        baselineY: 40.8,
        maxWidth: 21.0,
        fontSize: 2.45,
        fontClass: 'font-mono',
        fontWeight: 700,
        fill: badgeTextFill,
        textAnchor: 'middle',
        theme,
      })}
      <CardInlineText
        text={card.partnersEffect}
        x={4.0}
        y={42.4}
        width={55.0}
        height={hasEnClaro ? 14.2 : 37.2}
        maxFontSize={4.2}
        minFontSize={2.65}
        color={pal.textPrimary}
        semanticTones={pal.semanticTones}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={700}
      />

      {hasEnClaro && (
        <EnClaroBox
          text={card.enClaro}
          y={60.2}
          height={21.0}
          accent={accent}
          pal={pal}
          theme={theme}
          maxFontSize={3.15}
        />
      )}

      <CardFooter
        leftText={`${card.emoji} Monumento`}
        rightText={card.id}
        accent={accent}
        mutedColor={pal.textMuted}
        theme={theme}
      />
    </g>
  );
};

const EventoCardFace: React.FC<{
  card: EventoCard;
  pal: CardPalette;
  theme: BoardTheme;
  showEnClaro: boolean;
}> = ({ card, pal, theme, showEnClaro }) => {
  const paletteMode = usePaletteMode();
  const cfg = getEventSeverityColors(card.severity, paletteMode);
  const frameStyle = EVENT_SEVERITY_FRAME_STYLE[card.severity];
  const accent = theme === 'blueprint' ? cfg.accent : cfg.printAccent;
  const shiftStr =
    card.tideShift > 0
      ? `+${card.tideShift}`
      : card.tideShift < 0
        ? `−${Math.abs(card.tideShift)}`
        : '0';
  const hasEnClaro = showEnClaro && card.enClaro.trim().length > 0;

  return (
    <g>
      <rect x="0" y="0" width={POKER_CARD_WIDTH_MM} height={POKER_CARD_HEIGHT_MM} fill={pal.paper} />
      <rect
        x="1.6"
        y="1.6"
        width={POKER_CARD_WIDTH_MM - 3.2}
        height={POKER_CARD_HEIGHT_MM - 3.2}
        rx="2.2"
        fill={pal.surface}
        stroke={accent}
        strokeWidth={frameStyle.strokeWidth}
        strokeDasharray={frameStyle.dashArray}
      />
      {frameStyle.innerRing && (
        <rect
          x="2.3"
          y="2.3"
          width={POKER_CARD_WIDTH_MM - 4.6}
          height={POKER_CARD_HEIGHT_MM - 4.6}
          rx="1.7"
          fill="none"
          stroke={accent}
          strokeWidth="0.32"
        />
      )}

      {/* Title with Header Icon Badge (Art box removed) */}
      <rect x="3.0" y="3.0" width="57.0" height="10.4" rx="1.2" fill={accent} />
      <rect x="4.0" y="3.9" width="8.6" height="8.6" rx="0.9" fill={pal.paper} />
      <WillowmereIconBadge token={card.emoji} cx={8.3} cy={8.2} size={7.4} theme={theme} />
      <CardInlineText
        text={card.cardName}
        x={13.5}
        y={3.4}
        width={45.4}
        height={9.6}
        maxFontSize={3.65}
        minFontSize={2.3}
        color="#FFFFFF"
        theme={theme}
        align="left"
        valign="middle"
        fontWeight={700}
        className="font-display"
        lineHeightFactor={1.22}
      />

      {/* Severity + Timing & Tide Shift Badge (includes redundant non-hue symbol) */}
      <rect
        x="3.0"
        y="14.4"
        width="43.8"
        height="10.2"
        rx="1.0"
        fill={pal.surfaceAlt}
        stroke={accent}
        strokeWidth={frameStyle.strokeWidth * 0.65}
        strokeDasharray={frameStyle.dashArray}
      />
      <CardInlineText
        text={`${frameStyle.marker} ${card.severity.toUpperCase()} · ${card.triggerTiming}`}
        x={4.1}
        y={14.9}
        width={41.6}
        height={9.2}
        maxFontSize={2.7}
        minFontSize={2.25}
        color={pal.textPrimary}
        semanticTones={pal.semanticTones}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={700}
      />

      <circle cx="53.9" cy="19.5" r="5.9" fill={pal.paper} stroke={accent} strokeWidth="0.82" />
      <WillowmereIconBadge token="📈" cx={53.9} cy={16.7} size={4.8} theme={theme} />
      <text x="53.9" y="23.0" textAnchor="middle" fontSize="3.6" fontWeight="700" className="font-mono" fill={accent}>
        {shiftStr}
      </text>

      {/* Expanded Formal Effect Box (Art box removed) */}
      <rect
        x="3.0"
        y="25.8"
        width="57.0"
        height={hasEnClaro ? 28.8 : 55.2}
        rx="1.2"
        fill={pal.paper}
        stroke={accent}
        strokeWidth="0.48"
      />
      <CardInlineText
        text={card.abilityEffect}
        x={4.2}
        y={26.5}
        width={54.6}
        height={hasEnClaro ? 27.4 : 53.8}
        maxFontSize={3.75}
        minFontSize={2.3}
        color={pal.textPrimary}
        semanticTones={pal.semanticTones}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={600}
      />

      {hasEnClaro && (
        <EnClaroBox text={card.enClaro} y={56.8} height={24.2} accent={accent} pal={pal} theme={theme} />
      )}

      <CardFooter
        leftText={`${card.emoji} Evento · ${card.severity}`}
        rightText={card.id}
        accent={accent}
        mutedColor={pal.textMuted}
        theme={theme}
      />
    </g>
  );
};

const PlanoCardFace: React.FC<{
  card: PlanoCard;
  pal: CardPalette;
  theme: BoardTheme;
  showEnClaro: boolean;
}> = ({ card, pal, theme, showEnClaro }) => {
  const accent = theme === 'blueprint' ? '#67C6E3' : '#1D4E78';
  const catAccent = PLANO_CATEGORY_COLORS[card.category] || accent;
  const hasEnClaro = showEnClaro && card.enClaro.trim().length > 0;

  return (
    <g>
      <rect x="0" y="0" width={POKER_CARD_WIDTH_MM} height={POKER_CARD_HEIGHT_MM} fill={pal.paper} />
      <rect
        x="1.6"
        y="1.6"
        width={POKER_CARD_WIDTH_MM - 3.2}
        height={POKER_CARD_HEIGHT_MM - 3.2}
        rx="2.2"
        fill={pal.surface}
        stroke={accent}
        strokeWidth="0.75"
      />

      {/* Subtle blueprint grid */}
      {[10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((gx) => (
        <line key={`pgx-${gx}`} x1={gx} y1="2.5" x2={gx} y2="85.5" stroke={pal.gridLine} strokeWidth="0.18" />
      ))}
      {[15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80].map((gy) => (
        <line key={`pgy-${gy}`} x1="2.5" y1={gy} x2="60.5" y2={gy} stroke={pal.gridLine} strokeWidth="0.18" />
      ))}

      {/* Title with Header Icon Badge (Schematic art box removed) */}
      <rect
        x="3.0"
        y="3.0"
        width="57.0"
        height="10.4"
        rx="1.2"
        fill={theme === 'blueprint' ? '#163D5E' : '#1D4E78'}
        stroke={accent}
        strokeWidth="0.4"
      />
      <rect x="4.0" y="3.9" width="8.6" height="8.6" rx="0.9" fill={pal.paper} />
      <WillowmereIconBadge token={card.emoji} cx={8.3} cy={8.2} size={7.4} theme={theme} />
      <CardInlineText
        text={card.cardName}
        x={13.5}
        y={3.4}
        width={45.4}
        height={9.6}
        maxFontSize={3.6}
        minFontSize={2.3}
        color="#FFFFFF"
        theme={theme}
        align="left"
        valign="middle"
        fontWeight={700}
        className="font-display"
        lineHeightFactor={1.22}
      />

      {/* Category & Timing */}
      <rect x="3.0" y="14.4" width="23.8" height="6.8" rx="0.9" fill={catAccent} />
      <CardInlineText
        text={card.category.toUpperCase()}
        x={3.8}
        y={14.8}
        width={22.2}
        height={6.0}
        maxFontSize={2.6}
        minFontSize={2.2}
        color="#FFFFFF"
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={700}
        className="font-mono"
      />

      <rect
        x="27.8"
        y="14.4"
        width="32.2"
        height="6.8"
        rx="0.9"
        fill={pal.surfaceAlt}
        stroke={accent}
        strokeWidth="0.4"
      />
      <CardInlineText
        text={card.triggerTiming}
        x={28.6}
        y={14.8}
        width={30.6}
        height={6.0}
        maxFontSize={2.65}
        minFontSize={2.25}
        color={pal.textPrimary}
        semanticTones={pal.semanticTones}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={700}
      />

      {/* Expanded Formal Effect Box */}
      <rect
        x="3.0"
        y="22.4"
        width="57.0"
        height={hasEnClaro ? 37.4 : 58.6}
        rx="1.2"
        fill={pal.paper}
        stroke={accent}
        strokeWidth="0.48"
      />
      <CardInlineText
        text={card.abilityEffect}
        x={4.2}
        y={23.1}
        width={54.6}
        height={hasEnClaro ? 36.0 : 57.2}
        maxFontSize={3.75}
        minFontSize={2.3}
        color={pal.textPrimary}
        semanticTones={pal.semanticTones}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={600}
      />

      {hasEnClaro && (
        <EnClaroBox text={card.enClaro} y={62.0} height={19.0} accent={catAccent} pal={pal} theme={theme} />
      )}

      <CardFooter
        leftText={`${card.emoji} Plano`}
        rightText={card.id}
        accent={accent}
        mutedColor={pal.textMuted}
        theme={theme}
      />
    </g>
  );
};

export const CardContent: React.FC<CardSVGProps> = ({
  card,
  theme,
  showEnClaro = true,
}) => {
  const paletteMode = usePaletteMode();
  const basePal = CARD_PALETTES[theme];
  const pal: CardPalette = {
    ...basePal,
    semanticTones: getSemanticTonePalette(theme, paletteMode),
  };
  if (card.deck === 'Distrito') {
    return <DistritoCardFace card={card} pal={pal} theme={theme} showEnClaro={showEnClaro} />;
  }
  if (card.deck === 'Monumento') {
    return <MonumentoCardFace card={card} pal={pal} theme={theme} showEnClaro={showEnClaro} />;
  }
  if (card.deck === 'Evento') {
    return <EventoCardFace card={card} pal={pal} theme={theme} showEnClaro={showEnClaro} />;
  }
  return <PlanoCardFace card={card} pal={pal} theme={theme} showEnClaro={showEnClaro} />;
};

export const CardSVG = forwardRef<SVGSVGElement, CardSVGProps>(
  ({ card, theme, showEnClaro = true }, ref) => (
    <svg
      ref={ref}
      viewBox={`0 0 ${POKER_CARD_WIDTH_MM} ${POKER_CARD_HEIGHT_MM}`}
      className="w-full h-full select-none"
      role="img"
      aria-label={`${card.cardName} (${card.id})`}
    >
      <CardContent card={card} theme={theme} showEnClaro={showEnClaro} />
    </svg>
  )
);

CardSVG.displayName = 'CardSVG';
