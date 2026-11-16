// Pantalla 5 · Test «¿Cuánto nos conocemos?»
// Para cambiar una pregunta: edita `q` (enunciado), `ok` (correcta) y `mal` (3 incorrectas).
// Las 4 primeras usan valores de otras pantallas para que siempre sean coherentes;
// si prefieres textos fijos, sustituye la expresión por un texto entre comillas.
import { CANCIONES } from './canciones.constants';
import { KM } from './km.constants';
import { TIKTOK } from './tiktok.constants';
import { VIAJES } from './viajes.constants';
import { Paleta, Pregunta } from './tipos';

export const TEST = {
  kicker: '¿Cuánto nos conocemos?',
  etiqueta: 'Último reto', // pegatina junto al título
  // true: al fallar se vuelve a la pregunta 1. false: solo se repite la pregunta.
  reiniciar: true,
  textos: {
    paso: 'Pregunta', // «Pregunta 1 de 5»
    separador: 'de',
    fallo: 'Casi…',
    falloReinicia: 'vuelves a empezar desde la primera',
    falloRepite: 'prueba otra vez',
  },
  preguntas: [
    {
      q: 'Cuál es nuestra canción?',
      ok: CANCIONES.lista[0].t,
      mal: [CANCIONES.lista[1].t, CANCIONES.lista[2].t, CANCIONES.lista[3].t],
    },
    {
      q: '¿Cuál fue nuestro primer viaje del año?',
      ok: VIAJES.lugares[0],
      mal: ['A Coruña', 'Lisboa', 'Granada'],
    },
    {
      q: '¿Cuántos días lleva nuestra racha de TikTok?',
      ok: String(TIKTOK.valor),
      mal: [String(TIKTOK.valor - 40), String(TIKTOK.valor + 25), String(TIKTOK.valor + 60)],
    },
    {
      q: '¿Cuántos kilómetros hemos corrido juntos?',
      ok: `${KM.valor} ${KM.unidad}`,
      mal: [
        `${KM.valor - 100} ${KM.unidad}`,
        `${KM.valor + 80} ${KM.unidad}`,
        `${KM.valor + 200} ${KM.unidad}`,
      ],
    },
    {
      // TODO: personalizar esta pregunta
      q: '¿Qué dijimos que haríamos el día del aniversario?',
      ok: 'Cenar juntos',
      mal: ['Ir al cine', 'Hacer una escapada', 'Quedarnos en casa'],
    },
  ] as Pregunta[],
  paleta: ['#2a0a1e', '#6e1b4a', '#ff4f8a', '#ffb14f', '#7c4dff'] as Paleta,

};
