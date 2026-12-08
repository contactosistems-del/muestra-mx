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
        <div class="floor"></div>
        <div class="scene">
          <div class="box">
            <span class="f front"><b>INE</b><i class="fa-solid fa-check-to-slot"></i></span>
            <span class="f back"></span>
            <span class="f right"></span>
            <span class="f left"></span>
            <span class="f top"><span class="slot"></span></span>
          </div>
          <span class="vote"><i class="fa-solid fa-check"></i></span>
        </div>
        @for (p of pins; track $index) {
          <span class="pin" [style.left.%]="p[0]" [style.top.%]="p[1]" [style.animation-delay.ms]="$index * 180"></span>
        }
        <svg class="links" viewBox="0 0 100 100" preserveAspectRatio="none">
          @for (p of pins; track $index) {
            <line x1="50" y1="50" [attr.x2]="p[0] + 1" [attr.y2]="p[1] + 1" />
          }
        </svg>
      </div>
    </section>

    <section class="el-block">
      <h2><i class="fa-solid fa-route"></i> {{ t('El camino a las urnas', 'The road to the polls') }}</h2>
      <ol class="timeline" [style.--prog]="progress()">
        <span class="track" aria-hidden="true"><span class="fill"></span><span class="flow"></span></span>
        @for (s of steps; track s.es; let i = $index) {
          <li [class.done]="now >= s.at" [class.main]="s.main" [style.animation-delay.ms]="i * 120">
            <span class="dot"><span class="coin"><i class="fa-solid {{ s.icon }}"></i></span></span>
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
          <article class="state" [style.animation-delay.ms]="i * 60" (pointermove)="tilt($event)" (pointerleave)="untilt($event)">
            <span class="shine" aria-hidden="true"></span>
            <header>
              <h3><span class="idx">{{ (i + 1).toString().padStart(2, '0') }}</span>{{ e.name }}</h3>
              @if (has(e, 'gub')) { <span class="tag"><i class="fa-solid fa-landmark"></i> {{ t('Cambia gobernador(a)', 'Governor race') }}</span> }
            </header>
            <ul>
              @for (o of e.offices; track o.key) {
                <li [class.hl]="o.key === 'gub'">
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
    .el-hero-art { position: relative; aspect-ratio: 1; max-width: 360px; justify-self: center; width: 100%; perspective: 900px; }
    .floor { position: absolute; left: -10%; right: -10%; bottom: 2%; height: 60%; background-image: linear-gradient(rgba(255,120,150,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,120,150,.35) 1px, transparent 1px); background-size: 28px 28px; transform: rotateX(72deg); transform-origin: bottom; mask-image: radial-gradient(ellipse at center, #000 30%, transparent 70%); }
    .scene { position: absolute; inset: 0; display: grid; place-items: center; transform-style: preserve-3d; }
    .box { --s: 120px; width: var(--s); height: var(--s); position: relative; transform-style: preserve-3d; animation: turn 14s ease-in-out infinite; }
    @keyframes turn { 0%,100% { transform: rotateX(-18deg) rotateY(-32deg); } 50% { transform: rotateX(-12deg) rotateY(32deg); } }
    .f { position: absolute; inset: 0; border: 1px solid rgba(255,255,255,.35); background: linear-gradient(160deg, rgba(255,255,255,.22), rgba(255,255,255,.05)); backdrop-filter: blur(2px); border-radius: 8px; }
    .front { transform: translateZ(calc(var(--s) / 2)); display: grid; place-items: center; align-content: center; gap: .3rem; color: #fff; background: linear-gradient(160deg, #e0577a, #9b2443); box-shadow: 0 0 40px rgba(255,79,123,.55); }
    .front b { font-family: var(--font-display); letter-spacing: .1em; font-size: .85rem; opacity: .9; }
    .front i { font-size: 2.3rem; }
    .back { transform: rotateY(180deg) translateZ(calc(var(--s) / 2)); }
    .right { transform: rotateY(90deg) translateZ(calc(var(--s) / 2)); background: linear-gradient(160deg, #9b2443, #5c1428); }
    .left { transform: rotateY(-90deg) translateZ(calc(var(--s) / 2)); background: linear-gradient(160deg, #9b2443, #5c1428); }
    .top { transform: rotateX(90deg) translateZ(calc(var(--s) / 2)); background: linear-gradient(160deg, #f07a98, #be3455); display: grid; place-items: center; }
    .slot { width: 60%; height: 10px; background: #2a0f1b; border-radius: 6px; box-shadow: inset 0 2px 4px rgba(0,0,0,.6); }
    .vote { position: absolute; top: 14%; width: 46px; height: 58px; background: #fff; color: var(--brand-red); border-radius: 6px; display: grid; place-items: center; font-size: 1.4rem; box-shadow: 0 10px 20px rgba(0,0,0,.35); animation: drop 3.2s cubic-bezier(.5,0,.5,1) infinite; }
    @keyframes drop { 0% { transform: translateY(-30px) rotate(-8deg); opacity: 0; } 20% { opacity: 1; } 70% { transform: translateY(70px) rotate(0); opacity: 1; } 85%,100% { transform: translateY(95px) scaleY(.2); opacity: 0; } }
    .pin { position: absolute; width: 12px; height: 12px; border-radius: 50%; background: #ff4f7b; box-shadow: 0 0 12px #ff4f7b; z-index: 2; }
    .pin::after { content: ''; position: absolute; inset: 0; border-radius: 50%; border: 2px solid #ff4f7b; animation: ping 2.2s ease-out infinite; animation-delay: inherit; }
    .links { position: absolute; inset: 0; width: 100%; height: 100%; }
    .links line { stroke: rgba(255,120,150,.55); stroke-width: .35; stroke-dasharray: 1.2 1.2; animation: dash 3s linear infinite; }
    @keyframes dash { to { stroke-dashoffset: -12; } }
    .el-block { margin-top: 2.4rem; }
    .el-block h2 { font-family: var(--font-display); display: flex; gap: .6rem; align-items: center; font-size: 1.5rem; margin-bottom: 1.1rem; }
    .el-block h2 i { color: var(--brand-red); }
    .timeline { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(6, 1fr); gap: .8rem; position: relative; perspective: 800px; }
    .track { position: absolute; top: 32px; left: 8%; right: 8%; height: 8px; border-radius: 8px; background: color-mix(in srgb, var(--border-color) 45%, transparent); box-shadow: inset 0 2px 4px rgba(0,0,0,.25); overflow: hidden; }
    .fill { position: absolute; inset: 0 auto 0 0; width: var(--prog); background: linear-gradient(90deg, #9b2443, var(--brand-red), #f5c26b); border-radius: 8px; box-shadow: 0 0 14px rgba(190,52,85,.7); }
    .flow { position: absolute; inset: 0; background: repeating-linear-gradient(90deg, transparent 0 18px, rgba(255,255,255,.55) 18px 24px); animation: flow 1.6s linear infinite; mix-blend-mode: overlay; }
    @keyframes flow { to { background-position: 42px 0; } }
    .timeline li { position: relative; text-align: center; display: flex; flex-direction: column; align-items: center; gap: .4rem; animation: rise .5s ease both; }
    .dot { width: 72px; height: 72px; border-radius: 50%; transform-style: preserve-3d; position: relative; z-index: 1; }
    .coin { position: absolute; inset: 0; border-radius: 50%; display: grid; place-items: center; font-size: 1.45rem; color: var(--brand-red); background: radial-gradient(circle at 30% 25%, #fff, #f3f4f6 55%, #d6d9de); border: 3px solid #f5c26b; box-shadow: 0 6px 0 #c9973f, 0 14px 22px -6px rgba(0,0,0,.45); transition: transform .35s var(--ease-out, ease); }
    .timeline li:hover .coin { transform: rotateY(180deg) translateY(-6px); }
    .timeline li:hover .coin i { transform: rotateY(180deg); }
    .timeline li.done:not(.main) .coin { background: radial-gradient(circle at 30% 25%, #ffe1e8, #f0b3c2); }
    .timeline li.main .dot { width: 88px; height: 88px; margin-top: -8px; }
    .timeline li.main .coin { color: #fff; background: radial-gradient(circle at 30% 25%, #f07a98, #be3455 60%, #7d1a35); border-color: #fff; box-shadow: 0 7px 0 #6b142c, 0 0 0 8px rgba(190,52,85,.2), 0 18px 30px -8px rgba(190,52,85,.8); animation: pulse 2.4s ease-in-out infinite; }
    @keyframes pulse { 50% { box-shadow: 0 7px 0 #6b142c, 0 0 0 16px rgba(190,52,85,0), 0 18px 30px -8px rgba(190,52,85,.8); } }
    .timeline strong { font-size: .95rem; margin-top: .3rem; }
    .when { background: var(--brand-red); color: #fff; font-weight: 800; font-size: .76rem; padding: .3rem .7rem; border-radius: 999px; box-shadow: 0 3px 0 #7d1a35; }
    .ok { color: #16a34a; font-weight: 700; }
    .filters input { width: 100%; max-width: 360px; padding: .75rem 1rem; border-radius: 999px; border: 1px solid var(--border-color); background: var(--card-bg); color: var(--text-color); font: inherit; margin-bottom: 1rem; }
    .states { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.1rem; perspective: 1200px; }
    .state { --rx: 0deg; --ry: 0deg; position: relative; background: var(--card-bg); border-radius: 20px; overflow: hidden; border: 1px solid color-mix(in srgb, var(--border-color) 35%, transparent); box-shadow: 0 1px 0 rgba(255,255,255,.6) inset, 0 18px 34px -20px rgba(15,23,42,.55); transform: rotateX(var(--rx)) rotateY(var(--ry)); transform-style: preserve-3d; transition: transform .18s ease-out, box-shadow .25s; animation: rise .5s ease both; }
    .state:hover { box-shadow: 0 30px 50px -24px rgba(190,52,85,.55); }
    .shine { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(circle at var(--mx, 50%) var(--my, 0%), rgba(255,255,255,.35), transparent 45%); opacity: 0; transition: opacity .25s; z-index: 2; }
    .state:hover .shine { opacity: 1; }
    .state header { position: relative; background: linear-gradient(135deg, #e0577a, var(--brand-red) 45%, #7d1a35); color: #fff; padding: 1rem 1.1rem; display: flex; justify-content: space-between; align-items: center; gap: .5rem; flex-wrap: wrap; transform: translateZ(30px); }
    .state header::after { content: ''; position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px); background-size: 16px 16px; pointer-events: none; }
    .state h3 { margin: 0; font-size: 1.12rem; font-family: var(--font-display); display: flex; align-items: center; gap: .55rem; }
    .idx { font-family: var(--font-mono); font-size: .72rem; background: rgba(0,0,0,.25); padding: .15rem .4rem; border-radius: 6px; }
    .tag { position: relative; z-index: 1; background: #fff; color: var(--brand-red); border-radius: 999px; padding: .22rem .65rem; font-size: .68rem; font-weight: 800; box-shadow: 0 3px 0 rgba(0,0,0,.18); }
    .state ul { list-style: none; margin: 0; padding: .9rem; display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; transform: translateZ(18px); }
    .state li { position: relative; display: flex; flex-direction: column; gap: .2rem; padding: .6rem .7rem; border-radius: 12px; min-width: 0; background: color-mix(in srgb, var(--brand-red) 6%, var(--card-bg)); border: 1px solid color-mix(in srgb, var(--brand-red) 14%, transparent); box-shadow: 0 3px 0 color-mix(in srgb, var(--brand-red) 18%, transparent); transition: transform .2s; }
    .state li:hover { transform: translateY(-2px); }
    .state li.hl { grid-column: 1 / -1; flex-direction: row; align-items: baseline; gap: .5rem; background: linear-gradient(135deg, color-mix(in srgb, #f5c26b 30%, var(--card-bg)), var(--card-bg)); border-color: #f5c26b; box-shadow: 0 3px 0 #e0b25a; }
    .state li i { position: absolute; top: .55rem; right: .6rem; color: var(--brand-red); font-size: .9rem; opacity: .55; }
    .state li b { font-family: var(--font-mono); color: var(--text-color); font-size: 1.3rem; line-height: 1; }
    .state li span { font-size: .74rem; color: var(--text-muted); line-height: 1.2; overflow-wrap: normal; word-break: normal; }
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
      .track { display: none; }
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

  /** Avance del proceso (0–100 %) para pintar el conector de la línea de tiempo. */
  readonly progress = computed(() => {
    const i = STEPS.filter((s) => this.now >= s.at).length - 1;
    if (i < 0) return '0%';
    if (i >= STEPS.length - 1) return '100%';
    const a = STEPS[i].at;
    const b = STEPS[i + 1].at;
    return `${((i + Math.min(1, (this.now - a) / (b - a))) / (STEPS.length - 1)) * 100}%`;
  });

  tilt(ev: PointerEvent): void {
    if (ev.pointerType !== 'mouse') return;
    const el = ev.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width - 0.5;
    const y = (ev.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${x * 14}deg`);
    el.style.setProperty('--rx', `${-y * 14}deg`);
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--my', `${(y + 0.5) * 100}%`);
  }

  untilt(ev: PointerEvent): void {
    const el = ev.currentTarget as HTMLElement;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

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
