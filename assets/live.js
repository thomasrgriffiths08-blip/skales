/* /live/<slug>/: start the app at whatever the address asks for, and keep the bar's name right when a demo opens its other half */
(function(){
  var T = { ferncroft: 'drive', 'tarnwell-pools': 'pool', 'tarnwell-pools-crm': 'pool', wrenlow: 'garden', hartsorrel: 'garden', wrenfield: 'ext', 'ostro-air': 'air', 'ostro-air-crm': 'air', emberwell: 'heat' };
  var d = document, f = d.getElementById('lv'), all = JSON.parse(d.getElementById('lv-all').textContent), base = (window.SITE || {}).base || '../../';
  f.src = f.getAttribute('data-src') + location.hash;
  var back = d.querySelector('.lv-back'), sent = ''; try { var r = new URL(d.referrer); if (r.origin === location.origin && !/\/(live|demos)\//.test(r.pathname)) sent = r.pathname; } catch (e){}
  if (sent) back.href = sent;
  addEventListener('message', function(e){
    var x = e.origin === location.origin && e.data && all[e.data.skales]; if (!x) return;
    d.querySelector('[data-lv-name]').textContent = x[0]; d.querySelector('[data-lv-what]').textContent = x[1]; d.title = x[0] + ', live | Skales';
    if (!sent) back.href = base + x[2];
    d.querySelector('[data-lv-want]').href = base + '?' + (T[e.data.skales] ? 't=' + T[e.data.skales] + '&' : '') + 'want=' + e.data.skales + '&from=demo-' + e.data.skales;
    f.title = x[0] + ', running live'; f.contentWindow.focus();
  });
  d.querySelector('[data-lv-want]').addEventListener('click', function(){ if (window.skTrack) skTrack('want_one', { from: location.pathname }); });
})();
