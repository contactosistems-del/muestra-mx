import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../../core/services/i18n.service';
import type { LocalizedString } from '../../../domain/models';

interface LiveChannel {
  name: LocalizedString;
  description: LocalizedString;
  schedule: LocalizedString;
  /** Enlace directo a la transmisión en vivo. */
  url: string;
  icon: string;
}

/**
 * Canales en vivo de la portada. Para agregar otro, copia un bloque y cambia sus datos.
 */
const CHANNELS: LiveChannel[] = [
  {
    name: { es: 'La Mañanera del Pueblo', en: 'Presidential Morning Briefing' },
    description: {
      es: 'Conferencia diaria de la Presidencia de la República, en el canal oficial del Gobierno de México.',
      en: 'Daily press conference of the Presidency, on the official Government of Mexico channel.',
    },
    schedule: { es: 'Lunes a viernes por la mañana', en: 'Monday to Friday mornings' },
    url: 'https://www.youtube.com/@GobiernoDeMexico/live',
    icon: 'fa-solid fa-landmark',
  },
];

@Component({
  selector: 'app-live-channels',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="live" [attr.lang]="i18n.lang()" aria-labelledby="live-title">
      <h3 id="live-title"><span class="onair"><span class="dot" aria-hidden="true"></span>{{ i18n.t('liveBadge') }}</span> {{ i18n.lang() === 'en' ? 'Live broadcasts' : 'Transmisiones en directo' }}</h3>
      @for (ch of channels; track ch.url) {
        <a class="ch" [href]="ch.url" target="_blank" rel="noopener">
          <span class="screen" aria-hidden="true"><span class="play"><i class="fa-solid fa-play"></i></span></span>
          <span class="sched">{{ ch.schedule[i18n.lang()] }}</span>
          <b class="name">{{ ch.name[i18n.lang()] }}</b>
          <span class="desc">{{ ch.description[i18n.lang()] }}</span>
          <span class="cta">{{ i18n.t('watchLive') }}</span>
        </a>
      }
    </section>
  `,
  styles: `
    :host { display: block; height: 100%; }
    .live { height: 100%; border-top: 3px solid var(--rule-strong); padding-top: .7rem; display: grid; gap: 1rem; align-content: start; }
    h3 { font-size: 1.5rem; font-weight: 800; font-stretch: 80%; display: flex; align-items: center; gap: .6rem; flex-wrap: wrap; }
    .onair { display: inline-flex; align-items: center; gap: .4rem; background: #E0201B; color: #fff; font-family: var(--font-sans); font-size: .72rem; font-weight: 700; padding: .22rem .5rem; border-radius: 2px; }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: #fff; animation: blink 1.4s infinite; }
    @keyframes blink { 50% { opacity: .3; } }
    .ch { display: grid; grid-template-columns: 150px 1fr; grid-template-rows: auto auto 1fr auto; column-gap: 1.1rem; row-gap: .25rem; color: inherit; }
    .screen { grid-row: 1 / 5; aspect-ratio: 4 / 3; background: #15191F; display: grid; place-items: center; align-self: start; }
    .play { width: 46px; height: 32px; border-radius: 8px; background: #E0201B; color: #fff; display: grid; place-items: center; font-size: .9rem; transition: transform .2s; }
    .ch:hover .play { transform: scale(1.08); }
    .sched { font-size: .8rem; color: var(--text-muted); font-weight: 600; }
    .name { font-family: var(--font-display); font-stretch: 88%; font-size: 1.25rem; font-weight: 800; line-height: 1.1; }
    .ch:hover .name { text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
    .desc { font-size: .88rem; color: var(--text-muted); }
    .cta { font-weight: 700; font-size: .86rem; color: #E0201B; margin-top: .3rem; }
    @media (max-width: 480px) { .ch { grid-template-columns: 110px 1fr; } }
    @media (prefers-reduced-motion: reduce) { .dot { animation: none; } }
  `,
})
export class LiveChannels {
  readonly i18n = inject(I18nService);
  readonly channels = CHANNELS;
}
