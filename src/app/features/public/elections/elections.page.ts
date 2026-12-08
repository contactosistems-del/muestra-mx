import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../../core/services/i18n.service';

interface Step {
  icon: string;
  es: string;
  en: string;
  date: string;
  dateEn: string;
  /** Fecha (UTC) desde la que el paso cuenta como cumplido. */
  at: number;
  main?: boolean;
}

interface Office {
  key: keyof typeof OFFICES;
  n: number;
}

interface Entity {
  name: string;
  offices: Office[];
}

const OFFICES = {
  gub: { icon: 'fa-landmark', es: 'Gubernatura', esPl: 'Gubernaturas', en: 'Governor' },
  dmr: { icon: 'fa-user-check', es: 'Diputación de mayoría', esPl: 'Diputaciones de mayoría', en: 'District deputies' },
  drp: { icon: 'fa-users-rectangle', es: 'Diputación plurinominal', esPl: 'Diputaciones plurinominales', en: 'Proportional deputies' },
  pm: { icon: 'fa-building-flag', es: 'Presidencia municipal', esPl: 'Presidencias municipales', en: 'Mayors' },
  alc: { icon: 'fa-city', es: 'Alcaldía', esPl: 'Alcaldías', en: 'Borough mayors' },
  sin: { icon: 'fa-scale-balanced', es: 'Sindicatura', esPl: 'Sindicaturas', en: 'Trustees' },
  reg: { icon: 'fa-people-group', es: 'Regiduría', esPl: 'Regidurías', en: 'Councilors' },
  con: { icon: 'fa-people-group', es: 'Concejalía', esPl: 'Concejalías', en: 'Borough councilors' },
  cog: { icon: 'fa-house-flag', es: 'Cuarto orden de gobierno', esPl: 'Cuarto orden de gobierno', en: 'Local boards' },
} as const;

const STEPS: Step[] = [
  { icon: 'fa-calendar-check', es: 'Se aprueba el calendario', en: 'Calendar approved', date: '30 jul 2026', dateEn: 'Jul 30, 2026', at: Date.UTC(2026, 6, 30) },
  { icon: 'fa-people-line', es: 'Precampañas', en: 'Primaries', date: '4 ene – 12 feb 2027', dateEn: 'Jan 4 – Feb 12, 2027', at: Date.UTC(2027, 0, 4) },
  { icon: 'fa-bullhorn', es: 'Campañas', en: 'Campaigns', date: '4 abr – 2 jun 2027', dateEn: 'Apr 4 – Jun 2, 2027', at: Date.UTC(2027, 3, 4) },
  { icon: 'fa-check-to-slot', es: '¡Día de votar!', en: 'Election day!', date: 'Domingo 6 jun 2027', dateEn: 'Sunday, Jun 6, 2027', at: Date.UTC(2027, 5, 6), main: true },
  { icon: 'fa-calculator', es: 'Conteo por distrito', en: 'District counts', date: '9 jun 2027', dateEn: 'Jun 9, 2027', at: Date.UTC(2027, 5, 9) },
  { icon: 'fa-chart-column', es: 'Reparto plurinominal', en: 'Proportional seats', date: '13 jun 2027', dateEn: 'Jun 13, 2027', at: Date.UTC(2027, 5, 13) },
];

const E = (name: string, o: Partial<Record<keyof typeof OFFICES, number>>): Entity => ({
  name,
  offices: (Object.keys(OFFICES) as (keyof typeof OFFICES)[]).filter((k) => o[k]).map((k) => ({ key: k, n: o[k] as number })),
});

const ENTITIES: Entity[] = [
  E('Aguascalientes', { gub: 1, dmr: 18, drp: 9, pm: 11, sin: 11, reg: 87 }),
  E('Baja California', { gub: 1, dmr: 17, drp: 8, pm: 7, sin: 7, reg: 83 }),
  E('Baja California Sur', { gub: 1, dmr: 16, drp: 5, pm: 5, sin: 5, reg: 48 }),
  E('Campeche', { gub: 1, dmr: 21, drp: 14, pm: 13, sin: 28, reg: 110, cog: 138 }),
  E('Chiapas', { dmr: 24, drp: 16, pm: 123, sin: 123, reg: 875 }),
  E('Chihuahua', { gub: 1, dmr: 22, drp: 11, pm: 67, sin: 67, reg: 678 }),
  E('Ciudad de México', { dmr: 34, drp: 32, alc: 16, con: 204 }),
  E('Coahuila', { pm: 38, sin: 76, reg: 442 }),
  E('Colima', { gub: 1, dmr: 16, drp: 9, pm: 10, sin: 10, reg: 94 }),
  E('Durango', { dmr: 15, drp: 10 }),
  E('Guanajuato', { dmr: 22, drp: 14, pm: 46, sin: 46, reg: 418 }),
  E('Guerrero', { gub: 1, dmr: 28, drp: 18, pm: 83, sin: 83, reg: 593 }),
];

@Component({
  selector: 'app-elections-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="el-hero" [attr.lang]="lang()">
      <div class="el-hero-txt">
        <span class="eyebrow"><i class="fa-solid fa-check-to-slot"></i> {{ t('Proceso electoral 2026–2027', '2026–2027 election') }}</span>
        <h1>{{ t('Elecciones 2027:', '2027 elections:') }} <em>{{ t('qué se vota y cuándo', 'what and when') }}</em></h1>
        <p>
          {{ t('El domingo 6 de junio de 2027 México vuelve a las urnas. Aquí te explicamos, fácil y rápido, las fechas clave y qué cargos se eligen en cada estado.',
               'On Sunday, June 6, 2027 Mexico goes back to the polls. Here are the key dates and the offices at stake in each state, quick and simple.') }}
        </p>
        <div class="big-date">
          <b>{{ daysLeft() }}</b>
          <span>{{ t('días para votar', 'days to vote') }}</span>
        </div>
      </div>
      <div class="el-hero-art" aria-hidden="true">
        <div class="ballot"><i class="fa-solid fa-check-to-slot"></i></div>
        <span class="ring r1"></span><span class="ring r2"></span><span class="ring r3"></span>
        @for (p of pins; track $index) {
          <span class="pin" [style.left.%]="p[0]" [style.top.%]="p[1]" [style.animation-delay.ms]="$index * 180"></span>
        }
      </div>
    </section>

    <section class="el-block">
      <h2><i class="fa-solid fa-route"></i> {{ t('El camino a las urnas', 'The road to the polls') }}</h2>
      <ol class="timeline">
        @for (s of steps; track s.es; let i = $index) {
          <li [class.done]="now >= s.at" [class.main]="s.main" [style.animation-delay.ms]="i * 120">
            <span class="dot"><i class="fa-solid {{ s.icon }}"></i></span>
            <strong>{{ lang() === 'en' ? s.en : s.es }}</strong>
            <span class="when">{{ lang() === 'en' ? s.dateEn : s.date }}</span>
            @if (now >= s.at && !s.main) { <small class="ok"><i class="fa-solid fa-circle-check"></i> {{ t('ya pasó', 'done') }}</small> }
          </li>
        }
      </ol>
    </section>

    <section class="el-block">
      <h2><i class="fa-solid fa-map-location-dot"></i> {{ t('¿Qué se elige en tu estado?', 'What is on the ballot in your state?') }}</h2>
      <div class="filters">
        <input type="search" [placeholder]="t('Busca tu estado…', 'Find your state…')" (input)="q.set($any($event.target).value)" />
      </div>
      <div class="states">
        @for (e of filtered(); track e.name; let i = $index) {
          <article class="state" [style.animation-delay.ms]="i * 60">
            <header>
              <h3>{{ e.name }}</h3>
              @if (has(e, 'gub')) { <span class="tag"><i class="fa-solid fa-landmark"></i> {{ t('Cambia gobernador(a)', 'Governor race') }}</span> }
            </header>
            <ul>
              @for (o of e.offices; track o.key) {
                <li>
                  <i class="fa-solid {{ office(o.key).icon }}"></i>
                  <b>{{ o.n.toLocaleString('es-MX') }}</b>
                  <span>{{ lang() === 'en' ? office(o.key).en : (o.n === 1 ? office(o.key).es : office(o.key).esPl) }}</span>
                </li>
              }
            </ul>
          </article>
        } @empty {
          <p class="empty">{{ t('Todavía no tenemos ese estado; pronto lo sumamos.', 'We do not have that state yet; coming soon.') }}</p>
        }
      </div>
      <p class="note"><i class="fa-solid fa-circle-info"></i> {{ t('Seguimos sumando el resto de los estados.', 'More states coming soon.') }}</p>
    </section>

    <section class="el-block glossary">
      <h2><i class="fa-solid fa-book-open"></i> {{ t('Diccionario rápido', 'Quick glossary') }}</h2>
      <div class="gl-grid">
        <div><b>{{ t('Diputación de mayoría', 'District deputy') }}</b><p>{{ t('Gana quien saca más votos en su distrito.', 'Whoever gets the most votes in the district wins.') }}</p></div>
        <div><b>{{ t('Diputación plurinominal', 'Proportional deputy') }}</b><p>{{ t('Se reparte según el porcentaje de votos de cada partido.', 'Seats split by each party’s share of the vote.') }}</p></div>
        <div><b>{{ t('Presidencia municipal', 'Mayor') }}</b><p>{{ t('Quien gobierna tu municipio. En CDMX se llaman alcaldías.', 'Head of your municipality. In Mexico City they are boroughs.') }}</p></div>
        <div><b>{{ t('Sindicaturas y regidurías', 'Trustees and councilors') }}</b><p>{{ t('Forman el cabildo: vigilan las cuentas y votan las decisiones del municipio.', 'The town council: they oversee spending and vote on local decisions.') }}</p></div>
      </div>
    </section>

    <section class="el-cta">
      <div>
        <h2>{{ t('¿Cómo va tu municipio?', 'How is your town leaning?') }}</h2>
        <p>{{ t('Participa en nuestras encuestas y mira los resultados al momento.', 'Join our surveys and see live results.') }}</p>
      </div>
      <a routerLink="/graficas" class="btn">{{ t('Ver resultados', 'See results') }} <i class="fa-solid fa-arrow-right"></i></a>
    </section>
    <p class="src">{{ t('Fuente: calendario y cargos del Proceso Electoral 2026–2027 presentados por las autoridades electorales. Elaboración: muestra.mx.', 'Source: 2026–2027 electoral authorities. Design: muestra.mx.') }}</p>
  `,
  styles: `
    :host { display: block; max-width: 1180px; margin: 0 auto; padding: 1.5rem 1rem 3rem; }
    @keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    @keyframes ping { 0% { transform: scale(.6); opacity: .9; } 100% { transform: scale(2.4); opacity: 0; } }
    @keyframes spin { to { transform: rotate(360deg); } }
    .el-hero { display: grid; grid-template-columns: 1.3fr 1fr; gap: 1.5rem; align-items: center; background: radial-gradient(circle at 85% 30%, rgba(190,52,85,.45), transparent 55%), linear-gradient(135deg, #0b0d12, #1a1020); color: #fff; border-radius: 24px; padding: 2.4rem; overflow: hidden; position: relative; }
    .el-hero::before { content: ''; position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px); background-size: 40px 40px; pointer-events: none; }
    .el-hero-txt { position: relative; animation: rise .6s var(--ease-out, ease) both; }
    .eyebrow { display: inline-flex; gap: .45rem; align-items: center; background: var(--brand-red); padding: .35rem .9rem; border-radius: 999px; font-size: .78rem; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; }
    h1 { font-family: var(--font-display); font-size: clamp(1.9rem, 4vw, 3rem); line-height: 1.08; margin: 1rem 0 .8rem; }
    h1 em { font-style: normal; color: var(--brand-red-light, #E0577A); }
    .el-hero p { color: #cbd5e1; font-size: 1.05rem; line-height: 1.6; max-width: 34rem; }
    .big-date { display: inline-flex; align-items: baseline; gap: .6rem; margin-top: 1rem; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.14); padding: .6rem 1.1rem; border-radius: 16px; }
    .big-date b { font-family: var(--font-mono); font-size: 2.4rem; color: #fff; }
    .big-date span { color: #cbd5e1; font-weight: 700; }
    .el-hero-art { position: relative; aspect-ratio: 1; max-width: 340px; justify-self: center; width: 100%; }
    .ballot { position: absolute; inset: 34%; background: var(--brand-red); border-radius: 22px; display: grid; place-items: center; font-size: 3rem; box-shadow: 0 0 60px rgba(255,79,123,.6); z-index: 2; }
    .ring { position: absolute; border: 1px dashed rgba(255,120,150,.45); border-radius: 50%; animation: spin 40s linear infinite; }
    .r1 { inset: 22%; } .r2 { inset: 10%; animation-duration: 60s; animation-direction: reverse; } .r3 { inset: 0; animation-duration: 90s; }
    .pin { position: absolute; width: 12px; height: 12px; border-radius: 50%; background: #ff4f7b; box-shadow: 0 0 12px #ff4f7b; }
    .pin::after { content: ''; position: absolute; inset: 0; border-radius: 50%; border: 2px solid #ff4f7b; animation: ping 2.2s ease-out infinite; animation-delay: inherit; }
    .el-block { margin-top: 2.4rem; }
    .el-block h2 { font-family: var(--font-display); display: flex; gap: .6rem; align-items: center; font-size: 1.5rem; margin-bottom: 1.1rem; }
    .el-block h2 i { color: var(--brand-red); }
    .timeline { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(6, 1fr); gap: .8rem; position: relative; }
    .timeline::before { content: ''; position: absolute; top: 34px; left: 8%; right: 8%; height: 4px; background: linear-gradient(90deg, var(--brand-red), #f5c26b); border-radius: 4px; }
    .timeline li { position: relative; text-align: center; display: flex; flex-direction: column; align-items: center; gap: .35rem; animation: rise .5s ease both; }
    .dot { width: 68px; height: 68px; border-radius: 50%; display: grid; place-items: center; background: var(--card-bg); border: 4px solid #f5c26b; color: var(--brand-red); font-size: 1.5rem; position: relative; z-index: 1; transition: transform .25s; }
    .timeline li:hover .dot { transform: scale(1.08) rotate(-4deg); }
    .timeline li.main .dot { width: 84px; height: 84px; margin-top: -8px; background: var(--brand-red); color: #fff; border-color: #fff; box-shadow: 0 0 0 6px rgba(190,52,85,.25), var(--shadow-red); }
    .timeline li.done:not(.main) .dot { opacity: .65; }
    .timeline strong { font-size: .95rem; }
    .when { background: var(--brand-red); color: #fff; font-weight: 800; font-size: .78rem; padding: .3rem .7rem; border-radius: 999px; }
    .ok { color: #16a34a; font-weight: 700; }
    .filters input { width: 100%; max-width: 360px; padding: .75rem 1rem; border-radius: 999px; border: 1px solid var(--border-color); background: var(--card-bg); color: var(--text-color); font: inherit; margin-bottom: 1rem; }
    .states { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1rem; }
    .state { background: var(--card-bg); border-radius: 18px; overflow: hidden; box-shadow: var(--shadow-sm); border: 1px solid color-mix(in srgb, var(--border-color) 40%, transparent); animation: rise .5s ease both; transition: transform .2s, box-shadow .2s; }
    .state:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); }
    .state header { background: linear-gradient(135deg, var(--brand-red), var(--brand-red-dark, #9B2443)); color: #fff; padding: .9rem 1.1rem; display: flex; justify-content: space-between; align-items: center; gap: .5rem; flex-wrap: wrap; }
    .state h3 { margin: 0; font-size: 1.12rem; font-family: var(--font-display); }
    .tag { background: rgba(255,255,255,.18); border-radius: 999px; padding: .2rem .6rem; font-size: .7rem; font-weight: 800; }
    .state ul { list-style: none; margin: 0; padding: .8rem 1.1rem 1rem; display: grid; gap: .45rem; }
    .state li { display: grid; grid-template-columns: 22px 54px 1fr; align-items: center; gap: .4rem; font-size: .92rem; color: var(--text-muted); }
    .state li i { color: var(--brand-red); }
    .state li b { font-family: var(--font-mono); color: var(--text-color); font-size: 1.05rem; text-align: right; }
    .note, .empty { color: var(--text-muted); margin-top: 1rem; }
    .gl-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
    .gl-grid div { background: var(--card-bg); border-left: 4px solid var(--brand-red); border-radius: 12px; padding: 1rem; box-shadow: var(--shadow-sm); }
    .gl-grid p { margin: .35rem 0 0; color: var(--text-muted); }
    .el-cta { margin-top: 2.4rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; background: linear-gradient(135deg, #0b0d12, #2a0f1b); color: #fff; padding: 1.6rem 2rem; border-radius: 20px; }
    .el-cta h2 { margin: 0 0 .3rem; font-family: var(--font-display); }
    .el-cta p { margin: 0; color: #cbd5e1; }
    .btn { background: var(--brand-red); color: #fff; padding: .85rem 1.4rem; border-radius: 999px; font-weight: 800; text-decoration: none; display: inline-flex; gap: .5rem; align-items: center; box-shadow: var(--shadow-red); }
    .src { font-size: .78rem; color: var(--text-muted); margin-top: 1rem; }
    @media (max-width: 860px) {
      .el-hero { grid-template-columns: 1fr; padding: 1.6rem; }
      .el-hero-art { max-width: 220px; }
      .timeline { grid-template-columns: 1fr 1fr; row-gap: 1.4rem; }
      .timeline::before { display: none; }
    }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
  `,
})
export class ElectionsPage {
  private readonly i18n = inject(I18nService);
  readonly lang = this.i18n.lang;
  readonly steps = STEPS;
  readonly now = Date.now();
  readonly q = signal('');
  readonly pins = [[12, 30], [80, 18], [88, 62], [20, 78], [50, 6], [64, 90], [6, 54]];

  readonly daysLeft = computed(() => Math.max(0, Math.ceil((Date.UTC(2027, 5, 6, 14) - this.now) / 86_400_000)));

  readonly filtered = computed(() => {
    const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const q = norm(this.q().trim());
    return q ? ENTITIES.filter((e) => norm(e.name).includes(q)) : ENTITIES;
  });

  t(es: string, en: string): string {
    return this.lang() === 'en' ? en : es;
  }

  office(k: keyof typeof OFFICES) {
    return OFFICES[k];
  }

  has(e: Entity, k: keyof typeof OFFICES): boolean {
    return e.offices.some((o) => o.key === k);
  }
}
