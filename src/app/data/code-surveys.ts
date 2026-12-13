import type { Survey } from '../domain/models';

/**
 * Encuestas definidas en el código (no viven en la colección `encuestas`).
 * Los votos y resultados se guardan igual que las demás (votos / resultados_encuestas).
 * Para retirarlas, pon `active: false`.
 */
const L = (es: string, en: string = es) => ({ es, en });
const NL = L('Nuevo León');
const created = Date.UTC(2026, 11, 12);

export const CODE_SURVEYS: Survey[] = [
  {
    id: 'nuevo-leon-2027-problema',
    active: true,
    showInNav: true,
    sortOrder: 1,
    shortLabel: L('Nuevo León: problema'),
    city: NL,
    title: L('Nuevo León: el principal problema', 'Nuevo León: the main problem'),
    question: L(
      '¿Cuál consideras que es el principal problema de Nuevo León?',
      'What do you consider the main problem in Nuevo León?',
    ),
    updatedAt: created,
    options: [
      { id: 'inseguridad', label: 'Inseguridad y violencia' },
      { id: 'corrupcion', label: 'Corrupción y mal gobierno' },
      { id: 'movilidad', label: 'Movilidad y transporte público' },
      { id: 'baches', label: 'Calles en mal estado (baches)' },
      { id: 'economia', label: 'Economía y empleo' },
      { id: 'agua-ambiente', label: 'Agua y medio ambiente' },
      { id: 'servicios', label: 'Servicios públicos' },
    ],
  },
];
