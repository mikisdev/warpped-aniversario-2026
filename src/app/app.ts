import { Component, OnDestroy, OnInit, computed, signal, viewChild } from '@angular/core';
import { CANCIONES } from './constants/canciones.constants';
import { CARRERA } from './constants/carrera.constants';
import { KM } from './constants/km.constants';
import { PORTADA } from './constants/portada.constants';
import { RECUERDOS } from './constants/recuerdos.constants';
import { REGALO } from './constants/regalo.constants';
import { TEST } from './constants/test.constants';
import { TIKTOK } from './constants/tiktok.constants';
import { VIAJES } from './constants/viajes.constants';
import { D, PALETTES } from './data';
import { Fx } from './fx';
import { Precarga, urlsImagenes } from './preload';
import { Quiz } from './quiz';

const RI = 3; // pantalla de la galería de recuerdos (fase 1 → fase 2 con fotos)
const KI = 4; // pantalla de kilómetros (contador)
const CI = 5; // pantalla de la carrera destacada (fase 1 → fase 2)
const TI = 6; // pantalla de la racha de TikTok (contador)
const QI = 7; // pantalla del test
const GI = 8; // pantalla del regalo

@Component({
  selector: 'app-root',
  imports: [Fx, Quiz],
  templateUrl: './app.html',
  host: { '(window:keydown)': 'onKey($event)' },
})
export class App implements OnInit, OnDestroy {
  readonly D = D;
  readonly PORTADA = PORTADA;
  readonly CANCIONES = CANCIONES;
  readonly VIAJES = VIAJES;
  readonly KM = KM;
  readonly CARRERA = CARRERA;
  readonly RECUERDOS = RECUERDOS;
  readonly TIKTOK = TIKTOK;
  readonly TEST = TEST;
  readonly REGALO = REGALO;
  readonly RI = RI;
  readonly CI = CI;
  readonly QI = QI;
  readonly GI = GI;
  readonly screens = [0, 1, 2, 3, 4, 5, 6, 7, 8];

  readonly days = Array.from({ length: TIKTOK.diasCuadricula }, (_, k) => k);

  readonly i = signal(0);
  readonly unlocked = signal(false);
  readonly started = signal(false); // pantalla «Toca para empezar»

  // Precarga de la pantalla de inicio: imágenes, fuentes y sprites del confeti
  readonly imagenes = urlsImagenes(); // también se montan ocultas (.ld-cache) al terminar la precarga
  readonly precarga = new Precarga({
    urls: this.imagenes,
    minMs: PORTADA.minMs,
    timeoutMs: PORTADA.timeoutMs,
    calentar: () => this.fx()?.calentar(),
  });
  readonly pct = computed(() => Math.round(this.precarga.progreso() * 100));

  readonly count = signal(0); // contador animado de las pantallas de km y TikTok
  readonly fase = signal<1 | 2>(1); // carrera y recuerdos: 1 = suspense, 2 = contenido
  readonly mostradas = signal(0); // recuerdos: nº de fotos ya lanzadas
  private readonly fx = viewChild(Fx);
  private raf = 0;
  private faseTimer?: ReturnType<typeof setTimeout>;
  private fotoTimer?: ReturnType<typeof setInterval>;
  private audio?: HTMLAudioElement;

  ngOnInit(): void {
    void this.precarga.iniciar();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    this.clearFase();
    this.audio?.pause();
  }

  private clearFase(): void {
    if (this.faseTimer !== undefined) {
      clearTimeout(this.faseTimer);
      this.faseTimer = undefined;
    }
    if (this.fotoTimer !== undefined) {
      clearInterval(this.fotoTimer);
      this.fotoTimer = undefined;
    }
  }

  // Al entrar en una pantalla de dos tiempos (carrera, recuerdos): fase 1 y, pasado el tiempo, fase 2.
  // Con prefers-reduced-motion se salta la fase 1 y `alTerminar` no se usa (todo ya está formado).
  private startFase(ms: number, alEmpezarFase2?: () => void): void {
    this.clearFase();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.fase.set(2);
      return;
    }
    this.fase.set(1);
    this.faseTimer = setTimeout(() => {
      this.faseTimer = undefined;
      this.fase.set(2);
      alEmpezarFase2?.();
    }, ms);
  }

  // Recuerdos: una foto nueva cada `intervaloMs`; el intervalo se para al lanzar la última.
  private lanzarFotos(): void {
    const total = RECUERDOS.fotos.length;
    this.fotoTimer = setInterval(() => {
      this.mostradas.update((m) => Math.min(total, m + 1));
      if (this.mostradas() >= total && this.fotoTimer !== undefined) {
        clearInterval(this.fotoTimer);
        this.fotoTimer = undefined;
      }
    }, RECUERDOS.intervaloMs);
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

  // Recuerdos: valores de lanzamiento de cada foto, deterministas a partir del índice
  // (el borde de entrada alterna arriba / izquierda / derecha). Al volver a la pantalla es igual.
  fotoStyle(k: number): string {
    const rots = [-7, 5, -3, 8, -9, 3, 6, -5, 9, -2];
    const lado = k % 3;
    const fromX = lado === 1 ? '-110vw' : lado === 2 ? '110vw' : `${(k % 2 === 0 ? -1 : 1) * 20}vw`;
    const fromY = lado === 0 ? '-110vh' : `${-10 - ((k * 7) % 25)}vh`;
    const fromRot = `${(k % 2 === 0 ? 1 : -1) * (200 + ((k * 40) % 120))}deg`;
    const rot = rots[k % rots.length];
    const tx = ((k * 37) % 17) - 8;
    const ty = ((k * 53) % 13) - 6;
    return `--from-x:${fromX};--from-y:${fromY};--from-rot:${fromRot};--rot:${rot}deg;--tx:${tx}px;--ty:${ty}px;--z:${k + 1}`;
  }

  vars(n: number): string {
    const p = PALETTES[n];
    return `--a:${p[0]};--b:${p[1]};--m1:${p[2]};--m2:${p[3]};--m3:${p[4]}`;
  }

  go(n: number): void {
    if (!this.started()) {
      return; // durante la precarga / pantalla de inicio no se puede navegar
    }
    const t = Math.max(0, Math.min(GI, n));
    if (t >= GI && !this.unlocked()) {
      return; // candado: no se llega al regalo sin acertar el test
    }
    this.i.set(t);
    if (t === KI) {
      this.animateCount(D.km);
    } else if (t === TI) {
      this.animateCount(D.tiktok);
    } else {
      cancelAnimationFrame(this.raf);
    }
    if (t === CI) {
      this.startFase(CARRERA.introDuracionMs);
    } else if (t === RI) {
      const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.mostradas.set(reducido ? RECUERDOS.fotos.length : 0);
      this.startFase(RECUERDOS.introDuracionMs, () => this.lanzarFotos());
    } else {
      this.clearFase();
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
    if (!this.started()) {
      return; // el toque atraviesa el overlay de carga: se ignora
    }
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
