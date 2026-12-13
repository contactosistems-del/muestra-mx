import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import type { Survey, SurveyDraft, SurveyGeoMap, SurveyOption, SurveyOptionTally, SurveyResult, VoteRecord } from '../../domain/models';
import { doc, setDoc } from 'firebase/firestore';
import { FIRESTORE, SURVEY_REPOSITORY, VOTE_REPOSITORY, type SurveyResultCounts } from '../../domain/tokens';
import { loc } from '../i18n/localized';
import type { I18nKey } from '../i18n/ui-dictionary';
import { jpegToDataUrl } from '../utils/news-image';
import { countForOption, enrichOptionsWithVoteAliases } from '../utils/survey-option';
import { AuthService } from './auth.service';
import { DeviceService } from './device.service';
import { I18nService } from './i18n.service';
import { MediaStorageService } from './media-storage.service';
import { CODE_SURVEYS } from '../../data/code-surveys';
import { TranslationService } from './translation.service';

/**
 * Encuestas retiradas del sitio público (dic 2026). Los votos siguen guardados
 * y el panel de administración las sigue mostrando. Para volver a publicarlas,
 * quítalas de esta lista.
 */
const RETIRED_SURVEYS = new Set(['tulum-2027', 'tabasco_centro2027']);

/** Suma las encuestas definidas en código (sin duplicar si ya existen en Firestore). */
function withCodeSurveys(items: Survey[], onlyActive: boolean): Survey[] {
  const ids = new Set(items.map((item) => item.id));
  const extra = CODE_SURVEYS.filter((item) => !ids.has(item.id) && (!onlyActive || item.active));
  return [...extra, ...items];
}

@Injectable({ providedIn: 'root' })
export class SurveyService {
  private readonly votesRepo = inject(VOTE_REPOSITORY);
  private readonly surveyRepo = inject(SURVEY_REPOSITORY);
  private readonly device = inject(DeviceService);
  private readonly i18n = inject(I18nService);
  private readonly translator = inject(TranslationService);
  private readonly media = inject(MediaStorageService);
  private readonly auth = inject(AuthService);
  private readonly db = inject(FIRESTORE);

  readonly surveys = signal<Survey[]>([]);
  readonly adminSurveys = signal<Survey[]>([]);
  readonly openId = signal<string | null>(null);
  readonly modalOpen = signal(false);
  readonly selected = signal<string | null>(null);
  readonly statusKey = signal<I18nKey | null>(null);
  readonly status = computed(() => {
    const key = this.statusKey();
    return key ? this.i18n.t(key) : '';
  });
  readonly busy = signal(false);
  readonly publicCounts = signal<Record<string, SurveyResultCounts>>({});
  readonly navSurveys = computed(() => this.surveys().filter((item) => item.showInNav));
  readonly results = computed(() =>
    this.surveys().map((survey) => ({
      survey,
      result: this.buildResult(survey, this.publicCounts()[survey.id]),
    })),
  );
  readonly adminResults = computed(() =>
    this.adminSurveys().map((survey) => ({
      survey,
      result: this.buildResult(survey, this.publicCounts()[survey.id]),
    })),
  );

  private resultStops: Array<() => void> = [];

  constructor() {
    const stopActive = this.surveyRepo.watchActive((items) => {
      this.surveys.set(withCodeSurveys(items.filter((item) => !RETIRED_SURVEYS.has(item.id)), true));
      this.refreshResultWatches();
    });
    inject(DestroyRef).onDestroy(() => {
      stopActive();
      this.stopAdminWatch();
      this.resultStops.forEach((stop) => stop());
    });
  }

  /** Todas las encuestas (también las ocultas). Solo para el panel de administración. */
  watchAdmin(): () => void {
    this.stopAdminWatch();
    this.adminWatchStop = this.surveyRepo.watchAll((items) => {
      this.adminSurveys.set(withCodeSurveys(items, false));
      this.refreshResultWatches();
    });
    return () => this.stopAdminWatch();
  }

  private adminWatchStop: (() => void) | null = null;

  private stopAdminWatch(): void {
    this.adminWatchStop?.();
    this.adminWatchStop = null;
  }

  surveyById(id: string) {
    return this.surveys().find((item) => item.id === id) ?? this.adminSurveys().find((item) => item.id === id);
  }

  /** Mapa público por zonas (en vivo). Devuelve la función para dejar de escuchar. */
  watchMap(surveyId: string, onChange: (map: SurveyGeoMap) => void): () => void {
    return this.votesRepo.watchMap(surveyId, onChange);
  }

  resultById(id: string): SurveyResult | undefined {
    const survey = this.surveyById(id);
    if (!survey) return undefined;
    return this.buildResult(survey, this.publicCounts()[survey.id]);
  }

  open(id: string, options: { modal?: boolean } = {}): void {
    this.openId.set(id);
    this.modalOpen.set(!!options.modal);
    this.device.warm();
    this.selected.set(null);
    const survey = this.surveyById(id);
    this.statusKey.set(survey && this.localVoted(survey) ? 'alreadyVoted' : null);
  }

  close(): void {
    this.modalOpen.set(false);
    this.openId.set(null);
    this.selected.set(null);
    this.statusKey.set(null);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  select(value: string): void {
    this.selected.set(value);
  }

  async vote(): Promise<void> {
    const survey = this.surveyById(this.openId() ?? '');
    if (!survey || this.busy()) return;
    if (this.localVoted(survey)) {
      this.statusKey.set('alreadyVoted');
      return;
    }
    if (!this.selected()) {
      this.statusKey.set('pickOption');
      return;
    }

    this.busy.set(true);
    try {
      const ctx = await this.device.context();
      if (await this.votesRepo.hasDeviceVote(survey, ctx.fingerprint)) {
        this.device.markVoted(survey.id);
        this.statusKey.set('alreadyVoted');
        return;
      }
      const opcion = this.selected()!;
      await this.votesRepo.add(survey, {
        fecha: new Date().toISOString(),
        opcion,
        ip: ctx.ip,
        deviceId: ctx.fingerprint,
        zona: `${ctx.lat.toFixed(2)},${ctx.lng.toFixed(2)}`,
        lat: ctx.lat,
        lng: ctx.lng,
        timestamp: Date.now(),
        encuestaId: survey.id,
      });
      this.bumpLocalCount(survey, opcion);
      if (this.auth.isAdmin()) {
        try {
          const votes = await this.votesRepo.list(survey);
          await this.votesRepo.rebuildResults(survey, votes);
        } catch {
          /* el conteo del voto ya quedó escrito arriba */
        }
      }
      this.device.markVoted(survey.id);
      this.statusKey.set('voteOk');
    } catch {
      this.statusKey.set('voteError');
    } finally {
      this.busy.set(false);
    }
  }

  async listAll(): Promise<VoteRecord[]> {
    const list = this.auth.isAdmin() ? this.adminSurveys() : this.surveys();
    const groups = await Promise.all(list.map((survey) => this.votesRepo.list(survey)));
    return groups.flat().sort((a, b) => (b.timestamp ?? 0) - (a.timestamp ?? 0));
  }

  async syncPublicResults(): Promise<void> {
    const list = this.adminSurveys().length ? this.adminSurveys() : this.surveys();
    await Promise.all(
      list.map(async (original) => {
        const survey = this.auth.isAdmin() ? await this.movePhotosOut(await this.fixDuplicateOptionIds(original)) : original;
        const votes = await this.votesRepo.list(survey);
        await this.votesRepo.rebuildResults(survey, votes);
      }),
    );
  }

  /** Permite votar otra vez en este celular o computadora (solo desde el panel de admin). */
  async unlockThisDevice(): Promise<void> {
    const list = this.adminSurveys().length ? this.adminSurveys() : this.surveys();
    const ids = [...new Set([...list.map((item) => item.id), ...this.surveys().map((item) => item.id)])];
    if (!ids.length) throw new Error('no-surveys');
    const deviceId = this.device.fingerprint();
    await this.votesRepo.clearDeviceVotes(deviceId, ids);
    this.device.clearVoted(ids);
  }

  async saveSurvey(draft: SurveyDraft): Promise<void> {
    const id = this.normalizeId(draft.id);
    if (!id) throw new Error('invalid-id');
    if (
      !draft.shortLabel.trim() ||
      !draft.city.trim() ||
      !draft.title.trim() ||
      !draft.question.trim() ||
      draft.sortOrder === null ||
      draft.sortOrder === undefined ||
      Number.isNaN(Number(draft.sortOrder))
    ) {
      throw new Error('fields-required');
    }

    const previous = this.adminSurveys().find((item) => item.id === id) ?? this.surveyById(id) ?? null;
    for (const row of draft.options) {
      if (!row.label.trim() || !String(row.voteValue ?? '').trim() || !(row.imageFile || String(row.imageUrl ?? '').trim())) {
        throw new Error('need-candidate-fields');
      }
    }
    const options = await this.buildOptions(draft, previous);
    if (options.length < 2) throw new Error('need-options');

    const [shortEn, cityEn, titleEn, questionEn] = await Promise.all([
      this.translator.toEnglish(draft.shortLabel),
      this.translator.toEnglish(draft.city),
      this.translator.toEnglish(draft.title),
      this.translator.toEnglish(draft.question),
    ]);

    const survey = {
      id,
      active: draft.active,
      showInNav: draft.showInNav,
      sortOrder: Number(draft.sortOrder) || 0,
      shortLabel: loc(draft.shortLabel.trim(), shortEn),
      city: loc(draft.city.trim(), cityEn),
      title: loc(draft.title.trim(), titleEn),
      question: loc(draft.question.trim(), questionEn),
      options,
      updatedAt: Date.now(),
    };
    await this.surveyRepo.save(survey);

    const votes = await this.votesRepo.list(survey);
    await this.votesRepo.rebuildResults(survey, votes, previous);

    const voteNames = votes.map((vote) => vote.opcion);
    const enrichedOptions = enrichOptionsWithVoteAliases(survey, voteNames, previous);
    const aliasesChanged = enrichedOptions.some((opt, index) => {
      const before = survey.options[index]?.aliases ?? [];
      const after = opt.aliases ?? [];
      return before.join('|') !== after.join('|');
    });
    if (aliasesChanged) {
      await this.surveyRepo.save({ ...survey, options: enrichedOptions, updatedAt: Date.now() });
    }
  }

  async removeSurvey(id: string): Promise<void> {
    await this.surveyRepo.remove(id);
  }

  /**
   * Si dos candidatos quedaron con el mismo id, le da uno nuevo al repetido
   * y reparte sus votos mitad y mitad (en orden de llegada).
   */
  private async fixDuplicateOptionIds(survey: Survey): Promise<Survey> {
    const used = new Set(survey.options.map((opt) => opt.id));
    const seen = new Set<string>();
    const groups = new Map<string, string[]>();
    const options = survey.options.map((opt) => {
      if (!seen.has(opt.id)) {
        seen.add(opt.id);
        return opt;
      }
      const id = this.freeOptionId(used);
      used.add(id);
      groups.set(opt.id, [...(groups.get(opt.id) ?? [opt.id]), id]);
      const aliases = (opt.aliases ?? []).filter((alias) => alias !== opt.id);
      return { ...opt, id, ...(aliases.length ? { aliases } : { aliases: [] }) };
    });
    if (!groups.size) return survey;
    const fixed: Survey = { ...survey, options, updatedAt: Date.now() };
    await this.surveyRepo.save(fixed);
    await this.votesRepo.splitVotes(survey.id, groups);
    return fixed;
  }

  /**
   * Las fotos guardadas dentro de la encuesta (data:…) se pasan a contenido/foto__… y la encuesta
   * guarda solo el enlace /api/survey-photo. Así cada visita no descarga las fotos de todas las encuestas.
   */
  private async movePhotosOut(survey: Survey): Promise<Survey> {
    if (!survey.options.some((opt) => String(opt.imageUrl ?? '').startsWith('data:'))) return survey;
    const options: SurveyOption[] = [];
    for (const opt of survey.options) {
      const img = String(opt.imageUrl ?? '');
      options.push(img.startsWith('data:') ? { ...opt, imageUrl: await this.storePhoto(survey.id, opt.id, img) } : opt);
    }
    const moved: Survey = { ...survey, options, updatedAt: Date.now() };
    await this.surveyRepo.save(moved);
    return moved;
  }

  private async storePhoto(surveyId: string, optionId: string, dataUrl: string): Promise<string> {
    const id = `foto__${surveyId}__${optionId}`.replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 120);
    await setDoc(doc(this.db, 'contenido', id), { imageUrl: dataUrl, updatedAt: Date.now() });
    return `/api/survey-photo?id=${id}&v=${Date.now().toString(36)}`;
  }

  private freeOptionId(used: Set<string>): string {
    let n = used.size + 1;
    while (used.has(`opt-${n}`)) n += 1;
    return `opt-${n}`;
  }

  private async buildOptions(draft: SurveyDraft, previous?: Survey | null): Promise<SurveyOption[]> {
    const built: SurveyOption[] = [];
    // Ids ya ocupados (de esta encuesta y de su versión anterior) para no repetir nunca uno.
    const used = new Set<string>([
      ...draft.options.map((row) => row.id?.trim() ?? '').filter(Boolean),
      ...(previous?.options.map((opt) => opt.id) ?? []),
    ]);
    const taken = new Set<string>();
    for (let i = 0; i < draft.options.length; i += 1) {
      const row = draft.options[i]!;
      const label = row.label.trim();
      if (!label) continue;
      let imageUrl = row.imageUrl?.trim() || '';
      if (row.imageFile) {
        imageUrl = jpegToDataUrl(await this.media.prepareNewsImage(row.imageFile));
      }
      const pendingPhoto = imageUrl.startsWith('data:') ? imageUrl : '';
      let id = row.id?.trim() || '';
      if (!id || taken.has(id)) {
        id = !row.id?.trim() && !used.has(`opt-${i + 1}`) ? `opt-${i + 1}` : this.freeOptionId(used);
        used.add(id);
      }
      taken.add(id);
      const voteValue = row.voteValue?.trim();
      if (!voteValue) continue;
      if (!imageUrl) continue;
      if (pendingPhoto) imageUrl = await this.storePhoto(this.normalizeId(draft.id), id, pendingPhoto);
      const prev = previous?.options.find((opt) => opt.id === id);
      const aliases = new Set<string>([...(row.aliases ?? []), ...(prev?.aliases ?? [])]);
      if (prev?.label && prev.label !== label) aliases.add(prev.label);
      if (prev?.voteValue && prev.voteValue !== voteValue) aliases.add(prev.voteValue);
      aliases.delete(label);
      aliases.delete(voteValue);
      aliases.delete(id);
      built.push({
        id,
        label,
        voteValue,
        ...(aliases.size ? { aliases: [...aliases] } : {}),
        imageUrl,
        ...(row.party?.trim() ? { party: row.party.trim().toUpperCase() } : {}),
      });
    }
    return built;
  }

  private normalizeId(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9_-]+/g, '')
      .replace(/-+/g, '-')
      .slice(0, 64);
  }

  private localVoted(survey: Survey): boolean {
    return this.device.hasVoted(survey.id);
  }

  private refreshResultWatches(): void {
    const byId = new Map<string, Survey>();
    this.surveys().forEach((item) => byId.set(item.id, item));
    if (this.adminWatchStop) {
      this.adminSurveys().forEach((item) => byId.set(item.id, item));
    }
    this.resubscribeResults([...byId.values()]);
  }

  private resubscribeResults(surveys: Survey[]): void {
    this.resultStops.forEach((stop) => stop());
    this.resultStops = surveys.map((survey) =>
      this.votesRepo.watchResults(survey, (counts) => {
        this.publicCounts.update((current) => ({ ...current, [survey.id]: counts }));
      }),
    );
  }

  private bumpLocalCount(survey: Survey, opcion: string): void {
    const matched = survey.options.find((opt) => opt.id === opcion);
    const optionKey = matched?.id ?? opcion;
    this.publicCounts.update((current) => {
      const prev = current[survey.id];
      const counts = { ...(prev?.counts ?? {}) };
      counts[optionKey] = (counts[optionKey] ?? 0) + 1;
      const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
      return {
        ...current,
        [survey.id]: { surveyId: survey.id, total, counts },
      };
    });
  }

  private buildResult(survey: Survey, data?: SurveyResultCounts): SurveyResult {
    const raw = data?.counts ?? {};
    const options: SurveyOptionTally[] = survey.options
      .map((opt) => {
        const count = countForOption(opt, raw);
        return { label: opt.label, count, percent: 0 };
      })
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    const total = options.reduce((sum, item) => sum + item.count, 0);
    options.forEach((item) => {
      item.percent = total ? Math.round((item.count / total) * 1000) / 10 : 0;
    });
    return { surveyId: survey.id, total, options };
  }
}
