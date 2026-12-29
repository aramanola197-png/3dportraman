const { validSession, json } = require('./_auth');
const API = 'https://api.github.com';
const headers = () => ({ Accept: 'application/vnd.github+json', Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'X-GitHub-Api-Version': '2022-11-28' });
function config() { const { GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH = 'main' } = process.env; if (!process.env.GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) throw new Error('GitHub is not configured. Set GITHUB_TOKEN, GITHUB_OWNER and GITHUB_REPO in Vercel.'); return { owner: GITHUB_OWNER, repo: GITHUB_REPO, branch: GITHUB_BRANCH }; }
async function githubRead(c) { const url = `${API}/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/videos.json?ref=${encodeURIComponent(c.branch)}`; const r = await fetch(url, { headers: headers(), cache: 'no-store' }); const p = await r.json().catch(() => ({})); if (r.status === 404) return { data: { home: { featuredId: '', secondaryId: '' }, videos: [] }, sha: null }; if (!r.ok) throw new Error(p.message || `GitHub read failed (${r.status}).`); const bytes = Buffer.from(String(p.content || '').replace(/\s/g, ''), 'base64'); return { data: JSON.parse(bytes.toString('utf8')), sha: p.sha }; }
module.exports = async (req, res) => {
  if (!validSession(req)) return json(res, 401, { error: 'Please sign in again.' });
  try {
    const c = config();
    if (req.method === 'GET') { const result = await githubRead(c); return json(res, 200, result.data); }
    if (req.method === 'PUT') {
      const data = req.body;
      if (!data || !Array.isArray(data.videos) || !data.home) return json(res, 400, { error: 'Invalid video library data.' });
      if (data.videos.length > 500) return json(res, 400, { error: 'The library limit is 500 videos per save.' });
      const current = await githubRead(c);
      const content = Buffer.from(JSON.stringify(data, null, 2) + '\n', 'utf8').toString('base64');
      const body = { message: 'Update portfolio video library', content, branch: c.branch }; if (current.sha) body.sha = current.sha;
      const url = `${API}/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/videos.json`;
      const r = await fetch(url, { method: 'PUT', headers: { ...headers(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const p = await r.json().catch(() => ({})); if (!r.ok) throw new Error(p.message || `GitHub save failed (${r.status}).`);
      return json(res, 200, { ok: true, message: 'Saved to GitHub. Your portfolio will redeploy shortly.' });
    }
    return json(res, 405, { error: 'Method not allowed.' });
  } catch (error) { return json(res, 500, { error: error.message || 'Unexpected server error.' }); }
};
