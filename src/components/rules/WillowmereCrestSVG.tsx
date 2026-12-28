import React from 'react';
import { WILLOWMERE_COPYRIGHT_COMPACT_ES } from '../../data/willowmereLegalData';
import { RULEBOOK_PAGES } from '../../data/willowmereRulesData';
import { measureStringWidth, wrapLines } from '../cards/CardInlineText';

export const TTS_ICON_SIZE_PX = 256;
export const WELCOME_PLACARD_WIDTH_MM = 140;
export const WELCOME_PLACARD_HEIGHT_MM = 90;

export interface WillowmereCrestSVGProps {
  variant?: 'icon' | 'placard';
  className?: string;
}

const PAPER_BG = '#FAF6EC';
const PAPER_ALT = '#F2ECE0';
const BORDER_RULE = '#C9BDA4';
const INK_PRIMARY = '#132638';
const INK_MUTED = '#4C6073';
const ACCENT_BLUE = '#1D4E78';
const RIVER_DEEP = '#102C47';
const RIVER_LIGHT = '#4A8BB6';
const ACCENT_BRASS = '#9E6B1E';
const BRASS_GOLD = '#D7A348';
const WILLOW_SAGE = '#2E5E4E';
const WILLOW_LEAF = '#4A7C66';

function renderFittedText(
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number,
  fontClass: 'font-display' | 'font-sans' | 'font-mono',
  fontWeight: number,
  fill: string,
  textAnchor: 'start' | 'middle' | 'end' = 'start',
  letterSpacing?: string
) {
  const measured = measureStringWidth(text, fontSize, fontClass, fontWeight, 'normal');
  const needsClamp = measured > maxWidth;
  return (
    <text
      x={x}
      y={y}
      textAnchor={textAnchor}
      fontSize={fontSize}
      fontWeight={fontWeight}
      letterSpacing={needsClamp ? undefined : letterSpacing}
      className={fontClass}
      fill={fill}
      {...(needsClamp ? { textLength: maxWidth, lengthAdjust: 'spacingAndGlyphs' as const } : {})}
    >
      {text}
    </text>
  );
}

function renderCrestIllustration(cx: number, cy: number, scale: number) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <circle
        cx={0}
        cy={0}
        r={52}
        fill={PAPER_ALT}
        stroke={ACCENT_BRASS}
        strokeWidth={1.8}
      />
      <circle
        cx={0}
        cy={0}
        r={48}
        fill="none"
        stroke={BORDER_RULE}
        strokeWidth={0.7}
        strokeDasharray="2.2 1.8"
      />

      {[-52, -26, 0, 26, 52].map((deg, idx) => {
        const rad = ((deg - 90) * Math.PI) / 180;
        const sx = Math.cos(rad) * 43;
        const sy = Math.sin(rad) * 43;
        const colors = ['#9E6B1E', '#4C6073', '#B45309', '#1D4E78', '#2E5E4E'];
        return (
          <circle
            key={idx}
            cx={sx}
            cy={sy}
            r={idx === 2 ? 2.5 : 1.9}
            fill={colors[idx]}
            stroke={PAPER_BG}
            strokeWidth={0.5}
          />
        );
      })}

      <path
        d="M -33,-28 L 33,-28 L 33,4 C 33,24 16,38 0,43 C -16,38 -33,24 -33,4 Z"
        fill={RIVER_DEEP}
        stroke={ACCENT_BRASS}
        strokeWidth={2.2}
      />
      <path
        d="M -29.5,-24.5 L 29.5,-24.5 L 29.5,3 C 29.5,20.5 14.5,33.5 0,38.5 C -14.5,33.5 -29.5,20.5 -29.5,3 Z"
        fill="none"
        stroke={BRASS_GOLD}
        strokeWidth={0.8}
        opacity={0.8}
      />

      <path d="M -28.5,-23.5 L 28.5,-23.5 L 28.5,1 L -28.5,1 Z" fill="#193F63" />
      <polygon points="15,-14 -19,-22 -19,-5" fill={BRASS_GOLD} opacity={0.22} />
      <circle cx={-12} cy={-13} r={5.5} fill={BRASS_GOLD} opacity={0.28} />
      <circle cx={-12} cy={-13} r={3.1} fill={PAPER_BG} opacity={0.88} />

      <path d="M -28.5,2 L -20,-4 L -13,-1 L -7,-5 L 0,1 Z" fill="#132D46" />
      <rect
        x={11}
        y={-14}
        width={7}
        height={16}
        rx={0.6}
        fill={PAPER_BG}
        stroke={INK_PRIMARY}
        strokeWidth={0.7}
      />
      <rect
        x={12}
        y={-18}
        width={5}
        height={4}
        rx={0.4}
        fill={BRASS_GOLD}
        stroke={INK_PRIMARY}
        strokeWidth={0.6}
      />
      <polygon points="10.5,-18 14.5,-22 18.5,-18" fill={ACCENT_BRASS} />
      <circle cx={14.5} cy={-16} r={1.6} fill="#FFF7D6" />

      <path
        d="M -28.5,5 Q -14,-1 0,5 Q 14,-1 28.5,5 L 28.5,10 L -28.5,10 Z"
        fill={PAPER_ALT}
        stroke={INK_PRIMARY}
        strokeWidth={0.8}
      />
      <path d="M -21,10 A 7,6 0 0,1 -7,10 Z" fill={RIVER_DEEP} />
      <path d="M -7,10 A 7,6 0 0,1 7,10 Z" fill={RIVER_DEEP} />
      <path d="M 7,10 A 7,6 0 0,1 21,10 Z" fill={RIVER_DEEP} />

      <path
        d="M -26,15 Q -17,11.5 -8,15 T 10,15 T 26,15"
        fill="none"
        stroke={RIVER_LIGHT}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <path
        d="M -22,22 Q -11,18.5 0,22 T 22,22"
        fill="none"
        stroke="#7EC4DF"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <path
        d="M -14,29 Q 0,26 14,29"
        fill="none"
        stroke={BRASS_GOLD}
        strokeWidth={1.3}
        strokeLinecap="round"
        opacity={0.9}
      />

      <path
        d="M -31,-26 C -26,-35 -12,-37 -5,-27 C -10,-23 -20,-22 -31,-26 Z"
        fill={WILLOW_SAGE}
        stroke={INK_PRIMARY}
        strokeWidth={0.7}
      />
      <path
        d="M 31,-26 C 26,-35 12,-37 5,-27 C 10,-23 20,-22 31,-26 Z"
        fill={WILLOW_SAGE}
        stroke={INK_PRIMARY}
        strokeWidth={0.7}
      />
      {[-27, -23, -19, 19, 23, 27].map((fx, i) => (
        <path
          key={i}
          d={`M ${fx},-24 Q ${fx + (fx < 0 ? 1.8 : -1.8)},-11 ${fx + (fx < 0 ? 0.6 : -0.6)},-1`}
          fill="none"
          stroke={WILLOW_LEAF}
          strokeWidth={1.35}
          strokeLinecap="round"
        />
      ))}

      <polygon
        points="0,33 2.4,37.5 0,42 -2.4,37.5"
        fill={BRASS_GOLD}
        stroke={INK_PRIMARY}
        strokeWidth={0.5}
      />
    </g>
  );
}

const QUICK_STEPS = [
  {
    num: '1',
    title: 'Elige un Gremio y su Carta de Ayuda',
    body: 'Toma un tablero inferior (280×210 mm) y pulsa F para voltear tu Carta de Ayuda.',
  },
  {
    num: '2',
    title: 'Consulta el Manual o la Libreta TTS',
    body: `Estados 1–${RULEBOOK_PAGES.length} (clic der. → States) en el Manual o abre Notebook arriba.`,
  },
  {
    num: '3',
    title: 'Inspecciona cartas y comparte online',
    body: 'Mantén Alt para hacer zoom HD. Usa Cloud Manager → Upload All en TTS.',
  },
];

export const WillowmereCrestSVG: React.FC<WillowmereCrestSVGProps> = ({
  variant = 'icon',
  className = 'w-full h-full',
}) => {
  if (variant === 'icon') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        className={className}
      >
        <rect x={0} y={0} width={256} height={256} fill={RIVER_DEEP} />
        <rect
          x={10}
          y={10}
          width={236}
          height={236}
          rx={18}
          fill={PAPER_BG}
          stroke={ACCENT_BRASS}
          strokeWidth={3.5}
        />
        <rect
          x={17}
          y={17}
          width={222}
          height={222}
          rx={12}
          fill="none"
          stroke={BORDER_RULE}
          strokeWidth={1.2}
        />

        {renderCrestIllustration(128, 97, 1.44)}

        <path
          d="M 28,174 L 228,174 L 220,191 L 228,208 L 28,208 L 36,191 Z"
          fill={ACCENT_BLUE}
          stroke={ACCENT_BRASS}
          strokeWidth={2}
        />
        {renderFittedText(
          'WILLOWMERE',
          128,
          198,
          164,
          21,
          'font-display',
          700,
          PAPER_BG,
          'middle',
          '1.6'
        )}

        {renderFittedText(
          'EL VALLE DE LOS SAUCES · 1–5 JUGADORES',
          128,
          228,
          196,
          8.6,
          'font-sans',
          700,
          INK_PRIMARY,
          'middle',
          '0.3'
        )}
      </svg>
    );
  }

  // Placard layout with strict width-measured wrapping and zero overflow (140 × 90 mm)
  const rightX = 54;
  const rightW = 79.5; // 54 .. 133.5
  const stepTextX = 60.8;
  const stepTextW = 133.5 - stepTextX; // 72.7 mm

  let cursorY = 27.6;
  const renderedSteps: React.ReactNode[] = [];
  QUICK_STEPS.forEach((step) => {
    const titleY = cursorY + 2.4;
    const bodyLines = wrapLines(step.body, stepTextW, 2.2, 'font-sans', 400, 'normal');
    renderedSteps.push(
      <g key={step.num}>
        <rect x={rightX} y={cursorY} width={4.8} height={4.8} rx={0.9} fill={ACCENT_BLUE} />
        {renderFittedText(
          step.num,
          rightX + 2.4,
          cursorY + 3.45,
          4.2,
          2.8,
          'font-mono',
          700,
          PAPER_BG,
          'middle'
        )}
        {renderFittedText(
          step.title,
          stepTextX,
          titleY,
          stepTextW,
          2.55,
          'font-sans',
          700,
          INK_PRIMARY,
          'start'
        )}
        {bodyLines.map((line, li) => (
          <React.Fragment key={li}>
            {renderFittedText(
              line,
              stepTextX,
              titleY + 3.0 + li * 2.85,
              stepTextW,
              2.2,
              'font-sans',
              400,
              INK_MUTED,
              'start'
            )}
          </React.Fragment>
        ))}
      </g>
    );
    cursorY += 3.6 + bodyLines.length * 2.85 + 2.1;
  });

  const boxTopY = Math.min(Math.max(cursorY + 0.6, 61.5), 63.5);
  const boxH = 78.8 - boxTopY;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${WELCOME_PLACARD_WIDTH_MM} ${WELCOME_PLACARD_HEIGHT_MM}`}
      className={className}
    >
      <rect
        x={0}
        y={0}
        width={WELCOME_PLACARD_WIDTH_MM}
        height={WELCOME_PLACARD_HEIGHT_MM}
        fill={PAPER_BG}
      />
      <rect
        x={2.8}
        y={2.8}
        width={WELCOME_PLACARD_WIDTH_MM - 5.6}
        height={WELCOME_PLACARD_HEIGHT_MM - 5.6}
        rx={2.2}
        fill="none"
        stroke={ACCENT_BRASS}
        strokeWidth={0.85}
      />
      <rect
        x={4.4}
        y={4.4}
        width={WELCOME_PLACARD_WIDTH_MM - 8.8}
        height={WELCOME_PLACARD_HEIGHT_MM - 8.8}
        rx={1.5}
        fill="none"
        stroke={BORDER_RULE}
        strokeWidth={0.4}
      />

      {/* Left Column: Illustrated Crest */}
      <rect
        x={6.5}
        y={6.5}
        width={43.5}
        height={72.3}
        rx={1.8}
        fill={PAPER_ALT}
        stroke={BORDER_RULE}
        strokeWidth={0.45}
      />
      {renderCrestIllustration(28.25, 34.5, 0.355)}
      {renderFittedText(
        'WILLOWMERE',
        28.25,
        62.5,
        38,
        4.6,
        'font-display',
        700,
        ACCENT_BLUE,
        'middle',
        '0.4'
      )}
      {renderFittedText(
        'v0.10.0 (Playtest Beta)',
        28.25,
        67.4,
        38,
        2.35,
        'font-sans',
        600,
        INK_MUTED,
        'middle'
      )}

      {/* Right Column: Title, Quick Start & Scale Info */}
      {renderFittedText(
        'WILLOWMERE',
        rightX,
        12.4,
        rightW,
        6.2,
        'font-display',
        700,
        INK_PRIMARY,
        'start',
        '0.5'
      )}
      {renderFittedText(
        'El Valle de los Sauces · 1–5 Jugadores · 12 Rondas',
        rightX,
        16.8,
        rightW,
        2.5,
        'font-sans',
        600,
        ACCENT_BRASS,
        'start'
      )}
      <line
        x1={rightX}
        y1={19.0}
        x2={133.5}
        y2={19.0}
        stroke={ACCENT_BLUE}
        strokeWidth={0.45}
      />

      {renderFittedText(
        'GUÍA RÁPIDA PARA TESTERS EN TABLETOP SIMULATOR',
        rightX,
        23.6,
        rightW,
        3.15,
        'font-display',
        700,
        ACCENT_BLUE,
        'start'
      )}

      {renderedSteps}

      {/* Component Scale Box */}
      <rect
        x={rightX}
        y={boxTopY}
        width={rightW}
        height={boxH}
        rx={1.3}
        fill={PAPER_ALT}
        stroke={BORDER_RULE}
        strokeWidth={0.4}
      />
      {renderFittedText(
        'Proporción real en mesa (ampliados para lectura HD)',
        rightX + 2.3,
        boxTopY + boxH * 0.28,
        rightW - 4.6,
        2.25,
        'font-sans',
        700,
        ACCENT_BLUE,
        'start'
      )}
      {renderFittedText(
        'Centrales ×2 280×210 mm · Gremios 280×210 mm · Manual A4',
        rightX + 2.3,
        boxTopY + boxH * 0.56,
        rightW - 4.6,
        2.0,
        'font-mono',
        400,
        INK_PRIMARY,
        'start'
      )}
      {renderFittedText(
        '8 Mazos (114 cartas) · 5 Cartas Ayuda · Libreta 9 pestañas',
        rightX + 2.3,
        boxTopY + boxH * 0.82,
        rightW - 4.6,
        2.0,
        'font-mono',
        400,
        INK_MUTED,
        'start'
      )}

      {/* Legal Footer */}
      <line x1={6.5} y1={80.6} x2={133.5} y2={80.6} stroke={BORDER_RULE} strokeWidth={0.35} />
      {renderFittedText(
        WILLOWMERE_COPYRIGHT_COMPACT_ES,
        70,
        84.3,
        125,
        2.3,
        'font-sans',
        600,
        INK_MUTED,
        'middle'
      )}
    </svg>
  );
};
