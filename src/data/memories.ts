import type { Expression } from "@/game/sprites/character";
import type { SceneId } from "@/game/scenes";

export interface Memory {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  place?: string;
  /** id del lugar en el mapa (src/data/places.ts) */
  placeId?: string;
  description: string;
  scene: SceneId;
  mood: Expression;
  /** fuimos en moto: en el camino aparecemos montados */
  transport?: "moto";
  /** fotos en /public/fotos (ej. "/fotos/neusa-1.jpg") */
  photos?: string[];
  custom?: boolean; // creado desde la app (guardado en este dispositivo)
}

/**
 * ✏️ Recuerdos iniciales. ⚠️ Las FECHAS son de ejemplo: cámbialas por las reales.
 * Las fotos se pueden agregar desde la app (en cada recuerdo) o poniendo los
 * archivos en /public/fotos y listándolos en `photos`.
 */
export const SEED_MEMORIES: Memory[] = [
  {
    id: "seed-ninos",
    title: "Nos conocimos de niños",
    date: "2005-06-01",
    place: "Bogotá",
    placeId: "bogota",
    description: "Antes de todo, ya nos conocíamos: éramos niños. La vida nos separó un tiempo… pero tenía planes.",
    scene: "parque",
    mood: "happy",
  },
  {
    id: "seed-fisio",
    title: "El reencuentro: mi fisioterapeuta",
    date: "2023-01-20",
    place: "El consultorio",
    placeId: "bogota",
    description:
      "Me fracturé el tobillo derecho y llegué en muletas a fisioterapia… y la fisioterapeuta era ella, con su uniforme rosado. Así nos volvimos a hablar.",
    scene: "fisio",
    mood: "surprised",
  },
  {
    id: "seed-cita",
    title: "Nuestra primera cita",
    date: "2023-02-14",
    place: "Bogotá",
    placeId: "bogota",
    description: "Cuenta aquí cómo fue la primera cita: a dónde fueron, qué comieron, de qué hablaron.",
    scene: "ciudad",
    mood: "love",
  },
  {
    id: "seed-sibate",
    title: "Rodada a Sibaté",
    date: "2023-05-13",
    place: "Sibaté",
    placeId: "sibate",
    description: "Una de nuestras primeras rodadas en moto fuera de Bogotá.",
    scene: "campo",
    mood: "happy",
    transport: "moto",
  },
  {
    id: "seed-neusa",
    title: "Rodada al Neusa",
    date: "2023-08-19",
    place: "Embalse del Neusa",
    placeId: "neusa",
    description: "En moto hasta el embalse del Neusa: agua, pinos y mucho frío.",
    scene: "campo",
    mood: "love",
    transport: "moto",
  },
  {
    id: "seed-cabrera",
    title: "Rodada a Cabrera",
    date: "2023-11-11",
    place: "Cabrera",
    placeId: "cabrera",
    description: "Hasta Cabrera en moto, entre montañas y frailejones del Sumapaz.",
    scene: "campo",
    mood: "happy",
    transport: "moto",
  },
  {
    id: "seed-navidad",
    title: "Nuestra primera Navidad",
    date: "2023-12-24",
    place: "Bogotá",
    placeId: "bogota",
    description: "Luces, regalos y Lulú con su moñito. Cuenta cómo la pasaron.",
    scene: "navidad",
    mood: "love",
  },
];
