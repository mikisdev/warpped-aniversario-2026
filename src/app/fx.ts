import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  inject,
  viewChild,
} from '@angular/core';

import { REGALO } from './constants/regalo.constants';

interface Particula {
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  s: number;
  e: string;
  a: number;
  fade: number;
  rot: number;
  vr: number;
}

const CONFETI = REGALO.confeti.emojis;

@Component({
  selector: 'app-fx',
  template: '<canvas #cv></canvas>',
})
export class Fx implements AfterViewInit, OnDestroy {
  private readonly cv = viewChild.required<ElementRef<HTMLCanvasElement>>('cv');
  private readonly zone = inject(NgZone);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  private ctx: CanvasRenderingContext2D | null = null;
  private ps: Particula[] = [];
  private raf = 0;
  private w = 0;
  private h = 0;
  private dpr = 1;
  // Sprites prerenderizados por emoji y tamaño: evita fillText de emojis en cada fotograma
  private sprites = new Map<string, HTMLCanvasElement>();

  private readonly onResize = (): void => this.resize();

  ngAfterViewInit(): void {
    this.ctx = this.cv().nativeElement.getContext('2d');
    this.resize();
    this.zone.runOutsideAngular(() => {
      window.addEventListener('resize', this.onResize);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
  }

  // Prerenderiza los sprites del confeti (todos los emojis y tamaños posibles: 16..32 px en pasos de 4)
  // para que el primer burst no tenga que dibujarlos
  calentar(): void {
    for (const e of CONFETI) {
      for (let s = 16; s <= 32; s += 4) {
        this.sprite(e, s);
      }
    }
  }

  burst(n: number): void {
    if (!this.raf) {
      this.zone.runOutsideAngular(() => {
        this.raf = requestAnimationFrame(this.tick);
      });
    }
    for (let k = 0; k < n; k++) {
      this.ps.push({
        x: this.w / 2,
        y: this.h * 0.55,
        vx: (Math.random() - 0.5) * 10,
        vy: -(Math.random() * 10 + 4),
        g: 0.18,
        s: 16 + Math.random() * 16,
        e: CONFETI[Math.floor(Math.random() * CONFETI.length)],
        a: 1,
        fade: 0.008,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.2,
      });
    }
  }

  private resize(): void {
    const el = this.host.nativeElement;
    const c = this.cv().nativeElement;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.sprites.clear();
    this.w = el.clientWidth;
    this.h = el.clientHeight;
    c.width = Math.round(this.w * this.dpr);
    c.height = Math.round(this.h * this.dpr);
    c.style.width = `${this.w}px`;
    c.style.height = `${this.h}px`;
  }

  private sprite(e: string, s: number): { c: HTMLCanvasElement; d: number } {
    const size = Math.max(8, Math.round(s / 4) * 4);
    const d = Math.ceil(size * 1.5);
    const key = `${e}|${size}`;
    let c = this.sprites.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = Math.round(d * this.dpr);
      c.height = Math.round(d * this.dpr);
      const g = c.getContext('2d');
      if (g) {
        g.scale(this.dpr, this.dpr);
        g.font = `${size}px serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(e, d / 2, d / 2);
      }
      this.sprites.set(key, c);
    }
    return { c, d };
  }


  private readonly tick = (): void => {
    const ctx = this.ctx;
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.cv().nativeElement.width, this.cv().nativeElement.height);
      this.ps = this.ps.filter((p) => p.a > 0 && p.y > -40 && p.y < this.h + 60);
      const k = this.dpr;
      for (const p of this.ps) {
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.a -= p.fade;
        const { c, d } = this.sprite(p.e, p.s);
        const cos = Math.cos(p.rot) * k;
        const sin = Math.sin(p.rot) * k;
        ctx.setTransform(cos, sin, -sin, cos, p.x * k, p.y * k);
        ctx.globalAlpha = Math.max(p.a, 0);
        ctx.drawImage(c, -d / 2, -d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    }
    // El bucle solo sigue mientras queden partículas
    this.raf = this.ps.length > 0 ? requestAnimationFrame(this.tick) : 0;
  };
}
