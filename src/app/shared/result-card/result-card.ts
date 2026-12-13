import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import type { Survey, SurveyResult } from '../../domain/models';
import { partyColor, partyTint } from '../party';
import { cityGeo } from '../city-geo';
import { CityMap } from './city-map';
import { downloadResultImage } from './result-image';
import { surveyLinkId } from '../../data/code-surveys';

/** Tarjeta de "Resultados al momento" estilo tablero, con descarga de imagen para administradores. */
@Component({
  selector: 'app-result-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CityMap],
  template: `
    <article class="rc">
      <div class="rc-side">
        @if (geo(); as g) {
          <app-city-map class="rc-map" [lat]="g.lat" [lng]="g.lng" [zoom]="g.zoom" [height]="150" [label]="i18n.tx(survey().city)" />
        }
        <span class="kicker">{{ cityName() }}</span>
        <h3 class="rc-q">{{ question() }}</h3>
        @if (total() > 0) {
          <div class="rc-lead-block">
            <span class="rc-big" [style.color]="rows()[0]?.party ? rows()[0]?.color : null">{{ rows()[0]?.percent?.toFixed(1) }}<small>%</small></span>
            <span class="rc-lead-txt">
              <b>{{ rows()[0]?.label }}</b>
              @if (lead() !== null) { <span>{{ t('aventaja por', 'leads by') }} {{ lead()!.toFixed(1) }} {{ t('puntos', 'points') }}</span> }
            </span>
          </div>
        }
      </div>

      <div class="rc-body">
        @if (total() === 0) {
          <p class="rc-empty">{{ i18n.t('noVotesYet') }}</p>
        } @else {
          <ul class="rc-rows">
            @for (row of rows(); track row.label; let i = $index) {
              <li class="rc-row" [class.lead]="i === 0" [style.--pc]="row.color">
                @if (row.image) {
                  <img class="rc-av" [src]="row.image" [alt]="row.label" loading="lazy" />
                } @else {
                  <span class="rc-av rc-av-empty">{{ row.label.charAt(0) }}</span>
                }
                <span class="rc-name">
                  {{ row.label }}
                  @if (row.party) { <em class="rc-party" [style.color]="row.color">{{ row.party }}</em> }
                </span>
                <strong class="rc-pct">
                  {{ row.percent.toFixed(1) }}%
                  @if (showCounts()) { <small>{{ row.count.toLocaleString('es-MX') }}</small> }
                </strong>
                <span class="rc-track"><span class="rc-fill" [style.width]="row.percent + '%'" [style.animation-delay.ms]="i * 70"></span></span>
              </li>
            }
          </ul>
        }

        <p class="rc-foot">
          <span class="rc-live"><span class="live-dot" aria-hidden="true"></span>{{ t('En vivo', 'Live') }}</span>
          @if (total() > 0) { <span>{{ total().toLocaleString('es-MX') }} {{ t('participaciones', 'responses') }}</span> }
          <span>{{ t('Sondeo en línea', 'Online poll') }}</span>
        </p>

        <div class="rc-actions">
          <a class="btn-votar result-cta" [routerLink]="['/encuesta', linkId(survey().id)]">{{ i18n.t('takeSurvey') }}</a>
          @if (auth.isAdmin() && total() > 0) {
            <button type="button" class="rc-dl btn-ghost" [disabled]="busy()" (click)="download()">
              @if (busy()) { <i class="fa-solid fa-spinner fa-spin"></i> } @else { <i class="fa-solid fa-image"></i> }
              {{ t('Descargar imagen', 'Download image') }}
            </button>
          }
        </div>
      </div>
    </article>
  `,
  styles: `
    :host { display: block; container-type: inline-size; }
    .rc { display: grid; gap: 1.2rem; border-top: 3px solid var(--rule-strong); padding: 1.1rem 0 1.6rem; height: 100%; }
    .rc-side { display: grid; gap: .55rem; align-content: start; min-width: 0; }
    .rc-map { display: block; margin-bottom: .5rem; filter: saturate(.85); }
    .rc-q { font-size: clamp(1.25rem, 2.2vw, 1.6rem); font-weight: 800; font-stretch: 82%; line-height: 1.1; }
    .rc-lead-block { display: flex; align-items: flex-end; gap: .8rem; margin-top: .6rem; }
    .rc-big { font-family: var(--font-display); font-stretch: 70%; font-weight: 800; font-size: clamp(3rem, 7cqi, 4.6rem); line-height: .85; color: var(--brand-red); font-variant-numeric: tabular-nums; }
    .rc-big small { font-size: .5em; }
    .rc-lead-txt { display: grid; gap: .15rem; padding-bottom: .2rem; }
    .rc-lead-txt b { font-size: 1.05rem; }
    .rc-lead-txt span { font-size: .84rem; color: var(--text-muted); }
    .rc-body { display: flex; flex-direction: column; min-width: 0; }
    .rc-empty { color: var(--text-muted); font-family: var(--font-serif); font-size: 1.05rem; }
    .rc-rows { list-style: none; padding: 0; margin: 0; display: grid; }
    .rc-row { display: grid; grid-template-columns: 40px 1fr auto; grid-template-rows: auto auto; column-gap: .8rem; row-gap: .4rem; align-items: center; padding: .75rem 0; border-bottom: 1px solid var(--rule); }
    .rc-av { grid-row: 1 / 3; width: 40px; height: 40px; border-radius: 50%; object-fit: cover; object-position: top center; background: var(--mist); }
    .rc-av-empty { display: grid; place-items: center; background: var(--mist); color: var(--ink); font-weight: 800; font-size: 1rem; }
    .rc-row.lead .rc-av-empty { background: var(--pc); color: #fff; }
    .rc-name { font-weight: 600; font-size: .98rem; min-width: 0; display: flex; gap: .45rem; align-items: baseline; flex-wrap: wrap; }
    .rc-row.lead .rc-name { font-weight: 800; }
    .rc-party { font-style: normal; font-size: .72rem; font-weight: 800; letter-spacing: .02em; }
    .rc-pct { font-family: var(--font-display); font-stretch: 82%; font-size: 1.3rem; font-weight: 800; font-variant-numeric: tabular-nums; text-align: right; line-height: 1; display: grid; }
    .rc-pct small { font-family: var(--font-sans); font-size: .72rem; font-weight: 600; color: var(--text-muted); }
    .rc-track { grid-column: 2 / 4; height: 8px; background: var(--mist); }
    .rc-fill { display: block; height: 100%; background: color-mix(in srgb, var(--pc) 55%, #9AA3AD); transform-origin: left; animation: barGrow .9s var(--ease-out) both; }
    .rc-row.lead .rc-fill { background: var(--pc); }
    .rc-foot { display: flex; flex-wrap: wrap; gap: .3rem 1.1rem; margin-top: .9rem; font-size: .8rem; color: var(--text-muted); }
    .rc-live { display: inline-flex; align-items: center; gap: .4rem; font-weight: 700; color: var(--ink); }
    .rc-actions { display: flex; flex-wrap: wrap; gap: .6rem; margin-top: 1.1rem; }
    .rc-dl { cursor: pointer; }
    .rc-dl:disabled { opacity: .6; cursor: wait; }
    @container (min-width: 720px) {
      .rc { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 2.5rem; }
    }
    @media (prefers-reduced-motion: reduce) { .rc-fill { animation: none; } }
  `,
})
export class ResultCard {
  readonly linkId = surveyLinkId;
  readonly i18n = inject(I18nService);
  readonly auth = inject(AuthService);
  readonly survey = input.required<Survey>();
  readonly result = input.required<SurveyResult>();
  /** Muestra también el número de votos de cada opción (vista de administración). */
  readonly showCounts = input(false);
  readonly busy = signal(false);

  readonly cityName = computed(() => this.i18n.tx(this.survey().city));
  readonly question = computed(() => this.i18n.tx(this.survey().question) || this.i18n.tx(this.survey().title));
  readonly total = computed(() => this.result().total || 0);
  readonly rows = computed(() => {
    const survey = this.survey();
    return [...this.result().options]
      .sort((a, b) => b.count - a.count)
      .map((tally) => {
        const opt = survey.options.find((o) => o.label === tally.label);
        return {
          label: tally.label,
          count: tally.count,
          percent: Number(tally.percent) || 0,
          image: opt?.imageUrl ?? '',
          party: opt?.party ?? '',
          color: partyColor(opt?.party),
          tint: partyTint(opt?.party, 0.13),
        };
      });
  });

  readonly geo = computed(() => {
    const sv = this.survey();
    return cityGeo(sv.city.es, sv.city.en, sv.title.es, sv.shortLabel.es);
  });
  readonly slices = computed(() => this.rows().map((r) => ({ label: r.label, percent: r.percent, color: r.color })));
  /** Diferencia en puntos entre el primero y el segundo lugar. */
  readonly lead = computed(() => {
    const r = this.rows();
    return r.length > 1 ? r[0]!.percent - r[1]!.percent : null;
  });

  t(es: string, en: string): string {
    return this.i18n.lang() === 'en' ? en : es;
  }

  async download(): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await downloadResultImage({
        surveyId: this.survey().id,
        city: this.i18n.tx(this.survey().city),
        question: this.question(),
        rows: this.rows(),
        geo: this.geo(),
      });
    } finally {
      this.busy.set(false);
    }
  }
}
