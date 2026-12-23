/* The live app on the home and CRM pages: it starts itself once the page is quiet, waits behind a sheet of glass until
   someone presses it (so scrolling the page never gets caught), and the control under it takes the app to a job to do. */
(function(){
  var d = document, S = window.SITE || {}, phone = matchMedia('(max-width: 640px)');
  d.querySelectorAll('.seg').forEach(function(seg){
    var bs = [].slice.call(seg.querySelectorAll('button')), th = d.createElement('i'); th.className = 'seg-th'; th.setAttribute('aria-hidden', 'true'); seg.prepend(th);
    var place = function(){ var on = seg.querySelector('[aria-selected="true"]'); if (!on) return; th.style.width = on.offsetWidth + 'px'; th.style.transform = 'translateX(' + on.offsetLeft + 'px)'; };
    seg.pick = function(b, focus){ bs.forEach(function(x){ var y = x === b; x.setAttribute('aria-selected', y); x.tabIndex = y ? 0 : -1; }); place();
      var l = b.offsetLeft - (seg.clientWidth - b.offsetWidth) / 2; seg.scrollTo({ left: l, behavior: 'smooth' }); if (focus) b.focus(); seg.dispatchEvent(new CustomEvent('pick', { detail: b })); };
    bs.forEach(function(b, i){ b.addEventListener('click', function(){ seg.pick(b); }); b.addEventListener('keydown', function(e){ var to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -9; if (to === -9) return; e.preventDefault(); seg.pick(bs[(to + bs.length) % bs.length], true); }); });
    new ResizeObserver(place).observe(seg); place();
  });
  d.querySelectorAll('[data-live]').forEach(function(box){
    var win = box.querySelector('.live-win'), go = box.querySelector('.live-go'), seg = box.querySelector('.seg'), tip = box.querySelector('.live-tip'), still = win.querySelector('img'), src = box.dataset.live, frame = null, ready = false, want = '';
    var cur = function(){ return seg ? seg.querySelector('[aria-selected="true"]') : null; };
    var to = function(h){ want = h; if (ready) try { frame.contentWindow.location.hash = h; } catch (e){} };
    var start = function(){
      if (frame || phone.matches) return; frame = d.createElement('iframe'); frame.title = box.dataset.title; frame.src = src + '#' + (want || (cur() && cur().dataset.h) || 'home'); frame.setAttribute('allow', 'clipboard-write');
      win.insertBefore(frame, go);
      var n = 0, t = setInterval(function(){ var ok = false; try { ok = frame.contentDocument.documentElement.dataset.ready === '1'; } catch (e){} if (ok || ++n > 200){ clearInterval(t); if (!ok) return; ready = true; if (want) to(want); setTimeout(function(){ box.classList.add('is-ready'); }, 250); } }, 100);
    };
    var on = function(){ if (phone.matches){ location.href = src + '#' + (cur() ? cur().dataset.h : 'home'); return; } start(); box.classList.add('is-on'); if (window.skTrack) skTrack('crm_used', { page: location.pathname }); };
    go.addEventListener('click', on);
    if (seg) seg.addEventListener('pick', function(e){
      var b = e.detail; if (!b.dataset.h) return; tip.textContent = b.dataset.tip;
      if (phone.matches){ if (b.dataset.ph){ still.srcset = ''; still.src = b.dataset.ph; var s = win.querySelector('source'); if (s) s.srcset = b.dataset.ph; } return; }
      on(); to(b.dataset.h);
    });
    /* leave it and the glass comes back, so the page scrolls freely again */
    new IntersectionObserver(function(es){ if (!es[es.length - 1].isIntersecting) box.classList.remove('is-on'); }, { threshold: 0 }).observe(win);
    var near = new IntersectionObserver(function(es){ if (!es.some(function(e){ return e.isIntersecting; })) return; near.disconnect(); var idle = window.requestIdleCallback || function(f){ setTimeout(f, 600); }; if (d.readyState === 'complete') idle(start); else addEventListener('load', function(){ idle(start); }); }, { rootMargin: '300px' });
    near.observe(win);
    /* "Try it" buttons further down the page, and links that arrive with a job in the address */
    d.querySelectorAll('[data-to]').forEach(function(b){ b.addEventListener('click', function(){
      var h = b.dataset.to, tab = seg && seg.querySelector('[data-h="' + h + '"]');
      if (phone.matches){ location.href = src + '#' + h; return; }
      if (tab) seg.pick(tab); else { on(); to(h); if (tip) tip.textContent = b.parentNode.querySelector('p').textContent; }
      box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); });
    var job = /^#(schedule|dispatch|instant|invoices|inbox|home|automations)$/.exec(location.hash);
    if (job){ var first = seg && seg.querySelector('[data-h="' + job[1] + '"]'); if (first) seg.pick(first); else { want = job[1]; } setTimeout(function(){ box.scrollIntoView({ block: 'start' }); }, 60); }
  });
  /* the calendar: Calendly on laptops once it is near; phones keep the button to the booking page */
  var cal = d.querySelector('.cal[data-cal]');
  if (cal && matchMedia('(min-width: 761px)').matches){
    var io = new IntersectionObserver(function(es){
      if (!es.some(function(e){ return e.isIntersecting; })) return; io.disconnect();
      var u = cal.getAttribute('data-cal'); u += (u.indexOf('?') > -1 ? '&' : '?') + 'embed_type=Inline&embed_domain=' + encodeURIComponent(location.hostname);
      var f = d.createElement('iframe'); f.title = 'Book a free call with Tom'; f.src = u; f.addEventListener('load', function(){ cal.classList.add('is-live'); }); cal.appendChild(f);
    }, { rootMargin: '600px' }); io.observe(cal);
  }
  /* a booked call is worth counting wherever it happens */
  addEventListener('message', function(e){
    if (!/(^|\.)calendly\.com$/.test((function(){ try { return new URL(e.origin).hostname; } catch (x){ return ''; } })())) return;
    if (e.data && e.data.event === 'calendly.event_scheduled' && window.skTrack) skTrack('call_booked', { from: 'home', tool: 'calendly' });
  });
})();
