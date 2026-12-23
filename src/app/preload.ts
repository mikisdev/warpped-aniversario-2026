import { signal } from '@angular/core';

import { CARRERA } from './constants/carrera.constants';
import { RECUERDOS } from './constants/recuerdos.constants';
import { VIAJES } from './constants/viajes.constants';

// URLs de imagen de las constantes (recuerdos, carrera y paradas de viajes), sin vacíos ni duplicados
export function urlsImagenes(): string[] {
  const urls = [
    ...RECUERDOS.fotos.map((f) => f.src),
    CARRERA.foto,
    ...VIAJES.mapa.paradas.map((p) => p.foto),
  ].filter((u): u is string => !!u);
  return [...new Set(urls)];
}

export interface OpcionesPrecarga {
  urls: string[];
  minMs: number; // tiempo mínimo visible
  timeoutMs: number; // tiempo máximo global
  calentar?: () => void; // p. ej. Fx.calentar(): se llama tras cargar imágenes y fuentes
}

// Precarga de imágenes (decode), fuentes y sprites. Un fallo nunca bloquea.
export class Precarga {
  readonly progreso = signal(0); // 0..1
  readonly listo = signal(false);
  // Referencias a las imágenes decodificadas, para que no se descarten
  private readonly imgs: HTMLImageElement[] = [];

  constructor(private readonly o: OpcionesPrecarga) {}

  async iniciar(): Promise<void> {
    const t0 = performance.now();
    const total = this.o.urls.length + 1; // imágenes + fuentes
    let hechas = 0;
    const avanzar = (): void => {
      hechas++;
      this.progreso.set(Math.min(1, hechas / total));
    };

    const tareas: Promise<void>[] = [
      ...this.o.urls.map((u) => this.imagen(u).finally(avanzar)),
      this.fuentes().finally(avanzar),
    ];

    let timer: ReturnType<typeof setTimeout> | undefined;
    const limite = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, this.o.timeoutMs);
    });
    await Promise.race([Promise.allSettled(tareas), limite]);
    clearTimeout(timer);

    try {
      this.o.calentar?.();
    } catch {
      // calentar es una optimización: si falla, se continúa
    }

    const resto = this.o.minMs - (performance.now() - t0);
    if (resto > 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, resto));
    }
    this.progreso.set(1);
    this.listo.set(true);
  }

  private async imagen(url: string): Promise<void> {
    try {
      const img = new Image();
      img.src = url;
      this.imgs.push(img);
      await img.decode();
    } catch {
      // Imagen ausente o no decodificable: no bloquea
    }
  }

  private async fuentes(): Promise<void> {
    try {
      await (document.fonts?.ready ?? Promise.resolve());
    } catch {
      // sin API de fuentes: se continúa
    }
  }
}
