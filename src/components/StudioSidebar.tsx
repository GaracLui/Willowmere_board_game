import React, { useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Grid,
  Layers,
  RotateCcw,
  Ruler,
  Sliders,
} from 'lucide-react';
import {
  ACTION_SPACES,
  BoardLayers,
  BoardTheme,
  COMBINED_CENTRAL_HEIGHT_MM,
  COMBINED_CENTRAL_WIDTH_MM,
  COMBINED_SHEET_HEIGHT_MM,
  COMBINED_SHEET_WIDTH_MM,
  DISTRICTS,
  GUILD_BOARD_HEIGHT_MM,
  GUILD_BOARD_WIDTH_MM,
  GUILDS,
  GuildId,
  MEEPLE_NODE_RADIUS_MM,
  MEEPLE_PHYSICAL_MM,
  PlayerCountFilter,
  SEASONS,
  SPLIT_BOARD_HEIGHT_MM,
  SPLIT_BOARD_WIDTH_MM,
} from '../data/willowmereBoardData';
import { GuildPreviewState } from './board/GuildBoardSVG';

export type BoardViewMode = 'central' | 'guilds';
export type CentralLayoutMode = 'districts' | 'actions' | 'combined';
export type GuildLayoutMode = 'single' | 'sheet';

interface StudioSidebarProps {
  boardView: BoardViewMode;
  centralLayout: CentralLayoutMode;
  onCentralLayoutChange: (mode: CentralLayoutMode) => void;
  guildLayout: GuildLayoutMode;
  onGuildLayoutChange: (mode: GuildLayoutMode) => void;
  theme: BoardTheme;
  onThemeChange: (theme: BoardTheme) => void;
  layers: BoardLayers;
  onToggleLayer: (key: keyof BoardLayers) => void;
  playerCountFilter: PlayerCountFilter;
  onPlayerCountFilterChange: (filter: PlayerCountFilter) => void;
  activeGuild: GuildId;
  onActiveGuildChange: (guild: GuildId) => void;
  tideLevel: number;
  onTideChange: (level: number) => void;
  currentRound: number;
  onRoundChange: (round: number) => void;
  stormLockD8: number | null;
  onStormLockChange: (d8: number | null) => void;
  placedMeepleCount: number;
  guildStates: Record<GuildId, GuildPreviewState>;
  onUpdateGuildState: (guildId: GuildId, patch: Partial<GuildPreviewState>) => void;
  showPreviewTokens: boolean;
  onTogglePreviewTokens: () => void;
  includePreviewInExport: boolean;
  onToggleIncludePreviewInExport: () => void;
  onClearMeeples: () => void;
  onResetSimulation: () => void;
  onExportCurrentSvg: () => void;
  onExportCombinedSheetSvg: () => void;
}

type SidebarTab = 'layers' | 'simulator' | 'specs';

const LAYER_LABELS: { key: keyof BoardLayers; label: string; detail: string }[] = [
  { key: 'grid', label: 'Cuadrícula técnica', detail: 'Retícula 10 / 50 mm y reglas' },
  { key: 'riverContours', label: 'Curvas del Río Sauce', detail: 'Contornos topográficos (Central)' },
  { key: 'playerBadges', label: 'Escalas 1–5J en nodos', detail: 'Anillos y rango por casilla' },
  { key: 'ruleNotes', label: 'Notas de acción', detail: 'Resúmenes de regla por espacio' },
  { key: 'dimensions', label: 'Cotas milimétricas', detail: 'Medidas de tablero y nodos' },
  { key: 'cropMarks', label: 'Marcas de corte', detail: 'Sangrado de 5 mm para imprenta' },
];

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  boardView,
  centralLayout,
  onCentralLayoutChange,
  guildLayout,
  onGuildLayoutChange,
  theme,
  onThemeChange,
  layers,
  onToggleLayer,
  playerCountFilter,
  onPlayerCountFilterChange,
  activeGuild,
  onActiveGuildChange,
  tideLevel,
  onTideChange,
  currentRound,
  onRoundChange,
  stormLockD8,
  onStormLockChange,
  placedMeepleCount,
  guildStates,
  onUpdateGuildState,
  showPreviewTokens,
  onTogglePreviewTokens,
  includePreviewInExport,
  onToggleIncludePreviewInExport,
  onClearMeeples,
  onResetSimulation,
  onExportCurrentSvg,
  onExportCombinedSheetSvg,
}) => {
  const [tab, setTab] = useState<SidebarTab>('layers');

  const currentSeason = SEASONS.find((s) => s.rounds.includes(currentRound)) || SEASONS[0];
  const currentGuildInfo = GUILDS.find((g) => g.id === activeGuild) || GUILDS[0];
  const currentGuildState = guildStates[activeGuild];

  return (
    <aside className="no-print w-full lg:w-[340px] xl:w-[360px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#0A1929] text-slate-100 flex flex-col overflow-hidden">
      {/* Segmented Navigation Tabs */}
      <div className="p-3 border-b border-slate-800/90">
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#07121E] rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => setTab('layers')}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'layers'
                ? 'bg-[#13304D] text-[#F0F6FA]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Capas</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('simulator')}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'simulator'
                ? 'bg-[#13304D] text-[#F0F6FA]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Simulador</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('specs')}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'specs'
                ? 'bg-[#13304D] text-[#F0F6FA]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>Ficha</span>
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {tab === 'layers' && (
          <>
            {/* Split Central Board Selector when viewing Central Boards */}
            {boardView === 'central' && (
              <section className="space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-xs font-semibold text-slate-300">
                    Tableros Centrales (1/2 y 2/2)
                  </h2>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {centralLayout === 'combined'
                      ? `${COMBINED_CENTRAL_WIDTH_MM} × ${COMBINED_CENTRAL_HEIGHT_MM} mm`
                      : `${SPLIT_BOARD_WIDTH_MM} × ${SPLIT_BOARD_HEIGHT_MM} mm`}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {(
                    [
                      {
                        mode: 'districts',
                        title: '1/2 · Distritos y Marea (280×210 mm)',
                        desc: '5 Distritos Comunales, Marea 0–20 y Reserva',
                      },
                      {
                        mode: 'actions',
                        title: '2/2 · Acciones y Rondas (280×210 mm)',
                        desc: 'Rondas 1–12, D8, Acción Gratuita y 8 Acciones',
                      },
                      {
                        mode: 'combined',
                        title: 'Vista Combinada lado a lado',
                        desc: `${COMBINED_CENTRAL_WIDTH_MM} × ${COMBINED_CENTRAL_HEIGHT_MM} mm (ambos módulos)`,
                      },
                    ] as { mode: CentralLayoutMode; title: string; desc: string }[]
                  ).map((opt) => {
                    const selected = centralLayout === opt.mode;
                    return (
                      <button
                        key={opt.mode}
                        type="button"
                        onClick={() => onCentralLayoutChange(opt.mode)}
                        className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#0F2A44] border-[#67C6E3] text-white'
                            : 'bg-[#07121E] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Guild Board Selector & Sheet Mode when viewing Guild Boards */}
            {boardView === 'guilds' && (
              <section className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-xs font-semibold text-slate-300">
                    Modo de lámina (5 Gremios)
                  </h2>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {guildLayout === 'single' ? '280 × 210 mm' : '880 × 450 mm'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#07121E] rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => onGuildLayoutChange('single')}
                    className={`py-1.5 px-2 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      guildLayout === 'single'
                        ? 'bg-[#1D4E78] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Gremio individual
                  </button>
                  <button
                    type="button"
                    onClick={() => onGuildLayoutChange('sheet')}
                    className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      guildLayout === 'sheet'
                        ? 'bg-[#1D4E78] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Grid className="w-3.5 h-3.5" />
                    <span>Lámina 5 gremios</span>
                  </button>
                </div>

                {guildLayout === 'single' && (
                  <div className="space-y-1.5">
                    {GUILDS.map((g) => {
                      const isSelected = activeGuild === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => onActiveGuildChange(g.id)}
                          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#0F2A44] border-[#67C6E3]'
                              : 'bg-[#07121E] border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-3 h-3 rounded-sm shrink-0 border border-white/25"
                              style={{ backgroundColor: g.color }}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-100">{g.name}</div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {g.specialty}
                              </div>
                            </div>
                          </div>
                          <span className="text-[11px] font-mono text-slate-300 shrink-0">
                            {g.initial}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Theme Selector */}
            <section className="space-y-2.5 pt-4 border-t border-slate-800/80">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xs font-semibold text-slate-300">Acabado del plano</h2>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  {theme === 'blueprint' ? 'Cian técnico' : 'Papel claro'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onThemeChange('blueprint')}
                  className={`px-3 py-2.5 text-left rounded-lg border transition-colors cursor-pointer ${
                    theme === 'blueprint'
                      ? 'bg-[#0F2A44] border-[#67C6E3] text-[#F0F6FA]'
                      : 'bg-[#07121E] border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">Blueprint Cian</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Vista arquitectónica</div>
                </button>
                <button
                  type="button"
                  onClick={() => onThemeChange('print')}
                  className={`px-3 py-2.5 text-left rounded-lg border transition-colors cursor-pointer ${
                    theme === 'print'
                      ? 'bg-[#0F2A44] border-[#67C6E3] text-[#F0F6FA]'
                      : 'bg-[#07121E] border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">Papel Técnico</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Apto para impresión</div>
                </button>
              </div>
            </section>

            {/* Player Count Scaling Highlight (Central Board) */}
            {boardView === 'central' && (
              <section className="space-y-2.5 pt-4 border-t border-slate-800/80">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-xs font-semibold text-slate-300">
                    Escalado de nodos (1–5J)
                  </h2>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {playerCountFilter === 'all' ? '30 nodos' : `Filtro ${playerCountFilter}J`}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1 p-1 bg-[#07121E] rounded-lg border border-slate-800">
                  {(['all', '1-2', '3', '4', '5'] as PlayerCountFilter[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onPlayerCountFilterChange(opt)}
                      className={`py-1.5 text-xs font-mono font-medium rounded transition-colors cursor-pointer tabular-nums ${
                        playerCountFilter === opt
                          ? 'bg-[#1D4E78] text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {opt === 'all' ? 'Todos' : `${opt}J`}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  El tablero conserva todas las casillas para 5 jugadores; este filtro atenúa los
                  nodos inactivos según el número de participantes.
                </p>
              </section>
            )}

            {/* SVG Layer Toggles */}
            <section className="space-y-2.5 pt-4 border-t border-slate-800/80">
              <h2 className="text-xs font-semibold text-slate-300">Capas vectoriales SVG</h2>
              <div className="space-y-1.5">
                {LAYER_LABELS.map((item) => {
                  const active = layers[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => onToggleLayer(item.key)}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#07121E] border border-slate-800/90 hover:border-slate-700 text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-200 truncate">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">{item.detail}</div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                          active
                            ? 'bg-[#67C6E3] border-[#67C6E3] text-[#071420]'
                            : 'border-slate-700 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Export Options */}
            <section className="space-y-2.5 pt-4 border-t border-slate-800/80">
              <h2 className="text-xs font-semibold text-slate-300">Opciones de exportación SVG</h2>
              <button
                type="button"
                onClick={onToggleIncludePreviewInExport}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#07121E] border border-slate-800 hover:border-slate-700 text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-medium text-slate-200">
                    Incluir peones y marcadores de prueba
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Por defecto se exporta el tablero limpio para imprenta
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                    includePreviewInExport
                      ? 'bg-[#E5A93C] border-[#E5A93C] text-[#071420]'
                      : 'border-slate-700 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              </button>

              {boardView === 'guilds' && (
                <div className="grid grid-cols-1 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onExportCurrentSvg}
                    className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {guildLayout === 'single'
                        ? `Exportar ${currentGuildInfo.name} (280 × 210 mm)`
                        : 'Exportar lámina 5 gremios (880 × 450 mm)'}
                    </span>
                  </button>
                  {guildLayout === 'single' && (
                    <button
                      type="button"
                      onClick={onExportCombinedSheetSvg}
                      className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-slate-200 bg-[#0F2A44] hover:bg-[#15395C] border border-slate-700 rounded-lg transition-colors cursor-pointer"
                    >
                      <Grid className="w-3.5 h-3.5" />
                      <span>Ver y exportar lámina combinada (5 gremios)</span>
                    </button>
                  )}
                </div>
              )}
            </section>
          </>
        )}

        {tab === 'simulator' && (
          <>
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-slate-300">Capa de prueba en vivo</h2>
                <button
                  type="button"
                  onClick={onTogglePreviewTokens}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#67C6E3] hover:text-white transition-colors cursor-pointer"
                >
                  {showPreviewTokens ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Visible</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Oculta</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {boardView === 'central'
                  ? 'Haz clic en cualquier nodo circular del tablero para colocar o retirar peones de 16 mm en casillas de Ø 18 mm.'
                  : 'Haz clic en los 4 peones, pistas de recursos (0–10), reputación (0–9) o indicadores de gremio (01–10) directamente sobre el tablero.'}
              </p>
            </section>

            {/* Active Guild Selector */}
            <section className="space-y-2.5 pt-4 border-t border-slate-800/80">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xs font-semibold text-slate-300">
                  {boardView === 'central' ? 'Gremio para colocar peón' : 'Gremio en edición'}
                </h2>
                {boardView === 'central' && (
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {placedMeepleCount} colocados
                  </span>
                )}
              </div>
              <div className="space-y-1.5">
                {GUILDS.map((g) => {
                  const isSelected = activeGuild === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onActiveGuildChange(g.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0F2A44] border-[#67C6E3]'
                          : 'bg-[#07121E] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3.5 h-3.5 rounded-sm shrink-0 border border-white/25"
                          style={{ backgroundColor: g.color }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-100">{g.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">{g.specialty}</div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-300 shrink-0">
                        {g.initial}
                      </span>
                    </button>
                  );
                })}
              </div>
              {boardView === 'central' && placedMeepleCount > 0 && (
                <button
                  type="button"
                  onClick={onClearMeeples}
                  className="w-full py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#07121E] border border-slate-800 hover:border-slate-700 rounded-lg transition-colors cursor-pointer"
                >
                  Retirar peones ({placedMeepleCount})
                </button>
              )}
            </section>

            {boardView === 'central' ? (
              <>
                <section className="space-y-3 pt-4 border-t border-slate-800/80">
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-xs font-semibold text-slate-300">Pista de Marea Fluvial</h2>
                    <span className="text-xs font-mono font-semibold text-[#67C6E3] tabular-nums">
                      Nivel {tideLevel} / 20
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={tideLevel}
                    onChange={(e) => onTideChange(Number(e.target.value))}
                    className="w-full accent-[#67C6E3] cursor-pointer"
                  />
                  <div className="flex items-baseline justify-between pt-2">
                    <h2 className="text-xs font-semibold text-slate-300">Ronda Estacional</h2>
                    <span className="text-xs font-mono text-[#E5A93C] tabular-nums">
                      R{currentRound} · {currentSeason.name} ({currentSeason.modifierLabel})
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {Array.from({ length: 12 }, (_, idx) => {
                      const r = idx + 1;
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => onRoundChange(r)}
                          className={`py-1.5 text-xs font-mono rounded border transition-colors cursor-pointer tabular-nums ${
                            currentRound === r
                              ? 'bg-[#E5A93C] border-[#E5A93C] text-[#071420] font-bold'
                              : 'bg-[#07121E] border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {r}
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="space-y-2.5 pt-4 border-t border-slate-800/80">
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-xs font-semibold text-slate-300">Alerta de Tormenta D8</h2>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      {stormLockD8 ? `Bloquea #${stormLockD8}` : 'Sin bloqueo'}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    <button
                      type="button"
                      onClick={() => onStormLockChange(null)}
                      className={`py-1.5 text-xs font-mono rounded border transition-colors cursor-pointer ${
                        stormLockD8 === null
                          ? 'bg-[#1D4E78] border-[#67C6E3] text-white'
                          : 'bg-[#07121E] border-slate-800 text-slate-400'
                      }`}
                    >
                      Libre
                    </button>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => onStormLockChange(n)}
                        className={`py-1.5 text-xs font-mono rounded border transition-colors cursor-pointer tabular-nums ${
                          stormLockD8 === n
                            ? 'bg-[#E86A58] border-[#E86A58] text-white font-bold'
                            : 'bg-[#07121E] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        D{n}
                      </button>
                    ))}
                  </div>
                </section>
              </>
            ) : (
              <section className="space-y-3 pt-4 border-t border-slate-800/80">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-xs font-semibold text-slate-300">
                    Recursos y Reputación ({currentGuildInfo.name})
                  </h2>
                  <span className="text-xs font-mono text-[#67C6E3] tabular-nums">
                    Rep. {currentGuildState.reputacion}/9
                  </span>
                </div>

                {(
                  [
                    ['madera', 'Madera'],
                    ['coral', 'Coral / Piedra'],
                    ['laton', 'Latón'],
                    ['calidez', 'Calidez'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">{label}</span>
                      <span className="font-mono text-slate-200 tabular-nums">
                        {currentGuildState[key]} / 10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={currentGuildState[key]}
                      onChange={(e) =>
                        onUpdateGuildState(activeGuild, { [key]: Number(e.target.value) })
                      }
                      className="w-full accent-[#67C6E3] cursor-pointer"
                    />
                  </div>
                ))}

                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Reputación Gremial</span>
                    <span className="font-mono text-[#E5A93C] tabular-nums">
                      {currentGuildState.reputacion} / 9
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={9}
                    value={currentGuildState.reputacion}
                    onChange={(e) =>
                      onUpdateGuildState(activeGuild, { reputacion: Number(e.target.value) })
                    }
                    className="w-full accent-[#E5A93C] cursor-pointer"
                  />
                </div>

                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Indicadores de Gremio (Monumentos)</span>
                    <span className="font-mono text-[#67C6E3] tabular-nums">
                      {currentGuildState.indicatorsUsed} / 10
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={currentGuildState.indicatorsUsed}
                    onChange={(e) =>
                      onUpdateGuildState(activeGuild, { indicatorsUsed: Number(e.target.value) })
                    }
                    className="w-full accent-[#67C6E3] cursor-pointer"
                  />
                </div>
              </section>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={onResetSimulation}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-xs font-medium text-slate-200 bg-[#0F2A44] hover:bg-[#15395C] border border-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablecer estado inicial</span>
              </button>
            </div>
          </>
        )}

        {tab === 'specs' && (
          <div className="space-y-5">
            {boardView === 'central' ? (
              <>
                <section className="space-y-2">
                  <h2 className="text-xs font-semibold text-slate-300">Geometría de impresión</h2>
                  <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-lg bg-[#07121E] text-xs">
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Cada tablero (1/2 y 2/2)</span>
                      <span className="font-mono text-slate-100 tabular-nums">
                        {SPLIT_BOARD_WIDTH_MM} × {SPLIT_BOARD_HEIGHT_MM} mm (A4 1:1)
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Vista combinada</span>
                      <span className="font-mono text-slate-100 tabular-nums">
                        {COMBINED_CENTRAL_WIDTH_MM} × {COMBINED_CENTRAL_HEIGHT_MM} mm
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Margen / Sangrado</span>
                      <span className="font-mono text-slate-100 tabular-nums">5.0 mm / 9.0 mm</span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Peón estándar / Nodo</span>
                      <span className="font-mono text-slate-100 tabular-nums">
                        {MEEPLE_PHYSICAL_MM} mm / Ø {MEEPLE_NODE_RADIUS_MM * 2}.0 mm
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Total nodos de peón</span>
                      <span className="font-mono text-slate-100 tabular-nums">
                        {ACTION_SPACES.reduce((acc, s) => acc + s.nodes.length, 0)} casillas
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Distritos comunales</span>
                      <span className="font-mono text-slate-100 tabular-nums">
                        {DISTRICTS.length} distritos
                      </span>
                    </div>
                  </div>
                </section>

                <section className="space-y-2">
                  <h2 className="text-xs font-semibold text-slate-300">
                    Desglose de casillas por acción
                  </h2>
                  <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-lg bg-[#07121E] text-xs">
                    {ACTION_SPACES.map((space) => (
                      <div key={space.id} className="flex items-center justify-between px-3 py-2">
                        <span className="text-slate-200">{space.title}</span>
                        <span className="font-mono text-[#67C6E3] tabular-nums">
                          {space.nodes.length} nodos
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            ) : (
              <>
                <section className="space-y-2">
                  <h2 className="text-xs font-semibold text-slate-300">
                    Geometría de Tablero de Gremio
                  </h2>
                  <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-lg bg-[#07121E] text-xs">
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Individual (A4 Horizontal)</span>
                      <span className="font-mono text-slate-100 tabular-nums">
                        {GUILD_BOARD_WIDTH_MM} × {GUILD_BOARD_HEIGHT_MM} mm
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Lámina 5 Gremios</span>
                      <span className="font-mono text-slate-100 tabular-nums">
                        {COMBINED_SHEET_WIDTH_MM} × {COMBINED_SHEET_HEIGHT_MM} mm
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Peón estándar / Nodo</span>
                      <span className="font-mono text-slate-100 tabular-nums">
                        {MEEPLE_PHYSICAL_MM}.0 mm / Ø {MEEPLE_NODE_RADIUS_MM * 2}.0 mm
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Indicadores de Gremio</span>
                      <span className="font-mono text-slate-100 tabular-nums">
                        10 × Ø 10.8 mm (01–10)
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span className="text-slate-400">Peones por tablero</span>
                      <span className="font-mono text-slate-100 tabular-nums">
                        3 base + 1 En Reposo
                      </span>
                    </div>
                  </div>
                </section>

                <section className="space-y-2">
                  <h2 className="text-xs font-semibold text-slate-300">
                    Los 5 Gremios de Willowmere
                  </h2>
                  <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-lg bg-[#07121E] text-xs">
                    {GUILDS.map((g) => (
                      <div key={g.id} className="px-3 py-2 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-100">{g.name}</span>
                          <span className="font-mono text-[11px]" style={{ color: g.color }}>
                            {g.sedeAbility.title}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Hitos: {g.hito3.title.replace(/\s*\(.+\)/, '')} ·{' '}
                          {g.hito6.title.replace(/\s*\(.+\)/, '')} ·{' '}
                          {g.hito9.title.replace(/\s*\(.+\)/, '')}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            <section className="space-y-2">
              <h2 className="text-xs font-semibold text-slate-300">Iconografía oficial (Manual v0.10.0)</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Los tableros y cartas utilizan exactamente los emojis estándar a color (🪵 🪸 ⚙️ ⭐ 🏆 🛡️ 🌊 📈 🧺 🛠️ 🗺️ 🚰 🏰 ⛺ ⚖️ 🏮 ⚓ 🏪 🌿 🪚 🗼) y los textos literales del Manual v0.10.0 y los archivos CSV.
              </p>
            </section>
          </div>
        )}
      </div>
    </aside>
  );
};
