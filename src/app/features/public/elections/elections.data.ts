/**
 * Datos de la sección Elecciones 2027.
 * Para sumar un estado: agrega su línea en CARGOS con las cifras oficiales.
 */

export type OfficeKey = 'gub' | 'dmr' | 'drp' | 'pm' | 'alc' | 'sin' | 'reg' | 'con' | 'cog';

export const OFFICES: Record<OfficeKey, { es: string; esOne: string; en: string }> = {
  gub: { es: 'Gubernatura', esOne: 'Gubernatura', en: 'Governor' },
  dmr: { es: 'Diputaciones de mayoría', esOne: 'Diputación de mayoría', en: 'District deputies' },
  drp: { es: 'Diputaciones plurinominales', esOne: 'Diputación plurinominal', en: 'Proportional deputies' },
  pm: { es: 'Presidencias municipales', esOne: 'Presidencia municipal', en: 'Mayors' },
  alc: { es: 'Alcaldías', esOne: 'Alcaldía', en: 'Borough mayors' },
  sin: { es: 'Sindicaturas', esOne: 'Sindicatura', en: 'Trustees' },
  reg: { es: 'Regidurías', esOne: 'Regiduría', en: 'Councilors' },
  con: { es: 'Concejalías', esOne: 'Concejalía', en: 'Borough councilors' },
  cog: { es: 'Cuarto orden de gobierno', esOne: 'Cuarto orden de gobierno', en: 'Local boards' },
};

/** Columnas de la tabla comparativa (las de CDMX se suman a su equivalente). */
export const TABLE_COLS: { key: OfficeKey; es: string; en: string }[] = [
  { key: 'dmr', es: 'Dip. mayoría', en: 'District dep.' },
  { key: 'drp', es: 'Dip. pluri', en: 'Prop. dep.' },
  { key: 'pm', es: 'Presid. mun.', en: 'Mayors' },
  { key: 'sin', es: 'Sindicaturas', en: 'Trustees' },
  { key: 'reg', es: 'Regidurías', en: 'Councilors' },
];

/** Mapa de mosaicos: cada estado en una celda (col, fila) que respeta su posición aproximada. */
export const STATES: { code: string; name: string; col: number; row: number }[] = [
  { code: 'BC', name: 'Baja California', col: 0, row: 0 },
  { code: 'SON', name: 'Sonora', col: 1, row: 0 },
  { code: 'CHIH', name: 'Chihuahua', col: 2, row: 0 },
  { code: 'COAH', name: 'Coahuila', col: 3, row: 0 },
  { code: 'NL', name: 'Nuevo León', col: 4, row: 0 },
  { code: 'BCS', name: 'Baja California Sur', col: 0, row: 1 },
  { code: 'SIN', name: 'Sinaloa', col: 1, row: 1 },
  { code: 'DGO', name: 'Durango', col: 2, row: 1 },
  { code: 'ZAC', name: 'Zacatecas', col: 3, row: 1 },
  { code: 'SLP', name: 'San Luis Potosí', col: 4, row: 1 },
  { code: 'TAMS', name: 'Tamaulipas', col: 5, row: 1 },
  { code: 'NAY', name: 'Nayarit', col: 1, row: 2 },
  { code: 'JAL', name: 'Jalisco', col: 2, row: 2 },
  { code: 'AGS', name: 'Aguascalientes', col: 3, row: 2 },
  { code: 'GTO', name: 'Guanajuato', col: 4, row: 2 },
  { code: 'QRO', name: 'Querétaro', col: 5, row: 2 },
  { code: 'HGO', name: 'Hidalgo', col: 6, row: 2 },
  { code: 'VER', name: 'Veracruz', col: 7, row: 2 },
  { code: 'YUC', name: 'Yucatán', col: 9, row: 2 },
  { code: 'COL', name: 'Colima', col: 2, row: 3 },
  { code: 'MICH', name: 'Michoacán', col: 3, row: 3 },
  { code: 'MEX', name: 'Estado de México', col: 4, row: 3 },
  { code: 'CDMX', name: 'Ciudad de México', col: 5, row: 3 },
  { code: 'TLAX', name: 'Tlaxcala', col: 6, row: 3 },
  { code: 'PUE', name: 'Puebla', col: 7, row: 3 },
  { code: 'TAB', name: 'Tabasco', col: 8, row: 3 },
  { code: 'CAMP', name: 'Campeche', col: 9, row: 3 },
  { code: 'QROO', name: 'Quintana Roo', col: 10, row: 3 },
  { code: 'GRO', name: 'Guerrero', col: 4, row: 4 },
  { code: 'MOR', name: 'Morelos', col: 5, row: 4 },
  { code: 'OAX', name: 'Oaxaca', col: 6, row: 4 },
  { code: 'CHIS', name: 'Chiapas', col: 7, row: 4 },
];

/** Cargos locales a elegir por estado (calendario 2026–2027 de las autoridades electorales). */
export const CARGOS: Record<string, Partial<Record<OfficeKey, number>>> = {
  AGS: { gub: 1, dmr: 18, drp: 9, pm: 11, sin: 11, reg: 87 },
  BC: { gub: 1, dmr: 17, drp: 8, pm: 7, sin: 7, reg: 83 },
  BCS: { gub: 1, dmr: 16, drp: 5, pm: 5, sin: 5, reg: 48 },
  CAMP: { gub: 1, dmr: 21, drp: 14, pm: 13, sin: 28, reg: 110, cog: 138 },
  CHIS: { dmr: 24, drp: 16, pm: 123, sin: 123, reg: 875 },
  CHIH: { gub: 1, dmr: 22, drp: 11, pm: 67, sin: 67, reg: 678 },
  CDMX: { dmr: 34, drp: 32, alc: 16, con: 204 },
  COAH: { pm: 38, sin: 76, reg: 442 },
  COL: { gub: 1, dmr: 16, drp: 9, pm: 10, sin: 10, reg: 94 },
  DGO: { dmr: 15, drp: 10 },
  GTO: { dmr: 22, drp: 14, pm: 46, sin: 46, reg: 418 },
  GRO: { gub: 1, dmr: 28, drp: 18, pm: 83, sin: 83, reg: 593 },
};

/** Cifras nacionales del Proceso Electoral 2026–2027 (INE). */
export const NATIONAL = [
  { n: 19609, es: 'cargos locales en disputa', en: 'local offices at stake', lead: true },
  { n: 500, es: 'diputaciones federales', en: 'federal deputies' },
  { n: 17, es: 'gubernaturas', en: 'governorships' },
  { n: 1098, es: 'diputaciones locales', en: 'state deputies' },
  { n: 1802, es: 'presidencias municipales', en: 'mayoralties' },
  { n: 14365, es: 'regidurías', en: 'councilors' },
];

export interface Milestone {
  es: string;
  en: string;
  from: number;
  to?: number;
  main?: boolean;
}

const d = (y: number, m: number, day: number) => Date.UTC(y, m - 1, day, 12);

export const MILESTONES: Milestone[] = [
  { es: 'Se aprueba el calendario', en: 'Calendar approved', from: d(2026, 7, 30) },
  { es: 'Precampañas', en: 'Primaries', from: d(2027, 1, 4), to: d(2027, 2, 12) },
  { es: 'Campañas', en: 'Campaigns', from: d(2027, 4, 4), to: d(2027, 6, 2) },
  { es: 'Jornada electoral', en: 'Election day', from: d(2027, 6, 6), main: true },
  { es: 'Cómputos distritales', en: 'District counts', from: d(2027, 6, 9) },
  { es: 'Cómputo plurinominal', en: 'Proportional count', from: d(2027, 6, 13) },
];

export const ELECTION_DAY = Date.UTC(2027, 5, 6, 14);
