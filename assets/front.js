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
    var win = box.querySelector('.live-win'), go = box.querySelector('.live-go'), seg = box.querySelector('.seg'), tip = box.querySelector('.live-tip'), still = win.querySelector('img'), src = box.dataset.live, big = box.dataset.full || src, frame = null, ready = false, want = '';
    var cur = function(){ return seg ? seg.querySelector('[aria-selected="true"]') : null; }, base = src.replace(/demos\/.*$/, ''), timer = 0;
    var first = function(){ return want || (cur() && cur().dataset.h) || box.dataset.hash || ''; };
    var to = function(h){ want = h; if (ready) try { frame.contentWindow.location.hash = h; } catch (e){} };
    var start = function(){
      if (frame || phone.matches) return; var f = frame = d.createElement('iframe'); f.title = box.dataset.title; f.src = src + '#' + (first() || 'home'); f.setAttribute('allow', 'clipboard-write; fullscreen');
      win.insertBefore(f, go);
      var n = 0; timer = setInterval(function(){ var ok = false; try { ok = f.contentDocument.documentElement.dataset.ready === '1'; } catch (e){} if (ok || ++n > 300){ clearInterval(timer); if (!ok) return; ready = true; if (want) to(want); setTimeout(function(){ if (f === frame) box.classList.add('is-ready'); }, 250); } }, 100);
    };
    var on = function(){ if (phone.matches){ location.href = big + (first() ? '#' + first() : ''); return; } start(); box.classList.add('is-on'); if (window.skTrack) skTrack('crm_used', { page: location.pathname, demo: src.replace(/^.*demos\/|\/.*$/g, '') }); };
    /* a stage with several builds: put the old one away, show the new one's picture, start it */
    var swap = function(b){
      var x = b.dataset, s = win.querySelector('source'), pic = box.querySelector('.live-pic img'), link = box.querySelector('[data-full-link]');
      clearInterval(timer); if (frame) frame.remove(); frame = null; ready = false; want = ''; box.classList.remove('is-ready', 'is-on');
      src = base + 'demos/' + x.app + '/?s=1'; big = base + 'live/' + x.app + '/'; box.dataset.hash = x.hash; box.dataset.title = x.title; box.style.setProperty('--bg', x.bg);
      if (s) s.srcset = x.ph; still.srcset = x.pic + '-800.webp 800w, ' + x.pic + '.webp 1800w'; still.src = x.pic + '-800.webp'; still.alt = x.alt; if (pic) pic.src = x.pic + '-800.webp';
      if (link) link.href = big + (x.hash ? '#' + x.hash : '');
      start(); if (window.skTrack) skTrack('visualiser_viewed', { slug: x.app });
    };
    go.addEventListener('click', on);
    if (seg) seg.addEventListener('pick', function(e){
      var b = e.detail; if (b.dataset.app) return swap(b); if (!b.dataset.h) return; tip.textContent = b.dataset.tip;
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
      if (phone.matches){ location.href = big + '#' + h; return; }
      if (tab) seg.pick(tab); else { on(); to(h); if (tip) tip.textContent = b.parentNode.querySelector('p').textContent; }
      box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); });
    var job = /^#(schedule|dispatch|instant|invoices|inbox|home|automations)$/.exec(location.hash);
    if (job){ var first = seg && seg.querySelector('[data-h="' + job[1] + '"]'); if (first) seg.pick(first); else { want = job[1]; } setTimeout(function(){ box.scrollIntoView({ block: 'start' }); }, 60); }
  });
})();
