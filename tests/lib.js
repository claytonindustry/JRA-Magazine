/* Shared scaffolding: open the built page, and put a small magazine in
   it so a test has something real to act on. */
const { chromium } = require('playwright');

async function open(opts){
  opts = opts || {};
  const b = await chromium.launch();
  const pg = await b.newPage({
    viewport: opts.viewport || { width:1400, height:950 },
    deviceScaleFactor: opts.dpr || 1
  });
  const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  await pg.goto('file://' + (opts.page || process.argv[2]) + (opts.hash || ''));
  await pg.waitForTimeout(opts.wait || 1800);
  return { b, pg, errs };
}

/* An issue with one article, two photographs and a cover, at `base`. */
const SEED = (base) => `(() => {
  const T = window.__t, S = T.State, base = ${JSON.stringify(base)};
  const m = T.newMagazine();
  m.num = '77'; m.mediaBase = base;
  m.coverSrc = { base, src:'cover.jpg', w:800, h:1200 };
  const a = T.newArticle();
  a.blocks = [
    { id:'t1', t:'title',  html:'A Firefly at sea' },
    { id:'y1', t:'byline', html:'Colin Clayton' },
    { id:'s1', t:'stand',  html:'Out of the Clyde.' },
    { id:'p1', t:'p',      html:'She sailed past the point.' },
    { id:'f1', t:'fig', src:'one.jpg', base, w:800, h:600,
      caption:'A caption', credit:'Jane Roe', galCap:'A gull' },
    { id:'f2', t:'fig', src:'two.jpg', base, w:800, h:600 }
  ];
  T.ensureHead(a);
  a.magazine = m.id; m.contents = [a.id];
  S.magazines[m.id] = m; S.articles[a.id] = a; S.curMag = m.id;
  return { mag: m.id, art: a.id };
})()`;

function report(name, got, want, log){
  const ok = String(got) === String(want);
  log.push((ok ? 'ok   ' : 'WRONG') + '  ' + String(name).padEnd(44) + ' ' +
           (ok ? got : got + '   (wanted ' + want + ')'));
  return ok;
}

module.exports = { open, SEED, report };
