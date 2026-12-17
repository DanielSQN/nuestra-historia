import type { CharacterDef } from "./character";
import { makeBlink, makeFaces } from "./character";

/*
 * ⚠️ DISEÑOS PROVISIONALES ⚠️
 * Cuando tengamos los estilos definitivos de él, ella y el perrito,
 * se reemplazan estas matrices (y paletas). Cada letra es un color.
 */

const shared = {
  k: "#2b1d2e", // contorno
  e: "#2b1d2e", // ojos
  r: "#f59aa8", // rubor
  m: "#9c3b4a", // boca
  l: "#e0435a", // corazones (ojos enamorados)
  t: "#7cc8ff", // lágrima
};

export const HIM: CharacterDef = {
  id: "him",
  palette: {
    ...shared,
    h: "#4a2f25",
    s: "#f2c29b",
    S: "#d99a74",
    b: "#4a7bd1",
    B: "#355aa0",
    p: "#3a3f5c",
    o: "#1d1a26",
  },
  base: [
    "................",
    "....kkkkkkkk....",
    "...khhhhhhhhk...",
    "..khhhhhhhhhhk..",
    "..khhhhhhhhhhk..",
    "..khhshhhhhhhk..",
    "..kssssssssssk..",
    "..kssssssssssk..",
    "..kssssssssssk..",
    "..kssssssssssk..",
    "..kssssssssssk..",
    "...kkkkkkkkkk...",
    "......kSSk......",
    "...kkbbbbbbkk...",
    "..kbbbbbbbbbbk..",
    "..kbkbbbbbbkbk..",
    "..kbkbbbbbbkbk..",
    "..kbkBBBBBBkbk..",
    "..kskppppppksk..",
    "...kkppppppkk...",
    "....kppkkppk....",
    "....kppkkppk....",
    "....kookkook....",
    "....kkkkkkkk....",
  ],
  face: { x: 3, y: 6, patches: makeFaces("s") },
  blink: { x: 3, y: 7, patch: makeBlink("s"), on: ["neutral", "surprised", "sad"] },
  legs: {
    y: 20,
    frames: [
      ["....kppkkppk....", "....kppkkppk....", "....kookkook....", "....kkkkkkkk...."],
      ["....kppkkppk....", "...kppk..kppk...", "...kook..kook...", "...kkkk..kkkk..."],
      ["....kppkkppk....", ".....kppppk.....", ".....kooook.....", ".....kkkkkk....."],
    ],
  },
};

export const HER: CharacterDef = {
  id: "her",
  palette: {
    ...shared,
    h: "#9a4a32",
    s: "#f8d5b8",
    S: "#e7ad8e",
    d: "#ef7aa3",
    D: "#c9567c",
    y: "#ffd34e",
    o: "#b0324f",
  },
  base: [
    "....kkkkkkkk....",
    "...khhhhhhhhk...",
    "..khhhhhhhhyyk..",
    "..khhhhhhhhyyk..",
    "..khhhhhhhhhhk..",
    "..khhhhhhhhhhk..",
    ".khsssssssssshk.",
    ".khsssssssssshk.",
    ".khsssssssssshk.",
    ".khsssssssssshk.",
    ".khsssssssssshk.",
    ".khhkkkkkkkkhhk.",
    ".khhhhkSSkhhhhk.",
    ".khhhkddddkhhhk.",
    ".khhkddddddkhhk.",
    "..khkddddddkhk..",
    "..kskddddddksk..",
    "...kddddddddk...",
    "..kddddddddddk..",
    "..kDDDDDDDDDDk..",
    "...kkkkkkkkkk...",
    ".....ksk..ksk...",
    ".....kok..kok...",
    ".....kkk..kkk...",
  ],
  face: { x: 3, y: 6, patches: makeFaces("h") },
  blink: { x: 3, y: 7, patch: makeBlink("h"), on: ["neutral", "surprised", "sad"] },
  legs: {
    y: 21,
    frames: [
      [".....ksk..ksk...", ".....kok..kok...", ".....kkk..kkk..."],
      ["....ksk....ksk..", "....kok....kok..", "....kkk....kkk.."],
      ["......kskksk....", "......kokkok....", "......kkkkkk...."],
    ],
  },
};

export const DOG: CharacterDef = {
  id: "dog",
  palette: {
    k: "#2b1d2e",
    w: "#fff4e0",
    W: "#e8d2b0",
    b: "#b07a4a",
    e: "#2b1d2e",
    n: "#2b1d2e",
    t: "#f28b9b",
    c: "#e0435a",
    l: "#e0435a",
  },
  base: [
    "........kk.kk.",
    ".......kbbkbbk",
    ".......kwwwwwk",
    ".k....kwwwwewk",
    "kwk...kwwwwwnk",
    ".kwkkkkcccwwk.",
    "..kwwwwwwwwk..",
    "..kWwwwwwwWk..",
    "..kwk....kwk..",
    "..kkk....kkk..",
  ],
  face: {
    x: 7,
    y: 3,
    patches: {
      neutral: ["wwwwewk", "wwwwwnk", "cccwwk."],
      happy: ["wwwwewk", "wwwwwnk", "cccwtk."],
      love: ["wwwwlwk", "wwwwwnk", "cccwtk."],
      surprised: ["wwwwewk", "wwwwwnk", "cccwkk."],
      sad: ["wwwwewk", "wwwwwnk", "cccwwk."],
    },
  },
  blink: { x: 11, y: 3, patch: ["W"], on: ["neutral", "happy", "surprised", "sad"] },
  legs: {
    y: 8,
    frames: [
      ["..kwk....kwk..", "..kkk....kkk.."],
      ["...kwk..kwk...", "...kkk..kkk..."],
      ["..kwk....kwk..", "..kkk....kkk.."],
    ],
  },
  tail: {
    x: 0,
    y: 3,
    frames: [
      [".k.", "kwk"],
      ["k..", ".wk"],
    ],
  },
};
