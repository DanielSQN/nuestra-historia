import type { Expression } from "@/game/sprites/character";
import type { SceneId } from "@/game/scenes";

export interface Memory {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  place?: string;
  description: string;
  scene: SceneId;
  mood: Expression;
  custom?: boolean; // creado desde la app (guardado en este dispositivo)
}

/**
 * ✏️ Recuerdos iniciales de ejemplo. Puedes editarlos aquí o
 * agregar nuevos desde la app con el botón "+".
 */
export const SEED_MEMORIES: Memory[] = [
  {
    id: "seed-1",
    title: "El día que nos conocimos",
    date: "2023-01-20",
    place: "El parque",
    description: "Aquí empezó todo. Cuenta cómo se conocieron, qué pensaste la primera vez que la viste...",
    scene: "parque",
    mood: "surprised",
  },
  {
    id: "seed-2",
    title: "Nuestra primera cita",
    date: "2023-02-14",
    place: "Un café en la ciudad",
    description: "Describe la primera cita: dónde fueron, qué comieron, de qué hablaron.",
    scene: "ciudad",
    mood: "love",
  },
  {
    id: "seed-3",
    title: "Primer viaje a la playa",
    date: "2023-07-08",
    place: "La playa",
    description: "El primer viaje juntos. Atardeceres, arena y muchas fotos.",
    scene: "playa",
    mood: "happy",
  },
  {
    id: "seed-4",
    title: "Aventura en la montaña",
    date: "2023-12-02",
    place: "La montaña",
    description: "Frío, chocolate caliente y una fogata. ¡Y la perrita en la nieve!",
    scene: "montana",
    mood: "happy",
  },
  {
    id: "seed-5",
    title: "Nuestra primera Navidad",
    date: "2023-12-24",
    place: "En casa",
    description: "Luces, regalos y la perrita con su moñito navideño. Cuenta cómo la pasaron.",
    scene: "navidad",
    mood: "love",
  },
];
