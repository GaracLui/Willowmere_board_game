import React from 'react';
import { WILLOWMERE_COPYRIGHT_COMPACT_ES } from '../../data/willowmereLegalData';
import { RulebookBlock, RulebookPageSpec } from '../../data/willowmereRulesData';
import { PaletteMode } from '../../data/accessibilityPalette';
import { usePaletteMode } from '../accessibility/PaletteContext';
import {
  PRINT_SEMANTIC_TONES,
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

export const RULEBOOK_PAGE_WIDTH_MM = 210;
export const RULEBOOK_PAGE_HEIGHT_MM = 297;
export const RULEBOOK_PNG_WIDTH_PX = 1400;
export const RULEBOOK_PNG_HEIGHT_PX = 1980;

// Pure white paper + semantic color headings & accents + ultra-crisp dark charcoal body text
const PAPER_BG = '#FFFFFF';
const SURFACE_ALT = '#F8FAFC';
const CALLOUT_BLUE_BG = '#EFF6FF';
const CALLOUT_BRASS_BG = '#FFFBEB';
const CALLOUT_EMERALD_BG = '#ECFDF5';
const CALLOUT_DANGER_BG = '#FEF2F2';
const BORDER_RULE = '#CBD5E1';
const BORDER_STRONG = '#1E293B';

const INK_PRIMARY = '#0F172A';
const INK_SECONDARY = '#1E293B';
const INK_MUTED = '#334155';

const ACCENT_BLUE = '#1D4E78';
const ACCENT_BRASS = '#9A5B13';
const ACCENT_EMERALD = '#0F6B4E';
const ACCENT_DANGER = '#9E2A2B';

const CONTENT_X = 13;
const CONTENT_W = 184; // 13 .. 197
const HEADER_BOTTOM_Y = 34.5;
const FOOTER_TOP_Y = 281.5;
export const RULEBOOK_AVAILABLE_H = FOOTER_TOP_Y - HEADER_BOTTOM_Y; // 247 mm

interface LayoutResult {
  elements: React.ReactNode[];
  totalHeight: number;
}

function renderFittedSingleLine(
  text: string,
  x: number,
  baselineY: number,
  maxWidth: number,
  fontSize: number,
  fontClass: string,
  fontWeight: number,
  fill: string,
  textAnchor: 'start' | 'middle' | 'end' = 'start',
  fontStyle: 'normal' | 'italic' = 'normal',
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
    fontStyle,
    fill,
    textAnchor,
    semanticTones: semanticHighlight
      ? getSemanticTonePalette('print', paletteMode)
      : undefined,
    theme: 'print',
    paletteMode,
  });
}

function renderBulletLineWithLead(
  ln: string,
  leadLen: number,
  isFirstLine: boolean,
  x: number,
  baselineY: number,
  maxWidth: number,
  fontSize: number,
  leadColor: string,
  paletteMode: PaletteMode = 'standard'
) {
  return renderInlineLineNodes({
    text: ln,
    x,
    baselineY,
    maxWidth,
    fontSize,
    fontClass: 'font-sans',
    fontWeight: 500,
    fill: INK_PRIMARY,
    textAnchor: 'start',
    semanticTones: getSemanticTonePalette('print', paletteMode),
    ...(isFirstLine && leadLen > 0
      ? { leadLength: leadLen, leadFill: leadColor, leadWeight: 700 }
      : {}),
    theme: 'print',
    paletteMode,
  });
}

function renderSemanticDiagram(
  variant: 'setup' | 'card-anatomy' | 'flood-resolution',
  title: string,
  y: number,
  boxH: number,
  scale: number,
  keyPrefix: string
): React.ReactNode {
  const headH = 6.2 * scale;
  const innerX = CONTENT_X + 2.8 * scale;
  const innerY = y + headH + 1.8 * scale;
  const innerW = CONTENT_W - 5.6 * scale;
  const innerH = Math.max(14, boxH - headH - 3.6 * scale);

  return (
    <g key={keyPrefix}>
      <rect
        x={CONTENT_X}
        y={y}
        width={CONTENT_W}
        height={boxH}
        rx={1.5}
        fill={PAPER_BG}
        stroke={ACCENT_BLUE}
        strokeWidth={0.48}
      />
      <rect
        x={CONTENT_X}
        y={y}
        width={CONTENT_W}
        height={headH}
        rx={1.2}
        fill={ACCENT_BLUE}
      />
      {renderFittedSingleLine(
        title.toUpperCase(),
        CONTENT_X + 3.2 * scale,
        y + headH * 0.72,
        CONTENT_W - 6.4 * scale,
        2.95 * scale,
        'font-mono',
        700,
        '#FFFFFF',
        'start'
      )}

      {variant === 'card-anatomy' && (() => {
        const gap = 4.2 * scale;
        const cardW = (innerW - gap) / 2;
        const leftX = innerX;
        const rightX = innerX + cardW + gap;
        return (
          <g>
            {/* Left schematic: Carta de Distrito */}
            <rect
              x={leftX}
              y={innerY}
              width={cardW}
              height={innerH}
              rx={1.2}
              fill={CALLOUT_BLUE_BG}
              stroke={ACCENT_BLUE}
              strokeWidth={0.42}
            />
            <rect
              x={leftX + 1.8}
              y={innerY + 1.6}
              width={cardW - 3.6}
              height={5.0 * scale}
              rx={0.7}
              fill={ACCENT_BLUE}
            />
            {renderFittedSingleLine(
              '🧩 CARTA DE DISTRITO — Ej: El Muelle Largo',
              leftX + 3.2,
              innerY + 1.6 + 3.45 * scale,
              cardW - 6.4,
              2.75 * scale,
              'font-display',
              700,
              '#FFFFFF',
              'start'
            )}

            <rect
              x={leftX + 1.8}
              y={innerY + 7.6 * scale}
              width={(cardW - 5.2) * 0.56}
              height={5.8 * scale}
              rx={0.7}
              fill={PAPER_BG}
              stroke={BORDER_RULE}
              strokeWidth={0.32}
            />
            {renderFittedSingleLine(
              'Coste: 🪵 🪸 ⚙️',
              leftX + 3.2,
              innerY + 11.4 * scale,
              (cardW - 6.4) * 0.54,
              2.75 * scale,
              'font-mono',
              700,
              ACCENT_BRASS,
              'start'
            )}

            <rect
              x={leftX + 2.8 + (cardW - 5.2) * 0.56}
              y={innerY + 7.6 * scale}
              width={(cardW - 5.2) * 0.44}
              height={5.8 * scale}
              rx={0.7}
              fill={CALLOUT_EMERALD_BG}
              stroke={ACCENT_EMERALD}
              strokeWidth={0.35}
            />
            {renderFittedSingleLine(
              '+1 Def. · 🏆',
              leftX + 4.0 + (cardW - 5.2) * 0.56,
              innerY + 11.4 * scale,
              (cardW - 6.8) * 0.4,
              2.55 * scale,
              'font-mono',
              700,
              ACCENT_EMERALD,
              'start'
            )}

            {renderFittedSingleLine(
              '• Efecto (💥 / 🔄 / ♾️) + recuadro EN CLARO',
              leftX + 2.6,
              innerY + 17.2 * scale,
              cardW - 5.2,
              2.55 * scale,
              'font-sans',
              600,
              INK_PRIMARY,
              'start',
              'normal',
              true
            )}
            {renderFittedSingleLine(
              '➔ Frente a ti; su +1 y bono van al distrito de origen.',
              leftX + 2.6,
              innerY + 21.8 * scale,
              cardW - 5.2,
              2.45 * scale,
              'font-sans',
              700,
              ACCENT_BLUE,
              'start'
            )}

            {/* Right schematic: Carta de Monumento */}
            <rect
              x={rightX}
              y={innerY}
              width={cardW}
              height={innerH}
              rx={1.2}
              fill={CALLOUT_BRASS_BG}
              stroke={ACCENT_BRASS}
              strokeWidth={0.42}
            />
            <rect
              x={rightX + 1.8}
              y={innerY + 1.6}
              width={cardW - 3.6}
              height={5.0 * scale}
              rx={0.7}
              fill={ACCENT_BRASS}
            />
            {renderFittedSingleLine(
              '🏛️ MONUMENTO COMUNITARIO (Co-financiación)',
              rightX + 3.2,
              innerY + 1.6 + 3.45 * scale,
              cardW - 6.4,
              2.75 * scale,
              'font-display',
              700,
              '#FFFFFF',
              'start'
            )}

            <rect
              x={rightX + 1.8}
              y={innerY + 7.6 * scale}
              width={(cardW - 5.2) / 2}
              height={5.8 * scale}
              rx={0.7}
              fill={PAPER_BG}
              stroke={ACCENT_BRASS}
              strokeWidth={0.35}
              strokeDasharray="1.5 0.8"
            />
            {renderFittedSingleLine(
              'COSTE A (Socio 1)',
              rightX + 1.8 + (cardW - 5.2) / 4,
              innerY + 11.4 * scale,
              (cardW - 7.4) / 2,
              2.45 * scale,
              'font-mono',
              700,
              ACCENT_BRASS,
              'middle'
            )}

            <rect
              x={rightX + 2.8 + (cardW - 5.2) / 2}
              y={innerY + 7.6 * scale}
              width={(cardW - 5.2) / 2}
              height={5.8 * scale}
              rx={0.7}
              fill={PAPER_BG}
              stroke={ACCENT_BRASS}
              strokeWidth={0.35}
              strokeDasharray="1.5 0.8"
            />
            {renderFittedSingleLine(
              'COSTE B (Socio 2)',
              rightX + 2.8 + (cardW - 5.2) * 0.75,
              innerY + 11.4 * scale,
              (cardW - 7.4) / 2,
              2.45 * scale,
              'font-mono',
              700,
              ACCENT_BRASS,
              'middle'
            )}

            {renderFittedSingleLine(
              '• Al completar A y B: va junto a 1 distrito (da Def. y 🏆).',
              rightX + 2.6,
              innerY + 17.2 * scale,
              cardW - 5.2,
              2.48 * scale,
              'font-sans',
              600,
              INK_PRIMARY,
              'start',
              'normal',
              true
            )}
            {renderFittedSingleLine(
              '• Ambos socios comparten habilidad (1/r) y nunca se inunda.',
              rightX + 2.6,
              innerY + 21.8 * scale,
              cardW - 5.2,
              2.45 * scale,
              'font-sans',
              700,
              ACCENT_EMERALD,
              'start'
            )}
          </g>
        );
      })()}

      {variant === 'setup' && (() => {
        const gap = 3.4 * scale;
        const bW = (innerW - gap * 2) / 3;
        const x1 = innerX;
        const x2 = innerX + bW + gap;
        const x3 = innerX + (bW + gap) * 2;
        return (
          <g>
            {/* Board 1 mini */}
            <rect
              x={x1}
              y={innerY}
              width={bW}
              height={innerH}
              rx={1.1}
              fill={CALLOUT_BLUE_BG}
              stroke={ACCENT_BLUE}
              strokeWidth={0.42}
            />
            <rect x={x1} y={innerY} width={bW} height={4.6 * scale} rx={0.9} fill={ACCENT_BLUE} />
            {renderFittedSingleLine(
              'TABLERO 1/2 · DISTRITOS Y MAREA',
              x1 + bW / 2,
              innerY + 3.2 * scale,
              bW - 3,
              2.4 * scale,
              'font-mono',
              700,
              '#FFFFFF',
              'middle'
            )}
            {renderFittedSingleLine(
              '• 5 Distritos Comunales (Def. inicial 3)',
              x1 + 2.4,
              innerY + 9.0 * scale,
              bW - 4.8,
              2.35 * scale,
              'font-sans',
              600,
              INK_PRIMARY,
              'start'
            )}
            <rect
              x={x1 + 2.2}
              y={innerY + 11.2 * scale}
              width={bW - 4.4}
              height={5.0 * scale}
              rx={0.7}
              fill={PAPER_BG}
              stroke={ACCENT_BLUE}
              strokeWidth={0.3}
            />
            {renderFittedSingleLine(
              'Pista Marea 0–20 → Inicio: 2 (1–2J: 1)',
              x1 + bW / 2,
              innerY + 14.5 * scale,
              bW - 6.4,
              2.3 * scale,
              'font-mono',
              700,
              ACCENT_BLUE,
              'middle'
            )}
            {renderFittedSingleLine(
              '• Reserva Comunal: 7 🌊 y 15 fichas +2 🛡️',
              x1 + 2.4,
              innerY + 20.0 * scale,
              bW - 4.8,
              2.3 * scale,
              'font-sans',
              500,
              INK_SECONDARY,
              'start'
            )}
            {renderFittedSingleLine(
              'Impresión: 2× A4 Vert. (373 × 280 mm)',
              x1 + 2.4,
              innerY + 24.4 * scale,
              bW - 4.8,
              2.28 * scale,
              'font-mono',
              600,
              INK_MUTED,
              'start'
            )}

            {/* Board 2 mini */}
            <rect
              x={x2}
              y={innerY}
              width={bW}
              height={innerH}
              rx={1.1}
              fill={CALLOUT_EMERALD_BG}
              stroke={ACCENT_EMERALD}
              strokeWidth={0.42}
            />
            <rect x={x2} y={innerY} width={bW} height={4.6 * scale} rx={0.9} fill={ACCENT_EMERALD} />
            {renderFittedSingleLine(
              'TABLERO 2/2 · ACCIONES Y RONDAS',
              x2 + bW / 2,
              innerY + 3.2 * scale,
              bW - 3,
              2.4 * scale,
              'font-mono',
              700,
              '#FFFFFF',
              'middle'
            )}
            {renderFittedSingleLine(
              '• Marcador en Ronda 1 + Dado D8',
              x2 + 2.4,
              innerY + 9.0 * scale,
              bW - 4.8,
              2.35 * scale,
              'font-sans',
              600,
              INK_PRIMARY,
              'start'
            )}
            <rect
              x={x2 + 2.2}
              y={innerY + 11.2 * scale}
              width={bW - 4.4}
              height={5.0 * scale}
              rx={0.7}
              fill={PAPER_BG}
              stroke={ACCENT_EMERALD}
              strokeWidth={0.3}
            />
            {renderFittedSingleLine(
              '8 Acciones Municipales (30 casillas)',
              x2 + bW / 2,
              innerY + 14.5 * scale,
              bW - 6.4,
              2.3 * scale,
              'font-mono',
              700,
              ACCENT_EMERALD,
              'middle'
            )}
            {renderFittedSingleLine(
              '• Acción Gratuita F2: 2 ⭐ ➔ 1 recurso',
              x2 + 2.4,
              innerY + 20.0 * scale,
              bW - 4.8,
              2.3 * scale,
              'font-sans',
              500,
              INK_SECONDARY,
              'start'
            )}
            {renderFittedSingleLine(
              'Impresión: 2× A4 Vert. (373 × 280 mm)',
              x2 + 2.4,
              innerY + 24.4 * scale,
              bW - 4.8,
              2.28 * scale,
              'font-mono',
              600,
              INK_MUTED,
              'start'
            )}

            {/* Decks & Guild Boards */}
            <rect
              x={x3}
              y={innerY}
              width={bW}
              height={innerH}
              rx={1.1}
              fill={CALLOUT_BRASS_BG}
              stroke={ACCENT_BRASS}
              strokeWidth={0.42}
            />
            <rect x={x3} y={innerY} width={bW} height={4.6 * scale} rx={0.9} fill={ACCENT_BRASS} />
            {renderFittedSingleLine(
              'ZONAS DE MAZOS Y GREMIOS',
              x3 + bW / 2,
              innerY + 3.2 * scale,
              bW - 3,
              2.4 * scale,
              'font-mono',
              700,
              '#FFFFFF',
              'middle'
            )}
            {renderFittedSingleLine(
              '• 5 Mazos Distrito (2 visibles c/u)',
              x3 + 2.4,
              innerY + 8.8 * scale,
              bW - 4.8,
              2.3 * scale,
              'font-sans',
              600,
              INK_PRIMARY,
              'start'
            )}
            {renderFittedSingleLine(
              '• Eventos (26) · Planos (3 vis.) · Monum. (5)',
              x3 + 2.4,
              innerY + 12.8 * scale,
              bW - 4.8,
              2.25 * scale,
              'font-sans',
              500,
              INK_PRIMARY,
              'start'
            )}
            {renderFittedSingleLine(
              '• Gremio: rec. iniciales propios + 4 peones',
              x3 + 2.4,
              innerY + 16.8 * scale,
              bW - 4.8,
              2.3 * scale,
              'font-sans',
              700,
              ACCENT_BRASS,
              'start'
            )}
            {renderFittedSingleLine(
              '• Mano inicial: roba 2 Planos, conserva 1',
              x3 + 2.4,
              innerY + 20.8 * scale,
              bW - 4.8,
              2.25 * scale,
              'font-sans',
              500,
              INK_SECONDARY,
              'start'
            )}
            {renderFittedSingleLine(
              '(4.º peón inicia "En Reposo")',
              x3 + 2.4,
              innerY + 24.6 * scale,
              bW - 4.8,
              2.1 * scale,
              'font-mono',
              600,
              INK_MUTED,
              'start'
            )}
          </g>
        );
      })()}

      {variant === 'flood-resolution' && (() => {
        const arrowW = 4.6 * scale;
        const colW = (innerW - arrowW * 2) / 3;
        const c1 = innerX;
        const c2 = innerX + colW + arrowW;
        const c3 = innerX + (colW + arrowW) * 2;
        return (
          <g>
            <rect
              x={c1}
              y={innerY}
              width={colW}
              height={innerH}
              rx={1.1}
              fill={CALLOUT_BLUE_BG}
              stroke={ACCENT_BLUE}
              strokeWidth={0.42}
            />
            {renderFittedSingleLine(
              '1. CALCULAR DEFENSA TOTAL',
              c1 + colW / 2,
              innerY + 4.4 * scale,
              colW - 4,
              2.55 * scale,
              'font-mono',
              700,
              ACCENT_BLUE,
              'middle'
            )}
            {renderFittedSingleLine(
              '3 Base + 🧩 sanas + bonos 🧩',
              c1 + colW / 2,
              innerY + 9.4 * scale,
              colW - 4,
              2.45 * scale,
              'font-sans',
              600,
              INK_PRIMARY,
              'middle'
            )}
            {renderFittedSingleLine(
              '+ Monumentos 🏛️ + 🛡️ (+2 c/u)',
              c1 + colW / 2,
              innerY + 13.8 * scale,
              colW - 4,
              2.45 * scale,
              'font-sans',
              600,
              INK_PRIMARY,
              'middle'
            )}
            {renderFittedSingleLine(
              'Comparar vs. 📈 Marea Actual',
              c1 + colW / 2,
              innerY + 19.0 * scale,
              colW - 4,
              2.5 * scale,
              'font-mono',
              700,
              ACCENT_BLUE,
              'middle'
            )}

            <text
              x={c1 + colW + arrowW / 2}
              y={innerY + innerH / 2 + 1.4}
              textAnchor="middle"
              fontSize={4.2 * scale}
              fontWeight={700}
              className="font-sans"
              fill={ACCENT_BLUE}
            >
              ➔
            </text>

            <rect
              x={c2}
              y={innerY}
              width={colW}
              height={innerH}
              rx={1.1}
              fill={CALLOUT_EMERALD_BG}
              stroke={ACCENT_EMERALD}
              strokeWidth={0.42}
            />
            {renderFittedSingleLine(
              '2A. SI DEFENSA ≥ MAREA',
              c2 + colW / 2,
              innerY + 4.4 * scale,
              colW - 4,
              2.55 * scale,
              'font-mono',
              700,
              ACCENT_EMERALD,
              'middle'
            )}
            {renderFittedSingleLine(
              'El distrito resiste intacto.',
              c2 + colW / 2,
              innerY + 9.6 * scale,
              colW - 4,
              2.5 * scale,
              'font-sans',
              700,
              INK_PRIMARY,
              'middle'
            )}
            {renderFittedSingleLine(
              'No recibe ninguna ficha 🌊.',
              c2 + colW / 2,
              innerY + 13.8 * scale,
              colW - 4,
              2.4 * scale,
              'font-sans',
              500,
              INK_SECONDARY,
              'middle'
            )}
            {renderFittedSingleLine(
              'Descarta las fichas +2 🛡️ usadas.',
              c2 + colW / 2,
              innerY + 19.0 * scale,
              colW - 4,
              2.35 * scale,
              'font-mono',
              700,
              ACCENT_EMERALD,
              'middle'
            )}

            <text
              x={c2 + colW + arrowW / 2}
              y={innerY + innerH / 2 + 1.4}
              textAnchor="middle"
              fontSize={4.2 * scale}
              fontWeight={700}
              className="font-sans"
              fill={ACCENT_DANGER}
            >
              ➔
            </text>

            <rect
              x={c3}
              y={innerY}
              width={colW}
              height={innerH}
              rx={1.1}
              fill={CALLOUT_DANGER_BG}
              stroke={ACCENT_DANGER}
              strokeWidth={0.5}
            />
            {renderFittedSingleLine(
              '2B. SI DEFENSA < MAREA',
              c3 + colW / 2,
              innerY + 4.4 * scale,
              colW - 4,
              2.55 * scale,
              'font-mono',
              700,
              ACCENT_DANGER,
              'middle'
            )}
            {renderFittedSingleLine(
              '+1 🌊 perm. sobre 1 🧩 (gírala)',
              c3 + colW / 2,
              innerY + 9.4 * scale,
              colW - 4,
              2.45 * scale,
              'font-sans',
              700,
              INK_PRIMARY,
              'middle'
            )}
            {renderFittedSingleLine(
              'Pierde +1/hab., conserva 🏆',
              c3 + colW / 2,
              innerY + 13.8 * scale,
              colW - 4,
              2.4 * scale,
              'font-sans',
              500,
              INK_SECONDARY,
              'middle'
            )}
            {renderFittedSingleLine(
              '3 🌊 = Colapso (−5 🏆) · 4/dist = Fin',
              c3 + colW / 2,
              innerY + 19.0 * scale,
              colW - 4,
              2.3 * scale,
              'font-mono',
              700,
              ACCENT_DANGER,
              'middle'
            )}
          </g>
        );
      })()}
    </g>
  );
}

export function layoutRulebookBlocks(
  blocks: RulebookBlock[],
  scale: number,
  paletteMode: PaletteMode = 'standard'
): LayoutResult {
  const elements: React.ReactNode[] = [];
  let y = HEADER_BOTTOM_Y;

  // Larger readable ~11 pt body text at scale = 1.0 (3.85 mm ≈ 10.9 pt body, 3.45 mm ≈ 9.8 pt tables)
  const fsSection = 5.6 * scale;
  const fsSub = 4.5 * scale;
  const fsBody = 3.85 * scale;
  const lhBody = fsBody * 1.58;
  const fsTable = 3.45 * scale;
  const lhTable = fsTable * 1.54;
  const blockGap = 3.1 * scale;

  blocks.forEach((block, bIdx) => {
    const k = `blk-${bIdx}`;

    if (block.kind === 'section') {
      if (bIdx > 0) y += 1.8 * scale;
      const barH = 7.6 * scale;
      const badgeW = block.number ? 11.2 * scale : 0;
      const isDangerSection = /Embate|Inundaci|Derrota/i.test(block.title);
      const secColor = isDangerSection ? ACCENT_DANGER : ACCENT_BLUE;

      elements.push(
        <g key={k}>
          {block.number && (
            <>
              <rect
                x={CONTENT_X}
                y={y}
                width={badgeW}
                height={barH}
                rx={1.2}
                fill={secColor}
              />
              {renderFittedSingleLine(
                block.number,
                CONTENT_X + badgeW / 2,
                y + barH * 0.72,
                badgeW - 1.6,
                fsSection * 0.88,
                'font-display',
                700,
                '#FFFFFF',
                'middle'
              )}
            </>
          )}
          {renderFittedSingleLine(
            block.title,
            CONTENT_X + (block.number ? badgeW + 3.0 * scale : 0),
            y + barH * 0.74,
            CONTENT_W - (block.number ? badgeW + 3.4 * scale : 0),
            fsSection,
            'font-display',
            700,
            secColor,
            'start'
          )}
          <line
            x1={CONTENT_X}
            y1={y + barH + 1.1 * scale}
            x2={CONTENT_X + CONTENT_W}
            y2={y + barH + 1.1 * scale}
            stroke={secColor}
            strokeWidth={0.55}
          />
        </g>
      );
      y += barH + 3.2 * scale;
      return;
    }

    if (block.kind === 'subsection') {
      y += 0.8 * scale;
      const isDangerSub = /Inundaci|Colapso|Derrota|Tormenta|Penalizaci/i.test(block.title);
      const subColor = isDangerSub ? ACCENT_DANGER : ACCENT_BLUE;
      const lines = wrapLines(block.title, CONTENT_W, fsSub, 'font-display', 700, 'normal');
      const lh = fsSub * 1.28;
      elements.push(
        <g key={k}>
          {lines.map((ln, li) => (
            <React.Fragment key={`${k}-${li}`}>
              {renderFittedSingleLine(
                ln,
                CONTENT_X,
                y + li * lh + fsSub * 0.88,
                CONTENT_W,
                fsSub,
                'font-display',
                700,
                subColor,
                'start'
              )}
            </React.Fragment>
          ))}
        </g>
      );
      y += lines.length * lh + 1.6 * scale;
      return;
    }

    if (block.kind === 'paragraph') {
      const fStyle = block.italic ? 'italic' : 'normal';
      const lines = wrapLines(block.text, CONTENT_W, fsBody, 'font-sans', 500, fStyle);
      elements.push(
        <g key={k}>
          {lines.map((ln, li) => (
            <React.Fragment key={`${k}-${li}`}>
              {renderFittedSingleLine(
                ln,
                CONTENT_X,
                y + li * lhBody + fsBody * 0.88,
                CONTENT_W,
                fsBody,
                'font-sans',
                500,
                block.italic ? INK_MUTED : INK_PRIMARY,
                'start',
                fStyle,
                !block.italic,
                paletteMode
              )}
            </React.Fragment>
          ))}
        </g>
      );
      y += lines.length * lhBody + blockGap;
      return;
    }

    if (block.kind === 'bullets') {
      const bulletIndent = 4.8 * scale;
      const textW = CONTENT_W - bulletIndent;
      const bulletNodes: React.ReactNode[] = [];

      block.items.forEach((item, iIdx) => {
        const fullText = item.lead
          ? item.text
            ? `${item.lead} ${item.text}`
            : item.lead
          : item.text;
        const lines = wrapLines(fullText, textW, fsBody, 'font-sans', 600, 'normal');
        const dotY = y + fsBody * 0.54;
        const isDangerLead = item.lead ? /Colapso|Derrota|Permanencia|Penalizaci/i.test(item.lead) : false;
        const leadColor = isDangerLead ? ACCENT_DANGER : ACCENT_BLUE;
        const leadLen = item.lead ? item.lead.length : 0;

        bulletNodes.push(
          <g key={`${k}-it-${iIdx}`}>
            <circle cx={CONTENT_X + 1.6 * scale} cy={dotY} r={0.85 * scale} fill={leadColor} />
            {lines.map((ln, li) => (
              <React.Fragment key={`${k}-it-${iIdx}-${li}`}>
                {renderBulletLineWithLead(
                  ln,
                  leadLen,
                  li === 0,
                  CONTENT_X + bulletIndent,
                  y + li * lhBody + fsBody * 0.88,
                  textW,
                  fsBody,
                  leadColor,
                  paletteMode
                )}
              </React.Fragment>
            ))}
          </g>
        );
        y += lines.length * lhBody + 1.5 * scale;
      });

      elements.push(<g key={k}>{bulletNodes}</g>);
      y += blockGap * 0.6;
      return;
    }

    if (block.kind === 'callout') {
      const padX = 4.2 * scale;
      const padY = 3.0 * scale;
      const innerW = CONTENT_W - padX * 2;
      const titleFs = 4.0 * scale;
      const titleLh = titleFs * 1.28;
      const wrappedParagraphs = block.lines.map((p) =>
        wrapLines(p, innerW, fsBody, 'font-sans', 500, 'normal')
      );
      const bodyLinesCount = wrappedParagraphs.reduce((acc, arr) => acc + arr.length, 0);
      const paraGaps = Math.max(0, wrappedParagraphs.length - 1) * (1.5 * scale);
      const boxH = padY * 2 + titleLh + 1.3 * scale + bodyLinesCount * lhBody + paraGaps;

      const isDanger = /Pérdida|Derrota|Colapso/i.test(block.title);
      const isBrass = !isDanger && block.tone === 'brass';
      const fill = isDanger
        ? CALLOUT_DANGER_BG
        : isBrass
          ? CALLOUT_BRASS_BG
          : CALLOUT_BLUE_BG;
      const accent = isDanger
        ? ACCENT_DANGER
        : isBrass
          ? ACCENT_BRASS
          : ACCENT_BLUE;

      let cy = y + padY;
      const innerNodes: React.ReactNode[] = [];
      innerNodes.push(
        <React.Fragment key={`${k}-t`}>
          {renderFittedSingleLine(
            block.title,
            CONTENT_X + padX,
            cy + titleFs * 0.88,
            innerW,
            titleFs,
            'font-display',
            700,
            accent,
            'start'
          )}
        </React.Fragment>
      );
      cy += titleLh + 1.1 * scale;

      wrappedParagraphs.forEach((pLines, pIdx) => {
        pLines.forEach((ln, li) => {
          innerNodes.push(
            <React.Fragment key={`${k}-p-${pIdx}-${li}`}>
              {renderFittedSingleLine(
                ln,
                CONTENT_X + padX,
                cy + fsBody * 0.88,
                innerW,
                fsBody,
                'font-sans',
                500,
                INK_PRIMARY,
                'start',
                'normal',
                true,
                paletteMode
              )}
            </React.Fragment>
          );
          cy += lhBody;
        });
        cy += 1.5 * scale;
      });

      elements.push(
        <g key={k}>
          <rect
            x={CONTENT_X}
            y={y}
            width={CONTENT_W}
            height={boxH}
            rx={1.8}
            fill={fill}
            stroke={accent}
            strokeWidth={0.5}
          />
          {innerNodes}
        </g>
      );
      y += boxH + blockGap;
      return;
    }

    if (block.kind === 'diagram') {
      const boxH = block.heightMm * scale;
      elements.push(
        renderSemanticDiagram(block.variant, block.title, y, boxH, scale, k)
      );
      y += boxH + blockGap;
      return;
    }

    if (block.kind === 'flow') {
      const count = block.steps.length;
      const gap = 4.6 * scale;
      const stepW = (CONTENT_W - gap * (count - 1)) / count;
      const stepH = 14.2 * scale;
      const stepColors = [ACCENT_BLUE, ACCENT_EMERALD, ACCENT_DANGER, ACCENT_BRASS];
      const stepBgs = [CALLOUT_BLUE_BG, CALLOUT_EMERALD_BG, CALLOUT_DANGER_BG, CALLOUT_BRASS_BG];

      elements.push(
        <g key={k}>
          {block.steps.map((st, sIdx) => {
            const sx = CONTENT_X + sIdx * (stepW + gap);
            const stColor = stepColors[sIdx % stepColors.length];
            const stBg = stepBgs[sIdx % stepBgs.length];
            return (
              <g key={`${k}-s-${sIdx}`}>
                <rect
                  x={sx}
                  y={y}
                  width={stepW}
                  height={stepH}
                  rx={1.5}
                  fill={stBg}
                  stroke={stColor}
                  strokeWidth={0.5}
                />
                {renderFittedSingleLine(
                  st.badge,
                  sx + stepW / 2,
                  y + 5.2 * scale,
                  stepW - 3,
                  3.1 * scale,
                  'font-mono',
                  700,
                  stColor,
                  'middle'
                )}
                {renderFittedSingleLine(
                  st.label,
                  sx + stepW / 2,
                  y + 10.8 * scale,
                  stepW - 3,
                  3.55 * scale,
                  'font-display',
                  700,
                  INK_PRIMARY,
                  'middle'
                )}
                {sIdx < count - 1 && (
                  <text
                    x={sx + stepW + gap / 2}
                    y={y + stepH * 0.62}
                    textAnchor="middle"
                    fontSize={4.2 * scale}
                    fontWeight={700}
                    className="font-sans"
                    fill={ACCENT_BLUE}
                  >
                    ➔
                  </text>
                )}
              </g>
            );
          })}
        </g>
      );
      y += stepH + blockGap;
      return;
    }

    if (block.kind === 'table') {
      const tableNodes: React.ReactNode[] = [];
      if (block.caption) {
        tableNodes.push(
          <React.Fragment key={`${k}-cap`}>
            {renderFittedSingleLine(
              block.caption,
              CONTENT_X,
              y + fsSub * 0.88,
              CONTENT_W,
              fsSub,
              'font-display',
              700,
              ACCENT_BLUE,
              'start'
            )}
          </React.Fragment>
        );
        y += fsSub * 1.28 + 1.1 * scale;
      }

      const cellPadX = 2.2 * scale;
      const cellPadY = 1.75 * scale;
      // Scale colWidths proportionally to CONTENT_W if source colWidths sum to 186
      const rawSum = block.colWidths.reduce((a, b) => a + b, 0);
      const widths = block.colWidths.map((w) => (w / rawSum) * CONTENT_W);
      const colXs: number[] = [];
      let cx = CONTENT_X;
      for (const w of widths) {
        colXs.push(cx);
        cx += w;
      }

      const headerH = fsTable * 1.48 + cellPadY * 2;
      tableNodes.push(
        <g key={`${k}-hdr`}>
          <rect
            x={CONTENT_X}
            y={y}
            width={CONTENT_W}
            height={headerH}
            fill={ACCENT_BLUE}
          />
          {block.headers.map((h, hIdx) => {
            const align = block.aligns?.[hIdx] || 'left';
            const colW = widths[hIdx];
            const tx = align === 'center' ? colXs[hIdx] + colW / 2 : colXs[hIdx] + cellPadX;
            return (
              <React.Fragment key={`${k}-h-${hIdx}`}>
                {renderFittedSingleLine(
                  h,
                  tx,
                  y + cellPadY + fsTable * 0.92,
                  colW - cellPadX * 2,
                  fsTable,
                  'font-display',
                  700,
                  '#FFFFFF',
                  align === 'center' ? 'middle' : 'start'
                )}
              </React.Fragment>
            );
          })}
        </g>
      );
      const tableTopY = y;
      y += headerH;

      block.rows.forEach((row, rIdx) => {
        const isLastHighlight = Boolean(block.highlightLastRow && rIdx === block.rows.length - 1);
        const wrappedCells = row.map((cell, cIdx) => {
          const colW = widths[cIdx] - cellPadX * 2;
          return wrapLines(cell, Math.max(8, colW), fsTable, 'font-sans', cIdx === 0 ? 700 : 500, 'normal');
        });
        const maxLines = Math.max(1, ...wrappedCells.map((arr) => arr.length));
        const rowH = maxLines * lhTable + cellPadY * 2;
        const rowBg = isLastHighlight
          ? CALLOUT_BRASS_BG
          : rIdx % 2 === 0
            ? PAPER_BG
            : SURFACE_ALT;

        tableNodes.push(
          <g key={`${k}-r-${rIdx}`}>
            <rect
              x={CONTENT_X}
              y={y}
              width={CONTENT_W}
              height={rowH}
              fill={rowBg}
              stroke={BORDER_RULE}
              strokeWidth={0.28}
            />
            {wrappedCells.map((cLines, cIdx) => {
              const align = block.aligns?.[cIdx] || 'left';
              const colW = widths[cIdx];
              const tx = align === 'center' ? colXs[cIdx] + colW / 2 : colXs[cIdx] + cellPadX;
              const cellFill = isLastHighlight
                ? ACCENT_BRASS
                : cIdx === 0
                  ? ACCENT_BLUE
                  : INK_PRIMARY;
              return cLines.map((ln, li) => (
                <React.Fragment key={`${k}-r-${rIdx}-c-${cIdx}-l-${li}`}>
                  {renderFittedSingleLine(
                    ln,
                    tx,
                    y + cellPadY + li * lhTable + fsTable * 0.88,
                    colW - cellPadX * 2,
                    fsTable,
                    'font-sans',
                    cIdx === 0 || isLastHighlight ? 700 : 500,
                    cellFill,
                    align === 'center' ? 'middle' : 'start',
                    'normal',
                    cIdx > 0 && !isLastHighlight,
                    paletteMode
                  )}
                </React.Fragment>
              ));
            })}
          </g>
        );
        y += rowH;
      });

      const tableH = y - tableTopY;
      tableNodes.push(
        <rect
          key={`${k}-frame`}
          x={CONTENT_X}
          y={tableTopY}
          width={CONTENT_W}
          height={tableH}
          fill="none"
          stroke={ACCENT_BLUE}
          strokeWidth={0.45}
        />
      );
      for (let c = 1; c < colXs.length; c += 1) {
        tableNodes.push(
          <line
            key={`${k}-vl-${c}`}
            x1={colXs[c]}
            y1={tableTopY}
            x2={colXs[c]}
            y2={y}
            stroke={BORDER_RULE}
            strokeWidth={0.28}
          />
        );
      }

      elements.push(<g key={k}>{tableNodes}</g>);
      y += blockGap;
      return;
    }

    if (block.kind === 'icon-legend') {
      const cols = 3;
      const gapX = 3.2 * scale;
      const gapY = 2.8 * scale;
      const cardW = (CONTENT_W - gapX * (cols - 1)) / cols;
      const cardH = 19.6 * scale;
      const headH = block.title ? 6.0 * scale : 0;
      const legendNodes: React.ReactNode[] = [];

      if (block.title) {
        legendNodes.push(
          <g key={`${k}-lh`}>
            <rect
              x={CONTENT_X}
              y={y}
              width={CONTENT_W}
              height={headH}
              rx={1.1}
              fill={ACCENT_BLUE}
            />
            {renderFittedSingleLine(
              block.title.toUpperCase(),
              CONTENT_X + 3.0 * scale,
              y + headH * 0.72,
              CONTENT_W - 6.0 * scale,
              2.85 * scale,
              'font-mono',
              700,
              '#FFFFFF',
              'start'
            )}
          </g>
        );
      }

      const gridTopY = y + (block.title ? headH + 2.2 * scale : 0);
      ICON_CATEGORY_ORDER.forEach((cat, idx) => {
        const meta = ICON_CATEGORY_META[cat];
        const pal = getIconBadgePalette('print', cat, paletteMode);
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = CONTENT_X + col * (cardW + gapX);
        const cy = gridTopY + row * (cardH + gapY);
        const bigSize = 10.6 * scale;
        const sampleSize = 4.6 * scale;

        legendNodes.push(
          <g key={`${k}-cat-${cat}`}>
            <rect
              x={cx}
              y={cy}
              width={cardW}
              height={cardH}
              rx={1.3}
              fill={pal.bg}
              stroke={pal.border}
              strokeWidth={0.45}
            />
            <WillowmereIconBadge
              token={meta.sampleTokens[0]}
              x={cx + 2.3 * scale}
              y={cy + (cardH - bigSize) / 2}
              size={bigSize}
              theme="print"
            />
            {renderFittedSingleLine(
              meta.title,
              cx + 14.6 * scale,
              cy + 5.6 * scale,
              cardW - 16.4 * scale,
              2.95 * scale,
              'font-display',
              700,
              pal.glyph,
              'start'
            )}
            {renderFittedSingleLine(
              meta.shapeLabel.toUpperCase(),
              cx + 14.6 * scale,
              cy + 9.2 * scale,
              cardW - 16.4 * scale,
              2.15 * scale,
              'font-mono',
              700,
              pal.border,
              'start'
            )}
            {renderFittedSingleLine(
              meta.summary,
              cx + 14.6 * scale,
              cy + 12.6 * scale,
              cardW - 16.4 * scale,
              2.15 * scale,
              'font-sans',
              500,
              INK_SECONDARY,
              'start'
            )}
            {meta.sampleTokens.map((tok, tIdx) => (
              <WillowmereIconBadge
                key={`${k}-smp-${cat}-${tIdx}`}
                token={tok}
                x={cx + 14.6 * scale + tIdx * (sampleSize + 1.15 * scale)}
                y={cy + cardH - sampleSize - 1.5 * scale}
                size={sampleSize}
                theme="print"
              />
            ))}
          </g>
        );
      });

      elements.push(<g key={k}>{legendNodes}</g>);
      const totalRows = Math.ceil(ICON_CATEGORY_ORDER.length / cols);
      y = gridTopY + totalRows * cardH + (totalRows - 1) * gapY + blockGap * 0.9;
      return;
    }

    if (block.kind === 'glossary') {
      const catW = 46 * scale;
      const valW = CONTENT_W - catW - 5.5 * scale;
      const rowNodes: React.ReactNode[] = [];
      block.groups.forEach((grp, gIdx) => {
        const lines = wrapLines(grp.text, valW, fsBody, 'font-sans', 500, 'normal');
        const rowH = Math.max(1, lines.length) * lhBody + 3.6 * scale;
        rowNodes.push(
          <g key={`${k}-g-${gIdx}`}>
            <rect
              x={CONTENT_X}
              y={y}
              width={CONTENT_W}
              height={rowH}
              rx={1.3}
              fill={gIdx % 2 === 0 ? CALLOUT_BLUE_BG : PAPER_BG}
              stroke={gIdx % 2 === 0 ? '#BFDBFE' : BORDER_RULE}
              strokeWidth={0.35}
            />
            {renderFittedSingleLine(
              grp.category,
              CONTENT_X + 2.8 * scale,
              y + 1.8 * scale + fsBody * 0.9,
              catW - 3,
              fsBody,
              'font-display',
              700,
              ACCENT_BLUE,
              'start'
            )}
            {lines.map((ln, li) => (
              <React.Fragment key={`${k}-g-${gIdx}-l-${li}`}>
                {renderFittedSingleLine(
                  ln,
                  CONTENT_X + catW + 2.8 * scale,
                  y + 1.8 * scale + li * lhBody + fsBody * 0.9,
                  valW,
                  fsBody,
                  'font-sans',
                  500,
                  INK_PRIMARY,
                  'start',
                  'normal',
                  true,
                  paletteMode
                )}
              </React.Fragment>
            ))}
          </g>
        );
        y += rowH + 1.6 * scale;
      });
      elements.push(<g key={k}>{rowNodes}</g>);
      y += blockGap * 0.6;
      return;
    }

    if (block.kind === 'faq') {
      const faqNodes: React.ReactNode[] = [];
      block.items.forEach((item, fIdx) => {
        const qLines = wrapLines(item.q, CONTENT_W - 7 * scale, fsBody, 'font-sans', 700, 'normal');
        const aLines = wrapLines(item.a, CONTENT_W - 7 * scale, fsBody, 'font-sans', 500, 'normal');
        const boxH =
          2.6 * scale +
          qLines.length * lhBody +
          0.7 * scale +
          aLines.length * lhBody +
          2.4 * scale;
        faqNodes.push(
          <g key={`${k}-fq-${fIdx}`}>
            <rect
              x={CONTENT_X}
              y={y}
              width={CONTENT_W}
              height={boxH}
              rx={1.3}
              fill={fIdx % 2 === 0 ? CALLOUT_BLUE_BG : PAPER_BG}
              stroke={fIdx % 2 === 0 ? '#BFDBFE' : BORDER_RULE}
              strokeWidth={0.35}
            />
            {qLines.map((ln, li) => (
              <React.Fragment key={`${k}-fq-${fIdx}-q-${li}`}>
                {renderFittedSingleLine(
                  ln,
                  CONTENT_X + 3.4 * scale,
                  y + 2.2 * scale + li * lhBody + fsBody * 0.88,
                  CONTENT_W - 6.8 * scale,
                  fsBody,
                  'font-sans',
                  700,
                  ACCENT_BLUE,
                  'start'
                )}
              </React.Fragment>
            ))}
            {aLines.map((ln, li) => (
              <React.Fragment key={`${k}-fq-${fIdx}-a-${li}`}>
                {renderFittedSingleLine(
                  ln,
                  CONTENT_X + 3.4 * scale,
                  y +
                    2.2 * scale +
                    qLines.length * lhBody +
                    0.7 * scale +
                    li * lhBody +
                    fsBody * 0.88,
                  CONTENT_W - 6.8 * scale,
                  fsBody,
                  'font-sans',
                  500,
                  INK_PRIMARY,
                  'start',
                  'normal',
                  true,
                  paletteMode
                )}
              </React.Fragment>
            ))}
          </g>
        );
        y += boxH + 1.8 * scale;
      });
      elements.push(<g key={k}>{faqNodes}</g>);
      y += blockGap * 0.5;
    }
  });

  return {
    elements,
    totalHeight: y - HEADER_BOTTOM_Y,
  };
}

export interface RulebookPageSVGProps {
  page: RulebookPageSpec;
  totalPages: number;
}

export const RulebookPageSVG: React.FC<RulebookPageSVGProps> = ({
  page,
  totalPages,
}) => {
  const paletteMode = usePaletteMode();
  // Target scale = 1.0 (~10.9pt body text); shrink gently only if a dense page overflows
  let scale = 1.0;
  let laidOut = layoutRulebookBlocks(page.blocks, scale, paletteMode);
  while (laidOut.totalHeight > RULEBOOK_AVAILABLE_H && scale > 0.8) {
    scale = Number((scale - 0.02).toFixed(2));
    laidOut = layoutRulebookBlocks(page.blocks, scale, paletteMode);
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${RULEBOOK_PAGE_WIDTH_MM} ${RULEBOOK_PAGE_HEIGHT_MM}`}
      className="w-full h-full select-none"
    >
      <defs>
        <clipPath id={`rb-clip-${page.id}`}>
          <rect
            x={CONTENT_X - 0.5}
            y={HEADER_BOTTOM_Y - 0.5}
            width={CONTENT_W + 1}
            height={RULEBOOK_AVAILABLE_H + 1}
          />
        </clipPath>
      </defs>

      {/* Pure White Ink-Saving Paper Base */}
      <rect
        x={0}
        y={0}
        width={RULEBOOK_PAGE_WIDTH_MM}
        height={RULEBOOK_PAGE_HEIGHT_MM}
        fill={PAPER_BG}
      />

      {/* Crisp Editorial Frame with Subtle River-Blue Accent */}
      <rect
        x={6}
        y={6}
        width={RULEBOOK_PAGE_WIDTH_MM - 12}
        height={RULEBOOK_PAGE_HEIGHT_MM - 12}
        rx={1.5}
        fill="none"
        stroke={BORDER_RULE}
        strokeWidth={0.4}
      />
      <rect
        x={7.5}
        y={7.5}
        width={RULEBOOK_PAGE_WIDTH_MM - 15}
        height={RULEBOOK_PAGE_HEIGHT_MM - 15}
        rx={1.0}
        fill="none"
        stroke={ACCENT_BLUE}
        strokeWidth={0.28}
        strokeOpacity={0.55}
      />

      {/* Running Top Header */}
      <text
        x={CONTENT_X}
        y={13.8}
        fontSize={3.0}
        fontWeight={700}
        className="font-mono"
        fill={ACCENT_BLUE}
      >
        {page.chapterLabel}
      </text>
      <text
        x={CONTENT_X + CONTENT_W}
        y={13.8}
        textAnchor="end"
        fontSize={2.75}
        fontWeight={600}
        className="font-mono"
        fill={INK_MUTED}
      >
        Willowmere · Manual Oficial v0.10.0 (Playtest Beta)
      </text>

      {/* Main Page Title & Subtitle */}
      {renderFittedSingleLine(
        page.title,
        CONTENT_X,
        22.5,
        CONTENT_W,
        6.8,
        'font-display',
        700,
        INK_PRIMARY,
        'start'
      )}
      {renderFittedSingleLine(
        page.subtitle,
        CONTENT_X,
        27.6,
        CONTENT_W,
        3.45,
        'font-sans',
        500,
        INK_MUTED,
        'start'
      )}
      <line
        x1={CONTENT_X}
        y1={30.4}
        x2={CONTENT_X + CONTENT_W}
        y2={30.4}
        stroke={ACCENT_BLUE}
        strokeWidth={0.65}
      />

      {/* Clipped Body Content Area */}
      <g clipPath={`url(#rb-clip-${page.id})`}>
        {laidOut.elements}
      </g>

      {/* Running Footer */}
      <line
        x1={CONTENT_X}
        y1={284.0}
        x2={CONTENT_X + CONTENT_W}
        y2={284.0}
        stroke={BORDER_STRONG}
        strokeOpacity={0.35}
        strokeWidth={0.38}
      />
      {renderFittedSingleLine(
        `${WILLOWMERE_COPYRIGHT_COMPACT_ES} · TTS: Estados 1–${totalPages} (clic der. → States)`,
        CONTENT_X,
        288.9,
        CONTENT_W - 34,
        2.7,
        'font-mono',
        500,
        INK_MUTED,
        'start'
      )}
      <text
        x={CONTENT_X + CONTENT_W}
        y={288.9}
        textAnchor="end"
        fontSize={3.1}
        fontWeight={700}
        className="font-mono"
        fill={ACCENT_BLUE}
      >
        Página {page.pageNumber} / {totalPages}
      </text>
    </svg>
  );
};
