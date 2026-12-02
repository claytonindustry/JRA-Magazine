/* Text copied out of a PDF and out of a page-layout program both used
   to arrive as one paragraph.  The real page below is a column from
   the magazine, pasted exactly as a PDF viewer hands it over. */
const { open } = require('./lib.js');
const fs = require('fs'), path = require('path');
(async () => {
  const { b, pg, errs } = await open();
  const sample = fs.readFileSync(path.join(__dirname, 'pdf-sample.txt'), 'utf8');
  console.log(await pg.evaluate((sample) => {
    const T = window.__t, log = [];
    const got = T.linesToParagraphs(sample);
    const norm = s => s.replace(/\s+/g, ' ').trim();
    log.push('a real page from the magazine, copied out of the PDF:');
    log.push('   paragraphs: ' + got.length + (got.length === 8 ? '   ok' : '   WRONG, wanted 8'));
    got.forEach((p, i) => log.push('     ' + String(i+1).padStart(2) + '. [' +
      String(p.length).padStart(3) + '] ' + p.slice(0, 54) + (p.length > 54 ? '…' : '')));
    log.push('   every word kept: ' +
      (norm(sample) === norm(got.join(' ')) ? 'yes  ok' : 'NO — WRONG'));
    log.push('');
    const cases = [
      ['one break per paragraph, as a layout program sends it',
        ['She sailed out of the Clyde on a grey morning with the tide under her.',
         'The second paragraph begins here and runs on for a while, as they do.',
         'A third, shorter one.', 'And a fourth to make the count up.'].join('\r'), 4],
      ['blank lines between paragraphs',
        ['First one.', '', 'Second one.', '', 'Third.'].join('\n'), 3],
      ['one wrapped paragraph, three lines',
        ['A line of prose that runs to the measure and',
         'then continues onto a second line and then a',
         'third before it finally stops here.'].join('\n'), 1],
      ['one wrapped paragraph, two lines',
        ['The ship sailed out of the Clyde on a grey',
         'morning with the tide under her.'].join('\n'), 1],
      ['a word hyphenated across the break',
        ['Measuring the shallow depths beneath a ship and',
         'recording them was one of the oldest tech-',
         'niques known to any navigator at all.'].join('\n'), 1],
      ['one line', 'Just the one line.', 1],
      ['nothing', '', 0]
    ];
    cases.forEach(([name, text, want]) => {
      const g = T.linesToParagraphs(text);
      log.push((g.length === want ? 'ok   ' : 'WRONG') + '  ' +
               String(g.length).padStart(2) + '/' + want + '  ' + name);
    });
    const hy = T.linesToParagraphs(cases[4][1])[0] || '';
    log.push((/techniques/.test(hy) ? 'ok   ' : 'WRONG') +
             '  the hyphenated word is put back together');
    return log.join('\n');
  }, sample));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
