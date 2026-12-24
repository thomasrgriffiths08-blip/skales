/* The guided path. Five steps, one thing to do on each:
     trade  what do you do        name  what is it called        snag  what is costing you jobs
     tour   the five apps doing one customer's job, starting with the one that is hurting
     plan                         switch off what you don't want
   then: role (social visitors only) > when > who > time: one tap, one tap, a name and mobile, pick a time
   Words and scenes: data/path.js. Looks: assets/path.css. Wallpaper: assets/wall.js. Checks, email and calendar: assets/lead.js.
   Every step is a history entry, so Back goes back a step and never off the site. What the visitor types stays in this tab
   (sessionStorage) until they press the button that sends it.
   Links in: ?t=drive starts at the name; ?t=other&k=Dog grooming fills in the trade; ?w=phone says which part they came for;
   ?n=Smith Drives puts the name on, so a link can be sent to one business and open as theirs.
   Someone from Instagram, Facebook or TikTok gets their own first line and one more question: is it your business?
   The dock works too: on the first screens an icon says which part they came for, in the tour it jumps to that part. */
(function(){
  const d = document, root = d.documentElement, src = d.getElementById('path-data'), os = d.getElementById('os'); if (!src || !os) return;
  const D = JSON.parse(src.textContent), T = D.T, APPS = D.APPS, SITE = window.SITE || {}, Lead = window.Lead, base = SITE.base || '';
  const $ = (s, r = os) => r.querySelector(s), $$ = (s, r = os) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wide = matchMedia('(min-width:900px)'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, look = root.dataset.os;
  const im = n => `${base}assets/yours/${n}${wide.matches ? '' : '-p'}.webp`, gbp = n => '£' + Math.round(n).toLocaleString('en-GB');
  const track = (n, p) => { if (window.skTrack) skTrack(n, p); };
  const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const BACK = ic('<path d="m14.5 6-6 6 6 6"/>'), PAUSE = ic('<path d="M9 6v12M15 6v12"/>'), PLAY = ic('<path d="M8 5.500v13l10.500-6.500z"/>'), TICK = ic('<path d="m5 12.500 4.500 4.500L19 7.500"/>'), LOT = ic('<path d="M5 7h14M5 12h14M5 17h14"/>');
  const appIcon = k => $(`.dock [data-app="${k}"] .app`).outerHTML;
  const key = look === 'win' ? 'Enter' : look === 'mac' ? 'return' : '';
  const load = l => l.filter(Boolean).forEach(n => { new Image().src = im(n); });

  /* ---------- what they have told it ---------- */
  const S = { trade: '', kind: '', name: '', snag: '', opt: 0, off: [], at: 0, me: '', tel: '', site: '', when: '', role: '', seen: 0 };
  try { Object.assign(S, JSON.parse(sessionStorage.getItem('sk_path')) || {}); } catch (e){}
  const keep = () => { try { sessionStorage.setItem('sk_path', JSON.stringify(S)); let m = {}; try { m = JSON.parse(sessionStorage.getItem('sk_me')) || {}; } catch (e){} sessionStorage.setItem('sk_me', JSON.stringify(Object.assign(m, S.name && { biz: S.name }, S.me && { name: S.me }, S.tel && { tel: S.tel }, S.site && { site: S.site }))); } catch (e){} };
  const t = () => T[S.trade] || T.drive, biz = () => S.name.trim() || t().eg, first = () => [...biz()][0].toUpperCase();
  const trade = () => S.trade === 'other' && S.kind.trim() ? S.kind.trim() : t().n;
  const label = a => a.k === 'chase' && t().kind === 'visit' ? 'Rebooking' : a.n;
  const order = () => { const i = Math.max(0, APPS.findIndex(a => a.k === S.snag)); return APPS.slice(i).concat(APPS.slice(0, i)); };
  const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), hour = new Date().getHours();
  const choice = () => t().o[S.opt] || t().o[0], hasPics = () => t().seq.length > 1;
  const done = () => choice()[1] || t().seq[t().seq.length - 1], dusk = () => t().dusk && choice()[1] ? t().dusk + choice()[1].split('-').pop() : done();
  if (Lead) Lead.source('sk_utm'); /* keeps ?utm_, ?want= and ?from= for the lead before the address is tidied */
  let came = ''; try { came = (sessionStorage.getItem('sk_src') || '') + ' ' + (sessionStorage.getItem('sk_utm') || ''); } catch (e){}
  const social = !!root.dataset.in || /insta|facebook|tiktok|meta|fb\b/i.test(came);
  const say = s => s.replace(/\{n\}/g, biz()).replace('{t}', now()).replace('{o}', choice()[0].toLowerCase()).replace(/\{k\}/g, () => { const k = S.kind.trim() || 'Your work'; return k[0].toUpperCase() + k.slice(1); });

  /* timers belong to a scene: leaving it stops them all */
  let timers = [], voice = null; const at = (f, ms) => timers.push(setTimeout(f, still ? Math.min(ms, 60) : ms)), stop = () => { timers.forEach(clearTimeout); timers = []; if (voice){ voice.pause(); voice = null; } };

  /* ---------- wallpaper, clock, notifications ---------- */
  let wall = null; const cv = $('.os-wall canvas'), day = root.dataset.day;
  $('.os-wall').style.backgroundImage = `url(${base}assets/wall/${day}${wide.matches ? '' : '-p'}.webp)`;
  const weak = still || (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 2);
  const wake = () => { if (!weak && !wall && window.Wall){ try { wall = Wall(cv, day, { scale: wide.matches ? .8 : 1 }); } catch (e){} if (!wall) cv.remove(); } };
  if (weak) cv.remove(); else if (window.requestIdleCallback) requestIdleCallback(() => { wake(); if (wall) wall.flow(.5); }, { timeout: 1200 }); else setTimeout(() => { wake(); if (wall) wall.flow(.5); }, 500);
  const flow = s => { wake(); if (wall) wall.flow(s); };
  const toast = (k, a, b) => { const box = $('[data-toasts]'), el = d.createElement('div'); [...box.children].forEach(x => x.remove()); el.className = 'toast'; el.innerHTML = `${appIcon(k)}<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`; box.append(el); at(() => { el.classList.add('is-gone'); at(() => el.remove(), 320); }, wide.matches ? 5200 : 3400); };

  /* ---------- the two sides ---------- */
  const tom = $('[data-tom]'), win = $('#win'), pane = $('[data-win]'), title = $('[data-title]'), count = $('[data-count]');
  const talk = html => { tom.innerHTML = html; tom.classList.remove('is-new'); void tom.offsetWidth; tom.classList.add('is-new'); };
  const show = (name, html) => { title.textContent = name; pane.innerHTML = html; };
  /* the window opens out of its icon in the dock, the way a window does on their machine */
  const openFrom = k => {
    if (still || !win.animate) return; const a = $(`.dock [data-app="${k}"] .app`).getBoundingClientRect(), b = win.getBoundingClientRect(); if (!a.width || !b.width) return;
    const x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height / 2 - b.top - b.height / 2;
    if (look === 'win') win.animate([{ opacity: 0, transform: `translate(${x * .12}px,${y * .12}px) scale(.9)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0,0,0,1)' });
    else win.animate([{ opacity: 0, transform: `translate(${x}px,${y}px) scale(.06)`, borderRadius: '60px' }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'none' }], { duration: look === 'android' ? 420 : 560, easing: look === 'android' ? 'cubic-bezier(.2,0,0,1)' : 'cubic-bezier(.16,1.1,.3,1)' });
  };
  const dock = (k, on) => $$('.dock li').forEach(li => { const a = li.dataset.app, x = APPS.find(y => y.k === a); const nm = T[S.trade] ? label(x) : x.n, bt = $('.dk', li); $('span', li).textContent = nm; if (bt) bt.setAttribute('aria-label', nm); li.classList.toggle('is-on', on ? on.includes(a) : false); li.classList.toggle('is-now', a === k); });

  /* ---------- the apps ---------- */
  const swap = (ph, n) => { const old = $$(':scope > img', ph), i = new Image(); i.alt = ''; i.className = 'y-new'; i.src = im(n); const id = ph.dataset.s = String(Math.random()); i.decode().catch(() => {}).then(() => { if (ph.dataset.s !== id) return; old.length ? old[old.length - 1].after(i) : ph.prepend(i); setTimeout(() => old.forEach(o => o.remove()), still ? 0 : 820); }); };
  const chat = (el, lines, start, gap, each) => lines.forEach((s, i) => at(() => { el.insertAdjacentHTML('beforeend', `<p class="bb${s.startsWith('me:') ? ' is-me' : ''}">${esc(say(s.replace(/^me:/, '')))}</p>`); const m = el.parentNode; while (el.children.length > 1 && m.scrollHeight > m.clientHeight + 1) el.firstElementChild.remove(); if (each) each(i); }, start + i * gap));
  const head = () => `<div class="ap-h" style="--yc:${t().c}"><i data-i>${esc(first())}</i><b data-nm>${esc(biz())}</b><u>${t().kind === 'big' ? 'Get a price' : 'Book'}</u></div>`;
  const siteUI = (img, line = true) => `<div class="ap-site">${head()}<div class="ap-ph" data-ph><img src="${im(img)}" alt="">${line ? `<p class="ap-hl">${esc(say(t().h))}</p>` : ''}</div></div>`;
  const wave = `<span class="wv" aria-hidden="true">${[7, 4, 9, 5, 8, 3, 6, 9, 4, 7].map(n => `<i style="animation-delay:-${n / 9}s"></i>`).join('')}</span>`;

  const APP = {
    site(sc){
      const x = t(), pics = hasPics(); show(biz(), siteUI(pics ? x.seq[0] : x.seq[0])); const ph = $('[data-ph]'); let n = 700;
      if (pics) x.seq.forEach((s, i) => { if (!i) return; at(() => { let g = $('.ap-tag', ph); if (g) g.remove(); if (x.say) ph.insertAdjacentHTML('beforeend', `<span class="ap-tag">${x.say[i]}</span>`); swap(ph, i === x.seq.length - 1 ? done() : s); }, n); n += x.seq.length > 2 ? 950 : 500; });
      at(() => {
        const g = $('.ap-tag', ph); if (g) g.remove();
        ph.insertAdjacentHTML('beforeend', `<div class="ap-pick"><span class="pr"><small>Sample price</small><b data-pr>${gbp(choice()[2])}</b></span><span class="ap-o">${x.o.map((o, i) => `<button type="button" data-o="${i}" aria-pressed="${i === S.opt}">${o[0]}</button>`).join('')}</span></div>`);
        const press = (i, sim) => { S.opt = i; keep(); $$('[data-o]', ph).forEach((b, j) => { b.setAttribute('aria-pressed', String(j === i)); b.classList.toggle('is-tap', !!sim && j === i); }); if (x.o[i][1]) swap(ph, x.o[i][1]); $('[data-pr]', ph).textContent = gbp(x.o[i][2]); };
        $$('[data-o]', ph).forEach((b, i) => b.onclick = () => { hold(); stop(); press(i); at(() => toast('site', ...sc.note.map(say)), 900); });
        at(() => press((S.opt + 1) % x.o.length, 1), 1300); at(() => toast('site', ...sc.note.map(say)), 2900);
      }, n + 250);
      return n + 5200;
    },
    phone(sc){
      show('Phone', `<div class="ap-two ap-phone"><div class="ap-side"><img src="${im(t().seq[0])}" alt=""><div class="gc"><span><small data-ring>Incoming call</small><b data-who>Sarah Cole</b></span>${wave}<button type="button" class="hear" data-hear>${PLAY}<span>Hear it answer</span></button></div></div><div class="ap-main"><div class="tk" data-tk></div><div class="rw">${sc.rows.map(r => `<p><span>${r[0]}</span><b>${esc(say(r[1]))}</b></p>`).join('')}</div></div></div>`);
      at(() => { $('[data-ring]').textContent = 'Answered by your AI assistant'; }, 600);
      const rows = $$('.rw p'); chat($('[data-tk]'), sc.say, 650, 1300, i => { if (i === 1) [rows[0], rows[1]].forEach(r => r.classList.add('is-in')); if (i === 3) rows[2].classList.add('is-in'); });
      at(() => { $('.wv').classList.add('is-off'); $('[data-ring]').textContent = 'Call finished'; toast('phone', ...sc.note); }, 6000);
      /* a real recording of the assistant on a call to a made-up firm (assets/voice, the same ones as on /ai/) */
      const [clip, firm] = S.trade === 'garage' ? ['garage', 'Kerb & Camber'] : S.trade === 'salon' ? ['physio', 'Fern Physio'] : ['boiler', 'Larchfield Heating'], b = $('[data-hear]'), wv = $('.wv');
      b.onclick = () => {
        hold(); const was = voice; stop(); if (was){ b.innerHTML = PLAY + '<span>Hear it answer</span>'; wv.classList.add('is-off'); return; }
        voice = new Audio(`${base}assets/voice/${clip}/call.mp3`); wv.classList.remove('is-off'); b.innerHTML = PAUSE + '<span>Stop</span>'; $('[data-ring]').textContent = 'Recorded call, made-up firm'; $('[data-who]').textContent = firm;
        voice.onended = voice.onerror = () => { voice = null; if (b.isConnected){ b.innerHTML = PLAY + '<span>Hear it again</span>'; wv.classList.add('is-off'); } }; voice.play().catch(() => voice && voice.onerror()); track('path_heard', { clip });
      };
      return 9600;
    },
    book(sc){
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      show('Diary', `<div class="ap-cal"><span></span>${days.map(x => `<span class="d">${x}</span>`).join('')}${[8, 9, 10, 11, 12, 13, 14, 15, 16].map((h, i) => `<span class="h" style="grid-area:${i + 2}/1">${h}:00</span><span class="l" style="grid-row:${i + 2}"></span>`).join('')}${sc.week.map(([c, s, l, w]) => `<span class="ev" style="grid-area:${s - 6}/${c + 2}/span ${l}">${esc(w)}</span>`).join('')}</div>`);
      at(() => $('.ap-cal').insertAdjacentHTML('beforeend', `<span class="ev is-new" style="grid-area:3/5/span 2">Sarah Cole<small>${esc(say(sc.add))}, 9:00</small></span>`), 900);
      at(() => toast('book', ...sc.note), 2600);
      return 7200;
    },
    chase(sc){
      const it = sc.item || choice(), price = gbp(it[2]), dep = gbp(it[2] * (sc.dep || 0)), fill = s => s.replace('{dep}', dep).replace('{price}', price);
      const card = sc.card ? `<div class="pp" style="--yc:${t().c}"><header><i>${esc(first())}</i>${esc(biz())}</header><p class="is-t"><span>${sc.card[0]}</span></p><p><span>${sc.card[1]}</span></p><span class="st" data-st>${sc.card[2]}</span></div>`
        : `<div class="pp" style="--yc:${t().c}"><img class="pp-i" src="${im(done())}" alt=""><header><i>${esc(first())}</i>${esc(biz())}</header><p class="is-x"><span>Quote for</span><b>Sarah Cole</b></p><p class="is-t"><span>${esc(it[0])}</span><span>${price}</span></p>${sc.dep ? `<p class="is-x"><span>Deposit to start</span><span>${dep}</span></p>` : ''}<span class="st" data-st>Sent, no reply yet</span></div>`;
      show(sc.card ? 'Customers' : 'Quotes', `<div class="ap-two"><div class="ap-side ap-q">${card}</div><div class="ap-main"><div class="tk" data-tk></div></div></div>`);
      chat($('[data-tk]'), sc.say, 700, 1900); const end = 700 + (sc.say.length - 1) * 1900 + 700;
      at(() => { const s = $('[data-st]'); s.classList.add('is-ok'); s.innerHTML = TICK + (sc.dep ? 'Accepted, deposit paid' : sc.ok); toast('chase', sc.note[0], fill(sc.note[1])); }, end);
      return end + 4400;
    },
    review(sc){
      show('Reviews', `<div class="ap-two"><div class="ap-side"><img src="${im(dusk())}" alt=""></div><div class="ap-main"><div class="tk" data-tk></div></div></div>`);
      chat($('[data-tk]'), sc.say, 450, 1600);
      at(() => { $('.ap-side').insertAdjacentHTML('beforeend', `<div class="gc"><span><b class="rv">${esc(sc.quote)}</b><small>Sarah Cole, sample review</small></span></div>`); toast('review', ...sc.note); }, 2700);
      return 8200;
    },
  };

  /* ---------- the steps ---------- */
  let step = 'trade', born = 0, sent = '', held = false, booked = null; const FIRST = { tom: tom.innerHTML, win: pane.innerHTML, title: title.textContent };
  const N = { trade: 1, name: 2, snag: 3, tour: 4, plan: 5 };
  const go = (s, o) => { history.pushState({ p: s }, '', s === 'trade' ? location.pathname : '#yours'); render(s, o); };
  const hold = () => { held = true; tom.classList.add('is-held'); const b = $('[data-hold]', tom); if (b){ b.innerHTML = PLAY; b.setAttribute('aria-label', 'Play'); } };
  const btn = (label, attr = '') => `<button class="b-go" ${attr}>${label}${key ? ` <kbd>${key}</kbd>` : ''}</button>`;
  const backBtn = `<button class="b-r" type="button" data-back aria-label="Back">${BACK}</button>`;

  /* one question, a few answers, one tap */
  const ask = (n, q, l, next) => {
    talk(`<h2 tabindex="-1">${q}</h2><div class="sn is-q">${l.map(([v, x]) => `<button type="button" data-v="${v}"${S[n] === v ? ' class="is-was"' : ''}>${x}</button>`).join('')}</div><div class="act is-b">${backBtn}</div>`); theCall();
    $$('[data-v]', tom).forEach(b => b.onclick = () => { S[n] = b.dataset.v; keep(); track('path_' + n, { answer: S[n], trade: S.trade }); go(next(S[n])); });
  };
  const theCall = () => {
    const row = (p, h, x) => `<p><i>${ic(p)}</i><b>${h}</b><span>${x}</span></p>`;
    show('Your call', `<div class="cl">${row('<rect x="3.500" y="6.500" width="11.500" height="11" rx="2.600"/><path d="m15 10.800 5.500-3v8.400L15 13.200"/>', 'Forty-five minutes with me', 'On Google Meet, free. I build it, so you’re not talking to a salesman.')}${row('<rect x="3.500" y="4.500" width="17" height="12" rx="2.400"/><path d="M9 20h6"/>', 'We go through ' + esc(biz()), 'How work reaches you now, what gets lost, and it running on my screen.')}${row('<path d="M8.500 19.500h8M16 8.500A3.500 3.500 0 0 0 9.300 10v4.500a4.600 4.600 0 0 1-1.800 5M7.500 13.300h6"/>', 'You leave with a price', 'One flat figure for what you’ve switched on. Nothing starts until you say yes.')}</div>`);
    dock('', APPS.map(a => a.k).filter(k => !S.off.includes(k)));
  };

  const V = {
    trade(){ talk(FIRST.tom); show(FIRST.title, FIRST.win); dock(); hello(); },

    name(){
      const o = S.trade === 'other';
      talk(`<h2 tabindex="-1">${o ? 'Tell me about it.' : 'What’s it called?'}</h2><p class="tom-p">I’ll put the name on everything you’re about to see. It stays on your screen. Nothing gets sent.</p>
        <form novalidate>${o ? `<input class="fl" id="p-kind" maxlength="40" autocomplete="off" aria-label="What you do" placeholder="What you do, like dog grooming" value="${esc(S.kind)}">` : ''}<input class="fl" id="p-biz" maxlength="32" autocomplete="organization" autocapitalize="words" enterkeyhint="go" aria-label="Business name" placeholder="Business name" value="${esc(S.name)}"><p class="er" role="alert" hidden></p>
        <div class="act">${backBtn}${btn('Carry on')}</div></form>`);
      show(biz(), siteUI(t().seq[0])); dock('site', ['site']); openFrom('site');
      const i = $('#p-biz'), kd = $('#p-kind'), er = $('.er');
      i.oninput = () => { S.name = i.value; title.textContent = biz(); $('[data-nm]').textContent = biz(); $('[data-i]').textContent = first(); };
      if (kd) kd.oninput = () => { S.kind = kd.value; $('.ap-hl').textContent = say(t().h); er.hidden = true; kd.removeAttribute('aria-invalid'); };
      if (wide.matches) setTimeout(() => (kd || i).focus({ preventScroll: true }), 60);
      $('form', tom).onsubmit = e => { e.preventDefault(); if (kd && !kd.value.trim()){ er.textContent = 'Tell me what you do first.'; er.hidden = false; kd.after(er); kd.setAttribute('aria-invalid', 'true'); return kd.focus(); } i.blur(); keep(); track('yours_built', { trade: S.trade, named: !!S.name.trim() }); go(S.pre ? 'tour' : 'snag'); };
    },

    snag(){
      const v = t().kind === 'visit';
      talk(`<h2 tabindex="-1">What’s costing you the most work?</h2><div class="sn">${D.SNAGS.map(s => `<button type="button" data-s="${s.k}">${s.k === 'all' ? `<span class="sn-all">${LOT}</span>` : appIcon(s.k)}${esc(v && s.v || s.h)}</button>`).join('')}</div>`);
      if (!$('.ap-site')) show(biz(), siteUI(t().seq[0])); dock('', ['site']);
      $$('[data-s]', tom).forEach(b => b.onclick = () => { S.snag = b.dataset.s; S.at = 0; keep(); track('path_snag', { snag: S.snag, trade: S.trade }); go('tour'); });
    },

    tour(o = {}){
      const L = order(), i = Math.min(S.at, L.length - 1), a = L[i], last = i === L.length - 1, next1 = a.k === 'site' && i > 0; let sc = t().sc[a.k];
      if (next1) sc = Object.assign({}, sc, { on: 'It’s {t}. ' + sc.again[0] + ' on her sofa.', note: sc.note.map(x => x.replace('Sarah Cole', sc.again[1])) }); held = still || !!o.held;
      let on = sc.on; if (a.k === 'site' && hour > 7 && hour < 17) on = on.replace('on her sofa', 'on her break'); if (a.k === 'phone') on = hour > 7 && hour < 17 ? 'The phone goes. You’re on a job.' : 'The phone goes. You’ve just sat down.';
      talk(`<div class="sg" aria-hidden="true">${L.map((_, n) => `<i class="${n < i ? 'is-done' : n === i ? 'is-now' : ''}"></i>`).join('')}</div><p class="tom-on">${esc(say(on))}</p><h2 tabindex="-1">${esc(sc.h)}</h2><p class="tom-p">${esc(sc.p)}</p>
        <div class="act">${backBtn}<button class="b-r" type="button" data-hold aria-label="${held ? 'Play' : 'Pause'}">${held ? PLAY : PAUSE}</button>${`<button class="b-go" type="button" data-next>${last ? 'See the whole setup' : 'Next: ' + label(L[i + 1]).toLowerCase()}</button>`}</div>`);
      tom.classList.toggle('is-held', held); dock(a.k, L.slice(0, i + 1).map(x => x.k));
      const ms = APP[a.k](sc); openFrom(a.k); $('.sg').style.setProperty('--d', ms + 'ms');
      const next = () => { stop(); if (last){ S.seen = 1; keep(); track('path_toured', { trade: S.trade }); return go('plan'); } S.at = i + 1; keep(); flow(.2); render('tour', { quiet: 1, held: held && !still }); };
      if (!held) at(() => { if (!held && !d.hidden) next(); else hold(); }, ms);
      $('[data-next]').onclick = next;
      $('[data-hold]').onclick = () => { if (held){ held = false; render('tour', { quiet: 1 }); } else hold(); };
      const n = L[i + 1]; if (n) load(n.k === 'review' ? [dusk()] : n.k === 'site' ? t().seq.concat(t().o.map(x => x[1])) : [t().seq[0]]);
    },

    plan(){
      const live = D.LIVE[S.trade], n = root.dataset.real === 'win' ? 'Windows PC' : { ios: 'iPhone', ipad: 'iPad', mac: 'Mac', android: 'Android phone' }[root.dataset.real] || 'computer';
      talk(`<h2 tabindex="-1">${esc(biz())}, running itself.</h2><p class="tom-p">Switch off anything you don’t want. What’s left is one flat price. We agree it on a call before anything starts, and it’s all in your name.</p><p class="tom-a is-l">This page fitted itself to your ${n}. Yours would do that for every customer.${live ? ` <a class="lnk" href="${base}live/${live}/">Try a finished one</a>` : ''}</p>
        <div class="act">${backBtn}${btn('<span>Get my price on a call</span>', 'type="button" data-next')}</div>`);
      show('Setup for ' + biz(), `<div class="sy">${order().map((a, i) => `<label style="animation-delay:${i * .06}s"><input type="checkbox" data-a="${a.k}"${S.off.includes(a.k) ? '' : ' checked'}>${appIcon(a.k)}<span class="sy-t"><b>${label(a)}</b><span>${t().kind === 'visit' && a.k === 'chase' ? 'Brings people back when they’re due' : a.d}</span></span><span class="sw2"></span></label>`).join('')}</div>`);
      const light = () => { const none = S.off.length === APPS.length, b = $('[data-next]'); dock('', APPS.map(a => a.k).filter(k => !S.off.includes(k))); b.disabled = none; $('span', b).textContent = none ? 'Switch one on first' : 'Get my price on a call'; }; light();
      $$('[data-a]').forEach(c => c.onchange = () => { S.off = $$('[data-a]').filter(x => !x.checked).map(x => x.dataset.a); keep(); light(); });
      $('[data-next]').onclick = () => go(social ? 'role' : 'when');
    },

    role(){ ask('role', 'Is it your business?', [['owner', 'It’s mine'], ['staff', 'I work there'], ['maker', 'I make websites for other people']], v => v === 'maker' ? 'room' : 'when'); },
    when(){ ask('when', 'When do you want it running?', [['asap', 'As soon as I can'], ['month', 'In a month or two'], ['exploring', 'I’m just looking for now']], () => 'who'); },

    who(){
      const noName = !S.name.trim();
      talk(`<h2 tabindex="-1">Who am I speaking to?</h2><p class="tom-p is-sb">It’s a free 45 minutes on Google Meet. I’ll show you yours running, and you’ll have one flat price by the end.</p><form novalidate>${noName ? '<input class="fl" id="p-b2" autocomplete="organization" maxlength="60" aria-label="Business name" placeholder="Business name">' : ''}<input class="fl" id="p-me" autocomplete="name" maxlength="80" aria-label="Your name" placeholder="Your name" value="${esc(S.me)}"><input class="fl" id="p-tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" aria-label="Mobile" placeholder="Mobile, so I can WhatsApp you" value="${esc(S.tel)}"><input class="fl" id="p-site" inputmode="url" autocomplete="url" autocapitalize="none" maxlength="160" aria-label="Website or Instagram, if you have one" placeholder="Website or Instagram, if any" value="${esc(S.site)}">
        <p class="er" role="alert" hidden></p><div class="act">${backBtn}${btn('See the times')}</div><p class="sm">This goes to me, Tom. I’ll look at your business before we talk. No mailing list. <a class="lnk" href="${base}privacy/">Privacy</a></p></form>`);
      theCall(); if (Lead) Lead.warm();
      const f = $('form', tom), er = $('.er'), me = $('#p-me'), tel = $('#p-tel'), st = $('#p-site'), b2 = $('#p-b2');
      const bad = (el, why) => { er.textContent = why; er.hidden = false; el.after(er); el.setAttribute('aria-invalid', 'true'); el.focus(); };
      f.oninput = e => { S.me = me.value; S.tel = tel.value; S.site = st.value; er.hidden = true; e.target.removeAttribute('aria-invalid'); };
      f.onsubmit = e => { e.preventDefault(); const n = Lead.tel(tel.value);
        if (b2 && !Lead.named(b2.value)) return bad(b2, 'Add the name of your business.');
        if (!Lead.named(me.value)) return bad(me, 'Add your name.');
        if (!n.ok) return bad(tel, n.why); if (!n.mobile) return bad(tel, 'Add a mobile, so I can message you.');
        if (b2) S.name = b2.value.trim(); keep(); sent = ''; d.activeElement.blur(); go('time'); };
      if (wide.matches) setTimeout(() => (b2 || me).focus({ preventScroll: true }), 60);
    },

    /* here to learn how it is done: no calendar, and no number asked for */
    room(){
      talk(`<h2 tabindex="-1">Then you’ll want the Build Room.</h2><p class="tom-p">The calls are for businesses that want something built. The Build Room is where I show how these get made. It’s free to join.</p><div class="act">${backBtn}<a class="b-go" href="${esc(D.ROOM)}" target="_blank" rel="noopener">Join the Build Room</a></div><p class="sm">Got a business of your own as well? <button class="lnk" type="button" data-own>Carry on with yours</button></p>`);
      dock('', APPS.map(a => a.k)); S.role = ''; keep(); $('[data-own]').onclick = () => { S.role = 'owner'; keep(); go('when'); };
    },

    time(){
      const n = Lead.tel(S.tel), from = Lead.source('sk_utm'), nm = S.me.trim().split(/\s+/)[0], on = APPS.filter(a => !S.off.includes(a.k)), sn = D.SNAGS.find(s => s.k === S.snag);
      const lines = ['Trade: ' + trade(), 'Hurting most: ' + (sn ? (t().kind === 'visit' && sn.v || sn.h) : 'not said'), 'Wants: ' + (on.length === APPS.length ? 'all five parts' : on.map(a => a.mail).join(', ') || 'nothing switched on'), S.role ? 'Whose business: ' + { owner: 'theirs', staff: 'they work there' }[S.role] : '', S.when ? 'Wants it running: ' + { asap: 'now', month: 'in a month or two', exploring: 'just looking' }[S.when] : '', 'Website or Instagram: ' + (S.site.trim() || 'none given'), from.want ? 'Liked: ' + from.want : '', 'Came from: ' + from.channel].filter(Boolean), v = t().kind === 'visit';
      const x = { name: S.me.trim(), biz: S.name.trim(), tel: S.tel, mail: '', site: S.site.trim(), when: S.when, lines, route: 'call', from: 'path', born: born || undefined, src: from, role: S.role, trade: trade(), code: S.trade, snag: S.snag, named: !!S.name, open: sn && (v && sn.openv || sn.open), ask: sn && (v && sn.askv || sn.ask) };
      talk(`<h2 tabindex="-1">Thanks, ${esc(nm)}. Pick a time.</h2><p class="tom-p" data-note role="status">Sending your setup to me…</p><div class="act">${backBtn}</div>`);
      const note = $('[data-note]'), wa = 'https://wa.me/' + String(SITE.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(`Hi Tom, it’s ${x.name} from ${x.biz}. I’d like a price.\n\n${lines.slice(0, 3).join('\n')}`);
      const tell = ok => { if (step !== 'time') return; note.innerHTML = ok ? 'I’ve got your setup and your number. If none of these times suit, I’ll message you on WhatsApp.' : `That didn’t send. <a class="lnk" href="${esc(wa)}" target="_blank" rel="noopener">Send it to me on WhatsApp</a> in one tap.`; };
      if (sent) tell(true); else { track('details_added', { from: 'path', trade: S.trade }); Lead.send(x, ok => { if (ok) sent = '1'; tell(ok); }); }
      show('Calendar', '<div class="cal" data-cal><p>Loading the times…</p></div>'); const cal = $('[data-cal]');
      Lead.calendar(cal, { name: x.name, mail: '', src: from, lines: ['Business: ' + x.biz, 'WhatsApp: ' + n.e164].concat(lines) }, () => { cal.innerHTML = `<div class="no"><h3>The calendar didn’t load here.</h3><p>Message me and I’ll come back with times to choose from.</p><a class="b-go" target="_blank" rel="noopener" href="${esc(wa)}">Message me on WhatsApp</a></div>`; });
      booked = () => { track('call_booked', { from: 'path', tool: 'calendly' }); flow(1.6); talk(`<h2 tabindex="-1">You’re booked, ${esc(nm)}.</h2><p class="tom-p">Send me this message so I know the number works. The Google Meet link is in your email.</p><div class="act"><a class="b-go" target="_blank" rel="noopener" href="${esc(Lead.confirmHref(x))}">Confirm on WhatsApp</a></div>`); $('h2', tom).focus({ preventScroll: true }); if (!wide.matches) scrollTo({ top: 0, behavior: 'smooth' }); };
    },
  };

  const can = s => s === 'trade' || (T[S.trade] && (s === 'name' || (S.trade !== 'other' || S.kind.trim()) && (s !== 'time' || (Lead && Lead.named(S.me) && Lead.named(S.name) && Lead.tel(S.tel).ok))));
  function render(s, o = {}){
    if (!V[s] || !can(s)) s = T[S.trade] ? 'name' : 'trade';
    stop(); $('[data-toasts]').innerHTML = ''; booked = null; const was = step; step = s; os.dataset.step = s; os.classList.remove('is-all'); root.classList.toggle('is-path', s !== 'trade');
    tom.classList.remove('is-held'); count.textContent = N[s] ? `Step ${N[s]} of 5` : s === 'time' ? 'Last step' : s === 'room' ? '' : 'Nearly there'; $$('.dk').forEach(b => b.disabled = !N[s]); if (!born && s !== 'trade') born = Date.now();
    V[s](o); if (!o.quiet){ flow(.75); if (was !== s || o.top) scrollTo(0, 0); }
    const b = $('[data-back]', tom); if (b) b.onclick = () => { if (s === 'tour' && S.at > 0){ stop(); S.at--; keep(); return render('tour', { quiet: 1, held: true }); } if (s === 'plan'){ S.at = 0; } history.length > 1 && history.state && history.state.p ? history.back() : render('trade'); };
    const h = $('h1,h2', tom); if (h && !o.first && !(wide.matches && (s === 'name' || s === 'who'))) h.focus({ preventScroll: true });
  }
  const pick = k => { if (S.trade !== k) Object.assign(S, { trade: k, opt: 0, at: 0, off: [], snag: S.pre || '' }); keep(); track('yours_trade', { trade: k }); load([t().seq[0], t().seq[1], done()]); };

  /* the first screen's words: someone who has been here this visit carries on; someone from a social app, or comparing on Google, gets a line that suits */
  function hello(){
    const p = $('[data-hello]'); if (!p) return; const soc = social, find = /google|bing|duckduckgo|chatgpt|perplexity|ecosia|yahoo/i.test(came);
    const line = soc ? D.HELLO.social : find ? D.HELLO.search : D.HELLO.any;
    p.innerHTML = `<span class="is-l">${esc(line)}</span><span class="is-s">${esc(soc ? D.HELLO.social : 'Website, phone, bookings, quotes and reviews. Tell me what you do.')}</span>`;
    const old = $('.act', tom); if (old) old.remove();
    if (T[S.trade] && S.name.trim()){ $('.tom-a', tom).insertAdjacentHTML('beforebegin', `<div class="act is-back"><button class="b-go" type="button" data-on>Carry on with ${esc(S.name.trim())}</button></div>`); $('[data-on]').onclick = () => go(S.seen ? 'plan' : S.snag ? 'tour' : 'snag'); }
  }

  /* ---------- wiring ---------- */
  $$('.dock li').forEach(li => { const b = d.createElement('button'), k = li.dataset.app; b.type = 'button'; b.className = 'dk'; b.setAttribute('aria-label', $('span', li).textContent); li.append(b); b.onclick = () => {
    if (step === 'tour'){ S.at = order().findIndex(a => a.k === k); keep(); return render('tour', { quiet: 1, held: held && !still }); }
    if (step === 'plan') return $(`[data-a="${k}"]`).click();
    if (step === 'snag') return $(`[data-s="${k}"]`, tom).click();
    S.pre = S.snag = k; S.at = 0; keep(); dock(k, step === 'name' ? ['site', k] : [k]); track('path_part', { part: k });
    const p = $('[data-hello]'); if (step === 'trade' && p) p.textContent = `${APPS.find(a => a.k === k).n} first, then. What do you do?`;
  }; });
  os.addEventListener('click', e => {
    if (e.target.closest('[data-all]')){ os.classList.add('is-all'); return; }
    const a = e.target.closest('a[data-trade]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); pick(a.dataset.trade); go('name');
  });
  d.addEventListener('click', e => { if (e.target.closest('[data-up]')){ scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); $('h1,h2', tom).focus({ preventScroll: true }); } });
  d.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target.closest('a,button,input,summary') || e.metaKey) return; const b = step !== 'trade' && $('[data-next]', tom); if (b){ e.preventDefault(); b.click(); } });
  addEventListener('popstate', e => render((e.state && e.state.p) || 'trade', { top: 1 }));
  d.addEventListener('visibilitychange', () => { if (d.hidden && step === 'tour' && !held) hold(); });
  if (Lead) Lead.onBooked(() => { if (step === 'time' && booked) booked(); });

  const q = new URLSearchParams(location.search), k = q.get('t'), w = q.get('w'); S.pre = '';
  if (w && APPS.some(a => a.k === w)) S.pre = S.snag = w;
  if (history.state && history.state.p){ hello(); render(history.state.p, { first: 1 }); }
  else if (T[k]){
    const nm = (q.get('n') || '').trim().slice(0, 32); if (k === 'other' && q.get('k')) S.kind = q.get('k').slice(0, 40);
    ['t', 'k', 'w', 'n', 'want', 'from'].forEach(n => q.delete(n)); const r = q.toString(); history.replaceState(null, '', location.pathname + (r ? '?' + r : '')); hello(); pick(k); if (nm) S.name = nm; keep(); go(nm && (k !== 'other' || S.kind) ? (S.pre ? 'tour' : 'snag') : 'name');
  } else { if (location.hash === '#yours') history.replaceState(null, '', location.pathname + location.search); hello(); }
})();
