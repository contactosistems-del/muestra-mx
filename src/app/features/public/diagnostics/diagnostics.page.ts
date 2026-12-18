import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../../core/services/i18n.service';

const WA = 'https://wa.me/529982142201?text=';

@Component({
  selector: 'app-diagnostics-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="dg" [attr.lang]="i18n.lang()">
      <header class="dg-hero">
        <p class="dg-kicker">{{ t('Diagnósticos para municipios y campañas', 'Diagnostics for municipalities and campaigns') }}</p>
        <h1>{{ t('Tu municipio, tu estado y tu sección, en datos que sí se entienden', 'Your municipality, state and precinct, in data that makes sense') }}</h1>
        <p class="dg-lead">
          {{ t('Los datos del INEGI, CONEVAL e INE son públicos, pero están en cientos de tablas. Nosotros los organizamos para la elección por la que compites: dónde está la necesidad, qué le preocupa a la gente y dónde está tu voto.',
               'INEGI, CONEVAL and INE data is public but spread across hundreds of tables. We organize it for your race: where the needs are, what people care about and where your vote is.') }}
        </p>
        <a class="dg-wa" [href]="wa('Hola muestra.mx, quiero un diagnóstico para mi municipio/candidatura.')" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> {{ t('Pide el tuyo por WhatsApp', 'Request yours on WhatsApp') }}</a>
      </header>

      <div class="dg-example">
        <div class="dg-ex-text">
          <h2>{{ t('Ejemplo: Nuevo León, gubernatura 2027', 'Example: Nuevo León, 2027 governor race') }}</h2>
          <p>{{ t('Así se ve una ficha básica: población, municipios con más pobreza, lo que preocupa a la gente y los indicadores de salud y educación del estado, todo con fuentes oficiales.',
                  'This is a basic fact sheet: population, poorest municipalities, top concerns and health and education indicators, all from official sources.') }}</p>
          <div class="dg-ex-actions">
            <a class="dg-btn" href="/assets/diagnosticos/ficha-nuevo-leon.pdf" target="_blank" rel="noopener" download><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> {{ t('Descargar PDF', 'Download PDF') }}</a>
            <a class="dg-link" routerLink="/noticias/ed-rezago-social-2025-inegi">{{ t('Lee la nota del rezago social 2025', 'Read the 2025 social-lag story') }}</a>
          </div>
        </div>
        <a class="dg-ex-img" href="/assets/diagnosticos/ficha-nuevo-leon.jpg" target="_blank" rel="noopener">
          <img src="/assets/diagnosticos/ficha-nuevo-leon.jpg" [alt]="t('Ficha de ejemplo de Nuevo León', 'Nuevo León sample fact sheet')" loading="lazy" />
        </a>
      </div>

      <h2 class="dg-h2">{{ t('Elige tu paquete', 'Pick your package') }}</h2>
      <div class="dg-plans">
        @for (p of plans; track p.es) {
          <article class="dg-plan" [class.featured]="p.featured">
            <h3>{{ t(p.es, p.en) }}</h3>
            <p class="dg-for">{{ t(p.forEs, p.forEn) }}</p>
            <ul>
              @for (item of (i18n.lang() === 'en' ? p.itemsEn : p.itemsEs); track item) { <li>{{ item }}</li> }
            </ul>
            <a class="dg-plan-btn" [href]="wa('Hola muestra.mx, me interesa el paquete ' + p.es + '.')" target="_blank" rel="noopener">{{ t('Lo quiero', 'I want it') }}</a>
          </article>
        }
      </div>

      <div class="dg-who">
        <div>
          <h3>{{ t('Para alcaldes y gobiernos', 'For mayors and local governments') }}</h3>
          <p>{{ t('El grado de rezago social es uno de los criterios para orientar recursos federales como el FAIS. Un buen diagnóstico ayuda a justificar obras y a planear el gobierno.', 'Social lag is one of the criteria used to direct federal funds such as FAIS. A good diagnosis helps justify projects and plan.') }}</p>
        </div>
        <div>
          <h3>{{ t('Para candidaturas', 'For candidates') }}</h3>
          <p>{{ t('Sabes en qué secciones está la necesidad, qué prometer en cada región y cómo va tu imagen con una encuesta propia en tiempo real.', 'Know which precincts need what, what to promise in each region and how you are doing with your own live poll.') }}</p>
        </div>
      </div>
    </section>
  `,
  styles: `
    .dg { max-width: 1100px; margin: 0 auto; padding: 1.6rem clamp(1rem, 3vw, 2rem) 3rem; }
    .dg-hero { background: var(--petrol); color: #fff; padding: clamp(1.6rem, 4vw, 3rem); border-bottom: 6px solid var(--brand-red); }
    .dg-kicker { color: #cfe0e7; font-weight: 700; margin: 0 0 .6rem; }
    .dg-hero h1 { font-family: var(--font-display); font-stretch: 76%; font-weight: 850; font-size: clamp(2rem, 5vw, 3.4rem); line-height: 1; margin: 0 0 1rem; color: #fff; max-width: 20ch; }
    .dg-lead { font-size: 1.1rem; line-height: 1.55; color: #e3edf2; max-width: 60ch; margin: 0 0 1.4rem; }
    .dg-wa { display: inline-flex; align-items: center; gap: .55rem; background: #25D366; color: #0b2b16; font-weight: 800; padding: .9rem 1.3rem; border-radius: 4px; text-decoration: none; }
    .dg-example { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 380px); gap: 2rem; align-items: start; margin: 2.4rem 0; }
    .dg-example h2, .dg-h2 { font-family: var(--font-display); font-stretch: 80%; font-size: clamp(1.5rem, 3vw, 2.1rem); line-height: 1.05; margin: 0 0 .8rem; }
    .dg-ex-text p { line-height: 1.6; margin: 0 0 1.2rem; }
    .dg-ex-actions { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; }
    .dg-btn { display: inline-flex; gap: .5rem; align-items: center; background: var(--brand-red); color: #fff; font-weight: 800; padding: .8rem 1.2rem; border-radius: 4px; text-decoration: none; }
    .dg-link { font-weight: 700; color: var(--brand-red); }
    .dg-ex-img { display: block; border: 1px solid var(--rule); box-shadow: 0 18px 40px -24px rgba(0,0,0,.5); transition: transform .25s; }
    .dg-ex-img:hover { transform: translateY(-3px); }
    .dg-ex-img img { display: block; width: 100%; height: auto; }
    .dg-plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
    .dg-plan { border: 1px solid var(--rule); border-top: 4px solid var(--petrol); padding: 1.3rem; display: flex; flex-direction: column; background: var(--card-bg); }
    .dg-plan.featured { border-top-color: var(--brand-red); box-shadow: 0 16px 34px -24px rgba(0,0,0,.5); }
    .dg-plan h3 { font-size: 1.35rem; margin: 0 0 .3rem; }
    .dg-for { color: var(--text-muted); font-size: .92rem; margin: 0 0 .8rem; }
    .dg-plan ul { margin: 0 0 1.2rem; padding-left: 1.1rem; display: grid; gap: .4rem; flex: 1; }
    .dg-plan-btn { text-align: center; background: var(--petrol); color: #fff; font-weight: 800; padding: .75rem; border-radius: 4px; text-decoration: none; }
    .dg-plan.featured .dg-plan-btn { background: var(--brand-red); }
    .dg-who { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-top: 2.4rem; padding-top: 1.6rem; border-top: 3px solid var(--rule-strong); }
    .dg-who h3 { margin: 0 0 .4rem; }
    .dg-who p { line-height: 1.55; margin: 0; }
    @media (max-width: 820px) {
      .dg-example, .dg-plans, .dg-who { grid-template-columns: 1fr; }
      .dg-ex-img { max-width: 420px; }
    }
  `,
})
export class DiagnosticsPage {
  readonly i18n = inject(I18nService);
  readonly plans = [
    {
      es: 'Básico', en: 'Basic', featured: false,
      forEs: 'Para conocer tu punto de partida', forEn: 'To know where you start',
      itemsEs: ['Ficha de una página de tu municipio o estado', 'Grado de rezago y principales carencias', 'Comparativo con vecinos y promedio estatal'],
      itemsEn: ['One-page fact sheet for your municipality or state', 'Social-lag degree and main needs', 'Benchmark against neighbors and state average'],
    },
    {
      es: 'Diagnóstico', en: 'Diagnostic', featured: true,
      forEs: 'Para planear gobierno o campaña', forEn: 'To plan government or campaign',
      itemsEs: ['Reporte completo con mapas', 'Cartografía por AGEB y manzana (Marco Geoestadístico 2026)', 'Necesidades por localidad y zona', 'Población y carencias por sección electoral', 'Apoyo para justificar proyectos (FAIS)'],
      itemsEn: ['Full report with maps', 'AGEB and block-level mapping (2026 Geostatistical Framework)', 'Needs by locality and area', 'Population and needs by electoral precinct', 'Support to justify projects (FAIS)'],
    },
    {
      es: 'Campaña', en: 'Campaign', featured: false,
      forEs: 'Rumbo a 2027', forEn: 'Toward 2027',
      itemsEs: ['Todo el Diagnóstico', 'Encuesta propia en muestra.mx', 'Resultados en tiempo real y mapa de votos', 'Recomendaciones de mensaje por región'],
      itemsEn: ['Everything in Diagnostic', 'Your own poll on muestra.mx', 'Live results and vote map', 'Message recommendations by region'],
    },
  ];

  t(es: string, en: string): string {
    return this.i18n.lang() === 'en' ? en : es;
  }

  wa(text: string): string {
    return WA + encodeURIComponent(text);
  }
}
