import willowmereMasterSkillRaw from '../../.skills/willowmere-game-dev/SKILL.md?raw';
import developmentDiagnosticsLensRaw from '../../.skills/willowmere-game-dev/references/development-diagnostics-qa.md?raw';

export type PromptOptimizationMode = 'mechanics' | 'playtest' | 'art';
export type PromptOptimizationLens =
  | 'balanced'
  | 'designer'
  | 'strategist'
  | 'facilitator'
  | 'diagnostics';
export type PromptOutputLanguage = 'es' | 'en';

export interface PromptLensMeta {
  id: PromptOptimizationLens;
  label: string;
  shortDesc: string;
}

export interface PublicSkillReference {
  id: string;
  name: string;
  repository: string;
  path: string;
  category: 'Prompt Optimization' | 'Board Game Design';
  summary: string;
  workflowHighlights: string[];
  installHint: string;
  url: string;
}

export interface PromptModeMeta {
  id: PromptOptimizationMode;
  label: string;
  shortDesc: string;
  placeholder: string;
  targetOutputLabel: string;
}

export interface PromptStarterPreset {
  id: string;
  mode: PromptOptimizationMode;
  title: string;
  draftPrompt: string;
  defaultContextType?: 'card' | 'district' | 'guild' | 'manual' | 'none';
  defaultLanguage?: PromptOutputLanguage;
  defaultLens?: PromptOptimizationLens;
}

export interface PromptOptimizationResult {
  optimizedPrompt: string;
  rationale: string;
  gapsDetected: string[];
  rulesAndBalanceNotes: string[];
  suggestedChecklist: string[];
  recommendedTargetModel: string;
}

export interface PromptHistoryEntry {
  id: string;
  createdAt: string;
  mode: PromptOptimizationMode;
  lens?: PromptOptimizationLens;
  language: PromptOutputLanguage;
  draftPrompt: string;
  contextLabel: string;
  result: PromptOptimizationResult;
}

export const PROMPT_LENS_META: PromptLensMeta[] = [
  {
    id: 'balanced',
    label: 'Balanced Studio',
    shortDesc: 'Combines contract clarity, v0.10.0 invariants, and table usability.',
  },
  {
    id: 'strategist',
    label: 'Euro Strategist',
    shortDesc: 'Audits 🏆/action efficiency, conversion chains, hoarding caps & free-rider loops.',
  },
  {
    id: 'designer',
    label: 'Board Game Designer',
    shortDesc: 'Focuses on meaningful trade-offs, baseline EV math & single-variable tuning.',
  },
  {
    id: 'facilitator',
    label: 'Playtest Facilitator',
    shortDesc: 'Builds Solo/Group/Blind protocols, kill criteria & observe-don’t-explain checks.',
  },
  {
    id: 'diagnostics',
    label: 'Diagnostics & QA',
    shortDesc: 'Guild balance, 4–5P dead turns, En Claro linting, Solo 2.0 & PnP/TTS checks.',
  },
];

export const PUBLIC_AGENT_SKILLS: PublicSkillReference[] = [
  {
    id: 'awesome-copilot-prompt-optimizer',
    name: 'Prompt Optimizer (GitHub Awesome Copilot)',
    repository: 'github/awesome-copilot',
    path: 'skills/prompt-optimizer/SKILL.md',
    category: 'Prompt Optimization',
    summary:
      'Convierte borradores vagos en prompts listos para copiar mediante captura de contrato, detección de vacíos, roles explícitos y formato estructurado.',
    workflowHighlights: [
      'Identifica objetivo real, audiencia y restricciones faltantes.',
      'Elimina ambigüedad sin inventar requisitos no solicitados.',
      'Devuelve un bloque único listo para copiar y pegar.',
    ],
    installHint:
      'npx skills add https://github.com/github/awesome-copilot --skill prompt-optimizer',
    url: 'https://github.com/github/awesome-copilot',
  },
  {
    id: 'getsentry-prompt-optimizer',
    name: 'Prompt Optimizer Pipeline (Sentry Skills)',
    repository: 'getsentry/skills',
    path: 'skills/skills/prompt-optimizer/SKILL.md',
    category: 'Prompt Optimization',
    summary:
      'Estandariza la ingeniería de prompts en cuatro pasos: captura de contrato, estrategia de modelo, inventario de contexto y empaquetado verificable.',
    workflowHighlights: [
      'Alinea la profundidad de razonamiento con el tipo de tarea.',
      'Exige inventario explícito de datos y archivos de entrada.',
      'Separa criterios de éxito de instrucciones de formato.',
    ],
    installHint: 'npx skills add https://github.com/getsentry/skills --skill prompt-optimizer',
    url: 'https://github.com/getsentry/skills',
  },
  {
    id: 'samuel-shek-prompt-optimizer',
    name: 'Prompt Optimizer Skill (Zero Bloat)',
    repository: 'Samuel-Shek/prompt-optimizer-skill',
    path: 'SKILL.md',
    category: 'Prompt Optimization',
    summary:
      'Transforma ideas rápidas en prompts precisos preservando intactas todas las restricciones del autor y evitando relleno innecesario.',
    workflowHighlights: [
      'Respeta restricciones numéricas y términos de dominio exactos.',
      'Evita marcadores vacíos ambiguos cuando ya hay contexto.',
      'Ideal para iterar cartas o reglas sin perder tono propio.',
    ],
    installHint: 'Copiar SKILL.md en .skills/prompt-optimizer/SKILL.md',
    url: 'https://github.com/Samuel-Shek/prompt-optimizer-skill',
  },
  {
    id: 'pm-board-game-designer',
    name: 'Board Game Designer Skill',
    repository: 'pm-claude-skills',
    path: 'skills/board-game-designer/SKILL.md',
    category: 'Board Game Design',
    summary:
      'Guía estructurada para pasar de concepto a prototipo jugable: bucle central, fuente de tensión, economía inicial y protocolo de playtest en 3 sesiones.',
    workflowHighlights: [
      'Define bucle central, tensión cooperativa/competitiva y fin de partida.',
      'Exige números iniciales de balance y prueba de coste-beneficio.',
      'Incluye protocolo de 3 sesiones de playtest con criterios de descarte.',
    ],
    installHint: 'Copiar skills/board-game-designer/SKILL.md al directorio de skills',
    url: 'https://github.com/search?q=pm-claude-skills+board-game-designer',
  },
  {
    id: 'awesome-gamedev-skills',
    name: 'Awesome GameDev Agent Skills (Game Design & Card Games)',
    repository: 'gamedev-skills/awesome-gamedev-agent-skills',
    path: 'game-development/game-design/SKILL.md · genres/card-game/SKILL.md',
    category: 'Board Game Design',
    summary:
      'Colección especializada en diseño de bucles de 30 segundos, curvas de dificultad, zonas de cartas, pilas de disparo y economía de recursos.',
    workflowHighlights: [
      'Audita tiempos de disparo (inmediato, 1/ronda, pasiva, fin de partida).',
      'Evalúa flujo de recursos, cuellos de botella y sinergias rotas.',
      'Aporta checklist de claridad para mazos con múltiples tipos de carta.',
    ],
    installHint: 'Explorar game-development/game-design/SKILL.md en el repositorio',
    url: 'https://github.com/gamedev-skills/awesome-gamedev-agent-skills',
  },
  {
    id: 'competitive-eurogame-strategist',
    name: 'Competitive Eurogame Strategist (Integrated Lens)',
    repository: 'willowmere-studio/local-skills',
    path: '.skills/willowmere-game-dev/references/competitive-eurogame-strategist.md',
    category: 'Board Game Design',
    summary:
      'Analytical framework measuring 🏆/action efficiency, resource conversion chains, hoarding limits, indirect blocking, and free-rider deterrence across 1–5P.',
    workflowHighlights: [
      'Benchmarks Municipal Actions & Monument halves vs. District 1:1 parity.',
      'Maps 2⭐->1 floor vs. 1⭐->1 engine spikes and cap-10 bottlenecks.',
      'Tracks R1–3 Convocar windows, R7 Monument pivots, and Winter Tide pressure.',
    ],
    installHint: 'Included in .skills/willowmere-game-dev/references/competitive-eurogame-strategist.md',
    url: 'https://github.com/gamedev-skills/awesome-gamedev-agent-skills',
  },
  {
    id: 'development-diagnostics-qa',
    name: 'Development Diagnostics & QA (Integrated Lens)',
    repository: 'willowmere-studio/local-skills',
    path: '.skills/willowmere-game-dev/references/development-diagnostics-qa.md',
    category: 'Board Game Design',
    summary:
      'Targeted engineering lens for Willowmere’s four key bottlenecks: guild balance spread & 4–5P dead turns, rules templating / En Claro linting, Solo 2.0 rank calibration, and PnP/TTS ergonomics.',
    workflowHighlights: [
      'Benchmarks Carpinteros vs. Mercaderes spread and 5J dead turns (3.21 vs. ≤1.0 target).',
      'Enforces timing prefixes, flooded-card clauses & zero-jargon En Claro checks.',
      'Audits Solo 2.0 Leyenda 95+ reachability and PnP/TTS 4000 px / A4 tolerances.',
    ],
    installHint: 'Included in .skills/willowmere-game-dev/references/development-diagnostics-qa.md',
    url: 'https://github.com/gamedev-skills/awesome-gamedev-agent-skills',
  },
];

// Single source of truth imported directly from .skills/willowmere-game-dev/
export const WILLOWMERE_CUSTOM_SKILL_MD: string = willowmereMasterSkillRaw;
export const DEVELOPMENT_DIAGNOSTICS_LENS_MD: string = developmentDiagnosticsLensRaw;

export const PROMPT_MODE_META: PromptModeMeta[] = [
  {
    id: 'mechanics',
    label: 'Mecánicas, Balance y Reglas',
    shortDesc: 'Diseña o audita cartas, costes, hitos de gremio y redacción En Claro.',
    placeholder:
      'Ej.: Quiero diseñar una carta nueva para El Taller de Latón que cueste 2 Latón y ayude a reducir la Marea o dar Calidez, pero sin romper el Hito 6 de Fundidores...',
    targetOutputLabel: 'Prompt listo para diseñar o equilibrar mecánicas',
  },
  {
    id: 'playtest',
    label: 'Playtest y Casos Límite',
    shortDesc: 'Diagnostica sesiones de prueba, escalado 1–5J y conflictos de reglas.',
    placeholder:
      'Ej.: En partidas de 2 jugadores la Marea sube lento al principio pero nadie co-financia Monumentos antes de la Ronda 7. ¿Cómo diseño una prueba o ajuste de regla para detectarlo?',
    targetOutputLabel: 'Prompt de diagnóstico de playtest y estrés de reglas',
  },
  {
    id: 'art',
    label: 'Arte de Cartas y Tableros',
    shortDesc: 'Genera prompts visuales coherentes con el valle fluvial y sin texto incrustado.',
    placeholder:
      'Ej.: Ilustración para una carta de El Muelle Largo con una nutria carpintera reparando compuertas de madera bajo lluvia suave al amanecer...',
    targetOutputLabel: 'Prompt visual listo para generación de imágenes',
  },
];

export const PROMPT_STARTER_PRESETS: PromptStarterPreset[] = [
  {
    id: 'preset-mech-district-card',
    mode: 'mechanics',
    title: 'Balancear nueva carta de Distrito + En Claro',
    draftPrompt:
      'Diseña 2 propuestas de carta de Distrito para Jardines de Sauce con coste medio (3 recursos) enfocadas en defensa temporal o Calidez, incluyendo efecto formal y texto En Claro.',
    defaultContextType: 'card',
  },
  {
    id: 'preset-mech-district-curve',
    mode: 'mechanics',
    title: 'Auditar curva de 10 cartas de un Distrito',
    draftPrompt:
      'Evalúa la distribución de costes (🪵/🪸/⚙️), paridad 1:1 de Renombre (🏆) y mezcla de momentos de disparo (💥/🔄/⚡/♾️/⌛) de las 10 cartas de este Distrito frente a las 50 cartas del valle.',
    defaultContextType: 'district',
    defaultLanguage: 'es',
    defaultLens: 'strategist',
  },
  {
    id: 'preset-mech-guild-audit',
    mode: 'mechanics',
    title: 'Auditar poder de Hito de Gremio vs. economía',
    draftPrompt:
      'Evalúa si la habilidad de Sede y los Hitos 3, 6 y 9 de un gremio mantienen paridad de valor frente a los otros 4 gremios en partidas cortas de 8 rondas.',
    defaultContextType: 'guild',
  },
  {
    id: 'preset-mech-free-rider-audit',
    mode: 'mechanics',
    title: 'EN: Free-Rider & Monument Deterrence Audit',
    draftPrompt:
      'Audit whether the balanced Monument rules (2 🏆 per half / 4 🏆 Solo, ≥1 R1 / ≥2 R7+ District prerequisite, +1 🏆 Integrity per District with ≥2 healthy cards) keep District building competitive in 3–5 player games.',
    defaultContextType: 'manual',
    defaultLanguage: 'en',
    defaultLens: 'strategist',
  },
  {
    id: 'preset-mech-conversion-chains',
    mode: 'mechanics',
    title: 'EN: Resource Conversion & Cap-10 Bottlenecks',
    draftPrompt:
      'Map all Calidez (⭐) faucets and 1⭐->1 resource engines against the 2⭐->1 Phase 2 baseline floor and the 41🪵 / 40🪸 / 41⚙️ District demand curve to identify hoarding traps or dominant conversion lines.',
    defaultContextType: 'none',
    defaultLanguage: 'en',
    defaultLens: 'strategist',
  },
  {
    id: 'preset-playtest-2p-monuments',
    mode: 'playtest',
    title: 'Checklist de playtest 2J y Monumentos',
    draftPrompt:
      'Crea un protocolo de playtest para evaluar si el requisito de 2 socios en Monumentos y el bloqueo del D8 generan turnos muertos en partidas de 2 jugadores.',
    defaultContextType: 'manual',
    defaultLanguage: 'es',
    defaultLens: 'facilitator',
  },
  {
    id: 'preset-playtest-pacing-1-5p',
    mode: 'playtest',
    title: 'EN: 1–5P Pacing, Convocar R2 Race & 4–5P Seasons',
    draftPrompt:
      'Design a structured Tier 2 Group Strategy playtest stress-testing the Round 2–3 Convocar (4th worker) race at 2P, the Round 7 Monument reveal pivot, and 4–5P seasonal Tide surges (+2/+3/+3/+4) survival margins.',
    defaultContextType: 'manual',
    defaultLanguage: 'en',
    defaultLens: 'strategist',
  },
  {
    id: 'preset-playtest-blind-kit',
    mode: 'playtest',
    title: 'EN: Blind Playtest Friction & En Claro Audit',
    draftPrompt:
      'Generate an English Blind Rules Playtest observer sheet (Observe, Don’t Explain) with pass/kill thresholds focused on Phase 1 ordering, flooded card rotation (keeps 🏆, loses +1 & ability), and Phase 3 shield discard timing.',
    defaultContextType: 'manual',
    defaultLanguage: 'en',
    defaultLens: 'facilitator',
  },
  {
    id: 'preset-playtest-collapse-timing',
    mode: 'playtest',
    title: 'Caso límite: Colapso en Ronda 12 y empates',
    draftPrompt:
      'Analiza posibles ambigüedades cuando un distrito recibe su 3.ª o 4.ª ficha de inundación en la última ronda, incluyendo cartas ya giradas y desempates.',
    defaultContextType: 'manual',
    defaultLanguage: 'es',
    defaultLens: 'designer',
  },
  {
    id: 'preset-diag-guild-deadturns',
    mode: 'mechanics',
    title: 'EN: Guild Parity & 5P Dead-Turn Tuning',
    draftPrompt:
      'Propose a single-variable balance test to close the 13.5 VP guild spread (Carpinteros 55.78 / 45% 1st vs. Mercaderes 42.28 / 11.8% 1st) and reduce 4P–5P dead turns (1.78 / 3.21 per player) toward ≤1.0 without inflating board complexity.',
    defaultContextType: 'guild',
    defaultLanguage: 'en',
    defaultLens: 'diagnostics',
  },
  {
    id: 'preset-diag-enclaro-lint',
    mode: 'mechanics',
    title: 'EN: Rules Templating & En Claro Linter',
    draftPrompt:
      'Audit the attached card/rule wording against Willowmere v0.10.0 templating rules: mandatory timing prefix (💥/🔄/⚡/♾️/⌛), canonical nouns (FORTIFICAR, 1 ficha 🛡️ (+2)), scaling/exemption clauses, flooded-card retention of 🏆, and zero-jargon En Claro clarity.',
    defaultContextType: 'card',
    defaultLanguage: 'en',
    defaultLens: 'diagnostics',
  },
  {
    id: 'preset-diag-solo2-calibration',
    mode: 'playtest',
    title: 'EN: Solo 2.0 Difficulty & 95+ Rank Calibration',
    draftPrompt:
      'Diagnose why Solo 1.0/2.0 hit 44%–48% survival (Leyenda 28%) with 0% of simulated wins reaching Leyenda 95+ (winning VP averages 65.9–75.5). Propose one-variable experiments comparing rank-ladder recalibration vs. Tide ceiling / Rival adjustments.',
    defaultContextType: 'manual',
    defaultLanguage: 'en',
    defaultLens: 'diagnostics',
  },
  {
    id: 'preset-diag-pnp-tts-ergonomics',
    mode: 'playtest',
    title: 'EN: Print-and-Play & TTS Ergonomics Audit',
    draftPrompt:
      'Run a pre-release ergonomics audit across the 15-page A4 Rulebook, Poker/Tarot safe zones, grayscale contrast, TTS GPU texture caps (≤4000 px + pHYs), Custom_Board/Custom_Tile aspect ratios, and Reglas_0.10.0.md parity.',
    defaultContextType: 'manual',
    defaultLanguage: 'en',
    defaultLens: 'diagnostics',
  },
  {
    id: 'preset-art-district-scene',
    mode: 'art',
    title: 'Ilustración de carta de Distrito fluvial',
    draftPrompt:
      'Una tortuga cantera y una nutria ingeniera sellando un dique de piedra coralina y bronce junto al Faro de la Ribera al atardecer.',
    defaultContextType: 'card',
    defaultLanguage: 'es',
    defaultLens: 'balanced',
  },
  {
    id: 'preset-art-monument',
    mode: 'art',
    title: 'Obra de Monumento Comunitario',
    draftPrompt:
      'Gran esclusa mecánica de latón dorado y madera de sauce construida por castores y capibaras en el centro del río.',
    defaultContextType: 'card',
    defaultLanguage: 'es',
    defaultLens: 'balanced',
  },
];
