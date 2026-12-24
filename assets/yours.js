/* The parts you can play with on the front page and in the showroom on /work/: photos to drag from before to after
   ([data-ba]), the job card and the phone call. Fed by data/yours.js. The guided path itself is assets/path.js. */
(function(){
  const d = document, box = d.getElementById('yours-data'); if (!box) return;
  const Y = JSON.parse(box.textContent), T = Y.TRADES || {}, SITE = window.SITE || {}, base = SITE.base || '';
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const WAVE = `<span class="y-wave" aria-hidden="true">${[8, 5, 7, 3, 6, 4].map(n => `<i style="animation-delay:-${n / 10}s"></i>`).join('')}</span>`;
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', String(b === on)));

  /* timers belong to the thing that set them, so leaving a step stops whatever it was still doing */
  const clock = () => { let l = []; return { at: (f, ms) => l.push(setTimeout(f, still ? Math.min(ms, 40) : ms)), stop: () => { l.forEach(clearTimeout); l = []; } }; };
  const talk = (el, lines, ck, gap = 850) => lines.forEach((s, i) => ck.at(() => el.insertAdjacentHTML('beforeend', `<p class="y-bub${s.startsWith('me:') ? ' is-me' : ''}">${esc(s.replace(/^me:/, ''))}</p>`), 150 + i * gap));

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
})();
