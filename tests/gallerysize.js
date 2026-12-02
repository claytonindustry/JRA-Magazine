/* The gallery's columns stretch, so a tile said to be 15rem is drawn
   wider, and the browser used to fetch a file to match the claim. It
   measures a tile now and says what it finds. */
const { open } = require('./lib.js');
(async () => {
  const results = [];
  for(const dpr of [1, 2]){
    const { b, pg, errs } = await open({ dpr, viewport:{width:1500,height:1000} });
    /* a gallery of photographs cut into several sizes */
    await pg.evaluate(() => {
      const mk = (n, wide) => ({ src:'p'+n+'.jpg', base:'https://example.test/',
        sizes:'240:p'+n+'-240.jpg;'+wide+':p'+n+'-'+wide+'.jpg',
        alt:'one', cap:'A line', w:1200, h:900 });
      window.__t.__FIX.gallery = { photos: [mk(1,900), mk(2,700), mk(3,1400)] };
      window.__t.Reader.gallery = null;
      location.hash = '#/gallery';
    });
    await pg.waitForTimeout(3500);
    const rows = await pg.evaluate(() => [...document.querySelectorAll('.gal img')].map(i => {
      const map = {};
      (i.srcset || '').split(',').map(s => s.trim()).filter(Boolean).forEach(s => {
        const bits = s.split(/\s+/);
        map[new URL(bits[0], location.href).href] = parseInt(bits[1], 10) || 0; });
      const drawn = Math.round(i.getBoundingClientRect().width);
      return { drawn, need: Math.round(drawn * devicePixelRatio),
               got: map[i.currentSrc] || null, sizes: i.sizes };
    }));
    rows.forEach(r => results.push(
      (r.got != null && r.got >= r.need * 0.9 ? 'ok   ' : 'WRONG') +
      '  dpr ' + dpr + '  drawn ' + String(r.drawn).padStart(4) +
      '  needs ' + String(r.need).padStart(4) + '  fetched ' +
      String(r.got == null ? '?' : r.got).padStart(5) + '   sizes=' + r.sizes));
    if(errs.length) results.push(errs.join('\n'));
    await b.close();
  }
  console.log(results.join('\n'));
  console.log(/^WRONG/m.test(results.join('\n')) ? '' : 'every tile got a file big enough for the space it fills');
})();
