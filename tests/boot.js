/* The page comes up, signed in, with nothing thrown. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport:{width:1400,height:950} });
  const errs = [];
  pg.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  pg.on('console', m => { if(m.type() === 'error' && !/net::|Failed to load resource/.test(m.text()))
    errs.push('CONSOLE: ' + m.text()); });
  await pg.goto('file://' + process.argv[2]);
  await pg.waitForTimeout(2000);
  console.log('the hook is there :', await pg.evaluate(() => !!window.__t));
  console.log('version           :', await pg.evaluate(() => window.__t && window.__t.APP_VERSION));
  await pg.evaluate(() => { location.hash = '#editor'; });
  await pg.waitForTimeout(2500);
  console.log('the editor opened :', await pg.evaluate(() => !!window.__t.State.admin),
              '(signed in as an owner:', await pg.evaluate(() => window.__t.isOwner()) + ')');
  console.log('the gate is shut  :', await pg.locator('#gate').isHidden());
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
