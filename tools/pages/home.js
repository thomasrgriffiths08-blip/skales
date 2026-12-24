const L = require('../lib.js');
const { site, esc } = L;
const RECENT = require('../../data/apps.js');
const Y = require('../../data/yours.js');

/* The home page asks one question: what would yours look like? A visitor picks a trade, sees a website with their own name on
   it, and asks for a price. Under it, in order: one job run from start to finish, the work to drag and try, what I build, and
   a call. No CRM opens itself here: on a phone a live dashboard reads as "I have landed on somebody's app". */
const T = Y.TRADES, FRONT = ['drive', 'pool', 'garden', 'ext', 'heat', 'air', 'roof', 'other'];
const photo = (b, n, { alt = '', eager = false, cls = '' } = {}) => `<picture${cls ? ` class="${cls}"` : ''}><source media="(min-width: 900px)" srcset="${b}assets/yours/${n}.webp"><img src="${b}assets/yours/${n}-p.webp" width="1080" height="1080" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async" draggable="false"></picture>`;
/* a photo to drag from bare ground to finished: shared with the showroom on /work/ */
const ba = (b, k, eager) => `<div class="ba" data-ba>${photo(b, T[k].seq[0], { alt: `${T[k].n}: before`, eager, cls: 'ba-b' })}<div class="ba-a">${photo(b, T[k].o[0][1], { alt: `${T[k].n}: finished`, eager })}</div><span class="ba-l" role="slider" tabindex="0" aria-label="Drag from before to finished" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></span></div>`;

const top = b => `<section class="yh-top wrap" aria-labelledby="h-top">
  <h1 id="h-top">What would your new website look like?</h1>
  <p class="lead">I build websites and booking systems for service businesses. Pick your trade.</p>
  <div class="yh-grid">${FRONT.map((k, i) => `<a class="yt" href="${b}${T[k].href}" data-trade="${k}"${k === 'other' ? ' data-all' : ''}><img src="${b}assets/yours/t-${k}.webp" width="560" height="380" alt=""${i < 4 ? ' fetchpriority="high"' : ''} decoding="async"><span>${T[k].n}</span></a>`).join('')}</div>
</section>`;

const job = b => `<section class="yh-sec" id="one-job" aria-labelledby="h-job"><div class="wrap">
  <div class="yh-head"><h2 id="h-job">Then it runs the job for you.</h2><p class="lead">One customer, from her sofa to money in your bank. Tap through it.</p></div>
  <div class="yj" id="job-stage"><ol>${Y.STORIES.drive.map(x => `<li><b>${esc(x.h)}</b> ${esc(x.p)}</li>`).join('')}</ol></div>
</div></section>`;

const SHOW = Y.ROOM.filter(r => r.key);
const show = b => `<section class="yh-sec" id="work" aria-labelledby="h-work"><div class="wrap">
  <div class="yh-head"><h2 id="h-work">Work people play with.</h2><p class="lead">Drag the photo. On the real one your customer picks the finish, sees a price and sends you the job.</p></div>
  <div class="yh-show" data-room="home">${ba(b, 'drive')}
    <div class="yh-bar"><div class="yh-tabs" role="group" aria-label="Pick a build">${SHOW.map((r, i) => `<button type="button" data-k="${r.key}" data-app="${r.app}" aria-pressed="${!i}">${r.h}</button>`).join('')}</div>
    <div class="yh-acts"><a class="btn btn-glass" data-try href="${b}live/${SHOW[0].app}/">Try the real one</a><a class="btn btn-live" data-trade="drive" href="${b}?t=drive">I want this</a></div></div>
  </div>
  <p class="fr-more"><a class="tlink" href="${b}work/">See all the work <span aria-hidden="true">→</span></a></p>
</div></section>`;

const LIST = [
  ['services/websites/', 'Websites', 'Drawn and written for your business. No templates, no page builder.'],
  ['visualisers/', 'Visualisers', 'Your customer designs the job and sees a guide price.'],
  ['crm/', 'Booking and CRM', 'Jobs, quotes, invoices and messages in one place.'],
  ['ai/', 'AI on the phone', 'It answers, books the job and knows when to hand over.'],
  ['automations/', 'Follow-ups', 'Quotes chased, reviews asked for, reminders sent.'],
  ['seo/', 'Getting found', 'Set up so Google and AI assistants can read it.'],
];
const what = b => `<section class="yh-sec" id="what" aria-labelledby="h-what"><div class="wrap">
  <div class="yh-head"><h2 id="h-what">What I build.</h2><p class="lead">I’m ${esc(site.founder.name)}. I build every one myself, for one flat price agreed before anything starts, and it is all in your name from day one.</p></div>
  <ul class="yh-list">${LIST.map(([p, h, t]) => `<li><a href="${b}${p}"><b>${h}</b><span>${t}</span></a></li>`).join('')}</ul>
</div></section>`;

const book = b => `<section class="yh-sec" id="book" aria-labelledby="h-book"><div class="wrap yh-book">
  <div><h2 id="h-book">Book a free call.</h2><p class="lead" style="margin-top:14px">Forty-five minutes on what is losing you jobs and what would fix it. You talk to the person who builds it.</p>
    <ul>${site.whatsapp ? `<li><a class="tlink" data-wa="Hi Tom, found you through your site." href="${L.waHref('Hi Tom, found you through your site.')}">Rather message? WhatsApp me <span aria-hidden="true">→</span></a></li>` : ''}</ul></div>
  ${L.leadForm(b, 'home')}
</div></section>`;

const data = o => `<script type="application/json" id="yours-data">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

module.exports = { ba, photo, data, T, pages: [{
  url: '/', og: 'home', priority: 1.0, changefreq: 'weekly',
  meta: { key: 'home', title: 'What would your new website look like?', kicker: `${site.name} · websites · CRMs · AI · UK`, sub: 'Pick your trade, type your name and watch it build. Websites and booking systems for UK service businesses.', image: 'assets/apps/ferncroft.webp' },
  render(b){
    const title = `Websites & booking systems for UK trades | ${site.legalName}`;
    const description = 'Pick your trade, type your business name and see your new website build itself. Websites, visualisers, CRMs and AI phone answering for UK service businesses.';
    const nodes = [
      L.webPage({ path: '/', title, description, extra: { primaryImageOfPage: { '@type': 'ImageObject', url: L.abs('/og/home.png') } } }),
      { '@type': 'ItemList', name: 'Example CRMs and websites', itemListElement: RECENT.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: L.abs(x.slug === 'emberwell' ? '/crm/' : `/work/${x.slug}/`), name: x.name })) },
    ];
    const body = `
${L.header(b, 'home')}
<main id="main" class="fr">
${top(b)}
${job(b)}
${show(b)}
${what(b)}
${book(b)}
<p class="yh-note wrap">The websites, prices, people and messages in these demos are made up.</p>
</main>
${L.footer(b, { mbar: false })}
${data({ TRADES: Y.TRADES, DOES: Y.DOES, STORIES: Y.STORIES })}`;
    return L.page(L.head({ b, path: '/', title, description, og: 'home', css: ['front.css', 'yours.css'], nodes, palette: L.BRAND }), body, L.scripts(b, ['lead.js', 'yours.js']));
  }
}]};
