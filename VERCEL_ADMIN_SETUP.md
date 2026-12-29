# Secure Video Manager Setup (Vercel)

This version removes the GitHub token from the browser. The token is stored only as a Vercel server-side environment variable. The admin page uses a password login and an HttpOnly, Secure, SameSite session cookie (8-hour session).

## 1. GitHub token
Create a fine-grained personal access token at https://github.com/settings/personal-access-tokens/new
- Resource owner: the account that owns the portfolio repository.
- Repository access: Only select repositories → select `3dportraman`.
- Repository permissions: Contents → Read and write.
- No other permissions are needed.
Copy the token once. Never put it in any website file or commit it to GitHub.

## 2. Add Vercel environment variables
In Vercel Dashboard → portfolio project → Settings → Environment Variables, add these variables. Apply them to Production (and Preview too if you want to test the admin page on preview deployments).

- `GITHUB_TOKEN` = the fine-grained token you created.
- `GITHUB_OWNER` = your exact GitHub username / repository owner.
- `GITHUB_REPO` = `3dportraman` (or the exact repository name).
- `GITHUB_BRANCH` = `main`.
- `ADMIN_PASSWORD` = create a long, unique password used only for this admin page (at least 16 characters recommended).
- `ADMIN_SESSION_SECRET` = a random secret of at least 32 characters. Generate one in PowerShell with: `[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))`

Do not share these values or put them in GitHub. Vercel encrypts environment variables at rest. After adding/changing variables, redeploy the project so the serverless functions receive them.

## 3. Deploy the files
Upload/commit the updated `adminxxx` folder and the new root-level `api` folder to the repository. The `api` folder must be at the repository root, beside `index.html`, not inside `adminxxx` or `assets`.

Expected additions:
- `api/_auth.js`
- `api/admin-login.js`
- `api/admin-logout.js`
- `api/videos.js`

## 4. Use the manager
Visit `https://YOUR-DOMAIN/adminxxx/`, enter the `ADMIN_PASSWORD`, and sign in. The page automatically loads `videos.json`. Add/reorder/delete entries and save. The server uses `GITHUB_TOKEN` to commit `videos.json` to the configured repository/branch.

## Notes
- Session lasts up to 8 hours; sign out when finished.
- The GitHub token is never delivered to browser JavaScript.
- The admin page requires the Vercel deployment because `/api/*` are Vercel serverless functions; it will not work by opening the HTML file locally or on a static host without compatible functions.
- Google Drive files must be shared as Anyone with the link → Viewer for visitors to preview them.
- Keep a backup of `videos.json` before first production save.
