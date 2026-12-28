import {
  DISTRICTS,
  DistrictId,
  GUILDS,
  GuildId,
  ACTION_SPACES,
} from './willowmereBoardData';
import {
  DistritoCard,
  EventoCard,
  INITIAL_DISTRITO_CARDS,
  INITIAL_EVENTO_CARDS,
  INITIAL_MONUMENTO_CARDS,
  INITIAL_PLANO_CARDS,
  MonumentoCard,
} from './willowmereCardsData';

export type SoloMode = '1.0' | '2.0';
export type SoloDifficulty = 'base' | 'normal' | 'maestro' | 'leyenda';
export type FifthWorkerMode = 'none' | 'standard' | 'helper';

export interface PlaytestRunConfig {
  sessionId: string;
  label: string;
  sheetName: string;
  mode: SoloMode;
  difficulty: SoloDifficulty;
  fifthWorkerMode?: FifthWorkerMode;
  games: number;
  seed: number;
  hypothesis: string;
  createdAt?: string;
}

export interface PlaytestRoundRecord {
  session_id: string;
  game_num: number;
  guild_id: GuildId;
  round: number;
  season: string;
  event_id: string;
  event_name: string;
  tide_start: number;
  tide_end: number;
  season_mod: number;
  event_tide_shift: number;
  d8_storm: number;
  d8_rival: number | null;
  d8_rival_rerouted: boolean;
  d12_roll: number | null;
  d12_action: string;
  monument_guarantee: boolean;
  pawns_used: number;
  dead_turns: number;
  floods_added: number;
  total_floods: number;
  collapses: number;
  defeated_this_round: boolean;
}

export interface PlaytestGameRecord {
  session_id: string;
  game_num: number;
  mode: SoloMode;
  difficulty: SoloDifficulty;
  fifth_worker_mode?: FifthWorkerMode;
  pawns_per_round?: number;
  guild_id: GuildId;
  guild_name: string;
  outcome: 'Victoria' | 'Derrota';
  defeat_reason: string;
  rounds_played: number;
  final_tide: number;
  max_tide: number;
  total_floods: number;
  collapses: number;
  districts_built: number;
  healthy_districts_2plus: number;
  blueprints_taken: number;
  monuments_solo: number;
  monuments_cofunded_rival: number;
  rival_monument_triggers: number;
  rival_guarantee_triggers: number;
  rival_market_rotations: number;
  rival_d8_blocks: number;
  rival_d8_reroutes: number;
  rival_collapsed_tide_penalties: number;
  reputation: number;
  vp_districts: number;
  vp_integrity: number;
  vp_monuments: number;
  vp_blueprints: number;
  vp_milestones: number;
  vp_leftovers: number;
  vp_penalties: number;
  final_vp: number;
  rank_title: string;
  dead_turns: number;
}

export interface PlaytestSessionSummary {
  session_id: string;
  sheet_name: string;
  fecha: string;
  etiqueta: string;
  modo: SoloMode;
  dificultad: SoloDifficulty;
  quinto_trabajador?: FifthWorkerMode;
  peones_por_ronda?: number;
  hipotesis: string;
  seed: number;
  partidas: number;
  victorias: number;
  supervivencia_pct: number;
  vp_prom: number;
  vp_victoria_prom: number;
  vp_min: number;
  vp_max: number;
  marea_max_prom: number;
  inundaciones_prom: number;
  colapsos_prom: number;
  distritos_prom: number;
  monumentos_solo_prom: number;
  monumentos_cofin_prom: number;
  triggers_mon_d12_prom: number;
  rotaciones_d12_prom: number;
  bloqueos_d8_rival_prom: number;
  turnos_muertos_prom: number;
  derrotas_marea: number;
  derrotas_2colapsos: number;
  derrotas_4inund: number;
  rangos_dique: number;
  rangos_capataz: number;
  rangos_maestro: number;
  rangos_leyenda: number;
}

export interface PlaytestSessionBundle {
  summary: PlaytestSessionSummary;
  games: PlaytestGameRecord[];
  sampleRounds: PlaytestRoundRecord[];
}

export interface PlaytestArchivePayload {
  schemaVersion: string;
  updatedAt: string;
  sessions: PlaytestSessionBundle[];
}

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

function getSeasonInfo(round: number): { name: string; mod: number } {
  if (round === 1) return { name: 'Primavera', mod: 1 };
  if (round <= 3) return { name: 'Primavera', mod: 0 };
  if (round === 4) return { name: 'Verano', mod: 2 };
  if (round <= 6) return { name: 'Verano', mod: 0 };
  if (round === 7) return { name: 'Otoño', mod: 2 };
  if (round <= 9) return { name: 'Otoño', mod: 0 };
  if (round === 10) return { name: 'Invierno', mod: 3 };
  return { name: 'Invierno', mod: 0 };
}

function getDifficultyParams(mode: SoloMode, difficulty: SoloDifficulty) {
  if (mode === '1.0' || difficulty === 'base') {
    return {
      startTide: 0,
      maxTideDefeat: 14,
      rivalSkipsSede: true,
      collapsedD12Penalty: false,
      label: 'Solitario 1.0 Base',
    };
  }
  if (difficulty === 'maestro') {
    return {
      startTide: 1,
      maxTideDefeat: 14,
      rivalSkipsSede: false,
      collapsedD12Penalty: false,
      label: 'Maestro Hidráulico',
    };
  }
  if (difficulty === 'leyenda') {
    return {
      startTide: 2,
      maxTideDefeat: 13,
      rivalSkipsSede: false,
      collapsedD12Penalty: true,
      label: 'Leyenda del Sauce',
    };
  }
  return {
    startTide: 0,
    maxTideDefeat: 14,
    rivalSkipsSede: true,
    collapsedD12Penalty: false,
    label: 'Normal',
  };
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

const DISTRICT_ORDER: DistrictId[] = ['muelle', 'mercado', 'jardines', 'taller', 'faro'];

function sanitizeSheetName(raw: string): string {
  const cleaned = raw.replace(/[\\/?*[\]:]/g, '_').trim();
  return (cleaned || 'Sesion').slice(0, 31);
}

function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2));
}

function pickDistrictCardCostToPay(
  wood: number,
  coral: number,
  brass: number,
  card: DistritoCard,
  discountResource: 'wood' | 'coral' | 'brass' | 'any' | null
): { ok: boolean; w: number; c: number; b: number } {
  let cw = card.costWood;
  let cc = card.costCoral;
  let cb = card.costBrass;
  if (discountResource === 'wood' && cw > 0) cw -= 1;
  else if (discountResource === 'coral' && cc > 0) cc -= 1;
  else if (discountResource === 'brass' && cb > 0) cb -= 1;
  else if (discountResource === 'any') {
    if (cw >= cc && cw >= cb && cw > 0) cw -= 1;
    else if (cc >= cb && cc > 0) cc -= 1;
    else if (cb > 0) cb -= 1;
  }
  const ok = wood >= cw && coral >= cc && brass >= cb;
  return { ok, w: cw, c: cc, b: cb };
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

function addResourceCapped(
  pool: { wood: number; coral: number; brass: number; warmth: number },
  key: 'wood' | 'coral' | 'brass' | 'warmth',
  amount: number
) {
  pool[key] = Math.max(0, Math.min(10, pool[key] + amount));
}

export function simulateSoloSession(config: PlaytestRunConfig): PlaytestSessionBundle {
  const rand = createRng(config.seed);
  const diffParams = getDifficultyParams(config.mode, config.difficulty);
  const fifthWorkerMode: FifthWorkerMode =
    config.fifthWorkerMode ?? (config.mode === '1.0' ? 'helper' : 'standard');
  const hasFifthWorker = fifthWorkerMode !== 'none';
  const pawnsTotal = hasFifthWorker ? 5 : 4;
  const createdAt = config.createdAt || new Date().toISOString().slice(0, 10);
  const games: PlaytestGameRecord[] = [];
  const sampleRounds: PlaytestRoundRecord[] = [];

  for (let g = 1; g <= config.games; g += 1) {
    const guild = GUILDS[(g - 1) % GUILDS.length];
    const pool = { ...guild.startingResources };
    let reputation = 0;
    let tide = diffParams.startTide;
    let maxTide = tide;
    let prevD8 = -1;

    let usedH9Carpinteros = false;
    let usedH9Canteros = false;
    let usedH9Fundidores = false;
    let usedH9Vigias = false;

    const eventDeck = shuffleWithRng<EventoCard>(INITIAL_EVENTO_CARDS, rand);
    const eventDiscard: EventoCard[] = [];
    let evQueue = [...eventDeck];

    const drawEvent = (): EventoCard => {
      if (evQueue.length === 0) {
        evQueue = shuffleWithRng(eventDiscard, rand);
        eventDiscard.length = 0;
      }
      const next = evQueue.shift()!;
      eventDiscard.push(next);
      return next;
    };

    const districtDecks: Record<DistrictId, DistritoCard[]> = {} as Record<DistrictId, DistritoCard[]>;
    const districtMarkets: Record<DistrictId, (DistritoCard | null)[]> = {} as Record<DistrictId, (DistritoCard | null)[]>;
    const districtBuilt: Record<DistrictId, { card: DistritoCard; flooded: boolean; passiveDef: number }[]> = {} as Record<DistrictId, { card: DistritoCard; flooded: boolean; passiveDef: number }[]>;
    const districtFloods: Record<DistrictId, number> = {
      muelle: 0,
      mercado: 0,
      jardines: 0,
      taller: 0,
      faro: 0,
    };
    const districtMonumentDef: Record<DistrictId, number> = {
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

    const monumentOrder = shuffleWithRng<MonumentoCard>(INITIAL_MONUMENTO_CARDS, rand);
    const monR1 = monumentOrder.slice(0, 6).map((m) => ({ card: m, batch: 1, rivalHalf: false, done: false }));
    const monR7 = monumentOrder.slice(6, 12).map((m) => ({ card: m, batch: 7, rivalHalf: false, done: false }));
    let monAvailable = [...monR1];

    let blueprintsTaken = 1; // 1 starting kept Blueprint
    let monumentsSolo = 0;
    let monumentsCofunded = 0;
    let rivalMonumentTriggers = 0;
    let rivalGuaranteeTriggers = 0;
    let rivalMarketRotations = 0;
    let rivalD8Blocks = 0;
    let rivalD8Reroutes = 0;
    let rivalCollapsedPenalty = 0;
    let monTriggeredHalf1 = false;
    let monTriggeredHalf2 = false;
    let deadTurns = 0;

    let outcome: 'Victoria' | 'Derrota' = 'Victoria';
    let defeatReason = 'Ninguna';
    let roundsPlayed = 12;

    const getDistrictTotalDef = (dId: DistrictId, tempShield: Record<DistrictId, number>) => {
      const healthy = districtBuilt[dId].filter((b) => !b.flooded);
      const bonus = healthy.reduce((s, b) => s + b.passiveDef, 0);
      return 3 + healthy.length + bonus + districtMonumentDef[dId] + tempShield[dId];
    };

    const totalBuiltDistricts = () =>
      DISTRICT_ORDER.reduce((sum, dId) => sum + districtBuilt[dId].length, 0);

    for (let r = 1; r <= 12; r += 1) {
      if (r === 7) monAvailable = [...monAvailable, ...monR7];
      const tideStart = tide;
      const season = getSeasonInfo(r);
      const ev = drawEvent();

      // Canteros H9: cancel 1 dangerous/catastrophic event
      let effectiveEvShift = ev.tideShift;
      let cancelEv = false;
      if (
        guild.id === 'canteros' &&
        reputation >= 9 &&
        !usedH9Canteros &&
        (ev.severity === 'Catastrófica' || (ev.severity === 'Peligrosa' && tide + ev.tideShift >= 11))
      ) {
        usedH9Canteros = true;
        effectiveEvShift = 0;
        cancelEv = true;
      }

      tide = Math.max(0, Math.min(20, tide + season.mod + effectiveEvShift));

      // Handle event benefits / mitigations realistically (1–2J tier)
      if (!cancelEv) {
        if (ev.id === 'ev-1' && pool.coral >= 1) {
          pool.coral -= 1;
          tide = Math.max(0, tide - 2);
        } else if (ev.id === 'ev-21') {
          if (pool.coral >= 1) {
            pool.coral -= 1;
          } else if (pool.warmth >= 1) {
            pool.warmth -= 1;
          } else {
            tide = Math.min(20, tide + 1);
          }
        } else if (ev.severity === 'Beneficiosa' && ev.abilityEffect.includes('+1 ⭐')) {
          addResourceCapped(pool, 'warmth', 1);
        } else if (ev.id === 'ev-10') {
          addResourceCapped(pool, 'wood', 1);
        } else if (ev.id === 'ev-4') {
          payGenericCost(pool, 1);
        } else if (ev.id === 'ev-2' || ev.id === 'ev-25') {
          if (pool.wood + pool.coral + pool.brass >= 2 && tide >= 7) {
            payGenericCost(pool, 2);
          } else {
            // Minor extra flood risk simulated directly on weakest district
            const weakest = [...DISTRICT_ORDER].sort(
              (a, b) => districtFloods[a] - districtFloods[b]
            )[0];
            if (districtBuilt[weakest].some((b) => !b.flooded) && rand() < 0.35) {
              const target = districtBuilt[weakest].find((b) => !b.flooded);
              if (target) {
                target.flooded = true;
                districtFloods[weakest] += 1;
              }
            }
          }
        }
      }

      // Vigías H3: once per round reduce tide by 1
      if (guild.id === 'vigias' && reputation >= 3 && tide >= 4) {
        tide = Math.max(0, tide - 1);
      }

      // Storm D8 (never repeats previous round)
      let d8Storm = Math.floor(rand() * 8) + 1;
      while (d8Storm === prevD8) d8Storm = Math.floor(rand() * 8) + 1;
      if (
        guild.id === 'vigias' &&
        reputation >= 6 &&
        (d8Storm === 4 || (d8Storm === 2 && tide < 10))
      ) {
        d8Storm = Math.floor(rand() * 8) + 1;
      }
      prevD8 = d8Storm;

      // Solitario 2.0: D12 + D8 Rival
      let d8Rival: number | null = null;
      let d8RivalRerouted = false;
      let d12Roll: number | null = null;
      let d12Action = 'N/A (Solitario 1.0)';
      let monGuarantee = false;
      let rivalBlockedRepairDistrict: DistrictId | null = null;

      if (config.mode === '2.0') {
        d12Roll = Math.floor(rand() * 12) + 1;

        const initiateRivalMonument = () => {
          const candidates = monAvailable.filter((m) => !m.done && !m.rivalHalf);
          if (candidates.length === 0) return false;
          const pick = candidates[Math.floor(rand() * candidates.length)];
          pick.rivalHalf = true;
          rivalMonumentTriggers += 1;
          if (r <= 4) monTriggeredHalf1 = true;
          else if (r <= 8) monTriggeredHalf2 = true;
          return true;
        };

        if (d12Roll <= 10) {
          const dIdx = Math.floor((d12Roll - 1) / 2);
          const sIdx = (d12Roll - 1) % 2;
          const targetD = DISTRICT_ORDER[dIdx];
          if (districtMarkets[targetD][sIdx] !== null) {
            districtMarkets[targetD][sIdx] = districtDecks[targetD].shift() ?? null;
            rivalMarketRotations += 1;
            d12Action = `Rotó ${targetD}#${sIdx + 1}`;
          } else {
            d12Action = `Sin carta ${targetD}#${sIdx + 1}`;
          }
          if (diffParams.collapsedD12Penalty && districtFloods[targetD] >= 3) {
            tide = Math.min(20, tide + 1);
            rivalCollapsedPenalty += 1;
            d12Action += ' (+1📈 colapso)';
          }
        } else {
          const ok = initiateRivalMonument();
          d12Action = ok ? 'Rival inició 🏛️ Coste A' : 'Sin 🏛️ disponible';
        }

        // Guarantee at R4 (half 1) and R8 (half 2)
        if (r === 4 && !monTriggeredHalf1) {
          if (initiateRivalMonument()) {
            monGuarantee = true;
            rivalGuaranteeTriggers += 1;
            d12Action += ' + Garantía R4 🏛️';
          }
        } else if (r === 8 && !monTriggeredHalf2) {
          if (initiateRivalMonument()) {
            monGuarantee = true;
            rivalGuaranteeTriggers += 1;
            d12Action += ' + Garantía R8 🏛️';
          }
        }

        // D8 Rival (1 single slot!)
        let rawRival = Math.floor(rand() * 8) + 1;
        let guard = 0;
        while (
          (rawRival === d8Storm || (diffParams.rivalSkipsSede && rawRival === 6)) &&
          guard < 8
        ) {
          rawRival = (rawRival % 8) + 1;
          d8RivalRerouted = true;
          guard += 1;
        }
        d8Rival = rawRival;
        rivalD8Blocks += 1;
        if (d8RivalRerouted) rivalD8Reroutes += 1;

        if (d8Rival === 2) {
          if (d12Roll <= 10) {
            rivalBlockedRepairDistrict = DISTRICT_ORDER[Math.floor((d12Roll - 1) / 2)];
          } else {
            const tempZero: Record<DistrictId, number> = { muelle: 0, mercado: 0, jardines: 0, taller: 0, faro: 0 };
            rivalBlockedRepairDistrict = [...DISTRICT_ORDER].sort(
              (a, b) => getDistrictTotalDef(a, tempZero) - getDistrictTotalDef(b, tempZero)
            )[0];
          }
        }
      }

      if (tide > maxTide) maxTide = tide;

      // Phase 2: Worker Placement
      const tempShield: Record<DistrictId, number> = {
        muelle: 0,
        mercado: 0,
        jardines: 0,
        taller: 0,
        faro: 0,
      };
      const shieldTokensPlaced: Record<DistrictId, number> = {
        muelle: 0,
        mercado: 0,
        jardines: 0,
        taller: 0,
        faro: 0,
      };

      const slots = {
        rec: 2 - (d8Rival === 1 ? 1 : 0),
        inv: 1 - (d8Rival === 3 ? 1 : 0),
        pump: 1 - (d8Rival === 4 ? 1 : 0),
        fort: 1 - (d8Rival === 5 ? 1 : 0),
        sede: 1 - (d8Rival === 6 ? 1 : 0),
        com: 1 - (d8Rival === 7 ? 1 : 0),
        conv: 1 - (d8Rival === 8 ? 1 : 0),
      };
      const repairUsed = new Set<DistrictId>();
      if (rivalBlockedRepairDistrict) repairUsed.add(rivalBlockedRepairDistrict);

      let helperDiscountAvailable = fifthWorkerMode === 'helper';
      let usedDiscountsThisRound = { rep: false, rec: false };
      let roundDead = 0;

      // Check Vigías H9 ignore lockout if critical
      const isActionLocked = (actionNum: number) => {
        if (d8Storm !== actionNum) return false;
        if (guild.id === 'vigias' && reputation >= 9 && !usedH9Vigias && (actionNum === 4 || actionNum === 2)) {
          usedH9Vigias = true;
          return false;
        }
        return true;
      };

      let pawnsUsed = 0;
      for (let p = 0; p < pawnsTotal; p += 1) {
        const isFifthNeutralPawn = hasFifthWorker && p === pawnsTotal - 1;
        const useHelper = helperDiscountAvailable && isFifthNeutralPawn;

        // Free conversion of warmth to resources if close to building/pumping
        while (pool.warmth >= 2 && pool.wood + pool.coral + pool.brass < 3) {
          pool.warmth -= 2;
          if (pool.wood <= pool.coral && pool.wood <= pool.brass) addResourceCapped(pool, 'wood', 1);
          else if (pool.coral <= pool.brass) addResourceCapped(pool, 'coral', 1);
          else addResourceCapped(pool, 'brass', 1);
        }

        const totalRes = pool.wood + pool.coral + pool.brass;
        const threatenedDistricts = [...DISTRICT_ORDER]
          .filter((dId) => getDistrictTotalDef(dId, tempShield) < tide)
          .sort((a, b) => getDistrictTotalDef(a, tempShield) - getDistrictTotalDef(b, tempShield));

        let acted = false;

        // Priority 1: Emergency Casa de Bombas if tide threatens defeat or multiple districts
        const pumpCost = useHelper ? 1 : 2;
        if (
          !isActionLocked(4) &&
          slots.pump > 0 &&
          totalRes >= pumpCost &&
          (tide >= diffParams.maxTideDefeat - 4 ||
            (tide >= 6 && threatenedDistricts.length >= 2) ||
            (r >= 8 && tide >= 8))
        ) {
          payGenericCost(pool, pumpCost);
          tide = Math.max(0, tide - 2);
          addResourceCapped(pool, 'warmth', 1);
          slots.pump -= 1;
          if (useHelper) helperDiscountAvailable = false;
          acted = true;
        }

        // Priority 2: Complete a Rival-cofunded Monument (cost 2, +3 Def, 2 VP + 1 Rep!)
        if (!acted && !isActionLocked(2)) {
          const builtCount = totalBuiltDistricts();
          const rivalOpenMon = monAvailable.find(
            (m) => !m.done && m.rivalHalf && ((m.batch === 1 && builtCount >= 1) || (m.batch === 7 && builtCount >= 2))
          );
          const monCost = useHelper ? 1 : 2;
          const freeRepairDistrict = DISTRICT_ORDER.find((dId) => !repairUsed.has(dId));
          if (rivalOpenMon && freeRepairDistrict && totalRes >= monCost) {
            payGenericCost(pool, monCost);
            rivalOpenMon.done = true;
            monumentsCofunded += 1;
            const targetDefD = threatenedDistricts[0] ?? [...DISTRICT_ORDER].sort((a, b) => getDistrictTotalDef(a, tempShield) - getDistrictTotalDef(b, tempShield))[0];
            districtMonumentDef[targetDefD] += 3;
            reputation = Math.min(9, reputation + 1);
            repairUsed.add(freeRepairDistrict);
            if (useHelper) helperDiscountAvailable = false;
            acted = true;
          }
        }

        // Priority 3: Build a District card that covers a threat or boosts economy
        if (!acted && !isActionLocked(2)) {
          const disc: 'wood' | 'coral' | 'brass' | 'any' | null =
            useHelper
              ? 'any'
              : !usedDiscountsThisRound.rep && guild.id === 'carpinteros' && reputation >= 6
                ? 'wood'
                : !usedDiscountsThisRound.rep && guild.id === 'canteros' && reputation >= 6
                  ? 'coral'
                  : !usedDiscountsThisRound.rep && guild.id === 'fundidores' && reputation >= 6
                    ? 'brass'
                    : null;

          let bestChoice: { dId: DistrictId; sIdx: number; card: DistritoCard; score: number; pay: { w: number; c: number; b: number } } | null = null;
          for (const dId of DISTRICT_ORDER) {
            if (repairUsed.has(dId)) continue;
            for (let sIdx = 0; sIdx < 2; sIdx += 1) {
              const card = districtMarkets[dId][sIdx];
              if (!card) continue;
              const check = pickDistrictCardCostToPay(pool.wood, pool.coral, pool.brass, card, disc);
              const fundBonus = guild.id === 'fundidores' && reputation >= 9 && !usedH9Fundidores && card.totalCost >= 3;
              if (!check.ok && !fundBonus) continue;
              const isThreat = getDistrictTotalDef(dId, tempShield) < tide;
              const passive = extractPassiveDefBonus(card);
              const score =
                card.baseRenown * 1.1 +
                passive * 2.5 +
                (isThreat ? 3.5 : 0) +
                (districtBuilt[dId].length === 1 ? 1.4 : 0);
              if (!bestChoice || score > bestChoice.score) {
                bestChoice = {
                  dId,
                  sIdx,
                  card,
                  score,
                  pay: fundBonus ? { w: Math.max(0, card.costWood - 1), c: card.costCoral, b: Math.max(0, card.costBrass - 1) } : { w: check.w, c: check.c, b: check.b },
                };
              }
            }
          }
          if (bestChoice) {
            if (guild.id === 'fundidores' && reputation >= 9 && !usedH9Fundidores && bestChoice.card.totalCost >= 3 && (pool.wood < bestChoice.pay.w || pool.coral < bestChoice.pay.c || pool.brass < bestChoice.pay.b)) {
              usedH9Fundidores = true;
            }
            pool.wood = Math.max(0, pool.wood - bestChoice.pay.w);
            pool.coral = Math.max(0, pool.coral - bestChoice.pay.c);
            pool.brass = Math.max(0, pool.brass - bestChoice.pay.b);
            districtBuilt[bestChoice.dId].push({
              card: bestChoice.card,
              flooded: false,
              passiveDef: extractPassiveDefBonus(bestChoice.card),
            });
            districtMarkets[bestChoice.dId][bestChoice.sIdx] = districtDecks[bestChoice.dId].shift() ?? null;
            repairUsed.add(bestChoice.dId);
            if (!useHelper && disc) usedDiscountsThisRound.rep = true;
            if (useHelper) helperDiscountAvailable = false;
            // Immediate small warmth synergy on some cards
            if (bestChoice.card.abilityEffect.includes('+1 ⭐')) addResourceCapped(pool, 'warmth', 1);
            if (bestChoice.card.abilityEffect.includes('ficha 🛡️')) {
              tempShield[bestChoice.dId] += 2;
              shieldTokensPlaced[bestChoice.dId] += 1;
            }
            acted = true;
          }
        }

        // Priority 4: Fortify threatened district
        if (!acted && !isActionLocked(5) && slots.fort > 0 && threatenedDistricts.length > 0) {
          const target = threatenedDistricts.find((dId) => shieldTokensPlaced[dId] < 3);
          if (target) {
            const shieldVal = guild.id === 'canteros' && reputation >= 3 ? 3 : 2;
            tempShield[target] += shieldVal;
            shieldTokensPlaced[target] += 1;
            addResourceCapped(pool, 'warmth', 1);
            slots.fort -= 1;
            acted = true;
          }
        }

        // Priority 5: Solo-build a Monument (4 res, +3 Def, 4 VP + 1 Rep)
        if (!acted && !isActionLocked(2)) {
          const builtCount = totalBuiltDistricts();
          const soloMon = monAvailable.find(
            (m) => !m.done && !m.rivalHalf && ((m.batch === 1 && builtCount >= 1) || (m.batch === 7 && builtCount >= 2))
          );
          const monCost = useHelper ? 3 : 4;
          const freeRepairDistrict = DISTRICT_ORDER.find((dId) => !repairUsed.has(dId));
          if (soloMon && freeRepairDistrict && totalRes >= monCost && r >= 4) {
            payGenericCost(pool, monCost);
            soloMon.done = true;
            monumentsSolo += 1;
            const targetDefD = threatenedDistricts[0] ?? [...DISTRICT_ORDER].sort((a, b) => getDistrictTotalDef(a, tempShield) - getDistrictTotalDef(b, tempShield))[0];
            districtMonumentDef[targetDefD] += 3;
            reputation = Math.min(9, reputation + 1);
            repairUsed.add(freeRepairDistrict);
            if (useHelper) helperDiscountAvailable = false;
            acted = true;
          }
        }

        // Priority 6: Recolectar (need resources)
        if (!acted && !isActionLocked(1) && slots.rec > 0 && totalRes <= 7) {
          // Bias toward balanced resources
          const pickLowest = () => {
            if (pool.wood <= pool.coral && pool.wood <= pool.brass) return 'wood' as const;
            if (pool.coral <= pool.brass) return 'coral' as const;
            return 'brass' as const;
          };
          addResourceCapped(pool, pickLowest(), 1);
          addResourceCapped(pool, pickLowest(), 1);
          addResourceCapped(pool, pickLowest(), 1);
          if (guild.id === 'carpinteros' && reputation >= 3 && !usedDiscountsThisRound.rec) {
            addResourceCapped(pool, 'wood', 1);
            usedDiscountsThisRound.rec = true;
          }
          slots.rec -= 1;
          acted = true;
        }

        // Priority 7: Sede del Gremio (reputation & resource — neutral 5th pawn cannot enter Sede)
        if (!acted && !isActionLocked(6) && slots.sede > 0 && !isFifthNeutralPawn) {
          if (guild.id === 'carpinteros') addResourceCapped(pool, 'wood', 2);
          else if (guild.id === 'canteros') {
            addResourceCapped(pool, 'coral', 1);
            const target = threatenedDistricts[0] ?? DISTRICT_ORDER[0];
            tempShield[target] += 2;
          } else if (guild.id === 'fundidores') {
            addResourceCapped(pool, 'brass', 1);
            blueprintsTaken += 1;
          } else if (guild.id === 'mercaderes') {
            addResourceCapped(pool, 'coral', 1);
            addResourceCapped(pool, 'warmth', 1);
          } else if (guild.id === 'vigias') {
            addResourceCapped(pool, 'coral', 1);
          }
          reputation = Math.min(9, reputation + 1);
          slots.sede -= 1;
          acted = true;
        }

        // Priority 8: Investigar Blueprint
        if (!acted && !isActionLocked(3) && slots.inv > 0 && blueprintsTaken < 6) {
          blueprintsTaken += 1;
          slots.inv -= 1;
          acted = true;
        }

        // Priority 9: Convocar (+3 Warmth in Solo)
        if (!acted && !isActionLocked(8) && slots.conv > 0 && totalBuiltDistricts() >= 1) {
          addResourceCapped(pool, 'warmth', 3);
          slots.conv -= 1;
          acted = true;
        }

        // Priority 10: Fortificar preventive
        if (!acted && !isActionLocked(5) && slots.fort > 0) {
          const target = [...DISTRICT_ORDER].sort(
            (a, b) => getDistrictTotalDef(a, tempShield) - getDistrictTotalDef(b, tempShield)
          )[0];
          if (shieldTokensPlaced[target] < 3) {
            tempShield[target] += guild.id === 'canteros' && reputation >= 3 ? 3 : 2;
            shieldTokensPlaced[target] += 1;
            addResourceCapped(pool, 'warmth', 1);
            slots.fort -= 1;
            acted = true;
          }
        }

        // Priority 11: Comerciar
        if (!acted && !isActionLocked(7) && slots.com > 0) {
          if (guild.id === 'fundidores' && reputation >= 6) addResourceCapped(pool, 'brass', 1);
          if (guild.id === 'mercaderes' && reputation >= 6) addResourceCapped(pool, 'warmth', 1);
          slots.com -= 1;
          acted = true;
        }

        if (acted) pawnsUsed += 1;
        else {
          deadTurns += 1;
          roundDead += 1;
        }
      }

      // Phase 3: Embate del Río
      let floodsAdded = 0;
      for (const dId of DISTRICT_ORDER) {
        const def = getDistrictTotalDef(dId, tempShield);
        if (def < tide) {
          if (guild.id === 'carpinteros' && reputation >= 9 && !usedH9Carpinteros) {
            usedH9Carpinteros = true;
          } else {
            const healthyCard = districtBuilt[dId].find((b) => !b.flooded);
            if (healthyCard) healthyCard.flooded = true;
            districtFloods[dId] += 1;
            floodsAdded += 1;
          }
        }
      }

      const totalFloodsNow = DISTRICT_ORDER.reduce((s, dId) => s + districtFloods[dId], 0);
      const collapsesNow = DISTRICT_ORDER.filter((dId) => districtFloods[dId] >= 3).length;
      const any4Flood = DISTRICT_ORDER.some((dId) => districtFloods[dId] >= 4);

      let defeatedThisRound = false;
      if (any4Flood) {
        outcome = 'Derrota';
        defeatReason = '≥4 🌊 en 1 distrito';
        roundsPlayed = r;
        defeatedThisRound = true;
      } else if (collapsesNow >= 2) {
        outcome = 'Derrota';
        defeatReason = '≥2 Colapsos';
        roundsPlayed = r;
        defeatedThisRound = true;
      } else if (tide >= diffParams.maxTideDefeat) {
        outcome = 'Derrota';
        defeatReason = `Marea ≥${diffParams.maxTideDefeat}`;
        roundsPlayed = r;
        defeatedThisRound = true;
      }

      // Save full round-by-round detail for the first 5 games per session (1 guild each = 60 rows/session)
      if (g <= 5) {
        sampleRounds.push({
          session_id: config.sessionId,
          game_num: g,
          guild_id: guild.id,
          round: r,
          season: season.name,
          event_id: ev.id,
          event_name: ev.cardName,
          tide_start: tideStart,
          tide_end: tide,
          season_mod: season.mod,
          event_tide_shift: effectiveEvShift,
          d8_storm: d8Storm,
          d8_rival: d8Rival,
          d8_rival_rerouted: d8RivalRerouted,
          d12_roll: d12Roll,
          d12_action: d12Action,
          monument_guarantee: monGuarantee,
          pawns_used: pawnsUsed,
          dead_turns: roundDead,
          floods_added: floodsAdded,
          total_floods: totalFloodsNow,
          collapses: collapsesNow,
          defeated_this_round: defeatedThisRound,
        });
      }

      if (defeatedThisRound) break;
    }

    const totalFloods = DISTRICT_ORDER.reduce((s, dId) => s + districtFloods[dId], 0);
    const collapses = DISTRICT_ORDER.filter((dId) => districtFloods[dId] >= 3).length;
    const healthy2Plus = DISTRICT_ORDER.filter(
      (dId) => districtBuilt[dId].filter((b) => !b.flooded).length >= 2
    ).length;

    const vpDistricts = DISTRICT_ORDER.reduce(
      (sum, dId) => sum + districtBuilt[dId].reduce((a, b) => a + b.card.baseRenown, 0),
      0
    );
    const vpIntegrity = healthy2Plus;
    const vpMonuments = monumentsSolo * 4 + monumentsCofunded * 2;
    const vpBlueprints = Math.round(blueprintsTaken * 2.4);
    const vpMilestones =
      (reputation >= 3 ? 1 : 0) + (reputation >= 6 ? 2 : 0) + (reputation >= 9 ? 3 : 0);
    const vpLeftovers =
      Math.floor((pool.wood + pool.coral + pool.brass) / 3) + Math.floor(pool.warmth / 3);
    const vpPenalties = -(totalFloods * 2 + collapses * 5);
    const finalVp =
      vpDistricts +
      vpIntegrity +
      vpMonuments +
      vpBlueprints +
      vpMilestones +
      vpLeftovers +
      vpPenalties;

    const rankTitle = getSoloRank(finalVp, outcome);

    games.push({
      session_id: config.sessionId,
      game_num: g,
      mode: config.mode,
      difficulty: config.difficulty,
      fifth_worker_mode: fifthWorkerMode,
      pawns_per_round: pawnsTotal,
      guild_id: guild.id,
      guild_name: guild.name,
      outcome,
      defeat_reason: defeatReason,
      rounds_played: roundsPlayed,
      final_tide: tide,
      max_tide: maxTide,
      total_floods: totalFloods,
      collapses,
      districts_built: totalBuiltDistricts(),
      healthy_districts_2plus: healthy2Plus,
      blueprints_taken: blueprintsTaken,
      monuments_solo: monumentsSolo,
      monuments_cofunded_rival: monumentsCofunded,
      rival_monument_triggers: rivalMonumentTriggers,
      rival_guarantee_triggers: rivalGuaranteeTriggers,
      rival_market_rotations: rivalMarketRotations,
      rival_d8_blocks: rivalD8Blocks,
      rival_d8_reroutes: rivalD8Reroutes,
      rival_collapsed_tide_penalties: rivalCollapsedPenalty,
      reputation,
      vp_districts: vpDistricts,
      vp_integrity: vpIntegrity,
      vp_monuments: vpMonuments,
      vp_blueprints: vpBlueprints,
      vp_milestones: vpMilestones,
      vp_leftovers: vpLeftovers,
      vp_penalties: vpPenalties,
      final_vp: finalVp,
      rank_title: rankTitle,
      dead_turns: deadTurns,
    });
  }

  const wins = games.filter((x) => x.outcome === 'Victoria');
  const summary: PlaytestSessionSummary = {
    session_id: config.sessionId,
    sheet_name: sanitizeSheetName(config.sheetName),
    fecha: createdAt,
    etiqueta: config.label,
    modo: config.mode,
    dificultad: config.difficulty,
    quinto_trabajador: fifthWorkerMode,
    peones_por_ronda: pawnsTotal,
    hipotesis: config.hypothesis,
    seed: config.seed,
    partidas: games.length,
    victorias: wins.length,
    supervivencia_pct: Number(((wins.length / games.length) * 100).toFixed(1)),
    vp_prom: average(games.map((x) => x.final_vp)),
    vp_victoria_prom: average(wins.map((x) => x.final_vp)),
    vp_min: Math.min(...games.map((x) => x.final_vp)),
    vp_max: Math.max(...games.map((x) => x.final_vp)),
    marea_max_prom: average(games.map((x) => x.max_tide)),
    inundaciones_prom: average(games.map((x) => x.total_floods)),
    colapsos_prom: average(games.map((x) => x.collapses)),
    distritos_prom: average(games.map((x) => x.districts_built)),
    monumentos_solo_prom: average(games.map((x) => x.monuments_solo)),
    monumentos_cofin_prom: average(games.map((x) => x.monuments_cofunded_rival)),
    triggers_mon_d12_prom: average(games.map((x) => x.rival_monument_triggers)),
    rotaciones_d12_prom: average(games.map((x) => x.rival_market_rotations)),
    bloqueos_d8_rival_prom: average(games.map((x) => x.rival_d8_blocks)),
    turnos_muertos_prom: average(games.map((x) => x.dead_turns)),
    derrotas_marea: games.filter((x) => x.defeat_reason.startsWith('Marea')).length,
    derrotas_2colapsos: games.filter((x) => x.defeat_reason === '≥2 Colapsos').length,
    derrotas_4inund: games.filter((x) => x.defeat_reason === '≥4 🌊 en 1 distrito').length,
    rangos_dique: games.filter((x) => x.rank_title === 'Dique Agrietado').length,
    rangos_capataz: games.filter((x) => x.rank_title === 'Capataz de la Ribera').length,
    rangos_maestro: games.filter((x) => x.rank_title === 'Maestro Hidráulico de Willowmere').length,
    rangos_leyenda: games.filter((x) => x.rank_title === 'Leyenda del Valle de los Sauces').length,
  };

  return { summary, games, sampleRounds };
}

export function buildBaselineSolitarioArchive(): PlaytestArchivePayload {
  const configs: PlaytestRunConfig[] = [
    {
      sessionId: 'S01',
      sheetName: 'S01_Sol1_Base',
      label: 'Solitario 1.0 Base',
      mode: '1.0',
      difficulty: 'base',
      games: 30,
      seed: 20261201,
      hypothesis: 'Línea base con Ayudante Comunitario (-1 rec. en Reparar/Bombas), Marea ini. 0 y techo 14.',
      createdAt: '2026-12-19',
    },
    {
      sessionId: 'S02',
      sheetName: 'S02_Sol2_Normal',
      label: 'Solitario 2.0 · Normal',
      mode: '2.0',
      difficulty: 'normal',
      games: 30,
      seed: 20261202,
      hypothesis: 'Gremio Rival con D8 (1 casilla, salta Sede) + D12 (mercado/monumento + garantía R4/R8), Marea ini. 0 y techo 14.',
      createdAt: '2026-12-19',
    },
    {
      sessionId: 'S03',
      sheetName: 'S03_Sol2_Maestro',
      label: 'Solitario 2.0 · Maestro',
      mode: '2.0',
      difficulty: 'maestro',
      games: 30,
      seed: 20261203,
      hypothesis: 'Escalada media: Marea inicial 1, techo 14 y D8 Rival habilitado para bloquear 6. Sede del Gremio.',
      createdAt: '2026-12-19',
    },
    {
      sessionId: 'S04',
      sheetName: 'S04_Sol2_Leyenda',
      label: 'Solitario 2.0 · Leyenda',
      mode: '2.0',
      difficulty: 'leyenda',
      games: 30,
      seed: 20261204,
      hypothesis: 'Reto máximo: Marea inicial 2, techo 13 y +1 📈 si el D12 repite distrito ya colapsado.',
      createdAt: '2026-12-19',
    },
  ];

  return {
    schemaVersion: '1.0',
    updatedAt: new Date().toISOString(),
    sessions: configs.map((cfg) => simulateSoloSession(cfg)),
  };
}

// Separate master catalog rows (strictly separated from playtest session telemetry)
export function buildMasterCatalogTables() {
  const distritoRows = INITIAL_DISTRITO_CARDS.map((c) => ({
    card_id: c.id,
    mazo: c.deck,
    distrito_id: c.districtId,
    distrito: c.districtName,
    nombre: c.cardName,
    tipo: c.cardType,
    timing: c.triggerTiming,
    coste_madera: c.costWood,
    coste_coral: c.costCoral,
    coste_laton: c.costBrass,
    coste_total: c.totalCost,
    renombre_vp: c.baseRenown,
    paridad_vp_coste: Number((c.baseRenown / Math.max(1, c.totalCost)).toFixed(2)),
    def_pasiva_extra: extractPassiveDefBonus(c),
    efecto_formal: c.abilityEffect,
    en_claro: c.enClaro,
  }));

  const monumentoRows = INITIAL_MONUMENTO_CARDS.map((m) => ({
    card_id: m.id,
    mazo: m.deck,
    nombre: m.cardName,
    tipo: m.cardType,
    timing: m.triggerTiming,
    coste_a_madera: m.costA.wood,
    coste_a_coral: m.costA.coral,
    coste_a_laton: m.costA.brass,
    coste_b_madera: m.costB.wood,
    coste_b_coral: m.costB.coral,
    coste_b_laton: m.costB.brass,
    coste_total: m.costA.wood + m.costA.coral + m.costA.brass + m.costB.wood + m.costB.coral + m.costB.brass,
    defensa_perm: m.defenseValue,
    vp_por_socio: m.baseRenown,
    vp_solitario_100: m.baseRenown * 2,
    efecto_socios: m.partnersEffect,
    en_claro: m.enClaro,
  }));

  const eventoRows = INITIAL_EVENTO_CARDS.map((e) => ({
    event_id: e.id,
    nombre: e.cardName,
    severidad: e.severity,
    timing: e.triggerTiming,
    cambio_marea: e.tideShift,
    tiene_mitigacion: e.abilityEffect.toLowerCase().includes('mitigación') ? 'Sí' : 'No',
    clausula_1j: e.abilityEffect.includes('1J') || e.abilityEffect.includes('1–2J') ? 'Sí' : 'No',
    efecto_formal: e.abilityEffect,
    en_claro: e.enClaro,
  }));

  const planoRows = INITIAL_PLANO_CARDS.map((p) => ({
    plano_id: p.id,
    nombre: p.cardName,
    categoria: p.category,
    timing: p.triggerTiming,
    efecto_formal: p.abilityEffect,
    en_claro: p.enClaro,
  }));

  const gremioRows = GUILDS.map((g) => ({
    guild_id: g.id,
    nombre: g.name,
    especialidad: g.specialty,
    sede_titulo: g.sedeAbility.title,
    sede_efecto: g.sedeAbility.effect,
    hito_3_titulo: g.hito3.title,
    hito_3_efecto: g.hito3.effect,
    hito_6_titulo: g.hito6.title,
    hito_6_efecto: g.hito6.effect,
    hito_9_titulo: g.hito9.title,
    hito_9_efecto: g.hito9.effect,
  }));

  const nodoRows = ACTION_SPACES.flatMap((sp) =>
    sp.nodes.map((n) => ({
      d8: sp.d8Number,
      accion_id: sp.id,
      accion: sp.title,
      nodo_id: n.id,
      nivel_escala: n.tier,
      min_jugadores: n.minPlayers,
      activo_1j: n.minPlayers <= 1 ? 'Sí' : 'No',
      activo_2j: n.minPlayers <= 2 ? 'Sí' : 'No',
      activo_3j: n.minPlayers <= 3 ? 'Sí' : 'No',
      activo_4j: n.minPlayers <= 4 ? 'Sí' : 'No',
      activo_5j: n.minPlayers <= 5 ? 'Sí' : 'No',
      etiqueta: n.subLabel ?? '',
      distrito_id: n.districtId ?? '',
      gremio_id: n.guildId ?? '',
    }))
  );

  const distritoResumen = DISTRICTS.map((d) => {
    const cards = INITIAL_DISTRITO_CARDS.filter((c) => c.districtId === d.id);
    return {
      distrito_id: d.id,
      distrito: d.name,
      orilla: d.bank === 'north' ? 'Norte' : 'Sur',
      cartas: cards.length,
      coste_madera: cards.reduce((s, c) => s + c.costWood, 0),
      coste_coral: cards.reduce((s, c) => s + c.costCoral, 0),
      coste_laton: cards.reduce((s, c) => s + c.costBrass, 0),
      total_vp: cards.reduce((s, c) => s + c.baseRenown, 0),
      bono_def_pasiva: cards.reduce((s, c) => s + extractPassiveDefBonus(c), 0),
      techo_def_sin_mon: 3 + cards.length + cards.reduce((s, c) => s + extractPassiveDefBonus(c), 0),
    };
  });

  return {
    distritoRows,
    monumentoRows,
    eventoRows,
    planoRows,
    gremioRows,
    nodoRows,
    distritoResumen,
  };
}
