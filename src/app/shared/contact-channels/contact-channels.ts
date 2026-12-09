import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';

/** Medios de contacto de muestra.mx en un solo lugar (pie de página y Contacto). */
export const CONTACT = {
  phone: '998 214 2201',
  wa: 'https://wa.me/529982142201?text=' + encodeURIComponent('Hola muestra.mx, quiero información.'),
  facebook: 'https://www.facebook.com/muestra.mx/',
  instagram: 'https://www.instagram.com/muestramx',
  x: 'https://x.com/muestramx',
  card: '/api/survey-photo?id=foto__promo_compartir',
  vcard: '/muestra-mx.vcf',
};

@Component({
  selector: 'app-contact-channels',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cc" [class.cc-dark]="tone() === 'dark'" [class.cc-full]="variant() === 'full'" [attr.lang]="i18n.lang()">
      @if (variant() === 'full') {
        <a class="cc-card" [href]="c.card" target="_blank" rel="noopener" [attr.aria-label]="t('Ver tarjeta de contacto', 'View contact card')">
          <img [src]="c.card" [alt]="t('Tarjeta de contacto de muestra.mx', 'muestra.mx contact card')" loading="lazy" />
        </a>
      }
      <div class="cc-body">
        @if (variant() === 'full') {
          <h2>{{ t('Encuéntranos', 'Find us') }}</h2>
          <p class="cc-lead">{{ t('Escríbenos, síguenos o guarda nuestro contacto en tu teléfono.', 'Message us, follow us or save our contact.') }}</p>
        } @else {
          <h3 class="cc-title">{{ t('Contacto', 'Contact') }}</h3>
        }
        <ul class="cc-list">
          <li><a [href]="c.wa" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp ic ic-wa" aria-hidden="true"></i><span><small>WhatsApp</small>{{ c.phone }}</span></a></li>
          <li><a [href]="c.facebook" target="_blank" rel="noopener"><i class="fa-brands fa-facebook-f ic ic-fb" aria-hidden="true"></i><span><small>Facebook</small>muestra.mx</span></a></li>
          <li><a [href]="c.instagram" target="_blank" rel="noopener"><i class="fa-brands fa-instagram ic ic-ig" aria-hidden="true"></i><span><small>Instagram</small>&#64;muestramx</span></a></li>
          <li><a [href]="c.x" target="_blank" rel="noopener"><i class="fa-brands fa-x-twitter ic ic-x" aria-hidden="true"></i><span><small>X</small>&#64;muestramx</span></a></li>
        </ul>
        <div class="cc-actions">
          <a class="cc-btn cc-btn-main" [href]="c.vcard" download="muestra-mx.vcf"><i class="fa-solid fa-address-card" aria-hidden="true"></i> {{ t('Guardar contacto', 'Save contact') }}</a>
          <a class="cc-btn" [href]="c.card" download="muestra-mx-contacto.jpg"><i class="fa-solid fa-download" aria-hidden="true"></i> {{ t('Descargar tarjeta', 'Download card') }}</a>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }
    .cc-title { font-family: var(--font-sans); font-size: .82rem; font-weight: 700; color: #9fc3d2; margin-bottom: .7rem; }
    .cc-list { list-style: none; padding: 0; margin: 0; display: grid; gap: .55rem; }
    .cc-list a { display: flex; align-items: center; gap: .7rem; color: inherit; }
    .cc-list a:hover span { text-decoration: underline; text-underline-offset: 3px; }
    .ic { width: 32px; height: 32px; border-radius: 6px; display: grid; place-items: center; color: #fff; font-size: .95rem; flex: none; }
    .ic-wa { background: #25D366; } .ic-fb { background: #1877F2; } .ic-ig { background: #D6246E; } .ic-x { background: #000; border: 1px solid rgba(255,255,255,.25); }
    .cc-list span { display: grid; font-weight: 700; font-size: .95rem; line-height: 1.15; }
    .cc-list small { font-weight: 500; font-size: .72rem; opacity: .7; }
    .cc-actions { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 1rem; }
    .cc-btn { display: inline-flex; align-items: center; gap: .45rem; padding: .55rem .85rem; border-radius: 4px; font-size: .82rem; font-weight: 700; border: 1px solid currentColor; color: inherit; transition: background .2s, color .2s; }
    .cc-btn-main { background: var(--brand-red); border-color: var(--brand-red); color: #fff; }
    .cc-btn:hover { background: #fff; color: var(--petrol-deep); border-color: #fff; }
    .cc-btn-main:hover { background: var(--brand-red-dark); border-color: var(--brand-red-dark); color: #fff; }
    .cc-dark { color: #fff; }

    /* Versión completa (página de Contacto) */
    .cc-full { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: 2.5rem; align-items: center; padding: 2rem; background: var(--petrol); color: #fff; }
    .cc-card img { display: block; width: 100%; box-shadow: 0 18px 40px -20px rgba(0,0,0,.8); transition: transform .4s var(--ease-out); }
    .cc-card:hover img { transform: translateY(-4px); }
    .cc-full h2 { font-size: clamp(2rem, 4vw, 3rem); font-weight: 900; font-stretch: 72%; line-height: .95; }
    .cc-lead { font-family: var(--font-serif); font-size: 1.15rem; color: #cfe0e7; margin: .5rem 0 1.4rem; }
    .cc-full .cc-list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .9rem 1.5rem; }
    .cc-full .ic { width: 42px; height: 42px; font-size: 1.15rem; }
    .cc-full .cc-list span { font-size: 1.08rem; }
    .cc-full .cc-actions { margin-top: 1.6rem; }
    .cc-full .cc-btn { padding: .75rem 1.1rem; font-size: .9rem; }
    @media (max-width: 760px) {
      .cc-full { grid-template-columns: 1fr; padding: 1.4rem; gap: 1.6rem; }
      .cc-card { max-width: 280px; }
      .cc-full .cc-list { grid-template-columns: 1fr; }
    }
  `,
})
export class ContactChannels {
  readonly i18n = inject(I18nService);
  readonly variant = input<'compact' | 'full'>('compact');
  readonly tone = input<'dark' | 'light'>('dark');
  readonly c = CONTACT;

  t(es: string, en: string): string {
    return this.i18n.lang() === 'en' ? en : es;
  }
}
