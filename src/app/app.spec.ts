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

  it('usa la nueva numeración: carrera = 4, test = 6, regalo = 7', () => {
    const app = TestBed.createComponent(App).componentInstance;
    expect(app.CI).toBe(4);
    expect(app.QI).toBe(6);
    expect(app.GI).toBe(7);
    expect(app.screens.length).toBe(8);
  });

  it('la carrera empieza en la fase 1 (o 2 con movimiento reducido) y se reinicia al volver', () => {
    const app = TestBed.createComponent(App).componentInstance;
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    app.go(app.CI);
    expect(app.fase()).toBe(reducido ? 2 : 1);
    app.go(app.CI - 1);
    app.go(app.CI);
    expect(app.fase()).toBe(reducido ? 2 : 1);
  });

  it('no deja pasar del test al regalo sin desbloquear', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.go(app.QI);
    app.go(app.GI);
    expect(app.i()).toBe(app.QI);
  });

  it('permite el regalo al desbloquear', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.onUnlocked();
    expect(app.i()).toBe(app.GI);
  });
});
