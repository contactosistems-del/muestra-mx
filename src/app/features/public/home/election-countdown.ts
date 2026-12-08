import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../../core/services/i18n.service';

/** Jornada electoral federal: domingo 6 de junio de 2027, apertura de casillas 8:00 hora del centro (UTC-6). */
const ELECTION_AT = Date.UTC(2027, 5, 6, 14);

@Component({
  selector: 'app-election-countdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="countdown" [attr.lang]="i18n.lang()" aria-labelledby="cd-title">
      <div class="cd-text">
        <span class="cd-eyebrow"><i class="fa-solid fa-check-to-slot" aria-hidden="true"></i> {{ i18n.t('electionEyebrow') }}</span>
        <h3 id="cd-title">{{ i18n.t('electionDate') }}</h3>
        <p>{{ i18n.t('electionOffices') }}</p>
        <a class="cd-more" routerLink="/elecciones-2027">{{ i18n.lang() === 'en' ? 'Key dates and offices by state' : 'Fechas clave y cargos por estado' }} <i class="fa-solid fa-arrow-right"></i></a>
      </div>
      @if (left().done) {
        <p class="cd-done">{{ i18n.t('electionDone') }}</p>
      } @else {
        <div class="cd-grid" role="timer" aria-live="off">
          <div class="cd-cell cd-days"><b>{{ left().d }}</b><span>{{ i18n.t('cdDays') }}</span></div>
          <div class="cd-cell"><b>{{ pad(left().h) }}</b><span>{{ i18n.t('cdHours') }}</span></div>
          <div class="cd-cell"><b>{{ pad(left().m) }}</b><span>{{ i18n.t('cdMinutes') }}</span></div>
          <div class="cd-cell"><b>{{ pad(left().s) }}</b><span>{{ i18n.t('cdSeconds') }}</span></div>
        </div>
      }
    </section>
  `,
  styles: `
    :host { display: block; height: 100%; }
    .countdown {
      height: 100%; padding: 1.8rem 2rem; background: var(--petrol); color: #fff; display: grid; gap: 1.4rem; align-content: space-between;
      background-image: linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px);
      background-size: 32px 32px;
    }
    .cd-eyebrow { font-size: .85rem; font-weight: 600; color: #9fc3d2; display: inline-flex; gap: .45rem; align-items: center; }
    .cd-text h3 { font-size: clamp(1.7rem, 3.2vw, 2.5rem); font-weight: 850; font-stretch: 78%; line-height: 1; margin: .45rem 0 .55rem; }
    .cd-text p { color: #c7dbe3; font-size: .95rem; max-width: 34rem; }
    .cd-more { display: inline-block; margin-top: .9rem; color: #fff; font-weight: 700; font-size: .9rem; border-bottom: 2px solid var(--brand-red-light); padding-bottom: .1rem; }
    .cd-more i { display: none; }
    .cd-more:hover { border-bottom-color: #fff; }
    .cd-grid { display: grid; grid-template-columns: 1.4fr repeat(3, 1fr); border-top: 1px solid rgba(255,255,255,.2); }
    .cd-cell { display: flex; flex-direction: column; padding: .9rem 0 0; border-right: 1px solid rgba(255,255,255,.14); padding-left: 1rem; }
    .cd-cell:first-child { padding-left: 0; }
    .cd-cell:last-child { border-right: 0; }
    .cd-cell b { font-family: var(--font-display); font-stretch: 75%; font-size: clamp(2.2rem, 5vw, 3.6rem); font-weight: 800; line-height: .95; font-variant-numeric: tabular-nums; }
    .cd-days b { color: #F28AA5; }
    .cd-cell span { font-size: .8rem; color: #9fc3d2; margin-top: .3rem; }
    .cd-done { font-family: var(--font-display); font-size: 1.6rem; font-weight: 800; }
    @media (max-width: 560px) { .countdown { padding: 1.4rem 1.2rem; } }
  `,
})
export class ElectionCountdown {
  readonly i18n = inject(I18nService);
  private readonly now = signal(Date.now());

  readonly left = computed(() => {
    const ms = ELECTION_AT - this.now();
    if (ms <= 0) return { done: true, d: 0, h: 0, m: 0, s: 0 };
    const sec = Math.floor(ms / 1000);
    return { done: false, d: Math.floor(sec / 86_400), h: Math.floor((sec % 86_400) / 3600), m: Math.floor((sec % 3600) / 60), s: sec % 60 };
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const id = window.setInterval(() => this.now.set(Date.now()), 1000);
      destroyRef.onDestroy(() => clearInterval(id));
    });
  }

  pad(n: number): string {
    return String(n).padStart(2, '0');
  }
}
