import { computed, afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { NewsService } from '../../core/services/news.service';
import { SurveyService } from '../../core/services/survey.service';
import { ThemeService } from '../../core/services/theme.service';
import type { Lang } from '../../domain/models';
import { Chatbot } from '../../shared/chatbot/chatbot';
import { HireUs } from '../../shared/hire-us/hire-us';
import { LoginModal } from '../admin/login-modal';
import { NewsEditor } from '../admin/news-editor';
import { SocialShare } from '../admin/social-share';
import { ContactChannels } from '../../shared/contact-channels/contact-channels';
import { SurveyModal } from '../survey/survey-modal';
import { surveyLinkId } from '../../data/code-surveys';

@Component({
  selector: 'app-public-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Chatbot, HireUs, SurveyModal, LoginModal, NewsEditor, SocialShare, ContactChannels],
  templateUrl: './public-shell.html',
  host: { class: 'notranslate', translate: 'no' },
})
export class PublicShell {
  readonly linkId = surveyLinkId;
  readonly i18n = inject(I18nService);
  readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);
  readonly surveys = inject(SurveyService);
  readonly news = inject(NewsService);
  readonly splash = signal(true);
  readonly loginOpen = signal(false);
  readonly scrolled = signal(false);
  private readonly destroyRef = inject(DestroyRef);

  readonly links = [
    { path: '/', key: 'navHome' as const, exact: true },
    { path: '/graficas', key: 'navCharts' as const, exact: false },
    { path: '/elecciones-2027', key: 'navElections' as const, exact: false },
    { path: '/mananera', key: 'navBriefing' as const, exact: false },
    { path: '/nosotros', key: 'navAbout' as const, exact: false },
    { path: '/noticias', key: 'navNews' as const, exact: false },
    { path: '/diagnosticos', key: 'navDiagnostics' as const, exact: false },
    { path: '/contacto', key: 'navContact' as const, exact: false },
  ];

  constructor() {
    this.theme.apply();
    this.i18n.setLang(this.i18n.lang());
    afterNextRender(() => {
      setTimeout(() => this.splash.set(false), 1500);
      
      const onScroll = () => {
        const next = window.scrollY > 120;
        if (next !== this.scrolled()) this.scrolled.set(next);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      this.setupReveal();
      this.destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
    });
  }

  /** Hace que tarjetas y secciones aparezcan suavemente al entrar en pantalla. */
  private setupReveal(): void {
    if (typeof IntersectionObserver === 'undefined' || typeof MutationObserver === 'undefined') return;
    const selector = [
      '.section-head', '.story', '.poll', 'app-election-countdown', 'app-live-channels', '.trivia', '.pop',
      'app-result-card', '.item', '.feature', '.m-item', '.fig', '.dates li', '.detail', '.cmp', '.glossary dl > div',
      '.nosotros-card', '.dir-box', '.cc-full', '.method',
    ].join(',');
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.classList.add('rv-in');
          io.unobserve(el);
          // Quita el retraso para que los efectos al pasar el mouse respondan al instante.
          setTimeout(() => (el.style.transitionDelay = ''), 1000);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    const scan = () => {
      document.querySelectorAll<HTMLElement>(selector).forEach((el, i) => {
        if (el.classList.contains('rv')) return;
        el.classList.add('rv');
        el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    this.destroyRef.onDestroy(() => {
      io.disconnect();
      mo.disconnect();
    });
  }

  /** Fecha del día para la cabecera, como en un periódico. */
  readonly today = computed(() => {
    const lang = this.i18n.lang();
    const text = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-MX', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Mexico_City',
    }).format(new Date());
    return text.charAt(0).toUpperCase() + text.slice(1);
  });

  onLangChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'es' || value === 'en') this.i18n.setLang(value as Lang);
  }

  onLogoDblClick(): void {
    if (!this.auth.isAdmin()) this.loginOpen.set(true);
  }
}
