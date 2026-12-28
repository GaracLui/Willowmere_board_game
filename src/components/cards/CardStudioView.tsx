import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, RotateCcw, Search } from 'lucide-react';
import {
  BoardTheme,
  DISTRICTS,
  DistrictId,
  POKER_CARD_HEIGHT_MM,
  POKER_CARD_WIDTH_MM,
} from '../../data/willowmereBoardData';
import {
  ALL_INITIAL_CARDS,
  DeckType,
  WillowmereCard,
  exportDeckToCsv,
} from '../../data/willowmereCardsData';
import { usePaletteMode } from '../accessibility/PaletteContext';
import { CardSVG } from './CardSVG';
import { ALL_CARD_BACKS, CardBackSpec, CardBackSVG } from './CardBackSVG';
import {
  TTS_CELL_HEIGHT_PX,
  TTS_CELL_WIDTH_PX,
  renderCardBackSvgMarkup,
  renderCardFrontSvgMarkup,
  svgMarkupToPngBlob,
  triggerBlobDownload,
} from '../../utils/ttsBundleExporter';

export interface CardStudioViewProps {
  cards: WillowmereCard[];
  onUpdateCard: (updated: WillowmereCard) => void;
  onResetCard: (cardId: string) => void;
  theme: BoardTheme;
  onThemeChange: (theme: BoardTheme) => void;
  showEnClaro: boolean;
  onToggleEnClaro: () => void;
  onNotice: (msg: string) => void;
}

type DeckFilter = 'all' | DeckType | 'backs';

export const CardStudioView: React.FC<CardStudioViewProps> = ({
  cards,
  onUpdateCard,
  onResetCard,
  theme,
  onThemeChange,
  showEnClaro,
  onToggleEnClaro,
  onNotice,
}) => {
  const paletteMode = usePaletteMode();
  const [deckFilter, setDeckFilter] = useState<DeckFilter>('Distrito');
  const [districtFilter, setDistrictFilter] = useState<'all' | DistrictId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCardId, setSelectedCardId] = useState<string>('rep-f-1');
  const [selectedBackKey, setSelectedBackKey] = useState<string>('distrito_faro');
  const [inspectorSide, setInspectorSide] = useState<'front' | 'back'>('front');

  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cards.filter((c) => {
      if (deckFilter !== 'all' && deckFilter !== 'backs' && c.deck !== deckFilter) {
        return false;
      }
      if (
        (deckFilter === 'Distrito' || deckFilter === 'all') &&
        districtFilter !== 'all' &&
        c.deck === 'Distrito' &&
        c.districtId !== districtFilter
      ) {
        return false;
      }
      if (
        districtFilter !== 'all' &&
        deckFilter === 'all' &&
        c.deck !== 'Distrito'
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        c.id,
        c.cardName,
        c.enClaro,
        c.deck === 'Monumento' ? c.partnersEffect : c.abilityEffect,
        c.deck === 'Distrito' ? c.districtName : '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [cards, deckFilter, districtFilter, searchQuery]);

  const selectedCard = useMemo(
    () =>
      cards.find((c) => c.id === selectedCardId) ||
      filteredCards[0] ||
      cards[0],
    [cards, filteredCards, selectedCardId]
  );

  const selectedBack: CardBackSpec = useMemo(() => {
    if (deckFilter === 'backs') {
      return ALL_CARD_BACKS.find((b) => b.key === selectedBackKey) || ALL_CARD_BACKS[0];
    }
    if (selectedCard.deck === 'Distrito') {
      return (
        ALL_CARD_BACKS.find((b) => b.districtId === selectedCard.districtId) ||
        ALL_CARD_BACKS[0]
      );
    }
    if (selectedCard.deck === 'Monumento') {
      return ALL_CARD_BACKS.find((b) => b.key === 'monumentos')!;
    }
    if (selectedCard.deck === 'Evento') {
      return ALL_CARD_BACKS.find((b) => b.key === 'eventos')!;
    }
    return ALL_CARD_BACKS.find((b) => b.key === 'planos')!;
  }, [deckFilter, selectedBackKey, selectedCard]);

  const isCardModified = useMemo(() => {
    const initial = ALL_INITIAL_CARDS.find((c) => c.id === selectedCard.id);
    if (!initial) return false;
    return JSON.stringify(initial) !== JSON.stringify(selectedCard);
  }, [selectedCard]);

  const handleDownloadCardSvg = () => {
    if (inspectorSide === 'back' || deckFilter === 'backs') {
      const markup = renderCardBackSvgMarkup(
        selectedBack,
        theme,
        POKER_CARD_WIDTH_MM,
        POKER_CARD_HEIGHT_MM,
        paletteMode
      ).replace(
        `width="${POKER_CARD_WIDTH_MM}" height="${POKER_CARD_HEIGHT_MM}"`,
        `width="${POKER_CARD_WIDTH_MM}mm" height="${POKER_CARD_HEIGHT_MM}mm"`
      );
      triggerBlobDownload(
        new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }),
        `willowmere-dorso-${selectedBack.key}.svg`
      );
      onNotice(`Dorso ${selectedBack.title} SVG descargado`);
      return;
    }

    const markup = renderCardFrontSvgMarkup(
      selectedCard,
      theme,
      showEnClaro,
      POKER_CARD_WIDTH_MM,
      POKER_CARD_HEIGHT_MM,
      paletteMode
    ).replace(
      `width="${POKER_CARD_WIDTH_MM}" height="${POKER_CARD_HEIGHT_MM}"`,
      `width="${POKER_CARD_WIDTH_MM}mm" height="${POKER_CARD_HEIGHT_MM}mm"`
    );
    triggerBlobDownload(
      new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }),
      `willowmere-${selectedCard.id}.svg`
    );
    onNotice(`Carta ${selectedCard.id} SVG descargada`);
  };

  const handleDownloadCardPng = async () => {
    const bg = theme === 'blueprint' ? '#071420' : '#FFFFFF';
    if (inspectorSide === 'back' || deckFilter === 'backs') {
      const markup = renderCardBackSvgMarkup(
        selectedBack,
        theme,
        TTS_CELL_WIDTH_PX,
        TTS_CELL_HEIGHT_PX,
        paletteMode
      );
      const blob = await svgMarkupToPngBlob(
        markup,
        TTS_CELL_WIDTH_PX,
        TTS_CELL_HEIGHT_PX,
        bg
      );
      triggerBlobDownload(blob, `back_${selectedBack.key}.png`);
      onNotice(`Dorso ${selectedBack.title} PNG (400 × 560 px) descargado`);
      return;
    }

    const markup = renderCardFrontSvgMarkup(
      selectedCard,
      theme,
      showEnClaro,
      TTS_CELL_WIDTH_PX,
      TTS_CELL_HEIGHT_PX,
      paletteMode
    );
    const blob = await svgMarkupToPngBlob(
      markup,
      TTS_CELL_WIDTH_PX,
      TTS_CELL_HEIGHT_PX,
      bg
    );
    triggerBlobDownload(blob, `${selectedCard.id}.png`);
    onNotice(`Carta ${selectedCard.id} PNG (400 × 560 px) descargada`);
  };

  const handleDownloadDeckCsv = () => {
    const targetDeck: DeckType =
      deckFilter === 'Distrito' ||
      deckFilter === 'Monumento' ||
      deckFilter === 'Evento' ||
      deckFilter === 'Plano'
        ? deckFilter
        : selectedCard.deck;
    const csv = exportDeckToCsv(targetDeck, cards);
    const filenames: Record<DeckType, string> = {
      Distrito: 'Distritos.csv',
      Monumento: 'Monumentos.csv',
      Evento: 'Eventos.csv',
      Plano: 'Planos.csv',
    };
    triggerBlobDownload(
      new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }),
      filenames[targetDeck]
    );
    onNotice(`${filenames[targetDeck]} descargado con textos actualizados`);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
      {/* Main Deck Gallery */}
      <main className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#071420]">
        {/* Toolbar */}
        <div className="shrink-0 px-5 py-3 border-b border-slate-800 bg-[#0A1929]/70 flex flex-wrap items-center justify-between gap-3">
          {/* Deck Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#07121E] rounded-lg border border-slate-800">
            {(
              [
                ['Distrito', 'Distritos (50)'],
                ['Monumento', 'Monumentos (12)'],
                ['Evento', 'Eventos (26)'],
                ['Plano', 'Planos (26)'],
                ['all', 'Todas (114)'],
                ['backs', 'Dorsos (8)'],
              ] as [DeckFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setDeckFilter(key);
                  if (key === 'backs') {
                    setInspectorSide('back');
                  } else {
                    setInspectorSide('front');
                  }
                }}
                className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  deckFilter === key
                    ? 'bg-[#1D4E78] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Search & Quick Options */}
          <div className="flex flex-wrap items-center gap-2.5">
            {(deckFilter === 'Distrito' || deckFilter === 'all') && (
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value as 'all' | DistrictId)}
                aria-label="Filtrar por distrito"
                className="px-2.5 py-1.5 text-xs bg-[#07121E] text-slate-200 border border-slate-800 rounded-lg focus:outline-none focus:border-[#67C6E3]"
              >
                <option value="all">Todos los distritos</option>
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            )}

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar carta o ID..."
                className="pl-8 pr-3 py-1.5 w-44 sm:w-52 text-xs bg-[#07121E] text-slate-100 placeholder:text-slate-500 border border-slate-800 rounded-lg focus:outline-none focus:border-[#67C6E3]"
              />
            </div>

            <button
              type="button"
              onClick={onToggleEnClaro}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                showEnClaro
                  ? 'bg-[#0F2A44] border-[#67C6E3] text-[#F0F6FA]'
                  : 'bg-[#07121E] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              En Claro: {showEnClaro ? 'Sí' : 'No'}
            </button>

            <button
              type="button"
              onClick={() => onThemeChange(theme === 'blueprint' ? 'print' : 'blueprint')}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border bg-[#07121E] border-slate-800 hover:border-slate-700 text-slate-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              {theme === 'blueprint' ? 'Blueprint' : 'Papel Técnico'}
            </button>
          </div>
        </div>

        {/* Cards / Backs Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {deckFilter === 'backs' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 max-w-5xl mx-auto">
              {ALL_CARD_BACKS.map((back) => {
                const isSelected = selectedBack.key === back.key;
                return (
                  <button
                    key={back.key}
                    type="button"
                    onClick={() => {
                      setSelectedBackKey(back.key);
                      setInspectorSide('back');
                    }}
                    className={`group text-left rounded-lg p-2 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F2A44] border-[#67C6E3]'
                        : 'bg-[#0A1929]/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="aspect-[63/88] w-full rounded overflow-hidden shadow-md">
                      <CardBackSVG back={back} theme={theme} />
                    </div>
                    <div className="mt-2 px-0.5 flex items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-slate-100 truncate">
                        {back.title}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">
                        {back.deck}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : filteredCards.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <p className="text-sm font-medium text-slate-300">
                No se encontraron cartas con ese filtro
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDistrictFilter('all');
                }}
                className="mt-3 px-3 py-1.5 text-xs text-[#67C6E3] hover:text-white border border-slate-700 rounded-lg cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredCards.map((card) => {
                const isSelected = selectedCard.id === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setSelectedCardId(card.id);
                      setInspectorSide('front');
                    }}
                    className={`group text-left rounded-lg p-2 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F2A44] border-[#67C6E3]'
                        : 'bg-[#0A1929]/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="aspect-[63/88] w-full rounded overflow-hidden shadow-md">
                      <CardSVG card={card} theme={theme} showEnClaro={showEnClaro} />
                    </div>
                    <div className="mt-2 px-0.5 flex items-baseline justify-between gap-1.5 text-[11px]">
                      <span className="font-medium text-slate-200 truncate">{card.cardName}</span>
                      <span className="font-mono text-slate-500 shrink-0">{card.id}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Right Card Inspector & Live Editor */}
      <aside className="w-full lg:w-[360px] xl:w-[390px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#0A1929] text-slate-100 flex flex-col overflow-y-auto p-4 space-y-5">
        {/* Enlarged Card Preview */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-mono text-slate-400">
              {selectedCard.id} · 63 × 88 mm · 400 × 560 px
            </div>
            <div className="flex items-center gap-1 p-0.5 bg-[#07121E] rounded border border-slate-800">
              <button
                type="button"
                onClick={() => setInspectorSide('front')}
                className={`px-2 py-1 text-[11px] font-medium rounded cursor-pointer ${
                  inspectorSide === 'front'
                    ? 'bg-[#1D4E78] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Anverso
              </button>
              <button
                type="button"
                onClick={() => setInspectorSide('back')}
                className={`px-2 py-1 text-[11px] font-medium rounded cursor-pointer ${
                  inspectorSide === 'back'
                    ? 'bg-[#1D4E78] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Reverso
              </button>
            </div>
          </div>

          <div className="max-w-[240px] mx-auto aspect-[63/88] rounded-md overflow-hidden shadow-2xl border border-slate-700/80">
            {inspectorSide === 'back' ? (
              <CardBackSVG back={selectedBack} theme={theme} />
            ) : (
              <CardSVG card={selectedCard} theme={theme} showEnClaro={showEnClaro} />
            )}
          </div>
        </section>

        {/* Live Text Editor */}
        {inspectorSide === 'front' && (
          <section className="space-y-3 pt-4 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-300">
                Edición rápida de carta
              </h2>
              {isCardModified && (
                <button
                  type="button"
                  onClick={() => {
                    onResetCard(selectedCard.id);
                    onNotice(`Carta ${selectedCard.id} restaurada`);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-[#E5A93C] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restaurar</span>
                </button>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">Nombre</label>
              <input
                type="text"
                value={selectedCard.cardName}
                onChange={(e) =>
                  onUpdateCard({ ...selectedCard, cardName: e.target.value })
                }
                className="w-full px-2.5 py-1.5 text-xs bg-[#07121E] text-slate-100 border border-slate-800 rounded focus:outline-none focus:border-[#67C6E3]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">Momento / Disparador</label>
              <input
                type="text"
                value={selectedCard.triggerTiming}
                onChange={(e) =>
                  onUpdateCard({ ...selectedCard, triggerTiming: e.target.value })
                }
                className="w-full px-2.5 py-1.5 text-xs bg-[#07121E] text-slate-100 border border-slate-800 rounded focus:outline-none focus:border-[#67C6E3]"
              />
            </div>

            {selectedCard.deck === 'Monumento' ? (
              <div className="space-y-1">
                <label className="block text-[11px] text-slate-400">Efecto para Socios</label>
                <textarea
                  rows={2}
                  value={selectedCard.partnersEffect}
                  onChange={(e) =>
                    onUpdateCard({ ...selectedCard, partnersEffect: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-[#07121E] text-slate-100 border border-slate-800 rounded focus:outline-none focus:border-[#67C6E3]"
                />
              </div>
            ) : (
              <div className="space-y-1">
                <label className="block text-[11px] text-slate-400">Efecto simbólico</label>
                <textarea
                  rows={2}
                  value={selectedCard.abilityEffect}
                  onChange={(e) =>
                    onUpdateCard({ ...selectedCard, abilityEffect: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-[#07121E] text-slate-100 border border-slate-800 rounded focus:outline-none focus:border-[#67C6E3]"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[11px] text-slate-400">Aclaración EN CLARO</label>
              <textarea
                rows={3}
                value={selectedCard.enClaro}
                onChange={(e) =>
                  onUpdateCard({ ...selectedCard, enClaro: e.target.value })
                }
                className="w-full px-2.5 py-1.5 text-xs bg-[#07121E] text-slate-100 border border-slate-800 rounded focus:outline-none focus:border-[#67C6E3]"
              />
            </div>
          </section>
        )}

        {/* Export Single Card / CSV */}
        <section className="space-y-2 pt-4 border-t border-slate-800/80">
          <h2 className="text-xs font-semibold text-slate-300">Descarga individual</h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownloadCardSvg}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-medium text-slate-200 bg-[#0F2A44] hover:bg-[#15395C] border border-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>SVG (63×88)</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCardPng}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-semibold text-[#071420] bg-[#67C6E3] hover:bg-[#8BD7EE] rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PNG (400×560)</span>
            </button>
          </div>
          <button
            type="button"
            onClick={handleDownloadDeckCsv}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-slate-200 bg-[#07121E] hover:bg-[#0F2A44] border border-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#5DC2A2]" />
            <span>
              Descargar CSV ({selectedCard.deck})
            </span>
          </button>
        </section>
      </aside>
    </div>
  );
};
