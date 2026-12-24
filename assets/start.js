/* /start/ — one question a screen, then the calendar, a message, or a look round. Every screen is a history entry, so the
   phone's back button steps back a question; answers live in sessionStorage, so a refresh keeps them. The checks, the email
   to Tom and the calendar itself are in assets/lead.js. */
(function(){
  var d = document, S = window.SITE || {}, Lead = window.Lead, QS = window.STARTQS || [], B = window.STARTBUDGET, R = window.STARTRULES, W = window.STARTWANT || {};
  var $ = function(id){ return d.getElementById(id); }, form = $('sf'); if (!form || !Lead) return;
  var secs = {}; [].forEach.call(form.querySelectorAll('.sf-s'), function(s){ secs[s.getAttribute('data-s')] = s; });
  var back = $('back'), next = $('next'), bar = $('bar'), count = $('count'), prog = $('prog'), range = $('budget'), money = $('money'), other = $('other'), otherBox = $('otherBox'), elseBtn = $('elseBtn'), bands = $('bands'), noSite = $('noSite');
  var store = { get: function(k){ try { return JSON.parse(sessionStorage.getItem(k)); } catch (e){ return null; } }, set: function(k, v){ try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e){} } };
  function track(n, p){ if (window.skTrack) skTrack(n, p); }
  var src = Lead.source('sk_utm'), channel = src.channel, want = W[src.want];
  var a = store.get('st-a') || {}, cur = 'role', begun = store.get('st-t') || 0;
  var FLOW = ['role', 'need', 'biz', 'when', 'budget', 'reach'], TOTAL = FLOW.length, END = { booked: 1, sent: 1 };
  var FIELD = { fBiz: 'biz', fWhat: 'what', fSite: 'site', fName: 'name', fTel: 'tel', fMail: 'mail' };
  var q = function(key){ for (var i = 0; i < QS.length; i++) if (QS[i].key === key) return QS[i]; return null; };
  var label = function(key, v){ var x = q(key); if (x) for (var j = 0; j < x.opts.length; j++) if (x.opts[j].v === v) return x.opts[j].t; return ''; };
  var list = function(key){ return [].concat(a[key] || []); }, val = function(k){ return String(a[k] || '').trim(); }, save = function(){ store.set('st-a', a); };
  var pounds = function(n){ n = +n; return '£' + (Math.round(n / 100) / 10) + 'k' + (n >= B.max ? '+' : ''); };
  /* the calendar, or a message first? STARTRULES is Tom's to change (tools/pages/start.js) */
  var byMessage = function(){ return R.when.indexOf(a.when) > -1 || R.bands.indexOf(a.band) > -1; };
  if (!want && src.kind && !a.need) a.need = [src.kind === 'crm' ? 'crm' : src.kind === 'tool' ? 'visualiser' : 'website'];
  if (want){ var w = $('want'); w.textContent = want[1] === 'crm' ? 'You want an office like ' + want[0] + '.' : 'You want something like ' + want[0] + '.'; w.hidden = false; if (!a.need) a.need = [want[1] === 'crm' ? 'crm' : src.kind === 'tool' ? 'visualiser' : 'website']; }

  /* ---------- screens ---------- */
  function problem(){   // [field id, what to say], or nothing when the screen is done
    if (cur === 'biz'){
      if (!Lead.named(val('biz'))) return ['fBiz', 'Add the name of your business.'];
      if (val('what').length < 4) return ['fWhat', 'Say what the business does and where.'];
      if (!a.noSite && val('site').length < 4) return ['fSite', 'Add a website or social page, or press Nothing online yet.'];
    }
    if (cur === 'reach'){
      if (!Lead.named(val('name'))) return ['fName', 'Add your name.'];
      var t = Lead.tel(val('tel')), m = Lead.mail(val('mail'));
      if (!t.ok) return ['fTel', t.why];
      if (!t.mobile) return ['fTel', 'Add a mobile, so I can message you about the call.'];
      if (!m.ok){ if (m.fix){ a.mail = m.fix; $('fMail').value = m.fix; save(); } return ['fMail', m.why]; }
    }
    return null;
  }
  function ready(){ return cur !== 'need' || list('need').length > 0 && (list('need').indexOf('other') < 0 || list('need').length > 1 || val('other').length > 1); }
  function paint(){
    var x = q(cur);
    if (x){ var picked = list(cur); [].forEach.call(secs[cur].querySelectorAll('.sf-o'), function(o){ o.setAttribute('aria-pressed', String(picked.indexOf(o.getAttribute('data-v')) > -1)); }); }
    [].forEach.call(secs[cur].querySelectorAll('input[id]'), function(f){ var k = FIELD[f.id]; if (k && f.value !== (a[k] || '')) f.value = a[k] || ''; });
    if (cur === 'need'){ otherBox.hidden = list('need').indexOf('other') < 0; if (other.value !== (a.other || '')) other.value = a.other || ''; }
    if (cur === 'biz'){ noSite.setAttribute('aria-pressed', String(!!a.noSite)); $('fSite').disabled = !!a.noSite; }
    if (cur === 'budget'){
      range.value = a.budget || B.start; range.style.setProperty('--p', ((range.value - B.min) / (B.max - B.min) * 100) + '%');
      money.textContent = a.band || pounds(range.value); secs.budget.classList.toggle('is-band', !!a.band);
      var open = !!(a.band || a.elseOpen); bands.hidden = !open; elseBtn.setAttribute('aria-expanded', String(open));
      [].forEach.call(bands.querySelectorAll('[data-band]'), function(y){ y.setAttribute('aria-pressed', String(y.getAttribute('data-band') === a.band)); });
    }
    if (cur === 'reach'){ var msg = byMessage(); $('reachH').textContent = msg ? 'Where do I message you?' : 'Who am I speaking to?'; $('reachSub').textContent = msg ? 'At this stage a message is quicker than a call. I’ll come back to you on WhatsApp.' : 'Then pick a time that suits you.'; }
    next.hidden = (x && !x.multi) || FLOW.indexOf(cur) < 0; next.disabled = !ready();
    next.textContent = cur !== 'reach' ? 'Continue' : byMessage() ? 'Send' : 'Choose a time';
    back.hidden = cur === 'role' || FLOW.indexOf(cur) < 0; bar.hidden = back.hidden && next.hidden; bar.classList.toggle('solo', next.hidden);
    var at = FLOW.indexOf(cur), n = at > -1 ? at + 1 : TOTAL;
    count.textContent = cur === 'look' ? '' : at > -1 ? n + ' of ' + TOTAL : cur === 'book' ? 'Last step' : 'Done'; prog.style.width = (cur === 'look' ? 0 : at > -1 ? at / TOTAL * 100 : 100) + '%';
  }
  function show(name, push){
    if (!secs[name]) name = 'role'; cur = name;
    for (var k in secs) secs[k].hidden = k !== name;
    [].forEach.call(form.querySelectorAll('[data-err]'), function(e){ e.hidden = true; });
    paint();
    if (push) history.pushState({ s: name }, '', name === 'role' ? location.pathname + location.search : '#' + name);
    scrollTo(0, 0); var h = secs[name].querySelector('h1,h2'); if (h && push) h.focus({ preventScroll: true });
    if (name === 'book') openBook();
  }
  addEventListener('popstate', function(e){ show((e.state && e.state.s) || (location.hash || '').slice(1) || 'role'); });
  function goBack(){ if (history.state && history.state.s) history.back(); else show(FLOW[Math.max(0, FLOW.indexOf(cur) - 1)] || 'role', true); }
  back.addEventListener('click', goBack);
  function forward(){
    if (next.disabled) return;
    var p = problem(), err = secs[cur].querySelector('[data-err]');
    if (p){ err.textContent = p[1]; err.hidden = false; $(p[0]).setAttribute('aria-invalid', 'true'); $(p[0]).focus(); return; }
    if (cur === 'budget' && !a.band){ a.budget = +range.value; save(); }
    if (cur === 'reach') return finish();
    show(FLOW[FLOW.indexOf(cur) + 1], true);
  }
  next.addEventListener('click', forward);
  form.addEventListener('submit', function(e){ e.preventDefault(); forward(); });
  form.addEventListener('keydown', function(e){ if (e.key === 'Enter' && e.target.tagName === 'INPUT'){ e.preventDefault(); var fs = [].slice.call(secs[cur].querySelectorAll('.sf-f input:not([disabled])')), i = fs.indexOf(e.target); if (i > -1 && i < fs.length - 1 && !fs[i + 1].value) fs[i + 1].focus(); else forward(); } });

  form.addEventListener('click', function(e){
    if (e.target.closest('[data-back]')) return goBack();
    var o = e.target.closest('.sf-o[data-k]'); if (!o) return;
    var k = o.getAttribute('data-k'), v = o.getAttribute('data-v');
    if (!begun){ begun = Date.now(); store.set('st-t', begun); track('check_started', { channel: channel }); }
    if (o.hasAttribute('data-multi')){
      var l = list(k), at = l.indexOf(v); if (at > -1) l.splice(at, 1); else l.push(v);
      a[k] = l; save(); paint(); if (v === 'other' && at < 0) other.focus(); return;
    }
    a[k] = v; save(); paint();
    if (k === 'role') track('role_picked', { role: v, channel: channel });
    if (v === 'owner' || v === 'staff') Lead.warm();
    setTimeout(function(){ show(k === 'role' && (v === 'maker' || v === 'looking') ? 'look' : FLOW[FLOW.indexOf(k) + 1], true); }, 160);
  });
  form.addEventListener('input', function(e){
    var k = FIELD[e.target.id]; if (k){ a[k] = e.target.value; save(); e.target.removeAttribute('aria-invalid'); secs[cur].querySelector('[data-err]').hidden = true; }
    if (e.target === other){ a.other = other.value.slice(0, 120); save(); next.disabled = !ready(); }
  });
  noSite.addEventListener('click', function(){ a.noSite = !a.noSite; if (a.noSite) a.site = ''; save(); secs.biz.querySelector('[data-err]').hidden = true; paint(); });
  range.addEventListener('input', function(){ a.budget = +range.value; a.band = ''; save(); paint(); });
  elseBtn.addEventListener('click', function(){ a.elseOpen = !(a.elseOpen || a.band); if (!a.elseOpen) a.band = ''; save(); paint(); });
  bands.addEventListener('click', function(e){ var x = e.target.closest('[data-band]'); if (!x) return; var v = x.getAttribute('data-band'); a.band = a.band === v ? '' : v; a.elseOpen = true; save(); paint(); });

  /* ---------- the answers, once, for Tom's email and for the booking ---------- */
  function lead(){
    var need = list('need').filter(function(v){ return v !== 'other'; }).map(function(v){ return label('need', v); });
    if (list('need').indexOf('other') > -1) need.push(val('other') || 'Something else');
    var cost = a.band || pounds(a.budget || B.start), low = 0; B.bands.forEach(function(x){ if (x[0] === a.band) low = x[1]; });
    return { name: val('name'), tel: val('tel'), mail: val('mail').toLowerCase(), biz: val('biz'), site: a.noSite ? '' : val('site'), role: a.role, when: a.when, pounds: low || a.budget || B.start, money: cost, born: begun || undefined, src: src, from: 'start', route: byMessage() ? 'message' : 'call',
      lines: ['What it does: ' + val('what'), 'Online: ' + (a.noSite ? 'nothing yet' : val('site')), 'Role: ' + label('role', a.role), 'Needs: ' + need.join(', '), 'Start: ' + label('when', a.when), 'Budget: ' + (a.band ? '' : 'about ') + cost, want ? 'Liked: ' + want[0] : '', 'Came from: ' + channel].filter(Boolean) };
  }
  function finish(){
    var x = lead(), call = x.route === 'call'; track('details_added', { channel: channel, route: x.route });
    if (call){ var bot = false; Lead.send(x, function(ok, why){ bot = why === 'bot'; }); return show(bot ? 'look' : 'book', true); }
    next.disabled = true; next.textContent = 'Sending…';
    Lead.send(x, function(ok, why){
      if (why === 'bot') return show('look', true);
      /* the page never says Tom has it when he does not: if the inbox did not take it, WhatsApp does the job in one tap */
      $('sentH').textContent = ok ? 'Thanks, ' + x.name.split(/\s+/)[0] + '. I’ve got it.' : 'One last tap.';
      $('sentMsg').textContent = ok ? 'I read every one of these myself and I’ll message you on WhatsApp.' : 'Your answers are written out below. Send them on WhatsApp and they are with me.';
      $('sentWa').hidden = ok; $('sentWaA').href = 'https://wa.me/' + String(S.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent('Hi Tom, it’s ' + x.name + ' from ' + x.biz + '.\n\n' + x.lines.join('\n'));
      show('sent', true);
    });
  }
  function openBook(){
    cur = 'reach'; var p = problem(); if (p || !a.role){ history.replaceState(null, '', location.pathname + location.search); return show(a.role ? 'reach' : 'role'); } cur = 'book';
    var x = lead(), t = Lead.tel(x.tel); $('confirm').href = Lead.confirmHref(x);
    Lead.calendar($('cal'), { name: x.name, mail: x.mail, src: src, lines: ['Business: ' + x.biz, 'WhatsApp: ' + t.e164].concat(x.lines) }, function(){ $('cal').hidden = true; $('calNone').hidden = false; });
  }
  Lead.onBooked(function(){ track('call_booked', { channel: channel, tool: 'calendly' }); show('booked', true); });

  /* ---------- first paint ---------- */
  track('start_view', { channel: channel });
  var first = (location.hash || '').slice(1), at = FLOW.indexOf(first);
  if (first && secs[first] && !END[first] && a.role && (first === 'look' || first === 'book' || at > 0)){ history.replaceState({ s: first }, '', '#' + first); show(first); }
  else { if (location.hash) history.replaceState(null, '', location.pathname + location.search); show('role'); }
})();
