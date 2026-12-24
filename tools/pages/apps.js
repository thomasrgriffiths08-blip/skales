const L = require('../lib.js');
const { site, builds, esc, pad } = L;
const { live, STEPS } = require('../stage.js');
const APPS = require('../../data/apps.js');
const vz = x => require('../../data/visualisers.js').find(v => v.app === x.slug || v.also === x.slug);
const bySlug = Object.fromEntries(APPS.map(x => [x.slug, x]));

/* ---------- everything on show, in one list: what the browser on /work/ and the "next" links read ---------- */
const nice = x => { const n = x.name.split(/\s+[—–-]\s+/)[0]; return n === n.toUpperCase() ? n.charAt(0) + n.slice(1).toLowerCase() : n; };
const at = x => (x.tool ? '#' + x.tool.h : '');
const app = x => ({ slug: x.slug, name: x.name, trade: x.trade, short: x.short, demo: `demos/${x.slug}/?s=1${at(x)}`, full: `live/${x.slug}/${at(x)}`, still: `assets/apps/${x.slug}.webp`, small: `assets/apps/${x.slug}-800.webp`, ph: `assets/apps/${x.slug}-ph.webp`, w: 1800, h: 1125, page: x.slug === 'emberwell' ? 'crm/' : `work/${x.slug}/` });
const old = x => ({ slug: x.slug, name: nice(x), trade: x.trade, short: x.short, demo: `demos/${x.slug}/#s=1`, page: `work/${x.slug}/`,
  ...(x.kind === 'site' ? { still: `assets/screens/${pad(x.n)}-2160.webp`, small: `assets/screens/${pad(x.n)}-1200.webp`, w: 1200, h: 750 } : { still: `assets/clips/${pad(x.n)}.webp`, small: `assets/clips/${pad(x.n)}.webp`, w: 1280, h: 800 }), ph: `assets/phones/${pad(x.n)}.webp` });
const N = n => builds.find(x => x.n === n);
const VZ = ['ferncroft', 'tarnwell-pools', 'hartsorrel', 'wrenfield', 'ostro-air', 'wrenlow'].map(s => bySlug[s]);
const GROUPS = [
  { key: 'visualisers', label: 'Visualisers', head: 'Visualisers customers design with', more: ['visualisers/', 'What a visualiser does for your firm'], items: VZ.map(app) },
  { key: 'crms', label: 'CRMs', head: 'CRMs, built around the trade', items: APPS.filter(x => x.kind === 'crm').map(app) },
  { key: 'websites', label: 'Websites', head: 'Websites people play with', items: [...APPS.filter(x => x.kind === 'site' && !x.tool).map(app), ...[12, 11, 10, 7, 9, 1, 8, 6, 2, 5, 4, 3].map(N).filter(Boolean).map(old)] },
  { key: 'parts', label: 'AI and the parts', head: 'AI and the parts that run behind a website', items: [
    { slug: 'ai-team', name: 'The AI team', trade: 'Ten AI employees', short: 'Ten AI employees running the office of a made-up building firm.', demo: 'demos/ai-team/', still: 'assets/work/ai-team-1440.webp', small: 'assets/work/ai-team-800.webp', ph: 'assets/work/ai-team-phone.webp', w: 1440, h: 852, page: 'demos/ai-team/' },
    ...builds.filter(x => x.lane === 'system').map(old)] },
];
const ALL = GROUPS.flatMap(g => g.items);
const BLUE = '<svg viewBox="0 0 24 24" aria-hidden="true">';
const GI = {
  crms: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4 10h16M9 10v9"/>',
  websites: '<rect x="3.6" y="5" width="16.8" height="14" rx="3"/><path d="M3.6 9.2h16.8M6.6 7.1h.01M9 7.1h.01"/>',
  parts: '<path d="M12 4v4M12 16v4M4 12h4M16 12h4M6.6 6.6l2.6 2.6M14.8 14.8l2.6 2.6M17.4 6.6l-2.6 2.6M9.2 14.8l-2.6 2.6"/>',
};

/* ---------- /work/ : a browser for every example. On a phone it is a plain list of pictures ---------- */
const work = {
  url: '/work/', og: 'work', priority: 0.9, changefreq: 'weekly',
  meta: { key: 'work', title: 'Every one opens and works.', kicker: 'Examples · CRMs, websites and AI', sub: `${ALL.length} live examples you can click through, from full CRMs to websites that quote the job.`, image: 'assets/apps/ostro-air-crm.webp' },
  render(b){
    const title = `CRM and website examples you can use live | ${site.legalName}`;
    const description = `${ALL.length} live examples: full CRMs, websites that price the job and AI that answers the phone. Pick one from the list and use it on the page. Every business is made up.`.slice(0, 158);
    const nodes = [
      L.webPage({ path: '/work/', title, description, type: 'CollectionPage' }),
      L.breadcrumb([{ name: 'Home', path: '/' }, { name: 'Examples', path: '/work/' }]),
      { '@type': 'ItemList', name: 'Live examples by ' + site.name, numberOfItems: ALL.length, itemListElement: ALL.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: L.abs('/' + x.page), name: x.name })) },
    ];
    const f = ALL[0];
    const row = x => `<li><a href="${b}${x.page}" data-ex="${x.slug}"${x === f ? ' aria-current="true"' : ''}><img src="${b}${x.small}" width="${x.w}" height="${x.h}" alt="" loading="lazy" decoding="async"><span><b>${esc(x.name)}</b><small>${esc(x.trade)}</small></span></a></li>`;
    const body = `
${L.header(b, 'work')}
<main id="main" class="fr">
<section class="ex-top wrap"><h1>Every one opens and works.</h1><p class="lead">Pick an example and use it right here. The businesses are made up, so you can press anything.</p></section>
<section class="ex wrap" data-ex-app data-base="${b}" aria-label="Browse the examples">
  <nav class="ex-side" aria-label="Examples">
    <label class="ex-find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m15.6 15.6 4 4"/></svg><input type="search" placeholder="Find your trade" aria-label="Find an example" autocomplete="off"></label>
    <div class="ex-list">${GROUPS.map(g => `<div class="ex-g"><h2>${g.label}</h2><ul>${g.items.map(row).join('')}</ul></div>`).join('')}<p class="ex-none" hidden>Nothing for that trade yet. <a class="lnk" href="${b}book/">Yours could be next.</a></p></div>
  </nav>
  <div class="ex-main">
    <div class="ex-bar">
      <div class="ex-name"><h2 data-ex-name>${esc(f.name)}</h2><p data-ex-short>${esc(f.short)}</p></div>
      <div class="seg" role="tablist" aria-label="Screen size"><button type="button" role="tab" aria-selected="true" data-size="desk">Laptop</button><button type="button" role="tab" aria-selected="false" tabindex="-1" data-size="ph">Phone</button></div>
      <a class="btn btn-glass btn-sm" data-ex-full href="${b}${f.full || f.demo}">Full screen</a>
    </div>
    <div class="ex-stage" data-size="desk"><img class="ex-wall" src="${b}assets/apps/silk-s.webp" alt="" width="1280" height="800" decoding="async"><div class="ex-win"><img data-ex-still src="${b}${f.small}" width="${f.w}" height="${f.h}" alt="${esc(f.name)}" fetchpriority="high" decoding="async"></div></div>
    <div class="ex-foot"><button type="button" class="btn btn-glass btn-sm" data-ex-go="-1">Back</button><button type="button" class="btn btn-glass btn-sm" data-ex-go="1">Next</button><a class="tlink" data-ex-page href="${b}${f.page}">About this one <span aria-hidden="true">→</span></a></div>
  </div>
</section>
${GROUPS.map(g => `<section class="fr-sec ex-all" id="${g.key}" aria-labelledby="h-${g.key}"><div class="wrap">
  <div class="fr-head"><h2 id="h-${g.key}">${g.head}</h2>${g.more ? `<a class="tlink" href="${b}${g.more[0]}">${g.more[1]} <span aria-hidden="true">→</span></a>` : ''}</div>
  <div class="ex-grid">${g.items.map(x => `<a class="shot" href="${b}${x.page}"><span class="shot-pic"><img src="${b}${x.small}" width="${x.w}" height="${x.h}" alt="${esc(x.name)}: ${esc(x.short)}" loading="lazy" decoding="async"></span><span class="shot-cap"><b>${esc(x.name)}</b><span>${esc(x.trade)}</span><i>Open</i></span></a>`).join('')}</div>
</div></section>`).join('\n')}
<section class="fr-sec"><div class="wrap">${end(b, 'Yours would have your name on it.', 'A free 45-minute call: what is costing you work, what I would build first, and a flat price.')}</div></section>
</main>
${L.footer(b, { mbar: false })}
<script type="application/json" id="ex-data">${JSON.stringify(ALL).replace(/</g, '\\u003c')}</script>`;
    return L.page(L.head({ b, path: '/work/', title, description, og: 'work', css: ['front.css', 'examples.css'], nodes, palette: L.BRAND }), body, L.scripts(b, ['front.js', 'examples.js']));
  }
};
const end = (b, h, t, to = 'book/', cta = 'Book a call') => `<div class="end"><h2>${h}</h2><p class="lead">${t}</p><div class="fr-btns"><a class="btn btn-live btn-lg" href="${b}${to}">${cta}</a></div></div>`;
const wantLink = x => `start/?want=${x.slug}&amp;kind=${x.kind === 'crm' ? 'crm' : x.tool ? 'tool' : 'site'}&amp;from=work-${x.slug}`;

/* ---------- /work/<slug>/ : one example, live, with what to press and what it is for ---------- */
const one = x => ({
  url: `/work/${x.slug}/`, og: `work-${x.slug}`, priority: 0.7, changefreq: 'monthly',
  meta: { key: `work-${x.slug}`, title: x.name, kicker: `${x.kind === 'crm' ? 'CRM' : 'Website'} · ${x.trade} · live demo`, sub: x.short, image: `assets/apps/${x.slug}.webp` },
  render(b){
    const title = `${x.title} | ${site.name}`.length <= 60 ? `${x.title} | ${site.name}` : x.title;
    const description = `${x.short} ${x.about}`.slice(0, 158).replace(/\s+\S*$/, '');
    const pair = x.pair && bySlug[x.pair], at = APPS.indexOf(x), next = APPS[(at + 1) % APPS.length];
    const kw = x.kind === 'crm' ? 'CRM' : 'website';
    const nodes = [
      L.webPage({ path: `/work/${x.slug}/`, title, description, extra: { primaryImageOfPage: { '@type': 'ImageObject', url: L.abs(`/assets/apps/${x.slug}.webp`) } } }),
      L.breadcrumb([{ name: 'Home', path: '/' }, { name: 'Examples', path: '/work/' }, { name: x.name, path: `/work/${x.slug}/` }]),
      { '@type': x.kind === 'site' ? 'CreativeWork' : 'SoftwareApplication', name: x.name, url: L.abs(`/work/${x.slug}/`), description: x.about, creator: { '@id': L.ORG_ID }, author: { '@id': L.PERSON_ID }, image: L.abs(`/assets/apps/${x.slug}.webp`), isAccessibleForFree: true, inLanguage: 'en-GB', about: `A demonstration ${kw} for a made-up ${x.noun}.`,
        ...(x.kind === 'site' ? { genre: 'Website design', keywords: x.trade } : { applicationCategory: 'BusinessApplication', operatingSystem: 'Any (web browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP', description: 'Demonstration build, free to use on this site' } }) },
    ];
    const pc = y => `<a class="shot" href="${b}${y.slug === 'emberwell' ? 'crm/' : `work/${y.slug}/`}"><span class="shot-pic"><img src="${b}assets/apps/${y.slug}-800.webp" width="800" height="500" alt="${esc(y.name)}: ${esc(y.short)}" loading="lazy" decoding="async"></span><span class="shot-cap"><b>${esc(y.name)}</b><span>${esc(y.trade)}</span><i>Open</i></span></a>`;
    const body = `
${L.header(b, 'work')}
<main id="main" class="fr">
<section class="fr-top one-top" aria-labelledby="h-top">
  <p class="one-k"><a href="${b}work/">Examples</a><span aria-hidden="true">/</span>${esc(x.trade)}</p>
  <h1 id="h-top">${esc(x.name)}</h1>
  <p class="lead">${esc(x.short)}</p>
</section>
<div class="live is-plain" data-live="${b}demos/${x.slug}/?s=1" data-full="${b}live/${x.slug}/" data-title="${esc(x.name)}, running live" style="--bg:${x.bg}">
  <div class="live-pic"><img src="${b}assets/apps/${x.slug}-800.webp" alt="" width="800" height="500" decoding="async"></div>
  <div class="live-win">
    <picture><source media="(max-width: 640px)" srcset="${b}assets/apps/${x.slug}-ph.webp" width="780" height="1688"><img src="${b}assets/apps/${x.slug}-800.webp" srcset="${b}assets/apps/${x.slug}-800.webp 800w, ${b}assets/apps/${x.slug}.webp 1800w" sizes="(min-width: 1400px) 1256px, 92vw" width="1800" height="1125" alt="${esc(x.name)}: ${esc(x.short)}" fetchpriority="high" decoding="async"></picture>
    <button type="button" class="live-go" aria-label="Use ${esc(x.name)}"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>Try it yourself</span></button>
  </div>
  <div class="live-foot"><a class="live-full gl" href="${b}live/${x.slug}/">Open it full screen</a></div>
</div>
<p class="fr-note">A made-up ${esc(x.noun)}, with made-up people and numbers. Nothing you press is sent anywhere.</p>
<section class="fr-sec"><div class="wrap one">
  <div><h2>What it is</h2><p class="lead">${esc(x.about)}</p>${vz(x) ? `<p style="margin-top:20px"><a class="tlink" href="${b}visualisers/${vz(x).slug}/">How the ${esc(vz(x).word)} visualiser brings in enquiries <span aria-hidden="true">→</span></a></p>` : ''}</div>
  <div><h3>Press these first</h3><ol class="one-try">${x.try.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>
</div></section>
<section class="fr-sec"><div class="wrap">
  <div class="fr-head"><h2>${pair ? (x.kind === 'site' ? 'The office it feeds, and the next one' : 'The website that feeds it, and the next one') : 'Next'}</h2></div>
  <div class="ex-grid is-two">${pair ? pc(pair) + pc(next === pair ? APPS[(at + 2) % APPS.length] : next) : pc(next) + pc(APPS[(at + 2) % APPS.length])}</div>
</div></section>
<section class="fr-sec"><div class="wrap">${end(b, x.kind === 'crm' ? 'Want one shaped around your firm?' : 'Want one people remember?', 'A few questions about the business, then pick a time for a free 45-minute call. You get a flat price before anything starts.', wantLink(x), 'Get one like this')}</div></section>
</main>
${L.footer(b, { mbar: false })}`;
    return L.page(L.head({ b, path: `/work/${x.slug}/`, title, description, og: `work-${x.slug}`, css: ['front.css', 'examples.css'], nodes, palette: L.BRAND }), body, L.scripts(b, ['front.js']));
  }
});

/* ---------- /crm/ : Emberwell, all of it ---------- */
const DO = [
  ['schedule', 'Book a job', 'Press an empty space in the week. Choose the customer and the job, and it lands in that engineer’s day with a text to the customer.'],
  ['dispatch', 'Move a job', 'Someone is running late? Drag the job onto another engineer. The customer gets a text, the day’s total follows, and there is an undo if you change your mind.'],
  ['instant', 'Let customers price it', 'They answer a few questions on your website and see a price from your own price list. If they like it, they pick a free slot and it is booked.'],
  ['inbox', 'Answer everyone', 'Calls, texts, WhatsApp, email and web forms in one list. The easy ones are answered in under a minute, the rest wait for you with everything filled in.'],
  ['invoices', 'Get paid', 'The invoice goes when the job is done. Late ones are followed up politely until the money lands, then it stops on its own.'],
  ['automations', 'Let it run', 'Reminders, reviews, yearly services and missed calls look after themselves. You choose what it may do and what it has to ask about.'],
];
const HAS = [['Every day', ['Home', 'Dispatch board', 'Schedule', 'Jobs']], ['Customers', ['Customer records', 'Inbox', 'Calls', 'Reviews', 'Customer portal']], ['Money', ['Quotes', 'Instant quotes', 'Invoices', 'Job profit']], ['AI', ['Automations', 'Opportunities', 'Clean data']], ['Team and kit', ['Team', 'Vans and stock', 'Certificates', 'Compliance', 'Reports']]];
const FAQ = [
  ['What is a CRM for a trade business?', 'It is the one place that holds your customers, jobs, quotes, invoices and messages. A good one also does the work between them: it books the job, tells the customer, chases the invoice and asks for the review.'],
  ['Is this the CRM I would get?', 'No, yours would be built around how you already work, with your trade, your price list, your team and your name on it. This one shows what is possible.'],
  ['Does it work on a phone?', 'Yes. Open this page on your phone and tap the demo: the same screens fold down for one hand, which is how most people on site would use it.'],
  ['Can my website feed into it?', 'Yes, and that is the best way to have it. Someone prices a job on your website and it arrives as an enquiry or a booking, with nothing typed twice.'],
  ['Who owns it?', 'You do. The domain, the code and every account sit in your name from day one.'],
];
const crm = {
  url: '/crm/', og: 'crm', priority: 0.95, changefreq: 'weekly',
  meta: { key: 'crm', title: 'A CRM you can use right now.', kicker: 'Live CRM · no sign-up', sub: 'Book a job, move it, price one as the customer and watch the invoice chase itself.', image: 'assets/apps/emberwell-schedule.webp' },
  render(b){
    const title = `Live CRM demo for trades: book, quote, invoice | ${site.name}`;
    const description = 'Click through a full CRM for trades with no sign-up. Schedule jobs, drag them between engineers, get an instant quote and see invoices chase themselves.';
    const x = bySlug.emberwell;
    const nodes = [
      L.webPage({ path: '/crm/', title, description, extra: { primaryImageOfPage: { '@type': 'ImageObject', url: L.abs('/assets/apps/emberwell.webp') } } }),
      L.breadcrumb([{ name: 'Home', path: '/' }, { name: 'Live CRM', path: '/crm/' }]),
      { '@type': 'SoftwareApplication', name: 'Emberwell CRM demo', url: L.abs('/crm/'), description: x.about, creator: { '@id': L.ORG_ID }, author: { '@id': L.PERSON_ID }, image: L.abs('/assets/apps/emberwell.webp'), applicationCategory: 'BusinessApplication', operatingSystem: 'Any (web browser)', isAccessibleForFree: true, featureList: HAS.flatMap(h => h[1]).join(', '), offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP', description: 'Demonstration build, free to use on this site' } },
      { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ];
    const body = `
${L.header(b, 'crm')}
<main id="main" class="fr">
<section aria-labelledby="h-top">
  <div class="fr-top is-long"><h1 id="h-top"><span>A CRM you can</span> <span>use right now.</span></h1><p class="lead">No sign-up and no sales call. This is Emberwell, a made-up heating and plumbing firm on an ordinary day. Run it for five minutes.</p></div>
  <div id="live">${live(b, { full: true })}</div>
  <p class="fr-note">Everything in it is made up and stays in your browser. Prefer more room? <a class="lnk" href="${b}live/emberwell/">Open it full screen</a>.</p>
</section>
<section class="fr-sec" aria-labelledby="h-do"><div class="wrap">
  <div class="fr-head"><h2 id="h-do">Six things to try.</h2></div>
  <div class="do">${DO.map(([k, h, t]) => `<div class="do-c" id="${k}"><h3>${h}</h3><p>${t}</p><button type="button" class="btn btn-glass btn-sm" data-to="${k}">Try it</button><img src="${b}assets/apps/emberwell-${k}-1240.webp" width="1240" height="760" alt="${h}: the Emberwell CRM screen" loading="lazy" decoding="async"></div>`).join('')}</div>
</div></section>
<section class="fr-sec" aria-labelledby="h-has"><div class="wrap">
  <div class="fr-head"><h2 id="h-has">Everything in one place.</h2><p class="lead">Twenty-one screens behind one menu. Yours would have the ones you need and none you do not.</p></div>
  <div class="has">${HAS.map(([h, l]) => `<div><h3>${h}</h3><ul>${l.map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>
</div></section>
<section class="fr-sec" aria-labelledby="h-more"><div class="wrap">
  <div class="fr-head"><h2 id="h-more">Same idea, different trade.</h2></div>
  <div class="ex-grid is-two">${APPS.filter(y => y.kind === 'crm' && y !== x).map(y => `<a class="shot" href="${b}work/${y.slug}/"><span class="shot-pic"><img src="${b}assets/apps/${y.slug}-800.webp" width="800" height="500" alt="${esc(y.name)}: ${esc(y.short)}" loading="lazy" decoding="async"></span><span class="shot-cap"><b>${esc(y.name)}</b><span>${esc(y.trade)}</span><i>Open</i></span></a>`).join('')}</div>
</div></section>
<section class="fr-sec" aria-labelledby="h-faq"><div class="wrap faq faq-n">
  <div class="fr-head"><h2 id="h-faq">Questions people ask</h2></div>
  ${FAQ.map(([q, a]) => `<details><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join('')}
</div></section>
<section class="fr-sec"><div class="wrap">${end(b, 'Want this with your name on it?', 'A few questions about the business, then pick a time for a free 45-minute call. You get a flat price before anything starts.', wantLink(x), 'Get one like this')}</div></section>
</main>
${L.footer(b, { mbar: false })}`;
    return L.page(L.head({ b, path: '/crm/', title, description, og: 'crm', css: ['front.css', 'examples.css'], nodes, palette: L.BRAND }), body, L.scripts(b, ['front.js']));
  }
};

/* ---------- /live/<slug>/ : the same app with the whole screen, under a slim bar that says whose it is. The app runs in a
   frame below the bar, so nothing in it is covered, and any screenshot of it carries the name and the way to get one ---------- */
const full = x => ({
  url: `/live/${x.slug}/`, og: x.slug === 'emberwell' ? 'crm' : `work-${x.slug}`, noindex: true, sitemap: false,
  render(b){
    const title = `${x.name}, live | ${site.name}`, description = `${x.short} A working demo by ${site.legalName} for a made-up ${x.noun}.`.slice(0, 158);
    const page = x.slug === 'emberwell' ? 'crm/' : `work/${x.slug}/`;
    const body = `
<header class="lv-bar">
  <a class="lv-back" href="${b}${page}" aria-label="Back to ${esc(site.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg><span class="wordmark">${esc(site.wordmark.a)}<i>${esc(site.wordmark.x)}</i>${esc(site.wordmark.b)}</span></a>
  <h1 class="lv-name"><b data-lv-name>${esc(x.name)}</b><span data-lv-what>Demo of a made-up ${esc(x.noun)}</span></h1>
  <a class="btn btn-live btn-sm" data-lv-want href="${b}start/?want=${x.slug}&amp;kind=${x.kind === 'crm' ? 'crm' : x.tool ? 'tool' : 'site'}&amp;from=demo-${x.slug}">Get one like this</a>
</header>
<main class="lv-main"><iframe id="lv" title="${esc(x.name)}, running live" allow="clipboard-write; fullscreen" data-src="${b}demos/${x.slug}/?s=1"></iframe></main>
<script type="application/json" id="lv-all">${JSON.stringify(Object.fromEntries(APPS.map(y => [y.slug, [y.name, `Demo of a made-up ${y.noun}`, y.slug === 'emberwell' ? 'crm/' : `work/${y.slug}/`, y.kind === 'crm' ? 'crm' : y.tool ? 'tool' : 'site']])))}</script>`;
    return L.page(L.head({ b, path: `/live/${x.slug}/`, title, description, og: x.slug === 'emberwell' ? 'crm' : `work-${x.slug}`, noindex: true, css: ['live.css'], nodes: [L.webPage({ path: `/live/${x.slug}/`, title, description })], palette: L.BRAND }), body, L.scripts(b, ['live.js']));
  }
});

module.exports = { pages: [work, crm, ...APPS.filter(x => x.slug !== 'emberwell').map(one), ...APPS.map(full)], ALL };
