import { BoardTheme, DistrictId, GuildInfo } from './willowmereBoardData';
import { DISTRICT_ACCENTS, EVENT_SEVERITY_COLORS, EventoCard } from './willowmereCardsData';

export type PaletteMode = 'standard' | 'colorblind';

export type CvdSimulationMode =
  | 'none'
  | 'deuteranopia'
  | 'protanopia'
  | 'tritanopia'
  | 'grayscale';

export interface CvdPresetMeta {
  id: CvdSimulationMode;
  label: string;
  shortLabel: string;
  filterId: string | null;
  matrix: string | null;
  hint: string;
}

/**
 * Standard Viénot (1999) / ITU-R BT.709 color-matrix approximations for
 * preview-only vision-deficiency checks inside the studio viewer.
 * Never injected into exported SVG/PNG/PDF files.
 */
export const CVD_PRESETS: CvdPresetMeta[] = [
  {
    id: 'none',
    label: 'Normal',
    shortLabel: 'Normal',
    filterId: null,
    matrix: null,
    hint: 'Visión tricromática estándar',
  },
  {
    id: 'deuteranopia',
    label: 'Deuteranopia',
    shortLabel: 'Deut.',
    filterId: 'cvd-deuteranopia',
    matrix:
      '0.625 0.375 0 0 0  0.700 0.300 0 0 0  0 0.300 0.700 0 0  0 0 0 1 0',
    hint: 'Deficiencia verde (~6% hombres)',
  },
  {
    id: 'protanopia',
    label: 'Protanopia',
    shortLabel: 'Prot.',
    filterId: 'cvd-protanopia',
    matrix:
      '0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0',
    hint: 'Deficiencia rojo (~2% hombres)',
  },
  {
    id: 'tritanopia',
    label: 'Tritanopia',
    shortLabel: 'Trit.',
    filterId: 'cvd-tritanopia',
    matrix:
      '0.950 0.050 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0',
    hint: 'Deficiencia azul-amarillo (rara)',
  },
  {
    id: 'grayscale',
    label: 'Escala de grises',
    shortLabel: 'Grises',
    filterId: 'cvd-grayscale',
    matrix:
      '0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0',
    hint: 'Prueba de impresión B/N',
  },
];

export function getCvdFilterCss(mode: CvdSimulationMode): string | undefined {
  const preset = CVD_PRESETS.find((p) => p.id === mode);
  return preset?.filterId ? `url(#${preset.filterId})` : undefined;
}

export interface ColorblindBadgeColors {
  bg: string;
  border: string;
  glyph: string;
  glyphAlt: string;
}

/**
 * Okabe-Ito / Paul Tol inspired colorblind-safe palettes for the 6 icon
 * categories. Maximizes deuteranopia, protanopia, tritanopia, and luminance
 * separation while keeping WCAG AA+ contrast for glyph-on-tint and ink borders.
 */
export const COLORBLIND_ICON_BADGE_PALETTES: Record<
  BoardTheme,
  Record<'resource' | 'value' | 'defense' | 'hazard' | 'timing' | 'theme', ColorblindBadgeColors>
> = {
  print: {
    resource: {
      bg: '#FFF0E2',
      border: '#D55E00',
      glyph: '#7C2D00',
      glyphAlt: '#B84A00',
    },
    value: {
      bg: '#E5F3FB',
      border: '#0072B2',
      glyph: '#00426A',
      glyphAlt: '#0072B2',
    },
    defense: {
      bg: '#E3F6F1',
      border: '#009E73',
      glyph: '#004D39',
      glyphAlt: '#007A60',
    },
    hazard: {
      bg: '#FCE8EF',
      border: '#7B113A',
      glyph: '#5A0829',
      glyphAlt: '#9E1448',
    },
    timing: {
      bg: '#F7EBF4',
      border: '#B85BA0',
      glyph: '#642454',
      glyphAlt: '#9A3D82',
    },
    theme: {
      bg: '#F1F5F9',
      border: '#1E293B',
      glyph: '#0F172A',
      glyphAlt: '#334155',
    },
  },
  blueprint: {
    resource: {
      bg: '#331A06',
      border: '#FF8C3B',
      glyph: '#FFD6B3',
      glyphAlt: '#FFB37A',
    },
    value: {
      bg: '#06263A',
      border: '#56B4E9',
      glyph: '#D6F0FF',
      glyphAlt: '#8FD0F5',
    },
    defense: {
      bg: '#052A21',
      border: '#2CD4A4',
      glyph: '#C2F8E7',
      glyphAlt: '#7AEAC9',
    },
    hazard: {
      bg: '#320B1C',
      border: '#E86A98',
      glyph: '#FFD6E5',
      glyphAlt: '#F49BBC',
    },
    timing: {
      bg: '#2D1428',
      border: '#E09BD0',
      glyph: '#FCE3F5',
      glyphAlt: '#ECAEDB',
    },
    theme: {
      bg: '#162436',
      border: '#CBD5E1',
      glyph: '#F8FAFC',
      glyphAlt: '#E2E8F0',
    },
  },
};

export const COLORBLIND_SEMANTIC_TONES = {
  print: {
    base: '#0F172A',
    blue: '#005A9C',
    brass: '#B85000',
    emerald: '#008264',
    danger: '#881337',
  },
  blueprint: {
    base: '#F1F5F9',
    blue: '#7DD3FC',
    brass: '#FFB37A',
    emerald: '#5EEAD4',
    danger: '#FDA4C4',
  },
};

export const COLORBLIND_DISTRICT_ACCENTS: Record<
  DistrictId,
  { accent: string; printAccent: string; tint: string }
> = {
  faro: { accent: '#56B4E9', printAccent: '#004B87', tint: '#E5F2FA' },
  muelle: { accent: '#F0883E', printAccent: '#B84A00', tint: '#FDEFE4' },
  jardines: { accent: '#2CD4A4', printAccent: '#007A60', tint: '#E3F6F1' },
  taller: { accent: '#A882E0', printAccent: '#6C3BA8', tint: '#F2ECFA' },
  mercado: { accent: '#E078B0', printAccent: '#A8266E', tint: '#FAECF4' },
};

export function getDistrictAccents(
  districtId: DistrictId,
  paletteMode: PaletteMode = 'standard'
): { accent: string; printAccent: string; tint: string } {
  return paletteMode === 'colorblind'
    ? COLORBLIND_DISTRICT_ACCENTS[districtId]
    : DISTRICT_ACCENTS[districtId];
}

export const COLORBLIND_EVENT_SEVERITY_COLORS: Record<
  EventoCard['severity'],
  { accent: string; printAccent: string; tint: string }
> = {
  Beneficiosa: { accent: '#2CD4A4', printAccent: '#007A60', tint: '#E3F6F1' },
  Peligrosa: { accent: '#F0883E', printAccent: '#B84A00', tint: '#FDEFE4' },
  Neutral: { accent: '#94A3B8', printAccent: '#475569', tint: '#EEF2F6' },
  Catastrófica: { accent: '#E86A98', printAccent: '#6D1039', tint: '#FCE8EF' },
};

export function getEventSeverityColors(
  severity: EventoCard['severity'],
  paletteMode: PaletteMode = 'standard'
): { accent: string; printAccent: string; tint: string } {
  return paletteMode === 'colorblind'
    ? COLORBLIND_EVENT_SEVERITY_COLORS[severity]
    : EVENT_SEVERITY_COLORS[severity];
}

/**
 * Redundant non-hue frame styling for Event Severity so cards remain
 * clearly distinguishable even in pure black-and-white printing.
 */
export const EVENT_SEVERITY_FRAME_STYLE: Record<
  EventoCard['severity'],
  { strokeWidth: number; dashArray?: string; innerRing?: boolean; marker: string }
> = {
  Beneficiosa: { strokeWidth: 0.72, innerRing: true, marker: '◆' },
  Neutral: { strokeWidth: 0.65, marker: '●' },
  Peligrosa: { strokeWidth: 0.85, dashArray: '2.4,1.2', marker: '▲' },
  Catastrófica: { strokeWidth: 1.15, innerRing: true, marker: '✖' },
};

export const COLORBLIND_GUILD_COLORS: Record<
  string,
  { color: string; printAccent: string; strokeColor: string }
> = {
  carpinteros: { color: '#D55E00', printAccent: '#A64600', strokeColor: '#6E2D00' },
  canteros: { color: '#7B113A', printAccent: '#6D1039', strokeColor: '#480823' },
  fundidores: { color: '#E69F00', printAccent: '#9A6500', strokeColor: '#694400' },
  mercaderes: { color: '#009E73', printAccent: '#006B4E', strokeColor: '#004734' },
  vigias: { color: '#0072B2', printAccent: '#005182', strokeColor: '#003558' },
};

export function getGuildColors(
  guild: Pick<GuildInfo, 'id' | 'color' | 'printAccent' | 'strokeColor'>,
  paletteMode: PaletteMode = 'standard'
): { color: string; printAccent: string; strokeColor: string } {
  if (paletteMode === 'colorblind' && COLORBLIND_GUILD_COLORS[guild.id]) {
    return COLORBLIND_GUILD_COLORS[guild.id];
  }
  return {
    color: guild.color,
    printAccent: guild.printAccent,
    strokeColor: guild.strokeColor,
  };
}
