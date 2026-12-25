const L = require('../lib.js');
const { site, esc } = L;
const RECENT = require('../../data/apps.js');
const Y = require('../../data/yours.js');
const P = require('../../data/path.js');

/* The front page is one guided path. The first screen asks what you do; from there it sets up a business in front of you, with
   your name on it, and ends at the calendar (assets/path.js runs it, data/path.js holds the words). The first screen is real
   HTML with real links, so it reads and works without JavaScript. Underneath, for anyone who would rather read: the five parts,
   something to play with, who builds it, and the questions people ask. */
const T = Y.TRADES;
const photo = (b, n, { alt = '', eager = false, cls = '' } = {}) => `<picture${cls ? ` class="${cls}"` : ''}><source media="(min-width: 900px)" srcset="${b}assets/yours/${n}.webp"><img src="${b}assets/yours/${n}-p.webp" width="1080" height="1080" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async" draggable="false"></picture>`;
/* a photo to drag from bare ground to finished: shared with the showroom on /work/ */
const ba = (b, k, eager) => `<div class="ba" data-ba>${photo(b, T[k].seq[0], { alt: `${T[k].n}: before`, eager, cls: 'ba-b' })}<div class="ba-a">${photo(b, T[k].o[0][1], { alt: `${T[k].n}: finished`, eager })}</div><span class="ba-l" role="slider" tabindex="0" aria-label="Drag from before to finished" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></span></div>`;

/* the five app icons, drawn for this site */
const ICON = {
  site: '<rect x="3.4" y="4.6" width="17.2" height="14.8" rx="3"/><path d="M3.4 9.2h17.2"/><path d="m11 12.4 5.4 2.1-2.3 1-1 2.3z" fill="currentColor"/>',
  phone: '<path d="M7.4 4.2h2.3l1.5 3.9-1.9 1.4a10 10 0 0 0 5.2 5.2l1.4-1.9 3.9 1.5v2.3a2.4 2.4 0 0 1-2.6 2.4C10.700 18.400 5.600 13.300 5 6.800a2.400 2.400 0 0 1 2.400-2.600z"/><path d="M14.600 4.600a5.600 5.600 0 0 1 4.800 4.800"/>',
  book: '<rect x="4" y="5.400" width="16" height="14.200" rx="3"/><path d="M4 10h16M8.400 3.600v3.200M15.600 3.600v3.200"/><path d="m9.200 14.600 2 1.900 3.600-3.700"/>',
  chase: '<path d="M6.600 3.800h7.600l4 4v10a2.400 2.400 0 0 1-2.400 2.400H6.600a2 2 0 0 1-2-2V5.800a2 2 0 0 1 2-2z"/><path d="M13.800 10.200a2.300 2.300 0 0 0-4.300 1.200v2.200a2 2 0 0 1-1 1.900h5.700M8.200 12.700h3.900"/>',
  review: '<path d="M6.600 4.800h10.800a3 3 0 0 1 3 3v5.600a3 3 0 0 1-3 3h-4.800l-4.200 3.400v-3.400H6.600a3 3 0 0 1-3-3V7.800a3 3 0 0 1 3-3z"/><path d="M12 13.200c-2-1.300-3-2.300-3-3.400a1.500 1.500 0 0 1 3-.5 1.500 1.500 0 0 1 3 .5c0 1.100-1 2.100-3 3.400z" fill="currentColor"/>',
};
/* the plain tiles say what they do with a line icon, not a photo */
const mark = d => `<svg class="tl-i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const icon = k => `<i class="app is-${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg></i>`;

/* ---------- the first screen ---------- */
const FIRST = ['drive', 'pool', 'garden', 'ext', 'heat', 'roof', 'salon'];
/* these four get finished in front of you: the photo from before is underneath and the new one is laid over it (t-<trade>-0.webp) */
const DONE = ['drive', 'pool', 'garden', 'ext'];
const thumb = (b, n, i, cls = '') => `<img${cls} src="${b}assets/yours/t-${n}.webp" width="560" height="380" alt=""${i < 6 ? ' fetchpriority="high"' : ''} decoding="async">`;
const tile = (b, k, i) => `<a class="tl${FIRST.includes(k) ? '' : ' is-rest'}${k === 'other' ? ' is-other' : ''}${DONE.includes(k) ? ' is-do' : ''}" href="${b}${T[k].href}" data-trade="${k}">${DONE.includes(k) ? thumb(b, k + '-0', i) + thumb(b, k, i, ' class="tl-a"') : k === 'other' ? mark('<path d="M5 19l1-4.200L15.800 5a2 2 0 0 1 2.900 0l.3.300a2 2 0 0 1 0 2.900L9.200 18z"/><path d="m13.800 7 3.200 3.200"/>') : thumb(b, k, i)}<span>${k === 'other' ? 'Something else' : T[k].n}</span></a>`;
const first = b => `<section class="os" id="os" data-step="trade" aria-label="See your business set up">
  <div class="os-wall" aria-hidden="true"><canvas></canvas></div>
  <div class="os-in">
    <div class="tom" id="tom">
      <div class="tom-top"><span class="tom-i" aria-hidden="true">T</span><span class="tom-n"><b>Tom</b><small>Skales</small></span><span class="tom-s" data-count>Step 1 of 5</span></div>
      <div class="tom-b" data-tom>
        <h1 id="h-top" tabindex="-1">See your business run itself.</h1>
        <p class="tom-p" data-hello>${esc(P.HELLO.any)}</p>
        <p class="tom-a"><a class="lnk" href="${b}book/">Rather just talk? Book a call</a><button class="lnk" type="button" data-down>What it costs, and other questions</button></p>
      </div>
    </div>
    <div class="win" id="win">
      <div class="win-bar"><span class="ctl" aria-hidden="true"><i></i><i></i><i></i></span><b data-title>What do you do?</b></div>
      <div class="win-in" data-win><div class="tls">${Object.keys(T).map((k, i) => tile(b, k, i)).join('')}<button class="tl is-tog" type="button" data-all>${mark('<path d="M12 5v14M5 12h14"/>')}<span>More trades</span></button><button class="tl is-less" type="button" data-less>${mark('<path d="m14.500 5.500-6.500 6.500 6.500 6.500"/>')}<span>Back</span></button></div></div>
    </div>
  </div>
  <ul class="dock" aria-label="What gets set up">${P.APPS.map(a => `<li data-app="${a.k}">${icon(a.k)}<span>${a.n}</span></li>`).join('')}</ul>
  <div class="toasts" data-toasts role="status"></div>
</section>`;

/* ---------- for anyone who would rather read ---------- */
const LINK = { site: 'services/websites/', phone: 'services/ai-receptionist/', book: 'services/booking-and-crm/', chase: 'services/follow-up-automation/', review: 'automations/' };
const LONG = {
  site: 'Drawn, written and coded for your business. Customers can see the job, see a guide price and send you the details.',
  phone: 'An AI assistant answers when you can’t. It says it is one, asks what they need, books the job and knows when to hand over to you.',
  book: 'Your real free times, booked by the customer. Reminders go out on their own, and every job sits in one place.',
  chase: 'Quotes go out, get chased and get paid. Nothing sits in your drafts, and nobody has to be asked twice by you.',
  review: 'Every finished job gets asked for a review the same day, while they’re still pleased with it.',
};
const read = b => `<section class="rd" id="what" aria-labelledby="h-what"><div class="wrap">
  <div class="rd-h"><h2 id="h-what">Five parts, one setup.</h2><p class="lead">Have the lot, or start with the one that’s costing you jobs.</p></div>
  <ul class="rd-apps">${P.APPS.map(a => `<li><a href="${b}${LINK[a.k]}">${icon(a.k)}<h3>${a.n}</h3><p>${LONG[a.k]}</p></a></li>`).join('')}</ul>
</div></section>`;

const SHOW = Y.ROOM.filter(r => r.key);
const show = b => `<section class="rd" id="work" aria-labelledby="h-work"><div class="wrap">
  <div class="rd-h"><h2 id="h-work">Have a go on one.</h2><p class="lead">Drag the photo. On the finished site your customer picks the look, sees a price and sends you the job.</p></div>
  <div class="yh-show" data-room="home">${ba(b, 'drive')}
    <div class="yh-bar"><div class="yh-tabs" role="group" aria-label="Pick a build">${SHOW.map((r, i) => `<button type="button" data-k="${r.key}" data-app="${r.app}" aria-pressed="${!i}">${r.h}</button>`).join('')}</div>
    <div class="yh-acts"><a class="btn btn-glass" data-try href="${b}live/${SHOW[0].app}/">Open the full site</a><a class="btn btn-glass" href="${b}work/">All the work</a></div></div>
  </div>
</div></section>`;

const QA = [
  ['What does it cost?', 'One flat price for the parts you want. We agree it on the call, before anything starts, and it doesn’t move unless you ask for something extra. Phone answering and texts also have a small running cost, billed by the companies that carry them, and you get that figure on the call too.'],
  ['Do I have to have all five?', 'No. Plenty of people start with the website or the phone and add the rest later. They’re built to join up when you do.'],
  ['Who owns it?', 'You do. The domain, the code and the accounts are in your name from day one, so nothing is rented back to you.'],
  ['Will customers know the phone is AI?', 'Yes. It says so when it picks up, and it passes the call to you when someone asks for a person or it isn’t sure.'],
  ['What happens on the call?', 'Forty-five minutes with me on Google Meet. We go through how work reaches you now, I show you it running, and we work out the price.'],
];
const who = b => `<section class="rd" id="who" aria-labelledby="h-who"><div class="wrap rd-two">
  <div><h2 id="h-who">You deal with me.</h2><p class="lead">I’m ${esc(site.founder.name)}. I run ${site.name} on my own from the UK, so the person on the call is the person who builds it, by hand, and the person you message afterwards.</p>
    <p class="rd-go"><button class="btn btn-live" type="button" data-up>See yours</button><a class="btn btn-glass" href="${b}book/">Book a call</a></p></div>
  <div class="faq rd-faq">${QA.map(([q, a]) => `<details><summary><h3>${q}</h3></summary><p>${a}</p></details>`).join('')}</div>
</div></section>`;

const data = (o, id = 'yours-data') => `<script type="application/json" id="${id}">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const slim = Object.fromEntries(SHOW.map(r => [r.key, { seq: T[r.key].seq, o: T[r.key].o }]));

/* what the guided path needs on the page: / and /ig/ both carry it */
const live = Object.fromEntries(RECENT.filter(x => ['ferncroft', 'tarnwell-pools', 'wrenlow', 'wrenfield', 'ostro-air'].includes(x.slug)).map(x => [x.slug, x.name]));
const pathData = () => data({ T: P.forPage(), APPS: P.APPS, SNAGS: P.SNAGS, HELLO: P.HELLO, LIVE: { drive: 'ferncroft', pool: 'tarnwell-pools', garden: 'wrenlow', ext: 'wrenfield', air: 'ostro-air' }, NAMES: live, CTL: L.ver('controls.js'), ROOM: require('./start.js').BUILD_ROOM }, 'path-data');

module.exports = { ba, photo, data, icon, T, first, pathData, pages: [{
  url: '/', og: 'home', priority: 1.0, changefreq: 'weekly',
  meta: { key: 'home', title: 'See your business run itself.', kicker: `${site.name} · websites · AI phone answering · bookings · UK`, sub: 'Type your name in and watch it get set up. For UK service businesses.', image: 'assets/apps/ferncroft.webp' },
  render(b){
    const title = `Websites & booking systems for UK trades | ${site.legalName}`;
    const description = 'Websites, AI phone answering, online booking, quotes and reviews for UK service businesses. Type your business name and watch yours get set up.';
    const nodes = [
      L.webPage({ path: '/', title, description, extra: { primaryImageOfPage: { '@type': 'ImageObject', url: L.abs('/og/home.png') } } }),
      { '@type': 'ItemList', name: 'Example CRMs and websites', itemListElement: RECENT.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: L.abs(x.slug === 'emberwell' ? '/crm/' : `/work/${x.slug}/`), name: x.name })) },
      { '@type': 'FAQPage', '@id': L.abs('/') + '#faq', mainEntity: QA.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ];
    const body = `
${L.header(b, 'home')}
<main id="main" class="fr is-desk">
${first(b)}
<div class="sheet"><button class="os-up" type="button" data-down aria-label="More below: the five parts, what it costs, who builds it"></button>
${read(b)}
${show(b)}
${who(b)}
<p class="yh-note wrap">The businesses, prices, people and messages in these demos are made up.</p>
</div>
</main>
${L.footer(b, { mbar: false })}
${data({ TRADES: slim })}
${pathData()}`;
    return L.page(L.head({ b, path: '/', title, description, og: 'home', css: ['yours.css', 'path.css'], nodes, palette: L.BRAND }), body, L.scripts(b, ['lead.js', 'wall.js', 'path.js', 'yours.js']));
  }
}]};
