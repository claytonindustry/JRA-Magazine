/* Publishing writes what a reader needs and nothing else, and an
   issue read back says what went into it. */
const { open, SEED } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  console.log(await pg.evaluate(async (seed) => {
    const T = window.__t, DB = T.__FIX, log = [];
    eval(seed);
    const m = T.curMag();
    await T.doPublish(m);
    await new Promise(r => setTimeout(r, 400));
    const keys = [];
    const walk = (o, at) => Object.keys(o || {}).forEach(k => {
      const p = at ? at + '/' + k : k;
      if(/^(issues|library|searchindex|gallery)/.test(p) && p.split('/').length <= 3) keys.push(p);
      if(o[k] && typeof o[k] === 'object' && p.split('/').length < 3) walk(o[k], p);
    });
    walk(DB, '');
    log.push('published nodes: ' + keys.filter(k => /77/.test(k)).sort().join(', '));
    const issue = DB.issues && DB.issues['77'];
    log.push('the issue is there      : ' + (issue ? 'yes  ok' : 'NO — WRONG'));
    log.push('it carries its articles : ' + ((issue && issue.articles || []).length === 1 ? 'yes  ok' : 'NO — WRONG'));
    log.push('and its contents list   : ' + ((issue && issue.contents || []).length === 1 ? 'yes  ok' : 'NO — WRONG'));
    const card = DB.library && DB.library.issues && DB.library.issues['77'];
    log.push('a card for the shelf    : ' + (card ? 'yes  ok' : 'NO — WRONG'));
    log.push('the magazine is marked out: ' + (m.published ? 'yes  ok' : 'NO — WRONG'));
    const html = JSON.stringify(issue || '');
    log.push('the photographs are named: ' + (/one\.jpg/.test(html) ? 'yes  ok' : 'NO — WRONG'));
    log.push('the credit went out      : ' + (/Jane Roe/.test(html) ? 'yes  ok' : 'NO — WRONG'));
    return log.join('\n');
  }, SEED('https://media.jramagazine.com/photos/')));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
