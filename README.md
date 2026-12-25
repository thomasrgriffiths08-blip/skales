# The site

Static, hand-built, no dependencies. Every page is generated from a few data files by `tools/build.js`.

## Change something

| Want to… | Edit | Then |
|---|---|---|
| Rename the brand, change the domain, add the WhatsApp number or the Calendly link | `data/site.js` | `node tools/build.js` |
| Add a build | Build it against `../showcase/briefs/SPEC.md` (+ a per-build brief), then `node tools/ingest.js` — it validates the meta and copies it into `data/builds/` | `python3 tools/phones.py NN` (the phone still every tile uses) · `NODE_PATH=<terser+clean-css dir> node tools/demos.js` · `node tools/build.js && node tools/og.js` |
| Edit one of the original sixteen | `data/builds.js` | same as above |
| Add a note | `data/notes.js` — add an entry with `slug`, `date`, `title`, `summary`, `body` | `node tools/build.js && node tools/og.js` |
| Add or change a full app (CRM or interactive website) | `data/apps.js` holds its name, copy and pictures. Keep its readable source **outside this repo, which is public** | `VAULT_SRC=<folder of sources> NODE_PATH=<esbuild, terser, javascript-obfuscator, sharp> node tools/vault.js <slug>` seals it into `demos/<slug>/` (`vault.js` is kept out of this repo on purpose) · `node tools/build.js` · `node tools/og.js work-<slug>` |
| Add or change a visualiser page | `data/visualisers.js`: which app it runs, where its designer opens, the copy, the questions and the trades it links to. `tool` on the entry in `data/apps.js` marks an app as a visualiser | `node tools/build.js` · `node tools/og.js visualisers-<slug>` |
| Change who reaches the calendar | `CALL_RULES` at the top of `tools/pages/start.js`: which start dates and budgets are asked for a message first. Empty both lists and every owner gets the calendar | `node tools/build.js` |
| Change the guided path on the front page and `/ig/`: the questions, the five parts, what each scene says, the first line by where someone came from, and how to open the call | `data/path.js` | `node tools/build.js` |
| Change a trade's photos, choices or sample prices in the path | `data/yours.js`, photos in `assets/yours/` | `node tools/build.js` |
| Change how the path looks or moves, or the Mac, Windows, iPhone and Android looks | `assets/path.css` and `assets/path.js` | `node tools/build.js` |
| Send one business a link that opens as theirs | `https://skales.studio/?t=drive&n=Smith Drives&w=phone` (`t` is a trade in `data/yours.js`, `n` their name, `w` the part to start on: site, phone, book, chase or review) | nothing to build |
| See another machine's look | add `?os=win`, `mac`, `ios`, `ipad` or `android` | nothing to build |
| Change the showroom on `/work/` | `ROOM` and `PHONES` in `data/yours.js` | `node tools/build.js` |
| Change what a lead email says, or which phone numbers and emails are refused | `assets/lead.js` (used by the path, `/book/`, `/start/` and `/enquire/`). The background brief under each lead is `L.brief` in the same file | `node tools/build.js` |
| Change the page behind the Instagram link | `tools/pages/ig.js` (`/ig/`) | `node tools/build.js` |
| Change page copy or layout | `tools/pages/*.js` | `node tools/build.js` |
| Change the look | Colours and sizes are the tokens at the top of `assets/site.css`; the soft yellow desk behind every page, the menu bar and the buttons are `assets/glass.css` (loaded last on every page). The moving yellow on the front page is painted by `assets/wall.js` (its colours are `PAL`); every other page uses the stills `assets/wall/wall.webp` and `wall-p.webp`, so change both together. The rule: soft yellow behind, white windows on top, photos for colour, and one blue for the thing to press. No purple | `node tools/build.js` (it stamps the file versions) |
| Change the glass switches and pickers | `tools/controls/controls.jsx`, then rebuild `assets/controls.js` with the command at the top of that file. Built on Glisse (MIT); keep `assets/controls-licence.txt` beside it | `node tools/build.js` |

Then `git add -A && git commit -m "…" && git push`. Vercel deploys skales.studio from the `claude/see-it-work` branch.

## What the build writes

Every page (`index.html`, `crm/`, `visualisers/`, `live/<slug>/`, `ig/`, `start/`, `work/`, `work/<slug>/`, `what-i-do/`, `why/`, `book/`, `notes/`, `teardown.html`, `404.html`), plus `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, `manifest.webmanifest`, `humans.txt`, `assets/builds.js` and `tools/og-jobs.json` (the list `tools/og.js` renders into `og/`).

## The lanes

Every build belongs to a lane. Websites: **loud** (kinetic, type as image), **motion** (the page is the film), **quiet** (plain, calm, expensive), **direct** (conversion first, for trades). Tools: **broad** (any service business) or **specific** (one trade's day). The gallery, the Websites and Tools pages, the thumbnails, the footer and the case pages all group by lane, so a new build only needs the right `lane` in its JSON. New builds are also written to a brief first: see `../showcase/briefs/SPEC.md` and the per-build sheets there.

## The demos

`demos/<slug>/index.html` are minified, mangled, comment-stripped copies of the originals in `../showcase/`, locked so they only render when reached from this site. Never edit them by hand; edit the original and re-run `tools/demos.js`. The originals live in the private showcase repo.

The apps in `data/apps.js` are sealed instead: encrypted, tied to this site's address, and they only open inside a page of this site. `/live/<slug>/` is the full-screen version with a Skales bar on top; the address of a demo on its own sends people there. `vercel.json` stops other sites framing any page, and `.vercelignore` keeps `tools/` and `data/` off the live site. None of this can stop a screenshot, and nothing sent to a browser is impossible to recover, only far more work than building it.

## Rules baked in

- Every business, person, review and phone number in the demos is invented. Keep it that way.
- No prices on the site.
- No invented metrics, testimonials or client names anywhere.
- Everything must work with Reduce Motion on (the hero switch and the demos are content, not decoration).
- Check any page at 390px before pushing.

## Checking it before you push

```bash
python3 ~/.claude/skills/deslop/scripts/deslop_check.py .            # the 22-point ship check
python3 ~/.claude/skills/deslop/scripts/phone_check.py . / /work/ /book/   # a TRUE 390px viewport
```

The phone check exists because headless Chrome cannot render a layout viewport below about 500px: a `--window-size=390` screenshot is a crop of a 500px render, so it looks right while the real phone layout is untested. The script frames each page in a 390px same-origin iframe instead. `@media(pointer:coarse)` also never matches in headless, so tap-target rules are written by width as well.
