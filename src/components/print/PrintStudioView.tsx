import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileArchive,
  Layers,
  Printer,
  Scissors,
} from 'lucide-react';
import { BoardTheme, GUILDS, GuildId } from '../../data/willowmereBoardData';
import { WillowmereCard } from '../../data/willowmereCardsData';
import { RULEBOOK_PAGES } from '../../data/willowmereRulesData';
import {
  PnpDpiPreset,
  PnpExportConfig,
  exportPnpZipPack,
  getPrintSheetSummary,
  resolvePlayerAidSetCount,
} from '../../utils/pnpExporter';
import { triggerBlobDownload } from '../../utils/ttsBundleExporter';
import {
  BoardSplitMode,
  CardGridPrintSheetSVG,
  CentralBoardPrintTileSVG,
  GuildBoardPrintSheetSVG,
  MAX_PLAYER_AID_SETS,
  MIN_PLAYER_AID_SETS,
  PlayerAidTarotPrintSheetSVG,
  RulebookPrintSheetSVG,
  buildCardPrintSheets,
  getCentralBoardTileSpecs,
} from './PrintSheets';

export type PrintSectionTab = 'central' | 'guilds' | 'cards' | 'manual' | 'aid';

export interface PrintStudioViewProps {
  cards: WillowmereCard[];
  showEnClaro: boolean;
  onToggleEnClaro: () => void;
  config: PnpExportConfig;
  onConfigChange: React.Dispatch<React.SetStateAction<PnpExportConfig>>;
  onNotice: (msg: string) => void;
}

export const PrintStudioView: React.FC<PrintStudioViewProps> = ({
  cards,
  showEnClaro,
  onToggleEnClaro,
  config,
  onConfigChange,
  onNotice,
}) => {
  const [activeSection, setActiveSection] = useState<PrintSectionTab>('central');
  const [tileIndex, setTileIndex] = useState<number>(0);
  const [guildIndex, setGuildIndex] = useState<number>(0);
  const [cardSheetIndex, setCardSheetIndex] = useState<number>(0);
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front');
  const [manualPageIndex, setManualPageIndex] = useState<number>(0);
  const [aidSetIndex, setAidSetIndex] = useState<number>(0);

  const [isExportingZip, setIsExportingZip] = useState<boolean>(false);
  const [exportPct, setExportPct] = useState<number>(0);
  const [exportLabel, setExportLabel] = useState<string>('');

  const centralTiles = useMemo(
    () => getCentralBoardTileSpecs(config.boardSplitMode),
    [config.boardSplitMode]
  );
  const portraitCentralTiles = useMemo(() => getCentralBoardTileSpecs('two-a4'), []);
  const cardSheets = useMemo(() => buildCardPrintSheets(cards), [cards]);

  const includePlayerAid = config.includePlayerAid !== false;
  const playerAidSets = resolvePlayerAidSetCount(config);
  const safeAidSetIndex = Math.min(aidSetIndex, playerAidSets - 1);

  const safeTileIndex = Math.min(tileIndex, centralTiles.length - 1);
  const activeTile = centralTiles[safeTileIndex];
  const activeGuild = GUILDS[guildIndex] || GUILDS[0];
  const safeCardSheetIndex = Math.min(cardSheetIndex, cardSheets.length - 1);
  const activeCardSheet = cardSheets[safeCardSheetIndex];
  const activeManualPage = RULEBOOK_PAGES[manualPageIndex] || RULEBOOK_PAGES[0];

  const effectiveConfig: PnpExportConfig = useMemo(
    () => ({
      ...config,
      showEnClaro,
      includePlayerAid,
      playerAidSets,
    }),
    [config, showEnClaro, includePlayerAid, playerAidSets]
  );

  const summary = useMemo(
    () => getPrintSheetSummary(cards, effectiveConfig),
    [cards, effectiveConfig]
  );

  const handleSetSplitMode = (mode: BoardSplitMode) => {
    onConfigChange((prev) => ({ ...prev, boardSplitMode: mode }));
    setTileIndex(0);
    setActiveSection('central');
  };

  const handleSetTheme = (theme: BoardTheme) => {
    onConfigChange((prev) => ({ ...prev, theme }));
  };

  const handlePrintBrowser = () => {
    if (summary.totalPages === 0) {
      onNotice('Activa al menos un componente para imprimir.');
      return;
    }
    window.print();
  };

  const handleDownloadZip = async () => {
    if (isExportingZip) return;
    if (summary.totalPages === 0) {
      onNotice('Activa al menos un componente para exportar.');
      return;
    }
    setIsExportingZip(true);
    setExportPct(2);
    setExportLabel('Preparando hojas A4...');
    try {
      const zipBlob = await exportPnpZipPack(cards, effectiveConfig, (pct, label) => {
        setExportPct(pct);
        setExportLabel(label);
      });
      triggerBlobDownload(zipBlob, 'willowmere-print-a4.zip');
      onNotice(`Pack Print & Play A4 (${summary.totalPages} páginas) descargado`);
    } catch {
      onNotice('Error al generar el pack Print & Play (.zip)');
    } finally {
      setIsExportingZip(false);
    }
  };

  // Determine preview page aspect ratio & label
  const previewMeta = useMemo(() => {
    if (activeSection === 'central') {
      const isPoster = activeTile.totalRows === 1 && activeTile.totalCols === 1;
      return {
        aspectClass: isPoster
          ? 'aspect-[572/210] max-w-[1000px]'
          : 'aspect-[210/297] max-w-[540px]',
        title: isPoster
          ? 'Tablero Central · Lámina Combinada'
          : `Tablero Central · ${activeTile.label}`,
        dims: isPoster
          ? '572 × 210 mm (Poster en ZIP · PDF en 4 A4 Verticales)'
          : '210 × 297 mm (A4 Vertical · 2 hojas por tablero · Escala 1.33×)',
      };
    }
    if (activeSection === 'guilds') {
      return {
        aspectClass: 'aspect-[297/210] max-w-[900px]',
        title: `${activeGuild.fullTitle} (${guildIndex + 1}/5)`,
        dims: '280 × 210 mm (Vista horizontal · PDF/ZIP rotado a A4 Vertical 1:1)',
      };
    }
    if (activeSection === 'cards') {
      return {
        aspectClass: 'aspect-[210/297] max-w-[540px]',
        title: `Mazos 3×3 · Hoja ${activeCardSheet.sheetIndex}/${activeCardSheet.totalSheets} (${
          cardSide === 'front' ? 'Anverso' : 'Dorso Espejado'
        })`,
        dims: '210 × 297 mm (A4 Vertical · Cartas 63 × 88 mm)',
      };
    }
    if (activeSection === 'aid') {
      return {
        aspectClass: 'aspect-[210/297] max-w-[540px]',
        title: `Cartas de Ayuda Tarot · Set ${safeAidSetIndex + 1}/${playerAidSets}`,
        dims: '210 × 297 mm (A4 Vertical · 4 caras 70 × 120 mm, 1 sola cara)',
      };
    }
    return {
      aspectClass: 'aspect-[210/297] max-w-[540px]',
      title: `Manual Ilustrado · Página ${activeManualPage.pageNumber}/${RULEBOOK_PAGES.length}`,
      dims: '210 × 297 mm (A4 Vertical)',
    };
  }, [
    activeSection,
    activeTile,
    activeGuild,
    guildIndex,
    activeCardSheet,
    cardSide,
    activeManualPage,
    safeAidSetIndex,
    playerAidSets,
  ]);

  return (
    <>
      {/* Interactive Print Studio Workspace (Hidden when printing) */}
      <div className="no-print flex-1 min-h-0 flex flex-col lg:flex-row bg-[#071420] text-[#F0F6FA]">
        {/* Left & Center Sheet Preview Stage */}
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#06111B]">
          {/* Section Bar & Sub-navigation */}
          <div className="shrink-0 px-5 py-3 border-b border-slate-800/90 bg-[#0A1929]/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(
                [
                  {
                    id: 'central',
                    label: `Tablero Central (${centralTiles.length})`,
                  },
                  {
                    id: 'guilds',
                    label: 'Tableros de Gremio (5)',
                  },
                  {
                    id: 'cards',
                    label: `Cartas 3×3 (${cardSheets.length})`,
                  },
                  {
                    id: 'manual',
                    label: `Manual A4 (${RULEBOOK_PAGES.length})`,
                  },
                  {
                    id: 'aid',
                    label: `Ayudas (${playerAidSets})`,
                  },
                ] as { id: PrintSectionTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSection(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeSection === tab.id
                      ? 'bg-[#1D4E78] text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
              <span>{previewMeta.title}</span>
              <span aria-hidden="true">·</span>
              <span>{previewMeta.dims}</span>
            </div>
          </div>

          {/* Interactive Sub-controls for Active Section */}
          <div className="shrink-0 px-5 py-2.5 border-b border-slate-800/70 bg-[#081523] flex flex-wrap items-center justify-between gap-3">
            {activeSection === 'central' && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1">
                  {centralTiles.map((tile, idx) => (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => setTileIndex(idx)}
                      className={`px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        safeTileIndex === idx
                          ? 'bg-[#67C6E3] text-[#071420] font-semibold'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                      }`}
                    >
                      {tile.label}
                    </button>
                  ))}
                </div>
                {centralTiles.length > 1 ? (
                  <span className="text-xs text-slate-400">
                    2 hojas A4 Verticales por tablero (Izq.+Der. con solapa de 5 mm · 373×280 mm ensamblado, 1.33×).
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">
                    PNG 572×210 mm incluido en el ZIP · El PDF usa las 4 hojas A4 Verticales (1.33×).
                  </span>
                )}
              </div>
            )}

            {activeSection === 'guilds' && (
              <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {GUILDS.map((g, idx) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGuildIndex(idx)}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        guildIndex === idx
                          ? 'bg-[#67C6E3] text-[#071420] font-semibold'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                      }`}
                    >
                      {g.name}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-400">
                  Vista previa horizontal · PDF/ZIP en A4 Vertical (rot. 90°).
                </span>
              </div>
            )}

            {activeSection === 'cards' && (
              <div className="flex flex-wrap items-center justify-between w-full gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCardSheetIndex((i) => Math.max(0, i - 1))}
                    disabled={safeCardSheetIndex === 0}
                    className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
                    aria-label="Hoja anterior"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 text-xs font-mono text-slate-200 tabular-nums whitespace-nowrap shrink-0">
                    Hoja {activeCardSheet.sheetIndex} / {activeCardSheet.totalSheets} ({activeCardSheet.deckSummary})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCardSheetIndex((i) => Math.min(cardSheets.length - 1, i + 1))
                    }
                    disabled={safeCardSheetIndex >= cardSheets.length - 1}
                    className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
                    aria-label="Hoja siguiente"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-900 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setCardSide('front')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cardSide === 'front'
                        ? 'bg-[#1D4E78] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Anverso (3×3)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardSide('back')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cardSide === 'back'
                        ? 'bg-[#1D4E78] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Dorso Espejado (Dúplex)
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'manual' && (
              <div className="flex items-center gap-1 overflow-x-auto">
                {RULEBOOK_PAGES.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setManualPageIndex(idx)}
                    className={`px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      manualPageIndex === idx
                        ? 'bg-[#67C6E3] text-[#071420] font-semibold'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    Pág. {p.pageNumber}
                  </button>
                ))}
              </div>
            )}

            {activeSection === 'aid' && (
              <div className="flex flex-wrap items-center justify-between w-full gap-3">
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: playerAidSets }, (_, idx) => (
                    <button
                      key={`aid-tab-${idx + 1}`}
                      type="button"
                      onClick={() => setAidSetIndex(idx)}
                      className={`px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        safeAidSetIndex === idx
                          ? 'bg-[#67C6E3] text-[#071420] font-semibold'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                      }`}
                    >
                      Set {idx + 1}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-400">
                  1 hoja A4 por set · Recorta y une 1A+1B y 2A+2B dorso con dorso en funda Tarot.
                </span>
              </div>
            )}
          </div>

          {/* Centered A4 Sheet Canvas Stage */}
          <div className="flex-1 min-h-0 overflow-auto p-6 flex items-center justify-center">
            <div
              className={`w-full ${previewMeta.aspectClass} shadow-2xl border border-slate-700/80 rounded-sm overflow-hidden bg-white`}
            >
              {activeSection === 'central' && (
                <CentralBoardPrintTileSVG
                  tile={activeTile}
                  theme={config.theme}
                  showCutMarks={config.showCutMarks}
                  patternPrefix={`preview-central-${activeTile.id}`}
                />
              )}
              {activeSection === 'guilds' && (
                <GuildBoardPrintSheetSVG
                  guildId={activeGuild.id as GuildId}
                  theme={config.theme}
                  showCutMarks={config.showCutMarks}
                  patternPrefix={`preview-guild-${activeGuild.id}`}
                />
              )}
              {activeSection === 'cards' && (
                <CardGridPrintSheetSVG
                  sheet={activeCardSheet}
                  side={cardSide}
                  theme={config.theme}
                  showEnClaro={showEnClaro}
                  showCutMarks={config.showCutMarks}
                />
              )}
              {activeSection === 'manual' && (
                <RulebookPrintSheetSVG
                  page={activeManualPage}
                  totalPages={RULEBOOK_PAGES.length}
                />
              )}
              {activeSection === 'aid' && (
                <PlayerAidTarotPrintSheetSVG
                  setIndex={safeAidSetIndex + 1}
                  totalSets={playerAidSets}
                  showCutMarks={config.showCutMarks}
                  clipPrefix={`preview-aid-${safeAidSetIndex + 1}`}
                />
              )}
            </div>
          </div>
        </main>

        {/* Right Print Configuration & Export Inspector */}
        <aside className="w-full lg:w-[350px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#0A1929] flex flex-col overflow-y-auto">
          <div className="p-5 space-y-5">
            <div>
              <h2 className="text-sm font-bold tracking-wide uppercase font-display text-white">
                Estudio Print &amp; Play (A4)
              </h2>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                Prepara todas las hojas a escala física real 100 % en A4 (210 × 297 mm) para imprimir desde el navegador o descargar en PNG a 300 DPI.
              </p>
            </div>

            {/* Central Board Split Selector */}
            <section className="space-y-2.5 pt-3 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#67C6E3]" />
                  Formato Tableros Centrales (×2)
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    {
                      mode: 'two-a4',
                      title: '4 Hojas A4 Verticales (2 por tablero · 1.33×)',
                      desc: 'Distritos+Marea y Acciones+Rondas en 373×280 mm ensamblados',
                    },
                    {
                      mode: 'poster',
                      title: '4 Hojas A4 + Poster Combinado (ZIP)',
                      desc: 'PDF en 4 A4 Verticales + PNG 572×210 mm suelto en ZIP',
                    },
                  ] as { mode: BoardSplitMode; title: string; desc: string }[]
                ).map((opt) => {
                  const selected = config.boardSplitMode === opt.mode;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      onClick={() => handleSetSplitMode(opt.mode)}
                      className={`text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#102E47] border-[#67C6E3] text-white'
                          : 'bg-[#081523] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-semibold">{opt.title}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Ink Theme & Options */}
            <section className="space-y-2.5 pt-3 border-t border-slate-800/80">
              <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5 text-[#67C6E3]" />
                Tinta y Guías de Corte
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSetTheme('print')}
                  className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    config.theme === 'print'
                      ? 'bg-[#67C6E3] text-[#071420] border-[#67C6E3] font-semibold'
                      : 'bg-[#081523] text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  Papel Blanco · Color
                </button>
                <button
                  type="button"
                  onClick={() => handleSetTheme('blueprint')}
                  className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    config.theme === 'blueprint'
                      ? 'bg-[#67C6E3] text-[#071420] border-[#67C6E3] font-semibold'
                      : 'bg-[#081523] text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  Blueprint Cian
                </button>
              </div>

              <label className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer pt-1">
                <span>Marcas de corte y cruces de registro (+)</span>
                <input
                  type="checkbox"
                  checked={config.showCutMarks}
                  onChange={() =>
                    onConfigChange((prev) => ({ ...prev, showCutMarks: !prev.showCutMarks }))
                  }
                  className="accent-[#67C6E3] w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer">
                <span>Bloque &quot;En claro&quot; en las 114 cartas</span>
                <input
                  type="checkbox"
                  checked={showEnClaro}
                  onChange={onToggleEnClaro}
                  className="accent-[#67C6E3] w-4 h-4 cursor-pointer"
                />
              </label>
            </section>

            {/* Included Components Checklist */}
            <section className="space-y-2 pt-3 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">
                  Componentes a Imprimir
                </span>
                <span className="text-xs font-mono text-[#67C6E3] tabular-nums">
                  {summary.totalPages} págs.
                </span>
              </div>

              <label className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer">
                <span>Tablero Central ×2 ({summary.centralPages} hojas A4)</span>
                <input
                  type="checkbox"
                  checked={config.includeCentral}
                  onChange={() =>
                    onConfigChange((prev) => ({ ...prev, includeCentral: !prev.includeCentral }))
                  }
                  className="accent-[#67C6E3] w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer">
                <span>5 Tableros de Gremio (5 A4 Vert.)</span>
                <input
                  type="checkbox"
                  checked={config.includeGuilds}
                  onChange={() =>
                    onConfigChange((prev) => ({ ...prev, includeGuilds: !prev.includeGuilds }))
                  }
                  className="accent-[#67C6E3] w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer">
                <span>114 Cartas 3×3 ({cardSheets.length} A4 Vert.)</span>
                <input
                  type="checkbox"
                  checked={config.includeCards}
                  onChange={() =>
                    onConfigChange((prev) => ({ ...prev, includeCards: !prev.includeCards }))
                  }
                  className="accent-[#67C6E3] w-4 h-4 cursor-pointer"
                />
              </label>

              <label
                className={`flex items-center justify-between gap-2 text-xs pl-3 ${
                  config.includeCards ? 'text-slate-300 cursor-pointer' : 'text-slate-500'
                }`}
              >
                <span>Incluir dorsos espejados (dúplex)</span>
                <input
                  type="checkbox"
                  disabled={!config.includeCards}
                  checked={config.includeCardBacks}
                  onChange={() =>
                    onConfigChange((prev) => ({
                      ...prev,
                      includeCardBacks: !prev.includeCardBacks,
                    }))
                  }
                  className="accent-[#67C6E3] w-4 h-4 cursor-pointer disabled:opacity-40"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer">
                <span>Manual Papel Blanco · Color ({RULEBOOK_PAGES.length} A4)</span>
                <input
                  type="checkbox"
                  checked={config.includeManual}
                  onChange={() =>
                    onConfigChange((prev) => ({ ...prev, includeManual: !prev.includeManual }))
                  }
                  className="accent-[#67C6E3] w-4 h-4 cursor-pointer"
                />
              </label>

              <div className="space-y-1.5 pt-1">
                <label className="flex items-center justify-between gap-2 text-xs text-slate-300 cursor-pointer">
                  <span>Cartas de Ayuda Tarot ({summary.playerAidPages} A4)</span>
                  <input
                    type="checkbox"
                    checked={includePlayerAid}
                    onChange={() =>
                      onConfigChange((prev) => ({
                        ...prev,
                        includePlayerAid: !(prev.includePlayerAid !== false),
                      }))
                    }
                    className="accent-[#67C6E3] w-4 h-4 cursor-pointer"
                  />
                </label>

                <div
                  className={`flex items-center justify-between gap-2 pl-3 text-xs ${
                    includePlayerAid ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  <span>Sets de jugador (1 hoja / set)</span>
                  <div className="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#081523] p-0.5">
                    <button
                      type="button"
                      disabled={!includePlayerAid || playerAidSets <= MIN_PLAYER_AID_SETS}
                      onClick={() =>
                        onConfigChange((prev) => ({
                          ...prev,
                          playerAidSets: Math.max(
                            MIN_PLAYER_AID_SETS,
                            resolvePlayerAidSetCount(prev) - 1
                          ),
                        }))
                      }
                      className="px-2 py-0.5 text-xs font-mono rounded hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                      aria-label="Reducir sets de ayuda"
                    >
                      −
                    </button>
                    <span className="px-1.5 text-xs font-mono tabular-nums text-slate-100">
                      {playerAidSets}
                    </span>
                    <button
                      type="button"
                      disabled={!includePlayerAid || playerAidSets >= MAX_PLAYER_AID_SETS}
                      onClick={() =>
                        onConfigChange((prev) => ({
                          ...prev,
                          playerAidSets: Math.min(
                            MAX_PLAYER_AID_SETS,
                            resolvePlayerAidSetCount(prev) + 1
                          ),
                        }))
                      }
                      className="px-2 py-0.5 text-xs font-mono rounded hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                      aria-label="Aumentar sets de ayuda"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* ZIP DPI Resolution */}
            <section className="space-y-2 pt-3 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">
                  Resolución PNG del Pack ZIP
                </span>
                <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                  {config.dpiPreset === 300 ? '2480 × 3508 px' : '1240 × 1754 px'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {([300, 150] as PnpDpiPreset[]).map((dpi) => (
                  <button
                    key={dpi}
                    type="button"
                    onClick={() => onConfigChange((prev) => ({ ...prev, dpiPreset: dpi }))}
                    className={`px-3 py-1.5 text-xs font-mono rounded border transition-colors whitespace-nowrap cursor-pointer ${
                      config.dpiPreset === dpi
                        ? 'bg-[#1D4E78] border-[#67C6E3] text-white font-semibold'
                        : 'bg-[#081523] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {dpi} DPI {dpi === 300 ? '(Imprenta)' : '(Borrador)'}
                  </button>
                ))}
              </div>
            </section>

            {/* Actions */}
            <section className="space-y-2.5 pt-3 border-t border-slate-800/80">
              <button
                type="button"
                onClick={handlePrintBrowser}
                disabled={summary.totalPages === 0}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir / Guardar PDF ({summary.totalPages} págs.)</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={isExportingZip || summary.totalPages === 0}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4E78] hover:bg-[#266294] border border-[#3B7BA8] rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40"
              >
                {isExportingZip ? (
                  <>
                    <Download className="w-4 h-4 animate-bounce" />
                    <span>Generando ZIP ({exportPct}%)...</span>
                  </>
                ) : (
                  <>
                    <FileArchive className="w-4 h-4" />
                    <span>Descargar Pack PnP A4 (.zip)</span>
                  </>
                )}
              </button>

              {isExportingZip && (
                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-[#67C6E3] transition-all duration-150"
                      style={{ width: `${exportPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-mono text-slate-400 truncate">
                    {exportLabel}
                  </p>
                </div>
              )}

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Consejo: en el cuadro de impresión selecciona <strong className="text-slate-200">Escala 100 % / Tamaño real</strong> y activa gráficos en segundo plano.
              </p>
            </section>
          </div>
        </aside>
      </div>

      {/* Multi-Page Print-Only DOM (100% Uniform A4 Portrait 210×297 mm for PDF) */}
      <div className="pnp-print-root hidden print:block">
        {config.includeCentral &&
          portraitCentralTiles.map((tile) => (
            <section key={`print-central-${tile.id}`} className="pnp-page pnp-page-portrait">
              <CentralBoardPrintTileSVG
                tile={tile}
                theme={config.theme}
                showCutMarks={config.showCutMarks}
                patternPrefix={`domprint-central-${tile.id}`}
                rotatedPortrait
              />
            </section>
          ))}

        {config.includeGuilds &&
          GUILDS.map((guild) => (
            <section key={`print-guild-${guild.id}`} className="pnp-page pnp-page-portrait">
              <GuildBoardPrintSheetSVG
                guildId={guild.id}
                theme={config.theme}
                showCutMarks={config.showCutMarks}
                patternPrefix={`domprint-guild-${guild.id}`}
                rotatedPortrait
              />
            </section>
          ))}

        {config.includeCards &&
          cardSheets.map((sheet) => (
            <React.Fragment key={`print-cards-${sheet.sheetIndex}`}>
              <section className="pnp-page pnp-page-portrait">
                <CardGridPrintSheetSVG
                  sheet={sheet}
                  side="front"
                  theme={config.theme}
                  showEnClaro={showEnClaro}
                  showCutMarks={config.showCutMarks}
                />
              </section>
              {config.includeCardBacks && (
                <section className="pnp-page pnp-page-portrait">
                  <CardGridPrintSheetSVG
                    sheet={sheet}
                    side="back"
                    theme={config.theme}
                    showEnClaro={showEnClaro}
                    showCutMarks={config.showCutMarks}
                  />
                </section>
              )}
            </React.Fragment>
          ))}

        {config.includeManual &&
          RULEBOOK_PAGES.map((page) => (
            <section key={`print-manual-${page.id}`} className="pnp-page pnp-page-portrait">
              <RulebookPrintSheetSVG
                page={page}
                totalPages={RULEBOOK_PAGES.length}
              />
            </section>
          ))}

        {includePlayerAid &&
          Array.from({ length: playerAidSets }, (_, idx) => (
            <section key={`print-aid-set-${idx + 1}`} className="pnp-page pnp-page-portrait">
              <PlayerAidTarotPrintSheetSVG
                setIndex={idx + 1}
                totalSets={playerAidSets}
                showCutMarks={config.showCutMarks}
                clipPrefix={`domprint-aid-${idx + 1}`}
              />
            </section>
          ))}
      </div>
    </>
  );
};
