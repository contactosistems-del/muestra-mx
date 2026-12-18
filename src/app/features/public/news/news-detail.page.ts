import { AuthService } from '../../../core/services/auth.service';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { I18nService } from '../../../core/services/i18n.service';
import { NewsService } from '../../../core/services/news.service';
import { newsCategoryLabel } from '../../../data/catalog';
import { labelCase } from '../../../core/utils/editorial';
import { NEWS_CTA } from '../../../data/editorial-news';

@Component({
  selector: 'app-news-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    @if (item(); as item) {
      <article class="story" [attr.lang]="i18n.lang()">
        <header class="s-head">
          <a routerLink="/noticias" class="back">{{ i18n.t('newsBack') }}</a>
          <span class="kicker">{{ category() }}</span>
          <h1>{{ i18n.tx(item.title) }}</h1>
          @if (paragraphs()[0]; as first) { <p class="s-dek">{{ first }}</p> }
          <div class="s-meta">
            <span>{{ i18n.t('publishedOn') }} {{ i18n.formatDate(item.publishedAt) }} · {{ minutes() }} min {{ i18n.lang() === 'en' ? 'read' : 'de lectura' }}</span>
            <span class="s-actions">
              @if (auth.isAdmin() && !news.isEditorial(item.id)) {
                <button type="button" class="s-btn social-btn" (click)="news.openShare(item.id)">Publicar en redes</button>
              }
              <button type="button" class="s-btn" (click)="copy()">{{ copied() ? i18n.t('copied') : i18n.t('copyLink') }}</button>
            </span>
          </div>
        </header>
        @if (item.imageUrl) {
          <figure class="s-hero">
            <img [src]="item.imageUrl" [alt]="i18n.tx(item.title)" />
            @if (credit()) { <figcaption>{{ credit() }}</figcaption> }
          </figure>
        }
        <div class="s-body">
          @for (p of paragraphs().slice(1); track $index) { <p>{{ p }}</p> }
        </div>
        @if (cta(); as c) {
          <aside class="s-cta">
            <h2>{{ i18n.lang() === 'en' ? c.title.en : c.title.es }}</h2>
            <p>{{ i18n.lang() === 'en' ? c.text.en : c.text.es }}</p>
            <ul>
              @for (pt of (i18n.lang() === 'en' ? c.points.en : c.points.es); track pt) { <li>{{ pt }}</li> }
            </ul>
            <div class="s-cta-actions">
              <a class="s-cta-wa" [href]="c.wa" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> {{ i18n.lang() === 'en' ? (c.button?.en ?? 'Request yours') : (c.button?.es ?? 'Pide el de tu municipio') }}</a>
              <a class="s-cta-more" routerLink="/diagnosticos">{{ i18n.lang() === 'en' ? 'See an example and packages' : 'Ver ejemplo y paquetes' }}</a>
            </div>
          </aside>
        }
      </article>

      @if (more().length) {
        <section class="more" [attr.lang]="i18n.lang()">
          <header class="section-head"><h2>{{ i18n.lang() === 'en' ? 'Keep reading' : 'Sigue leyendo' }}</h2></header>
          <div class="more-grid">
            @for (n of more(); track n.id) {
              <a class="m-item" [routerLink]="['/noticias', n.id]">
                <span class="m-img"><img [src]="n.imageUrl" alt="" loading="lazy" /></span>
                <h3>{{ i18n.tx(n.title) }}</h3>
              </a>
            }
          </div>
        </section>
      }
    } @else if (news.loading()) {
      <p class="state">{{ i18n.t('newsLoading') }}</p>
    } @else {
      <div class="state">
        <p>{{ i18n.t('newsMissing') }}</p>
        <a routerLink="/noticias">{{ i18n.t('newsBack') }}</a>
      </div>
    }
  `,
  styles: `
    .s-cta { margin: 2.2rem 0 0; padding: 1.4rem 1.4rem 1.5rem; background: var(--petrol); color: #fff; border-top: 4px solid var(--brand-red); }
    .s-cta h2 { font-family: var(--font-display); font-stretch: 80%; font-size: 1.7rem; line-height: 1.05; margin: 0 0 .6rem; color: #fff; }
    .s-cta p { color: #d7e5ec; margin: 0 0 .9rem; line-height: 1.5; }
    .s-cta ul { margin: 0 0 1.2rem; padding-left: 1.1rem; display: grid; gap: .35rem; }
    .s-cta li { color: #fff; font-weight: 600; }
    .s-cta-actions { display: flex; flex-wrap: wrap; gap: .8rem; align-items: center; }
    .s-cta-wa { display: inline-flex; align-items: center; gap: .5rem; padding: .8rem 1.2rem; background: #25D366; color: #0b2b16; font-weight: 800; border-radius: 4px; text-decoration: none; }
    .s-cta-wa:hover { filter: brightness(1.05); }
    .s-cta-more { color: #fff; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
    .story { margin-top: 1.5rem; }
    .s-head { max-width: 720px; margin: 0 auto; display: grid; gap: .8rem; }
    .back { font-size: .86rem; font-weight: 700; color: var(--text-muted); margin-bottom: .6rem; }
    .back:hover { color: var(--brand-red); }
    h1 { font-size: clamp(2.1rem, 4.6vw, 3.6rem); font-weight: 850; font-stretch: 76%; line-height: .98; letter-spacing: -.015em; }
    .s-dek { font-family: var(--font-serif); font-size: clamp(1.15rem, 1.8vw, 1.35rem); line-height: 1.5; color: var(--text-muted); }
    .s-meta { display: flex; justify-content: space-between; align-items: center; gap: .8rem; flex-wrap: wrap; padding: .9rem 0; border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule); font-size: .84rem; color: var(--text-muted); margin-top: .4rem; }
    .s-actions { display: flex; gap: .5rem; }
    .s-btn { background: none; border: 1px solid var(--rule); color: var(--ink); padding: .45rem .8rem; border-radius: 4px; font-size: .8rem; font-weight: 700; cursor: pointer; transition: border-color .2s; }
    .s-btn:hover { border-color: var(--ink); }
    .social-btn { border-color: var(--brand-red); color: var(--brand-red); }
    .s-hero { max-width: 1040px; margin: 2rem auto 0; }
    .s-hero img { display: block; width: 100%; max-height: 620px; object-fit: cover; object-position: center top; background: var(--mist); }
    figcaption { font-size: .8rem; color: var(--text-muted); margin-top: .5rem; }
    .s-body { max-width: 720px; margin: 2.2rem auto 0; }
    .s-body p { font-family: var(--font-serif); font-size: 1.22rem; line-height: 1.7; margin-bottom: 1.3rem; color: var(--ink); overflow-wrap: break-word; }
    .s-body p:last-child { margin-bottom: 0; }
    .more { margin-top: 4rem; }
    .more-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2rem; }
    .m-item { display: grid; gap: .6rem; color: inherit; }
    .m-img { aspect-ratio: 16 / 10; overflow: hidden; background: var(--mist); }
    .m-img img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s var(--ease-out); }
    .m-item:hover img { transform: scale(1.03); }
    .m-item h3 { font-size: 1.12rem; font-weight: 780; font-stretch: 88%; line-height: 1.15; }
    .m-item:hover h3 { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
    .state { padding: 3rem 0; color: var(--text-muted); }
    @media (max-width: 720px) {
      .s-hero { margin: 1.4rem -.9rem 0; }
      .s-body p { font-size: 1.12rem; }
      .more-grid { grid-template-columns: 1fr; gap: 1.4rem; }
      .m-item { grid-template-columns: 112px 1fr; align-items: start; column-gap: .9rem; }
      .m-img { aspect-ratio: 1; }
    }
  `,
})
export class NewsDetailPage {
  readonly i18n = inject(I18nService);
  readonly news = inject(NewsService);
  readonly cta = computed(() => {
    const n = this.item();
    return n ? NEWS_CTA[n.id] ?? null : null;
  });
  readonly auth = inject(AuthService);
  readonly newsCategoryLabel = newsCategoryLabel;
  readonly copied = signal(false);
  private readonly id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('id'))), {
    initialValue: null,
  });
  readonly item = computed(() => {
    const id = this.id();
    return id ? this.news.byId(id) : undefined;
  });

  /** Párrafos del texto, sin la línea de crédito de la foto (va como pie de foto). */
  readonly paragraphs = computed(() => {
    const n = this.item();
    if (!n) return [] as string[];
    return this.i18n.tx(n.body).split(/\n\s*\n|\n/).map((p) => p.trim()).filter((p) => p && !/^(Foto|Photo):/i.test(p));
  });
  readonly credit = computed(() => {
    const n = this.item();
    const m = n ? this.i18n.tx(n.body).match(/(?:^|\n)\s*((?:Foto|Photo):[^\n]+)\s*$/i) : null;
    return m ? m[1].trim() : '';
  });
  readonly minutes = computed(() => Math.max(1, Math.round(this.paragraphs().join(' ').split(/\s+/).length / 220)));
  readonly category = computed(() => {
    const n = this.item();
    return n ? labelCase(this.i18n.tx(newsCategoryLabel(n.categoryId))) : '';
  });
  readonly more = computed(() => this.news.items().filter((n) => n.id !== this.item()?.id).slice(0, 3));

  async copy(): Promise<void> {
    await navigator.clipboard.writeText(location.href);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1800);
  }
}
