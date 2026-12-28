import React from 'react';
import { BoardTheme } from '../../data/willowmereBoardData';
import {
  COLORBLIND_ICON_BADGE_PALETTES,
  PaletteMode,
} from '../../data/accessibilityPalette';
import { usePaletteMode } from '../accessibility/PaletteContext';

export type IconCategory =
  | 'resource'
  | 'value'
  | 'defense'
  | 'hazard'
  | 'timing'
  | 'theme';

export type IconContour =
  | 'hexagon'
  | 'diamond'
  | 'shield'
  | 'octagon'
  | 'circle'
  | 'arch';

export interface CategoryBadgeStyle {
  bg: string;
  border: string;
  glyph: string;
  glyphAlt: string;
}

export interface IconCategoryMeta {
  category: IconCategory;
  contour: IconContour;
  shapeLabel: string;
  title: string;
  summary: string;
  sampleTokens: string[];
}

export const ICON_CATEGORY_ORDER: IconCategory[] = [
  'resource',
  'value',
  'defense',
  'hazard',
  'timing',
  'theme',
];

export const ICON_CATEGORY_META: Record<IconCategory, IconCategoryMeta> = {
  resource: {
    category: 'resource',
    contour: 'hexagon',
    shapeLabel: 'Hexágono',
    title: 'Recursos',
    summary: 'Costes y suministros',
    sampleTokens: ['🪵', '🪸', '⚙️'],
  },
  value: {
    category: 'value',
    contour: 'diamond',
    shapeLabel: 'Rombo',
    title: 'Valor / Puntos',
    summary: 'Renombre y Calidez',
    sampleTokens: ['🏆', '⭐'],
  },
  defense: {
    category: 'defense',
    contour: 'shield',
    shapeLabel: 'Escudo',
    title: 'Defensa / Obras',
    summary: 'Protección y edificios',
    sampleTokens: ['🛡️', '🏛️', '🧩'],
  },
  hazard: {
    category: 'hazard',
    contour: 'octagon',
    shapeLabel: 'Octágono',
    title: 'Peligro / Marea',
    summary: 'Inundación y tormenta',
    sampleTokens: ['🌊', '📈', '🌩️'],
  },
  timing: {
    category: 'timing',
    contour: 'circle',
    shapeLabel: 'Círculo',
    title: 'Tiempo / Efecto',
    summary: 'Frecuencia y reglas',
    sampleTokens: ['🔄', '💥', '⌛'],
  },
  theme: {
    category: 'theme',
    contour: 'arch',
    shapeLabel: 'Estandarte',
    title: 'Distritos / Clima',
    summary: 'Lugares y estaciones',
    sampleTokens: ['⚓', '🧺', '🌸'],
  },
};

export const ICON_BADGE_PALETTES: Record<
  BoardTheme,
  Record<IconCategory, CategoryBadgeStyle>
> = {
  print: {
    resource: {
      bg: '#FEF3C7',
      border: '#B45309',
      glyph: '#78350F',
      glyphAlt: '#B45309',
    },
    value: {
      bg: '#FEF9C3',
      border: '#A16207',
      glyph: '#854D0E',
      glyphAlt: '#CA8A04',
    },
    defense: {
      bg: '#ECFDF5',
      border: '#047857',
      glyph: '#065F46',
      glyphAlt: '#0D9488',
    },
    hazard: {
      bg: '#FEE2E2',
      border: '#B91C1C',
      glyph: '#991B1B',
      glyphAlt: '#DC2626',
    },
    timing: {
      bg: '#EFF6FF',
      border: '#1D4E78',
      glyph: '#1E3A8A',
      glyphAlt: '#0284C7',
    },
    theme: {
      bg: '#F1F5F9',
      border: '#475569',
      glyph: '#1E293B',
      glyphAlt: '#334155',
    },
  },
  blueprint: {
    resource: {
      bg: '#2A1F0B',
      border: '#F59E0B',
      glyph: '#FCD34D',
      glyphAlt: '#FBBF24',
    },
    value: {
      bg: '#27240A',
      border: '#FACC15',
      glyph: '#FEF08A',
      glyphAlt: '#FDE047',
    },
    defense: {
      bg: '#062820',
      border: '#34D399',
      glyph: '#A7F3D0',
      glyphAlt: '#6EE7B7',
    },
    hazard: {
      bg: '#2E1216',
      border: '#F87171',
      glyph: '#FECACA',
      glyphAlt: '#FCA5A5',
    },
    timing: {
      bg: '#0D253D',
      border: '#60A5FA',
      glyph: '#BFDBFE',
      glyphAlt: '#7DD3FC',
    },
    theme: {
      bg: '#162436',
      border: '#94A3B8',
      glyph: '#E2E8F0',
      glyphAlt: '#CBD5E1',
    },
  },
};

export interface VectorIconSpec {
  id: string;
  label: string;
  category: IconCategory;
  render: (
    s: CategoryBadgeStyle,
    theme: BoardTheme,
    paletteMode?: PaletteMode
  ) => React.ReactNode;
}

export function normalizeIconToken(raw: string): string {
  return (raw || '').replace(/[\uFE0E\uFE0F]/g, '').trim();
}

const pick = (theme: BoardTheme, printHex: string, bpHex: string) =>
  theme === 'blueprint' ? bpHex : printHex;

const ink = (
  t: BoardTheme,
  m: PaletteMode | undefined,
  stdPrint: string,
  stdBp: string,
  cbColor: string
) => (m === 'colorblind' ? cbColor : pick(t, stdPrint, stdBp));

const ICON_REGISTRY_RAW: Record<string, VectorIconSpec> = {
  // ------------------------------------------------------------------
  // 1. RESOURCES (Warm Amber-Sand badge)
  // ------------------------------------------------------------------
  '🪵': {
    id: 'wood',
    label: 'Madera',
    category: 'resource',
    render: (s, t, m) => {
      const dark = ink(t, m, '#78350F', '#D97706', s.glyph);
      const mid = ink(t, m, '#92400E', '#F59E0B', s.glyphAlt);
      const end = ink(t, m, '#FDE68A', '#451A03', s.bg);
      const ring = ink(t, m, '#78350F', '#FCD34D', s.glyph);
      return (
        <g>
          {/* Cylinder log */}
          <path
            d="M4.2 11.0 L16.2 7.0 C19.0 6.6 20.8 9.2 20.5 12.2 C20.3 15.0 18.8 16.7 16.6 17.2 L5.8 20.2 Z"
            fill={mid}
            stroke={dark}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          {/* Small top branch stub */}
          <path
            d="M11 8.8 L10 5.2 C10 4.6 11.8 4.2 12.3 4.8 L13.5 8.1"
            fill={mid}
            stroke={dark}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Cut end face with single crisp inner ring */}
          <ellipse
            cx="6.3"
            cy="15.4"
            rx="3.3"
            ry="4.7"
            transform="rotate(-14 6.3 15.4)"
            fill={end}
            stroke={dark}
            strokeWidth="1.45"
          />
          <ellipse
            cx="6.3"
            cy="15.4"
            rx="1.35"
            ry="2.0"
            transform="rotate(-14 6.3 15.4)"
            fill="none"
            stroke={ring}
            strokeWidth="1.35"
          />
        </g>
      );
    },
  },
  '🪸': {
    id: 'coral',
    label: 'Coral',
    category: 'resource',
    render: (s, t, m) => {
      // Warm reef rose-coral in standard print so it separates from alert crimson hazards
      const main = ink(t, m, '#B83B5E', '#FB7185', s.border);
      const hi = ink(t, m, '#E06C88', '#FDA4AF', s.glyphAlt);
      const base = ink(t, m, '#7F2340', '#F43F5E', s.glyph);
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.5 20 H18.5" stroke={base} strokeWidth="2.2" />
          <path
            d="M12 19.5 V11.0 M12 14.8 L7.6 11.2 V7.4 M7.6 10.4 L5.2 8.8 M12 13.4 L16.8 9.8 V6.4 M16.8 9.2 L19.2 8.0 M12 11.0 L10.2 6.8 M12 11.0 L13.8 5.4"
            fill="none"
            stroke={main}
            strokeWidth="2.45"
          />
          <circle cx="5.2" cy="8.7" r="1.05" fill={hi} />
          <circle cx="7.6" cy="7.2" r="1.05" fill={hi} />
          <circle cx="10.2" cy="6.6" r="1.05" fill={hi} />
          <circle cx="13.8" cy="5.2" r="1.05" fill={hi} />
          <circle cx="16.8" cy="6.2" r="1.05" fill={hi} />
          <circle cx="19.2" cy="7.9" r="1.05" fill={hi} />
        </g>
      );
    },
  },
  '⚙': {
    id: 'brass',
    label: 'Latón',
    category: 'resource',
    render: (s, t, m) => {
      const body = ink(t, m, '#B45309', '#FBBF24', s.glyphAlt);
      const stroke = ink(t, m, '#78350F', '#FEF3C7', s.glyph);
      const hole = ink(t, m, '#FEF3C7', '#2A1F0B', s.bg);
      return (
        <g>
          {/* 8 chunky trapezoidal gear teeth for crisp low-DPI print legibility */}
          <path
            d="M10.0 2.6 H14.0 L14.6 5.4 C15.2 5.6 15.8 5.9 16.4 6.2 L18.8 4.6 L21.4 7.2 L19.8 9.6 C20.1 10.2 20.4 10.8 20.6 11.4 L23.0 12.0 V16.0 L20.6 16.6 C20.4 17.2 20.1 17.8 19.8 18.4 L21.4 20.8 L18.8 23.4 L16.4 21.8 C15.8 22.1 15.2 22.4 14.6 22.6 L14.0 25.0 H10.0 L9.4 22.6 C8.8 22.4 8.2 22.1 7.6 21.8 L5.2 23.4 L2.6 20.8 L4.2 18.4 C3.9 17.8 3.6 17.2 3.4 16.6 L1.0 16.0 V12.0 L3.4 11.4 C3.6 10.8 3.9 10.2 4.2 9.6 L2.6 7.2 L5.2 4.6 L7.6 6.2 C8.2 5.9 8.8 5.6 9.4 5.4 Z"
            transform="translate(1.44, -0.32) scale(0.88)"
            fill={body}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3.9" fill={hole} stroke={stroke} strokeWidth="1.45" />
          <circle cx="12" cy="12" r="1.45" fill={stroke} />
        </g>
      );
    },
  },

  // ------------------------------------------------------------------
  // 2. VALUE & WARMTH (Soft Gold badge)
  // ------------------------------------------------------------------
  '🏆': {
    id: 'renown',
    label: 'Renombre',
    category: 'value',
    render: (s, t, m) => {
      const fill = ink(t, m, '#D97706', '#FACC15', s.border);
      const stroke = ink(t, m, '#713F12', '#FEF9C3', s.glyph);
      return (
        <g stroke={stroke} strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round">
          <path d="M7.5 5.4 H4.6 C4.4 9.0 5.9 11.0 8.3 11.4" fill="none" strokeWidth="1.8" />
          <path d="M16.5 5.4 H19.4 C19.6 9.0 18.1 11.0 15.7 11.4" fill="none" strokeWidth="1.8" />
          <path d="M7.2 4.2 H16.8 V9.4 C16.8 12.4 14.7 14.4 12 14.4 C9.3 14.4 7.2 12.4 7.2 9.4 Z" fill={fill} />
          <rect x="10.6" y="14.4" width="2.8" height="3.2" fill={fill} />
          <path d="M7.4 19.6 H16.6 L15.6 17.5 H8.4 Z" fill={stroke} />
        </g>
      );
    },
  },
  '⭐': {
    id: 'warmth',
    label: 'Calidez',
    category: 'value',
    render: (s, t, m) => {
      const fill = ink(t, m, '#EA580C', '#FDE047', s.border);
      const stroke = ink(t, m, '#7C2D12', '#FEF9C3', s.glyph);
      return (
        <polygon
          points="12,3.1 14.7,8.7 20.8,9.4 16.2,13.6 17.5,19.8 12,16.7 6.5,19.8 7.8,13.6 3.2,9.4 9.3,8.7"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
      );
    },
  },

  // ------------------------------------------------------------------
  // 3. DEFENSE & STRUCTURES (Soft Emerald-Sage badge)
  // ------------------------------------------------------------------
  '🛡': {
    id: 'shield',
    label: 'Defensa',
    category: 'defense',
    render: (s, t, m) => {
      const left = ink(t, m, '#047857', '#34D399', s.border);
      const right = ink(t, m, '#065F46', '#10B981', s.glyphAlt);
      const stroke = ink(t, m, '#064E3B', '#ECFDF5', s.glyph);
      const cross = ink(t, m, '#ECFDF5', '#062820', s.bg);
      return (
        <g>
          <path
            d="M12 3.0 L19.6 5.8 V11.4 C19.6 16.2 16.4 19.4 12 21.2 C7.6 19.4 4.4 16.2 4.4 11.4 V5.8 Z"
            fill={left}
            stroke={stroke}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M12 3.0 L19.6 5.8 V11.4 C19.6 16.2 16.4 19.4 12 21.2 Z"
            fill={right}
          />
          <path
            d="M12 6.8 V17.2 M8.4 10.6 H15.6"
            stroke={cross}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      );
    },
  },
  '🏛': {
    id: 'monument',
    label: 'Monumento',
    category: 'defense',
    render: (s, t, m) => {
      const fill = ink(t, m, '#0F766E', '#5EEAD4', s.glyphAlt);
      const stroke = ink(t, m, '#134E4A', '#ECFDF5', s.glyph);
      return (
        <g fill={fill} stroke={stroke} strokeWidth="1.35" strokeLinejoin="round">
          <polygon points="12,3.2 3.2,8.4 20.8,8.4" />
          <rect x="4.6" y="8.4" width="14.8" height="2.0" />
          <rect x="5.4" y="10.4" width="2.7" height="6.8" />
          <rect x="10.65" y="10.4" width="2.7" height="6.8" />
          <rect x="15.9" y="10.4" width="2.7" height="6.8" />
          <rect x="3.2" y="17.2" width="17.6" height="2.9" />
        </g>
      );
    },
  },
  '🧩': {
    id: 'district_card',
    label: 'Carta de Distrito',
    category: 'defense',
    render: (s, t, m) => {
      const fill = ink(t, m, '#0D9488', '#2DD4BF', s.border);
      const stroke = ink(t, m, '#115E59', '#ECFDF5', s.glyph);
      return (
        <path
          d="M5.2 8.2 H9.2 C9.0 6.2 10.4 4.8 12.0 4.8 C13.6 4.8 15.0 6.2 14.8 8.2 H18.8 V12.2 C16.8 12.0 15.4 13.3 15.4 14.9 C15.4 16.5 16.8 17.8 18.8 17.6 V19.8 H5.2 V15.4 C7.1 15.6 8.3 14.4 8.3 13.0 C8.3 11.6 7.1 10.4 5.2 10.6 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
      );
    },
  },
  '📐': {
    id: 'blueprint',
    label: 'Plano',
    category: 'defense',
    render: (s, t, m) => {
      const fill = ink(t, m, '#1D4E78', '#38BDF8', s.border);
      const stroke = ink(t, m, '#0F2942', '#E0F2FE', s.glyph);
      const cut = ink(t, m, '#ECFDF5', '#062820', s.bg);
      return (
        <g>
          <polygon
            points="4.2,19.4 4.2,4.4 19.8,19.4"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <polygon points="7.5,16.2 7.5,11.6 12.2,16.2" fill={cut} />
          <path d="M4.2 8.8 H6.4 M4.2 12.2 H6.4 M4.2 15.6 H6.4" stroke={cut} strokeWidth="1.4" />
        </g>
      );
    },
  },
  '🧱': {
    id: 'brick',
    label: 'Mampostería',
    category: 'defense',
    render: (s, t, m) => {
      // Simplified 5-block staggered masonry with wide 1.6-unit mortar channels
      // Eliminates vanishing 0.6 hairlines and syncs to Okabe-Ito defense hues in CB mode
      const fill = ink(t, m, '#9A3412', '#F97316', s.glyphAlt);
      const stroke = ink(t, m, '#431407', '#FFEDD5', s.glyph);
      return (
        <g fill={fill} stroke={stroke} strokeWidth="1.35" strokeLinejoin="round">
          <rect x="2.8" y="5.4" width="8.4" height="5.6" rx="0.6" />
          <rect x="12.8" y="5.4" width="8.4" height="5.6" rx="0.6" />
          <rect x="2.8" y="12.8" width="4.8" height="5.6" rx="0.6" />
          <rect x="9.2" y="12.8" width="5.6" height="5.6" rx="0.6" />
          <rect x="16.4" y="12.8" width="4.8" height="5.6" rx="0.6" />
        </g>
      );
    },
  },
  '🛠': {
    id: 'tools',
    label: 'Reparar',
    category: 'defense',
    render: (s, t, m) => {
      const c = ink(t, m, '#065F46', '#6EE7B7', s.glyph);
      const c2 = ink(t, m, '#0F766E', '#A7F3D0', s.glyphAlt);
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Wrench */}
          <path d="M5.6 18.6 L14.4 9.8" stroke={c} strokeWidth="3.0" />
          <path
            d="M16.2 4.6 C14.6 4.4 13.4 5.8 14.0 7.6 L16.2 5.8 L18.2 7.8 L16.4 10.0 C18.2 10.6 19.6 9.4 19.4 7.8"
            fill="none"
            stroke={c}
            strokeWidth="2.0"
          />
          {/* Hammer */}
          <path d="M18.4 18.6 L9.0 9.2" stroke={c2} strokeWidth="2.6" />
          <path d="M5.2 10.2 L10.2 5.2 L12.4 7.4 L7.4 12.4 Z" fill={c} stroke={c} strokeWidth="1.4" />
        </g>
      );
    },
  },
  '🚰': {
    id: 'pump',
    label: 'Casa de Bombas',
    category: 'defense',
    render: (s, t, m) => {
      const pipe = ink(t, m, '#065F46', '#6EE7B7', s.glyph);
      const drop = ink(t, m, '#0284C7', '#38BDF8', s.border);
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M4.2 9.4 H13.8 C16.0 9.4 17.6 10.8 17.6 13.0 V14.6 H14.8 V12.6 H4.2 Z"
            fill={pipe}
            stroke={pipe}
            strokeWidth="1.4"
          />
          <path d="M9.6 9.4 V5.6 M6.6 5.6 H12.6" stroke={pipe} strokeWidth="2.3" />
          <path
            d="M16.2 15.4 C16.2 15.4 19.2 18.8 19.2 20.0 C19.2 21.5 17.9 22.1 16.2 22.1 C14.5 22.1 13.2 21.5 13.2 20.0 C13.2 18.8 16.2 15.4 16.2 15.4 Z"
            fill={drop}
            transform="translate(0,-1)"
          />
        </g>
      );
    },
  },
  '🏰': {
    id: 'fortify',
    label: 'Fortificar',
    category: 'defense',
    render: (s, t, m) => {
      const fill = ink(t, m, '#047857', '#34D399', s.glyphAlt);
      const stroke = ink(t, m, '#064E3B', '#ECFDF5', s.glyph);
      const gate = ink(t, m, '#ECFDF5', '#062820', s.bg);
      return (
        <g>
          <path
            d="M4.2 5.4 H7.4 V8.2 H9.8 V5.4 H14.2 V8.2 H16.6 V5.4 H19.8 V19.6 H4.2 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M9.5 19.6 V14.8 C9.5 13.2 14.5 13.2 14.5 14.8 V19.6 Z" fill={gate} />
          <rect x="7.0" y="10.0" width="2.1" height="2.4" fill={gate} />
          <rect x="14.9" y="10.0" width="2.1" height="2.4" fill={gate} />
        </g>
      );
    },
  },
  '⛺': {
    id: 'guild_hall',
    label: 'Sede de Gremio',
    category: 'defense',
    render: (s, t, m) => {
      const fill = ink(t, m, '#0F766E', '#2DD4BF', s.border);
      const stroke = ink(t, m, '#134E4A', '#ECFDF5', s.glyph);
      const door = ink(t, m, '#ECFDF5', '#062820', s.bg);
      return (
        <g stroke={stroke} strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round">
          <path d="M9.4 4.2 L14.6 8.6 M14.6 4.2 L9.4 8.6" strokeWidth="1.65" />
          <polygon points="12,6.4 3.4,19.4 20.6,19.4" fill={fill} />
          <polygon points="12,12.2 8.2,19.4 15.8,19.4" fill={door} />
        </g>
      );
    },
  },

  // ------------------------------------------------------------------
  // 4. HAZARD, TIDE & STORM (Soft Alert Rose badge)
  // ------------------------------------------------------------------
  '🌊': {
    id: 'flood',
    label: 'Inundación',
    category: 'hazard',
    render: (s, t, m) => {
      const wave = ink(t, m, '#B91C1C', '#F87171', s.border);
      const stroke = ink(t, m, '#7F1D1D', '#FECACA', s.glyph);
      const foam = ink(t, m, '#FFFFFF', '#2E1216', s.bg);
      return (
        <g>
          <path
            d="M3.0 16.0 C5.6 10.6 9.8 6.4 15.6 6.4 C17.6 6.4 18.8 7.4 18.6 8.8 C16.0 8.2 14.0 9.6 14.6 11.4 C15.2 13.0 18.0 13.6 21.0 12.6 L21.0 19.2 H3.0 Z"
            fill={wave}
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M4.8 16.8 C7.8 15.5 10.8 18.1 13.8 16.8 C16.2 15.7 18.0 16.7 19.6 16.4"
            fill="none"
            stroke={foam}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </g>
      );
    },
  },
  '📈': {
    id: 'tide_shift',
    label: 'Marea',
    category: 'hazard',
    render: (s, t, m) => {
      const line = ink(t, m, '#991B1B', '#FCA5A5', s.glyph);
      const grid = ink(t, m, '#FCA5A5', '#7F1D1D', s.glyphAlt);
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.0 4.6 V19.4 H20.0" fill="none" stroke={grid} strokeWidth="1.65" />
          <polyline
            points="6.2,16.4 10.4,12.2 13.4,14.2 18.4,7.6"
            fill="none"
            stroke={line}
            strokeWidth="2.4"
          />
          <polyline
            points="14.4,7.4 18.8,7.4 18.6,11.8"
            fill="none"
            stroke={line}
            strokeWidth="2.2"
          />
        </g>
      );
    },
  },
  '🌩': {
    id: 'storm',
    label: 'Tormenta',
    category: 'hazard',
    render: (s, t, m) => {
      // Larger storm cloud (~65% height) + background halo behind bolt to separate from ⚡
      const cloud = ink(t, m, '#7F1D1D', '#FCA5A5', s.glyph);
      const cloudStroke = ink(t, m, '#450A0A', '#FEE2E2', s.glyph);
      const bolt = ink(t, m, '#F59E0B', '#FDE047', s.border);
      const halo = s.bg;
      return (
        <g strokeLinejoin="round">
          <path
            d="M6.8 14.4 H17.8 C20.0 14.4 21.4 12.8 21.4 10.8 C21.4 9.0 20.0 7.4 18.0 7.2 C17.4 4.6 15.2 2.8 12.4 2.8 C9.4 2.8 7.0 5.0 6.8 7.8 C4.6 8.0 2.8 9.6 2.8 11.4 C2.8 13.2 4.6 14.4 6.8 14.4 Z"
            fill={cloud}
            stroke={cloudStroke}
            strokeWidth="1.35"
          />
          <polygon
            points="12.9,11.6 9.2,16.8 12.0,16.8 10.4,21.4 15.8,15.2 12.9,15.2"
            fill={halo}
            stroke={halo}
            strokeWidth="2.4"
          />
          <polygon
            points="12.9,11.6 9.2,16.8 12.0,16.8 10.4,21.4 15.8,15.2 12.9,15.2"
            fill={bolt}
            stroke={cloudStroke}
            strokeWidth="1.35"
          />
        </g>
      );
    },
  },

  // ------------------------------------------------------------------
  // 5. TIMING & TRIGGERS (Soft River-Blue badge)
  // ------------------------------------------------------------------
  '🔄': {
    id: 'cycle',
    label: 'Por ronda',
    category: 'timing',
    render: (s, t, m) => {
      const c = ink(t, m, '#1D4E78', '#7DD3FC', s.glyph);
      return (
        <g fill="none" stroke={c} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18.4 10.2 A6.8 6.8 0 0 0 6.4 8.2" />
          <polyline points="18.8,5.8 18.6,10.4 14.0,10.0" />
          <path d="M5.6 13.8 A6.8 6.8 0 0 0 17.6 15.8" />
          <polyline points="5.2,18.2 5.4,13.6 10.0,14.0" />
        </g>
      );
    },
  },
  '♾': {
    id: 'passive',
    label: 'Pasiva',
    category: 'timing',
    render: (s, t, m) => {
      const c = ink(t, m, '#1E3A8A', '#93C5FD', s.glyph);
      return (
        <path
          d="M12 12 C9.8 7.8 4.0 7.8 4.0 12 C4.0 16.2 9.8 16.2 12 12 C14.2 7.8 20.0 7.8 20.0 12 C20.0 16.2 14.2 16.2 12 12 Z"
          fill="none"
          stroke={c}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      );
    },
  },
  '💥': {
    id: 'immediate',
    label: 'Inmediato',
    category: 'timing',
    render: (s, t, m) => {
      // Crisp 8-point burst replacing noisy 16-vertex silhouette
      const fill = ink(t, m, '#0284C7', '#38BDF8', s.border);
      const stroke = ink(t, m, '#1E3A8A', '#EFF6FF', s.glyph);
      return (
        <polygon
          points="12,2.6 14.7,8.5 21.0,6.2 17.6,11.6 21.4,17.0 15.0,16.4 12,21.6 9.0,16.4 2.6,17.0 6.4,11.6 3.0,6.2 9.3,8.5"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      );
    },
  },
  '⌛': {
    id: 'end_game',
    label: 'Fin de partida',
    category: 'timing',
    render: (s, t, m) => {
      const stroke = ink(t, m, '#1E3A8A', '#BFDBFE', s.glyph);
      const sand = ink(t, m, '#0284C7', '#38BDF8', s.border);
      return (
        <g stroke={stroke} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <line x1="6.2" y1="4.0" x2="17.8" y2="4.0" strokeWidth="2.2" />
          <line x1="6.2" y1="20.0" x2="17.8" y2="20.0" strokeWidth="2.2" />
          <path d="M7.6 4.4 C7.6 9.6 10.4 10.8 12.0 12.0 C13.6 10.8 16.4 9.6 16.4 4.4 Z" fill="none" />
          <path d="M7.6 19.6 C7.6 14.4 10.4 13.2 12.0 12.0 C13.6 13.2 16.4 14.4 16.4 19.6 Z" fill="none" />
          <polygon points="9.2,6.4 14.8,6.4 12,10.6" fill={sand} stroke="none" />
          <polygon points="8.6,19.2 15.4,19.2 12,14.8" fill={sand} stroke="none" />
        </g>
      );
    },
  },
  '⚡': {
    id: 'quick',
    label: 'Acción rápida',
    category: 'timing',
    render: (s, t, m) => {
      // Strictly timing blue/cyan (never yellow) + speed ticks to separate from 🌩 storm
      const fill = ink(t, m, '#0284C7', '#38BDF8', s.border);
      const stroke = ink(t, m, '#1E3A8A', '#EFF6FF', s.glyph);
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <line x1="3.4" y1="8.6" x2="6.8" y2="8.6" stroke={stroke} strokeWidth="1.65" />
          <line x1="2.8" y1="12.6" x2="5.6" y2="12.6" stroke={stroke} strokeWidth="1.65" />
          <polygon
            points="15.0,2.8 7.8,13.2 12.8,13.2 11.2,21.2 19.6,10.2 14.2,10.2"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.4"
          />
        </g>
      );
    },
  },
  '🎴': {
    id: 'deck',
    label: 'Mazo',
    category: 'timing',
    render: (s, t, m) => {
      const back = ink(t, m, '#93C5FD', '#1E3A8A', s.glyphAlt);
      const front = ink(t, m, '#1D4E78', '#60A5FA', s.border);
      const stroke = ink(t, m, '#1E3A8A', '#EFF6FF', s.glyph);
      const dot = ink(t, m, '#EFF6FF', '#0D253D', s.bg);
      return (
        <g stroke={stroke} strokeWidth="1.4" strokeLinejoin="round">
          <rect x="4.6" y="4.8" width="10.2" height="14.2" rx="1.2" transform="rotate(-10 9.7 11.9)" fill={back} />
          <rect x="9.0" y="5.0" width="10.2" height="14.2" rx="1.2" transform="rotate(6 14.1 12.1)" fill={front} />
          <circle cx="14.1" cy="12.1" r="2.3" fill={dot} stroke="none" />
        </g>
      );
    },
  },
  '👥': {
    id: 'partners',
    label: 'Socios',
    category: 'timing',
    render: (s, t, m) => {
      const front = ink(t, m, '#1D4E78', '#93C5FD', s.glyph);
      const back = ink(t, m, '#0284C7', '#38BDF8', s.glyphAlt);
      const stroke = ink(t, m, '#EFF6FF', '#0D253D', s.bg);
      return (
        <g>
          <circle cx="15.6" cy="9.2" r="2.9" fill={back} />
          <path d="M11.6 18.8 C11.6 15.2 13.4 13.4 15.6 13.4 C17.8 13.4 20.0 15.2 20.0 18.8 Z" fill={back} />
          <circle cx="9.2" cy="8.4" r="3.3" fill={front} stroke={stroke} strokeWidth="1.35" />
          <path
            d="M4.0 19.2 C4.0 14.6 6.2 12.8 9.2 12.8 C12.2 12.8 14.6 14.6 14.6 19.2 Z"
            fill={front}
            stroke={stroke}
            strokeWidth="1.35"
          />
        </g>
      );
    },
  },

  // ------------------------------------------------------------------
  // 6. DISTRICTS, GUILDS & SEASONS (Soft Slate-Mist badge)
  // ------------------------------------------------------------------
  '🗼': {
    id: 'lighthouse',
    label: 'Faro',
    category: 'theme',
    render: (s, t, m) => {
      const body = ink(t, m, '#334155', '#CBD5E1', s.glyph);
      const stripe = ink(t, m, '#B91C1C', '#F87171', s.border);
      const ray = ink(t, m, '#D97706', '#FDE047', s.glyphAlt);
      return (
        <g strokeLinejoin="round">
          <path d="M4.0 6.6 L8.6 7.4 M20.0 6.6 L15.4 7.4" stroke={ray} strokeWidth="1.7" strokeLinecap="round" />
          <polygon points="12,3.0 9.2,5.4 14.8,5.4" fill={stripe} />
          <rect x="9.5" y="5.4" width="5.0" height="3.2" fill={ray} stroke={body} strokeWidth="1.35" />
          <polygon points="9.1,8.6 14.9,8.6 16.5,20.0 7.5,20.0" fill={body} />
          <polygon points="8.6,12.4 15.4,12.4 15.8,15.6 8.2,15.6" fill={stripe} />
          <rect x="6.0" y="19.6" width="12.0" height="1.8" fill={body} />
        </g>
      );
    },
  },
  '⚓': {
    id: 'anchor',
    label: 'Muelle',
    category: 'theme',
    render: (s, t, m) => {
      const c = ink(t, m, '#1E293B', '#E2E8F0', s.glyph);
      return (
        <g fill="none" stroke={c} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="5.6" r="2.1" />
          <line x1="12" y1="7.7" x2="12" y2="19.2" />
          <line x1="8.2" y1="10.4" x2="15.8" y2="10.4" />
          <path d="M5.4 14.8 C5.4 18.2 8.2 19.6 12 19.6 C15.8 19.6 18.6 18.2 18.6 14.8" />
          <polyline points="3.8,16.4 5.4,14.6 7.4,16.4" />
          <polyline points="16.6,16.4 18.6,14.6 20.2,16.4" />
        </g>
      );
    },
  },
  '🧺': {
    id: 'basket',
    label: 'Recolectar',
    category: 'theme',
    render: (s, t, m) => {
      // Rounded dome handle to clearly separate from boxy flat-roof 🏪 shop
      const body = ink(t, m, '#92400E', '#FBBF24', s.glyphAlt);
      const stroke = ink(t, m, '#451A03', '#FEF3C7', s.glyph);
      const weave = ink(t, m, '#FDE68A', '#451A03', s.bg);
      return (
        <g stroke={stroke} strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7.0 11.4 C7.0 4.4 17.0 4.4 17.0 11.4" fill="none" strokeWidth="1.85" />
          <polygon points="4.0,11.4 20.0,11.4 17.6,19.4 6.4,19.4" fill={body} />
          <line x1="5.0" y1="15.4" x2="19.0" y2="15.4" stroke={weave} strokeWidth="1.4" />
        </g>
      );
    },
  },
  '🌿': {
    id: 'meadow',
    label: 'Jardín',
    category: 'theme',
    render: (s, t, m) => {
      // Arched twin-leaf sprig + small top bud (distinct silhouette from maple 🍂)
      const c = ink(t, m, '#15803D', '#4ADE80', s.glyphAlt);
      const stem = ink(t, m, '#14532D', '#BBF7D0', s.glyph);
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20.2 C12 14.8 12 10.6 12 5.4" fill="none" stroke={stem} strokeWidth="2.0" />
          <path d="M12 15.2 C6.4 15.0 4.4 11.4 6.4 8.6 C9.8 8.8 12 11.4 12 15.2 Z" fill={c} stroke={stem} strokeWidth="1.35" />
          <path d="M12 13.0 C17.6 12.8 19.6 9.2 17.6 6.4 C14.2 6.6 12 9.2 12 13.0 Z" fill={c} stroke={stem} strokeWidth="1.35" />
          <circle cx="12" cy="4.8" r="1.8" fill={stem} />
        </g>
      );
    },
  },
  '🪚': {
    id: 'saw',
    label: 'Taller de Latón',
    category: 'theme',
    render: (s, t, m) => {
      const blade = ink(t, m, '#475569', '#CBD5E1', s.glyphAlt);
      const bladeStroke = ink(t, m, '#1E293B', '#F8FAFC', s.glyph);
      const handle = ink(t, m, '#92400E', '#F59E0B', s.glyph);
      const handleStroke = ink(t, m, '#451A03', '#FEF3C7', s.glyph);
      return (
        <g strokeLinejoin="round">
          <path
            d="M4.0 12.2 L16.2 6.8 L17.4 10.2 L15.4 11.2 L14.2 10.2 L13.0 12.0 L11.6 11.0 L10.2 13.0 L8.8 12.0 L7.4 14.0 L5.6 14.6 Z"
            fill={blade}
            stroke={bladeStroke}
            strokeWidth="1.35"
          />
          <path
            d="M15.6 6.2 L19.4 4.8 C20.8 4.8 21.2 6.2 20.8 8.2 L19.6 10.8 C18.8 11.8 17.2 11.4 16.6 10.0 Z"
            fill={handle}
            stroke={handleStroke}
            strokeWidth="1.35"
          />
        </g>
      );
    },
  },
  '🏪': {
    id: 'shop',
    label: 'Mercado de Zarzas',
    category: 'theme',
    render: (s, t, m) => {
      const roof = ink(t, m, '#B91C1C', '#F87171', s.glyph);
      const wall = ink(t, m, '#334155', '#CBD5E1', s.glyphAlt);
      const win = ink(t, m, '#F1F5F9', '#162436', s.bg);
      return (
        <g strokeLinejoin="round">
          <rect x="4.6" y="10.4" width="14.8" height="9.2" fill={wall} />
          <polygon points="3.0,10.4 5.2,4.6 18.8,4.6 21.0,10.4" fill={roof} />
          <path d="M9.4 4.6 L8.6 10.4 M14.6 4.6 L15.4 10.4" stroke={win} strokeWidth="1.45" />
          <rect x="10.0" y="13.2" width="4.0" height="6.4" fill={win} />
          <rect x="6.2" y="12.6" width="2.4" height="2.6" fill={win} />
          <rect x="15.4" y="12.6" width="2.4" height="2.6" fill={win} />
        </g>
      );
    },
  },
  '🗺': {
    id: 'map',
    label: 'Investigar',
    category: 'theme',
    render: (s, t, m) => {
      const p1 = ink(t, m, '#CBD5E1', '#334155', s.bg);
      const p2 = ink(t, m, '#94A3B8', '#475569', s.glyphAlt);
      const stroke = ink(t, m, '#1E293B', '#E2E8F0', s.glyph);
      const route = ink(t, m, '#B91C1C', '#F87171', s.glyph);
      return (
        <g strokeLinejoin="round">
          <polygon points="3.6,6.4 9.2,4.4 9.2,17.8 3.6,19.8" fill={p1} stroke={stroke} strokeWidth="1.35" />
          <polygon points="9.2,4.4 14.8,6.4 14.8,19.8 9.2,17.8" fill={p2} stroke={stroke} strokeWidth="1.35" />
          <polygon points="14.8,6.4 20.4,4.4 20.4,17.8 14.8,19.8" fill={p1} stroke={stroke} strokeWidth="1.35" />
          <path d="M5.8 14.8 Q9.8 9.6 13.8 12.6 T18.4 9.4" fill="none" stroke={route} strokeWidth="1.75" strokeDasharray="2.4 1.5" />
        </g>
      );
    },
  },
  '⚖': {
    id: 'scales',
    label: 'Comerciar',
    category: 'theme',
    render: (s, t, m) => {
      // Weighted balance beam + bold filled pans + wider pedestal to separate from ⚓ anchor
      const c = ink(t, m, '#1E293B', '#E2E8F0', s.glyph);
      const pan = ink(t, m, '#B45309', '#FBBF24', s.glyphAlt);
      return (
        <g stroke={c} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="4.4" x2="12" y2="19.2" />
          <line x1="6.4" y1="19.2" x2="17.6" y2="19.2" strokeWidth="2.3" />
          <line x1="4.4" y1="7.4" x2="19.6" y2="7.4" strokeWidth="2.0" />
          <path d="M5.8 7.4 L2.8 13.6 H8.8 Z" fill={pan} stroke={c} strokeWidth="1.4" />
          <path d="M18.2 7.4 L15.2 13.6 H21.2 Z" fill={pan} stroke={c} strokeWidth="1.4" />
        </g>
      );
    },
  },
  '🏮': {
    id: 'lantern',
    label: 'Farol',
    category: 'theme',
    render: (s, t, m) => {
      const body = ink(t, m, '#DC2626', '#F87171', s.glyphAlt);
      const cap = ink(t, m, '#1E293B', '#E2E8F0', s.glyph);
      const rib = ink(t, m, '#FEF3C7', '#450A0A', s.bg);
      return (
        <g strokeLinejoin="round">
          <line x1="12" y1="2.8" x2="12" y2="5.4" stroke={cap} strokeWidth="1.65" />
          <rect x="8.8" y="5.2" width="6.4" height="2.0" rx="0.6" fill={cap} />
          <ellipse cx="12" cy="12.6" rx="5.8" ry="5.6" fill={body} stroke={cap} strokeWidth="1.4" />
          <path d="M7.0 12.6 H17.0" stroke={rib} strokeWidth="1.4" />
          <rect x="8.8" y="17.8" width="6.4" height="2.0" rx="0.5" fill={cap} />
          <line x1="12" y1="19.8" x2="12" y2="21.8" stroke={cap} strokeWidth="1.9" strokeLinecap="round" />
        </g>
      );
    },
  },
  '🌸': {
    id: 'spring',
    label: 'Primavera',
    category: 'theme',
    render: (s, t, m) => {
      const petal = ink(t, m, '#DB2777', '#F472B6', s.glyphAlt);
      const center = ink(t, m, '#F59E0B', '#FDE047', s.glyph);
      return (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="12"
              cy="7.0"
              rx="3.0"
              ry="4.2"
              fill={petal}
              transform={`rotate(${deg} 12 12)`}
            />
          ))}
          <circle cx="12" cy="12" r="2.8" fill={center} />
        </g>
      );
    },
  },
  '☀': {
    id: 'summer',
    label: 'Verano',
    category: 'theme',
    render: (s, t, m) => {
      const c = ink(t, m, '#D97706', '#FDE047', s.glyph);
      return (
        <g>
          <circle cx="12" cy="12" r="4.8" fill={c} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="12"
              y1="2.6"
              x2="12"
              y2="5.4"
              stroke={c}
              strokeWidth="2.1"
              strokeLinecap="round"
              transform={`rotate(${deg} 12 12)`}
            />
          ))}
        </g>
      );
    },
  },
  '🍂': {
    id: 'autumn',
    label: 'Otoño',
    category: 'theme',
    render: (s, t, m) => {
      // Bold single stem-down oak/maple leaf with thick central vein (distinct from 🌿 sprig)
      const fill = ink(t, m, '#C2410C', '#FB923C', s.glyphAlt);
      const vein = ink(t, m, '#7C2D12', '#431407', s.glyph);
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M12 3.0 L14.8 7.8 L18.6 6.8 L17.0 11.4 L20.6 13.6 L15.8 16.0 L13.0 18.6 V21.0 H11.0 V18.6 L8.2 16.0 L3.4 13.6 L7.0 11.4 L5.4 6.8 L9.2 7.8 Z"
            fill={fill}
            stroke={vein}
            strokeWidth="1.4"
          />
          <line x1="12" y1="8.8" x2="12" y2="18.2" stroke={vein} strokeWidth="1.45" />
        </g>
      );
    },
  },
  '❄': {
    id: 'winter',
    label: 'Invierno',
    category: 'theme',
    render: (s, t, m) => {
      const c = ink(t, m, '#0369A1', '#7DD3FC', s.glyph);
      return (
        <g stroke={c} strokeWidth="1.9" strokeLinecap="round" fill="none">
          {[0, 60, 120].map((deg) => (
            <line key={deg} x1="12" y1="3.4" x2="12" y2="20.6" transform={`rotate(${deg} 12 12)`} />
          ))}
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <polyline
              key={`v-${deg}`}
              points="9.4,6.4 12,8.4 14.6,6.4"
              strokeWidth="1.55"
              transform={`rotate(${deg} 12 12)`}
            />
          ))}
        </g>
      );
    },
  },
};

export function getVectorIconSpec(raw: string): VectorIconSpec | null {
  const norm = normalizeIconToken(raw);
  return ICON_REGISTRY_RAW[norm] || null;
}

export function hasVectorIcon(raw: string): boolean {
  return getVectorIconSpec(raw) !== null;
}

export function getAllRegisteredIconKeys(): string[] {
  return Object.keys(ICON_REGISTRY_RAW);
}

interface ContourPlacement {
  innerScale: number;
  centerX: number; // 0..24
  centerY: number; // 0..24
}

const CONTOUR_PLACEMENT: Record<IconContour, ContourPlacement> = {
  hexagon: { innerScale: 0.62, centerX: 12, centerY: 12 },
  diamond: { innerScale: 0.62, centerX: 12, centerY: 12 },
  shield: { innerScale: 0.61, centerX: 12, centerY: 11.4 },
  octagon: { innerScale: 0.62, centerX: 12, centerY: 12 },
  circle: { innerScale: 0.62, centerX: 12, centerY: 12 },
  arch: { innerScale: 0.62, centerX: 12, centerY: 13.0 },
};

function renderContourShape(
  contour: IconContour,
  fill: string,
  stroke: string,
  strokeWidth24: number
): React.ReactNode {
  const common = {
    fill,
    stroke,
    strokeWidth: strokeWidth24,
    strokeLinejoin: 'round' as const,
  };
  switch (contour) {
    case 'hexagon':
      // Flat-top Eurogame resource tile hexagon (sharpened side points vs circle/octagon)
      return (
        <polygon
          points="6.2,1.2 17.8,1.2 23.4,12 17.8,22.8 6.2,22.8 0.6,12"
          {...common}
        />
      );
    case 'diamond':
      // Crisp chamfered gem / scoring coin rhombus
      return (
        <polygon
          points="12,1.0 23.0,12 12,23.0 1.0,12"
          {...common}
        />
      );
    case 'shield':
      // Heraldic defense crest
      return (
        <path
          d="M12,1.1 L22.1,4.6 V11.7 C22.1,17.0 17.8,20.8 12,23.1 C6.2,20.8 1.9,17.0 1.9,11.7 V4.6 Z"
          {...common}
        />
      );
    case 'octagon':
      // Warning stop-sign octagon (crisper flatter bevels vs circle)
      return (
        <polygon
          points="7.8,1.2 16.2,1.2 22.8,7.8 22.8,16.2 16.2,22.8 7.8,22.8 1.2,16.2 1.2,7.8"
          {...common}
        />
      );
    case 'circle':
      // Clock / trigger disc
      return <circle cx="12" cy="12" r="10.9" fill={fill} stroke={stroke} strokeWidth={strokeWidth24} />;
    case 'arch':
      // Domed architectural arch-banner (flat bottom, clearly distinct from rounded square)
      return (
        <path
          d="M12,1.1 C18.1,1.1 22.2,5.5 22.2,11.5 L22.2,22.0 C22.2,22.5 21.8,22.9 21.2,22.9 L2.8,22.9 C2.2,22.9 1.8,22.5 1.8,22.0 L1.8,11.5 C1.8,5.5 5.9,1.1 12,1.1 Z"
          {...common}
        />
      );
  }
}

/**
 * Renders a category-coded geometric vector icon badge directly in SVG
 * coordinates (top-left x, y, square side size) using 6 distinct silhouettes:
 * hexagon (resources), diamond (value), shield (defense/buildings),
 * octagon (hazards/tide), circle (timing/effects), arch-banner (districts/seasons).
 */
export function getIconBadgePalette(
  theme: BoardTheme,
  category: IconCategory,
  paletteMode: PaletteMode = 'standard'
): CategoryBadgeStyle {
  return paletteMode === 'colorblind'
    ? COLORBLIND_ICON_BADGE_PALETTES[theme][category]
    : ICON_BADGE_PALETTES[theme][category];
}

export function renderVectorIconBadgeNode(
  token: string,
  x: number,
  y: number,
  size: number,
  theme: BoardTheme = 'print',
  key?: string | number,
  bare = false,
  paletteMode: PaletteMode = 'standard'
): React.ReactNode {
  const spec = getVectorIconSpec(token);
  if (!spec) return null;

  const style = getIconBadgePalette(theme, spec.category, paletteMode);
  const meta = ICON_CATEGORY_META[spec.category];
  const outerScale = size / 24;
  const strokeW24 = paletteMode === 'colorblind' ? 2.25 : 2.0; // slightly bolder contour in CB mode
  const placement = CONTOUR_PLACEMENT[meta.contour];

  const innerScale = bare ? 0.92 : placement.innerScale;
  const cx = bare ? 12 : placement.centerX;
  const cy = bare ? 12 : placement.centerY;
  const tx = cx - 12 * innerScale;
  const ty = cy - 12 * innerScale;

  return (
    <g
      key={key}
      data-icon-badge={spec.id}
      data-icon-contour={meta.contour}
      transform={`translate(${x.toFixed(3)}, ${y.toFixed(3)}) scale(${outerScale.toFixed(4)})`}
      pointerEvents="none"
    >
      {!bare && renderContourShape(meta.contour, style.bg, style.border, strokeW24)}
      <g transform={`translate(${tx.toFixed(3)}, ${ty.toFixed(3)}) scale(${innerScale.toFixed(4)})`}>
        {spec.render(style, theme, paletteMode)}
      </g>
    </g>
  );
}

export interface WillowmereIconBadgeProps {
  token: string;
  x?: number;
  y?: number;
  cx?: number;
  cy?: number;
  size: number;
  theme?: BoardTheme;
  bare?: boolean;
  paletteMode?: PaletteMode;
}

export const WillowmereIconBadge: React.FC<WillowmereIconBadgeProps> = ({
  token,
  x,
  y,
  cx,
  cy,
  size,
  theme = 'print',
  bare = false,
  paletteMode,
}) => {
  const ctxMode = usePaletteMode();
  const effectiveMode = paletteMode ?? ctxMode;
  const topX = x !== undefined ? x : (cx ?? 0) - size / 2;
  const topY = y !== undefined ? y : (cy ?? 0) - size / 2;
  return (
    <>
      {renderVectorIconBadgeNode(
        token,
        topX,
        topY,
        size,
        theme,
        undefined,
        bare,
        effectiveMode
      )}
    </>
  );
};
