/* A caption, a credit and the gallery's own line are written the same
   way as anything else: marked up, left as written where it must be,
   and the caption sized to suit the photograph. They were plain lines
   of characters, which could hold none of that. */
const { open } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  const log = [];
  const say = (n, got, want) => log.push(
    (String(got) === String(want) ? 'ok   ' : 'WRONG') + '  ' + n.padEnd(44) + ' ' +
    JSON.stringify(got) + (String(got) === String(want) ? '' : '  (wanted ' + JSON.stringify(want) + ')'));

  const r = await pg.evaluate(() => {
    const T = window.__t, S = T.State;
    const cv = document.createElement('canvas'); cv.width = 800; cv.height = 600;
    cv.getContext('2d').fillRect(0,0,800,600);
    const src = cv.toDataURL('image/png');
    const m = T.newMagazine(); m.num = '77';
    const a = T.newArticle();
    const mark = s => '<span class="notranslate" translate="no">' + s + '</span>';
    a.blocks = [{ id:'t', t:'title', html:'A piece' },
      { id:'f1', t:'fig', src, base:'', w:800, h:600,
        caption:'Aboard ' + mark('Shining Moon') + ' off <em>Ardrossan</em>',
        credit:'Photo by ' + mark('Jane Roe'),
        galCap:'The <em>gull</em> again',
        capSize:'l' },
      { id:'p1', t:'p', html:'A line<br>and the next line' }];
    T.ensureHead(a); a.magazine = m.id; m.contents = [a.id];
    S.magazines[m.id] = m; S.articles[a.id] = a; S.curMag = m.id;

    const fig = a.blocks.find(x => x.id === 'f1');
    const html = T.blocksHtml({ blocks: a.blocks }, '');
    const back = T.blocksFromHtml(html, '').blocks.find(x => x.t === 'fig');
    const para = T.blocksFromHtml(html, '').blocks.find(x => x.t === 'p');
    const figcap = (html.match(/<figcaption[^>]*>[\s\S]*?<\/figcaption>/) || [''])[0];

    /* the panels offer the size, and setting it takes */
    const row = T.capMarks(fig, () => {});
    const sizeBtns = [...row.querySelectorAll('.tsizes button')].map(x => x.dataset.tz);
    const lit = [...row.querySelectorAll('.tsizes button')]
      .filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.tz);
    return {
      marked:   /notranslate/.test(figcap) && /translate="no"/.test(figcap),
      italics:  /<em>Ardrossan<\/em>/.test(figcap),
      creditUp: /Photo by <span class="notranslate"/.test(figcap),
      sized:    /<figcaption class="sz-l"/.test(html),
      backCap:  back ? back.caption : '',
      backCred: back ? back.credit : '',
      backSize: back ? (back.capSize || 'm') : '?',
      altWords: (html.match(/alt="([^"]*)"/) || ['',''])[1],
      sizeBtns: sizeBtns.join(''),
      litNow:   lit.join(''),
      brKept:   para ? para.html : ''
    };
  });

  say('the mark reaches the published caption', r.marked, true);
  say('italics reach it too', r.italics, true);
  say('the credit keeps its mark', r.creditUp, true);
  say('the caption carries its size', r.sized, true);
  say('and the size reads back', r.backSize, 'l');
  say('the caption reads back as written', /notranslate/.test(r.backCap) && /<em>/.test(r.backCap), true);
  say('the credit reads back as written', /notranslate/.test(r.backCred), true);
  say('the alt text is words only', r.altWords, 'Aboard Shining Moon off Ardrossan');
  say('the panel offers every size', r.sizeBtns, 'xssmlxl');
  say('and shows which one is set', r.litNow, 'l');
  say('a typed line break survives', r.brKept, 'A line<br>and the next line');

  /* and what a reader actually sees */
  const seen = await pg.evaluate(async () => {
    const T = window.__t, S = T.State;
    await T.doPublish(T.curMag());
    await new Promise(r => setTimeout(r, 400));
    T.Reader.library = null;
    location.hash = '#/77/' + Object.keys(S.articles)[0];
    await new Promise(r => setTimeout(r, 2200));
    const figcap = document.querySelector('#reader .body figcaption');
    const p = [...document.querySelectorAll('#reader .body p')].find(x => /A line/.test(x.textContent));
    /* how tall the same words are without the break, measured in the
       same column so the comparison means something */
    let tallWithout = 0;
    if(p){
      const twin = p.cloneNode(true);
      twin.innerHTML = twin.innerHTML.replace(/<br\s*\/?>/gi, ' ');
      p.parentNode.insertBefore(twin, p.nextSibling);
      tallWithout = Math.round(twin.getBoundingClientRect().height);
      twin.remove();
    }
    return {
      capPx:  figcap ? parseFloat(getComputedStyle(figcap).fontSize) : 0,
      capIsBig: figcap ? getComputedStyle(figcap).fontSize : '',
      tall:   p ? Math.round(p.getBoundingClientRect().height) : 0,
      flat:   tallWithout,
      brs:    p ? p.querySelectorAll('br').length : 0,
      marked: !!document.querySelector('#reader .body figcaption .notranslate'),
      italic: !!document.querySelector('#reader .body figcaption em')
    };
  });
  log.push((seen.capPx > 12.5 ? 'ok   ' : 'WRONG') +
    '  a large caption is drawn larger'.padEnd(47) + ' ' + seen.capIsBig + '  (.78rem = 12.48px at M)');
  log.push((seen.brs === 1 && seen.tall > seen.flat + 4 ? 'ok   ' : 'WRONG') +
    '  the line break makes a second line'.padEnd(47) + ' ' +
    seen.tall + 'px with it, ' + seen.flat + 'px without');
  log.push((seen.marked ? 'ok   ' : 'WRONG') + '  the reader\'s caption carries the mark');
  log.push((seen.italic ? 'ok   ' : 'WRONG') + '  and its italics');

  console.log(log.join('\n'));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
