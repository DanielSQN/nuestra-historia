"""Genera los sprites pixel art de nuestra historia.

Estilo: chibi de cabeza grande, contorno oscuro de 1 px, colores planos,
ojitos de 1x2 px y rubor, como en la referencia de la escena navideña.

Uso:  python3 pixel-art/generar.py
Crea los PNG dentro de pixel-art/ (sprites sueltos y la escena juntos).
"""
import random
from pathlib import Path
from PIL import Image

OUT = Path(__file__).parent

PALETA = {
    ".": None,
    "K": (27, 20, 38),      # contorno
    # ropa negra (más clara que el contorno para que se lea)
    "k": (52, 48, 66),
    "g": (78, 72, 96),      # brillo de la ropa negra
    "j": (40, 38, 56),      # pantalón
    "L": (150, 104, 104),   # encaje: piel que se asoma
    # piel
    "S": (232, 184, 148),
    "s": (204, 150, 116),
    "T": (214, 160, 120),
    "t": (184, 128, 92),
    "r": (232, 140, 140),   # rubor
    "R": (210, 80, 96),     # boca / lengüita
    # pelo
    "H": (44, 30, 30),
    "h": (84, 56, 50),
    "D": (36, 26, 24),
    "B": (66, 44, 36),      # barba
    # lentes
    "G": (16, 14, 22),
    "w": (120, 150, 196),
    # varios
    "E": (27, 20, 38),      # ojos
    "W": (240, 240, 236),
    "V": (196, 198, 212),
    "Y": (198, 200, 214),   # hebilla / celular
    "P": (70, 60, 78),      # medias
    # perrita
    "N": (58, 52, 70),      # pelaje negro
    "n": (84, 78, 98),
    "F": (242, 240, 236),   # pelaje blanco
    "f": (200, 196, 204),   # canas
    "O": (12, 10, 16),      # ojos y nariz
    "e": (255, 255, 255),
    "Q": (232, 88, 136),    # moño
    "q": (248, 160, 192),
}

EL = """
...KKKKKKKKKK...
..KDDDDDDDDDDK..
..KDDDDDDDDDDK..
..KDDDDDDDDDDK..
..KDTDDTTDTTDK..
.KtTTTTTTTTTTtK.
.KtGGGGTTGGGGtK.
.KtGwGGGGwGGGtK.
..KTGGTTTTGGTK..
..KTTTTttTTTTK..
..KBBTBBBBTBBK..
..KBBWWWWWWBBK..
..KBBBBBBBBBBK..
...KBBBBBBBBK...
....KKkkkkKK....
..KKkkkkkkkkKK..
.KkkkkkkkkkkkkK.
.KkgkkkkkkkkgkK.
.KkgkkkkkkkkgkK.
.KTKkkkkkkkkKTK.
..KKKKKYYKKKKK..
..KjjjjjjjjjjK..
..KjjjjKKjjjjK..
..KjjjjKKjjjjK..
..KWWWWKKWWWWK..
..KKKKK..KKKKK..
"""

ELLA = """
...KKKKKKKKKK...
..KHHHHHHHHHHK..
.KHHHHHHHhHHHHK.
.KHHHHHHhhHHHHK.
.KHHHSSSSHHHHHK.
.KHHSSSSSSSSHHK.
.KHSSSSSSSSSSHK.
.KHSSESSSSESSHK.
.KHSSESSSSESSHK.
.KHSrSSSSSSrSHK.
.KHHSSSRRSSSHHK.
.KHHHSSSqSSHHHK.
.KHHHKSSSSKHHHK.
.KHHKkLkkLkKHHK.
.KHKkLkkLkkLKHK.
.KHKkkLkkLkkKHK.
.KHKLkkLkkLkKHK.
..KSKkLkkLkkKSK.
..KKKkkkkkkKKK..
...KkkkkkkkkK...
..KkkkgkkkkkkK..
...KPPPKKPPPK...
...KPPPKKPPPK...
...KkkkKKkkkK...
..KkkkkKKkkkkK..
..KKKKKK.KKKKKK.
"""

PERRITA = """
.....KKKKKKKK.....
..KQKNNNFFNNNK....
.KQqQNNNFFNNNNKK..
.KNQNNNFFFFNNNNNK.
.KNNNnNFFFFNnNNNK.
KNNNNOeNFFNOeNNNNK
KNNNNOONFFNOONNNNK
KNNNNFFFFFFFFNNNNK
KNNNFFFFOOFFFFNNNK
KNNNFfFFFFFFfFNNNK
KNNNNFFFRRFFFNNNNK
.KNNNFFFFFFFFNNNK.
.KNNKFFFFFFFFKNNK.
..KKFFFFFFFFFFKK..
..KFFKFFFFFFKFFK..
..KKKKKKKKKKKKKK..
"""


def sprite(texto):
    filas = texto.strip("\n").split("\n")
    img = Image.new("RGBA", (max(map(len, filas)), len(filas)), (0, 0, 0, 0))
    for y, fila in enumerate(filas):
        for x, c in enumerate(fila):
            if PALETA[c]:
                img.putpixel((x, y), PALETA[c] + (255,))
    return img


def escalar(img, factor):
    return img.resize((img.width * factor, img.height * factor), Image.NEAREST)


W, H = 120, 48
SUELO = 42


def rect(d, x0, y0, w, h, color):
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            if 0 <= x < W and 0 <= y < H:
                d[x, y] = color


def arbolito(d, x0, rng):
    # pino de 10 px de ancho con lucecitas
    capas = [(4, 2), (3, 4), (2, 6), (1, 8), (0, 10), (0, 10)]
    verde, sombra = (54, 104, 76, 255), (40, 84, 62, 255)
    y = SUELO - 14
    for off, ancho in capas:
        for _ in range(2):
            rect(d, x0 + off, y, ancho, 1, verde)
            rect(d, x0 + off, y, 1, 1, sombra)
            y += 1
    rect(d, x0 + 4, SUELO - 2, 2, 2, (96, 64, 44, 255))
    luces = [(232, 96, 110, 255), (120, 190, 240, 255), (250, 214, 110, 255)]
    puestas = 0
    while puestas < 4:
        lx, ly = x0 + rng.randint(1, 8), SUELO - rng.randint(4, 12)
        if 0 <= lx < W and d[lx, ly] == verde:
            d[lx, ly] = rng.choice(luces)
            puestas += 1


def escena():
    rng = random.Random(14)
    img = Image.new("RGBA", (W, H), (30, 38, 80, 255))
    d = img.load()
    for y in range(SUELO):
        rect(d, 0, y, W, 1, (28 + y // 6, 36 + y // 5, 76 + y // 4, 255))
    # edificios del fondo con ventanitas encendidas
    x = 0
    while x < W:
        ancho, alto = rng.randint(12, 20), rng.randint(22, 38)
        top = SUELO - alto
        color = rng.choice([(36, 46, 96), (42, 54, 108), (32, 42, 88)])
        rect(d, x, top, ancho - 1, alto, color + (255,))
        for wy in range(top + 3, SUELO - 4, 4):
            for wx in range(x + 2, x + ancho - 3, 3):
                if rng.random() < 0.55:
                    rect(d, wx, wy, 1, 2, (250, 214, 110, 255))
        x += ancho
    for _ in range(26):
        d[rng.randrange(W), rng.randrange(SUELO - 6)] = (244, 244, 255, 255)
    for ax in (2, 30, 82, 108):
        arbolito(d, ax, rng)
    rect(d, 0, SUELO, W, H - SUELO, (232, 238, 250, 255))
    for sx in range(2, W, 7):
        rect(d, sx, SUELO + 1, 3, 1, (204, 214, 236, 255))
    corazon = [".QQ.QQ.", "QqQQQQQ", "QQQQQQQ", ".QQQQQ.", "..QQQ..", "...Q..."]
    for cy, f in enumerate(corazon):
        for cx, c in enumerate(f):
            if c != ".":
                d[57 + cx, 4 + cy] = PALETA[c] + (255,)
    el, ella, perrita = sprite(EL), sprite(ELLA), sprite(PERRITA)
    img.alpha_composite(el, (44, SUELO + 1 - el.height))
    img.alpha_composite(ella, (61, SUELO + 1 - ella.height))
    img.alpha_composite(perrita, (78, SUELO + 1 - perrita.height))
    return img


if __name__ == "__main__":
    for nombre, txt in [("ella", ELLA), ("el", EL), ("perrita", PERRITA)]:
        escalar(sprite(txt), 16).save(OUT / f"{nombre}.png")
    escalar(escena(), 10).save(OUT / "nosotros.png")
    print("listo")
