// Tipos compartidos por los ficheros de constantes. No hace falta editarlo.

export interface Cancion {
  t: string; // título
  a: string; // artista
  e?: string; // emoji opcional
}

export interface Datos {
  nombres: string;
  anio: number;
  canciones: Cancion[];
  viajes: string[];
  km: number;
  tiktok: number;
  regalo: string;
  reiniciar: boolean;
}

export interface Pregunta {
  q: string; // enunciado
  ok: string; // respuesta correcta
  mal: [string, string, string]; // 3 respuestas incorrectas
}

// [fondoA, fondoB, mancha1, mancha2, mancha3]
export type Paleta = [string, string, string, string, string];

// Una entrada por pantalla (0..8)
export type PorPantalla<T> = [T, T, T, T, T, T, T, T, T];
