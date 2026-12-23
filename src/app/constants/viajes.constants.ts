// Pantalla 2 · Viajes
import { Paleta } from './tipos';

export interface Parada {
  nombre: string;
  x: number; // posición en el mapa (viewBox 0 0 270 215), calculada desde lon/lat
  y: number;
  emoji: string; // se usa en el polaroid si no hay foto
  pie: string; // texto bajo la foto
  foto?: string; // ruta opcional de una foto (hay que añadirla en public/ y configurar assets)
}

// Proyección sencilla lon/lat -> viewBox (0 0 270 215) para la península ibérica
function p(lon: number, lat: number): { x: number; y: number } {
  return {
    x: Math.round((lon + 9.6) * 20 * 10) / 10,
    y: Math.round((44 - lat) * 26 * 10) / 10,
  };
}

// Curva suave entre dos puntos (el control se desplaza de la recta)
function tramo(a: { x: number; y: number }, b: { x: number; y: number }, curva: number): string {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return `M ${a.x} ${a.y} Q ${mx - dy * curva} ${my + dx * curva} ${b.x} ${b.y}`;
}

// Contorno aproximado de la península (lon, lat), en el sentido de las agujas del reloj
const COSTA: [number, number][] = [
  [-9.3, 43.0], [-8.4, 43.4], [-7.7, 43.8], [-6.0, 43.6], [-3.8, 43.45], [-1.8, 43.35],
  [-1.5, 43.0], [0.7, 42.7], [3.2, 42.3], [2.2, 41.4], [0.9, 40.7], [-0.3, 39.5],
  [0.2, 38.7], [-0.5, 38.3], [-1.0, 37.6], [-2.2, 36.7], [-4.4, 36.7], [-5.35, 36.1],
  [-6.3, 36.5], [-7.2, 37.2], [-8.9, 37.0], [-9.5, 38.7], [-9.4, 39.35], [-8.9, 40.2],
  [-8.7, 41.15], [-8.9, 42.1],
];
const CONTORNO =
  COSTA.map(([lon, lat], i) => {
    const q = p(lon, lat);
    return `${i === 0 ? 'M' : 'L'} ${q.x} ${q.y}`;
  }).join(' ') + ' Z';

// Origen y paradas (en este orden se dibuja la ruta)
const ORIGEN = { nombre: 'Cáceres', ...p(-6.37, 39.47) };
const PARADAS: Parada[] = [
  // EJEMPLO: la misma foto en todas las paradas; sustituir por la real de cada viaje
  { nombre: 'Islantilla', ...p(-7.2, 37.2), emoji: '🏖️', pie: 'Islantilla', foto: '/img/viaje-islantilla.jpg' },
  { nombre: 'A Coruña', ...p(-8.4, 43.37), emoji: '🌊', pie: 'A Coruña', foto: '/img/viaje-corunia.jpg' },
  { nombre: 'Lisboa', ...p(-9.14, 38.72), emoji: '🚋', pie: 'Lisboa', foto: '/img/viaje-lisboa.jpg' },
  { nombre: 'Granada', ...p(-3.6, 37.18), emoji: '🏰', pie: 'Granada', foto: '/img/viaje-granada.jpg' },
];

// Un tramo por parada: origen -> parada 1 -> parada 2 -> ...
const PUNTOS = [ORIGEN, ...PARADAS];
const TRAMOS = PARADAS.map((_, i) => tramo(PUNTOS[i], PUNTOS[i + 1], i % 2 === 0 ? 0.15 : -0.15));

// Flecha de dirección en el punto medio de cada tramo (solo decorativa, derivada de los mismos puntos).
// En t = 0,5 de una cuadrática la posición es mid + 0,5·(−dy·c, dx·c) y la tangente es b − a.
const FLECHAS = PARADAS.map((_, i) => {
  const a = PUNTOS[i];
  const b = PUNTOS[i + 1];
  const c = i % 2 === 0 ? 0.15 : -0.15;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return {
    x: Math.round(((a.x + b.x) / 2 - dy * c * 0.5) * 10) / 10,
    y: Math.round(((a.y + b.y) / 2 + dx * c * 0.5) * 10) / 10,
    ang: Math.round((Math.atan2(dy, dx) * 180) / Math.PI),
  };
});

export const VIAJES = {
  kicker: 'Viajes',
  icono: '📍',
  // El primero es el «primer viaje del año» (lo usa la pregunta 2 del test)
  lugares: ['Islantilla', 'A Coruña', 'Lisboa', 'Granada'],
  paleta: ['#3b1209', '#8a2f2f', '#ff8a4f', '#ff4f6e', '#ffd24f'] as Paleta,


  // Mapa animado: la línea sale de Cáceres y recorre las paradas en orden
  mapa: {
    origen: ORIGEN,
    contorno: CONTORNO,
    paradas: PARADAS,
    tramos: TRAMOS,
    flechas: FLECHAS,
  },
};
