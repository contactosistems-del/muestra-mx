import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService } from '../../../core/services/content.service';
import { I18nService } from '../../../core/services/i18n.service';
import { NewsService } from '../../../core/services/news.service';
import { SurveyService } from '../../../core/services/survey.service';
import { excerpt, labelCase, timeAgo } from '../../../core/utils/editorial';
import { newsCategoryLabel } from '../../../data/catalog';
import type { NewsItem } from '../../../domain/models';
import { ElectionCountdown } from './election-countdown';
import { ElectionTrivia } from './election-trivia';
import { LiveChannels } from './live-channels';
import { LiveStats } from './live-stats';
import { PopulationClock } from './population-clock';
import { surveyLinkId } from '../../../data/code-surveys';
import { partyBackground, partyColor } from '../../../shared/party';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LiveChannels, LiveStats, ElectionCountdown, ElectionTrivia, PopulationClock],
  template: `
    <app-live-stats />

    <div class="front" [attr.lang]="i18n.lang()">
      <!-- Nota principal -->
      <article class="lead">
        @if (content.featured().ctaPath) {
          <a class="lead-media" [routerLink]="content.featured().ctaPath">
            <img [src]="content.featured().imageUrl" [alt]="i18n.t('heroAlt')" />
          </a>
        } @else {
          <div class="lead-media"><img [src]="content.featured().imageUrl" [alt]="i18n.t('heroAlt')" /></div>
        }
        <div class="lead-text">
          <span class="kicker">{{ i18n.tx(content.featured().badge) }}</span>
          <h1>{{ i18n.tx(content.featured().title) }}</h1>
          <p class="dek">{{ i18n.tx(content.featured().text) }}</p>
          @if (content.featured().ctaPath) {
            <a class="btn-solid" [routerLink]="content.featured().ctaPath">{{ i18n.t('takeSurvey') }}</a>
          }
        </div>
      </article>

      <!-- Sondeos en vivo con su resultado -->
      <aside class="polls" [attr.aria-label]="i18n.t('polls')">
        <header class="polls-head">
          <h2>{{ en() ? 'Live polls' : 'Sondeos en vivo' }}</h2>
          <span class="polls-live"><span class="live-dot" aria-hidden="true"></span>{{ en() ? 'Updating' : 'Actualizando' }}</span>
        </header>
        @for (row of polls(); track row.id) {
          <div class="poll">
            <span class="poll-city">{{ row.city }}</span>
            <a class="poll-q" [routerLink]="['/encuesta', linkId(row.id)]">{{ row.question }}</a>
            @if (row.total > 0) {
              <ol class="poll-bars">
                @for (o of row.top; track o.label; let first = $first) {
                  <li [class.lead-opt]="first">
                    <span class="pb-name">{{ o.label }}</span>
                    <span class="pb-val">{{ o.percent.toFixed(1) }}%</span>
                    <span class="pb-track"><span class="pb-fill" [style.width.%]="o.percent" [style.background]="o.color || null"></span></span>
                  </li>
                }
              </ol>
              <p class="poll-meta">
                {{ row.total.toLocaleString('es-MX') }} {{ en() ? 'responses' : 'participaciones' }} ·
                <a [routerLink]="['/encuesta', linkId(row.id)]">{{ i18n.t('takeSurvey') }}</a>
              </p>
            } @else {
              <a class="btn-solid poll-cta" [routerLink]="['/encuesta', linkId(row.id)]">{{ i18n.t('takeSurvey') }}</a>
            }
          </div>
        } @empty {
          <p class="empty">{{ en() ? 'No live polls right now.' : 'No hay sondeos abiertos en este momento.' }}</p>
        }
        <a routerLink="/graficas" class="polls-all">{{ en() ? 'All results' : 'Todos los resultados' }}</a>
      </aside>
    </div>

    <!-- Noticias con jerarquía: principal, secundarias y columna de lo último -->
    <section class="news" [attr.lang]="i18n.lang()">
      <header class="section-head">
        <h2>{{ en() ? 'Latest news' : 'Lo más reciente' }}</h2>
        <a routerLink="/noticias">{{ i18n.t('newsSeeAll') }}</a>
      </header>
      @if (news.loading()) {
        <p class="empty">{{ i18n.t('newsLoading') }}</p>
      } @else if (!top()) {
        <p class="empty">{{ i18n.t('newsEmpty') }}</p>
      } @else {
        <div class="news-grid">
          @if (top(); as n) {
            <a class="story story-top" [routerLink]="['/noticias', n.id]">
              <span class="story-img"><img [src]="n.imageUrl" [alt]="" /></span>
              <span class="kicker">{{ cat(n) }}</span>
              <h3>{{ i18n.tx(n.title) }}</h3>
              <p>{{ dek(n, 190) }}</p>
              <time>{{ ago(n) }}</time>
            </a>
          }
          <div class="story-pair">
            @for (n of second(); track n.id + i18n.lang()) {
              <a class="story story-mid" [routerLink]="['/noticias', n.id]">
                <span class="story-img"><img [src]="n.imageUrl" [alt]="" /></span>
                <span class="kicker">{{ cat(n) }}</span>
                <h3>{{ i18n.tx(n.title) }}</h3>
              </a>
            }
          </div>
          @if (rest().length) {
            <ol class="story-list">
              @for (n of rest(); track n.id + i18n.lang()) {
                <li>
                  <a [routerLink]="['/noticias', n.id]">
                    <time>{{ ago(n) }}</time>
                    <h3>{{ i18n.tx(n.title) }}</h3>
                    <span class="kicker">{{ cat(n) }}</span>
                  </a>
                </li>
              }
            </ol>
          }
        </div>
      }
    </section>

    <div class="agenda">
      <app-election-countdown />
      <app-live-channels />
    </div>
    <app-election-trivia />
    <app-population-clock />
  `,
  styles: `
    :host { display: block; }
    .front { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 2.5rem; margin-top: 1.6rem; }

    /* Nota principal */
    .lead { display: grid; gap: 1.3rem; min-width: 0; }
    .lead-media { display: block; aspect-ratio: 16 / 9; overflow: hidden; background: var(--mist); border-radius: 2px; }
    .lead-media img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; transition: transform .8s var(--ease-out); }
    a.lead-media:hover img { transform: scale(1.02); }
    .lead-text { display: grid; gap: .7rem; max-width: 46rem; }
    .lead h1 { font-size: clamp(2rem, 4.4vw, 3.6rem); font-weight: 850; font-stretch: 78%; line-height: .98; letter-spacing: -.02em; }
    .dek { font-family: var(--font-serif); font-size: clamp(1.08rem, 1.6vw, 1.28rem); line-height: 1.5; color: var(--text-muted); max-width: 40rem; }
    .lead .btn-solid { justify-self: start; margin-top: .4rem; }

    /* Sondeos */
    .polls { border-top: 3px solid var(--rule-strong); padding-top: .7rem; min-width: 0; }
    .polls-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: .4rem; }
    .polls-head h2 { font-size: 1.5rem; font-weight: 800; font-stretch: 80%; }
    .polls-live { display: inline-flex; align-items: center; gap: .4rem; font-size: .78rem; color: var(--text-muted); font-weight: 600; }
    .poll { padding: 1.1rem 0; border-bottom: 1px solid var(--rule); }
    .poll-city { font-size: .8rem; font-weight: 700; color: var(--brand-red); }
    .poll-q { display: block; font-family: var(--font-display); font-stretch: 90%; font-weight: 700; font-size: 1.08rem; line-height: 1.22; margin: .25rem 0 .8rem; }
    .poll-q:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
    .poll-bars { list-style: none; padding: 0; margin: 0; display: grid; gap: .55rem; }
    .poll-bars li { display: grid; grid-template-columns: 1fr auto; row-gap: .25rem; font-size: .88rem; }
    .pb-name { font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pb-val { font-variant-numeric: tabular-nums; font-weight: 700; }
    .pb-track { grid-column: 1 / -1; height: 6px; background: var(--mist); overflow: hidden; }
    .pb-fill { display: block; height: 100%; background: #9AA3AD; transform-origin: left; animation: barGrow .9s var(--ease-out) both; }
    .lead-opt .pb-fill { background: var(--brand-red); }
    .lead-opt .pb-name, .lead-opt .pb-val { font-weight: 800; }
    .poll-meta { margin-top: .7rem; font-size: .8rem; color: var(--text-muted); }
    .poll-meta a { color: var(--brand-red); font-weight: 700; }
    .poll-cta { width: 100%; }
    .polls-all { display: inline-block; margin-top: 1rem; font-weight: 700; font-size: .88rem; color: var(--brand-red); }

    /* Noticias */
    .news { margin-top: 3.5rem; }
    .news-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr) minmax(0, .9fr); gap: 2rem; align-items: start; }
    .story { display: grid; gap: .5rem; color: inherit; min-width: 0; }
    .story-img { display: block; overflow: hidden; background: var(--mist); }
    .story-img img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s var(--ease-out); }
    .story:hover .story-img img { transform: scale(1.03); }
    .story:hover h3 { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
    .story-top .story-img { aspect-ratio: 16 / 9; margin-bottom: .4rem; }
    .story-top h3 { font-size: clamp(1.5rem, 2.4vw, 2.1rem); font-weight: 800; font-stretch: 80%; line-height: 1.02; }
    .story-top p { font-family: var(--font-serif); font-size: 1.05rem; color: var(--text-muted); line-height: 1.5; }
    .story time, .story-list time { font-size: .78rem; color: var(--text-muted); font-weight: 600; }
    .story-pair { display: grid; gap: 1.6rem; padding-left: 2rem; border-left: 1px solid var(--rule); }
    .story-mid .story-img { aspect-ratio: 16 / 10; margin-bottom: .3rem; }
    .story-mid h3 { font-size: 1.16rem; font-weight: 750; font-stretch: 90%; line-height: 1.15; }
    .story-list { list-style: none; padding: 0 0 0 2rem; margin: 0; border-left: 1px solid var(--rule); }
    .story-list li { border-bottom: 1px solid var(--rule); }
    .story-list li:first-child a { padding-top: 0; }
    .story-list a { display: grid; gap: .3rem; padding: .95rem 0; color: inherit; }
    .story-list h3 { font-size: 1.02rem; font-weight: 700; font-stretch: 92%; line-height: 1.2; }
    .story-list a:hover h3 { color: var(--brand-red); }
    .story-list .kicker { font-size: .74rem; }
    .empty { color: var(--text-muted); font-size: .92rem; }
    .agenda { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 2.5rem; margin-top: 3.5rem; align-items: stretch; }
    @media (max-width: 900px) { .agenda { grid-template-columns: 1fr; gap: 2rem; } }

    @media (max-width: 1080px) {
      .front { grid-template-columns: 1fr; gap: 2rem; }
      .news-grid { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }
      .story-list { grid-column: 1 / -1; padding-left: 0; border-left: 0; display: grid; grid-template-columns: repeat(2, 1fr); column-gap: 2rem; border-top: 1px solid var(--rule); padding-top: 1rem; }
      .story-list li:first-child a { padding-top: .95rem; }
    }
    @media (max-width: 680px) {
      .front { margin-top: 1rem; }
      .lead { gap: 1rem; }
      .lead-media { margin: 0 -0.9rem; }
      .lead h1 { font-size: 2.15rem; }
      .news { margin-top: 2.6rem; }
      .news-grid { grid-template-columns: 1fr; gap: 1.5rem; }
      .story-top .story-img { margin: 0 -0.9rem .4rem; }
      .story-pair { padding-left: 0; border-left: 0; gap: 0; }
      .story-mid { grid-template-columns: 112px 1fr; grid-template-rows: auto 1fr; column-gap: .9rem; padding: 1rem 0; border-top: 1px solid var(--rule); }
      .story-mid .story-img { grid-row: 1 / 3; aspect-ratio: 1; margin: 0; }
      .story-mid h3 { font-size: 1.04rem; }
      .story-list { grid-template-columns: 1fr; }
    }
  `,
})
export class HomePage {
  readonly linkId = surveyLinkId;
  readonly i18n = inject(I18nService);
  readonly surveys = inject(SurveyService);
  readonly content = inject(ContentService);
  readonly news = inject(NewsService);

  readonly en = computed(() => this.i18n.lang() === 'en');
  readonly latest = computed(() => this.news.items().slice(0, 8));
  readonly top = computed<NewsItem | undefined>(() => this.latest()[0]);
  readonly second = computed(() => this.latest().slice(1, 3));
  readonly rest = computed(() => this.latest().slice(3, 8));

  readonly polls = computed(() =>
    this.surveys.results().map(({ survey, result }) => {
      const options = [...(result?.options ?? [])].sort((a, b) => b.count - a.count);
      return {
        id: survey.id,
        city: this.i18n.tx(survey.city),
        question: this.i18n.tx(survey.question),
        total: result?.total ?? 0,
        top: options.slice(0, 3).map((o) => {
          const party = survey.options.find((x) => x.label === o.label)?.party;
          return { ...o, color: party ? partyBackground(party) || partyColor(party) : '' };
        }),
      };
    }),
  );

  cat(n: NewsItem): string {
    return labelCase(this.i18n.tx(newsCategoryLabel(n.categoryId)));
  }

  dek(n: NewsItem, max = 160): string {
    return excerpt(this.i18n.tx(n.body), max);
  }

  ago(n: NewsItem): string {
    return timeAgo(n.publishedAt, this.i18n.lang());
  }
}
