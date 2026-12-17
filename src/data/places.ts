/**
 * ✏️ Lugares donde hemos estado (para el mapa).
 * Coordenadas aproximadas (latitud, longitud).
 */
export interface Place {
  id: string;
  name: string;
  lat: number;
  lon: number;
  note: string;
  home?: boolean;
}

export const PLACES: Place[] = [
  { id: "bogota", name: "Bogotá", lat: 4.711, lon: -74.072, note: "Nuestra casa", home: true },
  { id: "sibate", name: "Sibaté", lat: 4.491, lon: -74.259, note: "Rodada en moto" },
  { id: "neusa", name: "Neusa", lat: 5.144, lon: -73.965, note: "Embalse del Neusa" },
  { id: "cabrera", name: "Cabrera", lat: 3.986, lon: -74.485, note: "Páramo de Sumapaz" },
];

export const placeById = (id?: string) => PLACES.find((p) => p.id === id);
