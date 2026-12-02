/* What a visitor sees: the shelf, an issue, an article, the words in
   it, and the photographs named at the address they really live at. */
const { open, SEED } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  await pg.evaluate(async (seed) => {
    eval(seed); await window.__t.doPublish(window.__t.curMag());
  }, SEED('https://media.jramagazine.com/photos/'));
  await pg.waitForTimeout(600);
  const log = [];
  const say = (n, got, want) => log.push(
    (String(got) === String(want) ? 'ok   ' : 'WRONG') + '  ' + n.padEnd(38) + ' ' + got +
    (String(got) === String(want) ? '' : '   (wanted ' + want + ')'));
  await pg.evaluate(() => { window.__t.Reader.library = null; location.hash = '#/'; });
  await pg.waitForTimeout(2500);
  say('the shelf shows the issue', /77/.test(await pg.locator('#reader').innerText()), true);
  await pg.evaluate(() => { location.hash = '#/77'; });
  await pg.waitForTimeout(2000);
  say('the issue page names the piece', /Firefly/.test(await pg.locator('#reader').innerText()), true);
  await pg.evaluate(() => { location.hash = '#/77/' + Object.keys(window.__t.State.articles)[0]; });
  await pg.waitForTimeout(2000);
  const text = await pg.locator('#reader').innerText();
  say('the article reads', /sailed past the point/.test(text), true);
  say('its standfirst is there', /Out of the Clyde/.test(text), true);
  const srcs = await pg.evaluate(() => [...document.querySelectorAll('#reader .body img')]
    .map(i => i.getAttribute('data-base') + i.getAttribute('data-src')));
  say('the photographs point at the host',
      srcs.every(s => s.startsWith('https://media.jramagazine.com/photos/')), true);
  console.log(log.join('\n'));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
