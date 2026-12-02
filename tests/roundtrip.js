/* An article published and read back again keeps what it was given:
   the credit lifted out of the caption, an icon still an icon, the
   width, the rotation, the alignment. */
const { open } = require('./lib.js');
(async () => {
  const { b, pg, errs } = await open();
  console.log(await pg.evaluate(() => {
    const T = window.__t, log = [];
    const cv = document.createElement('canvas'); cv.width = 800; cv.height = 200;
    const x = cv.getContext('2d'); x.fillStyle = '#36c'; x.fillRect(0,0,800,200);
    const src = cv.toDataURL('image/png');
    const body = [
      { id:'p1', t:'p', html:'Plain paragraph.', align:'center', tsize:'s' },
      { id:'p3', t:'p', html:'Web only.', webOnly:true },
      { id:'h1', t:'h2', html:'Heading', face:'sans' },
      { id:'q1', t:'quote', html:'A pulled quote.', tsize:'l' },
      { id:'f1', t:'fig', src, base:'', w:800, h:200, caption:'A caption', credit:'Jane Roe', wpct:60 },
      { id:'f2', t:'fig', src, base:'', w:800, h:200, rot:90 },
      { id:'f5', t:'fig', src, base:'', w:60, h:60, size:'icon' }
    ];
    const doc = { blocks: [ { id:'t', t:'title', html:'A Title' },
                            { id:'y', t:'byline', html:'By Someone' },
                            { id:'s', t:'stand', html:'A standfirst.' }, ...body ] };
    const back = T.blocksFromHtml(T.blocksHtml(doc, ''), '').blocks;
    log.push('blocks out ' + body.length + ', back ' + back.length +
             (back.length === body.length ? '   ok' : '   WRONG'));
    const f1 = back.find(z => z.credit) || back[4] || {};
    log.push('the credit is its own field  : ' + JSON.stringify(f1.credit || '') +
             (f1.credit === 'Jane Roe' ? '   ok' : '   WRONG'));
    log.push('and is not left in the caption: ' +
             (/Photo:/.test(String(f1.caption || '')) ? 'IT IS — WRONG' : 'no  ok'));
    const icon = back[back.length - 1];
    log.push('an icon is still an icon      : ' + (T.isIcon(icon) ? 'yes  ok' : 'NO — WRONG'));
    const rot = back.find(z => z.rot === 90);
    log.push('a rotation survives           : ' + (rot ? 'yes  ok' : 'NO — WRONG'));
    const web = back.find(z => z.webOnly);
    log.push('web-only survives             : ' + (web ? 'yes  ok' : 'NO — WRONG'));
    const mid = back.find(z => z.align === 'center');
    log.push('alignment survives            : ' + (mid ? 'yes  ok' : 'NO — WRONG'));
    return log.join('\n');
  }));
  console.log(errs.length ? errs.join('\n') : 'no page errors');
  await b.close();
})();
