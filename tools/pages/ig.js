/* /ig/ : where the link on Instagram lands. Phone first. People tap something that works before they are asked for
   anything, and the one button goes to /start/, which asks who they are and what they need before it shows the calendar.
   assets/ig.js marks the visit as Instagram for the whole session, so the lead says so wherever they book from. */
const L = require('../lib.js');
const { site, esc } = L;
const { BUILD_ROOM } = require('./start.js');
const APP = Object.fromEntries(require('../../data/apps.js').map(x => [x.slug, x]));
const TILES = [['ferncroft', 'Design a driveway'], ['tarnwell-pools', 'Shape a pool'], ['hartsorrel', 'Build a garden in 3D'], ['wrenfield', 'Put an extension on a house'], ['emberwell', 'Run a whole business'], ['orrinshaw', 'Meet 15 AI agents']];
const PHONE = { hartsorrel: 'hartsorrel-3d' };
const PIC = { 'tarnwell-pools': 'tarnwell-pools-shape' };
module.exports = { pages: [{
  url: '/ig/', og: 'ig', noindex: true, sitemap: false,
  meta: { key: 'ig', title: 'All of these work. Have a go.', kicker: 'Skales Studio', sub: 'Websites, visualisers and CRMs for service businesses.', image: 'assets/apps/ferncroft.webp' },
  render(b){
    const title = `Try what I build | ${site.name}`, description = 'Websites, visualisers and CRMs for service businesses. Tap one and use it, then tell me what you need and pick a time to talk.';
    const go = `${b}start/`;
    const tile = ([s, t], i) => { const x = APP[s]; return `<a class="ig-t" href="${b}live/${s}/${x.tool ? '#' + x.tool.h : ''}"><picture><source media="(max-width: 759px)" srcset="${b}assets/apps/${s === 'emberwell' ? 'emberwell-m-schedule' : (PHONE[s] || PIC[s] || s) + '-ph'}.webp" width="780" height="1688"><img src="${b}assets/apps/${PIC[s] || s}-800.webp" width="800" height="500" alt="${esc(x.name)}: ${esc(x.short)}"${i > 1 ? ' loading="lazy"' : ''} decoding="async"></picture><b>${esc(t)}</b><span>${esc(x.trade)}</span></a>`; };
    const body = `
<a class="skip" href="#main">Skip to content</a>
<header class="ig-top"><a class="wordmark" href="${b}" aria-label="${esc(site.name)}, home">${esc(site.wordmark.a)}<i>${esc(site.wordmark.x)}</i>${esc(site.wordmark.b)}</a><a class="ig-all" href="${b}work/">All the work</a></header>
<main id="main" class="ig">
  <section class="ig-in">
    <h1>All of these work. Have a go.</h1>
    <p>I build websites, visualisers and CRMs for service businesses. Tap one and use it like it is yours.</p>
    <a class="btn btn-live btn-lg" id="igGo" href="${go}">Get one for my business</a>
    <p class="ig-s">Six quick questions, then you pick a time to talk.</p>
  </section>
  <section class="ig-g" aria-label="Demos to try">${TILES.map(tile).join('')}</section>
  <section class="ig-how">
    <h2>What happens on the call</h2>
    <p>It is 45 minutes on Google Meet with me, Tom. I will have looked at your business first. You tell me where jobs are slipping away, I show you what I would build, and you get a flat price afterwards.</p>
    <p>Please only book a time you can make. If something comes up you can move it from the email, even on the day.</p>
    <a class="btn btn-live btn-lg" href="${go}">Get one for my business</a>
  </section>
  <section class="ig-learn">
    <h2>Here to learn how it is done?</h2>
    <p>The calls are for businesses that want something built. For everyone else there is the Build Room, which is free to join.</p>
    <a class="btn btn-glass btn-lg" href="${BUILD_ROOM}" rel="noopener">Join the Build Room</a>
  </section>
  <footer class="ig-f"><a href="${b}">${esc(site.domain || 'skales.studio')}</a><a href="${b}privacy/">Privacy</a><span>Every business in the demos is made up.</span></footer>
</main>
<div class="ig-bar" id="igBar" hidden><a class="btn btn-live btn-lg" href="${go}">Get one for my business</a></div>`;
    return L.page(L.head({ b, path: '/ig/', title, description, og: 'ig', nodes: [L.webPage({ path: '/ig/', title, description })], noindex: true, css: ['ig.css'], palette: L.BRAND, dark: false }), body, L.scripts(b, ['ig.js']));
  }
}] };
