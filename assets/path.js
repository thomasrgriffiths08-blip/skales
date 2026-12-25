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
   In the tour every part waits for a press the visitor makes as their own customer: pick a finish, answer the phone's question,
   drag the booking, accept the quote, tap the stars. What they pick follows them (S.slot). Leave it alone and it plays itself.
   Someone from Instagram, Facebook or TikTok gets their own first line and one more question: is it your business?
   The dock works too: on the first screens an icon says which part they came for, in the tour it jumps to that part.
   On a Mac, an iPhone or an iPad the switches and the picker are real Glisse controls (assets/controls.js, made from tools/controls/).
   They load once a trade is picked; until then, and everywhere else, the plain ones in path.css do the same job. */
(function(){
  const d = document, root = d.documentElement, src = d.getElementById('path-data'), os = d.getElementById('os'); if (!src || !os) return;
  const D = JSON.parse(src.textContent), T = D.T, APPS = D.APPS, SITE = window.SITE || {}, Lead = window.Lead, base = SITE.base || '';
  const $ = (s, r = os) => r.querySelector(s), $$ = (s, r = os) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wide = matchMedia('(min-width:900px)'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, look = root.dataset.os;
  const im = n => `${base}assets/yours/${n}${wide.matches ? '' : '-p'}.webp`, gbp = n => '£' + Math.round(n).toLocaleString('en-GB');
  const track = (n, p) => { if (window.skTrack) skTrack(n, p); };
  const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const BACK = ic('<path d="m14.5 6-6 6 6 6"/>'), PAUSE = ic('<path d="M9 6v12M15 6v12"/>'), PLAY = ic('<path d="M8 5.500v13l10.500-6.500z"/>'), TICK = ic('<path d="m5 12.500 4.500 4.500L19 7.500"/>'), LOT = ic('<path d="M5 7h14M5 12h14M5 17h14"/>'), AGAIN = ic('<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400"/><path d="M19.800 3.800v4h-4"/><path d="M12 8.400V12l2.400 1.700"/>'), QUOTE = $('.dock [data-app=chase] svg').outerHTML;
  const appIcon = k => $(`.dock [data-app="${k}"] .app`).outerHTML.replace(/<svg.*<\/svg>/, m => k === 'chase' && T[S.trade] && t().kind === 'visit' ? AGAIN : m);
  const key = look === 'win' ? 'Enter' : look === 'mac' ? 'return' : '';
  const load = l => l.filter(Boolean).forEach(n => { new Image().src = im(n); });

  /* ---------- what they have told it ---------- */
  const S = { trade: '', kind: '', name: '', snag: '', opt: 0, off: [], how: '', at: 0, me: '', tel: '', site: '', when: '', role: '', seen: 0, slot: null, later: 0 };
  try { Object.assign(S, JSON.parse(sessionStorage.getItem('sk_path')) || {}); } catch (e){}
  const keep = () => { try { sessionStorage.setItem('sk_path', JSON.stringify(S)); let m = {}; try { m = JSON.parse(sessionStorage.getItem('sk_me')) || {}; } catch (e){} sessionStorage.setItem('sk_me', JSON.stringify(Object.assign(m, S.name && { biz: S.name }, S.me && { name: S.me }, S.tel && { tel: S.tel }, S.site && { site: S.site }))); } catch (e){} };
  /* something else: does it take bookings, or quote for the job? Guessed from what they type, and theirs to change */
  const QUOTES = /fenc|plaster|paint|decorat|build|carpen|join|plumb|electr|window|glaz|blind|floor|carpet|til(e|ing)|pav|tree|roof|remov|solar|weld|scaffold|gutter|render|loft|pest|smith|handy|garden|landscap|construct|install|surve|architect|design|photo|film|cater|event|print|sign|market|account|consult|it support|web/i;
  Object.values(T).forEach(x => { if (x.alt) x.alt = Object.assign({}, x, x.alt); }); const how = () => S.how || (QUOTES.test(S.kind) ? 'quote' : 'book');
  const t = () => { const x = T[S.trade] || T.drive; return x.alt && how() === 'quote' ? x.alt : x; }, biz = () => S.name.trim() || t().eg, first = () => [...biz()][0].toUpperCase();
  const trade = () => S.trade === 'other' && S.kind.trim() ? S.kind.trim() : t().n;
  const label = a => a.k === 'chase' && t().kind === 'visit' ? 'Rebooking' : a.n;
  const order = () => { const i = Math.max(0, APPS.findIndex(a => a.k === S.snag)); return APPS.slice(i).concat(APPS.slice(0, i)); };
  const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), hour = new Date().getHours();
  const choice = () => t().o[S.opt] || t().o[0], hasPics = () => t().seq.length > 1;
  const done = () => choice()[1] || t().seq[t().seq.length - 1], dusk = () => t().dusk && choice()[1] ? t().dusk + choice()[1].split('-').pop() : done();
  if (Lead) Lead.source('sk_utm'); /* keeps ?utm_, ?want= and ?from= for the lead before the address is tidied */
  let came = ''; try { came = (sessionStorage.getItem('sk_src') || '') + ' ' + (sessionStorage.getItem('sk_utm') || ''); } catch (e){}
  const social = !!root.dataset.in || /insta|facebook|tiktok|meta|fb\b/i.test(came);
  const say = s => s.replace(/\{n\}/g, biz()).replace('{t}', now()).replace('{day}', DAY[slot()[0]]).replace('{at}', slot()[1] + ':00').replace('{eve}', slot()[0] ? DAY[slot()[0] - 1] : 'Sunday').replace('{o}', choice()[0].replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()));

  /* where Sarah is in the diary: Thursday at nine until the visitor moves her. Two hours, and never on top of another job */
  const DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], slot = () => S.slot || [3, 9];
  const free = (c, h) => c >= 0 && c < 5 && h >= 8 && h <= 15 && !t().sc.book.week.some(([a, b, l]) => a === c && h < b + l && b < h + 2);
  const near = (c, h) => { let best = slot(), far = 99; for (let i = 0; i < 5; i++) for (let j = 8; j <= 15; j++) if (free(i, j)){ const k = Math.abs(i - c) * 3 + Math.abs(j - h); if (k < far){ far = k; best = [i, j]; } } return best; };
  const other = () => { for (const c of [4, 2, 1, 0]) for (const h of [9, 10, 11, 14, 15, 13, 8]) if (free(c, h)) return [c, h]; return [3, 14]; };

  /* the real glass controls, for Apple machines */
  let redraw = null, ctl = null; const controls = () => { if (ctl || !D.CTL || !/^(mac|ios|ipad)$/.test(look)) return; ctl = d.createElement('script'); ctl.src = base + 'assets/' + D.CTL; ctl.onload = () => redraw && redraw(); d.body.append(ctl); };
  const glass = (el, kind, props) => { if (!window.SkControls) return false; el.classList.add('is-gl'); window.SkControls.draw(el, kind, props); return true; };
  /* a price counts to its new figure */
  const roll = (el, to) => { const a = +(el.textContent.replace(/\D/g, '')) || to, t0 = performance.now(), id = el.dataset.r = String(t0); if (still || a === to){ el.textContent = gbp(to); return; } const f = n => { if (el.dataset.r !== id) return; const p = Math.min(1, (n - t0) / 420), e = 1 - Math.pow(1 - p, 3); el.textContent = gbp(a + (to - a) * e); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };

  /* timers belong to a scene: leaving it stops them all */
  let timers = [], voice = null; const at = (f, ms) => timers.push(setTimeout(f, still ? Math.min(ms, 60) : ms)), stop = () => { timers.forEach(clearTimeout); timers = []; if (voice){ voice.pause(); voice = null; } };

  /* ---------- wallpaper: still until a step changes, then it turns once and settles ---------- */
  let wall = null; const cv = $('.os-wall canvas'), weak = still || (navigator.deviceMemory || 8) < 3 || (navigator.connection || {}).saveData;
  const wake = () => { if (!weak && !wall && window.Wall){ try { wall = Wall(cv, { scale: wide.matches ? .8 : 1 }); } catch (e){} if (!wall) cv.remove(); } };
  if (weak) cv.remove(); else (window.requestIdleCallback || (f => setTimeout(f, 700)))(() => wake(), { timeout: 1200 });
  const flow = s => { wake(); if (wall) wall.flow(s); };

  /* ---------- notifications ---------- */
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
  /* the next screen puts the window back where it was */
  const moved = { x: 0, y: 0 }, home = () => { if (!moved.x && !moved.y) return; moved.x = moved.y = 0; win.style.transition = 'translate .5s cubic-bezier(.2,1.1,.3,1)'; win.style.translate = '0px 0px'; };
  /* the photo they tapped grows until it is their website */
  let tapped = null;
  const grow = was => {
    const f = tapped, to = $('[data-ph]'); tapped = null; if (still || !f || !to || !win.animate) return openFrom('site');
    const b = to.getBoundingClientRect(), g = new Image(), px = n => n + 'px'; g.alt = ''; g.src = f.src; g.className = 'gw'; d.body.append(g);
    if (wide.matches){ const o = d.createElement('div'); o.className = 'ghost'; o.style.top = px(pane.offsetTop); o.innerHTML = was; win.append(o); o.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.05)' }], { duration: 420, delay: 60, easing: 'ease-out', fill: 'both' }).onfinish = () => o.remove(); }
    else win.animate([{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], { duration: 560 });
    const box = (r, c) => ({ left: px(r.left), top: px(r.top), width: px(r.width), height: px(r.height), borderRadius: c });
    g.animate([Object.assign(box(f.r, f.c), { opacity: 1 }), Object.assign(box(b, '0 0 18px 18px'), { opacity: 1 })], { duration: 560, easing: 'cubic-bezier(.22,1,.3,1)', fill: 'both' });
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, delay: 430, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => g.remove();
  };
  const dock = (k, on) => $$('.dock li').forEach(li => { const a = li.dataset.app, x = APPS.find(y => y.k === a); const nm = T[S.trade] ? label(x) : x.n, bt = $('.dk', li); $('span', li).textContent = nm; if (a === 'chase') $('svg', li).outerHTML = nm === 'Rebooking' ? AGAIN : QUOTE; if (bt) bt.setAttribute('aria-label', nm); li.classList.toggle('is-on', on ? on.includes(a) : false); li.classList.toggle('is-now', a === k); });

  /* the first time the page opens, the five parts come on one after the other. Coming back to it, they are on already */
  const parade = () => { const all = APPS.map(a => a.k); if (still || os.classList.contains('is-ran')) return dock('', all); ['phone', 'book', 'chase', 'review', 'site'].forEach((k, i, l) => at(() => dock(k, l.slice(0, i + 1)), 900 + i * 520)); at(() => { dock('', all); os.classList.add('is-ran'); }, 4400); };

  /* ---------- the apps ---------- */
  const swap = (ph, n) => { const old = $$(':scope > img', ph), i = new Image(); i.alt = ''; i.className = 'y-new'; i.src = im(n); const id = ph.dataset.s = String(Math.random()); i.decode().catch(() => {}).then(() => { if (ph.dataset.s !== id) return; old.length ? old[old.length - 1].after(i) : ph.prepend(i); setTimeout(() => old.forEach(o => o.remove()), still ? 0 : 820); }); };
  const fit = el => { const m = el.parentNode, cs = getComputedStyle(m), room = m.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), tall = () => [...m.children].reduce((n, x) => n + (x.matches('.tape') ? 0 : x.offsetHeight), 0); while (el.children.length > 1 && tall() > room + 1) el.firstElementChild.remove(); };
  const chat = (el, lines, start, gap, each) => lines.forEach((s, i) => at(() => { el.insertAdjacentHTML('beforeend', `<p class="bb${s.startsWith('me:') ? ' is-me' : ''}">${esc(say(s.replace(/^me:/, '')))}</p>`); fit(el); if (each) each(i); }, start + i * gap));
  /* their turn. A press is theirs and stops the clock; no press, and the first answer is given for them */
  const turn = (el, cue, opts, go) => {
    el.innerHTML = `<p class="cue">${cue}</p>` + opts.map((o, i) => `<button type="button" data-a="${i}">${esc(o)}</button>`).join(''); const tk = $('[data-tk]'); if (tk) fit(tk);
    const end = (i, mine) => { el.innerHTML = ''; go(i, mine); };
    $$('[data-a]', el).forEach((b, i) => b.onclick = () => { hold(); stop(); track('path_played', { part: S.trade }); end(i, 1); });
    at(() => { if (held) return; const b = $('[data-a]', el); b.classList.add('is-tap'); at(() => end(0), 380); }, 2900);
  };
  /* they have done this part: the way on lifts once */
  const nudge = () => { const b = $('[data-next]', tom); if (b && held){ b.classList.remove('is-nudge'); void b.offsetWidth; b.classList.add('is-nudge'); } };
  const head = () => `<div class="ap-h" style="--yc:${t().c}"><i data-i>${esc(first())}</i><b data-nm>${esc(biz())}</b><u>${t().kind === 'big' || t().alt && how() === 'quote' ? 'Get a price' : 'Book'}</u></div>`;
  const siteUI = (img, line = true) => `<div class="ap-site">${head()}<div class="ap-ph" data-ph><img src="${im(img)}" alt="">${line ? `<p class="ap-hl">${esc(say(t().h))}</p>` : ''}</div></div>`;
  const wave = `<span class="wv" aria-hidden="true">${[7, 4, 9, 5, 8, 3, 6, 9, 4, 7].map(n => `<i style="animation-delay:-${n / 9}s"></i>`).join('')}</span>`;

  const APP = {
    site(sc){
      const x = t(), pics = hasPics(); show(biz(), siteUI(pics ? x.seq[0] : x.seq[0])); const ph = $('[data-ph]'); let n = 700;
      if (pics) x.seq.forEach((s, i) => { if (!i) return; at(() => { let g = $('.ap-tag', ph); if (g) g.remove(); if (x.say) ph.insertAdjacentHTML('beforeend', `<span class="ap-tag">${x.say[i]}</span>`); swap(ph, i === x.seq.length - 1 ? done() : s); }, n); n += x.seq.length > 2 ? 950 : 500; });
      at(() => {
        const g = $('.ap-tag', ph); if (g) g.remove();
        ph.insertAdjacentHTML('beforeend', `<div class="ap-pick"><span class="pr"><small>Sample price</small><b data-pr>${gbp(choice()[2])}</b></span><span class="ap-o" data-pick>${x.o.map((o, i) => `<button type="button" data-o="${i}" aria-pressed="${i === S.opt}">${o[0]}</button>`).join('')}</span></div>`);
        const pk = $('[data-pick]', ph), user = i => { hold(); stop(); press(i); at(() => toast('site', ...sc.note.map(say)), 900); };
        const face = () => glass(pk, 'SegmentedControl', { 'aria-label': 'What she picks', size: 'lg', value: String(S.opt), items: x.o.map((o, i) => ({ value: String(i), label: o[0] })), onValueChange: v => user(+v) });
        const press = (i, sim) => { S.opt = i; keep(); $$('[data-o]', ph).forEach((b, j) => { b.setAttribute('aria-pressed', String(j === i)); b.classList.toggle('is-tap', !!sim && j === i); }); face(); if (x.o[i][1]) swap(ph, x.o[i][1]); roll($('[data-pr]', ph), x.o[i][2]); };
        $$('[data-o]', ph).forEach((b, i) => b.onclick = () => user(i)); redraw = face; face();
        at(() => press((S.opt + 1) % x.o.length, 1), 1300); at(() => toast('site', ...sc.note.map(say)), 2900);
      }, n + 250);
      return n + 7400;
    },
    phone(sc){
      show('Phone', `<div class="ap-two ap-phone"><div class="ap-side"><img src="${im(t().seq[0])}" alt=""><div class="gc"><span><small data-ring>Incoming call</small><b data-who>Sarah Cole</b></span>${wave}<button type="button" class="hear" data-hear>${PLAY}<span>${S.trade === 'garage' ? 'Hear a garage’s call' : t().kind === 'visit' ? 'Hear a clinic’s call' : S.trade === 'heat' ? 'Hear a heating call' : 'Hear a heating firm’s call'}</span></button></div></div><div class="ap-main"><div class="tk" data-tk></div><div class="qr" data-qr></div><div class="rw">${sc.rows.map(r => `<p><span>${r[0]}</span><b>${esc(say(r[1]))}</b></p>`).join('')}</div></div></div>`);
      const tk = $('[data-tk]'), qr = $('[data-qr]'), rows = $$('.rw p'), alt = other(), ring = s => { $('[data-ring]').textContent = s; }; let seen = 0, told = false;
      at(() => ring('Answered by AI'), 600);
      const reply = (i, mine) => { told = true; S.slot = i ? alt : null; keep(); chat(tk, i ? [`me:Have you got ${DAY[alt[0]]}?`, `${DAY[alt[0]]} at ${alt[1] > 12 ? alt[1] - 12 : alt[1]} is free. You’re booked in.`] : [sc.say[3]], 40, 1100);
        at(() => { $('b', rows[2]).textContent = say(sc.rows[2][1]); rows[2].classList.add('is-in'); $('.wv').classList.add('is-off'); ring('Call finished'); toast('phone', ...sc.note.map(say)); nudge(); }, i ? 1900 : 900); };
      const offer = () => turn(qr, 'Your turn. Answer as Sarah.', [sc.say[3].replace('me:', ''), `Have you got ${DAY[alt[0]]}?`], reply);
      const run = n => chat(tk, sc.say.slice(n, 3), n ? 200 : 650, 1300, () => { seen++; if (seen === 2) [rows[0], rows[1]].forEach(r => r.classList.add('is-in')); if (seen === 3) at(offer, 650); });
      run(0);
      /* a recording of the assistant on a call to a made-up firm (assets/voice, the same ones as on /ai/). It says whose call it is, and theirs steps aside while it plays */
      const [clip, firm, sort] = S.trade === 'garage' ? ['garage', 'Kerb & Camber', 'a garage'] : t().kind === 'visit' ? ['physio', 'Fern Physio', 'a clinic'] : ['boiler', 'Larchfield Heating', 'a heating firm'], b = $('[data-hear]'), wv = $('.wv'), main = $('.ap-main');
      const over = () => { voice = null; if (!b.isConnected) return; if (!told && !qr.children.length) seen < 3 ? run(seen) : offer(); b.innerHTML = PLAY + '<span>Hear it again</span>'; wv.classList.add('is-off'); main.classList.remove('is-tape'); ring(told ? 'Call finished' : 'Answered by AI'); $('[data-who]').textContent = 'Sarah Cole'; };
      b.onclick = () => {
        hold(); const was = voice; stop(); if (was) return over();
        voice = new Audio(`${base}assets/voice/${clip}/call.mp3`); wv.classList.remove('is-off'); b.innerHTML = PAUSE + '<span>Stop</span>'; $('[data-ring]').textContent = 'A recorded call'; $('[data-who]').textContent = firm;
        if (!$('.tape', main)) main.insertAdjacentHTML('beforeend', `<p class="tape"><b>This one is ${sort}.</b>${esc(firm)} is made up. Yours answers as ${esc(biz())} and knows your prices.</p>`); main.classList.add('is-tape');
        voice.onended = voice.onerror = over; voice.play().catch(over); track('path_heard', { clip });
      };
      return 11200;
    },
    book(sc){
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      show('Diary', `<div class="ap-cal"><span></span>${days.map(x => `<span class="d">${x}</span>`).join('')}${[8, 9, 10, 11, 12, 13, 14, 15, 16].map((h, i) => `<span class="h" style="grid-area:${i + 2}/1">${h}:00</span><span class="l" style="grid-row:${i + 2}"></span>`).join('')}${sc.week.map(([c, s, l, w]) => `<span class="ev" style="grid-area:${s - 6}/${c + 2}/span ${l}">${esc(w)}</span>`).join('')}</div>`);
      /* Sarah can be moved: drag her, press a gap, or use the arrow keys. She snaps to the nearest time that is free, and gets a text */
      const cal = $('.ap-cal'), cols = $$('.d', cal), line = $$('.l', cal); let el, [c, h] = slot(), pull = null;
      const area = (i, j) => `${j - 6}/${i + 2}/span 2`, cell = e => { const y = line[0].getBoundingClientRect(), one = line[1].getBoundingClientRect().top - y.top, i = cols.findIndex(x => e.clientX < x.getBoundingClientRect().right); return [i < 0 ? 4 : i, 8 + (e.clientY - y.top) / one - 1]; };
      const name = () => `Sarah Cole ${say(sc.add)}, ${h}:00, ${DAY[c]}. Arrow keys move her.`;
      const put = ([i, j], from) => {
        const was = from || el.getBoundingClientRect(), same = i === c && j === h; [c, h] = [i, j]; el.style.gridArea = area(c, h); $('small', el).textContent = `${say(sc.add)}, ${h}:00`; el.setAttribute('aria-label', name());
        const b = el.getBoundingClientRect(); if (!still) el.animate([{ transform: `translate(${was.left - b.left}px,${was.top - b.top}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,1.2,.3,1)' });
        if (same) return; S.slot = [c, h]; keep(); const q = $('.cue', pane); if (q) q.remove(); toast('book', `Moved to ${DAY[c]}, ${h}:00`, 'Sarah’s had a text with the new time'); track('path_moved', { trade: S.trade }); nudge();
      };
      at(() => {
        cal.insertAdjacentHTML('beforeend', `<button type="button" class="ev is-new" style="grid-area:${area(c, h)}" aria-label="${esc(name())}">Sarah Cole <small>${esc(say(sc.add))}, ${h}:00</small></button>`); el = $('.ev.is-new', cal);
        const mine = () => { hold(); stop(); };
        el.onpointerdown = e => { if (e.button) return; el.getAnimations().forEach(a => a.finish()); el.style.animation = 'none'; pull = { x: e.clientX, y: e.clientY, on: 0 }; el.setPointerCapture(e.pointerId); };
        el.onpointermove = e => { if (!pull) return; const x = e.clientX - pull.x, y = e.clientY - pull.y; if (!pull.on){ if (Math.hypot(x, y) < 5) return; mine(); pull.on = 1; el.classList.add('is-up'); cal.insertAdjacentHTML('beforeend', '<span class="gh"></span>'); } el.style.transform = `translate(${x}px,${y}px) scale(1.04)`; $('.gh', cal).style.gridArea = area(...near(...cell(e))); };
        el.onpointerup = e => { const g = pull; pull = null; if (!g || !g.on) return; const r = el.getBoundingClientRect(); el.classList.remove('is-up'); el.style.transform = ''; $('.gh', cal).remove(); put(near(...cell(e)), r); };
        el.onpointercancel = () => { pull = null; el.classList.remove('is-up'); el.style.transform = ''; const g = $('.gh', cal); if (g) g.remove(); };
        cal.onclick = e => { if (e.target.closest('.ev')) return; const [i, j] = cell(e), to = near(i, j); if (to[0] !== i) return; mine(); el.style.animation = 'none'; put(to); };
        el.onkeydown = e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return; e.preventDefault(); let i = c, j = h; for (let n = 0; n < 8; n++){ i += k[0]; j += k[1]; const to = k[0] ? (i >= 0 && i < 5 ? near(i, h) : null) : free(i, j) ? [i, j] : null; if (to && (k[1] || to[0] === i)){ mine(); el.style.animation = 'none'; return put(to); } } };
      }, 900);
      at(() => toast('book', ...sc.note.map(say)), 2600);
      at(() => { if (!$('.cue', pane)) pane.insertAdjacentHTML('beforeend', '<p class="cue is-over">Drag Sarah to another time</p>'); }, 1900);
      return 8800;
    },
    chase(sc){
      const it = sc.item || choice(), price = gbp(it[2]), dep = gbp(it[2] * (sc.dep || 0)), fill = s => s.replace('{dep}', dep).replace('{price}', price);
      const card = sc.card ? `<div class="pp" style="--yc:${t().c}"><header><i>${esc(first())}</i>${esc(biz())}</header><p class="is-t"><span>${sc.card[0]}</span></p><p><span>${sc.card[1]}</span></p><span class="st" data-st>${sc.card[2]}</span></div>`
        : `<div class="pp" style="--yc:${t().c}"><img class="pp-i" src="${im(done())}" alt=""><header><i>${esc(first())}</i>${esc(biz())}</header><p class="is-x"><span>Quote for</span><b>Sarah Cole</b></p><p class="is-t"><span>${esc(it[0])}</span><span>${price}</span></p>${sc.dep ? `<p class="is-x"><span>Deposit to start</span><span>${dep}</span></p>` : ''}<span class="st" data-st>Sent, no reply yet</span></div>`;
      show(sc.card ? 'Customers' : 'Quotes', `<div class="ap-two"><div class="ap-side ap-q">${card}</div><div class="ap-main"><div class="tk" data-tk></div><div class="qr" data-qr></div></div></div>`);
      const tk = $('[data-tk]'), qr = $('[data-qr]'), st = $('[data-st]'); chat(tk, sc.say.slice(0, 1), 700, 0);
      const ok = (a, b) => { st.outerHTML = `<span class="st is-ok" data-st>${TICK}${a}</span>`; toast('chase', ...b); nudge(); };
      if (sc.card) at(() => turn(qr, 'Your turn. Answer as Sarah.', [sc.say[1].replace('me:', ''), 'Not just yet'], i => {
        S.later = i; keep(); chat(tk, i ? ['me:Not just yet', 'No problem. I’ll ask you again next week.'] : sc.say.slice(1), 40, 1200);
        at(() => ok(i ? 'Asking again next week' : sc.ok, i ? ['Still on the list', 'Sarah gets asked again next week'] : sc.note), 1900);
      }), 1700);
      else at(() => {
        const cue = 'Your turn. Accept it as Sarah.'; st.outerHTML = '<button type="button" class="st is-go" data-yes><span class="is-l">Accept the quote</span><span class="is-s">Accept</span></button><p class="cue is-by">' + cue + '</p>'; qr.innerHTML = `<p class="cue is-far">${cue}</p>`; const b = $('[data-yes]');
        const yes = () => { b.disabled = true; qr.innerHTML = ''; b.nextElementSibling.style.visibility = 'hidden'; chat(tk, sc.say.slice(1), 40, 0); at(() => { b.nextElementSibling.remove(); b.outerHTML = `<span class="st is-ok" data-st>${TICK}${sc.dep ? 'Accepted, deposit paid' : sc.ok}</span>`; toast('chase', sc.note[0], fill(sc.note[1])); nudge(); }, 650); };
        b.onclick = () => { hold(); stop(); track('path_played', { part: S.trade }); yes(); };
        at(() => { if (held) return; b.classList.add('is-tap'); at(yes, 380); }, 3000);
      }, 1700);
      return 10200;
    },
    review(sc){
      show('Reviews', `<div class="ap-two"><div class="ap-side"><img src="${im(dusk())}" alt=""></div><div class="ap-main"><div class="tk" data-tk></div></div></div>`);
      const tk = $('[data-tk]'), side = $('.ap-side'), star = '<path d="m12 3.6 2.500 5.300 5.800.800-4.200 4 1 5.700-5.100-2.800-5.100 2.800 1-5.700-4.200-4 5.800-.800z"/>'; chat(tk, sc.say.slice(0, 1), 450, 0);
      at(() => {
        side.insertAdjacentHTML('beforeend', `<div class="gc is-rate"><p class="cue">Your turn. Tap the stars.</p><div class="strs">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${ic(star)}</button>`).join('')}</div></div>`);
        const box = $('.gc', side), all = $$('[data-n]', box), fillTo = n => all.forEach((b, i) => b.classList.toggle('is-lit', i < n));
        const rate = n => {
          fillTo(n); all.forEach(b => b.disabled = true); const good = n > 3, say2 = `${n} star${n > 1 ? 's' : ''} from Sarah Cole`;
          at(() => { $('.cue', box).remove(); box.classList.remove('is-rate'); box.insertAdjacentHTML('beforeend', `<span><b class="rv">${good ? esc(sc.quote) : 'It goes up as she left it.'}</b><small>${good ? 'Sarah Cole, sample review' : 'You’re told straight away, so you can ring her.'}</small></span>`); toast('review', good ? sc.note[0] : say2, good ? sc.note[1] : 'You’re told straight away'); nudge(); }, 620);
          chat(tk, good ? sc.say.slice(1) : ['me:Just done it.'], 900, 1200);
        };
        all.forEach((b, i) => { b.onmouseenter = () => { if (!b.disabled) fillTo(i + 1); }; b.onclick = () => { hold(); stop(); track('path_played', { part: S.trade }); rate(i + 1); }; }); $('.strs', box).onmouseleave = () => { if (!all[0].disabled) fillTo(0); };
        at(() => { if (held) return; [1, 2, 3, 4, 5].forEach(n => at(() => fillTo(n), n * 90)); at(() => rate(5), 620); }, 3000);
      }, 1500);
      return 10400;
    },
  };

  /* ---------- the steps ---------- */
  let step = 'trade', flip = null, born = 0, sent = '', held = false, booked = null; const FIRST = { tom: tom.innerHTML, win: pane.innerHTML, title: title.textContent };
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
    if (!$('.cl', pane)) show('Your call', `<div class="cl"><img src="${im(dusk())}" alt=""><div class="cl-c">${row('<rect x="3.500" y="6.500" width="11.500" height="11" rx="2.600"/><path d="m15 10.800 5.500-3v8.400L15 13.200"/>', 'Forty-five minutes with me', 'On Google Meet, free. I build it, so you’re not talking to a salesman.')}${row('<rect x="3.500" y="4.500" width="17" height="12" rx="2.400"/><path d="M9 20h6"/>', 'We go through ' + esc(biz()), 'How work reaches you now, what gets lost, and it running on my screen.')}${row('<path d="M8.500 19.500h8M16 8.500A3.500 3.500 0 0 0 9.300 10v4.500a4.600 4.600 0 0 1-1.800 5M7.500 13.300h6"/>', 'You leave with a price', 'One flat figure for what you’ve switched on, and what calls and texts cost to run. Nothing starts until you say yes.')}</div></div>`);
    dock('', APPS.map(a => a.k).filter(k => !S.off.includes(k)));
  };

  const V = {
    trade(){ talk(FIRST.tom); show(FIRST.title, FIRST.win); os.classList.add('is-ran'); parade(); hello(); },

    name(){
      const o = S.trade === 'other';
      talk(`<h2 tabindex="-1">${o ? 'Tell me about it.' : 'What’s it called?'}</h2><p class="tom-p">I’ll put the name on everything you’re about to see. It stays on your screen. Nothing gets sent.</p>
        <form novalidate>${o ? `<input class="fl" id="p-kind" maxlength="40" autocomplete="off" aria-label="What you do" placeholder="What you do, like dog grooming" value="${esc(S.kind)}"><div class="how" role="group" aria-label="How people buy from you"><button type="button" data-how="book">They book a time</button><button type="button" data-how="quote">They ask for a price</button></div>` : ''}<input class="fl" id="p-biz" maxlength="32" autocomplete="organization" autocapitalize="words" enterkeyhint="go" aria-label="Business name" placeholder="Business name" value="${esc(S.name)}"><p class="er" role="alert" hidden></p>
        <div class="act">${backBtn}${btn('Carry on')}</div></form>`);
      const was = pane.innerHTML; show(biz(), siteUI(done())); dock('site', ['site']); os.classList.add('is-ran'); grow(was);
      const i = $('#p-biz'), kd = $('#p-kind'), er = $('.er');
      i.oninput = () => { S.name = i.value; title.textContent = biz(); $('[data-nm]').textContent = biz(); $('[data-i]').textContent = first(); $('.ap-hl').textContent = say(t().h); };
      const hows = () => { $$('[data-how]', tom).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.how === how()))); if ($('.ap-site').dataset.how !== how()){ S.opt = 0; show(biz(), siteUI(done())); $('.ap-site').dataset.how = how(); } };
      if (o){ $('.ap-site').dataset.how = how(); hows(); $$('[data-how]', tom).forEach(b => b.onclick = () => { S.how = b.dataset.how; keep(); hows(); }); }
      if (kd) kd.oninput = () => { S.kind = kd.value; hows(); er.hidden = true; kd.removeAttribute('aria-invalid'); };
      if (wide.matches) setTimeout(() => (kd || i).focus({ preventScroll: true }), 60);
      $('form', tom).onsubmit = e => { e.preventDefault(); if (kd && !kd.value.trim()){ er.textContent = 'Tell me what you do first.'; er.hidden = false; kd.after(er); kd.setAttribute('aria-invalid', 'true'); return kd.focus(); } i.blur(); keep(); track('yours_built', { trade: S.trade, named: !!S.name.trim() }); go(S.pre ? 'tour' : 'snag'); };
    },

    snag(){
      const v = t().kind === 'visit';
      talk(`<h2 tabindex="-1">What’s costing you the most work?</h2><div class="sn">${D.SNAGS.map(s => `<button type="button" data-s="${s.k}">${s.k === 'all' ? `<span class="sn-all">${LOT}</span>` : appIcon(s.k)}${esc(v && s.v || s.h)}</button>`).join('')}</div>`);
      if (!$('.ap-site')) show(biz(), siteUI(done())); dock('', ['site']);
      $$('[data-s]', tom).forEach(b => b.onclick = () => { S.snag = b.dataset.s; S.at = 0; keep(); track('path_snag', { snag: S.snag, trade: S.trade }); go('tour'); });
    },

    tour(o = {}){
      const L = order(), i = Math.min(S.at, L.length - 1), a = L[i], last = i === L.length - 1, next1 = a.k === 'site' && i > 0; let sc = t().sc[a.k];
      if (next1) sc = Object.assign({}, sc, { on: 'It’s {t}. ' + sc.again[0] + ' on her sofa.', note: sc.note.map(x => x.replace('Sarah Cole', sc.again[1])) }); held = still || !!o.held;
      let on = sc.on; if (a.k === 'site' && hour > 7 && hour < 17) on = on.replace('on her sofa', 'on her break'); if (a.k === 'phone') on = hour > 7 && hour < 17 ? 'The phone goes. ' + (sc.busy || 'You’re on a job.') : 'The phone goes. You’ve just sat down.';
      talk(`<div class="sg" aria-hidden="true">${L.map((_, n) => `<i class="${n < i ? 'is-done' : n === i ? 'is-now' : ''}"></i>`).join('')}</div><p class="tom-on">${esc(say(on))}</p><h2 tabindex="-1">${esc(sc.h)}</h2><p class="tom-p">${esc(sc.p)}</p>
        <div class="act">${backBtn}<button class="b-r" type="button" data-hold aria-label="${held ? 'Play' : 'Pause'}">${held ? PLAY : PAUSE}</button>${`<button class="b-go" type="button" data-next>${last ? 'See the whole setup' : 'Next: ' + label(L[i + 1]).toLowerCase()}</button>`}</div>`);
      tom.classList.toggle('is-held', held); dock(a.k, L.slice(0, i + 1).map(x => x.k));
      const ms = APP[a.k](sc); openFrom(a.k); $('.sg').style.setProperty('--d', ms + 'ms');
      const next = () => { stop(); if (last){ S.seen = 1; keep(); track('path_toured', { trade: S.trade }); return go('plan'); } S.at = i + 1; keep(); flow(.25); render('tour', { quiet: 1, held: held && !still }); };
      if (!held) at(() => { if (!held && !d.hidden) next(); else hold(); }, ms);
      $('[data-next]').onclick = next;
      $('[data-hold]').onclick = () => { if (held){ held = false; render('tour', { quiet: 1 }); } else hold(); };
      const n = L[i + 1]; if (n) load(n.k === 'review' ? [dusk()] : n.k === 'site' ? t().seq.concat(t().o.map(x => x[1])) : [t().seq[0]]);
    },

    plan(){
      const live = D.LIVE[S.trade], n = root.dataset.real === 'win' ? 'Windows PC' : { ios: 'iPhone', ipad: 'iPad', mac: 'Mac', android: 'Android phone' }[root.dataset.real] || 'computer';
      const v = t().kind === 'visit', sc = t().sc, it = sc.chase.item || choice(), money = s => s.replace('{dep}', gbp(it[2] * (sc.chase.dep || 0))).replace('{price}', gbp(it[2]));
      talk(`<h2 tabindex="-1">${esc(biz())}, running itself.</h2><p class="tom-p"><span class="is-l">Switch off anything you don’t want. What’s left is one flat price, agreed on a call before anything starts, and it’s all in your name. Calls and texts cost a little to run. You get that figure too.</span><span class="is-s">Switch off what you don’t want. What’s left is one flat price, plus the running cost of calls and texts. You get both on the call.</span></p><p class="tom-a is-l">This page fitted itself to your ${n}. Yours would do that for every customer.${live ? ` <a class="lnk" href="${base}live/${live}/">Try a finished one</a>` : ''}</p>
        <div class="act">${backBtn}${btn('<span>Get my price on a call</span>', 'type="button" data-next')}</div>`);
      /* their business on one wall, each part doing what it just did in the tour. Switched off, it says what lands back on them */
      const IN = {
        site: `<img src="${im(dusk())}" alt="">`,
        phone: `<p class="bb">${esc(say('Hi, you’re through to {n}.'))}</p><p class="bb is-me">${esc(say(sc.phone.say[1].replace('me:', '')))}</p>`,
        book: `<div class="wg-wk">${sc.book.week.map(([c, h, l]) => `<i style="grid-area:${h - 7}/${c + 1}/span ${l}"></i>`).join('')}<i class="is-n" style="grid-area:${slot()[1] - 7}/${slot()[0] + 1}/span 2"></i></div><p class="wg-l"><b>Sarah Cole</b>, ${DAY[slot()[0]]} at ${slot()[1]}:00</p>`,
        chase: sc.chase.dep ? `<p class="wg-n">${money('{dep}')}</p><p class="st is-ok">${TICK}Deposit paid</p>` : v && S.later ? '<p class="wg-n">Next week</p><p class="st">Asks her again</p>' : v ? `<p class="wg-n">Saturday, 10:00</p><p class="st is-ok">${TICK}Rebooked</p>` : `<p class="wg-n">${money('{price}')}</p><p class="st is-ok">${TICK}Accepted</p>`,
        review: `<p class="wg-q">${esc(sc.review.quote)}</p><p class="wg-l">Sarah Cole, sample review</p>`,
      };
      show('Setup for ' + biz(), `<div class="wl">${APPS.map((a, i) => `<div class="wg is-${a.k}" data-w="${a.k}" style="animation-delay:${.05 + i * .07}s">${a.k === 'site' ? IN.site : ''}<div class="wg-t">${appIcon(a.k)}<span class="wg-s" data-sw><input type="checkbox" role="switch" data-a="${a.k}" aria-label="${label(a)}" aria-describedby="wd-${a.k}"><span class="sw2"></span></span></div><div class="wg-w"><b>${label(a)}</b><span id="wd-${a.k}" data-d></span></div>${a.k === 'site' ? '' : `<div class="wg-i" aria-hidden="true">${IN[a.k]}</div>`}</div>`).join('')}</div>`);
      const set = (k, on) => { S.off = APPS.map(a => a.k).filter(x => x === k ? !on : S.off.includes(x)); keep(); paint(); };
      const paint = () => {
        APPS.forEach(a => { const off = S.off.includes(a.k), w = $(`[data-w="${a.k}"]`), sw = $('[data-sw]', w); w.classList.toggle('is-off', off); $('[data-d]', w).textContent = off ? v && a.offv || a.off : v && a.dv || a.d;
          if (!glass(sw, 'Switch', { 'aria-label': label(a), 'aria-describedby': 'wd-' + a.k, checked: !off, onCheckedChange: on => set(a.k, on) })) $('input', sw).checked = !off; });
        const none = S.off.length === APPS.length, b = $('[data-next]'); dock('', APPS.map(a => a.k).filter(k => !S.off.includes(k))); b.disabled = none; $('span', b).textContent = none ? 'Switch one on first' : 'Get my price on a call';
      };
      flip = k => set(k, S.off.includes(k)); redraw = paint; paint();
      $$('[data-w]').forEach(w => { w.onclick = e => { if (!e.target.closest('[data-sw]')) flip(w.dataset.w); }; const c = $('input', w); if (c) c.onchange = () => set(w.dataset.w, c.checked); });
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
      const x = { name: S.me.trim(), biz: S.name.trim(), tel: S.tel, mail: '', site: S.site.trim(), when: S.when, lines, route: 'call', from: 'path', born: born || undefined, src: from, role: S.role, trade: trade(), code: S.trade, how: S.trade === 'other' ? S.how : '', snag: S.snag, named: !!S.name, open: sn && (v && sn.openv || sn.open), ask: sn && (v && sn.askv || sn.ask) };
      talk(`<h2 tabindex="-1">Thanks, ${esc(nm)}. Pick a time.</h2><p class="tom-p" data-note role="status">Sending your setup to me…</p><div class="act">${backBtn}</div>`);
      const note = $('[data-note]'), wa = 'https://wa.me/' + String(SITE.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(`Hi Tom, it’s ${x.name} from ${x.biz}. I’d like a price.\n\n${lines.slice(0, 3).join('\n')}`);
      const tell = ok => { if (step !== 'time') return; note.innerHTML = ok ? 'I’ve got your setup and your number. If none of these times suit, I’ll message you on WhatsApp.' : `That didn’t send. <a class="lnk" href="${esc(wa)}" target="_blank" rel="noopener">Send it to me on WhatsApp</a> in one tap.`; };
      if (sent) tell(true); else { track('details_added', { from: 'path', trade: S.trade }); Lead.send(x, ok => { if (ok) sent = '1'; tell(ok); }); }
      show('Calendar', '<div class="cal" data-cal><p>Loading the times…</p></div>'); const cal = $('[data-cal]');
      Lead.calendar(cal, { name: x.name, mail: '', src: from, lines: ['Business: ' + x.biz, 'WhatsApp: ' + n.e164].concat(lines) }, () => { cal.innerHTML = `<div class="no"><h3>The calendar didn’t load here.</h3><p>Message me and I’ll come back with times to choose from.</p><a class="b-go" target="_blank" rel="noopener" href="${esc(wa)}">Message me on WhatsApp</a></div>`; });
      booked = () => { count.textContent = 'Booked'; track('call_booked', { from: 'path', tool: 'calendly' }); flow(1.6); talk(`<h2 tabindex="-1">You’re booked, ${esc(nm)}.</h2><p class="tom-p">Send me this message so I know the number works. The Google Meet link is in your email.</p><div class="act"><a class="b-go" target="_blank" rel="noopener" href="${esc(Lead.confirmHref(x))}">Confirm on WhatsApp</a></div>`); $('h2', tom).focus({ preventScroll: true }); if (!wide.matches) scrollTo({ top: 0, behavior: 'smooth' }); };
    },
  };

  const can = s => s === 'trade' || (T[S.trade] && (s === 'name' || (S.trade !== 'other' || S.kind.trim()) && (s !== 'time' || (Lead && Lead.named(S.me) && Lead.named(S.name) && Lead.tel(S.tel).ok))));
  function render(s, o = {}){
    if (!V[s] || !can(s)) s = T[S.trade] ? 'name' : 'trade';
    stop(); $('[data-toasts]').innerHTML = ''; booked = redraw = flip = null; const was = step; if (was !== s) home(); if (s !== 'trade') controls(); step = s; os.dataset.step = s; os.classList.remove('is-all'); root.classList.toggle('is-path', s !== 'trade');
    tom.classList.remove('is-held'); { const C = (social ? ['role'] : []).concat(['when', 'who', 'time']), c = C.indexOf(s); count.textContent = N[s] ? `Step ${N[s]} of 5` : c < 0 ? '' : `Your call, ${c + 1} of ${C.length}`; } $$('.dk').forEach(b => b.disabled = !N[s]); if (!born && s !== 'trade') born = Date.now();
    V[s](o); if (!o.quiet){ flow(.75); if (was !== s || o.top) scrollTo(0, 0); }
    const b = $('[data-back]', tom); if (b) b.onclick = () => { if (s === 'tour' && S.at > 0){ stop(); S.at--; keep(); return render('tour', { quiet: 1, held: true }); } if (s === 'plan'){ S.at = 0; } history.length > 1 && history.state && history.state.p ? history.back() : render('trade'); };
    const h = $('h1,h2', tom); if (h && !o.first && !(wide.matches && (s === 'name' || s === 'who'))) h.focus({ preventScroll: true });
  }
  const pick = k => { if (S.trade !== k) Object.assign(S, { trade: k, opt: 0, at: 0, off: [], snag: S.pre || '', how: '', slot: null, later: 0 }); keep(); track('yours_trade', { trade: k }); load([t().seq[0], t().seq[1], done()]); };

  /* the first screen's words: someone who has been here this visit carries on; someone from a social app, or comparing on Google, gets a line that suits */
  function hello(){
    const p = $('[data-hello]'); if (!p) return; const soc = social, find = /google|bing|duckduckgo|chatgpt|perplexity|ecosia|yahoo/i.test(came);
    const line = soc ? D.HELLO.social : find ? D.HELLO.search : D.HELLO.any;
    p.innerHTML = `<span class="is-l">${esc(line)}</span><span class="is-s">${esc(soc ? D.HELLO.social : 'Website, phone, bookings, quotes and reviews. Tell me what you do.')}</span>`;
    const old = $('.act', tom); if (old) old.remove();
    if (T[S.trade] && S.name.trim()){ $('.tom-a', tom).insertAdjacentHTML('beforebegin', `<div class="act is-back"><button class="b-go" type="button" data-on>Carry on with ${esc(S.name.trim())}</button></div>`); $('[data-on]').onclick = () => go(S.seen ? 'plan' : S.snag ? 'tour' : 'snag'); }
  }

  /* ---------- wiring ---------- */
  /* a window moves by its bar, as it does on their own machine */
  const bar = $('.win-bar'); let grip = null;
  bar.addEventListener('pointerdown', e => { if (!wide.matches || e.button || e.pointerType === 'touch') return; grip = { x: e.clientX - moved.x, y: e.clientY - moved.y, b: win.getBoundingClientRect() }; grip.b = { l: grip.b.left - moved.x, t: grip.b.top - moved.y, w: grip.b.width }; bar.setPointerCapture(e.pointerId); win.style.transition = 'none'; });
  bar.addEventListener('pointermove', e => { if (!grip) return; const g = grip; moved.x = Math.max(120 - g.b.l - g.b.w, Math.min(innerWidth - 120 - g.b.l, e.clientX - g.x)); moved.y = Math.max(-g.b.t, Math.min(innerHeight - 110 - g.b.t, e.clientY - g.y)); win.style.translate = `${moved.x}px ${moved.y}px`; });
  ['pointerup', 'pointercancel'].forEach(n => bar.addEventListener(n, () => { grip = null; }));
  $$('.dock li').forEach(li => { const b = d.createElement('button'), k = li.dataset.app; b.type = 'button'; b.className = 'dk'; b.setAttribute('aria-label', $('span', li).textContent); li.append(b); b.onclick = () => {
    if (step === 'tour'){ S.at = order().findIndex(a => a.k === k); keep(); return render('tour', { quiet: 1, held: held && !still }); }
    if (step === 'plan') return flip && flip(k);
    if (step === 'snag') return $(`[data-s="${k}"]`, tom).click();
    S.pre = S.snag = k; S.at = 0; keep(); dock(k, step === 'name' ? ['site', k] : [k]); track('path_part', { part: k });
    const p = $('[data-hello]'); if (step === 'trade' && p) p.textContent = `${APPS.find(a => a.k === k).n} first, then. What do you do?`;
  }; });
  const more = on => { os.classList.toggle('is-all', on); if (!wide.matches) scrollTo(0, 0); };
  os.addEventListener('click', e => {
    if (e.target.closest('[data-all]')){ history.pushState({ p: 'trade', all: 1 }, ''); more(true); const f = $('.tl.is-rest'); if (f) f.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-less]')){ history.state && history.state.all ? history.back() : more(false); return; }
    const a = e.target.closest('a[data-trade]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const p = $('.tl-a', a) || $('img', a); tapped = p && { src: p.currentSrc || p.src, r: a.getBoundingClientRect(), c: getComputedStyle(a).borderRadius };
    e.preventDefault(); pick(a.dataset.trade); go('name');
  });
  /* run the pointer over a job and it goes from before to finished under it */
  if (!still && matchMedia('(hover:hover)').matches){
    os.addEventListener('pointermove', e => { const a = e.target.closest('.tl.is-do'); if (!a || !os.classList.contains('is-ran')) return; const r = a.getBoundingClientRect(); a.classList.add('is-rub'); a.style.setProperty('--x', (100 * (e.clientX - r.left) / r.width).toFixed(1) + '%'); });
    os.addEventListener('pointerout', e => { const a = e.target.closest('.tl.is-do'); if (a && !a.contains(e.relatedTarget)) a.classList.remove('is-rub'); });
  }
  d.addEventListener('click', e => { const dn = e.target.closest('[data-down]'); if (dn){ d.getElementById('what').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); return; }
    if (e.target.closest('[data-up]')){ scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); $('h1,h2', tom).focus({ preventScroll: true }); } });
  d.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target.closest('a,button,input,summary') || e.metaKey) return; const b = step !== 'trade' && $('[data-next]', tom); if (b){ e.preventDefault(); b.click(); } });
  addEventListener('popstate', e => { render((e.state && e.state.p) || 'trade', { top: 1 }); if (e.state && e.state.all) more(true); });
  d.addEventListener('visibilitychange', () => { if (d.hidden && step === 'tour' && !held) hold(); });
  if (Lead) Lead.onBooked(() => { if (step === 'time' && booked) booked(); });

  const q = new URLSearchParams(location.search), k = q.get('t'), w = q.get('w'); S.pre = '';
  if (w && APPS.some(a => a.k === w)) S.pre = S.snag = w;
  if (history.state && history.state.p){ hello(); render(history.state.p, { first: 1 }); }
  else if (location.hash === '#back' && T[S.trade] && S.name.trim()){ history.replaceState(null, '', location.pathname); hello(); go(S.seen ? 'plan' : S.snag ? 'tour' : 'snag'); }
  else if (T[k]){
    const nm = (q.get('n') || '').trim().slice(0, 32); if (k === 'other' && q.get('k')) S.kind = q.get('k').slice(0, 40); const hw = k === 'other' && /^(book|quote)$/.test(q.get('how')) ? q.get('how') : '';
    ['how', 't', 'k', 'w', 'n', 'want', 'from'].forEach(n => q.delete(n)); const r = q.toString(); history.replaceState(null, '', location.pathname + (r ? '?' + r : '')); hello(); pick(k); if (hw) S.how = hw; if (nm) S.name = nm; keep(); go(nm && (k !== 'other' || S.kind) ? (S.pre ? 'tour' : 'snag') : 'name');
  } else { if (location.hash === '#yours') history.replaceState(null, '', location.pathname + location.search); hello(); parade(); }
})();
