import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../../core/services/i18n.service';
import { SurveyService } from '../../../core/services/survey.service';
import { ResultCard } from '../../../shared/result-card/result-card';

@Component({
  selector: 'app-charts-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ResultCard],
  template: `
    <section class="charts-wrap" [attr.lang]="i18n.lang()">
      <header class="page-head">
        <span class="kicker">{{ i18n.lang() === 'en' ? 'Live polls' : 'Sondeos en vivo' }}</span>
        <h1>{{ i18n.t('navCharts') }}</h1>
        <p class="dek">{{ i18n.t('chartsLead') }}</p>
      </header>

      <div class="results-grid">
        @for (row of surveys.results(); track row.survey.id) {
          <app-result-card [survey]="row.survey" [result]="row.result" />
        } @empty {
          <p class="empty">{{ i18n.t('surveyEmpty') }}</p>
        }
      </div>

      <aside class="method">
        <h2>{{ i18n.lang() === 'en' ? 'How to read these results' : 'Cómo leer estos resultados' }}</h2>
        <p>{{ i18n.lang() === 'en'
          ? 'These are open online polls: anyone can take part once per device. They show the trend among participants and are not a probability sample of the population.'
          : 'Son sondeos abiertos en línea: cualquier persona puede participar una vez por dispositivo. Muestran la tendencia entre quienes participan y no son una muestra probabilística de la población.' }}</p>
      </aside>
    </section>
  `,
  styles: `
    .charts-wrap { margin: 1.5rem 0 2rem; }
    .page-head { display: grid; gap: .6rem; margin-bottom: 2.4rem; max-width: 52rem; }
    .page-head h1 { font-size: clamp(2.6rem, 6vw, 4.8rem); font-weight: 900; font-stretch: 70%; line-height: .9; }
    .dek { font-family: var(--font-serif); font-size: clamp(1.05rem, 1.6vw, 1.25rem); color: var(--text-muted); line-height: 1.5; }
    .results-grid { display: grid; gap: 2rem; }
    .empty { color: var(--text-muted); }
    .method { margin-top: 3rem; padding: 1.4rem 1.6rem; background: var(--mist); border-left: 4px solid var(--petrol); max-width: 52rem; }
    .method h2 { font-size: 1.2rem; font-weight: 800; font-stretch: 88%; margin-bottom: .4rem; }
    .method p { font-family: var(--font-serif); font-size: 1.04rem; line-height: 1.55; color: var(--text-muted); }
  `,
})
export class ChartsPage {
  readonly i18n = inject(I18nService);
  readonly surveys = inject(SurveyService);
}
