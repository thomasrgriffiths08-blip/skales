/* The booking check, shared by /start/, /book/, /enquire/, the home page form and "See yours" (window.Lead).
   - tel():  is this a number a person could be rung on? UK mobiles and landlines by their real shape, other countries with
             their + code. Made-up ones are refused: 0000, 1234567, and the 07700 900 range kept for films and examples.
   - mail(): shape, throwaway inboxes and the usual typos (gmial.com).
   - grade(): how strong the lead looks and why, at the top of the email Tom gets.
   - brief(): under it, how to open the call, their setup with their name on it, one-tap public look-ups on the business, and how
             they got here. Only what they typed or what the browser sends anyway. Nothing is looked up from this page.
   - send(): emails the lead through Web3Forms (data/site.js formKey) as soon as the details are given, so someone who never
             picks a time is still a name and a number. It answers true only when the inbox took it.
   - calendar(): Calendly inline with name, email and answers filled in.
   - confirmHref(): the WhatsApp message they send to confirm. It comes from their own phone, which proves the number.
   A box marked data-leadform is wired up on its own (the booking page and the home page). */
(function(){
  var d = document, S = window.SITE || {}, enc = encodeURIComponent, L = window.Lead = {}, born = Date.now();
  function track(n, p){ if (window.skTrack) skTrack(n, p); }
  var digits = function(t){ return String(t || '').replace(/\D/g, ''); };

  L.tel = function(raw){
    var t = String(raw || '').trim().replace(/\(0\)/g, ''), n = digits(t), plus = /^\s*(\+|00)/.test(t);
    var no = function(why){ return { ok: false, why: why }; };
    if (n.length < 7) return no(n.length ? 'That number is too short.' : 'Add your mobile number.');
    if (/[a-z]/i.test(t)) return no('That number has letters in it.');
    if (/^00/.test(n)) n = n.slice(2);
    if (!plus && n.charAt(0) === '0') n = '44' + n.slice(1); else if (!plus && /^7\d{9}$/.test(n)) n = '44' + n; else if (!plus && !/^44\d{9,10}$/.test(n)) return no('Start with 0 for a UK number, or + and the country code.');
    var body = n, fake = no('That does not look like a number I can reach you on.');
    if (/^44/.test(n)){
      body = n.slice(2).replace(/^0/, ''); n = '44' + body;
      if (!/^(7[1-57-9]\d{8}|[12]\d{8,9}|3\d{9}|8\d{9})$/.test(body)) return no(body.length < 10 ? 'That number is a digit or two short.' : body.length > 10 ? 'That number has too many digits.' : 'That does not look like a UK number.');
      if (/^(7700900|1632960|2079460|1134960|1144960|1154960|1164960|1174960|1184960|1214960|1314960|1414960|1514960|1614960|1914980|2890180|2920180)/.test(body)) return fake;
    } else if (n.length < 8 || n.length > 15) return no('Check the country code and number.');
    if (/(\d)\1{6}/.test(body) || /12345678|23456789|87654321|98765432/.test(body) || /^(\d\d)\1{3,}/.test(body.slice(2)) || new RegExp('^(?:' + body.slice(-3) + '){3}$').test(body.slice(-9))) return fake;
    return { ok: true, e164: '+' + n, wa: n, uk: /^44/.test(n), mobile: !/^44/.test(n) || /^447/.test(n) };
  };

  var TEMP = /(^|\.)(mailinator|guerrillamail|sharklasers|10minutemail|tempmail|temp-mail|yopmail|trashmail|dispostable|maildrop|getnada|throwawaymail|fakeinbox|mohmal|moakt|emailondeck|mintemail|discard\.email|minutemail|tempr|spamgourmet|inboxkitten|mailnesia)\./i;
  var TYPO = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gamil.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'yahoo.con': 'yahoo.com', 'icloud.con': 'icloud.com', 'iclod.com': 'icloud.com' };
  var FREE = /@(gmail|googlemail|hotmail|outlook|live|yahoo|icloud|me|aol|proton|protonmail|btinternet|sky|msn)\./i;
  L.mail = function(raw){
    var m = String(raw || '').trim().toLowerCase(), dom = m.split('@')[1] || '';
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(m) || /\.\.|@\.|@example\./.test(m)) return { ok: false, why: 'Add an email address I can reply to.' };
    if (TEMP.test('.' + dom)) return { ok: false, why: 'Use an email you check. The call details go there.' };
    if (TYPO[dom]) return { ok: false, why: 'Did you mean ' + m.split('@')[0] + '@' + TYPO[dom] + '?', fix: m.split('@')[0] + '@' + TYPO[dom] };
    return { ok: true, mail: m, free: FREE.test(m), dom: dom };
  };
  L.named = function(n){ n = String(n || '').trim(); return n.length > 1 && /[a-z\u00c0-\u024f]{2}/i.test(n) && !/^(test|asdf+|qwerty|abc|xxx+|none|n\/?a|na|no|nope|idk)$/i.test(n); };

  /* where they came from, and which demo sent them */
  L.source = function(key){
    var u = {}; try { u = JSON.parse(sessionStorage.getItem(key)) || {}; } catch (e){}
    location.search.replace(/[?&](utm_[a-z]+|ref|want|kind|from)=([^&#]*)/g, function(_, k, v){ try { u[k] = decodeURIComponent(v.replace(/\+/g, ' ')).replace(/[^\w .&-]/g, '').slice(0, 40); } catch (e){} });
    try { sessionStorage.setItem(key, JSON.stringify(u)); } catch (e){}
    var kept = ''; try { kept = sessionStorage.getItem('sk_src') || ''; } catch (e){}
    /* links inside the site say which page sent them (from=), so the place they first came from is never lost */
    u.channel = u.utm_source ? [u.utm_source, u.utm_medium, u.utm_campaign, u.utm_content].filter(Boolean).join(' / ') : (u.ref || kept.replace(/^"|"$/g, '') || 'direct');
    if (u.from) u.channel += ', from ' + u.from;
    return u;
  };

  /* how strong it looks. Reasons are plain, so Tom can disagree with them at a glance */
  L.grade = function(x){
    var s = 0, good = [], bad = [], t = L.tel(x.tel), m = L.mail(x.mail), site = String(x.site || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
    if (x.role === 'owner'){ s += 2; good.push('owns the business'); } else if (x.role === 'staff') bad.push('works there, may not decide');
    if (x.when === 'asap' || x.when === 'month'){ s += 2; good.push('wants to start soon'); } else if (x.when === 'exploring'){ s -= 2; bad.push('just exploring'); }
    if (x.named && x.snag){ s += 1; good.push('went through the whole setup'); }
    if (x.pounds >= 3500){ s += 2; good.push('budget fits a full build'); } else if (x.pounds && x.pounds < 1500){ s -= 1; bad.push('small budget'); }
    if (site && /\.[a-z]{2,}$/.test(site)){ s += 1; good.push('has a website to look at'); if (m.ok && m.dom === site){ s += 1; good.push('email matches the website'); } } else if (x.site !== undefined) bad.push('no website given');
    if (t.ok && !t.mobile) bad.push('landline, no WhatsApp'); if (t.ok && !t.uk) bad.push('number is outside the UK');
    if (x.secs && x.secs < (x.from === 'start' ? 25 : 7)){ s -= 2; bad.push('filled in very fast (' + Math.round(x.secs) + ' seconds)'); }
    return { label: !x.role && !x.when ? 'New lead' : s >= 5 ? 'Strong' : s >= 2 ? 'Worth a call' : 'Check first', good: good, bad: bad };
  };

  L.brief = function(x){
    var o = [], biz = String(x.biz || '').trim(), q = enc('"' + biz + '"'), site = String(x.site || '').trim(), at = /instagram\.com\/([\w.]+)/i.exec(site) || /^@([\w.]+)$/.exec(site), dom = !at && (/^(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)/i.exec(site) || [])[1], home = String(S.origin || location.origin).replace(/\/$/, '') + '/';
    if (x.open) o.push('HOW TO OPEN THE CALL', x.open);
    if (x.code) o.push('Their setup, with their name on it: ' + home + '?t=' + x.code + (x.code === 'other' && x.trade ? '&k=' + enc(x.trade) + (x.how ? '&how=' + x.how : '') : '') + (biz ? '&n=' + enc(biz) : '') + (x.snag && x.snag !== 'all' ? '&w=' + x.snag : ''));
    if (biz){
      o.push('', 'LOOK THEM UP');
      if (dom) o.push('Their website: https://' + dom, 'How fast it loads on a phone: https://pagespeed.web.dev/analysis?url=' + enc('https://' + dom), 'What it used to look like: https://web.archive.org/web/*/' + dom);
      if (at) o.push('Their Instagram: https://www.instagram.com/' + at[1] + '/');
      o.push('Google: https://www.google.com/search?q=' + q + (x.trade ? '+' + enc(x.trade) : ''), 'Google Maps and reviews: https://www.google.com/maps/search/?api=1&query=' + enc(biz),
        'Companies House: https://find-and-update.company-information.service.gov.uk/search/companies?q=' + enc(biz), 'Checkatrade: https://www.google.com/search?q=site%3Acheckatrade.com+' + q, 'Facebook: https://www.facebook.com/search/pages/?q=' + enc(biz));
    }
    var pages = []; try { pages = JSON.parse(sessionStorage.getItem('sk_pages')) || []; } catch (e){}
    var kit = { win: 'a Windows PC', mac: 'a Mac', ios: 'an iPhone', ipad: 'an iPad', android: 'an Android phone', pc: 'a computer' }[d.documentElement.getAttribute('data-real')], n = new Date();
    o.push('', 'HOW THEY GOT HERE', (kit ? 'On ' + kit + ', ' : '') + n.toLocaleDateString('en-GB', { weekday: 'long' }) + ' at ' + n.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ' their time. ' + (x.secs > 90 ? 'Spent about ' + Math.round(x.secs / 60) + ' minutes setting it up.' : 'Went through in under two minutes.'));
    if (pages.length > 1) o.push('Pages they looked at: ' + pages.join(', '));
    return o;
  };

  /* x: { name, tel, mail, biz, lines[], role, when, pounds, site, want, route, from }, and from the path: trade, code, snag, open, ask, named */
  L.send = function(x, cb){
    var hp = d.querySelector('[data-hp]'), t = L.tel(x.tel), first = String(x.name || '').trim().split(/\s+/)[0], key = 'lead:' + [x.mail, digits(x.tel), (x.lines || []).join('|')].join('|');
    cb = cb || function(){};
    x.secs = Math.round((Date.now() - (x.born || born)) / 100) / 10;
    if ((hp && (hp.checked || hp.value && hp.type !== 'checkbox')) || x.secs < 2){ track('lead_blocked', { from: x.from }); return cb(false, 'bot'); }
    if (!S.formKey) return cb(false, 'no key');
    try { if (sessionStorage.getItem('sk_lead') === key) return cb(true, 'already'); } catch (e){}
    var g = L.grade(x), hello = 'Hi ' + first + ', Tom from Skales here. Thanks for telling me about ' + (x.biz || 'your business') + '.' + (x.ask ? ' ' + x.ask : '');
    var msg = [g.label.toUpperCase() + (g.good.length ? ': ' + g.good.join(', ') : ''), g.bad.length ? 'Look out for: ' + g.bad.join(', ') : '', '',
      'Name: ' + x.name, 'Business: ' + (x.biz || 'not given'), 'Mobile: ' + (t.e164 || x.tel), 'Email: ' + (x.mail || 'not asked for yet, they add it when they pick a time')].concat(x.lines || [], [''], x.from === 'path' ? L.brief(x) : [], ['',
      x.route === 'call' ? 'They were shown the calendar next. No Calendly email in the next few minutes means they did not pick a time, so message them.' : 'They were not offered the calendar. They are expecting a message from you.', '',
      t.ok && t.mobile ? 'Message them: https://wa.me/' + t.wa + '?text=' + enc(hello) : 'Ring them: ' + (t.e164 || x.tel)]).filter(function(l, i, a){ return l !== '' || a[i - 1] !== ''; }).join('\n');
    var settled = false, done = function(ok){ if (settled) return; settled = true; if (ok){ try { sessionStorage.setItem('sk_lead', key); } catch (e){} track('lead_sent', { from: x.from, grade: g.label }); } cb(ok); };
    setTimeout(function(){ done(false); }, 12000);
    fetch('https://api.web3forms.com/submit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: S.formKey, subject: g.label + ': ' + (x.biz || x.name) + (x.money ? ', ' + x.money : '') + (x.route === 'call' ? '' : ' (wants a message)'), from_name: 'Skales website', name: x.name, email: x.mail || undefined, replyto: x.mail || undefined, phone: t.e164 || x.tel, message: msg, botcheck: '' }) })
      .then(function(r){ return r.json(); }).then(function(j){ done(!!(j && j.success)); }).catch(function(){ done(false); });
  };

  /* ---------- the calendar ---------- */
  var loading = false;
  L.warm = function(){
    if (!S.calendly || window.Calendly || loading) return; loading = true;
    var s = d.createElement('script'); s.src = 'https://assets.calendly.com/assets/external/widget.js'; s.async = true; s.onerror = function(){ loading = 'failed'; }; d.head.appendChild(s);
  };
  L.calendar = function(box, x, onFail){
    var note = (x.lines || []).join('\n'), sig = x.mail + note; if (box.__sig === sig && box.querySelector('iframe')) return; box.__sig = sig;
    if (!S.calendly) return onFail();
    var u = x.src || {}, url = S.calendly + (S.calendly.indexOf('?') > -1 ? '&' : '?') + 'hide_gdpr_banner=1&hide_event_type_details=1&background_color=ffffff&text_color=0a0a0a&primary_color=0071e3&name=' + enc(x.name) + (x.mail ? '&email=' + enc(x.mail) : '') + '&a1=' + enc(note);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function(k){ if (u[k]) url += '&' + k + '=' + enc(u[k]); });
    var boot = function(){ if (!window.Calendly) return onFail(); box.innerHTML = ''; window.Calendly.initInlineWidget({ url: url, parentElement: box }); };
    if (window.Calendly) return boot();
    L.warm(); var n = 0, iv = setInterval(function(){ n += 150; if (window.Calendly){ clearInterval(iv); boot(); } else if (loading === 'failed' || n > 9000){ clearInterval(iv); onFail(); } }, 150);
  };
  L.onBooked = function(f){ addEventListener('message', function(e){ var h = ''; try { h = new URL(e.origin).hostname; } catch (x){} if (/(^|\.)calendly\.com$/.test(h) && e.data && e.data.event === 'calendly.event_scheduled') f(); }); };
  L.confirmHref = function(x){ return 'https://wa.me/' + digits(S.whatsapp) + '?text=' + enc('Hi Tom, it’s ' + x.name + (x.biz ? ' from ' + x.biz : '') + '. I’ve just booked a call and I’ll be there.'); };

  /* ---------- the short form on /book/ and the home page ---------- */
  [].forEach.call(d.querySelectorAll('[data-leadform]'), function(box){
    var f = box.querySelector('form'), cal = box.querySelector('[data-cal-box]'), fb = box.querySelector('[data-cal-none]'), ok = box.querySelector('[data-booked]'), err = box.querySelector('[data-err]'), src = L.source('sk_utm'), from = box.getAttribute('data-leadform'), me = {}, begun = 0;
    try { me = JSON.parse(sessionStorage.getItem('sk_me')) || {}; } catch (e){}
    var el = function(n){ return f.elements[n]; };
    ['name', 'biz', 'tel', 'mail', 'site'].forEach(function(n){ if (me[n] && el(n) && !el(n).value) el(n).value = me[n]; });
    var want = src.want || ''; if (want && el('need')){ var pre = { crm: 'crm', site: 'website', tool: 'visualiser' }[src.kind]; if (pre) el('need').value = pre; }
    f.addEventListener('focusin', function(){ if (!begun){ begun = Date.now(); L.warm(); track('check_started', { from: from }); } });
    f.addEventListener('input', function(e){ e.target.removeAttribute('aria-invalid'); err.hidden = true; });
    var bad = function(n, why){ err.textContent = why; err.hidden = false; el(n).setAttribute('aria-invalid', 'true'); el(n).focus(); };
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var v = {}; ['name', 'biz', 'tel', 'mail', 'site'].forEach(function(n){ v[n] = el(n) ? el(n).value.trim() : (me[n] || ''); });
      var t = L.tel(v.tel), m = L.mail(v.mail), sel = el('need');
      if (!L.named(v.name)) return bad('name', 'Add your name.');
      if (!L.named(v.biz)) return bad('biz', 'Add the name of your business.');
      if (!t.ok) return bad('tel', t.why);
      if (!t.mobile) return bad('tel', 'Add a mobile, so I can message you.');
      if (el('mail') && !m.ok){ if (m.fix) el('mail').value = m.fix; return bad('mail', m.why); }
      if (sel && !sel.value) return bad('need', 'Pick what you need, even roughly.');
      try { sessionStorage.setItem('sk_me', JSON.stringify(v)); } catch (x){}
      var lines = [sel ? 'Needs: ' + sel.options[sel.selectedIndex].text : '', 'Website: ' + (v.site || 'none given'), want ? 'Liked: ' + want : '', from === 'book' && draft() || '', 'Came from: ' + src.channel].filter(Boolean);
      var x = { name: v.name, biz: v.biz, tel: v.tel, mail: m.ok ? m.mail : '', site: v.site, lines: lines, route: 'call', from: from, born: begun || born, src: src };
      var bot = false; L.send(x, function(sent, why){ bot = why === 'bot'; });
      if (bot) return bad('name', 'Something went wrong. Message me on WhatsApp instead.');
      track('details_added', { from: from });
      f.hidden = true; cal.hidden = false; box.classList.add('is-cal');
      L.calendar(cal, { name: x.name, mail: x.mail, lines: ['Business: ' + x.biz, 'WhatsApp: ' + t.e164].concat(lines), src: src }, function(){ cal.hidden = true; fb.hidden = false; box.classList.remove('is-cal'); });
      box.querySelector('[data-confirm]').href = L.confirmHref(x); box.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    L.onBooked(function(){ if (!box.classList.contains('is-cal')) return; track('call_booked', { from: from, tool: 'calendly' }); ok.hidden = false; ok.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    /* a draft from the builder rides along: its reference, trade, name and town */
    function draft(){
      var q = new URLSearchParams(location.search), map = {}, o = { ref: q.get('d') || '', t: q.get('t') || '', n: q.get('n') || '', w: q.get('w') || '' };
      try { map = JSON.parse(box.getAttribute('data-trades') || '{}'); if (!o.t){ var s = JSON.parse(localStorage.getItem('sk_draft') || 'null'); if (s && s.t && Date.now() - (s.at || 0) < 30 * 864e5) o = s; } } catch (e){}
      return map[o.t] && o.n && o.w && /^SK-[A-Z0-9]{4}$/.test(o.ref) ? 'Draft site: ' + o.ref + ' (' + String(o.n).slice(0, 34) + ', ' + map[o.t][0] + ', ' + String(o.w).slice(0, 22) + ')' : '';
    }
  });
})();
