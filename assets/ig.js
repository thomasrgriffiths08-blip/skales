/* /ig/: remember for the visit that they came from Instagram, and keep the button in reach once the first one is off screen */
(function(){
  var d = document, bar = d.getElementById('igBar'), go = d.getElementById('igGo');
  try {
    var u = JSON.parse(sessionStorage.getItem('sk_utm')) || {};
    if (!u.utm_source && !/[?&]utm_source=/.test(location.search)){ u.utm_source = 'instagram'; u.utm_medium = 'bio'; sessionStorage.setItem('sk_utm', JSON.stringify(u)); }
    if (!/[?&]utm_source=/.test(location.search)) sessionStorage.setItem('sk_src', 'instagram');
    else location.search.replace(/[?&](utm_[a-z]+)=([^&#]*)/g, function(_, k, v){ u[k] = decodeURIComponent(v).replace(/[^\w .&-]/g, '').slice(0, 40); sessionStorage.setItem('sk_utm', JSON.stringify(u)); });
  } catch (e){}
  new IntersectionObserver(function(es){ bar.hidden = es[es.length - 1].isIntersecting; }, { threshold: 0 }).observe(go);
  d.querySelectorAll('.ig-t').forEach(function(a){ a.addEventListener('click', function(){ if (window.skTrack) skTrack('ig_demo', { slug: a.pathname.replace(/^.*live\/|\/$/g, '') }); }); });
})();
