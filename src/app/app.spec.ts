import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('usa la nueva numeración: recuerdos = 3, carrera = 5, test = 7, regalo = 8', () => {
    const app = TestBed.createComponent(App).componentInstance;
    expect(app.RI).toBe(3);
    expect(app.CI).toBe(5);
    expect(app.QI).toBe(7);
    expect(app.GI).toBe(8);
    expect(app.screens.length).toBe(9);
  });

  it('recuerdos: fase 1 y 0 fotos al entrar (o todo formado con movimiento reducido) y se reinicia al volver', () => {
    const app = TestBed.createComponent(App).componentInstance;
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const total = app.RECUERDOS.fotos.length;
    app.started.set(true);
    app.go(app.RI);
    expect(app.fase()).toBe(reducido ? 2 : 1);
    expect(app.mostradas()).toBe(reducido ? total : 0);
    app.go(app.RI - 1);
    app.go(app.RI);
    expect(app.fase()).toBe(reducido ? 2 : 1);
    expect(app.mostradas()).toBe(reducido ? total : 0);
    app.go(0); // limpia temporizadores
  });

  it('la carrera empieza en la fase 1 (o 2 con movimiento reducido) y se reinicia al volver', () => {
    const app = TestBed.createComponent(App).componentInstance;
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    app.started.set(true);
    app.go(app.CI);
    expect(app.fase()).toBe(reducido ? 2 : 1);
    app.go(app.CI - 1);
    app.go(app.CI);
    expect(app.fase()).toBe(reducido ? 2 : 1);
  });

  it('no deja pasar del test al regalo sin desbloquear', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.started.set(true);
    app.go(app.QI);
    app.go(app.GI);
    expect(app.i()).toBe(app.QI);
  });

  it('no permite navegar mientras no se ha pulsado el inicio (carga inicial)', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.go(2);
    expect(app.i()).toBe(0);
    app.tap({ target: document.body, clientX: 300, currentTarget: document.body } as unknown as MouseEvent);
    expect(app.i()).toBe(0);
  });

  it('permite el regalo al desbloquear', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.started.set(true);
    app.onUnlocked();
    expect(app.i()).toBe(app.GI);
  });
});
