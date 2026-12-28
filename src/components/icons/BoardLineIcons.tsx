import React from 'react';
import { ActionIconId, DistrictId, SeasonId } from '../../data/willowmereBoardData';

interface VectorIconProps {
  x: number;
  y: number;
  size?: number;
  color: string;
  strokeWidth?: number;
}

/**
 * Custom monochrome architectural line-art icons rendered directly as SVG groups
 * (viewBox 24x24 normalized to `size` mm). Zero Google/Noto color emojis.
 */
export const DistrictLineIcon: React.FC<VectorIconProps & { id: DistrictId }> = ({
  id,
  x,
  y,
  size = 6.5,
  color,
  strokeWidth = 1.5,
}) => {
  const scale = size / 24;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {id === 'muelle' && (
        <>
          <circle cx="12" cy="5.5" r="2.2" />
          <line x1="12" y1="7.7" x2="12" y2="20" />
          <line x1="8" y1="10.5" x2="16" y2="10.5" />
          <path d="M5 14.5 C5 18.5, 8.5 20.5, 12 20.5 C15.5 20.5, 19 18.5, 19 14.5" />
          <polyline points="3.5 16 5 14 7 15.5" />
          <polyline points="20.5 16 19 14 17 15.5" />
        </>
      )}
      {id === 'mercado' && (
        <>
          <path d="M3.5 9 L5.5 4.5 H18.5 L20.5 9 Z" />
          <path d="M3.5 9 C3.5 11.2, 6.3 11.2, 6.3 9 C6.3 11.2, 9.1 11.2, 9.1 9 C9.1 11.2, 12 11.2, 12 9 C12 11.2, 14.9 11.2, 14.9 9 C14.9 11.2, 17.7 11.2, 17.7 9 C17.7 11.2, 20.5 11.2, 20.5 9" />
          <line x1="5" y1="11" x2="5" y2="19.5" />
          <line x1="19" y1="11" x2="19" y2="19.5" />
          <line x1="3.5" y1="19.5" x2="20.5" y2="19.5" />
          <rect x="9.5" y="13.5" width="5" height="6" />
        </>
      )}
      {id === 'jardines' && (
        <>
          <path d="M12 20 V6" />
          <path d="M12 11 C8 11, 5.5 8.5, 5.5 5 C9 5, 11.5 7, 12 11 Z" />
          <path d="M12 14 C16 14, 18.5 11.5, 18.5 8 C15 8, 12.5 10, 12 14 Z" />
          <path d="M6.5 20 C8.5 18.5, 15.5 18.5, 17.5 20" />
        </>
      )}
      {id === 'taller' && (
        <>
          <circle cx="12" cy="12" r="3.5" />
          <circle cx="12" cy="12" r="7" strokeDasharray="2.4 2.4" />
          <line x1="12" y1="2.5" x2="12" y2="5" />
          <line x1="12" y1="19" x2="12" y2="21.5" />
          <line x1="2.5" y1="12" x2="5" y2="12" />
          <line x1="19" y1="12" x2="21.5" y2="12" />
          <line x1="5.3" y1="5.3" x2="7.1" y2="7.1" />
          <line x1="16.9" y1="16.9" x2="18.7" y2="18.7" />
          <line x1="18.7" y1="5.3" x2="16.9" y2="7.1" />
          <line x1="7.1" y1="16.9" x2="5.3" y2="18.7" />
        </>
      )}
      {id === 'faro' && (
        <>
          <path d="M8.5 20 L10 8.5 H14 L15.5 20 Z" />
          <rect x="9.5" y="5" width="5" height="3.5" />
          <path d="M9 5 L12 2.5 L15 5" />
          <line x1="6.5" y1="20" x2="17.5" y2="20" />
          <line x1="4" y1="6.5" x2="7" y2="6.5" />
          <line x1="17" y1="6.5" x2="20" y2="6.5" />
          <line x1="4.5" y1="4" x2="7" y2="5.2" />
          <line x1="19.5" y1="4" x2="17" y2="5.2" />
        </>
      )}
    </g>
  );
};

export const ActionLineIcon: React.FC<VectorIconProps & { id: ActionIconId }> = ({
  id,
  x,
  y,
  size = 6,
  color,
  strokeWidth = 1.6,
}) => {
  const scale = size / 24;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {id === 'recolectar' && (
        <>
          <path d="M5 10 H19 L17.2 19.5 H6.8 Z" />
          <path d="M8.5 10 L10.5 4.5" />
          <path d="M15.5 10 L13.5 4.5" />
          <line x1="3.5" y1="10" x2="20.5" y2="10" />
          <line x1="10" y1="13" x2="10" y2="16.5" />
          <line x1="14" y1="13" x2="14" y2="16.5" />
        </>
      )}
      {id === 'reparar' && (
        <>
          <path d="M14.5 5.5 L18.5 9.5 L16 12 L12 8 Z" />
          <line x1="14" y1="10" x2="5.5" y2="18.5" />
          <path d="M4.5 17.5 L6.5 19.5" />
          <path d="M7.5 5.5 C9 4, 11 4.5, 11.5 6" />
        </>
      )}
      {id === 'investigar' && (
        <>
          <rect x="4.5" y="4.5" width="15" height="15" rx="1.5" />
          <circle cx="12" cy="12" r="3.5" />
          <line x1="12" y1="4.5" x2="12" y2="8.5" />
          <line x1="12" y1="15.5" x2="12" y2="19.5" />
          <line x1="4.5" y1="12" x2="8.5" y2="12" />
          <line x1="15.5" y1="12" x2="19.5" y2="12" />
        </>
      )}
      {id === 'bombas' && (
        <>
          <circle cx="12" cy="8.5" r="4" />
          <line x1="12" y1="4.5" x2="12" y2="12.5" />
          <line x1="8" y1="8.5" x2="16" y2="8.5" />
          <path d="M12 12.5 V18.5" />
          <path d="M6 18.5 H18" />
          <path d="M6.5 15.5 C8.5 14.2, 10.5 16.8, 12.5 15.5 C14.5 14.2, 16.5 16.8, 18.5 15.5" />
        </>
      )}
      {id === 'fortificar' && (
        <>
          <path d="M12 3.5 L19 6.5 V12 C19 16.2, 16 19.2, 12 20.5 C8 19.2, 5 16.2, 5 12 V6.5 Z" />
          <line x1="12" y1="7.5" x2="12" y2="15.5" />
          <line x1="8.5" y1="11.5" x2="15.5" y2="11.5" />
        </>
      )}
      {id === 'sede' && (
        <>
          <path d="M4 19.5 H20" />
          <path d="M5.5 19.5 V11 L12 4.5 L18.5 11 V19.5" />
          <path d="M10 19.5 V14.5 C10 13.4, 14 13.4, 14 14.5 V19.5" />
          <line x1="12" y1="2.5" x2="12" y2="4.5" />
        </>
      )}
      {id === 'comerciar' && (
        <>
          <line x1="12" y1="4" x2="12" y2="19.5" />
          <line x1="7.5" y1="19.5" x2="16.5" y2="19.5" />
          <line x1="5" y1="7.5" x2="19" y2="7.5" />
          <path d="M5 7.5 L3 13.5 H7 Z" />
          <path d="M19 7.5 L17 13.5 H21 Z" />
        </>
      )}
      {id === 'convocar' && (
        <>
          <path d="M8 8.5 H16 L17.5 17 H6.5 Z" />
          <path d="M9.5 8.5 C9.5 6, 14.5 6, 14.5 8.5" />
          <line x1="12" y1="4" x2="12" y2="6" />
          <line x1="9" y1="19.5" x2="15" y2="19.5" />
          <line x1="12" y1="11" x2="12" y2="14.5" />
        </>
      )}
    </g>
  );
};

export const SeasonLineIcon: React.FC<VectorIconProps & { id: SeasonId }> = ({
  id,
  x,
  y,
  size = 4.5,
  color,
  strokeWidth = 1.6,
}) => {
  const scale = size / 24;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {id === 'primavera' && (
        <>
          <circle cx="12" cy="12" r="2.2" />
          <path d="M12 4.5 C13.5 7, 13.5 9, 12 9.8 C10.5 9, 10.5 7, 12 4.5 Z" />
          <path d="M12 19.5 C13.5 17, 13.5 15, 12 14.2 C10.5 15, 10.5 17, 12 19.5 Z" />
          <path d="M4.5 12 C7 10.5, 9 10.5, 9.8 12 C9 13.5, 7 13.5, 4.5 12 Z" />
          <path d="M19.5 12 C17 10.5, 15 10.5, 14.2 12 C15 13.5, 17 13.5, 19.5 12 Z" />
        </>
      )}
      {id === 'verano' && (
        <>
          <circle cx="12" cy="12" r="4.5" />
          <line x1="12" y1="3" x2="12" y2="5.2" />
          <line x1="12" y1="18.8" x2="12" y2="21" />
          <line x1="3" y1="12" x2="5.2" y2="12" />
          <line x1="18.8" y1="12" x2="21" y2="12" />
          <line x1="5.6" y1="5.6" x2="7.2" y2="7.2" />
          <line x1="16.8" y1="16.8" x2="18.4" y2="18.4" />
          <line x1="18.4" y1="5.6" x2="16.8" y2="7.2" />
          <line x1="7.2" y1="16.8" x2="5.6" y2="18.4" />
        </>
      )}
      {id === 'otono' && (
        <>
          <path d="M12 4 C16.5 7.5, 17.5 13, 12 18.5 C6.5 13, 7.5 7.5, 12 4 Z" />
          <line x1="12" y1="8.5" x2="12" y2="20.5" />
          <line x1="12" y1="12" x2="15" y2="10" />
          <line x1="12" y1="14.5" x2="9" y2="12.5" />
        </>
      )}
      {id === 'invierno' && (
        <>
          <line x1="12" y1="3.5" x2="12" y2="20.5" />
          <line x1="4.6" y1="7.7" x2="19.4" y2="16.3" />
          <line x1="19.4" y1="7.7" x2="4.6" y2="16.3" />
          <polyline points="9.5 5.5 12 7.5 14.5 5.5" />
          <polyline points="9.5 18.5 12 16.5 14.5 18.5" />
        </>
      )}
    </g>
  );
};

export const SymbolLineIcon: React.FC<
  VectorIconProps & {
    kind: 'escudo' | 'inundacion' | 'calidez' | 'd8' | 'recurso' | 'renombre';
  }
> = ({ kind, x, y, size = 4.2, color, strokeWidth = 1.6 }) => {
  const scale = size / 24;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === 'escudo' && (
        <path d="M12 3.5 L18.5 6.5 V12 C18.5 16, 15.8 19, 12 20.5 C8.2 19, 5.5 16, 5.5 12 V6.5 Z" />
      )}
      {kind === 'inundacion' && (
        <>
          <path d="M3.5 9.5 C6 7.5, 9 11.5, 12 9.5 C15 7.5, 18 11.5, 20.5 9.5" />
          <path d="M3.5 15 C6 13, 9 17, 12 15 C15 13, 18 17, 20.5 15" />
        </>
      )}
      {kind === 'calidez' && (
        <polygon points="12 3.5 14.6 9 20.5 9.8 16.2 14 17.3 19.8 12 17 6.7 19.8 7.8 14 3.5 9.8 9.4 9" />
      )}
      {kind === 'd8' && (
        <>
          <polygon points="12 3 20.5 8 20.5 16 12 21 3.5 16 3.5 8" />
          <polyline points="3.5 8 12 12 20.5 8" />
          <line x1="12" y1="12" x2="12" y2="21" />
        </>
      )}
      {kind === 'recurso' && (
        <polygon points="12 4 19.5 8.2 19.5 15.8 12 20 4.5 15.8 4.5 8.2" />
      )}
      {kind === 'renombre' && (
        <>
          <path d="M7 5 H17 V10.5 C17 13.5, 14.8 15.5, 12 15.5 C9.2 15.5, 7 13.5, 7 10.5 Z" />
          <line x1="12" y1="15.5" x2="12" y2="19.5" />
          <line x1="8.5" y1="19.5" x2="15.5" y2="19.5" />
        </>
      )}
    </g>
  );
};

export const GuildEmblemIcon: React.FC<
  VectorIconProps & {
    guildId: 'carpinteros' | 'canteros' | 'fundidores' | 'mercaderes' | 'vigias';
  }
> = ({ guildId, x, y, size = 10, color, strokeWidth = 1.45 }) => {
  const scale = size / 24;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {guildId === 'carpinteros' && (
        <>
          <path d="M4.5 19.5 V5.5 H18.5 V8.5 H7.5 V19.5 Z" />
          <path d="M12.5 12 L19.5 19" />
          <path d="M10.5 13.5 L14 10 L16.5 12.5 L13 16 Z" />
        </>
      )}
      {guildId === 'canteros' && (
        <>
          <rect x="4" y="13.5" width="7.5" height="5.5" />
          <rect x="11.5" y="13.5" width="8.5" height="5.5" />
          <rect x="7" y="8" width="9" height="5.5" />
          <line x1="15" y1="3.5" x2="19.5" y2="8" />
          <line x1="13" y1="5.5" x2="17" y2="5.5" />
        </>
      )}
      {guildId === 'fundidores' && (
        <>
          <path d="M4 10 H19.5 L17 14 H14 V18.5 H17.5 V20 H6.5 V18.5 H10 V14 H6 Z" />
          <path d="M9.5 4.5 C9.5 6.8, 14.5 6.8, 14.5 4.5" />
          <line x1="12" y1="4.5" x2="12" y2="8" />
        </>
      )}
      {guildId === 'mercaderes' && (
        <>
          <line x1="12" y1="3.5" x2="12" y2="20" />
          <line x1="7" y1="20" x2="17" y2="20" />
          <line x1="4.5" y1="7" x2="19.5" y2="7" />
          <path d="M4.5 7 L2.8 13 H6.2 Z" />
          <path d="M19.5 7 L17.8 13 H21.2 Z" />
          <circle cx="12" cy="13.5" r="2.2" />
        </>
      )}
      {guildId === 'vigias' && (
        <>
          <circle cx="12" cy="11" r="6.5" />
          <circle cx="12" cy="11" r="2.3" />
          <line x1="12" y1="2" x2="12" y2="4.5" />
          <line x1="12" y1="17.5" x2="12" y2="21.5" />
          <line x1="3" y1="11" x2="5.5" y2="11" />
          <line x1="18.5" y1="11" x2="21" y2="11" />
        </>
      )}
    </g>
  );
};

export const ResourceLineIcon: React.FC<
  VectorIconProps & {
    resource: 'madera' | 'coral' | 'laton' | 'calidez';
  }
> = ({ resource, x, y, size = 4.6, color, strokeWidth = 1.6 }) => {
  const scale = size / 24;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {resource === 'madera' && (
        <>
          <ellipse cx="7.5" cy="12" rx="3.5" ry="5.5" />
          <path d="M7.5 6.5 H17.5 C19.5 6.5, 20.5 9, 20.5 12 C20.5 15, 19.5 17.5, 17.5 17.5 H7.5" />
          <circle cx="7.5" cy="12" r="1.2" />
        </>
      )}
      {resource === 'coral' && (
        <>
          <path d="M5.5 19.5 H18.5" />
          <path d="M12 19.5 V11.0 M12 14.8 L7.6 11.2 V7.4 M7.6 10.4 L5.2 8.8 M12 13.4 L16.8 9.8 V6.4 M16.8 9.2 L19.2 8.0 M12 11.0 L10.2 6.8 M12 11.0 L13.8 5.4" />
        </>
      )}
      {resource === 'laton' && (
        <>
          <circle cx="12" cy="12" r="4" />
          <circle cx="12" cy="12" r="7.5" strokeDasharray="2.5 2.5" />
        </>
      )}
      {resource === 'calidez' && (
        <polygon points="12 3.5 14.6 9 20.5 9.8 16.2 14 17.3 19.8 12 17 6.7 19.8 7.8 14 3.5 9.8 9.4 9" />
      )}
    </g>
  );
};
