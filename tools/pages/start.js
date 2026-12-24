/* /start/ — the booking form behind the Instagram page, the ads and every "I want this" button. One question a screen:
   who they are, what they need, the business, how soon, the budget, then their details. Two things keep the diary clean:
   - people who build sites themselves, or are only looking, get the demos and the free Build Room instead of the calendar;
   - "just exploring" and the smallest budget send their details for a message first (CALL_RULES), not a 45-minute slot.
   Their answers are emailed to Tom the moment they are given (assets/lead.js), whether or not they go on to pick a time.
   noindex: a landing page, not a search page. The logic lives in assets/start.js. */
const L = require('../lib.js');
const { site, esc } = L;

const I = p => `<svg class="sf-i" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC = {
  globe: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18"/>'),
  redo: I('<path d="M20 11a8 8 0 0 0-14.3-4L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4L20 15"/><path d="M20 20v-5h-5"/>'),
  cal: I('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>'),
  phone: I('<path d="M6 3h3l1.5 5-2 1.5a12 12 0 0 0 6 6l1.5-2 5 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z"/>'),
  star: I('<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8Z"/>'),
  ads: I('<path d="M4 10v4h3l6 4V6l-6 4Z"/><path d="M17 9a4 4 0 0 1 0 6"/>'),
  up: I('<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
  search: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  badge: I('<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>'),
  clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  bolt: I('<path d="M13 3 5 13h6l-1 8 8-10h-6Z"/>'),
  spark: I('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z"/>'),
  crm: I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>'),
  compass: I('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>'),
  eye: I('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'),
  video: I('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>'),
  chat: I('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.1A8 8 0 1 1 20 12Z"/>'),
};

const WHO = [
  { v: 'owner', t: 'I own or run a business', i: 'badge' }, { v: 'staff', t: 'I work for one, and I’m sorting this for them', i: 'crm' },
  { v: 'maker', t: 'I build websites or run an agency', i: 'bolt' }, { v: 'looking', t: 'I’m learning, or just having a look', i: 'compass' }];
const QS = [
  { key: 'role', h: 'Which one is you?', sub: 'So I send you to the right place.', opts: WHO },
  { key: 'need', h: 'What do you need?', sub: 'Pick as many as you like.', multi: true, other: 'What else do you need?', opts: [
    { v: 'website', t: 'A new website', i: 'globe' }, { v: 'redo', t: 'My website redone', i: 'redo' },
    { v: 'visualiser', t: 'A visualiser customers can use', i: 'eye' }, { v: 'crm', t: 'A CRM built for my business', i: 'crm' },
    { v: 'booking', t: 'Online booking and a diary', i: 'cal' }, { v: 'receptionist', t: 'My phone answered by AI', i: 'phone' },
    { v: 'automation', t: 'Quotes, follow-up and admin automated', i: 'clock' }, { v: 'ads', t: 'Ads on Google or Instagram', i: 'ads' }, { v: 'other', t: 'Something else' }] },
  { key: 'when', h: 'When do you want to start?', sub: 'Pick the closest.', opts: [
    { v: 'asap', t: 'As soon as possible', i: 'bolt' }, { v: 'month', t: 'Within a month' }, { v: 'quarter', t: 'In one to three months' }, { v: 'exploring', t: 'Just exploring for now', i: 'compass' }] },
];
/* the budget slider: pounds. Tom's to set; nothing here is a quoted price. */
const BUDGET = { min: 3500, max: 15000, step: 500, start: 5000, bands: [['£750 to £1.5k', 750], ['£1.5k to £3.5k', 1500]] };
/* who is sent for a message first instead of the calendar. Empty both lists and everyone gets the calendar. */
const CALL_RULES = { when: ['exploring'], bands: ['£750 to £1.5k'] };
const BUILD_ROOM = 'https://www.skool.com/build-room-1412/about';   // Tom's free community, for people who want to learn it

const demo = (b, slug, t, sub, to) => `<a class="sf-demo" href="${b}${to || `work/${slug}/`}"><img src="${b}assets/apps/${slug}-800.webp" width="800" height="500" alt="${esc(sub)}" loading="lazy"><b>${esc(t)}</b><span>${esc(sub)}</span></a>`;
const demos = b => `<div class="sf-demos">${demo(b, 'tarnwell-pools', 'Draw a pool', 'The pool website')}${demo(b, 'emberwell', 'Run the office', 'The live CRM', 'crm/')}</div>`;

module.exports = { QS, BUILD_ROOM, pages: [{
  url: '/start/', og: 'start', noindex: true, sitemap: false,
  meta: { key: 'start', title: 'Tell me what you need.', kicker: 'Skales Studio · about a minute, then pick a time', sub: 'Answer a few quick questions, then book a call with Tom.' },
  render(b){
    const title = `Start here | ${site.name}`;
    const description = `A few quick questions about your business and what you need, then book a free call with Tom on the same page.`;
    const nodes = [L.webPage({ path: '/start/', title, description })];
    const q = (x, i) => `<section class="sf-s" data-s="${x.key}"${i ? ' hidden' : ''}>
      ${i ? '' : '<p class="sf-want" id="want" hidden></p>'}<${i ? 'h2' : 'h1'} tabindex="-1">${esc(x.h)}</${i ? 'h2' : 'h1'}><p class="sf-sub">${esc(x.sub)}</p>
      <div class="sf-opts" role="group" aria-label="${esc(x.h)}">${x.opts.map(o => `<button type="button" class="sf-o" data-k="${x.key}" data-v="${esc(o.v)}"${x.multi ? ' data-multi' : ''} aria-pressed="false">${o.i ? IC[o.i] : ''}<span>${esc(o.t)}</span></button>`).join('')}</div>
      ${x.other ? `<label class="sf-other" id="otherBox" hidden><span>${esc(x.other)}</span><input type="text" id="other" maxlength="120" autocomplete="off" placeholder="Type it here"></label>` : ''}
    </section>`;
    const body = `
<a class="skip" href="#main">Skip to content</a>
<header class="sf-top">
  <div class="sf-row"><a class="wordmark" href="${b}" aria-label="${esc(site.name)}, home">${esc(site.wordmark.a)}<i>${esc(site.wordmark.x)}</i>${esc(site.wordmark.b)}</a><span class="sf-count" id="count" aria-live="polite">1 of 6</span></div>
  <div class="sf-prog" aria-hidden="true"><i id="prog"></i></div>
</header>
<main id="main" class="sf">
  <form id="sf" novalidate>
    ${QS.slice(0, 2).map(q).join('')}
    <section class="sf-s" data-s="biz" hidden>
      <h2 tabindex="-1">Tell me about the business.</h2><p class="sf-sub">I look you up before we speak, so the call is about you.</p>
      <label class="sf-f"><span>Business name</span><input type="text" id="fBiz" autocomplete="organization" maxlength="90" required></label>
      <label class="sf-f"><span>What it does, and where</span><input type="text" id="fWhat" maxlength="140" placeholder="Resin driveways in Kent" required></label>
      <label class="sf-f"><span>Website or social page</span><input type="text" id="fSite" inputmode="url" autocomplete="url" autocapitalize="none" maxlength="160" placeholder="yourbusiness.co.uk or @yourbusiness"></label>
      <button type="button" class="sf-o sf-none-yet" id="noSite" aria-pressed="false"><span>Nothing online yet</span></button>
      <p class="sf-err" data-err hidden role="alert"></p>
    </section>
    ${QS.slice(2).map((x, i) => q(x, i + 1)).join('')}
    <section class="sf-s" data-s="budget" hidden>
      <h2 tabindex="-1">What budget are you working with?</h2><p class="sf-sub">Roughly, for the whole job. It tells me what to suggest.</p>
      <output class="sf-money" id="money" for="budget">&pound;5k</output>
      <input class="sf-range" type="range" id="budget" min="${BUDGET.min}" max="${BUDGET.max}" step="${BUDGET.step}" value="${BUDGET.start}" aria-label="Your budget in pounds">
      <div class="sf-ends"><span>&pound;3.5k</span><span>&pound;15k+</span></div>
      <button type="button" class="sf-o sf-else" id="elseBtn" aria-expanded="false" aria-controls="bands"><span>Less than that</span><svg class="sf-chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>
      <div class="sf-bands" id="bands" hidden>${BUDGET.bands.map(([t]) => `<button type="button" class="sf-o sf-band" data-band="${esc(t)}" aria-pressed="false"><span>${esc(t)}</span></button>`).join('')}</div>
    </section>
    <section class="sf-s" data-s="reach" hidden>
      <h2 tabindex="-1" id="reachH">Who am I speaking to?</h2><p class="sf-sub" id="reachSub">Then pick a time that suits you.</p>
      <label class="sf-f"><span>Your name</span><input type="text" id="fName" autocomplete="name" maxlength="80" required></label>
      <label class="sf-f"><span>Mobile, the one you use for WhatsApp</span><input type="tel" id="fTel" autocomplete="tel" inputmode="tel" maxlength="24" required></label>
      <label class="sf-f"><span>Email</span><input type="email" id="fMail" autocomplete="email" inputmode="email" autocapitalize="none" maxlength="120" required></label>
      <label class="sf-hp" aria-hidden="true">Leave this empty<input type="checkbox" data-hp tabindex="-1" autocomplete="off"></label>
      <p class="sf-err" data-err hidden role="alert"></p>
      <p class="sf-note">This sends your answers to me, Tom, so I can message you about it. There is no mailing list. <a class="lnk" href="${b}privacy/">Privacy</a></p>
    </section>
    <section class="sf-s sf-book" data-s="book" hidden>
      <button type="button" class="sf-backlink" data-back>&larr; Back</button>
      <h2 tabindex="-1">Pick a time you can make.</h2><p class="sf-sub">45 minutes on Google Meet, free, with me. Times are in your own time zone.</p>
      <div id="cal" class="sf-cal"><p class="sf-wait">Loading the calendar&hellip;</p></div>
      <div id="calNone" class="sf-none" hidden><p>The calendar did not load here. Send me a message and I will come back with times.</p><a class="btn btn-live" id="noneWa" href="${L.waHref('Hi Tom, I would like to book a call.')}">Message me on WhatsApp</a></div>
    </section>
    <section class="sf-s" data-s="booked" hidden>
      <h2 tabindex="-1">Booked. One tap to confirm.</h2>
      <p class="sf-sub">Send me the message below so I know it is you and the number works. The Google Meet link is in your email.</p>
      <p class="sf-after"><a class="btn btn-live btn-lg" id="confirm" target="_blank" rel="noopener" href="${L.waHref('Hi Tom, I’ve just booked a call.')}">Confirm on WhatsApp</a></p>
      <h3>Before we speak</h3>
      <ul class="sf-ready"><li>Have your website or social page open.</li><li>Think of the last job you lost, and why.</li><li>Can’t make it any more? Move it from the link in your email, even on the day.</li></ul>
    </section>
    <section class="sf-s" data-s="sent" hidden>
      <h2 tabindex="-1" id="sentH">Thanks. I’ve got it.</h2>
      <p class="sf-sub" id="sentMsg">I read every one of these myself and I’ll message you on WhatsApp.</p>
      <p class="sf-after" id="sentWa" hidden><a class="btn btn-live btn-lg" id="sentWaA" href="#">Send it on WhatsApp</a></p>
      <h3>Have a go while you wait</h3>
      ${demos(b)}
    </section>
    <section class="sf-s" data-s="look" hidden>
      <button type="button" class="sf-backlink" data-back>&larr; Back</button>
      <h2 tabindex="-1">Have a proper look round.</h2>
      <p class="sf-sub">The calendar is kept for businesses that want something built. Everything on the site is open to you, and all of it works.</p>
      ${demos(b)}
      <p class="sf-after sf-links"><a class="btn btn-live btn-lg" href="${b}work/">See every example</a><a class="btn btn-ghost btn-lg" href="${BUILD_ROOM}" rel="noopener">Learn it free in the Build Room</a></p>
    </section>
  </form>
  <noscript><p class="sf-sub">This page needs JavaScript for the questions. You can <a class="lnk" href="${L.waHref('Hi Tom, I would like to book a call.')}">message me on WhatsApp</a> instead.</p></noscript>
</main>
<div class="sf-bar" id="bar"><button type="button" class="btn btn-ghost" id="back" hidden>Back</button><button type="button" class="btn btn-live" id="next" hidden>Continue</button></div>
<script>window.STARTQS=${JSON.stringify(QS.map(x => ({ key: x.key, multi: !!x.multi, opts: x.opts.map(o => ({ v: o.v, t: o.t })) })))};window.STARTBUDGET=${JSON.stringify(BUDGET)};window.STARTRULES=${JSON.stringify(CALL_RULES)};window.STARTWANT=${JSON.stringify(Object.fromEntries(require('../../data/apps.js').map(x => [x.slug, [x.name, x.kind]])))};</script>`;
    return L.page(L.head({ b, path: '/start/', title, description, og: 'start', nodes, noindex: true, css: ['start.css'], dark: false, preconnect: site.calendly ? ['https://assets.calendly.com', 'https://calendly.com'] : [] }), body, L.scripts(b, ['lead.js', 'start.js']));
  }
}]};
