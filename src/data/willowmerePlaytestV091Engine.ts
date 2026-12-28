import { DistrictId, GUILDS, GuildId } from './willowmereBoardData';
import {
  DistritoCard,
  EventoCard,
  INITIAL_DISTRITO_CARDS,
  INITIAL_EVENTO_CARDS,
  INITIAL_MONUMENTO_CARDS,
  MonumentoCard,
} from './willowmereCardsData';
import {
  PERSONA_PROFILES,
  PersonaId,
  PersonaProfileSpec,
} from './willowmerePersonaSimEngine';
import {
  PlaytestArchivePayload,
  PlaytestGameRecord,
  PlaytestSessionSummary,
  SoloDifficulty,
  SoloMode,
  simulateSoloSession,
} from './willowmereSoloPlaytestEngine';

export interface PlaytestV091Config {
  gamesPerSize: number; // default 100 (1J = 25x4, 2J/3J/4J/5J = 100 tables each)
  seed: number;
}

export interface PlaytestV091BaselineInput {
  playtestsArchive?: PlaytestArchivePayload | null;
  personasStudy?: {
    soloRows?: Array<{
      resultado: string;
      vp_final: number;
      inundaciones: number;
      colapsos: number;
      marea_max: number;
    }>;
    multiplayerRows?: Array<{
      mesa_id: string;
      jugadores_mesa: number;
      resultado_mesa: string;
      vp_final: number;
      inundaciones_mesa: number;
      colapsos_mesa: number;
      marea_max: number;
      turnos_muertos: number;
      desperdicio_tope_rec: number;
      desperdicio_tope_calidez: number;
    }>;
  } | null;
}

export interface TableSizeSlotsSpec {
  playerCount: 1 | 2 | 3 | 4 | 5;
  totalNodes: number;
  rec: number;
  repDist: number;
  repMon: number;
  inv: number;
  pump: number;
  fort: number;
  sede: number;
  com: number;
  conv: number;
  startTide: number;
  seasonExtra: number;
}

export const OFFICIAL_V091_SLOTS: Record<1 | 2 | 3 | 4 | 5, TableSizeSlotsSpec> = {
  1: { playerCount: 1, totalNodes: 13, rec: 2, repDist: 5, repMon: 0, inv: 1, pump: 1, fort: 1, sede: 1, com: 1, conv: 1, startTide: 0, seasonExtra: 0 },
  2: { playerCount: 2, totalNodes: 15, rec: 3, repDist: 5, repMon: 0, inv: 1, pump: 1, fort: 1, sede: 2, com: 1, conv: 1, startTide: 1, seasonExtra: 0 },
  3: { playerCount: 3, totalNodes: 22, rec: 3, repDist: 5, repMon: 1, inv: 2, pump: 2, fort: 2, sede: 3, com: 2, conv: 2, startTide: 2, seasonExtra: 0 },
  4: { playerCount: 4, totalNodes: 26, rec: 4, repDist: 5, repMon: 1, inv: 2, pump: 3, fort: 3, sede: 4, com: 2, conv: 2, startTide: 3, seasonExtra: 1 },
  5: { playerCount: 5, totalNodes: 30, rec: 4, repDist: 5, repMon: 1, inv: 3, pump: 3, fort: 3, sede: 5, com: 3, conv: 3, startTide: 3, seasonExtra: 1 },
};

export interface TableSizeSummaryRow {
  mesa: '1J' | '2J' | '3J' | '4J' | '5J';
  jugadores: 1 | 2 | 3 | 4 | 5;
  nodos_tablero: number;
  partidas: number;
  asientos_totales: number;
  victorias: number;
  supervivencia_pct: number;
  vp_prom: number;
  vp_victoria_prom: number;
  vp_min: number;
  vp_max: number;
  marea_max_prom: number;
  inundaciones_prom: number;
  colapsos_prom: number;
  turnos_muertos_prom: number;
  desperdicio_tope10_prom: number;
  conversiones_2a1_prom: number;
  derrotas_4inund: number;
  derrotas_7inund_o_2col: number;
  derrotas_marea: number;
  tiene_baseline: 'Sí' | 'No';
  prev_partidas: number | null;
  prev_supervivencia_pct: number | null;
  delta_supervivencia_pp: number | null;
  prev_vp_prom: number | null;
  delta_vp: number | null;
  prev_marea_max_prom: number | null;
  delta_marea_max: number | null;
  prev_inundaciones_prom: number | null;
  delta_inundaciones: number | null;
  prev_colapsos_prom: number | null;
  delta_colapsos: number | null;
  nota: string;
}

export interface SoloCohortCompareRow {
  session_id: string;
  etiqueta: string;
  modo: SoloMode;
  dificultad: SoloDifficulty;
  partidas: number;
  supervivencia_pct: number;
  vp_prom: number;
  vp_victoria_prom: number;
  marea_max_prom: number;
  inundaciones_prom: number;
  colapsos_prom: number;
  derrotas_marea: number;
  derrotas_2colapsos: number;
  derrotas_4inund: number;
  rango_dique: number;
  rango_capataz: number;
  rango_maestro: number;
  rango_leyenda: number;
  prev_partidas: number | null;
  prev_supervivencia_pct: number | null;
  delta_supervivencia_pp: number | null;
  prev_vp_prom: number | null;
  delta_vp: number | null;
  prev_marea_max_prom: number | null;
  delta_marea_max: number | null;
  prev_inundaciones_prom: number | null;
  delta_inundaciones: number | null;
}

export interface GuildBalanceRow {
  guild_id: GuildId;
  guild_name: string;
  asientos_2a5j: number;
  vp_prom: number;
  delta_vp_vs_mesa: number;
  tasa_primero_pct: number;
  vp_2j: number;
  vp_3j: number;
  vp_4j: number;
  vp_5j: number;
  tasa_primero_5j_pct: number;
  sede_usos_prom: number;
  defensa_publica_prom: number;
  planos_prom: number;
}

export interface PersonaV091Row {
  persona_id: PersonaId;
  persona_nombre: string;
  asientos_2a5j: number;
  supervivencia_mesa_pct: number;
  gano_vp_pct: number;
  vp_prom: number;
  delta_vp_vs_mesa: number;
  aporte_publico_pct: number;
  brecha_freerider: number;
  conversiones_2a1_prom: number;
  desperdicio_tope10_prom: number;
}

export interface MultiplayerSeatV091Row {
  mesa_id: string;
  modo: '2J' | '3J' | '4J' | '5J';
  jugadores_mesa: 2 | 3 | 4 | 5;
  asiento: number;
  persona_id: PersonaId;
  persona_nombre: string;
  guild_id: GuildId;
  guild_name: string;
  resultado_mesa: 'Victoria' | 'Derrota';
  gano_mesa_vp: 'Sí' | 'No';
  causa_derrota: string;
  ronda_final: number;
  marea_max: number;
  inundaciones_mesa: number;
  colapsos_mesa: number;
  distritos_propios: number;
  monumentos_r1_6: number;
  monumentos_r7_12: number;
  planos_tomados: number;
  usos_sede: number;
  acciones_bombas: number;
  acciones_defensa_publica: number;
  mitigaciones_evento_pagadas: number;
  aporte_publico_pct_mesa: number;
  vp_final: number;
  delta_vp_vs_mesa: number;
  brecha_freerider: number;
  turnos_muertos: number;
  desperdicio_tope10: number;
  conversiones_2a1: number;
  reputacion_final: number;
}

export interface PlaytestV091Payload {
  schemaVersion: '1.0';
  rulesVersion: 'v0.9.1';
  updatedAt: string;
  config: PlaytestV091Config;
  totals: {
    totalGames: number;
    soloGames: number;
    multiplayerTables: number;
    multiplayerSeats: number;
    totalParticipations: number;
  };
  tableSummary: TableSizeSummaryRow[];
  soloCohorts: SoloCohortCompareRow[];
  guildBalance: GuildBalanceRow[];
  personaSummary: PersonaV091Row[];
  soloGames: PlaytestGameRecord[];
  multiplayerSeats: MultiplayerSeatV091Row[];
  highlights: {
    label: string;
    detail: string;
    tone: 'cyan' | 'emerald' | 'amber';
  }[];
}

const DISTRICT_ORDER: DistrictId[] = ['muelle', 'mercado', 'jardines', 'taller', 'faro'];

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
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

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Number((nums.reduce((s, x) => s + x, 0) / nums.length).toFixed(2));
}

function pct(num: number, den: number): number {
  if (den <= 0) return 0;
  return Number(((num / den) * 100).toFixed(1));
}

function roundDiff(a: number, b: number): number {
  return Number((a - b).toFixed(2));
}

function getSeasonInfo(round: number, playerCount: number): { name: string; mod: number } {
  const extra = OFFICIAL_V091_SLOTS[playerCount as 1 | 2 | 3 | 4 | 5]?.seasonExtra ?? 0;
  if (round <= 3) return { name: 'Primavera', mod: round === 1 ? 1 + extra : 0 };
  if (round <= 6) return { name: 'Verano', mod: round === 4 ? 2 + extra : 0 };
  if (round <= 9) return { name: 'Otoño', mod: round === 7 ? 2 + extra : 0 };
  return { name: 'Invierno', mod: round === 10 ? 3 + extra : 0 };
}

function extractPassiveDefBonus(card: DistritoCard): number {
  const txt = `${card.abilityEffect} ${card.enClaro}`;
  if (/\+2\s*(Def|🧱)/i.test(txt)) return 2;
  if (/\+1\s*(Def|🧱)/i.test(txt)) return 1;
  return 0;
}

interface ResourcePool {
  wood: number;
  coral: number;
  brass: number;
  warmth: number;
}

interface SimPlayerState {
  seat: number;
  persona: PersonaProfileSpec;
  guildId: GuildId;
  guildName: string;
  pool: ResourcePool;
  pawnsMax: number;
  reputation: number;
  districtsBuiltCount: number;
  districtVpSum: number;
  monumentsR1_6: number;
  monumentsR7_12: number;
  blueprintsTaken: number;
  blueprintVpEst: number;
  sedeUses: number;
  pumpUses: number;
  publicDefActions: number;
  mitigationsPaid: number;
  deadTurns: number;
  warmthConversions: number;
  overflowRes: number;
  overflowWarmth: number;
  pumpBonusVp: number;
  usedRepDiscThisRound: boolean;
  usedRecDiscThisRound: boolean;
  usedH9Carp: boolean;
  usedH9Cant: boolean;
  usedH9Fund: boolean;
  usedH9Merc: boolean;
  usedH9Vig: boolean;
}

function addResTracked(
  pool: ResourcePool,
  key: keyof ResourcePool,
  amount: number,
  state: SimPlayerState
) {
  if (amount <= 0) return;
  const next = pool[key] + amount;
  if (next > 10) {
    const wasted = next - 10;
    if (key === 'warmth') state.overflowWarmth += wasted;
    else state.overflowRes += wasted;
    pool[key] = 10;
  } else {
    pool[key] = next;
  }
}

function payGenericCost(pool: ResourcePool, amount: number): boolean {
  if (pool.wood + pool.coral + pool.brass < amount) return false;
  let rem = amount;
  while (rem > 0) {
    if (pool.wood >= pool.coral && pool.wood >= pool.brass && pool.wood > 0) pool.wood -= 1;
    else if (pool.coral >= pool.brass && pool.coral > 0) pool.coral -= 1;
    else if (pool.brass > 0) pool.brass -= 1;
    else return false;
    rem -= 1;
  }
  return true;
}

function pickDistrictCost(
  pool: ResourcePool,
  card: DistritoCard,
  discount: 'wood' | 'coral' | 'brass' | null
): { ok: boolean; w: number; c: number; b: number } {
  let w = card.costWood;
  let c = card.costCoral;
  let b = card.costBrass;
  if (discount === 'wood' && w > 0) w -= 1;
  else if (discount === 'coral' && c > 0) c -= 1;
  else if (discount === 'brass' && b > 0) b -= 1;
  if (w + c + b === 0 && card.totalCost > 0) {
    if (card.costWood > 0) w = 1;
    else if (card.costCoral > 0) c = 1;
    else b = 1;
  }
  return {
    ok: pool.wood >= w && pool.coral >= c && pool.brass >= b,
    w,
    c,
    b,
  };
}

function createPlayerState(seat: number, persona: PersonaProfileSpec, guildIdx: number): SimPlayerState {
  const g = GUILDS[guildIdx % GUILDS.length];
  return {
    seat,
    persona,
    guildId: g.id,
    guildName: g.name,
    pool: { ...g.startingResources },
    pawnsMax: 3,
    reputation: 0,
    districtsBuiltCount: 0,
    districtVpSum: 0,
    monumentsR1_6: 0,
    monumentsR7_12: 0,
    blueprintsTaken: 0,
    blueprintVpEst: 0,
    sedeUses: 0,
    pumpUses: 0,
    publicDefActions: 0,
    mitigationsPaid: 0,
    deadTurns: 0,
    warmthConversions: 0,
    overflowRes: 0,
    overflowWarmth: 0,
    pumpBonusVp: 0,
    usedRepDiscThisRound: false,
    usedRecDiscThisRound: false,
    usedH9Carp: false,
    usedH9Cant: false,
    usedH9Fund: false,
    usedH9Merc: false,
    usedH9Vig: false,
  };
}

function simulateMultiplayerTable(params: {
  playerCount: 2 | 3 | 4 | 5;
  players: SimPlayerState[];
  rand: () => number;
}) {
  const { playerCount, players, rand } = params;
  const specSlots = OFFICIAL_V091_SLOTS[playerCount];
  let tide = specSlots.startTide;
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
    partnerA: null as number | null,
    partnerB: null as number | null,
    done: false,
  }));
  const monR7 = monOrder.slice(6, 12).map((m) => ({
    card: m,
    batch: 7,
    partnerA: null as number | null,
    partnerB: null as number | null,
    done: false,
  }));
  let monAvailable = [...monR1];

  const getDistrictDef = (dId: DistrictId, tempShield: Record<DistrictId, number>) => {
    const healthy = districtBuilt[dId].filter((b) => !b.flooded);
    const passive = healthy.reduce((s, b) => s + b.passiveDef, 0);
    return 3 + healthy.length + passive + districtMonDef[dId] + tempShield[dId];
  };

  let outcome: 'Victoria' | 'Derrota' = 'Victoria';
  let defeatReason = 'Ninguna';
  let roundsPlayed = 12;

  for (let r = 1; r <= 12; r += 1) {
    if (r === 7) monAvailable = [...monAvailable, ...monR7];
    const season = getSeasonInfo(r, playerCount);
    const ev = drawEvent();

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
      // Exact v0.9.1 event scaling: 1-2J / 3-4J / 5J
      const coralMitCost = playerCount === 5 ? 3 : playerCount >= 3 ? 2 : 1;
      const woodMitCost = playerCount === 5 ? 4 : playerCount >= 3 ? 3 : 2;
      if (ev.id === 'ev-1' || ev.id === 'ev-21') {
        const payer = [...players]
          .filter((p) => p.pool.coral >= coralMitCost && rand() < p.persona.prob_pagar_mitigacion_evento)
          .sort((a, b) => b.persona.peso_altruismo_publico - a.persona.peso_altruismo_publico)[0];
        if (payer) {
          payer.pool.coral -= coralMitCost;
          payer.mitigationsPaid += 1;
          payer.publicDefActions += 1;
          if (ev.id === 'ev-1') tide = Math.max(0, tide - 2);
        } else if (ev.id === 'ev-21') {
          let anyZero = false;
          for (const p of players) {
            if (p.pool.warmth > 0) p.pool.warmth -= 1;
            else anyZero = true;
          }
          if (anyZero) tide = Math.min(20, tide + 1);
        }
      } else if (ev.id === 'ev-2' || ev.id === 'ev-25') {
        const willing = [...players]
          .filter(
            (p) =>
              p.pool.wood + p.pool.coral + p.pool.brass >= woodMitCost &&
              rand() < p.persona.prob_pagar_mitigacion_evento
          )
          .sort((a, b) => b.persona.peso_altruismo_publico - a.persona.peso_altruismo_publico)[0];
        if (willing) {
          payGenericCost(willing.pool, woodMitCost);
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
      } else if (ev.id === 'ev-3' || ev.id === 'ev-10' || ev.id === 'ev-16') {
        for (const p of players) addResTracked(p.pool, 'warmth', 1, p);
      } else if (ev.id === 'ev-5') {
        for (const p of players) addResTracked(p.pool, 'wood', 1, p);
      } else if (ev.id === 'ev-6') {
        for (const p of players) addResTracked(p.pool, 'coral', 1, p);
      } else if (ev.id === 'ev-4') {
        for (const p of players) {
          if (p.pool.wood + p.pool.coral + p.pool.brass > 0) payGenericCost(p.pool, 1);
        }
      } else if (ev.id === 'ev-23') {
        for (const p of players) if (p.pool.warmth > 0) p.pool.warmth -= 1;
      } else if (ev.id === 'ev-20') {
        for (const p of players) p.blueprintVpEst += 1;
      }
    }

    maxTide = Math.max(maxTide, tide);

    // D8 roll != previous
    let d8Storm = Math.floor(rand() * 8) + 1;
    let safety = 0;
    while (d8Storm === prevD8 && safety < 20) {
      d8Storm = Math.floor(rand() * 8) + 1;
      safety += 1;
    }
    const vigH6 = players.find((p) => p.guildId === 'vigias' && p.reputation >= 6);
    if (vigH6 && (d8Storm === 2 || (d8Storm === 4 && tide >= 7)) && rand() < 0.72) {
      d8Storm = ((d8Storm + Math.floor(rand() * 6)) % 8) + 1;
      if (d8Storm === prevD8) d8Storm = (d8Storm % 8) + 1;
    }
    prevD8 = d8Storm;

    // Phase 2 exact official v0.9.1 slots
    const slots = {
      rec: specSlots.rec,
      inv: specSlots.inv,
      pump: specSlots.pump,
      fort: specSlots.fort,
      com: specSlots.com,
      conv: specSlots.conv,
      monSlot: specSlots.repMon,
    };
    const usedSedeSeats = new Set<number>();
    const repairUsed = new Set<DistrictId>();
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

    for (const p of players) {
      p.usedRepDiscThisRound = false;
      p.usedRecDiscThisRound = false;
    }

    const totalDistrictsOnBoard = () =>
      DISTRICT_ORDER.reduce((sum, dId) => sum + districtBuilt[dId].length, 0);
    const maxPawnsAny = Math.max(...players.map((p) => p.pawnsMax));

    for (let turnRound = 0; turnRound < maxPawnsAny; turnRound += 1) {
      for (let offset = 0; offset < playerCount; offset += 1) {
        const pIdx = (firstPlayerIdx + offset) % playerCount;
        const p = players[pIdx];
        if (turnRound >= p.pawnsMax) continue;
        const spec = p.persona;

        // Free conversion 2⭐ -> 1 resource
        const totalResBefore = p.pool.wood + p.pool.coral + p.pool.brass;
        if (p.pool.warmth >= 2 && totalResBefore < 4 && rand() < spec.prob_uso_calidez_2a1) {
          while (p.pool.warmth >= 2 && p.pool.wood + p.pool.coral + p.pool.brass < 5) {
            p.pool.warmth -= 2;
            if (p.pool.wood <= p.pool.coral && p.pool.wood <= p.pool.brass) addResTracked(p.pool, 'wood', 1, p);
            else if (p.pool.coral <= p.pool.brass) addResTracked(p.pool, 'coral', 1, p);
            else addResTracked(p.pool, 'brass', 1, p);
            p.warmthConversions += 1;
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

        type Candidate = { score: number; run: () => void };
        const candidates: Candidate[] = [];

        // 1. Casa de Bombas (official v0.9.1: -2 tide, +1⭐, +1/+2 🏆 if >=10 / >=15)
        const pumpCost = ev.id === 'ev-16' ? 1 : 2;
        if (!isLocked(4) && slots.pump > 0 && totalRes >= pumpCost && tide >= 2) {
          const urgency =
            threatened.length >= 2 ? 12 : threatened.length === 1 ? 7 : 2.2;
          const bonusIncentive = tide >= 15 ? 4.5 : tide >= 10 ? 2.8 : 0;
          const score =
            urgency * spec.peso_altruismo_publico * 0.72 +
            urgency * spec.peso_aversion_inundacion * 0.62 +
            bonusIncentive;
          candidates.push({
            score,
            run: () => {
              const tideBefore = tide;
              payGenericCost(p.pool, pumpCost);
              tide = Math.max(0, tide - 2);
              addResTracked(p.pool, 'warmth', 1, p);
              if (tideBefore >= 15) p.pumpBonusVp += 2;
              else if (tideBefore >= 10) p.pumpBonusVp += 1;
              slots.pump -= 1;
              p.pumpUses += 1;
              p.publicDefActions += 1;
            },
          });
        }

        // 2. Monument (complete partner B or open partner A)
        const canAccessRep = !isLocked(2);
        const builtAll = totalDistrictsOnBoard();
        const freeRepairDist = DISTRICT_ORDER.find((dId) => !repairUsed.has(dId));
        if (canAccessRep && (freeRepairDist || slots.monSlot > 0) && totalRes >= 2) {
          const useDedicated = slots.monSlot > 0;
          const openMon = monAvailable.find(
            (m) =>
              !m.done &&
              m.partnerA !== null &&
              m.partnerA !== p.seat &&
              ((m.batch === 1 && builtAll >= 1) || (m.batch === 7 && builtAll >= 2))
          );
          if (openMon) {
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
              },
            });
          } else {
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
                (isThreat ? 4.8 * spec.peso_aversion_inundacion : 0) +
                passive * 2.1 * spec.peso_altruismo_publico +
                costFit;
              if (!bestCard || score > bestCard.score) {
                bestCard = { dId, sIdx, card, score, pay: check };
              }
            }
          }

          if (bestCard) {
            const pick = bestCard;
            candidates.push({
              score: pick.score,
              run: () => {
                p.pool.wood -= pick.pay.w;
                p.pool.coral -= pick.pay.c;
                p.pool.brass -= pick.pay.b;
                if (disc) p.usedRepDiscThisRound = true;
                districtBuilt[pick.dId].push({
                  card: pick.card,
                  ownerSeat: p.seat,
                  flooded: false,
                  passiveDef: extractPassiveDefBonus(pick.card),
                });
                districtMarkets[pick.dId][pick.sIdx] = districtDecks[pick.dId].shift() ?? null;
                p.districtsBuiltCount += 1;
                p.districtVpSum += pick.card.baseRenown;
                repairUsed.add(pick.dId);
                if (getDistrictDef(pick.dId, tempShield) <= tide + 1) p.publicDefActions += 1;
              },
            });
          }
        }

        // 4. Fortificar (+2/+3🛡️ max 3 tokens/district, +1⭐)
        const fortTarget = [...DISTRICT_ORDER]
          .filter((dId) => shieldTokens[dId] < 3 && getDistrictDef(dId, tempShield) < tide)
          .sort((a, b) => getDistrictDef(a, tempShield) - getDistrictDef(b, tempShield))[0];
        if (!isLocked(5) && slots.fort > 0 && fortTarget) {
          const score =
            (7.5 + (threatened.length >= 2 ? 3.5 : 1.0)) *
            (spec.peso_altruismo_publico * 0.7 + spec.peso_aversion_inundacion * 0.65);
          candidates.push({
            score,
            run: () => {
              const bonus = p.guildId === 'canteros' && p.reputation >= 3 ? 3 : 2;
              tempShield[fortTarget] += bonus;
              shieldTokens[fortTarget] += 1;
              addResTracked(p.pool, 'warmth', 1, p);
              slots.fort -= 1;
              p.publicDefActions += 1;
            },
          });
        }

        // 5. Convocar (4th worker or +3⭐)
        if (!isLocked(8) && slots.conv > 0 && p.pawnsMax === 3 && p.districtsBuiltCount >= 1 && p.pool.wood >= 1 && p.pool.coral >= 1 && p.pool.brass >= 1 && r <= 7) {
          candidates.push({
            score: 12.5 * spec.peso_eficiencia_vp,
            run: () => {
              p.pool.wood -= 1;
              p.pool.coral -= 1;
              p.pool.brass -= 1;
              p.pawnsMax = 4;
              slots.conv -= 1;
            },
          });
        } else if (!isLocked(8) && slots.conv > 0 && p.pool.warmth <= 7 && r >= 8) {
          candidates.push({
            score: 4.5 * spec.peso_eficiencia_vp,
            run: () => {
              addResTracked(p.pool, 'warmth', 3, p);
              slots.conv -= 1;
            },
          });
        }

        // 6. Sede del Gremio (1 per active guild; Fundidores REBALANCED v0.9.1!)
        if (!isLocked(6) && !usedSedeSeats.has(p.seat) && p.reputation < 9) {
          const score =
            (7.4 + (p.guildId === 'carpinteros' || p.guildId === 'fundidores' ? 1.2 : 0)) *
            spec.tolerancia_bloqueo_sede;
          candidates.push({
            score,
            run: () => {
              usedSedeSeats.add(p.seat);
              p.sedeUses += 1;
              p.reputation = Math.min(9, p.reputation + 1);
              if (p.guildId === 'carpinteros') {
                addResTracked(p.pool, 'wood', 2, p);
              } else if (p.guildId === 'canteros') {
                addResTracked(p.pool, 'coral', 1, p);
                const t = threatened[0] ?? DISTRICT_ORDER[0];
                if (shieldTokens[t] < 3) {
                  tempShield[t] += 2;
                  shieldTokens[t] += 1;
                }
                p.publicDefActions += 1;
              } else if (p.guildId === 'fundidores') {
                // Rebalanced v0.9.1 Sede: +1 ⚙️; optionally pay 1 wood/coral for 1 Blueprint
                addResTracked(p.pool, 'brass', 1, p);
                if (p.pool.wood + p.pool.coral >= 1 && p.blueprintsTaken < 5 && (r <= 9 || p.pool.wood + p.pool.coral >= 3)) {
                  if (p.pool.wood >= p.pool.coral && p.pool.wood > 0) p.pool.wood -= 1;
                  else if (p.pool.coral > 0) p.pool.coral -= 1;
                  p.blueprintsTaken += 1;
                  p.blueprintVpEst += 2.25;
                }
              } else if (p.guildId === 'mercaderes') {
                addResTracked(p.pool, 'wood', 1, p);
              } else if (p.guildId === 'vigias') {
                addResTracked(p.pool, 'coral', 1, p);
                if (p.reputation >= 3) tide = Math.max(0, tide - 1);
                p.publicDefActions += 1;
              }
            },
          });
        }

        // 7. Investigar (Planos)
        if (!isLocked(3) && slots.inv > 0 && p.blueprintsTaken < 6) {
          candidates.push({
            score: 6.2 * spec.peso_eficiencia_vp + (r <= 6 ? 1.0 : -0.6),
            run: () => {
              p.blueprintsTaken += 1;
              p.blueprintVpEst += 2.4 * spec.peso_eficiencia_vp;
              slots.inv -= 1;
            },
          });
        }

        // 8. Recolectar (3 resources: 2+1 or 3 same)
        if (!isLocked(1) && slots.rec > 0) {
          const needBoost = totalRes <= 3 ? 3.2 : totalRes >= 10 ? -2.0 : 0.8;
          candidates.push({
            score: 6.8 + needBoost,
            run: () => {
              const keys: ('wood' | 'coral' | 'brass')[] = ['wood', 'coral', 'brass'];
              keys.sort((a, b) => p.pool[a] - p.pool[b]);
              addResTracked(p.pool, keys[0], 2, p);
              addResTracked(p.pool, keys[1], 1, p);
              if (p.guildId === 'carpinteros' && p.reputation >= 3 && !p.usedRecDiscThisRound) {
                addResTracked(p.pool, 'wood', 1, p);
                p.usedRecDiscThisRound = true;
              }
              slots.rec -= 1;
            },
          });
        }

        // 9. Comerciar
        if (!isLocked(7) && slots.com > 0 && totalRes >= 2) {
          candidates.push({
            score: 2.8 + (p.guildId === 'mercaderes' ? 2.5 : 0) + (p.guildId === 'fundidores' && p.reputation >= 6 ? 1.6 : 0),
            run: () => {
              if (p.guildId === 'mercaderes' && p.reputation >= 3) {
                addResTracked(p.pool, 'warmth', 1, p);
              }
              if (p.guildId === 'fundidores' && p.reputation >= 6) {
                addResTracked(p.pool, 'brass', 1, p);
              }
              const keys: ('wood' | 'coral' | 'brass')[] = ['wood', 'coral', 'brass'];
              keys.sort((a, b) => p.pool[b] - p.pool[a]);
              if (p.pool[keys[0]] >= 2) {
                p.pool[keys[0]] -= 2;
                addResTracked(p.pool, keys[2], 1, p);
              }
              slots.com -= 1;
            },
          });
        }

        if (candidates.length === 0) {
          p.deadTurns += 1;
          addResTracked(p.pool, 'warmth', 1, p);
        } else {
          candidates.sort((a, b) => b.score - a.score);
          const pickIdx = rand() < 0.14 && candidates.length > 1 ? 1 : 0;
          candidates[pickIdx].run();
        }
      }
    }

    // Phase 3: River Onslaught (def vs tide)
    const waveDefMod = ev.id === 'ev-17' ? (playerCount >= 3 ? -2 : -1) : 0;
    for (const dId of DISTRICT_ORDER) {
      const def = getDistrictDef(dId, tempShield) + waveDefMod;
      if (def < tide) {
        const carpH9 = players.find(
          (p) => p.guildId === 'carpinteros' && p.reputation >= 9 && !p.usedH9Carp
        );
        if (carpH9) {
          carpH9.usedH9Carp = true;
          continue;
        }
        const healthyCard = districtBuilt[dId].find((b) => !b.flooded);
        if (healthyCard) healthyCard.flooded = true;
        districtFloods[dId] += 1;
      }
    }

    // Group defeat checks: >=4 floods in 1 district OR >=7 total floods
    const totalFloods = DISTRICT_ORDER.reduce((s, dId) => s + districtFloods[dId], 0);
    const maxInOne = Math.max(...DISTRICT_ORDER.map((dId) => districtFloods[dId]));
    if (maxInOne >= 4) {
      outcome = 'Derrota';
      defeatReason = '≥4 🌊 en 1 distrito';
      roundsPlayed = r;
      break;
    }
    if (totalFloods >= 7) {
      outcome = 'Derrota';
      defeatReason = '≥7 🌊 totales';
      roundsPlayed = r;
      break;
    }

    firstPlayerIdx = (firstPlayerIdx + 1) % playerCount;
  }

  const totalFloodsFinal = DISTRICT_ORDER.reduce((s, dId) => s + districtFloods[dId], 0);
  const collapses = DISTRICT_ORDER.filter((dId) => districtFloods[dId] >= 3).length;

  const finalVps = players.map((p) => {
    let integrity = 0;
    for (const dId of DISTRICT_ORDER) {
      const healthyOwned = districtBuilt[dId].filter((b) => !b.flooded && b.ownerSeat === p.seat).length;
      if (healthyOwned >= 2) integrity += 1;
    }
    const milestones =
      (p.reputation >= 3 ? 1 : 0) +
      (p.reputation >= 6 ? 2 : 0) +
      (p.reputation >= 9 ? 3 : 0);
    const leftoverRes = Math.floor((p.pool.wood + p.pool.coral + p.pool.brass) / 3);
    const leftoverWarmth = Math.floor(p.pool.warmth / 3);
    const monVp = (p.monumentsR1_6 + p.monumentsR7_12) * 2;
    const raw =
      p.districtVpSum +
      integrity +
      monVp +
      Math.round(p.blueprintVpEst) +
      milestones +
      leftoverRes +
      leftoverWarmth +
      p.pumpBonusVp -
      totalFloodsFinal * 2 -
      collapses * 5;
    return Math.max(0, raw);
  });

  return {
    outcome,
    defeatReason,
    roundsPlayed,
    maxTide,
    totalFloods: totalFloodsFinal,
    collapses,
    finalVps,
  };
}

export function runPlaytestV091Study(
  config: PlaytestV091Config = { gamesPerSize: 100, seed: 20261222 },
  baseline?: PlaytestV091BaselineInput
): PlaytestV091Payload {
  const gamesPerSize = Math.max(20, Math.min(300, Math.round(config.gamesPerSize || 100)));
  const rand = createRng(config.seed);

  // ---- 1. SOLO 1J (100 games = 25 per cohort: 1.0 Base + 2.0 Normal + 2.0 Maestro + 2.0 Leyenda) ----
  const perCohort = Math.max(5, Math.floor(gamesPerSize / 4));
  const cohortCounts = [
    perCohort,
    perCohort,
    perCohort,
    gamesPerSize - perCohort * 3,
  ];
  const cohortSpecs: Array<{
    sessionId: string;
    sheetName: string;
    label: string;
    mode: SoloMode;
    difficulty: SoloDifficulty;
    games: number;
    seed: number;
  }> = [
    { sessionId: 'S01', sheetName: 'S01_Sol1_Base', label: 'Solitario 1.0 Base', mode: '1.0', difficulty: 'base', games: cohortCounts[0], seed: config.seed + 11 },
    { sessionId: 'S02', sheetName: 'S02_Sol2_Normal', label: 'Solitario 2.0 · Normal', mode: '2.0', difficulty: 'normal', games: cohortCounts[1], seed: config.seed + 22 },
    { sessionId: 'S03', sheetName: 'S03_Sol2_Maestro', label: 'Solitario 2.0 · Maestro', mode: '2.0', difficulty: 'maestro', games: cohortCounts[2], seed: config.seed + 33 },
    { sessionId: 'S04', sheetName: 'S04_Sol2_Leyenda', label: 'Solitario 2.0 · Leyenda', mode: '2.0', difficulty: 'leyenda', games: cohortCounts[3], seed: config.seed + 44 },
  ];

  const prevSoloMap = new Map<string, PlaytestSessionSummary>();
  for (const s of baseline?.playtestsArchive?.sessions ?? []) {
    prevSoloMap.set(s.summary.session_id, s.summary);
  }

  const soloGames: PlaytestGameRecord[] = [];
  const soloCohorts: SoloCohortCompareRow[] = [];

  for (const cSpec of cohortSpecs) {
    const bundle = simulateSoloSession({
      sessionId: cSpec.sessionId,
      sheetName: cSpec.sheetName,
      label: cSpec.label,
      mode: cSpec.mode,
      difficulty: cSpec.difficulty,
      games: cSpec.games,
      seed: cSpec.seed,
      hypothesis: `Playtest oficial v0.9.1 (${cSpec.games} partidas)`,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    soloGames.push(...bundle.games);
    const sum = bundle.summary;
    const prev = prevSoloMap.get(cSpec.sessionId) ?? null;

    const rangoDique = bundle.games.filter((g) => g.final_vp < 65).length;
    const rangoCapataz = bundle.games.filter((g) => g.final_vp >= 65 && g.final_vp <= 79).length;
    const rangoMaestro = bundle.games.filter((g) => g.final_vp >= 80 && g.final_vp <= 94).length;
    const rangoLeyenda = bundle.games.filter((g) => g.final_vp >= 95).length;

    soloCohorts.push({
      session_id: cSpec.sessionId,
      etiqueta: cSpec.label,
      modo: cSpec.mode,
      dificultad: cSpec.difficulty,
      partidas: sum.partidas,
      supervivencia_pct: sum.supervivencia_pct,
      vp_prom: sum.vp_prom,
      vp_victoria_prom: sum.vp_victoria_prom,
      marea_max_prom: sum.marea_max_prom,
      inundaciones_prom: sum.inundaciones_prom,
      colapsos_prom: sum.colapsos_prom,
      derrotas_marea: sum.derrotas_marea,
      derrotas_2colapsos: sum.derrotas_2colapsos,
      derrotas_4inund: sum.derrotas_4inund,
      rango_dique: rangoDique,
      rango_capataz: rangoCapataz,
      rango_maestro: rangoMaestro,
      rango_leyenda: rangoLeyenda,
      prev_partidas: prev ? prev.partidas : null,
      prev_supervivencia_pct: prev ? prev.supervivencia_pct : null,
      delta_supervivencia_pp: prev ? roundDiff(sum.supervivencia_pct, prev.supervivencia_pct) : null,
      prev_vp_prom: prev ? prev.vp_prom : null,
      delta_vp: prev ? roundDiff(sum.vp_prom, prev.vp_prom) : null,
      prev_marea_max_prom: prev ? prev.marea_max_prom : null,
      delta_marea_max: prev ? roundDiff(sum.marea_max_prom, prev.marea_max_prom) : null,
      prev_inundaciones_prom: prev ? prev.inundaciones_prom : null,
      delta_inundaciones: prev ? roundDiff(sum.inundaciones_prom, prev.inundaciones_prom) : null,
    });
  }

  // ---- 2. MULTIPLAYER 2J, 3J, 4J, 5J (100 tables each = 400 tables, 1,400 seats) ----
  const multiplayerSeats: MultiplayerSeatV091Row[] = [];
  const tableRecordsBySize: Record<2 | 3 | 4 | 5, {
    wins: number;
    vps: number[];
    winVps: number[];
    maxTides: number[];
    floods: number[];
    collapses: number[];
    deadTurns: number[];
    overflows: number[];
    convs: number[];
    loss4f: number;
    loss7f: number;
  }> = {
    2: { wins: 0, vps: [], winVps: [], maxTides: [], floods: [], collapses: [], deadTurns: [], overflows: [], convs: [], loss4f: 0, loss7f: 0 },
    3: { wins: 0, vps: [], winVps: [], maxTides: [], floods: [], collapses: [], deadTurns: [], overflows: [], convs: [], loss4f: 0, loss7f: 0 },
    4: { wins: 0, vps: [], winVps: [], maxTides: [], floods: [], collapses: [], deadTurns: [], overflows: [], convs: [], loss4f: 0, loss7f: 0 },
    5: { wins: 0, vps: [], winVps: [], maxTides: [], floods: [], collapses: [], deadTurns: [], overflows: [], convs: [], loss4f: 0, loss7f: 0 },
  };

  for (const playerCount of [2, 3, 4, 5] as const) {
    const bucket = tableRecordsBySize[playerCount];
    const modoLabel = `${playerCount}J` as '2J' | '3J' | '4J' | '5J';
    for (let t = 1; t <= gamesPerSize; t += 1) {
      const guildOffset = (t - 1) % GUILDS.length;
      const players: SimPlayerState[] = [];
      for (let s = 0; s < playerCount; s += 1) {
        const personaIdx = ((t - 1) * playerCount + s) % PERSONA_PROFILES.length;
        players.push(createPlayerState(s, PERSONA_PROFILES[personaIdx], guildOffset + s));
      }
      const res = simulateMultiplayerTable({ playerCount, players, rand });

      if (res.outcome === 'Victoria') bucket.wins += 1;
      else if (res.defeatReason.includes('≥4')) bucket.loss4f += 1;
      else bucket.loss7f += 1;

      bucket.maxTides.push(res.maxTide);
      bucket.floods.push(res.totalFloods);
      bucket.collapses.push(res.collapses);

      const tableTotalDef = players.reduce((sum, p) => sum + p.publicDefActions, 0);
      const tableAvgVp = avg(res.finalVps);
      const maxVp = Math.max(...res.finalVps);
      const fairSharePct = 100 / playerCount;
      const mesaId = `V091-${modoLabel}-${String(t).padStart(3, '0')}`;

      players.forEach((p, idx) => {
        const vp = res.finalVps[idx];
        bucket.vps.push(vp);
        if (res.outcome === 'Victoria') bucket.winVps.push(vp);
        bucket.deadTurns.push(p.deadTurns);
        bucket.overflows.push(p.overflowRes + p.overflowWarmth);
        bucket.convs.push(p.warmthConversions);

        const sharePct = tableTotalDef > 0 ? pct(p.publicDefActions, tableTotalDef) : fairSharePct;
        const deltaVp = roundDiff(vp, tableAvgVp);
        const freeRiderGap = Number((deltaVp + (fairSharePct - sharePct) * 0.25).toFixed(2));

        multiplayerSeats.push({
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
          marea_max: res.maxTide,
          inundaciones_mesa: res.totalFloods,
          colapsos_mesa: res.collapses,
          distritos_propios: p.districtsBuiltCount,
          monumentos_r1_6: p.monumentsR1_6,
          monumentos_r7_12: p.monumentsR7_12,
          planos_tomados: p.blueprintsTaken,
          usos_sede: p.sedeUses,
          acciones_bombas: p.pumpUses,
          acciones_defensa_publica: p.publicDefActions,
          mitigaciones_evento_pagadas: p.mitigationsPaid,
          aporte_publico_pct_mesa: sharePct,
          vp_final: vp,
          delta_vp_vs_mesa: deltaVp,
          brecha_freerider: freeRiderGap,
          turnos_muertos: p.deadTurns,
          desperdicio_tope10: p.overflowRes + p.overflowWarmth,
          conversiones_2a1: p.warmthConversions,
          reputacion_final: p.reputation,
        });
      });
    }
  }

  // ---- 3. Build 1J–5J Summary with Baseline Deltas ----
  const tableSummary: TableSizeSummaryRow[] = [];

  // 1J aggregate row (all 100 games: 25x4)
  const soloWins = soloGames.filter((g) => g.outcome === 'Victoria').length;
  const soloVps = soloGames.map((g) => g.final_vp);
  const soloWinVps = soloGames.filter((g) => g.outcome === 'Victoria').map((g) => g.final_vp);
  const prevSoloSessions = baseline?.playtestsArchive?.sessions ?? [];
  const prevSoloAllGames = prevSoloSessions.flatMap((s) => s.games);
  const hasPrev1J = prevSoloAllGames.length > 0;
  const prev1JSurv = hasPrev1J ? pct(prevSoloAllGames.filter((g) => g.outcome === 'Victoria').length, prevSoloAllGames.length) : null;
  const prev1JVp = hasPrev1J ? avg(prevSoloAllGames.map((g) => g.final_vp)) : null;
  const prev1JTide = hasPrev1J ? avg(prevSoloAllGames.map((g) => g.max_tide)) : null;
  const prev1JFloods = hasPrev1J ? avg(prevSoloAllGames.map((g) => g.total_floods)) : null;
  const prev1JCols = hasPrev1J ? avg(prevSoloAllGames.map((g) => g.collapses)) : null;

  const cur1JSurv = pct(soloWins, soloGames.length);
  const cur1JVp = avg(soloVps);
  const cur1JTide = avg(soloGames.map((g) => g.max_tide));
  const cur1JFloods = avg(soloGames.map((g) => g.total_floods));
  const cur1JCols = avg(soloGames.map((g) => g.collapses));

  tableSummary.push({
    mesa: '1J',
    jugadores: 1,
    nodos_tablero: OFFICIAL_V091_SLOTS[1].totalNodes,
    partidas: soloGames.length,
    asientos_totales: soloGames.length,
    victorias: soloWins,
    supervivencia_pct: cur1JSurv,
    vp_prom: cur1JVp,
    vp_victoria_prom: avg(soloWinVps),
    vp_min: soloVps.length ? Math.min(...soloVps) : 0,
    vp_max: soloVps.length ? Math.max(...soloVps) : 0,
    marea_max_prom: cur1JTide,
    inundaciones_prom: cur1JFloods,
    colapsos_prom: cur1JCols,
    turnos_muertos_prom: avg(soloGames.map((g) => g.dead_turns)),
    desperdicio_tope10_prom: 0,
    conversiones_2a1_prom: 0,
    derrotas_4inund: soloGames.filter((g) => g.defeat_reason.includes('4')).length,
    derrotas_7inund_o_2col: soloGames.filter((g) => g.defeat_reason.toLowerCase().includes('colapso')).length,
    derrotas_marea: soloGames.filter((g) => g.defeat_reason.toLowerCase().includes('marea')).length,
    tiene_baseline: hasPrev1J ? 'Sí' : 'No',
    prev_partidas: hasPrev1J ? prevSoloAllGames.length : null,
    prev_supervivencia_pct: prev1JSurv,
    delta_supervivencia_pp: prev1JSurv !== null ? roundDiff(cur1JSurv, prev1JSurv) : null,
    prev_vp_prom: prev1JVp,
    delta_vp: prev1JVp !== null ? roundDiff(cur1JVp, prev1JVp) : null,
    prev_marea_max_prom: prev1JTide,
    delta_marea_max: prev1JTide !== null ? roundDiff(cur1JTide, prev1JTide) : null,
    prev_inundaciones_prom: prev1JFloods,
    delta_inundaciones: prev1JFloods !== null ? roundDiff(cur1JFloods, prev1JFloods) : null,
    prev_colapsos_prom: prev1JCols,
    delta_colapsos: prev1JCols !== null ? roundDiff(cur1JCols, prev1JCols) : null,
    nota: '25× 1.0 Base + 25× 2.0 Normal + 25× Maestro + 25× Leyenda vs S01–S04 previos (n=120).',
  });

  // 2J–5J rows vs personas_estudio.json
  const prevMpRows = baseline?.personasStudy?.multiplayerRows ?? [];
  for (const playerCount of [2, 3, 4, 5] as const) {
    const bucket = tableRecordsBySize[playerCount];
    const prevForSize = prevMpRows.filter((r) => r.jugadores_mesa === playerCount);
    const prevTables = new Map<string, { outcome: string; floods: number; cols: number; maxTide: number }>();
    for (const r of prevForSize) {
      if (!prevTables.has(r.mesa_id)) {
        prevTables.set(r.mesa_id, {
          outcome: r.resultado_mesa,
          floods: r.inundaciones_mesa,
          cols: r.colapsos_mesa,
          maxTide: r.marea_max,
        });
      }
    }
    const hasPrev = prevTables.size > 0;
    const prevSurv = hasPrev
      ? pct([...prevTables.values()].filter((t) => t.outcome === 'Victoria').length, prevTables.size)
      : null;
    const prevVp = hasPrev ? avg(prevForSize.map((r) => r.vp_final)) : null;
    const prevTide = hasPrev ? avg([...prevTables.values()].map((t) => t.maxTide)) : null;
    const prevFloods = hasPrev ? avg([...prevTables.values()].map((t) => t.floods)) : null;
    const prevCols = hasPrev ? avg([...prevTables.values()].map((t) => t.cols)) : null;

    const curSurv = pct(bucket.wins, gamesPerSize);
    const curVp = avg(bucket.vps);
    const curTide = avg(bucket.maxTides);
    const curFloods = avg(bucket.floods);
    const curCols = avg(bucket.collapses);

    tableSummary.push({
      mesa: `${playerCount}J` as '2J' | '3J' | '4J' | '5J',
      jugadores: playerCount,
      nodos_tablero: OFFICIAL_V091_SLOTS[playerCount].totalNodes,
      partidas: gamesPerSize,
      asientos_totales: gamesPerSize * playerCount,
      victorias: bucket.wins,
      supervivencia_pct: curSurv,
      vp_prom: curVp,
      vp_victoria_prom: avg(bucket.winVps),
      vp_min: Math.min(...bucket.vps),
      vp_max: Math.max(...bucket.vps),
      marea_max_prom: curTide,
      inundaciones_prom: curFloods,
      colapsos_prom: curCols,
      turnos_muertos_prom: avg(bucket.deadTurns),
      desperdicio_tope10_prom: avg(bucket.overflows),
      conversiones_2a1_prom: avg(bucket.convs),
      derrotas_4inund: bucket.loss4f,
      derrotas_7inund_o_2col: bucket.loss7f,
      derrotas_marea: 0,
      tiene_baseline: hasPrev ? 'Sí' : 'No',
      prev_partidas: hasPrev ? prevTables.size : null,
      prev_supervivencia_pct: prevSurv,
      delta_supervivencia_pp: prevSurv !== null ? roundDiff(curSurv, prevSurv) : null,
      prev_vp_prom: prevVp,
      delta_vp: prevVp !== null ? roundDiff(curVp, prevVp) : null,
      prev_marea_max_prom: prevTide,
      delta_marea_max: prevTide !== null ? roundDiff(curTide, prevTide) : null,
      prev_inundaciones_prom: prevFloods,
      delta_inundaciones: prevFloods !== null ? roundDiff(curFloods, prevFloods) : null,
      prev_colapsos_prom: prevCols,
      delta_colapsos: prevCols !== null ? roundDiff(curCols, prevCols) : null,
      nota:
        playerCount === 5
          ? 'Primera línea base oficial 5J (30 casillas, +1 estacional, mitigación tramo 5J).'
          : `Casillas oficiales v0.9.1 (${OFFICIAL_V091_SLOTS[playerCount].totalNodes} nodos) + Fundidores rebalanceado.`,
    });
  }

  // ---- 4. Guild Balance (2J–5J) ----
  const guildBalance: GuildBalanceRow[] = GUILDS.map((g) => {
    const rows = multiplayerSeats.filter((r) => r.guild_id === g.id);
    const rows5 = rows.filter((r) => r.jugadores_mesa === 5);
    return {
      guild_id: g.id,
      guild_name: g.name,
      asientos_2a5j: rows.length,
      vp_prom: avg(rows.map((r) => r.vp_final)),
      delta_vp_vs_mesa: avg(rows.map((r) => r.delta_vp_vs_mesa)),
      tasa_primero_pct: pct(rows.filter((r) => r.gano_mesa_vp === 'Sí').length, rows.length),
      vp_2j: avg(rows.filter((r) => r.jugadores_mesa === 2).map((r) => r.vp_final)),
      vp_3j: avg(rows.filter((r) => r.jugadores_mesa === 3).map((r) => r.vp_final)),
      vp_4j: avg(rows.filter((r) => r.jugadores_mesa === 4).map((r) => r.vp_final)),
      vp_5j: avg(rows5.map((r) => r.vp_final)),
      tasa_primero_5j_pct: pct(rows5.filter((r) => r.gano_mesa_vp === 'Sí').length, rows5.length),
      sede_usos_prom: avg(rows.map((r) => r.usos_sede)),
      defensa_publica_prom: avg(rows.map((r) => r.acciones_defensa_publica)),
      planos_prom: avg(rows.map((r) => r.planos_tomados)),
    };
  });

  // ---- 5. Persona Summary (2J–5J) ----
  const personaSummary: PersonaV091Row[] = PERSONA_PROFILES.map((p) => {
    const rows = multiplayerSeats.filter((r) => r.persona_id === p.id);
    return {
      persona_id: p.id,
      persona_nombre: p.nombre,
      asientos_2a5j: rows.length,
      supervivencia_mesa_pct: pct(rows.filter((r) => r.resultado_mesa === 'Victoria').length, rows.length),
      gano_vp_pct: pct(rows.filter((r) => r.gano_mesa_vp === 'Sí').length, rows.length),
      vp_prom: avg(rows.map((r) => r.vp_final)),
      delta_vp_vs_mesa: avg(rows.map((r) => r.delta_vp_vs_mesa)),
      aporte_publico_pct: avg(rows.map((r) => r.aporte_publico_pct_mesa)),
      brecha_freerider: avg(rows.map((r) => r.brecha_freerider)),
      conversiones_2a1_prom: avg(rows.map((r) => r.conversiones_2a1)),
      desperdicio_tope10_prom: avg(rows.map((r) => r.desperdicio_tope10)),
    };
  });

  // ---- 6. Highlights ----
  const sortedGuilds = [...guildBalance].sort((a, b) => b.vp_prom - a.vp_prom);
  const spreadVp = roundDiff(sortedGuilds[0].vp_prom, sortedGuilds[sortedGuilds.length - 1].vp_prom);
  const fundidores = guildBalance.find((g) => g.guild_id === 'fundidores');
  const row5j = tableSummary.find((r) => r.mesa === '5J')!;
  const row2j = tableSummary.find((r) => r.mesa === '2J')!;

  const highlights: PlaytestV091Payload['highlights'] = [
    {
      label: 'Primera línea base 5J',
      detail: `${row5j.supervivencia_pct}% supervivencia (${row5j.victorias}/${row5j.partidas}), ${row5j.vp_prom} VP prom., ${row5j.inundaciones_prom} 🌊 y ${row5j.colapsos_prom} colapsos.`,
      tone: row5j.supervivencia_pct >= 80 ? 'emerald' : 'amber',
    },
    {
      label: 'Balance de gremios (2J–5J)',
      detail: `Brecha total de ${spreadVp} VP (${sortedGuilds[0].guild_name} ${sortedGuilds[0].vp_prom} vs ${sortedGuilds[sortedGuilds.length - 1].guild_name} ${sortedGuilds[sortedGuilds.length - 1].vp_prom}). Fundidores: ${fundidores?.vp_prom ?? 0} VP (${fundidores?.tasa_primero_pct ?? 0}% 1.º).`,
      tone: spreadVp <= 6 ? 'emerald' : 'amber',
    },
    {
      label: 'Tensión 2J con casillas exactas v0.9.1',
      detail: `${row2j.supervivencia_pct}% supervivencia (Δ ${row2j.delta_supervivencia_pp !== null ? `${row2j.delta_supervivencia_pp > 0 ? '+' : ''}${row2j.delta_supervivencia_pp} pp` : 's/d'} vs anterior), ${row2j.inundaciones_prom} 🌊 prom.`,
      tone: 'cyan',
    },
  ];

  return {
    schemaVersion: '1.0',
    rulesVersion: 'v0.9.1',
    updatedAt: new Date().toISOString(),
    config: { gamesPerSize, seed: config.seed },
    totals: {
      totalGames: soloGames.length + gamesPerSize * 4,
      soloGames: soloGames.length,
      multiplayerTables: gamesPerSize * 4,
      multiplayerSeats: multiplayerSeats.length,
      totalParticipations: soloGames.length + multiplayerSeats.length,
    },
    tableSummary,
    soloCohorts,
    guildBalance,
    personaSummary,
    soloGames,
    multiplayerSeats,
    highlights,
  };
}
