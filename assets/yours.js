/* See yours. Three parts, all fed by data/yours.js:
   - the visualiser: pick a trade, type a business name, watch that website get built, choose what it does, ask for a price.
     It fills the screen and every step is a history entry, so the phone's back button goes back one step, never off the site.
   - one job: a story told a tap at a time, in the visitor's own trade and name once they have given them.
   - drag photos ([data-ba]), the job card and the call, used in the showroom on /work/.
   The lead goes out through assets/lead.js the moment a name and mobile are given; the calendar comes after. */
(function(){
  const d = document, box = d.getElementById('yours-data'); if (!box) return;
  const Y = JSON.parse(box.textContent), T = Y.TRADES || {}, SITE = window.SITE || {}, Lead = window.Lead, base = SITE.base || '';
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wide = matchMedia('(min-width:900px)'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const im = n => `${base}assets/yours/${n}${wide.matches || /^t-/.test(n) ? '' : '-p'}.webp`, gbp = n => '£' + n.toLocaleString('en-GB');
  const track = (n, p) => { if (window.skTrack) skTrack(n, p); };
  const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  const TICK = ic('m5 12.5 4.5 4.5L19 7.5'), PLUS = ic('M12 5v14M5 12h14'), BACK = ic('m14.5 6-6 6 6 6'), SHUT = ic('M6.5 6.5l11 11M17.5 6.5l-11 11');
  const load = l => l.filter(Boolean).forEach(n => { new Image().src = im(n); });
  const WAVE = `<span class="y-wave" aria-hidden="true">${[8, 5, 7, 3, 6, 4].map(n => `<i style="animation-delay:-${n / 10}s"></i>`).join('')}</span>`;
  const picks = (l, at) => l.map((o, i) => `<button type="button" data-o="${i}" aria-pressed="${i === at}">${o[0]}</button>`).join('');
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', String(b === on)));

  /* timers belong to the thing that set them, so leaving a step stops whatever it was still doing */
  const clock = () => { let l = []; return { at: (f, ms) => l.push(setTimeout(f, still ? Math.min(ms, 40) : ms)), stop: () => { l.forEach(clearTimeout); l = []; } }; };
  const swap = (ph, name) => {
    const old = $$(':scope > img, :scope > picture', ph), i = new Image(); i.alt = ''; i.className = 'y-in'; i.src = im(name); const id = ph.dataset.s = String(Math.random());
    i.decode().catch(() => {}).then(() => { if (ph.dataset.s !== id) return; old.length ? old[old.length - 1].after(i) : ph.prepend(i); setTimeout(() => old.forEach(o => o.remove()), still ? 0 : 520); });
  };
  const talk = (el, lines, ck, gap = 850) => lines.forEach((s, i) => ck.at(() => el.insertAdjacentHTML('beforeend', `<p class="y-bub${s.startsWith('me:') ? ' is-me' : ''}">${esc(s.replace(/^me:/, ''))}</p>`), 150 + i * gap));

  /* ---------- what the visitor has told it, kept for the visit ---------- */
  const S = { trade: '', name: '', kind: '', on: ['price'], cur: 'price', opt: 0, slot: '', me: '', tel: '' };
  try { Object.assign(S, JSON.parse(sessionStorage.getItem('sk_yours')) || {}); } catch (e){}
  const keep = () => { try { sessionStorage.setItem('sk_yours', JSON.stringify(S)); const m = JSON.parse(sessionStorage.getItem('sk_me')) || {}; sessionStorage.setItem('sk_me', JSON.stringify(Object.assign(m, S.name && { biz: S.name }, S.me && { name: S.me }, S.tel && { tel: S.tel }))); } catch (e){ try { sessionStorage.setItem('sk_me', JSON.stringify({ biz: S.name, name: S.me, tel: S.tel })); } catch (x){} } };
  const biz = (k = S.trade) => (k === S.trade && S.name.trim()) || (T[k] || T.drive).eg;
  const does = (f, short) => { const big = T[S.trade].seq.length > 1; return f[0] !== 'price' ? f[short ? 3 : 1] : short ? f[big ? 3 : 4] : f[big ? 1 : 2]; };
  const tradeName = () => S.trade === 'other' && S.kind.trim() ? S.kind.trim() : T[S.trade].n;

  /* ---------- drag a photo from before to after ---------- */
  const setX = (ph, x) => { x = Math.max(0, Math.min(100, x)); ph.style.setProperty('--x', x + '%'); const h = $('.ba-l', ph); if (h) h.setAttribute('aria-valuenow', Math.round(100 - x)); };
  const getX = ph => parseFloat(ph.style.getPropertyValue('--x') || 100);
  const slide = (ph, to, ms = 900) => { if (still) return setX(ph, to); const a = getX(ph), t0 = performance.now(), id = ph.dataset.r = String(Math.random()); const f = t => { if (ph.dataset.r !== id) return; const p = Math.min(1, Math.max(0, (t - t0) / ms)); setX(ph, a + (to - a) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const ba = ph => {
    const at = e => { const r = ph.getBoundingClientRect(); setX(ph, (e.clientX - r.left) / r.width * 100); }, h = $('.ba-l', ph);
    ph.ondragstart = () => false;
    ph.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; ph.dataset.r = 'x'; ph.setPointerCapture(e.pointerId); at(e); });
    ph.addEventListener('pointermove', e => { if (ph.hasPointerCapture(e.pointerId)) at(e); });
    h.addEventListener('keydown', e => { const s = { ArrowLeft: -6, ArrowRight: 6, Home: -100, End: 100 }[e.key]; if (!s) return; e.preventDefault(); ph.dataset.r = 'x'; setX(ph, getX(ph) + s); });
    const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); setTimeout(() => { if (!ph.dataset.r) slide(ph, 40, 1300); }, still ? 0 : 350); }, { threshold: .55 }); io.observe(ph);
  };
  $$('[data-ba]').forEach(ph => {
    const card = ph.closest('[data-room]'), aft = $('.ba-a', ph), bef = $('.ba-b', ph); ba(ph);
    const show = (img, name) => { const s = $('source', img); if (s) s.srcset = `${base}assets/yours/${name}.webp`; const i = $('img', img) || img; i.src = `${base}assets/yours/${name}-p.webp`; };
    $$('[data-o]', card).forEach((b, i, all) => b.addEventListener('click', () => { const t = T[card.dataset.room]; show(aft, t.o[b.dataset.o][1]); press(all, b); if (getX(ph) > 45) slide(ph, 14); }));
    /* the one on the home page changes trade instead of finish */
    $$('[data-k]', card).forEach((b, i, all) => b.addEventListener('click', () => { const k = b.dataset.k, t = T[k]; press(all, b); show(bef, t.seq[0]); show(aft, t.o[0][1]); setX(ph, 100); slide(ph, 40, 1300); $('[data-try]', card).href = base + 'live/' + b.dataset.app + '/'; const w = $('[data-trade]', card); w.dataset.trade = k; w.href = base + '?t=' + k; }));
  });

  /* ---------- the showroom's job card and phone call ---------- */
  const jobCard = (ov, n) => { const j = Y.JOBS[n]; ov.innerHTML = `<div class="y-card"><b>${j[0]}</b><small>${j[1]}</small><div class="y-track">${Y.JOBS.map((_, i) => `<i${i <= n ? ' class="is-on"' : ''}></i>`).join('')}</div><button class="btn y-dark" type="button">${j[2]}</button></div>`; $('button', ov).onclick = () => { jobCard(ov, (n + 1) % Y.JOBS.length); $('button', ov).focus({ preventScroll: true }); }; };
  $$('[data-office]').forEach(ov => jobCard(ov, 0));
  $$('[data-call]').forEach(ov => { const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); const ck = clock(); ov.innerHTML = `<div class="y-card"><div class="y-r"><b>Incoming call, 22:04</b>${WAVE}</div><div data-talk></div></div>`; talk($('[data-talk]', ov), Y.CALL, ck, 1000); ck.at(() => $('.y-wave', ov).classList.add('is-off'), 4400); }, { threshold: .6 }); io.observe(ov.parentNode); });

  /* ---------- one job ---------- */
  function Story(el, o = {}){
    const ck = clock(), J = { i: 0, o: 0, slot: 'Thu 9:00' }; let k = '';
    const cur = () => (S.trade && T[S.trade] ? S.trade : 'drive');
    const photo = b => { const t = T[k], c = t.o[J.o][1]; if (b.im === 0) return t.seq[0]; if (b.im === 'mid') return t.st.mid || c || t.seq[0]; if (b.im === 'dusk' && t.dusk && c) return t.dusk + c.split('-').pop(); return c || t.seq[t.seq.length - 1]; };
    const say = s => s.replace('{biz}', biz(k)).replace('{time}', J.slot.split(' ')[1]);
    const draw = focus => {
      ck.stop(); const t = T[k], B = Y.STORIES[k], b = B[J.i], c = t.o[J.o], what = t.st.what === undefined ? c[0].toLowerCase() : `${c[0].toLowerCase()} ${t.st.what}`.trim();
      const over = b.slots ? `<div class="y-card"><b>When suits you, Sarah?</b><div class="y-sw">${['Thu 9:00', 'Fri 14:00', 'Sat 10:00'].map(x => `<button type="button" data-d="${x}" aria-pressed="${x === J.slot}">${x}</button>`).join('')}</div></div>`
        : b.job ? `<div class="y-card"><small>New job, while you were asleep</small><b>Sarah Cole, ${esc(what)}</b><div class="y-r"><span>${J.slot}</span><b>${gbp(c[2])}</b></div></div>`
        : b.paid ? `<div class="y-card y-r"><span><small>Paid by Sarah Cole</small><span class="y-big">${gbp(Math.round(c[2] * b.paid))}</span></span><span class="y-ok">Paid</span></div>`
        : b.say ? `<div class="y-card" data-talk></div>` : '';
      el.innerHTML = `<div class="y-scr is-story"><div class="y-vis" data-ph><img src="${im(photo(b))}" alt="">
          <div class="y-seg" aria-hidden="true">${B.map((_, i) => `<i${i <= J.i ? ' class="is-on"' : ''}></i>`).join('')}</div><span class="y-tag">${b.w}</span>
          ${b.pick ? `<span class="y-pr"><small>Sample price</small><b>${gbp(c[2])}</b></span>` : ''}${over ? `<div class="y-ov">${over}</div>` : ''}</div>
        ${b.pick ? `<div class="y-strip">${picks(t.o, J.o)}</div>` : ''}
        <div class="y-pan">${b.t ? `<p class="y-time${/^\d/.test(b.t) ? '' : ' is-w'}">${b.t}</p>` : ''}<h3 tabindex="-1">${esc(b.h)}</h3><p class="y-p">${b.p}</p>
          <div class="y-go${J.i ? '' : ' is-one'}">${J.i ? `<button class="btn btn-glass y-ico" type="button" data-pv aria-label="Back">${BACK}</button>` : ''}<button class="btn btn-live" type="button" data-nx>${b.end ? (o.over ? 'Get a price for this' : S.name ? 'Back to mine' : 'See yours') : J.i ? 'Next' : 'See what happens'}</button></div></div></div>`;
      if (b.say) { const l = b.say.map(say); talk($('[data-talk]', el), l, ck, 700); }
      if (focus) $('h3', el).focus({ preventScroll: true });
      $('[data-nx]', el).onclick = () => { if (b.end) return o.end(); J.i++; if (J.i === 1) track('job_started', { trade: k }); if (B[J.i].end) track('job_finished', { trade: k }); draw(true); };
      const pv = $('[data-pv]', el); if (pv) pv.onclick = () => { J.i--; draw(true); };
      $$('[data-o]', el).forEach((x, i, all) => x.onclick = () => { J.o = i; press(all, x); if (t.o[i][1]) swap($('[data-ph]', el), t.o[i][1]); $('.y-pr b', el).textContent = gbp(t.o[i][2]); });
      $$('[data-d]', el).forEach((x, i, all) => x.onclick = () => { J.slot = x.dataset.d; press(all, x); });
      load([...(J.i === 1 || !J.i ? t.o.map(x => x[1]) : []), B[J.i + 1] && photo(B[J.i + 1])]);
    };
    const start = () => { k = cur(); Object.assign(J, { i: 0, o: S.trade === k && o.over ? S.opt : 0, slot: 'Thu 9:00' }); draw(); };
    /* on the page it waits until it is nearly in view, and starts again if the trade or name has changed since */
    return { start, stop: ck.stop, fresh: () => { if (k !== cur() || (J.i === 0)) start(); else draw(); } };
  }
  const inline = $('#job-stage'); let page = null;
  if (inline){ page = Story(inline, { end: () => open(S.trade && S.name ? 'site' : S.trade ? 'name' : 'more') });
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ io.disconnect(); page.start(); } }, { rootMargin: '500px' }); io.observe(inline); }

  /* ---------- the visualiser ---------- */
  let ys = null, stage = null, step = '', from = null, over = null, sent = '', born = 0; const ck = clock();
  const head = () => `<div class="y-head" style="--yc:${T[S.trade].c}"><i data-i>${esc([...biz()][0].toUpperCase())}</i><b data-nm>${esc(biz())}</b><u>${T[S.trade].build ? 'Get a quote' : 'Book'}</u></div>`;
  const shot = () => T[S.trade].o[S.opt][1] || T[S.trade].seq[T[S.trade].seq.length - 1];
  const V = {
    more(){
      if (!S.trade) S.full = 1; const all = S.full;   /* every trade, unless they pressed Something else on the front page, where the first seven were already on show */
      stage.innerHTML = `<div class="y-scr is-more"><div class="y-pan"><h2 tabindex="-1">What do you do?</h2></div><div class="y-grid">${Object.entries(T).filter(([k, t]) => all ? t.more !== 2 : t.more).concat(all ? [['other', T.other]] : []).map(([k, t]) => `<button class="yt" type="button" data-t="${k}"><img src="${im('t-' + k)}" alt=""><span>${k === 'other' ? 'Anything else' : t.n}</span></button>`).join('')}</div></div>`;
      $$('[data-t]', stage).forEach(b => b.onclick = () => { pick(b.dataset.t); go('name'); });
    },
    name(){
      const t = T[S.trade], o = S.trade === 'other';
      stage.innerHTML = `<div class="y-scr is-name"><div class="y-pan"><h2 tabindex="-1">What is your business called?</h2>
        <form novalidate>${o ? `<input class="y-in-f" id="y-kind" maxlength="40" autocomplete="off" aria-label="What you do" placeholder="What you do, like dog grooming" value="${esc(S.kind)}">` : ''}<input class="y-in-f" id="y-biz" maxlength="32" autocomplete="organization" autocapitalize="words" enterkeyhint="go" aria-label="Business name" placeholder="Business name" value="${esc(S.name)}"><p class="y-err" role="alert"></p><button class="btn btn-live">Show me</button></form></div>
        <div class="y-vis is-mini">${head()}<div class="y-ph"><img src="${im(t.seq[0])}" alt=""><div class="y-hl">${t.h}</div></div></div></div>`;
      const i = $('#y-biz', stage), kd = $('#y-kind', stage); i.oninput = () => { S.name = i.value; $('[data-nm]', stage).textContent = biz(); $('[data-i]', stage).textContent = [...biz()][0].toUpperCase(); };
      if (kd) kd.oninput = () => { S.kind = kd.value; kd.removeAttribute('aria-invalid'); $('.y-err', stage).textContent = ''; }; if (wide.matches) (kd || i).focus({ preventScroll: true });
      $('form', stage).onsubmit = e => { e.preventDefault(); if (kd && !kd.value.trim()){ $('.y-err', stage).textContent = 'Tell me what you do first.'; kd.setAttribute('aria-invalid', 'true'); return kd.focus(); } i.blur(); keep(); track('yours_built', { trade: S.trade, named: !!S.name.trim() }); go('site', true); };
    },
    site(fresh){
      const t = T[S.trade], big = t.seq.length > 1;
      stage.innerHTML = `<div class="y-scr is-site"><div class="y-vis">${head()}<div class="y-ph" data-ph><img src="${im(fresh ? t.seq[0] : shot())}" alt="A website for ${esc(biz())}"><div class="y-hl" data-hl>${t.h}</div><span class="y-pr" data-pr hidden><small>Sample price</small><b></b></span><div class="y-ov" data-ov></div></div><div class="y-strip" data-st hidden></div></div>
        <div class="y-pan"><h2 tabindex="-1">What should it do?</h2><div class="y-chips" data-fe></div><div class="y-go"><button class="btn btn-glass" type="button" data-w>Watch it work</button><button class="btn btn-live" type="button" data-get>Get a price</button></div></div></div>`;
      chips(); $('[data-get]', stage).onclick = () => go('price'); $('[data-w]', stage).onclick = () => go('job');
      if (!fresh) return card();
      let at = 650; const ph = $('[data-ph]', stage);
      t.seq.forEach((s, n) => { if (t.say) ck.at(() => { const o = $('.y-tag', ph); if (o) o.remove(); ph.insertAdjacentHTML('beforeend', `<span class="y-tag">${t.say[n]}</span>`); if (n) swap(ph, s); }, at - (n ? 0 : 450)); at += n ? 900 : 250; });
      ck.at(() => { const o = $('.y-tag', ph); if (o) o.remove(); card(); }, big ? at + 250 : 1200);
    },
    price(){
      const t = T[S.trade], ask = !S.name.trim();
      stage.innerHTML = `<div class="y-scr is-price"><div class="y-vis">${head()}<div class="y-ph"><img src="${im(shot())}" alt=""></div></div><div class="y-pan"><h2 tabindex="-1">${ask ? 'Ready to build.' : esc(S.name.trim()) + ', ready to build.'}</h2>
        <ul class="y-list"><li>${TICK}Your website</li>${Y.DOES.filter(f => S.on.includes(f[0])).map(f => `<li>${TICK}${does(f, 1)}</li>`).join('')}</ul>
        <p class="y-p">I work out one flat price with you on a free call. Nothing starts until you agree it.</p>
        <form novalidate>${ask ? '<input class="y-in-f" id="y-b2" autocomplete="organization" maxlength="60" aria-label="Business name" placeholder="Business name">' : ''}<input class="y-in-f" id="y-me" autocomplete="name" maxlength="80" aria-label="Your name" placeholder="Your name" value="${esc(S.me)}"><input class="y-in-f" id="y-tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" aria-label="Mobile" placeholder="Mobile, for WhatsApp" value="${esc(S.tel)}">
        <p class="y-err" role="alert" hidden></p><button class="btn btn-live">Get my price</button><p class="y-n">This goes to me, Tom. No mailing list. <a class="lnk" href="${base}privacy/">Privacy</a></p></form></div></div>`;
      const f = $('form', stage), err = $('.y-err', stage), me = $('#y-me'), tel = $('#y-tel'), b2 = $('#y-b2');
      if (Lead) Lead.warm();
      f.oninput = e => { S.me = me.value; S.tel = tel.value; e.target.removeAttribute('aria-invalid'); err.hidden = true; };
      const bad = (el, why) => { err.textContent = why; err.hidden = false; el.setAttribute('aria-invalid', 'true'); el.focus(); };
      f.onsubmit = e => { e.preventDefault(); const n = Lead.tel(tel.value);
        if (b2 && !Lead.named(b2.value)) return bad(b2, 'Add the name of your business.');
        if (!Lead.named(me.value)) return bad(me, 'Add your name.');
        if (!n.ok) return bad(tel, n.why); if (!n.mobile) return bad(tel, 'Add a mobile, so I can message you.');
        if (b2) S.name = b2.value.trim(); keep(); sent = ''; document.activeElement.blur(); go('time'); };
    },
    time(){
      const n = Lead.tel(S.tel), src = Lead.source('sk_utm'), first = S.me.trim().split(/\s+/)[0];
      const lines = ['Trade: ' + tradeName(), 'Wants: ' + ['their website'].concat(Y.DOES.filter(f => S.on.includes(f[0])).map(f => does(f, 1).replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()))).join(', '), 'Picked in the demo: ' + T[S.trade].o[S.opt][0], 'Came from: ' + src.channel];
      const x = { name: S.me.trim(), biz: S.name.trim(), tel: S.tel, mail: '', lines, route: 'call', from: 'see-yours', born: born || undefined, src };
      stage.innerHTML = `<div class="y-scr is-time"><div class="y-pan"><h2 tabindex="-1">Thanks, ${esc(first)}. Pick a time.</h2><p class="y-p">A free 45-minute call on Google Meet, with me. We go through what you just built and you get a flat price.</p><p class="y-note" data-note role="status">Sending your design to me…</p></div><div class="y-vis is-cal"><div data-cal><p class="y-p y-wait">Loading the times…</p></div></div></div>`;
      const note = $('[data-note]', stage), wa = 'https://wa.me/' + String(SITE.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(`Hi Tom, it’s ${x.name} from ${x.biz}. I’d like a price.\n\n${lines.slice(0, 3).join('\n')}`);
      const say = ok => { if (step !== 'time') return; note.innerHTML = ok ? 'I have your design and your number. If none of these times suit, I’ll message you on WhatsApp.' : `Your design did not send. <a class="lnk" href="${esc(wa)}" target="_blank" rel="noopener">Send it to me on WhatsApp</a> in one tap.`; note.classList.toggle('is-bad', !ok); };
      if (sent) say(true); else { track('details_added', { from: 'see-yours', trade: S.trade }); Lead.send(x, ok => { if (ok) sent = '1'; say(ok); }); }
      const cal = $('[data-cal]', stage);
      Lead.calendar(cal, { name: x.name, mail: '', src, lines: ['Business: ' + x.biz, 'WhatsApp: ' + n.e164].concat(lines) }, () => { cal.innerHTML = `<div class="y-none"><h3>The calendar did not load here.</h3><p class="y-p">Message me and I’ll come back with times to choose from.</p><a class="btn btn-live" target="_blank" rel="noopener" href="${esc(wa)}">Message me on WhatsApp</a></div>`; });
      V.booked = () => { track('call_booked', { from: 'see-yours', tool: 'calendly' }); $('.y-pan', stage).innerHTML = `<h2 tabindex="-1">Booked. One tap to confirm.</h2><p class="y-p">Send me this message so I know the number works. The Google Meet link is in your email.</p><a class="btn btn-live" target="_blank" rel="noopener" href="${esc(Lead.confirmHref(x))}">Confirm on WhatsApp</a>`; stage.firstChild.scrollTo({ top: 0, behavior: 'smooth' }); };
    },
    job(){ over = Story(stage, { over: 1, end: () => go('price') }); over.start(); },
  };
  function chips(){
    const el = $('[data-fe]', stage), was = el.scrollLeft;
    el.innerHTML = Y.DOES.map(f => `<button class="y-chip" type="button" data-f="${f[0]}" aria-pressed="${S.on.includes(f[0])}">${S.on.includes(f[0]) ? TICK : PLUS}${does(f)}</button>`).join(''); el.scrollLeft = was;
    $$('[data-f]', el).forEach((b, i) => b.onclick = () => {
      const k = b.dataset.f, has = S.on.includes(k); ck.stop(); const tag = $('.y-tag', stage); if (tag) tag.remove();
      if (has && S.cur === k){ S.on = S.on.filter(x => x !== k); S.cur = S.on[S.on.length - 1] || ''; } else { if (!has) S.on = S.on.concat(k); S.cur = k; }
      S.slot = ''; keep(); if (!has) track('yours_does', { does: k, trade: S.trade }); chips(); card();
      const n = $$('[data-f]', el)[i]; n.focus({ preventScroll: true }); el.scrollTo({ left: n.offsetLeft - (el.clientWidth - n.offsetWidth) / 2, behavior: 'smooth' });
    });
  }
  function card(){
    const t = T[S.trade], ph = $('[data-ph]', stage), ov = $('[data-ov]', stage), n = biz(); $('[data-hl]', stage).hidden = !!S.cur;
    if (t.seq.length > 1 && !$('img[src*="' + shot() + '"]', ph)) swap(ph, shot());
    const C = {
      '': '', price: '',
      book: S.slot ? `<div class="y-card"><b class="y-ok">Booked: ${S.slot}</b><small>It is in your diary, and Sarah has a text from ${esc(n)}.</small></div>` : `<div class="y-card"><b>When suits you?</b><small>They only see times you are free.</small><div class="y-sw">${['Tue 9:00', 'Wed 14:00', 'Fri 11:00'].map(x => `<button type="button" data-d="${x}">${x}</button>`).join('')}</div></div>`,
      phone: `<div class="y-card"><div class="y-r"><b>21:10, your phone rings</b>${WAVE}</div><div data-talk></div></div>`,
      chase: '<div class="y-card"><small>Three days after your quote</small><div data-talk></div></div>',
      review: '<div class="y-card"><small>The day after you finish</small><div data-talk></div></div>',
    };
    ov.innerHTML = C[S.cur];
    const pr = $('[data-pr]', stage), st = $('[data-st]', stage), on = S.cur === 'price'; pr.hidden = st.hidden = !on; $('b', pr).textContent = gbp(t.o[S.opt][2]); st.innerHTML = on ? picks(t.o, S.opt) : '';
    $$('[data-o]', st).forEach((b, i, all) => b.onclick = () => { S.opt = i; keep(); if (t.o[i][1]) swap(ph, t.o[i][1]); $('b', pr).textContent = gbp(t.o[i][2]); press(all, b); });
    $$('[data-d]', ov).forEach(b => b.onclick = () => { S.slot = b.dataset.d; card(); });
    const l = { phone: [`Hi, this is the AI assistant at ${n}. What do you need?`, `me:A price for ${t.job}`, 'I can book you in for Tuesday at 9.'], chase: [`Hi Sarah, any questions on your quote? ${n}`, 'me:No, let’s go ahead'], review: [`Thanks Sarah. Would you leave ${n} a quick review?`, 'me:Done, brilliant job'] }[S.cur];
    if (l) talk($('[data-talk]', ov), l, ck);
  }

  /* ---------- opening, stepping, closing ---------- */
  const can = s => s === 'more' || (T[S.trade] && (s !== 'time' || (Lead && Lead.named(S.me) && Lead.tel(S.tel).ok)));
  function pick(k){ if (S.trade !== k) Object.assign(S, { trade: k, on: S.want ? ['price', S.want] : ['price'], cur: S.want || 'price', opt: 0, slot: '' }); S.want = ''; keep(); track('yours_trade', { trade: k }); load([...T[k].seq, ...T[k].o.map(o => o[1])]); }
  function show(s, fresh){
    if (!can(s)) s = S.trade ? 'name' : 'more';
    if (!ys){
      ys = d.createElement('div'); ys.className = 'ys'; ys.setAttribute('role', 'dialog'); ys.setAttribute('aria-modal', 'true'); ys.setAttribute('aria-label', 'See your new website');
      ys.innerHTML = `<div class="ys-bar"><button type="button" class="ys-b" data-back aria-label="Back">${BACK}<span>Back</span></button><span class="wordmark">s<i>k</i>ales</span><button type="button" class="ys-b is-x" data-x aria-label="Close">${SHUT}</button></div><div class="ys-stage"></div>`;
      d.body.append(ys); stage = $('.ys-stage', ys); $('[data-back]', ys).onclick = () => history.back(); $('[data-x]', ys).onclick = close;
      d.addEventListener('keydown', e => { if (e.key === 'Escape' && step) close(); });
    }
    if (over){ over.stop(); over = null; } ck.stop();
    if (!step){ from = d.activeElement; d.documentElement.classList.add('ys-open'); ys.hidden = false; [...d.body.children].forEach(c => { if (c !== ys && !/^(SCRIPT|STYLE)$/.test(c.tagName)) c.inert = true; }); }
    if (!born) born = Date.now();   /* timed from the first screen, so filling the last one in from the phone's memory is not taken for a robot */
    step = s; ys.dataset.step = s; V[s](fresh); stage.scrollTop = 0; const h = $('h2,h3', stage); if (h && !(s === 'name' && wide.matches)) h.focus({ preventScroll: true });
  }
  function hide(){ if (!step) return; step = ''; ck.stop(); if (over){ over.stop(); over = null; } ys.hidden = true; stage.innerHTML = ''; d.documentElement.classList.remove('ys-open'); [...d.body.children].forEach(c => { c.inert = false; }); if (from && from.focus) from.focus({ preventScroll: true }); if (page && S.trade) page.fresh();
    $$('[data-leadform] form').forEach(f => { const e = f.elements; [['biz', S.name], ['name', S.me], ['tel', S.tel]].forEach(([k, v]) => { if (e[k] && !e[k].value && v) e[k].value = v; }); }); }
  const depth = () => (history.state && history.state.y && history.state.n) || 0;
  function go(s, fresh){ const n = depth(); history.pushState({ y: s, n: n + 1 }, '', '#see-yours'); show(s, fresh); }
  function open(s){ go(s); }
  function close(){ const n = depth(); if (n) history.go(-n); else hide(); }
  addEventListener('popstate', e => { const s = e.state && e.state.y; s ? show(s) : hide(); });
  if (Lead) Lead.onBooked(() => { if (step === 'time' && V.booked) V.booked(); });

  d.addEventListener('click', e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[data-trade]'); if (!a || !Lead || (ys && ys.contains(a))) return;
    e.preventDefault(); const k = a.dataset.trade; if (k === 'other' && a.hasAttribute('data-all')){ S.trade = 'other'; S.full = 0; keep(); return open('more'); }
    pick(k); open('name');
  });
  /* links from the showroom and the trade pages arrive as ?t=drive, and w=phone when they came for one thing */
  const q = new URLSearchParams(location.search), t = q.get('t'), w = q.get('w');
  if (Lead){
    if (history.state && history.state.y) show(history.state.y);
    else if (location.hash === '#see-yours') history.replaceState(null, '', location.pathname + location.search);
    if (w && Y.DOES && Y.DOES.some(f => f[0] === w)) S.want = w;
    if (t && T[t] && !step){ const k = q.get('k'); if (t === 'other' && k) S.kind = k.slice(0, 40); q.delete('t'); q.delete('w'); q.delete('k'); const r = q.toString(); history.replaceState(null, '', location.pathname + (r ? '?' + r : '')); if (!w) S.want = ''; S.trade = ''; pick(t); open('name'); }
    else if (S.want && w && !step){ history.replaceState(null, '', location.pathname); S.trade = ''; keep(); open('more'); }
  }
})();
