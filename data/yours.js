/* "See yours": the visualiser on the home page, the one-job story and the showroom on /work/ all read this file.
   A visitor picks a trade, types their business name and sees a website for it. Every price, name and message here is a
   sample inside a mock-up, and the page says so. Photos are in assets/yours/: <name>.webp for a laptop, <name>-p.webp
   (square) for a phone, t-<key>.webp for the tile. tools/pages/home.js and work read it at build; assets/yours.js gets it as JSON.

   n     the tile   eg  the made-up firm shown until they type their own name
                                      h     the headline on their site        c    the colour of their pretend brand
   seq   photos from bare to done     say   what each of those is called      o    [choice, photo or 0, sample price]
   job   "A price for ..."            href  the page a visitor without JavaScript goes to
   st    the story: want, sub, pick, meet, [quiet or on-the-way beat], pay, end */
const TRADES = {
  drive: { n: 'Driveways', eg: 'Ferncroft Driveways', biz: 'driveway firm', href: 'for/driveway-installers/', c: '#1F2A37', h: 'See your new drive before we lay it.', seq: ['drive-0', 'drive-1', 'drive-2', 'drive-resin'], say: ['The old drive', 'Dug out', 'Base down', 'Finished'], o: [['Resin', 'drive-resin', 10968], ['Block', 'drive-block', 11979], ['Porcelain', 'drive-porcelain', 14856]], dusk: 'drive-dusk-', job: 'a driveway', build: 1,
    st: { want: 'Sarah wants a new drive.', pick: 'She lays it herself, on your website.', what: 'drive', pay: 'The deposit lands before you dig.', mid: 'drive-1', q: 'Any questions on the drive? We could start on the 12th.', end: 'You laid the drive.' } },
  pool: { n: 'Pools', eg: 'Tarnwell Pools', biz: 'pool builder', href: 'visualisers/swimming-pools/', c: '#0B3A55', h: 'Your garden, with a pool in it.', seq: ['pool-0', 'pool-1', 'pool-2', 'pool-rect'], say: ['The garden now', 'Dug out', 'Shell in', 'Finished'], o: [['Rectangle', 'pool-rect', 58000], ['Round', 'pool-round', 54500], ['Rounded', 'pool-pill', 61000]], dusk: 'pool-dusk-', job: 'a pool', build: 1,
    st: { want: 'Sarah wants a pool.', pick: 'She shapes it herself, on your website.', what: 'pool', pay: 'The deposit lands before you dig.', mid: 'pool-1', q: 'Any questions on the pool? We could start on the 12th.', end: 'You built the pool.' } },
  garden: { n: 'Gardens', eg: 'Wrenlow Gardens', biz: 'landscaper', href: 'for/landscapers/', c: '#3B332C', h: 'Get the garden you keep putting off.', seq: ['garden-0', 'garden-modern'], say: ['The garden now', 'Finished'], o: [['Modern', 'garden-modern', 31400], ['Cottage', 'garden-cottage', 24800], ['Family', 'garden-family', 22600]], job: 'a new garden', build: 1,
    st: { want: 'Sarah is sick of her garden.', pick: 'She picks a new one, on your website.', what: 'garden', pay: 'The deposit lands before you start.', q: 'Any questions on the garden? We could start on the 12th.', end: 'You built the garden.' } },
  ext: { n: 'Extensions', eg: 'Wrenfield Extensions', biz: 'extension builder', href: 'for/builders/', c: '#33302D', h: 'See the extension on your own house.', seq: ['ext-0', 'ext-brick'], say: ['The house now', 'Finished'], o: [['Brick', 'ext-brick', 62000], ['Orangery', 'ext-orangery', 71500], ['White', 'ext-white', 58500]], job: 'an extension', build: 1,
    st: { want: 'Sarah wants a bigger kitchen.', pick: 'She tries it on her house, on your website.', what: 'extension', pay: 'The deposit lands before you start.', q: 'Any questions on the extension? We could start on the 12th.', end: 'You built the extension.' } },
  heat: { n: 'Heating', eg: 'Emberwell Heating', biz: 'heating engineer', href: 'for/plumbers/', c: '#7C1D2B', h: 'Heating gone? Book an engineer.', seq: ['heat'], o: [['Service', 0, 96], ['Repair', 0, 140], ['New boiler', 0, 2450]], job: 'a boiler repair',
    st: { want: 'Sarah’s boiler has packed in.', pick: 'She sees your price straight away.', end: 'You fixed the boiler.' } },
  air: { n: 'Air con', eg: 'Ostro Air', biz: 'air con installer', href: 'visualisers/air-conditioning/', c: '#1B3D5C', h: 'Cool rooms, quoted in a minute.', seq: ['air'], o: [['One room', 0, 1850], ['Two rooms', 0, 3200], ['Whole floor', 0, 5400]], job: 'air con',
    st: { want: 'Sarah can’t sleep in this heat.', pick: 'She sees your price straight away.', end: 'You fitted the air con.' } },
  roof: { n: 'Roofing', eg: 'Brackwell Roofing', biz: 'roofer', href: 'for/roofers/', c: '#23364F', h: 'Send a photo, get a roof price.', seq: ['roof'], o: [['Repair', 0, 280], ['Gutters', 0, 340], ['New roof', 0, 7900]], job: 'a roof repair',
    st: { want: 'Sarah’s roof has started to leak.', pick: 'She sees your price straight away.', end: 'You fixed the roof.' } },
  elec: { n: 'Electrical', eg: 'Kestrel Electrical', more: 1, biz: 'electrician', href: 'for/electricians/', c: '#1D2433', h: 'An electrician who turns up when they say.', seq: ['elec'], o: [['Call-out', 0, 85], ['EV charger', 0, 960], ['Rewire', 0, 4200]], job: 'an EV charger',
    st: { want: 'Sarah needs an electrician.', pick: 'She sees your price straight away.', end: 'You did the wiring.' } },
  clean: { n: 'Cleaning', eg: 'Brackwell Cleaning', more: 1, biz: 'cleaner', href: 'for/cleaners/', c: '#0F4C5C', h: 'A clean house, booked in a minute.', seq: ['clean'], o: [['Regular', 0, 54], ['Deep clean', 0, 160], ['End of let', 0, 220]], job: 'a deep clean',
    st: { want: 'Sarah has guests on Saturday.', pick: 'She sees your price straight away.', end: 'You did the clean.' } },
  garage: { n: 'Garage', eg: 'Kerb & Camber', more: 1, biz: 'garage', href: 'for/garages/', c: '#26262B', h: 'Book your car in without the phone call.', seq: ['garage'], o: [['MOT', 0, 45], ['Service', 0, 165], ['Brakes', 0, 190]], job: 'an MOT', visit: 1,
    st: { want: 'Sarah’s MOT runs out on Friday.', pick: 'She sees your price straight away.', end: 'You fixed the car.' } },
  salon: { n: 'Hair and beauty', eg: 'Brackwell Hair', more: 1, biz: 'salon', href: 'for/salons/', c: '#2B2523', h: 'Your chair is waiting. Pick a time.', seq: ['salon'], o: [['Cut', 0, 42], ['Colour', 0, 95], ['Both', 0, 125]], job: 'a cut and colour', visit: 1,
    st: { want: 'Sarah wants her hair done.', pick: 'She picks what she wants.', end: 'You did the hair.' } },
  kitchen: { n: 'Kitchens', eg: 'Brackwell Kitchens', more: 1, biz: 'kitchen fitter', href: 'for/kitchen-and-bathroom-fitters/', c: '#2F3A3F', h: 'Your next kitchen, priced before we visit.', seq: ['kitchen'], o: [['Refresh', 0, 4800], ['New kitchen', 0, 12500], ['Full refit', 0, 19800]], job: 'a new kitchen', build: 1,
    st: { want: 'Sarah wants a new kitchen.', pick: 'She prices it herself, on your website.', what: '', pay: 'The deposit lands before you start.', q: 'Any questions on the kitchen? We could start on the 12th.', end: 'You fitted the kitchen.' } },
  other: { n: 'Something else', eg: 'Brackwell Services', more: 2, biz: 'business', href: 'for/', c: '#26262B', visit: 1, h: 'Book with {n} in a minute.', seq: ['room'], o: [['First visit', 0, 35], ['Regular', 0, 45], ['The works', 0, 70]], job: 'a job',
    /* the same, for a business that quotes for its work instead of taking bookings */
    quote: { h: 'Tell us the job, get a price.', seq: ['van'], o: [['Small job', 0, 180], ['Standard', 0, 450], ['Big job', 0, 1400]] },
    st: { want: 'Sarah needs a job doing.', pick: 'She sees your price straight away.', end: 'You did the job.' } },
};

/* what the site should do: [key, the chip when they design, the chip when they only price, the line on the form and in Tom's email] */
const DOES = [
  ['price', 'Let them design it', 'Show them a price', 'Design tool', 'Instant prices'],
  ['book', 'Take bookings', 0, 'Online booking'],
  ['phone', 'Answer the phone', 0, 'AI answering the phone'],
  ['chase', 'Chase quotes', 0, 'Quotes chased'],
  ['review', 'Ask for reviews', 0, 'Reviews asked for'],
];

/* the story, as beats. A big job goes quote, chase, deposit; a visit goes book, remind or on the way, paid.
   {biz} is their business name. w: whose phone it is. im: which photo (0 the start, 1 the choice, 'mid', 'dusk') */
const story = (k, t = TRADES[k]) => {
  const s = t.st, big = !!t.build;
  return [
    { w: 'Her phone', t: '21:42', h: s.want, p: 'She is on the sofa. You finished work hours ago.', im: 0 },
    { w: 'Her phone', t: '21:44', h: s.pick, p: 'Go on, pick one for her.', im: 1, pick: 1 },
    { w: 'Her phone', t: '21:46', h: big ? 'She books you to come and measure.' : 'She books herself in.', p: 'No phone call. No back and forth.', im: 1, slots: 1 },
    { w: 'Your phone', t: '6:50', h: 'You wake up to a job.', p: 'You know what she wants, what it is worth and when.', im: 1, job: 1 },
    big ? { w: 'Her phone', t: 'Six days later', h: 'She goes quiet. It nudges her.', p: 'You did not have to remember, or feel awkward asking.', im: 1, say: ['Hi Sarah, it’s {biz}. ' + s.q, 'me:Sorry, manic week. Yes, let’s do it'] }
      : t.visit ? { w: 'Her phone', t: 'The day before', h: 'It reminds her for you.', p: 'If she needs to move it, she moves it herself.', im: 1, say: ['Hi Sarah, see you tomorrow at {time}. Need to move it? Tap here. {biz}', 'me:See you then'] }
      : { w: 'Her phone', t: 'On the day', h: 'She knows you are on the way.', p: 'You pressed one button. It sent the text.', im: 1, say: ['Hi Sarah, {biz} is about 20 minutes away.', 'me:Great, kettle’s on'] },
    big ? { w: 'Your phone', t: 'The 12th', h: s.pay, p: 'It sent the invoice and took the payment.', im: 'mid', paid: .2 }
      : { w: 'Your phone', t: 'Job done', h: t.visit ? 'You are paid before she leaves.' : 'You are paid before you pull away.', p: 'It sent the invoice and took the payment.', im: 1, paid: 1 },
    { w: 'Her phone', t: big ? 'When it is finished' : 'The next morning', h: 'Then it asks her for a review.', p: 'Which is how the next Sarah finds you.', im: 'dusk', say: ['Thanks Sarah. Would you leave {biz} a quick review?', 'me:Just done it. Next door want one now too'] },
    { w: 'Your turn', t: '', h: s.end + ' It did the rest.', p: 'That is what I build, set up around how you work.', im: 'dusk', end: 1 },
  ];
};
/* "next door want one" makes no sense for a haircut or an MOT */
const STORIES = Object.fromEntries(Object.keys(TRADES).map(k => { const s = story(k); if (TRADES[k].visit || k === 'clean') s[6].say[1] = 'me:Done. I’ve told my sister about you'; return [k, s]; }));

/* the showroom on /work/: one build to a screen, one thing to do on it */
const ROOM = [
  { key: 'drive', app: 'ferncroft', h: 'Driveways', p: 'Your customer picks the finish and sees the price move.' },
  { key: 'pool', app: 'tarnwell-pools', h: 'Pools', p: 'They shape the pool and fill it before you have visited.' },
  { kind: 'salon', page: 'try/booking/?kind=salon', im: 'salon', h: 'Salons', p: 'She books from her sofa, gets a reminder and comes back when she’s due.', want: '' },
  { key: 'garden', app: 'wrenlow', h: 'Gardens', p: 'They choose the style. You get the brief and their number.' },
  { key: 'ext', app: 'wrenfield', h: 'Extensions', p: 'They see it on the back of the house first.' },
  { kind: 'office', app: 'emberwell', page: 'crm/', im: 'heat', h: 'The office', p: 'A whole CRM behind one button. Go on, run the job.', want: 'book' },
  { kind: 'phone', page: 'ai/', im: 'ext-dusk', h: 'The phone', p: 'Somebody picks up, even at ten at night.', want: 'phone' },
  { kind: 'sites', h: 'Websites', p: 'No two look the same. Swipe across and open one.', want: '' },
];
const JOBS = [['Boiler service, 9:00', 'Booked in. Sarah has had a reminder.', 'On my way'], ['On the way', 'Texted Sarah: “Dan is 20 minutes away.”', 'Job done'], ['Job done', 'Invoice sent to Sarah for £96.', 'Next'], ['Paid, £96', 'And she has been asked for a review.', 'Run it again']];
const CALL = ['Hi, this is the AI assistant at Emberwell Heating. What’s happened?', 'me:Boiler’s off, no hot water', 'I can get Dan to you at 8 tomorrow.', 'me:Yes please'];
/* the phones on the Websites screen: build numbers from data/builds.js and slugs from data/apps.js */
const PHONES = [7, 'paraph', 3, 5, 8, 4, 10];

module.exports = { TRADES, DOES, STORIES, ROOM, JOBS, CALL, PHONES };
