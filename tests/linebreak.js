/* Shift+Enter, typed into the real editor with real keystrokes.

   The break used to be shown but never saved: sanitizeInline turned it
   into a space on the way into the block, so the box kept drawing it
   until anything redrew the box — a click into another block, the
   preview, a publish — and then the two lines became one. It looked
   like a backspace had eaten it, because a backspace is often what you
   are doing when the redraw happens. */
const { open } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  const log = [];
  const say = (n, got, want) => log.push(
    (String(got) === String(want) ? 'ok   ' : 'WRONG') + '  ' + n.padEnd(44) + ' ' + got +
    (String(got) === String(want) ? '' : '   (wanted ' + want + ')'));

  /* the editor first: opening it loads the library and replaces
     State.articles, which would wipe an article made before */
  await pg.evaluate(() => { location.hash = '#editor/write'; });
  await pg.waitForTimeout(2200);
  await pg.evaluate(() => {
    const T = window.__t, S = T.State;
    const a = T.newArticle();
    a.blocks = [{ id:'t', t:'title', html:'A piece' }, { id:'p1', t:'p', html:'' }];
    T.ensureHead(a); S.articles[a.id] = a; S.curArticle = a.id;
    T.renderWork(); T.renderBlocks();
  });
  await pg.waitForTimeout(1000);

  const box = '.blk[data-id="p1"] .ed';
  say('the paragraph box is there', await pg.locator(box).count(), 1);
  await pg.click(box);
  await pg.keyboard.type('The first line of it');
  await pg.keyboard.press('Shift+Enter');
  await pg.keyboard.type('and the second line, which runs on for a while so there is plenty typed after the break');
  await pg.waitForTimeout(700);

  const state = async () => pg.evaluate(() => {
    const ed = document.querySelector('.blk[data-id="p1"] .ed');
    const bl = window.__t.curDoc().blocks.find(x => x.id === 'p1');
    return { shown: ed.querySelectorAll('br').length, kept: /<br>/.test(bl.html) };
  });
  let s = await state();
  say('the break is on screen', s.shown, 1);
  say('and it was actually saved', s.kept, true);

  await pg.keyboard.press('Backspace');
  await pg.waitForTimeout(600);
  s = await state();
  say('one backspace leaves it alone', s.shown, 1);

  /* the moment that used to lose it */
  await pg.evaluate(() => window.__t.renderBlocks());
  await pg.waitForTimeout(500);
  s = await state();
  say('and it survives a redraw', s.shown, 1);

  /* deleting it on purpose must still work */
  await pg.click(box);
  await pg.keyboard.press('Home');
  await pg.keyboard.press('Backspace');
  await pg.waitForTimeout(600);
  s = await state();
  say('backspace at the break removes it', s.shown, 0);
  say('and that is saved too', s.kept, false);

  console.log(log.join('\n'));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
