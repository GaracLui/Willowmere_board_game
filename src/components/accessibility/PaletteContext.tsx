import React, { createContext, useContext } from 'react';
import { PaletteMode } from '../../data/accessibilityPalette';

const PALETTE_STORAGE_KEY = 'willowmere_palette_mode_v1';

const PaletteModeContext = createContext<PaletteMode>('standard');

export interface PaletteModeProviderProps {
  mode: PaletteMode;
  children: React.ReactNode;
}

export const PaletteModeProvider: React.FC<PaletteModeProviderProps> = ({
  mode,
  children,
}) => (
  <PaletteModeContext.Provider value={mode}>
    {children}
  </PaletteModeContext.Provider>
);

export function usePaletteMode(): PaletteMode {
  return useContext(PaletteModeContext);
}

export function loadStoredPaletteMode(): PaletteMode {
  try {
    const raw = window.localStorage.getItem(PALETTE_STORAGE_KEY);
    return raw === 'colorblind' ? 'colorblind' : 'standard';
  } catch {
    return 'standard';
  }
}

export function saveStoredPaletteMode(mode: PaletteMode): void {
  try {
    window.localStorage.setItem(PALETTE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}
