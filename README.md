# Nuestra Historia ♥

Un juego en pixel art (mobile first) para llevar el registro de todo lo que hemos vivido juntos.

## Cómo correrlo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción
```

## Qué hay

- **Inicio** (`/`): cielo de atardecer animado, título "Nuestra Historia" y los tres personajes.
  Toca a cada uno (o los botones Él / Ella / La perrita) para ver su ficha con todas sus expresiones.
  Toca el cielo para estrellas fugaces, y el árbol, las flores y la farola.
- **El camino** (`/historia`): caminas con ◀ ▶ (o con las flechas del teclado) por los recuerdos en orden de fecha.
  Cada recuerdo es un letrero ♥; al llegar pulsa **VER**. El fondo cambia según el escenario del recuerdo
  (parque, playa, ciudad, montaña, navidad) y todo se puede tocar: árboles, flores, palmeras, sombrillas, conchas,
  ventanas, farolas, pinos, la fogata, arbolitos de Navidad, el muñeco de nieve, los regalos, el mar y el cielo. Un toque a un personaje = reacción, doble toque = su ficha.
- **+ Nuevo**: agrega recuerdos (se guardan en el navegador de este dispositivo).

## Dónde editar

| Qué | Archivo |
| --- | --- |
| Datos de él, ella y la perrita | `src/data/profiles.ts` |
| Fecha de inicio (contador de días) | `src/data/profiles.ts` → `TOGETHER_SINCE` |
| Recuerdos iniciales | `src/data/memories.ts` |
| Diseño pixel art de los personajes | `src/game/sprites/couple.ts` |
| Caras / expresiones | `src/game/sprites/character.ts` |
| Escenarios (fondos) | `src/game/scenes/index.ts` |
| Objetos interactivos | `src/game/props.ts` |

### Cómo están hechos los sprites

No hay imágenes: cada sprite es una lista de textos donde cada letra es un color de su paleta
y `.` es transparente. Las expresiones son "parches" que se pegan sobre la cara.
Para cambiar el diseño basta con reemplazar esas matrices y paletas.
