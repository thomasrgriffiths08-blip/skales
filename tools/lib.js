/* Shared shell: head, header, footer, schema graph, the phone tile. Every page is built through
   here, so metadata, canonicals and structured data are consistent by construction.
   Links are RELATIVE via `b` (the path back to root) so the site works at the github.io
   subpath today and at a root domain later without touching a template. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const site = require('../data/site.js');
const builds = require('../data/builds.js');
const SERVICES = require('../data/services.js');

/* every stylesheet and script is linked with a short hash of its contents, so a browser that kept an old copy
   always fetches the new one after a change */
const VER = {};
const ver = f => {
  if (!(f in VER)){ try { VER[f] = crypto.createHash('md5').update(fs.readFileSync(path.join(__dirname, '..', 'assets', f))).digest('hex').slice(0, 8); } catch (e){ VER[f] = ''; } }
  return VER[f] ? f + '?v=' + VER[f] : f;
};
const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const pad = n => String(n).padStart(2, '0');
const abs = p => site.origin.replace(/\/$/, '') + '/' + String(p).replace(/^\//, '');
const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230071E3'/%3E%3Cpath d='M22 16v32M43 17L25 33l18 15' fill='none' stroke='%23FFFFFF' stroke-width='6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";
const UPDATED = new Date();
const monthYear = d => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;   // local, never toISOString

const waHref = (t) => 'https://wa.me/' + String(site.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(t);
/* ---------- colour: the site has one accent and borrows it from the running build ----------
   cInk   = black or white, whichever reads on the accent (button text)
   cText  = the accent darkened until it passes 4.5:1 on white (accent used as small type)
   sheet  = the accent at 14% into white (only the share cards use it now) */
const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const toHex = rgb => '#' + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const lum = rgb => { const c = rgb.map(v => v / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contrast = (a, b) => { const l1 = lum(a), l2 = lum(b), hi = Math.max(l1, l2), lo = Math.min(l1, l2); return (hi + .05) / (lo + .05); };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const TX = [20, 20, 22], WHITE = [255, 255, 255];
function world(c){
  const C = hex(c), sheet = mix(WHITE, C, .14);
  const cInk = contrast(C, WHITE) >= contrast(C, TX) ? '#FFFFFF' : '#141416';
  let t = C, i = 0; while (contrast(t, WHITE) < 4.5 && i < 24){ t = mix(t, TX, .1); i++; }
  return { sheet: toHex(sheet), cInk, cText: toHex(t), tx: toHex(TX) };
}
builds.forEach(x => Object.assign(x, world(x.c)));
const DEFAULT_CH = 17;
const defaultBuild = () => builds.find(x => x.n === DEFAULT_CH) || builds[0];
/* every Skales page wears the one brand colour; a build's own colours stay inside the build */
const BRAND = { c: '#0071E3', cInk: '#FFFFFF', cText: '#0066CC' };
const paletteStyle = () => `--c:${BRAND.c};--c-ink:${BRAND.cInk};--c-text:${BRAND.cText}`;

/* ---------- lanes: the four kinds of website and the two kinds of tool ----------
   `name` (Loud, Motion, Quiet, Direct) is an internal style label: it stays as data (sorting, filters, schema) and is
   never printed for a visitor. `label` is what a visitor reads. */
const LANES = {
  loud:     { kind: 'site', kindWord: 'Websites', name: 'Loud',     label: 'For gyms, bars, studios and events',      path: 'work/websites/', line: 'Big, bold, confident. The type is the image and one moment does the talking.', who: 'Gyms, bars, studios, events: anyone who needs to be noticed before they are compared.', question: 'When does a business need a loud website?', answer: 'When being remembered matters more than being reassured. A boxing club or a tattoo studio is chosen on feel, so the site moves, the type hits and there is one thing the visitor will describe to a friend. Everything still works: the number, the booking and the address are one tap away.' },
  motion:   { kind: 'site', kindWord: 'Websites', name: 'Motion',   label: 'For film, video and photography',         path: 'work/websites/', line: 'The page is the film: a showreel first screen, scroll-driven sequences, timecodes.', who: 'Film, video, drone and photography businesses: anyone selling moving pictures.', question: 'What does a website for a film or video business look like?', answer: 'Like a film. The work plays on the first screen, the visitor scrubs through it by scrolling, and the page carries a timecode. Footage is sized for phones so it starts fast, and the story reads even if you never scroll.' },
  quiet:    { kind: 'site', kindWord: 'Websites', name: 'Quiet',    label: 'For accountants, clinics and solicitors', path: 'work/websites/', line: 'Plain, calm, expensive. Almost nothing moves; the typography does the work.', who: 'Accountants, clinics, architects, solicitors: businesses whose customers are buying reassurance.', question: 'Why would a business choose a plain website?', answer: 'Because its customers are buying trust, not excitement. A quiet page uses real typography, generous space and one accent, and moves exactly once. It is harder to make than a loud one, because nothing is hiding behind an animation.' },
  direct:   { kind: 'site', kindWord: 'Websites', name: 'Direct',   label: 'For trades and local services',           path: 'work/websites/', line: 'Conversion first. One-tap call, a three-field form, the service area, no fluff.', who: 'Trades and local services that live off the phone.', question: 'What does a tradesperson’s website actually need?', answer: 'The number, a form with three fields, proof you cover their street and a reason to ring you rather than the next result. These pages load in a blink, put a call bar under the thumb on a phone and answer the question the customer typed into Google. The only animation is the one that proves a point.' },
  system:   { kind: 'tool', kindWord: 'The system', name: 'The system', label: 'The system', path: 'work/system/', line: 'One app for the whole business: the inbox, the diary, quotes, reviews, reminders and results.', who: 'Any business that takes enquiries and puts jobs in a diary, set up here for six made-up firms.', question: 'What does a business system for a trade actually do?', answer: 'It sits between the customer and the diary. A missed call gets a text back in seconds, the customer books a free time and pays a deposit, quotes chase themselves, every finished job asks for a review, and repeat work reminds itself. One app, every part connected, owned by the business.' },
};
const SITE_LANES = ['loud', 'motion', 'quiet', 'direct'], TOOL_LANES = ['system'];
const builtFor = (x) => {
  const t = (x.trade || x.biz || '').trim();
  return /^any\b/i.test(t) ? `built to work for ${t.toLowerCase()}` : `built for an invented ${t.toLowerCase()}`;
};
const laneOf = x => LANES[x.lane] || LANES[x.kind === 'site' ? 'quiet' : 'system'];
const kindWord = x => x.kind === 'site' ? 'Website' : 'Part of the system';
const forLine = x => x.lane === 'system' ? 'The system · six made-up businesses' : `${kindWord(x)} · ${x.trade || x.biz}`;
const WORDS = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const words = n => n < 20 ? WORDS[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + WORDS[n % 10] : '');
const Words = n => { const w = words(n); return w[0].toUpperCase() + w.slice(1); };
/* what is on show, in words: "Five CRMs and seventeen websites" */
const APPS = require('../data/apps.js');
const workLine = () => `${Words(APPS.filter(x => x.kind === 'crm').length)} CRMs and ${words(builds.filter(x => x.kind === 'site').length + APPS.filter(x => x.kind === 'site').length)} websites`;
const wordmark = (b) => `<a class="wordmark" href="${b || './'}" aria-label="${esc(site.name)} home">${esc(site.wordmark.a)}<i>${esc(site.wordmark.x)}</i>${esc(site.wordmark.b)}</a>`;

/* ---------- the tile: a build as it looks in use ----------
   A website is a phone, a tool is a screen. The still is the frame before its Show me moment starts
   (assets/clips/NN.webp); the clip (NN.mp4) plays once when the tile is in view (assets/site.js). */
const phoneSrc = (b, x) => `${b}assets/phones/${pad(x.n)}.webp`;
const clipSrc = (b, x, ext) => `${b}assets/clips/${pad(x.n)}.${ext}`;
const tile = (b, x, { dir = '', eager = false } = {}) => {
  const wide = x.kind === 'tool', w = wide ? 1280 : 600, h = wide ? 800 : 1077;
  return `<a class="tile${wide ? ' is-wide' : ''}" href="${b}work/${x.slug}/" data-n="${x.n}" data-kind="${x.kind}" data-lane="${x.lane}" data-trade="${esc(tradeKey(x))}">
  <span class="shell"><img src="${clipSrc(b, x, 'webp')}" width="${w}" height="${h}" alt="${esc(x.name)} ${wide ? 'on a laptop' : 'on a phone'}: ${esc(x.short)}"${eager ? '' : ' loading="lazy"'} decoding="async"><video muted playsinline preload="none" data-src="${clipSrc(b, x, 'mp4')}" aria-hidden="true"></video></span>
  <span class="cap">${dir ? `<span class="dir">${esc(dir)}</span>` : ''}<b>${esc(x.name)}</b><span>${esc(x.short)}</span><span class="for">${esc(forLine(x))}</span></span></a>`;
};
/* a mixed list goes out as two walls, the phones together and the screens together */
const wall = (b, list, cls = '') => {
  const sites = list.filter(x => x.kind === 'site'), tools = list.filter(x => x.kind === 'tool');
  const one = (l, c) => `<div class="wall${c}${cls ? ' ' + cls : ''}">${l.map(x => tile(b, x)).join('')}</div>`;
  if (sites.length && tools.length) return `<div class="walls">${one(sites, '')}${one(tools, ' wall-wide')}</div>`;
  return one(list, tools.length ? ' wall-wide' : '');
};
/* trades for the "your trade" filter: a build is for one trade, or for any (it then shows under all of them) */
const TRADES = [
  ['heating', 'Heating & plumbing', /heating|plumb|boiler/i], ['electrician', 'Electrician', /electric/i], ['roofer', 'Roofer', /roof/i],
  ['builder', 'Builder & kitchens', /kitchen|building/i], ['garage', 'Garage', /garage|mot|mechanic/i], ['salon', 'Hair & beauty', /salon|hair/i],
  ['cleaner', 'Cleaner', /clean/i], ['locksmith', 'Locksmith', /lock/i], ['tree', 'Gardens & trees', /tree|garden/i],
  ['restaurant', 'Restaurant', /restaurant|café|cafe/i], ['gym', 'Gym & coaching', /boxing|gym/i], ['tattoo', 'Tattoo studio', /tattoo/i],
  ['clinic', 'Clinic & physio', /physio|clinic/i], ['accountant', 'Accountant & broker', /accountant|mortgage|broker/i],
  ['creative', 'Studio, film & events', /architect|film|drone|festival|fragrance|design/i], ['software', 'Software', /software/i],
];
const tradeKey = x => {
  const t = x.trade || '';
  if (/^any/i.test(t)) return 'any';
  const hit = TRADES.find(([, , re]) => re.test(t) || re.test(x.biz || ''));
  return hit ? hit[0] : 'other';
};
/* the device: one live build in a phone. data-start boots it; thumbs are optional */
const device = (b, x, { thumbs = false } = {}) => `<div class="hero-device">
  <div class="device" id="device" data-start="${x.n}"><div class="screen"><div class="loading">Loading ${esc(x.name)}</div></div></div>
  <div class="device-cap">
    <div class="who"><b id="devName">${esc(x.name)}</b><span id="devWho">${esc(forLine(x))}</span></div>
    <div class="ways"><a id="devOpen" href="${b}demos/${x.slug}/#s=1">Full screen</a>${thumbs ? `<a id="devPage" href="${b}work/${x.slug}/">Its page</a>` : ''}</div>
  </div>
</div>${thumbs ? `<div class="thumbs" id="thumbs" role="tablist" aria-label="Choose a build"></div>` : ''}`;
/* the hero's phone: the build that fits the page, as a sharp still that turns into the running build on a
   wide screen (assets/hero-phone.js); on a phone it is a small card under the buttons, so the words come first */
const heroPhone = (b, x) => `<figure class="hph" data-hp="${x.slug}">
  <div class="hph-shell"><img src="${phoneSrc(b, x)}" width="585" height="1266" alt="${esc(x.name)} on a phone: ${esc(x.short)}" fetchpriority="high" decoding="async"></div>
  <figcaption><span class="hph-who"><b>${esc(x.name)}</b><span>${x.lane === 'system' ? 'The system, set up for six made-up businesses' : `${esc(kindWord(x))} for a made-up ${esc((x.trade || x.biz).toLowerCase())}`}<span class="hph-live">Running live</span></span></span><a class="hph-go" href="${b}demos/${x.slug}/#s=1">Use it <span aria-hidden="true">&rarr;</span></a></figcaption>
</figure>`;
const forgeInvite = (b, line) => `<section class="invite">
  <div class="wrap">
    <div><h2>Now see your own name on one.</h2><p>${line}</p></div>
    <a class="btn btn-live" href="${b}">Build mine</a>
  </div>
</section>`;
const ctaBand = (b, h, p, extra = '') => `<section class="cta-band">
  <div class="wrap grid">
    <div><h2>${h}</h2><p class="lead" style="margin-top:12px">${p}</p></div>
    <div class="cta-col"><a class="btn btn-live" href="${b}book/">Book a call</a>${extra}</div>
  </div>
</section>`;

/* ---------- schema ---------- */
const ORG_ID = abs('/#organization'), SITE_ID = abs('/#website'), PERSON_ID = abs('/#founder');
function baseGraph(){
  return [
    { '@type': 'Organization', '@id': ORG_ID, name: site.legalName, alternateName: site.name, legalName: site.legalName, url: abs('/'),
      description: site.tagline + '. ' + site.facts[0],
      founder: { '@id': PERSON_ID }, foundingDate: site.founded,
      areaServed: { '@type': 'Country', name: site.areaServed },
      knowsAbout: ['Web design for service businesses','Online booking systems','CRM for trades','Missed-call text-back automation','Customer follow-up automation','AI receptionists','AI phone agents','AI employees for small business admin','Business automation','Trades websites','Review request automation','Facebook and Instagram advertising','Google Ads','Local SEO'],
      sameAs: [site.instagram],
      contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: site.email, availableLanguage: 'en-GB', areaServed: 'GB' },
      logo: { '@type': 'ImageObject', url: abs('/og/icon.png'), width: 512, height: 512 }, image: abs('/og/home.png'),
      hasOfferCatalog: { '@type': 'OfferCatalog', name: site.legalName + ' services', itemListElement: SERVICES.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', '@id': abs(`/services/${s.slug}/`) + '#service', name: s.name, url: abs(`/services/${s.slug}/`) } })) } },
    { '@type': 'Person', '@id': PERSON_ID, name: site.founder.name, alternateName: site.founder.alternateName,
      jobTitle: site.founder.jobTitle, worksFor: { '@id': ORG_ID }, url: abs('/why/'), sameAs: [site.instagram], nationality: 'GB',
      description: `Builds the websites, booking systems, AI receptionists, AI employees and automation at ${site.name}, by hand, for UK service businesses.`,
      knowsAbout: ['Web design', 'Online booking systems', 'CRM for service businesses', 'Missed-call text-back', 'Follow-up automation', 'AI receptionists', 'AI employees', 'Business automation', 'Facebook and Instagram ads', 'Google Ads', 'Local SEO'] },
    { '@type': 'WebSite', '@id': SITE_ID, url: abs('/'), name: site.legalName, alternateName: site.name, description: site.tagline,
      publisher: { '@id': ORG_ID }, inLanguage: site.locale },
  ];
}
function breadcrumb(items){ // [{name, path}]
  return { '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({
    '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })) };
}
function webPage({ path, title, description, type = 'WebPage', extra = {} }){
  return Object.assign({ '@type': type, '@id': abs(path) + '#webpage', url: abs(path), name: title, description,
    isPartOf: { '@id': SITE_ID }, about: { '@id': ORG_ID }, inLanguage: site.locale,
    dateModified: iso(UPDATED) }, extra);
}
const jsonld = nodes => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [...baseGraph(), ...nodes] }).replace(/</g,'\\u003c')}</script>`;

/* ---------- head ----------
   BOOT runs before the first paint, so nobody sees the page change its mind. It sets, on <html>:
   data-os   mac, win, ios, ipad or android: the page wears the look of the machine it is on (assets/glass.css, assets/path.css)
   data-day  dawn, day, dusk or night, by the visitor's own clock: which wallpaper is up
   data-in   set inside Instagram's, Facebook's or TikTok's own browser
   Nothing is stored or sent. ?os=win and ?day=dusk show another look for the rest of the visit. */
const BOOT = `(function(d,n){var u=n.userAgent,p=(n.userAgentData&&n.userAgentData.platform)||n.platform||'',h=new Date().getHours(),q=location.search,o='mac',t=h<5||h>21?'night':h<10?'dawn':h<17?'day':'dusk';
if(/iPhone|iPod/.test(u))o='ios';else if(/iPad/.test(u)||(/Mac/.test(p)&&n.maxTouchPoints>1))o='ipad';else if(/Android/.test(u))o='android';else if(/Win/.test(p))o='win';
var g=function(k,l,v){var m=q.match(new RegExp('[?&]'+k+'=('+l+')(?![a-z])'));try{if(m)sessionStorage.setItem('sk_'+k,m[1]);return sessionStorage.getItem('sk_'+k)||v}catch(e){return m?m[1]:v}};
d.className+=' js';d.dataset.real=o==='mac'&&!/Mac/.test(p)?'pc':o;d.dataset.os=g('os','mac|win|ios|ipad|android',o);d.dataset.day=g('day','dawn|day|dusk|night',t);if(/Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview/.test(u))d.dataset.in='1'})(document.documentElement,navigator)`;
function head({ b, path, title, description, og, type = 'website', css = [], nodes = [], noindex = false, article, palette, preconnect = [], theme = '#FFFFFF', dark = true }){
  const canon = abs(path);
  return `<!doctype html>
<html lang="${site.locale}" style="${paletteStyle(palette || defaultBuild())}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>${BOOT}</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canon}">
${preconnect.map(u => `<link rel="preconnect" href="${u}">`).join('\n')}${preconnect.length ? '\n' : ''}${noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow,max-image-preview:large">'}
<meta name="theme-color" content="${theme}">
<meta name="author" content="${esc(site.founder.name)}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="en_GB">
<meta property="og:type" content="${type}">
<meta property="og:url" content="${canon}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${abs('/og/' + og + '.png')}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
${article ? `<meta property="article:published_time" content="${article.published}"><meta property="article:author" content="${esc(site.founder.name)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${abs('/og/' + og + '.png')}">
<link rel="icon" href="${FAVICON}">
<link rel="apple-touch-icon" href="${b}og/icon.png">
<link rel="manifest" href="${b}manifest.webmanifest">
<link rel="sitemap" type="application/xml" href="${b}sitemap.xml">
<link rel="preload" href="${b}assets/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${b}assets/${ver('site.css')}">
${[...css, 'glass.css'].map(c => `<link rel="stylesheet" href="${b}assets/${ver(c)}">`).join('\n')}
${jsonld(nodes)}
</head>`;
}

/* ---------- header / footer ----------
   The menu bar: the name, four places to go, and the two things worth pressing. "See yours" is the guided path on the front
   page, and every other page points at it, so there is always one obvious next step. On a phone the places fold into Menu,
   and See yours sits under the thumb. */
const NAV = [
  { key: 'work', label: 'Work', path: 'work/' },
  { key: 'services', label: 'What I build', path: 'services/' },
  { key: 'why', label: 'About', path: 'why/' },
  { key: 'faq', label: 'Questions', path: 'faq/' },
];
const isWork = k => ['work', 'websites', 'tools', 'system', 'try', 'crm', 'visualisers'].includes(k);
const seeYours = (b, o = {}) => `${b || './'}${o.t ? '?t=' + o.t + (o.k ? '&amp;k=' + encodeURIComponent(o.k) : '') : o.w ? '?w=' + o.w : ''}`;
function header(b, active, o = {}){
  const on = k => active === k || (k === 'work' && isWork(active)) ? ' aria-current="page"' : '', home = active === 'home';
  const links = NAV.map(n => `<a href="${b}${n.path}"${on(n.key)}>${n.label}</a>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-head hd${home ? ' is-home' : ''}">
  ${wordmark(b)}
  <nav class="hd-nav" aria-label="Main">${links}</nav>
  <div class="hd-end"><time class="hd-time" data-clock aria-hidden="true"></time><a class="hd-book" href="${b}book/">Book a call</a>${home ? '' : `<a class="hd-set" href="${seeYours(b, o)}" data-set>See yours</a>`}
    <details class="hd-more"><summary>Menu</summary><nav class="hd-sheet" aria-label="Menu">${links}<a href="${b}book/">Book a call</a>${site.whatsapp ? `<a data-wa="Hi Tom, found you through your site." href="${waHref('Hi Tom, found you through your site.')}">WhatsApp me</a>` : ''}</nav></details></div>
</header>${home || o.bar === false ? '' : `
<div class="gobar"><a class="btn btn-live" href="${seeYours(b, o)}" data-set>See one with your name on</a></div>`}`;
}
function footer(b, o = {}){
  const link = ([t, p]) => `<a href="${/^(https?:|mailto:)/.test(p) ? p : b + p}"${/^https?:/.test(p) ? ' target="_blank" rel="noopener"' : ''}>${esc(t)}</a>`;
  const work = [['All the work', 'work/'], ['Visualisers', 'visualisers/'], ['Live CRM', 'crm/'], ['Websites', 'work/websites/'], ['The system', 'work/system/'], ['AI calls and demos', 'ai/'], ['Try it: live demos', 'try/']];
  const services = [['All services', 'services/'], ['Websites', 'services/websites/'], ['Booking and CRM', 'services/booking-and-crm/'], ['AI receptionist', 'services/ai-receptionist/'], ['AI employees', 'services/ai-employees/'], ['Business automation', 'services/business-automation/'], ['Follow-up texts', 'services/follow-up-automation/'], ['Meta ads', 'services/meta-ads/'], ['Google ads', 'services/google-ads/']];
  const studio = [['Every automation', 'automations/'], ['SEO and GEO', 'seo/'], ['By trade', 'for/'], ['Compare', 'compare/'], ['Questions, answered', 'faq/'], ['About', 'why/'], ['Notes', 'notes/'], ['Book a call', 'book/'], ['Free teardown', 'teardown.html']];
  const contact = [[site.email, 'mailto:' + site.email], [site.instagramHandle + ' on Instagram', site.instagram]];
  return `${o.mbar !== true ? '' : `<nav class="mbar" aria-label="Quick actions"><a href="${b}work/">The work</a><a class="go" href="${b}book/">Book a call</a></nav>`}
<footer class="site-foot${o.dark === false ? '' : ' is-dark'}">
  <div class="wrap">
    <div class="f-top">
      <div class="f-brand">${wordmark(b)}<p>${esc(site.tagline)}. One person, ${esc(site.areaServed)}. ${esc(workLine())} running live on this site, every business in them invented.</p>
        <div class="f-contact"><h2>Contact</h2>${contact.map(link).join('')}${site.whatsapp ? `<a data-wa="Hi Tom, found you through your site." href="${waHref('Hi Tom, found you through your site.')}">WhatsApp</a>` : ''}</div></div>
      ${[['Work', work], ['Services', services], ['Studio', studio]].map(([h, l]) => `<details class="f-col" open><summary><h2>${h}</h2></summary>${l.map(link).join('')}</details>`).join('\n      ')}
    </div>
    <div class="f-row">
      <span>&copy; <span data-year></span> ${esc(site.name)} &middot; ${esc(site.areaServed)}</span>
      <span>Updated ${monthYear(UPDATED)}</span>
    </div>
    <p class="f-note">Every business, person, review and phone number in the demonstration builds on this site is invented. No client is named or shown anywhere.</p>
    <nav class="f-legal" aria-label="Legal">${legal(b)}</nav>
  </div>
</footer>`;
}
/* the ad and analytics tags, only when an ID is set; assets/consent.js holds them back until the visitor accepts */
const TRACK = { pixel: site.metaPixel || '', ga: site.googleTag || '', ads: site.googleAds || '', labels: site.googleAdsLabels || {} };
const tracking = !!(TRACK.pixel || TRACK.ga || TRACK.ads);
/* the short form in front of the calendar on /book/ and the home page (assets/lead.js does the checking and sending).
   `from` says which page it is on; `trades` lets a draft from the builder ride along. */
const NEEDS = [['website', 'A new website'], ['redo', 'My website redone'], ['visualiser', 'A visualiser for my website'], ['crm', 'A CRM or booking system'], ['ai', 'My phone answered by AI'], ['admin', 'Quotes and follow-up automated'], ['unsure', 'Not sure yet']];
function leadForm(b, from, trades){
  const H = from === 'book' ? 'h2' : 'h3';   // on /book/ the form is the first thing under the headline
  const f = (n, label, attrs, wide) => `<label class="lf-f${wide ? ' is-wide' : ''}"><span>${label}</span><input name="${n}" ${attrs}></label>`;
  return `<div class="lf" id="book-form" data-leadform="${from}"${trades ? ` data-trades="${esc(JSON.stringify(trades))}"` : ''}>
    <form novalidate>
      <${H}>First, who am I speaking to?</${H}>
      <div class="lf-g">
        ${f('name', 'Your name', 'type="text" autocomplete="name" maxlength="80" required')}
        ${f('biz', 'Business name', 'type="text" autocomplete="organization" maxlength="90" required')}
        ${f('tel', 'Mobile', 'type="tel" autocomplete="tel" inputmode="tel" maxlength="24" required')}
        ${f('mail', 'Email', 'type="email" autocomplete="email" inputmode="email" autocapitalize="none" maxlength="120" required')}
        ${f('site', 'Website, if you have one', 'type="text" inputmode="url" autocomplete="url" autocapitalize="none" maxlength="160"')}
        <label class="lf-f"><span>What do you need?</span><select name="need" required><option value="">Choose one</option>${NEEDS.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></label>
      </div>
      <label class="lf-hp" aria-hidden="true">Leave this empty<input type="checkbox" data-hp tabindex="-1" autocomplete="off"></label>
      <p class="lf-err" data-err hidden role="alert"></p>
      <button type="submit" class="btn btn-live btn-lg">See the times</button>
      <p class="lf-note">This sends your details to me, Tom, so I can message you before the call. There is no mailing list. <a class="lnk" href="${b}privacy/">Privacy</a></p>
    </form>
    <div class="lf-cal" data-cal-box hidden aria-live="polite"><p class="bk-wait">Loading the calendar&hellip;</p></div>
    <div class="lf-none" data-cal-none hidden><${H}>The calendar did not load here.</${H}><p>Send me a message and I will come back with times to choose from.</p>${site.whatsapp ? `<a class="btn btn-live" href="${waHref('Hi Tom, I would like to book a call.')}">Message me on WhatsApp</a>` : `<a class="btn btn-live" href="mailto:${esc(site.email)}?subject=Call%20request">Send an email</a>`}</div>
    <div class="lf-ok" data-booked hidden role="status"><${H}>Booked. One tap to confirm.</${H}><p>Send me this message so I know it is you and the number works. The Google Meet link is in your email.</p><a class="btn btn-live" data-confirm target="_blank" rel="noopener" href="${waHref('Hi Tom, I have just booked a call.')}">Confirm on WhatsApp</a></div>
  </div>`;
}
function scripts(b, extra = []){
  return [`<script>window.SITE=${JSON.stringify({ base: b, name: site.name, origin: site.origin, whatsapp: site.whatsapp, email: site.email, instagram: site.instagram, calendly: site.calendly, leadEndpoint: site.leadEndpoint || '', formKey: extra.includes('lead.js') ? site.formKey || '' : undefined, defaultCh: DEFAULT_CH, track: tracking ? TRACK : undefined, lazy: { 'viewer.css': ver('viewer.css'), 'viewer.js': ver('viewer.js'), 'builds.js': ver('builds.js') } })};</script>`,
    `<script src="${b}assets/${ver('site.js')}"></script>`, `<script src="${b}assets/${ver('glass.js')}"></script>`, ...(tracking ? ['consent.js'] : []).concat(extra).map(s => `<script src="${b}assets/${ver(s)}"></script>`)].join('\n');
}
const legal = b => `<a href="${b}privacy/">Privacy</a><a href="${b}cookies/">Cookies</a><a href="${b}data-deletion/">Data deletion</a>${tracking ? '<button type="button" data-consent-open hidden>Cookie settings</button>' : ''}`;
/* a heading never breaks at its own hyphen ("follow-/up", "text-/back"): hyphenated words in h1–h3 text are kept whole */
const keepHyphens = html => html.replace(/<(h[1-3])\b([^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, inner) =>
  `<${tag}${attrs}>${inner.split(/(<[^>]+>)/).map(part => part.startsWith('<') ? part : part.replace(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)+/gu, w => `<span class="nw">${w}</span>`)).join('')}</${tag}>`);
const page = (h, body, s) => `${h}\n<body>\n${keepHyphens(body)}\n${s}\n</body>\n</html>\n`;

site.facts = site.facts.map(f => f.replace('{{W}}', workLine()).replace('{{N}}', Words(builds.length)).replace('{{n}}', String(builds.length)));
/* a long paragraph on a phone shows its first sentence and a "Read more"; the rest stays in the page
   for search and is shown in full on wider screens (pages.css .fold) */
const fold = (text, cls = 'lead') => {
  const t = String(text), m = t.match(/^(.{60,}?[.?!])\s+(.{80,})$/s);
  return m ? `<p class="${cls} fold"><span>${esc(m[1])}</span><span class="more-t"> ${esc(m[2])}</span> <button class="more-b" type="button">Read more</button></p>` : `<p class="${cls}">${esc(t)}</p>`;
};
module.exports = { ver, seeYours, leadForm, BRAND, workLine, forLine, fold, tracking, TRACK, legal, LANES, builtFor, world, DEFAULT_CH, defaultBuild, paletteStyle, contrast, hex, SITE_LANES, TOOL_LANES, laneOf, kindWord, words, Words, waHref, site, builds, esc, pad, abs, head, header, footer, scripts, page, breadcrumb, webPage, ORG_ID, PERSON_ID, SITE_ID, UPDATED, monthYear, iso, tile, wall, device, ctaBand, forgeInvite, phoneSrc, clipSrc, heroPhone, TRADES, tradeKey };
