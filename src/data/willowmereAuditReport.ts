export interface AuditSummaryMeta {
  version: string;
  date: string;
  totalFindings: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  edgeCasesCount: number;
  filename: string;
}

export const WILLOWMERE_AUDIT_META: AuditSummaryMeta = {
  version: 'v0.10.0',
  date: '2026-12-13',
  totalFindings: 10,
  criticalCount: 3,
  highCount: 4,
  mediumCount: 2,
  lowCount: 1,
  edgeCasesCount: 10,
  filename: 'willowmere-auditoria-v0.10.0.md',
};

export const WILLOWMERE_AUDIT_REPORT_MD = `# Auditoría Integral de Desarrollador y Plan de Prioridades (P0–P3) — Rumbo a Willowmere (v0.10.0)

**Autor del juego:** © 2026 Luis Alfredo Garacciolo  
**Versión auditada:** v0.10.0 (114 cartas Poker 63×88 mm · 5 Distritos Comunales · 5 Gremios · 8 Acciones Municipales · 30 Nodos en Tablero Central 2/2 · Tablero de Marea 0–20)  
**Alcance integral:** Mecánicas, Reglas, Cartas (50 Distrito, 12 Monumentos, 26 Eventos Climáticos, 26 Planos Arquitectónicos) y Componentes (Tableros Centrales 1/2 y 2/2, 5 Tableros de Gremio, Manual Oficial, Carta de Ayuda y Libreta TTS).  
**Estado del ciclo:** **\`P0\` (3 Críticas) y \`P1\` (4 Altas) aplicadas en código, tableros, cartas y manual** · **\`P2\` (2 Medias) y \`P3\` (1 Baja) catalogadas en hoja de ruta** para iteración futura.

---

## 1. Resumen Ejecutivo de Salud del Sistema (v0.10.0)

**Rumbo a Willowmere v0.10.0** consolida una base Eurogame semi-cooperativa matemáticamente simétrica y lista para playtesting internacional:

- **Paridad económica exacta (\`1:1 🏆 / coste\`):** Las **50 Cartas de Distrito** suman exactamente **\`122\` recursos de coste** (\`41 🪵 / 40 🪸 / 41 ⚙️\`, rompiendo el déficit previo de Coral) para **\`122 🏆\`**, mientras que los **12 Monumentos** (\`6\` en R1 + \`6\` en R7) mantienen la fórmula uniforme **\`2+2\` recursos → \`+3\` Defensa permanente · \`2 🏆\` por socio (\`4 🏆\` en Solitario) · \`+1 Reputación\`**.
- **Escalado de tablero sin contradicciones (\`13 / 15 / 22 / 26 / 30\`):** Con el escalado real por asiento en \`6. Sede del Gremio\` (\`1–5J\`) y la nueva 6.ª casilla exclusiva \`🏛️ Monum.\` (\`3–5J\`) dentro de \`2. Reparar\`, los **30 nodos del Tablero Central 2/2** reflejan la disponibilidad real por número de jugadores y eliminan el cuello de botella de fin de partida en \`4–5J\`.
- **Sincronía normativa completa:** Los **5 Tableros de Gremio**, el **Manual Oficial (15 páginas)**, la **Carta de Ayuda**, los **exportadores PnP/TTS** y las **114/114 cartas con recuadro *En Claro*** coinciden sin ambigüedades en secuencia de fases (\`🛡️\` se retira al fin de Fase 3), puntuación (*Integridad Arquitectónica*, \`2/4 🏆\` en Monumentos, vía \`2/4/6\` en 8R) y escalado de Marea (\`0/1/2/3\` inicial y \`+2/+3/+3/+4\` estacional en \`4–5J\`).

---

## 2. Matriz Priorizada de Hallazgos y Orden de Ejecución (\`P0 → P3\`)

| Orden | ID | Prioridad | Área(s) | Hallazgo Auditado | Resolución / Estado en v0.10.0 |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **P0-1** | **Crítica (\`P0\`)** | Componentes / Reglas | Los 5 Tableros de Gremio impresos mostraban \`limpia 🛡️\` en Fase 4 (contradiciendo el retiro al fin de Fase 3), omitían \`+bonos\` en Fase 3 y no listaban *Integridad* (\`+1 🏆\`), \`2/4 🏆\` en 🏛️ ni hitos \`2/4/6\` en 8R. | **Aplicado** en \`GuildBoardSVG.tsx\`: Fase 3 incluye \`+bonos\` y retiro de \`🛡️\` al final; Fase 4 pasa a avance de ronda/D8; tabla de puntuación completa. |
| **2** | **P0-2** | **Crítica (\`P0\`)** | Componentes / Mecánicas | En el Tablero Central 2/2, las 5 casillas de \`6. Sede del Gremio\` figuraban activas desde \`1J\`, desfasando el conteo filtrado respecto a la regla *«1 casilla por gremio activo»*. | **Aplicado** en \`willowmereBoardData.ts\` y \`ActionsRoundsBoardSVG.tsx\`: escalado \`1-5J\`, \`2-5J\`, \`3-5J\`, \`4-5J\`, \`5J\` por asiento activo (\`13 / 15 / 22 / 26 / 30\`). |
| **3** | **P0-3** | **Crítica (\`P0\`)** | Documentación / QA | El Informe de Auditoría previo redactaba fallos ya corregidos como crisis activas junto a anexos posteriores sin orden de prioridad. | **Aplicado** en \`willowmereAuditReport.ts\`: informe reestructurado en matriz cronológica y priorizada \`P0–P3\` sincronizada con \`v0.10.0\`. |
| **4** | **P1-1** | **Alta (\`P1\`)** | Mecánicas / Cartas / Tablero 2/2 | En \`3–5J\`, los \`10\` Monumentos se agotaban antes de R11 y \`2. Reparar\` (\`5\` casillas) generaba congestión y turnos muertos en \`5J\`. | **Aplicado**: mazo ampliado \`10 → 12\` Monumentos (\`mon-11\` y \`mon-12\`, \`6 R1 + 6 R7\`, total **114 cartas**) y nuevo nodo \`🏛️ Monum.\` (\`3–5J\`) en \`2. Reparar\` (**30 nodos**). |
| **5** | **P1-2** | **Alta (\`P1\`)** | Cartas / Equilibrio | \`rep-f-2\` (*Baliza de Respaldo*) y \`rep-z-4\` (*Toldos Reforzados Antitempestad*) daban \`+2 fichas 🛡️ (+4)\` por coste \`2\`, eclipsando \`5. Fortificar\`. | **Aplicado** en \`willowmereCardsData.ts\`: ambas ajustadas a **\`💥 → +1 ficha 🛡️ (+2) y +1 ⭐\`**, preservando coste \`2\` y \`2 🏆\`. |
| **6** | **P1-3** | **Alta (\`P1\`)** | Cartas / Economía | El mazo de Distrito demandaba \`43 🪵 / 36 🪸 / 43 ⚙️\` (\`−16 %\` de Coral) y *Mercado de Zarzas* tenía solo \`+2 🧱\` pasivos frente a \`+3 🧱\` en *Muelle/Taller*. | **Aplicado**: ajuste de costes en \`rep-m-10\`, \`rep-t-10\` y \`rep-z-9\` hacia **\`41 🪵 / 40 🪸 / 41 ⚙️\`** (\`122:122 🏆\`) + bono \`♾️ +1 🧱\` en \`rep-z-3\` (*Horno Comunal*, techo \`16\`). |
| **7** | **P1-4** | **Alta (\`P1\`)** | Cartas / Variedad | \`ev-21\` (*El Retumbar Lejano*) replicaba casi idénticamente a \`ev-2\` (*La Tormenta que Viene*): \`+2 📈\`, mitigación \`2/3/4\` y \`+1 🌊\` a los 2 distritos más débiles. | **Aplicado**: \`ev-21\` conserva \`+2 📈\` y *Peligrosa*, diferenciando su mitigación a **Coral (\`1/2/3 🪸\`)** o **\`−1 ⭐\` por jugador (\`+1 📈\` si alguien está en \`0 ⭐\`)**. |
| **8** | **P2-1** | **Media (\`P2\`)** | Gremios / Asimetría | Hito 3 de *Vigías* (\`−1 📈\` gratis) frente a *Canteros* (\`+1 🛡️\` al Fortificar) y dependencia de \`Fundidores\` respecto a visibilidad de \`📐 Planos\`. | **Hoja de ruta (\`P2\`)**: evaluar en el próximo ciclo tras probar la nueva curva \`12\` Monumentos / \`30\` nodos. |
| **9** | **P2-2** | **Media (\`P2\`)** | Cartas / Modo Corto | Varianza entre Planos tempranos (\`bp-1\` vs. \`bp-8\`) y aparición tardía de la 2.ª tanda de Monumentos (R7 de 8) en Partida Corta \`8R\`. | **Hoja de ruta (\`P2\`)**: probar revelación de la 2.ª tanda de Monumentos en **Ronda 5** únicamente en Partida Corta (\`8R\`). |
| **10** | **P3-1** | **Baja (\`P3\`)** | Editorial / Impresión | Unificación menor entre iconos de temporalidad (\`🔄 R-Par/Impar\` vs. \`♾️\`) y refuerzo de contraste B/N en aros discontinuos de impresión casera. | **Hoja de ruta (\`P3\`)**: ajuste puramente gráfico previo a maquetación final de imprenta. |

---

## 3. Casos Borde Prioritarios de Playtesting (10 Escenarios v0.10.0)

1. **\`ev-15\` (*La Ola Sin Nombre*) en Ronda 2+ tras retiro de \`🛡️\` al fin de Fase 3:** Validar que el jugador aplica la condición diferida a Fase 3 (máx. 2 distritos con menor Defensa sin \`🛡️\`, máx. 1 en \`1J\`) sin confusión gracias al Tablero de Gremio corregido (\`P0-1\`).
2. **Cadena \`ev-2\` + \`ev-21\` diferenciada (\`P1-4\`):** Comprobar la toma de decisiones cuando \`ev-2\` presiona reservas materiales/\`🌊\` y \`ev-21\` presiona \`🪸\` o \`⭐\` (con riesgo de \`+1 📈\` adicional si un jugador está seco en \`⭐\`).
3. **Congestión tardía en \`4–5J\` con \`30\` nodos y \`12\` Monumentos (\`P1-1\`):** Medir la caída de turnos muertos por jugador en R9–R12 al liberar la casilla dedicada \`🏛️ Monum.\` (\`3–5J\`) y duplicar la reserva R7 a \`6\` Monumentos.
4. **Economía de \`Coral 🪸\` equilibrada (\`41 / 40 / 41\` + \`ev-21\`, \`P1-3\`):** Verificar si el reparto \`41 🪵 / 40 🪸 / 41 ⚙️\` elimina el excedente crónico de Coral al competir entre Distritos, \`Casa de Bombas\`, Monumentos y \`ev-21\`.
5. **Techo defensivo de *Mercado de Zarzas* (\`P1-3\`):** Comprobar que \`rep-z-3\` (*Horno Comunal*, \`+1 🧱\`) nivela la resistencia pasiva de *Mercado* (\`16\`) frente a *Muelle* y *Taller* (\`16\`).
6. **Valor real de \`5. Fortificar\` frente a \`rep-f-2\` y \`rep-z-4\` (\`P1-2\`):** Confirmar que bajar ambas cartas de \`+2 🛡️\` a \`+1 🛡️ (+2) + 1 ⭐\` devuelve protagonismo al nodo \`5. Fortificar\` y a *Canteros*.
7. **Carrera por \`Convocar\` en \`1–2J\`:** Observar la contención por la única casilla de \`8. Convocar\` en R2–R3 cuando \`1J\` cuenta con \`13\` nodos y \`2J\` con \`15\` nodos.
8. **Partida Corta (\`8R\`) con Hitos \`2 / 4 / 6\` y Monumentos R7:** Registrar cuántas veces se completan Monumentos de la tanda R7 en \`8R\` para decidir el ajuste \`P2-2\`.
9. **Bucle *free-rider* vs. *Integridad Arquitectónica* (\`+1 🏆\`):** Comprobar si defender \`≥2\` cartas sanas por distrito más los \`12\` Monumentos (\`≥2\` Distritos en R7+) penaliza de forma consistente al jugador que intenta evitar defensa y bombas.
10. **Solitario (\`1J\`) con Marea inicial \`0\`, techo \`14\` y \`4\` peones propios + \`1\` neutral:** Validar que el peón neutral bloqueando nodos clave (sin usar \`6. Sede\`) mantiene la supervivencia objetivo en \`60%–75%\`.

---

## 4. Histórico Consolidado de Iteraciones Previas Resueltas (\`v0.9.1 → v0.10.0\`)

Para trazabilidad del desarrollo, quedan **cerrados y aplicados** los ciclos previos sobre los que se apoyó la auditoría \`v0.10.0\`:

- **\`AUD-01\` a \`AUD-22\` (Sincronía base, Erratas y En Claro):** Alineadas las contradicciones iniciales de \`rep-f-6\`, \`rep-m-6\`, \`rep-z-3\`, \`rep-s-7\` y \`rep-t-4\`; completados **114/114 recuadros *En Claro***; corregidas las 14 erratas tipográficas (\`REFORZAR → FORTIFICAR\`) y unificada la notación \`1 ficha 🛡️ (+2)\`, el timing \`⚡ 1/partida\` en Planos y el exportador CSV completo.
- **\`LOOP-01\` a \`LOOP-08\` (Bucle 1–5J y Eventos):** Escaladas las mitigaciones por tamaño de mesa (\`1–2J / 3–4J / 5J\`), acotado \`ev-15\` y \`ev-17\`, reformulado \`ev-12\` aditivo, añadida cláusula \`1J\` en \`ev-10\`, compensado \`ev-11\` con \`+1 ⭐\` y aclarado \`🛠️\` en Fase 1 antes del D8 en \`ev-7/8/22\`.
- **\`EURO-01\` a \`EURO-04\` (Equilibrio Eurogame):** Fijada la paridad de Monumentos en \`2 🏆\` por socio (\`4 🏆\` en \`1J\`), prerequisito de \`≥1\` carta de Distrito en R1 y \`≥2\` desde R7+, e *Integridad Arquitectónica* (\`+1 🏆\` por distrito con \`≥2\` cartas sanas).
- **\`PLAY-01\` a \`PLAY-05\` (Playtest 150 Partidas y Tableros 1/2 y 2/2):** Aplicado el escalado de Marea inicial (\`1J: 0 · 2J: 1 · 3J: 2 · 4–5J: 3\`), rangos de victoria previos en Solitario (\`<45 / 45–59 / 60–74 / 75+\`, luego recalibrados en \`v0.10.0\` a \`<65 / 65–79 / 80–94 / 95+\`), mejora de \`ev-3\` (*Una Mañana Tranquila*) y **\`+1 📈\` estacional en todas las estaciones para \`4–5J\` (\`+2 / +3 / +3 / +4\`)**.
`;
