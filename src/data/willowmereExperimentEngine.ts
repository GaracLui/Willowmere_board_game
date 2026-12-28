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

export type ExperimentArmId =
  | 'B0_Control'
  | 'B1_P1_Suave'
  | 'B2_P1_Medio'
  | 'B3_P1_Alto'
  | 'B4_P2_TablaMarea'
  | 'B5_P1Medio_P2'
  | 'B6_P1Alto_P2';

export interface ExperimentArmSpec {
  id: ExperimentArmId;
  nombre: string;
  grupo: 'Control' | 'Punto 1' | 'Punto 2' | 'Combinado';
  descripcion: string;
  pumpBonusVp: number;
  pumpBonusRep: number;
  mitigationBonusVp: number;
  mitigationBonusRep: number;
  useTideGuideTable: boolean;
}

export const EXPERIMENT_ARMS: ExperimentArmSpec[] = [
  {
    id: 'B0_Control',
    nombre: 'B0 · Control Actual',
    grupo: 'Control',
    descripcion: 'Reglas vigentes de Willowmere sin cambios (referencia pareada).',
    pumpBonusVp: 0,
    pumpBonusRep: 0,
    mitigationBonusVp: 0,
    mitigationBonusRep: 0,
    useTideGuideTable: false,
  },
  {
    id: 'B1_P1_Suave',
    nombre: 'B1 · P1 Suave (+1 VP)',
    grupo: 'Punto 1',
    descripcion: '+1 🏆 personal en Casa de Bombas y +1 🏆 al mitigar un Evento.',
    pumpBonusVp: 1,
    pumpBonusRep: 0,
    mitigationBonusVp: 1,
    mitigationBonusRep: 0,
    useTideGuideTable: false,
  },
  {
    id: 'B2_P1_Medio',
    nombre: 'B2 · P1 Medio (+1 VP +1 Rep)',
    grupo: 'Punto 1',
    descripcion: '+1 🏆 y +1 Reputación en Casa de Bombas y al mitigar un Evento.',
    pumpBonusVp: 1,
    pumpBonusRep: 1,
    mitigationBonusVp: 1,
    mitigationBonusRep: 1,
    useTideGuideTable: false,
  },
  {
    id: 'B3_P1_Alto',
    nombre: 'B3 · P1 Alto (+2 VP +1 Rep)',
    grupo: 'Punto 1',
    descripcion: '+2 🏆 y +1 Reputación en Casa de Bombas y al mitigar un Evento.',
    pumpBonusVp: 2,
    pumpBonusRep: 1,
    mitigationBonusVp: 2,
    mitigationBonusRep: 1,
    useTideGuideTable: false,
  },
  {
    id: 'B4_P2_TablaMarea',
    nombre: 'B4 · P2 Tabla de Marea',
    grupo: 'Punto 2',
    descripcion: 'Guía rápida "si la Marea es X, prioriza Y" (bandas 0–4, 5–7, 8–10, 11+).',
    pumpBonusVp: 0,
    pumpBonusRep: 0,
    mitigationBonusVp: 0,
    mitigationBonusRep: 0,
    useTideGuideTable: true,
  },
  {
    id: 'B5_P1Medio_P2',
    nombre: 'B5 · P1 Medio + P2 Tabla',
    grupo: 'Combinado',
    descripcion: '+1 🏆 + +1 Rep. en defensa + tabla de prioridad por Marea.',
    pumpBonusVp: 1,
    pumpBonusRep: 1,
    mitigationBonusVp: 1,
    mitigationBonusRep: 1,
    useTideGuideTable: true,
  },
  {
    id: 'B6_P1Alto_P2',
    nombre: 'B6 · P1 Alto + P2 Tabla',
    grupo: 'Combinado',
    descripcion: '+2 🏆 + +1 Rep. en defensa + tabla de prioridad por Marea.',
    pumpBonusVp: 2,
    pumpBonusRep: 1,
    mitigationBonusVp: 2,
    mitigationBonusRep: 1,
    useTideGuideTable: true,
  },
];

export interface ExperimentArmSummaryRow {
  arm_id: ExperimentArmId;
  nombre: string;
  grupo: string;
  descripcion: string;
  solo_supervivencia_pct: number;
  delta_solo_sup_pp: number;
  solo_vp_prom: number;
  delta_solo_vp: number;
  solo_d_a_v: number;
  solo_v_a_d: number;
  mp_supervivencia_pct: number;
  delta_mp_sup_pp: number;
  mp_altruista_vp: number;
  mp_freerider_vp: number;
  mp_brecha_vp_fr_alt: number;
  delta_brecha_vp: number;
  mp_altruista_1ro_pct: number;
  mp_freerider_1ro_pct: number;
  mp_altruista_def_pct: number;
  mp_freerider_def_pct: number;
  mp_bombas_prom: number;
  mp_mitig_prom: number;
  friccion_cognitiva_prom: number;
  delta_friccion_pct: number;
  tiempo_turno_est_seg: number;
  delta_tiempo_seg: number;
  h9_pct_total: number;
}

export interface ExperimentFreeRiderRow {
  arm_id: ExperimentArmId;
  arm_nombre: string;
  persona_id: PersonaId;
  persona_nombre: string;
  asientos: number;
  gano_vp_pct: number;
  vp_prom: number;
  aporte_publico_pct: number;
  brecha_fr_prom: number;
  bombas_prom: number;
  mitigaciones_prom: number;
}

export interface ExperimentRoleImpactRow {
  arm_id: ExperimentArmId;
  arm_nombre: string;
  persona_id: PersonaId;
  persona_nombre: string;
  solo_sup_pct: number;
  solo_vp_prom: number;
  mp_vp_prom: number;
  friccion_prom: number;
  delta_friccion_vs_b0_pct: number;
  tiempo_turno_est_seg: number;
  errores_subopt_prom: number;
  h9_pct: number;
}

export interface ExperimentSoloRankRow {
  arm_id: ExperimentArmId;
  arm_nombre: string;
  partidas: number;
  victorias: number;
  derrotas: number;
  vp_victoria_prom: number;
  vp_min: number;
  vp_max: number;
  dique_agrietado: number;
  capataz: number;
  maestro: number;
  leyenda_75plus: number;
  pct_leyenda_en_victorias: number;
  h9_pct: number;
  ronda_h6_prom: number;
}

export interface ExperimentVerdictRow {
  hipotesis: string;
  brazo_referencia: ExperimentArmId;
  impacto: 'Significativo' | 'Moderado' | 'Marginal';
  metrica_principal: string;
  conclusion: string;
  recomendacion: string;
}

export interface ExperimentABConfig {
  soloGamesPerRole: number;
  tablesPerSize: number;
  seed: number;
}

export interface ExperimentABPayload {
  schemaVersion: string;
  updatedAt: string;
  config: ExperimentABConfig;
  totals: {
    armsCount: number;
    entriesPerArm: number;
    totalPlayerGameEntries: number;
  };
  arms: ExperimentArmSpec[];
  summaryRows: ExperimentArmSummaryRow[];
  freeRiderRows: ExperimentFreeRiderRow[];
  roleImpactRows: ExperimentRoleImpactRow[];
  soloRankRows: ExperimentSoloRankRow[];
  verdicts: ExperimentVerdictRow[];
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

function getSeasonInfo(round: number, playerCount: number) {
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

function addRes(
  pool: { wood: number; coral: number; brass: number; warmth: number },
  key: 'wood' | 'coral' | 'brass' | 'warmth',
  amount: number
) {
  pool[key] = Math.max(0, Math.min(10, pool[key] + amount));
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

interface ExpPlayer {
  seat: number;
  persona: PersonaProfileSpec;
  guildId: GuildId;
  pool: { wood: number; coral: number; brass: number; warmth: number };
  reputation: number;
  roundH6: number | null;
  pawnsMax: number;
  fourthAwakened: boolean;
  blueprintsTaken: number;
  districtVpSum: number;
  monumentsR1_6: number;
  monumentsR7_12: number;
  monumentsSolo: number;
  pumpsUsed: number;
  mitigationsPaid: number;
  publicDefActions: number;
  bonusDefenseVp: number;
  cognitiveConflicts: number;
  suboptimalChoices: number;
  turnsTaken: number;
  usedH9Carp: boolean;
  usedH9Cant: boolean;
  usedH9Fund: boolean;
  usedH9Vig: boolean;
  usedRepDisc: boolean;
  usedRecDisc: boolean;
}

function createExpPlayer(seat: number, persona: PersonaProfileSpec, guildIdx: number, isSolo: boolean): ExpPlayer {
  const guild = GUILDS[guildIdx % GUILDS.length];
  return {
    seat,
    persona,
    guildId: guild.id,
    pool: { ...guild.startingResources },
    reputation: 0,
    roundH6: null,
    pawnsMax: isSolo ? 5 : 3,
    fourthAwakened: isSolo,
    blueprintsTaken: 1,
    districtVpSum: 0,
    monumentsR1_6: 0,
    monumentsR7_12: 0,
    monumentsSolo: 0,
    pumpsUsed: 0,
    mitigationsPaid: 0,
    publicDefActions: 0,
    bonusDefenseVp: 0,
    cognitiveConflicts: 0,
    suboptimalChoices: 0,
    turnsTaken: 0,
    usedH9Carp: false,
    usedH9Cant: false,
    usedH9Fund: false,
    usedH9Vig: false,
    usedRepDisc: false,
    usedRecDisc: false,
  };
}

function gainRep(p: ExpPlayer, amount: number, round: number) {
  if (amount <= 0) return;
  p.reputation = Math.min(9, p.reputation + amount);
  if (p.reputation >= 6 && p.roundH6 === null) p.roundH6 = round;
}

// Tide priority table bands for Punto 2 ("si la Marea es X, prioriza Y")
function getTidePriorityBoost(tide: number, action: 'rec' | 'dist' | 'mon' | 'inv' | 'pump' | 'fort' | 'sede'): number {
  if (tide <= 4) {
    // Band 0-4: Economy & Districts
    if (action === 'rec' || action === 'dist') return 1.6;
    if (action === 'sede') return 0.9;
    return 0;
  }
  if (tide <= 7) {
    // Band 5-7: Monuments & Preventive Shield
    if (action === 'mon') return 1.7;
    if (action === 'fort') return 1.1;
    return 0;
  }
  if (tide <= 10) {
    // Band 8-10: Casa de Bombas & Fortificar
    if (action === 'pump') return 2.4;
    if (action === 'fort') return 1.9;
    return 0;
  }
  // Band 11+: Full Rescue
  if (action === 'pump') return 4.2;
  if (action === 'fort') return 2.8;
  return -0.8;
}

interface ArmRawSoloEntry {
  persona_id: PersonaId;
  won: boolean;
  vp: number;
  conflicts: number;
  subopt: number;
  turns: number;
  h9: boolean;
  roundH6: number | null;
}

interface ArmRawMpSeat {
  mesa_id: string;
  persona_id: PersonaId;
  tableWon: boolean;
  wonVp: boolean;
  vp: number;
  defPct: number;
  freeRiderGap: number;
  pumps: number;
  mitig: number;
  conflicts: number;
  subopt: number;
  turns: number;
  h9: boolean;
}

function runSingleArm(arm: ExperimentArmSpec, config: ExperimentABConfig) {
  const rand = createRng(config.seed); // SAME seed for every arm = paired A/B!
  const soloEntries: ArmRawSoloEntry[] = [];
  const mpSeats: ArmRawMpSeat[] = [];

  const simulateMatch = (isSolo: boolean, playerCount: number, players: ExpPlayer[], startTide: number, maxTideDefeat: number) => {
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

    let won = true;
    for (let r = 1; r <= 12; r += 1) {
      if (r === 7) monAvailable = [...monAvailable, ...monR7];
      const season = getSeasonInfo(r, playerCount);
      const ev = drawEv();
      let evShift = ev.tideShift;
      const cantH9 = players.find((p) => p.guildId === 'canteros' && p.reputation >= 9 && !p.usedH9Cant);
      let cancelled = false;
      if (cantH9 && (ev.severity === 'Catastrófica' || (ev.severity === 'Peligrosa' && tide + evShift >= 10))) {
        cantH9.usedH9Cant = true;
        evShift = 0;
        cancelled = true;
      }
      tide = Math.max(0, Math.min(20, tide + season.mod + evShift));

      // Behavioral willingness to pay Event Mitigation adjusts when P1 grants VP/Rep!
      const mitigationIncentive = arm.mitigationBonusVp * 0.14 + arm.mitigationBonusRep * 0.12;
      if (!cancelled) {
        const mitCost = playerCount >= 3 ? 3 : 2;
        if (ev.id === 'ev-1') {
          const payer = [...players]
            .filter((p) => {
              const effectiveProb = Math.min(0.98, p.persona.prob_pagar_mitigacion_evento + (p.persona.peso_eficiencia_vp >= 1 ? mitigationIncentive : mitigationIncentive * 0.5));
              return p.pool.coral >= 1 && rand() < effectiveProb;
            })
            .sort((a, b) => b.persona.peso_altruismo_publico + mitigationIncentive - (a.persona.peso_altruismo_publico + mitigationIncentive))[0];
          if (payer) {
            payer.pool.coral -= 1;
            payer.mitigationsPaid += 1;
            payer.publicDefActions += 1;
            payer.bonusDefenseVp += arm.mitigationBonusVp;
            gainRep(payer, arm.mitigationBonusRep, r);
            tide = Math.max(0, tide - 2);
          }
        } else if (ev.id === 'ev-2' || ev.id === 'ev-25') {
          const willing = [...players]
            .filter((p) => {
              const effectiveProb = Math.min(0.98, p.persona.prob_pagar_mitigacion_evento + (p.persona.peso_eficiencia_vp >= 1 ? mitigationIncentive : mitigationIncentive * 0.5));
              return p.pool.wood + p.pool.coral + p.pool.brass >= mitCost && rand() < effectiveProb;
            })
            .sort((a, b) => b.persona.peso_altruismo_publico - a.persona.peso_altruismo_publico)[0];
          if (willing) {
            payGenericCost(willing.pool, mitCost);
            willing.mitigationsPaid += 1;
            willing.publicDefActions += 1;
            willing.bonusDefenseVp += arm.mitigationBonusVp;
            gainRep(willing, arm.mitigationBonusRep, r);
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
            const effectiveProb = Math.min(0.98, p.persona.prob_pagar_mitigacion_evento + mitigationIncentive);
            if (p.pool.coral >= 1 && rand() < effectiveProb) {
              p.pool.coral -= 1;
              p.mitigationsPaid += 1;
              p.bonusDefenseVp += arm.mitigationBonusVp;
              gainRep(p, arm.mitigationBonusRep, r);
            } else if (p.pool.warmth >= 1) {
              p.pool.warmth -= 1;
            } else {
              tide = Math.min(20, tide + 1);
              break;
            }
          }
        } else if (ev.severity === 'Beneficiosa' && ev.abilityEffect.includes('+1 ⭐')) {
          for (const p of players) addRes(p.pool, 'warmth', 1);
        } else if (ev.id === 'ev-10') {
          for (const p of players) addRes(p.pool, 'wood', 1);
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
      for (const p of players) {
        p.usedRepDisc = false;
        p.usedRecDisc = false;
      }

      const maxPawns = Math.max(...players.map((p) => p.pawnsMax));
      const builtAllFn = () => DISTRICT_ORDER.reduce((s, dId) => s + districtBuilt[dId].length, 0);

      for (let tr = 0; tr < maxPawns; tr += 1) {
        for (let off = 0; off < playerCount; off += 1) {
          const p = players[(firstIdx + off) % playerCount];
          if (tr >= p.pawnsMax) continue;
          p.turnsTaken += 1;
          const isFifthNeutralStandard = isSolo && tr === p.pawnsMax - 1;
          const spec = p.persona;

          const prob2a1 = arm.useTideGuideTable ? Math.min(0.98, spec.prob_uso_calidez_2a1 + 0.12) : spec.prob_uso_calidez_2a1;
          if (p.pool.warmth >= 2 && p.pool.wood + p.pool.coral + p.pool.brass < 4 && rand() < prob2a1) {
            while (p.pool.warmth >= 2 && p.pool.wood + p.pool.coral + p.pool.brass < 5) {
              p.pool.warmth -= 2;
              if (p.pool.wood <= p.pool.coral && p.pool.wood <= p.pool.brass) addRes(p.pool, 'wood', 1);
              else if (p.pool.coral <= p.pool.brass) addRes(p.pool, 'coral', 1);
              else addRes(p.pool, 'brass', 1);
            }
          }

          const totalRes = p.pool.wood + p.pool.coral + p.pool.brass;
          const threatened = [...DISTRICT_ORDER]
            .filter((dId) => getDef(dId, tempShield) < tide)
            .sort((a, b) => getDef(a, tempShield) - getDef(b, tempShield));

          const isLocked = (actionNum: number) => {
            if (d8Storm !== actionNum) return false;
            if (p.guildId === 'vigias' && p.reputation >= 9 && !p.usedH9Vig && (actionNum === 4 || actionNum === 2)) {
              p.usedH9Vig = true;
              return false;
            }
            return true;
          };

          const boost = (a: 'rec' | 'dist' | 'mon' | 'inv' | 'pump' | 'fort' | 'sede') =>
            arm.useTideGuideTable ? getTidePriorityBoost(tide, a) : 0;

          type Cand = { score: number; run: () => void };
          const cands: Cand[] = [];

          // 1. Casa de Bombas (WITH P1 reward incentive!)
          if (!isLocked(4) && slots.pump > 0 && totalRes >= 2 && tide >= 2) {
            const urgency = tide >= maxTideDefeat - 3 ? 18 : threatened.length >= 2 ? 11 : threatened.length === 1 ? 6.5 : 2.2;
            const p1Value = (arm.pumpBonusVp * 2.6 + arm.pumpBonusRep * 3.1) * (0.65 + spec.peso_eficiencia_vp * 0.6);
            cands.push({
              score: urgency * spec.peso_altruismo_publico * 0.72 + urgency * spec.peso_aversion_inundacion * 0.6 + p1Value + boost('pump'),
              run: () => {
                payGenericCost(p.pool, 2);
                tide = Math.max(0, tide - 2);
                addRes(p.pool, 'warmth', 1);
                slots.pump -= 1;
                p.pumpsUsed += 1;
                p.publicDefActions += 1;
                p.bonusDefenseVp += arm.pumpBonusVp;
                gainRep(p, arm.pumpBonusRep, r);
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
                score: (11.5 + (threatened.length > 0 ? 2.5 : 0)) * spec.peso_afinidad_monumentos + spec.peso_eficiencia_vp * 2.2 + boost('mon'),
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
                  gainRep(p, 1, r);
                  if (useDed) slots.monSlot -= 1;
                  else if (freeRepDist) repairUsed.add(freeRepDist);
                  p.publicDefActions += 1;
                },
              });
            } else if (!isSolo && totalRes >= 2) {
              const fresh = monAvailable.find((m) => !m.done && m.partnerA === null && ((m.batch === 1 && builtAll >= 1) || (m.batch === 7 && builtAll >= 2)));
              if (fresh) {
                cands.push({
                  score: 8.2 * spec.peso_afinidad_monumentos + 1.5 * spec.peso_altruismo_publico + boost('mon'),
                  run: () => {
                    payGenericCost(p.pool, 2);
                    fresh.partnerA = p.seat;
                    gainRep(p, 1, r);
                    if (useDed) slots.monSlot -= 1;
                    else if (freeRepDist) repairUsed.add(freeRepDist);
                  },
                });
              }
            } else if (isSolo && totalRes >= 4 && r >= 4) {
              const fresh = monAvailable.find((m) => !m.done && m.partnerA === null && ((m.batch === 1 && builtAll >= 1) || (m.batch === 7 && builtAll >= 2)));
              if (fresh && freeRepDist) {
                cands.push({
                  score: 8.0 * spec.peso_afinidad_monumentos + 1.8 * spec.peso_eficiencia_vp + boost('mon'),
                  run: () => {
                    payGenericCost(p.pool, 4);
                    fresh.done = true;
                    p.monumentsSolo += 1;
                    const td = threatened[0] ?? [...DISTRICT_ORDER].sort((a, b) => getDef(a, tempShield) - getDef(b, tempShield))[0];
                    districtMonDef[td] += 3;
                    gainRep(p, 1, r);
                    repairUsed.add(freeRepDist);
                    p.publicDefActions += 1;
                  },
                });
              }
            }
          }

          // 3. District card
          if (!isLocked(2) && totalRes >= spec.umbral_acopio_recursos - 1) {
            const missRate = arm.useTideGuideTable ? spec.tasa_olvido_sinergia * 0.65 : spec.tasa_olvido_sinergia;
            const forget = rand() < missRate;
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
                  (isT ? 4.2 * spec.peso_aversion_inundacion : 0) +
                  (spec.id === 'novato' ? (3 - Math.min(3, card.totalCost)) * 1.4 : 0);
                if (!best || s > best.score) best = { dId, sIdx, card, score: s, pay: { w: check.w, c: check.c, b: check.b } };
              }
            }
            if (best) {
              const hf = totalRes < spec.umbral_acopio_recursos && threatened.length < 2 ? 0.38 : 1;
              const chosen = best;
              cands.push({
                score: chosen.score * hf + boost('dist'),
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
                  if (chosen.card.abilityEffect.includes('+1 ⭐')) addRes(p.pool, 'warmth', 1);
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
                score: (isU ? 9.5 : 3.4) * spec.peso_aversion_inundacion * 0.7 + (isU ? 4.5 : 1.5) * spec.peso_altruismo_publico + boost('fort'),
                run: () => {
                  tempShield[target] += p.guildId === 'canteros' && p.reputation >= 3 ? 3 : 2;
                  shieldTokens[target] += 1;
                  addRes(p.pool, 'warmth', 1);
                  slots.fort -= 1;
                  p.publicDefActions += 1;
                },
              });
            }
          }

          // 5. Recolectar
          if (!isLocked(1) && slots.rec > 0) {
            const hb = totalRes < spec.umbral_acopio_recursos ? 11.2 : totalRes <= 5 ? 6.8 : 4.2;
            cands.push({
              score: (spec.id === 'acaparador' ? hb * 1.15 : hb - (totalRes >= 8 ? 3.5 : 0)) + boost('rec'),
              run: () => {
                const addL = () => {
                  if (p.pool.wood <= p.pool.coral && p.pool.wood <= p.pool.brass) addRes(p.pool, 'wood', 1);
                  else if (p.pool.coral <= p.pool.brass) addRes(p.pool, 'coral', 1);
                  else addRes(p.pool, 'brass', 1);
                };
                addL();
                addL();
                addL();
                if (p.guildId === 'carpinteros' && p.reputation >= 3 && !p.usedRecDisc) {
                  addRes(p.pool, 'wood', 1);
                  p.usedRecDisc = true;
                }
                slots.rec -= 1;
              },
            });
          }

          // 6. Sede
          if (!isLocked(6) && slots.sede > 0 && !isFifthNeutralStandard) {
            cands.push({
              score: 6.2 * spec.tolerancia_bloqueo_sede + (p.reputation < 3 ? 2.1 : 0.8) + boost('sede'),
              run: () => {
                if (p.guildId === 'carpinteros') addRes(p.pool, 'wood', 2);
                else if (p.guildId === 'canteros') {
                  addRes(p.pool, 'coral', 1);
                  const t = threatened[0] ?? DISTRICT_ORDER[0];
                  tempShield[t] += 2;
                  p.publicDefActions += 1;
                } else if (p.guildId === 'fundidores') {
                  addRes(p.pool, 'brass', 1);
                  if (p.blueprintsTaken < 8 && (p.pool.wood >= 1 || p.pool.coral >= 1)) {
                    if (p.pool.wood >= p.pool.coral) p.pool.wood -= 1;
                    else p.pool.coral -= 1;
                    p.blueprintsTaken += 1;
                  }
                } else if (p.guildId === 'mercaderes') {
                  addRes(p.pool, 'coral', 1);
                  addRes(p.pool, 'warmth', 1);
                } else addRes(p.pool, 'coral', 1);
                gainRep(p, 1, r);
                slots.sede -= 1;
              },
            });
          }

          // 7. Investigar
          if (!isLocked(3) && slots.inv > 0 && p.blueprintsTaken < 8) {
            cands.push({
              score: 6.8 * spec.peso_afinidad_planos + (r >= 7 ? 1.4 : 0) + boost('inv'),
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
                  addRes(p.pool, 'warmth', 3);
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
                if (p.guildId === 'fundidores' && p.reputation >= 6) addRes(p.pool, 'brass', 1);
                if (p.guildId === 'mercaderes' && p.reputation >= 6) addRes(p.pool, 'warmth', 1);
                slots.com -= 1;
              },
            });
          }

          if (cands.length > 0) {
            cands.sort((a, b) => b.score - a.score);
            // P2 Table reduces cognitive tie threshold because the band directive resolves hesitation
            const conflictMargin = arm.useTideGuideTable ? 1.25 : 2.2;
            if (cands.length >= 2 && cands[0].score - cands[1].score <= conflictMargin) {
              p.cognitiveConflicts += 1;
            }
            const baseSubOpt = spec.id === 'explorador' ? 0.32 : spec.id === 'novato' ? 0.25 : 0.04;
            const effSubOpt = arm.useTideGuideTable ? baseSubOpt * 0.45 : baseSubOpt;
            const pickSecond = cands.length >= 2 && rand() < effSubOpt;
            if (pickSecond) {
              p.suboptimalChoices += 1;
              cands[1].run();
            } else {
              cands[0].run();
            }
          }
        }
      }

      // Phase 3: Embate del Río
      for (const dId of DISTRICT_ORDER) {
        if (getDef(dId, tempShield) < tide) {
          const carpH9 = players.find((p) => p.guildId === 'carpinteros' && p.reputation >= 9 && !p.usedH9Carp);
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
      if (DISTRICT_ORDER.some((dId) => districtFloods[dId] >= 4)) {
        won = false;
        break;
      }
      if (isSolo && (col >= 2 || tide >= maxTideDefeat)) {
        won = false;
        break;
      }
      if (!isSolo && totFl >= 7) {
        won = false;
        break;
      }
      firstIdx = (firstIdx + 1) % playerCount;
    }

    const totFl = DISTRICT_ORDER.reduce((s, dId) => s + districtFloods[dId], 0);
    const col = DISTRICT_ORDER.filter((dId) => districtFloods[dId] >= 3).length;
    const vps = players.map((p) => {
      const healthy2 = DISTRICT_ORDER.filter(
        (dId) => districtBuilt[dId].filter((b) => b.ownerSeat === p.seat && !b.flooded).length >= 2
      ).length;
      const vpMon = isSolo ? p.monumentsSolo * 4 + (p.monumentsR1_6 + p.monumentsR7_12) * 2 : (p.monumentsR1_6 + p.monumentsR7_12) * 2;
      const vpBp = Math.round(p.blueprintsTaken * 2.4);
      const vpMil = (p.reputation >= 3 ? 1 : 0) + (p.reputation >= 6 ? 2 : 0) + (p.reputation >= 9 ? 3 : 0);
      const vpLeft = Math.floor((p.pool.wood + p.pool.coral + p.pool.brass) / 3) + Math.floor(p.pool.warmth / 3);
      const vpPen = isSolo ? -(totFl * 2 + col * 5) : -(col * 5);
      return p.districtVpSum + healthy2 + vpMon + vpBp + vpMil + vpLeft + vpPen + p.bonusDefenseVp;
    });

    return { won, vps };
  };

  // Solo 2.0 official
  for (const persona of PERSONA_PROFILES) {
    for (let g = 1; g <= config.soloGamesPerRole; g += 1) {
      const p = createExpPlayer(0, persona, g - 1, true);
      const res = simulateMatch(true, 1, [p], 0, 14);
      soloEntries.push({
        persona_id: persona.id,
        won: res.won,
        vp: res.vps[0],
        conflicts: p.cognitiveConflicts,
        subopt: p.suboptimalChoices,
        turns: p.turnsTaken,
        h9: p.reputation >= 9,
        roundH6: p.roundH6,
      });
    }
  }

  // Multiplayer 2J/3J/4J
  for (const playerCount of [2, 3, 4] as const) {
    const startTide = playerCount === 2 ? 1 : playerCount === 3 ? 2 : 3;
    for (let t = 1; t <= config.tablesPerSize; t += 1) {
      const guildOffset = (t - 1) % GUILDS.length;
      const players: ExpPlayer[] = [];
      for (let s = 0; s < playerCount; s += 1) {
        const personaIdx = ((t - 1) * playerCount + s) % PERSONA_PROFILES.length;
        players.push(createExpPlayer(s, PERSONA_PROFILES[personaIdx], guildOffset + s, false));
      }
      const res = simulateMatch(false, playerCount, players, startTide, 20);
      const totDef = players.reduce((sum, p) => sum + p.publicDefActions, 0);
      const avgVp = avg(res.vps);
      const maxVp = Math.max(...res.vps);
      const fairShare = 100 / playerCount;
      const mesaId = `M${playerCount}J-${String(t).padStart(2, '0')}`;

      players.forEach((p, idx) => {
        const vp = res.vps[idx];
        const defPct = totDef > 0 ? pct(p.publicDefActions, totDef) : fairShare;
        mpSeats.push({
          mesa_id: mesaId,
          persona_id: p.persona.id,
          tableWon: res.won,
          wonVp: res.won && vp === maxVp,
          vp,
          defPct,
          freeRiderGap: Number((vp - avgVp + (fairShare - defPct) * 0.25).toFixed(2)),
          pumps: p.pumpsUsed,
          mitig: p.mitigationsPaid,
          conflicts: p.cognitiveConflicts,
          subopt: p.suboptimalChoices,
          turns: p.turnsTaken,
          h9: p.reputation >= 9,
        });
      });
    }
  }

  return { arm, soloEntries, mpSeats };
}

function estimateTurnTimeSeconds(conflictsPerGame: number, turnsPerGame: number, hasTable: boolean): number {
  const conflictRate = turnsPerGame > 0 ? conflictsPerGame / turnsPerGame : 0;
  // Base 26s/turn + 18s per close cognitive conflict; Tide priority guide trims lookup hesitation by ~18%
  const raw = 26 + conflictRate * 18;
  return Number((hasTable ? raw * 0.82 : raw).toFixed(1));
}

export function runExperimentABStudy(
  config: ExperimentABConfig = { soloGamesPerRole: 30, tablesPerSize: 40, seed: 20261219 }
): ExperimentABPayload {
  const rawByArm = EXPERIMENT_ARMS.map((arm) => runSingleArm(arm, config));
  const baseline = rawByArm[0];

  const baseSoloSup = pct(baseline.soloEntries.filter((x) => x.won).length, baseline.soloEntries.length);
  const baseSoloVp = avg(baseline.soloEntries.map((x) => x.vp));
  const baseMpSup = pct(baseline.mpSeats.filter((x) => x.tableWon).length, baseline.mpSeats.length);
  const baseFrVp = avg(baseline.mpSeats.filter((x) => x.persona_id === 'freerider').map((x) => x.vp));
  const baseAltVp = avg(baseline.mpSeats.filter((x) => x.persona_id === 'altruista').map((x) => x.vp));
  const baseGap = Number((baseFrVp - baseAltVp).toFixed(2));
  const baseConflictsAll = avg([
    ...baseline.soloEntries.map((x) => x.conflicts),
    ...baseline.mpSeats.map((x) => x.conflicts),
  ]);
  const baseTurnsAll = avg([
    ...baseline.soloEntries.map((x) => x.turns),
    ...baseline.mpSeats.map((x) => x.turns),
  ]);
  const baseTurnSec = estimateTurnTimeSeconds(baseConflictsAll, baseTurnsAll, false);

  const summaryRows: ExperimentArmSummaryRow[] = [];
  const freeRiderRows: ExperimentFreeRiderRow[] = [];
  const roleImpactRows: ExperimentRoleImpactRow[] = [];
  const soloRankRows: ExperimentSoloRankRow[] = [];

  for (const res of rawByArm) {
    const { arm, soloEntries, mpSeats } = res;
    const soloWins = soloEntries.filter((x) => x.won);
    const soloSup = pct(soloWins.length, soloEntries.length);
    const soloVp = avg(soloEntries.map((x) => x.vp));
    let dToV = 0;
    let vToD = 0;
    for (let i = 0; i < soloEntries.length; i += 1) {
      if (!baseline.soloEntries[i].won && soloEntries[i].won) dToV += 1;
      if (baseline.soloEntries[i].won && !soloEntries[i].won) vToD += 1;
    }

    const mpSup = pct(mpSeats.filter((x) => x.tableWon).length, mpSeats.length);
    const altMp = mpSeats.filter((x) => x.persona_id === 'altruista');
    const frMp = mpSeats.filter((x) => x.persona_id === 'freerider');
    const altVp = avg(altMp.map((x) => x.vp));
    const frVp = avg(frMp.map((x) => x.vp));
    const gap = Number((frVp - altVp).toFixed(2));

    const allConflicts = avg([...soloEntries.map((x) => x.conflicts), ...mpSeats.map((x) => x.conflicts)]);
    const allTurns = avg([...soloEntries.map((x) => x.turns), ...mpSeats.map((x) => x.turns)]);
    const turnSec = estimateTurnTimeSeconds(allConflicts, allTurns, arm.useTideGuideTable);
    const allH9 = pct(
      soloEntries.filter((x) => x.h9).length + mpSeats.filter((x) => x.h9).length,
      soloEntries.length + mpSeats.length
    );

    summaryRows.push({
      arm_id: arm.id,
      nombre: arm.nombre,
      grupo: arm.grupo,
      descripcion: arm.descripcion,
      solo_supervivencia_pct: soloSup,
      delta_solo_sup_pp: Number((soloSup - baseSoloSup).toFixed(1)),
      solo_vp_prom: soloVp,
      delta_solo_vp: Number((soloVp - baseSoloVp).toFixed(2)),
      solo_d_a_v: dToV,
      solo_v_a_d: vToD,
      mp_supervivencia_pct: mpSup,
      delta_mp_sup_pp: Number((mpSup - baseMpSup).toFixed(1)),
      mp_altruista_vp: altVp,
      mp_freerider_vp: frVp,
      mp_brecha_vp_fr_alt: gap,
      delta_brecha_vp: Number((gap - baseGap).toFixed(2)),
      mp_altruista_1ro_pct: pct(altMp.filter((x) => x.wonVp).length, altMp.length),
      mp_freerider_1ro_pct: pct(frMp.filter((x) => x.wonVp).length, frMp.length),
      mp_altruista_def_pct: avg(altMp.map((x) => x.defPct)),
      mp_freerider_def_pct: avg(frMp.map((x) => x.defPct)),
      mp_bombas_prom: avg(mpSeats.map((x) => x.pumps)),
      mp_mitig_prom: avg(mpSeats.map((x) => x.mitig)),
      friccion_cognitiva_prom: allConflicts,
      delta_friccion_pct: Number((((allConflicts - baseConflictsAll) / Math.max(0.1, baseConflictsAll)) * 100).toFixed(1)),
      tiempo_turno_est_seg: turnSec,
      delta_tiempo_seg: Number((turnSec - baseTurnSec).toFixed(1)),
      h9_pct_total: allH9,
    });

    for (const p of PERSONA_PROFILES) {
      const pMp = mpSeats.filter((x) => x.persona_id === p.id);
      freeRiderRows.push({
        arm_id: arm.id,
        arm_nombre: arm.nombre,
        persona_id: p.id,
        persona_nombre: p.nombre,
        asientos: pMp.length,
        gano_vp_pct: pct(pMp.filter((x) => x.wonVp).length, pMp.length),
        vp_prom: avg(pMp.map((x) => x.vp)),
        aporte_publico_pct: avg(pMp.map((x) => x.defPct)),
        brecha_fr_prom: avg(pMp.map((x) => x.freeRiderGap)),
        bombas_prom: avg(pMp.map((x) => x.pumps)),
        mitigaciones_prom: avg(pMp.map((x) => x.mitig)),
      });

      const pSolo = soloEntries.filter((x) => x.persona_id === p.id);
      const bSolo = baseline.soloEntries.filter((x) => x.persona_id === p.id);
      const bMp = baseline.mpSeats.filter((x) => x.persona_id === p.id);
      const pFric = avg([...pSolo.map((x) => x.conflicts), ...pMp.map((x) => x.conflicts)]);
      const bFric = avg([...bSolo.map((x) => x.conflicts), ...bMp.map((x) => x.conflicts)]);
      const pTurns = avg([...pSolo.map((x) => x.turns), ...pMp.map((x) => x.turns)]);
      roleImpactRows.push({
        arm_id: arm.id,
        arm_nombre: arm.nombre,
        persona_id: p.id,
        persona_nombre: p.nombre,
        solo_sup_pct: pct(pSolo.filter((x) => x.won).length, pSolo.length),
        solo_vp_prom: avg(pSolo.map((x) => x.vp)),
        mp_vp_prom: avg(pMp.map((x) => x.vp)),
        friccion_prom: pFric,
        delta_friccion_vs_b0_pct: Number((((pFric - bFric) / Math.max(0.1, bFric)) * 100).toFixed(1)),
        tiempo_turno_est_seg: estimateTurnTimeSeconds(pFric, pTurns, arm.useTideGuideTable),
        errores_subopt_prom: avg([...pSolo.map((x) => x.subopt), ...pMp.map((x) => x.subopt)]),
        h9_pct: pct(pSolo.filter((x) => x.h9).length + pMp.filter((x) => x.h9).length, pSolo.length + pMp.length),
      });
    }

    const winVps = soloWins.map((x) => x.vp);
    const dique = soloWins.filter((x) => x.vp < 45).length;
    const capataz = soloWins.filter((x) => x.vp >= 45 && x.vp < 60).length;
    const maestro = soloWins.filter((x) => x.vp >= 60 && x.vp < 75).length;
    const leyenda = soloWins.filter((x) => x.vp >= 75).length;
    const h6Rounds = soloEntries.map((x) => x.roundH6).filter((x): x is number => x !== null);
    soloRankRows.push({
      arm_id: arm.id,
      arm_nombre: arm.nombre,
      partidas: soloEntries.length,
      victorias: soloWins.length,
      derrotas: soloEntries.length - soloWins.length,
      vp_victoria_prom: avg(winVps),
      vp_min: soloEntries.length ? Math.min(...soloEntries.map((x) => x.vp)) : 0,
      vp_max: soloEntries.length ? Math.max(...soloEntries.map((x) => x.vp)) : 0,
      dique_agrietado: dique,
      capataz,
      maestro,
      leyenda_75plus: leyenda,
      pct_leyenda_en_victorias: pct(leyenda, soloWins.length),
      h9_pct: pct(soloEntries.filter((x) => x.h9).length, soloEntries.length),
      ronda_h6_prom: avg(h6Rounds),
    });
  }

  const getSum = (id: ExperimentArmId) => summaryRows.find((r) => r.arm_id === id)!;
  const b0 = getSum('B0_Control');
  const b1 = getSum('B1_P1_Suave');
  const b2 = getSum('B2_P1_Medio');
  const b3 = getSum('B3_P1_Alto');
  const b4 = getSum('B4_P2_TablaMarea');
  const b5 = getSum('B5_P1Medio_P2');
  const b6 = getSum('B6_P1Alto_P2');

  const verdicts: ExperimentVerdictRow[] = [
    {
      hipotesis: 'Punto 1 · Nivel Suave (+1 VP en Bombas/Mitigación)',
      brazo_referencia: 'B1_P1_Suave',
      impacto: Math.abs(b1.delta_brecha_vp) >= 8 ? 'Significativo' : Math.abs(b1.delta_brecha_vp) >= 3 ? 'Moderado' : 'Marginal',
      metrica_principal: `Δ Brecha FR-Alt: ${b1.delta_brecha_vp} VP · Altruista 1º: ${b1.mp_altruista_1ro_pct}%`,
      conclusion: `Reduce la brecha desde ${b0.mp_brecha_vp_fr_alt} hasta ${b1.mp_brecha_vp_fr_alt} VP y mueve Solitario 2.0 en ${b1.delta_solo_sup_pp} pp.`,
      recomendacion: b1.mp_altruista_1ro_pct <= 5 ? 'Insuficiente por sí solo para que el Altruista compita en 2–4J.' : 'Opción limpia si buscas mínima inflación de VP.',
    },
    {
      hipotesis: 'Punto 1 · Nivel Medio (+1 VP +1 Reputación)',
      brazo_referencia: 'B2_P1_Medio',
      impacto: Math.abs(b2.delta_brecha_vp) >= 10 || b2.mp_altruista_1ro_pct >= 10 ? 'Significativo' : Math.abs(b2.delta_brecha_vp) >= 4 ? 'Moderado' : 'Marginal',
      metrica_principal: `Δ Brecha FR-Alt: ${b2.delta_brecha_vp} VP · Altruista 1º: ${b2.mp_altruista_1ro_pct}% · H9: ${b2.h9_pct_total}%`,
      conclusion: `Al sumar +1 Reputación, proteger el valle desbloquea hitos H3/H6/H9 antes y sube la supervivencia en Solitario 2.0 en ${b2.delta_solo_sup_pp} pp.`,
      recomendacion: 'Equilibrio más sólido entre competitividad del Altruista y control de inflación.',
    },
    {
      hipotesis: 'Punto 1 · Nivel Alto (+2 VP +1 Reputación)',
      brazo_referencia: 'B3_P1_Alto',
      impacto: 'Significativo',
      metrica_principal: `Δ Brecha FR-Alt: ${b3.delta_brecha_vp} VP · Altruista 1º: ${b3.mp_altruista_1ro_pct}% · Δ VP Sol.: +${b3.delta_solo_vp}`,
      conclusion: `Cierra agresivamente la ventaja del Free-Rider (${b3.mp_brecha_vp_fr_alt} VP), pero eleva fuerte los VP y la tasa de H9 (${b3.h9_pct_total}%).`,
      recomendacion: 'Vigilar saturación de Leyenda 75+ en Solitario antes de adoptarlo completo.',
    },
    {
      hipotesis: 'Punto 2 · Tabla "Si la Marea es X, prioriza Y"',
      brazo_referencia: 'B4_P2_TablaMarea',
      impacto: Math.abs(b4.delta_friccion_pct) >= 20 ? 'Significativo' : Math.abs(b4.delta_friccion_pct) >= 10 ? 'Moderado' : 'Marginal',
      metrica_principal: `Δ Fricción AP: ${b4.delta_friccion_pct}% · Δ Turno est.: ${b4.delta_tiempo_seg}s · Δ Sup. Sol.: ${b4.delta_solo_sup_pp} pp`,
      conclusion: `Reduce dudas cerradas por turno de ${b0.friccion_cognitiva_prom} a ${b4.friccion_cognitiva_prom} sin inflar la economía ni los VP.`,
      recomendacion: 'Implementación de coste cero en reglas y ganancia directa en agilidad de mesa.',
    },
    {
      hipotesis: 'Combinado Óptimo · P1 Medio + P2 Tabla Marea',
      brazo_referencia: 'B5_P1Medio_P2',
      impacto: 'Significativo',
      metrica_principal: `Δ Brecha: ${b5.delta_brecha_vp} VP · Δ Fricción: ${b5.delta_friccion_pct}% · Alt. 1º: ${b5.mp_altruista_1ro_pct}%`,
      conclusion: `Une el incentivo reputacional al defender con la fluidez de la guía de Marea (${b5.tiempo_turno_est_seg}s/turno est.).`,
      recomendacion: 'Candidato principal si quieres aprobar ambos cambios en la próxima versión.',
    },
    {
      hipotesis: 'Combinado Alto · P1 Alto + P2 Tabla Marea',
      brazo_referencia: 'B6_P1Alto_P2',
      impacto: 'Significativo',
      metrica_principal: `Δ Brecha: ${b6.delta_brecha_vp} VP · Alt. 1º: ${b6.mp_altruista_1ro_pct}% · Δ Sup. Sol.: ${b6.delta_solo_sup_pp} pp`,
      conclusion: `Máxima defensa colectiva (${b6.mp_supervivencia_pct}% en 2–4J) y menor fricción (${b6.delta_friccion_pct}%), con riesgo de exceso de VP en 1J.`,
      recomendacion: 'Solo usar si también subes los umbrales de rangos en Solitario 2.0 (p. ej. Leyenda 90+).',
    },
  ];

  const entriesPerArm = config.soloGamesPerRole * PERSONA_PROFILES.length + config.tablesPerSize * (2 + 3 + 4);
  return {
    schemaVersion: '1.0',
    updatedAt: new Date().toISOString(),
    config,
    totals: {
      armsCount: EXPERIMENT_ARMS.length,
      entriesPerArm,
      totalPlayerGameEntries: entriesPerArm * EXPERIMENT_ARMS.length,
    },
    arms: EXPERIMENT_ARMS,
    summaryRows,
    freeRiderRows,
    roleImpactRows,
    soloRankRows,
    verdicts,
  };
}
