import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../../core/services/i18n.service';
import { SurveyService } from '../../../core/services/survey.service';
import { CountUp } from '../../../shared/count-up/count-up';

/** Franja de cifras en vivo al inicio de la portada. */
@Component({
  selector: 'app-live-stats',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CountUp],
  template: `
    <section class="ls" [attr.lang]="i18n.lang()">
      <span class="ls-live"><span class="live-dot" aria-hidden="true"></span>{{ t('En vivo', 'Live') }}</span>
      <span class="ls-item"><strong><app-count-up [value]="active()" [duration]="700" /></strong> {{ t('encuestas abiertas', 'open polls') }}</span>
      <span class="ls-item"><strong><app-count-up [value]="options()" [duration]="800" /></strong> {{ t('opciones en juego', 'options in play') }}</span>
      @if (total() > 0) {
        <span class="ls-item"><strong><app-count-up [value]="total()" [duration]="1000" /></strong> {{ t('participaciones', 'responses') }}</span>
      }
      <a class="ls-cta" routerLink="/graficas">{{ t('Ver resultados', 'See results') }}</a>
    </section>
  `,
  styles: `
    .ls {
      display: flex; align-items: center; flex-wrap: wrap; gap: .4rem 1.6rem; margin: -.5rem calc(50% - 50vw) 0; padding-top: .65rem; padding-bottom: .65rem;
      background: var(--mist); border-bottom: 1px solid var(--rule); font-size: .86rem; color: var(--text-muted);
    }
    .ls { padding-left: max(1.5rem, calc(50vw - 620px + 1.5rem)); padding-right: max(1.5rem, calc(50vw - 620px + 1.5rem)); }
    .ls-live { display: inline-flex; align-items: center; gap: .45rem; font-weight: 700; color: var(--ink); }
    .ls-item strong { color: var(--ink); font-weight: 800; font-variant-numeric: tabular-nums; margin-right: .15rem; }
    .ls-cta { margin-left: auto; font-weight: 700; color: var(--brand-red); }
    .ls-cta:hover { text-decoration: underline; text-underline-offset: 3px; }
    @media (max-width: 640px) {
      .ls { gap: .3rem 1rem; font-size: .8rem; padding-left: .9rem; padding-right: .9rem; }
      .ls-cta { margin-left: 0; }
    }
  `,
})
export class LiveStats {
  readonly i18n = inject(I18nService);
  private readonly surveys = inject(SurveyService);

  readonly active = computed(() => this.surveys.results().length);
  readonly total = computed(() => this.surveys.results().reduce((sum, row) => sum + (row.result?.total ?? 0), 0));
  readonly options = computed(() => this.surveys.results().reduce((sum, row) => sum + row.survey.options.length, 0));

  t(es: string, en: string): string {
    return this.i18n.lang() === 'en' ? en : es;
  }
}
