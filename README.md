# Raman — 3D Motion Designer & AI Video Creator

A static portfolio. There is no build step, framework, database, or package installation required.

## Files added or changed

- `index.html` — existing home page, with the Work grid now populated from `videos.json`.
- `videos.json` — the single source of truth for every video, category, gallery order, and the two home-page picks.
- `videos.html` — the full video collection page.
- `videos.css` — styling for the video collection page and shared Drive preview modal.
- `videos.js` — loads the JSON, builds the homepage cards, category filters, lazy/infinite gallery batches, and Google Drive preview modal.
- `adminxxx/index.html`, `adminxxx/admin.css`, `adminxxx/admin.js` — optional GitHub-connected video manager at `/adminxxx/`.

The original visual sections, hero, About, Services, Process, approvals, Contact, footer, logo files, and social/contact links are retained. The Work section no longer sends visitors to X posts.

## Easiest workflow: use the manager page

1. Open `https://YOUR-SITE/adminxxx/` after deploying the updated project.
2. Enter your GitHub account name in **GitHub owner**. The repository name is prefilled as `3dportraman`; change it only if your actual repository has a different name. Branch is normally `main`.
3. Create a **fine-grained personal access token** in GitHub. Choose **Only select repositories**, select this portfolio repository, and set **Repository permissions → Contents → Read and write**. No other permissions are needed. Give it an expiry date.
4. Paste the token into the password field and select **Connect & load videos**.
5. Paste the Google Drive share link for each video. Use **＋ Add more videos** to add as many entries as you need. Use ↑ and ↓ to set the order.
6. Choose the homepage **featured** video and **second** video. The third home-page card is always the See more card.
7. Select **Save changes to GitHub**. This commits the updated `videos.json`. If Vercel is connected to this GitHub repository, it should automatically deploy the commit.

The token is never included in the project files and this page does not save it in local storage. It is sent directly from your browser to GitHub's API. Do not share the token. Revoke it in GitHub if it is exposed. The `/adminxxx/` page is not a private authentication system; the GitHub token is the write permission check.

## Google Drive sharing settings

For every video:

1. Upload the final video to Google Drive.
2. Open **Share** → **General access**.
3. Change it to **Anyone with the link** and set the role to **Viewer**.
4. Copy the share link and paste the complete URL into the manager's Drive link field.

The site converts common Drive share links such as `https://drive.google.com/file/d/FILE_ID/view?usp=sharing` into the embedded preview URL. Cards use Google's generated Drive thumbnail automatically. If you prefer a different thumbnail, optionally paste a public HTTPS image URL into the thumbnail field.

Important: use a link to an individual video file, not a Drive folder. Google Drive must be allowed to preview the video. Large or unsupported files may take time for Drive to process before a preview appears.

## Direct GitHub editing (alternative)

If you prefer not to use `/adminxxx/`, edit the root `videos.json` file directly. It contains the current five project titles as drafts. Paste a Drive share link into each corresponding `driveUrl` value. A draft with an empty `driveUrl` stays hidden from the public site.

Example video entry:

```json
{
  "id": "new-product-film",
  "title": "New Product Film",
  "description": "A short description of what the video explains.",
  "category": "motion",
  "driveUrl": "https://drive.google.com/file/d/FILE_ID/view?usp=sharing",
  "poster": ""
}
```

Allowed categories are:

- `motion` — Motion Design
- `walkthrough` — Walkthrough
- `ai-ad` — AI Ad

Add another object inside the `videos` array. Keep commas between objects and use unique IDs. The order of objects in the array controls the order on the full videos page. To remove a video, delete its full object (or clear its `driveUrl` to unpublish it). The `home.featuredId` and `home.secondaryId` fields choose the two videos shown on the homepage.

## Homepage layout

- First card: large featured video, controlled by `home.featuredId`.
- Second card: selected smaller video, controlled by `home.secondaryId`.
- Third card: See more, linking to `videos.html`.

The See more card uses the same grid width as the second card and has a bright hover state and circular arrow.

## Hosting

The project is static and works on Vercel or GitHub Pages. Keep the original `assets/` folder and all root files. The admin manager writes to the repository branch you select. When your Vercel project is connected to that GitHub repository, the new commit triggers its normal deployment process.

If you use GitHub Pages from a repository subfolder, the site still uses relative file paths. If deploying to a custom domain or Vercel, keep `videos.json`, `videos.js`, `videos.html`, and `videos.css` at the project root.
