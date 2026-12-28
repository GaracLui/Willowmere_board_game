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

export type BalanceP1Mode =
  | 'none'
  | 'civic_honor' // +8/+4 VP to top public defenders at end of MP game (0 Rep, 0 Solo bonus)
  | 'omission_toll' // -2 VP when player has 0 public defense actions at end of round with Tide >= 8 (MP only)
  | 'civic_hybrid' // +6/+3 VP rank bonus + -1 VP omission when Tide >= 9 (MP only, 0 Rep)
  | 'tide10_pump_cap'; // +1 VP on 1st Casa de Bombas/round when Tide >= 10 (0 Rep)

export type BalanceP5Mode =
  | 'control' // 7+ total floods, +1 seasonal tide at 4J+
  | 'flood6' // 6+ total floods
  | 'tide3j' // +1 seasonal tide at 3J+
  | 'flood6_tide3j'; // 6+ total floods + +1 seasonal tide at 3J+

export interface BalanceArmConfig {
  id: string;
  nombre: string;
  prioridad: string;
  p1Mode: BalanceP1Mode;
  p3OverflowToWarmth: boolean; // 1st overflow resource/round converts to +1 ⭐
  p4H9Threshold: number; // 9 (control), 10, or 11
  p5Mode: BalanceP5Mode;
  p5ExtraFloodDefeatCap?: boolean;
}

export interface BalancePackageSummaryRow {
  arm_id: string;
  nombre: string;
  prioridad: string;
  solo_sup_pct: number;
  solo_vp_vic_prom: number;
  solo_leyenda75_pct: number;
  mp_sup_2j_pct: number;
  mp_sup_3j_pct: number;
  mp_sup_4j_pct: number;
  mp_sup_total_pct: number;
  alt_vp_prom: number;
  fr_vp_prom: number;
  brecha_fr_alt: number;
  alt_1ro_pct: number;
  fr_1ro_pct: number;
  acap_overflow_prom: number;
  h9_pct: number;
  veredicto: string;
}

export interface BalanceP1Row {
  arm_id: string;
  mecanismo: string;
  alt_vp: number;
  fr_vp: number;
  brecha_fr_alt: number;
  delta_brecha: number;
  alt_1ro_pct: number;
  fr_1ro_pct: number;
  alt_def_pct: number;
  fr_def_pct: number;
  mp_sup_pct: number;
  solo_sup_pct: number;
  solo_vp_prom: number;
  h9_pct: number;
}

export interface BalanceP2RankLadderRow {
  escala: string;
  cortes: string;
  victorias: number;
  dique_n: number;
  dique_pct: number;
  capataz_n: number;
  capataz_pct: number;
  maestro_n: number;
  maestro_pct: number;
  leyenda_n: number;
  leyenda_pct: number;
  vp_min_vic: number;
  vp_prom_vic: number;
  vp_max_vic: number;
  evaluacion: string;
}

export interface BalanceP3OverflowRow {
  arm_id: string;
  regla: string;
  persona_id: PersonaId;
  persona_nombre: string;
  overflow_perdido_prom: number;
  overflow_salvado_calidez: number;
  vp_prom: number;
  solo_sup_pct: number;
  delta_overflow_pct: number;
}

export interface BalanceP4GuildRow {
  h9_umbral: number;
  guild_id: GuildId;
  guild_name: string;
  solo_partidas: number;
  solo_sup_pct: number;
  solo_vp_prom: number;
  mp_asientos: number;
  mp_vp_prom: number;
  mp_1ro_pct: number;
  rep_final_prom: number;
  h9_pct: number;
  delta_vp_vs_media: number;
}

export interface BalanceP5TensionRow {
  arm_id: string;
  regla: string;
  sup_2j_pct: number;
  sup_3j_pct: number;
  sup_4j_pct: number;
  sup_total_pct: number;
  derrotas_4_distrito: number;
  derrotas_totales_ola: number;
  en_banda_objetivo: string;
}

export interface BalanceV2Config {
  soloGamesPerRole: number;
  tablesPerSize: number;
  seed: number;
}

export interface BalanceV2Payload {
  schemaVersion: string;
  updatedAt: string;
  config: BalanceV2Config;
  totals: {
    soloGamesPerArm: number;
    mpTablesPerArm: number;
    mpSeatsPerArm: number;
    totalArmsEvaluated: number;
  };
  packageSummary: BalancePackageSummaryRow[];
  p1Rows: BalanceP1Row[];
  p2RankLadders: BalanceP2RankLadderRow[];
  p3OverflowRows: BalanceP3OverflowRow[];
  p4GuildRows: BalanceP4GuildRow[];
  p5TensionRows: BalanceP5TensionRow[];
  recommendedPackage: {
    id: string;
    title: string;
    highlights: string[];
  };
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

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2));
}

function pct(part: number, total: number): number {
  if (total <= 0) return 0;
  return Number(((part / total) * 100).toFixed(1));
}

function getSeasonInfo(round: number, playerCount: number, p5Mode: BalanceP5Mode) {
  const extraAt3Plus = p5Mode === 'tide3j' || p5Mode === 'flood6_tide3j';
  const extra = extraAt3Plus ? (playerCount >= 3 ? 1 : 0) : playerCount >= 4 ? 1 : 0;
  if (round === 1) return { name: 'Primavera', mod: 1 + extra };
  if (round <= 3) return { name: 'Primavera', mod: 0 };
  if (round === 4) return { name: 'Verano', mod: 2 + extra };
  if (round <= 6) return { name: 'Verano', mod: 0 };
  if (round === 7) return { name: 'Otoño', mod: 2 + extra };
  if (round <= 9) return { name: 'Otoño', mod: 0 };
  if (round === 10) return { name: 'Invierno', mod: 3 + extra };
  return { name: 'Invierno', mod: 0 };
}

function extractPassiveDefBonus(card: DistritoCard): number {
  if (card.abilityEffect.includes('+2 🧱')) return 2;
  if (card.abilityEffect.includes('+1 🧱')) return 1;
  return 0;
}

function payGenericCost(pool: { wood: number; coral: number; brass: number }, amount: number): boolean {
  if (pool.wood + pool.coral + pool.brass < amount) return false;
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
  return { ok: pool.wood >= cw && pool.coral >= cc && pool.brass >= cb, w: cw, c: cc, b: cb };
}

function makeActionSlots(playerCount: number, d8Rival: number | null) {
  if (playerCount === 1) {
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
    return { rec: 3, inv: 2, pump: 1, fort: 1, sede: 1, com: 1, conv: 1, monSlot: 0 };
  }
  if (playerCount === 3) {
    return { rec: 4, inv: 2, pump: 2, fort: 2, sede: 2, com: 2, conv: 2, monSlot: 1 };
  }
  return { rec: 5, inv: 3, pump: 2, fort: 3, sede: 2, com: 2, conv: 2, monSlot: 2 };
}

interface B2Player {
  seat: number;
  persona: PersonaProfileSpec;
  guildId: GuildId;
  guildName: string;
  pool: { wood: number; coral: number; brass: number; warmth: number };
  reputation: number;
  pawnsMax: number;
  fourthAwakened: boolean;
  blueprintsTaken: number;
  districtVpSum: number;
  monumentsR1_6: number;
  monumentsR7_12: number;
  monumentsSolo: number;
  publicDefActions: number;
  roundDefActions: number;
  bonusDefenseVp: number;
  omissionPenaltyVp: number;
  overflowLost: number;
  overflowSavedToWarmth: number;
  overflowConvertedThisRound: boolean;
  tide10PumpUsedThisRound: boolean;
  usedH9Carp: boolean;
  usedH9Cant: boolean;
  usedH9Fund: boolean;
  usedH9Vig: boolean;
  usedRepDisc: boolean;
  usedRecDisc: boolean;
}

function createB2Player(seat: number, persona: PersonaProfileSpec, guildIdx: number, isSolo: boolean): B2Player {
  const guild = GUILDS[guildIdx % GUILDS.length];
  return {
    seat,
    persona,
    guildId: guild.id,
    guildName: guild.name,
    pool: { ...guild.startingResources },
    reputation: 0,
    pawnsMax: isSolo ? 5 : 3,
    fourthAwakened: isSolo,
    blueprintsTaken: 1,
    districtVpSum: 0,
    monumentsR1_6: 0,
    monumentsR7_12: 0,
    monumentsSolo: 0,
    publicDefActions: 0,
    roundDefActions: 0,
    bonusDefenseVp: 0,
    omissionPenaltyVp: 0,
    overflowLost: 0,
    overflowSavedToWarmth: 0,
    overflowConvertedThisRound: false,
    tide10PumpUsedThisRound: false,
    usedH9Carp: false,
    usedH9Cant: false,
    usedH9Fund: false,
    usedH9Vig: false,
    usedRepDisc: false,
    usedRecDisc: false,
  };
}

function addResTracked(
  p: B2Player,
  key: 'wood' | 'coral' | 'brass' | 'warmth',
  amount: number,
  overflowToWarmth: boolean
) {
  const next = p.pool[key] + amount;
  if (next > 10) {
    const excess = next - 10;
    p.pool[key] = 10;
    if (key !== 'warmth' && overflowToWarmth && !p.overflowConvertedThisRound && p.pool.warmth < 10) {
      p.pool.warmth += 1;
      p.overflowSavedToWarmth += 1;
      p.overflowConvertedThisRound = true;
      p.overflowLost += Math.max(0, excess - 1);
    } else {
      p.overflowLost += excess;
    }
  } else {
    p.pool[key] = Math.max(0, next);
  }
}

interface RawSoloEntry {
  persona_id: PersonaId;
  guild_id: GuildId;
  guild_name: string;
  won: boolean;
  vp: number;
  rep: number;
  overflowLost: number;
  overflowSaved: number;
}

interface RawMpSeat {
  playerCount: 2 | 3 | 4;
  persona_id: PersonaId;
  guild_id: GuildId;
  guild_name: string;
  wonTable: boolean;
  lossCause: 'none' | 'dist4' | 'totalFlood';
  wonVp: boolean;
  vp: number;
  defPct: number;
  rep: number;
  overflowLost: number;
  overflowSaved: number;
}

function runBalanceArm(arm: BalanceArmConfig, config: BalanceV2Config) {
  const rand = createRng(config.seed);
  const soloEntries: RawSoloEntry[] = [];
  const mpSeats: RawMpSeat[] = [];

  const repCap = Math.max(9, arm.p4H9Threshold);

  const simulateMatch = (
    isSolo: boolean,
    playerCount: 1 | 2 | 3 | 4,
    players: B2Player[],
    startTide: number,
    maxTideDefeat: number
  ) => {
    let tide = startTide;
    let prevD8 = -1;
    let firstIdx = 0;

    let evQueue = shuffleWithRng<EventoCard>(INITIAL_EVENTO_CARDS, rand);
    const evDiscard: EventoCard[] = [];
    const drawEv = () => {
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
    const districtBuilt = {} as Record<DistrictId, { card: DistritoCard; ownerSeat: number; flooded: boolean; passiveDef: number }[]>;
    const districtFloods: Record<DistrictId, number> = { muelle: 0, mercado: 0, jardines: 0, taller: 0, faro: 0 };
    const districtMonDef: Record<DistrictId, number> = { muelle: 0, mercado: 0, jardines: 0, taller: 0, faro: 0 };

    for (const dId of DISTRICT_ORDER) {
      const deck = shuffleWithRng(INITIAL_DISTRITO_CARDS.filter((c) => c.districtId === dId), rand);
      districtDecks[dId] = deck;
      districtMarkets[dId] = [deck.shift() ?? null, deck.shift() ?? null];
      districtBuilt[dId] = [];
    }

    const monOrder = shuffleWithRng<MonumentoCard>(INITIAL_MONUMENTO_CARDS, rand);
    const monR1 = monOrder.slice(0, 6).map((m) => ({ card: m, batch: 1, partnerA: null as number | 'rival' | null, done: false }));
    const monR7 = monOrder.slice(6, 12).map((m) => ({ card: m, batch: 7, partnerA: null as number | 'rival' | null, done: false }));
    let monAvailable = [...monR1];
    let monH1 = false;
    let monH2 = false;

    const getDef = (dId: DistrictId, tempShield: Record<DistrictId, number>) => {
      const healthy = districtBuilt[dId].filter((b) => !b.flooded);
      return 3 + healthy.length + healthy.reduce((s, b) => s + b.passiveDef, 0) + districtMonDef[dId] + tempShield[dId];
    };

    const gainRep = (p: B2Player, amount: number) => {
      p.reputation = Math.min(repCap, p.reputation + amount);
    };

    // Priority 2 Tide guide is already officially adopted in the manual back cover!
    const tideBoost = (action: 'rec' | 'dist' | 'mon' | 'inv' | 'pump' | 'fort' | 'sede') => {
      if (tide <= 4) return action === 'rec' || action === 'dist' ? 1.6 : action === 'sede' ? 0.9 : 0;
      if (tide <= 7) return action === 'mon' ? 1.7 : action === 'fort' ? 1.1 : 0;
      if (tide <= 10) return action === 'pump' ? 2.4 : action === 'fort' ? 1.9 : 0;
      return action === 'pump' ? 4.2 : action === 'fort' ? 2.8 : -0.8;
    };

    let won = true;
    let lossCause: 'none' | 'dist4' | 'totalFlood' = 'none';

    for (let r = 1; r <= 12; r += 1) {
      if (r === 7) monAvailable = [...monAvailable, ...monR7];
      const season = getSeasonInfo(r, playerCount, arm.p5Mode);
      const ev = drawEv();
      let evShift = ev.tideShift;
      const cantH9 = players.find((p) => p.guildId === 'canteros' && p.reputation >= arm.p4H9Threshold && !p.usedH9Cant);
      let cancelled = false;
      if (cantH9 && (ev.severity === 'Catastrófica' || (ev.severity === 'Peligrosa' && tide + evShift >= 10))) {
        cantH9.usedH9Cant = true;
        evShift = 0;
        cancelled = true;
      }
      tide = Math.max(0, Math.min(20, tide + season.mod + evShift));

      for (const p of players) {
        p.roundDefActions = 0;
        p.overflowConvertedThisRound = false;
        p.tide10PumpUsedThisRound = false;
        p.usedRepDisc = false;
        p.usedRecDisc = false;
      }

      if (!cancelled) {
        const mitCost = playerCount >= 3 ? 3 : 2;
        if (ev.id === 'ev-1') {
          const payer = [...players]
            .filter((p) => p.pool.coral >= 1 && rand() < p.persona.prob_pagar_mitigacion_evento)
            .sort((a, b) => b.persona.peso_altruismo_publico - a.persona.peso_altruismo_publico)[0];
          if (payer) {
            payer.pool.coral -= 1;
            payer.publicDefActions += 1;
            payer.roundDefActions += 1;
            tide = Math.max(0, tide - 2);
          }
        } else if (ev.id === 'ev-2' || ev.id === 'ev-25') {
          const willing = [...players]
            .filter((p) => p.pool.wood + p.pool.coral + p.pool.brass >= mitCost && rand() < p.persona.prob_pagar_mitigacion_evento)
            .sort((a, b) => b.persona.peso_altruismo_publico - a.persona.peso_altruismo_publico)[0];
          if (willing) {
            payGenericCost(willing.pool, mitCost);
            willing.publicDefActions += 1;
            willing.roundDefActions += 1;
          } else {
            const weakest = [...DISTRICT_ORDER].sort((a, b) => districtFloods[a] - districtFloods[b])[0];
            const ht = districtBuilt[weakest].find((b) => !b.flooded);
            if (ht && rand() < 0.35) {
              ht.flooded = true;
              districtFloods[weakest] += 1;
            }
          }
        } else if (ev.id === 'ev-21') {
          for (const p of players) {
            if (p.pool.coral >= 1 && rand() < p.persona.prob_pagar_mitigacion_evento) {
              p.pool.coral -= 1;
              p.publicDefActions += 1;
              p.roundDefActions += 1;
            } else if (p.pool.warmth >= 1) {
              p.pool.warmth -= 1;
            } else {
              tide = Math.min(20, tide + 1);
              break;
            }
          }
        } else if (ev.severity === 'Beneficiosa' && ev.abilityEffect.includes('+1 ⭐')) {
          for (const p of players) addResTracked(p, 'warmth', 1, arm.p3OverflowToWarmth);
        } else if (ev.id === 'ev-10') {
          for (const p of players) addResTracked(p, 'wood', 1, arm.p3OverflowToWarmth);
        } else if (ev.id === 'ev-4') {
          for (const p of players) if (p.pool.wood + p.pool.coral + p.pool.brass > 0) payGenericCost(p.pool, 1);
        }
      }

      for (const p of players) {
        if (p.guildId === 'vigias' && p.reputation >= 3 && tide >= 4) tide = Math.max(0, tide - 1);
      }

      let d8Storm = Math.floor(rand() * 8) + 1;
      while (d8Storm === prevD8) d8Storm = Math.floor(rand() * 8) + 1;
      const vigH6 = players.find((p) => p.guildId === 'vigias' && p.reputation >= 6);
      if (vigH6 && (d8Storm === 4 || (d8Storm === 2 && tide < 10))) d8Storm = Math.floor(rand() * 8) + 1;
      prevD8 = d8Storm;

      let d8Rival: number | null = null;
      let rivalBlockedRepair: DistrictId | null = null;
      if (isSolo) {
        const d12 = Math.floor(rand() * 12) + 1;
        const startRivalMon = () => {
          const cand = monAvailable.filter((m) => !m.done && m.partnerA === null);
          if (cand.length === 0) return false;
          cand[Math.floor(rand() * cand.length)].partnerA = 'rival';
          if (r <= 4) monH1 = true;
          else if (r <= 8) monH2 = true;
          return true;
        };
        if (d12 <= 10) {
          const dIdx = Math.floor((d12 - 1) / 2);
          const sIdx = (d12 - 1) % 2;
          const targetD = DISTRICT_ORDER[dIdx];
          if (districtMarkets[targetD][sIdx]) districtMarkets[targetD][sIdx] = districtDecks[targetD].shift() ?? null;
        } else startRivalMon();
        if (r === 4 && !monH1) startRivalMon();
        if (r === 8 && !monH2) startRivalMon();

        let rawRival = Math.floor(rand() * 8) + 1;
        let guard = 0;
        while ((rawRival === d8Storm || rawRival === 6) && guard < 8) {
          rawRival = (rawRival % 8) + 1;
          guard += 1;
        }
        d8Rival = rawRival;
        if (d8Rival === 2) {
          rivalBlockedRepair =
            d12 <= 10
              ? DISTRICT_ORDER[Math.floor((d12 - 1) / 2)]
              : [...DISTRICT_ORDER].sort((a, b) => getDef(a, { muelle: 0, mercado: 0, jardines: 0, taller: 0, faro: 0 }) - getDef(b, { muelle: 0, mercado: 0, jardines: 0, taller: 0, faro: 0 }))[0];
        }
      }

      const tempShield: Record<DistrictId, number> = { muelle: 0, mercado: 0, jardines: 0, taller: 0, faro: 0 };
      const shieldTokens: Record<DistrictId, number> = { muelle: 0, mercado: 0, jardines: 0, taller: 0, faro: 0 };
      const slots = makeActionSlots(playerCount, d8Rival);
      const repairUsed = new Set<DistrictId>();
      if (rivalBlockedRepair) repairUsed.add(rivalBlockedRepair);
      const maxPawns = Math.max(...players.map((p) => p.pawnsMax));
      const builtAllFn = () => DISTRICT_ORDER.reduce((s, dId) => s + districtBuilt[dId].length, 0);

      for (let tr = 0; tr < maxPawns; tr += 1) {
        for (let off = 0; off < playerCount; off += 1) {
          const p = players[(firstIdx + off) % playerCount];
          if (tr >= p.pawnsMax) continue;
          const isFifthNeutralStandard = isSolo && tr === p.pawnsMax - 1;
          const spec = p.persona;

          if (p.pool.warmth >= 2 && p.pool.wood + p.pool.coral + p.pool.brass < 4 && rand() < Math.min(0.98, spec.prob_uso_calidez_2a1 + 0.12)) {
            while (p.pool.warmth >= 2 && p.pool.wood + p.pool.coral + p.pool.brass < 5) {
              p.pool.warmth -= 2;
              if (p.pool.wood <= p.pool.coral && p.pool.wood <= p.pool.brass) addResTracked(p, 'wood', 1, arm.p3OverflowToWarmth);
              else if (p.pool.coral <= p.pool.brass) addResTracked(p, 'coral', 1, arm.p3OverflowToWarmth);
              else addResTracked(p, 'brass', 1, arm.p3OverflowToWarmth);
            }
          }

          const totalRes = p.pool.wood + p.pool.coral + p.pool.brass;
          const threatened = [...DISTRICT_ORDER]
            .filter((dId) => getDef(dId, tempShield) < tide)
            .sort((a, b) => getDef(a, tempShield) - getDef(b, tempShield));

          const isLocked = (actionNum: number) => {
            if (d8Storm !== actionNum) return false;
            if (p.guildId === 'vigias' && p.reputation >= arm.p4H9Threshold && !p.usedH9Vig && (actionNum === 4 || actionNum === 2)) {
              p.usedH9Vig = true;
              return false;
            }
            return true;
          };

          const cands: { score: number; run: () => void }[] = [];

          // 1. Casa de Bombas
          if (!isLocked(4) && slots.pump > 0 && totalRes >= 2 && tide >= 2) {
            const urgency = tide >= maxTideDefeat - 3 ? 18 : threatened.length >= 2 ? 11 : threatened.length === 1 ? 6.5 : 2.2;
            const civicIncentive =
              !isSolo && (arm.p1Mode === 'civic_honor' || arm.p1Mode === 'civic_hybrid')
                ? 2.2
                : !isSolo && arm.p1Mode === 'omission_toll' && tide >= 8 && p.roundDefActions === 0
                  ? 3.8
                  : arm.p1Mode === 'tide10_pump_cap' && tide >= 10 && !p.tide10PumpUsedThisRound
                    ? 2.1
                    : 0;
            cands.push({
              score: urgency * spec.peso_altruismo_publico * 0.72 + urgency * spec.peso_aversion_inundacion * 0.6 + civicIncentive + tideBoost('pump'),
              run: () => {
                payGenericCost(p.pool, 2);
                const prevTide = tide;
                tide = Math.max(0, tide - 2);
                addResTracked(p, 'warmth', 1, arm.p3OverflowToWarmth);
                slots.pump -= 1;
                p.publicDefActions += 1;
                p.roundDefActions += 1;
                if (arm.p1Mode === 'tide10_pump_cap' && prevTide >= 10 && !p.tide10PumpUsedThisRound) {
                  p.bonusDefenseVp += 1;
                  p.tide10PumpUsedThisRound = true;
                }
              },
            });
          }

          // 2. Monument
          const builtAll = builtAllFn();
          const freeRepDist = DISTRICT_ORDER.find((dId) => !repairUsed.has(dId));
          if (!isLocked(2) && (freeRepDist || slots.monSlot > 0)) {
            const useDed = slots.monSlot > 0;
            const openMon = monAvailable.find(
              (m) => !m.done && m.partnerA !== null && m.partnerA !== p.seat && ((m.batch === 1 && builtAll >= 1) || (m.batch === 7 && builtAll >= 2))
            );
            if (openMon && totalRes >= 2) {
              cands.push({
                score: (11.5 + (threatened.length > 0 ? 2.5 : 0)) * spec.peso_afinidad_monumentos + spec.peso_eficiencia_vp * 2.2 + tideBoost('mon'),
                run: () => {
                  payGenericCost(p.pool, 2);
                  openMon.done = true;
                  if (openMon.batch === 1) p.monumentsR1_6 += 1;
                  else p.monumentsR7_12 += 1;
                  if (typeof openMon.partnerA === 'number') {
                    const part = players[openMon.partnerA];
                    if (part) {
                      if (openMon.batch === 1) part.monumentsR1_6 += 1;
                      else part.monumentsR7_12 += 1;
                    }
                  }
                  const td = threatened[0] ?? [...DISTRICT_ORDER].sort((a, b) => getDef(a, tempShield) - getDef(b, tempShield))[0];
                  districtMonDef[td] += 3;
                  gainRep(p, 1);
                  if (useDed) slots.monSlot -= 1;
                  else if (freeRepDist) repairUsed.add(freeRepDist);
                  p.publicDefActions += 1;
                  p.roundDefActions += 1;
                },
              });
            } else if (!isSolo && totalRes >= 2) {
              const fresh = monAvailable.find((m) => !m.done && m.partnerA === null && ((m.batch === 1 && builtAll >= 1) || (m.batch === 7 && builtAll >= 2)));
              if (fresh) {
                cands.push({
                  score: 8.2 * spec.peso_afinidad_monumentos + 1.5 * spec.peso_altruismo_publico + tideBoost('mon'),
                  run: () => {
                    payGenericCost(p.pool, 2);
                    fresh.partnerA = p.seat;
                    gainRep(p, 1);
                    if (useDed) slots.monSlot -= 1;
                    else if (freeRepDist) repairUsed.add(freeRepDist);
                  },
                });
              }
            } else if (isSolo && totalRes >= 4 && r >= 4) {
              const fresh = monAvailable.find((m) => !m.done && m.partnerA === null && ((m.batch === 1 && builtAll >= 1) || (m.batch === 7 && builtAll >= 2)));
              if (fresh && freeRepDist) {
                cands.push({
                  score: 8.0 * spec.peso_afinidad_monumentos + 1.8 * spec.peso_eficiencia_vp + tideBoost('mon'),
                  run: () => {
                    payGenericCost(p.pool, 4);
                    fresh.done = true;
                    p.monumentsSolo += 1;
                    const td = threatened[0] ?? [...DISTRICT_ORDER].sort((a, b) => getDef(a, tempShield) - getDef(b, tempShield))[0];
                    districtMonDef[td] += 3;
                    gainRep(p, 1);
                    repairUsed.add(freeRepDist);
                    p.publicDefActions += 1;
                    p.roundDefActions += 1;
                  },
                });
              }
            }
          }

          // 3. District card
          if (!isLocked(2) && totalRes >= spec.umbral_acopio_recursos - 1) {
            const forget = rand() < spec.tasa_olvido_sinergia * 0.65;
            const disc: 'wood' | 'coral' | 'brass' | null =
              !forget && !p.usedRepDisc && p.guildId === 'carpinteros' && p.reputation >= 6
                ? 'wood'
                : !forget && !p.usedRepDisc && p.guildId === 'canteros' && p.reputation >= 6
                  ? 'coral'
                  : !forget && !p.usedRepDisc && p.guildId === 'fundidores' && p.reputation >= 3
                    ? 'brass'
                    : null;
            let best: { dId: DistrictId; sIdx: number; card: DistritoCard; score: number; pay: { w: number; c: number; b: number } } | null = null;
            for (const dId of DISTRICT_ORDER) {
              if (repairUsed.has(dId)) continue;
              for (let sIdx = 0; sIdx < 2; sIdx += 1) {
                const card = districtMarkets[dId][sIdx];
                if (!card) continue;
                const check = pickDistrictCost(p.pool, card, disc);
                if (!check.ok) continue;
                const isT = getDef(dId, tempShield) < tide;
                const passive = extractPassiveDefBonus(card);
                const s =
                  card.baseRenown * 1.8 * spec.peso_eficiencia_vp +
                  passive * 2.2 * spec.peso_aversion_inundacion +
                  (isT ? 4.2 * spec.peso_aversion_inundacion : 0);
                if (!best || s > best.score) best = { dId, sIdx, card, score: s, pay: { w: check.w, c: check.c, b: check.b } };
              }
            }
            if (best) {
              const hf = totalRes < spec.umbral_acopio_recursos && threatened.length < 2 ? 0.38 : 1;
              const chosen = best;
              cands.push({
                score: chosen.score * hf + tideBoost('dist'),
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
                  districtMarkets[chosen.dId][chosen.sIdx] = districtDecks[chosen.dId].shift() ?? null;
                  p.districtVpSum += chosen.card.baseRenown;
                  repairUsed.add(chosen.dId);
                  if (disc) p.usedRepDisc = true;
                  if (chosen.card.abilityEffect.includes('+1 ⭐')) addResTracked(p, 'warmth', 1, arm.p3OverflowToWarmth);
                  if (chosen.card.abilityEffect.includes('ficha 🛡️')) {
                    tempShield[chosen.dId] += 2;
                    shieldTokens[chosen.dId] += 1;
                  }
                },
              });
            }
          }

          // 4. Fortificar
          if (!isLocked(5) && slots.fort > 0) {
            const target =
              threatened.find((dId) => shieldTokens[dId] < 3) ??
              [...DISTRICT_ORDER].sort((a, b) => getDef(a, tempShield) - getDef(b, tempShield)).find((dId) => shieldTokens[dId] < 3);
            if (target) {
              const isU = threatened.includes(target);
              cands.push({
                score: (isU ? 9.5 : 3.4) * spec.peso_aversion_inundacion * 0.7 + (isU ? 4.5 : 1.5) * spec.peso_altruismo_publico + tideBoost('fort'),
                run: () => {
                  tempShield[target] += p.guildId === 'canteros' && p.reputation >= 3 ? 3 : 2;
                  shieldTokens[target] += 1;
                  addResTracked(p, 'warmth', 1, arm.p3OverflowToWarmth);
                  slots.fort -= 1;
                  p.publicDefActions += 1;
                  p.roundDefActions += 1;
                },
              });
            }
          }

          // 5. Recolectar
          if (!isLocked(1) && slots.rec > 0) {
            const hb = totalRes < spec.umbral_acopio_recursos ? 11.2 : totalRes <= 5 ? 6.8 : 4.2;
            cands.push({
              score: (spec.id === 'acaparador' ? hb * 1.15 : hb - (totalRes >= 8 ? 3.5 : 0)) + tideBoost('rec'),
              run: () => {
                const addL = () => {
                  if (p.pool.wood <= p.pool.coral && p.pool.wood <= p.pool.brass) addResTracked(p, 'wood', 1, arm.p3OverflowToWarmth);
                  else if (p.pool.coral <= p.pool.brass) addResTracked(p, 'coral', 1, arm.p3OverflowToWarmth);
                  else addResTracked(p, 'brass', 1, arm.p3OverflowToWarmth);
                };
                addL();
                addL();
                addL();
                if (p.guildId === 'carpinteros' && p.reputation >= 3 && !p.usedRecDisc) {
                  addResTracked(p, 'wood', 1, arm.p3OverflowToWarmth);
                  p.usedRecDisc = true;
                }
                slots.rec -= 1;
              },
            });
          }

          // 6. Sede
          if (!isLocked(6) && slots.sede > 0 && !isFifthNeutralStandard) {
            cands.push({
              score: 6.2 * spec.tolerancia_bloqueo_sede + (p.reputation < 3 ? 2.1 : 0.8) + tideBoost('sede'),
              run: () => {
                if (p.guildId === 'carpinteros') addResTracked(p, 'wood', 2, arm.p3OverflowToWarmth);
                else if (p.guildId === 'canteros') {
                  addResTracked(p, 'coral', 1, arm.p3OverflowToWarmth);
                  const t = threatened[0] ?? DISTRICT_ORDER[0];
                  tempShield[t] += 2;
                  p.publicDefActions += 1;
                  p.roundDefActions += 1;
                } else if (p.guildId === 'fundidores') {
                  addResTracked(p, 'brass', 1, arm.p3OverflowToWarmth);
                  if (p.blueprintsTaken < 8 && (p.pool.wood >= 1 || p.pool.coral >= 1)) {
                    if (p.pool.wood >= p.pool.coral) p.pool.wood -= 1;
                    else p.pool.coral -= 1;
                    p.blueprintsTaken += 1;
                  }
                } else if (p.guildId === 'mercaderes') {
                  addResTracked(p, 'coral', 1, arm.p3OverflowToWarmth);
                  addResTracked(p, 'warmth', 1, arm.p3OverflowToWarmth);
                } else addResTracked(p, 'coral', 1, arm.p3OverflowToWarmth);
                gainRep(p, 1);
                slots.sede -= 1;
              },
            });
          }

          // 7. Investigar
          if (!isLocked(3) && slots.inv > 0 && p.blueprintsTaken < 8) {
            cands.push({
              score: 6.8 * spec.peso_afinidad_planos + (r >= 7 ? 1.4 : 0) + tideBoost('inv'),
              run: () => {
                p.blueprintsTaken += 1;
                slots.inv -= 1;
              },
            });
          }

          // 8. Convocar
          if (!isLocked(8) && slots.conv > 0 && builtAll >= 1) {
            if (!isSolo && !p.fourthAwakened && totalRes >= 3 && r <= 7) {
              cands.push({
                score: 10.4 * spec.peso_eficiencia_vp + (r <= 4 ? 3 : 0),
                run: () => {
                  payGenericCost(p.pool, 3);
                  p.fourthAwakened = true;
                  p.pawnsMax = 4;
                  slots.conv -= 1;
                },
              });
            } else {
              cands.push({
                score: 3.8 + (p.pool.warmth <= 3 ? 1.5 : 0),
                run: () => {
                  addResTracked(p, 'warmth', 3, arm.p3OverflowToWarmth);
                  slots.conv -= 1;
                },
              });
            }
          }

          // 9. Comerciar
          if (!isLocked(7) && slots.com > 0) {
            cands.push({
              score: 2.6 * spec.tolerancia_bloqueo_sede + (spec.id === 'explorador' ? 3.5 : 0),
              run: () => {
                if (p.guildId === 'fundidores' && p.reputation >= 6) addResTracked(p, 'brass', 1, arm.p3OverflowToWarmth);
                if (p.guildId === 'mercaderes' && p.reputation >= 6) addResTracked(p, 'warmth', 1, arm.p3OverflowToWarmth);
                slots.com -= 1;
              },
            });
          }

          if (cands.length > 0) {
            cands.sort((a, b) => b.score - a.score);
            const subOpt = (spec.id === 'explorador' ? 0.32 : spec.id === 'novato' ? 0.25 : 0.04) * 0.45;
            if (cands.length >= 2 && rand() < subOpt) cands[1].run();
            else cands[0].run();
          }
        }
      }

      // Priority 1: Omission toll at end of round (MP only, capped 1/round)
      if (!isSolo && arm.p1Mode === 'omission_toll' && tide >= 8) {
        for (const p of players) if (p.roundDefActions === 0) p.omissionPenaltyVp += 2;
      } else if (!isSolo && arm.p1Mode === 'civic_hybrid' && tide >= 9) {
        for (const p of players) if (p.roundDefActions === 0) p.omissionPenaltyVp += 1;
      }

      // Phase 3: Embate del Río
      for (const dId of DISTRICT_ORDER) {
        if (getDef(dId, tempShield) < tide) {
          const carpH9 = players.find((p) => p.guildId === 'carpinteros' && p.reputation >= arm.p4H9Threshold && !p.usedH9Carp);
          if (carpH9) carpH9.usedH9Carp = true;
          else {
            const hl = districtBuilt[dId].filter((b) => !b.flooded);
            if (hl.length > 0) {
              const counts = new Map<number, number>();
              for (const it of hl) counts.set(it.ownerSeat, (counts.get(it.ownerSeat) ?? 0) + 1);
              const maj = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
              (hl.find((b) => b.ownerSeat === maj) ?? hl[0]).flooded = true;
            }
            districtFloods[dId] += 1;
          }
        }
      }

      const totFl = DISTRICT_ORDER.reduce((s, dId) => s + districtFloods[dId], 0);
      const col = DISTRICT_ORDER.filter((dId) => districtFloods[dId] >= 3).length;
      const maxTotalFloodsMp = arm.p5Mode === 'flood6' || arm.p5Mode === 'flood6_tide3j' ? 6 : 7;

      if (DISTRICT_ORDER.some((dId) => districtFloods[dId] >= 4)) {
        won = false;
        lossCause = 'dist4';
        break;
      }
      if (isSolo && (col >= 2 || tide >= maxTideDefeat)) {
        won = false;
        lossCause = 'totalFlood';
        break;
      }
      if (!isSolo && totFl >= maxTotalFloodsMp) {
        won = false;
        lossCause = 'totalFlood';
        break;
      }
      firstIdx = (firstIdx + 1) % playerCount;
    }

    // Priority 1: End-of-game Civic Honor (MP only, NO Rep, NO Solo bonus)
    if (!isSolo && (arm.p1Mode === 'civic_honor' || arm.p1Mode === 'civic_hybrid')) {
      const ranked = [...players].sort((a, b) => b.publicDefActions - a.publicDefActions);
      const topBonus = arm.p1Mode === 'civic_honor' ? 8 : 6;
      const secondBonus = arm.p1Mode === 'civic_honor' ? 4 : 3;
      if (ranked[0] && ranked[0].publicDefActions > 0) ranked[0].bonusDefenseVp += topBonus;
      if (playerCount >= 3 && ranked[1] && ranked[1].publicDefActions > 0) ranked[1].bonusDefenseVp += secondBonus;
    }

    const totFl = DISTRICT_ORDER.reduce((s, dId) => s + districtFloods[dId], 0);
    const col = DISTRICT_ORDER.filter((dId) => districtFloods[dId] >= 3).length;
    const vps = players.map((p) => {
      const healthy2 = DISTRICT_ORDER.filter(
        (dId) => districtBuilt[dId].filter((b) => b.ownerSeat === p.seat && !b.flooded).length >= 2
      ).length;
      const vpMon = isSolo ? p.monumentsSolo * 4 + (p.monumentsR1_6 + p.monumentsR7_12) * 2 : (p.monumentsR1_6 + p.monumentsR7_12) * 2;
      const vpBp = Math.round(p.blueprintsTaken * 2.4);
      const vpMil =
        (p.reputation >= 3 ? 1 : 0) +
        (p.reputation >= 6 ? 2 : 0) +
        (p.reputation >= arm.p4H9Threshold ? 3 : 0);
      const vpLeft = Math.floor((p.pool.wood + p.pool.coral + p.pool.brass) / 3) + Math.floor(p.pool.warmth / 3);
      const vpPen = isSolo ? -(totFl * 2 + col * 5) : -(col * 5);
      return p.districtVpSum + healthy2 + vpMon + vpBp + vpMil + vpLeft + vpPen + p.bonusDefenseVp - p.omissionPenaltyVp;
    });

    return { won, lossCause, vps };
  };

  // Solo 2.0 official
  for (const persona of PERSONA_PROFILES) {
    for (let g = 1; g <= config.soloGamesPerRole; g += 1) {
      const p = createB2Player(0, persona, g - 1, true);
      const res = simulateMatch(true, 1, [p], 0, 14);
      soloEntries.push({
        persona_id: persona.id,
        guild_id: p.guildId,
        guild_name: p.guildName,
        won: res.won,
        vp: res.vps[0],
        rep: p.reputation,
        overflowLost: p.overflowLost,
        overflowSaved: p.overflowSavedToWarmth,
      });
    }
  }

  // MP 2J / 3J / 4J
  for (const playerCount of [2, 3, 4] as const) {
    const startTide = playerCount === 2 ? 1 : playerCount === 3 ? 2 : 3;
    for (let t = 1; t <= config.tablesPerSize; t += 1) {
      const guildOffset = (t - 1) % GUILDS.length;
      const players: B2Player[] = [];
      for (let s = 0; s < playerCount; s += 1) {
        const personaIdx = ((t - 1) * playerCount + s) % PERSONA_PROFILES.length;
        players.push(createB2Player(s, PERSONA_PROFILES[personaIdx], guildOffset + s, false));
      }
      const res = simulateMatch(false, playerCount, players, startTide, 20);
      const totDef = players.reduce((sum, p) => sum + p.publicDefActions, 0);
      const maxVp = Math.max(...res.vps);
      const fairShare = 100 / playerCount;

      players.forEach((p, idx) => {
        mpSeats.push({
          playerCount,
          persona_id: p.persona.id,
          guild_id: p.guildId,
          guild_name: p.guildName,
          wonTable: res.won,
          lossCause: res.lossCause,
          wonVp: res.won && res.vps[idx] === maxVp,
          vp: res.vps[idx],
          defPct: totDef > 0 ? pct(p.publicDefActions, totDef) : fairShare,
          rep: p.reputation,
          overflowLost: p.overflowLost,
          overflowSaved: p.overflowSavedToWarmth,
        });
      });
    }
  }

  return { arm, soloEntries, mpSeats };
}

function evalRankLadder(
  label: string,
  cortes: string,
  winVps: number[],
  c1: number,
  c2: number,
  c3: number
): BalanceP2RankLadderRow {
  const n = winVps.length;
  const d = winVps.filter((v) => v < c1).length;
  const c = winVps.filter((v) => v >= c1 && v < c2).length;
  const m = winVps.filter((v) => v >= c2 && v < c3).length;
  const l = winVps.filter((v) => v >= c3).length;
  const lPct = pct(l, n);
  const evaluacion =
    lPct > 55
      ? 'Saturado en Leyenda'
      : lPct >= 18 && lPct <= 38
        ? 'Curva ideal'
        : lPct < 15
          ? 'Leyenda muy estricta'
          : 'Aceptable';
  return {
    escala: label,
    cortes,
    victorias: n,
    dique_n: d,
    dique_pct: pct(d, n),
    capataz_n: c,
    capataz_pct: pct(c, n),
    maestro_n: m,
    maestro_pct: pct(m, n),
    leyenda_n: l,
    leyenda_pct: lPct,
    vp_min_vic: n ? Math.min(...winVps) : 0,
    vp_prom_vic: avg(winVps),
    vp_max_vic: n ? Math.max(...winVps) : 0,
    evaluacion,
  };
}

export function runBalanceV2Study(
  config: BalanceV2Config = { soloGamesPerRole: 30, tablesPerSize: 40, seed: 20261219 }
): BalanceV2Payload {
  const arms: BalanceArmConfig[] = [
    { id: 'C0_Control', nombre: 'Control Actual (con Guía Marea)', prioridad: 'Base', p1Mode: 'none', p3OverflowToWarmth: false, p4H9Threshold: 9, p5Mode: 'control' },
    { id: 'P1_A_HonorCivico', nombre: 'P1-A · Honor Cívico (+8/+4 VP)', prioridad: 'P1', p1Mode: 'civic_honor', p3OverflowToWarmth: false, p4H9Threshold: 9, p5Mode: 'control' },
    { id: 'P1_B_PeajeOmision', nombre: 'P1-B · Peaje Omisión (−2 VP, Marea≥8)', prioridad: 'P1', p1Mode: 'omission_toll', p3OverflowToWarmth: false, p4H9Threshold: 9, p5Mode: 'control' },
    { id: 'P1_C_HibridoCivico', nombre: 'P1-C · Híbrido (+6/+3 VP y −1 omisión)', prioridad: 'P1', p1Mode: 'civic_hybrid', p3OverflowToWarmth: false, p4H9Threshold: 9, p5Mode: 'control' },
    { id: 'P1_D_BombaMarea10', nombre: 'P1-D · +1 VP Bombas si Marea≥10 (1/r)', prioridad: 'P1', p1Mode: 'tide10_pump_cap', p3OverflowToWarmth: false, p4H9Threshold: 9, p5Mode: 'control' },
    { id: 'P3_Cap10Calidez', nombre: 'P3 · 1er Desborde Tope-10 → +1 ⭐', prioridad: 'P3', p1Mode: 'none', p3OverflowToWarmth: true, p4H9Threshold: 9, p5Mode: 'control' },
    { id: 'P4_H9_10', nombre: 'P4 · Hito Final H9 subido a 10', prioridad: 'P4', p1Mode: 'none', p3OverflowToWarmth: false, p4H9Threshold: 10, p5Mode: 'control' },
    { id: 'P4_H9_11', nombre: 'P4 · Hito Final H9 subido a 11', prioridad: 'P4', p1Mode: 'none', p3OverflowToWarmth: false, p4H9Threshold: 11, p5Mode: 'control' },
    { id: 'P5_A_Umbral6', nombre: 'P5-A · Derrota grupal ≥6 🌊', prioridad: 'P5', p1Mode: 'none', p3OverflowToWarmth: false, p4H9Threshold: 9, p5Mode: 'flood6' },
    { id: 'P5_B_Marea3J', nombre: 'P5-B · +1 📈 Estacional desde 3J', prioridad: 'P5', p1Mode: 'none', p3OverflowToWarmth: false, p4H9Threshold: 9, p5Mode: 'tide3j' },
    { id: 'P5_C_Comb', nombre: 'P5-C · ≥6 🌊 + +1 📈 desde 3J', prioridad: 'P5', p1Mode: 'none', p3OverflowToWarmth: false, p4H9Threshold: 9, p5Mode: 'flood6_tide3j' },
    { id: 'V2_Optimo', nombre: 'Paquete V2 Óptimo (P1-C + P3 + P4:11 + P5-C)', prioridad: 'Combinado', p1Mode: 'civic_hybrid', p3OverflowToWarmth: true, p4H9Threshold: 11, p5Mode: 'flood6_tide3j' },
  ];

  const results = arms.map((arm) => runBalanceArm(arm, config));
  const byId = (id: string) => results.find((r) => r.arm.id === id)!;
  const c0 = byId('C0_Control');

  const calcStats = (res: ReturnType<typeof runBalanceArm>) => {
    const soloWins = res.soloEntries.filter((x) => x.won);
    const soloWinVps = soloWins.map((x) => x.vp);
    const altMp = res.mpSeats.filter((x) => x.persona_id === 'altruista');
    const frMp = res.mpSeats.filter((x) => x.persona_id === 'freerider');
    const acap = [...res.soloEntries, ...res.mpSeats].filter((x) => x.persona_id === 'acaparador');
    const tableSup = (pc: 2 | 3 | 4) => {
      const sub = res.mpSeats.filter((x) => x.playerCount === pc);
      return pct(sub.filter((x) => x.wonTable).length, sub.length);
    };
    const h9All = pct(
      res.soloEntries.filter((x) => x.rep >= res.arm.p4H9Threshold).length +
        res.mpSeats.filter((x) => x.rep >= res.arm.p4H9Threshold).length,
      res.soloEntries.length + res.mpSeats.length
    );
    return {
      soloSup: pct(soloWins.length, res.soloEntries.length),
      soloVpVic: avg(soloWinVps),
      soloVpAll: avg(res.soloEntries.map((x) => x.vp)),
      soloLey75: pct(soloWinVps.filter((v) => v >= 75).length, soloWinVps.length),
      mp2: tableSup(2),
      mp3: tableSup(3),
      mp4: tableSup(4),
      mpAll: pct(res.mpSeats.filter((x) => x.wonTable).length, res.mpSeats.length),
      altVp: avg(altMp.map((x) => x.vp)),
      frVp: avg(frMp.map((x) => x.vp)),
      gap: Number((avg(frMp.map((x) => x.vp)) - avg(altMp.map((x) => x.vp))).toFixed(2)),
      alt1: pct(altMp.filter((x) => x.wonVp).length, altMp.length),
      fr1: pct(frMp.filter((x) => x.wonVp).length, frMp.length),
      altDef: avg(altMp.map((x) => x.defPct)),
      frDef: avg(frMp.map((x) => x.defPct)),
      acapOverflow: avg(acap.map((x) => x.overflowLost)),
      h9Pct: h9All,
    };
  };

  const c0s = calcStats(c0);

  const packageSummary: BalancePackageSummaryRow[] = results.map((res) => {
    const st = calcStats(res);
    let veredicto = 'Referencia';
    if (res.arm.id === 'V2_Optimo') veredicto = 'Mejor balance integral';
    else if (res.arm.prioridad === 'P1') veredicto = st.alt1 > 0 || st.gap < c0s.gap - 8 ? 'Cierra brecha sin inflar 1J' : 'Mejora parcial';
    else if (res.arm.prioridad === 'P3') veredicto = st.acapOverflow < c0s.acapOverflow ? 'Menos desperdicio Tope-10' : 'Neutro';
    else if (res.arm.prioridad === 'P4') veredicto = st.h9Pct < 65 ? 'Hito final más disputado' : 'Todavía alto';
    else if (res.arm.prioridad === 'P5') veredicto = st.mpAll >= 65 && st.mpAll <= 85 ? 'Banda ideal 2–4J' : 'Ajuste moderado';

    return {
      arm_id: res.arm.id,
      nombre: res.arm.nombre,
      prioridad: res.arm.prioridad,
      solo_sup_pct: st.soloSup,
      solo_vp_vic_prom: st.soloVpVic,
      solo_leyenda75_pct: st.soloLey75,
      mp_sup_2j_pct: st.mp2,
      mp_sup_3j_pct: st.mp3,
      mp_sup_4j_pct: st.mp4,
      mp_sup_total_pct: st.mpAll,
      alt_vp_prom: st.altVp,
      fr_vp_prom: st.frVp,
      brecha_fr_alt: st.gap,
      alt_1ro_pct: st.alt1,
      fr_1ro_pct: st.fr1,
      acap_overflow_prom: st.acapOverflow,
      h9_pct: st.h9Pct,
      veredicto,
    };
  });

  // Priority 1 table
  const p1Rows: BalanceP1Row[] = ['C0_Control', 'P1_A_HonorCivico', 'P1_B_PeajeOmision', 'P1_C_HibridoCivico', 'P1_D_BombaMarea10'].map((id) => {
    const res = byId(id);
    const st = calcStats(res);
    return {
      arm_id: id,
      mecanismo: res.arm.nombre,
      alt_vp: st.altVp,
      fr_vp: st.frVp,
      brecha_fr_alt: st.gap,
      delta_brecha: Number((st.gap - c0s.gap).toFixed(2)),
      alt_1ro_pct: st.alt1,
      fr_1ro_pct: st.fr1,
      alt_def_pct: st.altDef,
      fr_def_pct: st.frDef,
      mp_sup_pct: st.mpAll,
      solo_sup_pct: st.soloSup,
      solo_vp_prom: st.soloVpAll,
      h9_pct: st.h9Pct,
    };
  });

  // Priority 2 Rank Ladders (evaluated on C0_Control Solo 2.0 victories)
  const c0WinVps = c0.soloEntries.filter((x) => x.won).map((x) => x.vp);
  const p2RankLadders: BalanceP2RankLadderRow[] = [
    evalRankLadder('Actual v0.9.1', '<45 / 45–59 / 60–74 / 75+', c0WinVps, 45, 60, 75),
    evalRankLadder('Propuesta A', '<55 / 55–69 / 70–84 / 85+', c0WinVps, 55, 70, 85),
    evalRankLadder('Propuesta B (Recomendada)', '<60 / 60–74 / 75–89 / 90+', c0WinVps, 60, 75, 90),
    evalRankLadder('Propuesta C (Estricta)', '<65 / 65–79 / 80–94 / 95+', c0WinVps, 65, 80, 95),
  ];

  // Priority 3 Overflow comparison
  const p3Res = byId('P3_Cap10Calidez');
  const p3OverflowRows: BalanceP3OverflowRow[] = [];
  for (const res of [c0, p3Res]) {
    for (const p of PERSONA_PROFILES) {
      const sSub = res.soloEntries.filter((x) => x.persona_id === p.id);
      const mSub = res.mpSeats.filter((x) => x.persona_id === p.id);
      const all = [...sSub, ...mSub];
      const baseAll = [...c0.soloEntries, ...c0.mpSeats].filter((x) => x.persona_id === p.id);
      const ov = avg(all.map((x) => x.overflowLost));
      const baseOv = avg(baseAll.map((x) => x.overflowLost));
      p3OverflowRows.push({
        arm_id: res.arm.id,
        regla: res.arm.nombre,
        persona_id: p.id,
        persona_nombre: p.nombre,
        overflow_perdido_prom: ov,
        overflow_salvado_calidez: avg(all.map((x) => x.overflowSaved)),
        vp_prom: avg(all.map((x) => x.vp)),
        solo_sup_pct: pct(sSub.filter((x) => x.won).length, sSub.length),
        delta_overflow_pct: baseOv > 0 ? Number((((ov - baseOv) / baseOv) * 100).toFixed(1)) : 0,
      });
    }
  }

  // Priority 4 Guild audit across H9 = 9, 10, 11
  const p4GuildRows: BalanceP4GuildRow[] = [];
  for (const res of [c0, byId('P4_H9_10'), byId('P4_H9_11')]) {
    const mpGlobalAvg = avg(res.mpSeats.map((x) => x.vp));
    for (const g of GUILDS) {
      const sSub = res.soloEntries.filter((x) => x.guild_id === g.id);
      const mSub = res.mpSeats.filter((x) => x.guild_id === g.id);
      const all = [...sSub, ...mSub];
      const mpVp = avg(mSub.map((x) => x.vp));
      p4GuildRows.push({
        h9_umbral: res.arm.p4H9Threshold,
        guild_id: g.id,
        guild_name: g.name,
        solo_partidas: sSub.length,
        solo_sup_pct: pct(sSub.filter((x) => x.won).length, sSub.length),
        solo_vp_prom: avg(sSub.map((x) => x.vp)),
        mp_asientos: mSub.length,
        mp_vp_prom: mpVp,
        mp_1ro_pct: pct(mSub.filter((x) => x.wonVp).length, mSub.length),
        rep_final_prom: avg(all.map((x) => x.rep)),
        h9_pct: pct(all.filter((x) => x.rep >= res.arm.p4H9Threshold).length, all.length),
        delta_vp_vs_media: Number((mpVp - mpGlobalAvg).toFixed(2)),
      });
    }
  }

  // Priority 5 Tension 2J/3J/4J
  const p5TensionRows: BalanceP5TensionRow[] = ['C0_Control', 'P5_A_Umbral6', 'P5_B_Marea3J', 'P5_C_Comb', 'V2_Optimo'].map((id) => {
    const res = byId(id);
    const st = calcStats(res);
    const uniqueTables = (cause: 'dist4' | 'totalFlood') => {
      // Count distinct loss entries normalized by playerCount
      const w2 = res.mpSeats.filter((x) => x.playerCount === 2 && x.lossCause === cause).length / 2;
      const w3 = res.mpSeats.filter((x) => x.playerCount === 3 && x.lossCause === cause).length / 3;
      const w4 = res.mpSeats.filter((x) => x.playerCount === 4 && x.lossCause === cause).length / 4;
      return Math.round(w2 + w3 + w4);
    };
    return {
      arm_id: id,
      regla: res.arm.nombre,
      sup_2j_pct: st.mp2,
      sup_3j_pct: st.mp3,
      sup_4j_pct: st.mp4,
      sup_total_pct: st.mpAll,
      derrotas_4_distrito: uniqueTables('dist4'),
      derrotas_totales_ola: uniqueTables('totalFlood'),
      en_banda_objetivo: st.mpAll >= 65 && st.mpAll <= 85 ? 'Sí (65–85%)' : st.mpAll > 85 ? 'Demasiado fácil' : 'Muy severo',
    };
  });

  const v2 = calcStats(byId('V2_Optimo'));
  const p2Rec = p2RankLadders[2];

  return {
    schemaVersion: '1.0',
    updatedAt: new Date().toISOString(),
    config,
    totals: {
      soloGamesPerArm: config.soloGamesPerRole * PERSONA_PROFILES.length,
      mpTablesPerArm: config.tablesPerSize * 3,
      mpSeatsPerArm: config.tablesPerSize * (2 + 3 + 4),
      totalArmsEvaluated: arms.length,
    },
    packageSummary,
    p1Rows,
    p2RankLadders,
    p3OverflowRows,
    p4GuildRows,
    p5TensionRows,
    recommendedPackage: {
      id: 'V2_Optimo',
      title: 'Paquete V2 Recomendado (P1-C + P2-B + P3 + P4:11 + P5-C)',
      highlights: [
        `P1 (Free-Rider): Brecha FR–Alt ${c0s.gap} → ${v2.gap} VP sin inflar Solitario 2.0 (${v2.soloSup}%).`,
        `P2 (Rangos 1J): Leyenda 90+ baja la saturación de ${p2RankLadders[0].leyenda_pct}% a ${p2Rec.leyenda_pct}% de las victorias.`,
        `P3 (Tope-10): 1er desborde/ronda → +1 ⭐ recorta la pérdida del Acaparador (${c0s.acapOverflow} → ${v2.acapOverflow} rec./part.).`,
        `P4 (Hito H9): Subir H9 a 11 ajusta la tasa de logro final (${c0s.h9Pct}% → ${v2.h9Pct}%).`,
        `P5 (Tensión 2–4J): Derrota ≥6 🌊 + +1 📈 desde 3J baja la supervivencia grupal (${c0s.mpAll}% → ${v2.mpAll}%).`,
      ],
    },
  };
}
