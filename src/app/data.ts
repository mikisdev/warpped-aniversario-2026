// Agregador. NO se edita aquí: el contenido vive en src/app/constants/*.constants.ts
// (un fichero por pantalla). Exporta D, QUIZ y PALETTES.

import { CANCIONES } from './constants/canciones.constants';
import { CARRERA } from './constants/carrera.constants';
import { KM } from './constants/km.constants';
import { RECUERDOS } from './constants/recuerdos.constants';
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

// Una paleta por pantalla (0..8)
export const PALETTES: PorPantalla<Paleta> = [
  PORTADA.paleta,
  CANCIONES.paleta,
  VIAJES.paleta,
  RECUERDOS.paleta,
  KM.paleta,
  CARRERA.paleta,
  TIKTOK.paleta,
  TEST.paleta,
  REGALO.paleta,
];

