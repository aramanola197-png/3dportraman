const { cookieOptions, json } = require('./_auth');
module.exports = (req, res) => { if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' }); res.setHeader('Set-Cookie', cookieOptions(0)); return json(res, 200, { ok: true }); };
