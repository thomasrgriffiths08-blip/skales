/* /ig/ : where the link on Instagram lands. It is the same guided path as the front page (tools/pages/home.js), with a first line
   written for someone who has seen a build in a video, and one more question before the calendar: is it your business?
   assets/ig.js marks the visit as Instagram for the whole session, so the lead says so wherever they book from. */
const L = require('../lib.js');
const { site, esc } = L;
const { BUILD_ROOM } = require('./start.js');
const H = require('./home.js');
const APP = Object.fromEntries(require('../../data/apps.js').map(x => [x.slug, x]));
const TILES = [['ferncroft', 'Design a driveway'], ['tarnwell-pools', 'Shape a pool'], ['hartsorrel', 'Build a garden in 3D'], ['wrenfield', 'Put an extension on a house'], ['emberwell', 'Run a whole business'], ['orrinshaw', 'Meet 15 AI agents']];
const PHONE = { hartsorrel: 'hartsorrel-3d' };
const PIC = { 'tarnwell-pools': 'tarnwell-pools-shape' };
module.exports = { pages: [{
  url: '/ig/', og: 'ig', noindex: true, sitemap: false,
  meta: { key: 'ig', title: 'See your business run itself.', kicker: 'Skales Studio', sub: 'Websites, visualisers and CRMs for service businesses.', image: 'assets/apps/ferncroft.webp' },
  render(b){
    const title = `See your business run itself | ${site.name}`, description = 'Website, phone answering, bookings, quotes and reviews for service businesses. Say what you do and watch yours run.';
    const tile = ([s, t], i) => { const x = APP[s]; return `<a class="ig-t" href="${b}live/${s}/${x.tool ? '#' + x.tool.h : ''}"><picture><source media="(max-width: 759px)" srcset="${b}assets/apps/${s === 'emberwell' ? 'emberwell-m-schedule' : (PHONE[s] || PIC[s] || s) + '-ph'}.webp" width="780" height="1688"><img src="${b}assets/apps/${PIC[s] || s}-800.webp" width="800" height="500" alt="${esc(x.name)}: ${esc(x.short)}"${i > 1 ? ' loading="lazy"' : ''} decoding="async"></picture><b>${esc(t)}</b><span>${esc(x.trade)}</span></a>`; };
    const body = `
${L.header(b, 'home')}
<main id="main" class="fr is-desk">
${H.first(b)}
<div class="sheet"><div class="ig">
  <section class="ig-in"><h2>Or have a go on a finished one.</h2><p>Every one of these works. Tap it and use it like it’s yours.</p></section>
  <section class="ig-g" aria-label="Demos to try">${TILES.map(tile).join('')}</section>
  <section class="ig-how">
    <h2>What happens on the call</h2>
    <p>It’s 45 minutes on Google Meet with me, Tom. I’ll have looked at your business first. You tell me where jobs are slipping away, I show you yours running, and we agree a flat price.</p>
    <p>Please only book a time you can make. If something comes up you can move it from the email, even on the day.</p>
    <button class="btn btn-live btn-lg" type="button" data-up>See yours</button>
  </section>
  <section class="ig-learn">
    <h2>Here to learn how it’s done?</h2>
    <p>The calls are for businesses that want something built. For everyone else there is the Build Room, which is free to join.</p>
    <a class="btn btn-glass btn-lg" href="${BUILD_ROOM}" rel="noopener">Join the Build Room</a>
  </section>
</div></div>
</main>
${L.footer(b, { mbar: false })}
${H.pathData()}`;
    return L.page(L.head({ b, path: '/ig/', title, description, og: 'ig', nodes: [L.webPage({ path: '/ig/', title, description })], noindex: true, css: ['ig.css', 'path.css'], palette: L.BRAND, dark: false }), body, L.scripts(b, ['ig.js', 'lead.js', 'wall.js', 'path.js']));
  }
}] };
