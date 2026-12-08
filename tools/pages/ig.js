/* /ig/ : where the Instagram bio link lands. One job: a call booked, with as little in the way as possible.
   The calendar is in the first screen (beside the headline on a laptop, straight under it on a phone), so booking
   takes no scrolling, no form and no second page. Proof comes after, for the people who are not sure yet: the
   recorded AI calls from /ai/, then the website, CRM, booking and text-back demos as four pictures to tap.
   The site's menu and big footer are left off so nothing leads away from the calendar. A bar on phones brings
   them back to it. No customers, no numbers. One quiet line points learners to the Build Room so they do not
   book a call they will never buy from. noindex: a landing page, not a search page. */
const L = require('../lib.js');
const V = require('../voice/embed.js');
const { site, esc } = L;

const BUILD_ROOM = 'https://www.skool.com/build-room-1412/about';
const TICKS = [
  'I show you what I would build for your business.',
  'A flat price, agreed before anything starts.',
  'Not a fit? You will hear that on the call.',
];
const BUILDS = [
  { h: 'Websites', t: 'Hand-built to turn a visit into a name and a number.', href: 'work/websites/', img: 'assets/phones/09.webp', w: 585, hh: 1266, alt: 'A demonstration website for a made-up accountancy firm, shown on a phone' },
  { h: 'CRM and pipeline', t: 'Every enquiry in one place. Follow-ups send themselves.', href: 'try/crm-board/', img: 'assets/try/crm-board.webp', w: 900, hh: 692, alt: 'The CRM board demo: enquiries moving from quoted to booked to done', land: true },
  { h: 'Online booking', t: 'Customers take a slot themselves, held by a deposit.', href: 'try/booking/', img: 'assets/try/booking.webp', w: 480, hh: 1002, alt: 'The booking demo: a heating firm’s diary with a job booked overnight' },
  { h: 'Missed-call text-back', t: 'The call you could not take gets a text, and gets booked.', href: 'try/missed-call/', img: 'assets/try/missed-call.webp', w: 480, hh: 1002, alt: 'The missed-call demo: a text sent back to a caller within a minute' },
];

module.exports = { pages: [{
  url: '/ig/', og: 'book', noindex: true, sitemap: false,
  render(b){
    const title = `Book a free call | AI employees, websites and CRMs | ${site.name}`;
    const description = 'Pick a time for a free 45-minute call with Tom, who builds AI employees, websites and CRMs for UK service businesses. The calendar is on the page.';
    const nodes = [L.webPage({ path: '/ig/', title, description })];
    const body = `
${L.header(b, 'book')}
<script>document.querySelector('.site-head').classList.add('on-dark','ig-head');try{sessionStorage.getItem('sk_src')||sessionStorage.setItem('sk_src','instagram')}catch(e){}</script>
<main id="main" class="home ai ig">
<section class="ig-hero" aria-labelledby="h-top">
  <div class="wrap ig-split">
    <div class="ig-copy">
      <h1 id="h-top">Calls answered. Quotes chased. Diary full.</h1>
      <p class="ig-sub"><strong>I build AI employees, websites and CRMs for service businesses.</strong> Pick a time and I will show you what I would build for yours.</p>
      <ul class="ig-ticks">${TICKS.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    </div>
    <div class="ig-calwrap">
      <p class="ig-cal-top"><i aria-hidden="true"></i>Free &middot; 45 minutes &middot; with Tom, who builds it</p>
      <div class="ig-cal" id="book" data-trades="{}">
        <div id="calendly" class="calendly" aria-live="polite"><p class="ig-wait">Loading the calendar&hellip;</p></div>
        <div id="fallback" class="fallback" hidden>
          <p class="lead">The calendar did not load here. Send a message and you will get a reply with times to choose from.</p>
          <div class="hs-ctas">${site.whatsapp ? `<a class="btn btn-live" id="fbWa" href="${L.waHref('Hi Tom, I would like to book a call.')}">Send on WhatsApp</a>` : ''}<a class="btn btn-glass" id="fbMail" href="mailto:${esc(site.email)}?subject=${encodeURIComponent('Call request')}">Send by email</a></div>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="hs" aria-labelledby="h-hear">
  <div class="wrap">
    <div class="hs-head">
      <p class="kick">Not sure yet?</p>
      <h2 id="h-hear">Hear an AI employee take a call</h2>
      <p class="lead">Three recorded calls to made-up businesses. Press play on any of them; each takes a minute or two.</p>
    </div>
    ${V.stage(b)}
  </div>
</section>
<section class="hs" aria-labelledby="h-more">
  <div class="wrap">
    <div class="hs-head">
      <p class="kick">Not only the phone</p>
      <h2 id="h-more">Websites, CRMs and the rest, running live</h2>
      <p class="lead">Take one part or all of it. Tap any of these and use it, with nothing to install or sign up for.</p>
    </div>
    <ul class="ig-builds">${BUILDS.map(x => `<li><a href="${b}${x.href}">
      <span class="ig-shot${x.land ? ' is-land' : ''}"><img src="${b}${x.img}" width="${x.w}" height="${x.hh}" alt="${esc(x.alt)}" loading="lazy" decoding="async"></span>
      <b>${esc(x.h)}</b><span>${esc(x.t)}</span></a></li>`).join('')}</ul>
    <p class="ig-also">More AI to open: <a href="${b}demos/ai-receptionist/">the AI receptionist by text</a> and <a href="${b}demos/ai-team/">the AI team</a>.</p>
  </div>
</section>
<section class="hs ig-end" aria-labelledby="h-end">
  <div class="wrap">
    <h2 id="h-end">See what I would build for you</h2>
    <div class="hs-ctas"><a class="btn btn-live btn-lg" href="#book">Pick a time</a><span>Free &middot; 45 minutes &middot; no pitch deck</span></div>
    <p class="ig-learn">Here to learn how to build this yourself, not to have it built? <a href="${BUILD_ROOM}" rel="noopener">Join the free Build Room</a>.</p>
  </div>
</section>
</main>
<a class="ig-bar off" id="igBar" href="#book">Book a free call</a>
<script>(function(){var b=document.getElementById('igBar'),c=document.getElementById('book');if(!b||!c||!('IntersectionObserver' in window))return;new IntersectionObserver(function(e){b.classList.toggle('off',e[0].isIntersecting)}).observe(c)})()</script>
<footer class="ig-foot"><div class="wrap"><span>&copy; <span data-year></span> ${esc(site.name)} &middot; ${esc(site.areaServed)}</span><span>Every business in the demos is invented.</span><nav aria-label="Legal">${L.legal(b)}</nav></div></footer>`;
    return L.page(L.head({ b, path: '/ig/', title, description, og: 'book', noindex: true, css: ['home.css', V.css, 'ai.css', 'ig.css'], nodes, palette: L.BRAND, theme: '#0A0B0D', dark: false,
      preconnect: /calendly\.com/.test(site.calendly || '') ? ['https://assets.calendly.com', 'https://calendly.com'] : [] }), body,
      L.scripts(b, [V.js, 'book.js']));
  }
}]};
