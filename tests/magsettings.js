/* Page design is twelve controls you set once, in a window you open to
   change an issue number.  It folds. */
const { open, SEED } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  const log = [];
  const say = (n, got, want) => log.push(
    (String(got) === String(want) ? 'ok   ' : 'WRONG') + '  ' + n.padEnd(40) + ' ' + got +
    (String(got) === String(want) ? '' : '   (wanted ' + want + ')'));
  await pg.evaluate(seed => { eval(seed); window.__t.openMagSettings(window.__t.curMag()); },
                    SEED('https://media.jramagazine.com/photos/'));
  await pg.waitForTimeout(900);
  const D = '#dlgMagSet';
  say('the window is open', await pg.locator(D).evaluate(d => d.open), true);
  say('sections in it',
      (await pg.locator(D + ' .subhead, ' + D + ' .foldbtn').allInnerTexts()).map(t=>t.trim()).filter(Boolean).join(' | '),
      'TRANSLATING | COVER | PAGE DESIGN | THE PRINTED EDITION');
  say('page design starts shut', await pg.locator(D + ' .foldbox').isHidden(), true);
  say('none of its controls reachable',
      await pg.locator(D + ' .foldbox select:visible, ' + D + ' .foldbox input:visible').count(), 0);
  await pg.click(D + ' .foldbtn'); await pg.waitForTimeout(400);
  say('a press opens it', await pg.locator(D + ' .foldbox').isHidden(), false);
  say('all twelve controls are there',
      await pg.locator(D + ' .foldbox select:visible, ' + D + ' .foldbox input:visible').count(), 12);
  const fold = await pg.locator(D + ' .foldbtn').evaluate(e => { const c = getComputedStyle(e);
    return [c.fontSize, c.textTransform, c.fontWeight].join(' / '); });
  const head = await pg.locator(D + ' .subhead').first().evaluate(e => { const c = getComputedStyle(e);
    return [c.fontSize, c.textTransform, c.fontWeight].join(' / '); });
  say('it reads like its neighbours', fold, head);
  await pg.click(D + ' .foldbtn'); await pg.waitForTimeout(300);
  say('a second press shuts it', await pg.locator(D + ' .foldbox').isHidden(), true);
  console.log(log.join('\n'));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
