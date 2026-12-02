/* The clipboard's HTML, read rather than half-read: one paragraph per
   element has always worked; a single paragraph with a <br> at every
   line used to lose its breaks, because sanitizeInline makes a <br>
   into a space. */
const { open } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  console.log(await pg.evaluate(() => {
    const T = window.__t, log = [];
    const fake = (html, text) => ({ clipboardData: { getData: k =>
      k === 'text/html' ? (html || '') : (text || '') } });
    const run = (name, html, text, want, must) => {
      const r = T.pasteParagraphs(fake(html, text));
      let ok = r.paras.length === want;
      if(ok && must) ok = r.paras.some(p => must.test(p));
      log.push((ok ? 'ok   ' : 'WRONG') + '  ' + String(r.paras.length).padStart(2) +
               '/' + want + '  ' + name);
      if(!ok) r.paras.forEach(p => log.push('          ' + p.slice(0, 70)));
    };
    run('one <p>, a <br> at each line, <br><br> between paragraphs',
      '<p>She sailed out of the Clyde on a grey morning<br>with the tide under her and a reef tied in.' +
      '<br><br>The second paragraph begins here and runs on<br>for a while, as paragraphs do.</p>', '', 2);
    run('a <div> for each paragraph',
      '<div>First paragraph here.</div><div>Second paragraph here.</div>', '', 2);
    run('a <p> for each paragraph',
      '<p>First paragraph here.</p><p>Second paragraph here.</p>', '', 2);
    run('a <p> whose <br>s are only wrapped lines',
      '<p>A line of prose that runs to the measure and<br>then continues onto a second line and then a' +
      '<br>third before it finally stops here.</p>', '', 1);
    run('italics live through the split',
      '<p>She sailed <em>Mirror</em> past the point.<br><br>And again the next day.</p>', '', 2, /<em>Mirror<\/em>/);
    run('no html at all, a PDF’s plain text', '',
      ['A line of prose that runs to the measure and', 'then continues onto a second line and then a',
       'third before it finally stops here.', 'A second one starts now and carries on for a',
       'line or two more before it also comes to rest.'].join('\n'), 2);
    return log.join('\n');
  }));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
