// Pantalla 4 · Carrera destacada del año (dos tiempos: texto de suspense y postal)
// ⚠️ TODOS LOS VALORES SON DE EJEMPLO: sustituirlos por los reales.
import { Paleta } from './tipos';

export interface Carrera {
  introTexto: string[]; // palabras de la fase 1, en orden (entran una a una)
  introPalabraClave: string; // palabra resaltada (debe coincidir con una de introTexto)
  introDuracionMs: number; // cuánto dura la fase 1 antes de salir
  titulo: string;
  etiqueta: string; // pegatina
  lugar: string;
  fecha: string;
  distancia: string;
  unidad: string;
  tiempo?: string; // opcional: si falta, no se muestra la pegatina
  dorsal?: string; // opcional: si falta, no se muestra el dorsal
  foto?: string; // opcional: ruta en public/ (si falta, placeholder con emoji)
  fotoAlt: string;
  emojiPlaceholder: string;
  pie: string; // texto manuscrito de la postal
  matasellos: string; // el año se añade desde PORTADA.anio
  paleta: Paleta;
}

export const CARRERA: Carrera = {
  introTexto: ['Ha', 'habido', 'una', 'carrera', 'que', 'ha', 'destacado', 'por', 'encima', 'de', 'todas', 'las', 'otras'],
  introPalabraClave: 'destacado',
  introDuracionMs: 3600,
  titulo: 'Media Maratón de Sevilla', // EJEMPLO
  etiqueta: 'Carrera destacada',
  lugar: 'Sevilla', // EJEMPLO
  fecha: '23 feb 2025', // EJEMPLO
  distancia: '21,1', // EJEMPLO
  unidad: 'km',
  tiempo: '2:05:30', // EJEMPLO
  dorsal: '1234', // EJEMPLO
  foto: '/img/viaje-corunia.jpg', // EJEMPLO: foto real en public/img/ (en la URL no va «public»)
  fotoAlt: 'Nosotros en la meta de la Media Maratón de Sevilla', // EJEMPLO
  emojiPlaceholder: '🏃',
  pie: 'Tiembla kepechuga', // EJEMPLO
  matasellos: 'SEVILLA', // EJEMPLO
  paleta: ['#2a0e05', '#7a2a0b', '#ff7a2f', '#ffd23f', '#29b6c9'] as Paleta,
};
