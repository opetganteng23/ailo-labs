# AILO Web - working rules

## TODO tracking (wajib)

All work on this project is tracked in [TODO.md](TODO.md) so progress survives a crash, power cut or new session.

- **Before starting** any task: read TODO.md, pick up whatever is marked `[~]` (in progress) first.
- **When starting** a task: mark it `[~]` and save the file.
- **When finishing** a task: mark it `[x]`, add a short note (what changed, commit hash, how it was verified) and save.
- **New work** (user request, QA finding, bug found while testing): add it to TODO.md before doing it.
- Never mark something `[x]` that wasn't verified (typecheck/lint/build at minimum; Playwright on live for UI work). If it was only partly verified, say so in the note.
- Keep TODO.md committed together with the code change it describes.

Legend: `[ ]` not started · `[~]` in progress · `[x]` done · `[!]` blocked / needs the user's decision.

## Deploy

- Commit to `main`, push, then on the server: `cd /home/ailolabs/apps/ailo && git checkout -- package-lock.json; ~/bin/redeploy-ailo`
- Commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

## Standing decisions (from the user)

- Colours follow the logo palette (teal #00809D, orange #F37121); font Poppins everywhere; no "→"/"←" arrow glyphs in text (the redesign draws its arrows as CSS/SVG shapes).
- Only lecturers (role `dosen`) and admins have accounts. Members have no login; lab bookings use the member card number.
- Public pages follow the 31 Dec 2026 redesign: every page has the full nav (this replaced the logo + Back header).
- Lecturer submissions (research, projects, news, profile) always go through admin review.

## Where the design lives

- Public site: `apps/backend/src/app/(site)` (routes), `src/site` (markup, CMS loaders, designed content in `curated/`), `public/site/css` and `public/site/js` (plain CSS and classic scripts, no bundler). Page data reaches the scripts as globals from `Shell`.
- Admin, lecturer and sign-in pages: `src/app/(app)`; the look is in `console.css` on top of `globals.css`.
- Four projects and the services with a designed page show `src/site/curated/*.json` instead of their editor content, until "Show the content below on the public page" is ticked in the admin.
- Public pages are English and Indonesian. Interface and designed text is in `apps/backend/src/site/i18n/pairs.json` (`[en, id]`, text with values in `patterns.ts`): add a pair when you add text to a public page. CMS-written text stays in its own language; mark React-rendered CMS text `data-no-t`.
