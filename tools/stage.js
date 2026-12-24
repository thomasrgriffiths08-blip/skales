/* The live CRM on its picture: used on the home page and /crm/. The app itself is sealed (tools/vault.js); this is the
   window it runs in, the still that shows until it is ready, and the control that takes it to a job to do. */
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const STEPS = [
  { h: 'schedule', label: 'Book a job', icon: ic('<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M12 12.8v4.4M9.8 15h4.4"/>'), tip: 'Press any empty space in the week. Pick the job, and the customer gets a text.' },
  { h: 'dispatch', label: 'Move a job', icon: ic('<path d="M12 4v16M4 12h16M9.5 6.5 12 4l2.5 2.5M9.5 17.5 12 20l2.5-2.5M6.5 9.5 4 12l2.5 2.5M17.5 9.5 20 12l-2.5 2.5"/>'), tip: 'Scroll to the board and drag an unscheduled job onto an engineer. The day adds itself up again.' },
  { h: 'instant', label: 'Price it', icon: ic('<path d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12z"/>'), tip: 'Be the customer. Answer a few questions and get a price in under a minute, then book it.' },
  { h: 'invoices', label: 'Get paid', icon: ic('<rect x="3.5" y="6" width="17" height="12.5" rx="3"/><path d="M3.5 10.5h17M7.5 14.8h3"/>'), tip: 'See who owes you, then press Chasing to watch it follow them up for you.' },
  { h: 'inbox', full: true, label: 'Answer everyone', icon: ic('<path d="M4 13.5 6.4 6.6A2 2 0 0 1 8.3 5.2h7.4a2 2 0 0 1 1.9 1.4L20 13.5V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 13.5h4.6a3.5 3.5 0 0 0 6.8 0H20"/>'), tip: 'Every call, text and email in one list. Open one and see what has been answered for you.' },
  { h: 'automations', full: true, label: 'Let it run', icon: ic('<path d="M5 12a7 7 0 0 1 12-4.9L19 9M19 4.5V9h-4.5M19 12a7 7 0 0 1-12 4.9L5 15M5 19.5V15h4.5"/>'), tip: 'Everything it does on its own. Switch any of them off, or open the run log to see what it did today.' },
];
const live = (b, { title = 'Emberwell, a live CRM for a made-up heating and plumbing firm', eager = true, full = false } = {}) => {
  const steps = STEPS.filter(s => full || !s.full);
  const p = (k, w) => `${b}assets/apps/emberwell-${k}${w}.webp`;
  return `<div class="live" data-live="${b}demos/emberwell/?s=1" data-full="${b}live/emberwell/" data-title="${title}">
  <picture class="live-pic"><source media="(max-width: 640px)" srcset="${b}assets/apps/silk-ph.webp" width="900" height="1408"><img src="${b}assets/apps/silk.webp" srcset="${b}assets/apps/silk-s.webp 1280w, ${b}assets/apps/silk.webp 2400w" sizes="100vw" width="2400" height="1500" alt="" decoding="async"${eager ? ' fetchpriority="high"' : ''}></picture>
  <div class="live-foot">
    <div class="seg gl" role="tablist" aria-label="Try a job" data-blur="10">${steps.map((s, i) => `<button type="button" role="tab" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}" data-h="${s.h}" data-tip="${s.tip}" data-ph="${p('m-' + s.h, '')}">${s.icon}${s.label}</button>`).join('')}</div>
    <p class="live-tip" aria-live="polite">${STEPS[0].tip}</p>
  </div>
  <div class="live-win">
    <picture><source media="(max-width: 640px)" srcset="${p('m-schedule', '')}" width="780" height="1400"><img src="${p('schedule', '-1240')}" srcset="${p('schedule', '-1240')} 1240w, ${p('schedule', '')} 2480w" sizes="(min-width: 1400px) 1256px, 92vw" width="1240" height="760" alt="The Emberwell CRM: the week’s jobs for four engineers, with what each day is worth"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>
    <button type="button" class="live-go" aria-label="Use the live CRM"><span>${ic('<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>')}Try it yourself</span></button>
  </div>
</div>`;
};

/* The visualisers on one stage: each tab is a different build, opened straight at its designer. One entry and there are no tabs */
const APP = Object.fromEntries(require('../data/apps.js').map(x => [x.slug, x]));
const play = ic('<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>');
const tools = (b, list, { eager = false, label = 'Pick a visualiser' } = {}) => {
  const a = list.map(v => ({ ...v, x: APP[v.app] })), f = a[0], pic = v => `${b}assets/apps/${v.pic || v.app}`, hash = v => (v.h ? '#' + v.h : '');
  return `<div class="live is-plain is-tools" data-live="${b}demos/${f.app}/?s=1" data-full="${b}live/${f.app}/" data-hash="${f.h || ''}" data-title="${f.x.name}, running live" style="--bg:${f.x.bg}">
  <div class="live-pic"><img src="${pic(f)}-800.webp" alt="" width="800" height="500" decoding="async"${eager ? '' : ' loading="lazy"'}></div>
  ${a.length > 1 ? `<div class="live-foot is-top"><div class="seg gl" role="tablist" aria-label="${label}" data-blur="10">${a.map((v, i) => `<button type="button" role="tab" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}" data-app="${v.app}" data-hash="${v.h || ''}" data-title="${v.x.name}, running live" data-bg="${v.x.bg}" data-pic="${pic(v)}" data-ph="${b}assets/apps/${v.ph || v.app}-ph.webp" data-alt="${v.x.name}: ${v.x.short}">${v.tab || v.x.tool.what}</button>`).join('')}</div></div>` : ''}
  <div class="live-win">
    <picture><source media="(max-width: 640px)" srcset="${b}assets/apps/${f.ph || f.app}-ph.webp" width="780" height="1688"><img src="${pic(f)}-800.webp" srcset="${pic(f)}-800.webp 800w, ${pic(f)}.webp 1800w" sizes="(min-width: 1400px) 1256px, 92vw" width="1800" height="1125" alt="${f.x.name}: ${f.x.short}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>
    <button type="button" class="live-go" aria-label="Use the visualiser"><span>${play}Try it yourself</span></button>
  </div>
  <div class="live-foot is-end"><a class="live-full gl" data-full-link href="${b}live/${f.app}/${hash(f)}">Open it full screen</a></div>
</div>`;
};
module.exports = { live, tools, STEPS };
