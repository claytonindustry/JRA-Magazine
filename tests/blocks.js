/* Two things about blocks themselves: an empty one is a space between
   two pieces of writing, and Enter in a photograph makes a paragraph
   under it — a photograph has no words to put a cursor in, so pressing
   Enter there used to do nothing at all. */
const { open } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open({ viewport:{width:1200,height:900} });
  const log = [];
  const say = (n, got, want) => log.push(
    (String(got) === String(want) ? 'ok   ' : 'WRONG') + '  ' + n.padEnd(46) + ' ' + got +
    (String(got) === String(want) ? '' : '   (wanted ' + want + ')'));

  /* ---- an empty block is a space ---- */
  const r = await pg.evaluate(() => {
    const T = window.__t;
    const doc = { blocks:[{id:'t',t:'title',html:'T'},{id:'a',t:'p',html:'One.'},
                          {id:'g',t:'p',html:''},{id:'b',t:'p',html:'Two.'}] };
    const page = T.blocksHtml(doc,'');
    return {
      page:   /<p class="gap"><\/p>/.test(page),
      back:   T.blocksFromHtml(page,'').blocks.map(x => x.html).join('|'),
      stray:  T.blocksFromHtml('<p>One.</p><p></p><p>Two.</p>','').blocks.length
    };
  });
  say('an empty block goes out as a gap', r.page, true);
  say('and comes back as an empty block', r.back, 'One.||Two.');
  say('a stray empty <p> elsewhere is still dropped', r.stray, 2);

  const px = await pg.evaluate(async () => {
    const T = window.__t, S = T.State;
    const build = (gap) => {
      S.magazines = {}; S.articles = {};
      const m = T.newMagazine(); m.num = gap ? '81' : '80';
      const a = T.newArticle();
      a.blocks = [{ id:'t', t:'title', html:'A piece' }, { id:'p1', t:'p', html:'Above.' },
                  ...(gap ? [{ id:'g', t:'p', html:'' }] : []), { id:'p2', t:'p', html:'Below.' }];
      T.ensureHead(a); a.magazine = m.id; m.contents = [a.id];
      S.magazines[m.id] = m; S.articles[a.id] = a; S.curMag = m.id;
      return m;
    };
    const gapOf = async (m) => {
      await T.doPublish(m);
      await new Promise(r => setTimeout(r, 400));
      T.Reader.library = null;
      location.hash = '#/' + m.num + '/' + Object.keys(S.articles)[0];
      await new Promise(r => setTimeout(r, 2000));
      const ps = [...document.querySelectorAll('#reader .body p')];
      const a = ps.find(x => /Above/.test(x.textContent)), z = ps.find(x => /Below/.test(x.textContent));
      return (a && z) ? Math.round(z.getBoundingClientRect().top - a.getBoundingClientRect().bottom) : -1;
    };
    return { plain: await gapOf(build(false)), gap: await gapOf(build(true)) };
  });
  log.push((px.gap > px.plain + 8 ? 'ok   ' : 'WRONG') +
    '  a reader sees the space'.padEnd(49) + ' ' + px.plain + 'px without, ' + px.gap + 'px with');

  /* ---- Enter in a photograph ---- */
  await pg.evaluate(() => { location.hash = '#editor/write'; });
  await pg.waitForTimeout(2200);
  await pg.evaluate(() => {
    const T = window.__t, S = T.State;
    const cv = document.createElement('canvas'); cv.width = 800; cv.height = 600;
    cv.getContext('2d').fillRect(0,0,800,600);
    const a = T.newArticle();
    a.blocks = [{ id:'t', t:'title', html:'A piece' },
                { id:'f1', t:'fig', src: cv.toDataURL('image/png'), base:'', w:800, h:600 }];
    T.ensureHead(a); S.articles[a.id] = a; S.curArticle = a.id;
    T.renderWork(); T.renderBlocks();
  });
  await pg.waitForTimeout(1100);
  const paras = () => pg.evaluate(() => window.__t.curDoc().blocks.filter(x => x.t === 'p').length);
  say('the article starts with no paragraph', await paras(), 0);
  await pg.click('.blk[data-id="f1"]', { position:{ x:5, y:5 } });
  await pg.waitForTimeout(350);
  say('pressing the row marks the photograph',
      await pg.evaluate(() => window.__t.State.atBlock === 'f1'), true);
  await pg.keyboard.press('Enter');
  await pg.waitForTimeout(700);
  say('Enter makes a paragraph', await paras(), 1);
  say('under the photograph, not above', await pg.evaluate(() => {
    const bs = window.__t.curDoc().blocks;
    return bs.findIndex(x => x.t === 'p') > bs.findIndex(x => x.id === 'f1'); }), true);
  say('with the cursor in it', await pg.evaluate(() =>
    !!document.activeElement && document.activeElement.classList.contains('ed')), true);

  /* and Enter in words still splits the paragraph, as it always did */
  await pg.keyboard.type('One two three');
  await pg.keyboard.press('ArrowLeft'); await pg.keyboard.press('ArrowLeft');
  await pg.keyboard.press('ArrowLeft'); await pg.keyboard.press('ArrowLeft');
  await pg.keyboard.press('ArrowLeft');
  await pg.keyboard.press('Enter');
  await pg.waitForTimeout(600);
  say('Enter in words still splits a paragraph', await paras(), 2);

  console.log(log.join('\n'));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
