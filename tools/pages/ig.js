/* /ig/ : where the Instagram bio link lands. One job: a call booked. The bio promises "AI employees for service
   businesses" and "see what I'd build for you", so the page opens on the same words, lets them hear an agent take a
   call (the recorded examples from /ai/), shows two demos to open, says what the call is, and puts the calendar on
   the page. No customers, no numbers, no questions first. One quiet line at the foot points learners to the Build Room
   so they do not book a call they will never buy from. noindex: a landing page, not a search page. */
const L = require('../lib.js');
const V = require('../voice/embed.js');
const AI = require('./ai.js');
const { site, esc } = L;

const BUILD_ROOM = 'https://www.skool.com/build-room-1412/about';
const CALL = [
  ['You talk, I listen.', 'How enquiries reach you now, and where they get lost: the missed calls, the quotes nobody chased, the gaps in the diary.'],
  ['I show you the build.', 'What I would set up for your business, on your screen, using demos like the ones above.'],
  ['You get a flat price.', 'Agreed before anything starts. If it is not a fit, you will hear that on the call.'],
];

module.exports = { pages: [{
  url: '/ig/', og: 'book', noindex: true, sitemap: false,
  render(b){
    const title = `AI employees for service businesses | ${site.name}`;
    const description = 'Hear an AI employee answer the phone and book the job for a UK service business, then pick a time for a free 45-minute call with Tom, who builds it.';
    const nodes = [L.webPage({ path: '/ig/', title, description })];
    const body = `
${L.header(b, 'book')}
<script>document.querySelector('.site-head').classList.add('on-dark');try{sessionStorage.getItem('sk_src')||sessionStorage.setItem('sk_src','instagram')}catch(e){}</script>
<main id="main" class="home ai ig">
<section class="hx ai-hero" aria-labelledby="h-top">
  <div class="wrap">
    <div class="hx-top">
      <h1 id="h-top">Calls answered. Quotes chased. Diary full.</h1>
      <div class="hx-side">
        <p class="hx-sub"><strong>I build AI employees for service businesses.</strong> Hear one take a call below, then pick a time and I will show you what I would build for yours.</p>
        <div class="ig-go"><a class="btn btn-live btn-lg" href="#book">Book a free call</a><span>45 minutes · with Tom · no pitch deck</span></div>
      </div>
    </div>
    <p class="ai-cue ig-cue">Three recorded calls to made-up businesses. Press play on any of them; each takes a minute or two.</p>
    ${V.stage(b)}
  </div>
</section>
<section class="hs" aria-labelledby="h-more">
  <div class="wrap">
    <div class="hs-head">
      <p class="kick">Do not take my word for it</p>
      <h2 id="h-more">Open these and use them</h2>
      <p class="lead">Both run in your browser, on your phone, with nothing to install or sign up for.</p>
    </div>
    <div class="ai-more">${AI.MORE.map(x => `<article class="ai-card">
      <a class="sys-shot" href="${b}${x.href}">
        <span class="chrome" aria-hidden="true"><i></i><i></i><i></i><span>${esc(x.bar)}</span></span>
        ${AI.shot(b, x.img, x.alt)}
      </a>
      <h3>${esc(x.h)}</h3>
      <p>${esc(x.p)}</p>
      <div class="ai-foot"><a class="btn btn-glass" href="${b}${x.href}">${esc(x.go)}</a><span>Fictional business · illustrative numbers</span></div>
    </article>`).join('')}</div>
  </div>
</section>
<section class="hs ig-book" id="book-top" aria-labelledby="h-book">
  <div class="wrap">
    <div class="hs-head">
      <p class="kick">The call</p>
      <h2 id="h-book">See what I would build for you</h2>
      <p class="lead">A free 45-minute call with me, Tom. I build every system myself, so you talk to the person who does the work.</p>
    </div>
    <ol class="ai-never ig-steps">${CALL.map(([h, t], i) => `<li><span class="n">${L.pad(i + 1)}</span><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join('')}</ol>
    <div class="ig-cal" id="book" data-trades="{}">
      <div id="calendly" class="calendly" aria-live="polite"><p class="ig-wait">Loading the calendar&hellip;</p></div>
      <div id="fallback" class="fallback" hidden>
        <p class="lead">The calendar did not load here. Send a message and you will get a reply with times to choose from.</p>
        <div class="hs-ctas">${site.whatsapp ? `<a class="btn btn-live" id="fbWa" href="${L.waHref('Hi Tom, I would like to book a call.')}">Send on WhatsApp</a>` : ''}<a class="btn btn-glass" id="fbMail" href="mailto:${esc(site.email)}?subject=${encodeURIComponent('Call request')}">Send by email</a></div>
      </div>
    </div>
    <p class="ig-learn">Here to learn how to build this yourself, not to have it built? <a href="${BUILD_ROOM}" rel="noopener">Join the free Build Room</a>.</p>
  </div>
</section>
</main>
${L.footer(b, { mbar: false, dark: true })}`;
    return L.page(L.head({ b, path: '/ig/', title, description, og: 'book', noindex: true, css: ['home.css', V.css, 'ai.css', 'ig.css'], nodes, palette: L.BRAND, theme: '#0A0B0D', dark: false,
      preconnect: /calendly\.com/.test(site.calendly || '') ? ['https://assets.calendly.com', 'https://calendly.com'] : [] }), body,
      L.scripts(b, [V.js, 'book.js']));
  }
}]};
