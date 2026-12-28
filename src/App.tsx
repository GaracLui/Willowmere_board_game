import React, { useCallback, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Maximize2,
  Minus,
  Plus,
  Printer,
} from 'lucide-react';
import {
  BoardLayers,
  BoardTheme,
  COMBINED_CENTRAL_HEIGHT_MM,
  COMBINED_CENTRAL_WIDTH_MM,
  COMBINED_SHEET_HEIGHT_MM,
  COMBINED_SHEET_WIDTH_MM,
  DISTRICTS,
  DistrictId,
  GUILD_BOARD_HEIGHT_MM,
  GUILD_BOARD_WIDTH_MM,
  GUILDS,
  GuildId,
  PlayerCountFilter,
  SPLIT_BOARD_HEIGHT_MM,
  SPLIT_BOARD_WIDTH_MM,
} from './data/willowmereBoardData';
import {
  DistrictPreviewState,
  DistrictsTideBoardSVG,
} from './components/board/DistrictsTideBoardSVG';
import { ActionsRoundsBoardSVG } from './components/board/ActionsRoundsBoardSVG';
import { CombinedCentralBoardsSVG } from './components/board/CombinedCentralBoardsSVG';
import {
  GuildBoardSVG,
  GuildPreviewState,
} from './components/board/GuildBoardSVG';
import { AllGuildsSheetSVG } from './components/board/AllGuildsSheetSVG';
import {
  BoardViewMode,
  CentralLayoutMode,
  GuildLayoutMode,
  StudioSidebar,
} from './components/StudioSidebar';
import { copyBoardSvgToClipboard, downloadBoardSvg } from './utils/svgExport';
import {
  ALL_INITIAL_CARDS,
  WillowmereCard,
} from './data/willowmereCardsData';
import { CardStudioView } from './components/cards/CardStudioView';
import { TtsExportView } from './components/cards/TtsExportView';
import { PrintStudioView } from './components/print/PrintStudioView';
import { PnpExportConfig } from './utils/pnpExporter';
import { PromptStudioView } from './components/prompts/PromptStudioView';
import { WILLOWMERE_CUSTOM_SKILL_MD } from './data/willowmereSkillCatalog';
import {
  DEFAULT_TTS_DPI,
  TtsAssetMode,
  TtsDpiPreset,
  detectDefaultTtsAssetMode,
  exportCompleteTtsPackZip,
  getDefaultLocalPathForMode,
  triggerBlobDownload,
} from './utils/ttsBundleExporter';
import {
  CvdSimulationMode,
  PaletteMode,
  getCvdFilterCss,
} from './data/accessibilityPalette';
import {
  PaletteModeProvider,
  loadStoredPaletteMode,
  saveStoredPaletteMode,
} from './components/accessibility/PaletteContext';
import {
  AccessibilityToolbar,
  CvdFilterDefs,
} from './components/accessibility/CvdFilterDefs';

type StudioMode = 'central' | 'guilds' | 'cards' | 'prompts' | 'tts' | 'print';

function createInitialDistrictStates(): Record<DistrictId, DistrictPreviewState> {
  return DISTRICTS.reduce(
    (acc, d) => {
      acc[d.id] = { defense: 3, tempDefense: 0, floods: 0 };
      return acc;
    },
    {} as Record<DistrictId, DistrictPreviewState>
  );
}

function createInitialGuildStates(): Record<GuildId, GuildPreviewState> {
  return GUILDS.reduce(
    (acc, g) => {
      acc[g.id] = {
        workersPlaced: [true, true, true, false],
        madera: g.startingResources.wood,
        coral: g.startingResources.coral,
        laton: g.startingResources.brass,
        calidez: g.startingResources.warmth,
        reputacion: 0,
        indicatorsUsed: 0,
      };
      return acc;
    },
    {} as Record<GuildId, GuildPreviewState>
  );
}

export default function App() {
  const districtsSvgRef = useRef<SVGSVGElement | null>(null);
  const actionsSvgRef = useRef<SVGSVGElement | null>(null);
  const combinedCentralSvgRef = useRef<SVGSVGElement | null>(null);
  const guildSvgRef = useRef<SVGSVGElement | null>(null);
  const sheetSvgRef = useRef<SVGSVGElement | null>(null);

  const [studioMode, setStudioMode] = useState<StudioMode>('central');
  const [centralLayout, setCentralLayout] = useState<CentralLayoutMode>('districts');
  const [guildLayout, setGuildLayout] = useState<GuildLayoutMode>('single');
  const [theme, setTheme] = useState<BoardTheme>('blueprint');
  const [paletteMode, setPaletteMode] = useState<PaletteMode>(() =>
    loadStoredPaletteMode()
  );
  const [cvdSimulation, setCvdSimulation] = useState<CvdSimulationMode>('none');
  const [cards, setCards] = useState<WillowmereCard[]>(ALL_INITIAL_CARDS);
  const [showEnClaro, setShowEnClaro] = useState<boolean>(true);
  const [ttsDpiPreset, setTtsDpiPreset] = useState<TtsDpiPreset>(DEFAULT_TTS_DPI);
  const [ttsAssetMode, setTtsAssetMode] = useState<TtsAssetMode>(() =>
    detectDefaultTtsAssetMode()
  );
  const [ttsLocalPath, setTtsLocalPath] = useState<string>(() =>
    getDefaultLocalPathForMode(detectDefaultTtsAssetMode())
  );
  const [ttsBaseUrl, setTtsBaseUrl] = useState<string>('');
  const [isQuickTtsExporting, setIsQuickTtsExporting] = useState<boolean>(false);
  const [pnpConfig, setPnpConfig] = useState<PnpExportConfig>({
    boardSplitMode: 'two-a4',
    theme: 'print',
    showEnClaro: true,
    showCutMarks: true,
    includeCentral: true,
    includeGuilds: true,
    includeCards: true,
    includeCardBacks: true,
    includeManual: true,
    includePlayerAid: true,
    playerAidSets: 5,
    dpiPreset: 300,
    paletteMode: loadStoredPaletteMode(),
  });
  const [layers, setLayers] = useState<BoardLayers>({
    grid: true,
    riverContours: true,
    playerBadges: true,
    dimensions: true,
    cropMarks: true,
    ruleNotes: true,
  });
  const [playerCountFilter, setPlayerCountFilter] = useState<PlayerCountFilter>('all');

  // Central board interactive preview state
  const [activeGuild, setActiveGuild] = useState<GuildId>('carpinteros');
  const [tideLevel, setTideLevel] = useState<number>(2);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [stormLockD8, setStormLockD8] = useState<number | null>(null);
  const [placedMeeples, setPlacedMeeples] = useState<Record<string, GuildId>>({});
  const [districtStates, setDistrictStates] = useState<
    Record<DistrictId, DistrictPreviewState>
  >(createInitialDistrictStates);

  // Guild boards interactive preview state
  const [guildStates, setGuildStates] = useState<Record<GuildId, GuildPreviewState>>(
    createInitialGuildStates
  );

  const [showPreviewTokens, setShowPreviewTokens] = useState<boolean>(true);
  const [includePreviewInExport, setIncludePreviewInExport] = useState<boolean>(false);

  // Viewport Pan & Zoom
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragOrigin = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const showNotice = useCallback((msg: string) => {
    setFeedbackMessage(msg);
    window.setTimeout(() => {
      setFeedbackMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  const handlePaletteModeChange = useCallback((nextMode: PaletteMode) => {
    setPaletteMode(nextMode);
    saveStoredPaletteMode(nextMode);
    setPnpConfig((prev) => ({ ...prev, paletteMode: nextMode }));
  }, []);

  const handleToggleLayer = (key: keyof BoardLayers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNodeClick = (nodeId: string) => {
    if (!showPreviewTokens) setShowPreviewTokens(true);
    setPlacedMeeples((prev) => {
      const next = { ...prev };
      if (next[nodeId] === activeGuild) {
        delete next[nodeId];
      } else {
        next[nodeId] = activeGuild;
      }
      return next;
    });
  };

  const handleDistrictDefenseClick = (districtId: DistrictId, level: number) => {
    if (!showPreviewTokens) setShowPreviewTokens(true);
    setDistrictStates((prev) => ({
      ...prev,
      [districtId]: { ...prev[districtId], defense: level },
    }));
  };

  const handleDistrictTempClick = (districtId: DistrictId) => {
    if (!showPreviewTokens) setShowPreviewTokens(true);
    setDistrictStates((prev) => ({
      ...prev,
      [districtId]: {
        ...prev[districtId],
        tempDefense: (prev[districtId].tempDefense + 1) % 4,
      },
    }));
  };

  const handleDistrictFloodClick = (districtId: DistrictId) => {
    if (!showPreviewTokens) setShowPreviewTokens(true);
    setDistrictStates((prev) => ({
      ...prev,
      [districtId]: {
        ...prev[districtId],
        floods: (prev[districtId].floods + 1) % 5,
      },
    }));
  };

  const handleActionD8Click = (d8: number) => {
    if (!showPreviewTokens) setShowPreviewTokens(true);
    setStormLockD8((prev) => (prev === d8 ? null : d8));
  };

  const handleToggleGuildWorker = (guildId: GuildId, index: 0 | 1 | 2 | 3) => {
    if (!showPreviewTokens) setShowPreviewTokens(true);
    setGuildStates((prev) => {
      const curr = prev[guildId];
      const nextWorkers = [...curr.workersPlaced] as [boolean, boolean, boolean, boolean];
      nextWorkers[index] = !nextWorkers[index];
      return {
        ...prev,
        [guildId]: { ...curr, workersPlaced: nextWorkers },
      };
    });
  };

  const handleGuildResourceClick = (
    guildId: GuildId,
    resource: 'madera' | 'coral' | 'laton' | 'calidez',
    value: number
  ) => {
    if (!showPreviewTokens) setShowPreviewTokens(true);
    setGuildStates((prev) => ({
      ...prev,
      [guildId]: { ...prev[guildId], [resource]: value },
    }));
  };

  const handleGuildReputationClick = (guildId: GuildId, value: number) => {
    if (!showPreviewTokens) setShowPreviewTokens(true);
    setGuildStates((prev) => ({
      ...prev,
      [guildId]: { ...prev[guildId], reputacion: value },
    }));
  };

  const handleGuildIndicatorClick = (guildId: GuildId, clickedIndex: number) => {
    if (!showPreviewTokens) setShowPreviewTokens(true);
    setGuildStates((prev) => {
      const curr = prev[guildId];
      const nextCount = curr.indicatorsUsed === clickedIndex ? clickedIndex - 1 : clickedIndex;
      return {
        ...prev,
        [guildId]: { ...curr, indicatorsUsed: nextCount },
      };
    });
  };

  const handleUpdateGuildState = (guildId: GuildId, patch: Partial<GuildPreviewState>) => {
    if (!showPreviewTokens) setShowPreviewTokens(true);
    setGuildStates((prev) => ({
      ...prev,
      [guildId]: { ...prev[guildId], ...patch },
    }));
  };

  const boardView: BoardViewMode = studioMode === 'guilds' ? 'guilds' : 'central';

  const handleResetSimulation = () => {
    if (boardView === 'central') {
      setTideLevel(2);
      setCurrentRound(1);
      setStormLockD8(null);
      setPlacedMeeples({});
      setDistrictStates(createInitialDistrictStates());
    } else {
      setGuildStates(createInitialGuildStates());
    }
    showNotice('Estado de mesa restablecido');
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleSwitchStudioMode = (nextMode: StudioMode) => {
    setStudioMode(nextMode);
    handleResetView();
  };

  const handleUpdateCard = useCallback((updated: WillowmereCard) => {
    setCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  }, []);

  const handleResetCard = useCallback((cardId: string) => {
    const initial = ALL_INITIAL_CARDS.find((c) => c.id === cardId);
    if (!initial) return;
    setCards((prev) => prev.map((c) => (c.id === cardId ? initial : c)));
  }, []);

  const handleQuickTtsZipDownload = async () => {
    if (isQuickTtsExporting) return;
    setIsQuickTtsExporting(true);
    showNotice(`Generando pack completo TTS (${ttsDpiPreset} DPI máx.) (.zip)...`);
    try {
      const zipBlob = await exportCompleteTtsPackZip(cards, {
        baseUrl: ttsBaseUrl,
        assetMode: ttsAssetMode,
        localPath: ttsLocalPath,
        rulesPdfUrl: '',
        theme,
        showEnClaro,
        includeBoardsInJson: true,
        includeRulesInTable: true,
        dpiPreset: ttsDpiPreset,
        paletteMode,
      });
      triggerBlobDownload(zipBlob, 'willowmere-tts-pack.zip');
      showNotice('Pack completo Tabletop Simulator (.zip) descargado');
    } catch {
      showNotice('Error al generar el pack TTS');
    } finally {
      setIsQuickTtsExporting(false);
    }
  };

  const handleDownloadWillowmereSkill = () => {
    const blob = new Blob([WILLOWMERE_CUSTOM_SKILL_MD], {
      type: 'text/markdown;charset=utf-8',
    });
    triggerBlobDownload(blob, 'willowmere-game-dev-SKILL.md');
    showNotice('Archivo willowmere-game-dev-SKILL.md descargado');
  };

  const getActiveExportConfig = () => {
    if (boardView === 'central') {
      if (centralLayout === 'districts') {
        return {
          svg: districtsSvgRef.current,
          widthMm: SPLIT_BOARD_WIDTH_MM,
          heightMm: SPLIT_BOARD_HEIGHT_MM,
          filename: `willowmere-distritos-marea-${SPLIT_BOARD_WIDTH_MM}x${SPLIT_BOARD_HEIGHT_MM}mm.svg`,
          notice: 'Tablero 1/2 Distritos y Marea SVG (280 × 210 mm) descargado',
        };
      }
      if (centralLayout === 'actions') {
        return {
          svg: actionsSvgRef.current,
          widthMm: SPLIT_BOARD_WIDTH_MM,
          heightMm: SPLIT_BOARD_HEIGHT_MM,
          filename: `willowmere-acciones-rondas-${SPLIT_BOARD_WIDTH_MM}x${SPLIT_BOARD_HEIGHT_MM}mm.svg`,
          notice: 'Tablero 2/2 Acciones y Rondas SVG (280 × 210 mm) descargado',
        };
      }
      return {
        svg: combinedCentralSvgRef.current,
        widthMm: COMBINED_CENTRAL_WIDTH_MM,
        heightMm: COMBINED_CENTRAL_HEIGHT_MM,
        filename: `willowmere-tableros-centrales-${COMBINED_CENTRAL_WIDTH_MM}x${COMBINED_CENTRAL_HEIGHT_MM}mm.svg`,
        notice: 'Tableros Centrales Combinados SVG (572 × 210 mm) descargados',
      };
    }
    if (guildLayout === 'sheet') {
      return {
        svg: sheetSvgRef.current,
        widthMm: COMBINED_SHEET_WIDTH_MM,
        heightMm: COMBINED_SHEET_HEIGHT_MM,
        filename: `willowmere-lamina-5-gremios-${COMBINED_SHEET_WIDTH_MM}x${COMBINED_SHEET_HEIGHT_MM}mm.svg`,
        notice: 'Lámina 5 Gremios SVG (880 × 450 mm) descargada',
      };
    }
    return {
      svg: guildSvgRef.current,
      widthMm: GUILD_BOARD_WIDTH_MM,
      heightMm: GUILD_BOARD_HEIGHT_MM,
      filename: `willowmere-gremio-${activeGuild}-${GUILD_BOARD_WIDTH_MM}x${GUILD_BOARD_HEIGHT_MM}mm.svg`,
      notice: `Tablero de Gremio (${activeGuild}, 280 × 210 mm) descargado`,
    };
  };

  const handleExportSvg = () => {
    const cfg = getActiveExportConfig();
    if (!cfg.svg) return;
    downloadBoardSvg(cfg.svg, {
      includePreviewTokens: includePreviewInExport && showPreviewTokens,
      widthMm: cfg.widthMm,
      heightMm: cfg.heightMm,
      filename: cfg.filename,
    });
    showNotice(cfg.notice);
  };

  const handleExportCombinedSheet = () => {
    setStudioMode('guilds');
    setGuildLayout('sheet');
    window.setTimeout(() => {
      if (!sheetSvgRef.current) return;
      downloadBoardSvg(sheetSvgRef.current, {
        includePreviewTokens: includePreviewInExport && showPreviewTokens,
        widthMm: COMBINED_SHEET_WIDTH_MM,
        heightMm: COMBINED_SHEET_HEIGHT_MM,
        filename: `willowmere-lamina-5-gremios-${COMBINED_SHEET_WIDTH_MM}x${COMBINED_SHEET_HEIGHT_MM}mm.svg`,
      });
      showNotice('Lámina 5 Gremios SVG (880 × 450 mm) descargada');
    }, 60);
  };

  const handleCopySvg = async () => {
    const cfg = getActiveExportConfig();
    if (!cfg.svg) return;
    const ok = await copyBoardSvgToClipboard(cfg.svg, {
      includePreviewTokens: includePreviewInExport && showPreviewTokens,
      widthMm: cfg.widthMm,
      heightMm: cfg.heightMm,
    });
    showNotice(ok ? 'Código SVG copiado al portapapeles' : 'No se pudo copiar al portapapeles');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      setZoom((prev) => Math.min(2.8, Math.max(0.55, Number((prev * factor).toFixed(2)))));
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | SVGElement;
    if (target.closest('[data-interactive="true"]')) return;
    setIsDragging(true);
    dragOrigin.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOrigin.current) return;
    setPan({
      x: dragOrigin.current.panX + (e.clientX - dragOrigin.current.x),
      y: dragOrigin.current.panY + (e.clientY - dragOrigin.current.y),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragOrigin.current = null;
  };

  const placedMeepleCount = Object.keys(placedMeeples).length;
  const activeGuildInfo = GUILDS.find((g) => g.id === activeGuild) || GUILDS[0];
  const cvdFilter = getCvdFilterCss(cvdSimulation);

  return (
    <PaletteModeProvider mode={paletteMode}>
    <div className="h-screen w-screen overflow-hidden print:h-auto print:w-auto print:overflow-visible print:bg-white flex flex-col bg-[#071420] text-[#F0F6FA]">
      <CvdFilterDefs />
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="no-print h-14 shrink-0 px-6 border-b border-slate-800 bg-[#0A1929] flex items-center justify-between gap-8">
        {/* Zone 1: Single text element Brand Zone */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleResetView();
          }}
          className="text-xl font-bold tracking-tight font-display text-[#F0F6FA] whitespace-nowrap shrink-0"
        >
          Willowmere
        </a>

        {/* Zone 2: Concise single-line navigation links (5 links) */}
        <nav className="flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={() =>
              handleSwitchStudioMode(studioMode === 'guilds' ? 'guilds' : 'central')
            }
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
              studioMode === 'central' || studioMode === 'guilds'
                ? 'text-white underline decoration-[#67C6E3] decoration-2'
                : 'hover:text-white hover:underline'
            }`}
          >
            Tableros
          </button>
          <button
            type="button"
            onClick={() => handleSwitchStudioMode('cards')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
              studioMode === 'cards'
                ? 'text-white underline decoration-[#67C6E3] decoration-2'
                : 'hover:text-white hover:underline'
            }`}
          >
            Mazos y Cartas
          </button>
          <button
            type="button"
            onClick={() => handleSwitchStudioMode('prompts')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
              studioMode === 'prompts'
                ? 'text-white underline decoration-[#67C6E3] decoration-2'
                : 'hover:text-white hover:underline'
            }`}
          >
            Prompt Studio
          </button>
          <button
            type="button"
            onClick={() => handleSwitchStudioMode('tts')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
              studioMode === 'tts'
                ? 'text-white underline decoration-[#67C6E3] decoration-2'
                : 'hover:text-white hover:underline'
            }`}
          >
            Exportar TTS
          </button>
          <button
            type="button"
            onClick={() => handleSwitchStudioMode('print')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
              studioMode === 'print'
                ? 'text-white underline decoration-[#67C6E3] decoration-2'
                : 'hover:text-white hover:underline'
            }`}
          >
            Imprimir PnP
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          {studioMode === 'central' || studioMode === 'guilds' ? (
            <button
              type="button"
              onClick={handleExportSvg}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar SVG</span>
            </button>
          ) : studioMode === 'cards' ? (
            <button
              type="button"
              onClick={() => handleSwitchStudioMode('tts')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ir a Pack TTS</span>
            </button>
          ) : studioMode === 'prompts' ? (
            <button
              type="button"
              onClick={handleDownloadWillowmereSkill}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar SKILL.md</span>
            </button>
          ) : studioMode === 'print' ? (
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / PDF</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleQuickTtsZipDownload}
              disabled={isQuickTtsExporting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isQuickTtsExporting ? 'Generando...' : 'Descargar Pack TTS'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Accessibility Palette & Live CVD Simulator Toolbar (below 3-zone header) */}
      <AccessibilityToolbar
        paletteMode={paletteMode}
        onPaletteModeChange={handlePaletteModeChange}
        cvdSimulation={cvdSimulation}
        onCvdSimulationChange={setCvdSimulation}
      />

      {/* Main Workspace (CVD filter strictly preview-only; reset in @media print) */}
      <div
        className="cvd-preview-surface relative flex-1 min-h-0 print:flex-none print:block flex flex-col lg:flex-row"
        style={cvdFilter ? { filter: cvdFilter } : undefined}
      >
        {studioMode === 'cards' ? (
          <CardStudioView
            cards={cards}
            onUpdateCard={handleUpdateCard}
            onResetCard={handleResetCard}
            theme={theme}
            onThemeChange={setTheme}
            showEnClaro={showEnClaro}
            onToggleEnClaro={() => setShowEnClaro((v) => !v)}
            onNotice={showNotice}
          />
        ) : studioMode === 'prompts' ? (
          <PromptStudioView
            cards={cards}
            onNotice={showNotice}
            onDownloadSkill={handleDownloadWillowmereSkill}
          />
        ) : studioMode === 'tts' ? (
          <TtsExportView
            cards={cards}
            theme={theme}
            onThemeChange={setTheme}
            showEnClaro={showEnClaro}
            onToggleEnClaro={() => setShowEnClaro((v) => !v)}
            dpiPreset={ttsDpiPreset}
            onDpiPresetChange={setTtsDpiPreset}
            assetMode={ttsAssetMode}
            onAssetModeChange={(nextMode) => {
              setTtsAssetMode(nextMode);
              if (nextMode !== 'https') {
                setTtsLocalPath(getDefaultLocalPathForMode(nextMode));
              }
            }}
            localPath={ttsLocalPath}
            onLocalPathChange={setTtsLocalPath}
            baseUrl={ttsBaseUrl}
            onBaseUrlChange={setTtsBaseUrl}
            onNotice={showNotice}
          />
        ) : studioMode === 'print' ? (
          <PrintStudioView
            cards={cards}
            showEnClaro={showEnClaro}
            onToggleEnClaro={() => setShowEnClaro((v) => !v)}
            config={{ ...pnpConfig, paletteMode }}
            onConfigChange={setPnpConfig}
            onNotice={showNotice}
          />
        ) : (
          <>
        {/* Canvas Viewport */}
        <main
          className={`print-canvas relative flex-1 min-h-0 overflow-hidden flex items-center justify-center p-4 md:p-6 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {/* Quiet Top-Left Canvas Metadata (Zero-Pill unboxed text) */}
          <div className="no-print absolute top-3.5 left-4 z-10 pointer-events-none flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
            {boardView === 'central' ? (
              centralLayout === 'districts' ? (
                <>
                  <span>Tablero 1/2 · Distritos y Marea</span>
                  <span aria-hidden="true">·</span>
                  <span>280 × 210 mm</span>
                  <span aria-hidden="true">·</span>
                  <span>5 Distritos + Marea 0–20</span>
                </>
              ) : centralLayout === 'actions' ? (
                <>
                  <span>Tablero 2/2 · Acciones y Rondas</span>
                  <span aria-hidden="true">·</span>
                  <span>280 × 210 mm</span>
                  <span aria-hidden="true">·</span>
                  <span>30 nodos Ø 18 mm</span>
                </>
              ) : (
                <>
                  <span>Tableros Centrales Combinados</span>
                  <span aria-hidden="true">·</span>
                  <span>572 × 210 mm</span>
                  <span aria-hidden="true">·</span>
                  <span>2 × (280 × 210 mm)</span>
                </>
              )
            ) : guildLayout === 'single' ? (
              <>
                <span>{activeGuildInfo.fullTitle}</span>
                <span aria-hidden="true">·</span>
                <span>280 × 210 mm</span>
                <span aria-hidden="true">·</span>
                <span>Peón 16 mm · 10 Indicadores · Resumen 🏆</span>
              </>
            ) : (
              <>
                <span>Lámina Combinada 5 Gremios</span>
                <span aria-hidden="true">·</span>
                <span>880 × 450 mm</span>
                <span aria-hidden="true">·</span>
                <span>5 × (280 × 210 mm)</span>
              </>
            )}
          </div>

          {/* Quick Board Type + Sub-layout Switcher Strip */}
          <div className="no-print absolute top-3 right-4 z-10 hidden sm:flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0A1929]/95 border border-slate-800">
              <button
                type="button"
                onClick={() => handleSwitchStudioMode('central')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  boardView === 'central'
                    ? 'bg-[#67C6E3] text-[#071420] font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Centrales
              </button>
              <button
                type="button"
                onClick={() => handleSwitchStudioMode('guilds')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  boardView === 'guilds'
                    ? 'bg-[#67C6E3] text-[#071420] font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Gremios
              </button>
            </div>

            {boardView === 'central' ? (
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0A1929]/95 border border-slate-800">
                {(
                  [
                    { id: 'districts', label: '1/2 Distritos y Marea' },
                    { id: 'actions', label: '2/2 Acciones y Rondas' },
                    { id: 'combined', label: 'Ambos (2)' },
                  ] as { id: CentralLayoutMode; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setCentralLayout(opt.id);
                      handleResetView();
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      centralLayout === opt.id
                        ? 'bg-[#1D4E78] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0A1929]/95 border border-slate-800">
                {GUILDS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setGuildLayout('single');
                      setActiveGuild(g.id);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      guildLayout === 'single' && activeGuild === g.id
                        ? 'bg-[#1D4E78] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {g.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setGuildLayout('sheet')}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    guildLayout === 'sheet'
                      ? 'bg-[#1D4E78] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Todos (5)
                </button>
              </div>
            )}
          </div>

          {/* Scaled SVG Board Frame */}
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {boardView === 'central' && centralLayout === 'districts' && (
              <div className="w-full max-w-[980px] aspect-[280/210] shadow-2xl border border-slate-700/70 rounded-sm overflow-hidden">
                <DistrictsTideBoardSVG
                  ref={districtsSvgRef}
                  theme={theme}
                  layers={layers}
                  tideLevel={tideLevel}
                  districtStates={districtStates}
                  showPreviewTokens={showPreviewTokens}
                  onTideClick={setTideLevel}
                  onDistrictDefenseClick={handleDistrictDefenseClick}
                  onDistrictTempClick={handleDistrictTempClick}
                  onDistrictFloodClick={handleDistrictFloodClick}
                />
              </div>
            )}

            {boardView === 'central' && centralLayout === 'actions' && (
              <div className="w-full max-w-[980px] aspect-[280/210] shadow-2xl border border-slate-700/70 rounded-sm overflow-hidden">
                <ActionsRoundsBoardSVG
                  ref={actionsSvgRef}
                  theme={theme}
                  layers={layers}
                  playerCountFilter={playerCountFilter}
                  currentRound={currentRound}
                  stormLockD8={stormLockD8}
                  placedMeeples={placedMeeples}
                  showPreviewTokens={showPreviewTokens}
                  onNodeClick={handleNodeClick}
                  onRoundClick={setCurrentRound}
                  onActionD8Click={handleActionD8Click}
                />
              </div>
            )}

            {boardView === 'central' && centralLayout === 'combined' && (
              <div className="w-full max-w-[1260px] aspect-[572/210] shadow-2xl border border-slate-700/70 rounded-sm overflow-hidden">
                <CombinedCentralBoardsSVG
                  ref={combinedCentralSvgRef}
                  theme={theme}
                  layers={layers}
                  playerCountFilter={playerCountFilter}
                  tideLevel={tideLevel}
                  currentRound={currentRound}
                  stormLockD8={stormLockD8}
                  placedMeeples={placedMeeples}
                  districtStates={districtStates}
                  showPreviewTokens={showPreviewTokens}
                  onNodeClick={handleNodeClick}
                  onTideClick={setTideLevel}
                  onRoundClick={setCurrentRound}
                  onActionD8Click={handleActionD8Click}
                  onDistrictDefenseClick={handleDistrictDefenseClick}
                  onDistrictTempClick={handleDistrictTempClick}
                  onDistrictFloodClick={handleDistrictFloodClick}
                />
              </div>
            )}

            {boardView === 'guilds' && guildLayout === 'single' && (
              <div className="w-full max-w-[960px] aspect-[280/210] shadow-2xl border border-slate-700/70 rounded-sm overflow-hidden">
                <GuildBoardSVG
                  ref={guildSvgRef}
                  guildId={activeGuild}
                  theme={theme}
                  layers={layers}
                  state={guildStates[activeGuild]}
                  showPreviewTokens={showPreviewTokens}
                  onToggleWorker={handleToggleGuildWorker}
                  onResourceClick={handleGuildResourceClick}
                  onReputationClick={handleGuildReputationClick}
                  onIndicatorClick={handleGuildIndicatorClick}
                />
              </div>
            )}

            {boardView === 'guilds' && guildLayout === 'sheet' && (
              <div className="w-full max-w-[1220px] aspect-[880/450] shadow-2xl border border-slate-700/70 rounded-sm overflow-hidden">
                <AllGuildsSheetSVG
                  ref={sheetSvgRef}
                  theme={theme}
                  layers={layers}
                  guildStates={guildStates}
                  showPreviewTokens={showPreviewTokens}
                  onToggleWorker={handleToggleGuildWorker}
                  onResourceClick={handleGuildResourceClick}
                  onReputationClick={handleGuildReputationClick}
                  onIndicatorClick={handleGuildIndicatorClick}
                />
              </div>
            )}
          </div>

          {/* Bottom-Left Camera Controls */}
          <div className="no-print absolute bottom-4 left-4 z-10 flex items-center gap-1 p-1 rounded-lg bg-[#0A1929]/95 border border-slate-800">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.15).toFixed(2))))}
              className="p-2 text-slate-300 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Alejar"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono text-slate-200 tabular-nums min-w-[48px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.8, Number((z + 0.15).toFixed(2))))}
              className="p-2 text-slate-300 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Acercar"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="p-2 text-slate-300 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Encuadrar tablero"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleCopySvg}
              className="p-2 text-slate-300 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Copiar SVG"
              title="Copiar código SVG"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="p-2 text-slate-300 hover:text-white rounded hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Imprimir lámina"
              title="Imprimir lámina"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
          </div>
        </main>

        {/* Right Inspector Sidebar */}
        <StudioSidebar
          boardView={boardView}
          centralLayout={centralLayout}
          onCentralLayoutChange={(mode) => {
            setCentralLayout(mode);
            handleResetView();
          }}
          guildLayout={guildLayout}
          onGuildLayoutChange={(mode) => {
            setGuildLayout(mode);
            handleResetView();
          }}
          theme={theme}
          onThemeChange={setTheme}
          layers={layers}
          onToggleLayer={handleToggleLayer}
          playerCountFilter={playerCountFilter}
          onPlayerCountFilterChange={setPlayerCountFilter}
          activeGuild={activeGuild}
          onActiveGuildChange={setActiveGuild}
          tideLevel={tideLevel}
          onTideChange={setTideLevel}
          currentRound={currentRound}
          onRoundChange={setCurrentRound}
          stormLockD8={stormLockD8}
          onStormLockChange={setStormLockD8}
          placedMeepleCount={placedMeepleCount}
          guildStates={guildStates}
          onUpdateGuildState={handleUpdateGuildState}
          showPreviewTokens={showPreviewTokens}
          onTogglePreviewTokens={() => setShowPreviewTokens((v) => !v)}
          includePreviewInExport={includePreviewInExport}
          onToggleIncludePreviewInExport={() => setIncludePreviewInExport((v) => !v)}
          onClearMeeples={() => setPlacedMeeples({})}
          onResetSimulation={handleResetSimulation}
          onExportCurrentSvg={handleExportSvg}
          onExportCombinedSheetSvg={handleExportCombinedSheet}
        />
          </>
        )}

        {/* Global Feedback Toast */}
        {feedbackMessage && (
          <div className="no-print fixed bottom-4 right-4 z-30 flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0F2A44] border border-[#67C6E3] text-xs font-medium text-[#F0F6FA] shadow-lg">
            <Check className="w-3.5 h-3.5 text-[#67C6E3]" />
            <span>{feedbackMessage}</span>
          </div>
        )}
      </div>
    </div>
    </PaletteModeProvider>
  );
}
