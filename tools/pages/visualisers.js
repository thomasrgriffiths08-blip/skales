const L = require('../lib.js');
const { site, esc } = L;
const { tools } = require('../stage.js');
const V = require('../../data/visualisers.js');
const SG = require('../../data/segments.js');
const APP = Object.fromEntries(require('../../data/apps.js').map(x => [x.slug, x]));

/* Visualisers: the hub, and one page per kind. The tool itself is the picture on every one of them. */
const want = (b, slug, camp) => `${b}start/?want=${slug}&amp;kind=tool&amp;from=visualisers-${camp}`;
const stageOf = v => [{ ...v, tab: v.also ? 'Build it in 3D' : undefined }, ...(v.also ? [{ app: v.also, h: APP[v.also].tool.h, tab: 'Change a photo' }] : [])];
const card = (b, v, sizes) => `<a class="shot" href="${b}visualisers/${v.slug}/"><span class="shot-pic"><img src="${b}assets/apps/${v.pic}-800.webp" srcset="${b}assets/apps/${v.pic}-800.webp 800w, ${b}assets/apps/${v.pic}.webp 1800w" sizes="${sizes}" width="1800" height="1125" alt="${esc(v.label)}: ${esc(APP[v.app].short)}" loading="lazy" decoding="async"></span><span class="shot-cap"><b>${esc(v.label)}</b><span>${esc(v.card)}</span><i>Try it</i></span></a>`;
const faq = (h, list) => `<section class="fr-sec" id="faq" aria-labelledby="h-faq"><div class="wrap faq faq-n">
  <div class="fr-head"><h2 id="h-faq">${h}</h2></div>
  ${list.map(([q, a]) => `<details><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join('')}
</div></section>`;
const faqNode = list => ({ '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const service = (name, path, description, type) => ({ '@type': 'Service', name, serviceType: type, description, url: L.abs(path), provider: { '@id': L.ORG_ID }, areaServed: site.areaServed });
const end = (b, h, t, href, cta) => `<section class="fr-sec"><div class="wrap"><div class="end"><h2>${h}</h2><p class="lead">${t}</p><div class="fr-btns"><a class="btn btn-live btn-lg" href="${href}">${cta}</a></div></div></div></section>`;

const FAQ = [
  ['What is a visualiser on a website?', 'It is a tool that lets a customer pick options and see the finished job, usually on a photo or in 3D, with a guide price that follows their choices. When they like it, they send you the design as an enquiry.'],
  ['Which trades does it suit?', 'Any trade where the result is something you can see. Driveways, pools, gardens, extensions, kitchens, fencing, windows, garage doors, painting and flooring all work well. It also works where the first question is a size, such as air conditioning or solar.'],
  ['How is this better than a contact form?', 'A form gives you a name and a line of text. This gives you the finish, the size, the guide price they have already seen and a customer who has spent time on it, so your first call starts much further on.'],
  ['Can it go on the website I already have?', 'Usually, yes. It can sit on its own page and be linked from your menu, whatever your site is built with. If the site itself is holding you back, I can build that too.'],
  ['Where do the enquiries go?', 'Wherever you want them: your email, your phone, or a CRM where the design turns up as a new job. Two of the examples here have the office built as well, so you can send a design and then go and find it.'],
  ['Do I own it?', 'Yes. The code, the pictures and the accounts are in your name.'],
];
const hub = {
  url: '/visualisers/', og: 'visualisers', priority: 0.95, changefreq: 'weekly',
  meta: { key: 'visualisers', title: 'Let them see it finished.', kicker: 'Visualisers for trades', sub: 'Driveways, pools, gardens and extensions your customers design themselves, with a guide price.', image: 'assets/apps/ferncroft.webp' },
  render(b){
    const title = `Visualisers for trades: driveways, pools, gardens | ${site.name}`;
    const description = 'Website visualisers for driveways, pools, gardens, extensions and air con. Customers design the job, see a guide price and send it to you. Try all of them live.';
    const nodes = [
      L.webPage({ path: '/visualisers/', title, description, type: 'CollectionPage', extra: { primaryImageOfPage: { '@type': 'ImageObject', url: L.abs('/assets/apps/ferncroft.webp') } } }),
      L.breadcrumb([{ name: 'Home', path: '/' }, { name: 'Visualisers', path: '/visualisers/' }]),
      service('Website visualisers for trades', '/visualisers/', description, 'Product visualiser development'),
      { '@type': 'ItemList', name: 'Visualisers by ' + site.name, itemListElement: V.map((v, i) => ({ '@type': 'ListItem', position: i + 1, url: L.abs(`/visualisers/${v.slug}/`), name: v.label })) },
      faqNode(FAQ),
    ];
    const body = `
${L.header(b, 'visualisers')}
<main id="main" class="fr">
<section aria-labelledby="h-top">
  <div class="fr-top is-long"><h1 id="h-top"><span>Let them see it</span> <span>finished.</span></h1><p class="lead">A visualiser lets your customer design the job on your website and see a guide price before they ring. You get the design, the size and their number.</p></div>
  ${tools(b, V, { eager: true })}
  <p class="fr-note">Five working examples for made-up firms. Change anything you like, nothing you press is sent anywhere.</p>
</section>
<section class="fr-sec" aria-labelledby="h-kinds"><div class="wrap">
  <div class="fr-head"><h2 id="h-kinds">Find the one closest to your work.</h2><p class="lead">Each page shows what the customer does, what arrives with you, and what yours would have in it.</p></div>
  <div class="vz-pick">${V.map((v, i) => card(b, v, i < 2 ? '(min-width: 1000px) 590px, 92vw' : '(min-width: 1000px) 390px, 92vw')).join('')}</div>
</div></section>
<section class="fr-sec" aria-label="How it works"><div class="wrap vz-two">
  <div><h2>What your customer does</h2><ul><li>Starts from a finished picture, or a photo of their own place</li><li>Changes the finish, the size and the extras, and sees each one straight away</li><li>Watches the guide price move as they go</li><li>Sends you the design they are happy with</li></ul></div>
  <div><h2>What lands with you</h2><ul><li>A picture of exactly what they want</li><li>The sizes and the materials</li><li>The price they have already seen</li><li>Their name, their number and where the job is</li></ul></div>
</div></section>
<section class="fr-sec" aria-labelledby="h-yours"><div class="wrap vz-yours">
  <h2 id="h-yours">Built around how you price.</h2>
  <div><p>The hard part is not the picture, it is making it believable. Yours would use your products, your rates and the kind of house you work on, so the figure on the screen is close to the one you would give at the door.</p><p style="margin-top:16px">It can sit on the website you have now, or come as part of a new one with the CRM behind it.</p>
  <div class="vz-links"><a href="${b}crm/">See the CRM it feeds</a><a href="${b}services/websites/">Websites</a></div></div>
</div></section>
${faq('Visualisers, answered', FAQ)}
${end(b, 'Want one for your trade?', 'Tell me what you do and pick a time. We look at your prices, your photos and what it would take, then you get a flat quote.', want(b, 'visualiser', 'hub'), 'Get one for my website')}
</main>
${L.footer(b, { mbar: false })}`;
    return L.page(L.head({ b, path: '/visualisers/', title, description, og: 'visualisers', css: ['front.css', 'examples.css'], nodes, palette: L.BRAND }), body, L.scripts(b, ['front.js']));
  }
};

const one = v => ({
  url: `/visualisers/${v.slug}/`, og: `visualisers-${v.slug}`, priority: 0.9, changefreq: 'monthly',
  meta: { key: `visualisers-${v.slug}`, title: v.h1, kicker: v.label, sub: v.card, image: `assets/apps/${v.pic}.webp` },
  render(b){
    const x = APP[v.app], path = `/visualisers/${v.slug}/`, title = `${v.title} | ${site.name}`.length <= 60 ? `${v.title} | ${site.name}` : v.title;
    const nodes = [
      L.webPage({ path, title, description: v.description, extra: { primaryImageOfPage: { '@type': 'ImageObject', url: L.abs(`/assets/apps/${v.pic}.webp`) } } }),
      L.breadcrumb([{ name: 'Home', path: '/' }, { name: 'Visualisers', path: '/visualisers/' }, { name: v.label, path }]),
      service(v.title, path, v.description, v.label),
      faqNode(v.faq),
    ];
    const trades = v.trades.map(t => SG.find(s => s.slug === t)).filter(Boolean);
    const pair = x.pair && APP[x.pair];
    const body = `
${L.header(b, 'visualisers')}
<main id="main" class="fr">
<section aria-labelledby="h-top">
  <div class="fr-top one-top"><p class="one-k"><a href="${b}visualisers/">Visualisers</a><span aria-hidden="true">/</span>${esc(v.label)}</p><h1 id="h-top">${esc(v.h1)}</h1><p class="lead">${esc(v.lead)}</p></div>
  ${tools(b, stageOf(v), { eager: true, label: 'Pick a version' })}
  <p class="fr-note">This one belongs to ${esc(x.name)}, a made-up ${esc(x.noun)}. Use it as if it were yours.</p>
</section>
<section class="fr-sec" aria-label="How it works"><div class="wrap vz-two">
  <div><h2>What your customer does</h2><ul>${v.does.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
  <div><h2>What lands with you</h2><ul>${v.gets.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
</div></section>
<section class="fr-sec" aria-labelledby="h-yours"><div class="wrap vz-yours">
  <h2 id="h-yours">What yours would have in it.</h2>
  <div><p>${esc(v.yours)}</p>
  <div class="vz-links">${pair ? `<a href="${b}work/${pair.slug}/">See the office it feeds</a>` : `<a href="${b}crm/">See a CRM it could feed</a>`}<a href="${b}work/${x.slug}/">The whole ${esc(x.name.split(' ')[0])} website</a></div></div>
</div></section>
${faq(`${esc(v.label)}: questions people ask`, v.faq)}
<section class="fr-sec" aria-labelledby="h-other"><div class="wrap">
  <div class="fr-head"><h2 id="h-other">The other visualisers</h2></div>
  <div class="ex-grid is-two">${V.filter(o => o !== v).slice(0, 4).map(o => card(b, o, '(min-width: 1000px) 590px, 92vw')).join('')}</div>
  ${trades.length ? `<div class="fr-head" style="margin:clamp(40px,5vw,72px) 0 0"><h2 style="font-size:1.375rem">Who I would build it for</h2></div><div class="vz-links">${trades.map(t => `<a href="${b}for/${t.slug}/">${esc(t.label)}</a>`).join('')}</div>` : ''}
</div></section>
${end(b, `Want this on your website?`, 'Tell me a bit about the business and pick a time. We go through your prices and photos on the call, and you get a flat quote after it.', want(b, v.app, v.slug), 'Get one like this')}
</main>
${L.footer(b, { mbar: false })}`;
    return L.page(L.head({ b, path, title, description: v.description, og: `visualisers-${v.slug}`, css: ['front.css', 'examples.css'], nodes, palette: L.BRAND }), body, L.scripts(b, ['front.js']));
  }
});
module.exports = { pages: [hub, ...V.map(one)], V, card };
