import React from 'react';
import { TAROT_CARD_HEIGHT_MM, TAROT_CARD_WIDTH_MM } from '../../data/willowmereBoardData';
import {
  PLAYER_AID_CARDS,
  PLAYER_AID_SIDES,
  PlayerAidBlock,
  PlayerAidSideId,
  PlayerAidSideSpec,
} from '../../data/willowmereRulesData';
import { PaletteMode } from '../../data/accessibilityPalette';
import { usePaletteMode } from '../accessibility/PaletteContext';
import {
  lineContainsVectorIcon,
  getSemanticTonePalette,
  renderInlineLineNodes,
  wrapLines,
} from '../cards/CardInlineText';
import {
  ICON_CATEGORY_META,
  ICON_CATEGORY_ORDER,
  WillowmereIconBadge,
  getIconBadgePalette,
} from '../icons/WillowmereIconBadge';

export const PLAYER_AID_PNG_WIDTH_PX = 827;
export const PLAYER_AID_PNG_HEIGHT_PX = 1417;

const PAPER_BG = '#FFFFFF';
const BORDER_RULE = '#CBD5E1';
const INK_PRIMARY = '#0F172A';
const INK_MUTED = '#334155';
const ACCENT_BLUE = '#1D4E78';
const ACCENT_BLUE_BG = '#EFF6FF';
const ACCENT_BRASS = '#9A5B13';
const ACCENT_BRASS_BG = '#FFFBEB';

const PAD_X = 2.8;
const INNER_W = TAROT_CARD_WIDTH_MM - PAD_X * 2; // 64.4 mm
const BODY_TOP_Y = 13.6;
const BODY_BOTTOM_Y = 113.8;
const AVAILABLE_H = BODY_BOTTOM_Y - BODY_TOP_Y; // 100.2 mm

function renderFittedLine(
  text: string,
  x: number,
  baselineY: number,
  maxWidth: number,
  fontSize: number,
  fontClass: string,
  fontWeight: number,
  fill: string,
  textAnchor: 'start' | 'middle' | 'end' = 'start',
  semanticHighlight = false,
  paletteMode: PaletteMode = 'standard'
) {
  return renderInlineLineNodes({
    text,
    x,
    baselineY,
    maxWidth,
    fontSize,
    fontClass,
    fontWeight,
    fill,
    textAnchor,
    semanticTones: semanticHighlight
      ? getSemanticTonePalette('print', paletteMode)
      : undefined,
    theme: 'print',
    paletteMode,
  });
}

export function layoutAidBlocks(
  blocks: PlayerAidBlock[],
  scale: number,
  includeLegend: boolean,
  paletteMode: PaletteMode = 'standard'
) {
  const nodes: React.ReactNode[] = [];
  let y = BODY_TOP_Y;

  // Target ≥ 2.55 mm (~7.2 pt) readable tabletop body text at scale = 1.0
  const fsHead = 2.95 * scale;
  const fsText = 2.58 * scale;
  const boxPadX = 1.65 * scale;
  const boxPadY = 1.15 * scale;
  const blockGap = 1.55 * scale;
  const lineGap = 0.42 * scale;

  const headerAccent = paletteMode === 'colorblind' ? '#004B87' : ACCENT_BLUE;
  const brassAccent = paletteMode === 'colorblind' ? '#B84A00' : ACCENT_BRASS;

  blocks.forEach((blk, bIdx) => {
    const k = `aid-${bIdx}`;
    const textW = INNER_W - boxPadX * 2;
    const wrappedLines = blk.lines.map((ln) =>
      wrapLines(ln, textW, fsText, 'font-sans', 500, 'normal')
    );
    let linesH = 0;
    wrappedLines.forEach((pLines, pIdx) => {
      pLines.forEach((ln) => {
        linesH += fsText * (lineContainsVectorIcon(ln) ? 1.58 : 1.28);
      });
      if (pIdx > 0) linesH += lineGap;
    });
    const headH = fsHead * 1.24;
    const boxH = boxPadY * 2 + headH + 0.45 * scale + linesH;

    const isAccent = blk.tone === 'accent';
    const fill = isAccent ? (bIdx === 0 ? ACCENT_BLUE_BG : ACCENT_BRASS_BG) : '#F8FAFC';
    const stroke = isAccent ? (bIdx === 0 ? headerAccent : brassAccent) : BORDER_RULE;
    const headColor = isAccent ? stroke : headerAccent;

    let cy = y + boxPadY;
    const innerNodes: React.ReactNode[] = [];
    innerNodes.push(
      <React.Fragment key={`${k}-h`}>
        {renderFittedLine(
          blk.heading,
          PAD_X + boxPadX,
          cy + fsHead * 0.88,
          textW,
          fsHead,
          'font-display',
          700,
          headColor,
          'start',
          false,
          paletteMode
        )}
      </React.Fragment>
    );
    cy += headH + 0.35 * scale;

    wrappedLines.forEach((pLines, pIdx) => {
      pLines.forEach((ln, lIdx) => {
        const lh = fsText * (lineContainsVectorIcon(ln) ? 1.58 : 1.28);
        innerNodes.push(
          <React.Fragment key={`${k}-l-${pIdx}-${lIdx}`}>
            {renderFittedLine(
              ln,
              PAD_X + boxPadX,
              cy + lh / 2 + fsText * 0.34,
              textW,
              fsText,
              'font-sans',
              lIdx === 0 ? 600 : 500,
              INK_PRIMARY,
              'start',
              true,
              paletteMode
            )}
          </React.Fragment>
        );
        cy += lh;
      });
      cy += lineGap;
    });

    nodes.push(
      <g key={k}>
        <rect
          x={PAD_X}
          y={y}
          width={INNER_W}
          height={boxH}
          rx={1.4}
          fill={fill}
          stroke={stroke}
          strokeWidth={0.42}
        />
        {innerNodes}
      </g>
    );

    y += boxH + blockGap;
  });

  if (includeLegend) {
    // Compact 2-column × 3-row visual legend tuned so Aid 2B renders at full 1.0 scale
    const legPadX = 1.4 * scale;
    const legPadY = 0.68 * scale;
    const legHeadH = 2.3 * scale;
    const cols = 2;
    const gapX = 1.1 * scale;
    const gapY = 0.52 * scale;
    const cellW = (INNER_W - legPadX * 2 - gapX * (cols - 1)) / cols;
    const cellH = 6.35 * scale;
    const rows = 3;
    const legH = legPadY * 2 + legHeadH + 0.4 * scale + rows * cellH + gapY * (rows - 1);
    const iconSize = 4.9 * scale;

    const legNodes: React.ReactNode[] = [];
    legNodes.push(
      <React.Fragment key="aid-leg-h">
        {renderFittedLine(
          'Leyenda Visual · 6 Formas y Colores',
          PAD_X + legPadX,
          y + legPadY + 1.9 * scale,
          INNER_W - legPadX * 2,
          2.45 * scale,
          'font-display',
          700,
          headerAccent,
          'start',
          false,
          paletteMode
        )}
      </React.Fragment>
    );

    const gridY = y + legPadY + legHeadH + 0.35 * scale;
    ICON_CATEGORY_ORDER.forEach((cat, idx) => {
      const meta = ICON_CATEGORY_META[cat];
      const pal = getIconBadgePalette('print', cat, paletteMode);
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = PAD_X + legPadX + col * (cellW + gapX);
      const cy = gridY + row * (cellH + gapY);

      legNodes.push(
        <g key={`aid-leg-${cat}`}>
          <rect
            x={cx}
            y={cy}
            width={cellW}
            height={cellH}
            rx={1.0}
            fill={pal.bg}
            stroke={pal.border}
            strokeWidth={0.34}
          />
          <WillowmereIconBadge
            token={meta.sampleTokens[0]}
            x={cx + 0.85 * scale}
            y={cy + (cellH - iconSize) / 2}
            size={iconSize}
            theme="print"
            paletteMode={paletteMode}
          />
          {renderFittedLine(
            meta.shapeLabel,
            cx + 0.85 * scale + iconSize + 0.85 * scale,
            cy + 2.55 * scale,
            cellW - iconSize - 2.2 * scale,
            2.25 * scale,
            'font-mono',
            700,
            pal.border,
            'start',
            false,
            paletteMode
          )}
          {renderFittedLine(
            meta.title.split(' / ')[0],
            cx + 0.85 * scale + iconSize + 0.85 * scale,
            cy + 5.05 * scale,
            cellW - iconSize - 2.2 * scale,
            2.45 * scale,
            'font-display',
            700,
            pal.glyph,
            'start',
            false,
            paletteMode
          )}
        </g>
      );
    });

    nodes.push(
      <g key="aid-legend-box">
        <rect
          x={PAD_X}
          y={y}
          width={INNER_W}
          height={legH}
          rx={1.4}
          fill="#F8FAFC"
          stroke={headerAccent}
          strokeWidth={0.42}
        />
        {legNodes}
      </g>
    );
    y += legH + blockGap;
  }

  return {
    nodes,
    totalHeight: y - BODY_TOP_Y - blockGap,
  };
}

export function resolvePlayerAidSpec(
  side: 'front' | 'back' | PlayerAidSideId
): PlayerAidSideSpec {
  if (side === 'front' || side === 'back') return PLAYER_AID_SIDES[side];
  return PLAYER_AID_CARDS[side];
}

export interface PlayerAidCardSVGProps {
  side: 'front' | 'back' | PlayerAidSideId;
}

export interface PlayerAidCardContentProps {
  side: 'front' | 'back' | PlayerAidSideId;
  clipPrefix?: string;
}

export const PlayerAidCardContent: React.FC<PlayerAidCardContentProps> = ({
  side,
  clipPrefix = 'aid-clip',
}) => {
  const paletteMode = usePaletteMode();
  const spec = resolvePlayerAidSpec(side);
  const includeLegend = Boolean(spec.includeLegend);
  const headerAccent = paletteMode === 'colorblind' ? '#004B87' : ACCENT_BLUE;

  let scale = 1.0;
  let laidOut = layoutAidBlocks(spec.blocks, scale, includeLegend, paletteMode);
  while (laidOut.totalHeight > AVAILABLE_H && scale > 0.72) {
    scale = Number((scale - 0.02).toFixed(2));
    laidOut = layoutAidBlocks(spec.blocks, scale, includeLegend, paletteMode);
  }

  const clipId = `${clipPrefix}-${spec.side}`;

  return (
    <g>
      {/* Clean White Cardstock Base */}
      <rect
        x={0}
        y={0}
        width={TAROT_CARD_WIDTH_MM}
        height={TAROT_CARD_HEIGHT_MM}
        fill={PAPER_BG}
      />

      {/* Double Editorial Border */}
      <rect
        x={1.8}
        y={1.8}
        width={TAROT_CARD_WIDTH_MM - 3.6}
        height={TAROT_CARD_HEIGHT_MM - 3.6}
        rx={2.4}
        fill="none"
        stroke={headerAccent}
        strokeWidth={0.44}
      />
      <rect
        x={2.5}
        y={2.5}
        width={TAROT_CARD_WIDTH_MM - 5.0}
        height={TAROT_CARD_HEIGHT_MM - 5.0}
        rx={1.9}
        fill="none"
        stroke={BORDER_RULE}
        strokeWidth={0.28}
      />

      {/* Card Header Band */}
      <rect
        x={PAD_X}
        y={3.2}
        width={INNER_W}
        height={9.2}
        rx={1.2}
        fill={headerAccent}
      />
      {renderFittedLine(
        spec.title,
        PAD_X + 2.0,
        7.6,
        INNER_W - 4.0,
        3.65,
        'font-display',
        700,
        '#FFFFFF',
        'start',
        false,
        paletteMode
      )}
      {renderFittedLine(
        spec.subtitle,
        PAD_X + 2.0,
        11.1,
        INNER_W - 4.0,
        2.35,
        'font-mono',
        600,
        '#DBEAFE',
        'start',
        false,
        paletteMode
      )}

      {/* Clipped Body Content */}
      <defs>
        <clipPath id={clipId}>
          <rect
            x={PAD_X - 0.3}
            y={BODY_TOP_Y - 0.3}
            width={INNER_W + 0.6}
            height={AVAILABLE_H + 0.6}
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>{laidOut.nodes}</g>

      {/* Footer Band */}
      <line
        x1={PAD_X}
        y1={114.6}
        x2={PAD_X + INNER_W}
        y2={114.6}
        stroke={BORDER_RULE}
        strokeWidth={0.34}
      />
      {renderFittedLine(
        spec.footer,
        TAROT_CARD_WIDTH_MM / 2,
        117.4,
        INNER_W,
        2.35,
        'font-mono',
        600,
        INK_MUTED,
        'middle',
        false,
        paletteMode
      )}
    </g>
  );
};

export const PlayerAidCardSVG: React.FC<PlayerAidCardSVGProps> = ({ side }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox={`0 0 ${TAROT_CARD_WIDTH_MM} ${TAROT_CARD_HEIGHT_MM}`}
    className="w-full h-full select-none"
  >
    <PlayerAidCardContent side={side} />
  </svg>
);
