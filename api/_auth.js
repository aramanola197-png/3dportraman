const crypto = require('crypto');
const COOKIE = 'raman_admin_session';
const MAX_AGE = 60 * 60 * 8;
function secret() { const value = process.env.ADMIN_SESSION_SECRET; if (!value || value.length < 32) throw new Error('ADMIN_SESSION_SECRET must be set to a random value of at least 32 characters.'); return value; }
function sign(value) { return crypto.createHmac('sha256', secret()).update(value).digest('base64url'); }
function safeEqual(a, b) { const aa = Buffer.from(String(a)); const bb = Buffer.from(String(b)); return aa.length === bb.length && crypto.timingSafeEqual(aa, bb); }
function cookieOptions(maxAge) { return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`; }
function issueCookie() { const payload = Buffer.from(JSON.stringify({ exp: Date.now() + MAX_AGE * 1000 })).toString('base64url'); return `${COOKIE}=${payload}.${sign(payload)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`; }
function validSession(req) { const raw = req.headers.cookie || ''; const item = raw.split(';').map(x => x.trim()).find(x => x.startsWith(`${COOKIE}=`)); if (!item) return false; const value = item.slice(COOKIE.length + 1); const [payload, signature] = value.split('.'); if (!payload || !signature || !safeEqual(sign(payload), signature)) return false; try { return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now(); } catch (_) { return false; } }
function json(res, status, body) { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.status(status).send(JSON.stringify(body)); }
module.exports = { COOKIE, MAX_AGE, sign, safeEqual, cookieOptions, issueCookie, validSession, json };
