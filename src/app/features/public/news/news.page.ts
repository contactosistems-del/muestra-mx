import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../../core/services/i18n.service';
import { NewsService } from '../../../core/services/news.service';
import { excerpt, labelCase } from '../../../core/utils/editorial';
import { newsCategoryLabel } from '../../../data/catalog';
import type { NewsItem } from '../../../domain/models';

@Component({
  selector: 'app-news-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="news-wrap" [attr.lang]="i18n.lang()">
      <header class="page-head">
        <h1>{{ i18n.t('newsTitle') }}</h1>
        <p class="dek">{{ i18n.lang() === 'en' ? 'Politics, elections and public life, with data.' : 'Política, elecciones y vida pública, con datos.' }}</p>
      </header>
      @if (news.loading()) {
        <p class="news-state">{{ i18n.t('newsLoading') }}</p>
      } @else if (news.items().length === 0) {
        <p class="news-state">{{ i18n.t('newsEmpty') }}</p>
      } @else {
        @if (feature(); as f) {
          <a class="feature" [routerLink]="['/noticias', f.id]">
            <span class="f-img"><img [src]="f.imageUrl" [alt]="i18n.tx(f.title)" /></span>
            <span class="f-text">
              <span class="kicker">{{ cat(f) }}</span>
              <h2>{{ i18n.tx(f.title) }}</h2>
              <p>{{ dek(f, 220) }}</p>
              <time>{{ i18n.formatDate(f.publishedAt) }}</time>
            </span>
          </a>
        }
        <div class="grid">
          @for (item of others(); track item.id + i18n.lang()) {
            <a class="item" [routerLink]="['/noticias', item.id]">
              <span class="i-img"><img [src]="item.imageUrl" [alt]="" loading="lazy" /></span>
              <span class="kicker">{{ cat(item) }}</span>
              <h3>{{ i18n.tx(item.title) }}</h3>
              <p>{{ dek(item, 130) }}</p>
              <time>{{ i18n.formatDate(item.publishedAt) }}</time>
            </a>
          }
        </div>
      }
    </section>
  `,
  styles: `
    .news-wrap { margin-top: 1.5rem; min-width: 0; }
    .page-head { display: grid; gap: .5rem; padding-bottom: 1.4rem; margin-bottom: 2rem; border-bottom: 3px solid var(--rule-strong); }
    .page-head h1 { font-size: clamp(2.6rem, 6vw, 4.8rem); font-weight: 900; font-stretch: 70%; line-height: .9; }
    .dek { font-family: var(--font-serif); font-size: 1.2rem; color: var(--text-muted); font-style: italic; }
    .news-state { color: var(--text-muted); padding: 1rem 0; }
    .feature { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 2.2rem; align-items: center; color: inherit; padding-bottom: 2.2rem; border-bottom: 1px solid var(--rule); }
    .f-img, .i-img { display: block; overflow: hidden; background: var(--mist); }
    .f-img { aspect-ratio: 16 / 9; }
    .f-img img, .i-img img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s var(--ease-out); }
    .feature:hover img, .item:hover img { transform: scale(1.03); }
    .f-text { display: grid; gap: .7rem; }
    .f-text h2 { font-size: clamp(1.9rem, 3.4vw, 2.9rem); font-weight: 850; font-stretch: 76%; line-height: .98; }
    .f-text p { font-family: var(--font-serif); font-size: 1.12rem; line-height: 1.55; color: var(--text-muted); }
    .feature:hover h2, .item:hover h3 { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
    time { font-size: .8rem; color: var(--text-muted); font-weight: 600; }
    .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 2rem; }
    .item { display: grid; gap: .5rem; align-content: start; color: inherit; padding: 1.8rem 0; border-bottom: 1px solid var(--rule); }
    .i-img { aspect-ratio: 16 / 10; margin-bottom: .3rem; }
    .item h3 { font-size: 1.2rem; font-weight: 780; font-stretch: 88%; line-height: 1.14; }
    .item p { font-size: .92rem; color: var(--text-muted); line-height: 1.5; }
    @media (max-width: 900px) {
      .feature { grid-template-columns: 1fr; gap: 1.1rem; }
      .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 600px) {
      .f-img { margin: 0 -.9rem; }
      .grid { grid-template-columns: 1fr; }
      .item { grid-template-columns: 112px 1fr; grid-template-rows: auto auto auto 1fr; column-gap: .9rem; row-gap: .3rem; padding: 1.1rem 0; }
      .i-img { grid-row: 1 / 5; aspect-ratio: 1; margin: 0; }
      .item p { display: none; }
      .item h3 { font-size: 1.05rem; }
    }
  `,
})
export class NewsPage {
  readonly i18n = inject(I18nService);
  readonly news = inject(NewsService);
  readonly feature = computed<NewsItem | undefined>(() => this.news.items()[0]);
  readonly others = computed(() => this.news.items().slice(1));

  cat(n: NewsItem): string {
    return labelCase(this.i18n.tx(newsCategoryLabel(n.categoryId)));
  }

  dek(n: NewsItem, max: number): string {
    return excerpt(this.i18n.tx(n.body), max);
  }
}
