import type { Expression } from "@/game/sprites/character";

export type ProfileId = "el" | "ella" | "perrita";

export interface Profile {
  id: ProfileId;
  name: string;
  nickname: string;
  tagline: string;
  about: string;
  facts: { label: string; value: string }[];
  favoriteExpression: Expression;
}

/**
 * ✏️ Edita aquí la información de cada uno.
 * (Todo es de ejemplo; cámbialo por los datos reales.)
 */
export const PROFILES: Record<ProfileId, Profile> = {
  el: {
    id: "el",
    name: "Él",
    nickname: "Mi amor",
    tagline: "Jugador 1",
    about: "Lentes oscuros, barba y todo de negro. Escribe aquí más sobre él: cómo es, qué le gusta, qué lo hace especial.",
    facts: [
      { label: "Cumpleaños", value: "01/01" },
      { label: "Comida favorita", value: "Pizza" },
      { label: "Color favorito", value: "Azul" },
      { label: "Superpoder", value: "Hacerla reír" },
    ],
    favoriteExpression: "happy",
  },
  ella: {
    id: "ella",
    name: "Ella",
    nickname: "Mi vida",
    tagline: "Jugadora 2",
    about: "Pelo largo, encaje negro y la lengüita afuera. Escribe aquí más sobre ella: cómo es, qué le gusta, qué la hace especial.",
    facts: [
      { label: "Cumpleaños", value: "01/01" },
      { label: "Comida favorita", value: "Sushi" },
      { label: "Color favorito", value: "Rosa" },
      { label: "Superpoder", value: "Iluminar cualquier lugar" },
    ],
    favoriteExpression: "neutral",
  },
  perrita: {
    id: "perrita",
    name: "La perrita",
    nickname: "Bebé peludo",
    tagline: "Mascota oficial",
    about: "Blanca y negra, con su moñito rosado. Escribe aquí su nombre real, su raza y sus travesuras.",
    facts: [
      { label: "Raza", value: "¿?" },
      { label: "Juguete favorito", value: "Pelota" },
      { label: "Le encanta", value: "Las croquetas y los paseos" },
      { label: "Le da miedo", value: "La aspiradora" },
    ],
    favoriteExpression: "happy",
  },
};

/** Fecha en que empezó todo (para el contador de días juntos). */
export const TOGETHER_SINCE = "2023-02-14";
