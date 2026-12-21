# The page engine: the weekly runbook

Each Monday a scheduled routine starts a fresh session and follows this file. The job is to find the searches Skales is missing, draft up to 10 pages that answer them, and open **one** pull request for Tom to approve. Tom is the editor. Nothing goes live without his merge.

Read `tools/search-profile.md` first. It holds the identity, the facts bank (the only claims a page may make), the voice, the target searches and the do-not-touch list. Where this file and the profile disagree, the profile wins. Hand edits by Tom win over both.

## 1. Collect

Gather what is available and say plainly in the PR which sources were missing.

**Free tools only.** Tom's rule (9 November 2026): the page engine and the weekly report use free tools. Never use a paid connector or spend credits on one (Ahrefs, Similarweb, Semrush, Firecrawl and the like), even when it is connected. The free sources, once Tom has set each one up:

| Source | What it gives the run |
|---|---|
| Google Search Console | Searches, impressions, clicks and position per page |
| Bing Webmaster Tools | The same for Bing, plus its free keyword research for search volumes |
| Google Analytics 4 | Visits by source, and each funnel step: check started, call clicked, call booked |
| Calendly | Booked calls. A booking from /start/ carries "Came from:" with its source |
| Google UK autocomplete and Google Trends | Demand for a trade or question when there is no volume data |
| WebSearch | The AI-assistant and competitor checks below |

Microsoft Clarity (free recordings and heatmaps) is for Tom to watch, not for the report: its export only covers the last few days.

- **Search Console** (once Tom has given access). Collect the queries with impressions where the site sits below position 8. Group them by page.
- **The /start check.** Collect the trades and problems people picked, from the lead home once it exists.
- **AI assistants.**
  - Ask each question in the profile's "AI-assistant questions" column with WebSearch.
  - Note whether the answer names Skales Studio, which sites it cites, and what those sites say that this site does not.
- **Competitors.**
  - WebSearch each primary search in the profile.
  - List the pages that rank for it which this site has no equivalent of.
  - Use categories, not names, apart from page builders and directories, as the profile says.

## 2. Decide

Score each gap on two things:

- **How close it is to a buyer.** A trade plus a service beats a general question.
- **How much the facts bank lets us say honestly.**

Drop a gap if any of these is true:

- It needs a claim the bank does not have. List it in the PR as a question for Tom instead.
- It would be a page for a town Tom does not work in.
- It is a one-word swap of an existing page.

Keep the top ten at most. Fewer is fine. A week with nothing worth adding opens no PR, and says so in the report.

## 3. Draft

Every page comes from a data file and an existing template, never hand-written HTML.

| Kind | Where it goes | Template |
|---|---|---|
| A new trade | `data/segments.js` | `tools/pages/segments.js` |
| A comparison | `data/compare.js` | `tools/pages/services.js` (comparePage) |
| A question | `data/faq.js` | `tools/pages/services.js` (faqHub) |
| A note | `data/notes.js` | `tools/pages/notes.js` |
| An automation | `data/automations.js` | `tools/pages/services.js` (autoPage) |

A new kind of page, such as a trade plus a service, needs a new template. Propose it in its own PR first and never mix it into a weekly batch.

Every page must have all of the following:

- A title of 60 characters or fewer.
- A description of 160 characters or fewer.
- One H1.
- Two sentences under the H1 that answer the page's question on their own.
- H2s written as the questions owners ask.
- Links to the matching demos and to its neighbours.
- One action at the end.

Use UK English. Use no prices, no promised results, and no invented numbers, clients or reviews. Demos and films are always labelled fictional.

## 4. Check

1. Run `node tools/build.js`. It must end with `check: 0 problems`. The build fails a page that is a near-copy of another (more than 55% the same five-word runs), and it also checks titles, descriptions, H1s, links, schema and the sitemap.
2. Run `node tools/og.mjs` to render the new share cards. It renders only the missing ones.
3. Run the `seo-geo-ai` skill's checker on the built site, and its citation test on each new page. For every new page, quote the passage an AI engine would cite. If no passage answers the page's question on its own, rewrite the page or drop it.
4. Check each new page at 390px and at 1440px. It must not overflow sideways and must have no console errors.

## 5. Open the pull request

- Branch: `engine/YYYY-MM-DD`, off `main`. If the site pages are not on `main` yet, use the newest open page branch and say so.
- One pull request, titled `Page engine: N pages for the week of D Month`.
- The body, in this order:
  1. A line per page: its address, the search it answers, why it exists (the gap and its source), and the passage an AI engine would quote.
  2. The pages that were considered and dropped, and why.
  3. Questions for Tom: facts the bank lacks that would unlock a page.
  4. The weekly report. Follow a visitor from reach to interest, intent, action and result, using whatever data exists, with one row per source: Instagram, LinkedIn, search, AI assistants and direct. With no data yet, say which sources are still missing. Never invent a number.
- End the PR body with the attribution lines the session's instructions give.

Never merge. Never touch the do-not-touch list. Never post anything outside the pull request.

## 6. Review old pages (from the fifth week)

Once Search Console data exists, check the pages that are 28 days old or more. List the ones earning no impressions in the PR, each with one suggestion: improve it, or fold it into a stronger page. Do not delete anything without Tom's word.

## Run history

Append one line per run: the date, the pages proposed, the pages merged, and the sources that were missing.

- 2026-10-08: engine set up. The first run is Monday 12 October. Search Console and the lead home are not connected yet.
- 2026-10-12: 8 pages proposed: six trades (tattoo studios, dog groomers, personal trainers, mobile mechanics, car valeting, driving instructors) and two comparisons (Google Business Profile, Facebook page), plus a Checkatrade question on /compare/directories/. Merged: none yet, as the site pages are still waiting to merge, so the run was based on the page-engine branch. Missing: Search Console, /start data and keyword volumes; the Ahrefs and Similarweb connectors failed to connect, so demand was read from Google UK autocomplete.
- 2026-10-19: 7 pages proposed, all trades: nail technicians, massage therapists, dog walkers and pet sitters, dog trainers, private tutors, chimney sweeps and handyman services. Run 1's 8 pages went live with the launch (PR #12, 12 October), so this run is based on `main`. Missing: Search Console, /start data and keyword volumes; the Ahrefs connector connected but returned "Insufficient plan", so demand was read from Google UK autocomplete again.
- 2026-10-26: 6 pages proposed, all trades: painters and decorators, window and door fitters, flooring and carpet fitters, carpet and upholstery cleaners, driveway and patio cleaners, and dance schools. Run 2's 7 pages are in PR #13, which has not merged yet, so this run is based on `claude/hero-builder`. Merged since last run: none. Missing: Search Console, /start data, keyword volumes and Google autocomplete. Firecrawl ran out of credits and Ahrefs returned "Insufficient plan", so demand was judged from web search: which UK agencies and booking-software makers have built pages aimed at each trade.
- 2026-11-02: 8 pages proposed, all trades: plasterers, drainage engineers, alarm and CCTV installers, solar panel installers, blinds and shutters, vets, opticians and wedding venues. Runs 2 and 3 are still waiting in PRs #13 and #18, so this run is based on `engine/2026-10-26`. Merged since last run: none. Missing: Search Console, /start data and keyword volumes (Ahrefs returned "Insufficient plan" again). Firecrawl credits were low, so Google UK autocomplete was used sparingly and demand was mostly judged from which UK agencies and trade bodies have built marketing pages aimed at each trade. Considered and dropped: scaffolders, appliance repair, air conditioning and phone repair.
- 2026-11-09: 6 pages proposed: five trades (chiropractors and osteopaths, counsellors and therapists, car body repair, dog day care and kennels, rubbish removal and clearance) and a Bark and MyBuilder question on /compare/directories/. Runs 2 to 4 and the full rebuild are still waiting to merge, so this run is based on `claude/rebuild`, the newest branch, which carries every earlier page. Merged since last run: none. Missing: Search Console, /start data and keyword volumes; demand was judged from which UK agencies and booking-software makers have built pages aimed at each trade. Considered and dropped: holiday lets and B&Bs, podiatrists, yoga and pilates studios, party hire. No old-page review yet, as there is no Search Console data.
- 2026-11-16: 6 pages proposed, all trades: heat pump installers, loft conversion specialists, damp proofing specialists, home care agencies, childminders and nurseries, and makeup artists. The site that is live on skales.studio since 15 November is `claude/see-it-work`, so this run is based on it, with run 5 (PR #20, not merged) merged in so its pages ride along. Merged since last run: none into `main`, but the rebuild and runs 1 to 4 are now live from `claude/see-it-work`. Missing: Search Console, Bing Webmaster, GA4, /start data and keyword volumes; Google UK autocomplete is blocked from this environment, and paid tools are off (free tools only since 9 November), so demand was judged from web search: which UK agencies and booking-software makers have built pages aimed at each trade. Calendly showed one booking in the week, Tom's own test from the Instagram bio, which proves the source tracking works. Considered and dropped: martial arts and boxing clubs (too close to gyms), swim schools (too close to dance schools), gardeners (too close to landscapers), mobile tyre fitters (too close to mobile mechanics). No old-page review yet, as there is no Search Console data.
- 2026-11-23: 7 pages proposed, all trades: escape rooms, padel and tennis clubs, bridal shops, caterers, interior designers, tilers, and holiday clubs and kids’ camps. The live site is still `claude/see-it-work`, and runs 5 and 6 (PRs #20 and #21) have not merged, so this run is based on `engine/2026-11-16`, which carries both and is kept in step with the live site. Merged since last run: none into `main`; the enquiry form and the new home headline went live from `claude/see-it-work`. Missing: Search Console, Bing Webmaster, GA4 and keyword volumes; Google UK autocomplete is still blocked here and paid tools stay off, so demand was judged from web search: which UK agencies and booking-software makers have built pages aimed at each trade. Calendly showed one new booking in the week, from /start/ via the Instagram bio. A web search for Skales Studio by name does not return the site yet. Considered and dropped: EV charger installers (covered by solar installers), florists (needs an online shop fact), cake makers (mostly home bakers), yoga and pilates studios, music teachers and catteries (too close to gyms, tutors and kennels), funeral directors (follow-up and review requests would be wrong there). No old-page review yet, as there is no Search Console data.
- 2026-11-30: 6 pages proposed: five trades (driveway and patio installers, riding schools and livery yards, soft play and party venues, bike shops and mobile bike mechanics, property surveyors) and one comparison (a call answering service against the AI receptionist, with a new row in the profile's target searches). The live site is still `claude/see-it-work`, where the AI calls page and the eight services went live on 24 November, and runs 5 to 7 (PRs #20 to #22) have not merged, so this run is based on `engine/2026-11-23`, which carries all three, with `claude/see-it-work` merged in. Merged since last run: none into `main`. Missing: Search Console, Bing Webmaster, GA4 and keyword volumes; Google UK autocomplete is still blocked here and paid tools stay off, so demand was judged from web search: which UK agencies, booking-software makers and answering-service articles target each trade and question. Calendly showed no new bookings in the week. A web search for Skales Studio by name still does not return the site. Considered and dropped: gas and boiler engineers (covered by plumbers), barbers (salons), photographers (videographers), carpenters and joiners (builders and joiners), fencing (landscapers and fencers), skip hire (too close to rubbish removal), takeaways (needs an online ordering fact), hearing clinics (too close to opticians). No old-page review yet, as there is no Search Console data.
- 2026-12-07: 6 pages proposed: five trades (lawn care and lawn treatment, hot tub servicing and repairs, caravan and motorhome servicing, fire extinguisher and fire alarm servicing, garage door installers and repairers) and one comparison (a booking app against a website with booking in your own name, with a new row in the profile's target searches). The live site is still `claude/see-it-work` and has not moved since 24 November, and runs 5 to 8 (PRs #20 to #23) have not merged, so this run is based on `engine/2026-11-30`, which carries all four. Merged since last run: none. Missing: Search Console, Bing Webmaster, GA4 and keyword volumes; paid tools stay off, so demand was judged from web search: which UK job-management and booking-software makers, directories (Checkatrade categories) and agencies target each trade, and which booking apps publish "do I need a website" articles. Calendly showed no bookings in the week. 99 generated files that changed only by date were reverted. Considered and dropped: gutter cleaning (covered by window cleaners), photographers (covered by film and photography), upholsterers and tailors (no evidence gathered this week), DJs and wedding entertainment (too close to film and photography). No old-page review yet, as there is no Search Console data.
- 2026-12-14: 5 pages proposed, all trades: TV aerial and satellite installers, oven cleaners, tailors and alterations, upholsterers, and chauffeur and executive car services. The live site is still `claude/see-it-work` and has not moved since 24 November, and runs 5 to 9 (PRs #20 to #24) have not merged, so this run is based on `engine/2026-12-07`, which carries all five. Merged since last run: none. Missing: Search Console, Bing Webmaster, GA4 and keyword volumes; paid tools stay off, so demand was judged from web search: which directories (Checkatrade, Which? Trusted Traders, MyBuilder, Housekeep, FreeIndex categories), booking-software makers and agencies target each trade. Calendly showed no bookings in the week. A web search for Skales Studio by name still does not return the site. 83 generated files that changed only by date were reverted. Considered and dropped: children's entertainers (too close to soft play and event companies), piano tuners (too little evidence of demand), FAQ additions on AI receptionists and ads (already answered on /faq/ and the service pages). No old-page review yet, as there is no Search Console data.
- 2026-12-21: 6 pages proposed, all trades: garden room builders, stairlift companies, stove and log burner installers, van and minibus hire, recording and rehearsal studios, and sign makers. The live site `claude/see-it-work` moved this week (the privacy notice for the Instagram messaging app, the new /data-deletion/ page and the WhatsApp step on /start/), and runs 5 to 10 (PRs #20 to #25) have not merged, so this run is based on `engine/2026-12-14`, which carries all six, with `claude/see-it-work` merged in and the generated files rebuilt. Merged since last run: none. Missing: Search Console, Bing Webmaster, GA4 and keyword volumes; paid tools stay off, so demand was judged from web search: which directories (Checkatrade, Bark, MyBuilder, MyJobQuote, Which? Trusted Traders, Yell, FreeIndex, the HETAS installer search) list each trade, and which booking and hire software makers (studio booking, van rental) target it. Calendly showed one booked call in the week, from the Instagram bio. A web search for Skales Studio by name still does not return the site. Date-only changes were reverted: 58 files after the merge and 58 after the new pages. Considered and dropped: nutritionists and dietitians (too close to physios and counsellors), wheelie bin cleaning (too close to window cleaning rounds), lash and brow technicians (too close to nail technicians and beauty clinics), electric gates (too close to garage doors). No old-page review yet, as there is no Search Console data.
