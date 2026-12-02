/* Taking an issue off the shelf used to leave its translated pages
   readable: 007~fr outlived its issue by months. */
const { open } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  pg.on('dialog', async d => { await d.accept(); });
  console.log(await pg.evaluate(async () => {
    const T = window.__t, S = T.State, DB = T.__FIX, log = [];
    const m = T.newMagazine();
    m.num = '88'; m.published = true; m.publishedNum = '88';
    m.publishedLangs = ['fr','ch'];            // it went out in two
    S.magazines[m.id] = m;
    S.tongues = [{ code:'fr', name:'Français' }];   // the list has since forgotten Chamorro
    DB.issues = { '88':{x:1}, '88~fr':{x:1}, '88~ch':{x:1} };
    DB.library = { issues: { '88':{x:1} } };
    DB.searchindex = { '88':{x:1} }; DB.gallery = { '88':{x:1} };
    const left = () => [
      ...Object.keys(DB.issues || {}).map(k => 'issues/' + k),
      ...Object.keys((DB.library||{}).issues || {}).map(k => 'library/issues/' + k),
      ...Object.keys(DB.searchindex || {}).map(k => 'searchindex/' + k),
      ...Object.keys(DB.gallery || {}).map(k => 'gallery/' + k)
    ].sort();
    log.push('on the shelf before : ' + left().join(', '));
    await T.unpublishMagazine(m);
    await new Promise(r => setTimeout(r, 300));
    const after = left();
    log.push('on the shelf after  : ' + (after.join(', ') || 'nothing'));
    log.push('  the French page is gone   : ' + (after.includes('issues/88~fr') ? 'NO — WRONG' : 'yes  ok'));
    log.push('  the Chamorro one too      : ' + (after.includes('issues/88~ch') ? 'NO — WRONG' : 'yes  ok')
             + '  (a language the list has dropped)');
    log.push('  and the issue itself      : ' + (after.includes('issues/88') ? 'NO — WRONG' : 'yes  ok'));
    return log.join('\n');
  }));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
