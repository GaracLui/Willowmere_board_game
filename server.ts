import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  FifthWorkerMode,
  PlaytestArchivePayload,
  SoloDifficulty,
  SoloMode,
  buildBaselineSolitarioArchive,
  simulateSoloSession,
} from './src/data/willowmereSoloPlaytestEngine';
import {
  CATALOG_DIR,
  PLAYTESTS_DIR,
  writeCatalogFiles,
  writePlaytestArchiveFiles,
} from './scripts/seedPlaytestData';
import {
  PersonaStudyPayload,
  runPersonaBehaviorStudy,
} from './src/data/willowmerePersonaSimEngine';
import {
  PERSONAS_DIR,
  writePersonaStudyFiles,
} from './scripts/seedPersonaStudy';
import {
  ExperimentABPayload,
  runExperimentABStudy,
} from './src/data/willowmereExperimentEngine';
import {
  EXPERIMENTS_DIR,
  writeExperimentABFiles,
} from './scripts/seedExperimentAB';
import {
  BalanceV2Payload,
  runBalanceV2Study,
} from './src/data/willowmereBalanceV2Engine';
import {
  BALANCE_V2_DIR,
  writeBalanceV2Files,
} from './scripts/seedBalanceV2';
import {
  PLAYTEST_V091_DIR,
  loadPreviousBaselines,
  writePlaytestV091Files,
} from './scripts/seedPlaytestV091';
import {
  PlaytestV091Payload,
  runPlaytestV091Study,
} from './src/data/willowmerePlaytestV091Engine';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function stripFrontmatter(md: string): string {
  return md.replace(/^---\s*\n[\s\S]*?\n---\s*\n?/, '').trim();
}

function loadSkillDoc(relativePath: string): string {
  try {
    const fullPath = path.resolve(__dirname, '.skills/willowmere-game-dev', relativePath);
    if (fs.existsSync(fullPath)) {
      return stripFrontmatter(fs.readFileSync(fullPath, 'utf-8'));
    }
  } catch {
    // Fallback to embedded context below
  }
  return '';
}

const FALLBACK_WILLOWMERE_SYSTEM_CONTEXT = `You are the Willowmere Board Game Prompt Optimizer & Tabletop Development Specialist.
You combine best practices from prompt-optimizer agent skills (contract capture, gap analysis, strict constraint preservation, copy-ready output) with board-game-designer & game-design agent skills.

GROUND TRUTH OF "WILLOWMERE: EL VALLE DE LOS SAUCES" (v0.10.0 (Playtest Beta), © 2026 Luis Alfredo Garacciolo):
- Genre: 1–5 player semi-cooperative Eurogame (worker placement, crisis defense, variable guild powers).
- Duration: 12 rounds across 4 seasons (Primavera +1, Verano +2, Otoño +2, Invierno +3; 4–5P: +2/+3/+3/+4) or Short 8 rounds.
- 5 Communal Districts (no player ownership, starting Defense 3): El Muelle Largo (⚓), Mercado de Zarzas (🏪), Jardines de Sauce (🌿), El Taller de Latón (🪚), El Faro de la Ribera (🗼).
- 5 Cross-Species Guilds (otters, turtles, beavers, capybaras, sea lions): Carpinteros (start 3🪵 1🪸), Canteros (start 1🪵 2🪸 1⚙️), Fundidores (start 1🪵 1🪸 2⚙️), Mercaderes (start 1🪵 1🪸 1⚙️ 1⭐), Vigías (start 1🪵 2🪸 1⚙️ 1⭐). Each has a Sede ability + Reputation milestones at 3 (+1 🏆), 6 (+2 🏆), and 9 (+3 🏆) [or optional 2/4/6 fast track in 8-round short mode]. Co-financing a Monument also grants +1 Reputación.
- Resources & Caps: Madera (🪵), Coral/Piedra (🪸), Latón (⚙️), Calidez (⭐). Max 10 per resource, max 10⭐, max River Tide 20. Free Action in Phase 2: 2⭐ -> 1 basic resource (unlimited/round).
- 8 Municipal Actions & D8 Lockout (13 / 15 / 22 / 26 / 30 nodes across 1P–5P): 1. Recolectar (3rd slot opens at 2P+, 4th at 4–5P), 2. Reparar (1/district + dedicated 🏛️ slot at 3–5P), 3. Investigar, 4. Casa de Bombas (-2 Tide, +1⭐, +1/+2 🏆 if >=10/>=15), 5. Fortificar (+1 ficha 🛡️ (+2) and +1 ⭐), 6. Sede del Gremio (1 per active guild), 7. Comerciar, 8. Convocar. Phase 1 order: Event -> Tide -> Effect/Mitigation (1–2J / 3–4J / 5J; 0 basic resources exempt on forced loss) -> D8 (never repeats; Ojo de Tormenta applies here; 2 locks Reparar across all 5 districts).
- Flood & Collapse Rules (Phase 3): Defensa Total < Marea adds 1 permanent 🌊 onto a healthy District card (majority healthy owner chooses own healthy card first if any; rotates card: loses +1 defense/bonuses/abilities, keeps 🏆). Phase 3 shield effects resolve before discarding +2 🛡️ tokens. 3🌊 in 1 district = Colapso (−5 🏆 to all players). Shared Defeat: >=4🌊 in 1 district OR >=7🌊 across valley = group loss with no individual winner (50% kept only as cooperative benchmark).
- Solitario 2.0 ("El Gremio Rival del Estuario"): 4 active workers from R1 + 1 neutral "Estándar" worker (no −1 discount, cannot enter Sede); D8 Rival blocks 1 action slot in Phase 1 (skips 6. Sede on Normal); D12 market rotation (1–10) & Monument Coste A (11–12, R4/R8 guarantee); Coste B 2 res -> 2 🏆 + 1 Rep; difficulty tiers Normal (0/14), Maestro (1/14), Leyenda (2/13, collapse +1 📈). Defeat at >=2 collapses, >=4🌊 in 1 district, or Tide threshold (14 / 13 in Leyenda). Rank ladder: <65 Dique Agrietado / 65–79 Capataz / 80–94 Maestro Hidráulico / 95+ Leyenda.
- Monuments (🏛️): Co-financed by 2 distinct partners (Coste A 2 + Coste B 2; solo pays 100%; req. >=1 District R1, >=2 R7+), all 12 (6 R1 + 6 R7) give +3 permanent defense and 2 🏆 per partner (4 🏆 Solo), never flood, and grant +1 Reputación per paid side.
- Card Pool (114 Poker cards, 63×88 mm): 50 District (10/district, 41🪵/40🪸/41⚙️ = 122 cost / 122 🏆 = 1:1 parity), 12 Monuments, 26 Climate Events, 26 Architectural Blueprints (unlimited hand; exhausted Events/Blueprints decks reshuffle discards). All 114/114 cards have formal effect text + an accessible "En Claro" box. Effect timings: 💥 Inmediato, 🔄 1/ronda, ⚡ 1/partida, ♾️ Pasiva, ⌛ Fin de partida.

ART DIRECTION (when mode is "art"):
- Storybook warm-ink & watercolor river-delta craft illustration: sunlit willow wood, coral masonry, riveted brass gauges, anthropomorphic valley artisans in practical aprons.
- Leave clean top/bottom breathing room for 63×88 mm card headers/text boxes; strictly no embedded text, no plastic 3D toys, no neon sci-fi glow.`;

const SKILL_MASTER_MD = loadSkillDoc('SKILL.md');
const SKILL_DESIGNER_MD = loadSkillDoc('references/board-game-designer.md');
const SKILL_STRATEGIST_MD = loadSkillDoc('references/competitive-eurogame-strategist.md');
const SKILL_DIAGNOSTICS_MD = loadSkillDoc('references/development-diagnostics-qa.md');

const WILLOWMERE_SYSTEM_CONTEXT = SKILL_MASTER_MD
  ? `You are the Willowmere Board Game Prompt Optimizer & Tabletop Development Specialist.\nCombine prompt-optimizer agent skills (contract capture, gap analysis, strict constraint preservation, copy-ready output) with the canonical Willowmere skill below.\n\n${SKILL_MASTER_MD}`
  : FALLBACK_WILLOWMERE_SYSTEM_CONTEXT;

type OptimizationLens = 'balanced' | 'designer' | 'strategist' | 'facilitator' | 'diagnostics';

interface OptimizePromptBody {
  mode?: unknown;
  lens?: unknown;
  draftPrompt?: unknown;
  language?: unknown;
  targetAudience?: unknown;
  contextRef?: {
    type?: unknown;
    id?: unknown;
    label?: unknown;
    summary?: unknown;
  };
}

function getModeInstructions(mode: 'mechanics' | 'playtest' | 'art'): string {
  if (mode === 'mechanics') {
    return `MODE: Mechanics, Balance & Rules Clarity.
- Capture exact deliverable (e.g., new card spec, guild milestone audit, rule rewrite).
- Spot gaps in resource cost parity (🪵+🪸+⚙️ vs defense/🏆/trigger frequency), missing caps (1/r, max 10), missing flooded behavior, or missing "En Claro" wording.
- Produce a crisp copy-ready prompt tailored for an LLM/designer to execute without breaking Willowmere v0.10.0 invariants.`;
  }
  if (mode === 'playtest') {
    return `MODE: Playtest Analysis & Rule Edge-Case Checks.
- Convert playtest observations or rule doubts into a structured diagnostic prompt with explicit player-count matrices (Solo, 2P, 3–4P, 5P), round timing checks (Phase 1–4, Round 7 Monument reveal, Round 12), and quantitative kill/success criteria.
- Identify potential edge-case collisions (D8 lockout, Monument 2-partner stall, Collapse tiebreakers, deck exhaustion).`;
  }
  return `MODE: Card & Board Art Generation Prompts.
- Transform the rough visual idea into a cohesive, production-ready illustration prompt aligned with Willowmere's ink-and-watercolor rivercraft world.
- Spot missing composition, lighting, species/guild wardrobe, camera framing (3:4 or 4:3 card window), and negative constraints (no embedded text, no neon/plastic 3D).`;
}

function getLensInstructions(lens: OptimizationLens): string {
  if (lens === 'strategist') {
    const base = `LENS: Competitive Eurogame Strategist.
- Benchmark every action or card against true opportunity cost (🏆/worker relative to Recolectar 3 res, District 1:1 🏆/cost, and Monument halves 1.00 🏆/res + 1 Rep).
- Audit resource conversion chains (Phase 2 free 2⭐->1 floor vs. 1⭐->1 engines), cap-10 hoarding traps, indirect Guild/action-slot blocking, free-rider loops (skipping District defense vs. majority healthy flood flips), and R1–3 / R7 / R9–12 pacing windows.`;
    return SKILL_STRATEGIST_MD ? `${base}\n\nREFERENCE GUIDE:\n${SKILL_STRATEGIST_MD}` : base;
  }
  if (lens === 'designer') {
    const base = `LENS: Board Game Designer.
- Enforce meaningful trade-offs where optimal decisions depend on current Tide, D8 lockout, and District flood state (reject auto-pick cards).
- Demand one-variable-at-a-time test hypotheses, baseline EV math against v0.10.0 invariants, and zero complexity bloat (fix root cost/cap instead of adding exception rules).`;
    return SKILL_DESIGNER_MD ? `${base}\n\nREFERENCE GUIDE:\n${SKILL_DESIGNER_MD}` : base;
  }
  if (lens === 'facilitator') {
    const base = `LENS: International Playtest Facilitator (3-Tier Protocol).
- Classify the task into Tier 1 (Solo Stress Test), Tier 2 (Group Strategy Test), or Tier 3 (Blind Rules Test — "Observe, Don't Explain").
- Include concrete quantitative kill/pass criteria (60%–75% survival, <65 / 65–79 / 80–94 / 95+ solo rank ladder, ≤1 dead turn/player, zero unprompted manual lookups on En Claro boxes) and post-game debrief questions.`;
    return SKILL_DESIGNER_MD ? `${base}\n\nREFERENCE GUIDE:\n${SKILL_DESIGNER_MD}` : base;
  }
  if (lens === 'diagnostics') {
    const base = `LENS: Development Diagnostics & QA (v0.10.0 Playtest-Grounded).
- Guild Balance & Dead Turns: Target <=6 VP spread and 15%–30% 1st-place equity across all 5 guilds (500-game seed 20261222 benchmark: Carpinteros 55.78 / 45.0% 1st vs. Mercaderes 42.28 / 11.8% 1st; 13.50 VP spread), and diagnose 4P/5P dead-turn spikes (1.78 / 3.21 vs. <=1.0 target).
- Rules Templating & En Claro Linting: Run 5 deterministic checks (timing tag present, explicit cap/cost, flooded-state behavior, En Claro parity with formal rules, zero unanchored pronouns or ambiguous terms).
- Solo 2.0 Difficulty & Rank Calibration: Audit El Gremio Rival del Estuario across Normal (0/14), Maestro (1/14), and Leyenda (2/13, collapse +1 📈) against the <65 / 65–79 / 80–94 / 95+ ladder (currently 0% reach 95+ Leyenda).
- Print-and-Play & TTS Ergonomics: Verify 114-card deck framing, 30 action nodes, 15-page A4 manual readability, <=4000 px textures with pHYs DPI metadata, Custom_Board/Custom_Tile aspect ratios, and rules/Reglas_0.10.0.md sync.`;
    return SKILL_DIAGNOSTICS_MD ? `${base}\n\nREFERENCE GUIDE:\n${SKILL_DIAGNOSTICS_MD}` : base;
  }
  return `LENS: Balanced Willowmere Studio.
- Balance clear prompt contract structure, strict Willowmere v0.10.0 rules grounding, and practical designer usability.`;
}

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  const ALLOWED_PLAYTEST_FILES = new Set([
    'playtest_sesiones.csv',
    'playtest_partidas.csv',
    'playtest_rondas.csv',
    'willowmere_playtests_historico.xlsx',
    'playtest_sessions.json',
  ]);
  const ALLOWED_CATALOG_FILES = new Set([
    'resumen_distritos.csv',
    'cartas_distrito.csv',
    'monumentos_12.csv',
    'eventos_climaticos_y_marea.csv',
    'planos_arquitectonicos.csv',
    'gremios_habilidades_hitos.csv',
    'nodos_tablero_1a5j.csv',
    'willowmere_catalogo_maestro.xlsx',
  ]);

  function loadOrSeedPlaytestArchive(): PlaytestArchivePayload {
    const jsonPath = path.join(PLAYTESTS_DIR, 'playtest_sessions.json');
    if (fs.existsSync(jsonPath)) {
      try {
        return JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as PlaytestArchivePayload;
      } catch {
        // Fallback to rebuilding clean baseline if JSON was corrupted
      }
    }
    const baseline = buildBaselineSolitarioArchive();
    writePlaytestArchiveFiles(baseline);
    return baseline;
  }

  app.get('/api/playtests/archive', (_req: Request, res: Response) => {
    try {
      const archive = loadOrSeedPlaytestArchive();
      if (!fs.existsSync(path.join(CATALOG_DIR, 'willowmere_catalogo_maestro.xlsx'))) {
        writeCatalogFiles();
      }
      res.json(archive);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load playtest archive.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/playtests/run', (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        mode?: unknown;
        difficulty?: unknown;
        fifthWorkerMode?: unknown;
        games?: unknown;
        label?: unknown;
        hypothesis?: unknown;
        seed?: unknown;
      };
      const mode: SoloMode = body.mode === '1.0' ? '1.0' : '2.0';
      const rawDiff = body.difficulty;
      const difficulty: SoloDifficulty =
        mode === '1.0'
          ? 'base'
          : rawDiff === 'maestro' || rawDiff === 'leyenda'
            ? rawDiff
            : 'normal';
      const rawFifth = body.fifthWorkerMode;
      const fifthWorkerMode: FifthWorkerMode =
        mode === '1.0'
          ? 'helper'
          : rawFifth === 'none' || rawFifth === 'helper' || rawFifth === 'standard'
            ? rawFifth
            : 'standard';
      const games = Math.max(5, Math.min(100, Math.round(Number(body.games) || 30)));
      const workerTag =
        mode === '2.0' && fifthWorkerMode === 'helper'
          ? ' + 5º Ayudante'
          : mode === '2.0' && fifthWorkerMode === 'standard'
            ? ' + 5º Estándar'
            : '';
      const label =
        typeof body.label === 'string' && body.label.trim().length > 0
          ? body.label.trim().slice(0, 60)
          : mode === '1.0'
            ? 'Solitario 1.0'
            : `Solitario 2.0 · ${difficulty}${workerTag}`;
      const hypothesis =
        typeof body.hypothesis === 'string' && body.hypothesis.trim().length > 0
          ? body.hypothesis.trim().slice(0, 240)
          : `Sesión adicional ${games} partidas (${mode} · ${difficulty}${workerTag}).`;
      const seed = Number.isFinite(Number(body.seed)) && Number(body.seed) > 0
        ? Math.round(Number(body.seed))
        : Math.floor(Date.now() % 100000000);

      const archive = loadOrSeedPlaytestArchive();
      const nextNum = archive.sessions.length + 1;
      const sessionId = `S${String(nextNum).padStart(2, '0')}`;
      const shortDiff = difficulty === 'base' ? 'Base' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
      const workerSheetCode =
        mode === '2.0' && fifthWorkerMode === 'helper'
          ? 'W5'
          : mode === '2.0' && fifthWorkerMode === 'standard'
            ? 'W5S'
            : '';
      const sheetName = `${sessionId}_Sol${mode === '1.0' ? '1' : '2'}${workerSheetCode}_${shortDiff}`;

      const newSession = simulateSoloSession({
        sessionId,
        sheetName,
        label,
        mode,
        difficulty,
        fifthWorkerMode,
        games,
        seed,
        hypothesis,
        createdAt: new Date().toISOString().slice(0, 10),
      });

      const updated: PlaytestArchivePayload = {
        schemaVersion: archive.schemaVersion || '1.0',
        updatedAt: new Date().toISOString(),
        sessions: [...archive.sessions, newSession],
      };

      writePlaytestArchiveFiles(updated);
      res.json({ session: newSession, archive: updated });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to execute playtest session.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/playtests/download/:filename', (req: Request, res: Response) => {
    const filename = path.basename(String(req.params.filename || ''));
    if (!ALLOWED_PLAYTEST_FILES.has(filename)) {
      res.status(404).json({ error: 'File not found in playtest archive.' });
      return;
    }
    const target = path.join(PLAYTESTS_DIR, filename);
    if (!fs.existsSync(target)) {
      loadOrSeedPlaytestArchive();
    }
    res.download(target, filename);
  });

  // ---- Playtest Oficial 1J–5J v0.9.1 Endpoints ----
  const ALLOWED_PLAYTEST_V091_FILES = new Set([
    'playtest_v091_estudio.json',
    'v091_resumen_mesas_1a5j.csv',
    'v091_solitario_10_vs_20.csv',
    'v091_gremios_balance.csv',
    'v091_perfiles_2a5j.csv',
    'v091_partidas_1j.csv',
    'v091_asientos_2a5j.csv',
    'willowmere_playtest_1a5j_v091.xlsx',
  ]);

  function loadOrSeedPlaytestV091(): PlaytestV091Payload {
    const jsonPath = path.join(PLAYTEST_V091_DIR, 'playtest_v091_estudio.json');
    if (fs.existsSync(jsonPath)) {
      return JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as PlaytestV091Payload;
    }
    const study = runPlaytestV091Study(
      { gamesPerSize: 100, seed: 20261222 },
      loadPreviousBaselines()
    );
    writePlaytestV091Files(study);
    return study;
  }

  app.get('/api/playtest-v091/study', (_req: Request, res: Response) => {
    try {
      res.json(loadOrSeedPlaytestV091());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load Playtest 1J-5J v0.9.1.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/playtest-v091/run', (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as { gamesPerSize?: unknown; seed?: unknown };
      const gamesPerSize = Math.max(20, Math.min(300, Math.round(Number(body.gamesPerSize) || 100)));
      const seed =
        Number.isFinite(Number(body.seed)) && Number(body.seed) > 0
          ? Math.round(Number(body.seed))
          : 20261222;
      const study = runPlaytestV091Study({ gamesPerSize, seed }, loadPreviousBaselines());
      writePlaytestV091Files(study);
      res.json(study);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to run Playtest 1J-5J v0.9.1.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/playtest-v091/download/:filename', (req: Request, res: Response) => {
    const filename = path.basename(String(req.params.filename || ''));
    if (!ALLOWED_PLAYTEST_V091_FILES.has(filename)) {
      res.status(404).json({ error: 'File not found in Playtest v0.9.1 archive.' });
      return;
    }
    const target = path.join(PLAYTEST_V091_DIR, filename);
    if (!fs.existsSync(target)) {
      loadOrSeedPlaytestV091();
    }
    res.download(target, filename);
  });

  app.get('/api/catalog/download/:filename', (req: Request, res: Response) => {
    const filename = path.basename(String(req.params.filename || ''));
    if (!ALLOWED_CATALOG_FILES.has(filename)) {
      res.status(404).json({ error: 'File not found in catalog archive.' });
      return;
    }
    const target = path.join(CATALOG_DIR, filename);
    if (!fs.existsSync(target)) {
      writeCatalogFiles();
    }
    res.download(target, filename);
  });

  const ALLOWED_PERSONA_FILES = new Set([
    'personas_estudio.json',
    'resumen_perfiles.csv',
    'ocho_puntos_clave.csv',
    'solitario2_perfiles_detalle.csv',
    'mesas_2a4j_jugadores.csv',
    'matriz_gremio_perfil.csv',
    'parametros_roles.csv',
    'willowmere_perfiles_8_roles.xlsx',
  ]);

  function loadOrSeedPersonaStudy(): PersonaStudyPayload {
    const jsonPath = path.join(PERSONAS_DIR, 'personas_estudio.json');
    if (fs.existsSync(jsonPath)) {
      try {
        return JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as PersonaStudyPayload;
      } catch {
        // Fallback to clean seed
      }
    }
    const study = runPersonaBehaviorStudy({
      soloGamesPerRole: 30,
      tablesPerSize: 40,
      seed: 20261219,
    });
    writePersonaStudyFiles(study);
    return study;
  }

  app.get('/api/personas/study', (_req: Request, res: Response) => {
    try {
      res.json(loadOrSeedPersonaStudy());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load persona study.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/personas/run', (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        soloGamesPerRole?: unknown;
        tablesPerSize?: unknown;
        seed?: unknown;
      };
      const soloGamesPerRole = Math.max(
        10,
        Math.min(60, Math.round(Number(body.soloGamesPerRole) || 30))
      );
      const tablesPerSize = Math.max(
        10,
        Math.min(80, Math.round(Number(body.tablesPerSize) || 40))
      );
      const seed =
        Number.isFinite(Number(body.seed)) && Number(body.seed) > 0
          ? Math.round(Number(body.seed))
          : Math.floor(Date.now() % 100000000);

      const study = runPersonaBehaviorStudy({ soloGamesPerRole, tablesPerSize, seed });
      writePersonaStudyFiles(study);
      res.json(study);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to re-run persona study.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/personas/download/:filename', (req: Request, res: Response) => {
    const filename = path.basename(String(req.params.filename || ''));
    if (!ALLOWED_PERSONA_FILES.has(filename)) {
      res.status(404).json({ error: 'File not found in personas archive.' });
      return;
    }
    const target = path.join(PERSONAS_DIR, filename);
    if (!fs.existsSync(target)) {
      loadOrSeedPersonaStudy();
    }
    res.download(target, filename);
  });

  const ALLOWED_EXPERIMENT_FILES = new Set([
    'experimento_ab_p1_p2.json',
    'ab_resumen_brazos.csv',
    'ab_brecha_freerider.csv',
    'ab_impacto_roles.csv',
    'ab_rangos_solitario.csv',
    'ab_veredicto_hipotesis.csv',
    'willowmere_experimento_ab_p1_p2.xlsx',
  ]);

  function loadOrSeedExperimentAB(): ExperimentABPayload {
    const jsonPath = path.join(EXPERIMENTS_DIR, 'experimento_ab_p1_p2.json');
    if (fs.existsSync(jsonPath)) {
      try {
        return JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as ExperimentABPayload;
      } catch {
        // Fallback to clean paired seed
      }
    }
    const study = runExperimentABStudy({
      soloGamesPerRole: 30,
      tablesPerSize: 40,
      seed: 20261219,
    });
    writeExperimentABFiles(study);
    return study;
  }

  app.get('/api/experiments/ab', (_req: Request, res: Response) => {
    try {
      res.json(loadOrSeedExperimentAB());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load A/B experiment.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/experiments/run', (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        soloGamesPerRole?: unknown;
        tablesPerSize?: unknown;
        seed?: unknown;
      };
      const soloGamesPerRole = Math.max(
        10,
        Math.min(60, Math.round(Number(body.soloGamesPerRole) || 30))
      );
      const tablesPerSize = Math.max(
        10,
        Math.min(80, Math.round(Number(body.tablesPerSize) || 40))
      );
      const seed =
        Number.isFinite(Number(body.seed)) && Number(body.seed) > 0
          ? Math.round(Number(body.seed))
          : 20261219;

      const study = runExperimentABStudy({ soloGamesPerRole, tablesPerSize, seed });
      writeExperimentABFiles(study);
      res.json(study);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to re-run A/B experiment.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/experiments/download/:filename', (req: Request, res: Response) => {
    const filename = path.basename(String(req.params.filename || ''));
    if (!ALLOWED_EXPERIMENT_FILES.has(filename)) {
      res.status(404).json({ error: 'File not found in experiments archive.' });
      return;
    }
    const target = path.join(EXPERIMENTS_DIR, filename);
    if (!fs.existsSync(target)) {
      loadOrSeedExperimentAB();
    }
    res.download(target, filename);
  });

  const ALLOWED_BALANCE_V2_FILES = new Set([
    'balance_v2_estudio.json',
    'b2_resumen_paquetes.csv',
    'b2_p1_freerider.csv',
    'b2_p2_rangos_solitario.csv',
    'b2_p3_tope10_calidez.csv',
    'b2_p4_gremios_h9.csv',
    'b2_p5_tension_2a4j.csv',
    'willowmere_balance_v2_top5.xlsx',
  ]);

  function loadOrSeedBalanceV2(): BalanceV2Payload {
    const jsonPath = path.join(BALANCE_V2_DIR, 'balance_v2_estudio.json');
    if (fs.existsSync(jsonPath)) {
      try {
        return JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as BalanceV2Payload;
      } catch {
        // Fallback to rebuilding clean paired seed
      }
    }
    const study = runBalanceV2Study({
      soloGamesPerRole: 30,
      tablesPerSize: 40,
      seed: 20261219,
    });
    writeBalanceV2Files(study);
    return study;
  }

  app.get('/api/balance-v2/study', (_req: Request, res: Response) => {
    try {
      res.json(loadOrSeedBalanceV2());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load Balance v2 study.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/balance-v2/run', (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        soloGamesPerRole?: unknown;
        tablesPerSize?: unknown;
        seed?: unknown;
      };
      const soloGamesPerRole = Math.max(
        10,
        Math.min(60, Math.round(Number(body.soloGamesPerRole) || 30))
      );
      const tablesPerSize = Math.max(
        10,
        Math.min(80, Math.round(Number(body.tablesPerSize) || 40))
      );
      const seed =
        Number.isFinite(Number(body.seed)) && Number(body.seed) > 0
          ? Math.round(Number(body.seed))
          : 20261219;

      const study = runBalanceV2Study({ soloGamesPerRole, tablesPerSize, seed });
      writeBalanceV2Files(study);
      res.json(study);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to re-run Balance v2 study.';
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/balance-v2/download/:filename', (req: Request, res: Response) => {
    const filename = path.basename(String(req.params.filename || ''));
    if (!ALLOWED_BALANCE_V2_FILES.has(filename)) {
      res.status(404).json({ error: 'File not found in Balance v2 archive.' });
      return;
    }
    const target = path.join(BALANCE_V2_DIR, filename);
    if (!fs.existsSync(target)) {
      loadOrSeedBalanceV2();
    }
    res.download(target, filename);
  });

  app.post('/api/prompts/optimize', async (req: Request, res: Response) => {
    const body = (req.body || {}) as OptimizePromptBody;
    const mode = body.mode;
    const rawLens = body.lens;
    const lens: OptimizationLens =
      rawLens === 'designer' ||
      rawLens === 'strategist' ||
      rawLens === 'facilitator' ||
      rawLens === 'diagnostics'
        ? rawLens
        : 'balanced';
    const draftPrompt = typeof body.draftPrompt === 'string' ? body.draftPrompt.trim() : '';
    const language = body.language === 'en' ? 'en' : 'es';
    const targetAudience =
      typeof body.targetAudience === 'string' ? body.targetAudience.trim().slice(0, 200) : '';

    if (mode !== 'mechanics' && mode !== 'playtest' && mode !== 'art') {
      res.status(400).json({ error: 'Invalid mode. Expected mechanics, playtest, or art.' });
      return;
    }

    if (!draftPrompt || draftPrompt.length < 4) {
      res.status(400).json({ error: 'Please enter a prompt draft of at least 4 characters.' });
      return;
    }

    if (draftPrompt.length > 6000) {
      res.status(400).json({ error: 'Prompt draft is too long (max 6000 characters).' });
      return;
    }

    const contextSummary =
      body.contextRef && typeof body.contextRef.summary === 'string'
        ? body.contextRef.summary.trim().slice(0, 4000)
        : '';
    const contextLabel =
      body.contextRef && typeof body.contextRef.label === 'string'
        ? body.contextRef.label.trim().slice(0, 200)
        : '';

    let ai: GoogleGenAI;
    try {
      ai = createGeminiClient();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Missing GEMINI_API_KEY.';
      res.status(500).json({ error: msg });
      return;
    }

    const outputLangLabel = language === 'en' ? 'English' : 'Spanish (Español)';
    const userMessage = [
      getModeInstructions(mode),
      getLensInstructions(lens),
      `OUTPUT LANGUAGE: Write all JSON fields in ${outputLangLabel}.`,
      targetAudience ? `TARGET AUDIENCE / TOOL: ${targetAudience}` : '',
      contextLabel ? `ATTACHED WILLOWMERE ELEMENT: ${contextLabel}` : '',
      contextSummary ? `ELEMENT DATA:\n${contextSummary}` : '',
      `USER DRAFT PROMPT:\n${draftPrompt}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userMessage,
        config: {
          systemInstruction: WILLOWMERE_SYSTEM_CONTEXT,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MEDIUM,
          },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              optimizedPrompt: {
                type: Type.STRING,
                description:
                  'A complete, structured, copy-ready prompt incorporating Willowmere v0.10.0 rules, clear output format, and explicit constraints.',
              },
              rationale: {
                type: Type.STRING,
                description:
                  'Concise 1-2 sentence explanation of how the draft was strengthened for Willowmere development.',
              },
              gapsDetected: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  '2-4 specific ambiguities, missing numbers, or missing constraints spotted in the original draft.',
              },
              rulesAndBalanceNotes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  '2-4 concrete Willowmere v0.10.0 balance, rules-interaction, or art-direction notes grounded in the game invariants.',
              },
              suggestedChecklist: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  '2-4 verification items the designer should check before finalizing the output.',
              },
              recommendedTargetModel: {
                type: Type.STRING,
                description:
                  'Recommended downstream model or workflow for executing the optimized prompt (e.g., gemini-4-neon for deep balance math, gemini-3.1-flash-lite-image or gemini-nano-banana-3 for card illustration).',
              },
            },
            required: [
              'optimizedPrompt',
              'rationale',
              'gapsDetected',
              'rulesAndBalanceNotes',
              'suggestedChecklist',
              'recommendedTargetModel',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini request failed.';
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Willowmere Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Willowmere Studio server:', err);
  process.exit(1);
});
