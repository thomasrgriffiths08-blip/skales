/* Static site generator. `node tools/build.js` writes every page, the sitemap, robots, llms.txt,
   the manifest, the client-side build data and the OG job list. Add a build to data/builds.js
   or a note to data/notes.js and run it again. Zero dependencies. */
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const { site, builds } = L;
const ROOT = path.resolve(__dirname, '..');
const notes = require('../data/notes.js');
const why = require('./pages/why.js');
const SVC = require('./pages/services.js');
const SEG = require('./pages/segments.js');
const mods = [require('./pages/home.js'), require('./pages/apps.js'), require('./pages/visualisers.js'), require('./pages/ig.js'), require('./pages/work.js'), SVC, SEG, why, require('./pages/book.js'), require('./pages/notes.js'), require('./pages/misc.js'), require('./pages/case.js'), require('./pages/start.js'), require('./pages/enquire.js'), require('./pages/try.js'), require('./pages/legal.js'), require('./pages/seo.js'), require('./pages/ai.js')];

const write = (rel, content) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content); };
const baseFor = url => { const depth = url.replace(/^\//, '').split('/').filter(Boolean).length - (url.endsWith('/') ? 0 : 1); return depth > 0 ? '../'.repeat(depth) : ''; };

const pages = mods.flatMap(m => m.pages);
const sitemap = [], ogJobs = [];
for (const p of pages){
  const b = baseFor(p.url);
  const html = p.render(b);
  const file = p.url.endsWith('/') ? p.url + 'index.html' : p.url;
  write(file, html);
  if (p.sitemap !== false && !p.noindex) sitemap.push({ loc: L.abs(p.url), priority: p.priority || 0.5, changefreq: p.changefreq || 'monthly' });
  if (p.meta) ogJobs.push(p.meta);
}

/* the trades the builder can make a draft for — colours resolved through the same contrast maths as the builds */
const trades = require('../data/trades.js').map(t => Object.assign({}, t, L.world(t.c)));
write('assets/trades.js', `/* generated from data/trades.js — do not edit by hand */\nwindow.TRADES=${JSON.stringify(trades.filter(t => t.builder !== false).map(t => ({ key: t.key, label: t.label, c: t.c, cInk: t.cInk, cText: t.cText, demo: t.demo, word: t.word, plural: t.plural, photo: t.photo, pos: t.pos, pos2: t.pos2, font: t.font, head: t.head, sub: t.sub, creds: t.creds, services: t.services, prices: t.prices, kw: t.kw, job: t.job, dep: t.dep, times: t.times, faq: t.faq, cta: t.cta })))};`);

/* client-side data: only what the wall needs (no long copy) */
const SHOWS = require('../data/shows.js');
write('assets/builds.js', `/* generated from data/builds.js — do not edit by hand */\nwindow.LANES=${JSON.stringify(Object.fromEntries(Object.entries(L.LANES).map(([k, v]) => [k, { name: v.name, kindWord: v.kindWord, kind: v.kind }])))};\nwindow.BUILDS=${JSON.stringify(builds.map(x => ({ n: x.n, slug: x.slug, kind: x.kind, lane: x.lane, trade: x.trade, mobile: !!x.mobile, group: x.group, name: x.name, biz: x.biz, c: x.c, sheet: x.sheet, cInk: x.cInk, cText: x.cText, short: x.short, long: x.long, proves: x.proves, tags: x.tags, tk: L.tradeKey(x), show: SHOWS[x.slug] || [] })))};`);

/* sitemap + robots (AI crawlers explicitly allowed) */
const today = L.iso(L.UPDATED);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map(u => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority.toFixed(1)}</priority></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `# ${site.name}: everything public is crawlable, including by AI search engines.
User-agent: *
Allow: /
Disallow: /demos/
Disallow: /tools/
Disallow: /data/

${['GPTBot','OAI-SearchBot','ChatGPT-User','ClaudeBot','Claude-SearchBot','anthropic-ai','PerplexityBot','Google-Extended','Googlebot','Bingbot','CCBot','Applebot','Amazonbot','DuckDuckBot','YouBot'].map(u => `User-agent: ${u}\nAllow: /\nDisallow: /demos/\nDisallow: /tools/\nDisallow: /data/`).join('\n\n')}

Sitemap: ${L.abs('/sitemap.xml')}
`);

/* llms.txt: the curated summary AI engines read first; llms-full.txt carries the page bodies */
const short = `# ${site.name}

> ${site.tagline}. ${site.facts[0]} Run by ${site.founder.name}, one person, in the ${site.areaServed}.

Key facts:
${site.facts.map(f => `- ${f}`).join('\n')}
- Contact: ${site.email} · Instagram ${site.instagramHandle} (${site.instagram})
- Book a call: ${L.abs('/book/')}

## Pages
- [Home](${L.abs('/')}): pick a trade, type a business name and see that website built on the page, watch one job run from first enquiry to paid, then ask for a price.
- [Live CRM](${L.abs('/crm/')}): Emberwell, a full CRM for a made-up heating and plumbing firm that anyone can use on the page with no sign-up: booking and moving jobs, instant quotes, one inbox, invoices that chase themselves.\n- [Visualisers](${L.abs('/visualisers/')}): tools a customer uses on a firm’s own website to design the job and see a guide price, then send it as an enquiry: ${require('../data/visualisers.js').map(v => `[${v.label.toLowerCase()}](${L.abs('/visualisers/' + v.slug + '/')})`).join(', ')}.\n- [Examples: ${L.workLine().toLowerCase()}](${L.abs('/work/')}): every demonstration CRM, website and AI build, each running live and each with its own page.\n- [Websites](${L.abs('/work/websites/')}): the four kinds of website (bold, film-led, plain, straight to the phone) with every example.\n- [The system](${L.abs('/work/system/')}): the one app behind the websites, as an overview screen plus six parts (inbox and missed calls, booking, quotes, reviews, reminders, results), shown for six made-up businesses.
- [Services](${L.abs('/services/')}): the eight services, built as one system: ${SVC.SV.map(x => `[${x.name}](${L.abs('/services/' + x.slug + '/')})`).join(', ')}.
- [SEO and GEO](${L.abs('/seo/')}): how the websites are set up to be found on Google and quoted by AI assistants: title tags, meta descriptions, headings, schema.org JSON-LD, canonical addresses, share cards, sitemaps, robots rules, llms.txt, IndexNow and speed, why each one works, and what nobody can promise.
- [AI](${L.abs('/ai/')}): AI phone agents, an AI receptionist by text and AI staff for the office. Three recorded example calls show an agent answering for made-up businesses: it says it is an AI, books from the diary, quotes from the price list, will not guess a price it does not have, and stops a booking to give the gas emergency number.
- [Automations](${L.abs('/automations/')}): ${SVC.AU.map(x => `[${x.name.toLowerCase()}](${L.abs('/automations/' + x.slug + '/')})`).join(', ')}.
- [Try it](${L.abs('/try/')}): live demos that run in the browser: a missed call texted back and booked, online booking with a deposit, and a CRM board whose follow-up texts send themselves.
- [Compare](${L.abs('/compare/')}): honest comparisons against ${SVC.CP.map(x => `[${x.them}](${L.abs('/compare/' + x.slug + '/')})`).join(', ')}.
- [By trade](${L.abs('/for/')}): what a website needs for each kind of business: ${SEG.SG.map(x => `[${x.label.toLowerCase()}](${L.abs('/for/' + x.slug + '/')})`).join(', ')}.
- [FAQ](${L.abs('/faq/')}): every question in one place, with short answers.
- [Why](${L.abs('/why/')}): ownership (clients own domain, code and accounts), one person, built in public, and the FAQ.
- [Book a call](${L.abs('/book/')}): four qualifying questions, then a slot straight into the diary.
- [Free teardown](${L.abs('/teardown.html')}): three details in, three findings back by message.
- [Notes](${L.abs('/notes/')}): short pieces: ${notes.map(n => n.title.charAt(0).toLowerCase() + n.title.slice(1)).join('; ')}.

## The builds
${require('../data/apps.js').map(x => `- [${x.name}](${L.abs(x.slug === 'emberwell' ? '/crm/' : '/work/' + x.slug + '/')}): ${x.kind === 'crm' ? 'CRM' : 'website'} for an invented ${x.noun}: ${x.short}`).join('\n')}
${builds.map(x => `- [${x.name}](${L.abs('/work/' + x.slug + '/')}): ${x.kind === 'site' ? `website for an invented ${(x.trade || x.biz).toLowerCase()}` : 'part of the system, shown for six invented businesses'}: ${x.short}`).join('\n')}

## Frequently asked
${why.FAQ.map(([q, a]) => `- **${q}** ${a}`).join('\n')}
`;
write('llms.txt', short);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–', middot: '·', hellip: '…', pound: '£', times: '×', rarr: '→', larr: '←', copy: '©' };
const decode = t => t.replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] !== undefined ? ENT[n.toLowerCase()] : ' ').replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&#x([\da-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16)));
const strip = h => decode(h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
write('llms-full.txt', short + `\n\n---\n\n## Full page text\n\n` + pages.filter(p => p.sitemap !== false && !p.noindex).map(p => `### ${p.meta ? p.meta.title : p.url} (${L.abs(p.url)})\n\n${strip(p.render(baseFor(p.url)))}\n`).join('\n'));

/* Cloudflare Pages reads _redirects (real 301s); GitHub Pages ignores it and serves the meta-refresh pages instead */
write('_redirects', `# generated by tools/build.js from the redirect pages in tools/pages/misc.js\n${pages.filter(p => p.to).map(p => `${p.url} ${p.to} 301`).join('\n')}\n`);
/* Vercel is where the site lives: the same moves as real permanent redirects in vercel.json, everything else in it left alone */
{
  const fs = require('fs'), f = require('path').join(__dirname, '..', 'vercel.json'), v = JSON.parse(fs.readFileSync(f, 'utf8'));
  const moved = pages.filter(p => p.to), from = new Set(moved.flatMap(p => [p.url, p.url.replace(/\/$/, '')]));
  v.redirects = [...(v.redirects || []).filter(r => !from.has(r.source)), ...moved.flatMap(p => (p.url.endsWith('/') ? [p.url, p.url.slice(0, -1)] : [p.url]).map(source => ({ source, destination: p.to, permanent: true })))];
  fs.writeFileSync(f, JSON.stringify(v, null, 2) + '\n');
}
write('manifest.webmanifest', JSON.stringify({ name: site.name, short_name: site.name, description: site.tagline, start_url: site.origin.replace(/^https?:\/\/[^/]+/, '') + '/', display: 'browser', background_color: '#FFFFFF', theme_color: '#FFFFFF', icons: [{ src: 'og/icon.png', sizes: '512x512', type: 'image/png' }] }, null, 2));
write('tools/og-jobs.json', JSON.stringify(ogJobs, null, 2));
write('humans.txt', `/* TEAM */\n${site.founder.name}, ${site.founder.jobTitle}\n${site.instagram}\n\n/* SITE */\nLast update: ${today}\nStandards: HTML5, CSS, vanilla JS. No frameworks, no page builders.\n`);
console.log(`built ${pages.length} pages · sitemap ${sitemap.length} urls · ${ogJobs.length} OG jobs`);

/* the lint: a page that breaks the metadata rules fails the build */
const lint = require('./check.js')(pages, L);
lint.warn.forEach(w => console.warn('warn  ' + w));
lint.errs.forEach(e => console.error('FAIL  ' + e));
console.log(`check: ${lint.errs.length} problems, ${lint.warn.length} warnings`);
if (lint.errs.length) process.exitCode = 1;
