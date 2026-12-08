/** "QUINTANA ROO" → "Quintana Roo"; respeta siglas cortas como INE. */
export function labelCase(text: string): string {
  const small = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'e', 'en', 'el', 'a', 'of', 'the', 'and']);
  return String(text || '')
    .toLowerCase()
    .split(/(\s+|\/|\|)/)
    .map((w, i) => {
      if (!w.trim() || /^[\/|]$/.test(w)) return w;
      if (/^(ine|cdmx|pri|pan|prd|pvem|pt|mc|ia|qroo|sig)$/i.test(w)) return w.toUpperCase();
      if (i > 0 && small.has(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join('');
}

/** Hace cuánto se publicó algo, en corto: "hace 3 h", "hace 2 días", "12 nov". */
export function timeAgo(ms: number, lang: 'es' | 'en' = 'es'): string {
  const diff = Date.now() - ms;
  const min = Math.round(diff / 60000);
  const es = lang === 'es';
  if (min < 1) return es ? 'ahora' : 'now';
  if (min < 60) return es ? `hace ${min} min` : `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return es ? `hace ${h} h` : `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return es ? `hace ${d} ${d === 1 ? 'día' : 'días'}` : `${d} ${d === 1 ? 'day' : 'days'} ago`;
  return new Intl.DateTimeFormat(es ? 'es-MX' : 'en-US', { day: 'numeric', month: 'short' }).format(ms).replace('.', '');
}

/** Primer párrafo útil, recortado sin partir palabras. */
export function excerpt(text: string, max = 160): string {
  const first = String(text || '').split(/\n+/).find((p) => p.trim() && !/^(Foto|Photo):/i.test(p.trim())) ?? '';
  const clean = first.trim();
  return clean.length > max ? `${clean.slice(0, max).replace(/\s+\S*$/, '')}…` : clean;
}
