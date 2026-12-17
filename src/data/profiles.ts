import type { Expression } from "@/game/sprites/character";

export type ProfileId = "el" | "ella" | "perrita";

export interface Profile {
  id: ProfileId;
  name: string;
  nickname: string;
  nicknameBy?: string;
  tagline: string;
  about: string;
  facts: { label: string; value: string }[];
  favoriteExpression: Expression;
}

/** ✏️ Edita aquí la información de cada uno. */
export const PROFILES: Record<ProfileId, Profile> = {
  el: {
    id: "el",
    name: "Santiago",
    nickname: "Santiagolandia",
    nicknameBy: "así le dice ella",
    tagline: "Jugador 1",
    about: "Lentes oscuros, barba y todo de negro. Piloto oficial de la moto en la que hacemos todas nuestras rodadas.",
    facts: [
      { label: "Ella le dice", value: "Santiagolandia" },
      { label: "Vehículo", value: "La moto 🏍️" },
      { label: "Lesión legendaria", value: "Tobillo derecho" },
      { label: "Cumpleaños", value: "✏️ dd/mm" },
    ],
    favoriteExpression: "happy",
  },
  ella: {
    id: "ella",
    name: "María José",
    nickname: "Majito 🐼",
    nicknameBy: "así le digo yo",
    tagline: "Jugadora 2",
    about: "Pelo largo, encaje negro y la lengüita afuera. Fisioterapeuta: fue ella quien me ayudó a volver a caminar.",
    facts: [
      { label: "Él le dice", value: "Majito 🐼" },
      { label: "Profesión", value: "Fisioterapeuta" },
      { label: "Copiloto de", value: "Todas las rodadas" },
      { label: "Cumpleaños", value: "✏️ dd/mm" },
    ],
    favoriteExpression: "neutral",
  },
  perrita: {
    id: "perrita",
    name: "Lulú",
    nickname: "Lulú",
    tagline: "Siempre con nosotros 🌈",
    about:
      "Blanca y negra, con su moñito rosado. Lulú ya no está con nosotros, pero la recordamos con muchísimo amor; por eso sigue caminando a nuestro lado en esta historia.",
    facts: [
      { label: "Su moñito", value: "Rosado, siempre" },
      { label: "La recordamos", value: "Con amor ♥" },
    ],
    favoriteExpression: "happy",
  },
};

/** Fecha en que empezó todo (para el contador de días juntos). ✏️ */
export const TOGETHER_SINCE = "2023-02-14";
