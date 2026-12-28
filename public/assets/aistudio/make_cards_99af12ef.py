#!/usr/bin/env python3
"""
Willowmere card generator v2  ->  card PNGs + Tabletop Simulator deck sheets + TTS save files.

Builds ALL four decks, auto-detecting the deck type from each CSV:

  cards.csv       Distrito   (50)  ID, Deck, District_Category, Card_Name, Card_Type_Severity,
                                   Trigger_Timing, Cost_Wood, Cost_Coral, Cost_Brass, Total_Cost,
                                   Base_Renown, Ability_Effect, Ability_Explanation_text
                                   (Ability_Explanation_text is optional; when filled it is
                                   rendered as the plain-language "EN CLARO" box)
  monumentos.csv  Monumento  (10)  two-row header (Cost_A / Cost_B groups) handled automatically
  eventos.csv     Evento     (26)  Tide_Shift + severity colour coding (green/red/slate/purple)
  planos.csv      Plano      (26)  blueprint template with drafting motif

Usage:
  python3 make_cards.py --csv cards.csv --out build
  python3 make_cards.py --csv cards.csv monumentos.csv eventos.csv planos.csv --out build
  python3 make_cards.py --csv ... --base-url https://my.host/willowmere/ --per-district-decks

Outputs (in --out):
  cards/<ID>.png                 individual cards, 744x1039 (63x88 mm @ ~300 dpi)
  tts/<deck>_sheet_N.png         TTS deck sheets, 10x? grid, 410x572 per card
  tts/<deck>_back_sheet_N.png    Distrito unique-back sheet (one district back per cell)
  tts/back_<name>.png            card backs: 5 district colours + Monumentos/Eventos/Planos
  willowmere_<deck>.json         TTS saved object per deck (drop into
                                 Documents/My Games/Tabletop Simulator/Saves/Saved Objects/)
  willowmere_all_decks.json      one save file that spawns all four decks at once.
                                 Also embeds the Notebook quick-reference tabs and a
                                 Custom PDF object with the official rules manual
                                 (see --rules-pdf-url).
  previews/<deck>_contact.png    visual contact sheet of every card in the deck

Emoji: Unicode emoji found in the CSV text are rendered as true colour glyphs
  when a system emoji font exists (Noto Color Emoji / Apple Color Emoji /
  Segoe UI Emoji); cost & stat symbols use them too. Without such a font the
  generator falls back to the built-in vector icons + word badges.
  --no-emoji forces that fallback.

Each of the 5 Distritos also carries its faction emoji, shown on every card
  face (badge beside the title + emblem in the art box) and as a medallion on
  the district card backs:  ⚓ Muelle Largo · 🏪 Mercado de Zarzas ·
  🌿 Jardines de Sauce · 🪚 Taller de Latón · 🗼 Faro de la Ribera."""
import argparse, csv, glob, json, math, os, re, sys, unicodedata
from PIL import Image, ImageDraw, ImageFont

W, H = 744, 1039
SHEET_COLS, SHEET_CELL = 10, (410, 572)  # 10 cols x up to 7 rows keeps sheet <= 4100 x 4004
SHEET_MAX_ROWS = 7

FONT_DIR = "/usr/share/fonts/truetype/dejavu/"
def font(size, bold=False, serif=False, italic=False):
    name = "DejaVu" + ("Serif" if serif else "Sans") + ("-Bold" if bold else "")
    if italic and not bold:
        name = "DejaVu" + ("Serif" if serif else "Sans") + ("-Italic" if serif else "-Oblique")
    for cand in (name, "DejaVuSans-Bold" if bold else "DejaVuSans"):
        p = FONT_DIR + cand + ".ttf"
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

DISTRICTS = {  # name -> (accent colour, parchment tint)
    "El Faro de la Ribera": ("#2f5d7c", "#e6eef0"),
    "El Muelle Largo":      ("#7a5a3a", "#efe6d6"),
    "Jardines de Sauce":    ("#4f7a43", "#e8eedb"),
    "El Taller de Latón":   ("#a8742a", "#f2e7cf"),
    "Mercado de Zarzas":    ("#8a4a6a", "#efe2e6"),
}
DISTRICT_EMOJI = {  # faction badge: on every face (title badge + art emblem)
                    # and as the medallion on that district's card back
    "El Faro de la Ribera": "🗼",
    "El Muelle Largo":      "⚓",
    "Jardines de Sauce":    "🌿",
    "El Taller de Latón":   "🪚",
    "Mercado de Zarzas":    "🏪",
}
MON_ACCENT, MON_TINT = "#4f5a68", "#e9edf2"          # granite + gold badges
PLA_ACCENT, PLA_TINT = "#1e4e79", "#e6eef7"          # ink-blue blueprint
SEV = {                                               # event severity -> (accent, tint)
    "beneficiosa":  ("#3e7d4f", "#e9f3e3"),
    "peligrosa":    ("#a8392b", "#f7e6dc"),
    "neutral":      ("#57606d", "#eceef1"),
    "catastrófica": ("#5c3a70", "#efe4f4"),
}
CAT_COLORS = {                                        # plano categories
    "fin":        "#a0742c",
    "motor":      "#2c7a7b",
    "utilidad":   "#4a6fa5",
    "defensa":    "#5b7d99",
    "economía":   "#3e7d4f",
    "mitigación": "#6a4c93",
}
INK = "#2a2118"

DECK_LABEL = {"Distrito": "distrito", "Evento": "eventos",
              "Monumento": "monumentos", "Plano": "planos"}
DECK_TITLE = {"Distrito": "Distritos", "Evento": "Eventos",
              "Monumento": "Monumentos", "Plano": "Planos"}

# per-deck card backs: (name line, tag line, background colour)
DECK_BACKS = {
    "Monumento": ("Monumentos", "Monumento Comunitario", "#3d434e"),
    "Evento":    ("Eventos", "Evento Climático", "#8f3a34"),
    "Plano":     ("Planos", "Plano Arquitectónico", "#1c3a57"),
}

# Notebook quick-reference tabs, embedded in willowmere_all_decks.json as
# TabStates so every player can read them in-game (Notebook button / hotkey).
RULES_NOTEBOOK = [
    ("Inicio y Ayuda", "WILLOWMERE - El Valle de los Sauces\n"
     "Referencia rápida v0.9.1\n\n"
     "Pestañas de esta libreta:\n"
     "  1. Preparación - setup completo y estaciones\n"
     "  2. Ronda - las 4 fases y el Embate del Río\n"
     "  3. Acciones - las 8 acciones + acción gratuita\n"
     "  4. Puntuación - conteo final, desempates, solitario\n"
     "  5. Reglas de oro - recordatorios clave\n\n"
     "Reglas completas: objeto PDF 'Reglas - Willowmere v0.9.1' sobre la\n"
     "mesa; haz clic en él para abrir el lector de PDF.\n\n"
     "Recursos: Madera, Coral/Piedra, Latón y Calidez.\n"
     "Renombre = puntos de victoria.\n"
     "Los 5 distritos son COMUNALES: todos los defienden y todos sufren\n"
     "las inundaciones."),
    ("Preparación", "PREPARACIÓN (Setup)\n"
     "1. Tablero central: Marea en nivel 2 (1-2 jugadores: nivel 1).\n"
     "   Ronda 1 (Primavera). Defensas de los 5 distritos en nivel 3.\n"
     "   Fichas de Inundación y de Defensa Temp. = Reserva Comunal.\n"
     "2. Mazos:\n"
     "   - Eventos (26): baraja.\n"
     "   - Planos (26): baraja y revela 3.\n"
     "   - Monumentos (10): 5 boca arriba desde la Ronda 1; los otros 5\n"
     "     se revelan al iniciar la Ronda 7.\n"
     "   - Distritos (50): separa por distrito (5 mazos de 10); revela 2\n"
     "     por distrito y repones al tomar una. Mazo agotado: no repón.\n"
     "3. Cada jugador: 1 tablero de gremio, 4 peones (el 4.º 'En Reposo'),\n"
     "   suministro: 2 Madera, 1 Coral, 1 Latón, 0 Calidez.\n"
     "   Roba 2 Planos, elige 1, el otro al fondo del mazo.\n"
     "4. Jugador inicial: al azar.\n\n"
     "ESTACIONES Y MAREA (máx. 20) - el modificador se suma UNA vez al\n"
     "iniciar cada estación; cada ronda suma solo la Marea del Evento:\n"
     "  Larga (12): Primavera r1-3 +1 | Verano r4-6 +2 |\n"
     "              Otoño r7-8 +2     | Invierno r9-12 +3\n"
     "  Corta (8):  r1-2 / r3-4 / r5-6 / r7-8 con los mismos valores.\n"
     "  A 5 jugadores: Invierno +4 (total +4)."),
    ("Ronda", "SECUENCIA DE RONDA\n"
     "FASE 1 - Clima y Marea:\n"
     "  1. Revela 1 Evento; suma su Marea (+ modificador si inicia estación).\n"
     "  2. Aplica el efecto climático; si hay mitigación, se consensúa el pago.\n"
     "  3. D8 (≠ resultado anterior): bloquea 1 espacio de acción esta ronda.\n"
     "FASE 2 - Asignación de Artesanos:\n"
     "  Por turnos horarios, coloca 1 peón hasta agotar los tuyos\n"
     "  (3 base / 4 si convocabas).\n"
     "FASE 3 - El Embate del Río:\n"
     "  Defensa Total = 3 (base) + 1 por carta construida no inundada\n"
     "  + bonos impresos + monumentos + fichas de Defensa Temp.\n"
     "  Defensa >= Marea: resiste. Defensa < Marea: INUNDACIÓN.\n"
     "  - Ficha PERMANENTE sobre 1 carta construida de ese distrito\n"
     "    (elige quien tenga más cartas allí; empate: jugador inicial).\n"
     "    Esa carta se gira: no da +1, bonos ni habilidad; sí Renombre.\n"
     "  - Sin cartas que girar: la ficha va al marcador del distrito.\n"
     "  - 3.ª ficha en un distrito = COLAPSO: todos −5 Renombre.\n"
     "  - Derrota inmediata: distrito con 4+ fichas o valle con 7+.\n"
     "    En derrota cada jugador anota el 50 % de su puntuación.\n"
     "FASE 4 - Mantenimiento:\n"
     "  Recuperas peones, pasa el jugador inicial, avanza la ronda.\n"
     "  Al entrar en Ronda 7: revela los 5 monumentos restantes.\n"
     "  Retira el bloqueo del D8."),
    ("Acciones", "LAS 8 ACCIONES (capacidad 1-2P / 3P / 4P / 5P)\n"
     "1. Recolectar (2/3/4/4): exactamente 3 recursos\n"
     "   (3 iguales, o 2 de uno + 1 de otro; nunca 2+2+1).\n"
     "2. Reparar (5, máx 1 por distrito): paga el coste exacto de una\n"
     "   carta visible y colócala en tu tablero. Su +1 de Defensa y sus\n"
     "   bonos van al distrito de ORIGEN de la carta.\n"
     "   ó Monumento: pagas Coste A ó B (un socio por lado); el monumento\n"
     "   se coloca junto a un distrito y ambos socios comparten habilidad.\n"
     "3. Investigar (1/2/2/3): reclama 1 de los 3 Planos visibles\n"
     "   ó roba el superior del mazo de Planos.\n"
     "4. Casa de Bombas (1/2/3/3): paga 2 recursos: Marea −2 y +1 Calidez;\n"
     "   si la Marea era >=10: +1 Renombre; si era >=15: +2.\n"
     "5. Fortificar (1/2/3/3): ficha de Defensa Temp. (+2 Defensa;\n"
     "   máx 3 por distrito; se descartan tras la Fase 3).\n"
     "6. Sede del Gremio (1 por gremio): activa tu Habilidad de Sede\n"
     "   (siempre da al menos 1 recurso básico) y +1 Reputación.\n"
     "   Hitos 3/6/9: habilidad permanente + 1/2/3 Renombre finales.\n"
     "7. Comerciar (1/2/2/3): 2:1 con la reserva ó 1:1 con un jugador.\n"
     "8. Convocar (1/2/2/3): paga 1 Madera + 1 Coral + 1 Latón y despierta\n"
     "   tu 4.º trabajador (desde la ronda siguiente) ó +3 Calidez.\n\n"
     "ACCIÓN GRATUITA - Convertir Calidez (en tu turno, fuera de F1 y F3):\n"
     "Paga 2 Calidez -> 1 recurso básico de la reserva.\n"
     "Sin límite por ronda y sin peón. Límite de Calidez: 10."),
    ("Puntuación", "PUNTUACIÓN FINAL\n"
     "1. Renombre de tus cartas de Distrito (incluidas las inundadas).\n"
     "2. Renombre de los monumentos donde seas socio.\n"
     "3. Planos completados (condiciones de Fin de Partida).\n"
     "4. Hitos 3/6/9: +1 / +2 / +3 Renombre.\n"
     "5. Recursos sobrantes: cada 3 = +1 Renombre.\n"
     "6. Calidez sobrante: cada 3 = +1 Renombre.\n"
     "7. Inundaciones: −2 Renombre por ficha en el valle; −5 adicionales\n"
     "   por cada distrito en Colapso.\n\n"
     "DESEMPATE: 1) más cartas de distrito  2) más monumentos\n"
     "3) más recursos  4) D8.\n\n"
     "SOLITARIO 'El Guardián del Cauce Silencioso': 4 trabajadores fijos\n"
     "+ 1 ayudante neutral (descuento de 1 recurso en Reparar o Bombas);\n"
     "monumentos al 100 % sin socio. Derrota: 2 distritos colapsados o\n"
     "Marea 16. Rangos: <35 Dique Agrietado | 35-49 Capataz de la Ribera\n"
     "| 50-64 Maestro Hidráulico | 65+ Leyenda del Valle de los Sauces."),
    ("Reglas de oro", "REGLAS DE ORO\n"
     "- Los distritos son COMUNALES: construyes en cualquiera y la defensa\n"
     "  va al distrito de origen de la carta, nunca a 'tu' distrito.\n"
     "- Las fichas de Inundación NUNCA se retiran.\n"
     "- Las cartas inundadas no dan +1 ni bonos ni habilidades, pero sí\n"
     "  cuentan para Renombre.\n"
     "- Los monumentos no se inundan y siempre aportan defensa.\n"
     "- Cada lado de un monumento lo paga UN único socio (no se divide).\n"
     "- Marea máx. 20; Calidez máx. 10; máx. 10 por tipo de recurso.\n"
     "- Habilidades: Inmediato / 1 vez por ronda / Pasiva / Fin de partida.\n"
     "- 1-2 jugadores: marea inicial 1; los gremios no elegidos no se activan.\n"
     "- Mazo de distrito agotado: no se reponen más cartas visibles de él.\n"
     "- R-Par / R-Impar: al final de ronda par / impar.\n"
     "- Vecino: cualquier otro jugador. Los distritos no tienen dueño."),
]


def notebook_tabs():
    """TabStates dict for a TTS save file (top-level key 'TabStates')."""
    return {str(i): {"title": t, "body": b, "color": "", "id": i}
            for i, (t, b) in enumerate(RULES_NOTEBOOK, 1)}


def resolve_rules_url(arg, out):
    """--rules-pdf-url value, else auto-detect Reglas_0.9.1.pdf near --out."""
    if arg:
        return arg
    here = os.path.dirname(os.path.abspath(out))
    for cand in (os.path.join(out, "Reglas_0.9.1.pdf"),
                 os.path.join(here, "Reglas_0.9.1.pdf")):
        if os.path.exists(cand):
            return "file:///" + os.path.abspath(cand).replace("\\", "/").lstrip("/")
    return ""


def rules_pdf_object(rules_url):
    """Custom PDF object (TTS 'pdf_custom') carrying the official rulebook."""
    return {
        "GUID": "wlmr01",
        "Name": "pdf_custom",
        "Nickname": "Reglas - Willowmere v0.9.1",
        "Description": "Manual Oficial de Reglas v0.9.1. Haz clic para abrir el "
                       "lector de PDF. Para compartirlo online, aloja el PDF y pega "
                       "su URL en CustomPDF -> PDFUrl.",
        "Tags": ["Rules", "PDF"],
        "Transform": {"posX": 12.5, "posY": 1.0, "posZ": -2.5, "rotX": 0,
                      "rotY": 0, "rotZ": 0, "scaleX": 3.5, "scaleY": 1.0,
                      "scaleZ": 3.5},
        "CustomPDF": {"PDFUrl": rules_url, "PDFPassword": "", "PDFPage": 1},
        "Locked": False, "Grid": True, "Snap": True, "Autoraise": True,
        "Sticky": True, "Tooltip": True,
    }

def shade(col, k):
    """Darken (k<1) or lighten (k>1) a #rrggbb colour."""
    c = col.lstrip("#")
    r, g, b = (int(c[i:i+2], 16) for i in (0, 2, 4))
    if k <= 1:
        r, g, b = (int(v * k) for v in (r, g, b))
    else:
        t = min(1.0, k - 1)
        r, g, b = (min(255, int(v + (255 - v) * t)) for v in (r, g, b))
    return f"#{r:02x}{g:02x}{b:02x}"

# ---- icon vocabulary --------------------------------------------------------
DRAWN = {"🪵": "wood", "🪸": "coral", "⚙": "brass", "⭐": "warmth", "🏆": "renown",
         "🛡": "shield", "🌊": "flood", "📈": "tide", "🔄": "round", "♾": "passive",
         "💥": "instant", "⌛": "endgame", "🧱": "brick"}
PILLS = {"🧺": "Recolectar", "🛠": "Reparar", "🗺": "Investigar", "🚰": "Bombas",
         "🏰": "Fortificar", "⛺": "Sede", "⚖": "Comerciar", "🏮": "Convocar",
         "🧩": "Distrito", "🎴": "Carta", "🌩": "Evento", "📐": "Plano", "🏛": "Monumento",
         "👥": "Socio"}

# ---- emoji support -----------------------------------------------------------
# True colour emoji rendering. When a system emoji font is present the Unicode
# glyphs used in the CSV text (🪸 🪵 🧱 ⚙ ⭐ 🏆 🌊 …) are drawn as real emoji
# sprites; without one the script silently falls back to the DRAWN vector icons
# and PILLS word badges above, so it keeps working on any machine.
EMOJI_FONT_CANDIDATES = (
    "/usr/share/fonts/truetype/emoji/NotoColorEmoji.ttf",   # Linux
    "/System/Library/Fonts/Apple Color Emoji.ttc",          # macOS
    "C:/Windows/Fonts/seguiemj.ttf",                        # Windows
)

def _find_emoji_font():
    for p in EMOJI_FONT_CANDIDATES:
        if os.path.exists(p):
            return p
    hits = glob.glob("/usr/share/fonts/**/*olor*moji*.tt*", recursive=True)
    return hits[0] if hits else None

EMOJI_FONT_PATH = _find_emoji_font()
EMOJI_OK = EMOJI_FONT_PATH is not None

SYM_EMOJI = {   # fixed-position symbols (costs / stats) -> emoji glyph
    "wood": "🪵", "coral": "🪸", "brass": "⚙", "brick": "🧱", "renown": "🏆",
    "shield": "🛡", "warmth": "⭐", "tide": "📈", "flood": "🌊", "round": "🔄",
    "passive": "♾", "instant": "💥", "endgame": "⌛"}

_EMOJI_RANGES = ((0x231B, 0x231B), (0x23E9, 0x23FA), (0x2600, 0x27BF),
                 (0x2B00, 0x2BFF), (0x1F000, 0x1FAFF), (0x1FC00, 0x1FFFD))

def is_emoji_char(ch):
    o = ord(ch)
    return any(a <= o <= b for a, b in _EMOJI_RANGES)

_EMOJI_FONT = None
_EMOJI_SPRITES = {}    # char -> tight-cropped RGBA sprite at native 109 px
_EMOJI_SCALED = {}     # (char, px) -> resized sprite

def _emoji_font():
    global _EMOJI_FONT
    if _EMOJI_FONT is None:
        _EMOJI_FONT = ImageFont.truetype(EMOJI_FONT_PATH, 109)  # CBDT bitmap size
    return _EMOJI_FONT

def emoji_sprite(ch):
    """Render `ch` once at native resolution; tight-cropped RGBA, None if missing."""
    sp = _EMOJI_SPRITES.get(ch)
    if sp is not None:
        return sp
    try:
        canvas = Image.new("RGBA", (180, 180), (0, 0, 0, 0))
        ImageDraw.Draw(canvas).text((30, 30), ch, font=_emoji_font(),
                                    embedded_color=True)
        bb = canvas.getbbox()
        sp = canvas.crop(bb) if bb else None
    except Exception:
        sp = None
    _EMOJI_SPRITES[ch] = sp
    return sp

def emoji_px(size):
    """Emoji pixel height matching a line of text at font size `size`."""
    return max(9, int(round(size * 1.02)))

def scaled_emoji(ch, px):
    key = (ch, px)
    sp = _EMOJI_SCALED.get(key)
    if sp is None:
        base = emoji_sprite(ch)
        if base is None:
            return None
        w = max(1, int(round(base.width * px / base.height)))
        sp = base.resize((w, px), Image.LANCZOS)
        _EMOJI_SCALED[key] = sp
    return sp

def paste_emoji(img, ch, cx, cy, px):
    """Paste emoji `ch` centred on (cx, cy) at pixel height `px`.
    Returns True when a glyph was drawn, False when there is no emoji font
    (or the glyph is missing) so callers can fall back to drawn art."""
    if not EMOJI_OK or not ch:
        return False
    sp = scaled_emoji(ch, px)
    if sp is None:
        return False
    img.paste(sp, (int(round(cx - sp.width / 2)), int(round(cy - sp.height / 2))), sp)
    return True

def draw_sym(img, d, kind, cx, cy, r):
    """Fixed-position symbol (costs, stats): true emoji glyph, else vector icon."""
    ch = SYM_EMOJI.get(kind)
    if EMOJI_OK and ch:
        sp = scaled_emoji(ch, max(9, int(round(r * 2 * 1.02))))
        if sp is not None:
            img.paste(sp, (int(round(cx - sp.width / 2)),
                           int(round(cy - sp.height / 2))), sp)
            return
    draw_icon(d, kind, cx, cy, r)

def poly(cx, cy, r, n, rot=0, inner=None):
    pts = []
    for i in range(n * (2 if inner else 1)):
        rr = r if (not inner or i % 2 == 0) else inner
        a = rot + math.pi * 2 * i / (n * (2 if inner else 1))
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return pts

def draw_icon(d, kind, cx, cy, r):
    if kind == "wood":
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill="#8a5a2b", outline="#4a2f14", width=int(max(2, r//8)))
        for k in (0.68, 0.4, 0.16):
            d.ellipse([cx-r*k, cy-r*k, cx+r*k, cy+r*k], outline="#c79a62", width=int(max(1, r//10)))
    elif kind == "coral":
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill="#e0707a", outline="#8f2c3a", width=int(max(2, r//8)))
        for dx, dy, k in ((-.35, .25, .3), (.3, .3, .26), (0, -.2, .34), (-.3, -.35, .2), (.4, -.15, .2)):
            d.ellipse([cx+dx*r-k*r, cy+dy*r-k*r, cx+dx*r+k*r, cy+dy*r+k*r], fill="#f7b6bb")
    elif kind == "brass":
        d.polygon(poly(cx, cy, r, 8, math.pi/8, inner=r*0.72), fill="#c9962b", outline="#6b4a0e")
        d.ellipse([cx-r*.62, cy-r*.62, cx+r*.62, cy+r*.62], fill="#c9962b", outline="#6b4a0e", width=int(max(1, r//10)))
        d.ellipse([cx-r*.26, cy-r*.26, cx+r*.26, cy+r*.26], fill="#f3e9d2", outline="#6b4a0e")
    elif kind == "warmth":
        d.polygon(poly(cx, cy, r, 5, -math.pi/2, inner=r*0.45), fill="#f0a020", outline="#8a5a00")
    elif kind == "renown":
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill="#d9ae2f", outline="#7a5c00", width=int(max(2, r//8)))
        s = r * .5
        d.polygon([(cx-s, cy-s), (cx+s, cy-s), (cx+s*.7, cy+s*.1), (cx, cy+s*.5), (cx-s*.7, cy+s*.1)], fill="#fff4c9", outline="#7a5c00")
        d.rectangle([cx-s*.15, cy+s*.5, cx+s*.15, cy+s*.8], fill="#fff4c9", outline="#7a5c00")
        d.rectangle([cx-s*.5, cy+s*.8, cx+s*.5, cy+s*1.0], fill="#fff4c9", outline="#7a5c00")
    elif kind == "shield":
        s = r
        d.polygon([(cx-s*.8, cy-s*.8), (cx+s*.8, cy-s*.8), (cx+s*.8, cy+s*.1), (cx, cy+s), (cx-s*.8, cy+s*.1)],
                  fill="#5b7d99", outline="#243a4e")
        d.line([(cx, cy-s*.6), (cx, cy+s*.6)], fill="#dfe9f1", width=int(max(2, r//6)))
        d.line([(cx-s*.5, cy-s*.1), (cx+s*.5, cy-s*.1)], fill="#dfe9f1", width=int(max(2, r//6)))
    elif kind == "brick":
        bw, bh = r * 1.5, r * 1.05
        x0, y0 = cx - bw / 2, cy - bh / 2
        d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=max(1, r // 10),
                            fill="#b0603c", outline="#5e2f1a", width=int(max(2, r // 9)))
        mw = int(max(1, r // 8))
        d.line([(x0, cy), (x0 + bw, cy)], fill="#ecd9c4", width=mw)
        d.line([(x0 + bw * 0.33, y0), (x0 + bw * 0.33, cy)], fill="#ecd9c4", width=mw)
        d.line([(x0 + bw * 0.67, cy), (x0 + bw * 0.67, y0 + bh)], fill="#ecd9c4", width=mw)
    elif kind == "flood":
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill="#2a78b8", outline="#0e3a5f", width=int(max(2, r//8)))
        for yy in (-.3, .15, .55):
            d.arc([cx-r*.7, cy+yy*r-r*.2, cx, cy+yy*r+r*.2], 180, 360, fill="white", width=int(max(2, r//7)))
            d.arc([cx, cy+yy*r-r*.2, cx+r*.7, cy+yy*r+r*.2], 0, 180, fill="white", width=int(max(2, r//7)))
    elif kind == "tide":
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill="#1f8a8a", outline="#0b4444", width=int(max(2, r//8)))
        pts = [(cx-r*.6, cy+r*.4), (cx-r*.15, cy), (cx+r*.1, cy+r*.2), (cx+r*.6, cy-r*.4)]
        d.line(pts, fill="white", width=int(max(2, r//5)))
        d.polygon([(cx+r*.65, cy-r*.55), (cx+r*.65, cy-r*.1), (cx+r*.2, cy-r*.4)], fill="white")
    elif kind in ("round", "passive", "instant"):
        col = {"round": "#3a6ea5", "passive": "#6a4c93", "instant": "#c0392b"}[kind]
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=col, outline="#1d1d1d", width=int(max(2, r//10)))
        if kind == "round":
            d.arc([cx-r*.55, cy-r*.55, cx+r*.55, cy+r*.55], 40, 330, fill="white", width=int(max(2, r//5)))
            d.polygon([(cx+r*.62, cy-r*.05), (cx+r*.2, cy-r*.1), (cx+r*.5, cy-r*.5)], fill="white")
        elif kind == "passive":
            d.arc([cx-r*.65, cy-r*.35, cx, cy+r*.35], 0, 360, fill="white", width=int(max(2, r//5)))
            d.arc([cx, cy-r*.35, cx+r*.65, cy+r*.35], 0, 360, fill="white", width=int(max(2, r//5)))
        else:
            d.polygon(poly(cx, cy, r*.75, 8, -math.pi/2, inner=r*.35), fill="#ffe27a")
    elif kind == "endgame":
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill="#555a63", outline="#1d1d1d", width=int(max(2, r//10)))
        s = r * .55
        d.polygon([(cx-s, cy-s), (cx+s, cy-s), (cx, cy)], fill="white")
        d.polygon([(cx-s, cy+s), (cx+s, cy+s), (cx, cy)], fill="white")

# ---- inline text + icon layout ---------------------------------------------
def tokenize(text):
    text = text.replace("️", "")
    toks, buf = [], ""
    for ch in text:
        if EMOJI_OK and is_emoji_char(ch) and emoji_sprite(ch) is not None:
            if buf:
                toks.append(("text", buf)); buf = ""
            toks.append(("emoji", ch))
        elif ch in DRAWN or ch in PILLS:
            if buf:
                toks.append(("text", buf)); buf = ""
            toks.append(("icon" if ch in DRAWN else "pill", DRAWN.get(ch) or PILLS[ch]))
        else:
            buf += ch
    if buf:
        toks.append(("text", buf))
    out = []
    for kind, val in toks:
        if kind != "text":
            out.append((kind, val)); continue
        parts = val.split(" ")
        for i, p in enumerate(parts):
            out.append(("text", p + (" " if i < len(parts) - 1 else "")))
    return out

def measure(items, size, f):
    pf = font(max(10, int(size*0.6)), bold=True)
    res = []
    for kind, val in items:
        if kind == "text":
            res.append((kind, val, f.getlength(val)))
        elif kind == "emoji":
            base = emoji_sprite(val)
            es = emoji_px(size)
            res.append((kind, val, base.width * es / base.height if base else 0))
        elif kind == "icon":
            res.append((kind, val, size * 1.05))
        else:
            res.append((kind, val, pf.getlength(val) + size * 0.55 + size*0.15))
    return res

def wrap(measured, width):
    lines, cur, w = [], [], 0
    for it in measured:
        if cur and w + it[2] > width and not (it[0] == "text" and it[1].strip() == ""):
            lines.append(cur); cur, w = [], 0
        cur.append(it); w += it[2]
    if cur:
        lines.append(cur)
    return lines

def draw_inline(d, text, box, max_size=40, min_size=20, align="left", bold=False, fill=INK, valign="middle", italic=False):
    x0, y0, x1, y1 = box
    items = tokenize(text)
    size = max_size
    while True:
        f = font(size, bold=bold, italic=italic)
        lines = wrap(measure(items, size, f), x1 - x0)
        lh = int(size * 1.35)
        if lh * len(lines) <= (y1 - y0) or size <= min_size:
            break
        size -= 2
    total_h = lh * len(lines)
    y = y0 + ((y1 - y0 - total_h) // 2 if valign == "middle" else 0)
    pf = font(max(10, int(size*0.6)), bold=True)
    for line in lines:
        lw = sum(it[2] for it in line)
        if line and line[-1][0] == "text" and line[-1][1].endswith(" "):
            lw -= f.getlength(" ")
        x = x0 + ((x1 - x0 - lw) / 2 if align == "center" else 0)
        cy = y + lh / 2
        for kind, val, w in line:
            if kind == "text":
                d.text((x, cy), val, font=f, fill=fill, anchor="lm")
            elif kind == "emoji":
                sp = scaled_emoji(val, emoji_px(size))
                img = getattr(d, "_image", None)
                if sp is not None and img is not None:
                    img.paste(sp, (int(round(x + (w - sp.width) / 2)),
                                   int(round(cy - sp.height / 2)) + 1), sp)
            elif kind == "icon":
                draw_icon(d, val, x + w/2, cy, size * 0.48)
            else:
                pw = w - size*0.15
                d.rounded_rectangle([x, cy - size*0.42, x + pw, cy + size*0.42], radius=size*0.3,
                                    fill="#e9dcc0", outline="#7a6a4a", width=2)
                d.text((x + pw/2, cy), val, font=pf, fill="#4a3d26", anchor="mm")
            x += w
        y += lh

# ---- shared card pieces ------------------------------------------------------
def card_base(accent, tint, paper="#f6eedb"):
    img = Image.new("RGB", (W, H), accent)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([14, 14, W-15, H-15], radius=36, fill=paper)
    d.rounded_rectangle([26, 26, W-27, H-27], radius=28, fill=tint, outline=accent, width=4)
    return img, d

def split_two(name):
    words = name.split(" ")
    f = font(40, bold=True, serif=True)
    widths = [f.getlength(w + " ") for w in words]
    half = sum(widths) / 2
    acc, k = 0, 0
    for i, wd in enumerate(widths):
        acc += wd
        if acc >= half:
            k = i + 1; break
    k = max(1, min(len(words) - 1, k))
    return " ".join(words[:k]), " ".join(words[k:])

def draw_title(d, name, accent, y0=44, y1=146):
    """Title band with automatic two-line balancing for long names."""
    size = 46
    while size > 24 and font(size, bold=True, serif=True).getlength(name) > W - 130:
        size -= 2
    d.rounded_rectangle([44, y0, W-45, y1], radius=20, fill=accent)
    cy = (y0 + y1) / 2
    if font(size, bold=True, serif=True).getlength(name) <= W - 130:
        d.text((W/2, cy), name, font=font(size, True, True), fill="white", anchor="mm")
        return
    l1, l2 = split_two(name)
    s2 = 40
    while s2 > 20 and max(font(s2, True, True).getlength(l1),
                          font(s2, True, True).getlength(l2)) > W - 130:
        s2 -= 2
    d.text((W/2, cy - 19), l1, font=font(s2, True, True), fill="white", anchor="mm")
    d.text((W/2, cy + 19), l2, font=font(s2, True, True), fill="white", anchor="mm")

def hatch(d, box, col, step=18):
    x0, y0, x1, y1 = box
    for k in range(-(y1 - y0), x1 - x0, step):
        d.line([(x0 + k, y1), (x0 + k + (y1 - y0), y0)], fill=col, width=2)

def art_box(img, d, box, accent, tint, top, bottom, hatch_col="#d8cfb8", motif=None,
            emoji_char=None):
    x0, y0, x1, y1 = box
    layer = Image.new("RGB", (x1-x0, y1-y0), tint)
    ld = ImageDraw.Draw(layer)
    if hatch_col:
        hatch(ld, (0, 0, layer.width, layer.height), hatch_col)
    if motif:
        motif(ld, layer.width, layer.height, accent)
    mask = Image.new("L", layer.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, layer.width-1, layer.height-1], radius=18, fill=255)
    img.paste(layer, (x0, y0), mask)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle(box, radius=18, outline=accent, width=3)
    d.rounded_rectangle([x0+3, y0+3, x1-3, y1-3], radius=16, outline=tint, width=1)
    cx, cy = (x0+x1)/2, (y0+y1)/2
    if emoji_char and paste_emoji(img, emoji_char, cx, cy - 72, 116):
        # emblem above the captions shifts the text block down a little
        d.text((cx, cy + 6), top, font=font(30, bold=True), fill=accent, anchor="mm")
        d.text((cx, cy + 50), bottom, font=font(26, italic=True), fill=accent, anchor="mm")
    else:
        d.text((cx, cy - 14), top, font=font(30, bold=True), fill=accent, anchor="mm")
        d.text((cx, cy + 24), bottom, font=font(26, italic=True), fill=accent, anchor="mm")
    return d

def type_strip(d, text, box, accent, fill="#e9dcc0"):
    d.rounded_rectangle(box, radius=16, fill=fill, outline=accent, width=3)
    x0, y0, x1, y1 = box
    draw_inline(d, text, (x0+26, y0+4, x1-26, y1-4), max_size=32, min_size=20,
                align="center", bold=True)

def fmt_shift(v):
    return f"{int(v):+d}".replace("-", "−")

def strip_label(t, label):
    t = (t or "").strip()
    if t.lower().startswith(label.lower() + ":"):
        t = t[len(label) + 1:].strip()
    return t

# ---- DISTRICT card face -------------------------------------------------------
def render_district(row):
    dist = g(row, "district_category")
    accent, tint = DISTRICTS.get(dist, ("#555555", "#eeeeee"))
    img = Image.new("RGB", (W, H), accent)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([14, 14, W-15, H-15], radius=36, fill="#f6eedb")
    d.rounded_rectangle([26, 26, W-27, H-27], radius=28, fill=tint, outline=accent, width=4)

    # title band (+ district emoji coin on the left)
    d.rounded_rectangle([44, 44, W-45, 150], radius=20, fill=accent)
    name = g(row, "card_name")
    badge = DISTRICT_EMOJI.get(dist) if EMOJI_OK else None
    if badge:  # cream coin so the emoji reads on any accent colour
        d.ellipse([46, 63, 114, 131], fill="#f6eedb", outline=shade(accent, 1.55), width=3)
    tmax = W - 236 if badge else W - 130   # keep the title clear of the badge
    size = 46
    while font(size, bold=True, serif=True).getlength(name) > tmax and size > 24:
        size -= 2
    f = font(size, bold=True, serif=True)
    if f.getlength(name) > tmax:  # still too wide: two lines
        l1, l2 = split_two(name)
        s2 = 40
        while s2 > 22 and max(font(s2, True, True).getlength(l1), font(s2, True, True).getlength(l2)) > tmax:
            s2 -= 2
        d.text((W/2, 82), l1, font=font(s2, True, True), fill="white", anchor="mm")
        d.text((W/2, 120), l2, font=font(s2, True, True), fill="white", anchor="mm")
    else:
        d.text((W/2, 97), name, font=f, fill="white", anchor="mm")
    if badge:
        paste_emoji(img, badge, 80, 97, 44)

    # cost row + renown
    costs = [("wood", int(g(row, "cost_wood") or 0)), ("coral", int(g(row, "cost_coral") or 0)),
             ("brass", int(g(row, "cost_brass") or 0))]
    x = 70
    cf = font(44, bold=True)
    for kind, n in costs:
        if n:
            draw_sym(img, d, kind, x, 205, 30)
            d.text((x + 40, 205), f"×{n}", font=cf, fill=INK, anchor="lm")
            x += 150
    draw_sym(img, d, "renown", W - 100, 205, 42)
    d.text((W - 160, 205), str(int(g(row, "base_renown") or 0)),
           font=font(54, bold=True, serif=True), fill=INK, anchor="rm")

    # art placeholder (district emoji as the stand-in illustration)
    d = art_box(img, d, (44, 262, W-44, 590), accent, tint, "ILUSTRACIÓN", dist,
                emoji_char=DISTRICT_EMOJI.get(dist))
    d = ImageDraw.Draw(img)

    # type / timing strip
    type_strip(d, f'{g(row, "card_type_severity")}  ·  {g(row, "trigger_timing")}',
               (44, 606, W-44, 668), accent)

    # ability box (+ optional plain-language explanation box)
    expl = clean_text(g(row, "ability_explanation_text"))
    if expl:
        d.rounded_rectangle([44, 684, W-44, 830], radius=18, fill="#fbf6e9", outline=accent, width=3)
        draw_inline(d, clean_text(g(row, "ability_effect")), (70, 698, W-70, 816),
                    max_size=42, min_size=22, align="center")
        d.rounded_rectangle([44, 852, W-44, 958], radius=18, fill="#f6efdd", outline=accent, width=2)
        d.rounded_rectangle([64, 836, 204, 868], radius=14, fill=accent)
        d.text((134, 852), "EN CLARO", font=font(19, bold=True), fill="white", anchor="mm")
        draw_inline(d, expl, (70, 878, W-70, 950), max_size=26, min_size=15,
                    align="left", italic=True, fill="#54493a")
    else:
        d.rounded_rectangle([44, 684, W-44, 958], radius=18, fill="#fbf6e9", outline=accent, width=3)
        draw_inline(d, clean_text(g(row, "ability_effect")), (70, 700, W-70, 942),
                    max_size=42, min_size=22, align="center")

    # footer
    d.text((54, 992), dist, font=font(24, bold=True), fill=accent, anchor="lm")
    d.text((W-54, 992), g(row, "id"), font=font(22), fill="#7a6a4a", anchor="rm")
    return img

# ---- MONUMENT card face -------------------------------------------------------
def draw_cost_half(img, d, cx0, cx1, label, costs, y_label=600, y_icons=648):
    entries = [(k, n) for k, n in costs if n > 0]
    d.text(((cx0+cx1)/2, y_label), label, font=font(21, bold=True), fill=MON_ACCENT, anchor="mm")
    if not entries:
        return
    slot = min(128, (cx1 - cx0 - 44) / len(entries))
    x = (cx0 + cx1) / 2 - slot * len(entries) / 2 + slot / 2
    cf = font(36, bold=True)
    for kind, n in entries:
        draw_sym(img, d, kind, x - 6, y_icons, 26)
        d.text((x + 26, y_icons), "×" + str(n), font=cf, fill=INK, anchor="lm")
        x += slot

def render_monument(row):
    img, d = card_base(MON_ACCENT, MON_TINT)

    draw_title(d, g(row, "card_name"), MON_ACCENT, 44, 146)

    # timing strip
    type_strip(d, g(row, "trigger_timing"), (44, 162, W-44, 216), MON_ACCENT, fill="#dde3ea")

    # badges: defense (left) / renown (right)
    bf = font(56, bold=True, serif=True)
    dv = int(g(row, "defense_value") or 0)
    ren = int(g(row, "base_renown") or 0)
    draw_sym(img, d, "shield", 104, 258, 34)
    d.text((156, 258), str(dv), font=bf, fill=INK, anchor="lm")
    d.text((128, 302), "DEFENSA BASE", font=font(17, bold=True), fill="#5a6470", anchor="mm")
    draw_sym(img, d, "renown", W - 104, 258, 36)
    d.text((W - 156, 258), str(ren), font=bf, fill=INK, anchor="rm")
    d.text((W - 128, 302), "RENOMBRE", font=font(17, bold=True), fill="#5a6470", anchor="mm")

    # art placeholder
    d = art_box(img, d, (44, 320, W-44, 560), MON_ACCENT, MON_TINT,
                "ILUSTRACIÓN", "Monumento Comunitario", hatch_col="#d3d0c4")

    # split cost panel A / B
    d.rounded_rectangle([44, 576, W-44, 700], radius=18, fill="#fbf7ec", outline=MON_ACCENT, width=3)
    d.line([(W/2, 582), (W/2, 694)], fill=MON_ACCENT, width=3)
    cost_a = [("wood", int(g(row, "cost_a_wood") or 0)), ("coral", int(g(row, "cost_a_coral") or 0)),
              ("brass", int(g(row, "cost_a_brass") or 0))]
    cost_b = [("wood", int(g(row, "cost_b_wood") or 0)), ("coral", int(g(row, "cost_b_coral") or 0)),
              ("brass", int(g(row, "cost_b_brass") or 0))]
    draw_cost_half(img, d, 44, W/2 - 6, "COSTE A · SOCIO 1", cost_a)
    draw_cost_half(img, d, W/2 + 6, W-44, "COSTE B · SOCIO 2", cost_b)

    # district bonus box
    d.rounded_rectangle([44, 716, W-44, 830], radius=16, fill="#fbf7ec", outline=MON_ACCENT, width=3)
    d.rounded_rectangle([64, 700, 236, 732], radius=14, fill=MON_ACCENT)
    d.text((150, 716), "DISTRITO", font=font(20, bold=True), fill="white", anchor="mm")
    draw_inline(d, strip_label(g(row, "ability_effect_district_text"), "Distrito"),
                (70, 742, W-70, 824), max_size=30, min_size=19, align="center", valign="top")

    # partners ability box
    d.rounded_rectangle([44, 846, W-44, 960], radius=16, fill="#fbf7ec", outline=MON_ACCENT, width=3)
    d.rounded_rectangle([64, 830, 200, 862], radius=14, fill=MON_ACCENT)
    d.text((132, 846), "SOCIOS", font=font(20, bold=True), fill="white", anchor="mm")
    draw_inline(d, strip_label(g(row, "ability_effect_psrtners_text",
                                   "ability_effect_partners_text"), "Socios"),
                (70, 872, W-70, 954), max_size=30, min_size=19, align="center", valign="top")

    # footer
    d.text((54, 992), "Monumento Comunitario", font=font(24, bold=True), fill=MON_ACCENT, anchor="lm")
    d.text((W-54, 992), g(row, "id"), font=font(22), fill="#7a6a4a", anchor="rm")
    return img

# ---- EVENT card face ----------------------------------------------------------
def draw_tide_badge(img, d, cx, cy, r, shift, accent):
    d.ellipse([cx-r, cy-r, cx+r, cy+r], fill="#fdfaf1", outline=accent, width=5)
    draw_sym(img, d, "tide", cx, cy - 22, 15)
    col = "#a8392b" if shift > 0 else ("#2471a3" if shift < 0 else "#5a6572")
    d.text((cx, cy + 16), fmt_shift(shift), font=font(42, bold=True, serif=True),
           fill=col, anchor="mm")

def render_event(row):
    sev = (g(row, "card_type_severity") or "Neutral").strip()
    accent, tint = SEV.get(sev.strip().lower(), ("#57606d", "#eceef1"))
    img, d = card_base(accent, tint)

    draw_title(d, g(row, "card_name"), accent, 44, 146)

    # severity + timing strip (left) and tide badge (right)
    d.rounded_rectangle([44, 160, W-186, 240], radius=16, fill="#f2e9d2", outline=accent, width=3)
    draw_inline(d, f'{sev} · {g(row, "trigger_timing")}', (66, 168, W-206, 232),
                max_size=30, min_size=18, align="center", bold=True)
    shift = int(str(g(row, "tide_shift") or "0").strip() or 0)
    draw_tide_badge(img, d, W - 118, 200, 50, shift, accent)

    # art placeholder
    d = art_box(img, d, (44, 256, W-44, 552), accent, tint,
                "ILUSTRACIÓN", "Evento Climático")

    # effect box
    d.rounded_rectangle([44, 568, W-44, 958], radius=18, fill="#fbf7ec", outline=accent, width=3)
    effect = clean_text(g(row, "ability_effect_text", "ability_effect"))
    draw_inline(d, effect if effect else "—", (70, 590, W-70, 936),
                max_size=48, min_size=24, align="center")

    # footer
    d.text((54, 992), f"Evento · {sev}", font=font(24, bold=True), fill=accent, anchor="lm")
    d.text((W-54, 992), g(row, "id"), font=font(22), fill="#7a6a4a", anchor="rm")
    return img

# ---- PLANO card face ----------------------------------------------------------
def drafting_motif(ld, w, h, accent):
    m = 20
    ld.rectangle([m, m, w-m, h-m], outline=accent, width=3)
    for x in range(m, w-m, 28):
        ld.line([(x, m), (x, m+10)], fill=accent, width=2)
        ld.line([(x, h-m-10), (x, h-m)], fill=accent, width=2)
    for y in range(m, h-m, 28):
        ld.line([(m, y), (m+10, y)], fill=accent, width=2)
        ld.line([(w-m-10, y), (w-m, y)], fill=accent, width=2)
    r = 32
    cx, cy = w - m - 62, m + 62
    ld.ellipse([cx-r, cy-r, cx+r, cy+r], outline=accent, width=3)
    ld.line([(cx-r, cy), (cx+r, cy)], fill=accent, width=2)
    ld.line([(cx, cy-r), (cx, cy+r)], fill=accent, width=2)
    y = h - m - 36
    ld.line([(m+34, y), (w-m-34, y)], fill=accent, width=2)
    for sx, sgn in ((m+34, 1), (w-m-34, -1)):
        ld.line([(sx + sgn*10, y-7), (sx, y), (sx + sgn*10, y+7)], fill=accent, width=2)

def render_plano(row):
    img, d = card_base(PLA_ACCENT, PLA_TINT, paper="#eef4fb")

    # graph-paper grid over the whole face
    for x in range(26, W-27, 36):
        d.line([(x, 26), (x, H-27)], fill="#c9daeb", width=1)
    for y in range(26, H-27, 36):
        d.line([(26, y), (W-27, y)], fill="#c9daeb", width=1)

    draw_title(d, g(row, "card_name"), PLA_ACCENT, 44, 146)

    # category chip (coloured)
    cat = (g(row, "card_type_severity") or "Utilidad").strip()
    cat_col = CAT_COLORS.get(cat.strip().lower(), PLA_ACCENT)
    cf = font(30, bold=True)
    tw = cf.getlength(cat.upper()) + 64
    d.rounded_rectangle([W/2 - tw/2, 160, W/2 + tw/2, 214], radius=27,
                        fill=cat_col, outline="#173d5e", width=3)
    d.text((W/2, 187), cat.upper(), font=cf, fill="white", anchor="mm")

    # timing strip
    type_strip(d, g(row, "trigger_timing"), (44, 230, W-44, 284), PLA_ACCENT, fill="#dfeaf4")

    # art placeholder with drafting motif
    d = art_box(img, d, (44, 300, W-44, 556), PLA_ACCENT, PLA_TINT,
                "ESQUEMA TÉCNICO", cat, hatch_col=None, motif=drafting_motif)

    # effect box
    d.rounded_rectangle([44, 572, W-44, 958], radius=18, fill="#f4f8fd", outline=PLA_ACCENT, width=3)
    draw_inline(d, clean_text(g(row, "ability_effect")), (70, 594, W-70, 936),
                max_size=44, min_size=22, align="center")

    # footer
    d.text((54, 992), "Plano Arquitectónico", font=font(24, bold=True), fill=PLA_ACCENT, anchor="lm")
    d.text((W-54, 992), g(row, "id"), font=font(22), fill="#5a708a", anchor="rm")
    return img

RENDER = {"Distrito": render_district, "Monumento": render_monument,
          "Evento": render_event, "Plano": render_plano}

# ---- CSV reading / normalisation ----------------------------------------------
def norm_key(k):
    return (k or "").strip().lower().replace(" ", "_").replace("-", "_")

def g(row, *names, default=""):
    for n in names:
        v = row.get(n)
        if v is not None and v != "":
            return v
    return default

def clean_text(t):
    t = (t or "").strip()
    t = re.sub(r"^(?:\.\s*)+", "", t)      # leading ". " artifacts
    t = re.sub(r"\s+\.", ".", t)           # " ."  -> "."
    t = re.sub(r"\s{2,}", " ", t)
    return t.strip()

def read_csv(path):
    with open(path, newline="", encoding="utf-8-sig") as fh:
        raw = list(csv.reader(fh))
    if not raw:
        return []
    header = [h.strip() for h in raw[0]]
    start = 1
    # two-row grouped header, e.g. monumentos.csv: Cost_A | | | Cost_B | | + sub-headers
    if len(raw) > 1 and any(c.strip().lower() == "cost_wood" for c in raw[1]):
        sub = [c.strip().lower() for c in raw[1]]
        header, group = [], None
        for i, c in enumerate(raw[0]):
            s = c.strip()
            sname = sub[i] if i < len(sub) else ""
            if s.lower() in ("cost_a", "cost_b"):
                group = s.lower()
                header.append(f"{group}_{sname.replace('cost_', '', 1)}" if sname else s.lower())
            elif s:
                group = None
                header.append(s)
            elif sname:
                header.append(f"{group}_{sname.replace('cost_', '', 1)}" if group else sname)
            else:
                header.append(f"col{i}")
        start = 2
    rows = []
    for r in raw[start:]:
        if not any(c.strip() for c in r):
            continue
        rows.append({norm_key(h): (r[i].strip() if i < len(r) else "")
                     for i, h in enumerate(header)})
    return rows

def detect_deck(rows):
    dv = (rows[0].get("deck") or "").strip().lower()
    if dv.startswith("distrito"):
        return "Distrito"
    if dv.startswith("monumento"):
        return "Monumento"
    if dv.startswith("evento"):
        return "Evento"
    if dv.startswith("plano"):
        return "Plano"
    if "district_category" in rows[0]:
        return "Distrito"
    if "tide_shift" in rows[0]:
        return "Evento"
    if any(k.startswith("cost_a") for k in rows[0]):
        return "Monumento"
    return "Plano"

def natkey(s):
    return [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", s or "")]

def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")

# ---- card description for TTS --------------------------------------------------
def card_desc(deck, r):
    tim = g(r, "trigger_timing")
    if deck == "Distrito":
        expl = clean_text(g(r, "ability_explanation_text"))
        desc = f'{g(r, "card_type_severity")} | {tim}\n{clean_text(g(r, "ability_effect"))}'
        return desc + (f'\nEn claro: {expl}' if expl else "")
    if deck == "Evento":
        return (f'{g(r, "card_type_severity")} | Marea {fmt_shift(g(r, "tide_shift") or 0)} | {tim}\n'
                f'{clean_text(g(r, "ability_effect_text", "ability_effect"))}')
    if deck == "Monumento":
        return (f'Defensa {g(r, "defense_value")} · {tim}\n'
                f'Distrito: {strip_label(g(r, "ability_effect_district_text"), "Distrito")}\n'
                f'Socios: {strip_label(g(r, "ability_effect_psrtners_text", "ability_effect_partners_text"), "Socios")}')
    return f'{g(r, "card_type_severity")} | {tim}\n{clean_text(g(r, "ability_effect"))}'

# ---- TTS packaging ------------------------------------------------------------
def build_sheets(cards):
    per = SHEET_COLS * SHEET_MAX_ROWS
    sheets = []
    for s in range(0, len(cards), per):
        chunk = cards[s:s+per]
        rows = math.ceil(len(chunk) / SHEET_COLS)
        sheet = Image.new("RGB", (SHEET_COLS*SHEET_CELL[0], rows*SHEET_CELL[1]), "#000000")
        for i, im in enumerate(chunk):
            sheet.paste(im.resize(SHEET_CELL, Image.LANCZOS),
                        ((i % SHEET_COLS)*SHEET_CELL[0], (i // SHEET_COLS)*SHEET_CELL[1]))
        sheets.append((sheet, rows))
    return sheets

def contact_sheet(name, images, outdir, cols=5, tw=268, th=374):
    pad = 8
    rows = math.ceil(len(images) / cols)
    sheet = Image.new("RGB", (cols*(tw+pad)+pad, rows*(th+pad)+pad), "#2b2b2b")
    for i, im in enumerate(images):
        sheet.paste(im.resize((tw, th), Image.LANCZOS),
                    (pad + (i % cols)*(tw+pad), pad + (i // cols)*(th+pad)))
    os.makedirs(outdir, exist_ok=True)
    sheet.save(os.path.join(outdir, f"{name}_contact.png"))

def card_transform():
    return {"posX": 0, "posY": 0, "posZ": 0, "rotX": 0, "rotY": 180, "rotZ": 180,
            "scaleX": 1, "scaleY": 1, "scaleZ": 1}

def make_deck_save(save_name, nickname, rendered_rows, custom_deck):
    """Build a TTS DeckCustom saved object from rendered (row, image) pairs."""
    contained, deck_ids = [], []
    for i, (r, _) in enumerate(rendered_rows):
        si, pos = divmod(i, SHEET_COLS * SHEET_MAX_ROWS)
        cid = (si + 1) * 100 + pos
        deck_ids.append(cid)
        contained.append({"Name": "CardCustom", "CardID": cid, "Nickname": g(r, "card_name"),
                          "Description": card_desc(r.get("_deck", ""), r),
                          "GMNotes": g(r, "id"), "Transform": card_transform(),
                          "CustomDeck": {str(si + 1): custom_deck[str(si + 1)]}})
    return {"SaveName": save_name, "ObjectStates": [{
        "Name": "DeckCustom", "Nickname": nickname,
        "Transform": {"posX": 0, "posY": 1, "posZ": 0, "rotX": 0, "rotY": 180, "rotZ": 180,
                      "scaleX": 1, "scaleY": 1, "scaleZ": 1},
        "DeckIDs": deck_ids, "CustomDeck": custom_deck, "ContainedObjects": contained}]}

def sheets_to_customdeck(sheets, sheet_names, url, back_urls, unique_back=False):
    custom_deck = {}
    for si, (_, rows_n) in enumerate(sheets):
        key = str(si + 1)
        custom_deck[key] = {"FaceURL": url(f"tts/{sheet_names[si]}"),
                            "BackURL": back_urls[si], "NumWidth": SHEET_COLS,
                            "NumHeight": rows_n, "BackIsHidden": True,
                            "UniqueBack": unique_back, "Type": 0}
    return custom_deck

def back_file(out, key, bg, name, tag, emoji_char=None):
    """Render and return the tts/ relative path of a card back."""
    rel = f"tts/back_{key}.png"
    render_back(bg, name, tag, emoji_char).save(os.path.join(out, rel))
    return rel

def district_back_rel(dist, out):
    accent = DISTRICTS.get(dist, ("#555555", "#eeeeee"))[0]
    return back_file(out, f"distrito_{slug(dist)}", accent, dist,
                     "Distrito de Willowmere", emoji_char=DISTRICT_EMOJI.get(dist))

def build_back_sheets(rendered, out, label, back_of):
    """Unique-back sheets: cell i holds the back of the card at face cell i."""
    per = SHEET_COLS * SHEET_MAX_ROWS
    out_sheets = []
    for s in range(0, len(rendered), per):
        chunk = rendered[s:s+per]
        rows = math.ceil(len(chunk) / SHEET_COLS)
        sheet = Image.new("RGB", (SHEET_COLS*SHEET_CELL[0], rows*SHEET_CELL[1]), "#000000")
        for i, (r, _) in enumerate(chunk):
            sheet.paste(back_of(r).resize(SHEET_CELL, Image.LANCZOS),
                        ((i % SHEET_COLS)*SHEET_CELL[0], (i // SHEET_COLS)*SHEET_CELL[1]))
        fname = f"{label}_back_sheet_{s//per+1}.png"
        sheet.save(os.path.join(out, "tts", fname))
        out_sheets.append((fname, rows))
    return out_sheets

def build_one_deck(deck, drows, out, url, label=None, title=None, save_json=True):
    """Render + package one deck. Returns the TTS save dict."""
    label = label or DECK_LABEL[deck]
    title = title or DECK_TITLE[deck]
    drows = sorted(drows, key=lambda r: (g(r, "district_category"), natkey(g(r, "id")))
                   if deck == "Distrito" else (natkey(g(r, "id")),))
    rendered = []
    for r in drows:
        r["_deck"] = deck
        im = RENDER[deck](r)
        im.save(os.path.join(out, "cards", f'{g(r, "id")}.png'))
        rendered.append((r, im))

    sheets = build_sheets([im for _, im in rendered])
    sheet_names = []
    for si, (sheet, _) in enumerate(sheets):
        fname = f"{label}_sheet_{si+1}.png"
        sheet_names.append(fname)
        sheet.save(os.path.join(out, "tts", fname))

    # card backs: Distrito main deck gets per-district unique backs, others one deck back
    if deck == "Distrito" and label == "distrito":
        cache = {}
        def back_of(r):
            dist = g(r, "district_category")
            if dist not in cache:
                cache[dist] = Image.open(os.path.join(out, district_back_rel(dist, out))).convert("RGB")
            return cache[dist]
        back_sheets = build_back_sheets(rendered, out, label, back_of)
        back_urls = [url(f"tts/{fn}") for fn, _ in back_sheets]
        unique_back = True
        print(f"  unique backs: {len(back_sheets)} back sheet(s), "
              f"{len(cache)} district colours")
    else:
        if deck == "Distrito":          # per-district sub-deck: title is the district name
            rel = district_back_rel(title, out)
        else:
            name, tag, bg = DECK_BACKS[deck]
            rel = back_file(out, DECK_LABEL[deck], bg, name, tag)
        back_urls = [url(rel)] * len(sheets)
        unique_back = False
    custom_deck = sheets_to_customdeck(sheets, sheet_names, url, back_urls, unique_back)

    save = make_deck_save(f"Willowmere - {title}",
                          f"Willowmere {title}", rendered, custom_deck)
    json_name = f"willowmere_{label}.json"
    if save_json:
        with open(os.path.join(out, json_name), "w", encoding="utf-8") as fh:
            json.dump(save, fh, ensure_ascii=False, indent=2)

    contact_sheet(label, [im for _, im in rendered],
                  os.path.join(out, "previews"))
    print(f"{title}: {len(drows)} cards, {len(sheets)} sheet(s) -> {json_name}")
    return save

def render_back(bg="#1f4a5c", name="Willowmere", tag="El Valle de los Sauces",
                emoji_char=None):
    """Card back, colour-coded per deck/district so face-down stacks are identifiable.
    A district emoji_char is drawn as a medallion under the willow tree."""
    img = Image.new("RGB", (W, H), shade(bg, 0.72))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([14, 14, W-15, H-15], radius=36, fill=bg)
    d.rounded_rectangle([34, 34, W-35, H-35], radius=26, outline="#d9ae2f", width=5)
    d.rounded_rectangle([48, 48, W-49, H-49], radius=20, outline=shade(bg, 1.45), width=2)
    cx, cy = W/2, H/2 - 46
    for i in range(9):
        r = 90 + i * 38
        d.arc([cx-r, cy-r*0.55 + 120, cx+r, cy+r*0.55 + 120], 190, 350,
              fill=shade(bg, 1.5), width=4)
    d.line([(cx, cy+80), (cx, cy-90)], fill="#c79a62", width=14)
    for k in range(-6, 7):
        pts = [(cx, cy-90), (cx + k*26, cy-120 + abs(k)*4), (cx + k*30, cy+40 + abs(k)*6)]
        d.line(pts, fill="#d8bc7a", width=5)
    d.text((cx, 172), "WILLOWMERE", font=font(54, bold=True, serif=True), fill="#d9ae2f", anchor="mm")
    if emoji_char and EMOJI_OK and emoji_sprite(emoji_char):
        # faction medallion in the clear band under the tree
        d.ellipse([cx-88, 612, cx+88, 788], fill=shade(bg, 1.75),
                  outline="#d9ae2f", width=4)
        paste_emoji(img, emoji_char, cx, 700, 118)
    d.text((cx, H-214), name, font=font(42, bold=True, serif=True), fill="#f6eedb", anchor="mm")
    d.text((cx, H-158), tag, font=font(26, italic=True, serif=True), fill=shade(bg, 1.6), anchor="mm")
    return img

# ---- main ---------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", required=True, nargs="+",
                    help="one or more card CSVs; deck type is auto-detected per file")
    ap.add_argument("--out", default="build")
    ap.add_argument("--base-url", default="",
                    help="public folder URL where tts/*.png are hosted (else file:// paths)")
    ap.add_argument("--per-district-decks", action="store_true",
                    help="also write one TTS deck per district (5 extra saves)")
    ap.add_argument("--rules-pdf-url", default="",
                    help="URL (or auto-detected local path) of the rules PDF for the "
                         "Custom PDF object embedded in willowmere_all_decks.json")
    ap.add_argument("--no-emoji", action="store_true",
                    help="disable true colour emoji glyphs; use the drawn-icon fallback")
    a = ap.parse_args()
    global EMOJI_OK
    if a.no_emoji:
        EMOJI_OK = False
    print("Emoji glyphs: " + (f"true colour ({EMOJI_FONT_PATH})" if EMOJI_OK
                              else "OFF -> drawn icons + word badges"))
    rules_url = resolve_rules_url(a.rules_pdf_url, a.out)
    if rules_url:
        print(f"Rules PDF object: {rules_url}")
    else:
        print("NOTE: no Reglas_0.9.1.pdf found near --out; the combined save will "
              "not include the rules PDF object (pass --rules-pdf-url to set one).")

    os.makedirs(os.path.join(a.out, "cards"), exist_ok=True)
    os.makedirs(os.path.join(a.out, "tts"), exist_ok=True)
    os.makedirs(os.path.join(a.out, "previews"), exist_ok=True)
    abs_out = os.path.abspath(a.out)

    def url(rel):
        return (a.base_url.rstrip("/") + "/" + rel) if a.base_url else \
            "file:///" + os.path.join(abs_out, rel).replace("\\", "/").lstrip("/")

    all_saves = []
    for path in a.csv:
        rows = read_csv(path)
        if not rows:
            print(f"WARNING: {path} contains no card rows, skipped"); continue
        deck = detect_deck(rows)
        all_saves.append(build_one_deck(deck, rows, a.out, url))

        if deck == "Distrito" and a.per_district_decks:
            groups = {}
            for r in rows:
                groups.setdefault(g(r, "district_category"), []).append(r)
            for cat, grows in sorted(groups.items()):
                build_one_deck("Distrito", grows, a.out, url,
                               label=f"distrito_{slug(cat)}", title=cat)

    back_imgs = [Image.open(os.path.join(a.out, "tts", f)).convert("RGB")
                 for f in sorted(os.listdir(os.path.join(a.out, "tts")))
                 if f.startswith("back_")]
    if back_imgs:
        contact_sheet("backs", back_imgs, os.path.join(a.out, "previews"), cols=4)
        print(f"Card backs: {len(back_imgs)} distinct -> previews/backs_contact.png")

    if len(all_saves) > 1:
        states = []
        for i, s in enumerate(all_saves):
            st = json.loads(json.dumps(s["ObjectStates"][0]))
            st["Transform"]["posX"] = -7.5 + i * 5.0
            states.append(st)
        if rules_url:
            states.append(rules_pdf_object(rules_url))
        save = {"SaveName": "Willowmere - All Decks", "ObjectStates": states,
                "TabStates": notebook_tabs()}
        with open(os.path.join(a.out, "willowmere_all_decks.json"), "w", encoding="utf-8") as fh:
            json.dump(save, fh, ensure_ascii=False, indent=2)
        extra = " + rules PDF object" if rules_url else ""
        print(f"Combined: {len(states) - (1 if rules_url else 0)} decks{extra} "
              f"+ {len(RULES_NOTEBOOK)} notebook tabs -> willowmere_all_decks.json")

if __name__ == "__main__":
    main()
