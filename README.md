# Nuestra Historia ♥

Un juego en pixel art (mobile first) para llevar el registro de todo lo que hemos vivido juntos.

## Cómo correrlo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción
```

## Qué hay

- **Inicio** (`/`): ciudad de noche nevando con Santiago, Majito y Lulú. Un toque sobre cada uno abre su ficha.
  - **Nuestras fotos** (el cuadro con letrero): todas las fotos juntos, por recuerdo.
  - **Nuestro mapa** (el pin): Bogotá, Sibaté, Neusa y Cabrera. Al tocar un lugar, una motico rueda hasta allá y se ven los recuerdos y las fotos de ese día.
- **El camino** (`/historia`): se camina con ◀ ▶ por los recuerdos en orden de fecha y se pulsa **VER** en cada letrero ♥.
  - El reencuentro pasa en el **consultorio de fisioterapia**: Santiago en muletas con el tobillo derecho enyesado y Majito con su uniforme rosado.
  - En las **rodadas** (recuerdos con "fuimos en moto") la pareja aparece en la moto.
  - Escenarios: consultorio, parque, ciudad, campo / embalse, playa, montaña y Navidad. Todo se puede tocar.
- **+ Nuevo**: agrega recuerdos con lugar del mapa, moto y fotos.

### Fotos

Las fotos que se suben desde la app se guardan **en el navegador de ese dispositivo** (IndexedDB), reducidas a 1600 px.
Para que se vean en todos los dispositivos, ponlas en `public/fotos/` y lístalas en `photos` de cada recuerdo
(`src/data/memories.ts`), por ejemplo `photos: ["/fotos/neusa-1.jpg"]`.

## Dónde editar

| Qué | Archivo |
| --- | --- |
| Datos de él, ella y la perrita | `src/data/profiles.ts` |
| Fecha de inicio (contador de días) | `src/data/profiles.ts` → `TOGETHER_SINCE` |
| Recuerdos iniciales (⚠️ fechas de ejemplo) | `src/data/memories.ts` |
| Lugares del mapa | `src/data/places.ts` |
| Diseño pixel art de los personajes | `src/game/sprites/couple.ts` |
| Caras / expresiones | `src/game/sprites/character.ts` |
| Escenarios (fondos) | `src/game/scenes/index.ts` |
| Objetos interactivos | `src/game/props.ts` |

### Cómo están hechos los sprites

No hay imágenes: cada sprite es una lista de textos donde cada letra es un color de su paleta
y `.` es transparente. Las expresiones son "parches" que se pegan sobre la cara.
Para cambiar el diseño basta con reemplazar esas matrices y paletas.
