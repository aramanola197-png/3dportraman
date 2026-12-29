const { safeEqual, issueCookie, json } = require('./_auth');
module.exports = (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return json(res, 500, { error: 'Admin is not configured. Set ADMIN_PASSWORD in Vercel environment variables.' });
  const password = String(req.body?.password || '');
  if (!password || !safeEqual(password, expected)) return json(res, 401, { error: 'Incorrect admin password.' });
  res.setHeader('Set-Cookie', issueCookie());
  return json(res, 200, { ok: true });
};
