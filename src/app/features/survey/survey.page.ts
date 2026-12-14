import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { I18nService } from '../../core/services/i18n.service';
import { SurveyService } from '../../core/services/survey.service';
import { SURVEY_FLOWS } from '../../data/code-surveys';
import { partyBackground, partyColor } from '../../shared/party';

@Component({
  selector: 'app-survey-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    @if (survey(); as survey) {
      <article class="article-sheet survey-page">
        <div class="sp-hero">
          <div class="article-top">
            <span class="sp-badge"><span class="sp-dot"></span> {{ i18n.t('openPoll') }}</span>
            <button type="button" class="share-btn" (click)="copy()">
              <i class="fa-solid" [class.fa-share-nodes]="!copied()" [class.fa-check]="copied()"></i>
              {{ copied() ? i18n.t('copied') : i18n.t('copyLink') }}
            </button>
          </div>
          @if (flow(); as f) {
            <p class="sp-step">{{ t('Pregunta', 'Question') }} {{ f.index + 1 }} {{ t('de', 'of') }} {{ f.ids.length }}</p>
          }
          <p class="city"><i class="fa-solid fa-location-dot"></i> {{ i18n.tx(survey.city) }}</p>
          <h1>{{ i18n.tx(survey.title) }}</h1>
          <p class="question">{{ i18n.tx(survey.question) }}</p>
        </div>

        @if (showResults()) {
          <section class="sp-results">
            @if (justVoted()) {
              <div class="sp-confetti" aria-hidden="true">
                @for (c of confetti; track c.k) {
                  <span [style.left.%]="c.x" [style.background]="c.color" [style.animation-delay.s]="c.d" [style.animation-duration.s]="c.t" [style.width.px]="c.w" [style.height.px]="c.h"></span>
                }
              </div>
              <div class="sp-thanks">
                <span class="sp-check"><i class="fa-solid fa-check"></i></span>
                <div>
                  <strong>{{ t('¡Gracias! Tu voto quedó registrado.', 'Thanks! Your vote was recorded.') }}</strong>
                  <span>{{ t('Así van los resultados en este momento:', 'Here are the live results:') }}</span>
                </div>
              </div>
            } @else {
              <div class="sp-thanks sp-thanks-info">
                <span class="sp-check"><i class="fa-solid fa-chart-simple"></i></span>
                <div>
                  <strong>{{ t('Ya participaste en esta encuesta.', 'You already took this poll.') }}</strong>
                  <span>{{ t('Así van los resultados en este momento:', 'Here are the live results:') }}</span>
                </div>
              </div>
            }
            <div class="sp-bars">
              @for (row of rows(); track row.label; let i = $index) {
                <div class="sp-row" [class.mine]="row.mine" [class.lead]="i === 0" [style.animation-delay.ms]="i * 110">
                  @if (row.image) {
                    <img class="sp-avatar" [src]="row.image" [alt]="row.label" />
                  } @else {
                    <span class="sp-avatar sp-avatar-empty">{{ row.label.charAt(0) }}</span>
                  }
                  <div class="sp-row-main">
                    <div class="sp-row-meta">
                      <span>
                        {{ row.label }}
                        @if (row.party) { <span class="party-tag party-tag-sm" [style.background]="bg(row.party)">{{ row.party }}</span> }
                        @if (i === 0) { <i class="fa-solid fa-crown sp-crown" aria-hidden="true"></i> }
                        @if (row.mine) { <em>{{ t('Tu voto', 'Your vote') }}</em> }
                      </span>
                      <strong>{{ row.percent }}%</strong>
                    </div>
                    <div class="sp-track"><div class="sp-fill" [class.party]="!!row.party" [style.--pc]="row.party ? bg(row.party) : null" [style.--w]="row.percent + '%'" [style.animation-delay.ms]="200 + i * 110"></div></div>
                  </div>
                </div>
              }
            </div>
            <p class="sp-total">{{ t('Sondeo en línea · se actualiza en vivo', 'Online poll · updates live') }}</p>
            @if (flow(); as f) {
              @if (f.index + 1 < f.ids.length) {
                <button type="button" class="sp-next" (click)="next()">{{ t('Siguiente pregunta', 'Next question') }} ({{ f.index + 2 }} {{ t('de', 'of') }} {{ f.ids.length }}) <i class="fa-solid fa-arrow-right"></i></button>
              }
            }
            <div class="sp-actions">
              <a class="sp-wa" [href]="waUrl()" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> {{ t('Invita a votar', 'Invite others') }}</a>
              <a class="sp-more" routerLink="/graficas">{{ t('Ver todas las encuestas', 'See all polls') }} <i class="fa-solid fa-arrow-right"></i></a>
            </div>
          </section>
        } @else {
          @if (surveys.status()) {
            <div class="survey-alert">{{ surveys.status() }}</div>
          }
          <p class="sp-hint">{{ hasCandidates(survey) ? t('Toca a tu candidato y luego presiona votar', 'Tap your candidate, then press vote') : t('Toca el recuadro del problema y vota', 'Tap your answer, then vote') }}</p>
          <div class="survey-grid" [class.has-pick]="!!surveys.selected()" [class.has-photos]="!!survey.options[0]?.imageUrl">
            @for (opt of survey.options; track opt.id; let i = $index) {
              <button
                type="button"
                class="civica-choice"
                [class.party-card]="!!bg(opt.party)"
                [style.--pc]="bg(opt.party) || null"
                [style.animation-delay.ms]="i * 90"
                [class.selected]="surveys.selected() === opt.id"
                [attr.aria-pressed]="surveys.selected() === opt.id"
                (click)="surveys.select(opt.id)"
              >
                <span class="sp-tick"><i class="fa-solid fa-check"></i></span>
                @if (opt.imageUrl) {
                  <span class="civica-photo">
                    <img [src]="opt.imageUrl" [alt]="opt.label" />
                  </span>
                }
                @if (opt.party) {
                  <span class="civica-name"><h4>{{ opt.label }}</h4><span class="party-tag">{{ opt.party }}</span></span>
                } @else {
                  <h4>{{ opt.label }}</h4>
                }
              </button>
            }
          </div>
          <button class="btn-votar-activo" type="button" [class.ready]="!!surveys.selected()" [disabled]="surveys.busy()" (click)="surveys.vote()">
            @if (surveys.busy()) {
              <i class="fa-solid fa-spinner fa-spin"></i> {{ t('Registrando…', 'Saving…') }}
            } @else {
              {{ i18n.t('castVote') }}
            }
          </button>
          <p class="sp-secure"><i class="fa-solid fa-shield-halved"></i> {{ t('Un voto por dispositivo · Participación anónima', 'One vote per device · Anonymous') }}</p>
        }
      </article>
    } @else {
      <section class="nosotros-section">
        <p>{{ i18n.t('newsEmpty') }}</p>
        <a routerLink="/">{{ i18n.t('navHome') }}</a>
      </section>
    }
  `,
  styles: `
    .survey-page { max-width: 900px; padding: 0 !important; overflow: hidden; }
    .sp-hero {
      position: relative; padding: clamp(1.3rem, 3vw, 2rem); color: #fff;
      background: linear-gradient(125deg, #0A0A0A, #2A0A15 55%, #E4103E); background-size: 180% 180%;
      animation: spShift 14s ease infinite;
    }
    .sp-hero::after { content: ''; position: absolute; right: -80px; top: -90px; width: 280px; height: 280px; border-radius: 50%; background: rgba(255,255,255,.07); pointer-events: none; }
    .article-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem; position: relative; z-index: 1; }
    .sp-badge { display: inline-flex; align-items: center; gap: .45rem; padding: .35rem .75rem; border-radius: 999px; background: rgba(255,255,255,.14); font-size: .7rem; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; }
    .sp-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; animation: spPulse 1.8s ease-out infinite; }
    .share-btn { background: #25D366; color: #FFF; border: none; padding: .55rem .95rem; border-radius: 10px; font-size: .78rem; font-weight: 800; cursor: pointer; box-shadow: 0 8px 18px -10px rgba(0,0,0,.6); transition: transform .2s; }
    .share-btn:hover { transform: translateY(-2px); }
    .city { color: #FFB3C4; font-weight: 800; margin-bottom: .4rem; display: flex; gap: .4rem; align-items: center; }
    h1 { font-size: clamp(1.6rem, 3.4vw, 2.4rem); font-weight: 900; margin-bottom: .8rem; line-height: 1.1; }
    .question { font-size: clamp(1rem, 2vw, 1.15rem); font-weight: 600; line-height: 1.45; color: rgba(255,255,255,.88); max-width: 46rem; }
    .survey-alert { margin: 1.2rem clamp(1.1rem, 3vw, 2rem) 0; padding: .8rem; border-radius: 12px; font-size: .88rem; font-weight: 700; text-align: center; background: #FEF3C7; color: #92400E; animation: spUp .35s ease; }
    .sp-hint { text-align: center; font-size: .8rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--text-muted); margin: 1.4rem 0 .2rem; }
    .survey-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr)); gap: 1rem;
      padding: 1rem clamp(1.1rem, 3vw, 2rem) 1.4rem;
    }
    .civica-choice {
      position: relative; border: 2px solid rgba(157,161,159,.4); padding: .7rem; border-radius: 16px; background: var(--card-bg);
      cursor: pointer; text-align: center; color: inherit; display: flex; flex-direction: column; gap: .6rem; min-width: 0;
      box-shadow: 0 10px 22px -18px rgba(15,23,42,.6);
      opacity: 0; animation: spUp .5s cubic-bezier(.2,.8,.2,1) forwards;
      transition: transform .25s cubic-bezier(.2,.8,.2,1), box-shadow .25s, border-color .25s, opacity .25s, filter .25s;
    }
    .civica-choice:hover { transform: translateY(-5px); box-shadow: 0 18px 30px -18px rgba(15,23,42,.65); border-color: rgba(228, 16, 62,.55); }
    .civica-photo { display: block; aspect-ratio: 1 / 1; overflow: hidden; border-radius: 11px; background: #f1f1f1; }
    .civica-choice img { width: 100%; height: 100%; object-fit: cover; object-position: top center; transition: transform .5s cubic-bezier(.2,.8,.2,1); }
    .civica-choice:hover img { transform: scale(1.06); }
    .civica-choice h4 { font-size: .95rem; font-weight: 900; overflow-wrap: anywhere; padding: .1rem .2rem .2rem; }
    .sp-tick {
      position: absolute; top: .55rem; right: .55rem; z-index: 2; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center;
      background: var(--brand-red); color: #fff; font-size: .95rem; box-shadow: 0 6px 14px -4px rgba(228, 16, 62,.8);
      transform: scale(0); transition: transform .35s cubic-bezier(.2,1.6,.4,1);
    }
    .civica-choice.selected { border-color: var(--brand-red); transform: translateY(-6px) scale(1.02); box-shadow: 0 0 0 4px rgba(228, 16, 62,.18), 0 22px 36px -18px rgba(228, 16, 62,.7); }
    .civica-choice.selected .sp-tick { transform: scale(1); }
    .civica-choice.selected h4 { color: var(--brand-red); }
    .has-pick .civica-choice:not(.selected) { opacity: .62 !important; filter: grayscale(.35); }
    .has-pick .civica-choice:not(.selected):hover { opacity: .95 !important; filter: none; }
    .btn-votar-activo { display: block; width: calc(100% - 2 * clamp(1.1rem, 3vw, 2rem)) !important; margin: 0 auto; padding: 1.05rem !important; font-size: 1rem !important; }
    .btn-votar-activo.ready { animation: spReady 1.6s ease-in-out infinite; }
    .sp-secure { text-align: center; font-size: .75rem; color: var(--text-muted); margin: .8rem 0 1.4rem; font-weight: 600; }
    .sp-secure i { color: #16A34A; margin-right: .3rem; }

    .sp-results { position: relative; padding: 1.4rem clamp(1.1rem, 3vw, 2rem) 1.6rem; overflow: hidden; }
    .sp-thanks { display: flex; gap: .85rem; align-items: center; padding: .9rem 1rem; border-radius: 14px; background: #DCFCE7; color: #14532D; margin-bottom: 1.2rem; animation: spUp .45s ease; }
    .sp-thanks-info { background: #EFF6FF; color: #1E3A8A; }
    .sp-thanks div { display: flex; flex-direction: column; gap: .15rem; font-size: .88rem; }
    .sp-thanks strong { font-size: 1rem; }
    .sp-check { flex: 0 0 auto; width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: #16A34A; color: #fff; font-size: 1.1rem; animation: spBounce .6s cubic-bezier(.2,1.6,.4,1); }
    .sp-thanks-info .sp-check { background: #2563EB; }
    .sp-bars { display: flex; flex-direction: column; gap: .8rem; }
    .sp-row { display: flex; align-items: center; gap: .85rem; padding: .7rem .8rem; border-radius: 14px; border: 1px solid rgba(157,161,159,.3); background: var(--card-bg); opacity: 0; animation: spUp .45s ease forwards; }
    .sp-row.mine { border-color: var(--brand-red); box-shadow: 0 0 0 3px rgba(228, 16, 62,.12); }
    .sp-avatar { flex: 0 0 auto; width: 54px; height: 54px; border-radius: 50%; object-fit: cover; object-position: top center; border: 3px solid #fff; box-shadow: 0 4px 12px -4px rgba(0,0,0,.4); }
    .sp-avatar-empty { display: grid; place-items: center; background: var(--brand-red); color: #fff; font-weight: 900; font-size: 1.3rem; }
    .sp-row-main { flex: 1; min-width: 0; }
    .sp-row-meta { display: flex; justify-content: space-between; align-items: baseline; gap: .6rem; font-weight: 800; font-size: .95rem; }
    .sp-row-meta em { font-style: normal; font-size: .65rem; font-weight: 900; text-transform: uppercase; letter-spacing: .06em; background: var(--brand-red); color: #fff; padding: .15rem .45rem; border-radius: 999px; margin-left: .35rem; vertical-align: 2px; }
    .sp-row-meta strong { font-family: var(--font-logo); font-size: 1.35rem; color: var(--brand-red); }
    .sp-crown { color: #F59E0B; margin-left: .3rem; }
    .sp-track { height: 12px; border-radius: 999px; background: #EEF0F2; overflow: hidden; margin-top: .4rem; }
    .sp-fill { height: 100%; width: 0; border-radius: 999px; background: linear-gradient(90deg, #9B2443, #E4103E, #E0577A); animation: spFill 1.2s cubic-bezier(.2,.8,.2,1) forwards; }
    .sp-row:not(.lead) .sp-fill { background: linear-gradient(90deg, #6B7280, #9CA3AF); }
    .sp-row.mine:not(.lead) .sp-fill { background: linear-gradient(90deg, #9B2443, #E0577A); }
    .sp-total { text-align: center; font-size: .8rem; color: var(--text-muted); font-weight: 700; margin: 1rem 0; }
    .sp-actions { display: flex; gap: .7rem; flex-wrap: wrap; justify-content: center; }
    .sp-wa, .sp-more { display: inline-flex; align-items: center; gap: .45rem; padding: .8rem 1.2rem; border-radius: 12px; font-weight: 900; font-size: .85rem; text-transform: uppercase; letter-spacing: .03em; transition: transform .2s, box-shadow .2s; }
    .sp-wa { background: #25D366; color: #fff; box-shadow: 0 10px 20px -12px rgba(18,140,126,.9); }
    .sp-more { background: #111; color: #fff; }
    .sp-wa:hover, .sp-more:hover { transform: translateY(-2px); }
    .sp-confetti { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 3; }
    .sp-confetti span { position: absolute; top: -20px; border-radius: 2px; animation: spConfetti linear forwards; }

    @keyframes spShift { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
    @keyframes spPulse { 0% { box-shadow: 0 0 0 0 rgba(34,197,94,.7); } 100% { box-shadow: 0 0 0 10px rgba(34,197,94,0); } }
    @keyframes spUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
    @keyframes spFill { from { width: 0; } to { width: var(--w); } }
    @keyframes spBounce { from { transform: scale(0); } to { transform: scale(1); } }
    @keyframes spReady { 0%, 100% { box-shadow: 0 10px 22px -10px rgba(228, 16, 62,.7); } 50% { box-shadow: 0 0 0 8px rgba(228, 16, 62,.15), 0 14px 26px -10px rgba(228, 16, 62,.9); } }
    @keyframes spConfetti { to { transform: translateY(700px) rotate(720deg); opacity: 0; } }
    @media (max-width: 480px) {
      .survey-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .7rem; }
      .civica-choice h4 { font-size: .82rem; }
      .sp-avatar { width: 44px; height: 44px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .sp-hero, .civica-choice, .sp-row, .sp-fill, .btn-votar-activo.ready, .sp-confetti span { animation: none !important; opacity: 1; }
      .sp-fill { width: var(--w); }
    }

    /* ---------- Ajuste editorial ---------- */
    .survey-page { border: 0 !important; border-top: 3px solid var(--rule-strong) !important; border-radius: 0 !important; margin-top: 1.5rem; max-width: 860px; }
    .sp-hero { background: var(--petrol); animation: none; padding: clamp(1.4rem, 3vw, 2.4rem); }
    .sp-hero::after { display: none; }
    .sp-badge { background: none; padding: 0; letter-spacing: 0; text-transform: none; font-size: .85rem; font-weight: 600; color: #cfe0e7; }
    .share-btn { background: none; border: 1px solid rgba(255,255,255,.4); border-radius: 4px; box-shadow: none; font-weight: 700; }
    .share-btn:hover { transform: none; border-color: #fff; }
    .city { color: #FF4D6D; font-weight: 700; }
    .city i { display: none; }
    h1 { font-size: clamp(2rem, 4.4vw, 3.2rem); font-weight: 850; font-stretch: 76%; line-height: .98; }
    .question { font-family: var(--font-serif); font-weight: 400; font-size: 1.15rem; color: #cfe0e7; }
    .sp-hint { text-transform: none; letter-spacing: 0; font-size: .9rem; font-weight: 600; }
    .civica-choice { border-radius: 4px; border: 1px solid var(--rule); box-shadow: none; }
    .civica-choice:hover { transform: none; box-shadow: none; border-color: var(--ink); }
    .civica-photo { border-radius: 2px; }
    .civica-choice h4 { font-family: var(--font-display); font-stretch: 88%; font-weight: 750; font-size: 1.05rem; }
    .civica-choice.selected { transform: none; box-shadow: inset 0 0 0 2px var(--brand-red); border-color: var(--brand-red); }
    .sp-tick { box-shadow: none; }
    .btn-votar-activo.ready { animation: none; }
    .sp-thanks { border-radius: 4px; }
    .sp-row { border-radius: 0; border: 0; border-bottom: 1px solid var(--rule); padding: .8rem 0; }
    .sp-row.mine { box-shadow: inset 4px 0 0 var(--brand-red); padding-left: .8rem; border-color: var(--rule); }
    .sp-avatar { border: 0; box-shadow: none; width: 46px; height: 46px; }
    .sp-row-meta strong { font-family: var(--font-display); font-stretch: 80%; color: var(--ink); }
    .sp-row.lead .sp-row-meta strong { color: var(--brand-red); }
    .sp-track { border-radius: 0; height: 8px; background: var(--mist); }
    .sp-fill { border-radius: 0; background: var(--brand-red) !important; }
    .sp-row:not(.lead) .sp-fill { background: #9AA3AD !important; }
    .sp-row .sp-fill.party, .sp-row:not(.lead) .sp-fill.party { background: var(--pc) !important; }
    .sp-step { display: inline-block; margin: 0 0 .5rem; padding: .2rem .65rem; border-radius: 999px; background: #fff; color: var(--petrol); font-weight: 800; font-size: .8rem; }
    .sp-next { display: flex; align-items: center; justify-content: center; gap: .5rem; width: 100%; margin: 1rem 0 .5rem; padding: 1rem; border: 0; border-radius: 6px; background: var(--brand-red); color: #fff; font: 800 1.05rem var(--font-display); cursor: pointer; animation: spNext 1.4s ease-in-out infinite; }
    @keyframes spNext { 50% { box-shadow: 0 0 0 6px rgba(224,36,94,.18); } }
    @media (prefers-reduced-motion: reduce) { .sp-next { animation: none; } }
    /* Tarjetas de candidato: nombre en el color del partido; al pasar o elegir, toda la tarjeta toma ese color */
    .survey-grid.has-photos { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; }
    .survey-grid.has-photos .civica-choice { flex: 0 1 calc((100% - 4 * .6rem) / 5); min-width: 128px; padding: .45rem; gap: .45rem; }
    .civica-choice.party-card { background: #fff; border: 2px solid var(--pc); color: #fff; overflow: hidden; transition: background .25s, transform .25s, box-shadow .25s; }
    .civica-choice.party-card .civica-photo { background: #fff; border-radius: 50%; }
    .civica-name { display: flex; flex-direction: column; align-items: center; gap: .3rem; margin: 0 -.45rem -.45rem; padding: .5rem .3rem .55rem; background: var(--pc); flex: 1; justify-content: center; }
    .civica-choice.party-card h4 { color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.25); font-size: .92rem; line-height: 1.1; padding: 0; }
    .civica-choice.party-card .party-tag { margin: 0; background: rgba(255,255,255,.22); color: #fff; }
    .civica-choice.party-card:hover, .civica-choice.party-card.selected { background: var(--pc); border-color: var(--pc); }
    .civica-choice.party-card:hover { transform: translateY(-3px); box-shadow: 0 12px 22px -14px rgba(0,0,0,.55); }
    .civica-choice.party-card.selected { box-shadow: 0 0 0 3px #fff, 0 0 0 6px var(--pc); transform: translateY(-3px); }
    .civica-choice.party-card .sp-tick { background: #fff; color: var(--ink); top: .4rem; right: .4rem; width: 28px; height: 28px; }
    .civica-choice.party-card.selected h4 { color: #fff; }
    .has-pick .civica-choice.party-card:not(.selected) { filter: grayscale(.5); }
    @media (max-width: 640px) {
      .survey-grid.has-photos { gap: .5rem; padding-left: .8rem; padding-right: .8rem; }
      .survey-grid.has-photos .civica-choice { flex-basis: calc((100% - 2 * .5rem) / 3); min-width: 0; }
      .civica-choice.party-card h4 { font-size: .78rem; }
      .civica-choice.party-card .party-tag { font-size: 9.5px; padding: 1px 7px; }
      /* 4 candidatos: 2 x 2 */
      .survey-grid.has-photos:has(> .civica-choice:nth-child(4):last-child) .civica-choice { flex-basis: calc((100% - .5rem) / 2); }
      .survey-grid.has-photos:has(> .civica-choice:nth-child(4):last-child) .civica-photo { max-width: 118px; margin: 0 auto; }
      .survey-grid.has-photos:has(> .civica-choice:nth-child(4):last-child) h4 { font-size: .9rem; }
    }
    .sp-wa, .sp-more { border-radius: 4px; text-transform: none; letter-spacing: 0; font-weight: 700; box-shadow: none; }
  `,
})
export class SurveyPage {
  readonly i18n = inject(I18nService);
  readonly surveys = inject(SurveyService);
  readonly copied = signal(false);
  /** true cuando el voto se registró en esta visita (para lanzar el confeti). */
  readonly justVoted = computed(() => this.surveys.statusKey() === 'voteOk');
  readonly showResults = computed(() => {
    const key = this.surveys.statusKey();
    return key === 'voteOk' || key === 'alreadyVoted';
  });
  readonly result = computed(() => {
    const current = this.survey();
    return current ? this.surveys.results().find((row) => row.survey.id === current.id)?.result : undefined;
  });
  readonly total = computed(() => this.result()?.total ?? 0);
  readonly rows = computed(() => {
    const current = this.survey();
    const res = this.result();
    if (!current || !res) return [];
    const picked = this.surveys.selected();
    const pickedLabel = current.options.find((o) => o.id === picked)?.label;
    return [...res.options]
      .sort((a, b) => b.count - a.count)
      .map((tally) => ({
        label: tally.label,
        percent: tally.percent,
        image: current.options.find((o) => o.label === tally.label)?.imageUrl ?? '',
        party: current.options.find((o) => o.label === tally.label)?.party ?? '',
        mine: !!pickedLabel && tally.label === pickedLabel && this.justVoted(),
      }));
  });
  readonly confetti = Array.from({ length: 70 }, (_, k) => ({
    k,
    x: Math.random() * 100,
    color: ['#E4103E', '#FFD166', '#06D6A0', '#118AB2', '#E0577A', '#F78C6B'][k % 6],
    d: Math.random() * 0.6,
    t: 2 + Math.random() * 1.8,
    w: 6 + Math.random() * 6,
    h: 9 + Math.random() * 8,
  }));
  readonly waUrl = computed(() => {
    const current = this.survey();
    const title = current ? this.i18n.tx(current.title) : 'MUESTRA.MX';
    const text = this.t(`Ya voté en la encuesta "${title}" de MUESTRA.MX. ¡Participa tú también!`, `I just voted in the "${title}" poll on MUESTRA.MX. Join in!`);
    return `https://wa.me/?text=${encodeURIComponent(`${text} ${typeof location !== 'undefined' ? location.href : 'https://muestra.mx'}`)}`;
  });

  t(es: string, en: string): string {
    return this.i18n.lang() === 'en' ? en : es;
  }
  private readonly router = inject(Router);
  private readonly routeId = toSignal(inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('id'))), { initialValue: null });
  /** Paso actual cuando el enlace es de varias preguntas (/encuesta/nuevo-leon-2027). */
  private readonly step = signal(0);
  private readonly id = computed(() => {
    const raw = this.routeId();
    const steps = raw ? SURVEY_FLOWS[raw] : undefined;
    return steps ? steps[Math.min(this.step(), steps.length - 1)] : raw;
  });
  readonly flow = computed(() => {
    const id = this.id();
    for (const [key, ids] of Object.entries(SURVEY_FLOWS)) {
      const index = ids.indexOf(id ?? '');
      if (index >= 0) return { key, ids, index };
    }
    return null;
  });
  readonly survey = computed(() => {
    const id = this.id();
    return id ? this.surveys.surveyById(id) : undefined;
  });

  hasCandidates(survey: { options: { imageUrl?: string; party?: string }[] }): boolean {
    return survey.options.some((o) => !!o.imageUrl || !!o.party);
  }

  bg(party?: string | null): string {
    return partyBackground(party) || (party ? partyColor(party) : '');
  }

  next(): void {
    const f = this.flow();
    if (!f || f.index + 1 >= f.ids.length) return;
    if (this.routeId() === f.key) this.step.set(f.index + 1);
    else void this.router.navigate(['/encuesta', f.ids[f.index + 1]]);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  constructor() {
    effect(() => {
      const current = this.survey();
      if (current && this.surveys.openId() !== current.id) this.surveys.open(current.id, { modal: false });
    });
  }

  async copy(): Promise<void> {
    await navigator.clipboard.writeText(location.href);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1800);
  }
}
