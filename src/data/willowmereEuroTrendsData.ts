import { PromptOptimizationLens } from './willowmereSkillCatalog';

export type EuroTrendPillar =
  | 'worker-placement'
  | 'semi-coop'
  | 'asymmetry'
  | 'theme-pacing'
  | 'solo-automa'
  | 'editorial';

export type EuroPositionStatus =
  | 'Ventaja'
  | 'Paridad'
  | 'Oportunidad';

export interface EuroBenchmarkGame {
  id: string;
  title: string;
  year: string;
  weightLabel: string;
  pillar: EuroTrendPillar;
  signaturePattern: string;
  comparisonNote: string;
}

export interface EuroTrendProfile {
  id: string;
  pillar: EuroTrendPillar;
  indexLabel: string;
  title: string;
  status: EuroPositionStatus;
  benchmarkTitles: string[];
  marketPattern: string;
  willowmereCurrent: string;
  strategicTakeaway: string;
}

export interface EuroComparisonRow {
  id: string;
  pillar: EuroTrendPillar;
  dimension: string;
  modernEuroStandard: string;
  willowmereState: string;
  deltaSummary: string;
  status: EuroPositionStatus;
}

export interface ActionableDesignInsight {
  id: string;
  pillar: EuroTrendPillar;
  title: string;
  impact: 'Alto' | 'Medio';
  complexityCost: 'Bajo' | 'Medio' | 'Alto';
  targetArea: string;
  benchmarkRef: string;
  rationale: string;
  concreteProposal: string;
  tradeOff: string;
  suggestedLens: PromptOptimizationLens;
  optimizerDraft: string;
}

export const EURO_PILLAR_META: Record<
  EuroTrendPillar,
  { label: string; shortLabel: string }
> = {
  'worker-placement': {
    label: 'Worker Placement & Action Compression',
    shortLabel: 'Worker Placement',
  },
  'semi-coop': {
    label: 'Semi-Coop Friction & Free-Rider Deterrence',
    shortLabel: 'Fricción Semi-Coop',
  },
  asymmetry: {
    label: 'Asimetría Gremial y Especialización',
    shortLabel: 'Asimetría',
  },
  'theme-pacing': {
    label: 'Tema Eco-Cozy y Tensión Logística',
    shortLabel: 'Tema y Ritmo',
  },
  'solo-automa': {
    label: 'Diseño Solo-First y Automa Dinámico',
    shortLabel: 'Solo y Automa',
  },
  editorial: {
    label: 'Claridad Editorial y Onboarding en Mesa',
    shortLabel: 'Claridad Editorial',
  },
};

export const WILLOWMERE_EURO_TRENDS_META = {
  version: 'v0.10.0',
  date: '2026-12-14',
  filename: 'willowmere-tendencias-euro-2024-2026.md',
  benchmarkWindow: '2024–2026',
  segment: 'Mid-Heavy Worker Placement & Semi-Coop Euros',
};

export const EURO_BENCHMARK_GAMES: EuroBenchmarkGame[] = [
  {
    id: 'ref-white-castle',
    title: 'The White Castle',
    year: '2023–2024',
    weightLabel: 'Medio (3.0/5 BGG)',
    pillar: 'worker-placement',
    signaturePattern: 'Action Compression extrema (9 turnos totales con combo-chaining)',
    comparisonNote:
      'Willowmere usa 36–48 acciones en 12 rondas; sus acciones de Recolectar y Comerciar son más lineales y admiten mayor encadenamiento táctico.',
  },
  {
    id: 'ref-barcelona',
    title: 'Barcelona',
    year: '2023–2024',
    weightLabel: 'Medio-Duro (3.4/5 BGG)',
    pillar: 'worker-placement',
    signaturePattern: 'Cascadas geográficas y disparadores acumulados al colocar peones',
    comparisonNote:
      'Las cartas Pasivas/Activas de Willowmere generan motor de distrito, aunque aún no premian la adyacencia espacial entre cartas construidas.',
  },
  {
    id: 'ref-great-wall',
    title: 'The Great Wall',
    year: '2021–2024',
    weightLabel: 'Medio-Duro (3.7/5 BGG)',
    pillar: 'semi-coop',
    signaturePattern: 'Amenaza común asimétrica + dilema free-rider con derrota grupal',
    comparisonNote:
      'Paralelo directo con Willowmere: ambos combinan defensa comunal obligatoria y ganador único por Puntos de Victoria, aunque Willowmere usa una sola pista de Marea global.',
  },
  {
    id: 'ref-daybreak',
    title: 'Daybreak',
    year: '2023–2024',
    weightLabel: 'Medio (2.9/5 BGG)',
    pillar: 'theme-pacing',
    signaturePattern: 'Crisis climática sistémica con engine-building cooperativo y cartas multi-etiqueta',
    comparisonNote:
      'Willowmere comparte el atractivo eco-cívico anti-bélico, añadiendo la tensión semi-cooperativa competitiva de los 5 gremios.',
  },
  {
    id: 'ref-endeavor-deep-sea',
    title: 'Endeavor: Deep Sea',
    year: '2024',
    weightLabel: 'Medio (2.8/5 BGG)',
    pillar: 'theme-pacing',
    signaturePattern: 'Conservación marina + multi-modo nativo (competitivo, coop y solo)',
    comparisonNote:
      'Demuestra la fuerte demanda actual por temática ecológica luminosa sin perder profundidad de tracks y optimización de recursos.',
  },
  {
    id: 'ref-shackleton-base',
    title: 'Shackleton Base',
    year: '2024–2025',
    weightLabel: 'Medio-Duro (3.6/5 BGG)',
    pillar: 'asymmetry',
    signaturePattern: 'Worker placement con corporaciones asimétricas y bot solitario compacto',
    comparisonNote:
      'Expone una brecha clara en Willowmere: sus 5 gremios solo se diferencian al visitar Sede o alcanzar Hitos 3/6/9, arrancando idénticos en Ronda 1.',
  },
  {
    id: 'ref-critter-kitchen',
    title: 'Critter Kitchen',
    year: '2024–2025',
    weightLabel: 'Medio-Ligero (2.4/5 BGG)',
    pillar: 'asymmetry',
    signaturePattern: 'Trabajadores diferenciados por tamaño/rol y colocación con bloqueo indirecto',
    comparisonNote:
      'Todos los peones de Willowmere son funcionalmente idénticos; introducir un peón Maestro de Gremio reforzaría la identidad desde Ronda 1.',
  },
  {
    id: 'ref-evacuation',
    title: 'Evacuation',
    year: '2023–2024',
    weightLabel: 'Duro (4.0/5 BGG)',
    pillar: 'theme-pacing',
    signaturePattern: 'Cuenta atrás implacable de 4 rondas y transición logística entre dos estados',
    comparisonNote:
      'El giro de Ronda 7 en Willowmere (+6 Monumentos y paso a Otoño/Invierno) reproduce con acierto esa sensación de transición de arco.',
  },
  {
    id: 'ref-imperium-horizons',
    title: 'Imperium: Horizons / Voidfall',
    year: '2023–2025',
    weightLabel: 'Duro (3.9–4.6/5 BGG)',
    pillar: 'solo-automa',
    signaturePattern: 'Diseño Solo-First con automa reactivo por mazo sin sobrecarga administrativa',
    comparisonNote:
      'El modo Solitario de Willowmere (4 peones + 1 neutral bloqueador, Marea 0 y tope 14) es jugable, pero resulta estático frente a un automa rival.',
  },
];

export const EURO_TREND_PROFILES: EuroTrendProfile[] = [
  {
    id: 'trend-action-compression',
    pillar: 'worker-placement',
    indexLabel: '01',
    title: 'Action Compression y Combo-Chaining frente a colocación lineal',
    status: 'Oportunidad',
    benchmarkTitles: ['The White Castle', 'Barcelona', 'Evacuation'],
    marketPattern:
      'Los Eurogames de 2024–2026 reducen la cantidad total de turnos (9–16 acciones en partida) pero exigen que cada trabajador dispare reacciones en cadena (recurso + descuento + movimiento de track o mejora de loseta). El bloqueo punitivo puro se sustituye por costes de oportunidad y bonos espaciales.',
    willowmereCurrent:
      'Willowmere v0.10.0 opera con 36–48 colocaciones de peón en 12 rondas sobre 30 nodos escalados (13/15/22/26/30) y bloqueo aleatorio del D8. Reparar y Sede generan buen ritmo, pero Recolectar (3 cubos), Comerciar (2 swaps) y Casa de Bombas (−2 📈 + 1 ⭐) funcionan de manera principalmente aislada.',
    strategicTakeaway:
      'Sin añadir reglas pesadas, introducir micro-disparadores de adyacencia o bonos de conjunto al completar líneas en un mismo distrito elevaría la sensación de combo-chaining moderno sin romper el techo de peso medio-duro.',
  },
  {
    id: 'trend-semi-coop-friction',
    pillar: 'semi-coop',
    indexLabel: '02',
    title: 'Semi-Coop Friction y disuasión sistémica del Free-Rider',
    status: 'Ventaja',
    benchmarkTitles: ['The Great Wall', 'Daybreak', 'Frostpunk'],
    marketPattern:
      'Tras años de dominio del multiplayer solitaire, el segmento medio-duro demanda fricción indirecta: crisis compartidas donde todos pierden si nadie invierte en defensa, combinadas con una carrera competitiva de VP que castiga al jugador egoísta sin recurrir al take-that directo.',
    willowmereCurrent:
      'Willowmere v0.10.0 resuelve este dilema mejor que la media del mercado: derrota compartida (≥7 🌊 o ≥4 en 1 distrito), +1 🏆 por Integridad Arquitectónica (≥2 🧩 sanas/distrito), obligación de girar carta propia en inundación y paridad exacta 1:1 en Distritos (122:122) y Monumentos (2 🏆 + 1 Rep., ≥1/≥2 requisitos).',
    strategicTakeaway:
      'Mantener intacto el núcleo semi-cooperativo actual como argumento diferencial editorial; su único punto de evolución futuro es localizar amenazas climáticas para evitar que la Marea sea percibida solo como un contador global.',
  },
  {
    id: 'trend-asymmetry',
    pillar: 'asymmetry',
    indexLabel: '03',
    title: 'Asimetría inicial y trabajadores especializados desde el Turno 1',
    status: 'Oportunidad',
    benchmarkTitles: ['Shackleton Base', 'Critter Kitchen', 'Unconscious Mind'],
    marketPattern:
      'La simetría inicial absoluta ha perdido atractivo frente a tableros personales asimétricos y peones diferenciados (líderes, especialistas o dados de acción). El jugador actual quiere sentir la identidad única de su facción desde la primera decisión, no a mitad de partida.',
    willowmereCurrent:
      'Los 5 gremios de Willowmere (Carpinteros, Canteros, Fundidores, Mercaderes y Vigías) empiezan idénticos en Ronda 1: mismos 4 recursos (2🪵, 1🪸, 1⚙️), 3 peones idénticos y mismos costes. La asimetría recién se activa al visitar 6. Sede del Gremio o alcanzar Hitos 3/6/9.',
    strategicTakeaway:
      'Diferenciar el paquete inicial por gremio (p. ej. +1 recurso firma o 1 peón Capataz con micro-habilidad única una vez por ronda) daría asimetría inmediata en Turno 1 con coste editorial casi nulo.',
  },
  {
    id: 'trend-eco-cozy-pacing',
    pillar: 'theme-pacing',
    indexLabel: '04',
    title: 'Tema Eco-Cozy con presión logística y arcos de dos actos',
    status: 'Ventaja',
    benchmarkTitles: ['Endeavor: Deep Sea', 'Daybreak', 'Windmill Valley', 'Evacuation'],
    marketPattern:
      'Crece con fuerza el Eurogame táctico de temática ecológica, cívica o artesanal luminosa combinada con relojes de presión estrictos (cambios de estación, agotamiento de tiempo y pivotes claros de mitad de partida).',
    willowmereCurrent:
      'La estética hidráulica del Valle de los Sauces (gremios interespecie protegiendo un estuario frente a crecidas estacionales de +1 a +4 📈 y el Llamamiento de Otoño en Ronda 7 con +6 Monumentos y Marea Invernal) encaja de lleno en este gusto contemporáneo.',
    strategicTakeaway:
      'El arco Primavera/Verano (construcción de motor) hacia Otoño/Invierno (supervivencia y Monumentos R7) es una fortaleza narrativa y mecánica; solo conviene probar mover la 2.ª tanda de Monumentos a Ronda 5 en Partida Corta (8R).',
  },
  {
    id: 'trend-solo-first',
    pillar: 'solo-automa',
    indexLabel: '05',
    title: 'Estándar Solo-First con Automa de presión orgánica',
    status: 'Oportunidad',
    benchmarkTitles: ['Imperium: Horizons', 'Voidfall', 'Shackleton Base'],
    marketPattern:
      'En 2024–2026, un Euro mid-heavy evaluado en BGG requiere un modo Solitario de primer nivel: un rival automatizado ligero que simule competencia por mayorías, bloquee espacios dinámicamente y escale por dificultad sin burocracia pesada.',
    willowmereCurrent:
      'Willowmere incluye un modo Solitario funcional y equilibrado (Marea inicial 0, tope 14, 4 peones propios + 1 peón neutral bloqueador no-Sede, 4 🏆 por Monumento al 100% y rangos <65 a 95+ 🏆), pero carece de interacción de rival sobre mayorías o rotación por mazo.',
    strategicTakeaway:
      'Convertir el peón neutral en un "Gremio Rival" guiado por los propios eventos revelados o por 6 cartas de Automa modular multiplicaría el atractivo de rejugabilidad para el público solo.',
  },
  {
    id: 'trend-editorial-clarity',
    pillar: 'editorial',
    indexLabel: '06',
    title: 'Onboarding ágil, iconografía sin ambigüedad y lectura dual',
    status: 'Ventaja',
    benchmarkTitles: ['The White Castle', 'Endeavor: Deep Sea', 'Daybreak'],
    marketPattern:
      'Los jugadores rechazan manuales crípticos de 32 páginas y símbolos ambiguos que obligan a consultar foros en BGG durante la primera partida. Se valoran ayudas de jugador completas, texto de refuerzo en carta y tiempos de preparación bajos.',
    willowmereCurrent:
      'Willowmere v0.10.0 sobresale con su sistema dual Simbología + bloque "En Claro" en 114/114 cartas, marcadores de timing canonizados (💥/🔄/⚡/♾️/⌛), Tableros de Gremio sincronizados en Fase 3/4 y Manual de 15 páginas con Carta de Ayuda.',
    strategicTakeaway:
      'Publicar siempre el contraste dual icono + En Claro como rasgo distintivo del producto; solo queda pulir en P3 el contraste B/N de anillos discontinuos para impresión doméstica y la coherencia menor entre 🔄 y ♾️.',
  },
];

export const EURO_COMPARISON_MATRIX: EuroComparisonRow[] = [
  {
    id: 'cmp-turns',
    pillar: 'worker-placement',
    dimension: 'Acciones totales y compresión de turno',
    modernEuroStandard: '9–24 acciones con combo-chaining multi-efecto por colocación.',
    willowmereState: '36–48 colocaciones en 12R (24–32 en 8R); 1 efecto principal por nodo + Pasivas.',
    deltaSummary: 'Buena escasez de casillas (13–30 nodos), pero menor densidad de combo por turno.',
    status: 'Oportunidad',
  },
  {
    id: 'cmp-blocking',
    pillar: 'worker-placement',
    dimension: 'Mecánica de bloqueo e interacción en tablero',
    modernEuroStandard: 'Bloqueo suave con costes extra, rotación espacial o valores variables.',
    willowmereState: 'Bloqueo estricto por capacidad (1–5J) + bloqueo rotativo D8 cada ronda.',
    deltaSummary: 'El D8 aporta incertidumbre táctica única; evitar turnos muertos en 5J resuelto con 30 nodos.',
    status: 'Paridad',
  },
  {
    id: 'cmp-semicoop',
    pillar: 'semi-coop',
    dimension: 'Dilema semi-cooperativo y anti free-rider',
    modernEuroStandard: 'Derrota compartida + incentivos medidos para contribuir al bien común.',
    willowmereState: 'Derrota a 7 🌊/4 en dist., paridad 1:1 🏛️, Integridad +1 🏆 y Fortificar +1 ⭐.',
    deltaSummary: 'Sistema matemáticamente blindado contra el egoísmo pasivo; nivel referente.',
    status: 'Ventaja',
  },
  {
    id: 'cmp-resources',
    pillar: 'theme-pacing',
    dimension: 'Economía de recursos y válvulas anti-acaparamiento',
    modernEuroStandard: '3–4 recursos básicos con tope estricto y conversión de emergencia.',
    willowmereState: 'Topes 10 rec./10 ⭐; demanda equilibrada 41🪵/40🪸/41⚙️; conversión 2⭐→1 y 1⭐→1.',
    deltaSummary: 'Paridad 122:122 🏆 y eliminación del déficit de Coral alineados al estándar élite.',
    status: 'Ventaja',
  },
  {
    id: 'cmp-asymmetry',
    pillar: 'asymmetry',
    dimension: 'Diferenciación de facciones al inicio (Ronda 1)',
    modernEuroStandard: 'Asimetría inmediata en setup, tablero personal o trabajador especial.',
    willowmereState: 'Setup simétrico (2🪵/1🪸/1⚙️, 3 peones); asimetría diferida a Sede e Hitos 3/6/9.',
    deltaSummary: 'Principal oportunidad de modernización para enganchar en los primeros 10 minutos.',
    status: 'Oportunidad',
  },
  {
    id: 'cmp-pivot',
    pillar: 'theme-pacing',
    dimension: 'Arco dramático y escalado de amenaza climática',
    modernEuroStandard: 'Escalada en actos con pivote claro de mitad de partida.',
    willowmereState: 'Estaciones +1→+3 (+2→+4 en 4–5J), Marea inicial 0/1/2/3 y +6 Monumentos en R7.',
    deltaSummary: 'Curva dramática muy limpia; solo requiere ajustar revelación R5 en modo corto 8R.',
    status: 'Paridad',
  },
  {
    id: 'cmp-solo',
    pillar: 'solo-automa',
    dimension: 'Experiencia en Solitario (1J)',
    modernEuroStandard: 'Automa ligero con decisiones simuladas, competencia de puntuación y niveles.',
    willowmereState: '1 peón neutral bloqueador + techo de Marea 14 y 4 rangos de puntuación 🏆.',
    deltaSummary: 'Sólido como puzzle de supervivencia, por debajo del estándar en sensación de rival.',
    status: 'Oportunidad',
  },
  {
    id: 'cmp-clarity',
    pillar: 'editorial',
    dimension: 'Accesibilidad de reglas, iconografía y texto de carta',
    modernEuroStandard: 'Iconografía densa que a menudo exige apéndice constante.',
    willowmereState: 'Iconos estandarizados + recuadro En Claro en 114/114 cartas y Tablero de Gremio claro.',
    deltaSummary: 'Diferencial editorial superior para reducir errores de primera partida.',
    status: 'Ventaja',
  },
];

export const ACTIONABLE_DESIGN_INSIGHTS: ActionableDesignInsight[] = [
  {
    id: 'ins-guild-asymmetry-t1',
    pillar: 'asymmetry',
    title: 'Setup Asimétrico de Gremios en Ronda 1 (sin reglas nuevas)',
    impact: 'Alto',
    complexityCost: 'Bajo',
    targetArea: 'Reglas de Preparación y Tableros de Gremio',
    benchmarkRef: 'Shackleton Base · Unconscious Mind',
    rationale:
      'Hoy los 5 gremios empiezan idénticos hasta visitar 6. Sede del Gremio. Dar a cada gremio un recurso inicial distinto y +1 Reputación de arranque en su pista haría palpable la asimetría desde el minuto 1.',
    concreteProposal:
      'Cambiar el suministro inicial genérico (2🪵/1🪸/1⚙️) por paquetes temáticos de igual valor total (4 recursos): Carpinteros 3🪵/1🪸/0⚙️, Canteros 1🪵/2🪸/1⚙️, Fundidores 1🪵/1🪸/2⚙️, Mercaderes 1🪵/1🪸/1⚙️ + 1⭐, Vigías 1🪵/2🪸/1⚙️ + ver 1.er Evento.',
    tradeOff:
      'Aumenta la identidad inmediata con cero componentes extra; requiere verificar que ningún gremio pierda acceso a su carta R1 preferida.',
    suggestedLens: 'balanced',
    optimizerDraft:
      'Evalúa proponer un setup inicial asimétrico de 4 recursos equivalentes para los 5 Gremios de Willowmere v0.10.0 (Carpinteros, Canteros, Fundidores, Mercaderes y Vigías) sin romper la probabilidad de construir 1 Distrito en Ronda 1 para desbloquear Convocar.',
  },
  {
    id: 'ins-capataz-specialist',
    pillar: 'worker-placement',
    title: 'Peón Capataz Especializado (1 de los 3 peones iniciales)',
    impact: 'Alto',
    complexityCost: 'Medio',
    targetArea: 'Componentes (Fichas de Gremio) y Fase 2',
    benchmarkRef: 'Critter Kitchen · Anachrony',
    rationale:
      'La colocación de trabajadores moderna gana profundidad cuando no todos tus peones son intercambiables. Un Capataz por jugador añade micro-táctica sobre cuándo y dónde desplegarlo.',
    concreteProposal:
      'Designar 1 peón por gremio (anillo dorado o tamaño mayor) como Capataz: si se coloca en su distrito afín al usar 2. Reparar o 5. Fortificar otorga +1 ⭐ o permite activar una acción libre de conversión 1:1.',
    tradeOff:
      'Añade un paso mental menor por ronda, pero dispara la sinergia temática entre gremios y los 5 distritos comunales.',
    suggestedLens: 'designer',
    optimizerDraft:
      'Diseña una variante modular ligera para Willowmere donde 1 de los 3 peones iniciales sea un Peón Capataz de Gremio con un bono contextual al actuar en su distrito afín o en Sede, manteniendo el tiempo de partida por debajo de 90 minutos.',
  },
  {
    id: 'ins-combo-chaining',
    pillar: 'worker-placement',
    title: 'Bono de Sinergia de Distrito (Action Compression) al completar 2 cartas',
    impact: 'Alto',
    complexityCost: 'Bajo',
    targetArea: 'Cartas de Distrito / Tablero Central 1/2',
    benchmarkRef: 'The White Castle · Barcelona',
    rationale:
      'Actualmente tener ≥2 cartas sanas en un distrito solo premia +1 🏆 al final (Integridad). Premiar el hito en mitad de partida crea picos modernos de combo-chaining.',
    concreteProposal:
      'Opcionalmente, la 1.ª vez que un jugador alcanza 2 cartas propias en un mismo distrito (o completa 1 Monumento), obtiene inmediatamente +1 ⭐ o −1 📈 si aún está en Primavera/Verano.',
    tradeOff:
      'Acelera ligeramente la economía de Calidez; conviene contrastar en playtest que no reste presión a la curva de Marea en 3–4J.',
    suggestedLens: 'strategist',
    optimizerDraft:
      'Analiza el impacto económico en Willowmere v0.10.0 si alcanzar la 2.ª carta construida en un mismo distrito otorga un micro-combo inmediato (+1 ⭐), midiendo si respeta el techo de 10 ⭐ y la paridad 1:1 🏆/coste.',
  },
  {
    id: 'ins-automa-deck',
    pillar: 'solo-automa',
    title: 'Mazo Ligero de Automa Mareal (6–8 cartas) para Modo Solitario 2.0',
    impact: 'Alto',
    complexityCost: 'Medio',
    targetArea: 'Sección 6 del Manual (Solitario) y Cartas',
    benchmarkRef: 'Imperium: Horizons · Shackleton Base · Voidfall',
    rationale:
      'El mercado actual juzga los Euros por la calidad de su modo 1J. Un peón neutral estático resuelve el bloqueo básico, pero un Automa ligado a los Eventos Climáticos simula competencia real por Monumentos y Sede.',
    concreteProposal:
      'Aprovechar las cartas de Evento ya reveladas (icono/dirección o 6 cartas Automa): cada ronda el Gremio Autómata bloquea 1 casilla prioritaria, co-financia 1 lado de Monumento en R5/R9 (liberando la otra mitad al jugador) o compite en 1 distrito.',
    tradeOff:
      'Sube ligeramente el mantenimiento en 1J, pero resuelve la queja habitual en solitario de no poder aprovechar las mitades de Monumentos a coste 2.',
    suggestedLens: 'designer',
    optimizerDraft:
      'Diseña un protocolo de Automa ligero para el Modo Solitario (1J) de Willowmere que utilice el peón neutral para bloquear acciones y co-financiar una mitad de Monumento por estación, permitiendo al jugador solitario interactuar con los 12 Monumentos a coste parcial.',
  },
  {
    id: 'ins-localized-tide',
    pillar: 'semi-coop',
    title: 'Amenaza Híbrida: Marea Global + Presión Localizada por Distrito',
    impact: 'Medio',
    complexityCost: 'Medio',
    targetArea: 'Cartas de Evento Climático (Mazo de 26)',
    benchmarkRef: 'The Great Wall · Daybreak',
    rationale:
      'Mientras The Great Wall diferencia qué sector de la muralla atacan las hordas, gran parte de la presión de Willowmere recae en una pista única (0–20) que afecta por igual a los 5 distritos.',
    concreteProposal:
      'Para una futura expansión o revisión P2 de Eventos, añadir 3–4 cartas con marcador de corriente localizada (ej. "+2 Marea efectiva solo en distritos Norte: Muelle y Mercado esta Fase 3") sin tocar la pista física.',
    tradeOff:
      'Aumenta enormemente la tensión de Fortificar y la lectura espacial, a cambio de exigir que los jugadores revisen más el Tablero 1/2 en Fase 1.',
    suggestedLens: 'strategist',
    optimizerDraft:
      'Propón 4 diseños de Eventos Climáticos con presión localizada por banco del río (Banco Norte: Muelle y Mercado vs. Banco Sur: Jardines, Taller y Faro) para Willowmere v0.10.0 sin alterar la pista física de Marea 0–20.',
  },
  {
    id: 'ins-short-mode-r5',
    pillar: 'theme-pacing',
    title: 'Acelerar el Pivote de Monumentos en Partida Corta (Ronda 5 en modo 8R)',
    impact: 'Medio',
    complexityCost: 'Bajo',
    targetArea: 'Reglas de Partida Corta (8R) y Manual pág. 6',
    benchmarkRef: 'Evacuation · Windmill Valley',
    rationale:
      'En Partida Corta (8 rondas), revelar los 6 Monumentos de Otoño en Ronda 7 deja apenas 2 rondas finales para construirlos, chocando con el estándar moderno de arcos comprimidos bien repartidos.',
    concreteProposal:
      'Formalizar en la variante 8R (junto a Hitos 2/4/6 ya soportados) la revelación de los 6 Monumentos de la 2.ª tanda al inicio de Ronda 5 (mitad exacta de la partida corta), manteniendo R7 en el modo estándar de 12 rondas.',
    tradeOff:
      'Cero coste en componentes y mejora directa en el ritmo de partidas de 45–60 minutos.',
    suggestedLens: 'balanced',
    optimizerDraft:
      'Valida la variante de Partida Corta (8 rondas) de Willowmere v0.10.0 revelando la segunda tanda de 6 Monumentos al inicio de la Ronda 5 en lugar de la Ronda 7, junto con los hitos de Reputación 2/4/6.',
  },
];

export const WILLOWMERE_EURO_TRENDS_REPORT_MD = `# Tendencias Eurogame Modernas (2024–2026) vs. Rumbo a Willowmere (v0.10.0)

**Segmento de referencia:** Eurogames medio-duros (*Mid-Heavy Worker Placement & Semi-Coop*)  
**Juego evaluado:** *Rumbo a Willowmere* (v0.10.0 · 114 cartas · 30 nodos · 5 gremios · 1–5J · © 2026 Luis Alfredo Garacciolo)  
**Referentes analizados:** *The White Castle*, *Barcelona*, *The Great Wall*, *Daybreak*, *Endeavor: Deep Sea*, *Shackleton Base*, *Critter Kitchen*, *Evacuation*, *Unconscious Mind*, *Windmill Valley*, *Imperium: Horizons* y *Voidfall*.

---

## 1. Diagnóstico Ejecutivo de Posicionamiento

En el panorama 2024–2026 de Eurogames medio-duros, **Rumbo a Willowmere v0.10.0** se sitúa en una posición muy competitiva en **tensión semi-cooperativa (*semi-coop friction*)**, **claridad editorial (*En Claro*)** y **temática eco-cívica**, mientras presenta tres oportunidades claras de modernización frente a los lanzamientos más recientes de *BoardGameGeek*: **asimetría inmediata en Ronda 1**, **combo-chaining / *action compression*** en acciones básicas y **dinamismo del Automa Solitario**.

---

## 2. Las 6 Macro-Tendencias del Mercado (2024–2026) frente a Willowmere

${EURO_TREND_PROFILES.map(
  (t) => `### ${t.indexLabel}. ${t.title} [${t.status}]
- **Referentes del mercado:** ${t.benchmarkTitles.join(' · ')}
- **Patrón actual (2024–2026):** ${t.marketPattern}
- **Estado en Willowmere v0.10.0:** ${t.willowmereCurrent}
- **Lectura estratégica:** ${t.strategicTakeaway}
`
).join('\n')}

---

## 3. Matriz Comparativa (Estándar Euro 2024–2026 vs. Willowmere v0.10.0)

| Dimensión | Estándar Euro 2024–2026 | Willowmere v0.10.0 | Diagnóstico |
| :--- | :--- | :--- | :---: |
${EURO_COMPARISON_MATRIX.map(
  (row) =>
    `| **${row.dimension}** | ${row.modernEuroStandard} | ${row.willowmereState} | **${row.status}** |`
).join('\n')}

---

## 4. Insights Accionables Priorizados para Próximas Iteraciones

${ACTIONABLE_DESIGN_INSIGHTS.map(
  (ins, i) => `### ${i + 1}. ${ins.title} (Impacto: ${ins.impact} · Complejidad: ${ins.complexityCost})
- **Área objetivo:** ${ins.targetArea} · **Referente:** ${ins.benchmarkRef}
- **Por qué importa:** ${ins.rationale}
- **Propuesta concreta:** ${ins.concreteProposal}
- **Compromiso de diseño (*Trade-off*):** ${ins.tradeOff}
`
).join('\n')}
`;
