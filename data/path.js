/* The guided path on the front page: every word in it, and what each scene shows. The trades, photos and sample prices are in
   data/yours.js. tools/pages/home.js writes the first screen into the page and hands the rest to assets/path.js as JSON.

   The rule on every screen: Tom talks on one side with one thing to do, and the visitor's own business is on the other.
   {n} their business name   {t} the time on their clock   {o} the finish or job Sarah picked   {thing} the drive, the pool...
   Everything Sarah says, pays and books is made up, and the page says so. */
const { TRADES } = require('./yours.js');

/* the suite: d is what each part does, off is what lands back on them when they switch it off (dv, offv: for a business people visit).
   Five apps in the dock, in the order a customer meets them. The last one brings the next customer to the first,
   so the tour can start at whichever one the visitor said was hurting */
const APPS = [
  { k: 'site',   n: 'Website', d: 'Shows the job, shows a price, takes the enquiry', off: 'Your website stays as it is.', mail: 'website' },
  { k: 'phone',  n: 'Phone',   d: 'Answers when you can’t, and books them in', off: 'Missed calls are yours to ring back.', mail: 'AI answering the phone' },
  { k: 'book',   n: 'Diary',   d: 'Customers pick a time you’re free', off: 'You sort the times out by text.', mail: 'online booking and diary' },
  { k: 'chase',  n: 'Quotes',  d: 'Sent, chased and paid without you asking', dv: 'Brings people back when they’re due', off: 'You do the chasing.', offv: 'You remember who’s due.', mail: 'quotes sent and chased' },
  { k: 'review', n: 'Reviews', d: 'Asked for after every job', off: 'You ask for them yourself.', mail: 'reviews asked for' },
];

/* "what is costing you jobs?" v: the wording for a business people come back to (hair, a garage) */
/* h is what they press (v for businesses people visit). ask goes into the WhatsApp Tom sends them, open is how to start the call */
const SNAGS = [
  { k: 'phone',  h: 'I miss calls while I’m working', ask: 'You said you miss calls while you’re working. Roughly how many a week?', open: 'Ask how many calls they miss in a week and what one job is worth. Then show the phone answering in their name.' },
  { k: 'chase',  h: 'Quotes go quiet', v: 'People don’t come back', ask: 'You said quotes go quiet. Roughly how many are out right now?', askv: 'You said people don’t come back. How often would you like to see them?', open: 'Ask how many quotes went out last month and how many got a yes. Then show the chasing.', openv: 'Ask how many people came once last year and never again. Then show the rebooking.' },
  { k: 'site',   h: 'My website brings nothing in', ask: 'You said the website brings nothing in. Where does most of your work come from now?', open: 'Look at their website together on your screen for two minutes. Then show theirs with the price picker.' },
  { k: 'book',   h: 'Booking is all back and forth', ask: 'You said booking is all back and forth. Is that mostly texts or calls?', open: 'Ask how many messages it takes to book one job. Then show a customer picking a free slot.' },
  { k: 'review', h: 'I never get round to reviews', ask: 'You said you never get round to reviews. How many have you got on Google now?', open: 'Have their Google listing open next to a competitor’s. Then show the review going out after a job.' },
  { k: 'all',    h: 'All of that', ask: 'You said it’s all of it. Which one would you fix first?', open: 'Ask which one hurts most this month and start there.' },
];

/* where they are when the phone goes; everyone else is on a job */
const BUSY = { salon: 'You’re with a client.', garage: 'You’re under a car.', roof: 'You’re on a roof.' };
const KIND = k => TRADES[k].build ? 'big' : TRADES[k].visit ? 'visit' : 'job';
const lower = s => s.charAt(0).toLowerCase() + s.slice(1);

/* what Sarah says down the phone, and what gets written down */
const ASK = {
  drive: 'I’m after a price for a new driveway.', pool: 'We’re thinking about a pool.', garden: 'I need someone to sort my garden out.',
  ext: 'We want to extend the kitchen.', kitchen: 'I’m after a price for a new kitchen.', heat: 'My boiler’s packed in. No hot water.',
  air: 'Can you fit air con in a bedroom?', roof: 'My roof’s started leaking.', elec: 'I need a charger fitting for the car.',
  clean: 'I need a deep clean before Saturday.', garage: 'My MOT runs out on Friday.', salon: 'Have you got anything for a cut and colour?',
  other: 'I’d like to book in, please.', quote: 'Could I get a price for a job?',
};
const NOTED = { drive: 'New driveway', pool: 'Garden pool', garden: 'New garden', ext: 'Kitchen extension', kitchen: 'New kitchen', heat: 'Boiler repair', air: 'Bedroom air con', roof: 'Leaking roof', elec: 'EV charger', clean: 'Deep clean', garage: 'MOT', salon: 'Cut and colour', other: 'First visit', quote: 'A price for a job' };
const THING = { drive: 'drive', pool: 'pool', garden: 'garden', ext: 'extension', kitchen: 'kitchen' };
/* the other jobs already in the diary: [day 0-4, start hour, hours, words]. The free Thursday morning is where Sarah goes */
const WEEK = {
  big: [[0, 8, 8, 'On site, Harris'], [1, 8, 8, 'On site, Harris'], [2, 8, 4, 'On site, Harris'], [2, 13, 2, 'Measure, Okafor'], [3, 13, 3, 'Handover, Reid'], [4, 9, 6, 'Start, Lowe']],
  job: [[0, 8, 2, 'Harris'], [0, 11, 3, 'Okafor'], [1, 9, 3, 'Reid'], [1, 14, 2, 'Lowe'], [2, 8, 4, 'Shah'], [2, 13, 2, 'Bennett'], [3, 12, 3, 'Doyle'], [4, 8, 3, 'Whyte'], [4, 13, 3, 'Grant']],
  visit: [[0, 9, 2, 'Harris'], [0, 13, 1, 'Okafor'], [1, 10, 2, 'Reid'], [1, 14, 2, 'Lowe'], [2, 9, 3, 'Shah'], [2, 14, 1, 'Bennett'], [3, 12, 2, 'Doyle'], [4, 9, 2, 'Whyte'], [4, 12, 3, 'Grant']],
};

/* how: 'quote' for something else that quotes for its work */
function scenes(k, how){
  const t = Object.assign({}, TRADES[k], how && TRADES[k][how]), kind = how ? 'job' : KIND(k), w = how || k, big = kind === 'big', visit = kind === 'visit', thing = THING[k];
  const any = k === 'other';   // could be anything from dog grooming to tutoring, so the words fit all of them
  const quoted = big ? null : t.o[2];   // a big job is quoted for whatever Sarah picked; a small one for the dearest thing on the list
  return {
    site: { on: 'It’s {t}. Sarah’s on her sofa.', again: visit || any || k === 'clean' ? ['Sarah’s sister is', 'Beth Cole'] : ['The neighbour’s', 'Priya Shah'], h: big ? 'She designs it on your website.' : visit ? 'She finds you and sees your prices.' : 'She finds you and sees what it costs.',
      p: big ? `She picks the ${thing} she wants, sees a price and sends it to you. You haven’t lifted a finger.` : 'No ringing round, no waiting for a call back. She picks what she needs and sends it to you.',
      note: ['New enquiry', big ? `Sarah Cole wants the {o} ${thing}` : 'Sarah Cole: {o}'] },
    phone: { on: 'The phone goes. You can’t get to it.', busy: BUSY[w] || (visit ? 'You’re with a customer.' : ''), h: 'It gets answered in your name.',
      p: 'An AI assistant picks up, says that’s what it is, finds out what she needs and gets her booked. You get the notes.',
      say: [`Hi, you’re through to {n}. I’m the AI assistant. How can I help?`, 'me:' + ASK[w], big ? 'Someone can come and take a look. Is Thursday at 9 any good?' : visit || any ? 'I’ve got Thursday at 9 free. Shall I put you in?' : 'I can get someone to you on Thursday at 9. Any good?', 'me:Thursday’s perfect.'],
      rows: [['Name', 'Sarah Cole'], ['Needs', NOTED[w]], ['Booked', '{day}, {at}']], note: ['Call answered', 'Sarah Cole is booked for {day}, {at}'] },
    book: { on: 'Straight after', h: 'It’s in your diary.',
      p: 'She only saw times you were free. She gets a text now and a reminder the day before, so she’s there when you turn up.'.replace('so she’s there when you turn up', visit ? 'so she turns up' : any ? 'so nobody forgets' : 'so she’s in when you get there'),
      week: WEEK[kind], add: big ? 'Measure up' : NOTED[w], note: ['Reminder set', 'Sarah will get a text on {eve}'] },
    chase: visit
      ? { on: k === 'garage' ? 'Next year' : 'Six weeks later', h: 'It brings her back.', p: 'You never have to remember who’s due. It does, and it asks them for you.',
          card: ['Sarah Cole', k === 'garage' ? 'MOT due on the 14th' : 'Last in six weeks ago', 'Due back'], ok: 'Rebooked',
          say: [k === 'garage' ? 'Hi Sarah, your MOT is due on the 14th. Shall I book you in? {n}' : any ? 'Hi Sarah, it’s been six weeks. Shall I book you back in? {n}' : 'Hi Sarah, it’s been six weeks. Want your usual with us? {n}', 'me:Yes please. Saturday?', 'You’re in. Saturday at 10.'], note: ['Rebooked', 'Sarah Cole, Saturday at 10:00'] }
      : { on: 'Three days after the quote', h: 'She goes quiet. It nudges her.', p: big ? 'You didn’t have to remember, or feel awkward asking. She says yes and the deposit is in your bank.' : 'You didn’t have to remember, or feel awkward asking. She says yes, and it’s back in the diary.',
          item: quoted, dep: big ? .2 : 0, ok: 'Accepted',
          say: ['Hi Sarah, any questions on the quote? We could start on the 12th. {n}', 'me:Sorry, manic week. Yes, let’s go ahead'], note: big ? ['Deposit paid', '{dep} from Sarah Cole'] : ['Quote accepted', 'Sarah Cole said yes to {price}'] },
    review: { on: visit ? 'That evening' : 'The day you finish', h: 'It asks while she’s still pleased.', p: `That’s how ${visit || any || k === 'clean' ? 'her sister finds you' : 'next door finds you'}, and it starts all over again.`,
      say: ['Thanks for having us, Sarah. Would you leave {n} a quick review?'.replace('having us', any ? 'choosing us' : visit ? 'coming in' : 'having us'), 'me:Just done it.', visit || any || k === 'clean' ? 'me:I’ve told my sister about you too' : 'me:Next door want one now'],
      quote: big ? `Turned up when they said, and the ${thing} looks brilliant.` : any ? 'Easy to book, quick to answer and a brilliant job.' : visit ? (k === 'garage' ? 'In and out in a morning, and no surprises on the bill.' : 'Best it’s ever looked. I’ve already booked the next one.') : k === 'clean' ? 'The house has never looked like this. Booked again already.' : 'Turned up when they said, sorted it and left it tidy.', note: ['New review', 'From Sarah Cole'] },
  };
}

/* the line under the first headline. It changes with where someone has come from, without telling them so */
const HELLO = {
  any:    'Website, phone answering, bookings, quotes and reviews. I build the lot for service businesses. Tell me what you do and watch yours run.',
  social: 'You miss work because you’re busy doing it. I build the website, phone answering, booking, quotes and reviews that catch it. Tap what you do.',
  search: 'Website, phone answering, bookings, quotes and reviews, built by one person for one flat price. Tell me what you do and see yours.',
};

module.exports = {
  APPS, SNAGS, HELLO, KIND,
  /* only what the page needs: photos, sample prices and scenes for each trade */
  forPage: () => Object.fromEntries(Object.entries(TRADES).map(([k, t]) => [k, { n: t.n, eg: t.eg, c: t.c, h: t.h, seq: t.seq, say: t.say, o: t.o, dusk: t.dusk, mid: t.st.mid, kind: KIND(k), more: t.more, sc: scenes(k), low: lower(t.n), alt: t.quote && Object.assign({ kind: 'job', sc: scenes(k, 'quote') }, t.quote) }])),
};
