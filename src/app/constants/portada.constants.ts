// Pantalla 0 · Portada
import { Paleta } from './tipos';

export const PORTADA = {
  kicker: 'Nuestro Wrapped',
  textoInicio: 'Toca para empezar', // pantalla previa que desbloquea el audio
  iconoInicio: '🎧',
  // Precarga de la pantalla de inicio (EJEMPLO: ajustar a gusto)
  textoCargando: 'Preparando recuerdos…', // se muestra mientras se cargan las imágenes y fuentes
  minMs: 800, // tiempo mínimo visible de la pantalla de carga (evita parpadeos)
  timeoutMs: 10000, // tiempo máximo global: al vencer se da por lista y se continúa
  nombres: 'Jefatura y Miguel',
  anio: 2026,
  // [fondoA, fondoB, mancha1, mancha2, mancha3]
  paleta: ['#1b0f3b', '#5b1b6e', '#ff4fa3', '#7c4dff', '#ffb14f'] as Paleta,

};
