import { Component, OnDestroy, signal, viewChild } from '@angular/core';
import { CANCIONES } from './constants/canciones.constants';
import { KM } from './constants/km.constants';
import { PORTADA } from './constants/portada.constants';
import { REGALO } from './constants/regalo.constants';
import { TEST } from './constants/test.constants';
import { TIKTOK } from './constants/tiktok.constants';
import { VIAJES } from './constants/viajes.constants';
import { D, PALETTES } from './data';
import { Fx } from './fx';
import { Quiz } from './quiz';

const QI = 5; // pantalla del test
const GI = 6; // pantalla del regalo

@Component({
  selector: 'app-root',
  imports: [Fx, Quiz],
  templateUrl: './app.html',
  host: { '(window:keydown)': 'onKey($event)' },
})
export class App implements OnDestroy {
  readonly D = D;
  readonly PORTADA = PORTADA;
  readonly CANCIONES = CANCIONES;
  readonly VIAJES = VIAJES;
  readonly KM = KM;
  readonly TIKTOK = TIKTOK;
  readonly TEST = TEST;
  readonly REGALO = REGALO;
  readonly QI = QI;
  readonly GI = GI;
  readonly screens = [0, 1, 2, 3, 4, 5, 6];
  readonly days = Array.from({ length: TIKTOK.diasCuadricula }, (_, k) => k);

  readonly i = signal(0);
  readonly unlocked = signal(false);
  readonly started = signal(false); // pantalla «Toca para empezar»

  readonly count = signal(0); // contador animado de las pantallas 3 y 4
  private readonly fx = viewChild(Fx);
  private raf = 0;
  private audio?: HTMLAudioElement;

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    this.audio?.pause();
  }

  // El toque del usuario desbloquea el audio (política de autoplay de los navegadores)
  start(): void {
    this.started.set(true);
    if (!CANCIONES.audio) {
      return;
    }
    this.audio = new Audio(CANCIONES.audio);
    this.audio.loop = true;
    this.audio.volume = CANCIONES.volumen;
    this.audio.play().catch(() => {
      // Si falta el fichero o el navegador lo bloquea, la app sigue sin sonido
    });
  }

  private animateCount(target: number): void {
    cancelAnimationFrame(this.raf);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.count.set(target);
      return;
    }
    const dur = 1600;
    const t0 = performance.now();
    const step = (now: number): void => {
      const p = Math.min(1, (now - t0) / dur);
      this.count.set(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) {
        this.raf = requestAnimationFrame(step);
      }
    };
    this.count.set(0);
    this.raf = requestAnimationFrame(step);
  }

  vars(n: number): string {
    const p = PALETTES[n];
    return `--a:${p[0]};--b:${p[1]};--m1:${p[2]};--m2:${p[3]};--m3:${p[4]}`;
  }

  go(n: number): void {
    const t = Math.max(0, Math.min(GI, n));
    if (t >= GI && !this.unlocked()) {
      return; // candado: no se llega al regalo sin acertar el test
    }
    this.i.set(t);
    if (t === 3) {
      this.animateCount(D.km);
    } else if (t === 4) {
      this.animateCount(D.tiktok);
    } else {
      cancelAnimationFrame(this.raf);
    }
    if (t === GI) {
      setTimeout(() => this.fx()?.burst(REGALO.confeti.cantidad), 300);
    }
  }

  onUnlocked(): void {
    this.unlocked.set(true);
    this.go(GI);
  }

  tap(e: MouseEvent): void {
    const t = e.target as HTMLElement;
    if (t.closest('.quiz') || t.closest('button')) {
      return;
    }
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.go(e.clientX - r.left < r.width / 3 ? this.i() - 1 : this.i() + 1);
  }

  onKey(e: KeyboardEvent): void {
    if (!this.started()) {
      return; // en la pantalla de inicio solo vale el botón (Enter o espacio)
    }
    if (this.i() === QI && e.key === ' ') {
      return;
    }
    if (e.key === 'ArrowLeft') {
      this.go(this.i() - 1);
    } else if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      this.go(this.i() + 1);
    }
  }
}
