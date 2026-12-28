export type BoardTheme = 'blueprint' | 'print';
export type PlayerCountFilter = 'all' | '1-2' | '3' | '4' | '5';

export type GuildId =
  | 'carpinteros'
  | 'canteros'
  | 'fundidores'
  | 'mercaderes'
  | 'vigias';

export type DistrictId =
  | 'muelle'
  | 'mercado'
  | 'jardines'
  | 'taller'
  | 'faro';

export type ActionIconId =
  | 'recolectar'
  | 'reparar'
  | 'investigar'
  | 'bombas'
  | 'fortificar'
  | 'sede'
  | 'comerciar'
  | 'convocar';

export type SeasonId = 'primavera' | 'verano' | 'otono' | 'invierno';

export interface BoardLayers {
  grid: boolean;
  riverContours: boolean;
  playerBadges: boolean;
  dimensions: boolean;
  cropMarks: boolean;
  ruleNotes: boolean;
}

export interface GuildAbilitySpec {
  title: string;
  effect: string;
}

export interface GuildStartingResources {
  wood: number;
  coral: number;
  brass: number;
  warmth: number;
}

export interface GuildInfo {
  id: GuildId;
  name: string;
  fullTitle: string;
  shortName: string;
  specialty: string;
  color: string;
  printAccent: string;
  strokeColor: string;
  initial: string;
  startingResources: GuildStartingResources;
  sedeAbility: GuildAbilitySpec;
  hito3: GuildAbilitySpec;
  hito6: GuildAbilitySpec;
  hito9: GuildAbilitySpec;
}

export interface SeasonBand {
  id: SeasonId;
  emoji: string;
  name: string;
  rounds: number[];
  modifierLabel: string;
  note?: string;
}

export interface DistrictSpec {
  id: DistrictId;
  emoji: string;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  w: number;
  h: number;
  bank: 'north' | 'south';
}

export type NodeScalingTier = '1-2J' | '2-5J' | '3J' | '3-4J' | '3-5J' | '4-5J' | '5J' | '1-5J';

export interface MeepleNodeSpec {
  id: string;
  cx: number;
  cy: number;
  r: number;
  tier: NodeScalingTier;
  minPlayers: number;
  subLabel?: string;
  guildId?: GuildId;
  districtId?: DistrictId;
}

export interface ActionSpaceSpec {
  d8Number: number;
  id: ActionIconId;
  emoji: string;
  title: string;
  summary: string;
  detailLine: string;
  x: number;
  y: number;
  w: number;
  h: number;
  nodes: MeepleNodeSpec[];
}

export const BOARD_WIDTH_MM = 280;
export const BOARD_HEIGHT_MM = 210;
export const SPLIT_BOARD_WIDTH_MM = 280;
export const SPLIT_BOARD_HEIGHT_MM = 210;
export const COMBINED_CENTRAL_WIDTH_MM = 572;
export const COMBINED_CENTRAL_HEIGHT_MM = 210;
export const GUILD_BOARD_WIDTH_MM = 280;
export const GUILD_BOARD_HEIGHT_MM = 210;
export const COMBINED_SHEET_WIDTH_MM = 880;
export const COMBINED_SHEET_HEIGHT_MM = 450;
export const POKER_CARD_WIDTH_MM = 63;
export const POKER_CARD_HEIGHT_MM = 88;
export const TAROT_CARD_WIDTH_MM = 70;
export const TAROT_CARD_HEIGHT_MM = 120;
export const MEEPLE_PHYSICAL_MM = 16;
export const MEEPLE_NODE_RADIUS_MM = 9; // 18 mm diameter for standard 16 mm wooden meeples

export const GUILDS: GuildInfo[] = [
  {
    id: 'carpinteros',
    name: 'Carpinteros',
    fullTitle: 'GREMIO DE CARPINTEROS',
    shortName: 'Carpint.',
    specialty: 'Banco de Trabajo (+2 🪵)',
    color: '#D98A3B',
    printAccent: '#9A4E0A',
    strokeColor: '#7C4312',
    initial: 'CP',
    startingResources: { wood: 3, coral: 1, brass: 0, warmth: 0 },
    sedeAbility: {
      title: 'Banco de Trabajo',
      effect: 'Toma 2 🪵 de la reserva.',
    },
    hito3: {
      title: 'Ensamblaje Eficiente (+1 🏆)',
      effect: '1/r, al Recolectar, +1 🪵 extra (hasta 4).',
    },
    hito6: {
      title: 'Dique Seco (+2 🏆)',
      effect: '1/r, Reparar cuesta 1 🪵 menos (mín. 1).',
    },
    hito9: {
      title: 'Marea Domesticada (+3 🏆)',
      effect: '1/partida, ignora 1 🌊 recién colocada en cualquier distrito.',
    },
  },
  {
    id: 'canteros',
    name: 'Canteros',
    fullTitle: 'GREMIO DE CANTEROS',
    shortName: 'Canteros',
    specialty: 'Cantera Paciente (+1 🪸, +1 ficha 🛡️)',
    color: '#D45D6A',
    printAccent: '#9E2A3B',
    strokeColor: '#6D1D28',
    initial: 'CN',
    startingResources: { wood: 1, coral: 2, brass: 1, warmth: 0 },
    sedeAbility: {
      title: 'Cantera Paciente',
      effect: 'Toma 1 🪸 y coloca 1 ficha 🛡️ (+2) en cualquier distrito.',
    },
    hito3: {
      title: 'Muro de Cal (+1 🏆)',
      effect: 'Al Fortificar, la ficha da +3 en vez de +2.',
    },
    hito6: {
      title: 'Compuerta de Cañas (+2 🏆)',
      effect: '1/r, Reparar cuesta 1 🪸 menos (mín. 1).',
    },
    hito9: {
      title: 'Paciencia Ancestral (+3 🏆)',
      effect: '1/partida, cancela 1 Evento Climático 🌩️ tras revelarlo.',
    },
  },
  {
    id: 'fundidores',
    name: 'Fundidores',
    fullTitle: 'GREMIO DE FUNDIDORES',
    shortName: 'Fundid.',
    specialty: 'Forja Incesante (+1 ⚙️; opc. 1 rec. → 1 📐)',
    color: '#C7A94B',
    printAccent: '#826711',
    strokeColor: '#5D4A10',
    initial: 'FN',
    startingResources: { wood: 1, coral: 1, brass: 2, warmth: 0 },
    sedeAbility: {
      title: 'Forja Incesante',
      effect: 'Toma 1 ⚙️; opcionalmente paga 1 recurso (🪵/🪸) para tomar 1 📐 Plano (visible o superior del mazo).',
    },
    hito3: {
      title: 'Yunque Eficiente (+1 🏆)',
      effect: '1/r, Reparar cuesta 1 ⚙️ menos (mín. 1).',
    },
    hito6: {
      title: 'Aleación Rentable (+2 🏆)',
      effect: '1/r, +1 ⚙️ al Comerciar.',
    },
    hito9: {
      title: 'Obra Maestra (+3 🏆)',
      effect: '1/partida, al Reparar, construye 1 carta con −2 recursos de coste (mín. 0).',
    },
  },
  {
    id: 'mercaderes',
    name: 'Mercaderes',
    fullTitle: 'GREMIO DE MERCADERES',
    shortName: 'Mercad.',
    specialty: 'Mercado Abierto (+1 rec., 1:1)',
    color: '#46A787',
    printAccent: '#136B4E',
    strokeColor: '#134E3B',
    initial: 'MR',
    startingResources: { wood: 1, coral: 1, brass: 1, warmth: 1 },
    sedeAbility: {
      title: 'Mercado Abierto',
      effect: 'Toma 1 recurso a elección (🪵/🪸/⚙️) e intercambia 1 recurso a 1:1 con la reserva.',
    },
    hito3: {
      title: 'Trato Justo (+1 🏆)',
      effect: '1/r, Comerciar te permite hacer un intercambio 1:1 con la reserva.',
    },
    hito6: {
      title: 'Tetera Diplomática (+2 🏆)',
      effect: '1/r, +1 ⭐ al Comerciar.',
    },
    hito9: {
      title: 'Ruta de las Cuatro Lonjas (+3 🏆)',
      effect: '1/partida, intercambia hasta 2 recursos con la reserva a 1:1 y gana +2 ⭐.',
    },
  },
  {
    id: 'vigias',
    name: 'Vigías',
    fullTitle: 'GREMIO DE VIGÍAS',
    shortName: 'Vigías',
    specialty: 'Baliza de Vigía (+1 🪸, ver/mover 🌩️)',
    color: '#5B9BD5',
    printAccent: '#1E5A94',
    strokeColor: '#1B4973',
    initial: 'VG',
    startingResources: { wood: 1, coral: 2, brass: 1, warmth: 1 },
    sedeAbility: {
      title: 'Baliza de Vigía',
      effect: 'Toma 1 🪸, mira la carta superior de Eventos y puedes enviarla al fondo del mazo.',
    },
    hito3: {
      title: 'Sirena de Alerta (+1 🏆)',
      effect: '1/r, reduce la Marea en −1.',
    },
    hito6: {
      title: 'Ojo de Tormenta (+2 🏆)',
      effect: '1/r, en Fase 1, tras tirar el D8, puedes volver a tirarlo y usar el nuevo resultado.',
    },
    hito9: {
      title: 'Faro Inquebrantable (+3 🏆)',
      effect: '1/partida, ignora un bloqueo del D8.',
    },
  },
];

export const SEASONS: SeasonBand[] = [
  {
    id: 'primavera',
    emoji: '🌸',
    name: 'PRIMAVERA',
    rounds: [1, 2, 3],
    modifierLabel: '+1 📈 (+2 en 4–5J)',
  },
  {
    id: 'verano',
    emoji: '☀️',
    name: 'VERANO',
    rounds: [4, 5, 6],
    modifierLabel: '+2 📈 (+3 en 4–5J)',
  },
  {
    id: 'otono',
    emoji: '🍂',
    name: 'OTOÑO',
    rounds: [7, 8, 9],
    modifierLabel: '+2 📈 (+3 en 4–5J)',
    note: 'R7: +6 🏛️ · R8: Fin Corta',
  },
  {
    id: 'invierno',
    emoji: '❄️',
    name: 'INVIERNO',
    rounds: [10, 11, 12],
    modifierLabel: '+3 📈 (+4 en 4–5J)',
    note: 'R12: Fin Larga',
  },
];

export const TIDE_THRESHOLDS: Record<number, { label: string; highlight?: 'start' | 'bonus' | 'danger' }> = {
  0: { label: 'Ini. 1J', highlight: 'start' },
  1: { label: 'Ini. 2J', highlight: 'start' },
  2: { label: 'Ini. 3J', highlight: 'start' },
  3: { label: 'Ini. 4-5J', highlight: 'start' },
  10: { label: '🚰 +1 🏆', highlight: 'bonus' },
  14: { label: 'Solitario', highlight: 'danger' },
  15: { label: '🚰 +2 🏆', highlight: 'bonus' },
  20: { label: 'Máx. 20', highlight: 'danger' },
};

export const DISTRICTS: DistrictSpec[] = [
  {
    id: 'muelle',
    emoji: '⚓',
    name: 'EL MUELLE LARGO',
    subtitle: 'Distrito Comunal · 2 Visibles',
    x: 10,
    y: 30,
    w: 84,
    h: 62,
    bank: 'north',
  },
  {
    id: 'mercado',
    emoji: '🏪',
    name: 'MERCADO DE ZARZAS',
    subtitle: 'Distrito Comunal · 2 Visibles',
    x: 98,
    y: 30,
    w: 84,
    h: 62,
    bank: 'north',
  },
  {
    id: 'jardines',
    emoji: '🌿',
    name: 'JARDINES DE SAUCE',
    subtitle: 'Distrito Comunal · 2 Visibles',
    x: 186,
    y: 30,
    w: 84,
    h: 62,
    bank: 'north',
  },
  {
    id: 'taller',
    emoji: '🪚',
    name: 'EL TALLER DE LATÓN',
    subtitle: 'Distrito Comunal · 2 Visibles',
    x: 10,
    y: 134,
    w: 84,
    h: 62,
    bank: 'south',
  },
  {
    id: 'faro',
    emoji: '🗼',
    name: 'EL FARO DE LA RIBERA',
    subtitle: 'Distrito Comunal · 2 Visibles',
    x: 98,
    y: 134,
    w: 84,
    h: 62,
    bank: 'south',
  },
];

export const ACTION_SPACES: ActionSpaceSpec[] = [
  {
    d8Number: 1,
    id: 'recolectar',
    emoji: '🧺',
    title: '1. RECOLECTAR',
    summary: 'Obtén 3 rec. (3 iguales ó 2+1)',
    detailLine: '🪵 Madera · 🪸 Coral · ⚙️ Latón',
    x: 10,
    y: 59,
    w: 57,
    h: 68.5,
    nodes: [
      { id: 'rec-1', cx: 26.5, cy: 90.5, r: MEEPLE_NODE_RADIUS_MM, tier: '1-2J', minPlayers: 1 },
      { id: 'rec-2', cx: 50.5, cy: 90.5, r: MEEPLE_NODE_RADIUS_MM, tier: '1-2J', minPlayers: 1 },
      { id: 'rec-3', cx: 26.5, cy: 113, r: MEEPLE_NODE_RADIUS_MM, tier: '2-5J', minPlayers: 2 },
      { id: 'rec-4', cx: 50.5, cy: 113, r: MEEPLE_NODE_RADIUS_MM, tier: '4-5J', minPlayers: 4 },
    ],
  },
  {
    d8Number: 2,
    id: 'reparar',
    emoji: '🛠️',
    title: '2. REPARAR',
    summary: 'Distrito 🧩 (+1 Def.) ó Monumento 🏛️',
    detailLine: '1/dist. (⚓🏪🌿🪚🗼) + 🏛️ Monum. (3–5J)',
    x: 70,
    y: 59,
    w: 78,
    h: 68.5,
    nodes: [
      {
        id: 'rep-muelle',
        cx: 85,
        cy: 90.5,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '1-5J',
        minPlayers: 1,
        subLabel: '⚓ Muelle',
        districtId: 'muelle',
      },
      {
        id: 'rep-mercado',
        cx: 109,
        cy: 90.5,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '1-5J',
        minPlayers: 1,
        subLabel: '🏪 Mercado',
        districtId: 'mercado',
      },
      {
        id: 'rep-jardines',
        cx: 133,
        cy: 90.5,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '1-5J',
        minPlayers: 1,
        subLabel: '🌿 Jardines',
        districtId: 'jardines',
      },
      {
        id: 'rep-taller',
        cx: 85,
        cy: 113,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '1-5J',
        minPlayers: 1,
        subLabel: '🪚 Taller',
        districtId: 'taller',
      },
      {
        id: 'rep-faro',
        cx: 109,
        cy: 113,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '1-5J',
        minPlayers: 1,
        subLabel: '🗼 Faro',
        districtId: 'faro',
      },
      {
        id: 'rep-monumento',
        cx: 133,
        cy: 113,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '3-5J',
        minPlayers: 3,
        subLabel: '🏛️ Monum.',
      },
    ],
  },
  {
    d8Number: 3,
    id: 'investigar',
    emoji: '🗺️',
    title: '3. INVESTIGAR',
    summary: '1 📐 Plano visible ó roba superior',
    detailLine: 'Mantén 3 📐 Planos visibles',
    x: 151,
    y: 59,
    w: 56.5,
    h: 68.5,
    nodes: [
      { id: 'inv-1', cx: 167.25, cy: 90.5, r: MEEPLE_NODE_RADIUS_MM, tier: '1-2J', minPlayers: 1 },
      { id: 'inv-2', cx: 191.25, cy: 90.5, r: MEEPLE_NODE_RADIUS_MM, tier: '3-4J', minPlayers: 3 },
      { id: 'inv-3', cx: 179.25, cy: 113, r: MEEPLE_NODE_RADIUS_MM, tier: '5J', minPlayers: 5 },
    ],
  },
  {
    d8Number: 4,
    id: 'bombas',
    emoji: '🚰',
    title: '4. CASA DE BOMBAS',
    summary: 'Paga 2 rec. → 📈 −2 · +1 ⭐',
    detailLine: '+1 🏆 si ≥10 / +2 🏆 si ≥15',
    x: 210.5,
    y: 59,
    w: 59.5,
    h: 68.5,
    nodes: [
      { id: 'bom-1', cx: 228.25, cy: 90.5, r: MEEPLE_NODE_RADIUS_MM, tier: '1-2J', minPlayers: 1 },
      { id: 'bom-2', cx: 252.25, cy: 90.5, r: MEEPLE_NODE_RADIUS_MM, tier: '3J', minPlayers: 3 },
      { id: 'bom-3', cx: 240.25, cy: 113, r: MEEPLE_NODE_RADIUS_MM, tier: '4-5J', minPlayers: 4 },
    ],
  },
  {
    d8Number: 5,
    id: 'fortificar',
    emoji: '🏰',
    title: '5. FORTIFICAR',
    summary: '+1 ficha 🛡️ (+2) · +1 ⭐',
    detailLine: 'Máximo 3 fichas por distrito',
    x: 10,
    y: 130.5,
    w: 57,
    h: 68.5,
    nodes: [
      { id: 'for-1', cx: 26.5, cy: 162, r: MEEPLE_NODE_RADIUS_MM, tier: '1-2J', minPlayers: 1 },
      { id: 'for-2', cx: 50.5, cy: 162, r: MEEPLE_NODE_RADIUS_MM, tier: '3J', minPlayers: 3 },
      { id: 'for-3', cx: 38.5, cy: 184.5, r: MEEPLE_NODE_RADIUS_MM, tier: '4-5J', minPlayers: 4 },
    ],
  },
  {
    d8Number: 6,
    id: 'sede',
    emoji: '⛺',
    title: '6. SEDE DEL GREMIO',
    summary: 'Habilidad de Sede + 1 Reputación',
    detailLine: '1/gremio activo (solo tu gremio) · 🏛️ +1 Rep.',
    x: 70,
    y: 130.5,
    w: 78,
    h: 68.5,
    nodes: [
      {
        id: 'sed-carpinteros',
        cx: 85,
        cy: 162,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '1-5J',
        minPlayers: 1,
        subLabel: 'Carpint.',
        guildId: 'carpinteros',
      },
      {
        id: 'sed-canteros',
        cx: 109,
        cy: 162,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '2-5J',
        minPlayers: 2,
        subLabel: 'Canteros',
        guildId: 'canteros',
      },
      {
        id: 'sed-fundidores',
        cx: 133,
        cy: 162,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '3-5J',
        minPlayers: 3,
        subLabel: 'Fundid.',
        guildId: 'fundidores',
      },
      {
        id: 'sed-mercaderes',
        cx: 97,
        cy: 184.5,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '4-5J',
        minPlayers: 4,
        subLabel: 'Mercad.',
        guildId: 'mercaderes',
      },
      {
        id: 'sed-vigias',
        cx: 121,
        cy: 184.5,
        r: MEEPLE_NODE_RADIUS_MM,
        tier: '5J',
        minPlayers: 5,
        subLabel: 'Vigías',
        guildId: 'vigias',
      },
    ],
  },
  {
    d8Number: 7,
    id: 'comerciar',
    emoji: '⚖️',
    title: '7. COMERCIAR',
    summary: 'Hasta 2 rec. 2:1 ó 1:1 jugador',
    detailLine: '⭐ se convierte con Acción Grat.',
    x: 151,
    y: 130.5,
    w: 56.5,
    h: 68.5,
    nodes: [
      { id: 'com-1', cx: 167.25, cy: 162, r: MEEPLE_NODE_RADIUS_MM, tier: '1-2J', minPlayers: 1 },
      { id: 'com-2', cx: 191.25, cy: 162, r: MEEPLE_NODE_RADIUS_MM, tier: '3-4J', minPlayers: 3 },
      { id: 'com-3', cx: 179.25, cy: 184.5, r: MEEPLE_NODE_RADIUS_MM, tier: '5J', minPlayers: 5 },
    ],
  },
  {
    d8Number: 8,
    id: 'convocar',
    emoji: '🏮',
    title: '8. CONVOCAR',
    summary: '4.º peón (1🪵+1🪸+1⚙️) ó +3 ⭐',
    detailLine: 'Requiere ≥1 🧩 construido',
    x: 210.5,
    y: 130.5,
    w: 59.5,
    h: 68.5,
    nodes: [
      { id: 'con-1', cx: 228.25, cy: 162, r: MEEPLE_NODE_RADIUS_MM, tier: '1-2J', minPlayers: 1 },
      { id: 'con-2', cx: 252.25, cy: 162, r: MEEPLE_NODE_RADIUS_MM, tier: '3-4J', minPlayers: 3 },
      { id: 'con-3', cx: 240.25, cy: 184.5, r: MEEPLE_NODE_RADIUS_MM, tier: '5J', minPlayers: 5 },
    ],
  },
];

export function isNodeActiveForPlayerCount(
  node: MeepleNodeSpec,
  filter: PlayerCountFilter
): boolean {
  if (filter === 'all') return true;
  const count = filter === '1-2' ? 2 : Number(filter);
  return node.minPlayers <= count;
}
