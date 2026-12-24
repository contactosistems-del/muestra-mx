// Sirve desde muestra.mx las fotos de Wikimedia usadas en notas editoriales,
// porque Facebook/WhatsApp/X a veces no pueden leerlas directo de Wikimedia.
const ALLOWED = /^https:\/\/(upload\.wikimedia\.org|commons\.wikimedia\.org)\//;
const FALLBACK = '/assets/brand/og-default.jpg';

module.exports = async (req, res) => {
  const url = String(req.query.u || '');
  if (!ALLOWED.test(url)) {
    res.statusCode = 302; res.setHeader('Location', FALLBACK); return res.end();
  }
  try {
    const r = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'MuestraMX/1.0 (https://muestra.mx; contacto@muestra.mx)' } });
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !type.startsWith('image/')) throw new Error('bad ' + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    res.statusCode = 200;
    res.setHeader('Content-Type', type);
    res.setHeader('Content-Length', String(buf.length));
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=2592000, immutable');
    return res.end(buf);
  } catch (e) {
    res.statusCode = 302; res.setHeader('Location', FALLBACK); return res.end();
  }
};
