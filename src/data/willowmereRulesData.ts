import {
  WILLOWMERE_AUTHOR,
  WILLOWMERE_COPYRIGHT_SHORT,
} from './willowmereLegalData';

export type RulebookBlock =
  | {
      kind: 'section';
      number?: string;
      title: string;
    }
  | {
      kind: 'subsection';
      title: string;
    }
  | {
      kind: 'paragraph';
      text: string;
      italic?: boolean;
    }
  | {
      kind: 'bullets';
      items: {
        lead?: string;
        text: string;
        indent?: boolean;
      }[];
    }
  | {
      kind: 'callout';
      title: string;
      lines: string[];
      tone: 'blue' | 'brass';
    }
  | {
      kind: 'flow';
      steps: { badge: string; label: string }[];
    }
  | {
      kind: 'table';
      caption?: string;
      headers: string[];
      colWidths: number[];
      aligns?: ('left' | 'center')[];
      rows: string[][];
      highlightLastRow?: boolean;
    }
  | {
      kind: 'glossary';
      groups: {
        category: string;
        text: string;
      }[];
    }
  | {
      kind: 'faq';
      items: {
        q: string;
        a: string;
      }[];
    }
  | {
      kind: 'diagram';
      variant: 'setup' | 'card-anatomy' | 'flood-resolution';
      title: string;
      heightMm: number;
    }
  | {
      kind: 'icon-legend';
      title?: string;
    };

export interface RulebookPageSpec {
  pageNumber: number;
  id: string;
  chapterLabel: string;
  title: string;
  subtitle: string;
  filename: string;
  blocks: RulebookBlock[];
}

export const RULEBOOK_PAGES: RulebookPageSpec[] = [
  {
    pageNumber: 1,
    id: 'p01',
    chapterLabel: 'Portada · Prólogo · Sección 1 (Parte I)',
    title: 'Willowmere: El Valle de los Sauces',
    subtitle: `Manual Oficial de Reglas v0.10.0 (Playtest Beta) · 09/11/2026 · © 2026 ${WILLOWMERE_AUTHOR}`,
    filename: 'manual_p01.png',
    blocks: [
      {
        kind: 'callout',
        tone: 'blue',
        title: 'Prólogo y Ambientación',
        lines: [
          'En el corazón del delta donde el Río Sauce converge con la ensenada costera, cinco distritos conviven en un equilibrio frágil entre el agua dulce y la salobre. Cada año, con el inicio de la Primavera, las nieves de las cumbres se derriten y las marejadas oceánicas empujan el cauce hacia arriba, amenazando con anegar los talleres y viviendas del valle.',
          'Los artesanos de Willowmere —una comunidad diversa de nutrias, tortugas, castores, capibaras y leones marinos— se organizan en cinco gremios profesionales: Carpinteros, Canteros, Fundidores, Mercaderes y Vigías. Cada gremio reúne a artesanos de todas las especies: una nutria puede empuñar el martillo de carpintero, y un león marino puede llevar la balanza del mercader. Juntos deben reparar los distritos, alzar defensas comunales y co-financiar monumentos para que Willowmere florezca antes del gélido abrazo del Invierno.',
        ],
      },
      {
        kind: 'section',
        number: '1',
        title: 'Componentes del Juego',
      },
      {
        kind: 'subsection',
        title: '1.1. Naipes en Formato Estándar (114 Cartas Poker — 63 × 88 mm)',
      },
      {
        kind: 'bullets',
        items: [
          {
            lead: '50 Cartas de Distrito:',
            text: '10 por cada uno de los 5 distritos del valle (El Muelle Largo, Mercado de Zarzas, Jardines de Sauce, El Taller de Latón y El Faro de la Ribera).',
          },
          {
            lead: '12 Cartas de Monumentos Comunitarios:',
            text: 'obras mayores co-financiadas entre dos socios.',
          },
          {
            lead: '26 Cartas de Eventos Climáticos:',
            text: 'condiciones del río y requisitos de mitigación.',
          },
          {
            lead: '26 Cartas de Planos Arquitectónicos:',
            text: 'objetivos secretos de puntuación, motor y utilidad.',
          },
        ],
      },
      {
        kind: 'diagram',
        variant: 'card-anatomy',
        title: 'Anatomía Visual: Carta de Distrito [🧩] vs. Monumento Comunitario [🏛️]',
        heightMm: 35,
      },
    ],
  },
  {
    pageNumber: 2,
    id: 'p02',
    chapterLabel: 'Sección 1 (Parte II)',
    title: 'Tableros, Peones y Distritos Comunales',
    subtitle: 'Detalle físico de tableros modulares, marcadores y principio cooperativo',
    filename: 'manual_p02.png',
    blocks: [
      {
        kind: 'subsection',
        title: '1.2. Tableros Modulares (Formato A4 · 280 × 210 mm)',
      },
      {
        kind: 'bullets',
        items: [
          {
            lead: 'Tablero Central 1/2 — Distritos y Marea:',
            text: 'reúne los 5 Distritos Comunales con sus marcadores de Defensa Permanente (0–9+), espacios de Defensa Temp. (+2 🛡️), ranuras de Inundación (🌊), Pista de Marea Fluvial (0–20) y la Reserva Comunal.',
          },
          {
            lead: 'Tablero Central 2/2 — Acciones y Rondas:',
            text: 'incluye el Calendario Estacional de 12 Rondas (4 estaciones iguales de 3 rondas), el recordatorio de Acción Gratuita y los 8 Espacios de Acción Municipal (30 casillas Ø 18 mm).',
          },
          {
            lead: '5 Tableros de Gremio (Carpinteros, Canteros, Fundidores, Mercaderes y Vigías):',
            text: 'pistas de Madera (🪵), Coral/Piedra (🪸), Latón (⚙️) y Calidez (⭐) de 0 a 10; Pista de Reputación Gremial (Hitos 3, 6 y 9); Habilidad de Sede y 3 Habilidades de Hito; 10 alojamientos numerados para Indicadores de Gremio; y guía rápida de ronda y puntuación final.',
          },
        ],
      },
      {
        kind: 'subsection',
        title: '1.3. Peones, Indicadores y Fichas de Troquel',
      },
      {
        kind: 'bullets',
        items: [
          {
            lead: '20 Peones de Artesano:',
            text: '4 peones por cada uno de los 5 gremios (3 iniciales + 1 en reposo).',
          },
          {
            lead: '50 Indicadores de Gremio:',
            text: '10 por gremio, destinados a marcar co-financiación en Monumentos.',
          },
          {
            lead: '1 Dado de Evento Fluvial (D8) y Marcadores de Estado:',
            text: '1 marcador de Marea Fluvial, 1 de Ronda Estacional y 5 de Defensa de Distrito.',
          },
          {
            lead: 'Fichas de Reserva Comunal:',
            text: '15 Fichas de Defensa Temp. (+2 🛡️) y 7 Fichas de Inundación (🌊).',
          },
        ],
      },
      {
        kind: 'callout',
        tone: 'brass',
        title: 'Nota fundamental — Distritos Comunales',
        lines: [
          'Los 5 distritos son comunales. No pertenecen a ningún jugador ni gremio. Todos los jugadores contribuyen a defenderlos y todos sufren las consecuencias de una inundación.',
        ],
      },
    ],
  },
  {
    pageNumber: 3,
    id: 'p03',
    chapterLabel: 'Sección 2',
    title: 'Preparación de la Partida (Setup)',
    subtitle: 'Despliegue inicial de mesa, mazos, suministros y ajuste de jugadores',
    filename: 'manual_p03.png',
    blocks: [
      {
        kind: 'section',
        number: '2',
        title: 'Despliegue Paso a Paso',
      },
      {
        kind: 'bullets',
        items: [
          {
            lead: '1. Colocación de los Tableros Centrales:',
            text: 'sitúa ambos tableros centrales lado a lado en el centro: Distritos y Marea (1/2) y Acciones y Rondas (2/2). En el 1/2, coloca el Marcador de Marea según el número de jugadores (1J: Nivel 0 · 2J: Nivel 1 · 3J: Nivel 2 · 4–5J: Nivel 3), los 5 Marcadores de Defensa en Nivel 3 y las fichas 🌊 y +2 🛡️ en la Reserva Comunal. En el 2/2, coloca el Marcador de Ronda en Ronda 1 (Primavera).',
          },
          {
            lead: '2. Preparación de los Mazos:',
            text: 'Eventos (26): baraja el mazo. Planos (26): baraja y revela 3 (sin límite de mano; si un mazo de Eventos o Planos se agota, baraja su descarte). Monumentos (12): separa al azar 6 boca arriba en la zona comunal (los otros 6 se revelan al inicio de la Ronda 7). Distritos (50): separa por distrito (5 mazos de 10) y revela 2 por distrito (10 visibles); repón inmediatamente al tomar una, salvo si ese mazo se agota.',
          },
          {
            lead: '3. Preparación de cada Jugador:',
            text: 'cada jugador elige (o recibe al azar) un Gremio y toma su Tablero de Gremio, 4 Peones de su color (el 4.º en el espacio "En Reposo", salvo en solitario donde los 4 propios inician activos), clavija de reputación en la casilla 0 y el suministro inicial impreso en su tablero (Carpinteros 3🪵/1🪸 · Canteros 1🪵/2🪸/1⚙️ · Fundidores 1🪵/1🪸/2⚙️ · Mercaderes 1🪵/1🪸/1⚙️+1⭐ · Vigías 1🪵/2🪸/1⚙️+1⭐). Roba 2 cartas de Plano, elige 1 y devuelve la otra al fondo del mazo.',
          },
          {
            lead: '4. Jugador Inicial:',
            text: 'se determina al azar y recibe el marcador de primer jugador.',
          },
        ],
      },
      {
        kind: 'diagram',
        variant: 'setup',
        title: 'Esquema de Mesa: Disposición Modular con 2 Tableros Centrales (280 × 210 mm)',
        heightMm: 36,
      },
      {
        kind: 'callout',
        tone: 'blue',
        title: 'Nota de escalado (1–5 jugadores)',
        lines: [
          'Los 5 distritos están siempre en juego, pero solo se activan tantos gremios como jugadores haya. Los gremios no elegidos no participan y sus habilidades no están disponibles.',
          'En solitario (1P), comienzas con tus 4 peones propios activos desde la Ronda 1 más 1 peón neutral de ayuda.',
        ],
      },
    ],
  },
  {
    pageNumber: 4,
    id: 'p04',
    chapterLabel: 'Sección 3',
    title: 'Estructura de la Partida: Las 4 Estaciones',
    subtitle: 'Calendario de partida larga o corta y modificadores estacionales de marea',
    filename: 'manual_p04.png',
    blocks: [
      {
        kind: 'section',
        number: '3',
        title: 'Duración y Calendario Fluvial',
      },
      {
        kind: 'table',
        caption: '3.1. Partida Larga (12 rondas)',
        headers: ['Estación', 'Rondas', 'Modificador por Estación'],
        colWidths: [64, 56, 64],
        aligns: ['left', 'center', 'center'],
        rows: [
          ['🌸 Primavera', 'Rondas 1 a 3', '+1 📈 (+2 en 4–5J)'],
          ['☀️ Verano', 'Rondas 4 a 6', '+2 📈 (+3 en 4–5J)'],
          ['🍂 Otoño', 'Rondas 7 a 9', '+2 📈 (+3 en 4–5J)'],
          ['❄️ Invierno', 'Rondas 10 a 12', '+3 📈 (+4 en 4–5J)'],
        ],
      },
      {
        kind: 'table',
        caption: '3.2. Partida Corta (8 rondas)',
        headers: ['Estación', 'Rondas', 'Modificador por Estación'],
        colWidths: [64, 56, 64],
        aligns: ['left', 'center', 'center'],
        rows: [
          ['🌸 Primavera', 'Rondas 1 a 2', '+1 📈 (+2 en 4–5J)'],
          ['☀️ Verano', 'Rondas 3 a 4', '+2 📈 (+3 en 4–5J)'],
          ['🍂 Otoño', 'Rondas 5 a 6', '+2 📈 (+3 en 4–5J)'],
          ['❄️ Invierno', 'Rondas 7 a 8', '+3 📈 (+4 en 4–5J)'],
        ],
      },
      {
        kind: 'subsection',
        title: '3.3. Regla del Modificador Estacional y Ajuste por Jugadores',
      },
      {
        kind: 'paragraph',
        text: 'Al inicio de cada Estación, suma una sola vez el Modificador de esa Estación al Marcador de Marea. Cada ronda, suma además el valor 📈 de la carta de Evento revelada. La Marea nunca supera 20.',
      },
      {
        kind: 'bullets',
        items: [
          { lead: 'Marea inicial por mesa:', text: '1J: Nivel 0 · 2J: Nivel 1 · 3J: Nivel 2 · 4–5J: Nivel 3.' },
          { lead: '4–5 jugadores:', text: 'Añade +1 📈 al modificador de cada Estación (Primavera +2, Verano +3, Otoño +3, Invierno +4).' },
          { lead: 'Partida Corta (8 rondas):', text: 'los Hitos Gremiales pueden seguir la pista rápida opcional 2 / 4 / 6 (en lugar de 3 / 6 / 9), además del +1 Reputación por co-financiar Monumentos.' },
        ],
      },
    ],
  },
  {
    pageNumber: 5,
    id: 'p05',
    chapterLabel: 'Sección 4 (Parte I)',
    title: 'Secuencia de Ronda, Fase 1 y Efectos de Cartas',
    subtitle: 'Flujo de las cuatro fases, eventos climáticos, bloqueo D8 y disparadores',
    filename: 'manual_p05.png',
    blocks: [
      {
        kind: 'section',
        number: '4',
        title: 'Secuencia de una Ronda',
      },
      {
        kind: 'flow',
        steps: [
          { badge: 'FASE 1', label: 'Clima y Marea' },
          { badge: 'FASE 2', label: 'Asignar Artesanos' },
          { badge: 'FASE 3', label: 'El Embate del Río' },
          { badge: 'FASE 4', label: 'Mantenimiento' },
        ],
      },
      {
        kind: 'subsection',
        title: 'Fase 1: Clima y Marea',
      },
      {
        kind: 'bullets',
        items: [
          {
            lead: '1. Revelar Evento:',
            text: 'el jugador inicial revela la carta superior del mazo de Eventos Climáticos.',
          },
          {
            lead: '2. Subida de Marea:',
            text: 'al inicio de una nueva Estación, suma una sola vez el Modificador Estacional (Sección 3.3). Cada ronda, suma el valor 📈 de la carta de Evento. La Marea nunca supera 20.',
          },
          {
            lead: '3. Efecto Climático y Mitigación:',
            text: 'aplica el texto del evento en estricto orden (antes de tirar el D8). Las mitigaciones grupales escalan por mesa (1–2J / 3–4J / 5J o 1/jugador) y cualquier mezcla de jugadores puede aportarlas. Los eventos opcionales de construir en Fase 1 (Los Fuegos Rotos, La Estación Seca, Sal y Óxido) permiten reparar 1 Distrito o Monumento antes del D8 pagando su coste normal + 1 extra sin gastar peón. En pérdidas forzadas ("Todos: −1 recurso"), quien tenga 0 recursos básicos queda exento.',
          },
          {
            lead: '4. Alerta de Tormenta D8:',
            text: 'tira el D8 hasta que salga un número distinto al de la ronda anterior (aquí aplica Ojo de Tormenta de Vigías). El número resultante bloquea temporalmente esa Acción Municipal en Fase 2 (si sale 2, bloquea Reparar en los 5 distritos, sin anular construcciones ya resueltas en el paso 3).',
          },
        ],
      },
      {
        kind: 'callout',
        tone: 'blue',
        title: 'Tipos y Momentos de Efectos de Cartas',
        lines: [
          '🔄 Una vez por ronda: pueden activarse una vez por ronda, antes o después de la acción que coloca el trabajador.',
          '💥 Inmediato: se resuelven inmediatamente al construir o al cumplirse su disparador.',
          '⚡ 1/partida: habilidad de un solo uso que puedes activar cuando se cumpla su momento indicado (sin perder la carta).',
          '♾️ Pasiva: son permanentes mientras la carta no esté inundada.',
          '⌛ Fin de partida: se evalúan al final de la partida.',
        ],
      },
    ],
  },
  {
    pageNumber: 6,
    id: 'p06',
    chapterLabel: 'Sección 4 (Parte II)',
    title: 'Fase 2: Asignación de Artesanos y Capacidades',
    subtitle: 'Colocación por turnos horarios, nodos por número de jugadores y Acción Gratuita',
    filename: 'manual_p06.png',
    blocks: [
      {
        kind: 'subsection',
        title: 'Fase 2: Convocatoria y Asignación de Artesanos',
      },
      {
        kind: 'paragraph',
        text: 'Comenzando por el jugador inicial y en sentido horario, los jugadores colocan alternativamente 1 peón en un espacio de acción disponible (no bloqueado por el D8) hasta colocar todos sus peones (3 base, o 4 tras Convocar; en solitario, tus 4 propios inician activos).',
      },
      {
        kind: 'table',
        caption: 'Capacidad y Escalado Dinámico de Trabajadores (30 nodos máximos)',
        headers: ['Acción Municipal', '1P', '2P', '3P', '4P', '5P'],
        colWidths: [64, 24, 24, 24, 24, 24],
        aligns: ['left', 'center', 'center', 'center', 'center', 'center'],
        rows: [
          ['1. Recolectar [🧺]', '2', '3', '3', '4', '4'],
          ['2. Reparar [🛠️]', '5 (1/dist.)', '5 (1/dist.)', '6 (+1 🏛️)', '6 (+1 🏛️)', '6 (+1 🏛️)'],
          ['3. Investigar Plano [🗺️]', '1', '1', '2', '2', '3'],
          ['4. Casa de Bombas [🚰]', '1', '1', '2', '3', '3'],
          ['5. Fortificar [🏰]', '1', '1', '2', '3', '3'],
          ['6. Sede del Gremio [⛺] (1/gremio)', '1', '2', '3', '4', '5'],
          ['7. Comerciar [⚖️]', '1', '1', '2', '2', '3'],
          ['8. Convocar [🏮]', '1', '1', '2', '2', '3'],
          ['TOTAL CASILLAS', '13', '15', '22', '26', '30'],
        ],
        highlightLastRow: true,
      },
      {
        kind: 'callout',
        tone: 'brass',
        title: 'Acción Gratuita: Convertir Calidez (en tu turno)',
        lines: [
          'En cualquier momento de tu turno durante la Fase 2 (antes o después de colocar un trabajador), puedes pagar 2 ⭐ para obtener 1 recurso básico a elección (🪵, 🪸 o ⚙️) de la reserva comunal. No consume trabajador y no tiene límite por ronda. No puede usarse en Fase 1 ni Fase 3.',
          'Límite y Escalado 1–5J: máximo 10 ⭐ por jugador. En 1–2J hay 1 sola casilla de Bombas/Fortificar; desde 3J se abre la 6.ª casilla exclusiva de Monumento [🏛️] en Reparar. El mazo de Eventos adapta sus mitigaciones y castigos al tamaño de mesa (1–2J / 3–4J / 5J) y en 4–5J cada Estación suma +1 📈 (+2/+3/+3/+4) para equilibrar las 26–30 casillas.',
        ],
      },
    ],
  },
  {
    pageNumber: 7,
    id: 'p07',
    chapterLabel: 'Sección 4 (Parte III)',
    title: 'Las 8 Acciones Municipales (1 a 4)',
    subtitle: 'Recolectar, Reparar Distritos y Monumentos, Investigar y Casa de Bombas',
    filename: 'manual_p07.png',
    blocks: [
      {
        kind: 'subsection',
        title: '1. Recolectar [🧺]',
      },
      {
        kind: 'paragraph',
        text: 'Obtén exactamente 3 recursos. Elige: 3 recursos del mismo tipo, o 2 de un tipo + 1 de otro tipo. No puedes tomar 2+2+1 ni mezclar más de dos tipos.',
      },
      {
        kind: 'subsection',
        title: '2. Reparar [🛠️]',
      },
      {
        kind: 'bullets',
        items: [
          {
            lead: 'Carta de Distrito [🧩]:',
            text: 'elige una Carta de Distrito visible de cualquier distrito, paga el coste exacto en recursos y colócala frente a ti en tu zona personal. Efectos inmediatos: aumenta permanentemente la Defensa del distrito de origen de la carta en +1, aplica el bono impreso de la carta al distrito de origen (si lo tiene) y desbloquea la habilidad de la carta.',
          },
          {
            lead: 'ó Carta de Monumento [🏛️]:',
            text: 'paga Coste A o Coste B y avanza +1 en tu pista de Reputación Gremial (ver Regla Especial 4A; desde 3J cuenta con su propia casilla dedicada 🏛️ en Reparar).',
          },
        ],
      },
      {
        kind: 'callout',
        tone: 'brass',
        title: 'Aclaración importante sobre Reparar',
        lines: [
          'Las cartas construidas se colocan frente a ti (en tu zona personal), pero su defensa y bonos van al distrito de origen de la carta (el que figura en su nombre), no a un "distrito tuyo". Los distritos son comunales.',
        ],
      },
      {
        kind: 'subsection',
        title: '3. Investigar [🗺️]',
      },
      {
        kind: 'paragraph',
        text: 'Reclama 1 carta de las 3 cartas visibles de 📐 Plano (al reclamar, revela otra para mantener 3 visibles), ó roba la carta superior del mazo de Planos.',
      },
      {
        kind: 'subsection',
        title: '4. Casa de Bombas [🚰]',
      },
      {
        kind: 'paragraph',
        text: 'Paga 2 recursos de tu elección de tu pista personal a la reserva comunal. Reduce la Marea en −2. Recibe +1 ⭐. Si la Marea era ≥10, recibe +1 🏆 adicional; si era ≥15, +2 🏆 adicionales en lugar de +1.',
      },
    ],
  },
  {
    pageNumber: 8,
    id: 'p08',
    chapterLabel: 'Sección 4 (Parte IV) · Sección 4A',
    title: 'Acciones Municipales (5 a 8) y Monumentos',
    subtitle: 'Fortificar, Sede del Gremio, Comerciar, Convocar y Co-financiación de Monumentos',
    filename: 'manual_p08.png',
    blocks: [
      {
        kind: 'subsection',
        title: '5. Fortificar [🏰]',
      },
      {
        kind: 'paragraph',
        text: 'Coloca 1 ficha de 🛡️ Defensa Temp. en cualquier distrito comunal (máx. 3 fichas/distrito; cada ficha aporta +2 Defensa en Fase 3) y gana +1 ⭐ de Calidez.',
      },
      {
        kind: 'subsection',
        title: '6. Sede del Gremio [⛺]',
      },
      {
        kind: 'paragraph',
        text: 'Activa la Habilidad de Sede exclusiva de tu gremio (Sección 8; siempre otorga al menos 1 recurso básico) y avanza +1 casilla en tu pista de Reputación Gremial (también avanzas +1 al pagar un lado de Monumento 🏛️). En los Hitos 3, 6 y 9 (o 2, 4 y 6 en Partida Corta de 8 rondas) desbloqueas habilidades permanentes y +1, +2 y +3 🏆 al final.',
      },
      {
        kind: 'subsection',
        title: '7. Comerciar [⚖️]  ·  8. Convocar [🏮]',
      },
      {
        kind: 'bullets',
        items: [
          {
            lead: '7. Comerciar [⚖️]:',
            text: 'intercambia hasta 2 recursos con la reserva a ratio 2:1, ó intercambia 1:1 con otro jugador que acepte. (No permite convertir ⭐ con la reserva: usa la Acción Gratuita.)',
          },
          {
            lead: '8. Convocar [🏮]:',
            text: 'si has construido al menos 1 Carta de Distrito durante la partida, paga (1 🪵 + 1 🪸 + 1 ⚙️) para despertar tu 4.º trabajador (disponible desde la siguiente ronda), ó recibe +3 Calidez (⭐).',
          },
        ],
      },
      {
        kind: 'section',
        number: '4A',
        title: 'Regla Especial: Co-financiamiento de Monumentos [🏛️]',
      },
      {
        kind: 'bullets',
        items: [
          {
            lead: 'Aparición, Requisito y Capacidad:',
            text: '6 Monumentos al azar boca arriba en Ronda 1; los 6 restantes en Ronda 7 (Llamamiento de Otoño). No hay límite de monumentos por distrito. Requisito de Obra: debes haber construido al menos 1 Carta de Distrito para co-financiar Monumentos de Ronda 1, y al menos 2 Cartas de Distrito para los de Ronda 7+.',
          },
          {
            lead: '1. Iniciar la obra:',
            text: 'cada Monumento tiene Coste A (izquierda) y Coste B (derecha) de 2 recursos cada uno. Un jugador realiza Reparar, elige un Monumento disponible, paga un lado, coloca su indicador y avanza +1 en su pista de Reputación.',
          },
          {
            lead: '2. Completar, Socios y Solitario:',
            text: 'otro jugador realiza Reparar, paga el coste restante, coloca su indicador y avanza +1 Reputación. Ambos son socios (un coste no se divide), anotan 2 🏆 al final y usan la habilidad compartida (1/ronda por socio salvo indicación). Se sitúa junto a 1 distrito para darle +3 Defensa. El indicador no se retira; si no se completa, no puntúa. En Solitario pagas ambos costes (4 rec.), anotas 4 🏆 y usas la habilidad 1/ronda.',
          },
        ],
      },
    ],
  },
  {
    pageNumber: 9,
    id: 'p09',
    chapterLabel: 'Sección 4B · Sección 4C',
    title: 'Fase 3 (El Embate) y Fase 4 (Mantenimiento)',
    subtitle: 'Cálculo de Defensa Total, giro por inundación, colapso y fin de ronda',
    filename: 'manual_p09.png',
    blocks: [
      {
        kind: 'section',
        number: '4B',
        title: 'Fase 3: El Embate del Río (Resolución de Marea)',
      },
      {
        kind: 'callout',
        tone: 'blue',
        title: 'Fórmula de Defensa Total por Distrito',
        lines: [
          'Defensa Total = 3 (Base) + 1 por cada carta de Distrito construida no inundada + bono impreso de cada carta no inundada + 3 Defensa por cada Monumento + fichas de Defensa Temp. (+2 🛡️ c/u).',
          'Si Defensa Total ≥ Marea Actual: el distrito resiste. Si Defensa Total < Marea Actual: ¡Inundación (🌊)!',
        ],
      },
      {
        kind: 'bullets',
        items: [
          { lead: 'Permanencia Inmutable:', text: 'las fichas de Inundación (🌊) NO se retiran jamás.' },
          {
            lead: 'Colocación por carta:',
            text: 'coloca la ficha sobre 1 carta de Distrito sana de ese distrito (elige el jugador con más cartas sanas allí; en empate, el jugador inicial). Quien elige debe girar primero una de sus propias cartas sanas si tiene al menos una en ese distrito. La carta girada pierde su +1, bono y habilidades, pero conserva su Renombre (🏆).',
          },
          {
            lead: 'Sin cartas que girar:',
            text: 'la ficha se coloca en el marcador del distrito y cuenta igualmente para el colapso.',
          },
          {
            lead: 'Colapso Hidráulico y Desgaste:',
            text: 'al recibir una 3.ª ficha 🌊, el distrito entra en Colapso (−5 🏆 para todos al final). Antes del descarte final, aplica efectos de Fase 3 sobre fichas 🛡️ (ej. Esclusa, Marejada Nocturna). Luego se descartan todas las fichas +2 🛡️ usadas.',
          },
        ],
      },
      {
        kind: 'diagram',
        variant: 'flood-resolution',
        title: 'Diagrama de Fase 3: Comparación Defensa vs. Marea, Giro de Carta y Colapso',
        heightMm: 34,
      },
      {
        kind: 'callout',
        tone: 'brass',
        title: 'Condiciones de Derrota Compartida',
        lines: [
          'Derrota grupal inmediata si un distrito llega a ≥ 4 🌊, o si el total del valle llega a ≥ 7 🌊. Si el valle cae, todos los jugadores pierden la partida sin ganador individual (pueden anotar el 50 % de su puntuación como marca de desempeño cooperativo).',
        ],
      },
      {
        kind: 'section',
        number: '4C',
        title: 'Fase 4: Mantenimiento y Cambio de Ronda',
      },
      {
        kind: 'bullets',
        items: [
          {
            lead: '1–2. Recuperación y Turno:',
            text: 'los jugadores recuperan todos sus peones y el marcador de jugador inicial pasa en sentido horario.',
          },
          {
            lead: '3–5. Avance, Mazos y Limpieza:',
            text: 'avanza el Marcador de Ronda (en Ronda 7 revela los 6 Monumentos restantes). Si se agota el mazo de Planos o Eventos, baraja su pila de descartes (no hay límite de Planos en mano). Si fue la última ronda (12 o 8), termina y se puntúa. Retira el bloqueo del D8.',
          },
        ],
      },
    ],
  },
  {
    pageNumber: 10,
    id: 'p10',
    chapterLabel: 'Sección 5 · Sección 6',
    title: 'Puntuación Final y Modo Solitario',
    subtitle: 'Conteo de Renombre (🏆), criterios de desempate y variante en solitario',
    filename: 'manual_p10.png',
    blocks: [
      {
        kind: 'section',
        number: '5',
        title: 'Puntuación Final y Victoria',
      },
      {
        kind: 'paragraph',
        text: 'Al concluir la última ronda, cada jugador suma su Renombre (🏆) según los siguientes conceptos:',
      },
      {
        kind: 'bullets',
        items: [
          { lead: '1. Cartas de Distrito e Integridad:', text: 'suma el Renombre impreso de cada carta construida (incluidas las inundadas). Además, ganas +1 🏆 de Integridad Arquitectónica por cada distrito comunal donde conserves ≥2 cartas sanas (sin inundar) al final.' },
          { lead: '2. Monumentos:', text: 'suma el Renombre de los monumentos completados en los que participaste como socio (2 🏆 c/u en 2–5J; 4 🏆 en Solitario al pagar el 100 %).' },
          { lead: '3. Planos Completados:', text: 'evalúa las condiciones ⌛ de tus planos.' },
          { lead: '4. Hitos Gremiales:', text: '+1 🏆 (Hito 3) + +2 🏆 (Hito 6) + +3 🏆 (Hito 9) alcanzados.' },
          { lead: '5. Reservas:', text: 'cada 3 recursos sobrantes = 1 🏆; cada 3 ⭐ = 1 🏆 (límite 10 ⭐).' },
          { lead: '6. Penalización por Inundación:', text: 'cada 🌊 en cualquier distrito del valle = −2 🏆; cada distrito con Colapso (3 🌊) = −5 🏆 adicionales.' },
        ],
      },
      {
        kind: 'callout',
        tone: 'blue',
        title: 'Criterios de Desempate (en orden)',
        lines: [
          '1. Mayor número de cartas de Distrito construidas · 2. Mayor número de Monumentos co-financiados · 3. Mayor cantidad de recursos al final · 4. Dado D8.',
        ],
      },
      {
        kind: 'section',
        number: '6',
        title: 'Variante en Solitario: "El Guardián del Cauce Silencioso"',
      },
      {
        kind: 'bullets',
        items: [
          { lead: '1. Control:', text: 'controlas los 5 distritos comunales con 4 trabajadores propios activos desde la Ronda 1 (de un solo gremio; usar Convocar otorga +3 ⭐) y 1 peón neutral de un gremio no jugado.' },
          { lead: '2. Monumentos:', text: 'puedes pagar el 100 % en una sola acción (aplica requisito ≥1 / ≥2 🧩), anotas 4 🏆 por Monumento completado y avanzas +1 Reputación.' },
          { lead: '3. Ayudante Comunitario y Eventos 1J:', text: 'el peón neutral se coloca como cualquier trabajador; al usarlo en Reparar o Casa de Bombas, otorga un descuento de 1 recurso (mín. 0), pero NO puede colocarse en Sede del Gremio ni generar Reputación. En Eventos, aplicas el tramo 1–2J (y las reglas específicas de 1J en La Mesa Larga, La Ola Sin Nombre y La Tormenta Sin Nombre).' },
          { lead: '4. Condiciones de Derrota:', text: 'derrota automática si 2 o más distritos colapsan (3 🌊 c/u), si 1 distrito alcanza ≥4 🌊, o si la Marea llega a nivel 14.' },
        ],
      },
      {
        kind: 'table',
        caption: 'Rangos de Victoria en Solitario',
        headers: ['Puntuación Final', 'Título Obtenido'],
        colWidths: [56, 128],
        aligns: ['center', 'left'],
        rows: [
          ['< 65 🏆', 'Dique Agrietado'],
          ['65–79 🏆', 'Capataz de la Ribera'],
          ['80–94 🏆', 'Maestro Hidráulico de Willowmere'],
          ['95+ 🏆', 'Leyenda del Valle de los Sauces'],
        ],
      },
    ],
  },
  {
    pageNumber: 11,
    id: 'p11',
    chapterLabel: 'Sección 7 (Parte I)',
    title: 'Glosario de Iconografía',
    subtitle: 'Referencia completa de símbolos de recursos, defensa, acciones, distritos y cartas',
    filename: 'manual_p11.png',
    blocks: [
      {
        kind: 'section',
        number: '7',
        title: 'Símbolos y Términos Oficiales',
      },
      {
        kind: 'paragraph',
        text: 'Consulta esta guía rápida para identificar de un vistazo cada símbolo impreso en los tableros centrales, los tableros de gremio y las cartas.',
      },
      {
        kind: 'icon-legend',
        title: 'Leyenda Visual: 6 Formas y Colores por Categoría',
      },
      {
        kind: 'glossary',
        groups: [
          {
            category: 'Recursos y Puntos',
            text: '🪵 Madera · 🪸 Coral/Piedra · ⚙️ Latón · ⭐ Calidez · 🏆 Renombre',
          },
          {
            category: 'Defensa y Río',
            text: 'ficha 🛡️ (+2 Def. Temp. en Fase 3) · +1 Def. Temp. (bono numérico sin ficha) · 🧱 Defensa Permanente · 🌊 Inundación (permanente) · 📈 Nivel de Marea',
          },
          {
            category: 'Acciones Municipales',
            text: '🧺 Recolectar · 🛠️ Reparar · 🗺️ Investigar · 🚰 Casa de Bombas · 🏰 Fortificar · ⛺ Sede del Gremio · ⚖️ Comerciar · 🏮 Convocar',
          },
          {
            category: 'Los 5 Distritos',
            text: '⚓ El Muelle Largo · 🏪 Mercado de Zarzas · 🌿 Jardines de Sauce · 🪚 El Taller de Latón · 🗼 El Faro de la Ribera',
          },
          {
            category: 'Tiempos de Efecto',
            text: '💥 Inmediato · 🔄 Una vez por ronda · ⚡ 1/partida (un solo uso) · ♾️ Pasiva (mientras no esté inundada) · ⌛ Fin de partida',
          },
          {
            category: 'Cartas y Términos',
            text: '👥 Socio · 🎴 Carta · 🧩 Carta de Distrito · 🏛️ Monumento · 🌩️ Evento Climático · 📐 Plano · R-Par / R-Impar: al inicio de la Fase 1 en ronda par o impar (tras 🌩️) · Vecino: cualquier otro jugador · Distrito comunal: sin dueño, todos lo defienden.',
          },
        ],
      },
      {
        kind: 'callout',
        tone: 'blue',
        title: 'Reglas de Oro en un Vistazo',
        lines: [
          '• Las fichas 🌊 nunca se retiran, pero las cartas inundadas conservan su Renombre (🏆) al final.',
          '• Los Monumentos (🏛️) nunca se inundan y su defensa permanece activa durante toda la partida.',
        ],
      },
    ],
  },
  {
    pageNumber: 12,
    id: 'p12',
    chapterLabel: 'Sección 7 (Parte II)',
    title: 'Preguntas Frecuentes (FAQ)',
    subtitle: 'Respuestas claras a las dudas más habituales durante la partida',
    filename: 'manual_p12.png',
    blocks: [
      {
        kind: 'section',
        number: '7B',
        title: 'Aclaraciones de Reglas (FAQ)',
      },
      {
        kind: 'faq',
        items: [
          { q: '¿Puedo retirar una ficha de inundación?', a: 'No. Son permanentes y permanecen en el distrito hasta el final de la partida.' },
          { q: '¿Qué pasa si se agota el mazo de Eventos o Planos, o cuántas cartas de Plano puedo tener?', a: 'No hay límite de Planos en mano. Si Eventos o Planos se agota, baraja su descarte para formar un mazo nuevo.' },
          { q: '¿Qué pasa si un Evento exige "Todos: −1 recurso" o tiene mitigación escalada?', a: 'Con 0 recursos básicos quedas exento de la pérdida. Las mitigaciones escalan según tamaño de mesa (1–2J / 3–4J / 5J o 1/jugador) y cualquier jugador puede pagar el total por el grupo.' },
          { q: '¿Qué pasa si el Dado D8 saca 2 (Reparar) en una ronda con Evento de construcción rápida?', a: 'Los Eventos opcionales de Fase 1 (Los Fuegos Rotos, La Estación Seca, Sal y Óxido) se resuelven ANTES de tirar el D8. Después, el 2 en el D8 bloquea la acción municipal Reparar durante la Fase 2 en los 5 distritos.' },
          { q: '¿Cómo alcanzo los Hitos Gremiales en Partida Corta (8 rondas)?', a: 'Cada lado de Monumento co-financiado también da +1 Reputación y, en modo de 8 rondas, se aplica la pista rápida opcional de Hitos en 2 / 4 / 6.' },
          { q: '¿Puedo construir cartas de distritos que no son "míos"?', a: 'Sí. Todos los distritos son comunales. Construyes donde quieras; su +1 de defensa y su bono van al distrito de origen de la carta.' },
          { q: '¿Qué significa que los gremios estén abiertos a todas las especies?', a: 'Que un Gremio de Carpinteros puede estar formado por nutrias, tortugas, castores, capibaras y leones marinos. La especie es ambientación; el gremio define tu profesión.' },
          { q: '¿Puedo recuperar mi indicador de un monumento?', a: 'No. El indicador colocado en el monumento marca permanentemente tu condición de socio.' },
        ],
      },
    ],
  },
  {
    pageNumber: 13,
    id: 'p13',
    chapterLabel: 'Sección 8',
    title: 'Tableros de Gremio: Habilidades e Hitos',
    subtitle: 'Poderes exclusivos de Sede [⛺] y progreso de Reputación Gremial (3 / 6 / 9)',
    filename: 'manual_p13.png',
    blocks: [
      {
        kind: 'section',
        number: '8',
        title: 'Habilidades y Hitos de los 5 Gremios',
      },
      {
        kind: 'paragraph',
        text: 'Al usar Sede [⛺] (siempre ≥1 recurso básico) o co-financiar un Monumento [🏛️], avanzas +1 en Reputación Gremial. En los Hitos 3, 6 y 9 (o 2, 4 y 6 en Partida Corta de 8 rondas) desbloqueas habilidades permanentes y +1 / +2 / +3 🏆 al final.',
      },
      {
        kind: 'table',
        headers: ['Gremio', 'Habilidad de Sede [⛺]', 'Hito 3 (+1 🏆)', 'Hito 6 (+2 🏆)', 'Hito 9 (+3 🏆)'],
        colWidths: [25, 42, 39, 40, 40],
        aligns: ['left', 'left', 'left', 'left', 'left'],
        rows: [
          [
            'Carpinteros',
            'Banco de Trabajo: Toma 2 🪵 de la reserva.',
            'Ensamblaje Eficiente: 1/r, al Recolectar, +1 🪵 extra (hasta 4).',
            'Dique Seco: 1/r, Reparar cuesta 1 🪵 menos (mín. 1).',
            'Marea Domesticada: 1/partida, ignora 1 🌊 recién colocada en cualquier distrito.',
          ],
          [
            'Canteros',
            'Cantera Paciente: Toma 1 🪸 y coloca 1 ficha 🛡️ (+2) en cualquier distrito.',
            'Muro de Cal: Al Fortificar, la ficha da +3 en vez de +2.',
            'Compuerta de Cañas: 1/r, Reparar cuesta 1 🪸 menos (mín. 1).',
            'Paciencia Ancestral: 1/partida, cancela 1 Evento Climático 🌩️ tras revelarlo.',
          ],
          [
            'Fundidores',
            'Forja Incesante: Toma 1 ⚙️; opcionalmente paga 1 recurso (🪵/🪸) para tomar 1 📐 Plano (visible o superior del mazo).',
            'Yunque Eficiente: 1/r, Reparar cuesta 1 ⚙️ menos (mín. 1).',
            'Aleación Rentable: 1/r, +1 ⚙️ al Comerciar.',
            'Obra Maestra: 1/partida, al Reparar, construye 1 carta con −2 recursos de coste (mín. 0).',
          ],
          [
            'Mercaderes',
            'Mercado Abierto: Toma 1 recurso a elección (🪵/🪸/⚙️) e intercambia 1 recurso a 1:1 con la reserva.',
            'Trato Justo: 1/r, Comerciar te permite hacer un intercambio 1:1 con la reserva.',
            'Tetera Diplomática: 1/r, +1 ⭐ al Comerciar.',
            'Ruta de las Cuatro Lonjas: 1/partida, intercambia hasta 2 recursos con la reserva a 1:1 y gana +2 ⭐.',
          ],
          [
            'Vigías',
            'Baliza de Vigía: Toma 1 🪸, mira la carta superior de Eventos y puedes enviarla al fondo del mazo.',
            'Sirena de Alerta: 1/r, reduce la Marea en −1.',
            'Ojo de Tormenta: 1/r, en Fase 1, tras tirar el D8, puedes volver a tirarlo y usar el nuevo resultado.',
            'Faro Inquebrantable: 1/partida, ignora un bloqueo del D8.',
          ],
        ],
      },
      {
        kind: 'callout',
        tone: 'blue',
        title: 'Nota de Arte e Identidad',
        lines: [
          'Cada gremio muestra artesanos de todas las especies (nutrias, tortugas, castores, capibaras y leones marinos). La especie es ambientación; el gremio define tu profesión y tus habilidades.',
        ],
      },
      {
        kind: 'paragraph',
        italic: true,
        text: `${WILLOWMERE_COPYRIGHT_SHORT}. Manual v0.10.0 (Playtest Beta) · 09/11/2026. Prohibida la reproducción, distribución pública o uso comercial sin autorización escrita.`,
      },
    ],
  },
  {
    pageNumber: 14,
    id: 'p14',
    chapterLabel: 'Sección 6B · Apéndice Experimental',
    title: 'Solitario 2.0: "El Gremio Rival del Estuario"',
    subtitle: 'Variante oficial/experimental para 1 jugador con Dado D8 Rival y Dado D12 de Mercado',
    filename: 'manual_p14.png',
    blocks: [
      {
        kind: 'section',
        number: '6B',
        title: 'Variante Experimental: Solitario 2.0 (D8 Rival + D12)',
      },
      {
        kind: 'paragraph',
        text: 'Esta variante opcional convierte al Ayudante Comunitario de la Sección 6 en un 5º trabajador neutral en modo Estándar (sin descuento de −1 recurso y sin acceso a 6. Sede del Gremio) e introduce un Gremio Rival automatizado que bloquea casillas municipales, hace rotar el mercado de Distritos y co-financia Monumentos contigo.',
      },
      {
        kind: 'bullets',
        items: [
          {
            lead: '1. Preparación y Componentes Adicionales:',
            text: 'Requiere 1 Dado D8 extra (o volver a tirar el D8 de Tormenta) y 1 Dado D12. Conservas tus 4 trabajadores propios activos desde Ronda 1 + el 5º trabajador neutral en modo Estándar (sin descuento de −1 recurso y NO puede entrar en 6. Sede del Gremio ni generar Reputación), lo que preserva la tensión económica y una mejor variedad de rangos. Usa 1 peón o marcador distinto para el Gremio Rival. Marea inicial en Nivel 0 y derrota automática en Nivel 14, ≥4 🌊 en 1 distrito o ≥2 colapsos.',
          },
          {
            lead: '2. Nuevo Paso en Fase 1 — Bloqueo del Gremio Rival (D8 Extra):',
            text: 'Justo después de tirar el D8 de Tormenta, tira el D8 Rival. Si repite el número de la Tormenta (o sale 6. Sede si decides no bloquear tu gremio), avanza al siguiente número disponible (+1, pasando de 8 a 1). El Rival coloca su peón en 1 sola casilla de esa acción: en 1. Recolectar ocupa 1 de las 2 casillas; en 2. Reparar bloquea el distrito indicado por el D12 de esta ronda (si sacó 11–12, bloquea el de menor Defensa Total); en 3, 4, 5, 7 u 8 ocupa su única casilla.',
          },
          {
            lead: '3. Nuevo Paso en Fase 1 — Presión de Mercado y Monumentos (D12):',
            text: 'Tras resolver el D8 Rival, tira 1 D12 y aplica su resultado según la tabla inferior (antes de iniciar la Fase 2).',
          },
          {
            lead: '4. Garantía de Ritmo (Rondas 4 y 8):',
            text: 'Si al llegar a la Fase 1 de la Ronda 4 o de la Ronda 8 el Rival aún no ha co-fundado ningún Monumento en esa mitad de partida (R1–4 o R5–8), aplica automáticamente el resultado 11–12 además del resultado del D12.',
          },
        ],
      },
      {
        kind: 'table',
        caption: 'Resolución del Dado D12 en Fase 1 (Solitario 2.0)',
        headers: ['Resultado D12', 'Efecto del Gremio Rival en el Valle'],
        colWidths: [42, 142],
        aligns: ['center', 'left'],
        rows: [
          [
            '1 – 10',
            'Rotación de Mercado: retira del suministro y descarta la carta de Distrito numerada (1–2 Muelle ⚓ · 3–4 Mercado 🏪 · 5–6 Jardines 🌿 · 7–8 Taller 🪚 · 9–10 Faro 🗼, de izq. a der.) y revela la siguiente del mazo. No suma defensa al distrito.',
          ],
          [
            '11 – 12',
            'Co-financia Monumento 🏛️: el Rival coloca un indicador de su gremio en el Coste A de 1 Monumento disponible al azar (sin requisito previo). No da +3 Def. hasta completarse. Si tú pagas el Coste B (2 rec., req. ≥1/≥2 🧩), lo ubicas en 1 distrito (+3 Def.), usas su habilidad 1/ronda y anotas 2 🏆 + +1 Reputación (en vez de 4 🏆).',
          ],
        ],
      },
      {
        kind: 'callout',
        tone: 'brass',
        title: 'Escala Opcional de Dificultad (Solitario 2.0 · 5 peones: 4 propios + 5º Estándar)',
        lines: [
          '• Normal (Estándar): Marea inicial 0 · Derrota en Marea 14 · El D8 Rival salta 6. Sede del Gremio.',
          '• Maestro Hidráulico: Marea inicial 1 · Derrota en Marea 14 · El D8 Rival puede bloquear 6. Sede del Gremio.',
          '• Leyenda del Sauce: Marea inicial 2 · Derrota en Marea 13 · Si el D12 repite distrito ya colapsado, +1 📈.',
        ],
      },
    ],
  },
  {
    pageNumber: 15,
    id: 'p15',
    chapterLabel: 'Contraportada · Referencia Rápida',
    title: 'Guía Rápida: Si la Marea es X, Prioriza Y',
    subtitle: 'Hoja de consulta en mesa para agilizar decisiones y reducir el tiempo de turno',
    filename: 'manual_p15.png',
    blocks: [
      {
        kind: 'section',
        number: 'CR',
        title: 'Tabla de Prioridad por Nivel de Marea',
      },
      {
        kind: 'paragraph',
        text: 'Antes de calcular todas las opciones posibles en tu turno, ubica el Marcador de Marea actual en esta tabla. Las bandas reflejan el equilibrio probado en simulación pareada (reducción estimada de −33 % en conflictos de decisión cerrados y −9,7 s por turno en mesa).',
      },
      {
        kind: 'table',
        caption: '¿Qué priorizar en Fase 2 según la Marea actual?',
        headers: ['Nivel de Marea', 'Prioridad 1 (Inmediata)', 'Prioridad 2 (Complementaria)', 'Evitar / Postergar'],
        colWidths: [28, 48, 62, 46],
        aligns: ['center', 'left', 'left', 'left'],
        rows: [
          [
            '0 – 4\nCauce Calmo',
            '🧺 Recolectar y 🛠️ Reparar Distritos (motor económico y cartas de bajo coste).',
            '⛺ Sede del Gremio (sube hacia H3/H6) y 🏮 Convocar tu 4.º peón cuanto antes.',
            'No gastes 2 recursos en 🚰 Casa de Bombas ni acopies sobre 8–10 recursos.',
          ],
          [
            '5 – 7\nCrecida Media',
            '🏛️ Co-financiar Monumentos (+3 Def. perm. + +1 Rep.) en distritos vulnerables.',
            '🏰 Fortificar preventivo (+2/+3 🛡️) en el distrito más bajo y 🗺️ Investigar Planos.',
            'No ignores distritos cuya Defensa quede igual o por debajo de la Marea.',
          ],
          [
            '8 – 10\nAlerta Fluvial',
            '🚰 Casa de Bombas (−2 📈; +1 🏆 si Marea ≥10) antes de que se llene la casilla.',
            '🏰 Fortificar distritos amenazados y 🛠️ cartas con bono pasivo +1/+2 🧱.',
            'Evita turnos puros de economía (🧺 sin gastar) o ⚖️ Comerciar sin urgencia.',
          ],
          [
            '11+\nEmergencia',
            '🚰 Casa de Bombas (prioridad absoluta; +2 🏆 si ≥15) y mitigación de 🌩️ Eventos.',
            '🏰 Fortificar todo distrito con 2 🌊 (evita Colapso −5 🏆 y derrota grupal).',
            'Posterga Planos nuevos y Monumentos sin terminar si un distrito puede caer.',
          ],
        ],
      },
      {
        kind: 'callout',
        tone: 'blue',
        title: 'Regla de 5 Segundos (Chequeo Anti-AP antes de Colocar Peón)',
        lines: [
          '1. ¿Algún distrito tiene Defensa Total < Marea? Si sí, cubre esa brecha (🚰 Bombas, 🏰 Fortificar o 🧱 carta defensiva) antes de puntuar.',
          '2. ¿Te falta 1 recurso clave? Recuerda la Acción Gratuita en Fase 2: 2 ⭐ → 1 recurso básico (sin peón y sin límite por ronda).',
          '3. ¿El D8 bloqueó tu acción o es Ronda ≥7? Recuerda que 2 bloquea Reparar en los 5 distritos y en R7 entran los últimos 6 🏛️.',
        ],
      },
      {
        kind: 'callout',
        tone: 'brass',
        title: 'Resumen de Fases, Límites y Derrota en Mesa',
        lines: [
          '• Fases: 1. Clima/Marea + D8 (≠ ant.)  →  2. Turnos de Artesanos  →  3. Embate (Def. vs Marea; descarta +2 🛡️)  →  4. Mantenimiento.',
          '• Límites personales: máx. 10 por recurso (🪵/🪸/⚙️), máx. 10 ⭐, Marea máx. 20. Planos: sin límite de mano.',
          '• Derrota grupal (2–5J): ≥4 🌊 en 1 distrito o ≥7 🌊 totales. Solitario (1J): ≥2 colapsos, ≥4 🌊 en 1 dist. o Marea 14 (13 en Leyenda).',
        ],
      },
      {
        kind: 'paragraph',
        italic: true,
        text: `${WILLOWMERE_COPYRIGHT_SHORT}. Manual v0.10.0 (Playtest Beta) · Contraportada de referencia rápida (Guía de Marea).`,
      },
    ],
  },
];

export interface PlayerAidBlock {
  heading: string;
  lines: string[];
  tone?: 'normal' | 'accent';
}

export type PlayerAidSideId =
  | 'aid1_front'
  | 'aid1_back'
  | 'aid2_front'
  | 'aid2_back';

export interface PlayerAidSideSpec {
  side: 'front' | 'back' | PlayerAidSideId;
  cardLabel: string;
  label: string;
  title: string;
  subtitle: string;
  blocks: PlayerAidBlock[];
  includeLegend?: boolean;
  footer: string;
}

export const PLAYER_AID_CARDS: Record<PlayerAidSideId, PlayerAidSideSpec> = {
  aid1_front: {
    side: 'aid1_front',
    cardLabel: 'Carta 1A',
    label: 'Carta 1 · Anverso · Ronda y Gratuita',
    title: 'Ayuda 1A — Secuencia de Ronda',
    subtitle: 'Willowmere v0.10.0 · Fases 1 a 4',
    blocks: [
      {
        heading: 'Secuencia de Ronda',
        tone: 'accent',
        lines: [
          '1. Clima y Marea: Revela 🌩️, suma 📈 (+ Estación), resuelve efecto o mitigación (1–2J / 3–4J / 5J) antes del D8 y tira D8 (≠ anterior).',
          '2. Artesanos: Turnos horarios colocando 1 peón hasta agotar.',
          '3. Embate del Río: Defensa vs Marea; aplica efectos 🛡️ y descarta fichas +2 🛡️.',
          '4. Mantenimiento: Recupera peones, pasa 1.er jugador y avanza ronda (R7: +6 🏛️).',
        ],
      },
      {
        heading: 'Acción Gratuita (tu turno, F2)',
        tone: 'accent',
        lines: [
          '2 ⭐ → 1 recurso básico (🪵, 🪸 o ⚙️).',
          'Sin peón y sin límite por ronda.',
        ],
      },
      {
        heading: 'Inicio y Estaciones',
        tone: 'normal',
        lines: [
          'Inicio: según tablero de gremio (Máx. 10/rec.).',
          'Marea Ini.: 0 (1J) / 1 (2J) / 2 (3J) / 3 (4–5J).',
          'Estac. (3R c/u): 🌸+1 · ☀️+2 · 🍂+2 · ❄️+3 (+1 en 4–5J).',
        ],
      },
    ],
    footer: 'Voltea (F) para las 8 Acciones · Carta 1 de 2',
  },
  aid1_back: {
    side: 'aid1_back',
    cardLabel: 'Carta 1B',
    label: 'Carta 1 · Reverso · 8 Acciones',
    title: 'Ayuda 1B — 8 Acciones Municipales',
    subtitle: 'Capacidad de peones (1J / 2J / 3J / 4J / 5J)',
    blocks: [
      {
        heading: 'Acciones de Suministro y Obra',
        tone: 'normal',
        lines: [
          '🧺 Recolectar (2/3/3/4/4): 3 iguales ó 2+1 recursos.',
          '🛠️ Reparar (5/5/6/6/6): 1/dist. para 🧩 + casilla 🏛️ (desde 3J, req. ≥1/≥2 🧩).',
          '🗺️ Investigar (1/1/2/2/3): Toma 1 de 3 📐 visibles ó roba 1.',
        ],
      },
      {
        heading: 'Acciones de Defensa y Control',
        tone: 'accent',
        lines: [
          '🚰 Bombas (1/1/2/3/3): Paga 2 rec. → −2 📈, +1 ⭐ (+1/+2 🏆 si ≥10/≥15).',
          '🏰 Fortificar (1/1/2/3/3): +1 ficha 🛡️ (+2) (máx. 3/dist.) y +1 ⭐.',
        ],
      },
      {
        heading: 'Acciones de Gremio y Comercio',
        tone: 'normal',
        lines: [
          '⛺ Sede (1/gremio): Habilidad de Sede + 1 Reputación.',
          '⚖️ Comerciar (1/1/2/2/3): Hasta 2 rec. a 2:1 banco ó 1:1 jugador.',
          '🏮 Convocar (1/1/2/2/3): 4.º peón (1🪵+1🪸+1⚙️, req. ≥1 🧩) ó +3 ⭐.',
        ],
      },
    ],
    footer: 'Voltea (F) para Secuencia de Ronda · Carta 1 de 2',
  },
  aid2_front: {
    side: 'aid2_front',
    cardLabel: 'Carta 2A',
    label: 'Carta 2 · Anverso · Embate y Puntos',
    title: 'Ayuda 2A — Embate y Puntuación',
    subtitle: 'Defensa Comunal · Derrota · Puntuación Final',
    blocks: [
      {
        heading: 'Fase 3: Defensa Total e Inundación',
        tone: 'accent',
        lines: [
          'Defensa = 3 Base + cartas 🧩 sanas + bonos + 🏛️ + fichas 🛡️ (+2).',
          'Si Defensa < Marea: +1 🌊 permanente sobre 1 🧩 (propia primero; mantiene 🏆).',
          '3 🌊 = Colapso (−5 🏆). Derrota 2–5J: ≥4 🌊 en 1 dist. ó ≥7 🌊.',
          'Derrota 1J: ≥4 🌊, 2 colapsos ó Marea 14 (13 en Leyenda).',
        ],
      },
      {
        heading: 'Puntuación Final (🏆)',
        tone: 'normal',
        lines: [
          '• 🧩 construidas (incl. inundadas) + +1 🏆/dist. con ≥2 🧩 sanas + 🏛️ (2 🏆; 4 🏆 en 1J).',
          '• Planos ⌛ + Hitos (3/6/9 ó 2/4/6 en 8R = +1 / +2 / +3 🏆).',
          '• Cada 3 recursos sobrantes = +1 🏆 · Cada 3 ⭐ = +1 🏆 (límite 10).',
          '• Penalización: −2 🏆 por cada 🌊 del valle · −5 🏆 por cada Colapso.',
        ],
      },
    ],
    footer: 'Voltea (F) para Guía de Marea e Iconos · Carta 2 de 2',
  },
  aid2_back: {
    side: 'aid2_back',
    cardLabel: 'Carta 2B',
    label: 'Carta 2 · Reverso · Marea y Leyenda',
    title: 'Ayuda 2B — Marea y Leyenda Visual',
    subtitle: 'Prioridades · 6 Formas y Colores por Categoría',
    blocks: [
      {
        heading: 'Guía Rápida de Marea (Si X → Y)',
        tone: 'accent',
        lines: [
          '0–4 Calmo: 🧺 Recolectar · 🛠️ Distritos · ⛺ Sede · 🏮 4.º peón.',
          '5–7 Media: 🏛️ Monumentos · 🏰 Fortificar prev. · 🗺️ Planos.',
          '8–10 Alerta: 🚰 Bombas (+1 🏆 si ≥10) · 🏰 · cartas +1/+2 🧱.',
          '11+ Emerg.: 🚰 Bombas (+2 🏆 si ≥15) · 🏰 dist. 2 🌊 · mitigar 🌩️.',
        ],
      },
      {
        heading: 'Símbolos de Frecuencia y Estado',
        tone: 'normal',
        lines: [
          '💥 Inmediato · 🔄 1/ronda · ⚡ 1/partida · ♾️ Pasiva · ⌛ Fin partida',
          '🪵 Madera · 🪸 Coral · ⚙️ Latón · ⭐ Calidez · 🏆 Renombre',
          '🛡️ Ficha (+2) · 🧱 Def. Perm · 🌊 Inundación · 📈 Marea',
        ],
      },
    ],
    includeLegend: true,
    footer: 'Voltea (F) para Embate y Puntuación · Carta 2 de 2',
  },
};

export const PLAYER_AID_SIDES: Record<'front' | 'back', PlayerAidSideSpec> = {
  front: PLAYER_AID_CARDS.aid1_front,
  back: PLAYER_AID_CARDS.aid2_back,
};

export const TTS_RULES_NOTEBOOK_TABS_FULL: { title: string; body: string }[] = [
  {
    title: '1. Inicio y Reglas de Oro',
    body:
      '[b][8BD7EE]WILLOWMERE: EL VALLE DE LOS SAUCES — Manual v0.10.0 (Playtest Beta)[-][/b]\n\n' +
      '[b][E5A93C]REGLAS DE ORO[-][/b]\n' +
      '• Los 5 distritos son [b]COMUNALES[/b]: construyes en cualquiera y su defensa/bonos van al distrito de origen de la carta.\n' +
      '• Las fichas de Inundación (🌊) [b]NUNCA se retiran[/b].\n' +
      '• Las cartas inundadas no dan +1 ni bonos ni habilidades, pero sí cuentan para Renombre (🏆).\n' +
      '• Los Monumentos (🏛️) no se inundan y siempre aportan su defensa.\n' +
      '• Cada lado de un monumento lo paga UN único socio (no se divide entre jugadores).\n' +
      '• Límites: Marea máx. 20 · Calidez máx. 10 ⭐ · Máx. 10 por tipo de recurso.\n' +
      '• Eventos (26) y Planos (26): si se agota un mazo, baraja su descarte. Sin límite de Planos en mano.\n' +
      '• Marea inicial: 1J = Nivel 0 · 2J = Nivel 1 · 3J = Nivel 2 · 4–5J = Nivel 3. Los gremios no elegidos no participan.\n\n' +
      '[b][8BD7EE]COMPONENTES (114 CARTAS)[-][/b]\n' +
      '• 50 Distritos (10 por cada uno de los 5 distritos) · 12 Monumentos · 26 Eventos · 26 Planos.\n' +
      '• 2 Tableros Centrales (Distritos y Marea + Acciones y Rondas, 280×210 mm c/u) + 5 Tableros de Gremio + 20 Peones + 15 Def. Temp (+2 🛡️) + 7 Inundación (🌊) + 1 Dado D8.\n\n' +
      `[b][E5A93C]AUTORÍA Y DERECHOS / COPYRIGHT[-][/b]\n` +
      `${WILLOWMERE_COPYRIGHT_SHORT}.\n` +
      'Autor original / Creator: Luis Alfredo Garacciolo. Uso privado de prueba permitido; prohibida su redistribución o uso comercial sin permiso escrito.',
  },
  {
    title: '2. Setup y Estaciones',
    body:
      '[b][8BD7EE]PREPARACIÓN DE LA PARTIDA (SETUP)[-][/b]\n' +
      '1. [b]Tableros Centrales (1/2 y 2/2):[/b] En Distritos y Marea (1/2), Marea inicial según mesa (1J: 0 · 2J: 1 · 3J: 2 · 4–5J: 3) y 5 Defensas en Nivel 3. En Acciones y Rondas (2/2), Ronda 1 (Primavera).\n' +
      '2. [b]Mazos:[/b]\n' +
      '   • Eventos (26): barajar (rebarajar descarte si se agota).\n' +
      '   • Planos (26): barajar y revelar 3 (sin límite de mano; rebarajar descarte si se agota).\n' +
      '   • Monumentos (12): 6 al azar boca arriba en R1; los otros 6 se revelan al inicio de R7.\n' +
      '   • Distritos (50): separar en 5 mazos de 10 y revelar 2 por distrito (reponer al tomar salvo si se agota).\n' +
      '3. [b]Jugadores:[/b] Tablero de Gremio, 4 peones (4.º En Reposo; en solitario, los 4 propios activos desde R1), clavija en 0, suministro inicial propio: [b]Carp. 3🪵/1🪸 · Cant. 1🪵/2🪸/1⚙️ · Fund. 1🪵/1🪸/2⚙️ · Merc. 1🪵/1🪸/1⚙️+1⭐ · Vig. 1🪵/2🪸/1⚙️+1⭐[/b]. Roba 2 Planos, elige 1 y devuelve el otro al fondo.\n\n' +
      '[b][E5A93C]LAS 4 ESTACIONES (Modificador Estacional 1 vez al inicio de cada estación)[-][/b]\n' +
      '• Partida Larga (12 R): 🌸 Primavera R1–3 (+1) | ☀️ Verano R4–6 (+2) | 🍂 Otoño R7–9 (+2) | ❄️ Invierno R10–12 (+3).\n' +
      '• Partida Corta (8 R): 🌸 Primavera R1–2 (+1) | ☀️ Verano R3–4 (+2) | 🍂 Otoño R5–6 (+2) | ❄️ Invierno R7–8 (+3) · Hitos opcionales en 2 / 4 / 6.\n' +
      '• Ajuste 4–5 jugadores: +1 📈 en cada Estación (Primavera +2, Verano +3, Otoño +3, Invierno +4).',
  },
  {
    title: '3. Fases 1 y 2',
    body:
      '[b][8BD7EE]SECUENCIA DE RONDA[-][/b]\n' +
      '[FASE 1: Clima y Marea] ➔ [FASE 2: Asignación] ➔ [FASE 3: Embate del Río] ➔ [FASE 4: Mantenimiento]\n\n' +
      '[b][E5A93C]FASE 1: CLIMA Y MAREA[-][/b]\n' +
      '1. Revela la carta superior del mazo de Eventos Climáticos.\n' +
      '2. Subida de Marea: suma Modificador Estacional (si inicia estación) + valor 📈 de la carta (máx. 20).\n' +
      '3. Efecto y Mitigación (antes del D8): las mitigaciones escalan por mesa (1–2J / 3–4J / 5J o 1/jugador) y cualquier mezcla puede cubrirlas. Eventos opcionales de construir en F1 permiten Reparar Distrito o Monumento sin peón (+1 extra) antes del D8. Con 0 recursos básicos estás exento de "Todos: −1 recurso".\n' +
      '4. Alerta D8: tira el D8 hasta salir un número distinto al de la ronda anterior (Ojo de Tormenta aplica aquí); un 2 bloquea Reparar en Fase 2 en los 5 distritos.\n\n' +
      '[b][E5A93C]FASE 2: CAPACIDADES (1P / 2P / 3P / 4P / 5P)[-][/b]\n' +
      '• 1. Recolectar [🧺]: 2 / 3 / 3 / 4 / 4\n' +
      '• 2. Reparar [🛠️]: 5 / 5 / 6 / 6 / 6 (1/dist. + casilla 🏛️ en 3–5J)\n' +
      '• 3. Investigar [🗺️]: 1 / 1 / 2 / 2 / 3\n' +
      '• 4. Casa de Bombas [🚰]: 1 / 1 / 2 / 3 / 3\n' +
      '• 5. Fortificar [🏰]: 1 / 1 / 2 / 3 / 3\n' +
      '• 6. Sede del Gremio [⛺]: 1 / 2 / 3 / 4 / 5 (1 por gremio activo)\n' +
      '• 7. Comerciar [⚖️]: 1 / 1 / 2 / 2 / 3\n' +
      '• 8. Convocar [🏮]: 1 / 1 / 2 / 2 / 3\n' +
      'Total casillas: 13 / 15 / 22 / 26 / 30.',
  },
  {
    title: '4. Las 8 Acciones',
    body:
      '[b][8BD7EE]DETALLE DE LAS 8 ACCIONES MUNICIPALES[-][/b]\n' +
      '1. [b]Recolectar [🧺]:[/b] Obtén 3 recursos (3 iguales ó 2+1). Prohibido 2+2+1 o 3 tipos.\n' +
      '2. [b]Reparar [🛠️]:[/b] Construye 1 Distrito 🧩 visible (paga coste, +1 defensa y bono al distrito de origen, desbloquea habilidad) ó co-financia 1 Monumento 🏛️ (req. ≥1 🧩 en R1 y ≥2 🧩 en R7+; +1 Reputación).\n' +
      '3. [b]Investigar [🗺️]:[/b] Toma 1 de los 3 Planos 📐 visibles (repón) ó roba la superior del mazo.\n' +
      '4. [b]Casa de Bombas [🚰]:[/b] Paga 2 recursos cualquiera → Marea −2, +1 ⭐ (+1 🏆 si Marea ≥10; +2 🏆 si era ≥15).\n' +
      '5. [b]Fortificar [🏰]:[/b] Coloca 1 ficha 🛡️ (+2) en cualquier distrito (máx. 3 fichas por distrito) y gana +1 ⭐.\n' +
      '6. [b]Sede del Gremio [⛺]:[/b] Activa tu Habilidad de Sede (siempre ≥1 recurso básico) y avanza +1 Reputación (Hitos 3/6/9 o 2/4/6 en 8R = +1/+2/+3 🏆).\n' +
      '7. [b]Comerciar [⚖️]:[/b] Hasta 2 recursos a 2:1 con reserva ó 1:1 con otro jugador que acepte.\n' +
      '8. [b]Convocar [🏮]:[/b] Con ≥1 Distrito construido, paga (1🪵+1🪸+1⚙️) para despertar tu 4.º peón (desde sig. ronda) ó recibe +3 ⭐.\n\n' +
      '[b][E5A93C]ACCIÓN GRATUITA: CONVERTIR CALIDEZ[-][/b]\n' +
      'En cualquier momento de tu turno (solo Fase 2): paga [b]2 ⭐[/b] → [b]1 recurso básico[/b] (🪵, 🪸 o ⚙️). Sin peón y sin límite/ronda.',
  },
  {
    title: '5. Monumentos y Embate',
    body:
      '[b][8BD7EE]MONUMENTOS COMUNITARIOS[-][/b]\n' +
      '• Coste A (izq.) y Coste B (der.) de 2 recursos c/u. Requisito: tener ≥1 Distrito 🧩 construido para Monumentos R1 y ≥2 🧩 para los de R7+. Dos jugadores distintos pagan cada uno un lado con Reparar, ponen su indicador y ganan +1 Reputación.\n' +
      '• Se sitúa junto a 1 distrito: solo ese distrito recibe su defensa (+3); da 2 🏆 por socio (4 🏆 en 1J) y cada socio usa su habilidad (1/r salvo indicación).\n\n' +
      '[b][E5A93C]FASE 3: EL EMBATE DEL RÍO[-][/b]\n' +
      'Defensa Total = 3 (Base) + 1 por 🧩 sana + bonos impresos 🧩 sanas + bonos 🏛️ + fichas +2 🛡️.\n' +
      '• Si Defensa < Marea → [b]¡Inundación (🌊)![/b] (ficha permanente sobre 1 carta sana del distrito; elige quien tenga más cartas sanas allí, girando primero una propia si tiene; mantiene 🏆).\n' +
      '• 3.ª ficha 🌊 en un distrito = [b]Colapso (−5 🏆 todos)[/b].\n' +
      '• Aplica efectos de Fase 3 sobre fichas 🛡️ y luego descarta todas las fichas +2 🛡️ usadas.\n' +
      '• [b]Derrota grupal inmediata:[/b] ≥4 🌊 en 1 distrito ó ≥7 🌊 totales (todos pierden sin ganador individual; 50% solo como marca cooperativa).\n\n' +
      '[b][8BD7EE]FASE 4: MANTENIMIENTO[-][/b]\n' +
      'Recupera peones, pasa jugador inicial en sentido horario, avanza ronda (en R7 revela 6 🏛️ restantes; rebaraja Planos/Eventos si se agotan) y retira el bloqueo D8.',
  },
  {
    title: '6. Puntuación y Desempates',
    body:
      '[b][8BD7EE]PUNTUACIÓN FINAL Y VICTORIA[-][/b]\n' +
      '1. [b]Cartas de Distrito e Integridad:[/b] suma su Renombre impreso (incluidas las inundadas) + [b]+1 🏆[/b] por cada distrito comunal donde conserves ≥2 cartas sanas.\n' +
      '2. [b]Monumentos:[/b] suma los completados donde seas socio (2 🏆 c/u en 2–5J; 4 🏆 en Solitario al pagar 100 %).\n' +
      '3. [b]Planos Completados:[/b] evalúa condiciones ⌛.\n' +
      '4. [b]Hitos Gremiales:[/b] +1 🏆 (Hito 3) + +2 🏆 (Hito 6) + +3 🏆 (Hito 9) [o 2/4/6 en 8R].\n' +
      '5. [b]Reserva de Recursos y Calidez:[/b] cada 3 recursos = +1 🏆; cada 3 ⭐ = +1 🏆.\n' +
      '6. [b]Penalización por Inundación:[/b] −2 🏆 por cada 🌊 en cualquier distrito; −5 🏆 adicionales por cada distrito con Colapso (3 🌊).\n\n' +
      '[b][E5A93C]CRITERIOS DE DESEMPATE[-][/b]\n' +
      '1. Más cartas de Distrito construidas.\n' +
      '2. Más Monumentos co-financiados.\n' +
      '3. Más recursos al final.\n' +
      '4. Dado D8.',
  },
  {
    title: '7. Modo Solitario',
    body:
      '[b][8BD7EE]VARIANTE EN SOLITARIO: "EL GUARDIÁN DEL CAUCE SILENCIOSO"[-][/b]\n' +
      '1. [b]Control:[/b] Controlas los 5 distritos comunales con 4 trabajadores propios activos desde Ronda 1 (de un solo gremio; Convocar da +3 ⭐) + 1 peón neutral de un gremio no jugado.\n' +
      '2. [b]Monumentos:[/b] Pagas el 100 % (Coste A + Coste B, req. ≥1/≥2 🧩) en una acción, anotas 4 🏆 y avanzas +1 Reputación.\n' +
      '3. [b]Ayudante Comunitario y Eventos 1J:[/b] El peón neutral se coloca normalmente (NO puede entrar en Sede del Gremio); en Reparar o Casa de Bombas da 1 recurso de descuento (mín. 0). Aplicas el tramo 1–2J de Eventos y sus cláusulas de Solitario (1J).\n' +
      '4. [b]Derrota Automática:[/b] si ≥2 distritos colapsan (3 🌊 c/u), si 1 distrito llega a ≥4 🌊, o si la Marea llega a nivel 14.\n\n' +
      '[b][E5A93C]RANGOS DE VICTORIA[-][/b]\n' +
      '• < 65 🏆: Dique Agrietado\n' +
      '• 65–79 🏆: Capataz de la Ribera\n' +
      '• 80–94 🏆: Maestro Hidráulico de Willowmere\n' +
      '• 95+ 🏆: Leyenda del Valle de los Sauces\n\n' +
      '[b][8BD7EE]SOLITARIO 2.0 (VARIANTE EXPERIMENTAL): "EL GREMIO RIVAL"[-][/b]\n' +
      '• Tus 4 peones propios + 5º trabajador neutral Estándar (sin descuento de −1 rec., sin acceso a 6. Sede) + 1 peón/marcador del Gremio Rival + 1 D8 Rival + 1 D12.\n' +
      '• Fase 1 (tras D8 de Tormenta): tira D8 Rival (si coincide con Tormenta o 6. Sede en Normal, +1 al sig. disponible) y ocupa 1 sola casilla de esa acción (en Reparar usa el distrito del D12 o menor Defensa si salió 11–12).\n' +
      '• Tira D12: 1–10 descarta la carta visible correspondiente (1–2 ⚓ · 3–4 🏪 · 5–6 🌿 · 7–8 🪚 · 9–10 🗼) y repón; 11–12 (y asegurado en R4/R8 si no salió) el Rival inicia Coste A de 1 Monumento (complétalo por 2 rec. para +3 Def., habilidad 1/r, 2 🏆 y +1 Rep.).\n' +
      '• Dificultad opcional (2.0): Normal (Marea 0, derrota 14, salta 6. Sede) · Maestro (Marea 1, derrota 14, incluye Sede) · Leyenda (Marea 2, derrota 13, distrito colapsado repetido +1 📈).',
  },
  {
    title: '8. Iconografía y FAQ',
    body:
      '[b][8BD7EE]GLOSARIO DE ICONOGRAFÍA[-][/b]\n' +
      '• 🪵 Madera · 🪸 Coral/Piedra · ⚙️ Latón · ⭐ Calidez · 🏆 Renombre\n' +
      '• Ficha 🛡️ (+2 Def. Temp.) · +1 Def. Temp. (bono) · 🧱 Defensa Perm. · 🌊 Inundación · 📈 Nivel de Marea\n' +
      '• 🧺 Recolectar · 🛠️ Reparar · 🗺️ Investigar · 🚰 Bombas · 🏰 Fortificar · ⛺ Sede · ⚖️ Comerciar · 🏮 Convocar\n' +
      '• ⚓ Muelle Largo · 🏪 Mercado de Zarzas · 🌿 Jardines · 🪚 Taller Latón · 🗼 Faro\n' +
      '• 💥 Inmediato · 🔄 1/ronda · ⚡ 1/partida · ♾️ Pasiva · ⌛ Fin partida · 👥 Socio · 🎴 Carta · 🧩 Distrito · 🏛️ Monumento · 🌩️ Evento · 📐 Plano\n\n' +
      '[b][E5A93C]PREGUNTAS FRECUENTES (FAQ)[-][/b]\n' +
      '• ¿Puedo retirar una ficha 🌊? No, son permanentes.\n' +
      '• ¿Límite de Planos o mazo agotado? Sin límite de mano; si Planos/Eventos se agota, baraja su descarte.\n' +
      '• ¿0 recursos o mitigaciones escaladas? Con 0 recursos básicos estás exento. Las mitigaciones escalan 1–2J / 3–4J / 5J y 1 jugador puede pagar por todos.\n' +
      '• ¿D8 = 2? Bloquea Reparar en Fase 2 en los 5 distritos (las construcciones opcionales de Evento en F1 ocurren antes del D8).\n' +
      '• ¿Hitos en 8R? Usa pista rápida 2/4/6 + Reputación al co-financiar Monumentos.\n' +
      '• ¿Construir distritos que no son "míos"? Sí, son comunales; la defensa va al distrito de origen de la carta.\n' +
      '• ¿Gremios abiertos a especies? La especie es sabor; el gremio es profesión.\n' +
      '• ¿Recuperar indicador de monumento? No, marca tu condición de socio.\n\n' +
      '[b][8BD7EE]GUÍA RÁPIDA DE MAREA (CONTRAPORTADA: SI X → PRIORIZA Y)[-][/b]\n' +
      '• [b]0–4 (Calmo):[/b] 🧺 Recolectar · 🛠️ Distritos · ⛺ Sede · 🏮 4.º peón (evita 🚰 Bombas).\n' +
      '• [b]5–7 (Media):[/b] 🏛️ Monumentos · 🏰 Fortificar preventivo · 🗺️ Planos.\n' +
      '• [b]8–10 (Alerta):[/b] 🚰 Bombas (+1 🏆 si ≥10) · 🏰 Fortificar · cartas +1/+2 🧱.\n' +
      '• [b]11+ (Emergencia):[/b] 🚰 Bombas (+2 🏆 si ≥15) · 🏰 distritos con 2 🌊 · mitigar 🌩️.\n' +
      '• Chequeo 5 s: ¿Defensa < Marea? → ¿2 ⭐→1 rec.? → ¿D8/R7 activo?',
  },
  {
    title: '9. Tableros de Gremio',
    body:
      '[b][8BD7EE]HABILIDADES DE SEDE [⛺] E HITOS (3 / 6 / 9 ó 2 / 4 / 6 en 8R)[-][/b]\n' +
      'Avanzas +1 Reputación en Sede o al co-financiar un Monumento. Hitos dan habilidad permanente y +1 🏆 / +2 🏆 / +3 🏆.\n\n' +
      '[b][E5A93C]CARPINTEROS[-][/b]\n' +
      '• Sede: Banco de Trabajo — Toma 2 🪵.\n' +
      '• H3: +1 🪵 extra al Recolectar (hasta 4) · H6: Reparar −1 🪵 (mín 1) · H9: 1/part. ignora 1 🌊.\n\n' +
      '[b][E5A93C]CANTEROS[-][/b]\n' +
      '• Sede: Cantera Paciente — Toma 1 🪸 y pon 1 ficha 🛡️ (+2).\n' +
      '• H3: Fortificar da +3 en vez de +2 · H6: Reparar −1 🪸 (mín 1) · H9: 1/part. cancela 1 🌩️.\n\n' +
      '[b][E5A93C]FUNDIDORES[-][/b]\n' +
      '• Sede: Forja Incesante — Toma 1 ⚙️; opcionalmente paga 1🪵/🪸 por 1 📐 Plano.\n' +
      '• H3: Reparar −1 ⚙️ (mín 1) · H6: +1 ⚙️ al Comerciar · H9: 1/part. Reparar −2 rec. (mín 0).\n\n' +
      '[b][E5A93C]MERCADERES[-][/b]\n' +
      '• Sede: Mercado Abierto — Toma 1 rec. e intercambia 1 a 1:1 con reserva.\n' +
      '• H3: Comerciar 1:1 con reserva · H6: +1 ⭐ al Comerciar · H9: 1/part. cambia hasta 2 rec. a 1:1 y gana +2 ⭐.\n\n' +
      '[b][E5A93C]VIGÍAS[-][/b]\n' +
      '• Sede: Baliza de Vigía — Toma 1 🪸, mira sig. Evento y puedes enviarlo al fondo del mazo.\n' +
      '• H3: Marea −1 (1/r) · H6: Re-tira D8 en F1 · H9: 1/part. ignora bloqueo D8.',
  },
];

export const WILLOWMERE_RULES_MARKDOWN = `# Willowmere: El Valle de los Sauces
## Manual Oficial de Reglas — Versión 0.10.0 (Playtest Beta)
*09/11/2026 · ${WILLOWMERE_COPYRIGHT_SHORT}*
---

### Prólogo y Ambientación
*En el corazón del delta donde el Río Sauce converge con la ensenada costera, cinco distritos conviven en un equilibrio frágil entre el agua dulce y la salobre. Cada año, con el inicio de la Primavera, las nieves de las cumbres se derriten y las marejadas oceánicas empujan el cauce hacia arriba, amenazando con anegar los talleres y viviendas del valle.*

*Los artesanos de Willowmere —una comunidad diversa de nutrias, tortugas, castores, capibaras y leones marinos— se organizan en cinco gremios profesionales: **Carpinteros**, **Canteros**, **Fundidores**, **Mercaderes** y **Vigías**. Cada gremio reúne a artesanos de todas las especies: una nutria puede empuñar el martillo de carpintero, y un león marino puede llevar la balanza del mercader. Juntos deben reparar los distritos, alzar defensas comunales y co-financiar monumentos para que Willowmere florezca antes del gélido abrazo del Invierno.*

---

## 1. Componentes del Juego

### 1.1. Naipes en Formato Estándar (114 Cartas Poker — 63 × 88 mm)
* **50 Cartas de Distrito** (10 por cada uno de los 5 distritos del valle: El Muelle Largo, Mercado de Zarzas, Jardines de Sauce, El Taller de Latón y El Faro de la Ribera).
* **12 Cartas de Monumentos Comunitarios**.
* **26 Cartas de Eventos Climáticos**.
* **26 Cartas de Planos Arquitectónicos**.

### 1.2. Tableros y Marcadores
* **2 Tableros Centrales Modulares (280 × 210 mm c/u):** (1) **Distritos y Marea:** 5 Marcadores de Defensa de Distrito, Def. Temp. (+2 🛡️), Inundación (🌊), Pista de Marea (0 a 20) y Reserva Comunal; (2) **Acciones y Rondas:** Marcador de Rondas (1 a 12) en 4 Estaciones, Dado D8, Acción Gratuita y 8 Espacios de Acción Municipal (30 nodos Ø 18 mm).
* **5 Tableros de Gremio (280 × 210 mm · Carpinteros, Canteros, Fundidores, Mercaderes, Vigías):** Pistas de Madera (🪵), Coral/Piedra (🪸), Latón (⚙️) y Calidez (⭐) de 0 a 10; Pista de Reputación Gremial (Hitos 3, 6 y 9); Habilidad de Sede y 3 Habilidades de Hito; 10 alojamientos numerados para Indicadores de Gremio; y guía rápida de ronda y puntuación final.

### 1.3. Peones y Fichas de Madera/Troquel
* **20 Peones de Trabajador / Artesano** (4 por gremio) · **50 Indicadores de Gremio**.
* **1 Marcador de Marea Fluvial** · **1 Marcador de Ronda Estacional** · **5 Marcadores de Defensa de Distrito**.
* **15 Fichas de Defensa Temp.** (+2 🛡️) · **7 Fichas de Inundación (🌊)** · **1 Dado de Evento Fluvial (D8)**.

**Nota:** Los 5 distritos son **comunales**. No pertenecen a ningún jugador ni gremio.

---

## 2. Preparación de la Partida (Setup)
1. **Tableros Centrales:** En Distritos y Marea (1/2): Marea inicial según mesa (1J: Nivel 0 · 2J: Nivel 1 · 3J: Nivel 2 · 4–5J: Nivel 3), 5 Marcadores de Defensa en Nivel 3 y reserva comunal de 🌊 y +2 🛡️. En Acciones y Rondas (2/2): Ronda 1 (Primavera).
2. **Mazos:** Eventos (26) barajado; Planos (26) barajado y 3 revelados (sin límite de mano; si Eventos o Planos se agota, baraja su descarte); Monumentos (12) con 6 al azar boca arriba en R1 y 6 en R7; Distritos (50) en 5 mazos de 10 con 2 reveladas por distrito.
3. **Cada Jugador:** Tablero de Gremio, 4 peones (4.º En Reposo; en solitario, 4 propios activos desde R1), clavija en 0, suministro inicial según tablero (**Carp. 3🪵/1🪸 · Cant. 1🪵/2🪸/1⚙️ · Fund. 1🪵/1🪸/2⚙️ · Merc. 1🪵/1🪸/1⚙️+1⭐ · Vig. 1🪵/2🪸/1⚙️+1⭐**), roba 2 Planos, elige 1 y devuelve el otro al fondo.
4. **Jugador Inicial:** al azar.

---

## 3. Estructura de la Partida: Las 4 Estaciones
* **Partida Larga (12 rondas):** 🌸 Primavera R1–3 (+1 / +2 en 4–5J) · ☀️ Verano R4–6 (+2 / +3 en 4–5J) · 🍂 Otoño R7–9 (+2 / +3 en 4–5J) · ❄️ Invierno R10–12 (+3 / +4 en 4–5J)
* **Partida Corta (8 rondas):** 🌸 Primavera R1–2 (+1 / +2 en 4–5J) · ☀️ Verano R3–4 (+2 / +3 en 4–5J) · 🍂 Otoño R5–6 (+2 / +3 en 4–5J) · ❄️ Invierno R7–8 (+3 / +4 en 4–5J) · Pista rápida opcional de Hitos en **2 / 4 / 6**.
* Al inicio de cada Estación se suma una sola vez su Modificador al Marcador de Marea; cada ronda se suma además 📈 del Evento (máx. 20). En 4–5 jugadores se suma +1 📈 adicional en todas las estaciones (+2/+3/+3/+4).

---

## 4. Secuencia de una Ronda
1. **Fase 1 — Clima y Marea:** Revela Evento, suma Marea, resuelve efecto/mitigación escalada (1–2J / 3–4J / 5J; construcciones opcionales de Fase 1 ocurren antes del D8; 0 recursos básicos exento en pérdidas forzadas) y tira D8 (≠ ronda anterior; aplica Ojo de Tormenta; 2 bloquea Reparar en Fase 2 en los 5 distritos).
2. **Fase 2 — Asignación de Artesanos:** Turnos horarios colocando 1 peón hasta agotar (13 / 15 / 22 / 26 / 30 casillas en 1P–5P; 3.ª casilla de Recolectar activa desde 2P; casilla dedicada 🏛️ en Reparar desde 3P).
   * **Recolectar [🧺]:** 3 recursos iguales o 2+1.
   * **Reparar [🛠️]:** Construye 1 Distrito 🧩 (defensa al distrito de origen) o co-financia 1 Monumento 🏛️ (req. ≥1 🧩 en R1 y ≥2 🧩 en R7+; +1 Reputación; casilla exclusiva 🏛️ desde 3P).
   * **Investigar [🗺️]:** Toma 1 de 3 Planos 📐 visibles o roba 1.
   * **Casa de Bombas [🚰]:** Paga 2 recursos → Marea −2, +1 ⭐ (+1/+2 🏆 si Marea ≥10/≥15).
   * **Fortificar [🏰]:** +1 ficha 🛡️ (+2, máx. 3 por distrito) y +1 ⭐.
   * **Sede del Gremio [⛺]:** Habilidad de Sede + 1 Reputación (Hitos 3/6/9 o 2/4/6 en 8R = +1/+2/+3 🏆).
   * **Comerciar [⚖️]:** Hasta 2 recursos a 2:1 con reserva o 1:1 con otro jugador.
   * **Convocar [🏮]:** Con ≥1 Distrito, paga 1🪵+1🪸+1⚙️ por tu 4.º peón, o recibe +3 ⭐.
   * **Acción Gratuita:** Paga 2 ⭐ → 1 recurso básico (🪵/🪸/⚙️), sin peón ni límite/ronda (límite personal 10 ⭐).
3. **Fase 3 — El Embate del Río:** Defensa Total = 3 + cartas sanas + bonos + Monumentos (+3) + Def. Temp. Si Defensa < Marea: +1 🌊 permanente (el jugador con mayoría sana gira primero una carta propia si tiene; 3.ª = Colapso −5 🏆; ≥4 en 1 distrito o ≥7 totales = Derrota grupal sin ganador individual, 50% solo como referencia).
4. **Fase 4 — Mantenimiento:** Recupera peones, pasa jugador inicial, avanza ronda (en R7 revela 6 Monumentos restantes; rebaraja descartes de Planos/Eventos si se agotan) y retira bloqueo D8.

---

## 5. Puntuación Final y Victoria
Distritos construidos (incl. inundados) + Integridad (+1 🏆/distrito con ≥2 🧩 sanas) + Monumentos completados como socio (2 🏆; 4 🏆 en 1J) + Planos ⌛ + Hitos (1/2/3 🏆) + 1 🏆 por cada 3 recursos y cada 3 ⭐ − 2 🏆 por cada 🌊 − 5 🏆 por cada Colapso.

---

## 6. Variante en Solitario: "El Guardián del Cauce Silencioso"
4 peones propios activos desde R1 + 1 peón neutral (−1 recurso al usar Reparar o Bombas; no puede entrar en Sede); aplica tramo 1–2J y cláusulas 1J de Eventos; Monumentos al 100 % en 1 acción (req. ≥1/≥2 🧩, anotas 4 🏆 + 1 Reputación); derrota si colapsan ≥2 distritos, 1 distrito llega a ≥4 🌊, o Marea ≥14. Rangos: <65 Dique Agrietado · 65–79 Capataz · 80–94 Maestro Hidráulico · 95+ Leyenda.

### 6B. Variante Experimental: Solitario 2.0 ("El Gremio Rival del Estuario")
Conserva tus **4 peones propios + el 5º trabajador neutral en modo Estándar** (**sin descuento de −1 recurso** y **sin acceso a \`6. Sede del Gremio\`**), y añade un **Gremio Rival** (1 peón/marcador distinto, **1 Dado D8 extra** y **1 Dado D12**):
* **Bloqueo D8 Rival (Fase 1, tras D8 de Tormenta):** Tira el D8 Rival (si coincide con la Tormenta —o con \`6. Sede\` en dificultad Normal—, avanza \`+1\` al siguiente disponible). El Rival ocupa **1 sola casilla** de esa acción (en \`1. Recolectar\` ocupa 1 de 2; en \`2. Reparar\` ocupa el distrito indicado por el D12 o el de menor Defensa si salió \`11–12\`).
* **Mercado y Monumentos D12 (Fase 1):** Tira 1 D12. Con **1–10**, retira y descarta la carta visible numerada (\`1–2\` ⚓, \`3–4\` 🏪, \`5–6\` 🌿, \`7–8\` 🪚, \`9–10\` 🗼) y repón sin sumar defensa. Con **11–12** (y garantizado en **Ronda 4** y **Ronda 8** si aún no ocurrió en esa mitad de partida), el Rival inicia el **Coste A** de 1 Monumento al azar: si tú pagas el **Coste B (\`2\` rec.)** con \`Reparar\`, activas su \`+3 Def.\` en 1 distrito, su habilidad \`1/ronda\` y anotas **2 🏆 + +1 Reputación**.
* **Dificultad opcional:** Normal (Marea 0, techo 14, salta Sede) · Maestro (Marea 1, techo 14, incluye Sede) · Leyenda (Marea 2, techo 13).

---

## 7. Glosario de Iconografía y FAQ
🪵 Madera · 🪸 Coral/Piedra · ⚙️ Latón · ⭐ Calidez · 🏆 Renombre · Ficha 🛡️ (+2) · +1 Def. Temp. · 🌊 Inundación · 📈 Marea · 💥 Inmediato · 🔄 1/ronda · ⚡ 1/partida · ♾️ Pasiva · ⌛ Fin partida.

---

## 8. Tableros de Gremio
* **Carpinteros:** Sede 2🪵 | H3: +1🪵 Recolectar | H6: Reparar −1🪵 | H9: Ignora 1 🌊 (1/part.).
* **Canteros:** Sede 1🪸 + 1 ficha 🛡️ (+2) | H3: Fortificar +3 | H6: Reparar −1🪸 | H9: Cancela 1 🌩️ (1/part.).
* **Fundidores:** Sede 1⚙️; opc. 1🪵/🪸 por 1📐 | H3: Reparar −1⚙️ | H6: +1⚙️ al Comerciar | H9: Reparar −2 rec. (1/part.).
* **Mercaderes:** Sede 1 rec. + 1:1 banco | H3: Comerciar 1:1 banco | H6: +1⭐ al Comerciar | H9: Cambia hasta 2 rec. 1:1 + 2⭐ (1/part.).
* **Vigías:** Sede 1🪸 + ver y opcionalmente mandar al fondo 🌩️ | H3: Marea −1 (1/r) | H6: Re-tira D8 | H9: Ignora bloqueo D8 (1/part.).

---

## 9. Contraportada — Guía Rápida: Si la Marea es X, Prioriza Y
*Tabla de consulta en mesa para agilizar decisiones y reducir el tiempo de turno (validada en experimento A/B pareado: −33 % conflictos cerrados y −9,7 s/turno est.).*

| Nivel de Marea | Prioridad 1 (Inmediata) | Prioridad 2 (Complementaria) | Evitar / Postergar |
| :---: | :--- | :--- | :--- |
| **0 – 4** (Cauce Calmo) | 🧺 Recolectar y 🛠️ Distritos (motor económico) | ⛺ Sede (hacia H3/H6) y 🏮 4.º peón | 🚰 Casa de Bombas y acopiar >8–10 recursos |
| **5 – 7** (Crecida Media) | 🏛️ Co-financiar Monumentos (+3 Def. + +1 Rep.) | 🏰 Fortificar preventivo y 🗺️ Planos | Dejar distritos con Defensa ≤ Marea |
| **8 – 10** (Alerta Fluvial) | 🚰 Casa de Bombas (−2 📈; +1 🏆 si ≥10) | 🏰 Fortificar y 🛠️ cartas con +1/+2 🧱 | Turnos puros de economía o ⚖️ sin urgencia |
| **11+** (Emergencia) | 🚰 Bombas (+2 🏆 si ≥15) y mitigar 🌩️ | 🏰 Fortificar distritos con 2 🌊 | Planos o Monumentos sin terminar si hay riesgo de colapso |

**Regla de 5 segundos (Anti-AP):** 1) ¿Algún distrito tiene Defensa < Marea? Cubre esa brecha primero. 2) ¿Falta 1 recurso? Usa \`2 ⭐ → 1 recurso básico\` (gratis en Fase 2). 3) Revisa bloqueo D8 (un \`2\` cierra Reparar) y entrada de los últimos 6 🏛️ en Ronda 7.

---

### Autoría y Derechos Reservados / Copyright Notice
**${WILLOWMERE_COPYRIGHT_SHORT}**  
Autor / Creator: **${WILLOWMERE_AUTHOR}**. Prohibida su reproducción, traducción, adaptación o uso comercial sin autorización expresa por escrito. / Reproduction, translation, adaptation, or commercial use without prior written permission is prohibited.
`;
