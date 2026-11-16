// Agregador. NO se edita aquí: el contenido vive en src/app/constants/*.constants.ts
// (un fichero por pantalla). Se mantienen D, QUIZ, PALETTES y THEMES con la misma forma.

import { CANCIONES } from './constants/canciones.constants';
import { KM } from './constants/km.constants';
import { PORTADA } from './constants/portada.constants';
import { REGALO } from './constants/regalo.constants';
import { TEST } from './constants/test.constants';
import { TIKTOK } from './constants/tiktok.constants';
import { VIAJES } from './constants/viajes.constants';
import { Datos, Paleta, PorPantalla, Pregunta } from './constants/tipos';

export type { Cancion, Datos, Paleta, PorPantalla, Pregunta } from './constants/tipos';

export const D: Datos = {
  nombres: PORTADA.nombres,
  anio: PORTADA.anio,
  canciones: CANCIONES.lista,
  viajes: VIAJES.lugares,
  km: KM.valor,
  tiktok: TIKTOK.valor,
  regalo: REGALO.premio,
  reiniciar: TEST.reiniciar,
};

export const QUIZ: Pregunta[] = TEST.preguntas;

// Una paleta por pantalla (0..6)
export const PALETTES: PorPantalla<Paleta> = [
  PORTADA.paleta,
  CANCIONES.paleta,
  VIAJES.paleta,
  KM.paleta,
  TIKTOK.paleta,
  TEST.paleta,
  REGALO.paleta,
];

// Emojis flotantes por pantalla (0..6)
export const THEMES: PorPantalla<string[]> = [
  PORTADA.emojis,
  CANCIONES.emojis,
  VIAJES.emojis,
  KM.emojis,
  TIKTOK.emojis,
  TEST.emojis,
  REGALO.emojis,
];
