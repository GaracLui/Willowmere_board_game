# Ajustes de Tableros Centrales y Recursos Iniciales por Gremio

Actualización integral de los dos tableros centrales, los cinco tableros de gremio, el reglamento, las cartas de ayuda, la exportación TTS y los motores de simulación para completar la escala de defensa, equilibrar el calendario estacional de 12 rondas y diferenciar el arranque económico de cada gremio.

## User Review & Critical Decisions

> [!IMPORTANT] Confirmaciones aplicadas a partir de tus respuestas y la propuesta previa encontrada en el catálogo de tendencias Euro del propio proyecto.

- **Escala de Defensa Permanente (Tablero 1/2)**: Confirmado **`0` a `9+`** (10 casillas uniformes en cada uno de los 5 distritos, manteniendo la marca `BASE` en `3`).
- **Estaciones iguales de 3 rondas (Tablero 2/2)**: Confirmado **`Primavera 1–3`**, **`Verano 4–6`**, **`Otoño 7–9`** e **`Invierno 10–12`**, con sincronización completa en reglamento, cartas de ayuda, exportación TTS y simuladores.
- **Espacio liberado al quitar `CLIMA Y D8` (Tablero 2/2)**: Confirmado ampliar el contador de rondas y sus 4 bandas estacionales usando los **`42 mm`** horizontales liberados (de `147 mm` a **`189 mm`**).
- **Paquetes temáticos de recursos iniciales por gremio** (tomados exactamente de la propuesta guardada en el análisis de tendencias Euro de la app):
  - **Carpinteros**: `3 🪵` Madera · `1 🪸` Coral · `0 ⚙️` Latón · `0 ⭐` Calidez
  - **Canteros**: `1 🪵` Madera · `2 🪸` Coral · `1 ⚙️` Latón · `0 ⭐` Calidez
  - **Fundidores**: `1 🪵` Madera · `1 🪸` Coral · `2 ⚙️` Latón · `0 ⭐` Calidez
  - **Mercaderes**: `1 🪵` Madera · `1 🪸` Coral · `1 ⚙️` Latón · `1 ⭐` Calidez
  - **Vigías**: `1 🪵` Madera · `2 🪸` Coral · `1 ⚙️` Latón · `0 ⭐` Calidez *(+ ver el 1.er Evento al iniciar la partida)*

## 1. Overview & Core Concept

- **What It Does**: Corrige la omisión del nivel `9+` en la pista de Defensa Permanente de los distritos, elimina el recuadro redundante de `CLIMA Y D8` en el tablero 2/2 para darle espacio real a cuatro estaciones simétricas de tres rondas cada una, y reemplaza el arranque simétrico genérico (`2/1/1`) por cinco paquetes iniciales asimétricos coherentes con la identidad de cada gremio.
- **Target Audience / Persona**: Jugadores nuevos y habituales de *Willowmere* (1–5 jugadores) que leen ambos tableros centrales y su tablero de gremio directamente en mesa o en versión Print & Play / TTS.
- **Key Value**: Elimina ambigüedades al subir la defensa sobre 8, iguala el ritmo visual y mecánico de las cuatro estaciones y ofrece diferenciación táctica real desde la Ronda 1.

## 2. User Experience & Visual Design

- **Tablero Central 1/2 (Distritos y Marea)**:
  - Las 5 pistas de **`DEF. PERMANENTE (INICIO 3)`** pasan de 9 casillas (`0..8+`) a **10 casillas uniformes (`0, 1, 2, 3, 4, 5, 6, 7, 8, 9+`)** de `6.8 mm × 10.2 mm` cada una dentro del mismo ancho interior (`76 mm`), preservando la marca `BASE` destacada en `3` y sin afectar los bloques inferiores de Defensa Temporal ni de Inundación.
- **Tablero Central 2/2 (Acciones y Rondas)**:
  - Se retira por completo el panel **`CLIMA Y D8`** del extremo derecho superior (`x: 231..270`). El bloqueo del D8 sigue operando visual e interactivamente directamente sobre la insignia octagonal `1–8` de cada una de las 8 Acciones Municipales.
  - El panel de **Rondas y Estaciones** se expande de `147 mm` a **`189 mm`** de ancho (`x: 81..270`), albergando **4 bandas estacionales idénticas** de `43.3 mm` de ancho cada una:
    - **Primavera (Rondas 1–3)** · `+1 (+2)`
    - **Verano (Rondas 4–6)** · `+2 (+3)`
    - **Otoño (Rondas 7–9)** · `+2 (+3)` *(marca `+6 🏛️` en Ronda 7 y `CORTA` en Ronda 8)*
    - **Invierno (Rondas 10–12)** · `+3 (+4)` *(marca `LARGA` en Ronda 12)*
  - Todas las bandas comparten exactamente el mismo tamaño de tipografía (`2.95 mm` título, `2.25 mm` modificador y `2.2 mm` subtítulo). Las 12 casillas de ronda crecen de `9.8 × 10.8 mm` a **`12.4 × 11.4 mm`**, con números más legibles (`4.1 mm`) y mayor aire alrededor de etiquetas (`INICIO`, `+6 🏛️`, `CORTA`, `LARGA`).
- **Tableros de Gremio (5 tableros)**:
  - El encabezado **`INICIO:`** y la columna de pistas de recursos (`0–10`) muestran los valores reales propios de cada gremio (`Ini. X` y el punto/marco inicial en la casilla correcta para Madera, Coral, Latón y Calidez).
  - En **Vigías**, el texto de inicio añade el aviso compacto `+ ver 1.er Evento` para que el jugador no olvide su ventaja de apertura.
- **Reglamento, Cartas de Ayuda y Compatibilidad**:
  - Se actualizan los textos y tablas de la **Partida Larga (12 rondas)**, el diagrama de preparación, las **Cartas de Ayuda Tarot**, los textos del cuaderno/exportación **TTS** y la paleta **estándar y apta para daltonismo**.
  - Los estados interactivos del visor de la aplicación arrancan con los nuevos recursos de cada gremio y se reinician correctamente al restablecer el tablero.

### Diagrama de redistribución superior (Tablero 2/2)

```text
ANTES (260 mm útiles, x = 10..270)
┌────────────────┬──────────────────────────────────────┬───────────┐
│  Cartucho +    │  Prim(3) | Ver(3) | Oto(2) | Inv(4)  │ CLIMA Y   │
│  Acción Grat.  │             147 mm                   │ D8 (39mm) │
└────────────────┴──────────────────────────────────────┴───────────┘

DESPUÉS (260 mm útiles, x = 10..270)
┌────────────────┬──────────────────────────────────────────────────┐
│  Cartucho +    │  Prim(3)  │  Ver(3)  │  Oto(3)  │  Inv(3)       │
│  Acción Grat.  │         43.3 mm c/u · 189 mm total               │
└────────────────┴──────────────────────────────────────────────────┘
```

## 3. Key Product Decisions & Trade-Offs

- **Fuente única de verdad para recursos iniciales**:
  - *Chosen Approach*: Guardar `startingResources` y una nota opcional de preparación (`startingNote`) dentro de la definición central de cada gremio y leerlos desde los tableros, vistas iniciales, impresión, TTS y simuladores.
  - *Why*: Evita desincronizaciones futuras si vuelves a ajustar el balance económico de un gremio.
  - *Alternatives Considered*: Escribir manualmente los números en cada vista por separado (riesgo alto de inconsistencias).
- **Retirar `CLIMA Y D8` sin perder la mecánica interactiva de bloqueo**:
  - *Chosen Approach*: Quitar el muelle decorativo del top derecho para maximizar el calendario, manteniendo el clic interactivo de bloqueo D8 directamente en los octágonos numerados `1–8` de las acciones y en el panel lateral de la app.
  - *Why*: Recupera `42 mm` reales para las 4 estaciones sin eliminar ninguna funcionalidad del prototipo digital.
- **Inicio de Invierno movido a Ronda 10 en la simulación**:
  - *Chosen Approach*: Actualizar la lógica estacional en todos los motores de simulación (`Otoño: R7–9`, `Invierno: R10–12`) y el modificador de subida de marea para que ocurra en las rondas `1, 4, 7 y 10` (misma entrada una vez por estación).
  - *Why*: Garantiza que las pruebas simuladas reflejen fielmente el tablero físico y el reglamento impreso.

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

```text
┌────────────────────────────────────────────────────────────────────┐
│  Definición Central del Juego (Estaciones 1–3/4–6/7–9/10–12 +     │
│  recursos iniciales por gremio)                                    │
└──────────────┬─────────────────────────┬───────────────────────────┘
               │                         │
   ┌───────────▼───────────┐ ┌───────────▼──────────────┐
   │  Tableros SVG         │ │  Documentación y Exports │
   │  • 1/2: Def. 0..9+    │ │  • Reglamento (0–9+, R)  │
   │  • 2/2: 4 Estac. =    │ │  • Ayudas Tarot          │
   │    (sin CLIMA Y D8)   │ │  • TTS JSON + Notas      │
   │  • Gremios: Ini.      │ │  • Láminas Print & Play  │
   └───────────┬───────────┘ └───────────┬──────────────┘
               │                         │
               └────────────┬────────────┘
                            ▼
               ┌────────────────────────────┐
               │  Motores de Simulación y   │
               │  Estado Inicial de la App  │
               └────────────────────────────┘
```

- **Entidades actualizadas**:
  - `GuildInfo`: añade `startingResources` (`wood`, `coral`, `brass`, `warmth`) y `startingNote` opcional (para `Vigías`).
  - `SEASONS`: `primavera [1,2,3]`, `verano [4,5,6]`, `otono [7,8,9]`, `invierno [10,11,12]`.
  - Estados iniciales de gremio en la app, impresión y TTS construidos dinámicamente a partir de `GuildInfo.startingResources`.
- **Verificación prevista antes de entregar**:
  - Compilación TypeScript y build completos sin errores.
  - Revisión automatizada de los SVG renderizados (Board 1/2 en modo estándar y daltónico con casillas `0..9+`; Board 2/2 sin `CLIMA Y D8`, 4 bandas de idéntico ancho `43.3 mm` y 0 desbordes; 5 Tableros de Gremio con `Ini.` exacto y marcadores en posición correcta).
  - Prueba rápida de los motores de simulación para confirmar transición estacional en R1/R4/R7/R10 y pools iniciales diferenciados.
