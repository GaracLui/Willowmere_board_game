import React, { useId } from 'react';
import { BoardTheme } from '../../data/willowmereBoardData';
import {
  COLORBLIND_SEMANTIC_TONES,
  PaletteMode,
} from '../../data/accessibilityPalette';
import { usePaletteMode } from '../accessibility/PaletteContext';
import {
  WillowmereIconBadge,
  hasVectorIcon,
} from '../icons/WillowmereIconBadge';

const GRAPHEME_SEGMENTER =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter('es', { granularity: 'grapheme' })
    : null;

function splitGraphemes(text: string): string[] {
  if (GRAPHEME_SEGMENTER) {
    return Array.from(GRAPHEME_SEGMENTER.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

function isEmojiGrapheme(g: string): boolean {
  return hasVectorIcon(g) || /[\p{Extended_Pictographic}\u2600-\u27BF]/u.test(g);
}

export const EMOJI_SCALE = 1.6;
export const BADGE_GAP_FACTOR = 0.15;
export const EMOJI_UNIT_WIDTH_AT_100 = Math.round((EMOJI_SCALE + BADGE_GAP_FACTOR) * 100); // 175
export const INLINE_LINE_HEIGHT_FACTOR = 1.62;
export const PLAIN_TEXT_LINE_HEIGHT_FACTOR = 1.36;

export function lineContainsVectorIcon(text: string): boolean {
  if (!text) return false;
  for (const g of splitGraphemes(text)) {
    if (hasVectorIcon(g)) return true;
  }
  return false;
}

const EMOJI_BASELINE_SHIFT_FACTOR = 0.09;

function splitEmojiRuns(text: string): { value: string; isEmoji: boolean }[] {
  if (!text) return [];
  const runs: { value: string; isEmoji: boolean }[] = [];
  for (const g of splitGraphemes(text)) {
    const emoji = isEmojiGrapheme(g);
    const prev = runs[runs.length - 1];
    if (prev && prev.isEmoji === emoji) {
      prev.value += g;
    } else {
      runs.push({ value: g, isEmoji: emoji });
    }
  }
  return runs;
}

const FONT_STACKS: Record<'font-display' | 'font-sans' | 'font-mono', [string, string]> = {
  'font-display': [
    '"Barlow Condensed", "Arial Narrow", Arial, sans-serif',
    'Arial, Helvetica, sans-serif',
  ],
  'font-sans': [
    '"Plus Jakarta Sans", Arial, sans-serif',
    'Arial, Helvetica, sans-serif',
  ],
  'font-mono': [
    '"JetBrains Mono", "Courier New", monospace',
    '"Courier New", monospace',
  ],
};

let measureCtx: CanvasRenderingContext2D | null = null;
const widthCache = new Map<string, number>();

function getMeasureCtx(): CanvasRenderingContext2D | null {
  if (measureCtx) return measureCtx;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  measureCtx = canvas.getContext('2d');
  return measureCtx;
}

function analyticalTextOnlyWidthAt100(str: string, fontClass: string): number {
  const isMono = fontClass.includes('font-mono');
  const isDisplay = fontClass.includes('font-display');
  let w = 0;
  for (const g of splitGraphemes(str)) {
    if (isMono) {
      w += 63;
    } else if (g === ' ') {
      w += 30;
    } else if (/[ilI.,:;!'|()\[\]·]/.test(g)) {
      w += isDisplay ? 30 : 34;
    } else if (/[mwMW@—→➔]/.test(g)) {
      w += isDisplay ? 76 : 88;
    } else if (/[A-ZÁÉÍÓÚÑ0-9]/.test(g)) {
      w += isDisplay ? 60 : 72;
    } else {
      w += isDisplay ? 50 : 58;
    }
  }
  return w;
}

function measureTextOnlyUnit100(
  str: string,
  fontClass: string,
  fontWeight: number,
  fontStyle: 'normal' | 'italic'
): number {
  if (!str) return 0;
  const key: 'font-display' | 'font-sans' | 'font-mono' = fontClass.includes('font-mono')
    ? 'font-mono'
    : fontClass.includes('font-display')
      ? 'font-display'
      : 'font-sans';

  const fontsReady =
    typeof document !== 'undefined' && 'fonts' in document
      ? document.fonts.status === 'loaded'
      : false;
  const cacheKey = `${fontsReady ? '1' : '0'}|txt|${key}|${fontWeight}|${fontStyle}|${str}`;
  const cached = widthCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const [primaryStack, fallbackStack] = FONT_STACKS[key];
  const analytical = analyticalTextOnlyWidthAt100(str, fontClass);
  let measured = analytical;

  const ctx = getMeasureCtx();
  if (ctx) {
    ctx.font = `${fontStyle} ${fontWeight} 100px ${primaryStack}`;
    const wPrimary = ctx.measureText(str).width;
    ctx.font = `${fontStyle} ${fontWeight} 100px ${fallbackStack}`;
    const wFallback = ctx.measureText(str).width;
    measured = Math.max(wPrimary, wFallback, analytical * 0.94);
  }

  // Slight 4% safety buffer for SVG kerning differences across browsers
  const result = measured * 1.04;
  if (widthCache.size > 5000) widthCache.clear();
  widthCache.set(cacheKey, result);
  return result;
}

function measureTextOnlyWidth(
  str: string,
  fontSize: number,
  fontClass: string,
  fontWeight: number,
  fontStyle: 'normal' | 'italic'
): number {
  return (measureTextOnlyUnit100(str, fontClass, fontWeight, fontStyle) * fontSize) / 100;
}

export function measureStringWidth(
  str: string,
  fontSize: number,
  fontClass: string,
  fontWeight: number,
  fontStyle: 'normal' | 'italic'
): number {
  if (!str) return 0;
  let total = 0;
  let textBuf = '';
  for (const g of splitGraphemes(str)) {
    if (hasVectorIcon(g)) {
      if (textBuf) {
        total += measureTextOnlyWidth(textBuf, fontSize, fontClass, fontWeight, fontStyle);
        textBuf = '';
      }
      total += fontSize * (EMOJI_SCALE + BADGE_GAP_FACTOR);
    } else if (isEmojiGrapheme(g)) {
      if (textBuf) {
        total += measureTextOnlyWidth(textBuf, fontSize, fontClass, fontWeight, fontStyle);
        textBuf = '';
      }
      total += (EMOJI_UNIT_WIDTH_AT_100 * fontSize) / 100;
    } else {
      textBuf += g;
    }
  }
  if (textBuf) {
    total += measureTextOnlyWidth(textBuf, fontSize, fontClass, fontWeight, fontStyle);
  }
  return total;
}

export function wrapLines(
  raw: string,
  maxWidth: number,
  fontSize: number,
  fontClass: string,
  fontWeight: number,
  fontStyle: 'normal' | 'italic'
): string[] {
  const cleaned = (raw || '').trim();
  if (!cleaned) return [];

  const paragraphs = cleaned.split(/\n+/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (
        !current ||
        measureStringWidth(candidate, fontSize, fontClass, fontWeight, fontStyle) <= maxWidth
      ) {
        current = candidate;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) {
      lines.push(current);
    }
  }

  return lines;
}

export interface SemanticTonePalette {
  base: string;
  blue: string;
  brass: string;
  emerald: string;
  danger: string;
}

export const PRINT_SEMANTIC_TONES: SemanticTonePalette = {
  base: '#0F172A',
  blue: '#1D4E78',
  brass: '#9A5B13',
  emerald: '#0F6B4E',
  danger: '#9E2A2B',
};

export const BLUEPRINT_SEMANTIC_TONES: SemanticTonePalette = {
  base: '#F1F5F9',
  blue: '#7DD3FC',
  brass: '#FCD34D',
  emerald: '#6EE7B7',
  danger: '#FCA5A5',
};

export function getSemanticTonePalette(
  theme: BoardTheme,
  paletteMode: PaletteMode = 'standard'
): SemanticTonePalette {
  if (paletteMode === 'colorblind') {
    return COLORBLIND_SEMANTIC_TONES[theme];
  }
  return theme === 'blueprint' ? BLUEPRINT_SEMANTIC_TONES : PRINT_SEMANTIC_TONES;
}

const SEMANTIC_PATTERN =
  /(Inundaci[óo]n(?:es)?|Colapso|Derrota|Bloqueo(?:s)?|D8|Defensa\s+Total|Defensa\s+Temp\.|Def\.\s+Temp\.|Defensa\s+Permanente|Defensa|Marea\s+Actual|Marea|Renombre|Calidez|Modificador\s+Estacional|Acci[óo]n\s+Gratuita|Fase\s+[1-4]|Ronda\s+\d+|Rondas?\s+\d+[–-]\d+|Hito\s+[369]|Coste\s+[AB]|1\/ronda|1\/partida|1\/r|Pasiva|Inmediat[oa]|Fin\s+de\s+partida|EN\s+CLARO|[+−-]\d+(?:[–-]\d+)?(?:\s*(?:🏆|⭐|🛡️|🌊|🪵|🪸|⚙️|📈|🧩|🏛️|📐))?)/g;

function classifySemanticToken(token: string, tones: SemanticTonePalette): string {
  if (/^(?:Inundaci|Colapso|Derrota|Bloqueo|−\d|-\d|.*🌊)/i.test(token)) {
    return tones.danger;
  }
  if (/^(?:Defensa|.*\+\d+\s*🛡️)/i.test(token)) {
    return tones.emerald;
  }
  if (/^(?:Renombre|Calidez|Coste\s+[AB]|EN\s+CLARO|.*\+\d+\s*(?:🏆|⭐|🪵|🪸|⚙️))/i.test(token)) {
    return tones.brass;
  }
  return tones.blue;
}

interface StyledSegment {
  text: string;
  fill: string;
  fontWeight: number;
  fontClass: string;
}

function splitSemanticSegments(
  text: string,
  baseColor: string,
  tones: SemanticTonePalette,
  fontWeight: number,
  fontClass: string
): StyledSegment[] {
  if (!text) return [];
  const segments: StyledSegment[] = [];
  let lastIndex = 0;
  SEMANTIC_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null = SEMANTIC_PATTERN.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: text.slice(lastIndex, match.index),
        fill: baseColor,
        fontWeight,
        fontClass,
      });
    }
    const token = match[0];
    segments.push({
      text: token,
      fill: classifySemanticToken(token, tones),
      fontWeight,
      fontClass,
    });
    lastIndex = match.index + token.length;
    match = SEMANTIC_PATTERN.exec(text);
  }

  if (lastIndex === 0) {
    return [{ text, fill: baseColor, fontWeight, fontClass }];
  }
  if (lastIndex < text.length) {
    segments.push({
      text: text.slice(lastIndex),
      fill: baseColor,
      fontWeight,
      fontClass,
    });
  }
  return segments;
}

function buildStyledSegments(
  text: string,
  baseColor: string,
  fontWeight: number,
  fontClass: string,
  semanticTones?: SemanticTonePalette,
  leadLength = 0,
  leadFill?: string,
  leadWeight?: number,
  leadFontClass?: string
): StyledSegment[] {
  if (leadLength > 0) {
    const splitAt = Math.min(text.length, leadLength);
    const leadPart = text.slice(0, splitAt);
    const restPart = text.slice(splitAt);
    const leadSeg: StyledSegment = {
      text: leadPart,
      fill: leadFill ?? baseColor,
      fontWeight: leadWeight ?? 700,
      fontClass: leadFontClass ?? fontClass,
    };
    if (!restPart) return [leadSeg];
    const restSegs = semanticTones
      ? splitSemanticSegments(restPart, baseColor, semanticTones, fontWeight, fontClass)
      : [{ text: restPart, fill: baseColor, fontWeight, fontClass }];
    return [leadSeg, ...restSegs];
  }
  return semanticTones
    ? splitSemanticSegments(text, baseColor, semanticTones, fontWeight, fontClass)
    : [{ text, fill: baseColor, fontWeight, fontClass }];
}

export interface InlineLineRenderOptions {
  text: string;
  x: number;
  baselineY: number;
  maxWidth?: number;
  fontSize: number;
  fontClass: string;
  fontWeight: number;
  fontStyle?: 'normal' | 'italic';
  fill: string;
  textAnchor?: 'start' | 'middle' | 'end';
  semanticTones?: SemanticTonePalette;
  theme?: BoardTheme;
  paletteMode?: PaletteMode;
  leadLength?: number;
  leadFill?: string;
  leadWeight?: number;
  leadFontClass?: string;
  letterSpacing?: number;
  keyPrefix?: string;
}

type OrderedLineRun =
  | { kind: 'icon'; token: string }
  | { kind: 'text'; value: string; fill: string; fontWeight: number; fontClass: string; width: number };

/**
 * Deterministic inline line composer that renders ordinary text alongside
 * category-coded shaped SVG vector icon badges at 1.6x text height.
 * Zero font-metric drift across browsers, PDF print, and 300 DPI PNG export.
 */
export function renderInlineLineNodes(opts: InlineLineRenderOptions): React.ReactNode {
  const {
    text,
    x,
    baselineY,
    maxWidth,
    fontSize,
    fontClass,
    fontWeight,
    fontStyle = 'normal',
    fill,
    textAnchor = 'start',
    semanticTones,
    theme = 'print',
    paletteMode,
    leadLength = 0,
    leadFill,
    leadWeight,
    leadFontClass,
    letterSpacing,
    keyPrefix,
  } = opts;
  const childKey = keyPrefix ?? 'il';

  if (!text) return null;

  const segments = buildStyledSegments(
    text,
    fill,
    fontWeight,
    fontClass,
    semanticTones,
    leadLength,
    leadFill,
    leadWeight,
    leadFontClass
  );

  // Split segments into ordered text runs & registered vector icon tokens
  const runs: OrderedLineRun[] = [];
  let hasAnyVectorIcon = false;

  for (const seg of segments) {
    if (!seg.text) continue;
    let buf = '';
    const flushBuf = () => {
      if (!buf) return;
      runs.push({
        kind: 'text',
        value: buf,
        fill: seg.fill,
        fontWeight: seg.fontWeight,
        fontClass: seg.fontClass,
        width: 0,
      });
      buf = '';
    };
    for (const g of splitGraphemes(seg.text)) {
      if (hasVectorIcon(g)) {
        flushBuf();
        hasAnyVectorIcon = true;
        runs.push({ kind: 'icon', token: g });
      } else {
        buf += g;
      }
    }
    flushBuf();
  }

  // Fast path: no vector icon badges on this line
  if (!hasAnyVectorIcon) {
    const measuredW = measureStringWidth(text, fontSize, fontClass, fontWeight, fontStyle);
    const clamp = maxWidth !== undefined && measuredW > maxWidth;
    const singleSeg = segments.length === 1;
    const textNodeProps = {
      x,
      y: baselineY,
      textAnchor,
      fontSize,
      fontWeight: singleSeg ? segments[0].fontWeight : fontWeight,
      fontStyle,
      letterSpacing,
      className: singleSeg ? segments[0].fontClass : fontClass,
      fill: singleSeg ? segments[0].fill : fill,
      ...(clamp ? { textLength: maxWidth, lengthAdjust: 'spacingAndGlyphs' as const } : {}),
    };
    const textContent = singleSeg
      ? segments[0].text
      : segments.map((s, idx) => (
          <tspan
            key={`${childKey}-s-${idx}`}
            fill={s.fill}
            fontWeight={s.fontWeight}
            className={s.fontClass}
          >
            {s.text}
          </tspan>
        ));
    return keyPrefix ? (
      <text key={`${keyPrefix}-t`} {...textNodeProps}>
        {textContent}
      </text>
    ) : (
      <text {...textNodeProps}>{textContent}</text>
    );
  }

  // Measure natural total line width using exact badge dimensions
  const badgeSizeNat = fontSize * EMOJI_SCALE;
  const badgeGapNat = fontSize * BADGE_GAP_FACTOR;
  const badgeAdvanceNat = badgeSizeNat + badgeGapNat;

  let totalW = 0;
  for (const run of runs) {
    if (run.kind === 'icon') {
      totalW += badgeAdvanceNat;
    } else {
      const rw = measureTextOnlyWidth(run.value, fontSize, run.fontClass, run.fontWeight, fontStyle);
      run.width = rw;
      totalW += rw;
    }
  }

  // If line exceeds maxWidth, gently shrink font + badge proportionally (keeps badges perfectly square!)
  const fitRatio = maxWidth !== undefined && totalW > maxWidth && totalW > 0
    ? Math.max(0.72, maxWidth / totalW)
    : 1;
  const effFs = Number((fontSize * fitRatio).toFixed(3));
  const effBadgeSize = effFs * EMOJI_SCALE;
  const effBadgeGap = effFs * BADGE_GAP_FACTOR;
  const effBadgeAdvance = effBadgeSize + effBadgeGap;
  const effTotalW = totalW * fitRatio;

  let cursorX =
    textAnchor === 'middle'
      ? x - effTotalW / 2
      : textAnchor === 'end'
        ? x - effTotalW
        : x;

  // Optical vertical centering: cap-midline sits ~0.34 * effFs above baselineY
  const badgeTopY = baselineY - effFs * 0.34 - effBadgeSize / 2;

  const children: React.ReactNode[] = [];
  runs.forEach((run, idx) => {
    if (run.kind === 'icon') {
      children.push(
        <WillowmereIconBadge
          key={`${childKey}-ic-${idx}`}
          token={run.token}
          x={cursorX + effBadgeGap / 2}
          y={badgeTopY}
          size={effBadgeSize}
          theme={theme}
          paletteMode={paletteMode}
        />
      );
      cursorX += effBadgeAdvance;
      return;
    }

    const rawVal = run.value;
    const effRunW = run.width * fitRatio;
    const trimmed = rawVal.trim();
    if (!trimmed) {
      cursorX += effRunW;
      return;
    }

    const leadMatch = rawVal.match(/^\s+/);
    const leadWs = leadMatch ? leadMatch[0] : '';
    const leadOffset = leadWs
      ? measureTextOnlyWidth(leadWs, effFs, run.fontClass, run.fontWeight, fontStyle)
      : 0;

    children.push(
      <text
        key={`${childKey}-tx-${idx}`}
        x={Number((cursorX + leadOffset).toFixed(3))}
        y={baselineY}
        textAnchor="start"
        fontSize={effFs}
        fontWeight={run.fontWeight}
        fontStyle={fontStyle}
        letterSpacing={letterSpacing}
        className={run.fontClass}
        fill={run.fill}
      >
        {trimmed}
      </text>
    );
    cursorX += effRunW;
  });

  return keyPrefix ? <g key={`${keyPrefix}-g`}>{children}</g> : <g>{children}</g>;
}

// Legacy inline <tspan> helpers kept for backward compatibility
function buildEmojiScaledRuns(
  segments: { text: string; fill: string }[],
  baseFontSize: number
): React.ReactNode {
  const emojiSize = Number((baseFontSize * EMOJI_SCALE).toFixed(3));
  const shift = Number((baseFontSize * EMOJI_BASELINE_SHIFT_FACTOR).toFixed(3));

  const flatRuns: { text: string; fill: string; isEmoji: boolean }[] = [];
  for (const seg of segments) {
    if (!seg.text) continue;
    for (const r of splitEmojiRuns(seg.text)) {
      flatRuns.push({ text: r.value, fill: seg.fill, isEmoji: r.isEmoji });
    }
  }

  const hasEmoji = flatRuns.some((r) => r.isEmoji);
  if (!hasEmoji && segments.length === 1) {
    return segments[0].text;
  }

  let shifted = false;
  return flatRuns.map((run, idx) => {
    let dy: number | undefined;
    if (run.isEmoji && !shifted) {
      dy = shift;
      shifted = true;
    } else if (!run.isEmoji && shifted) {
      dy = -shift;
      shifted = false;
    }
    return (
      <tspan
        key={`er-${idx}`}
        fill={run.fill}
        {...(run.isEmoji ? { fontSize: emojiSize, className: 'font-sans' } : {})}
        {...(dy !== undefined ? { dy } : {})}
      >
        {run.text}
      </tspan>
    );
  });
}

export function renderScaledEmojiText(
  text: string,
  baseFontSize: number,
  fill: string
): React.ReactNode {
  if (!text) return text;
  if (!/[\p{Extended_Pictographic}\u2600-\u27BF]/u.test(text)) {
    return text;
  }
  return buildEmojiScaledRuns([{ text, fill }], baseFontSize);
}

export function renderSemanticTspans(
  text: string,
  baseColor: string,
  tones: SemanticTonePalette = PRINT_SEMANTIC_TONES,
  baseFontSize?: number
): React.ReactNode {
  if (!text) return text;
  const segs = splitSemanticSegments(text, baseColor, tones, 500, 'font-sans');
  if (segs.length === 1 && segs[0].fill === baseColor) {
    return baseFontSize ? renderScaledEmojiText(text, baseFontSize, baseColor) : text;
  }
  if (baseFontSize) {
    return buildEmojiScaledRuns(
      segs.map((s) => ({ text: s.text, fill: s.fill })),
      baseFontSize
    );
  }
  return segs.map((seg, idx) => (
    <tspan key={`sem-${idx}`} fill={seg.fill}>
      {seg.text}
    </tspan>
  ));
}

export interface CardInlineTextProps {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  maxFontSize?: number;
  minFontSize?: number;
  color: string;
  iconColor?: string;
  semanticTones?: SemanticTonePalette;
  theme?: BoardTheme;
  align?: 'left' | 'center';
  valign?: 'top' | 'middle';
  fontWeight?: number;
  fontStyle?: 'normal' | 'italic';
  className?: string;
  lineHeightFactor?: number;
}

export const CardInlineText: React.FC<CardInlineTextProps> = ({
  text,
  x,
  y,
  width,
  height,
  maxFontSize = 3.6,
  minFontSize = 2.3,
  color,
  semanticTones,
  theme = 'print',
  align = 'center',
  valign = 'middle',
  fontWeight = 500,
  fontStyle = 'normal',
  className = 'font-sans',
  lineHeightFactor = INLINE_LINE_HEIGHT_FACTOR,
}) => {
  const paletteMode = usePaletteMode();
  const effectiveTones =
    semanticTones && paletteMode === 'colorblind'
      ? COLORBLIND_SEMANTIC_TONES[theme]
      : semanticTones;
  const rawId = useId();
  const clipId = `cit-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const effectiveLHFactor =
    lineHeightFactor !== INLINE_LINE_HEIGHT_FACTOR
      ? lineHeightFactor
      : lineContainsVectorIcon(text)
        ? INLINE_LINE_HEIGHT_FACTOR
        : PLAIN_TEXT_LINE_HEIGHT_FACTOR;

  let size = maxFontSize;
  let lines = wrapLines(text, width, size, className, fontWeight, fontStyle);
  let lineHeight = size * effectiveLHFactor;

  const fitsWidth = (ls: string[], s: number) =>
    ls.every((ln) => measureStringWidth(ln, s, className, fontWeight, fontStyle) <= width);

  const computeLineOffsets = (ls: string[], s: number) => {
    const offsets: number[] = [];
    let accY = 0;
    const useDynamic = lineHeightFactor === INLINE_LINE_HEIGHT_FACTOR;
    ls.forEach((ln) => {
      const lh = useDynamic
        ? s * (lineContainsVectorIcon(ln) ? INLINE_LINE_HEIGHT_FACTOR : PLAIN_TEXT_LINE_HEIGHT_FACTOR)
        : s * effectiveLHFactor;
      offsets.push(accY + lh / 2);
      accY += lh;
    });
    return { offsets, totalH: accY };
  };

  let layout = computeLineOffsets(lines, size);

  while (
    (layout.totalH > height || !fitsWidth(lines, size)) &&
    size > minFontSize
  ) {
    size = Number(Math.max(minFontSize, size - 0.08).toFixed(2));
    lines = wrapLines(text, width, size, className, fontWeight, fontStyle);
    layout = computeLineOffsets(lines, size);
  }

  lineHeight = layout.totalH / Math.max(1, lines.length);
  const startY =
    valign === 'middle' ? y + Math.max(0, (height - layout.totalH) / 2) : y;

  const textAnchor = align === 'center' ? 'middle' : 'start';
  const anchorX = align === 'center' ? x + width / 2 : x;

  return (
    <g clipPath={`url(#${clipId})`}>
      <defs>
        <clipPath id={clipId}>
          <rect x={x - 0.3} y={y - 0.5} width={width + 0.6} height={height + 1.0} />
        </clipPath>
      </defs>
      {lines.map((lineText, lineIdx) => {
        const baselineY = startY + layout.offsets[lineIdx] + size * 0.34;
        return renderInlineLineNodes({
          text: lineText,
          x: anchorX,
          baselineY,
          maxWidth: width,
          fontSize: size,
          fontClass: className,
          fontWeight,
          fontStyle,
          fill: color,
          textAnchor,
          semanticTones: effectiveTones,
          theme,
          paletteMode,
          keyPrefix: `${clipId}-ln-${lineIdx}`,
        });
      })}
    </g>
  );
};
