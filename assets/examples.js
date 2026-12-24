/* The browser on /work/: pick an example, it runs in the window. Arrow keys and Back/Next step through them, the search
   filters by name or trade, and the link in the address bar always points at the one on screen. */
(function(){
  var d = document, box = d.querySelector('[data-ex-app]'); if (!box) return;
  var ALL = JSON.parse(d.getElementById('ex-data').textContent), base = box.dataset.base, q = function(s){ return box.querySelector(s); };
  var links = [].slice.call(box.querySelectorAll('[data-ex]')), stage = q('.ex-stage'), win = q('.ex-win'), still = q('[data-ex-still]'), seg = q('.seg'), cur = 0, size = 'desk', frame = null, timer = 0;
  /* the app is laid out at a real laptop or phone size and scaled to fit, so it looks the way it does in life */
  var fit = function(){
    var W = stage.clientWidth, H = stage.clientHeight, vw = size === 'ph' ? 390 : 1440, vh = size === 'ph' ? 844 : 900, pad = size === 'ph' ? 28 : Math.max(20, W * .035), k = Math.min((W - pad * 2) / vw, (H - pad * 2) / vh, 1);
    win.style.width = Math.round(vw * k) + 'px'; win.style.height = Math.round(vh * k) + 'px'; win.style.borderRadius = (size === 'ph' ? 48 * k : 14) + 'px';
    if (frame){ frame.style.width = vw + 'px'; frame.style.height = vh + 'px'; frame.style.transform = 'scale(' + k + ')'; }
  };
  var load = function(){
    var x = ALL[cur]; win.classList.remove('is-ready'); if (frame) frame.remove(); frame = null;
    if (!box.offsetParent) return;
    var f = frame = d.createElement('iframe'); f.title = x.name + ', running live'; f.src = base + x.demo; win.appendChild(f); fit();
    var show = function(){ if (f === frame) win.classList.add('is-ready'); };
    f.addEventListener('load', function(){ var n = 0, t = setInterval(function(){ var ok = !/\?s=1(#|$)/.test(x.demo); try { ok = ok || f.contentDocument.documentElement.dataset.ready === '1'; } catch (e){} if (ok || ++n > 120){ clearInterval(t); setTimeout(show, 500); } }, 100); });
  };
  var pick = function(i, quiet){
    cur = (i + ALL.length) % ALL.length; var x = ALL[cur];
    links.forEach(function(a){ if (a.dataset.ex === x.slug){ a.setAttribute('aria-current', 'true'); if (!quiet){ var l = q('.ex-list'), y = a.offsetTop - l.offsetTop; if (y < l.scrollTop + 30 || y > l.scrollTop + l.clientHeight - 80) l.scrollTo({ top: y - l.clientHeight / 2, behavior: 'smooth' }); } } else a.removeAttribute('aria-current'); });
    q('[data-ex-name]').textContent = x.name; q('[data-ex-short]').textContent = x.short; q('[data-ex-full]').href = base + (x.full || x.demo); q('[data-ex-page]').href = base + x.page; q('[data-ex-page]').hidden = /^demos/.test(x.page);
    still.src = base + (size === 'ph' ? x.ph : x.small); still.alt = x.name;
    if (!quiet){ history.replaceState(null, '', '#' + x.slug); if (window.skTrack) skTrack('example_viewed', { slug: x.slug }); }
    clearTimeout(timer); timer = setTimeout(load, quiet ? 0 : 220);
  };
  links.forEach(function(a){ a.addEventListener('click', function(e){ if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); e.stopPropagation(); pick(ALL.findIndex(function(x){ return x.slug === a.dataset.ex; })); }); });
  box.querySelectorAll('[data-ex-go]').forEach(function(b){ b.addEventListener('click', function(){ pick(cur + +b.dataset.exGo); }); });
  q('.ex-list').addEventListener('keydown', function(e){ var s = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!s) return; e.preventDefault(); var v = links.filter(function(a){ return a.offsetParent; }), i = v.indexOf(d.activeElement); (v[i + s] || d.activeElement).focus(); });
  seg.addEventListener('pick', function(e){ size = e.detail.dataset.size; stage.dataset.size = size; still.src = base + (size === 'ph' ? ALL[cur].ph : ALL[cur].small); fit(); load(); });
  q('.ex-find input').addEventListener('input', function(){
    var t = this.value.trim().toLowerCase(), any = false;
    box.querySelectorAll('.ex-g').forEach(function(g){ var n = 0; g.querySelectorAll('li').forEach(function(li){ var x = ALL.find(function(y){ return y.slug === li.firstElementChild.dataset.ex; }), ok = !t || (x.name + ' ' + x.trade + ' ' + x.short).toLowerCase().indexOf(t) > -1; li.hidden = !ok; if (ok) n++; }); g.hidden = !n; any = any || n; });
    q('.ex-none').hidden = !!any;
  });
  new ResizeObserver(fit).observe(stage); fit();
  var h = ALL.findIndex(function(x){ return '#' + x.slug === location.hash; });
  if (h > 0) pick(h, true); else (window.requestIdleCallback || function(f){ setTimeout(f, 500); })(load);
})();
