/* Settings is a tab you go to, not a menu that drops down; the
   plumbing folds away at the foot of the account sheet; and the
   buttons that were in two cards are in one. */
const { open } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  const log = [];
  const say = (name, got, want) => log.push(
    (String(got) === String(want) ? 'ok   ' : 'WRONG') + '  ' +
    name.padEnd(42) + ' ' + got + (String(got) === String(want) ? '' : '   (wanted ' + want + ')'));

  await pg.evaluate(() => { location.hash = '#editor/write'; });
  await pg.waitForTimeout(700);
  say('a dropdown menu exists', await pg.locator('#brandMenu').count(), 0);
  say('settings lit on another tab', await pg.getAttribute('#brandBtn','aria-selected'), 'false');

  await pg.click('#brandBtn'); await pg.waitForTimeout(900);
  say('pressing it goes to settings', (await pg.evaluate(() => location.hash)).startsWith('#editor/settings'), true);
  say('settings lit now', await pg.getAttribute('#brandBtn','aria-selected'), 'true');
  say('the pool tab goes dark', await pg.getAttribute('#tabWrite','aria-selected'), 'false');
  const lit = await pg.evaluate(() => getComputedStyle(document.querySelector('#brandBtn')).backgroundColor);
  const tab = await pg.evaluate(() => { const b = document.querySelector('#tabWrite');
    b.setAttribute('aria-selected','true'); const c = getComputedStyle(b).backgroundColor;
    b.setAttribute('aria-selected','false'); return c; });
  say('lit the same blue as the tabs', lit, tab);

  const items = (await pg.locator('#side .alist li').allInnerTexts()).map(t => t.trim());
  say('places in the side panel', items.join(' | '),
      'Media library | About page | Links page | Account & settings');
  say('web chat is there', await pg.locator('#chatItem').count(), 1);

  await pg.evaluate(() => { location.hash = '#editor/settings/account'; });
  await pg.waitForTimeout(800);
  const cards = (await pg.locator('#work .sheet > .card > h2').allInnerTexts()).map(t => t.trim());
  say('cards on the account sheet', cards.join(' | '), 'SIGNED IN | PEOPLE | LANGUAGES READERS SEE FIRST'   /* the CSS upper-cases them */);
  say('the version is shown', /Version \d/.test(await pg.locator('#work .sheet').innerText()), true);
  say('web settings is folded away', await pg.locator('#webFold').isHidden(), true);
  await pg.click('.foldbtn'); await pg.waitForTimeout(500);
  say('opening it shows the plumbing',
      (await pg.locator('#webFold > .card > h2').allInnerTexts()).map(t=>t.trim()).join(' | '),
      'THE SITE | PHOTOGRAPHS');
  const btns = (await pg.locator('#webFold button').allInnerTexts()).map(t=>t.trim()).filter(Boolean);
  say('the live site has one button', btns.filter(t => /live site/i.test(t)).length, 1);
  say('importing has one button', btns.filter(t => /Import a library/i.test(t)).length, 1);
  await pg.evaluate(() => { location.hash = '#editor/settings/about'; });
  await pg.waitForTimeout(600);
  await pg.evaluate(() => { location.hash = '#editor/settings/account'; });
  await pg.waitForTimeout(700);
  say('shut again on coming back', await pg.locator('#webFold').isHidden(), true);
  await pg.evaluate(() => { location.hash = '#editor/settings/web'; });
  await pg.waitForTimeout(700);
  say('the old web address lands here',
      (await pg.locator('#work .sheet > h2').first().innerText()).trim(), 'Account & settings');

  console.log(log.join('\n'));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
