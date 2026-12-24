/* /privacy/ and /cookies/. Both are written from data/site.js, so they describe what the build actually
   does: no tag IDs means the pages say there are no ad or analytics cookies, and the booking tool, the
   lead forwarder and the host are named only once they are set. Change the config, rebuild, and the
   pages follow. Policy choices (how long enquiries are kept) are Tom's; edit them here. */
const L = require('../lib.js');
const { site, esc } = L;
const { parts: P } = require('./services.js');

const UPDATED = '24 December 2026';
const T = L.TRACK;
const hostCo = /github\.io/.test(site.origin) ? 'GitHub' : 'Vercel';   // skales.studio is served by Vercel (project skales-hero) since 2026-11-12
const host = hostCo === 'GitHub' ? 'GitHub Pages, run by GitHub' : 'Vercel, run by Vercel Inc.';
const booking = !site.calendly ? '' : /cal\.com/.test(site.calendly) ? 'Cal.com' : 'Calendly';
const tags = [T.pixel && 'the Meta Pixel', T.ga && 'Google Analytics', T.ads && 'Google Ads'].filter(Boolean);
const firms = [T.pixel && 'Meta', (T.ga || T.ads) && 'Google'].filter(Boolean);
const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const contact = `<a class="lnk" href="mailto:${esc(site.email)}">${esc(site.email)}</a>${site.whatsapp ? ', or message on WhatsApp' : ''}`;

const shell = ({ b, path, key, label, h1, answer, description, body, long }) => {
  const title = `${long || label} | ${site.name}`;
  const cr = [['Home', ''], [label, path.slice(1)]];
  const nodes = [L.webPage({ path, title, description }), P.crumbNodes(cr)];
  return L.page(L.head({ b, path, title, description, og: key, css: ['pages.css'], nodes }), `
${L.header(b, '')}
<main id="main" class="wrap">
  <article class="note lg">
    ${P.crumbs(b, cr)}
    <h1>${esc(h1)}</h1>
    <p class="lead answer">${answer}</p>
    <div class="prose">${body}
      <p class="lg-up">Last updated ${UPDATED}.</p>
    </div>
  </article>
</main>
${L.footer(b)}`, L.scripts(b));
};

const table = (head, rows) => `<div class="lg-t"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td data-label="${head[i]}">${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const privacy = {
  url: '/privacy/', og: 'privacy', priority: 0.3, changefreq: 'yearly',
  meta: { key: 'privacy', title: 'Privacy notice', kicker: 'Skales Studio', sub: 'What is collected, why, who sees it and how long it is kept.' },
  render(b){
    const bookLine = booking
      ? `They go to ${booking}, which runs the booking calendar, and I use them to prepare for the call.`
      : 'They are put into a message you send from your own WhatsApp or email, and I use them to prepare for the call.';
    const adsLine = tags.length
      ? `Only if you accept on the cookie banner. ${and(tags).replace(/^t/, 'T')} then record the pages you visit and actions like booking a call, so I can see which ads work and show them to people likely to need them. The <a class="lnk" href="${b}cookies/">cookies page</a> lists exactly what is set.`
      : 'None at the moment: the site runs no analytics or advertising tags. If that changes, a cookie banner will ask you first and this page will say so.';
    const sharers = [`the site’s host (${hostCo})`, 'Meta, which runs Instagram and delivers the messages and comments', booking && `${booking} for bookings`, site.leadEndpoint && 'the service that forwards case files by text', site.formKey && 'Web3Forms, which emails the forms to me', ...firms.map(f => `${f}, if you accept their cookies`)].filter(Boolean);
    const abroad = [hostCo, 'Google', booking, 'Meta'].filter(Boolean);
    const body = `
      <h2>Who is responsible for your information?</h2>
      <p>Tom Griffiths, trading as Skales Studio, in the United Kingdom. For anything on this page, email ${contact}.</p>

      <h2>What is collected, and why?</h2>
      <p><b>What the site does to suit you.</b> It uses what your browser sends on every visit: the kind of device, your local time, the page or link you came from. That sets the look, the wallpaper and the first line. It isn’t used to work out who you are, and none of it is sent to me unless you send me your details.</p>
      <p><b>The questions before a call.</b> The home page, the Instagram page and the booking page ask who you are, your business, your mobile and what you need. Your answers stay in your browser until you press the button on the last question. Then they are emailed to me${site.formKey ? ' through Web3Forms' : ''}, with where you came from, the kind of device, the time and the pages you looked at, so I can message you about the call, even if you do not pick a time. Before we talk I look up public information about your business: its website, Google listing, Companies House entry and trade registers. I do that because I have a legitimate interest in turning up prepared. Tell me to stop, or to delete it, and I will. The page also checks that the number and email look usable, in your browser.</p>
      ${site.formKey ? `<p><b>The enquiry form.</b> Your business details, answers, name, email and mobile. When you press Send they are emailed to me through Web3Forms, so I can reply; if you book a call, they go with the booking too.</p>
` : ''}      <p><b>Booking a call.</b> Your name, email and those answers. ${bookLine}</p>
      <p><b>The free teardown.</b> Your name, number and a line about your business, sent from your own WhatsApp or email.</p>
      <p><b>Messages.</b> Whatever you send me by email, WhatsApp or Instagram, so I can reply.</p>
      <p><b>The live demos.</b> Anything you type into the demos on /try/ stays in your browser and is not sent anywhere.</p>
      <p><b>Visiting the site.</b> The site is hosted on ${host}, which keeps standard server logs (IP address, browser and the pages requested) to keep it running and secure. The fonts load from Google Fonts, so Google receives your IP address when a page loads.</p>
      <p><b>Ads and analytics.</b> ${adsLine}</p>
      <p><b>Clients.</b> If we work together: your contact and business details, the accounts and content the build needs, and invoices.</p>

      <h2>Instagram messages and comments</h2>
      <p>Skales Studio has an app on the Meta platform, connected only to my own Instagram account (${esc(site.instagramHandle)}), through Meta’s Instagram API. It lets me see and reply to the direct messages and comments people send that account, including some replies that are sent automatically, such as sending a link when someone comments a keyword.</p>
      <p>When you message or comment on ${esc(site.instagramHandle)}, the app receives from Meta: your Instagram user ID for my account, your username and display name, the text of your message or comment, anything you attach to it, and when it was sent. It uses them only to read and answer you, to send what you asked for, and to keep the conversation together so I can follow up.</p>
      <p>The app does not ask you to log in, does not see your password, your followers or your other messages, and does not post anything for you. Your Instagram information is never sold, never used to build advertising profiles, and never passed to anyone except the services that run the replies for me. It is handled under Meta’s Platform Terms as well as this notice.</p>
      <p>Instagram conversations are deleted within 12 months of the last message, unless we start working together. You can have them deleted sooner at any time: the <a class="lnk" href="${b}data-deletion/">data deletion page</a> says how.</p>

      <h2>On what basis?</h2>
      <p>Replying to an enquiry you started and preparing a quote: steps you asked for before a contract, and my legitimate interest in answering. Doing the work: the contract. Keeping invoices and records: the law. Instagram messages and comments: my legitimate interest in answering people who contact me. Server logs: my legitimate interest in keeping the site working and secure.${tags.length ? ' Advertising and analytics cookies: your consent, which you can take back at any time from Cookie settings.' : ''}</p>

      <h2>Who else sees it?</h2>
      <p>Nobody buys it, and it is never sold or swapped. The services that handle it for me are ${and(sharers)}, plus email and WhatsApp when you choose to use them, and anyone the law requires me to share it with.</p>

      <h2>Does it leave the UK?</h2>
      <p>Some of those services are run by companies based in the United States, including ${and(abroad)}. Where information goes outside the UK, it is covered by the safeguards UK data protection law requires, such as the UK to US data bridge or the contract clauses those companies use.</p>

      <h2>How long is it kept?</h2>
      <p>Enquiries that do not turn into work are deleted within 12 months of the last message. For clients, information is kept while we work together, and invoices and business records for as long as tax law requires.${tags.length ? ` ${and(firms)} keep ads and analytics data under their own retention settings, and your cookie choice stays in your browser until you clear it.` : ''}</p>

      <h2>What can you ask for?</h2>
      <p>You can ask to see what is held about you, have it corrected or deleted, restrict or object to how it is used, get a copy to take elsewhere${tags.length ? ', and take back your consent at any time' : ''}. Email ${contact}, and you will get an answer within one month.</p>
      <p>To have everything held about you deleted, including your Instagram messages and comments, follow the steps on the <a class="lnk" href="${b}data-deletion/">data deletion page</a>.</p>
      <p>If you are unhappy with how your information has been handled, you can complain to the Information Commissioner’s Office at <a class="lnk" href="https://ico.org.uk/make-a-complaint/" rel="noopener" target="_blank">ico.org.uk</a> or on 0303 123 1113.</p>`;
    return shell({ b, path: '/privacy/', key: 'privacy', label: 'Privacy notice', long: 'Privacy notice: your data and who sees it', h1: 'Privacy notice',
      answer: `Skales Studio is Tom Griffiths, one person in the United Kingdom. This page says what personal information the site and the studio collect, why, who else sees it, how long it is kept, and how to have it changed or deleted.`,
      description: 'What personal information Skales Studio collects through the site and enquiries, why, who sees it, how long it is kept, and your rights under UK law.', body });
  },
};

const cookies = {
  url: '/cookies/', og: 'cookies', priority: 0.3, changefreq: 'yearly',
  meta: { key: 'cookies', title: 'Cookies', kicker: 'Skales Studio', sub: tags.length ? 'Ad and analytics cookies only if you accept them.' : 'No ad or analytics cookies.' },
  render(b){
    const own = [
      ['Your answers on /start and your place in the demos', 'Session storage', 'Until you close the tab', 'So the questions and the demos keep your answers as you move between screens.'],
      ['Where you arrived from, such as the Instagram link', 'Session storage', 'Until you close the tab', 'So it can go with your booking, if you book a call.'],
      ...(tags.length ? [['Your cookie choice', 'Local storage', 'Until you clear it', 'So the banner does not ask you again on every page.']] : []),
    ];
    const opt = [
      ...(T.pixel ? [['<code>_fbp</code>', 'Meta', '3 months', 'Recognises your browser so Meta can tell which ads led to a visit or a booking.']] : []),
      ...(T.ga ? [['<code>_ga</code>', 'Google Analytics', '2 years', 'Counts visitors and how they move through the site.'], ['<code>_ga_…</code>', 'Google Analytics', '2 years', 'Keeps track of the current visit.']] : []),
      ...(T.ads ? [['<code>_gcl_au</code>', 'Google Ads', '3 months', 'Tells Google Ads which ads led to a booking.']] : []),
    ];
    const body = `
      <h2>What does the site store without asking?</h2>
      <p>Only what makes the pages you are using work. It stays in your browser and is not sent anywhere unless you choose to send it.</p>
      ${table(['What', 'Where', 'How long', 'Why'], own)}
      ${tags.length ? `
      <h2>What is set only if you accept?</h2>
      <p>Nothing on this list loads until you tap Accept. Reject, and none of it is set.</p>
      ${table(['Cookie', 'Set by', 'How long', 'Why'], opt)}
      <p>${and(firms)} may also use cookies on their own websites, under their own policies.</p>` : `
      <h2>Are there ad or analytics cookies?</h2>
      <p>No. The site runs no analytics or advertising tags at the moment. If that changes, a banner will ask you first, nothing will load unless you accept, and this page will list every cookie.</p>`}
      ${booking ? `
      <h2>What about the booking calendar?</h2>
      <p>The booking page loads ${booking}’s calendar so you can pick a time. ${booking} sets its own cookies to make the booking work, under its own privacy policy.</p>` : ''}
      <h2>How do you change your choice?</h2>
      <p>${tags.length ? '<button type="button" class="btn btn-ghost btn-sm" data-consent-open>Cookie settings</button></p><p>Or clear this site’s data in your browser settings.' : 'There is nothing to change at the moment. You can clear this site’s data in your browser settings at any time.'} The <a class="lnk" href="${b}privacy/">privacy notice</a> covers everything else.</p>`;
    return shell({ b, path: '/cookies/', key: 'cookies', label: 'Cookies', long: 'Cookies: what this site stores and why', h1: 'Cookies',
      answer: tags.length
        ? 'This site sets advertising and analytics cookies only if you accept them on the banner. Everything else it stores is there because you are using it, like your place in a demo, and stays in your browser.'
        : 'This site sets no advertising or analytics cookies. The little it stores is there because you are using it, like your place in a demo, and it stays in your browser.',
      description: tags.length
        ? 'The cookies Skales Studio uses, who sets them, how long they last, and how to accept, reject or change your choice at any time.'
        : 'Skales Studio sets no advertising or analytics cookies. What the site stores in your browser, why, for how long, and how to clear it.', body });
  },
};

const deletion = {
  url: '/data-deletion/', og: 'privacy', priority: 0.3, changefreq: 'yearly',
  meta: { key: 'privacy', title: 'Data deletion', kicker: 'Skales Studio', sub: 'How to have your information deleted, including Instagram messages.' },
  render(b){
    const ig = esc(site.instagramHandle);
    const mail = `<a class="lnk" href="mailto:${esc(site.email)}?subject=Delete%20my%20data">${esc(site.email)}</a>`;
    const body = `
      <h2>What can be deleted?</h2>
      <p>Everything Skales Studio holds about you: your Instagram user ID, username and name, your messages and comments to ${ig} and the replies to them, and any enquiry, booking details or emails you have sent.</p>

      <h2>How do you ask?</h2>
      <ol>
        <li>Email ${mail} with the subject <b>Delete my data</b>.</li>
        <li>Give your Instagram username, and the email address or phone number you used, if you contacted me another way too.</li>
        <li>If you prefer, send <b>Delete my data</b> as a direct message to ${ig} on Instagram${site.whatsapp ? ', or on WhatsApp' : ''} instead.</li>
      </ol>
      <p>You do not need to give a reason, and it costs nothing.</p>

      <h2>What happens next?</h2>
      <p>Your information is deleted within 30 days, and usually much sooner. You get a reply confirming it has been done. If I cannot tell which records are yours, I will ask you one question to find them, and nothing else.</p>
      <p>The only things kept are invoices and business records for clients, for as long as tax law requires, and those are not used for anything else.</p>

      <h2>What about Instagram itself?</h2>
      <p>Deleting your data here removes my copies. Your conversation also stays in Instagram until you delete it there: in the Instagram app, open the chat with ${ig}, then delete the messages or the whole chat. You can delete your own comments from the post at any time.</p>
      <p>The Skales Studio app is connected only to my own Instagram account. You never logged in to it, so there is nothing to disconnect in your Instagram or Facebook settings.</p>

      <p>The <a class="lnk" href="${b}privacy/">privacy notice</a> explains what is collected and why.</p>`;
    return shell({ b, path: '/data-deletion/', key: 'privacy', label: 'Data deletion', long: 'Data deletion: how to have your information removed', h1: 'Data deletion',
      answer: `You can have everything Skales Studio holds about you deleted, including your Instagram messages and comments to ${ig}. Email ${mail} with the subject Delete my data, and it is done within 30 days.`,
      description: 'How to have your information deleted by Skales Studio, including Instagram messages and comments, how long it takes and what you get back.', body });
  },
};

module.exports = { pages: [privacy, cookies, deletion] };
