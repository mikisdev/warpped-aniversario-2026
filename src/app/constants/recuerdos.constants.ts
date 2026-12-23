// Pantalla 3 · Galería de recuerdos (dos tiempos: texto de suspense y fotos lanzadas en montón)
// ⚠️ TODOS LOS VALORES SON DE EJEMPLO: sustituirlos por los reales.
import { Paleta } from './tipos';
import { VIAJES } from './viajes.constants';

export interface FotoRecuerdo {
  src?: string; // ruta en public/ (p. ej. /fotos/recuerdos/01.jpg). Si falta: placeholder con degradado y emoji
  alt: string;
  pie?: string; // texto bajo la foto (opcional)
  emoji?: string; // emoji del placeholder (opcional)
}

export interface Recuerdos {
  introTexto: string[]; // palabras de la fase 1, en orden (entran una a una)
  introPalabraClave: string; // palabra resaltada en contorno (debe coincidir con una de introTexto)
  introDuracionMs: number; // cuánto dura la fase 1 antes de salir
  etiqueta: string; // pegatina sobre el montón
  fotos: FotoRecuerdo[]; // entre 6 y 10; cada una cae encima de la anterior
  intervaloMs: number; // tiempo entre foto y foto
  aspecto: string; // proporción CSS del marco de la foto (verticales de móvil: '3 / 4')
  marquee: string; // texto de la cinta girada (por defecto, los lugares de los viajes)
  sello: string; // sello final tras la última foto
  paleta: Paleta;
}

// RENDIMIENTO: reducir cada foto a ~900 px de ancho y comprimirla (≈150-250 KB) antes de
// ponerla en public/fotos/recuerdos/. Se cargan todas al entrar (loading="eager"), así que
// 8 fotos de varios MB harían la pantalla lenta en el móvil. NO subir las fotos a repos públicos.
export const RECUERDOS: Recuerdos = {
  introTexto: ['Un', 'año', 'lleno', 'de', 'recuerdos', 'especiales'],
  introPalabraClave: 'especiales',
  introDuracionMs: 3000,
  etiqueta: 'Recuerdos',
  // EJEMPLO: sin `src` se ve el placeholder. Para usar fotos reales: src: '/fotos/recuerdos/01.jpg'
  fotos: [
    { alt: 'Atardecer en Islantilla', pie: 'Islantilla', src: '/img/viaje-islantilla-1.jpg' },
    { alt: 'Paseo por la costa de A Coruña', pie: 'A Coruña', src: '/img/viaje-corunia-1.jpg' },
    { alt: 'Tranvía amarillo en Lisboa', pie: 'Lisboa', src: '/img/viaje-granada-1.jpg' },
    { alt: 'Vistas de la Alhambra en Granada', pie: 'Granada', src: '/img/viaje-lisboa-1.jpg' },
    { alt: 'Selfie en el coche', pie: 'Carretera y manta', src: '/img/foto-lia.jpg' },
    { alt: 'Helado al sol', pie: 'Helado obligatorio', src: '/img/viaje-corunia-3.jpg' },
    { alt: 'Los dos en la playa', pie: 'Nosotros', src: '/img/viaje-granada-2.jpg' },
    { alt: 'Los dos en la playa', pie: 'Nosotros', src: '/img/viaje-lisboa-2.jpg' },
    { alt: 'Cena de tapas', pie: 'Qué hambre', src: '/img/viaje-corunia-2.jpg'},
  ],
  intervaloMs: 800,
  aspecto: '3 / 4',
  marquee: VIAJES.lugares.join(' · '), // EJEMPLO: o un texto propio
  sello: 'repetimos??',
  paleta: ['#160f2e', '#43206a', '#ff6fa5', '#ffd23f', '#4fd1c5'] as Paleta,
};
