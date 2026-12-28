# Willowmere – card & board generator for Tabletop Simulator (v2)

One script builds **all four decks** from their CSVs, auto-detecting the deck type of each
file; a second script renders the **6 boards** (central + 5 guild boards). Card text stays
in Spanish; emoji in the CSVs are rendered as **true colour emoji
sprites** when a system emoji font is present (Noto Color Emoji / Apple Color Emoji /
Segoe UI Emoji — auto-detected), and fall back to the built-in vector icons + word badges
on machines without one, so the scripts run everywhere.

| CSV | Deck | Cards | Template |
| --- | --- | ---: | --- |
| `Distritos.csv` | Distrito | 50 | Original parchment template, one accent colour per district; `Ability_Explanation_text` renders as the plain-language **EN CLARO** box |
| `monumentos.csv` | Monumento | 10 | Granite template: 🛡️ Defensa / 🏆 Renombre badges, split **Coste A · Socio 1 / Coste B · Socio 2** panel, `DISTRITO` and `SOCIOS` ability boxes |
| `eventos.csv` | Evento | 26 | Severity colour coding (Beneficiosa = green, Peligrosa = red, Neutral = slate, Catastrófica = purple) + big tide badge `📈 +2 / −1` |
| `planos.csv` | Plano | 26 | Blueprint theme: graph-paper grid, coloured category chip (Fin / Motor / Utilidad / Defensa / Economía / Mitigación), drafting-motif art box |

The two-row grouped header in `monumentos.csv` (`Cost_A` / `Cost_B` + sub-headers) is
handled automatically — no need to flatten it.

## Regenerate cards
```
python3 make_cards.py --csv Distritos.csv monumentos.csv eventos.csv planos.csv --out build
python3 make_boards.py --out build          # 6 boards + update willowmere_all_decks.json
```
Requires Python 3 and Pillow (`pip install pillow`). Edit any CSV, rerun, done.
CSV file names don't matter; each deck is detected from its `Deck` column
(fallback: `Tide_Shift` → Evento, `Cost_A` → Monumento, `District_Category` → Distrito).

**EN CLARO box:** the optional `Ability_Explanation_text` column in `Distritos.csv` is
shown on the card as a small italic "EN CLARO" box under the ability, in plain language
(the effect line stays symbolic). Leave the cell empty and the ability box simply keeps
the full card height. The text is also appended to the card's TTS description.

### Options
| Flag | Effect |
| --- | --- |
| `--out DIR` | output folder (default `build`) |
| `--base-url URL` | host folder for `tts/*.png` (else `file://` absolute paths) |
| `--per-district-decks` | additionally emit 5 separate TTS decks, one per district |
| `--rules-pdf-url URL` | URL of the rules PDF for the Custom PDF object in the combined save (default: auto-detect `Reglas_0.9.1.pdf` in `--out` or next to it) |
| `--no-emoji` | force the vector-icon fallback instead of true emoji glyphs |

## Outputs (in `--out`)
* `cards/<ID>.png` – individual cards, 744×1039 px (63×88 mm @ ~300 dpi) for printing.
* `tts/<deck>_sheet_N.png` – TTS deck sheets, 410×572 px per card, 10 columns (TTS limit 10×7).
* `tts/back_*.png` + `tts/distrito_back_sheet_1.png` – per-deck card backs: each of the 5
  districts has its own colour (matching the deck's card order), plus one back each for
  Monumentos / Eventos / Planos — face-down stacks are always identifiable. The Distrito
  deck is a TTS *Unique Back* deck: its back sheet lays one district back per cell, so a
  flipped card always shows the back of the district it belongs to.
* `willowmere_distrito.json`, `willowmere_monumentos.json`, `willowmere_eventos.json`,
  `willowmere_planos.json` – one TTS saved object per deck.
* `willowmere_all_decks.json` – a single save file that spawns **all four decks** on the table at once, plus the **6 boards**, the **Notebook** quick-reference tabs (6 tabs) and a **Custom PDF object** with the official rulebook `Reglas_0.9.1.pdf`.
* `boards/board_central.png` + `boards/board_gremio_*.png` (×5) – see *Boards* below.
* `willowmere_boards.json` – TTS save with just the 6 boards.
* `Reglas_0.9.1.pdf` – the typeset rules manual (A4, cover + index, Spanish). Also copied into `build/` so the save can auto-detect it.
* `previews/<deck>_contact.png`, `previews/boards_contact.png`, `previews/backs_contact.png` – contact sheets, handy for proof-reading.

## Boards (central + 5 guild boards)
`python3 make_boards.py --out build` renders six boards as **Custom Tile** objects
(native tile is 2×2 units, so scale = units ÷ 2 — they enter the table at true size):

* **Tablero Central** – 34.5 × 31.6 units (locked): Marea track 1–20 (start 2 · 1-2P: 1),
  round/season track 1–12 with modifiers, the 5 communal district columns (2 reveal slots
  + deck stack + defence counter + flood-token sockets 1–4), the 8 action spaces with
  5 meeple slots each + free-action strip, Monumentos (5) / Planos (mazo + revela 3) /
  Eventos (mazo + descarte) card zones, Reserva Comunal and a *Embate del Río* aid.
* **Tablero de Gremio ×5** – 12 × 17 units, one per district (accent colours + emoji):
  supply bays (2 🪵 1 🪸 1 ⚙ 0 ⭐ · máx 10), 4 artisan sockets (the 4th "En Reposo"),
  Reputación track with 3/6/9 milestones, the 8-action cheat-sheet and Reglas de Oro.

**Meeple-friendly sizing:** every pawn slot is a ⌀1.4-unit circle (≈ 36 mm) that fits the
default TTS meeple and standard 16–20 mm physical pawns; every card slot is exactly poker
size 2.48 × 3.46 units, so the generated 63×88 mm cards drop straight in. Boards spawn at
true scale in `willowmere_all_decks.json` (central board behind the decks, guild boards in
a row above it).

## Load in Tabletop Simulator
TTS must be able to download the sheet images, so pick one:

**A) Local (quickest, no hosting)** – run without `--base-url`. The JSON points to
`file:///…/build/tts/…`. Copy any `willowmere_*.json` to
`Documents/My Games/Tabletop Simulator/Saves/Saved Objects/`, then in TTS:
Objects → Saved Objects. Easiest: copy `willowmere_all_decks.json` to get everything in one go.
If the images don't show, the absolute path baked into the JSON is wrong for your machine:
use option B or regenerate on the same computer you play on.

**B) Hosted** – upload `build/tts/*.png` to any public image host (GitHub raw links, Imgur,
Dropbox with `dl=1`, Steam Cloud via TTS Cloud Manager) and run:
```
python3 make_cards.py --csv Distritos.csv monumentos.csv eventos.csv planos.csv \
    --out build --base-url https://your.host/willowmere
```

**C) Manual, without JSON** – Objects → Components → Cards → Custom Deck. Districts:
Face = `build/tts/distrito_sheet_1.png`, Back = `build/tts/distrito_back_sheet_1.png`,
tick **Unique Back**, Width 10, Height 5, Number of cards 50. Monumentos: Face =
`monumentos_sheet_1.png`, Back = `back_monumentos.png`, 10×1 / 10 cards; Eventos:
`eventos_sheet_1.png` + `back_eventos.png`, 10×3 / 26; Planos: `planos_sheet_1.png` +
`back_planos.png`, 10×3 / 26.

## The rules inside TTS (`Reglas_0.9.1.pdf`)
`willowmere_all_decks.json` ships the rulebook in **two layers** so every player can
read the rules correctly:

1. **Notebook (quick reference, zero hosting).** The save embeds 6 *TabStates* —
   Inicio y Ayuda / Preparación / Ronda / Acciones / Puntuación / Reglas de oro.
   Open the Notebook (top-right icon or the default hotkey) and every player sees
   them, even offline, because the text lives inside the save file itself.
2. **Custom PDF object (full manual).** A `pdf_custom` object named
   *"Reglas - Willowmere v0.9.1"* spawns next to the decks. Click it in game and TTS
   opens its PDF viewer (page navigation + zoom). The PDF it points to is stored in
   the object's `CustomPDF.PDFUrl` field.

Making the PDF URL work on your machine — pick one:

* **Regenerate locally (simplest):** keep `Reglas_0.9.1.pdf` in the same folder as the
  `build/` output (or inside `build/`) and re-run `make_cards.py`; the URL is
  auto-detected as a local `file:///` path — same caveat as the card images (option A).
* **Hosted URL:** upload the PDF anywhere with a direct link (GitHub raw, Dropbox with
  `?dl=1`, catbox.moe, your own server) and run with `--rules-pdf-url https://.../Reglas_0.9.1.pdf`.
* **TTS Cloud Manager:** load the save, open Cloud Manager → **Upload All**; TTS uploads
  local assets (PDFs included) to its cloud and rewrites the URLs, so shared saves work
  for everyone.
* **Hand edit:** open the JSON and replace `CustomPDF → PDFUrl`.

No JSON at all? In TTS: **Objects → Components → Custom PDF**, paste the URL — done.

Note: the Notebook tabs live in the *save file*, so they ride with
`willowmere_all_decks.json` only; the four per-deck JSONs are plain Saved Objects.

## Notes
* Cards are sorted naturally by ID (`bp-2` before `bp-10`); districts group by district first.
* Each TTS card carries its name, a rules summary (severity / tide shift / costs) and the CSV
  ID in GMNotes, so you can search and identify cards in-game.
* Art areas are placeholders (`ILUSTRACIÓN` / `ESQUEMA TÉCNICO`); drop final art in later.
* Cosmetic CSV artifacts are cleaned automatically: leading `". "` in Event texts, `" ."`
  before final periods, and the `Distrito:` / `Socios:` prefixes (they become the box labels).
* Emoji are rendered with the real system emoji font (Linux: Noto Color Emoji, macOS:
  Apple Color Emoji, Windows: Segoe UI Emoji), auto-detected at startup — ability text,
  cost rows and stat badges all show the actual glyphs the CSVs use. No emoji font found?
  The generator silently falls back to vector icons + word badges (`--no-emoji` forces it).
* Each of the 5 Distritos has a faction emoji shown on every card face — a coin badge
  beside the title (⚓ Muelle Largo · 🏪 Mercado de Zarzas · 🌿 Jardines de Sauce ·
  🪚 Taller de Latón · 🗼 Faro de la Ribera) plus a large emblem in the art box — and as
  a medallion on that district's card back, so face-down stacks read at a glance.
* Only cards actually listed in the CSVs are emitted — counts are validated against the
  manual (50 / 10 / 26 / 26) in the run summary.
