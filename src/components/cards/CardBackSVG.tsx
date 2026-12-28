import React, { forwardRef } from 'react';
import {
  BoardTheme,
  DistrictId,
  POKER_CARD_HEIGHT_MM,
  POKER_CARD_WIDTH_MM,
} from '../../data/willowmereBoardData';
import { DISTRICT_ACCENTS, DeckType } from '../../data/willowmereCardsData';
import { getDistrictAccents } from '../../data/accessibilityPalette';
import { usePaletteMode } from '../accessibility/PaletteContext';
import { CardInlineText } from './CardInlineText';
import { WillowmereIconBadge } from '../icons/WillowmereIconBadge';

export interface CardBackSpec {
  key: string;
  deck: DeckType;
  districtId?: DistrictId;
  emoji: string;
  title: string;
  subtitle: string;
  accent: string;
}

export const ALL_CARD_BACKS: CardBackSpec[] = [
  {
    key: 'distrito_muelle',
    deck: 'Distrito',
    districtId: 'muelle',
    emoji: '⚓',
    title: 'El Muelle Largo',
    subtitle: 'Distrito Comunal · 10 Cartas',
    accent: DISTRICT_ACCENTS.muelle.accent,
  },
  {
    key: 'distrito_mercado',
    deck: 'Distrito',
    districtId: 'mercado',
    emoji: '🏪',
    title: 'Mercado de Zarzas',
    subtitle: 'Distrito Comunal · 10 Cartas',
    accent: DISTRICT_ACCENTS.mercado.accent,
  },
  {
    key: 'distrito_jardines',
    deck: 'Distrito',
    districtId: 'jardines',
    emoji: '🌿',
    title: 'Jardines de Sauce',
    subtitle: 'Distrito Comunal · 10 Cartas',
    accent: DISTRICT_ACCENTS.jardines.accent,
  },
  {
    key: 'distrito_taller',
    deck: 'Distrito',
    districtId: 'taller',
    emoji: '🪚',
    title: 'El Taller de Latón',
    subtitle: 'Distrito Comunal · 10 Cartas',
    accent: DISTRICT_ACCENTS.taller.accent,
  },
  {
    key: 'distrito_faro',
    deck: 'Distrito',
    districtId: 'faro',
    emoji: '🗼',
    title: 'El Faro de la Ribera',
    subtitle: 'Distrito Comunal · 10 Cartas',
    accent: DISTRICT_ACCENTS.faro.accent,
  },
  {
    key: 'monumentos',
    deck: 'Monumento',
    emoji: '🏛️',
    title: 'Monumentos',
    subtitle: 'Obras Comunitarias · 10 Cartas',
    accent: '#7EC8E3',
  },
  {
    key: 'eventos',
    deck: 'Evento',
    emoji: '🌩️',
    title: 'Eventos',
    subtitle: 'Clima y Marea · 26 Cartas',
    accent: '#E86A58',
  },
  {
    key: 'planos',
    deck: 'Plano',
    emoji: '📐',
    title: 'Planos',
    subtitle: 'Planos Arquitectónicos · 26 Cartas',
    accent: '#67C6E3',
  },
];

export const CardBackContent: React.FC<{ back: CardBackSpec; theme: BoardTheme }> = ({
  back,
  theme,
}) => {
  const paletteMode = usePaletteMode();
  const bg = theme === 'blueprint' ? '#0B1E30' : '#F8FAFC';
  const surface = theme === 'blueprint' ? '#10283E' : '#FFFFFF';
  const textPrimary = theme === 'blueprint' ? '#F0F6FA' : '#0F172A';
  const textMuted = theme === 'blueprint' ? '#8BD3EC' : '#475569';
  const accent = back.districtId
    ? theme === 'blueprint'
      ? getDistrictAccents(back.districtId, paletteMode).accent
      : getDistrictAccents(back.districtId, paletteMode).printAccent
    : back.accent;

  return (
    <g>
      <rect x="0" y="0" width={POKER_CARD_WIDTH_MM} height={POKER_CARD_HEIGHT_MM} fill={bg} />
      <rect
        x="2"
        y="2"
        width={POKER_CARD_WIDTH_MM - 4}
        height={POKER_CARD_HEIGHT_MM - 4}
        rx="2.2"
        fill={surface}
        stroke={accent}
        strokeWidth="0.75"
      />
      <rect
        x="4"
        y="4"
        width={POKER_CARD_WIDTH_MM - 8}
        height={POKER_CARD_HEIGHT_MM - 8}
        rx="1.5"
        fill="none"
        stroke={accent}
        strokeWidth="0.3"
        strokeDasharray="1.8 1"
      />

      {/* Top Game Title (auto-fitted inside inner frame) */}
      <CardInlineText
        text="WILLOWMERE"
        x={6}
        y={6.8}
        width={51}
        height={7.2}
        maxFontSize={4.4}
        minFontSize={2.8}
        color={accent}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={700}
        className="font-display"
      />

      {/* Concentric ripple arcs */}
      {[11.5, 15, 18.5].map((r) => (
        <circle
          key={r}
          cx="31.5"
          cy="36.5"
          r={r}
          fill="none"
          stroke={accent}
          strokeOpacity="0.22"
          strokeWidth="0.35"
        />
      ))}

      {/* Center Medallion with Custom Vector Icon */}
      <circle
        cx="31.5"
        cy="36.5"
        r="11"
        fill={bg}
        stroke={accent}
        strokeWidth="0.7"
      />
      <WillowmereIconBadge token={back.emoji} cx={31.5} cy={36.5} size={15.8} theme={theme} />

      {/* Deck / District Title (wrapped & auto-fitted cleanly inside 51 mm inner safe zone) */}
      <CardInlineText
        text={back.title.toUpperCase()}
        x={6}
        y={56.5}
        width={51}
        height={13}
        maxFontSize={4.1}
        minFontSize={2.35}
        color={textPrimary}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={700}
        className="font-display"
      />

      {/* Deck Subtitle (wrapped & auto-fitted cleanly inside 51 mm inner safe zone) */}
      <CardInlineText
        text={back.subtitle}
        x={6}
        y={70.5}
        width={51}
        height={10.5}
        maxFontSize={2.55}
        minFontSize={2.25}
        color={textMuted}
        theme={theme}
        align="center"
        valign="middle"
        fontWeight={500}
        className="font-mono"
      />
    </g>
  );
};

export const CardBackSVG = forwardRef<
  SVGSVGElement,
  { back: CardBackSpec; theme: BoardTheme }
>(({ back, theme }, ref) => (
  <svg
    ref={ref}
    viewBox={`0 0 ${POKER_CARD_WIDTH_MM} ${POKER_CARD_HEIGHT_MM}`}
    className="w-full h-full select-none"
    role="img"
    aria-label={`Dorso ${back.title}`}
  >
    <CardBackContent back={back} theme={theme} />
  </svg>
));

CardBackSVG.displayName = 'CardBackSVG';
