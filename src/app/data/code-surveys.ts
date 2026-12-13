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
    shortLabel: L('Nuevo León 2027'),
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
  {
    id: 'nuevo-leon-2027-gobernador',
    active: true,
    showInNav: false,
    sortOrder: 0,
    shortLabel: L('Nuevo León: gubernatura'),
    city: NL,
    title: L('Nuevo León 2027: gubernatura', 'Nuevo León 2027: governorship'),
    question: L(
      '¿Quién te gustaría que fuera el próximo Gobernador de Nuevo León?',
      'Who would you like to be the next Governor of Nuevo León?',
    ),
    updatedAt: created,
    options: [
      { id: 'adrian-de-la-garza', label: 'Adrián de la Garza', party: 'PRI-PAN', imageUrl: '/assets/encuestas/nuevo-leon/candidato-1.jpg' },
      { id: 'mariana-rodriguez', label: 'Mariana Rodríguez', party: 'MC', imageUrl: '/assets/encuestas/nuevo-leon/candidato-2.jpg' },
      { id: 'clara-luz-flores', label: 'Clara Luz Flores', party: 'MORENA', imageUrl: '/assets/encuestas/nuevo-leon/candidato-3.jpg' },
      { id: 'jesus-elizondo-salazar', label: 'Jesús Elizondo Salazar', party: 'PT', imageUrl: '/assets/encuestas/nuevo-leon/candidato-4.jpg' },
      { id: 'waldo-fernandez', label: 'Waldo Fernández', party: 'PVEM', imageUrl: '/assets/encuestas/nuevo-leon/candidato-5.jpg' },
    ],
  },
];

/**
 * Varias preguntas en un solo enlace: /encuesta/<clave> muestra una tras otra.
 * Ej.: muestra.mx/encuesta/nuevo-leon-2027
 */
export const SURVEY_FLOWS: Record<string, string[]> = {
  'nuevo-leon-2027': ['nuevo-leon-2027-problema', 'nuevo-leon-2027-gobernador'],
};

/** Enlace público de una encuesta: si es parte de un enlace con varias preguntas, usa ese. */
export function surveyLinkId(id: string): string {
  for (const [key, ids] of Object.entries(SURVEY_FLOWS)) if (ids.includes(id)) return key;
  return id;
}
