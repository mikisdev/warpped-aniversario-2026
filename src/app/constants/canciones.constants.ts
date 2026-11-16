// Pantalla 1 · Canciones del año
import { Cancion, Paleta } from './tipos';

export const CANCIONES = {
  kicker: 'Nuestra playlist',
  etiquetaSuperEstrella: 'Súper estrella',
  emojiPorDefecto: '⭐', // se usa si la canción nº 1 no tiene emoji
  // Audio de fondo (canción súper estrella). Pon el fichero en public/audio/ (p. ej. super-estrella.mp3).
  // Déjalo vacío ('') para no reproducir nada.
  audio: 'audio/super-estrella.mp3',
  volumen: 0.7, // 0 a 1
  // La primera es la «súper estrella»; las 4 siguientes salen en lista (puestos 2 a 5)
  lista: [
    { t: 'Super Estrella', a: 'Aitana', e: '⭐' },
    { t: 'Flaca', a: 'Andrés Calamaro' },
    { t: 'Canción número tres', a: 'Artista Tres' },
    { t: 'Canción número cuatro', a: 'Artista Cuatro' },
    { t: 'Canción número cinco', a: 'Artista Cinco' },
  ] as Cancion[],
  paleta: ['#0b1f3a', '#0f5c6e', '#1ed6a0', '#3a7bff', '#ffd24f'] as Paleta,
  emojis: ['🎵', '🎧', '⭐'], // solo se usa emojis[0] como respaldo de las miniaturas de la lista
};
