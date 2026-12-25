/* Renders og/<key>.png (1200x630) for every entry in tools/og-jobs.json, plus og/icon.png.
   Run from the repo root with Playwright and sharp on NODE_PATH:  node tools/og.js [key ...]
   It serves the site itself, so nothing else has to be running. (tools/og.sh is the older Mac-only version.) */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright'), sharp = require('sharp');
const ROOT = path.join(__dirname, '..'), site = require('../data/site.js'), enc = encodeURIComponent;
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
/* a page with nothing of its own to show gets a photo of the trade it is about */
const PHOTO = [[/garage-door/, 'ext-dusk'], [/pool/, 'pool-round'], [/drive|paving|patio/, 'drive-resin'], [/garden|landscap|tree|fenc/, 'garden-cottage'], [/roof|solar|gutter/, 'roof'], [/plumb|heat|boiler|drain|stove/, 'heat'], [/electric|alarm|aerial|fire/, 'elec'],
  [/clean|laundry/, 'clean'], [/garage|car-|mot|tyre|vehicle|valet/, 'garage'], [/salon|barber|beauty|nail|hair|makeup/, 'salon'], [/kitchen|bathroom|joiner|carpent/, 'kitchen'], [/build|loft|extension|window|door|plaster|paint|floor/, 'ext-dusk']];
const photo = k => `assets/yours/${(PHOTO.find(([r]) => k.startsWith('for-') && r.test(k)) || [0, k.startsWith('for-') ? 'room' : 'drive-dusk-resin'])[1]}-p.webp`;
(async () => {
  await new Promise(ok => srv.listen(0, ok));
  const base = `http://localhost:${srv.address().port}`, only = process.argv.slice(2), wm = [site.wordmark.a, site.wordmark.x, site.wordmark.b].join('|');
  const jobs = require('./og-jobs.json').filter(j => !only.length || only.includes(j.key)), b = await chromium.launch();
  const save = async (pg, key) => sharp(await pg.screenshot()).png({ palette: true, quality: 90, effort: 7 }).toFile(path.join(ROOT, 'og', key + '.png'));
  await Promise.all(Array.from({ length: 5 }, async () => {
    const pg = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
    for (let j; (j = jobs.shift());) {
      /* the front page and /ig/ are shown as they are: the first screen of the path */
      if (j.key === 'home' || j.key === 'ig') { await pg.goto(`${base}/index.html?os=mac`, { waitUntil: 'networkidle' }); await pg.addStyleTag({ content: '.hd-time,.hd-book{visibility:hidden}' }); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400); await save(pg, j.key); continue; }
      await pg.goto(`${base}/tools/og.html?wm=${enc(wm)}&t=${enc(j.title)}&k=${enc(j.kicker || '')}&s=${enc(j.sub || '')}${j.phone ? '&p=' + enc(j.phone) : j.image ? '' : '&b=' + enc(photo(j.key))}${j.image ? '&i=' + enc(j.image) : ''}`, { waitUntil: 'networkidle' });
      await pg.evaluate(() => document.fonts.ready); await save(pg, j.key);
    }
  }));
  if (!only.length || only.includes('icon')) {
    const pg = await b.newPage({ viewport: { width: 512, height: 512 } });
    await pg.setContent('<body style="margin:0;width:512px;height:512px;background:#0071E3;display:grid;place-items:center"><svg width="400" height="400" viewBox="0 0 64 64"><path d="M22 16v32M43 17L25 33l18 15" fill="none" stroke="#FFF" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg></body>');
    await save(pg, 'icon');
  }
  await b.close(); srv.close();
})();
