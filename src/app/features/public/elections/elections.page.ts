import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../../core/services/i18n.service';
import { NewsService } from '../../../core/services/news.service';
import { SurveyService } from '../../../core/services/survey.service';
import { labelCase, timeAgo } from '../../../core/utils/editorial';
import { newsCategoryLabel } from '../../../data/catalog';
import type { NewsItem } from '../../../domain/models';
import { CARGOS, ELECTION_DAY, MILESTONES, NATIONAL, OFFICES, type OfficeKey, STATES, TABLE_COLS } from './elections.data';
import { surveyLinkId } from '../../../data/code-surveys';

const RANGE_START = Date.UTC(2026, 6, 1);
const RANGE_END = Date.UTC(2027, 6, 1);
const MONTHS_ES = ['jul', 'ago', 'sep', 'oct', 'nov', 'dic', 'ene', 'feb', 'mar', 'abr', 'may', 'jun'];
const MONTHS_EN = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

@Component({
  selector: 'app-elections-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <!-- Portada: título + mapa de mosaicos -->
    <section class="cover" [attr.lang]="lang()">
      <div class="cover-in">
        <div class="cover-text">
          <span class="kicker">{{ t('Proceso electoral 2026–2027', '2026–2027 election cycle') }}</span>
          <h1>{{ t('Elecciones 2027', '2027 Elections') }}</h1>
          <p class="dek">
            {{ t('La elección más grande del país: se renueva la Cámara de Diputados y hay comicios locales en los 32 estados. Fechas, cargos y lo que dicen nuestros sondeos.',
                 'Mexico’s largest election: the Chamber of Deputies is renewed and all 32 states hold local races. Dates, offices and what our polls say.') }}
          </p>
          <div class="cover-date">
            <span class="cd-num">{{ daysLeft() }}</span>
            <span class="cd-label">{{ t('días para la jornada del', 'days until election day,') }}<br /><b>{{ t('domingo 6 de junio de 2027', 'Sunday, June 6, 2027') }}</b></span>
          </div>
        </div>

        <figure class="tilemap" [attr.aria-label]="t('Mapa de México por estado', 'Map of Mexico by state')">
          <div class="tiles">
            @for (s of states; track s.code) {
              <button
                type="button"
                class="tile"
                [class.gub]="has(s.code, 'gub')"
                [class.data]="hasData(s.code)"
                [class.sel]="selected() === s.code"
                [style.grid-column]="s.col + 1"
                [style.grid-row]="s.row + 1"
                [title]="s.name"
                [attr.aria-pressed]="selected() === s.code"
                (click)="pick(s.code)"
                (mouseenter)="hover.set(s.code)"
                (mouseleave)="hover.set(null)"
              >{{ s.code }}</button>
            }
          </div>
          <figcaption>
            <span class="hover-name">{{ hoverName() }}</span>
            <span class="legend">
              <span><i class="sw sw-gub"></i>{{ t('Elige gubernatura', 'Governor race') }}</span>
              <span><i class="sw sw-data"></i>{{ t('Otros cargos locales', 'Other local races') }}</span>
              <span><i class="sw sw-none"></i>{{ t('Cifras por publicar', 'Figures pending') }}</span>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- Cifras nacionales -->
    <section class="figures" [attr.lang]="lang()">
      @for (f of national; track f.es) {
        <div class="fig" [class.fig-lead]="f.lead">
          <b>{{ f.n.toLocaleString('es-MX') }}</b>
          <span>{{ lang() === 'en' ? f.en : f.es }}</span>
        </div>
      }
      <p class="src">{{ t('Fuente: INE, Proceso Electoral 2026–2027.', 'Source: INE, 2026–2027 Electoral Process.') }}</p>
    </section>

    <!-- Calendario a escala -->
    <section class="block" [attr.lang]="lang()">
      <header class="section-head"><h2>{{ t('El calendario, a escala', 'The calendar, to scale') }}</h2></header>
      <div class="ruler" role="img" [attr.aria-label]="t('Línea de tiempo del proceso electoral', 'Election timeline')">
        <div class="r-months">
          @for (m of months(); track $index) { <span>{{ m }}</span> }
        </div>
        <div class="r-track">
          @for (m of milestones; track m.es) {
            @if (m.to) {
              <span class="r-span" [style.left.%]="pos(m.from)" [style.width.%]="pos(m.to) - pos(m.from)" [class.past]="now > m.to">
                <em>{{ lang() === 'en' ? m.en : m.es }}</em>
              </span>
            } @else {
              <span class="r-pin" [class.main]="m.main" [class.past]="now > m.from" [style.left.%]="pos(m.from)"></span>
            }
          }
          @if (pos(now) > 0 && pos(now) < 100) {
            <span class="r-today" [style.left.%]="pos(now)"><em>{{ t('Hoy', 'Today') }}</em></span>
          }
        </div>
      </div>
      <ol class="dates">
        @for (m of milestones; track m.es) {
          <li [class.main]="m.main" [class.past]="now > (m.to ?? m.from)">
            <time>{{ fmt(m.from) }}{{ m.to ? ' – ' + fmt(m.to) : '' }}</time>
            <span>{{ lang() === 'en' ? m.en : m.es }}</span>
          </li>
        }
      </ol>
    </section>

    <!-- Explorador por estado -->
    <section class="block explorer" id="explorador" [attr.lang]="lang()">
      <header class="section-head">
        <h2>{{ t('Qué se elige en cada estado', 'What is on each state ballot') }}</h2>
        <span class="hint">{{ t('Elige un estado en el mapa o en la tabla', 'Pick a state on the map or table') }}</span>
      </header>
      <div class="ex-grid">
        <article class="detail">
          @if (current(); as c) {
            <span class="kicker">{{ c.gub ? t('Hay elección de gubernatura', 'Governor race') : t('Elección local', 'Local races') }}</span>
            <h3>{{ c.name }}</h3>
            @if (c.total) {
              <p class="d-total"><b>{{ c.total.toLocaleString('es-MX') }}</b> {{ t('cargos a elegir', 'offices up for election') }}</p>
              <ul class="d-list">
                @for (o of c.offices; track o.key) {
                  <li>
                    <span class="d-name">{{ officeName(o.key, o.n) }}</span>
                    <span class="d-n">{{ o.n.toLocaleString('es-MX') }}</span>
                    <span class="d-bar"><i [style.width.%]="o.pct"></i></span>
                  </li>
                }
              </ul>
            } @else {
              <p class="d-empty">{{ t('Todavía no publicamos las cifras de este estado. Las sumaremos en cuanto estén confirmadas.', 'We have not published this state’s figures yet.') }}</p>
            }
          }
        </article>

        <div class="table-wrap">
          <table class="cmp">
            <thead>
              <tr>
                <th scope="col">{{ t('Estado', 'State') }}</th>
                <th scope="col" class="c-gub">{{ t('Gub.', 'Gov.') }}</th>
                @for (c of cols; track c.key) { <th scope="col">{{ lang() === 'en' ? c.en : c.es }}</th> }
              </tr>
            </thead>
            <tbody>
              @for (r of rows(); track r.code) {
                <tr [class.sel]="selected() === r.code" (click)="pick(r.code, false)" tabindex="0" (keydown.enter)="pick(r.code, false)">
                  <th scope="row">{{ r.name }}</th>
                  <td class="c-gub">@if (r.gub) { <span class="dot" [attr.aria-label]="t('Sí', 'Yes')"></span> }</td>
                  @for (v of r.cells; track $index) {
                    <td [style.--heat]="v.heat">{{ v.n ? v.n.toLocaleString('es-MX') : '—' }}</td>
                  }
                </tr>
              }
            </tbody>
          </table>
          <p class="src">{{ t('CDMX: alcaldías y concejalías van en las columnas de presidencias y regidurías. Seguimos sumando estados.', 'Mexico City boroughs and councils are shown under mayors and councilors. More states coming.') }}</p>
        </div>
      </div>
    </section>

    <!-- Sondeos -->
    @if (polls().length) {
      <section class="block" [attr.lang]="lang()">
        <header class="section-head">
          <h2>{{ t('Lo que dicen nuestros sondeos', 'What our polls say') }}</h2>
          <a routerLink="/graficas">{{ t('Ver todos los resultados', 'See all results') }}</a>
        </header>
        <div class="polls">
          @for (p of polls(); track p.id) {
            <article class="poll">
              <span class="kicker">{{ p.city }}</span>
              <h3><a [routerLink]="['/encuesta', linkId(p.id)]">{{ p.question }}</a></h3>
              @if (p.leader; as l) {
                <p class="p-lead"><b>{{ l.percent.toFixed(1) }}%</b> {{ l.label }}</p>
                <div class="p-stack" aria-hidden="true">
                  @for (o of p.options; track o.label; let i = $index) {
                    <i [style.flex-grow]="o.percent" [class]="'s' + (i < 4 ? i : 4)"></i>
                  }
                </div>
                <ul class="p-rest">
                  @for (o of p.options.slice(1, 4); track o.label; let i = $index) {
                    <li><i [class]="'s' + (i + 1)"></i>{{ o.label }} <b>{{ o.percent.toFixed(1) }}%</b></li>
                  }
                </ul>
                <p class="p-meta">{{ p.total.toLocaleString('es-MX') }} {{ t('participaciones · sondeo en línea', 'responses · online poll') }}</p>
              } @else {
                <p class="p-meta">{{ t('Aún sin participaciones.', 'No responses yet.') }}</p>
              }
              <a class="btn-ghost" [routerLink]="['/encuesta', linkId(p.id)]">{{ t('Participar', 'Take part') }}</a>
            </article>
          }
        </div>
      </section>
    }

    <!-- Noticias -->
    @if (stories().length) {
      <section class="block" [attr.lang]="lang()">
        <header class="section-head">
          <h2>{{ t('Cobertura', 'Coverage') }}</h2>
          <a routerLink="/noticias">{{ t('Todas las noticias', 'All news') }}</a>
        </header>
        <div class="stories">
          @for (n of stories(); track n.id) {
            <a class="story" [routerLink]="['/noticias', n.id]">
              <span class="st-img"><img [src]="n.imageUrl" alt="" /></span>
              <span class="kicker">{{ cat(n) }}</span>
              <h3>{{ i18n.tx(n.title) }}</h3>
              <time>{{ ago(n) }}</time>
            </a>
          }
        </div>
      </section>
    }

    <!-- Glosario -->
    <section class="block glossary" [attr.lang]="lang()">
      <header class="section-head"><h2>{{ t('Para entender la boleta', 'Reading the ballot') }}</h2></header>
      <dl>
        <div><dt>{{ t('Diputación de mayoría', 'District deputy') }}</dt><dd>{{ t('Gana quien obtiene más votos en su distrito.', 'Whoever gets the most votes in the district wins.') }}</dd></div>
        <div><dt>{{ t('Diputación plurinominal', 'Proportional deputy') }}</dt><dd>{{ t('Se reparte entre partidos según su porcentaje de votos.', 'Seats split among parties by vote share.') }}</dd></div>
        <div><dt>{{ t('Presidencia municipal', 'Mayor') }}</dt><dd>{{ t('Encabeza el ayuntamiento. En la Ciudad de México el equivalente son las alcaldías.', 'Heads the town government. Mexico City has boroughs instead.') }}</dd></div>
        <div><dt>{{ t('Sindicaturas y regidurías', 'Trustees and councilors') }}</dt><dd>{{ t('Integran el cabildo: vigilan el gasto y votan las decisiones del municipio.', 'They form the town council: oversee spending and vote on local decisions.') }}</dd></div>
      </dl>
    </section>
  `,
  styleUrl: './elections.page.scss',
})
export class ElectionsPage {
  readonly linkId = surveyLinkId;
  readonly i18n = inject(I18nService);
  private readonly surveys = inject(SurveyService);
  private readonly news = inject(NewsService);

  readonly lang = this.i18n.lang;
  readonly now = Date.now();
  readonly states = STATES;
  readonly national = NATIONAL;
  readonly milestones = MILESTONES;
  readonly cols = TABLE_COLS;

  readonly selected = signal<string>('CAMP');
  readonly hover = signal<string | null>(null);

  readonly daysLeft = computed(() => Math.max(0, Math.ceil((ELECTION_DAY - this.now) / 86_400_000)));
  readonly hoverName = computed(() => STATES.find((s) => s.code === (this.hover() ?? this.selected()))?.name ?? '');
  readonly months = computed(() => (this.lang() === 'en' ? MONTHS_EN : MONTHS_ES));

  readonly current = computed(() => {
    const s = STATES.find((x) => x.code === this.selected());
    if (!s) return null;
    const data = CARGOS[s.code] ?? {};
    const keys = (Object.keys(OFFICES) as OfficeKey[]).filter((k) => data[k]);
    const max = Math.max(1, ...keys.map((k) => data[k] as number));
    return {
      name: s.name,
      gub: !!data.gub,
      total: keys.reduce((sum, k) => sum + (data[k] as number), 0),
      offices: keys.map((k) => ({ key: k, n: data[k] as number, pct: Math.max(1.5, ((data[k] as number) / max) * 100) })),
    };
  });

  readonly rows = computed(() => {
    const merged = (code: string): Partial<Record<OfficeKey, number>> => {
      const c = CARGOS[code] ?? {};
      return { ...c, pm: (c.pm ?? 0) + (c.alc ?? 0) || undefined, reg: (c.reg ?? 0) + (c.con ?? 0) || undefined };
    };
    const max: Record<string, number> = {};
    for (const c of TABLE_COLS) max[c.key] = Math.max(1, ...Object.keys(CARGOS).map((k) => merged(k)[c.key] ?? 0));
    return STATES.filter((s) => CARGOS[s.code])
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))
      .map((s) => {
        const m = merged(s.code);
        return {
          code: s.code,
          name: s.name,
          gub: !!m.gub,
          cells: TABLE_COLS.map((c) => {
            const n = m[c.key] ?? 0;
            return { n, heat: n ? Math.sqrt(n / max[c.key]).toFixed(3) : '0' };
          }),
        };
      });
  });

  readonly polls = computed(() =>
    this.surveys.results().map(({ survey, result }) => {
      const options = [...(result?.options ?? [])].sort((a, b) => b.count - a.count);
      return {
        id: survey.id,
        city: this.i18n.tx(survey.city),
        question: this.i18n.tx(survey.question),
        total: result?.total ?? 0,
        leader: (result?.total ?? 0) > 0 ? options[0] : null,
        options,
      };
    }),
  );

  readonly stories = computed(() => this.news.items().slice(0, 4));

  t(es: string, en: string): string {
    return this.lang() === 'en' ? en : es;
  }

  has(code: string, key: OfficeKey): boolean {
    return !!CARGOS[code]?.[key];
  }

  hasData(code: string): boolean {
    return !!CARGOS[code];
  }

  pick(code: string, scroll = true): void {
    this.selected.set(code);
    if (scroll && typeof window !== 'undefined' && window.innerWidth < 900) {
      document.getElementById('explorador')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  officeName(key: OfficeKey, n: number): string {
    const o = OFFICES[key];
    return this.lang() === 'en' ? o.en : n === 1 ? o.esOne : o.es;
  }

  pos(t: number): number {
    return ((t - RANGE_START) / (RANGE_END - RANGE_START)) * 100;
  }

  fmt(t: number): string {
    return new Intl.DateTimeFormat(this.lang() === 'en' ? 'en-US' : 'es-MX', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
      .format(t)
      .replace(/\./g, '');
  }

  cat(n: NewsItem): string {
    return labelCase(this.i18n.tx(newsCategoryLabel(n.categoryId)));
  }

  ago(n: NewsItem): string {
    return timeAgo(n.publishedAt, this.lang());
  }
}
