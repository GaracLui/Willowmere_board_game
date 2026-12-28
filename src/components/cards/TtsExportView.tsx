import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  FolderArchive,
  Layers,
  Loader2,
} from 'lucide-react';
import { BoardTheme } from '../../data/willowmereBoardData';
import { WillowmereCard } from '../../data/willowmereCardsData';
import {
  PLAYER_AID_CARDS,
  PlayerAidSideId,
  RULEBOOK_PAGES,
  TTS_RULES_NOTEBOOK_TABS_FULL,
} from '../../data/willowmereRulesData';
import { usePaletteMode } from '../accessibility/PaletteContext';
import { CardSVG } from './CardSVG';
import { CardBackSVG } from './CardBackSVG';
import { PlayerAidCardSVG } from '../rules/PlayerAidCardSVG';
import { RulebookPageSVG } from '../rules/RulebookPageSVG';
import {
  TTS_ICON_SIZE_PX,
  WillowmereCrestSVG,
} from '../rules/WillowmereCrestSVG';
import {
  TtsAssetMode,
  TtsBundleConfig,
  TtsDpiPreset,
  buildTtsDeckSpecs,
  exportCompleteTtsPackZip,
  exportCsvOnlyZip,
  generateTtsSaveObject,
  getResolvedAssetBaseUrl,
  getTtsExportDimensions,
  renderCardBackSvgMarkup,
  renderDeckSheetPngBlob,
  renderPlayerAidSvgMarkup,
  renderRulebookPageSvgMarkup,
  renderWelcomePlacardSvgMarkup,
  renderWillowmereIconSvgMarkup,
  svgMarkupToPngBlob,
  triggerBlobDownload,
} from '../../utils/ttsBundleExporter';

export interface TtsExportViewProps {
  cards: WillowmereCard[];
  theme: BoardTheme;
  onThemeChange: (theme: BoardTheme) => void;
  showEnClaro: boolean;
  onToggleEnClaro: () => void;
  dpiPreset: TtsDpiPreset;
  onDpiPresetChange: (dpi: TtsDpiPreset) => void;
  assetMode: TtsAssetMode;
  onAssetModeChange: (mode: TtsAssetMode) => void;
  localPath: string;
  onLocalPathChange: (path: string) => void;
  baseUrl: string;
  onBaseUrlChange: (url: string) => void;
  onNotice: (msg: string) => void;
}

type TtsPreviewTab = 'crest' | 'rulebook' | 'aid' | 'notebook' | 'decks';

const ASSET_MODE_OPTIONS: { value: TtsAssetMode; label: string }[] = [
  { value: 'linux', label: 'Linux' },
  { value: 'windows', label: 'Windows' },
  { value: 'macos', label: 'macOS' },
  { value: 'https', label: 'HTTPS' },
];

const DPI_PRESET_OPTIONS: { value: TtsDpiPreset; label: string }[] = [
  { value: 160, label: '160 DPI' },
  { value: 225, label: '225 DPI' },
  { value: 300, label: '300 DPI Máx.' },
];

function stripTtsBbCode(raw: string): string {
  return raw
    .replace(/\[b\]|\[\/b\]|\[i\]|\[\/i\]|\[u\]|\[\/u\]|\[-\]/g, '')
    .replace(/\[[0-9A-Fa-f]{6}\]/g, '');
}

export const TtsExportView: React.FC<TtsExportViewProps> = ({
  cards,
  theme,
  onThemeChange,
  showEnClaro,
  onToggleEnClaro,
  dpiPreset,
  onDpiPresetChange,
  assetMode,
  onAssetModeChange,
  localPath,
  onLocalPathChange,
  baseUrl,
  onBaseUrlChange,
  onNotice,
}) => {
  const paletteMode = usePaletteMode();
  const [rulesPdfUrl, setRulesPdfUrl] = useState<string>('');
  const [includeBoardsInJson, setIncludeBoardsInJson] = useState<boolean>(true);
  const [includeRulesInTable, setIncludeRulesInTable] = useState<boolean>(true);
  const [previewTab, setPreviewTab] = useState<TtsPreviewTab>('rulebook');
  const [selectedDeckId, setSelectedDeckId] = useState<string>('distrito_muelle');
  const [selectedRulePage, setSelectedRulePage] = useState<number>(1);
  const [selectedNotebookIdx, setSelectedNotebookIdx] = useState<number>(0);

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [progressLabel, setProgressLabel] = useState<string>('');

  const exportDims = useMemo(() => getTtsExportDimensions(dpiPreset), [dpiPreset]);
  const deckSpecs = useMemo(
    () => buildTtsDeckSpecs(cards, dpiPreset),
    [cards, dpiPreset]
  );

  const activeSpec =
    deckSpecs.find((s) => s.id === selectedDeckId) || deckSpecs[0];
  const activeRulePage =
    RULEBOOK_PAGES.find((p) => p.pageNumber === selectedRulePage) || RULEBOOK_PAGES[0];
  const activeNotebookTab =
    TTS_RULES_NOTEBOOK_TABS_FULL[selectedNotebookIdx] || TTS_RULES_NOTEBOOK_TABS_FULL[0];

  const resolvedPreviewPrefix = useMemo(
    () => getResolvedAssetBaseUrl({ baseUrl, assetMode, localPath }),
    [baseUrl, assetMode, localPath]
  );

  const fidelitySpecs = useMemo(
    () => [
      {
        id: 'Textos 100% CSV y Derechos de Autor (Luis Alfredo Garacciolo)',
        detail:
          'Cartas, tableros y manual usan los textos literales de Distritos.csv, Monumentos.csv, Eventos.csv, Planos.csv y Reglas_0.10.0.md, e incluyen LEGAL_AND_COPYRIGHT.txt (© 2026 Luis Alfredo Garacciolo · Todos los derechos reservados / All Rights Reserved).',
      },
      {
        id: 'Tableros Custom_Board Nativos + Fichas Rectangulares Exactas',
        detail:
          '2 Tableros Centrales 280×210 mm (Custom_Board 0.50: Distritos+Marea y Acciones+Rondas) y 5 Tableros de Gremio (Custom_Board 0.42) toman su proporción del PNG. Manual A4 en papel blanco e iconos a color (3.612×5.108), Cartas de Ayuda Tarot 70×120 mm (1.40×2.40) y Cartel (2.408×1.548) usan Custom_Tile rectangular.',
      },
      {
        id: 'Logo Saved Objects + Cartel de Bienvenida en Mesa',
        detail:
          'Incluye Willowmere.png (256×256 px) junto a Willowmere.json para identificar el juego en Saved Objects y un Cartel Ilustrado de Bienvenida (140×90 mm) en mesa para orientar a nuevos testers.',
      },
      {
        id: 'Instaladores 1-Clic Linux / macOS / Windows',
        detail:
          'El ZIP incluye install_linux_mac.sh (permiso ejecutable +x, detecta Steam nativo/Flatpak/Proton) e install_windows.bat para copiar Willowmere.json + Willowmere.png y reescribir todas las rutas automáticamente.',
      },
    ],
    []
  );

  const bundleConfig: TtsBundleConfig = useMemo(
    () => ({
      baseUrl,
      assetMode,
      localPath,
      rulesPdfUrl,
      theme,
      showEnClaro,
      includeBoardsInJson,
      includeRulesInTable,
      dpiPreset,
      paletteMode,
    }),
    [
      baseUrl,
      assetMode,
      localPath,
      rulesPdfUrl,
      theme,
      showEnClaro,
      includeBoardsInJson,
      includeRulesInTable,
      dpiPreset,
      paletteMode,
    ]
  );

  const handleDownloadFullZip = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setProgressPct(2);
    setProgressLabel(`Preparando renderizado a ${dpiPreset} DPI máx...`);
    try {
      const zipBlob = await exportCompleteTtsPackZip(
        cards,
        bundleConfig,
        (pct, label) => {
          setProgressPct(pct);
          setProgressLabel(label);
        }
      );
      triggerBlobDownload(zipBlob, 'willowmere-tts-pack.zip');
      onNotice(`Pack completo TTS (${dpiPreset} DPI máx.) (.zip) descargado`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Error al generar el pack TTS.';
      onNotice(message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadJsonOnly = () => {
    const jsonObj = generateTtsSaveObject(cards, bundleConfig);
    const blob = new Blob([JSON.stringify(jsonObj, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    triggerBlobDownload(blob, 'willowmere_all_decks.json');
    onNotice(`willowmere_all_decks.json (${dpiPreset} DPI) descargado`);
  };

  const handleDownloadCsvsZip = async () => {
    const zipBlob = await exportCsvOnlyZip(cards);
    triggerBlobDownload(zipBlob, 'willowmere-csvs.zip');
    onNotice('4 archivos CSV (.zip) descargados');
  };

  const handleDownloadSingleDeckSheet = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setProgressPct(10);
    const totalFiles = activeSpec.chunks.length + 1;
    try {
      for (let i = 0; i < activeSpec.chunks.length; i += 1) {
        const chunk = activeSpec.chunks[i];
        setProgressPct(Math.round(((i + 0.5) / totalFiles) * 90));
        setProgressLabel(
          `Generando ${chunk.faceRelPath} (${chunk.widthPx} × ${chunk.heightPx} px · ${activeSpec.effectiveDpi} DPI)...`
        );
        const sheetBlob = await renderDeckSheetPngBlob(
          chunk.cards,
          theme,
          showEnClaro,
          chunk.cols,
          activeSpec.cellWidthPx,
          activeSpec.cellHeightPx,
          activeSpec.effectiveDpi,
          paletteMode
        );
        const faceName =
          chunk.faceRelPath.split('/').pop() ||
          `${activeSpec.id}_sheet_${chunk.chunkIndex}.png`;
        triggerBlobDownload(sheetBlob, faceName);
      }

      setProgressPct(85);
      setProgressLabel(
        `Generando ${activeSpec.backRelPath} (${activeSpec.effectiveDpi} DPI)...`
      );
      const backMarkup = renderCardBackSvgMarkup(
        activeSpec.backSpec,
        theme,
        activeSpec.cellWidthPx,
        activeSpec.cellHeightPx,
        paletteMode
      );
      const backBlob = await svgMarkupToPngBlob(
        backMarkup,
        activeSpec.cellWidthPx,
        activeSpec.cellHeightPx,
        theme === 'blueprint' ? '#071420' : '#FFFFFF',
        activeSpec.effectiveDpi
      );
      const backName =
        activeSpec.backRelPath.split('/').pop() || `back_${activeSpec.id}.png`;
      triggerBlobDownload(backBlob, backName);

      setProgressPct(100);
      setProgressLabel('Láminas y dorso descargados');
      onNotice(
        `${activeSpec.title} (${activeSpec.chunks.length} ${
          activeSpec.chunks.length > 1 ? 'láminas' : 'lámina'
        } + dorso a ${activeSpec.effectiveDpi} DPI) descargado`
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadSingleRulePage = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setProgressPct(45);
    setProgressLabel(
      `Renderizando ${activeRulePage.filename} (${exportDims.rulebookPage.widthPx} × ${exportDims.rulebookPage.heightPx} px)...`
    );
    try {
      const markup = renderRulebookPageSvgMarkup(
        activeRulePage,
        exportDims.rulebookPage.widthPx,
        exportDims.rulebookPage.heightPx,
        paletteMode
      );
      const blob = await svgMarkupToPngBlob(
        markup,
        exportDims.rulebookPage.widthPx,
        exportDims.rulebookPage.heightPx,
        '#FFFFFF',
        exportDims.rulebookPage.effectiveDpi
      );
      triggerBlobDownload(blob, activeRulePage.filename);
      setProgressPct(100);
      setProgressLabel(`${activeRulePage.filename} descargada`);
      onNotice(
        `Manual Pág. ${activeRulePage.pageNumber}/${RULEBOOK_PAGES.length} (${exportDims.rulebookPage.effectiveDpi} DPI) descargada`
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPlayerAidPngs = async () => {
    if (isExporting) return;
    setIsExporting(true);
    const aidFiles: { side: PlayerAidSideId; filename: string }[] = [
      { side: 'aid1_front', filename: 'ayuda_1a_ronda.png' },
      { side: 'aid1_back', filename: 'ayuda_1b_acciones.png' },
      { side: 'aid2_front', filename: 'ayuda_2a_embate.png' },
      { side: 'aid2_back', filename: 'ayuda_2b_marea_leyenda.png' },
    ];
    try {
      for (let i = 0; i < aidFiles.length; i += 1) {
        const item = aidFiles[i];
        setProgressPct(Math.round(((i + 0.5) / aidFiles.length) * 100));
        setProgressLabel(
          `Renderizando ${item.filename} (${exportDims.playerAid.widthPx} × ${exportDims.playerAid.heightPx} px)...`
        );
        const blob = await svgMarkupToPngBlob(
          renderPlayerAidSvgMarkup(
            item.side,
            exportDims.playerAid.widthPx,
            exportDims.playerAid.heightPx,
            paletteMode
          ),
          exportDims.playerAid.widthPx,
          exportDims.playerAid.heightPx,
          '#FFFFFF',
          exportDims.playerAid.effectiveDpi
        );
        triggerBlobDownload(blob, item.filename);
      }

      setProgressPct(100);
      setProgressLabel('2 Cartas de Ayuda (4 caras) descargadas');
      onNotice(
        `2 Cartas de Ayuda (${exportDims.playerAid.effectiveDpi} DPI, 4 caras) descargadas`
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadCrestAssets = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setProgressPct(40);
    setProgressLabel(`Renderizando Willowmere.png (${TTS_ICON_SIZE_PX}×${TTS_ICON_SIZE_PX} px)...`);
    try {
      const iconBlob = await svgMarkupToPngBlob(
        renderWillowmereIconSvgMarkup(TTS_ICON_SIZE_PX),
        TTS_ICON_SIZE_PX,
        TTS_ICON_SIZE_PX,
        '#102C47',
        72
      );
      triggerBlobDownload(iconBlob, 'Willowmere.png');

      setProgressPct(80);
      setProgressLabel(
        `Renderizando welcome_crest.png (${exportDims.welcomePlacard.widthPx} × ${exportDims.welcomePlacard.heightPx} px)...`
      );
      const placardBlob = await svgMarkupToPngBlob(
        renderWelcomePlacardSvgMarkup(
          exportDims.welcomePlacard.widthPx,
          exportDims.welcomePlacard.heightPx
        ),
        exportDims.welcomePlacard.widthPx,
        exportDims.welcomePlacard.heightPx,
        '#FAF6EC',
        exportDims.welcomePlacard.effectiveDpi
      );
      triggerBlobDownload(placardBlob, 'welcome_crest.png');

      setProgressPct(100);
      setProgressLabel('Icono y cartel descargados');
      onNotice('Willowmere.png (256×256) + welcome_crest.png descargados');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
      {/* Main Area: Mazos, Manual Ilustrado, Carta de Ayuda y Libreta TTS */}
      <main className="flex-1 min-h-0 overflow-y-auto bg-[#071420] p-5 md:p-6 space-y-6">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Header summary */}
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h1 className="text-xl font-bold font-display tracking-tight text-[#F0F6FA]">
                Empaquetado Multijugador para Tabletop Simulator
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                {deckSpecs.length} mazos independientes hasta 300 DPI, 7 tableros PNG, Manual
                Ilustrado de {RULEBOOK_PAGES.length} páginas A4 en papel blanco y color semántico,
                5 Cartas de Ayuda a doble cara y {TTS_RULES_NOTEBOOK_TABS_FULL.length} pestañas en
                la Libreta TTS.
              </p>
            </div>
            <div className="text-xs font-mono text-[#67C6E3] tabular-nums">
              {cards.length} cartas · {exportDims.card.effectiveDpi} DPI cartas · ≤ 4000 px GPU
            </div>
          </div>

          {/* 5-Mode Inspection Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#0A1929] border border-slate-800 w-fit">
            <button
              type="button"
              onClick={() => setPreviewTab('crest')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                previewTab === 'crest'
                  ? 'bg-[#1D4E78] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FolderArchive className="w-3.5 h-3.5" />
              <span>Logo e Identidad TTS</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab('rulebook')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                previewTab === 'rulebook'
                  ? 'bg-[#1D4E78] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Manual Ilustrado ({RULEBOOK_PAGES.length} págs.)</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab('aid')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                previewTab === 'aid'
                  ? 'bg-[#1D4E78] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Cartas de Ayuda (2×2 caras)</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab('notebook')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                previewTab === 'notebook'
                  ? 'bg-[#1D4E78] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Libreta TTS ({TTS_RULES_NOTEBOOK_TABS_FULL.length} pestañas)</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewTab('decks')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                previewTab === 'decks'
                  ? 'bg-[#1D4E78] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Mazos de Cartas (8)</span>
            </button>
          </div>

          {/* VIEW 0: TTS Saved Object Icon & Table Welcome Crest */}
          {previewTab === 'crest' && (
            <section className="rounded-xl border border-slate-800 bg-[#0A1929]/70 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    Emblema Fluvial e Identidad Visual en Tabletop Simulator
                  </h2>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5 tabular-nums">
                    Willowmere.png ({TTS_ICON_SIZE_PX}×{TTS_ICON_SIZE_PX} px en Saved Objects) ·
                    rules/welcome_crest.png ({exportDims.welcomePlacard.widthPx}×
                    {exportDims.welcomePlacard.heightPx} px en mesa)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadCrestAssets}
                  disabled={isExporting}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#07121E] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Icono + Cartel (PNG)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 p-4 rounded-lg bg-[#050E17] border border-slate-800 items-center">
                <div className="space-y-2 justify-self-center w-full max-w-[220px]">
                  <div className="text-xs font-mono text-[#67C6E3] tabular-nums">
                    Miniatura Saved Objects · 256×256 px
                  </div>
                  <div className="aspect-square w-full rounded-xl overflow-hidden border border-slate-700 shadow-xl">
                    <WillowmereCrestSVG variant="icon" />
                  </div>
                </div>
                <div className="space-y-2 w-full">
                  <div className="text-xs font-mono text-[#E5A93C] tabular-nums">
                    Cartel de Bienvenida en Mesa · 140×90 mm (Custom_Tile 2.408×1.548)
                  </div>
                  <div className="aspect-[140/90] w-full rounded-lg overflow-hidden border border-slate-700 shadow-xl">
                    <WillowmereCrestSVG variant="placard" />
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* VIEW 1: Illustrated Rulebook Preview */}
          {previewTab === 'rulebook' && (
            <section className="rounded-xl border border-slate-800 bg-[#0A1929]/70 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    Pág. {activeRulePage.pageNumber}/{RULEBOOK_PAGES.length} —{' '}
                    {activeRulePage.title}
                  </h2>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5 tabular-nums">
                    rules/{activeRulePage.filename} · {exportDims.rulebookPage.widthPx} ×{' '}
                    {exportDims.rulebookPage.heightPx} px (
                    {exportDims.rulebookPage.effectiveDpi} DPI) · Estados 1–{RULEBOOK_PAGES.length} en TTS
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRulePage((p) => Math.max(1, p - 1))}
                    disabled={selectedRulePage <= 1}
                    className="p-1.5 rounded-lg border border-slate-700 bg-[#07121E] text-slate-200 hover:bg-[#13304D] disabled:opacity-40 cursor-pointer"
                    aria-label="Página anterior"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono text-slate-200 tabular-nums px-1.5">
                    {selectedRulePage} / {RULEBOOK_PAGES.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedRulePage((p) =>
                        Math.min(RULEBOOK_PAGES.length, p + 1)
                      )
                    }
                    disabled={selectedRulePage >= RULEBOOK_PAGES.length}
                    className="p-1.5 rounded-lg border border-slate-700 bg-[#07121E] text-slate-200 hover:bg-[#13304D] disabled:opacity-40 cursor-pointer"
                    aria-label="Página siguiente"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadSingleRulePage}
                    disabled={isExporting}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#07121E] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar PNG</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Page Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                {RULEBOOK_PAGES.map((pg) => {
                  const isActive = pg.pageNumber === activeRulePage.pageNumber;
                  return (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => setSelectedRulePage(pg.pageNumber)}
                      className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0F2A44] border-[#67C6E3] text-white'
                          : 'bg-[#07121E] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[11px] font-mono text-[#67C6E3] tabular-nums">
                        Pág. {pg.pageNumber}
                      </div>
                      <div className="text-[11px] font-medium truncate mt-0.5">
                        {pg.title}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* A4 Page Preview Canvas */}
              <div className="flex justify-center p-4 rounded-lg bg-[#050E17] border border-slate-800">
                <div className="w-full max-w-[680px] aspect-[210/297] rounded shadow-2xl overflow-hidden border border-slate-700">
                  <RulebookPageSVG
                    page={activeRulePage}
                    totalPages={RULEBOOK_PAGES.length}
                  />
                </div>
              </div>
            </section>
          )}

          {/* VIEW 2: Two Double-Sided Tarot Player Aid Cards (4 sides) */}
          {previewTab === 'aid' && (
            <section className="rounded-xl border border-slate-800 bg-[#0A1929]/70 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    Cartas de Ayuda Personal · 2 Cartas Tarot 70×120 mm (4 caras por jugador)
                  </h2>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5 tabular-nums">
                    ayuda_1a_ronda · ayuda_1b_acciones · ayuda_2a_embate · ayuda_2b_marea_leyenda ·{' '}
                    {exportDims.playerAid.widthPx} × {exportDims.playerAid.heightPx} px (
                    {exportDims.playerAid.effectiveDpi} DPI) · Pulsa F en TTS para voltear
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadPlayerAidPngs}
                  disabled={isExporting}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#07121E] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar 4 Caras (PNG)</span>
                </button>
              </div>

              <div className="space-y-6 p-4 rounded-lg bg-[#050E17] border border-slate-800">
                <div className="space-y-2.5">
                  <div className="text-xs font-mono text-[#67C6E3]">
                    Carta 1 · Ronda, Acción Gratuita y 8 Acciones Municipales
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 justify-items-center">
                    <div className="w-full max-w-[340px] space-y-2">
                      <div className="text-[11px] font-mono text-slate-300">
                        {PLAYER_AID_CARDS.aid1_front.label}
                      </div>
                      <div className="aspect-[70/120] w-full rounded overflow-hidden border border-slate-700 shadow-xl">
                        <PlayerAidCardSVG side="aid1_front" />
                      </div>
                    </div>
                    <div className="w-full max-w-[340px] space-y-2">
                      <div className="text-[11px] font-mono text-slate-300">
                        {PLAYER_AID_CARDS.aid1_back.label}
                      </div>
                      <div className="aspect-[70/120] w-full rounded overflow-hidden border border-slate-700 shadow-xl">
                        <PlayerAidCardSVG side="aid1_back" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-800">
                  <div className="text-xs font-mono text-[#E5A93C]">
                    Carta 2 · Embate del Río, Puntuación, Escala de Marea y Leyenda
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 justify-items-center">
                    <div className="w-full max-w-[340px] space-y-2">
                      <div className="text-[11px] font-mono text-slate-300">
                        {PLAYER_AID_CARDS.aid2_front.label}
                      </div>
                      <div className="aspect-[70/120] w-full rounded overflow-hidden border border-slate-700 shadow-xl">
                        <PlayerAidCardSVG side="aid2_front" />
                      </div>
                    </div>
                    <div className="w-full max-w-[340px] space-y-2">
                      <div className="text-[11px] font-mono text-slate-300">
                        {PLAYER_AID_CARDS.aid2_back.label}
                      </div>
                      <div className="aspect-[70/120] w-full rounded overflow-hidden border border-slate-700 shadow-xl">
                        <PlayerAidCardSVG side="aid2_back" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* VIEW 3: 9-Tab TTS Notebook Preview */}
          {previewTab === 'notebook' && (
            <section className="rounded-xl border border-slate-800 bg-[#0A1929]/70 p-4 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Libreta Integrada en Tabletop Simulator ({TTS_RULES_NOTEBOOK_TABS_FULL.length} Pestañas completas)
                </h2>
                <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                  Incluida automáticamente en TabStates de willowmere_all_decks.json con
                  formato BBCode nativo
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4">
                <div className="space-y-1.5">
                  {TTS_RULES_NOTEBOOK_TABS_FULL.map((tab, idx) => {
                    const isSelected = idx === selectedNotebookIdx;
                    return (
                      <button
                        key={tab.title}
                        type="button"
                        onClick={() => setSelectedNotebookIdx(idx)}
                        className={`w-full px-3 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#0F2A44] border-[#67C6E3] text-white font-semibold'
                            : 'bg-[#07121E] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {tab.title}
                      </button>
                    );
                  })}
                </div>
                <div className="p-4 rounded-lg bg-[#050E17] border border-slate-800">
                  <h3 className="text-xs font-mono text-[#67C6E3] mb-2">
                    {activeNotebookTab.title}
                  </h3>
                  <pre className="text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                    {stripTtsBbCode(activeNotebookTab.body)}
                  </pre>
                </div>
              </div>
            </section>
          )}

          {/* VIEW 4: 8 Card Deck Sheets Preview */}
          {previewTab === 'decks' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {deckSpecs.map((spec) => {
                  const isSelected = spec.id === activeSpec.id;
                  const gridSummary =
                    spec.chunks.length > 1
                      ? spec.chunks.map((c) => `${c.cols}×${c.rows}`).join(' + ')
                      : `${spec.cols}×${spec.rows}`;
                  const sizeSummary =
                    spec.chunks.length > 1
                      ? `${spec.chunks.length} láminas ≤ 4000 px · ${spec.effectiveDpi} DPI`
                      : `${spec.widthPx} × ${spec.heightPx} px · ${spec.effectiveDpi} DPI`;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => setSelectedDeckId(spec.id)}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0F2A44] border-[#67C6E3]'
                          : 'bg-[#0A1929]/80 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: spec.backSpec.accent }}
                        />
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                          {spec.cards.length} cartas · {gridSummary}
                        </span>
                      </div>
                      <div className="mt-1.5 text-xs font-semibold text-slate-100 truncate">
                        {spec.title}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5 tabular-nums truncate">
                        {sizeSummary}
                      </div>
                    </button>
                  );
                })}
              </div>

              <section className="rounded-xl border border-slate-800 bg-[#0A1929]/70 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-100">
                      Vista previa de lámina TTS: {activeSpec.title}
                    </h2>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5 tabular-nums">
                      {activeSpec.chunks
                        .map(
                          (c) =>
                            `${c.faceRelPath} (${c.widthPx} × ${c.heightPx} px)`
                        )
                        .join(' + ')}{' '}
                      + {activeSpec.backRelPath} · {activeSpec.effectiveDpi} DPI
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadSingleDeckSheet}
                    disabled={isExporting}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#07121E] hover:bg-[#13304D] border border-slate-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {activeSpec.chunks.length > 1
                        ? `Descargar ${activeSpec.chunks.length} láminas + Dorso (PNG)`
                        : 'Descargar este mazo (PNG + Dorso)'}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-[1fr_140px] gap-4 items-start">
                  <div className="space-y-4">
                    {activeSpec.chunks.map((chunk) => (
                      <div
                        key={chunk.chunkIndex}
                        className="p-2.5 rounded-lg bg-[#050E17] border border-slate-800 overflow-x-auto space-y-2"
                      >
                        {activeSpec.chunks.length > 1 && (
                          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums px-0.5">
                            <span className="text-[#67C6E3]">
                              Lámina {chunk.chunkIndex}/{activeSpec.chunks.length} ·{' '}
                              {chunk.cards.length} cartas
                            </span>
                            <span>
                              Cuadrícula {chunk.cols}×{chunk.rows} · {chunk.widthPx} ×{' '}
                              {chunk.heightPx} px (slot TTS {chunk.deckSlotIndex})
                            </span>
                          </div>
                        )}
                        <div
                          className="grid gap-1 min-w-[680px]"
                          style={{
                            gridTemplateColumns: `repeat(${chunk.cols}, minmax(0, 1fr))`,
                          }}
                        >
                          {chunk.cards.map((card) => (
                            <div
                              key={card.id}
                              className="aspect-[63/88] rounded-[2px] overflow-hidden"
                            >
                              <CardSVG
                                card={card}
                                theme={theme}
                                showEnClaro={showEnClaro}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 max-w-[140px]">
                    <div className="text-[11px] font-mono text-slate-400">
                      Dorso compartido
                    </div>
                    <div className="aspect-[63/88] w-full rounded overflow-hidden border border-slate-700">
                      <CardBackSVG back={activeSpec.backSpec} theme={theme} />
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* Fidelity Summary & 1-Step Linux / Steam Cloud Workflow */}
          <section className="rounded-xl border border-slate-800 bg-[#0A1929]/50 p-4 space-y-4">
            <h2 className="text-xs font-semibold text-slate-300">
              Fidelidad, Proporciones Reales y Estándar Tabletop Simulator
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
              {fidelitySpecs.map((fix) => (
                <div
                  key={fix.id}
                  className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#07121E] border border-slate-800/80"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#5DC2A2] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-mono text-[11px] text-[#67C6E3]">
                      {fix.id}
                    </div>
                    <div className="text-slate-300 mt-0.5 leading-relaxed">
                      {fix.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-800/80 space-y-2">
              <h3 className="text-xs font-semibold text-slate-200">
                Flujo rápido para Linux y compartir con todos en 1 clic (Steam Cloud)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-[#07121E] border border-slate-800/80 space-y-1">
                  <div className="font-mono text-[11px] text-[#67C6E3] tabular-nums">
                    01. Instala en 1 paso
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Descomprime el ZIP y ejecuta{' '}
                    <span className="font-mono text-slate-100">bash install_linux_mac.sh</span>{' '}
                    (o <span className="font-mono text-slate-100">install_windows.bat</span>).
                    Copia los PNG y actualiza todas las rutas sin elegir archivos a mano.
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#07121E] border border-slate-800/80 space-y-1">
                  <div className="font-mono text-[11px] text-[#67C6E3] tabular-nums">
                    02. Abre en TTS
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    En Tabletop Simulator entra en{' '}
                    <span className="font-mono text-slate-100">Objects → Saved Objects</span> y
                    carga <span className="font-mono text-slate-100">Willowmere</span> con todos
                    los tableros y mazos proporcionados.
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#07121E] border border-slate-800/80 space-y-1">
                  <div className="font-mono text-[11px] text-[#67C6E3] tabular-nums">
                    03. Sube para todos
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Ve a <span className="font-mono text-slate-100">Modding → Cloud Manager → Upload All</span>{' '}
                    para subir todos los PNG a Steam Cloud de golpe y vuelve a guardar el objeto o Workshop.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Right TTS Bundle Configuration & Export Panel */}
      <aside className="w-full lg:w-[360px] xl:w-[390px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#0A1929] text-slate-100 flex flex-col overflow-y-auto p-4 space-y-5">
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#67C6E3]" />
            <h2 className="text-xs font-semibold text-slate-200">
              Sistema operativo y rutas de carga
            </h2>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {ASSET_MODE_OPTIONS.map((opt) => {
              const isSelected = assetMode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onAssetModeChange(opt.value)}
                  className={`px-2 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 text-center ${
                    isSelected
                      ? 'bg-[#0F2A44] border-[#67C6E3] text-white font-semibold'
                      : 'bg-[#07121E] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {assetMode === 'https' ? (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-slate-300">
                URL base pública (HTTPS)
              </label>
              <input
                type="url"
                value={baseUrl}
                onChange={(e) => onBaseUrlChange(e.target.value)}
                placeholder="https://tu-cdn.com/willowmere/"
                className="w-full px-2.5 py-2 text-xs bg-[#07121E] text-slate-100 placeholder:text-slate-500 border border-slate-800 rounded-lg focus:outline-none focus:border-[#67C6E3]"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-slate-300">
                Carpeta local donde estarán las imágenes
              </label>
              <input
                type="text"
                value={localPath}
                onChange={(e) => onLocalPathChange(e.target.value)}
                placeholder={
                  assetMode === 'windows'
                    ? 'C:\\Willowmere_TTS\\'
                    : assetMode === 'macos'
                      ? '/Users/usuario/Willowmere_TTS/'
                      : '/home/usuario/Willowmere_TTS/'
                }
                className="w-full px-2.5 py-2 text-xs font-mono bg-[#07121E] text-slate-100 placeholder:text-slate-500 border border-slate-800 rounded-lg focus:outline-none focus:border-[#67C6E3]"
              />
            </div>
          )}

          <div className="text-[11px] font-mono text-slate-400 space-y-1">
            <div className="truncate text-[#67C6E3]" title={resolvedPreviewPrefix}>
              {resolvedPreviewPrefix}/
            </div>
            <p className="font-sans text-slate-400 leading-relaxed">
              Si descargas el ZIP completo, ejecuta{' '}
              <span className="font-mono text-slate-200">
                {assetMode === 'windows' ? 'install_windows.bat' : 'bash install_linux_mac.sh'}
              </span>{' '}
              para colocar todo en <span className="font-mono">Saved Objects</span> y reescribir
              todas las rutas automáticamente, o usa <span className="font-mono">Cloud Manager → Upload All</span>.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-slate-300">
              URL adicional de PDF v0.10.0 (opcional)
            </label>
            <input
              type="url"
              value={rulesPdfUrl}
              onChange={(e) => setRulesPdfUrl(e.target.value)}
              placeholder="https://tu-cdn.com/Reglas_0.10.0.pdf"
              className="w-full px-2.5 py-2 text-xs bg-[#07121E] text-slate-100 placeholder:text-slate-500 border border-slate-800 rounded-lg focus:outline-none focus:border-[#67C6E3]"
            />
          </div>
        </section>

        <section className="space-y-3 pt-4 border-t border-slate-800/80">
          <h2 className="text-xs font-semibold text-slate-300">
            Resolución PNG (≤ 4000 px GPU + pHYs)
          </h2>

          <div className="grid grid-cols-3 gap-1.5">
            {DPI_PRESET_OPTIONS.map((opt) => {
              const isSelected = dpiPreset === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onDpiPresetChange(opt.value)}
                  className={`px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 text-center tabular-nums ${
                    isSelected
                      ? 'bg-[#0F2A44] border-[#67C6E3] text-white font-semibold'
                      : 'bg-[#07121E] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="text-[11px] font-mono text-slate-400 space-y-1 pt-1 border-t border-slate-800/60 tabular-nums">
            <div className="flex items-center justify-between gap-2">
              <span>Icono TTS (Willowmere.png)</span>
              <span className="text-slate-200">
                {TTS_ICON_SIZE_PX}×{TTS_ICON_SIZE_PX} px
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Cartel Mesa (140×90 mm)</span>
              <span className="text-slate-200">
                {exportDims.welcomePlacard.widthPx}×
                {exportDims.welcomePlacard.heightPx} ·{' '}
                {exportDims.welcomePlacard.effectiveDpi} DPI
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Mazos Poker (63×88 mm)</span>
              <span className="text-slate-200">
                {exportDims.card.widthPx}×{exportDims.card.heightPx} ·{' '}
                {exportDims.card.effectiveDpi} DPI
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Ayuda Tarot (70×120 mm)</span>
              <span className="text-slate-200">
                {exportDims.playerAid.widthPx}×{exportDims.playerAid.heightPx} ·{' '}
                {exportDims.playerAid.effectiveDpi} DPI
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Tablero Gremio (280×210 mm)</span>
              <span className="text-slate-200">
                {exportDims.guildBoard.widthPx}×{exportDims.guildBoard.heightPx} ·{' '}
                {exportDims.guildBoard.effectiveDpi} DPI
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Manual A4 (210×297 mm)</span>
              <span className="text-slate-200">
                {exportDims.rulebookPage.widthPx}×
                {exportDims.rulebookPage.heightPx} ·{' '}
                {exportDims.rulebookPage.effectiveDpi} DPI
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Tablero Central ×2 (280×210 mm)</span>
              <span className="text-slate-200">
                {exportDims.centralBoard.widthPx}×
                {exportDims.centralBoard.heightPx} ·{' '}
                {exportDims.centralBoard.effectiveDpi} DPI
              </span>
            </div>
          </div>
        </section>

        <section className="space-y-2.5 pt-4 border-t border-slate-800/80">
          <h2 className="text-xs font-semibold text-slate-300">
            Opciones de renderizado
          </h2>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onThemeChange('blueprint')}
              className={`px-3 py-2 text-left rounded-lg border text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                theme === 'blueprint'
                  ? 'bg-[#0F2A44] border-[#67C6E3] text-white font-semibold'
                  : 'bg-[#07121E] border-slate-800 text-slate-400'
              }`}
            >
              Blueprint Cian
            </button>
            <button
              type="button"
              onClick={() => onThemeChange('print')}
              className={`px-3 py-2 text-left rounded-lg border text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                theme === 'print'
                  ? 'bg-[#0F2A44] border-[#67C6E3] text-white font-semibold'
                  : 'bg-[#07121E] border-slate-800 text-slate-400'
              }`}
            >
              Papel Técnico
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleEnClaro}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#07121E] border border-slate-800 hover:border-slate-700 text-xs cursor-pointer"
          >
            <span className="text-slate-200">Incluir recuadro EN CLARO</span>
            <span className="font-mono text-[#67C6E3]">
              {showEnClaro ? 'Activo' : 'Oculto'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIncludeBoardsInJson((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#07121E] border border-slate-800 hover:border-slate-700 text-xs cursor-pointer"
          >
            <span className="text-slate-200">Incluir 7 tableros en el JSON</span>
            <span className="font-mono text-[#67C6E3]">
              {includeBoardsInJson ? 'Sí (Central ×2 + 5)' : 'Solo mazos'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIncludeRulesInTable((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#07121E] border border-slate-800 hover:border-slate-700 text-xs cursor-pointer"
          >
            <span className="text-slate-200">Manual {RULEBOOK_PAGES.length} págs. + 2×5 Cartas Ayuda</span>
            <span className="font-mono text-[#67C6E3]">
              {includeRulesInTable ? 'Incluidos' : 'Solo Libreta'}
            </span>
          </button>
        </section>

        {/* Export Actions */}
        <section className="space-y-2.5 pt-4 border-t border-slate-800/80">
          <h2 className="text-xs font-semibold text-slate-300">
            Descargas para Tabletop Simulator
          </h2>

          {isExporting && (
            <div className="p-3 rounded-lg bg-[#07121E] border border-[#67C6E3]/50 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#67C6E3]">
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Generando paquete...
                </span>
                <span className="tabular-nums">{progressPct}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#67C6E3] transition-all duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {progressLabel}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleDownloadFullZip}
            disabled={isExporting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            <FolderArchive className="w-4 h-4 shrink-0" />
            <span>Descargar Pack Completo TTS (.zip)</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJsonOnly}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-slate-200 bg-[#0F2A44] hover:bg-[#15395C] border border-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileJson className="w-3.5 h-3.5 text-[#E5A93C] shrink-0" />
            <span>Descargar solo willowmere_all_decks.json</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadCsvsZip}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-slate-200 bg-[#07121E] hover:bg-[#0F2A44] border border-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#5DC2A2] shrink-0" />
            <span>Descargar 4 archivos CSV (.zip)</span>
          </button>
        </section>
      </aside>
    </div>
  );
};
