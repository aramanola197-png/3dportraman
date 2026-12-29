# Raman Portfolio — Secure Video Manager Setup

## What changes
- Replace `index.html`, `README.md`, and the existing `adminxxx/` files with the versions in this package.
- Add `videos.json`, `videos.html`, `videos.css`, `videos.js`, and the root-level `api/` folder.
- Keep your existing `assets/`, favicon, app icons, and other original assets.
- `api/` must sit beside the root `index.html`, not inside `adminxxx/`.

## 1. Upload to GitHub
1. Back up the existing repository (Code → Download ZIP).
2. Create a branch named `secure-video-manager` from `main` for a safe test.
3. Open the repository root (the same level as the current `index.html`).
4. Choose Add file → Upload files. Upload the contents of this package, preserving folders.
5. Replace files when GitHub reports the same path; add the new files/folders. Do not delete `assets/` or other existing media.
6. Commit the changes to `secure-video-manager`.

## 2. Create a GitHub fine-grained token
1. Open https://github.com/settings/personal-access-tokens/new
2. Token name: `Raman Portfolio Video Manager`.
3. Resource owner: the account that owns the portfolio repository.
4. Repository access: `Only select repositories`; select the portfolio repository (confirm its exact name).
5. Repository permissions: `Contents` → `Read and write`. Leave other permissions at no access/default; Metadata read-only is automatic.
6. Generate and copy the token. Do not paste it into any website file or GitHub commit.

## 3. Add Vercel environment variables
1. Open Vercel Dashboard → your portfolio project → Settings → Environment Variables.
2. Add each variable below. For the first test, select Preview environment (and Production later when ready).
   - `GITHUB_TOKEN` = the fine-grained token copied above
   - `GITHUB_OWNER` = exact GitHub account/repository owner
   - `GITHUB_REPO` = exact repository name
   - `GITHUB_BRANCH` = `secure-video-manager` for branch preview; change to `main` after merging
   - `ADMIN_PASSWORD` = a unique, strong password (at least 16 characters)
   - `ADMIN_SESSION_SECRET` = random secret of at least 32 characters
3. Generate the session secret in Windows PowerShell with:
   `[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))`
4. Save all six variables. Never commit them to GitHub or put them in browser JavaScript.

## 4. Deploy and test
1. In Vercel, wait for the Preview Deployment for `secure-video-manager` to finish. If environment variables were added after deployment started, redeploy so the functions receive them.
2. Open the preview URL followed by `/adminxxx/`.
3. Enter the `ADMIN_PASSWORD` value (not the GitHub token). The page should sign in and load the library.
4. If the library is empty, one blank video-entry card should appear after successful sign-in. Use `Add more videos` for additional cards.
5. Test saving one draft or a real Drive link, then check the GitHub branch's `videos.json`.
6. Test the public preview page and homepage before merging the branch into `main`.
7. After merging, set `GITHUB_BRANCH=main` in Vercel Production environment and redeploy.

## 5. Google Drive links
For each video, set Drive sharing to `Anyone with the link` → `Viewer`, then paste the full share URL into the admin form.

## Security
The GitHub token stays in Vercel server-side environment variables. The admin page uses the separate `ADMIN_PASSWORD` and an HTTP-only session cookie. Do not share either secret. The admin URL is not a substitute for a strong password.

## Important
The `/api` folder relies on Vercel's serverless-function support. This setup will not work on a static-only host that does not run the included Node.js functions.
