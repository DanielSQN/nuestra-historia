import type { CharacterDef } from "./character";

/*
 * Diseños oficiales (extraídos píxel a píxel del diseño "Nosotros en pixel art").
 * Cada letra es un color de la paleta; "." es transparente; "_" en un
 * parche significa "deja el píxel como está".
 */

const K14 = "______________";
const K18 = "__________________";

// ------------------------------------------------------------------ ÉL
// Lentes oscuros, barba y todo de negro.
export const HIM: CharacterDef = {
  id: "him",
  palette: {
    a: "#1a1427", // contorno
    b: "#241b19", // pelo
    c: "#d5a37b", // piel
    d: "#b8825e", // piel sombra
    e: "#0f1016", // lentes
    f: "#7996c2", // reflejo de los lentes
    g: "#422d22", // barba
    h: "#f0f2e9", // dientes / suela
    i: "#363041", // ropa
    j: "#4e495d", // ropa luz
    k: "#c9c9d7", // hebilla
    l: "#292639", // pantalón
    L: "#ff5d7a", // corazones (enamorado)
    q: "#d2525e", // boca abierta
    T: "#7cc8ff", // lágrima
    w: "#fffeff", // brillo
  },
  base: [
    "..aaaaaaaaaa..",
    ".abbbbbbbbbba.",
    ".abbbbbbbbbba.",
    ".abbbbbbbbbba.",
    ".abcbbccbccba.",
    "adccccccccccda",
    "adeeeecceeeeda",
    "adefeeeefeeeda",
    ".aceecccceeca.",
    ".accccddcccca.",
    ".aggcggggcgga.",
    ".agghhhhhhgga.",
    ".agggggggggga.",
    "..agggggggga..",
    "...aaiiiiaa...",
    ".aaiiiiiiiiaa.",
    "aiiiiiiiiiiiia",
    "aijiiiiiiiijia",
    "aijiiiiiiiijia",
    "acaiiiiiiiiaca",
    ".aaaaakkaaaaa.",
    ".alllllllllla.",
    ".allllaalllla.",
    ".allllaalllla.",
    ".ahhhhaahhhha.",
    ".aaaaa..aaaaa.",
  ],
  // parches de las filas 6 a 12 (lentes, nariz y boca)
  face: {
    x: 0,
    y: 6,
    patches: {
      happy: [K14, K14, K14, K14, K14, K14, K14], // sonrisa con dientes (como el diseño)
      neutral: [K14, K14, K14, K14, ".aggcggggcgga.", ".agggaaaaggga.", K14],
      love: ["adeLeLcceLeLda", "adeeLeeeeLeeda", K14, K14, K14, K14, K14],
      surprised: [K14, K14, K14, K14, ".aggcaaaacgga.", ".aggaqqqqagga.", ".agggaaaaggga."],
      sad: [K14, K14, ".acTecccceeca.", K14, ".aggcggggcgga.", ".agggaaaaggga.", ".aggaggggagga."],
    },
  },
  // con lentes no se le ven los ojos: en vez de parpadear, brillan
  blink: { x: 0, y: 7, patch: ["adeweeeeweeeda"], on: ["neutral", "happy", "surprised", "sad"] },
  legs: {
    y: 21,
    frames: [
      [".alllllllllla.", ".allllaalllla.", ".allllaalllla.", ".ahhhhaahhhha.", ".aaaaa..aaaaa."],
      [".alllllllllla.", ".allllaalllla.", "allllaa.allla.", "ahhhha..ahhha.", "aaaaa....aaaa."],
      [".alllllllllla.", ".allllaalllla.", ".allla.aalllla", ".ahhha..ahhhha", ".aaaa....aaaaa"],
    ],
  },
};

// ------------------------------------------------------------------ ELLA
// Pelo largo, encaje negro y la lengüita afuera.
export const HER: CharacterDef = {
  id: "her",
  palette: {
    a: "#1a1427", // contorno
    b: "#241b19", // pelo
    m: "#533932", // mechón
    n: "#e9b894", // piel
    p: "#e88d8d", // rubor
    q: "#d2525e", // boca
    r: "#f8a1c0", // lengüita
    i: "#363041", // ropa
    s: "#976865", // encaje
    t: "#463c4d", // medias
    L: "#ff5d7a", // corazones
    T: "#7cc8ff", // lágrima
  },
  base: [
    "..aaaaaaaaaa..",
    ".abbbbbbbbbba.",
    "abbbbbbbmbbbba",
    "abbbbbbmmbbbba",
    "abbbnnnnbbbbba",
    "abbnnnnnnnnbba",
    "abnnnnnnnnnnba",
    "abnnannnnannba",
    "abnnannnnannba",
    "abnpnnnnnnpnba",
    "abbnnnqqnnnbba",
    "abbbnnnrnnbbba",
    "abbbannnnabbba",
    "abbaisiisiabba",
    "abaisiisiisaba",
    "abaiisiisiiaba",
    "abasiisiisiaba",
    ".anaisiisiiana",
    ".aaaiiiiiiaaa.",
    "..aiiiiiiiia..",
    ".aiiiiiiiiiia.",
    "..atttaattta..",
    "..atttaattta..",
    "..aiiiaaiiia..",
    ".aiiiiaaiiiia.",
    ".aaaaaa.aaaaaa",
  ],
  // parches de la cara: columnas 2-11, filas 7-11
  face: {
    x: 2,
    y: 7,
    patches: {
      neutral: ["nnannnnann", "nnannnnann", "npnnnnnnpn", "bnnnqqnnnb", "bbnnnrnnbb"], // como el diseño
      happy: ["nnannnnann", "nanannanan", "npnnnnnnpn", "bnnqqqqnnb", "bbnnnrnnbb"],
      love: ["nLnLnnLnLn", "nnLnnnnLnn", "npnnnnnnpn", "bnnnqqnnnb", "bbnnnrnnbb"],
      surprised: ["nnannnnann", "nnannnnann", "npnnnnnnpn", "bnnnqqnnnb", "bbnnqqnnbb"],
      sad: ["nnannnnann", "nnannnnann", "npTnnnnnpn", "bnnnaannnb", "bbnannanbb"],
    },
  },
  blink: { x: 2, y: 7, patch: ["nnnnnnnnnn", "nnannnnann"], on: ["neutral", "surprised", "sad"] },
  legs: {
    y: 21,
    frames: [
      ["..atttaattta..", "..atttaattta..", "..aiiiaaiiia..", ".aiiiiaaiiiia.", ".aaaaaa.aaaaaa"],
      ["..atttaattta..", ".atttaa.attta.", ".aiiia..aiiia.", "aiiiia..aiiia.", "aaaaaa...aaaa."],
      ["..atttaattta..", ".attta.aattta.", ".aiiia..aiiia.", ".aiiia..aiiiia", ".aaaa...aaaaaa"],
    ],
  },
};

// ------------------------------------------------------------------ LA PERRITA
// Blanca y negra, con su moñito rosado.
export const DOG: CharacterDef = {
  id: "dog",
  palette: {
    a: "#1a1427", // contorno
    i: "#363041", // pelo oscuro
    j: "#4e495d", // pelo oscuro luz
    h: "#f0f2e9", // pelo blanco
    e: "#0f1016", // ojos / nariz
    w: "#fffeff", // brillo
    k: "#c9c9d7", // cachetes
    q: "#d2525e", // boca
    r: "#f8a1c0", // lengua / centro del moño
    u: "#e95989", // moñito
    L: "#ff5d7a", // corazones
  },
  base: [
    ".....aaaaaaaa.....",
    "..auiiiihhiiia....",
    ".aurujiihhiiiiaa..",
    ".aiuiiihhhhiiiiia.",
    ".aiiijihhhhijiiia.",
    "aiiiiewihhiewiiiia",
    "aiiiieeihhieeiiiia",
    "aiiiihhhhhhhhiiiia",
    "aiiihhhheehhhhiiia",
    "aiiihkhhhhhhkhiiia",
    "aiiiihhhqqhhhiiiia",
    ".aiiihhhhhhhhiiia.",
    ".aiiahhhhhhhhaiia.",
    "..aahhhhhhhhhhaa..",
    "..ahhahhhhhhahha..",
    "..aaaaaaaaaaaaaa..",
  ],
  // parches de las filas 5 a 11
  face: {
    x: 0,
    y: 5,
    patches: {
      neutral: [K18, K18, K18, K18, K18, K18, K18], // como el diseño
      happy: [K18, K18, K18, K18, K18, "aiiiihhqqqqhhiiiia", ".aiiihhhrrhhhiiia."],
      love: ["aiiiiLLihhiLLiiiia", "aiiiiLLihhiLLiiiia", K18, K18, K18, "aiiiihhqqqqhhiiiia", ".aiiihhhrrhhhiiia."],
      surprised: [K18, K18, K18, K18, K18, "aiiiihhhaahhhiiiia", ".aiiihhhaahhhiiia."],
      sad: ["aiiiieeihhieeiiiia", "aiiiieeihhieeiiiia", K18, K18, K18, "aiiiihhhhhhhhiiiia", K18],
    },
  },
  blink: { x: 0, y: 5, patch: ["aiiiiiiihhiiiiiiia", "aiiiieeihhieeiiiia"], on: ["neutral", "happy", "surprised", "sad"] },
  legs: {
    y: 13,
    frames: [
      ["..aahhhhhhhhhhaa..", "..ahhahhhhhhahha..", "..aaaaaaaaaaaaaa.."],
      ["..aahhhhhhhhhhaa..", "...aahhhhhhhahha..", "....aaaaaaaaaaaa.."],
      ["..aahhhhhhhhhhaa..", "..ahhahhhhhhhaa...", "..aaaaaaaaaaaa...."],
    ],
  },
};
