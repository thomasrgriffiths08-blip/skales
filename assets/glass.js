/* Glass with a real edge: whatever moves behind a .gl pane bends at its rim, the way a thick lens bends it.
   Chrome, Edge and Arc. Everywhere else the frosted glass in glass.css stays. Also: tells the page it is moving. */
(function(){
  var d = document, root = d.documentElement;
  /* on a phone the footer lists fold up; without this script they are simply open */
  if (matchMedia('(max-width: 800px)').matches){ var fold = function(){ d.querySelectorAll('.f-col').forEach(function(c){ c.open = false; }); }; if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', fold); else fold(); }
  var moving = function(){ root.classList.toggle('is-moving', scrollY > (window.skHero || 40)); };
  addEventListener('scroll', moving, { passive: true }); moving();
  /* the clock in the menu bar, the visitor's own */
  var ck = d.querySelector('[data-clock]'), tell = function(){ var n = new Date(); ck.textContent = n.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '') + '  ' + n.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  if (ck){ tell(); setInterval(tell, 15000); }
  /* someone part way through setting theirs up is offered the rest of it, by name */
  try { var me = JSON.parse(sessionStorage.getItem('sk_path') || 'null'), nm = me && me.trade && String(me.name || '').trim(); if (nm) d.querySelectorAll('[data-set]').forEach(function(a){ a.href = (window.SITE && SITE.base || './') + '#back'; a.textContent = a.classList.contains('hd-set') ? 'Back to yours' : 'Back to ' + nm; }); } catch (e){}
  /* the button under the thumb steps aside while the page's own is in view */
  var gb = d.querySelector('.gobar'); if (gb && window.IntersectionObserver){ var seen = new Set(), io = new IntersectionObserver(function(es){ es.forEach(function(e){ seen[e.isIntersecting ? 'add' : 'delete'](e.target); }); gb.classList.toggle('is-in', seen.size > 0); }, { rootMargin: '-44px 0px -8px' }); d.querySelectorAll('main .btn-live, .cta-band .btn-live, .site-foot').forEach(function(x){ io.observe(x); }); }
  /* the pages looked at this visit. Stays in this tab, and goes to Tom only with the details someone chooses to send */
  try { var pg = JSON.parse(sessionStorage.getItem('sk_pages')) || [], me2 = location.pathname; if (pg[pg.length - 1] !== me2){ pg.push(me2); sessionStorage.setItem('sk_pages', JSON.stringify(pg.slice(-10))); } } catch (e){}
  /* the menu shuts when you press elsewhere */
  d.addEventListener('click', function(e){ var m = d.querySelector('.hd-more[open]'); if (m && !m.contains(e.target)) m.open = false; });
  if (!/Chrome\/\d+/.test(navigator.userAgent) || matchMedia('(prefers-reduced-transparency: reduce)').matches) return;
  var n = 0, host, NS = 'http://www.w3.org/2000/svg';
  function lens(w, h, r, band){
    var k = Math.min(1, 460 / Math.max(w, h)), W = Math.max(8, Math.round(w * k)), H = Math.max(8, Math.round(h * k)), c = d.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), im = x.createImageData(W, H), p = im.data, hw = w / 2, hh = h / 2; r = Math.min(r, hw, hh);
    for (var j = 0, i = 0; j < H; j++) for (var a = 0; a < W; a++, i += 4){
      var px = (a + .5) / k - hw, py = (j + .5) / k - hh, qx = Math.abs(px) - hw + r, qy = Math.abs(py) - hh + r, ox = Math.max(qx, 0), oy = Math.max(qy, 0), o = Math.hypot(ox, oy), dist = r - o - Math.min(Math.max(qx, qy), 0), nx = 0, ny = 0;
      if (o > 0){ nx = ox / o; ny = oy / o; } else if (qx > qy) nx = 1; else ny = 1;
      var t = Math.max(0, 1 - Math.max(dist, 0) / band), m = 1 - Math.sqrt(Math.max(0, 1 - t * t));
      p[i] = 128 - 127 * m * nx * Math.sign(px); p[i + 1] = 128 - 127 * m * ny * Math.sign(py); p[i + 2] = 128; p[i + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c.toDataURL();
  }
  function liquid(el){
    if (!host){ host = d.createElementNS(NS, 'svg'); host.setAttribute('width', 0); host.setAttribute('height', 0); host.setAttribute('aria-hidden', 'true'); host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.body.append(host); }
    var id = 'lens' + (++n), f = d.createElementNS(NS, 'filter'), last = '', t = 0; f.id = id; host.append(f);
    var make = function(){
      var w = el.offsetWidth, h = el.offsetHeight, key = w + 'x' + h; if (!w || !h || key === last) return; last = key;
      var r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, at = { filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h, 'color-interpolation-filters': 'sRGB' };
      for (var k in at) f.setAttribute(k, at[k]);
      f.innerHTML = '<feImage href="' + lens(w, h, r, Math.min(18, h / 2)) + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="46" xChannelSelector="R" yChannelSelector="G"/>';
      el.style.backdropFilter = 'none'; void el.offsetWidth; el.style.backdropFilter = 'url(#' + id + ') blur(' + (el.dataset.blur || 7) + 'px) saturate(1.7)';
    };
    new ResizeObserver(function(){ clearTimeout(t); t = setTimeout(make, last ? 180 : 0); }).observe(el);
  }
  window.skGlass = function(scope){ (scope || d).querySelectorAll('.gl:not([data-gl])').forEach(function(el){ el.setAttribute('data-gl', ''); liquid(el); }); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function(){ skGlass(); }); else skGlass();
})();
