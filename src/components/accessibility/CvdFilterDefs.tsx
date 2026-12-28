import React from 'react';
import { Eye, Palette, RotateCcw } from 'lucide-react';
import {
  CVD_PRESETS,
  CvdSimulationMode,
  PaletteMode,
} from '../../data/accessibilityPalette';

/**
 * Hidden zero-size SVG filter definitions mounted once inside the app shell.
 * Filters apply strictly to live preview wrappers and are never injected into
 * exported SVG, PNG, or Print & Play files.
 */
export const CvdFilterDefs: React.FC = () => (
  <svg
    aria-hidden="true"
    width="0"
    height="0"
    className="absolute pointer-events-none overflow-hidden"
    style={{ position: 'absolute', width: 0, height: 0 }}
  >
    <defs>
      {CVD_PRESETS.filter((p) => p.filterId && p.matrix).map((preset) => (
        <filter
          key={preset.id}
          id={preset.filterId!}
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix type="matrix" values={preset.matrix!} />
        </filter>
      ))}
    </defs>
  </svg>
);

export interface AccessibilityToolbarProps {
  paletteMode: PaletteMode;
  onPaletteModeChange: (mode: PaletteMode) => void;
  cvdSimulation: CvdSimulationMode;
  onCvdSimulationChange: (mode: CvdSimulationMode) => void;
}

export const AccessibilityToolbar: React.FC<AccessibilityToolbarProps> = ({
  paletteMode,
  onPaletteModeChange,
  cvdSimulation,
  onCvdSimulationChange,
}) => {
  const activePreset =
    CVD_PRESETS.find((p) => p.id === cvdSimulation) || CVD_PRESETS[0];

  return (
    <div
      role="region"
      aria-label="Herramientas de accesibilidad y simulación de visión"
      className="no-print shrink-0 border-b border-slate-800/90 bg-[#081523] px-4 py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {/* Palette Mode Segmented Control */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-slate-400 font-medium whitespace-nowrap shrink-0">
            <Palette className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Paleta:</span>
          </span>
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#050E17] border border-slate-800">
            <button
              type="button"
              onClick={() => onPaletteModeChange('standard')}
              aria-pressed={paletteMode === 'standard'}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#67C6E3] ${
                paletteMode === 'standard'
                  ? 'bg-[#173A5C] text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Estándar
            </button>
            <button
              type="button"
              onClick={() => onPaletteModeChange('colorblind')}
              aria-pressed={paletteMode === 'colorblind'}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#67C6E3] ${
                paletteMode === 'colorblind'
                  ? 'bg-[#0072B2] text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Daltónico (Okabe-Ito)
            </button>
          </div>
        </div>

        {/* Vision Deficiency Simulator Segmented Control */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-slate-400 font-medium whitespace-nowrap shrink-0">
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Simulador:</span>
          </span>
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#050E17] border border-slate-800 overflow-x-auto max-w-full">
            {CVD_PRESETS.map((preset) => {
              const active = cvdSimulation === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.hint}
                  aria-pressed={active}
                  onClick={() => onCvdSimulationChange(preset.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#67C6E3] ${
                    active
                      ? preset.id === 'none'
                        ? 'bg-[#173A5C] text-white'
                        : 'bg-[#D55E00] text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Preview Helper Notice */}
      <div className="flex items-center gap-3 text-[11px] text-slate-400 whitespace-nowrap shrink-0">
        {cvdSimulation !== 'none' ? (
          <>
            <span className="text-[#FFB37A]">
              Vista simulada: {activePreset.label} — las descargas usan colores reales
            </span>
            <button
              type="button"
              onClick={() => onCvdSimulationChange('none')}
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white underline underline-offset-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#67C6E3]"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Restablecer</span>
            </button>
          </>
        ) : paletteMode === 'colorblind' ? (
          <span className="text-[#8FD0F5]">
            Paleta Okabe-Ito activa · Se aplica en vista y descargas
          </span>
        ) : (
          <span>Contraste, formas y simulación en vivo para impresión</span>
        )}
      </div>
    </div>
  );
};
