import { DistrictId, GUILDS, GuildId } from './willowmereBoardData';
import {
  DistritoCard,
  EventoCard,
  INITIAL_DISTRITO_CARDS,
  INITIAL_EVENTO_CARDS,
  INITIAL_MONUMENTO_CARDS,
  MonumentoCard,
} from './willowmereCardsData';

export type PersonaId =
  | 'novato'
  | 'optimizador'
  | 'altruista'
  | 'freerider'
  | 'coleccionista'
  | 'acaparador'
  | 'explorador'
  | 'veterano';

export type StudyModeFilter = 'all' | 'solitario2' | '2J' | '3J' | '4J';
export type InsightSeverity = 'Crítico' | 'Alto' | 'Medio' | 'Control';

export interface PersonaProfileSpec {
  id: PersonaId;
  nombre: string;
  arquetipo: string;
  objetivo_conductual: string;
  riesgo_principal: string;
  // Explicit auditable heuristic weights (0.0 – 1.5 scale where noted)
  peso_eficiencia_vp: number;
  peso_altruismo_publico: number;
  peso_aversion_inundacion: number;
  peso_afinidad_monumentos: number;
  peso_afinidad_planos: number;
  umbral_acopio_recursos: number; // hoards until reaching this stock before building
  prob_uso_calidez_2a1: number; // probability of remembering 2⭐->1 free action
  prob_pagar_mitigacion_evento: number;
  sensibilidad_d8_d12: number; // tendency to pivot/improvise after lockouts or rotations
  tolerancia_bloqueo_sede: number; // affinity for Guild Sede / Trade loop
  tasa_olvido_sinergia: number; // chance to miss optimal guild milestone discount
}

export const PERSONA_PROFILES: PersonaProfileSpec[] = [
  {
    id: 'novato',
    nombre: 'Novato Familiar',
    arquetipo: 'Primera partida',
    objetivo_conductual: 'Construir cartas baratas y evitar perder por instinto, sin optimizar combos.',
    riesgo_principal: 'Olvida la acción gratuita 2⭐→1 y desperdicia descuentos de Hito.',
    peso_eficiencia_vp: 0.55,
    peso_altruismo_publico: 0.65,
    peso_aversion_inundacion: 0.8,
    peso_afinidad_monumentos: 0.45,
    peso_afinidad_planos: 0.5,
    umbral_acopio_recursos: 4,
    prob_uso_calidez_2a1: 0.25,
    prob_pagar_mitigacion_evento: 0.65,
    sensibilidad_d8_d12: 0.85,
    tolerancia_bloqueo_sede: 0.45,
    tasa_olvido_sinergia: 0.55,
  },
  {
    id: 'optimizador',
    nombre: 'Euro-Optimizador',
    arquetipo: 'Min-Maxer / Riesgo AP',
    objetivo_conductual: 'Maximizar VP por trabajador, encadenar descuentos y evitar rescates poco rentables.',
    riesgo_principal: 'Analysis Paralysis al elegir entre cartas/monumentos y sub-defensa en distritos ajenos.',
    peso_eficiencia_vp: 1.45,
    peso_altruismo_publico: 0.35,
    peso_aversion_inundacion: 0.6,
    peso_afinidad_monumentos: 1.25,
    peso_afinidad_planos: 0.95,
    umbral_acopio_recursos: 2,
    prob_uso_calidez_2a1: 0.96,
    prob_pagar_mitigacion_evento: 0.3,
    sensibilidad_d8_d12: 0.7,
    tolerancia_bloqueo_sede: 0.85,
    tasa_olvido_sinergia: 0.04,
  },
  {
    id: 'altruista',
    nombre: 'Altruista Comunitario',
    arquetipo: 'Salvador del valle',
    objetivo_conductual: 'Priorizar Casa de Bombas, Fortificar y mitigaciones de Evento para evitar colapsos.',
    riesgo_principal: 'Absorbe la factura pública y termina último en VP frente a perfiles egoístas.',
    peso_eficiencia_vp: 0.5,
    peso_altruismo_publico: 1.5,
    peso_aversion_inundacion: 1.45,
    peso_afinidad_monumentos: 0.95,
    peso_afinidad_planos: 0.35,
    umbral_acopio_recursos: 2,
    prob_uso_calidez_2a1: 0.82,
    prob_pagar_mitigacion_evento: 0.95,
    sensibilidad_d8_d12: 0.45,
    tolerancia_bloqueo_sede: 0.55,
    tasa_olvido_sinergia: 0.15,
  },
  {
    id: 'freerider',
    nombre: 'Oportunista Free-Rider',
    arquetipo: 'Egoísta táctico',
    objetivo_conductual: 'Dejar que otros bajen la Marea o mitiguen eventos mientras acumula VP privados.',
    riesgo_principal: 'Dispara derrotas grupales cuando la mesa no compensa su falta de aporte.',
    peso_eficiencia_vp: 1.35,
    peso_altruismo_publico: 0.1,
    peso_aversion_inundacion: 0.3,
    peso_afinidad_monumentos: 0.9,
    peso_afinidad_planos: 1.15,
    umbral_acopio_recursos: 3,
    prob_uso_calidez_2a1: 0.9,
    prob_pagar_mitigacion_evento: 0.08,
    sensibilidad_d8_d12: 0.5,
    tolerancia_bloqueo_sede: 0.75,
    tasa_olvido_sinergia: 0.08,
  },
  {
    id: 'coleccionista',
    nombre: 'Coleccionista 🏛️/📐',
    arquetipo: 'Motor de hitos y combos',
    objetivo_conductual: 'Asegurar Monumentos y mano amplia de Planos para puntuar grande al final.',
    riesgo_principal: 'Retrasa distritos base en R1–R4 y queda expuesto a inundaciones tempranas.',
    peso_eficiencia_vp: 0.9,
    peso_altruismo_publico: 0.5,
    peso_aversion_inundacion: 0.45,
    peso_afinidad_monumentos: 1.5,
    peso_afinidad_planos: 1.45,
    umbral_acopio_recursos: 3,
    prob_uso_calidez_2a1: 0.75,
    prob_pagar_mitigacion_evento: 0.45,
    sensibilidad_d8_d12: 0.65,
    tolerancia_bloqueo_sede: 0.85,
    tasa_olvido_sinergia: 0.12,
  },
  {
    id: 'acaparador',
    nombre: 'Acaparador Cauteloso',
    arquetipo: 'Aversión al gasto',
    objetivo_conductual: 'Mantener colchón alto de recursos antes de gastar en obras o Bombas.',
    riesgo_principal: 'Choca contra el tope de 10 recursos/calidez y llega tarde al embate de Invierno.',
    peso_eficiencia_vp: 0.6,
    peso_altruismo_publico: 0.45,
    peso_aversion_inundacion: 0.55,
    peso_afinidad_monumentos: 0.45,
    peso_afinidad_planos: 0.4,
    umbral_acopio_recursos: 8,
    prob_uso_calidez_2a1: 0.2,
    prob_pagar_mitigacion_evento: 0.35,
    sensibilidad_d8_d12: 0.4,
    tolerancia_bloqueo_sede: 0.55,
    tasa_olvido_sinergia: 0.25,
  },
  {
    id: 'explorador',
    nombre: 'Explorador de Fricción',
    arquetipo: 'Improvisador / Caos',
    objetivo_conductual: 'Probar Sede, Comerciar y desvíos oportunistas ante cada bloqueo D8 o rotación D12.',
    riesgo_principal: 'Dispersión de acciones y baja conversión en distritos clave.',
    peso_eficiencia_vp: 0.7,
    peso_altruismo_publico: 0.55,
    peso_aversion_inundacion: 0.6,
    peso_afinidad_monumentos: 0.8,
    peso_afinidad_planos: 0.9,
    umbral_acopio_recursos: 3,
    prob_uso_calidez_2a1: 0.58,
    prob_pagar_mitigacion_evento: 0.5,
    sensibilidad_d8_d12: 1.4,
    tolerancia_bloqueo_sede: 1.35,
    tasa_olvido_sinergia: 0.32,
  },
  {
    id: 'veterano',
    nombre: 'Veterano Adaptativo',
    arquetipo: 'Referencia de control',
    objetivo_conductual: 'Equilibrar economía, defensa dinámica según Marea, Monumentos y Planos.',
    riesgo_principal: 'Línea base sana para contrastar los sesgos de los otros 7 roles.',
    peso_eficiencia_vp: 1.1,
    peso_altruismo_publico: 0.95,
    peso_aversion_inundacion: 1.1,
    peso_afinidad_monumentos: 1.05,
    peso_afinidad_planos: 0.85,
    umbral_acopio_recursos: 3,
    prob_uso_calidez_2a1: 0.92,
    prob_pagar_mitigacion_evento: 0.8,
    sensibilidad_d8_d12: 0.6,
    tolerancia_bloqueo_sede: 0.9,
    tasa_olvido_sinergia: 0.05,
  },
];

export interface PersonaSoloGameRow {
  modo: 'solitario2';
  game_id: string;
  persona_id: PersonaId;
  persona_nombre: string;
  guild_id: GuildId;
  guild_name: string;
  resultado: 'Victoria' | 'Derrota';
  causa_derrota: string;
  ronda_final: number;
  estacion_final: string;
  marea_max: number;
  inundaciones: number;
  colapsos: number;
  distritos_construidos: number;
  monumentos_solo: number;
  monumentos_cofin_r1_6: number;
  monumentos_cofin_r7_12: number;
  planos_tomados: number;
  acciones_defensa_publica: number;
  acciones_vp_privado: number;
  desvios_d8_d12: number;
  turnos_muertos: number;
  desperdicio_tope_rec: number;
  desperdicio_tope_calidez: number;
  conversiones_2a1: number;
  conversiones_2a1_omitidas: number;
  conflictos_decision: number;
  reputacion_final: number;
  vp_final: number;
  rango_solitario: string;
}

export interface PersonaMultiplayerSeatRow {
  mesa_id: string;
  modo: '2J' | '3J' | '4J';
  jugadores_mesa: number;
  asiento: number;
  persona_id: PersonaId;
  persona_nombre: string;
  guild_id: GuildId;
  guild_name: string;
  resultado_mesa: 'Victoria' | 'Derrota';
  gano_mesa_vp: 'Sí' | 'No';
  causa_derrota: string;
  ronda_final: number;
  estacion_final: string;
  marea_max: number;
  inundaciones_mesa: number;
  colapsos_mesa: number;
  distritos_propios: number;
  monumentos_r1_6: number;
  monumentos_r7_12: number;
  planos_tomados: number;
  acciones_defensa_publica: number;
  mitigaciones_evento_pagadas: number;
  aporte_publico_pct_mesa: number;
  vp_final: number;
  delta_vp_vs_mesa: number;
  brecha_freerider: number; // positive = takes more VP than public share contributed
  desvios_d8: number;
  turnos_muertos: number;
  desperdicio_tope_rec: number;
  desperdicio_tope_calidez: number;
  conversiones_2a1: number;
  conversiones_2a1_omitidas: number;
  conflictos_decision: number;
  reputacion_final: number;
}

export interface PersonaSummaryRow {
  persona_id: PersonaId;
  persona_nombre: string;
  arquetipo: string;
  modo: 'solitario2' | '2J' | '3J' | '4J';
  muestra: number;
  supervivencia_pct: number;
  victoria_mesa_vp_pct: number;
  vp_prom: number;
  vp_victoria_prom: number;
  defensa_publica_prom: number;
  aporte_publico_pct: number;
  brecha_freerider_prom: number;
  monumentos_prom: number;
  planos_prom: number;
  desvios_d8_d12_prom: number;
  turnos_muertos_prom: number;
  desperdicio_tope_prom: number;
  conversiones_2a1_prom: number;
  omitidas_2a1_prom: number;
  friccion_cognitiva_prom: number;
  causa_derrota_top: string;
}

export interface GuildPersonaMatrixRow {
  guild_id: GuildId;
  guild_name: string;
  persona_id: PersonaId;
  persona_nombre: string;
  partidas_totales: number;
  supervivencia_pct: number;
  vp_prom: number;
  monumentos_prom: number;
  defensa_publica_prom: number;
}

export interface PersonaKeyInsight {
  id: string;
  orden: number;
  titulo: string;
  categoria: string;
  severidad: InsightSeverity;
  metrica_clave: string;
  hallazgo: string;
  evidencia: string;
  accion_sugerida: string;
}

export interface PersonaStudyConfig {
  soloGamesPerRole: number;
  tablesPerSize: number;
  seed: number;
}

export interface PersonaStudyPayload {
  schemaVersion: string;
  updatedAt: string;
  config: PersonaStudyConfig;
  totals: {
    soloGames: number;
    multiplayerTables: number;
    multiplayerSeats: number;
    rolesCount: number;
  };
  profiles: PersonaProfileSpec[];
  summaryRows: PersonaSummaryRow[];
  insights: PersonaKeyInsight[];
  soloRows: PersonaSoloGameRow[];
  multiplayerRows: PersonaMultiplayerSeatRow[];
  guildMatrixRows: GuildPersonaMatrixRow[];
}

const DISTRICT_ORDER: DistrictId[] = ['muelle', 'mercado', 'jardines', 'taller', 'faro'];

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shuffleWithRng<T>(items: T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function avg(values: number[]): number {
  if (values.length === 0) return 0;
  return Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(2));
}

function pct(part: number, total: number): number {
  if (total <= 0) return 0;
  return Number(((part / total) * 100).toFixed(1));
}

function getSeasonInfo(round: number, playerCount: number): { name: string; mod: number } {
  const extra = playerCount >= 4 ? 1 : 0;
  if (round === 1) return { name: 'Primavera', mod: 1 + extra };
  if (round <= 3) return { name: 'Primavera', mod: 0 };
  if (round === 4) return { name: 'Verano', mod: 2 + extra };
  if (round <= 6) return { name: 'Verano', mod: 0 };
  if (round === 7) return { name: 'Otoño', mod: 2 + extra };
  if (round <= 9) return { name: 'Otoño', mod: 0 };
  if (round === 10) return { name: 'Invierno', mod: 3 + extra };
  return { name: 'Invierno', mod: 0 };
}

function getSoloRank(vp: number, outcome: 'Victoria' | 'Derrota'): string {
  if (outcome === 'Derrota') return 'Derrota del Valle';
  if (vp >= 95) return 'Leyenda del Valle de los Sauces';
  if (vp >= 80) return 'Maestro Hidráulico de Willowmere';
  if (vp >= 65) return 'Capataz de la Ribera';
  return 'Dique Agrietado';
}

function extractPassiveDefBonus(card: DistritoCard): number {
  if (card.abilityEffect.includes('+2 🧱')) return 2;
  if (card.abilityEffect.includes('+1 🧱')) return 1;
  return 0;
}

function payGenericCost(
  pool: { wood: number; coral: number; brass: number },
  amount: number
): boolean {
  const total = pool.wood + pool.coral + pool.brass;
  if (total < amount) return false;
  let rem = amount;
  while (rem > 0) {
    if (pool.wood >= pool.coral && pool.wood >= pool.brass && pool.wood > 0) pool.wood -= 1;
    else if (pool.coral >= pool.brass && pool.coral > 0) pool.coral -= 1;
    else pool.brass -= 1;
    rem -= 1;
  }
  return true;
}

function pickDistrictCost(
  pool: { wood: number; coral: number; brass: number },
  card: DistritoCard,
  discount: 'wood' | 'coral' | 'brass' | null
) {
  let cw = card.costWood;
  let cc = card.costCoral;
  let cb = card.costBrass;
  if (discount === 'wood' && cw > 0) cw -= 1;
  else if (discount === 'coral' && cc > 0) cc -= 1;
  else if (discount === 'brass' && cb > 0) cb -= 1;
  return {
    ok: pool.wood >= cw && pool.coral >= cc && pool.brass >= cb,
    w: cw,
    c: cc,
    b: cb,
  };
}

function addResTracked(
  pool: { wood: number; coral: number; brass: number; warmth: number },
  key: 'wood' | 'coral' | 'brass' | 'warmth',
  amount: number,
  overflow: { res: number; warmth: number }
) {
  const next = pool[key] + amount;
  if (next > 10) {
    if (key === 'warmth') overflow.warmth += next - 10;
    else overflow.res += next - 10;
  }
  pool[key] = Math.max(0, Math.min(10, next));
}

function topDefeatReason(reasons: string[]): string {
  const losses = reasons.filter((r) => r !== 'Ninguna');
  if (losses.length === 0) return 'Sin derrotas';
  const counts = new Map<string, number>();
  for (const r of losses) counts.set(r, (counts.get(r) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
}

interface SimPlayerState {
  seat: number;
  persona: PersonaProfileSpec;
  guildId: GuildId;
  guildName: string;
  pool: { wood: number; coral: number; brass: number; warmth: number };
  overflow: { res: number; warmth: number };
  reputation: number;
  pawnsMax: number;
  fourthAwakened: boolean;
  blueprintsTaken: number;
  districtsBuiltCount: number;
  districtVpSum: number;
  monumentsR1_6: number;
  monumentsR7_12: number;
  monumentsSolo: number;
  publicDefActions: number;
  privateVpActions: number;
  mitigationsPaid: number;
  d8d12Pivots: number;
  deadTurns: number;
  warmthConversions: number;
  warmthConversionsMissed: number;
  cognitiveConflicts: number;
  usedH9Carp: boolean;
  usedH9Cant: boolean;
  usedH9Fund: boolean;
  usedH9Vig: boolean;
  usedRepDiscThisRound: boolean;
  usedRecDiscThisRound: boolean;
}

function createPlayerState(
  seat: number,
  persona: PersonaProfileSpec,
  guildIndex: number,
  isSolo: boolean
): SimPlayerState {
  const guild = GUILDS[guildIndex % GUILDS.length];
  return {
    seat,
    persona,
    guildId: guild.id,
    guildName: guild.name,
    pool: { ...guild.startingResources },
    overflow: { res: 0, warmth: 0 },
    reputation: 0,
    pawnsMax: isSolo ? 5 : 3, // Solo 2.0 official = 4 own + 5th neutral standard; MP starts 3 (+1 via Convocar)
    fourthAwakened: isSolo,
    blueprintsTaken: 1,
    districtsBuiltCount: 0,
    districtVpSum: 0,
    monumentsR1_6: 0,
    monumentsR7_12: 0,
    monumentsSolo: 0,
    publicDefActions: 0,
    privateVpActions: 0,
    mitigationsPaid: 0,
    d8d12Pivots: 0,
    deadTurns: 0,
    warmthConversions: 0,
    warmthConversionsMissed: 0,
    cognitiveConflicts: 0,
    usedH9Carp: false,
    usedH9Cant: false,
    usedH9Fund: false,
    usedH9Vig: false,
    usedRepDiscThisRound: false,
    usedRecDiscThisRound: false,
  };
}

function makeActionSlots(playerCount: number, d8Rival: number | null) {
  if (playerCount === 1) {
    // Official Solitario 2.0 (13 base slots, D8 Rival occupies 1 slot)
    return {
      rec: 2 - (d8Rival === 1 ? 1 : 0),
      inv: 1 - (d8Rival === 3 ? 1 : 0),
      pump: 1 - (d8Rival === 4 ? 1 : 0),
      fort: 1 - (d8Rival === 5 ? 1 : 0),
      sede: 1 - (d8Rival === 6 ? 1 : 0),
      com: 1 - (d8Rival === 7 ? 1 : 0),
      conv: 1 - (d8Rival === 8 ? 1 : 0),
      monSlot: 0,
    };
  }
  if (playerCount === 2) {
    // 15 nodes
    return { rec: 3, inv: 2, pump: 1, fort: 1, sede: 1, com: 1, conv: 1, monSlot: 0 };
  }
  if (playerCount === 3) {
    // 22 nodes (extra dedicated monument slot opens at 3J+)
    return { rec: 4, inv: 2, pump: 2, fort: 2, sede: 2, com: 2, conv: 2, monSlot: 1 };
  }
  // 4J: 26 nodes
  return { rec: 5, inv: 3, pump: 2, fort: 3, sede: 2, com: 2, conv: 2, monSlot: 2 };
}

function simulateTableOrSolo(params: {
  isSolo: boolean;
  playerCount: number;
  players: SimPlayerState[];
  rand: () => number;
  startTide: number;
  maxTideDefeat: number;
}) {
  const { isSolo, playerCount, players, rand, startTide, maxTideDefeat } = params;
  let tide = startTide;
  let maxTide = tide;
  let prevD8 = -1;
  let firstPlayerIdx = 0;

  let evQueue = shuffleWithRng<EventoCard>(INITIAL_EVENTO_CARDS, rand);
  const evDiscard: EventoCard[] = [];
  const drawEvent = (): EventoCard => {
    if (evQueue.length === 0) {
      evQueue = shuffleWithRng(evDiscard, rand);
      evDiscard.length = 0;
    }
    const next = evQueue.shift()!;
    evDiscard.push(next);
    return next;
  };

  const districtDecks = {} as Record<DistrictId, DistritoCard[]>;
  const districtMarkets = {} as Record<DistrictId, (DistritoCard | null)[]>;
  const districtBuilt = {} as Record<
    DistrictId,
    { card: DistritoCard; ownerSeat: number; flooded: boolean; passiveDef: number }[]
  >;
  const districtFloods: Record<DistrictId, number> = {
    muelle: 0,
    mercado: 0,
    jardines: 0,
    taller: 0,
    faro: 0,
  };
  const districtMonDef: Record<DistrictId, number> = {
    muelle: 0,
    mercado: 0,
    jardines: 0,
    taller: 0,
    faro: 0,
  };

  for (const dId of DISTRICT_ORDER) {
    const deck = shuffleWithRng(
      INITIAL_DISTRITO_CARDS.filter((c) => c.districtId === dId),
      rand
    );
    districtDecks[dId] = deck;
    districtMarkets[dId] = [deck.shift() ?? null, deck.shift() ?? null];
    districtBuilt[dId] = [];
  }

  const monOrder = shuffleWithRng<MonumentoCard>(INITIAL_MONUMENTO_CARDS, rand);
  const monR1 = monOrder.slice(0, 6).map((m) => ({
    card: m,
    batch: 1,
    partnerA: null as number | 'rival' | null,
    partnerB: null as number | null,
    done: false,
  }));
  const monR7 = monOrder.slice(6, 12).map((m) => ({
    card: m,
    batch: 7,
    partnerA: null as number | 'rival' | null,
    partnerB: null as number | null,
    done: false,
  }));
  let monAvailable = [...monR1];
  let monTriggeredH1 = false;
  let monTriggeredH2 = false;

  const getDistrictDef = (dId: DistrictId, tempShield: Record<DistrictId, number>) => {
    const healthy = districtBuilt[dId].filter((b) => !b.flooded);
    const passive = healthy.reduce((s, b) => s + b.passiveDef, 0);
    return 3 + healthy.length + passive + districtMonDef[dId] + tempShield[dId];
  };

  let outcome: 'Victoria' | 'Derrota' = 'Victoria';
  let defeatReason = 'Ninguna';
  let roundsPlayed = 12;
  let endSeason = 'Invierno';

  for (let r = 1; r <= 12; r += 1) {
    if (r === 7) monAvailable = [...monAvailable, ...monR7];
    const season = getSeasonInfo(r, playerCount);
    endSeason = season.name;
    const ev = drawEvent();

    // Event resolution & scaled mitigation
    let evShift = ev.tideShift;
    const canterosH9 = players.find(
      (p) => p.guildId === 'canteros' && p.reputation >= 9 && !p.usedH9Cant
    );
    let cancelled = false;
    if (canterosH9 && (ev.severity === 'Catastrófica' || (ev.severity === 'Peligrosa' && tide + evShift >= 10))) {
      canterosH9.usedH9Cant = true;
      evShift = 0;
      cancelled = true;
    }

    tide = Math.max(0, Math.min(20, tide + season.mod + evShift));

    if (!cancelled) {
      const mitCost = playerCount >= 3 ? 3 : 2;
      if (ev.id === 'ev-1') {
        const payer = [...players]
          .filter((p) => p.pool.coral >= 1 && rand() < p.persona.prob_pagar_mitigacion_evento)
          .sort((a, b) => b.persona.peso_altruismo_publico - a.persona.peso_altruismo_publico)[0];
        if (payer) {
          payer.pool.coral -= 1;
          payer.mitigationsPaid += 1;
          payer.publicDefActions += 1;
          tide = Math.max(0, tide - 2);
        }
      } else if (ev.id === 'ev-2' || ev.id === 'ev-25') {
        const willing = [...players]
          .filter(
            (p) =>
              p.pool.wood + p.pool.coral + p.pool.brass >= mitCost &&
              rand() < p.persona.prob_pagar_mitigacion_evento
          )
          .sort((a, b) => b.persona.peso_altruismo_publico - a.persona.peso_altruismo_publico)[0];
        if (willing) {
          payGenericCost(willing.pool, mitCost);
          willing.mitigationsPaid += 1;
          willing.publicDefActions += 1;
        } else {
          const weakest = [...DISTRICT_ORDER].sort((a, b) => districtFloods[a] - districtFloods[b])[0];
          const healthyTarget = districtBuilt[weakest].find((b) => !b.flooded);
          if (healthyTarget && rand() < 0.35) {
            healthyTarget.flooded = true;
            districtFloods[weakest] += 1;
          }
        }
      } else if (ev.id === 'ev-21') {
        for (const p of players) {
          if (p.pool.coral >= 1 && rand() < p.persona.prob_pagar_mitigacion_evento) {
            p.pool.coral -= 1;
            p.mitigationsPaid += 1;
          } else if (p.pool.warmth >= 1) {
            p.pool.warmth -= 1;
          } else {
            tide = Math.min(20, tide + 1);
            break;
          }
        }
      } else if (ev.severity === 'Beneficiosa' && ev.abilityEffect.includes('+1 ⭐')) {
        for (const p of players) addResTracked(p.pool, 'warmth', 1, p.overflow);
      } else if (ev.id === 'ev-10') {
        for (const p of players) addResTracked(p.pool, 'wood', 1, p.overflow);
      } else if (ev.id === 'ev-4') {
        for (const p of players) {
          if (p.pool.wood + p.pool.coral + p.pool.brass > 0) payGenericCost(p.pool, 1);
        }
      }
    }

    // Vigías H3
    for (const p of players) {
      if (p.guildId === 'vigias' && p.reputation >= 3 && tide >= 4) {
        tide = Math.max(0, tide - 1);
      }
    }

    // Storm D8 (never repeats previous round)
    let d8Storm = Math.floor(rand() * 8) + 1;
    while (d8Storm === prevD8) d8Storm = Math.floor(rand() * 8) + 1;
    const vigiaH6 = players.find((p) => p.guildId === 'vigias' && p.reputation >= 6);
    if (vigiaH6 && (d8Storm === 4 || (d8Storm === 2 && tide < 10))) {
      d8Storm = Math.floor(rand() * 8) + 1;
    }
    prevD8 = d8Storm;

    // Solitario 2.0 Rival D12 + D8 Rival
    let d8Rival: number | null = null;
    let rivalBlockedRepairDistrict: DistrictId | null = null;
    let d12Rotated = false;
    if (isSolo) {
      const d12 = Math.floor(rand() * 12) + 1;
      const startRivalMon = () => {
        const cand = monAvailable.filter((m) => !m.done && m.partnerA === null);
        if (cand.length === 0) return false;
        const pick = cand[Math.floor(rand() * cand.length)];
        pick.partnerA = 'rival';
        if (r <= 4) monTriggeredH1 = true;
        else if (r <= 8) monTriggeredH2 = true;
        return true;
      };
      if (d12 <= 10) {
        const dIdx = Math.floor((d12 - 1) / 2);
        const sIdx = (d12 - 1) % 2;
        const targetD = DISTRICT_ORDER[dIdx];
        if (districtMarkets[targetD][sIdx]) {
          districtMarkets[targetD][sIdx] = districtDecks[targetD].shift() ?? null;
          d12Rotated = true;
        }
      } else {
        startRivalMon();
      }
      if (r === 4 && !monTriggeredH1) startRivalMon();
      if (r === 8 && !monTriggeredH2) startRivalMon();

      let rawRival = Math.floor(rand() * 8) + 1;
      let guard = 0;
      while ((rawRival === d8Storm || rawRival === 6) && guard < 8) {
        rawRival = (rawRival % 8) + 1;
        guard += 1;
      }
      d8Rival = rawRival;
      if (d8Rival === 2) {
        if (d12 <= 10) {
          rivalBlockedRepairDistrict = DISTRICT_ORDER[Math.floor((d12 - 1) / 2)];
        } else {
          const z: Record<DistrictId, number> = { muelle: 0, mercado: 0, jardines: 0, taller: 0, faro: 0 };
          rivalBlockedRepairDistrict = [...DISTRICT_ORDER].sort(
            (a, b) => getDistrictDef(a, z) - getDistrictDef(b, z)
          )[0];
        }
      }
      if (d12Rotated && rand() < players[0].persona.sensibilidad_d8_d12 * 0.45) {
        players[0].d8d12Pivots += 1;
      }
    }

    if (tide > maxTide) maxTide = tide;

    // Phase 2
    const tempShield: Record<DistrictId, number> = {
      muelle: 0,
      mercado: 0,
      jardines: 0,
      taller: 0,
      faro: 0,
    };
    const shieldTokens: Record<DistrictId, number> = {
      muelle: 0,
      mercado: 0,
      jardines: 0,
      taller: 0,
      faro: 0,
    };
    const slots = makeActionSlots(playerCount, d8Rival);
    const repairUsed = new Set<DistrictId>();
    if (rivalBlockedRepairDistrict) repairUsed.add(rivalBlockedRepairDistrict);

    for (const p of players) {
      p.usedRepDiscThisRound = false;
      p.usedRecDiscThisRound = false;
    }

    const maxPawnsAny = Math.max(...players.map((p) => p.pawnsMax));
    const totalDistrictsOnBoard = () =>
      DISTRICT_ORDER.reduce((sum, dId) => sum + districtBuilt[dId].length, 0);

    for (let turnRound = 0; turnRound < maxPawnsAny; turnRound += 1) {
      for (let offset = 0; offset < playerCount; offset += 1) {
        const pIdx = (firstPlayerIdx + offset) % playerCount;
        const p = players[pIdx];
        if (turnRound >= p.pawnsMax) continue;

        const isFifthNeutralStandard = isSolo && turnRound === p.pawnsMax - 1;
        const spec = p.persona;

        // Free conversion 2⭐ -> 1 resource (depends on persona awareness)
        const totalResBefore = p.pool.wood + p.pool.coral + p.pool.brass;
        if (p.pool.warmth >= 2 && totalResBefore < 4) {
          if (rand() < spec.prob_uso_calidez_2a1) {
            while (p.pool.warmth >= 2 && p.pool.wood + p.pool.coral + p.pool.brass < 5) {
              p.pool.warmth -= 2;
              if (p.pool.wood <= p.pool.coral && p.pool.wood <= p.pool.brass) addResTracked(p.pool, 'wood', 1, p.overflow);
              else if (p.pool.coral <= p.pool.brass) addResTracked(p.pool, 'coral', 1, p.overflow);
              else addResTracked(p.pool, 'brass', 1, p.overflow);
              p.warmthConversions += 1;
            }
          } else {
            p.warmthConversionsMissed += 1;
          }
        }

        const totalRes = p.pool.wood + p.pool.coral + p.pool.brass;
        const threatened = [...DISTRICT_ORDER]
          .filter((dId) => getDistrictDef(dId, tempShield) < tide)
          .sort((a, b) => getDistrictDef(a, tempShield) - getDistrictDef(b, tempShield));

        const isLocked = (actionNum: number) => {
          if (d8Storm !== actionNum) return false;
          if (p.guildId === 'vigias' && p.reputation >= 9 && !p.usedH9Vig && (actionNum === 4 || actionNum === 2)) {
            p.usedH9Vig = true;
            return false;
          }
          return true;
        };

        // Track decision friction if D8 locked a favored action
        if (threatened.length > 0 && (d8Storm === 4 || d8Storm === 2)) {
          p.d8d12Pivots += 1;
        }
        if (isSolo && d8Rival && [1, 2, 4, 5].includes(d8Rival)) {
          p.d8d12Pivots += rand() < spec.sensibilidad_d8_d12 * 0.4 ? 1 : 0;
        }

        // Evaluate candidate actions with persona heuristic scores
        type Candidate = {
          score: number;
          run: () => void;
        };
        const candidates: Candidate[] = [];

        // 1. Casa de Bombas
        if (!isLocked(4) && slots.pump > 0 && totalRes >= 2 && tide >= 2) {
          const urgency =
            tide >= maxTideDefeat - 3
              ? 18
              : threatened.length >= 2
                ? 11
                : threatened.length === 1
                  ? 6.5
                  : 2;
          const score =
            urgency * spec.peso_altruismo_publico * 0.72 +
            urgency * spec.peso_aversion_inundacion * 0.6 +
            (tide >= 10 ? 2.5 : 0);
          candidates.push({
            score,
            run: () => {
              payGenericCost(p.pool, 2);
              tide = Math.max(0, tide - 2);
              addResTracked(p.pool, 'warmth', 1, p.overflow);
              slots.pump -= 1;
              p.publicDefActions += 1;
            },
          });
        }

        // 2. Monument (complete partner B / rival B, or open partner A in MP, or solo 4-res)
        const canAccessRep = !isLocked(2);
        const builtAll = totalDistrictsOnBoard();
        const freeRepairDist = DISTRICT_ORDER.find((dId) => !repairUsed.has(dId));
        if (canAccessRep && (freeRepairDist || slots.monSlot > 0)) {
          const useDedicated = slots.monSlot > 0;
          // Complete open monument
          const openMon = monAvailable.find(
            (m) =>
              !m.done &&
              m.partnerA !== null &&
              m.partnerA !== p.seat &&
              ((m.batch === 1 && builtAll >= 1) || (m.batch === 7 && builtAll >= 2))
          );
          if (openMon && totalRes >= 2) {
            const score = (11.5 + (threatened.length > 0 ? 2.5 : 0)) * spec.peso_afinidad_monumentos + spec.peso_eficiencia_vp * 2.2;
            candidates.push({
              score,
              run: () => {
                payGenericCost(p.pool, 2);
                openMon.partnerB = p.seat;
                openMon.done = true;
                if (openMon.batch === 1) p.monumentsR1_6 += 1;
                else p.monumentsR7_12 += 1;
                if (typeof openMon.partnerA === 'number') {
                  const partner = players[openMon.partnerA];
                  if (partner) {
                    if (openMon.batch === 1) partner.monumentsR1_6 += 1;
                    else partner.monumentsR7_12 += 1;
                  }
                }
                const targetD =
                  threatened[0] ??
                  [...DISTRICT_ORDER].sort(
                    (a, b) => getDistrictDef(a, tempShield) - getDistrictDef(b, tempShield)
                  )[0];
                districtMonDef[targetD] += 3;
                p.reputation = Math.min(9, p.reputation + 1);
                if (useDedicated) slots.monSlot -= 1;
                else if (freeRepairDist) repairUsed.add(freeRepairDist);
                p.publicDefActions += 1;
                p.privateVpActions += 1;
              },
            });
          } else if (!isSolo && totalRes >= 2) {
            // MP: start Coste A for another partner
            const freshMon = monAvailable.find(
              (m) =>
                !m.done &&
                m.partnerA === null &&
                ((m.batch === 1 && builtAll >= 1) || (m.batch === 7 && builtAll >= 2))
            );
            if (freshMon) {
              const score = 8.2 * spec.peso_afinidad_monumentos + 1.5 * spec.peso_altruismo_publico;
              candidates.push({
                score,
                run: () => {
                  payGenericCost(p.pool, 2);
                  freshMon.partnerA = p.seat;
                  p.reputation = Math.min(9, p.reputation + 1);
                  if (useDedicated) slots.monSlot -= 1;
                  else if (freeRepairDist) repairUsed.add(freeRepairDist);
                  p.privateVpActions += 1;
                },
              });
            }
          } else if (isSolo && totalRes >= 4 && r >= 4) {
            const freshMon = monAvailable.find(
              (m) =>
                !m.done &&
                m.partnerA === null &&
                ((m.batch === 1 && builtAll >= 1) || (m.batch === 7 && builtAll >= 2))
            );
            if (freshMon && freeRepairDist) {
              const score = 8.0 * spec.peso_afinidad_monumentos + 1.8 * spec.peso_eficiencia_vp;
              candidates.push({
                score,
                run: () => {
                  payGenericCost(p.pool, 4);
                  freshMon.done = true;
                  p.monumentsSolo += 1;
                  const targetD =
                    threatened[0] ??
                    [...DISTRICT_ORDER].sort(
                      (a, b) => getDistrictDef(a, tempShield) - getDistrictDef(b, tempShield)
                    )[0];
                  districtMonDef[targetD] += 3;
                  p.reputation = Math.min(9, p.reputation + 1);
                  repairUsed.add(freeRepairDist);
                  p.publicDefActions += 1;
                  p.privateVpActions += 1;
                },
              });
            }
          }
        }

        // 3. Build District Card
        if (canAccessRep && totalRes >= spec.umbral_acopio_recursos - 1) {
          const forgetDisc = rand() < spec.tasa_olvido_sinergia;
          const disc: 'wood' | 'coral' | 'brass' | null =
            !forgetDisc && !p.usedRepDiscThisRound && p.guildId === 'carpinteros' && p.reputation >= 6
              ? 'wood'
              : !forgetDisc && !p.usedRepDiscThisRound && p.guildId === 'canteros' && p.reputation >= 6
                ? 'coral'
                : !forgetDisc && !p.usedRepDiscThisRound && p.guildId === 'fundidores' && p.reputation >= 3
                  ? 'brass'
                  : null;

          let bestCard: {
            dId: DistrictId;
            sIdx: number;
            card: DistritoCard;
            score: number;
            pay: { w: number; c: number; b: number };
          } | null = null;

          for (const dId of DISTRICT_ORDER) {
            if (repairUsed.has(dId)) continue;
            for (let sIdx = 0; sIdx < 2; sIdx += 1) {
              const card = districtMarkets[dId][sIdx];
              if (!card) continue;
              const check = pickDistrictCost(p.pool, card, disc);
              if (!check.ok) continue;
              const isThreat = getDistrictDef(dId, tempShield) < tide;
              const passive = extractPassiveDefBonus(card);
              const costFit = spec.id === 'novato' ? (3 - Math.min(3, card.totalCost)) * 1.4 : 0;
              const score =
                card.baseRenown * 1.8 * spec.peso_eficiencia_vp +
                passive * 2.2 * spec.peso_aversion_inundacion +
                (isThreat ? 4.2 * spec.peso_aversion_inundacion : 0) +
                costFit;
              if (!bestCard || score > bestCard.score) {
                bestCard = { dId, sIdx, card, score, pay: { w: check.w, c: check.c, b: check.b } };
              }
            }
          }
          if (bestCard) {
            // Hoarder penalty: strongly avoids spending if below hoard threshold unless danger is high
            const hoardFactor = totalRes < spec.umbral_acopio_recursos && threatened.length < 2 ? 0.38 : 1;
            const chosen = bestCard;
            candidates.push({
              score: chosen.score * hoardFactor,
              run: () => {
                p.pool.wood = Math.max(0, p.pool.wood - chosen.pay.w);
                p.pool.coral = Math.max(0, p.pool.coral - chosen.pay.c);
                p.pool.brass = Math.max(0, p.pool.brass - chosen.pay.b);
                districtBuilt[chosen.dId].push({
                  card: chosen.card,
                  ownerSeat: p.seat,
                  flooded: false,
                  passiveDef: extractPassiveDefBonus(chosen.card),
                });
                districtMarkets[chosen.dId][chosen.sIdx] =
                  districtDecks[chosen.dId].shift() ?? null;
                p.districtsBuiltCount += 1;
                p.districtVpSum += chosen.card.baseRenown;
                repairUsed.add(chosen.dId);
                if (disc) p.usedRepDiscThisRound = true;
                if (chosen.card.abilityEffect.includes('+1 ⭐')) {
                  addResTracked(p.pool, 'warmth', 1, p.overflow);
                }
                if (chosen.card.abilityEffect.includes('ficha 🛡️')) {
                  tempShield[chosen.dId] += 2;
                  shieldTokens[chosen.dId] += 1;
                }
                p.privateVpActions += 1;
              },
            });
          }
        }

        // 4. Fortificar
        if (!isLocked(5) && slots.fort > 0) {
          const target =
            threatened.find((dId) => shieldTokens[dId] < 3) ??
            [...DISTRICT_ORDER]
              .sort((a, b) => getDistrictDef(a, tempShield) - getDistrictDef(b, tempShield))
              .find((dId) => shieldTokens[dId] < 3);
          if (target) {
            const isUrgent = threatened.includes(target);
            const score =
              (isUrgent ? 9.5 : 3.4) * spec.peso_aversion_inundacion * 0.7 +
              (isUrgent ? 4.5 : 1.5) * spec.peso_altruismo_publico;
            candidates.push({
              score,
              run: () => {
                tempShield[target] += p.guildId === 'canteros' && p.reputation >= 3 ? 3 : 2;
                shieldTokens[target] += 1;
                addResTracked(p.pool, 'warmth', 1, p.overflow);
                slots.fort -= 1;
                p.publicDefActions += 1;
              },
            });
          }
        }

        // 5. Recolectar
        if (!isLocked(1) && slots.rec > 0) {
          const hoardBonus = totalRes < spec.umbral_acopio_recursos ? 11.2 : totalRes <= 5 ? 6.8 : 4.2;
          const score =
            spec.id === 'acaparador'
              ? hoardBonus * 1.15
              : hoardBonus - (totalRes >= 8 ? 3.5 : 0);
          candidates.push({
            score,
            run: () => {
              const addLowest = () => {
                if (p.pool.wood <= p.pool.coral && p.pool.wood <= p.pool.brass) {
                  addResTracked(p.pool, 'wood', 1, p.overflow);
                } else if (p.pool.coral <= p.pool.brass) {
                  addResTracked(p.pool, 'coral', 1, p.overflow);
                } else {
                  addResTracked(p.pool, 'brass', 1, p.overflow);
                }
              };
              addLowest();
              addLowest();
              addLowest();
              if (p.guildId === 'carpinteros' && p.reputation >= 3 && !p.usedRecDiscThisRound) {
                addResTracked(p.pool, 'wood', 1, p.overflow);
                p.usedRecDiscThisRound = true;
              }
              slots.rec -= 1;
              p.privateVpActions += 1;
            },
          });
        }

        // 6. Sede del Gremio (neutral 5th pawn cannot enter Sede)
        if (!isLocked(6) && slots.sede > 0 && !isFifthNeutralStandard) {
          const score = 6.2 * spec.tolerancia_bloqueo_sede + (p.reputation < 3 ? 2.1 : 0.8);
          candidates.push({
            score,
            run: () => {
              if (p.guildId === 'carpinteros') addResTracked(p.pool, 'wood', 2, p.overflow);
              else if (p.guildId === 'canteros') {
                addResTracked(p.pool, 'coral', 1, p.overflow);
                const t = threatened[0] ?? DISTRICT_ORDER[0];
                tempShield[t] += 2;
                p.publicDefActions += 1;
              } else if (p.guildId === 'fundidores') {
                addResTracked(p.pool, 'brass', 1, p.overflow);
                if (p.blueprintsTaken < 8 && (p.pool.wood >= 1 || p.pool.coral >= 1)) {
                  if (p.pool.wood >= p.pool.coral) p.pool.wood -= 1;
                  else p.pool.coral -= 1;
                  p.blueprintsTaken += 1;
                }
              } else if (p.guildId === 'mercaderes') {
                addResTracked(p.pool, 'coral', 1, p.overflow);
                addResTracked(p.pool, 'warmth', 1, p.overflow);
              } else {
                addResTracked(p.pool, 'coral', 1, p.overflow);
              }
              p.reputation = Math.min(9, p.reputation + 1);
              slots.sede -= 1;
              p.privateVpActions += 1;
            },
          });
        }

        // 7. Investigar Blueprint
        if (!isLocked(3) && slots.inv > 0 && p.blueprintsTaken < 8) {
          const score = 6.8 * spec.peso_afinidad_planos + (r >= 7 ? 1.4 : 0);
          candidates.push({
            score,
            run: () => {
              p.blueprintsTaken += 1;
              slots.inv -= 1;
              p.privateVpActions += 1;
            },
          });
        }

        // 8. Convocar (MP unlocks 4th worker; Solo grants +3⭐)
        if (!isLocked(8) && slots.conv > 0 && builtAll >= 1) {
          if (!isSolo && !p.fourthAwakened && totalRes >= 3 && r <= 7) {
            const score = 10.4 * spec.peso_eficiencia_vp + (r <= 4 ? 3 : 0);
            candidates.push({
              score,
              run: () => {
                payGenericCost(p.pool, 3);
                p.fourthAwakened = true;
                p.pawnsMax = 4;
                slots.conv -= 1;
                p.privateVpActions += 1;
              },
            });
          } else {
            const score = 3.8 + (p.pool.warmth <= 3 ? 1.5 : 0);
            candidates.push({
              score,
              run: () => {
                addResTracked(p.pool, 'warmth', 3, p.overflow);
                slots.conv -= 1;
                p.privateVpActions += 1;
              },
            });
          }
        }

        // 9. Comerciar
        if (!isLocked(7) && slots.com > 0) {
          const score = 2.6 * spec.tolerancia_bloqueo_sede + (spec.id === 'explorador' ? 3.5 : 0);
          candidates.push({
            score,
            run: () => {
              if (p.guildId === 'fundidores' && p.reputation >= 6) {
                addResTracked(p.pool, 'brass', 1, p.overflow);
              }
              if (p.guildId === 'mercaderes' && p.reputation >= 6) {
                addResTracked(p.pool, 'warmth', 1, p.overflow);
              }
              slots.com -= 1;
              p.privateVpActions += 1;
              if (spec.id === 'explorador') p.d8d12Pivots += 1;
            },
          });
        }

        if (candidates.length === 0) {
          p.deadTurns += 1;
        } else {
          candidates.sort((a, b) => b.score - a.score);
          // Count cognitive conflict if top 2 competing actions are close in value
          if (candidates.length >= 2 && candidates[0].score - candidates[1].score <= 2.2) {
            p.cognitiveConflicts += 1;
          }
          // Novato / Explorador sometimes pick #2 instead of optimal #1
          const subOptChance =
            spec.id === 'explorador' ? 0.32 : spec.id === 'novato' ? 0.25 : 0.04;
          const picked =
            candidates.length >= 2 && rand() < subOptChance ? candidates[1] : candidates[0];
          picked.run();
        }
      }
    }

    // Phase 3: Embate del Río
    for (const dId of DISTRICT_ORDER) {
      if (getDistrictDef(dId, tempShield) < tide) {
        const carpH9 = players.find(
          (p) => p.guildId === 'carpinteros' && p.reputation >= 9 && !p.usedH9Carp
        );
        if (carpH9) {
          carpH9.usedH9Carp = true;
        } else {
          // Majority healthy owner chooses own healthy card first if any
          const healthyList = districtBuilt[dId].filter((b) => !b.flooded);
          if (healthyList.length > 0) {
            const counts = new Map<number, number>();
            for (const item of healthyList) {
              counts.set(item.ownerSeat, (counts.get(item.ownerSeat) ?? 0) + 1);
            }
            const majoritySeat = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
            const ownCard = healthyList.find((b) => b.ownerSeat === majoritySeat) ?? healthyList[0];
            ownCard.flooded = true;
          }
          districtFloods[dId] += 1;
        }
      }
    }

    const totalFloods = DISTRICT_ORDER.reduce((s, dId) => s + districtFloods[dId], 0);
    const collapses = DISTRICT_ORDER.filter((dId) => districtFloods[dId] >= 3).length;
    const any4 = DISTRICT_ORDER.some((dId) => districtFloods[dId] >= 4);

    if (any4) {
      outcome = 'Derrota';
      defeatReason = '≥4 🌊 en 1 distrito';
      roundsPlayed = r;
      break;
    }
    if (isSolo && collapses >= 2) {
      outcome = 'Derrota';
      defeatReason = '≥2 Colapsos';
      roundsPlayed = r;
      break;
    }
    if (!isSolo && totalFloods >= 7) {
      outcome = 'Derrota';
      defeatReason = '≥7 🌊 totales (grupal)';
      roundsPlayed = r;
      break;
    }
    if (isSolo && tide >= maxTideDefeat) {
      outcome = 'Derrota';
      defeatReason = 'Marea ≥14';
      roundsPlayed = r;
      break;
    }

    firstPlayerIdx = (firstPlayerIdx + 1) % playerCount;
  }

  const totalFloods = DISTRICT_ORDER.reduce((s, dId) => s + districtFloods[dId], 0);
  const collapses = DISTRICT_ORDER.filter((dId) => districtFloods[dId] >= 3).length;

  const finalVps = players.map((p) => {
    const healthyOwnedDistricts = DISTRICT_ORDER.filter(
      (dId) => districtBuilt[dId].filter((b) => b.ownerSeat === p.seat && !b.flooded).length >= 2
    ).length;
    const vpIntegrity = healthyOwnedDistricts;
    const vpMonuments = isSolo
      ? p.monumentsSolo * 4 + (p.monumentsR1_6 + p.monumentsR7_12) * 2
      : (p.monumentsR1_6 + p.monumentsR7_12) * 2;
    const vpBlueprints = Math.round(p.blueprintsTaken * 2.4);
    const vpMilestones =
      (p.reputation >= 3 ? 1 : 0) + (p.reputation >= 6 ? 2 : 0) + (p.reputation >= 9 ? 3 : 0);
    const vpLeftovers =
      Math.floor((p.pool.wood + p.pool.coral + p.pool.brass) / 3) + Math.floor(p.pool.warmth / 3);
    const vpPenalties = isSolo ? -(totalFloods * 2 + collapses * 5) : -(collapses * 5);
    return p.districtVpSum + vpIntegrity + vpMonuments + vpBlueprints + vpMilestones + vpLeftovers + vpPenalties;
  });

  return {
    outcome,
    defeatReason,
    roundsPlayed,
    endSeason,
    maxTide,
    totalFloods,
    collapses,
    finalVps,
  };
}

export function runPersonaBehaviorStudy(
  config: PersonaStudyConfig = { soloGamesPerRole: 30, tablesPerSize: 40, seed: 20261219 }
): PersonaStudyPayload {
  const rand = createRng(config.seed);
  const soloRows: PersonaSoloGameRow[] = [];
  const multiplayerRows: PersonaMultiplayerSeatRow[] = [];

  // 1. Solitario 2.0 Official (4 own + 5th neutral Standard, D8 Rival + D12)
  for (const persona of PERSONA_PROFILES) {
    for (let g = 1; g <= config.soloGamesPerRole; g += 1) {
      const pState = createPlayerState(0, persona, g - 1, true);
      const res = simulateTableOrSolo({
        isSolo: true,
        playerCount: 1,
        players: [pState],
        rand,
        startTide: 0,
        maxTideDefeat: 14,
      });
      const vp = res.finalVps[0];
      soloRows.push({
        modo: 'solitario2',
        game_id: `SOL-${persona.id.toUpperCase().slice(0, 3)}-${String(g).padStart(2, '0')}`,
        persona_id: persona.id,
        persona_nombre: persona.nombre,
        guild_id: pState.guildId,
        guild_name: pState.guildName,
        resultado: res.outcome,
        causa_derrota: res.defeatReason,
        ronda_final: res.roundsPlayed,
        estacion_final: res.endSeason,
        marea_max: res.maxTide,
        inundaciones: res.totalFloods,
        colapsos: res.collapses,
        distritos_construidos: pState.districtsBuiltCount,
        monumentos_solo: pState.monumentsSolo,
        monumentos_cofin_r1_6: pState.monumentsR1_6,
        monumentos_cofin_r7_12: pState.monumentsR7_12,
        planos_tomados: pState.blueprintsTaken,
        acciones_defensa_publica: pState.publicDefActions,
        acciones_vp_privado: pState.privateVpActions,
        desvios_d8_d12: pState.d8d12Pivots,
        turnos_muertos: pState.deadTurns,
        desperdicio_tope_rec: pState.overflow.res,
        desperdicio_tope_calidez: pState.overflow.warmth,
        conversiones_2a1: pState.warmthConversions,
        conversiones_2a1_omitidas: pState.warmthConversionsMissed,
        conflictos_decision: pState.cognitiveConflicts,
        reputacion_final: pState.reputation,
        vp_final: vp,
        rango_solitario: getSoloRank(vp, res.outcome),
      });
    }
  }

  // 2. Multiplayer tables: 2J, 3J, 4J mixing all 8 roles evenly
  let tableGlobalIdx = 0;
  for (const playerCount of [2, 3, 4] as const) {
    const modoLabel = `${playerCount}J` as '2J' | '3J' | '4J';
    const startTide = playerCount === 2 ? 1 : playerCount === 3 ? 2 : 3;
    for (let t = 1; t <= config.tablesPerSize; t += 1) {
      tableGlobalIdx += 1;
      const guildOffset = (t - 1) % GUILDS.length;
      const players: SimPlayerState[] = [];
      for (let s = 0; s < playerCount; s += 1) {
        const personaIdx = ((t - 1) * playerCount + s) % PERSONA_PROFILES.length;
        players.push(createPlayerState(s, PERSONA_PROFILES[personaIdx], guildOffset + s, false));
      }
      const res = simulateTableOrSolo({
        isSolo: false,
        playerCount,
        players,
        rand,
        startTide,
        maxTideDefeat: 20,
      });

      const tableTotalDef = players.reduce((sum, p) => sum + p.publicDefActions, 0);
      const tableAvgVp = avg(res.finalVps);
      const maxVp = Math.max(...res.finalVps);
      const fairSharePct = 100 / playerCount;
      const mesaId = `M${modoLabel}-${String(t).padStart(2, '0')}`;

      players.forEach((p, idx) => {
        const vp = res.finalVps[idx];
        const sharePct = tableTotalDef > 0 ? pct(p.publicDefActions, tableTotalDef) : fairSharePct;
        const vpShareDiff = Number((vp - tableAvgVp).toFixed(2));
        // Positive free-rider gap: scores above table average while contributing below fair defense share
        const freeRiderGap = Number((vpShareDiff + (fairSharePct - sharePct) * 0.25).toFixed(2));
        multiplayerRows.push({
          mesa_id: mesaId,
          modo: modoLabel,
          jugadores_mesa: playerCount,
          asiento: idx + 1,
          persona_id: p.persona.id,
          persona_nombre: p.persona.nombre,
          guild_id: p.guildId,
          guild_name: p.guildName,
          resultado_mesa: res.outcome,
          gano_mesa_vp: res.outcome === 'Victoria' && vp === maxVp ? 'Sí' : 'No',
          causa_derrota: res.defeatReason,
          ronda_final: res.roundsPlayed,
          estacion_final: res.endSeason,
          marea_max: res.maxTide,
          inundaciones_mesa: res.totalFloods,
          colapsos_mesa: res.collapses,
          distritos_propios: p.districtsBuiltCount,
          monumentos_r1_6: p.monumentsR1_6,
          monumentos_r7_12: p.monumentsR7_12,
          planos_tomados: p.blueprintsTaken,
          acciones_defensa_publica: p.publicDefActions,
          mitigaciones_evento_pagadas: p.mitigationsPaid,
          aporte_publico_pct_mesa: sharePct,
          vp_final: vp,
          delta_vp_vs_mesa: vpShareDiff,
          brecha_freerider: freeRiderGap,
          desvios_d8: p.d8d12Pivots,
          turnos_muertos: p.deadTurns,
          desperdicio_tope_rec: p.overflow.res,
          desperdicio_tope_calidez: p.overflow.warmth,
          conversiones_2a1: p.warmthConversions,
          conversiones_2a1_omitidas: p.warmthConversionsMissed,
          conflictos_decision: p.cognitiveConflicts,
          reputacion_final: p.reputation,
        });
      });
    }
  }

  // 3. Build summary rows (8 roles × 4 modes = 32 rows)
  const summaryRows: PersonaSummaryRow[] = [];
  for (const persona of PERSONA_PROFILES) {
    const pSolo = soloRows.filter((r) => r.persona_id === persona.id);
    const sWins = pSolo.filter((r) => r.resultado === 'Victoria');
    summaryRows.push({
      persona_id: persona.id,
      persona_nombre: persona.nombre,
      arquetipo: persona.arquetipo,
      modo: 'solitario2',
      muestra: pSolo.length,
      supervivencia_pct: pct(sWins.length, pSolo.length),
      victoria_mesa_vp_pct: pct(sWins.length, pSolo.length),
      vp_prom: avg(pSolo.map((r) => r.vp_final)),
      vp_victoria_prom: avg(sWins.map((r) => r.vp_final)),
      defensa_publica_prom: avg(pSolo.map((r) => r.acciones_defensa_publica)),
      aporte_publico_pct: 100,
      brecha_freerider_prom: 0,
      monumentos_prom: avg(
        pSolo.map((r) => r.monumentos_solo + r.monumentos_cofin_r1_6 + r.monumentos_cofin_r7_12)
      ),
      planos_prom: avg(pSolo.map((r) => r.planos_tomados)),
      desvios_d8_d12_prom: avg(pSolo.map((r) => r.desvios_d8_d12)),
      turnos_muertos_prom: avg(pSolo.map((r) => r.turnos_muertos)),
      desperdicio_tope_prom: avg(
        pSolo.map((r) => r.desperdicio_tope_rec + r.desperdicio_tope_calidez)
      ),
      conversiones_2a1_prom: avg(pSolo.map((r) => r.conversiones_2a1)),
      omitidas_2a1_prom: avg(pSolo.map((r) => r.conversiones_2a1_omitidas)),
      friccion_cognitiva_prom: avg(pSolo.map((r) => r.conflictos_decision)),
      causa_derrota_top: topDefeatReason(pSolo.map((r) => r.causa_derrota)),
    });

    for (const m of ['2J', '3J', '4J'] as const) {
      const pMp = multiplayerRows.filter((r) => r.persona_id === persona.id && r.modo === m);
      const mWins = pMp.filter((r) => r.resultado_mesa === 'Victoria');
      const mVpWins = pMp.filter((r) => r.gano_mesa_vp === 'Sí');
      summaryRows.push({
        persona_id: persona.id,
        persona_nombre: persona.nombre,
        arquetipo: persona.arquetipo,
        modo: m,
        muestra: pMp.length,
        supervivencia_pct: pct(mWins.length, pMp.length),
        victoria_mesa_vp_pct: pct(mVpWins.length, pMp.length),
        vp_prom: avg(pMp.map((r) => r.vp_final)),
        vp_victoria_prom: avg(mWins.map((r) => r.vp_final)),
        defensa_publica_prom: avg(pMp.map((r) => r.acciones_defensa_publica)),
        aporte_publico_pct: avg(pMp.map((r) => r.aporte_publico_pct_mesa)),
        brecha_freerider_prom: avg(pMp.map((r) => r.brecha_freerider)),
        monumentos_prom: avg(pMp.map((r) => r.monumentos_r1_6 + r.monumentos_r7_12)),
        planos_prom: avg(pMp.map((r) => r.planos_tomados)),
        desvios_d8_d12_prom: avg(pMp.map((r) => r.desvios_d8)),
        turnos_muertos_prom: avg(pMp.map((r) => r.turnos_muertos)),
        desperdicio_tope_prom: avg(
          pMp.map((r) => r.desperdicio_tope_rec + r.desperdicio_tope_calidez)
        ),
        conversiones_2a1_prom: avg(pMp.map((r) => r.conversiones_2a1)),
        omitidas_2a1_prom: avg(pMp.map((r) => r.conversiones_2a1_omitidas)),
        friccion_cognitiva_prom: avg(pMp.map((r) => r.conflictos_decision)),
        causa_derrota_top: topDefeatReason(pMp.map((r) => r.causa_derrota)),
      });
    }
  }

  // 4. Guild × Persona matrix (across all modes)
  const guildMatrixRows: GuildPersonaMatrixRow[] = [];
  for (const g of GUILDS) {
    for (const p of PERSONA_PROFILES) {
      const sMatches = soloRows.filter((r) => r.guild_id === g.id && r.persona_id === p.id);
      const mMatches = multiplayerRows.filter((r) => r.guild_id === g.id && r.persona_id === p.id);
      const total = sMatches.length + mMatches.length;
      const wins =
        sMatches.filter((r) => r.resultado === 'Victoria').length +
        mMatches.filter((r) => r.resultado_mesa === 'Victoria').length;
      const vps = [...sMatches.map((r) => r.vp_final), ...mMatches.map((r) => r.vp_final)];
      const mons = [
        ...sMatches.map((r) => r.monumentos_solo + r.monumentos_cofin_r1_6 + r.monumentos_cofin_r7_12),
        ...mMatches.map((r) => r.monumentos_r1_6 + r.monumentos_r7_12),
      ];
      const defs = [
        ...sMatches.map((r) => r.acciones_defensa_publica),
        ...mMatches.map((r) => r.acciones_defensa_publica),
      ];
      guildMatrixRows.push({
        guild_id: g.id,
        guild_name: g.name,
        persona_id: p.id,
        persona_nombre: p.nombre,
        partidas_totales: total,
        supervivencia_pct: pct(wins, total),
        vp_prom: avg(vps),
        monumentos_prom: avg(mons),
        defensa_publica_prom: avg(defs),
      });
    }
  }

  // 5. Generate 8 quantitative Key Insights grounded strictly in simulated data
  const soloSummaries = summaryRows.filter((r) => r.modo === 'solitario2');
  const bestSolo = [...soloSummaries].sort((a, b) => b.supervivencia_pct - a.supervivencia_pct)[0];
  const worstSolo = [...soloSummaries].sort((a, b) => a.supervivencia_pct - b.supervivencia_pct)[0];

  const frMp = multiplayerRows.filter((r) => r.persona_id === 'freerider');
  const altMp = multiplayerRows.filter((r) => r.persona_id === 'altruista');
  const frAvgVp = avg(frMp.map((r) => r.vp_final));
  const altAvgVp = avg(altMp.map((r) => r.vp_final));
  const frDefPct = avg(frMp.map((r) => r.aporte_publico_pct_mesa));
  const altDefPct = avg(altMp.map((r) => r.aporte_publico_pct_mesa));

  const maxPivot = [...summaryRows].sort((a, b) => b.desvios_d8_d12_prom - a.desvios_d8_d12_prom)[0];
  const totalDead =
    soloRows.reduce((s, r) => s + r.turnos_muertos, 0) +
    multiplayerRows.reduce((s, r) => s + r.turnos_muertos, 0);

  const acapAll = summaryRows.filter((r) => r.persona_id === 'acaparador');
  const acapOverflow = avg(acapAll.map((r) => r.desperdicio_tope_prom));
  const novatoMissed2a1 = avg(
    summaryRows.filter((r) => r.persona_id === 'novato').map((r) => r.omitidas_2a1_prom)
  );

  const monR16Mp = avg(multiplayerRows.map((r) => r.monumentos_r1_6));
  const monR712Mp = avg(multiplayerRows.map((r) => r.monumentos_r7_12));
  const colRows = summaryRows.filter((r) => r.persona_id === 'coleccionista');
  const colAvgMon = avg(colRows.map((r) => r.monumentos_prom));

  const mpDefeat4 = multiplayerRows.filter((r) => r.causa_derrota === '≥4 🌊 en 1 distrito').length / 1;
  const mpDefeat7 = multiplayerRows.filter((r) => r.causa_derrota === '≥7 🌊 totales (grupal)').length / 1;
  const mpSurvBySize = (['2J', '3J', '4J'] as const).map((sz) => {
    const rows = multiplayerRows.filter((r) => r.modo === sz);
    return { sz, pct: pct(rows.filter((r) => r.resultado_mesa === 'Victoria').length, rows.length) };
  });

  const bestGuildCombo = [...guildMatrixRows].sort((a, b) => b.vp_prom - a.vp_prom)[0];
  const worstGuildCombo = [...guildMatrixRows].sort((a, b) => a.vp_prom - b.vp_prom)[0];

  const topFriction = [...summaryRows].sort(
    (a, b) => b.friccion_cognitiva_prom - a.friccion_cognitiva_prom
  )[0];
  const vetControl = summaryRows.find(
    (r) => r.persona_id === 'veterano' && r.modo === 'solitario2'
  )!;

  const insights: PersonaKeyInsight[] = [
    {
      id: 'KPI-01',
      orden: 1,
      titulo: 'Supervivencia y banda de VP por perfil en Solitario 2.0 oficial',
      categoria: 'Balance Solitario 2.0',
      severidad: bestSolo.supervivencia_pct - worstSolo.supervivencia_pct >= 35 ? 'Crítico' : 'Alto',
      metrica_clave: `${bestSolo.supervivencia_pct}% (${bestSolo.persona_nombre}) vs ${worstSolo.supervivencia_pct}% (${worstSolo.persona_nombre})`,
      hallazgo: `Con el 5º trabajador neutral Estándar, los perfiles adaptativos y altruistas superan la prueba, mientras los estilos rígidos caen con fuerza. El Veterano (control) rinde ${vetControl.supervivencia_pct}% con ${vetControl.vp_prom} VP de media.`,
      evidencia: `Mejor: ${bestSolo.persona_nombre} (${bestSolo.supervivencia_pct}%, ${bestSolo.vp_prom} VP). Peor: ${worstSolo.persona_nombre} (${worstSolo.supervivencia_pct}%, ${worstSolo.vp_prom} VP).`,
      accion_sugerida: 'Usar la banda del Veterano como referencia de dificultad y añadir una nota táctica en la guía rápida para evitar que perfiles nuevos queden por debajo del 30%.',
    },
    {
      id: 'KPI-02',
      orden: 2,
      titulo: 'Asimetría Free-Rider vs. Altruista en mesas 2–4J',
      categoria: 'Economía Semi-Coop',
      severidad: frAvgVp > altAvgVp + 4 ? 'Crítico' : frAvgVp > altAvgVp ? 'Alto' : 'Medio',
      metrica_clave: `Free-Rider ${frAvgVp} VP (${frDefPct}% def.) vs Altruista ${altAvgVp} VP (${altDefPct}% def.)`,
      hallazgo: `En mesas compartidas, el Free-Rider aporta menos porcentaje de la defensa común pero obtiene ${Number((frAvgVp - altAvgVp).toFixed(2))} VP más que el Altruista que sostiene la Marea.`,
      evidencia: `Sobre ${frMp.length} asientos Free-Rider frente a ${altMp.length} Altruista en mesas 2J/3J/4J.`,
      accion_sugerida: 'Reforzar recompensas personales de VP/Reputación por Casa de Bombas y mitigación de Eventos para que proteger el valle sea competitivo.',
    },
    {
      id: 'KPI-03',
      orden: 3,
      titulo: 'Impacto de bloqueos D8 y rotaciones D12 en el flujo de turno',
      categoria: 'Fricción Operativa',
      severidad: totalDead === 0 ? 'Control' : 'Medio',
      metrica_clave: `${totalDead} turnos muertos totales · Máx. desvíos: ${maxPivot.desvios_d8_d12_prom}/part.`,
      hallazgo: `La capacidad escalada (13/15/22/26 nodos) evita turnos perdidos incluso con doble dado en Solitario 2.0, pero genera desvíos frecuentes de plan cuando el D8 cierra Bombas o Reparar.`,
      evidencia: `El rol más alterado es ${maxPivot.persona_nombre} (${maxPivot.modo}: ${maxPivot.desvios_d8_d12_prom} desvíos/partida).`,
      accion_sugerida: 'Mantener el D8 sin repetición y añadir un recordatorio visual del orden Fase 1 → D8 → D12 en la carta de ayuda.',
    },
    {
      id: 'KPI-04',
      orden: 4,
      titulo: 'Desperdicio en tope 10 y subuso de la conversión gratuita 2⭐→1',
      categoria: 'Flujo de Recursos',
      severidad: acapOverflow >= 2 || novatoMissed2a1 >= 2 ? 'Alto' : 'Medio',
      metrica_clave: `Acaparador pierde ${acapOverflow} rec./part. · Novato omite ${novatoMissed2a1} conv./part.`,
      hallazgo: `Los jugadores cautelosos chocan repetidamente con el tope de 10, mientras los novatos pasan por alto la conversión libre 2⭐→1 cuando les falta 1 recurso clave.`,
      evidencia: `Comparativa directa en tablas Resumen_8_Roles (desperdicio_tope_prom y omitidas_2a1_prom).`,
      accion_sugerida: 'Resaltar el ícono de "2⭐ → 1 rec." con mayor contraste en el tablero central y avisar del tope 10 en el turno de Recolectar.',
    },
    {
      id: 'KPI-05',
      orden: 5,
      titulo: 'Ritmo de Monumentos (R1–6 vs. R7–12) y tracción de Planos',
      categoria: 'Curva de Progresión',
      severidad: monR16Mp < 0.3 ? 'Alto' : 'Control',
      metrica_clave: `MP: ${monR16Mp} 🏛️ (R1–6) vs ${monR712Mp} 🏛️ (R7–12) · Coleccionista: ${colAvgMon}/part.`,
      hallazgo: `Los Monumentos logran participación sostenida gracias a la co-financiación en pareja (y garantía R4/R8 en Solitario 2.0), aunque el ritmo cambia claramente entre la primera y segunda mitad.`,
      evidencia: `Media de ${multiplayerRows.length} asientos multijugador y perfiles enfocados en hitos.`,
      accion_sugerida: 'Confirmar en mesa física que el requisito ≥1/≥2 🧩 para Monumentos no bloquee al Coleccionista en las primeras 3 rondas.',
    },
    {
      id: 'KPI-06',
      orden: 6,
      titulo: 'Causa dominante de derrota y escalado de supervivencia 2J / 3J / 4J',
      categoria: 'Escalado de Dificultad',
      severidad: mpSurvBySize.some((x) => x.pct < 45) ? 'Crítico' : 'Alto',
      metrica_clave: mpSurvBySize.map((x) => `${x.sz}: ${x.pct}%`).join(' · '),
      hallazgo: `La presión de Marea +1 en 4J y el umbral grupal de ≥7 🌊 cambian el perfil de riesgo frente a mesas pequeñas (donde predomina colapsar 1 distrito con ≥4 🌊).`,
      evidencia: `Asientos en derrota: ${mpDefeat4} por ≥4 🌊 en 1 distrito vs ${mpDefeat7} por ≥7 🌊 totales.`,
      accion_sugerida: 'Vigilar especialmente mesas de 4J en Invierno durante el playtest físico para validar que +1📈 por estación no castigue en exceso.',
    },
    {
      id: 'KPI-07',
      orden: 7,
      titulo: 'Sinergias extremas en la matriz Gremio × Perfil',
      categoria: 'Equilibrio Asimétrico',
      severidad: bestGuildCombo.vp_prom - worstGuildCombo.vp_prom >= 35 ? 'Alto' : 'Medio',
      metrica_clave: `Top: ${bestGuildCombo.guild_name} + ${bestGuildCombo.persona_nombre} (${bestGuildCombo.vp_prom} VP)`,
      hallazgo: `La combinación de gremio y sesgo de jugador abre brechas amplias de puntuación entre el combo más eficiente y el menos compatible.`,
      evidencia: `Menor rendimiento: ${worstGuildCombo.guild_name} + ${worstGuildCombo.persona_nombre} (${worstGuildCombo.vp_prom} VP, ${worstGuildCombo.supervivencia_pct}% sup.).`,
      accion_sugerida: 'En pruebas de balance, probar primero a cada gremio con su perfil "adverso" para detectar habilidades que dependen demasiado de un único estilo.',
    },
    {
      id: 'KPI-08',
      orden: 8,
      titulo: 'Fricción cognitiva y riesgo de Analysis Paralysis por turno',
      categoria: 'Experiencia de Mesa',
      severidad: topFriction.friccion_cognitiva_prom >= 12 ? 'Alto' : 'Medio',
      metrica_clave: `Máx. conflictos: ${topFriction.friccion_cognitiva_prom}/part. (${topFriction.persona_nombre})`,
      hallazgo: `Cuando múltiples acciones tienen utilidad parecida (p. ej. Fortificar vs Reparar vs Monumento con Marea media), se multiplican las decisiones cerradas que ralentizan la mesa.`,
      evidencia: `Medido por turnos con diferencia ≤2.2 puntos entre las 2 mejores acciones candidatas (${topFriction.modo}).`,
      accion_sugerida: 'Incluir una tabla de "si la Marea es X, prioriza Y" en la contraportada del manual para reducir el tiempo de turno en jugadores analíticos.',
    },
  ];

  return {
    schemaVersion: '1.0',
    updatedAt: new Date().toISOString(),
    config,
    totals: {
      soloGames: soloRows.length,
      multiplayerTables: config.tablesPerSize * 3,
      multiplayerSeats: multiplayerRows.length,
      rolesCount: PERSONA_PROFILES.length,
    },
    profiles: PERSONA_PROFILES,
    summaryRows,
    insights,
    soloRows,
    multiplayerRows,
    guildMatrixRows,
  };
}
