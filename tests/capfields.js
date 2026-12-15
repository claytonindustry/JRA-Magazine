/* Every box in every panel where words are written has the marks
   above it: bold, italic, and the one that leaves a name alone. Two
   caption boxes never had them, and the credits and gallery lines
   were plain <input>s, which can hold no marks at all. */
const { open } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  console.log(await pg.evaluate(() => {
    const T = window.__t, S = T.State, log = [];
    /* a figure and a video to open panels for */
    const m = T.newMagazine(); m.num = '77';
    const cv = document.createElement('canvas'); cv.width = 800; cv.height = 600;
    cv.getContext('2d').fillRect(0,0,800,600);
    const src = cv.toDataURL('image/png');
    const a = T.newArticle();
    a.blocks = [{ id:'t', t:'title', html:'A piece' },
      { id:'f1', t:'fig', src, base:'', w:800, h:600,
        caption:'A caption', credit:'Jane Roe', galCap:'A gull' },
      { id:'v1', t:'video', kind:'youtube', vid:'abc', caption:'A film', credit:'Someone' }];
    T.ensureHead(a); a.magazine = m.id; m.contents = [a.id];
    S.magazines[m.id] = m; S.articles[a.id] = a; S.curMag = m.id; S.curArticle = a.id;

    /* every writable box in a panel should have a row of marks before it */
    const audit = (where, root) => {
      const boxes = [...root.querySelectorAll('.ed[contenteditable]')];
      boxes.forEach(ed => {
        let n = ed.previousElementSibling, found = null;
        while(n && !found){ if(n.classList && n.classList.contains('capmarks')) found = n; n = n.previousElementSibling; }
        const marks = found && found.querySelector('.asisbtn');
        log.push((marks ? 'ok   ' : 'WRONG') + '  ' + where.padEnd(16) +
                 (ed.getAttribute('aria-label') || '?').padEnd(18) +
                 (marks ? 'as-written, bold, italic' : 'NO BUTTONS'));
      });
      if(!boxes.length) log.push('WRONG  ' + where + ' had no writable boxes at all');
    };
    const byId = id => a.blocks.find(x => x.id === id);
    const fig = T.figNode(byId('f1'));   audit('figure panel', fig);
    const vid = T.videoNode(byId('v1')); audit('video panel', vid);
    const p = T.archivePhotos().find(x => x.b && x.b.id === 'f1');
    if(p){ T.openPhotoInfo(p); audit('photo info', document.querySelector('#photoBody')); }
    else log.push('WRONG  could not find the photograph to open');
    return log.join('\n');
  }));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
