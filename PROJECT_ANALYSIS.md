# Portfolio project analysis and change map

## What was in the uploaded ZIP

The supplied archive contained one static website folder, `3dportraman-main/`, with nine original entries: `README.md`, `index.html`, three PNG brand/icon assets, and the `assets/` folder containing the two R logo images. The main page is a single 390-line HTML file (29,886 bytes) with all styling and JavaScript embedded; there is no React/Vue app, build pipeline, package manifest, database, or backend.

The supplied browser recording is about 21 seconds at 1376 × 772. It shows the same dark charcoal/orange/cyan motion-led visual system as the source: animated hero orb, selected work grid, About section, five service cards, four process cards, approval links, and contact footer. The supplied recording confirms the page's layout and visual treatment; it does not reveal any additional source files or backend.

## Original `index.html` structure

- Lines 1–23: document metadata, page title/description, favicon, Open Graph/Twitter previews, Google Fonts connection.
- Lines 24–220: all CSS. It defines the design tokens and reset; grain/cursor effects; navigation/buttons; animated hero; marquee; section typography; Work card grid and hover effects; About/brand mark; Services/cube animation; Process/approval cards; Contact/footer; reveal and reduced-motion behaviours.
- Lines 221 onward: the page body. It includes the inline SVG icon symbols, cursor glow, fixed navigation, hero copy and statistics, and marquee.
- Original Work section: five cards with outbound `x.com` post links. Their thumbnail images first attempted local `assets/work-*.jpg` files and then X-hosted image URLs. Those five JPG files were referenced in the HTML/README but were not included in the ZIP.
- Remaining body: About, Services, Process, approved-project links, Contact, and footer. The social/contact X links are separate from the Work cards and are intentionally preserved.
- Final script: local-to-remote thumbnail fallback, animated 3D particle orb, cursor glow, IntersectionObserver reveal, and pointer tilt.

## Main issue found

The Work cards were hard-coded directly in `index.html`. Each card's outer link went to an X post, so adding/removing/reordering a video required editing the HTML. There was no reusable video inventory, no video player, no gallery page, no category filter, and no editing interface. A public static site also cannot safely persist a form submission on its own; doing that requires a backend or a trusted write API.

## Implemented architecture

`videos.json` is now the single content source. Each record has `id`, `title`, `description`, `category`, `driveUrl`, and optional `poster`. Empty Drive URLs are drafts and are not rendered publicly. The five project names/descriptions from the original Work cards are preserved as draft records, but their old X destinations are not carried over.

`videos.js` validates the Drive file URL, extracts the file ID, creates the Google Drive `/preview` iframe URL, and asks Drive for a thumbnail. It renders the two chosen homepage videos, the See more card, and the full gallery. The gallery filters Motion Design, Walkthrough, and AI Ad videos and progressively appends cards in batches as the visitor scrolls. The actual order is the order of entries in the JSON array.

`videos.html` is the new public collection page. Clicking a card opens a responsive modal with the Google Drive embedded preview. The player is loaded only when a visitor clicks a card, so the page does not load a large iframe for every video at once.

`adminxxx/index.html` is the requested add-more form. It adds multiple entries, deletes entries, moves them up/down, sets the two home-page picks, and commits `videos.json` to GitHub using the GitHub Contents API. It uses a fine-grained token supplied by the site owner in the browser, scoped to the one repository with Contents read/write. The token is not embedded in the project or stored in localStorage. The form is not a server-side login system; the token is the authorization boundary.

## Exact home-page Work behaviour

1. The large featured card is selected by `home.featuredId`.
2. The second video card is selected by `home.secondaryId`.
3. The third card is always See more and links to `videos.html`.
4. The See more card uses the same grid span as the second card, has a circular right-arrow, and brightens on hover.
5. X destinations have been removed from the Work section. Existing X social/contact links and approved-project links elsewhere remain unchanged.

## Files to upload to GitHub

**Replace:**
- `index.html`
- `README.md`

**Add at the project root:**
- `videos.json`
- `videos.html`
- `videos.css`
- `videos.js`

**Add folder and files:**
- `adminxxx/index.html`
- `adminxxx/admin.css`
- `adminxxx/admin.js`

**Keep unchanged:**
- `assets/logo-r.png`
- `assets/logo-r-160.png`
- `favicon.png`
- `apple-touch-icon.png`
- `og.png`

Do not delete or rename the original logo/icon assets.

## Before your first public update

The five starter items have blank `driveUrl` values because no Google Drive links were included in the uploaded project. They remain drafts until you paste their actual Drive share links. Set each Drive file's general access to **Anyone with the link — Viewer**. After you save the manager form, the GitHub commit is created; a connected Vercel project then runs its normal deployment. Google Drive preview availability can depend on Drive's processing status and sharing permission.

## Validation performed

- Confirmed all original files were copied into the final project.
- Confirmed no `x.com` URL remains in the Work card markup; social/contact X links outside Work remain unchanged.
- Parsed `videos.json` as valid JSON.
- Checked JavaScript syntax for `videos.js` and `adminxxx/admin.js` with Node.js.
- Checked all local links and script/style paths in the new pages resolve to files in the project.
