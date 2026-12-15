/* A space somebody typed is writing, not formatting. Pressing the
   space bar twice leaves a non-breaking space, and those used to be
   turned into ordinary ones and then collapsed away, so a deliberate
   gap never reached the page. */
const { open } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  const log = [];
  const say = (n, got, want) => log.push(
    (String(got) === String(want) ? 'ok   ' : 'WRONG') + '  ' + n.padEnd(46) + ' ' +
    JSON.stringify(got) + (String(got) === String(want) ? '' : '   (wanted ' + JSON.stringify(want) + ')'));

  const r = await pg.evaluate(() => {
    const T = window.__t;
    const show = s => [...s].map(c => c === ' ' ? '·' : c.charCodeAt(0) === 160 ? '[nb]' : c).join('');
    const trip = html => {
      const doc = { blocks:[{id:'t',t:'title',html:'T'},{id:'a',t:'p',html}] };
      const back = T.blocksFromHtml(T.blocksHtml(doc,''),'').blocks.find(x => x.t === 'p');
      return show(back ? back.html : '');
    };
    const page = html => {
      const doc = { blocks:[{id:'t',t:'title',html:'T'},{id:'a',t:'p',html:'Above.'},
                            {id:'g',t:'p',html},{id:'b',t:'p',html:'Below.'}] };
      return T.blocksFromHtml(T.blocksHtml(doc,''),'').blocks.length;
    };
    return {
      typedDouble: show(T.sanitizeInline('one  two')),
      threeOver:   trip('one   two'),
      plainDouble: show(T.sanitizeInline('one  two')),
      pastedTabs:  show(T.sanitizeInline('one \t\n  two')),
      leading:     show(T.sanitizeInline('  indented')),
      gapBlock:    page(' '),
      emptyBlock:  page(''),
      spaceBlock:  page(' ')
    };
  });
  say('the browser’s double space survives', r.typedDouble, 'one[nb]·two');
  say('three of them survive a published page', r.threeOver, 'one[nb][nb][nb]two');
  say('a leading indent survives', r.leading, '[nb][nb]indented');
  say('two plain spaces still collapse', r.plainDouble, 'one·two');
  say('pasted tabs and newlines still collapse', r.pastedTabs, 'one·two');
  say('a space block reaches the page', r.gapBlock, 3);
  /* An empty block used to be dropped, so that an accident could not
     become a space. Making one is the plainest way to ask for a space
     between two pieces of writing, so now it is one. */
  say('an empty block does too, as a gap', r.emptyBlock, 3);
  say('and one holding only a space', r.spaceBlock, 3);

  /* and it is a gap a reader can see, not just a block in the data */
  const px = await pg.evaluate(async () => {
    const T = window.__t, S = T.State;
    const build = (gap) => {
      S.magazines = {}; S.articles = {};
      const m = T.newMagazine(); m.num = gap ? '81' : '80';
      const a = T.newArticle();
      a.blocks = [{ id:'t', t:'title', html:'A piece' }, { id:'p1', t:'p', html:'Above the gap.' },
                  ...(gap ? [{ id:'g', t:'p', html:' ' }] : []),
                  { id:'p2', t:'p', html:'Below the gap.' }];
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
      const a = ps.find(p => /Above/.test(p.textContent)), z = ps.find(p => /Below/.test(p.textContent));
      return (a && z) ? Math.round(z.getBoundingClientRect().top - a.getBoundingClientRect().bottom) : -1;
    };
    return { plain: await gapOf(build(false)), gap: await gapOf(build(true)) };
  });
  log.push((px.gap > px.plain + 8 ? 'ok   ' : 'WRONG') +
    '  a reader sees the gap'.padEnd(49) + ' ' + px.plain + 'px without it, ' + px.gap + 'px with it');

  console.log(log.join('\n'));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
