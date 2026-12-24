const L = require('../lib.js');
const { site, builds, esc, Words } = L;
const { live, tools } = require('../stage.js');
const V = require('../voice/embed.js');
const VZ = require('../../data/visualisers.js');
const RECENT = require('../../data/apps.js');
const TRY = require('./try.js').DEMOS.filter(x => x.live);

/* The home, in the order a stranger thinks: what do you do, can I touch it, what does it do for my day, have you done my
   kind of business, what do your websites look like, how does it work, let's talk. The live CRM is the picture. */
const CRMS = RECENT.filter(x => x.kind === 'crm' && x.shelf !== false);
const SITES = RECENT.filter(x => x.kind === 'site' && x.home && !VZ.some(v => v.app === x.slug));
const pic = (b, x, sizes, w = 1440) => `<img src="${b}assets/apps/${x.slug}-800.webp" srcset="${b}assets/apps/${x.slug}-800.webp 800w, ${b}assets/apps/${x.slug}.webp 1800w" sizes="${sizes}" width="1800" height="1125" alt="${esc(x.name)}: ${esc(x.short)}" loading="lazy" decoding="async">`;
const card = (b, x, sizes) => `<a class="shot" href="${b}work/${x.slug}/">
      <span class="shot-pic">${pic(b, x, sizes)}</span>
      <span class="shot-cap"><b>${esc(x.name)}</b><span>${esc(x.trade)}</span><i>Open</i></span>
    </a>`;

const hero = b => `<section aria-labelledby="h-top">
  <div class="fr-top">
    <h1 id="h-top"><span>Get found.</span> <span>Get booked.</span> <span>Get paid.</span></h1>
    <p class="lead">I build the website that brings the work in, and the CRM that runs it. One person, one flat price.</p>
    <div class="fr-btns"><a class="btn btn-live btn-lg" href="${b}book/">Book a call</a><a class="btn btn-glass btn-lg" href="${b}work/">See the examples</a></div>
  </div>
  ${live(b)}
  <p class="fr-note">This is a working CRM, not a video. The business and everyone in it is made up, so press anything.</p>
</section>`;

const DAY = [
  ['home', 'Your whole day on one screen', 'Who is on site, what is booked, what you are owed and what needs you.'],
  ['inbox', 'Nobody waits for a reply', 'Calls, texts, WhatsApp and web forms land in one inbox and get answered in seconds.'],
  ['instant', 'Quotes that write themselves', 'Customers answer a few questions, see a price from your price list and book it.'],
  ['invoices', 'Paid without the chasing', 'Invoices go out when the job is done and follow themselves up until they are paid.'],
];
const day = b => `<section class="fr-sec" id="crm" aria-labelledby="h-day">
  <div class="wrap">
    <div class="fr-head"><h2 id="h-day">It runs the business while you do the job.</h2></div>
    <div class="day">${DAY.map(([k, h, t]) => `<a href="${b}crm/#${k}"><h3>${h}</h3><p>${t}</p><img src="${b}assets/apps/emberwell-${k}-1240.webp" width="1240" height="760" alt="${h}, in the Emberwell CRM" loading="lazy" decoding="async"></a>`).join('')}</div>
    <div class="fr-more"><a class="btn btn-glass" href="${b}crm/">Take the full tour</a>${TRY[0] ? `<a class="tlink" href="${b}try/${TRY[0].slug}/">Or be the customer: ring, miss, book <span aria-hidden="true">→</span></a>` : ''}</div>
  </div>
</section>`;

const see = b => `<section class="fr-sec" id="visualisers" aria-labelledby="h-see">
  <div class="wrap"><div class="fr-head"><h2 id="h-see">Let customers design the job.</h2><p class="lead">They lay the drive, shape the pool or plant the garden on your website, and see a guide price. You get the design and their number.</p></div></div>
  ${tools(b, VZ)}
  <div class="wrap"><div class="fr-more"><a class="btn btn-glass" href="${b}visualisers/">See how visualisers work</a></div></div>
</section>`;

const crms = b => `<section class="fr-sec" id="trades" aria-labelledby="h-trades">
  <div class="wrap"><div class="fr-head"><h2 id="h-trades">Built around your trade.</h2><p class="lead">No two are the same. Each of these was made for one kind of business, and each one opens and works.</p></div></div>
  <div class="shelf" tabindex="0" role="group" aria-label="CRMs by trade">${CRMS.map(x => card(b, x, '(min-width: 760px) 620px, 84vw')).join('')}</div>
</section>`;

const sites = b => `<section class="fr-sec" id="work" aria-labelledby="h-work">
  <div class="wrap">
    <div class="fr-head"><h2 id="h-work">Websites that look like nobody else’s.</h2><p class="lead">No templates and no page builder. Each one is drawn and written for the business it belongs to.</p></div>
    <div class="sites">${SITES.map((x, i) => card(b, x, i ? '(min-width: 900px) 590px, 92vw' : '(min-width: 1260px) 1200px, 92vw')).join('')}</div>
    <div class="fr-more"><a class="btn btn-glass" href="${b}work/">See every example</a></div>
  </div>
</section>`;

const ai = b => `<section class="fr-sec" id="ai" aria-labelledby="h-ai">
  <div class="wrap">
    <div class="fr-head"><h2 id="h-ai">The phone gets answered, even at 23:10.</h2><p class="lead">Press play. An AI assistant picks up, checks the diary and the price list, books the job and knows when to hand over.</p></div>
    ${V.stage(b)}
    <div class="fr-more"><a class="btn btn-glass" href="${b}ai/">See all the AI work</a></div>
  </div>
</section>`;

const how = b => `<section class="fr-sec" id="how" aria-labelledby="h-how">
  <div class="wrap">
    <div class="fr-head"><h2 id="h-how">One call, one price, then it is built.</h2></div>
    <ol class="how">
      <li><span class="n">1</span><b>A free call</b><span>45 minutes on what is losing you jobs now and what to fix first.</span></li>
      <li><span class="n">2</span><b>A flat price and a date</b><span>Agreed before anything starts. If it is not a fit, you will hear that on the call.</span></li>
      <li><span class="n">3</span><b>Built by hand</b><span>The website and the system behind it, with no page builder and no theme.</span></li>
      <li><span class="n">4</span><b>Yours from day one</b><span>The domain, the code and every account sit in your name.</span></li>
    </ol>
    <div class="fr-more"><a class="tlink" href="${b}why/">Built by ${esc(site.founder.name)}, start to finish <span aria-hidden="true">→</span></a></div>
  </div>
</section>`;

const book = b => {
  return `<section class="fr-sec" id="book" aria-labelledby="h-book">
  <div class="wrap cal2">
    <div>
      <h2 id="h-book">Book a free call</h2>
      <p class="lead">Forty-five minutes on what is losing you jobs and what would fix it. The person on the call is the person who builds it.</p>
      <ul>
        ${site.whatsapp ? `<li><a class="tlink" data-wa="Hi Tom, found you through your site." href="${L.waHref('Hi Tom, found you through your site.')}">Rather message? WhatsApp me <span aria-hidden="true">→</span></a></li>` : ''}
        <li><a class="tlink" href="${b}teardown.html">Rather not talk? Get a free teardown by message <span aria-hidden="true">→</span></a></li>
        <li><a class="tlink" href="mailto:${esc(site.email)}">Or email ${esc(site.email)}</a></li>
      </ul>
    </div>
    ${L.leadForm(b, 'home')}
  </div>
</section>`;
};

module.exports = { pages: [{
  url: '/', og: 'home', priority: 1.0, changefreq: 'weekly',
  meta: { key: 'home', title: 'Get\u00a0found. Get\u00a0booked. Get\u00a0paid.', kicker: `${site.name} · websites · CRMs · AI · UK`, sub: 'Websites and the CRM behind them for UK service businesses. A real one runs live on the page.', image: 'assets/apps/emberwell-schedule.webp' },
  render(b){
    const title = `Websites & booking systems for UK trades | ${site.legalName}`;
    const description = 'Websites, CRMs, online booking and AI phone answering for UK trades and service businesses, built by one person. Click through a live CRM on the page.';
    const nodes = [
      L.webPage({ path: '/', title, description, extra: { primaryImageOfPage: { '@type': 'ImageObject', url: L.abs('/og/home.png') } } }),
      { '@type': 'ItemList', name: 'Example CRMs and websites', itemListElement: [...CRMS, ...RECENT.filter(x => x.kind === 'site')].map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: L.abs(x.slug === 'emberwell' ? '/crm/' : `/work/${x.slug}/`), name: x.name })) },
    ];
    const body = `
${L.header(b, 'home')}
<main id="main" class="fr">
${hero(b)}
${see(b)}
${day(b)}
${crms(b)}
${sites(b)}
${ai(b)}
${how(b)}
${book(b)}
</main>
${L.footer(b, { mbar: false })}`;
    return L.page(L.head({ b, path: '/', title, description, og: 'home', css: ['home.css', 'front.css', 'examples.css', V.css, 'ai.css'], nodes, palette: L.BRAND }), body,
      L.scripts(b, ['lead.js', 'front.js', V.js]));
  }
}]};
