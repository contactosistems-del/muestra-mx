/** Colores de partidos y coaliciones para etiquetas y barras de resultados. */
const PARTY_COLORS: Record<string, string> = {
  MORENA: '#A6192E',
  PVEM: '#00A650',
  VERDE: '#00A650',
  PT: '#D2001F',
  PAN: '#00519E',
  PRI: '#E30613',
  PRD: '#E5B800',
  MC: '#FF6A00',
  SOMOS: '#E6007E',
  'MOVIMIENTO CIUDADANO': '#FF6A00',
  INDEPENDIENTE: '#6B7280',
};

export const PARTY_NAMES = ['MORENA', 'PVEM', 'PT', 'PAN', 'PRI', 'PRD', 'MC', 'INDEPENDIENTE'];

const BRAND = '#E4103E';

export function partyColor(party?: string | null): string {
  const key = String(party ?? '').trim().toUpperCase();
  if (!key) return BRAND;
  if (PARTY_COLORS[key]) return PARTY_COLORS[key];
  // Coaliciones tipo "MORENA-PT-PVEM": usa el primer partido conocido.
  const first = key.split(/[\s\-/,+]+/).find((k) => PARTY_COLORS[k]);
  return first ? PARTY_COLORS[first] : BRAND;
}

/** Color con transparencia (para el fondo de la etiqueta). */
export function partyTint(party?: string | null, alpha = 0.12): string {
  const hex = partyColor(party).replace('#', '');
  const n = parseInt(hex, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** Fondo para la tarjeta del candidato: color del partido, o franjas si es coalición (p. ej. PRI-PAN). */
export function partyBackground(party?: string | null): string {
  const keys = String(party ?? '')
    .trim()
    .toUpperCase()
    .split(/[\s\-/,+]+/)
    .filter((k) => PARTY_COLORS[k]);
  if (!keys.length) return '';
  if (keys.length === 1) return PARTY_COLORS[keys[0]];
  const step = 100 / keys.length;
  const stops = keys.map((k, i) => `${PARTY_COLORS[k]} ${i * step}% ${(i + 1) * step}%`).join(', ');
  return `linear-gradient(90deg, ${stops})`;
}
