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
