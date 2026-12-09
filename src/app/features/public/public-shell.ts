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

@Component({
  selector: 'app-public-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Chatbot, HireUs, SurveyModal, LoginModal, NewsEditor, SocialShare, ContactChannels],
  templateUrl: './public-shell.html',
  host: { class: 'notranslate', translate: 'no' },
})
export class PublicShell {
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
      this.destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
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
