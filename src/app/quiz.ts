import { Component, computed, output, signal } from '@angular/core';
import { TEST } from './constants/test.constants';
import { D, QUIZ } from './data';

function barajar<T>(a: T[]): T[] {
  const r = [...a];
  for (let k = r.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [r[k], r[j]] = [r[j], r[k]];
  }
  return r;
}

@Component({
  selector: 'app-quiz',
  template: `
    <div class="quiz">
      <div
        class="qz-seg"
        role="img"
        [attr.aria-label]="t.paso + ' ' + (n() + 1) + ' ' + t.separador + ' ' + total"
        [style.--n]="n() + 1"
        [style.--t]="total"
      ></div>
      <p class="quiz-step">{{ t.paso }} {{ n() + 1 }} {{ t.separador }} {{ total }}</p>
      @for (p of [pregunta()]; track p) {
        <div class="qz-q-wrap">
          <h2 class="quiz-q pop" style="--pop-y: 16px">{{ p.q }}</h2>
        </div>
        <div class="quiz-opts">
          @for (o of opciones(); track o) {
            <button type="button" class="quiz-opt" (click)="elegir(o)">{{ o }}</button>
          }
        </div>
      }
      @if (fallo()) {
        <div class="quiz-err" role="status">
          <span class="stamp qz-stamp">{{ t.fallo }}</span>
          <p>{{ reinicia ? t.falloReinicia : t.falloRepite }}</p>
        </div>
      }
    </div>
  `,
})
export class Quiz {
  readonly unlocked = output<void>();

  readonly t = TEST.textos;
  readonly total = QUIZ.length;
  readonly reinicia = D.reiniciar;
  readonly n = signal(0);
  readonly fallo = signal(false);
  private readonly intento = signal(0);

  readonly pregunta = computed(() => QUIZ[this.n()]);
  readonly opciones = computed(() => {
    this.intento(); // fuerza un nuevo barajado en cada intento
    const p = this.pregunta();
    return barajar([p.ok, ...p.mal]);
  });

  elegir(o: string): void {
    if (o === this.pregunta().ok) {
      this.fallo.set(false);
      if (this.n() === this.total - 1) {
        this.unlocked.emit();
        return;
      }
      this.n.update((v) => v + 1);
    } else {
      this.fallo.set(true);
      if (D.reiniciar) {
        this.n.set(0);
      }
    }
    this.intento.update((v) => v + 1);
  }
}
